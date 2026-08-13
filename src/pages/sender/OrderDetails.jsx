import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { OrderService, TravelerService } from '../../services/api';
import Modal from '../../components/Modal';
import { ArrowLeft, User, Calendar, Clock, Inbox, ShieldCheck, Star, MessageSquare, Check, X, Phone } from 'lucide-react';

export default function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const appState = useApp();
  const { orders, users, acceptTraveler, rejectTraveler, currentUser } = appState;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    const fetchOrder = async () => {
      setLoading(true);
      const res = await OrderService.getById(id, appState);
      if (res.success) {
        setOrder(res.order);
      } else {
        alert('Order not found');
        navigate('/dashboard');
      }
      setLoading(false);
    };
    fetchOrder();
  }, [id, orders, currentUser, navigate]);

  if (loading) {
    return (
      <div className="card text-center" style={{ padding: '40px' }}>
        <div className="skeleton skeleton-text" style={{ width: '40%', margin: '0 auto 16px' }}></div>
        <div className="skeleton skeleton-text" style={{ width: '80%', height: '100px', margin: '0 auto' }}></div>
      </div>
    );
  }

  if (!order) return null;

  // Resolve matching applications profiles
  // o.applications contains traveler user IDs
  const applicants = users.filter(u => order.applications?.includes(u.id));
  const matchedTraveler = users.find(u => u.id === order.travelerId);

  const getStatusLabel = (status) => {
    switch (status) {
      case 'PENDING': return <span className="badge badge-pending">Unpaid</span>;
      case 'PAID': return <span className="badge badge-paid">Paid / Matching</span>;
      case 'MATCHED': return <span className="badge badge-active">Matched</span>;
      case 'PICKED_UP': return <span className="badge badge-active">Picked Up</span>;
      case 'IN_TRANSIT': return <span className="badge badge-active">In Transit</span>;
      case 'DELIVERED': return <span className="badge badge-completed">Delivered</span>;
      case 'CANCELLED': return <span className="badge badge-cancelled">Cancelled</span>;
      default: return <span className="badge">{status}</span>;
    }
  };

  const handleAccept = async (travelerId) => {
    if (window.confirm('Are you sure you want to match with this traveler?')) {
      await acceptTraveler(order.id, travelerId);
      // Success alert is handled by AppContext
    }
  };

  const handleReject = async (travelerId) => {
    if (window.confirm('Are you sure you want to reject this traveler?')) {
      await rejectTraveler(order.id, travelerId);
    }
  };

  const handleMessage = (travelerId) => {
    // Navigate to messaging
    navigate(`/messages?orderId=${order.id}&userId=${travelerId}`);
  };

  return (
    <div className="order-details-page">
      <div className="wizard-header">
        <button className="back-btn-text" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} /> Back
        </button>
        <h2 className="page-title">Order Info</h2>
      </div>

      <div className="grid-3" style={{ display: 'grid', alignItems: 'start', gridTemplateColumns: '2fr 1fr' }}>
        
        {/* Left Column: Details */}
        <div className="details-left-col">
          
          {/* Main Info Card */}
          <div className="card" style={{ marginBottom: '24px' }}>
            <div className="order-details-header">
              <div>
                <span className="text-muted" style={{ fontSize: '11px', fontWeight: '700' }}>ORDER ID</span>
                <h3 className="card-title font-bold" style={{ fontFamily: 'monospace' }}>{order.id}</h3>
              </div>
              {getStatusLabel(order.status)}
            </div>

            <hr className="card-divider" style={{ margin: '16px 0' }} />

            {/* Package Description */}
            <div className="details-section">
              <h4 className="detail-section-title">Package Info</h4>
              <p className="body-text" style={{ fontSize: '16px', fontWeight: '500' }}>{order.package.description}</p>
              
              <div className="details-spec-grid" style={{ display: 'flex', gap: '40px', marginTop: '16px' }}>
                <div>
                  <span className="text-muted" style={{ display: 'block', fontSize: '11px', fontWeight: '600' }}>SIZE</span>
                  <span className="font-semibold" style={{ fontSize: '15px' }}>{order.package.size}</span>
                </div>
                <div>
                  <span className="text-muted" style={{ display: 'block', fontSize: '11px', fontWeight: '600' }}>WEIGHT</span>
                  <span className="font-semibold" style={{ fontSize: '15px' }}>{order.package.weight} kg</span>
                </div>
                <div>
                  <span className="text-muted" style={{ display: 'block', fontSize: '11px', fontWeight: '600' }}>DISTANCE</span>
                  <span className="font-semibold" style={{ fontSize: '15px' }}>{order.distance} km</span>
                </div>
              </div>

              {/* Photos */}
              <div className="photos-uploader-grid" style={{ marginTop: '20px' }}>
                {order.package.photos?.map((photo, idx) => (
                  <div key={idx} className="uploaded-photo-card preview-only" style={{ width: '100px', height: '100px' }}>
                    <img src={photo} alt={`Package photo ${idx + 1}`} style={{ width: '100px', height: '100px' }} />
                  </div>
                ))}
              </div>

              {/* Instructions */}
              {order.package.specialInstructions?.length > 0 && (
                <div style={{ marginTop: '16px' }}>
                  <span className="text-muted" style={{ display: 'block', fontSize: '11px', fontWeight: '600', marginBottom: '8px' }}>SPECIAL HANDLING</span>
                  <div className="chip-container">
                    {order.package.specialInstructions.map((chip, idx) => (
                      <span key={idx} className="badge badge-active">{chip}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <hr className="card-divider" style={{ margin: '24px 0' }} />

            {/* Route Timeline */}
            <div className="details-section">
              <h4 className="detail-section-title">Address & Route Details</h4>
              <div className="route-summary-timeline" style={{ paddingLeft: '24px', marginTop: '16px' }}>
                <div className="route-stop">
                  <span className="route-dot"></span>
                  <div>
                    <span className="text-muted" style={{ fontSize: '11px', fontWeight: '700', display: 'block' }}>PICKUP ADDRESS</span>
                    <div className="route-address-text font-semibold">{order.pickup.address}</div>
                    <div className="text-muted" style={{ fontSize: '12px' }}>Landmark: {order.pickup.landmark || 'None'} • Contact: {order.pickup.contact}</div>
                  </div>
                </div>
                <div className="route-line-connector-v" style={{ height: '40px', marginLeft: '-15px' }}></div>
                <div className="route-stop">
                  <span className="route-dot destination"></span>
                  <div>
                    <span className="text-muted" style={{ fontSize: '11px', fontWeight: '700', display: 'block' }}>DELIVERY ADDRESS</span>
                    <div className="route-address-text font-semibold">{order.delivery.address}</div>
                    <div className="text-muted" style={{ fontSize: '12px' }}>Landmark: {order.delivery.landmark || 'None'} • Contact: {order.delivery.contact}</div>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Traveler Bid Applications Section */}
          {order.status === 'PAID' && (
            <div className="card">
              <h3 className="section-title" style={{ marginBottom: '20px' }}>Active Applications Bids</h3>
              {applicants.length === 0 ? (
                <div className="text-center" style={{ padding: '24px 0' }}>
                  <Inbox size={48} className="text-muted" style={{ margin: '0 auto 12px' }} />
                  <p className="text-muted">No travelers have applied for this order yet.</p>
                  <p className="text-muted" style={{ fontSize: '12.5px', marginTop: '4px' }}>Once a traveler heading your way bids on this order, it will appear here.</p>
                </div>
              ) : (
                <div className="applicants-list" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {applicants.map(traveler => (
                    <div key={traveler.id} className="applicant-item card-hover" style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '16px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
                      <div className="applicant-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <img src={traveler.profileImage} alt={traveler.name} style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
                          <div>
                            <div className="font-semibold" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              {traveler.name}
                              {traveler.verified && <span className="verified-badge-small"><ShieldCheck size={12} fill="var(--color-primary)" color="white" /></span>}
                            </div>
                            <div className="stars" style={{ margin: '2px 0 0' }}>
                              <Star size={12} fill="var(--color-warning)" stroke="none" /> <span style={{ fontSize: '12px', fontWeight: '700', marginLeft: '4px' }}>{traveler.rating}</span>
                            </div>
                          </div>
                        </div>
                        <span className="badge badge-paid">Verified Traveler</span>
                      </div>

                      <div className="applicant-route-details grid-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', backgroundColor: 'var(--color-input)', padding: '12px', borderRadius: 'var(--radius-sm)' }}>
                        <div>
                          <span className="text-muted" style={{ display: 'block', fontSize: '10px', fontWeight: '600' }}>TRAVEL ROUTE</span>
                          <span style={{ fontSize: '13px', fontWeight: '600' }}>{order.pickup.address.split(',')[0]} ➔ {order.delivery.address.split(',')[0]}</span>
                        </div>
                        <div>
                          <span className="text-muted" style={{ display: 'block', fontSize: '10px', fontWeight: '600' }}>TRAVEL DATE</span>
                          <span style={{ fontSize: '13px', fontWeight: '600' }}>Aug 14</span>
                        </div>
                        <div>
                          <span className="text-muted" style={{ display: 'block', fontSize: '10px', fontWeight: '600' }}>CAPACITY</span>
                          <span style={{ fontSize: '13px', fontWeight: '600' }}>{order.package.size}</span>
                        </div>
                      </div>

                      <div className="applicant-actions" style={{ display: 'flex', gap: '12px' }}>
                        <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => handleAccept(traveler.id)}>
                          <Check size={14} /> Accept Traveler
                        </button>
                        <button className="btn btn-secondary btn-sm" style={{ flex: 0.8 }} onClick={() => handleMessage(traveler.id)}>
                          <MessageSquare size={14} /> Message
                        </button>
                        <button className="btn btn-secondary btn-sm" style={{ flex: 0.3, color: 'var(--color-error)' }} onClick={() => handleReject(traveler.id)}>
                          <X size={14} /> Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Matched Traveler Info */}
          {matchedTraveler && (
            <div className="card">
              <h3 className="section-title" style={{ marginBottom: '20px' }}>Matched Traveler</h3>
              <div className="matched-traveler-profile" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <img src={matchedTraveler.profileImage} alt={matchedTraveler.name} style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover' }} />
                    <div>
                      <h4 className="card-title font-bold" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {matchedTraveler.name}
                        {matchedTraveler.verified && <span className="verified-badge-small"><ShieldCheck size={16} fill="var(--color-primary)" color="white" /></span>}
                      </h4>
                      <div className="stars" style={{ margin: '4px 0 0' }}>
                        <Star size={14} fill="var(--color-warning)" stroke="none" /> <span style={{ fontSize: '13px', fontWeight: '700', marginLeft: '4px' }}>{matchedTraveler.rating}</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <a href={`tel:${matchedTraveler.mobile}`} className="btn btn-secondary btn-sm" style={{ width: '38px', height: '38px', padding: '0', borderRadius: '50%' }}>
                      <Phone size={16} />
                    </a>
                    <button className="btn btn-primary btn-sm" style={{ width: '38px', height: '38px', padding: '0', borderRadius: '50%' }} onClick={() => handleMessage(matchedTraveler.id)}>
                      <MessageSquare size={16} />
                    </button>
                  </div>
                </div>

                <div className="otp-box-card" style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', backgroundColor: 'var(--color-primary-light)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px dashed var(--color-primary)' }}>
                  <div>
                    <span className="text-muted" style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: 'var(--color-primary)' }}>PICKUP SECURITY CODE</span>
                    <span className="font-bold" style={{ fontSize: '20px', fontFamily: 'monospace', color: 'var(--color-primary)' }}>{order.pickupOtp}</span>
                  </div>
                  <div>
                    <span className="text-muted" style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: 'var(--color-primary)' }}>DELIVERY SECURITY CODE</span>
                    <span className="font-bold" style={{ fontSize: '20px', fontFamily: 'monospace', color: 'var(--color-primary)' }}>{order.deliveryOtp}</span>
                  </div>
                </div>

                <p className="text-muted" style={{ fontSize: '12.5px', textAlign: 'center' }}>
                  Provide the pickup code to the traveler at handover. The delivery code should be shared with the recipient to confirm final delivery completion.
                </p>
              </div>
            </div>
          )}

        </div>

        {/* Right Column: Pricing breakdown */}
        <div className="details-right-col">
          <div className="card" style={{ position: 'sticky', top: '90px' }}>
            <h3 className="section-title" style={{ marginBottom: '20px' }}>Receipt</h3>
            
            <div className="price-breakdown-box" style={{ background: 'var(--color-bg)' }}>
              <div className="price-row">
                <span className="text-muted">Distance Charge</span>
                <span className="font-semibold">₹{order.priceDetails.distanceCharge}</span>
              </div>
              <div className="price-row">
                <span className="text-muted">Base Price</span>
                <span className="font-semibold">₹{order.priceDetails.basePrice}</span>
              </div>
              <div className="price-row">
                <span className="text-muted">Service Fee</span>
                <span className="font-semibold">₹{order.priceDetails.serviceFee}</span>
              </div>
              <hr className="card-divider" style={{ margin: '12px 0' }} />
              <div className="price-row total-row">
                <span className="font-bold">Paid Amount</span>
                <span className="font-bold price-text" style={{ fontSize: '20px' }}>₹{order.priceDetails.total}</span>
              </div>
            </div>

            <div className="receipt-method-row" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginTop: '16px' }}>
              <span className="text-muted">Payment Mode</span>
              <span className="font-semibold">{order.paymentMethod || 'UPI'}</span>
            </div>

            <div className="receipt-method-row" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginTop: '8px' }}>
              <span className="text-muted">Transaction Status</span>
              <span className="font-semibold" style={{ color: 'var(--color-success)' }}>PAID / ESCROWED</span>
            </div>
            
            {['MATCHED', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED'].includes(order.status) && (
              <button 
                className="btn btn-primary btn-block" 
                style={{ marginTop: '20px' }}
                onClick={() => navigate(`/tracking/${order.id}`)}
              >
                Track Live Shipment
              </button>
            )}
          </div>
        </div>

      </div>

      <style>{`
        .order-details-page {
          text-align: left;
        }

        .order-details-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .detail-section-title {
          font-size: 13.5px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: var(--color-primary);
          margin-bottom: 12px;
          font-weight: 700;
        }

        .verified-badge-small {
          display: inline-flex;
          align-items: center;
        }

        @media (max-width: 1024px) {
          .order-details-page .grid-3 {
            grid-template-columns: 1fr !important;
            gap: 20px;
          }
        }
      `}</style>
    </div>
  );
}
