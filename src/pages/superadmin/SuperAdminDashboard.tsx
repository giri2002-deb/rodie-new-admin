import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { superAdminApi } from '../../api/superAdminApi';
import { ShieldAlert, Users, LayoutDashboard, Activity } from 'lucide-react';

export default function SuperAdminDashboard() {
  const navigate = useNavigate();
  const { currentUser, currentRole } = useApp();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole !== 'SUPER_ADMIN') navigate('/dashboard');
    else loadStats();
  }, [currentUser, currentRole, navigate]);

  const loadStats = async () => {
    try {
      const data = await superAdminApi.getStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load super admin stats', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="card text-center" style={{ padding: '40px' }}><p>Loading Super Admin Dashboard...</p></div>;
  }

  return (
    <div className="superadmin-dashboard">
      <div className="wizard-header" style={{ marginBottom: '24px' }}>
        <h2 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldAlert color="var(--color-primary)" />
          Super Admin Dashboard
        </h2>
        <p className="text-muted">System-level overview and administrative controls.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card card">
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(24, 191, 203, 0.1)' }}>
            <Users color="var(--color-primary)" size={24} />
          </div>
          <div className="stat-details">
            <h3>{stats?.totalUsers || 0}</h3>
            <p>Total Users</p>
          </div>
        </div>
        <div className="stat-card card">
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(255, 152, 0, 0.1)' }}>
            <ShieldAlert color="#FF9800" size={24} />
          </div>
          <div className="stat-details">
            <h3>{stats?.totalAdmins || 0}</h3>
            <p>Total Admins</p>
          </div>
        </div>
        <div className="stat-card card">
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(76, 175, 80, 0.1)' }}>
            <Activity color="#4CAF50" size={24} />
          </div>
          <div className="stat-details">
            <h3>{stats?.activeUsers || 0}</h3>
            <p>Active Users</p>
          </div>
        </div>
      </div>

      <div className="dashboard-actions card" style={{ marginTop: '24px', padding: '24px' }}>
        <h3 style={{ marginTop: 0, marginBottom: '16px' }}>Quick Actions</h3>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => navigate('/super-admin/users')}>
            <Users size={18} style={{ marginRight: '8px' }}/> Manage Users
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/super-admin/admins')}>
            <ShieldAlert size={18} style={{ marginRight: '8px' }}/> Manage Admins
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/admin')}>
            <LayoutDashboard size={18} style={{ marginRight: '8px' }}/> Switch to Admin View
          </button>
        </div>
      </div>

      <style>{`
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
        }
        .stat-card {
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .stat-icon-wrapper {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .stat-details h3 {
          margin: 0;
          font-size: 24px;
          font-weight: 700;
        }
        .stat-details p {
          margin: 0;
          color: var(--color-text-secondary);
          font-size: 13px;
          font-weight: 500;
        }
      `}</style>
    </div>
  );
}
