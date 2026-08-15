import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Plus, Search, Calendar, Compass, ShieldCheck, MapPin, DollarSign, Package, CheckCircle } from 'lucide-react';

export default function TravelerDashboard() {
  const navigate = useNavigate();
  const { currentUser, orders, routes, currentRole } = useApp();

  // Route protection
  React.useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole === 'SENDER') navigate('/dashboard');
    else if (currentRole === 'ADMIN') navigate('/admin');
  }, [currentUser, currentRole, navigate]);

  if (!currentUser) return null;

  // Filter deliveries and routes for this traveler
  const travelerDeliveries = orders.filter(o => o.travelerId === currentUser.id);
  const activeDeliveriesCount = travelerDeliveries.filter(o => ['MATCHED', 'PICKED_UP', 'IN_TRANSIT'].includes(o.status)).length;
  const completedDeliveriesCount = travelerDeliveries.filter(o => o.status === 'DELIVERED').length;
  
  // Calculate total earnings
  const totalEarnings = travelerDeliveries
    .filter(o => o.status === 'DELIVERED')
    .reduce((sum, o) => sum + (o.priceDetails.total - o.priceDetails.serviceFee), 0);

  // Available packages count (paid packages with no traveler matched yet)
  const availablePackagesCount = orders.filter(o => o.status === 'PAID').length;

  const travelerRoutes = routes.filter(r => r.travelerId === currentUser.id);

  return (
    <div className="traveler-dashboard-page">
      <div className="dashboard-hero-card card-premium" style={{ borderLeftColor: 'var(--color-success)',padding :'12px',margin :'12px' }}>
        <div className="hero-greeting">
          <div>
            <h1 className="hero-welcome">Welcome, {currentUser.name}!</h1>
            <p className="hero-tagline">Find packages along your routes and earn extra cash.</p>
          </div>
          <div className="hero-action-buttons" style={{ display: 'flex', gap: '12px' }}>
            <button className="btn btn-primary" style={{ backgroundColor: 'var(--color-success)', borderColor: 'var(--color-success)' }} onClick={() => navigate('/traveler/post-route')}>
              <Plus size={18} /> Post My Route
            </button>
            <button className="btn btn-secondary" onClick={() => navigate('/traveler/packages')}>
              <Search size={18} /> Find Packages
            </button>
          </div>
        </div>
      </div>

      {/* Stats Counter Section */}
      <div className="stats-row grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        <div className="card text-center stat-card" onClick={() => navigate('/traveler/packages')}>
          <div className="stat-num active-color">{String(availablePackagesCount).padStart(2, '0')}</div>
          <div className="stat-label">Available Packages</div>
        </div>
        <div className="card text-center stat-card" onClick={() => navigate('/traveler/deliveries')}>
          <div className="stat-num pending-color" style={{ color: 'var(--color-primary)' }}>{String(activeDeliveriesCount).padStart(2, '0')}</div>
          <div className="stat-label">Active Deliveries</div>
        </div>
        <div className="card text-center stat-card" onClick={() => navigate('/traveler/deliveries?tab=completed')}>
          <div className="stat-num completed-color">{String(completedDeliveriesCount).padStart(2, '0')}</div>
          <div className="stat-label">Completed Trips</div>
        </div>
        <div className="card text-center stat-card">
          <div className="stat-num font-bold" style={{ color: 'var(--color-success)' }}>₹{totalEarnings}</div>
          <div className="stat-label">Total Earnings</div>
        </div>
      </div>

      {/* Active Posted Routes Section */}
      <div className="routes-section" style={{ marginTop: '32px' }}>
        <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 className="section-title">My Posted Routes</h3>
          {travelerRoutes.length > 0 && (
            <button className="btn btn-text btn-sm" onClick={() => navigate('/traveler/post-route')}>
              + Post Another
            </button>
          )}
        </div>

        {travelerRoutes.length === 0 ? (
          <div className="empty-state card text-center">
            <span className="empty-emoji">🧭</span>
            <h3>No routes posted yet</h3>
            <p className="text-muted" style={{ margin: '8px 0 20px' }}>
              Post your travel destination, dates, and capacities to receive direct matches from senders.
            </p>
            <button className="btn btn-primary" style={{ backgroundColor: 'var(--color-success)', borderColor: 'var(--color-success)' }} onClick={() => navigate('/traveler/post-route')}>
              Post My Route
            </button>
          </div>
        ) : (
          <div className="routes-list grid-2">
            {travelerRoutes.map(route => (
              <div key={route.id} className="card route-card card-hover" style={{ borderLeft: '3px solid var(--color-success)' }}>
                <div className="route-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <span className="font-bold" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Compass size={16} color="var(--color-success)" /> Route ID: {route.id.slice(6)}
                  </span>
                  <span className="badge badge-completed">Active Listing</span>
                </div>

                <div className="order-route" style={{ margin: '12px 0' }}>
                  <div className="route-stop">
                    <span className="route-dot" style={{ backgroundColor: 'var(--color-success)' }}></span>
                    <span className="route-city">{route.starting}</span>
                  </div>
                  <div className="route-line-spacer" style={{ margin: '0 8px' }}>
                    <span className="route-distance-text" style={{ top: '-14px', fontSize: '10px' }}>Transit</span>
                  </div>
                  <div className="route-stop">
                    <span className="route-dot destination"></span>
                    <span className="route-city">{route.destination}</span>
                  </div>
                </div>

                <hr className="card-divider" style={{ margin: '12px 0' }} />

                <div className="route-details grid-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '13px' }}>
                  <div>
                    <span className="text-muted" style={{ display: 'block', fontSize: '10px', fontWeight: '600' }}>DATE & TIME</span>
                    <span className="font-semibold">{route.date} • {route.time}</span>
                  </div>
                  <div>
                    <span className="text-muted" style={{ display: 'block', fontSize: '10px', fontWeight: '600' }}>CAPACITY</span>
                    <span className="font-semibold">{route.capacity}</span>
                  </div>
                  <div>
                    <span className="text-muted" style={{ display: 'block', fontSize: '10px', fontWeight: '600' }}>MAX WEIGHT</span>
                    <span className="font-semibold">{route.maxWeight} kg</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        .traveler-dashboard-page {
          text-align: left;
        }

        @media (max-width: 1024px) {
          .stats-row.grid-4 {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }

        @media (max-width: 768px) {
          .hero-action-buttons {
            width: 100%;
            flex-direction: column;
          }
          .hero-action-buttons button {
            width: 100%;
          }
          .stats-row.grid-4 {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
