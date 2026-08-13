import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { AdminService } from '../../services/api';
import { ArrowLeft, Search, Star, ShieldCheck, UserMinus, ShieldAlert } from 'lucide-react';

export default function AdminTravelers() {
  const navigate = useNavigate();
  const appState = useApp();
  const { users, orders, currentUser, currentRole, toggleUserVerification, blockUser } = appState;

  // Protection
  useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole !== 'ADMIN') navigate('/dashboard');
  }, [currentUser, currentRole, navigate]);

  const [searchQuery, setSearchQuery] = useState('');

  if (!currentUser) return null;

  // Filter users who are Travelers (or have ever toggled Traveler role)
  // Let's filter by role === 'TRAVELER'
  const travelersList = users.filter(u => u.role === 'TRAVELER' || u.id === 'user_traveler');

  const getFilteredTravelers = () => {
    let list = [...travelersList];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(u => 
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.mobile.includes(q)
      );
    }
    return list;
  };

  const filteredTravelers = getFilteredTravelers();

  const handleVerifyToggle = async (userId) => {
    await AdminService.toggleUserVerification(userId, appState);
  };

  const handleSuspendToggle = async (userId) => {
    await AdminService.blockUser(userId, appState);
  };

  return (
    <div className="admin-travelers-page" style={{ textAlign: 'left' }}>
      <div className="wizard-header" style={{ marginBottom: '24px' }}>
        <button className="back-btn-text" onClick={() => navigate('/admin')}>
          <ArrowLeft size={18} /> Back to Dashboard
        </button>
        <h2 className="page-title">Travelers Vetting</h2>
      </div>

      <div className="search-filter-container card" style={{ marginBottom: '24px', padding: '16px' }}>
        <div className="input-with-icon">
          <Search className="input-icon-left" size={18} />
          <input
            type="text"
            className="form-control padded-left"
            placeholder="Search travelers by name, email, or mobile..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Traveler</th>
              <th>Vetting Badge</th>
              <th>Rating Score</th>
              <th>Trips Finished</th>
              <th>Active Job ID</th>
              <th>Earnings Net</th>
              <th>Standing</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTravelers.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '32px' }}>
                  No travelers found.
                </td>
              </tr>
            ) : (
              filteredTravelers.map(traveler => {
                const travelerJobs = orders.filter(o => o.travelerId === traveler.id);
                const tripsFinished = travelerJobs.filter(o => o.status === 'DELIVERED').length;
                const activeJob = travelerJobs.find(o => ['MATCHED', 'PICKED_UP', 'IN_TRANSIT'].includes(o.status));
                
                const earnings = travelerJobs
                  .filter(o => o.status === 'DELIVERED')
                  .reduce((sum, o) => sum + (o.priceDetails.total - o.priceDetails.serviceFee), 0);

                return (
                  <tr key={traveler.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img src={traveler.profileImage} alt={traveler.name} style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
                        <div>
                          <span className="font-semibold">{traveler.name}</span>
                          <div className="text-muted" style={{ fontSize: '11px' }}>{traveler.mobile}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span 
                        className={`badge ${traveler.verified ? 'badge-completed' : 'badge-pending'}`}
                        style={{ cursor: 'pointer' }}
                        onClick={() => handleVerifyToggle(traveler.id)}
                      >
                        {traveler.verified ? 'Verified' : 'Unverified'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Star size={12} fill="var(--color-warning)" stroke="none" />
                        <span className="font-semibold">{traveler.rating}</span>
                      </div>
                    </td>
                    <td className="font-semibold">{tripsFinished} trips</td>
                    <td>
                      {activeJob ? (
                        <span className="badge badge-active" style={{ fontFamily: 'monospace' }}>
                          {activeJob.id.slice(0, 8)}...
                        </span>
                      ) : (
                        <span className="text-muted" style={{ fontStyle: 'italic', fontSize: '13px' }}>Idle</span>
                      )}
                    </td>
                    <td className="font-bold text-success" style={{ color: 'var(--color-success)' }}>
                      ₹{earnings}
                    </td>
                    <td>
                      <span className={`badge ${traveler.status === 'blocked' ? 'badge-cancelled' : 'badge-completed'}`}>
                        {traveler.status === 'blocked' ? 'Suspended' : 'Active'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button 
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '6px 8px', minWidth: 'auto' }}
                          title="Toggle Verification"
                          onClick={() => handleVerifyToggle(traveler.id)}
                        >
                          <ShieldCheck size={14} />
                        </button>
                        <button 
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '6px 8px', minWidth: 'auto', color: traveler.status === 'blocked' ? 'var(--color-success)' : 'var(--color-warning)' }}
                          title={traveler.status === 'blocked' ? 'Re-activate Account' : 'Suspend Account'}
                          onClick={() => handleSuspendToggle(traveler.id)}
                        >
                          {traveler.status === 'blocked' ? <ShieldCheck size={14} /> : <UserMinus size={14} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
