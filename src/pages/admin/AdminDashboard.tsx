import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { adminApi } from '../../api/adminApi';
import { Users, Package, CreditCard, Award, TrendingUp } from 'lucide-react';

interface AdminStats {
  totalUsers: number;
  travelers: number;
  senders: number;
  totalOrders: number;
  completed: number;
  activeDeliveries: number;
  revenue: number;
  pendingApps: number;
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { currentUser, currentRole } = useApp();

  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0, travelers: 0, senders: 0,
    totalOrders: 0, completed: 0, activeDeliveries: 0,
    revenue: 0, pendingApps: 0
  });

  useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole !== 'ADMIN') navigate('/dashboard');
  }, [currentUser, currentRole, navigate]);

  useEffect(() => {
    if (currentUser && currentRole === 'ADMIN') {
      adminApi.getStats().then(data => {
        if (data) setStats(data);
      }).catch(err => console.warn('Failed to fetch admin stats:', err.message));
    }
  }, [currentUser, currentRole]);

  if (!currentUser) return null;

  return (
    <div className="admin-dashboard-page" style={{ textAlign: 'left' }}>
      <div className="wizard-header" style={{ marginBottom: '24px' }}>
        <h2 className="page-title">Admin Dashboard</h2>
        <p className="text-muted">ROADIE marketplace analytics supervisor control board</p>
      </div>

      {/* Stats grid */}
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

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr', gap: '24px' }}>
        {/* Chart Card */}
        <div className="card">
          <h3 className="card-title font-bold" style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp size={18} color="var(--color-primary)" /> Weekly Orders Overview
          </h3>
          <div className="chart-container" style={{ width: '100%', height: '220px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', paddingBottom: '20px', borderBottom: '1px solid var(--color-border)' }}>
            {[['Mon', 40], ['Tue', 80], ['Wed', 60], ['Thu', 140, true], ['Fri', 90], ['Sat', 110], ['Sun', 160]].map(([day, h, active]) => (
              <div key={day as string} className="bar-wrapper">
                <div className={`chart-bar ${active ? 'active' : ''}`} style={{ height: `${h}px` }}>
                  <span className="bar-tooltip">{Math.round(Number(h) / 20)} Orders</span>
                </div>
                <span className="bar-day">{day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Matching Control */}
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
              <span className="text-muted" style={{ display: 'block', fontSize: '12px' }}>Shipments currently in transit</span>
            </div>
            <span className="badge badge-active" style={{ fontSize: '12px', padding: '6px 10px' }}>{stats.activeDeliveries} Active</span>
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
        .admin-dashboard-page { text-align: left; }
        .admin-stat-card { display: flex; align-items: center; gap: 16px; cursor: pointer; }
        .admin-stat-icon-wrapper { width: 44px; height: 44px; border-radius: var(--radius-sm); display: flex; align-items: center; justify-content: center; }
        .blue-bg { background-color: rgba(66, 133, 244, 0.15); }
        .green-bg { background-color: var(--color-success-light); }
        .cyan-bg { background-color: var(--color-primary-light); }
        .orange-bg { background-color: var(--color-warning-light); }
        .stat-lbl { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; display: block; }
        .stat-val { font-size: 24px; color: var(--color-text); line-height: 1.2; margin-top: 2px; }
        .bar-wrapper { display: flex; flex-direction: column; align-items: center; gap: 8px; flex: 1; }
        .chart-bar { width: 24px; background-color: var(--color-border); border-radius: 4px; position: relative; cursor: pointer; transition: var(--transition); }
        .chart-bar:hover, .chart-bar.active { background-color: var(--color-primary); }
        .bar-tooltip { position: absolute; top: -28px; left: 50%; transform: translateX(-50%); background-color: #202124; color: white; font-size: 10px; padding: 2px 6px; border-radius: 4px; opacity: 0; white-space: nowrap; transition: var(--transition); pointer-events: none; }
        .chart-bar:hover .bar-tooltip { opacity: 1; }
        .bar-day { font-size: 11px; color: var(--color-text-secondary); font-weight: 600; }
        .admin-action-row { display: flex; justify-content: space-between; align-items: center; padding: 12px; border: 1px solid var(--color-border); border-radius: var(--radius-sm); cursor: pointer; transition: var(--transition); }
        .admin-action-row:hover { background-color: var(--color-primary-light); border-color: var(--color-primary); }
        @media (max-width: 1024px) {
          .admin-dashboard-page .grid-4 { grid-template-columns: repeat(2, 1fr) !important; }
          .admin-dashboard-page [style*="grid-template-columns: 2fr 1.2fr"] { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 768px) {
          .admin-dashboard-page .grid-4 { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
