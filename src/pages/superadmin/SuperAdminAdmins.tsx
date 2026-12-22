import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { superAdminApi } from '../../api/superAdminApi';
import { ArrowLeft, UserPlus, ShieldAlert, ShieldX } from 'lucide-react';

export default function SuperAdminAdmins() {
  const navigate = useNavigate();
  const { currentUser, currentRole } = useApp();

  const [admins, setAdmins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');

  useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole !== 'SUPER_ADMIN') navigate('/dashboard');
    else loadAdmins();
  }, [currentUser, currentRole, navigate]);

  const loadAdmins = async () => {
    setLoading(true);
    try {
      const result = await superAdminApi.getAdmins();
      setAdmins(result.data || []);
    } catch (err) {
      console.error('Failed to load admins', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAdmin = async () => {
    if (!newAdminEmail || !newAdminPassword) return;
    try {
      await superAdminApi.createAdmin({ email: newAdminEmail, password: newAdminPassword, role: 'ADMIN' });
      setShowCreateModal(false);
      setNewAdminEmail('');
      setNewAdminPassword('');
      loadAdmins();
    } catch (err) {
      console.error('Failed to create admin', err);
      alert('Failed to create admin');
    }
  };

  const handleBlockAdmin = async (userId: string, isActive: boolean) => {
    if (window.confirm('Change this admin\'s block status?')) {
      try {
        await superAdminApi.blockUser(userId, isActive);
        loadAdmins();
      } catch (err) { console.error(err); }
    }
  };

  return (
    <div className="admin-users-page" style={{ textAlign: 'left' }}>
      <div className="wizard-header" style={{ marginBottom: '24px' }}>
        <button className="back-btn-text" onClick={() => navigate('/super-admin')}>
          <ArrowLeft size={18} /> Back to Dashboard
        </button>
        <h2 className="page-title">Manage Admins</h2>
      </div>

      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <p className="text-muted">List of all users with ADMIN or SUPER_ADMIN access.</p>
        <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
          <UserPlus size={18} style={{ marginRight: '8px' }} /> Create Admin
        </button>
      </div>

      <div className="admin-table-container">
        {loading ? (
          <div className="card text-center" style={{ padding: '40px' }}><p className="text-muted">Loading admins...</p></div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Admin Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {admins.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: '32px' }}>No admins found.</td></tr>
              ) : (
                admins.map(admin => (
                  <tr key={admin.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span className="font-semibold">{admin.name}</span>
                      </div>
                    </td>
                    <td>{admin.email}</td>
                    <td>
                      <span className={`badge ${admin.role === 'SUPER_ADMIN' ? 'badge-cancelled' : 'badge-completed'}`}>
                        {admin.role}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${admin.status === 'blocked' ? 'badge-cancelled' : 'badge-active'}`}>
                        {admin.status === 'blocked' ? 'Blocked' : 'Active'}
                      </span>
                    </td>
                    <td>
                      {admin.id !== currentUser?.id && admin.role !== 'SUPER_ADMIN' && (
                        <button className="btn btn-secondary btn-sm" style={{ padding: '6px 8px', minWidth: 'auto', color: admin.status === 'blocked' ? 'var(--color-success)' : 'var(--color-warning)' }} onClick={() => handleBlockAdmin(admin.id, admin.status === 'blocked')}>
                          <ShieldX size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {showCreateModal && (
        <div className="modal-backdrop" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="modal-content card" style={{ padding: '24px', width: '400px', maxWidth: '90%' }}>
            <h3 style={{ marginTop: 0 }}>Create New Admin</h3>
            <div className="form-group" style={{ marginTop: '16px' }}>
              <label className="form-label">Email</label>
              <input type="email" className="form-control" value={newAdminEmail} onChange={e => setNewAdminEmail(e.target.value)} placeholder="admin@roadparcel.com" />
            </div>
            <div className="form-group" style={{ marginTop: '16px' }}>
              <label className="form-label">Temporary Password</label>
              <input type="password" className="form-control" value={newAdminPassword} onChange={e => setNewAdminPassword(e.target.value)} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
              <button className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleCreateAdmin}>Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
