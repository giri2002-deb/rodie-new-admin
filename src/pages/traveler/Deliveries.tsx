import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { deliveryApi } from '../../api/deliveryApi';
import { ArrowLeft, Inbox } from 'lucide-react';

export default function Deliveries() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { currentUser } = useApp();

  const initialTab = searchParams.get('tab') === 'completed' ? 'COMPLETED' : 'ACTIVE';
  const [activeTab, setActiveTab] = useState<'ACTIVE' | 'COMPLETED'>(initialTab as 'ACTIVE' | 'COMPLETED');
  const [deliveries, setDeliveries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) { navigate('/login'); return; }
    loadDeliveries();
  }, [currentUser, navigate]);

  const loadDeliveries = async () => {
    try {
      const data = await deliveryApi.getMyDeliveries();
      setDeliveries(data || []);
    } catch (err) {
      console.error('Failed to load deliveries', err);
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) return null;

  const getFilteredDeliveries = () => {
    switch (activeTab) {
      case 'COMPLETED':
        return deliveries.filter(d => d.status === 'COMPLETED');
      case 'ACTIVE':
      default:
        return deliveries.filter(d => d.status !== 'COMPLETED');
    }
  };

  const filteredList = getFilteredDeliveries();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ASSIGNED': return <span className="badge badge-pending">Assigned / To Pickup</span>;
      case 'PICKED_UP': return <span className="badge badge-active">Picked Up</span>;
      case 'IN_TRANSIT': return <span className="badge badge-active">In Transit</span>;
      case 'OTP_VERIFIED': return <span className="badge badge-active">OTP Verified</span>;
      case 'COMPLETED': return <span className="badge badge-completed">Completed</span>;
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

      <div className="deliveries-list" style={{ marginTop: '20px' }}>
        {loading ? (
          <div className="card text-center" style={{ padding: '40px' }}>
            <p className="text-muted">Loading deliveries...</p>
          </div>
        ) : filteredList.length === 0 ? (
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
            {filteredList.map(delivery => {
              const dId = delivery.deliveryId || delivery.id;
              return (
              <div key={dId} className="card order-card card-hover" style={{ borderLeft: '3px solid var(--color-success)' }}>
                <div className="order-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="font-bold" style={{ fontFamily: 'monospace', fontSize: '13.5px' }}>ID: {dId?.slice(0, 10)}...</span>
                  {getStatusBadge(delivery.status)}
                </div>

                <div className="order-route" style={{ margin: '12px 0' }}>
                  <div className="route-stop">
                    <span className="route-dot" style={{ backgroundColor: 'var(--color-success)' }}></span>
                    <span className="route-city">{delivery.pickupLocation || 'Pickup'}</span>
                  </div>
                  <div className="route-line-spacer" style={{ margin: '0 8px' }}></div>
                  <div className="route-stop">
                    <span className="route-dot destination"></span>
                    <span className="route-city">{delivery.deliveryLocation || 'Delivery'}</span>
                  </div>
                </div>

                <hr className="card-divider" style={{ margin: '12px 0' }} />

                <div style={{ display: 'flex', gap: '8px' }}>
                    <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => navigate(`/tracking/${delivery.parcelId}`)}>
                    View Map
                  </button>
                  {activeTab === 'ACTIVE' && (
                    <button className="btn btn-primary btn-sm" style={{ flex: 1, backgroundColor: 'var(--color-success)', borderColor: 'var(--color-success)' }} onClick={() => navigate(`/traveler/delivery/${dId}`, { state: { delivery } })}>
                      Manage Handover
                    </button>
                  )}
                </div>
              </div>
            )})}
          </div>
        )}
      </div>
    </div>
  );
}
