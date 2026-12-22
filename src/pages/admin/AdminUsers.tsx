import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { adminApi } from '../../api/adminApi';
import { ArrowLeft, Search, UserCheck, ShieldX, Trash2 } from 'lucide-react';

export default function AdminUsers() {
  const navigate = useNavigate();
  const { currentUser, currentRole } = useApp();

  const [users, setUsers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole !== 'ADMIN') navigate('/dashboard');
    else loadUsers(page);
  }, [currentUser, currentRole, navigate, page]);

  const loadUsers = async (pageIndex = 0) => {
    setLoading(true);
    try {
      const result = await adminApi.getUsers(pageIndex, 20);
      setUsers(result.data || []);
      setTotalPages(result.totalPages);
      setPage(result.page);
    } catch (err) {
      console.error('Failed to load users', err);
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) return null;

  const handleToggleVerify = async (userId: string) => {
    try {
      await adminApi.toggleUserVerification(userId);
      loadUsers(page);
    } catch (err) { console.error(err); }
  };

  const [editingRoleUser, setEditingRoleUser] = useState<any>(null);
  const [newRole, setNewRole] = useState<string>('');

  const handleEditRole = (user: any) => {
    setEditingRoleUser(user);
    setNewRole(user.role === 'TRAVELER' ? 'TRAVELER' : 'SENDER');
  };

  const confirmRoleUpdate = async () => {
    if (!editingRoleUser) return;
    try {
      await adminApi.updateUserRole(editingRoleUser.id, newRole);
      loadUsers(page);
    } catch (err) {
      console.error(err);
    } finally {
      setEditingRoleUser(null);
    }
  };

  const handleBlockUser = async (userId: string, isActive: boolean) => {
    if (window.confirm('Change this user\'s block status?')) {
      try {
        await adminApi.blockUser(userId, isActive);
        loadUsers();
      } catch (err) { console.error(err); }
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (window.confirm('Permanently delete this user?')) {
      try {
        await adminApi.deleteUser(userId);
        loadUsers();
      } catch (err) { console.error(err); }
    }
  };

  const filteredUsers = users.filter(u => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q || u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q) || u.mobile?.includes(q);
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="admin-users-page" style={{ textAlign: 'left' }}>
      <div className="wizard-header" style={{ marginBottom: '24px' }}>
        <button className="back-btn-text" onClick={() => navigate('/admin')}>
          <ArrowLeft size={18} /> Back to Dashboard
        </button>
        <h2 className="page-title">Users Management</h2>
      </div>

      <div className="search-filter-container card" style={{ marginBottom: '24px', padding: '16px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        <div className="input-with-icon" style={{ flex: 2, minWidth: '240px' }}>
          <Search className="input-icon-left" size={18} />
          <input type="text" className="form-control padded-left" placeholder="Search users by name, email, or mobile..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
        <select className="form-control" style={{ flex: 1, minWidth: '150px' }} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="ALL">All Roles</option>
          <option value="SENDER">Senders</option>
          <option value="TRAVELER">Travelers</option>
          <option value="ADMIN">Admins</option>
        </select>
      </div>

      <div className="admin-table-container">
        {loading ? (
          <div className="card text-center" style={{ padding: '40px' }}>
            <p className="text-muted">Loading users...</p>
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Mobile</th>
                <th>Role</th>
                <th>Verification</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '32px' }}>No users found matching current filters.</td>
                </tr>
              ) : (
                filteredUsers.map(user => (
                  <tr key={user.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img src={user.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'U')}&background=18BFCB&color=fff`} alt={user.name} style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
                        <span className="font-semibold">{user.name}</span>
                      </div>
                    </td>
                    <td>{user.email}</td>
                    <td>{user.mobile}</td>
                    <td>
                      <span 
                        className={`badge ${user.role === 'ADMIN' ? 'badge-cancelled' : user.role === 'TRAVELER' ? 'badge-completed' : 'badge-active'}`}
                        style={{ cursor: user.role !== 'ADMIN' ? 'pointer' : 'default' }}
                        onClick={() => user.role !== 'ADMIN' && handleEditRole(user)}
                        title="Click to edit role"
                      >
                        {user.role}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${user.verified ? 'badge-completed' : 'badge-pending'}`} style={{ cursor: 'pointer' }} onClick={() => handleToggleVerify(user.id)}>
                        {user.verified ? 'Verified' : 'Unverified'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${user.status === 'blocked' ? 'badge-cancelled' : 'badge-completed'}`}>
                        {user.status === 'blocked' ? 'Blocked' : 'Active'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn btn-secondary btn-sm" style={{ padding: '6px 8px', minWidth: 'auto' }} title="Toggle verification" onClick={() => handleToggleVerify(user.id)}>
                          <UserCheck size={14} />
                        </button>
                        <button className="btn btn-secondary btn-sm" style={{ padding: '6px 8px', minWidth: 'auto', color: user.status === 'blocked' ? 'var(--color-success)' : 'var(--color-warning)' }} onClick={() => handleBlockUser(user.id, user.status === 'blocked')}>
                          <ShieldX size={14} />
                        </button>
                        {user.id !== currentUser.id && (
                          <button className="btn btn-secondary btn-sm" style={{ padding: '6px 8px', minWidth: 'auto', color: 'var(--color-error)' }} onClick={() => handleDeleteUser(user.id)}>
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {!loading && totalPages > 1 && (
        <div className="pagination-controls" style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '24px' }}>
          <button className="btn btn-secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
          <span style={{ padding: '8px 16px', backgroundColor: 'var(--color-bg-secondary)', borderRadius: '4px' }}>
            Page {page + 1} of {totalPages}
          </span>
          <button className="btn btn-secondary" disabled={page >= totalPages - 1} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}

      {editingRoleUser && (
        <div className="modal-backdrop" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="modal-content card" style={{ padding: '24px', width: '400px', maxWidth: '90%' }}>
            <h3 style={{ marginTop: 0 }}>Change User Role</h3>
            <p>Update role for <strong>{editingRoleUser.name}</strong>:</p>
            <div className="form-group" style={{ marginTop: '16px' }}>
              <select className="form-control" value={newRole} onChange={e => setNewRole(e.target.value)}>
                <option value="SENDER">SENDER</option>
                <option value="TRAVELER">TRAVELER</option>
              </select>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
              <button className="btn btn-secondary" onClick={() => setEditingRoleUser(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={confirmRoleUpdate}>Save</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .admin-users-page { text-align: left; }
        .input-with-icon { position: relative; }
        .input-icon-left { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--color-text-secondary); pointer-events: none; }
        .form-control.padded-left { padding-left: 42px; }
      `}</style>
    </div>
  );
}
