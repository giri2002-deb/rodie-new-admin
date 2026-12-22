import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { parcelApi } from '../../api/parcelApi';
import GoogleRouteMap, { GoogleMapLocation } from '../../components/GoogleRouteMap';
import { ArrowLeft, Inbox, ShieldCheck, Star, MessageSquare, Check, X, Phone, AlertCircle } from 'lucide-react';

const createMapLocation = (displayName: string, latitude: unknown, longitude: unknown): GoogleMapLocation | null => {
  if (latitude === null || latitude === undefined || longitude === null || longitude === undefined) return null;
  const lat = Number(latitude);
  const lng = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  const name = displayName.split(',')[0].trim();
  return { name, city: name, displayName, latitude: lat, longitude: lng };
};

const formatPrice = (price: unknown) => {
  const amount = Number(price);
  return Number.isFinite(amount) ? `₹${amount.toFixed(2)}` : '—';
};

export default function OrderDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser } = useApp();

  const [order, setOrder] = useState<any>(null);
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [paymentSubmitting, setPaymentSubmitting] = useState(false);

  useEffect(() => {
    if (!currentUser) { navigate('/login'); return; }
    if (!id || id === 'undefined') {
      navigate('/dashboard', { replace: true });
      return;
    }
    const loadOrder = async () => {
      try {
        setLoading(true);
        const data = await parcelApi.getDetails(id!);
        setOrder(data);
        if (['AVAILABLE', 'ASSIGNED', 'PAYMENT_PENDING'].includes(data.status)) {
          try {
            const apps = await parcelApi.getApplications(id!);
            const payload = apps?.data ?? apps;
            setApplications(Array.isArray(payload) ? payload : payload?.applications || payload?.content || []);
          } catch (_) {}
        }
      } catch {
        alert('Order not found');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    loadOrder();
  }, [id, currentUser, navigate]);

  if (!currentUser) return null;

  if (loading) {
    return (
      <div className="card text-center" style={{ padding: '40px' }}>
        <div className="skeleton skeleton-text" style={{ width: '40%', margin: '0 auto 16px' }}></div>
        <div className="skeleton skeleton-text" style={{ width: '80%', height: '100px', margin: '0 auto' }}></div>
      </div>
    );
  }

  if (!order) return null;

  const orderParcelId = order?.parcelId ?? order?.id ?? id ?? '';
  const pickupLocation = order.pickupLocation || order.pickupAddress || 'Pickup';
  const deliveryLocation = order.deliveryLocation || order.deliveryAddress || 'Delivery';
  const pickupMapLocation = createMapLocation(pickupLocation, order.pickupLat, order.pickupLng);
  const deliveryMapLocation = createMapLocation(deliveryLocation, order.destinationLat, order.destinationLng);
  const orderPrice = order.price ?? order.priceAmount;
  const goToMessages = (travelerId: string | number) => {
    if (!orderParcelId || orderParcelId === 'undefined' || orderParcelId === 'null') {
      alert('This order does not have a valid parcel ID yet. Please refresh and try again.');
      return;
    }
    navigate(`/messages?orderId=${encodeURIComponent(String(orderParcelId))}&userId=${encodeURIComponent(String(travelerId))}`);
  };

  const handleAccept = async (applicationId: string) => {
    if (window.confirm('Accept this traveler?')) {
      try {
        const accepted = await parcelApi.acceptTraveler(orderParcelId, applicationId);
        const payload = accepted?.data ?? accepted;
        if (payload?.status === 'PAYMENT_PENDING' || payload?.paymentStatus === 'PENDING') {
          alert('Traveler accepted. Complete payment to assign the delivery.');
        }
        const updated = await parcelApi.getDetails(id!);
        setOrder(updated);
        setApplications([]);
      } catch (err: any) {
        alert(err.response?.data?.message || 'Failed to accept traveler.');
      }
    }
  };

  const handleReject = async (applicationId: string) => {
    if (window.confirm('Reject this traveler?')) {
      try {
        await parcelApi.rejectTraveler(order.id, applicationId);
        const apps = await parcelApi.getApplications(id!);
        setApplications(apps || []);
      } catch (err: any) {
        alert(err.response?.data?.message || 'Failed to reject traveler.');
      }
    }
  };



  const handlePayNow = async () => {
    const amount = Number(orderPrice);
    if (!Number.isFinite(amount)) {
      alert('The order price is unavailable.');
      return;
    }
    if (window.confirm(`Proceed to pay ${formatPrice(amount)}?`)) {
      setPaymentSubmitting(true);
      try {
        await parcelApi.pay(orderParcelId, { amount, paymentMethod: 'UPI' });
        const updated = await parcelApi.getDetails(orderParcelId);
        setOrder(updated);
        alert('Payment Successful!');
      } catch (err: any) {
        alert('Payment failed: ' + (err.response?.data?.message || err.message));
      } finally {
        setPaymentSubmitting(false);
      }
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) { alert('Please enter a comment.'); return; }
    if (!orderParcelId || orderParcelId === 'undefined' || orderParcelId === 'null') {
      alert('This order does not have a valid parcel ID. Refresh the order and try again.');
      return;
    }
    setReviewSubmitting(true);
    try {
      await parcelApi.submitReview(String(orderParcelId), { rating: reviewRating, comment: reviewComment });
      setOrder((prev: any) => ({ ...prev, ratingSubmitted: true, myRating: reviewRating }));
      alert('Review submitted!');
    } catch (err: any) {
      alert('Error submitting review: ' + (err.response?.data?.message || err.message));
    } finally {
      setReviewSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'CREATED': return <span className="badge badge-pending">Unpaid</span>;
      case 'AVAILABLE': return <span className="badge badge-paid">Available / Matching</span>;
      case 'PAYMENT_PENDING': return <span className="badge badge-pending">Payment Pending</span>;
      case 'ASSIGNED': return <span className="badge badge-active">Traveler Matched</span>;
      case 'PICKED_UP': return <span className="badge badge-active">Picked Up</span>;
      case 'IN_TRANSIT': return <span className="badge badge-active">In Transit</span>;
      case 'OTP_VERIFIED': return <span className="badge badge-active">OTP Verified</span>;
      case 'COMPLETED': return <span className="badge badge-completed">Completed</span>;
      case 'CANCELLED': return <span className="badge badge-cancelled">Cancelled</span>;
      default: return <span className="badge">{status}</span>;
    }
  };

  const matchedTraveler = order.traveler || (order.status !== 'CREATED' && order.status !== 'AVAILABLE' ? order.assignedTraveler : null);

  return (
    <div className="order-details-page">
      <div className="wizard-header">
        <button className="back-btn-text" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} /> Back
        </button>
        <h2 className="page-title">Order Info</h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', alignItems: 'start' }}>

        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Main Info Card */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span className="text-muted" style={{ fontSize: '11px', fontWeight: '700' }}>ORDER ID</span>
                <h3 className="card-title font-bold" style={{ fontFamily: 'monospace' }}>{orderParcelId}</h3>
              </div>
              {getStatusBadge(order.status)}
            </div>
            <hr style={{ margin: '16px 0', border: '0', borderTop: '1px solid var(--color-border)' }} />
            <div>
              <h4 style={{ fontSize: '13.5px', color: 'var(--color-primary)', fontWeight: '700', textTransform: 'uppercase', marginBottom: '12px' }}>Package Info</h4>
              <p style={{ fontSize: '16px', fontWeight: '700', marginBottom: '8px' }}>{order.title || 'Parcel'}</p>
              <p style={{ fontSize: '16px', fontWeight: '500' }}>{order.description}</p>
              <div style={{ display: 'flex', gap: '40px', marginTop: '16px' }}>
                {[['SIZE', order.size || order.parcelType || '—'], ['WEIGHT', `${order.weight ?? '—'} kg`], ['RECEIVER', order.receiverName || '—']].map(([label, val]) => (
                  <div key={label}>
                    <span className="text-muted" style={{ display: 'block', fontSize: '11px', fontWeight: '600' }}>{label}</span>
                    <span className="font-semibold" style={{ fontSize: '15px' }}>{val}</span>
                  </div>
                ))}
              </div>
            </div>
            <hr style={{ margin: '20px 0', border: '0', borderTop: '1px solid var(--color-border)' }} />
            <div>
              <h4 style={{ fontSize: '13.5px', color: 'var(--color-primary)', fontWeight: '700', textTransform: 'uppercase', marginBottom: '12px' }}>Route</h4>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--color-primary)', flexShrink: 0 }}></div>
                <span className="font-semibold">{pickupLocation}</span>
              </div>
              <div style={{ marginLeft: '5px', borderLeft: '2px dashed var(--color-border)', height: '24px' }}></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--color-success)', flexShrink: 0 }}></div>
                <span className="font-semibold">{deliveryLocation}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px', fontSize: '13px' }}>
                <span className="text-muted">Distance</span>
                <span className="font-semibold">{order.distance || '—'}</span>
              </div>
            </div>
          </div>

          {pickupMapLocation && deliveryMapLocation && (
            <div className="card">
              <h3 className="section-title" style={{ marginBottom: '16px' }}>Route Map</h3>
              <GoogleRouteMap pickup={pickupMapLocation} destination={deliveryMapLocation} />
            </div>
          )}

          {/* Review section for completed deliveries */}
          {order.status === 'COMPLETED' && !order.ratingSubmitted && (
            <div className="card">
              <h3 className="section-title" style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Star size={20} fill="var(--color-warning)" stroke="none" /> Rate & Complete Shipment
              </h3>
              <form onSubmit={handleReviewSubmit}>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
                  {[1, 2, 3, 4, 5].map(n => (
                    <button key={n} type="button" onClick={() => setReviewRating(n)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                      <Star size={28} fill={n <= reviewRating ? 'var(--color-warning)' : 'none'} stroke={n <= reviewRating ? 'none' : 'var(--color-text-secondary)'} />
                    </button>
                  ))}
                </div>
                <div className="form-group">
                  <label className="form-label form-label-required">Feedback Comment</label>
                  <textarea className="form-control" rows={3} placeholder="Write feedback about the traveler service..." value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} required />
                </div>
                <button type="submit" className="btn btn-primary btn-block" disabled={reviewSubmitting}>
                  {reviewSubmitting ? 'Submitting...' : 'Submit Rating & Close Order'}
                </button>
              </form>
            </div>
          )}

          {/* Traveler Applications */}
          {order.status === 'AVAILABLE' && (
            <div className="card">
              <h3 className="section-title" style={{ marginBottom: '20px' }}>Active Traveler Applications</h3>
              {applications.length === 0 ? (
                <div className="text-center" style={{ padding: '24px 0' }}>
                  <Inbox size={48} className="text-muted" style={{ margin: '0 auto 12px' }} />
                  <p className="text-muted">No travelers have applied yet.</p>
                  <p className="text-muted" style={{ fontSize: '12.5px' }}>Travelers heading your route will appear here.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {applications.map(app => {
                    const traveler = app.traveler || app.user || app;
                    return (
                      <div key={app.applicationId || app.id} style={{ padding: '16px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <img src={traveler.travelerPhoto || traveler.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(traveler.travelerName || traveler.name || 'T')}&background=18BFCB&color=fff`} alt={traveler.travelerName || traveler.name} style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
                            <div>
                              <div className="font-semibold" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                {traveler.travelerName || traveler.name}
                                {(traveler.travelerVerified || traveler.verified) && <ShieldCheck size={14} color="var(--color-primary)" />}
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                                <Star size={12} fill="var(--color-warning)" stroke="none" />
                                <span style={{ fontSize: '12px', fontWeight: '700' }}>
                                  {traveler.rating ?? 'N/A'} {traveler.totalReviews != null ? `(${traveler.totalReviews} reviews)` : ''}
                                </span>
                              </div>
                            </div>
                          </div>
                          <span className={traveler.travelerVerified ? 'badge badge-paid' : 'badge badge-pending'}>
                            {traveler.travelerVerified ? 'Verified Traveler' : traveler.travelerVerificationStatus || 'Verification Pending'}
                          </span>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '12px', fontSize: '12px' }}>
                          {traveler.completedDeliveries != null && <span><strong>Completed:</strong> {traveler.completedDeliveries}</span>}
                          {traveler.vehicleType && <span><strong>Vehicle:</strong> {traveler.vehicleType}</span>}
                          {traveler.routeDistanceKm != null && <span><strong>Route distance:</strong> {Number(traveler.routeDistanceKm).toFixed(1)} km</span>}
                          {traveler.parcelPrice != null && <span><strong>Offer:</strong> {formatPrice(traveler.parcelPrice)}</span>}
                        </div>
                        <div style={{ display: 'flex', gap: '12px' }}>
                          <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => handleAccept(app.applicationId || app.id)}>
                            <Check size={14} /> Accept
                          </button>
                          <button className="btn btn-secondary btn-sm" style={{ flex: 0.6 }} onClick={() => goToMessages(traveler.travelerId || traveler.id)}>
                            <MessageSquare size={14} /> Message
                          </button>
                          <button className="btn btn-secondary btn-sm" style={{ flex: 0.4, color: 'var(--color-error)' }} onClick={() => handleReject(app.applicationId || app.id)}>
                            <X size={14} /> Reject
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Matched Traveler */}
          {matchedTraveler && !['CREATED', 'AVAILABLE', 'COMPLETED', 'CANCELLED'].includes(order.status) && (
            <div className="card">
              <h3 className="section-title" style={{ marginBottom: '20px' }}>Matched Traveler</h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <img src={matchedTraveler.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(matchedTraveler.name || 'T')}&background=18BFCB&color=fff`} alt={matchedTraveler.name} style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover' }} />
                  <div>
                    <h4 className="card-title font-bold">{matchedTraveler.name}</h4>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                      <Star size={14} fill="var(--color-warning)" stroke="none" />
                      <span style={{ fontSize: '13px', fontWeight: '700' }}>{matchedTraveler.rating || 'N/A'}</span>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {matchedTraveler.mobile && <a href={`tel:${matchedTraveler.mobile}`} className="btn btn-secondary btn-sm" style={{ width: '38px', height: '38px', padding: '0', borderRadius: '50%' }}><Phone size={16} /></a>}
                  <button className="btn btn-primary btn-sm" style={{ width: '38px', height: '38px', padding: '0', borderRadius: '50%' }} onClick={() => goToMessages(matchedTraveler.id)}><MessageSquare size={16} /></button>
                </div>
              </div>

              {order.status === 'ASSIGNED' && (
                <div style={{ marginTop: '20px' }}>
                  <div style={{ backgroundColor: 'rgba(245, 158, 11, 0.05)', border: '1px solid var(--color-warning)', borderRadius: '8px', padding: '12px', display: 'flex', alignItems: 'center', gap: '8px', color: '#b45309', fontSize: '13px', marginBottom: '16px' }}>
                    <AlertCircle size={16} />
                    <span>Traveler matched! They will pick up the package and ask you for the Pickup OTP.</span>
                  </div>
                </div>
              )}

              {['PICKED_UP', 'IN_TRANSIT', 'OTP_VERIFIED'].includes(order.status) && order.pickupOtp && (
                <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div style={{ backgroundColor: 'var(--color-primary-light)', padding: '16px', borderRadius: '8px', border: '1px dashed var(--color-primary)' }}>
                    <span style={{ display: 'block', fontSize: '10px', fontWeight: '700', color: 'var(--color-primary)', textTransform: 'uppercase' }}>Pickup OTP</span>
                    <span className="font-bold" style={{ fontSize: '20px', fontFamily: 'monospace', color: 'var(--color-primary)' }}>{order.pickupOtp}</span>
                  </div>
                  <div style={{ backgroundColor: 'var(--color-primary-light)', padding: '16px', borderRadius: '8px', border: '1px dashed var(--color-primary)' }}>
                    <span style={{ display: 'block', fontSize: '10px', fontWeight: '700', color: 'var(--color-primary)', textTransform: 'uppercase' }}>Delivery OTP</span>
                    <span className="font-bold" style={{ fontSize: '20px', fontFamily: 'monospace', color: 'var(--color-primary)' }}>{order.deliveryOtp}</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Receipt */}
        <div className="card" style={{ position: 'sticky', top: '90px' }}>
          <h3 className="section-title" style={{ marginBottom: '20px' }}>Receipt</h3>
          <div style={{ backgroundColor: 'var(--color-bg)', borderRadius: '8px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13.5px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span className="text-muted">Price</span><span className="font-semibold">{formatPrice(orderPrice)}</span></div>
            <hr style={{ border: '0', borderTop: '1px solid var(--color-border)', margin: '4px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="font-bold">{order.status === 'CREATED' ? 'Amount Due' : 'Paid Amount'}</span>
              <span className="font-bold" style={{ fontSize: '20px', color: 'var(--color-primary)' }}>{formatPrice(orderPrice)}</span>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginTop: '16px' }}>
            <span className="text-muted">Payment Status</span>
            <span className="font-semibold" style={{ color: order.senderPaid ? 'var(--color-success)' : 'var(--color-warning)' }}>
              {order.payoutStatus || (order.senderPaid ? 'ESCROWED' : order.status === 'PAYMENT_PENDING' ? 'PAYMENT_PENDING' : 'NOT_PAID')}
            </span>
          </div>

          {order.status === 'PAYMENT_PENDING' && (
            <button className="btn btn-primary btn-block" style={{ marginTop: '20px' }} onClick={handlePayNow} disabled={paymentSubmitting}>
              {paymentSubmitting ? 'Processing...' : `Pay ${formatPrice(orderPrice)} Now`}
            </button>
          )}

          {['ASSIGNED', 'PICKED_UP', 'IN_TRANSIT', 'OTP_VERIFIED'].includes(order.status) && (
            <button className="btn btn-primary btn-block" style={{ marginTop: '20px' }} onClick={() => navigate(`/tracking/${id}`)}>
              Track Live Shipment
             
            </button>
          )}
        </div>
      </div>

      <style>{`
        .order-details-page { text-align: left; }
        .wizard-header { display: flex; align-items: center; gap: 20px; margin-bottom: 24px; }
        .back-btn-text { background: none; border: none; color: var(--color-text-secondary); font-size: 15px; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; transition: var(--transition); }
        .back-btn-text:hover { color: var(--color-primary); }
        @media (max-width: 1024px) {
          .order-details-page [style*="grid-template-columns: 2fr 1fr"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
