import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Plus, Package, MapPin, ChevronRight, Bell, Navigation, MessageSquare, ShieldCheck } from 'lucide-react';

export default function SenderDashboard() {
  const navigate = useNavigate();
  const { currentUser, orders, notifications, currentRole } = useApp();
  const [activeTab, setActiveTab] = useState('ALL'); // ALL, ACTIVE, PENDING, COMPLETED, CANCELLED

  // Route protection
  React.useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole === 'TRAVELER') navigate('/traveler');
    else if (currentRole === 'ADMIN') navigate('/admin');
  }, [currentUser, currentRole, navigate]);

  if (!currentUser) return null;

  // Filter orders for this sender
  const senderOrders = orders.filter(o => o.senderId === currentUser.id);

  // Stats calculation
  const activeCount = senderOrders.filter(o => ['MATCHED', 'PICKED_UP', 'IN_TRANSIT'].includes(o.status)).length;
  const pendingCount = senderOrders.filter(o => o.status === 'PENDING' || o.status === 'PAID').length;
  const completedCount = senderOrders.filter(o => o.status === 'DELIVERED').length;

  const getFilteredOrders = () => {
    switch (activeTab) {
      case 'ACTIVE':
        return senderOrders.filter(o => ['MATCHED', 'PICKED_UP', 'IN_TRANSIT'].includes(o.status));
      case 'PENDING':
        return senderOrders.filter(o => o.status === 'PENDING' || o.status === 'PAID');
      case 'COMPLETED':
        return senderOrders.filter(o => o.status === 'DELIVERED');
      case 'CANCELLED':
        return senderOrders.filter(o => o.status === 'CANCELLED');
      default:
        return senderOrders;
    }
  };

  const filteredOrders = getFilteredOrders();

  // Find any active applications notifications
  const activeApplications = senderOrders.filter(o => o.applications && o.applications.length > 0 && o.status === 'PAID');

  const getStatusBadge = (status) => {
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

  return (
    <div className="sender-dashboard-page">
      <div className="dashboard-hero-card card-premium">
        <div className="hero-greeting">
          <div>
            <h1 className="hero-welcome">Good Morning, {currentUser.name}!</h1>
            <p className="hero-tagline">Ready to send something today?</p>
          </div>
          <button className="btn btn-primary send-package-hero-btn" onClick={() => navigate('/send-package')}>
            <Plus size={18} /> Send a Package
          </button>
        </div>
      </div>

      {/* Stats Counter Section */}
      <div className="stats-row grid-3">
        <div className="card text-center stat-card" onClick={() => setActiveTab('ACTIVE')}>
          <div className="stat-num active-color">{String(activeCount).padStart(2, '0')}</div>
          <div className="stat-label">Active Orders</div>
        </div>
        <div className="card text-center stat-card" onClick={() => setActiveTab('PENDING')}>
          <div className="stat-num pending-color">{String(pendingCount).padStart(2, '0')}</div>
          <div className="stat-label">Pending / Paid</div>
        </div>
        <div className="card text-center stat-card" onClick={() => setActiveTab('COMPLETED')}>
          <div className="stat-num completed-color">{String(completedCount).padStart(2, '0')}</div>
          <div className="stat-label">Completed</div>
        </div>
      </div>

      {/* Active Application Bids Alerts (Dark Notification Card style from video) */}
      {activeApplications.length > 0 && (
        <div className="applications-alert-container">
          {activeApplications.map(order => (
            <div key={order.id} className="dark-app-notification-card">
              <div className="dark-card-left">
                <span className="package-icon-bubble">📦</span>
                <div>
                  <h4 className="dark-card-title">New Application!</h4>
                  <p className="dark-card-desc">A traveler applied to deliver your order <strong>{order.id.slice(0, 8)}...</strong></p>
                </div>
              </div>
              <button 
                className="btn btn-primary btn-sm dark-card-view-btn" 
                onClick={() => navigate(`/orders/${order.id}`)}
              >
                VIEW
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Tabs list */}
      <div className="tab-container" style={{ marginTop: '24px' }}>
        <div className={`tab-item ${activeTab === 'ALL' ? 'active' : ''}`} onClick={() => setActiveTab('ALL')}>All</div>
        <div className={`tab-item ${activeTab === 'ACTIVE' ? 'active' : ''}`} onClick={() => setActiveTab('ACTIVE')}>Active</div>
        <div className={`tab-item ${activeTab === 'PENDING' ? 'active' : ''}`} onClick={() => setActiveTab('PENDING')}>Pending</div>
        <div className={`tab-item ${activeTab === 'COMPLETED' ? 'active' : ''}`} onClick={() => setActiveTab('COMPLETED')}>Completed</div>
        <div className={`tab-item ${activeTab === 'CANCELLED' ? 'active' : ''}`} onClick={() => setActiveTab('CANCELLED')}>Cancelled</div>
      </div>

      {/* Orders List Container */}
      <div className="orders-feed">
        {filteredOrders.length === 0 ? (
          <div className="empty-state card text-center">
            <span className="empty-emoji">📦</span>
            <h3>No orders found</h3>
            <p className="text-muted" style={{ margin: '8px 0 20px' }}>
              You don't have any orders in this section. Post your package with ROADIE now.
            </p>
            <button className="btn btn-primary" onClick={() => navigate('/send-package')}>
              Send a Package
            </button>
          </div>
        ) : (
          <div className="grid-2">
            {filteredOrders.map(order => (
              <div key={order.id} className="card order-card card-hover">
                <div className="order-card-header">
                  <div className="order-id-wrapper">
                    <span className="truck-emoji">🚚</span>
                    <span className="order-id-label">{order.id.slice(0, 10)}...</span>
                  </div>
                  {getStatusBadge(order.status)}
                </div>

                <div className="order-route">
                  <div className="route-stop">
                    <span className="route-dot"></span>
                    <span className="route-city">{order.pickup.address.split(',')[2] || order.pickup.address.split(',')[0]}</span>
                  </div>
                  <div className="route-line-spacer">
                    <span className="route-distance-text">{order.distance} km</span>
                  </div>
                  <div className="route-stop">
                    <span className="route-dot destination"></span>
                    <span className="route-city">{order.delivery.address.split(',')[0]}</span>
                  </div>
                </div>

                <hr className="card-divider" />

                <div className="order-card-details">
                  <div className="detail-item">
                    <span className="detail-label">Package:</span>
                    <span className="detail-val">{order.package.description.slice(0, 20)}...</span>
                  </div>
                  <div className="detail-grid-row">
                    <div className="detail-item">
                      <span className="detail-label">Size:</span>
                      <span className="detail-val font-semibold">{order.package.size}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Weight:</span>
                      <span className="detail-val font-semibold">{order.package.weight} kg</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Offered Price:</span>
                      <span className="detail-val price-text font-bold">₹{order.priceDetails.total}</span>
                    </div>
                  </div>
                </div>

                <div className="order-card-actions">
                  <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/orders/${order.id}`)}>
                    View Details
                  </button>
                  {['MATCHED', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED'].includes(order.status) && (
                    <button className="btn btn-primary btn-sm" onClick={() => navigate(`/tracking/${order.id}`)}>
                      Track Order
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        .sender-dashboard-page {
          text-align: left;
        }

        .dashboard-hero-card {
          background-color: var(--color-primary);
          color: white;
          padding: 32px;
          border-radius: var(--radius-md);
          margin-bottom: 24px;
        }

        .hero-greeting {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 20px;
        }

        .hero-welcome {
          font-size: 28px;
          font-weight: 700;
          color: white;
          line-height: 1.2;
        }

        .hero-tagline {
          font-size: 16px;
          opacity: 0.9;
          margin-top: 4px;
        }

        .send-package-hero-btn {
          background-color: var(--color-white);
          color: var(--color-primary);
          border: none;
        }

        .send-package-hero-btn:hover {
          background-color: var(--color-input);
          color: var(--color-primary-hover);
        }

        .stats-row {
          margin-bottom: 24px;
        }

        .stat-card {
          cursor: pointer;
          transition: var(--transition);
        }

        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-md);
        }

        .stat-num {
          font-size: 36px;
          font-weight: 800;
          line-height: 1;
          margin-bottom: 4px;
        }

        .active-color { color: var(--color-primary); }
        .pending-color { color: var(--color-warning); }
        .completed-color { color: var(--color-success); }

        .stat-label {
          font-size: 13.5px;
          color: var(--color-text-secondary);
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        /* Dark notifications alert styling */
        .applications-alert-container {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 24px;
        }

        .dark-app-notification-card {
          background-color: #202124;
          color: white;
          padding: 16px 20px;
          border-radius: var(--radius-md);
          display: flex;
          justify-content: space-between;
          align-items: center;
          box-shadow: var(--shadow-lg);
          animation: slide-in-notif 0.3s ease;
        }

        .dark-card-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .package-icon-bubble {
          font-size: 24px;
          background-color: rgba(255, 255, 255, 0.1);
          padding: 8px;
          border-radius: 50%;
        }

        .dark-card-title {
          font-size: 15px;
          font-weight: 700;
          color: var(--color-primary);
        }

        .dark-card-desc {
          font-size: 13.5px;
          color: #E3E3E3;
          margin-top: 2px;
        }

        .dark-card-view-btn {
          background-color: var(--color-primary);
          border: none;
          color: white;
        }

        @keyframes slide-in-notif {
          from { transform: translateY(-10px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }

        /* Order Cards styles */
        .order-card {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .order-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .order-id-wrapper {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .truck-emoji {
          font-size: 18px;
        }

        .order-id-label {
          font-size: 14px;
          font-weight: 700;
          font-family: monospace;
          color: var(--color-text);
        }

        .order-route {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 8px 0;
        }

        .route-stop {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .route-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background-color: var(--color-primary);
          display: inline-block;
        }

        .route-dot.destination {
          background-color: var(--color-success);
        }

        .route-city {
          font-size: 15px;
          font-weight: 600;
        }

        .route-line-spacer {
          flex: 1;
          height: 2px;
          background-color: var(--color-border);
          margin: 0 16px;
          position: relative;
          display: flex;
          justify-content: center;
        }

        .route-distance-text {
          position: absolute;
          top: -18px;
          font-size: 11px;
          color: var(--color-text-secondary);
          font-weight: 600;
          background-color: var(--color-white);
          padding: 0 8px;
        }

        .card-divider {
          border: 0;
          border-top: 1px solid var(--color-border);
        }

        .order-card-details {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .detail-item {
          display: flex;
          gap: 6px;
          font-size: 13.5px;
        }

        .detail-label {
          color: var(--color-text-secondary);
        }

        .detail-val {
          color: var(--color-text);
        }

        .detail-grid-row {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
        }

        .price-text {
          color: var(--color-primary);
        }

        .font-semibold { font-weight: 600; }
        .font-bold { font-weight: 700; }

        .order-card-actions {
          display: flex;
          gap: 12px;
          margin-top: 8px;
        }

        .order-card-actions button {
          flex: 1;
        }

        .empty-state {
          padding: 60px 24px;
        }

        .empty-emoji {
          font-size: 64px;
          margin-bottom: 16px;
          display: block;
        }

        @media (max-width: 768px) {
          .dashboard-hero-card {
            padding: 20px;
          }
          .hero-welcome {
            font-size: 22px;
          }
          .send-package-hero-btn {
            width: 100%;
            margin-top: 12px;
          }
          .dark-app-notification-card {
            flex-direction: column;
            gap: 16px;
            text-align: center;
          }
          .dark-card-left {
            flex-direction: column;
          }
          .dark-card-view-btn {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}
