import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Plus, Search, Compass, ArrowRight } from 'lucide-react';
import { Route, TravelerVerification } from '../../types';
import { verificationApi } from '../../api/verificationApi';

export default function TravelerDashboard() {
  const navigate = useNavigate();
  const { currentUser, routes, currentRole, orders } = useApp();
  const [verification, setVerification] = React.useState<TravelerVerification | null>(null);
  const [verificationError, setVerificationError] = React.useState('');
  const [verificationLoading, setVerificationLoading] = React.useState(true);

  React.useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole === 'SENDER') navigate('/dashboard');
    else if (currentRole === 'ADMIN') navigate('/admin');
  }, [currentUser, currentRole, navigate]);

  React.useEffect(() => {
    let active = true;
    if (currentRole === 'TRAVELER') {
      verificationApi.getMine()
        .then(result => { if (active) setVerification(result); })
        .catch((error: any) => {
          if (active) setVerificationError(error.response?.data?.message || error.message || 'Could not load traveler verification status.');
        })
        .finally(() => { if (active) setVerificationLoading(false); });
    }
    return () => { active = false; };
  }, [currentRole]);

  if (!currentUser) return null;

  const travelerRoutes: Route[] = (routes || []).filter((r: Route) => String(r.travelerId) === String(currentUser.id));
  const canAccessParcels = verification?.canAccessParcels === true;
  const showVerificationGate = !verificationLoading && !canAccessParcels;

  // Count available parcels
  const availablePackagesCount = (orders || []).filter((p: any) => p.status === 'AVAILABLE').length;

  return (
    <div className="traveler-dashboard-page">
      <div className="dashboard-hero-card card-premium" style={{ borderLeftColor: 'var(--color-success)', padding: '12px', margin: '12px' }}>
        <div className="hero-greeting">
          <div>
            <h1 className="hero-welcome">Welcome, {currentUser.displayName}!</h1>
            <p className="hero-tagline">Find packages along your routes and earn extra cash.</p>
          </div>
          <div className="hero-action-buttons" style={{ display: 'flex', gap: '12px' }}>
            <button className="btn btn-primary" style={{ backgroundColor: 'var(--color-success)', borderColor: 'var(--color-success)' }} onClick={() => navigate('/traveler/post-route')}>
              <Plus size={18} /> Post My Route
            </button>
            <button
              className="btn btn-secondary"
              disabled={verificationLoading}
              onClick={() => navigate(canAccessParcels ? '/traveler/packages' : '/profile/verification')}
            >
              <Search size={18} /> {verificationLoading ? 'Checking verification...' : canAccessParcels ? 'Find Packages' : 'Verify to Find Packages'}
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-row grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        <div className="card text-center stat-card" onClick={() => navigate(canAccessParcels ? '/traveler/packages' : '/profile/verification')}>
          <div className="stat-num active-color">{String(availablePackagesCount).padStart(2, '0')}</div>
          <div className="stat-label">Available Packages</div>
        </div>
        <div className="card text-center stat-card" onClick={() => navigate('/traveler/deliveries')}>
          <div className="stat-num pending-color" style={{ color: 'var(--color-primary)' }}>{String(travelerRoutes.length).padStart(2, '0')}</div>
          <div className="stat-label">My Posted Routes</div>
        </div>
        <div className="card text-center stat-card" onClick={() => navigate('/traveler/deliveries?tab=completed')}>
          <div className="stat-num completed-color">00</div>
          <div className="stat-label">Completed Trips</div>
        </div>
        <div className="card text-center stat-card">
          <div className="stat-num font-bold" style={{ color: 'var(--color-success)' }}>₹0</div>
          <div className="stat-label">Total Earnings</div>
        </div>
      </div>

      {showVerificationGate && (
        <div className="card" role="status" style={{ marginTop: '20px', padding: '20px', borderLeft: '4px solid var(--color-warning)' }}>
          <h3 style={{ margin: '0 0 6px' }}>
            {verification?.status === 'PENDING' ? 'Pending Admin Approval' : verification?.status === 'REJECTED' ? 'Verification needs attention' : 'Traveler verification required'}
          </h3>
          <p className="text-muted" style={{ margin: '0 0 12px' }}>
            {verificationError ||
              (verification?.status === 'PENDING'
                ? 'Your verification is under review. Parcel search and available packages will unlock after approval.'
                : verification?.status === 'REJECTED'
                  ? verification.rejectionReason || 'Please review your details and resubmit your traveler verification.'
                  : 'Submit your traveler details for admin approval to access parcel search and available packages.')}
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/profile/verification')}>View verification status</button>
        </div>
      )}

      {/* Routes Section */}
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
            {travelerRoutes.map((route, index) => {
              const routeKey = route.routeId || (route as any).id || `route-${index}`;
              return (
              <div key={routeKey} className="card route-card card-hover" style={{ borderLeft: '3px solid var(--color-success)' }}>
                <div className="route-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <span className="font-bold" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Compass size={16} color="var(--color-success)" /> Route #{String(route.routeId).slice(0, 6)}
                  </span>
                  <span className="badge badge-completed">Active Listing</span>
                </div>

                <div className="order-route" style={{ margin: '12px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span className="route-city">{route.fromRegion}</span>
                  <ArrowRight size={14} className="text-muted" />
                  <span className="route-city">{route.toRegion}</span>
                </div>

                <hr className="card-divider" style={{ margin: '12px 0' }} />

                <div className="route-details" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', fontSize: '13px' }}>
                  <div>
                    <span className="text-muted" style={{ display: 'block', fontSize: '10px', fontWeight: '600' }}>DATE</span>
                    <span className="font-semibold">{route.travelDate}</span>
                  </div>
                  <div>
                    <span className="text-muted" style={{ display: 'block', fontSize: '10px', fontWeight: '600' }}>MAX WEIGHT</span>
                    <span className="font-semibold">{route.availableWeight} kg</span>
                  </div>
                </div>
              </div>
              );
            })}
          </div>
        )}
      </div>

      <style>{`
        .traveler-dashboard-page { text-align: left; }
        @media (max-width: 1024px) {
          .stats-row.grid-4 { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 768px) {
          .hero-action-buttons { width: 100%; flex-direction: column; }
          .hero-action-buttons button { width: 100%; }
          .stats-row.grid-4 { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
