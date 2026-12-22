import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { parcelApi } from '../../api/parcelApi';
import { Plus } from 'lucide-react';

export default function SenderDashboard() {
  const navigate = useNavigate();
  const { currentUser, currentRole } = useApp();
  const [activeTab, setActiveTab] = useState('ALL');
  const [parcels, setParcels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole === 'TRAVELER') navigate('/traveler');
    else if (currentRole === 'ADMIN') navigate('/admin');
  }, [currentUser, currentRole, navigate]);

  useEffect(() => {
    if (currentUser) loadParcels();
  }, [currentUser]);

  const loadParcels = async () => {
    try {
      const data = await parcelApi.getMyParcels();
      setParcels(data || []);
    } catch (err) {
      console.error('Failed to load parcels', err);
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) return null;

  const getFilteredParcels = () => {
    switch (activeTab) {
      case 'ACTIVE': return parcels.filter(p => ['IN_TRANSIT', 'ASSIGNED', 'PICKED_UP'].includes(p.status));
      case 'PENDING': return parcels.filter(p => ['CREATED', 'AVAILABLE'].includes(p.status));
      case 'COMPLETED': return parcels.filter(p => p.status === 'COMPLETED');
      case 'CANCELLED': return parcels.filter(p => p.status === 'CANCELLED');
      default: return parcels;
    }
  };

  const filteredParcels = getFilteredParcels();

  const activeCount = parcels.filter(p => ['IN_TRANSIT', 'ASSIGNED', 'PICKED_UP'].includes(p.status)).length;
  const pendingCount = parcels.filter(p => ['CREATED', 'AVAILABLE'].includes(p.status)).length;
  const completedCount = parcels.filter(p => p.status === 'COMPLETED').length;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'CREATED': return <span className="badge badge-pending">Created</span>;
      case 'AVAILABLE': return <span className="badge badge-paid">Available / Matching</span>;
      case 'ASSIGNED': return <span className="badge badge-active">Traveler Assigned</span>;
      case 'PICKED_UP': return <span className="badge badge-active">Picked Up</span>;
      case 'IN_TRANSIT': return <span className="badge badge-active">In Transit</span>;
      case 'OTP_VERIFIED': return <span className="badge badge-active">OTP Verified</span>;
      case 'COMPLETED': return <span className="badge badge-completed">Completed</span>;
      case 'CANCELLED': return <span className="badge badge-cancelled">Cancelled</span>;
      default: return <span className="badge">{status}</span>;
    }
  };

  return (
    <div className="sender-dashboard-page">
      <div className="dashboard-hero-card card-premium">
        <div className="hero-greeting">
          <div>
            <h1 className="hero-welcome">Good Day, {currentUser.name}!</h1>
            <p className="hero-tagline">Ready to send something today?</p>
          </div>
          <button className="btn send-package-hero-btn" onClick={() => navigate('/send-package')}>
            <Plus size={18} /> Send a Package
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-row grid-3">
        <div className="card text-center stat-card" onClick={() => setActiveTab('ACTIVE')}>
          <div className="stat-num active-color">{String(activeCount).padStart(2, '0')}</div>
          <div className="stat-label">Active Orders</div>
        </div>
        <div className="card text-center stat-card" onClick={() => setActiveTab('PENDING')}>
          <div className="stat-num pending-color">{String(pendingCount).padStart(2, '0')}</div>
          <div className="stat-label">Pending / Matching</div>
        </div>
        <div className="card text-center stat-card" onClick={() => setActiveTab('COMPLETED')}>
          <div className="stat-num completed-color">{String(completedCount).padStart(2, '0')}</div>
          <div className="stat-label">Completed</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tab-container" style={{ marginTop: '24px' }}>
        <div className={`tab-item ${activeTab === 'ALL' ? 'active' : ''}`} onClick={() => setActiveTab('ALL')}>All</div>
        <div className={`tab-item ${activeTab === 'ACTIVE' ? 'active' : ''}`} onClick={() => setActiveTab('ACTIVE')}>Active</div>
        <div className={`tab-item ${activeTab === 'PENDING' ? 'active' : ''}`} onClick={() => setActiveTab('PENDING')}>Pending</div>
        <div className={`tab-item ${activeTab === 'COMPLETED' ? 'active' : ''}`} onClick={() => setActiveTab('COMPLETED')}>Completed</div>
        <div className={`tab-item ${activeTab === 'CANCELLED' ? 'active' : ''}`} onClick={() => setActiveTab('CANCELLED')}>Cancelled</div>
      </div>

      {/* Orders List */}
      <div className="orders-feed">
        {loading ? (
          <div className="card text-center" style={{ padding: '48px' }}>
            <p className="text-muted">Loading your orders...</p>
          </div>
        ) : filteredParcels.length === 0 ? (
          <div className="empty-state card text-center">
            <span className="empty-emoji">📦</span>
            <h3>No orders found</h3>
            <p className="text-muted" style={{ margin: '8px 0 20px' }}>Post your package with ROADIE now.</p>
            <button className="btn btn-primary" onClick={() => navigate('/send-package')}>
              Send a Package
            </button>
          </div>
        ) : (
          <div className="grid-2">
            {filteredParcels.map((parcel, index) => {
              const parcelId = parcel.parcelId ?? parcel.id ?? `parcel-${index}`;
              const routeDistance = parcel.distance
                ? (String(parcel.distance).includes('km') ? parcel.distance : `${parcel.distance} km`)
                : '—';
              return (
              <div key={parcelId} className="card order-card card-hover">
                <div className="order-card-header">
                  <div className="order-id-wrapper">
                    <span className="truck-emoji">🚚</span>
                    <span className="order-id-label">{String(parcelId).slice(0, 10)}...</span>
                  </div>
                  {getStatusBadge(parcel.status)}
                </div>

                <div className="order-route">
                  <div className="route-stop">
                    <span className="route-dot"></span>
                    <span className="route-city">{(parcel.pickupAddress || parcel.pickupLocation)?.split(',')[0] || 'Pickup'}</span>
                  </div>
                  <div className="route-line-spacer">
                    <span className="route-distance-text">{routeDistance}</span>
                  </div>
                  <div className="route-stop">
                    <span className="route-dot destination"></span>
                    <span className="route-city">{(parcel.deliveryAddress || parcel.deliveryLocation)?.split(',')[0] || 'Delivery'}</span>
                  </div>
                </div>

                <hr className="card-divider" />

                <div className="order-card-details">
                  <div className="detail-item">
                    <span className="detail-label">Package:</span>
                    <span className="detail-val">{parcel.title || parcel.description?.slice(0, 25) || 'N/A'}</span>
                  </div>
                  <div className="detail-grid-row">
                    <div className="detail-item">
                      <span className="detail-label">Size:</span>
                      <span className="detail-val font-semibold">{parcel.size}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Weight:</span>
                      <span className="detail-val font-semibold">{parcel.weight} kg</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Price:</span>
                      <span className="detail-val price-text font-bold">₹{parcel.price || 0}</span>
                    </div>
                  </div>
                </div>

                <div className="order-card-actions">
                  <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/orders/${parcelId}`)}>
                    View Details
                  </button>
                  {['ASSIGNED', 'PICKED_UP', 'IN_TRANSIT'].includes(parcel.status) && (
                    <button className="btn btn-primary btn-sm" onClick={() => navigate(`/tracking/${parcelId}`)}>
                      Track Order
                    </button>
                  )}
                </div>
              </div>
              );
            })}
          </div>
        )}
      </div>

      <style>{`
        .sender-dashboard-page { text-align: left; }
        .dashboard-hero-card {
          background-color: var(--color-primary);
          color: white;
          padding: 32px;
          border-radius: var(--radius-md);
          margin-bottom: 24px;
        }
        .hero-greeting { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 20px; }
        .hero-welcome { font-size: 28px; font-weight: 700; color: white; line-height: 1.2; }
        .hero-tagline { font-size: 16px; opacity: 0.9; margin-top: 4px; }
        .send-package-hero-btn { background-color: var(--color-white) !important; color: var(--color-primary) !important; border: none; display: flex; align-items: center; gap: 8px; }
        .stats-row { margin-bottom: 24px; }
        .stat-card { cursor: pointer; transition: var(--transition); }
        .stat-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); }
        .stat-num { font-size: 36px; font-weight: 800; line-height: 1; margin-bottom: 4px; }
        .active-color { color: var(--color-primary); }
        .pending-color { color: var(--color-warning); }
        .completed-color { color: var(--color-success); }
        .stat-label { font-size: 13.5px; color: var(--color-text-secondary); font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
        .order-card { display: flex; flex-direction: column; gap: 16px; }
        .order-card-header { display: flex; justify-content: space-between; align-items: center; }
        .order-id-wrapper { display: flex; align-items: center; gap: 8px; }
        .truck-emoji { font-size: 18px; }
        .order-id-label { font-size: 14px; font-weight: 700; font-family: monospace; color: var(--color-text); }
        .order-route { display: flex; align-items: center; justify-content: space-between; padding: 8px 0; }
        .route-stop { display: flex; align-items: center; gap: 10px; }
        .route-dot { width: 10px; height: 10px; border-radius: 50%; background-color: var(--color-primary); display: inline-block; }
        .route-dot.destination { background-color: var(--color-success); }
        .route-city { font-size: 15px; font-weight: 600; }
        .route-line-spacer { flex: 1; height: 2px; background-color: var(--color-border); margin: 0 16px; position: relative; display: flex; justify-content: center; }
        .route-distance-text { position: absolute; top: -18px; font-size: 11px; color: var(--color-text-secondary); font-weight: 600; background-color: var(--color-white); padding: 0 8px; }
        .order-card-details { display: flex; flex-direction: column; gap: 8px; }
        .detail-item { display: flex; gap: 6px; font-size: 13.5px; }
        .detail-label { color: var(--color-text-secondary); }
        .detail-val { color: var(--color-text); }
        .detail-grid-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
        .price-text { color: var(--color-primary); }
        .order-card-actions { display: flex; gap: 12px; margin-top: 8px; }
        .order-card-actions button { flex: 1; }
        .empty-state { padding: 60px 24px; }
        .empty-emoji { font-size: 64px; margin-bottom: 16px; display: block; }
        @media (max-width: 768px) {
          .dashboard-hero-card { padding: 20px; }
          .hero-welcome { font-size: 22px; }
          .send-package-hero-btn { width: 100%; margin-top: 12px; justify-content: center; }
        }
      `}</style>
    </div>
  );
}
