import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { OrderService } from '../../services/api';
import MapPlaceholder from '../../components/MapPlaceholder';
import { ArrowLeft, Phone, MessageSquare, ShieldCheck, Check, Clock, Play } from 'lucide-react';

export default function Tracking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const appState = useApp();
  const { orders, users, currentUser } = appState;

  const [order, setOrder] = useState(null);
  const [travelerUser, setTravelerUser] = useState(null);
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
        if (res.order.travelerId) {
          const traveler = users.find(u => u.id === res.order.travelerId);
          setTravelerUser(traveler);
        }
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
        <p className="text-muted">Loading live tracking details...</p>
      </div>
    );
  }

  if (!order) return null;

  const trackingSteps = [
    { title: 'Order Confirmed', desc: 'Waiting for Traveler acceptance' },
    { title: 'Traveler at Pickup', desc: 'Awaiting package handover' },
    { title: 'Package Received', desc: 'Handover code confirmed' },
    { title: 'In Transit', desc: 'Heading to destination' },
    { title: 'Delivered', desc: 'Estimated delivery complete' }
  ];

  const getStepClass = (stepTitle, index) => {
    const statusOrder = ['Order Confirmed', 'Traveler at Pickup', 'Package Received', 'In Transit', 'Delivered'];
    const currentIdx = statusOrder.indexOf(order.deliveryStatus);
    const stepIdx = statusOrder.indexOf(stepTitle);

    if (stepIdx < currentIdx) return 'completed';
    if (stepIdx === currentIdx) return 'active';
    return 'pending';
  };

  return (
    <div className="tracking-page" style={{ textAlign: 'left' }}>
      <div className="wizard-header" style={{ marginBottom: '16px' }}>
        <button className="back-btn-text" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} /> Back
        </button>
        <h2 className="page-title">Live Tracking</h2>
      </div>

      <div className="tracking-grid grid-3" style={{ display: 'grid', gridTemplateColumns: '1.8fr 1.2fr', alignItems: 'start', gap: '24px' }}>
        
        {/* Left Column: Tracking Map */}
        <div className="tracking-map-panel">
          <div className="card" style={{ padding: '16px' }}>
            <div className="tracking-banner-text" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <span className="text-muted" style={{ fontSize: '10px', fontWeight: '700', textTransform: 'uppercase' }}>Current Status</span>
                <h4 className="card-title font-bold" style={{ color: 'var(--color-primary)', textTransform: 'uppercase' }}>
                  {order.deliveryStatus}
                </h4>
              </div>
              <span className="text-muted" style={{ fontSize: '12px' }}>ETA: 6:15 PM</span>
            </div>
            <MapPlaceholder
              pickupCity={order.pickup.address.split(',')[0]}
              deliveryCity={order.delivery.address.split(',')[0]}
              deliveryStatus={order.deliveryStatus}
            />
          </div>
        </div>

        {/* Right Column: Status info timeline */}
        <div className="tracking-info-panel">
          
          {/* Matched Traveler Info */}
          {travelerUser ? (
            <div className="card" style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <img src={travelerUser.profileImage} alt={travelerUser.name} style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--color-primary)' }} />
                  <div>
                    <div className="font-semibold" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {travelerUser.name}
                      <ShieldCheck size={14} fill="var(--color-primary)" color="white" />
                    </div>
                    <span className="text-muted" style={{ fontSize: '12.5px' }}>★ {travelerUser.rating} Verified Traveler</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <a href={`tel:${travelerUser.mobile}`} className="btn btn-secondary btn-sm" style={{ width: '36px', height: '36px', padding: '0', borderRadius: '50%' }}>
                    <Phone size={14} />
                  </a>
                  <button className="btn btn-primary btn-sm" style={{ width: '36px', height: '36px', padding: '0', borderRadius: '50%' }} onClick={() => navigate(`/messages?orderId=${order.id}&userId=${travelerUser.id}`)}>
                    <MessageSquare size={14} />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="card" style={{ marginBottom: '20px' }}>
              <p className="text-muted" style={{ textAlign: 'center', fontSize: '13.5px' }}>
                Waiting to match with a traveler...
              </p>
            </div>
          )}

          {/* Delivery Progress Vertical Timeline */}
          <div className="card">
            <h4 className="detail-section-title" style={{ marginBottom: '20px' }}>Delivery Progress</h4>
            <div className="timeline">
              {trackingSteps.map((step, idx) => {
                const stepClass = getStepClass(step.title, idx);
                return (
                  <div key={idx} className={`timeline-step ${stepClass}`}>
                    <div className="timeline-node">
                      {stepClass === 'completed' && <Check size={8} color="white" />}
                    </div>
                    <div className="timeline-content">
                      <div className="timeline-title font-semibold" style={{ color: stepClass === 'pending' ? 'var(--color-text-secondary)' : 'var(--color-text)' }}>
                        {step.title}
                      </div>
                      <div className="timeline-time text-muted" style={{ fontSize: '12px', marginTop: '2px' }}>
                        {stepClass === 'completed' ? 'Done' : stepClass === 'active' ? 'Active Status' : step.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

      <style>{`
        .tracking-page {
          text-align: left;
        }

        @media (max-width: 1024px) {
          .tracking-grid.grid-3 {
            grid-template-columns: 1fr !important;
            gap: 20px;
          }
        }
      `}</style>
    </div>
  );
}
