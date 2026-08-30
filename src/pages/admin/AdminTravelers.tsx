import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { adminApi } from '../../api/adminApi';
import { ArrowLeft, Search, ShieldCheck, UserMinus, Star } from 'lucide-react';

export default function AdminTravelers() {
  const navigate = useNavigate();
  const { currentUser, currentRole } = useApp();
  const [travelers, setTravelers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole !== 'ADMIN') navigate('/dashboard');
    else loadTravelers();
  }, [currentUser, currentRole, navigate]);

  const loadTravelers = async () => {
    try {
      const data = await adminApi.getTravelers();
      setTravelers(data || []);
    } catch (err) {
      console.error('Failed to load travelers', err);
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) return null;

  const handleVerifyToggle = async (userId: string) => {
    try { await adminApi.toggleUserVerification(userId); loadTravelers(); } catch (err) { console.error(err); }
  };

  const handleSuspendToggle = async (userId: string) => {
    try { await adminApi.blockUser(userId); loadTravelers(); } catch (err) { console.error(err); }
  };

  const filteredTravelers = travelers.filter(t => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return t.name?.toLowerCase().includes(q) || t.email?.toLowerCase().includes(q) || t.mobile?.includes(q);
  });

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
          <input type="text" className="form-control padded-left" placeholder="Search travelers..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
      </div>

      <div className="admin-table-container">
        {loading ? (
          <div className="card text-center" style={{ padding: '40px' }}><p className="text-muted">Loading travelers...</p></div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Traveler</th>
                <th>Verification</th>
                <th>Rating</th>
                <th>Trips</th>
                <th>Earnings</th>
                <th>Standing</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTravelers.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '32px' }}>No travelers found.</td></tr>
              ) : (
                filteredTravelers.map(traveler => (
                  <tr key={traveler.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img src={traveler.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(traveler.name || 'T')}&background=18BFCB&color=fff`} alt={traveler.name} style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
                        <div>
                          <span className="font-semibold">{traveler.name}</span>
                          <div className="text-muted" style={{ fontSize: '11px' }}>{traveler.mobile}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${traveler.verified ? 'badge-completed' : 'badge-pending'}`} style={{ cursor: 'pointer' }} onClick={() => handleVerifyToggle(traveler.id)}>
                        {traveler.verified ? 'Verified' : 'Unverified'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Star size={12} fill="var(--color-warning)" stroke="none" />
                        <span className="font-semibold">{traveler.rating || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="font-semibold">{traveler.completedTrips || 0} trips</td>
                    <td className="font-bold" style={{ color: 'var(--color-success)' }}>₹{traveler.totalEarnings || 0}</td>
                    <td>
                      <span className={`badge ${traveler.status === 'blocked' ? 'badge-cancelled' : 'badge-completed'}`}>
                        {traveler.status === 'blocked' ? 'Suspended' : 'Active'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn btn-secondary btn-sm" style={{ padding: '6px 8px', minWidth: 'auto' }} onClick={() => handleVerifyToggle(traveler.id)}>
                          <ShieldCheck size={14} />
                        </button>
                        <button className="btn btn-secondary btn-sm" style={{ padding: '6px 8px', minWidth: 'auto', color: traveler.status === 'blocked' ? 'var(--color-success)' : 'var(--color-warning)' }} onClick={() => handleSuspendToggle(traveler.id)}>
                          <UserMinus size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      <style>{`
        .admin-travelers-page { text-align: left; }
        .input-with-icon { position: relative; }
        .input-icon-left { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--color-text-secondary); pointer-events: none; }
        .form-control.padded-left { padding-left: 42px; }
      `}</style>
    </div>
  );
}
