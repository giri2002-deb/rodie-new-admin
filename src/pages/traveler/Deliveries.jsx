import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ArrowLeft, Inbox, MapPin, Search } from 'lucide-react';

export default function Deliveries() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const appState = useApp();
  const { orders, currentUser } = appState;

  const initialTab = searchParams.get('tab') === 'completed' ? 'COMPLETED' : 'ACTIVE';
  const [activeTab, setActiveTab] = useState(initialTab);

  // Route protection
  useEffect(() => {
    if (!currentUser) navigate('/login');
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  // Filter orders matched to this traveler
  const travelerDeliveries = orders.filter(o => o.travelerId === currentUser.id);

  const getFilteredDeliveries = () => {
    switch (activeTab) {
      case 'COMPLETED':
        return travelerDeliveries.filter(o => o.status === 'DELIVERED');
      case 'ACTIVE':
      default:
        return travelerDeliveries.filter(o => ['MATCHED', 'PICKED_UP', 'IN_TRANSIT'].includes(o.status));
    }
  };

  const filteredList = getFilteredDeliveries();

  const getStatusBadge = (status) => {
    switch (status) {
      case 'MATCHED': return <span className="badge badge-pending">Assigned / To Pickup</span>;
      case 'PICKED_UP': return <span className="badge badge-active">Picked Up</span>;
      case 'IN_TRANSIT': return <span className="badge badge-active">In Transit</span>;
      case 'DELIVERED': return <span className="badge badge-completed">Delivered</span>;
      default: return <span className="badge">{status}</span>;
    }
  };

  return (
    <div className="traveler-deliveries-page" style={{ textAlign: 'left' }}>
      <div className="wizard-header">
        <button className="back-btn-text" onClick={() => navigate('/traveler')}>
          <ArrowLeft size={18} /> Back
        </button>
        <h2 className="page-title">My Deliveries</h2>
      </div>

      <div className="tab-container" style={{ marginTop: '24px' }}>
        <div className={`tab-item ${activeTab === 'ACTIVE' ? 'active' : ''}`} onClick={() => setActiveTab('ACTIVE')}>Active Jobs</div>
        <div className={`tab-item ${activeTab === 'COMPLETED' ? 'active' : ''}`} onClick={() => setActiveTab('COMPLETED')}>Completed Trips</div>
      </div>

      <div className="deliveries-list">
        {filteredList.length === 0 ? (
          <div className="empty-state card text-center" style={{ padding: '48px 24px' }}>
            <Inbox size={48} className="text-muted" style={{ margin: '0 auto 12px' }} />
            <h3>No delivery jobs</h3>
            <p className="text-muted" style={{ margin: '8px 0 20px' }}>
              You don't have any assigned shipments in this tab.
            </p>
            <button className="btn btn-primary" style={{ backgroundColor: 'var(--color-success)', borderColor: 'var(--color-success)' }} onClick={() => navigate('/traveler/packages')}>
              Find Available Packages
            </button>
          </div>
        ) : (
          <div className="grid-2">
            {filteredList.map(order => (
              <div key={order.id} className="card order-card card-hover" style={{ borderLeft: '3px solid var(--color-success)' }}>
                <div className="order-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="font-bold" style={{ fontFamily: 'monospace', fontSize: '13.5px' }}>ID: {order.id.slice(0, 10)}...</span>
                  {getStatusBadge(order.status)}
                </div>

                <div className="order-route" style={{ margin: '12px 0' }}>
                  <div className="route-stop">
                    <span className="route-dot" style={{ backgroundColor: 'var(--color-success)' }}></span>
                    <span className="route-city">{order.pickup.address.split(',')[0]}</span>
                  </div>
                  <div className="route-line-spacer" style={{ margin: '0 8px' }}>
                    <span className="route-distance-text">{order.distance} km</span>
                  </div>
                  <div className="route-stop">
                    <span className="route-dot destination"></span>
                    <span className="route-city">{order.delivery.address.split(',')[0]}</span>
                  </div>
                </div>

                <hr className="card-divider" style={{ margin: '12px 0' }} />

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', marginBottom: '12px' }}>
                  <div>
                    <span className="text-muted" style={{ display: 'block', fontSize: '10px' }}>PACKAGE</span>
                    <span className="font-semibold">{order.package.description.slice(0, 20)}...</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className="text-muted" style={{ display: 'block', fontSize: '10px' }}>EARNINGS</span>
                    <span className="font-bold" style={{ color: 'var(--color-success)' }}>₹{order.priceDetails.total - order.priceDetails.serviceFee}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => navigate(`/tracking/${order.id}`)}>
                    View Map
                  </button>
                  {activeTab === 'ACTIVE' && (
                    <button className="btn btn-primary btn-sm" style={{ flex: 1, backgroundColor: 'var(--color-success)', borderColor: 'var(--color-success)' }} onClick={() => navigate(`/traveler/delivery/${order.id}`)}>
                      Manage Handover
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
