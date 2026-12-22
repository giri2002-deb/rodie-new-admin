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
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole !== 'ADMIN') navigate('/dashboard');
    else loadTravelers(page);
  }, [currentUser, currentRole, navigate, page]);

  const loadTravelers = async (pageIndex = 0) => {
    setLoading(true);
    try {
      const result = await adminApi.getTravelers(pageIndex, 20);
      setTravelers(result.data || []);
      setTotalPages(result.totalPages);
      setPage(result.page);
    } catch (err) {
      console.error('Failed to load travelers', err);
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) return null;

  const handleVerifyToggle = async (userId: string) => {
    if (!userId) return;
    try { await adminApi.toggleUserVerification(userId); loadTravelers(); } catch (err) { console.error(err); }
  };

  const handleSuspendToggle = async (userId: string, isActive: boolean) => {
    if (!userId) return;
    try { await adminApi.blockUser(userId, isActive); loadTravelers(); } catch (err) { console.error(err); }
  };

  const [verifyingUser, setVerifyingUser] = useState<any | null>(null);

  const handleVerifyClick = (traveler: any) => {
    setVerifyingUser(traveler);
  };

  const confirmVerification = async () => {
    if (!verifyingUser) return;
    try {
      await adminApi.toggleUserVerification(verifyingUser.id);
      loadTravelers(page);
    } catch (err) {
      console.error(err);
    } finally {
      setVerifyingUser(null);
    }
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
                filteredTravelers.map((traveler, index) => {
                  const travelerId = traveler.id;
                  return (
                  <tr key={travelerId || `traveler-${index}`}>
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
                      <span className={`badge ${traveler.verified ? 'badge-completed' : 'badge-pending'}`} style={{ cursor: travelerId ? 'pointer' : 'default' }} onClick={() => handleVerifyToggle(travelerId)}>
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
                        <button className="btn btn-secondary btn-sm" disabled={!travelerId} style={{ padding: '6px 8px', minWidth: 'auto' }} onClick={() => handleVerifyClick(traveler)}>
                          <ShieldCheck size={14} />
                        </button>
                        <button className="btn btn-secondary btn-sm" disabled={!travelerId} style={{ padding: '6px 8px', minWidth: 'auto', color: traveler.status === 'blocked' ? 'var(--color-success)' : 'var(--color-warning)' }} onClick={() => handleSuspendToggle(travelerId, traveler.status === 'blocked')}>
                          <UserMinus size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })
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

      {verifyingUser && (
        <div className="modal-backdrop" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="modal-content card" style={{ padding: '24px', width: '500px', maxWidth: '90%' }}>
            <h3 style={{ marginTop: 0, marginBottom: '16px', borderBottom: '1px solid var(--color-border)', paddingBottom: '12px' }}>Traveler Details & Verification</h3>
            <div style={{ display: 'flex', gap: '16px', marginBottom: '20px' }}>
              <img src={verifyingUser.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(verifyingUser.name || 'T')}&background=18BFCB&color=fff`} alt={verifyingUser.name} style={{ width: '64px', height: '64px', borderRadius: '8px', objectFit: 'cover' }} />
              <div>
                <h4 style={{ margin: '0 0 4px' }}>{verifyingUser.name}</h4>
                <p className="text-muted" style={{ margin: '0 0 4px', fontSize: '13px' }}>{verifyingUser.email}</p>
                <p className="text-muted" style={{ margin: 0, fontSize: '13px' }}>{verifyingUser.mobile}</p>
              </div>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px', backgroundColor: 'var(--color-bg-secondary)', padding: '16px', borderRadius: '8px' }}>
              <div><span className="text-muted" style={{ fontSize: '12px' }}>Rating</span><br/><strong>{verifyingUser.rating || 'N/A'}</strong></div>
              <div><span className="text-muted" style={{ fontSize: '12px' }}>Completed Trips</span><br/><strong>{verifyingUser.completedTrips || 0}</strong></div>
              <div><span className="text-muted" style={{ fontSize: '12px' }}>Total Earnings</span><br/><strong>₹{verifyingUser.totalEarnings || 0}</strong></div>
              <div><span className="text-muted" style={{ fontSize: '12px' }}>Account Status</span><br/><strong>{verifyingUser.status === 'blocked' ? 'Suspended' : 'Active'}</strong></div>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <h5 style={{ margin: '0 0 8px' }}>Documents</h5>
              <div style={{ padding: '12px', border: '1px dashed var(--color-border)', borderRadius: '4px', textAlign: 'center', color: 'var(--color-text-secondary)', fontSize: '13px' }}>
                ID Proof & License attached (Simulated)
              </div>
            </div>

            <p style={{ fontSize: '14px', marginBottom: '16px' }}>
              Are you sure you want to {verifyingUser.verified ? <strong>revoke verification</strong> : <strong>verify</strong>} this traveler?
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button className="btn btn-secondary" onClick={() => setVerifyingUser(null)}>Cancel</button>
              <button className={`btn ${verifyingUser.verified ? 'btn-secondary' : 'btn-primary'}`} onClick={confirmVerification}>
                {verifyingUser.verified ? 'Revoke Verification' : 'Approve Verification'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .admin-travelers-page { text-align: left; }
        .input-with-icon { position: relative; }
        .input-icon-left { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--color-text-secondary); pointer-events: none; }
        .form-control.padded-left { padding-left: 42px; }
      `}</style>
    </div>
  );
}
