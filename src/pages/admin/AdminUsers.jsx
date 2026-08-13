import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { AdminService } from '../../services/api';
import { ArrowLeft, Search, UserCheck, ShieldAlert, Trash2, ShieldX, UserMinus } from 'lucide-react';

export default function AdminUsers() {
  const navigate = useNavigate();
  const appState = useApp();
  const { users, currentUser, currentRole, toggleUserVerification, blockUser, deleteUser } = appState;

  // Protection
  useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole !== 'ADMIN') navigate('/dashboard');
  }, [currentUser, currentRole, navigate]);

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  if (!currentUser) return null;

  const handleToggleVerify = async (userId) => {
    await AdminService.toggleUserVerification(userId, appState);
  };

  const handleBlockUser = async (userId) => {
    if (window.confirm('Are you sure you want to change this user\'s block status?')) {
      await AdminService.blockUser(userId, appState);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('WARNING: Are you sure you want to permanently delete this user account?')) {
      await AdminService.deleteUser(userId, appState);
    }
  };

  const getFilteredUsers = () => {
    let list = [...users];

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(u => 
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.mobile.includes(q)
      );
    }

    // Role filter
    if (roleFilter !== 'ALL') {
      list = list.filter(u => u.role === roleFilter);
    }

    return list;
  };

  const filteredUsers = getFilteredUsers();

  return (
    <div className="admin-users-page" style={{ textAlign: 'left' }}>
      <div className="wizard-header" style={{ marginBottom: '24px' }}>
        <button className="back-btn-text" onClick={() => navigate('/admin')}>
          <ArrowLeft size={18} /> Back to Dashboard
        </button>
        <h2 className="page-title">Users CRUD Management</h2>
      </div>

      {/* Filter and search bar */}
      <div className="search-filter-container card" style={{ marginBottom: '24px', padding: '16px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        <div className="input-with-icon" style={{ flex: 2, minWidth: '240px' }}>
          <Search className="input-icon-left" size={18} />
          <input
            type="text"
            className="form-control padded-left"
            placeholder="Search users by name, email, or mobile..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <select className="form-control" style={{ flex: 1, minWidth: '150px' }} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="ALL">All Roles</option>
          <option value="SENDER">Senders</option>
          <option value="TRAVELER">Travelers</option>
          <option value="ADMIN">Admins</option>
        </select>
      </div>

      {/* Users CRUD Table */}
      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Mobile</th>
              <th>Role</th>
              <th>Verification</th>
              <th>Status</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '32px' }}>
                  No users found matching current filters.
                </td>
              </tr>
            ) : (
              filteredUsers.map(user => (
                <tr key={user.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <img src={user.profileImage} alt={user.name} style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
                      <span className="font-semibold">{user.name}</span>
                    </div>
                  </td>
                  <td>{user.email}</td>
                  <td>{user.mobile}</td>
                  <td>
                    <span className={`badge ${user.role === 'ADMIN' ? 'badge-cancelled' : user.role === 'TRAVELER' ? 'badge-completed' : 'badge-active'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td>
                    <span 
                      className={`badge ${user.verified ? 'badge-completed' : 'badge-pending'}`} 
                      style={{ cursor: 'pointer' }}
                      onClick={() => handleToggleVerify(user.id)}
                    >
                      {user.verified ? 'Verified' : 'Unverified'}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${user.status === 'blocked' ? 'badge-cancelled' : 'badge-completed'}`}>
                      {user.status === 'blocked' ? 'Blocked' : 'Active'}
                    </span>
                  </td>
                  <td>{user.joined}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button 
                        className="btn btn-secondary btn-sm" 
                        style={{ padding: '6px 8px', minWidth: 'auto' }}
                        title="Toggle verification"
                        onClick={() => handleToggleVerify(user.id)}
                      >
                        <UserCheck size={14} />
                      </button>
                      <button 
                        className="btn btn-secondary btn-sm" 
                        style={{ padding: '6px 8px', minWidth: 'auto', color: user.status === 'blocked' ? 'var(--color-success)' : 'var(--color-warning)' }}
                        title={user.status === 'blocked' ? 'Activate user' : 'Block user'}
                        onClick={() => handleBlockUser(user.id)}
                      >
                        {user.status === 'blocked' ? <UserCheck size={14} /> : <ShieldX size={14} />}
                      </button>
                      {user.id !== currentUser.id && (
                        <button 
                          className="btn btn-secondary btn-sm" 
                          style={{ padding: '6px 8px', minWidth: 'auto', color: 'var(--color-error)' }}
                          title="Delete user account"
                          onClick={() => handleDeleteUser(user.id)}
                        >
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
      </div>
    </div>
  );
}
