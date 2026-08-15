import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { AdminService } from '../../services/api';
import { Users, Package, CreditCard, Award, ArrowUpRight, ShieldAlert, TrendingUp } from 'lucide-react';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const appState = useApp();
  const { currentUser, currentRole } = appState;

  // Route protection
  React.useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole !== 'ADMIN') navigate('/dashboard');
  }, [currentUser, currentRole, navigate]);

  if (!currentUser) return null;

  const stats = AdminService.getStats(appState);

  return (
    <div className="admin-dashboard-page" style={{ textAlign: 'left' }}>
      <div className="wizard-header" style={{ marginBottom: '24px' }}>
        <h2 className="page-title">Admin Dashboard</h2>
        <p className="text-muted">ROADIE marketplace analytics supervisor control board</p>
      </div>

      {/* Grid of stats metrics */}
      <div className="grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '32px' }}>
        
        <div className="card admin-stat-card" onClick={() => navigate('/admin/users')}>
          <div className="admin-stat-icon-wrapper blue-bg"><Users size={22} color="#4285F4" /></div>
          <div>
            <span className="text-muted stat-lbl">Total Users</span>
            <div className="font-bold stat-val">{stats.totalUsers}</div>
          </div>
        </div>

        <div className="card admin-stat-card" onClick={() => navigate('/admin/travelers')}>
          <div className="admin-stat-icon-wrapper green-bg"><Award size={22} color="var(--color-success)" /></div>
          <div>
            <span className="text-muted stat-lbl">Active Travelers</span>
            <div className="font-bold stat-val">{stats.travelers}</div>
          </div>
        </div>

        <div className="card admin-stat-card" onClick={() => navigate('/admin/orders')}>
          <div className="admin-stat-icon-wrapper cyan-bg"><Package size={22} color="var(--color-primary)" /></div>
          <div>
            <span className="text-muted stat-lbl">Total Orders</span>
            <div className="font-bold stat-val">{stats.totalOrders}</div>
          </div>
        </div>

        <div className="card admin-stat-card" onClick={() => navigate('/admin/payments')}>
          <div className="admin-stat-icon-wrapper orange-bg"><CreditCard size={22} color="var(--color-warning)" /></div>
          <div>
            <span className="text-muted stat-lbl">Total Revenue</span>
            <div className="font-bold stat-val">₹{stats.revenue}</div>
          </div>
        </div>

      </div>

      <div className="grid-2" style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr', gap: '24px' }}>
        {/* Orders Overview SVG Graph Card */}
        <div className="card">
          <h3 className="card-title font-bold" style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp size={18} color="var(--color-primary)" /> Weekly Orders Overview
          </h3>
          
          <div className="chart-container" style={{ width: '100%', height: '220px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', paddingBottom: '20px', borderBottom: '1px solid var(--color-border)' }}>
            <div className="bar-wrapper"><div className="chart-bar" style={{ height: '40px' }}><span className="bar-tooltip">2 Orders</span></div><span className="bar-day">Mon</span></div>
            <div className="bar-wrapper"><div className="chart-bar" style={{ height: '80px' }}><span className="bar-tooltip">4 Orders</span></div><span className="bar-day">Tue</span></div>
            <div className="bar-wrapper"><div className="chart-bar" style={{ height: '60px' }}><span className="bar-tooltip">3 Orders</span></div><span className="bar-day">Wed</span></div>
            <div className="bar-wrapper"><div className="chart-bar active" style={{ height: '140px' }}><span className="bar-tooltip">7 Orders</span></div><span className="bar-day">Thu</span></div>
            <div className="bar-wrapper"><div className="chart-bar" style={{ height: '90px' }}><span className="bar-tooltip">5 Orders</span></div><span className="bar-day">Fri</span></div>
            <div className="bar-wrapper"><div className="chart-bar" style={{ height: '110px' }}><span className="bar-tooltip">6 Orders</span></div><span className="bar-day">Sat</span></div>
            <div className="bar-wrapper"><div className="chart-bar" style={{ height: '160px' }}><span className="bar-tooltip">8 Orders</span></div><span className="bar-day">Sun</span></div>
          </div>
        </div>

        {/* Action center alert stats */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 className="card-title font-bold">Matching Control</h3>
          
          <div className="admin-action-row" onClick={() => navigate('/admin/applications')}>
            <div>
              <span className="font-semibold" style={{ fontSize: '14px' }}>Bidding Applications</span>
              <span className="text-muted" style={{ display: 'block', fontSize: '12px' }}>Traveler matches awaiting validation</span>
            </div>
            <span className="badge badge-pending" style={{ fontSize: '12px', padding: '6px 10px' }}>{stats.pendingApps} Pending</span>
          </div>

          <div className="admin-action-row" onClick={() => navigate('/admin/deliveries')}>
            <div>
              <span className="font-semibold" style={{ fontSize: '14px' }}>Active Deliveries</span>
              <span className="text-muted" style={{ display: 'block', fontSize: '12px' }}>Shipments currently in transit routes</span>
            </div>
            <span className="badge badge-active" style={{ fontSize: '12px', padding: '6px 10px' }}>{stats.activeDeliveriesCount || stats.activeDeliveries} Active</span>
          </div>

          <div className="admin-action-row" onClick={() => navigate('/admin/users')}>
            <div>
              <span className="font-semibold" style={{ fontSize: '14px' }}>Total Registered Accounts</span>
              <span className="text-muted" style={{ display: 'block', fontSize: '12px' }}>Users database monitoring</span>
            </div>
            <span className="badge badge-completed" style={{ fontSize: '12px', padding: '6px 10px' }}>{stats.totalUsers} Active</span>
          </div>
        </div>

      </div>

      <style>{`
        .admin-dashboard-page {
          text-align: left;
        }

        .admin-stat-card {
          display: flex;
          align-items: center;
          gap: 16px;
          cursor: pointer;
        }

        .admin-stat-icon-wrapper {
          width: 44px;
          height: 44px;
          border-radius: var(--radius-sm);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .blue-bg { background-color: rgba(66, 133, 244, 0.15); }
        .green-bg { background-color: var(--color-success-light); }
        .cyan-bg { background-color: var(--color-primary-light); }
        .orange-bg { background-color: var(--color-warning-light); }

        .stat-lbl {
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          display: block;
        }

        .stat-val {
          font-size: 24px;
          color: var(--color-text);
          line-height: 1.2;
          margin-top: 2px;
        }

        /* SVG chart custom layouts */
        .bar-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          flex: 1;
        }

        .chart-bar {
          width: 24px;
          background-color: var(--color-border);
          border-radius: 4px;
          position: relative;
          cursor: pointer;
          transition: var(--transition);
        }

        .chart-bar:hover, .chart-bar.active {
          background-color: var(--color-primary);
        }

        .bar-tooltip {
          position: absolute;
          top: -28px;
          left: 50%;
          transform: translateX(-50%);
          background-color: #202124;
          color: white;
          font-size: 10px;
          padding: 2px 6px;
          border-radius: 4px;
          opacity: 0;
          white-space: nowrap;
          transition: var(--transition);
          pointer-events: none;
        }

        .chart-bar:hover .bar-tooltip {
          opacity: 1;
        }

        .bar-day {
          font-size: 11px;
          color: var(--color-text-secondary);
          font-weight: 600;
        }

        .admin-action-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-sm);
          cursor: pointer;
          transition: var(--transition);
        }

        .admin-action-row:hover {
          background-color: var(--color-primary-light);
          border-color: var(--color-primary);
        }

        @media (max-width: 1024px) {
          .admin-dashboard-page .grid-4 {
            grid-template-columns: repeat(2, 1fr) !important;
          }
          .admin-dashboard-page .grid-2 {
            grid-template-columns: 1fr !important;
          }
        }

        @media (max-width: 768px) {
          .admin-dashboard-page .grid-4 {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
