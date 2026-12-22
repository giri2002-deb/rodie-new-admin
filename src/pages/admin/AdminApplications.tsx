import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { adminApi } from '../../api/adminApi';
import { ArrowLeft, Search, Check, X } from 'lucide-react';

export default function AdminApplications() {
  const navigate = useNavigate();
  const { currentUser, currentRole } = useApp();
  const [applications, setApplications] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole !== 'ADMIN') navigate('/dashboard');
    else loadApplications(page);
  }, [currentUser, currentRole, navigate, page]);

  const loadApplications = async (pageIndex = 0) => {
    setLoading(true);
    try {
      const result = await adminApi.getApplications(pageIndex, 20);
      setApplications(result.data || []);
      setTotalPages(result.totalPages);
      setPage(result.page);
    } catch (err) {
      console.error('Failed to load applications', err);
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) return null;

  const handleApprove = async (appId: string) => {
    if (window.confirm('Force accept this traveler application?')) {
      try {
        await adminApi.approveApplication(appId);
        loadApplications();
      } catch (err) { console.error(err); }
    }
  };

  const handleReject = async (appId: string) => {
    if (window.confirm('Force reject this traveler application?')) {
      try {
        await adminApi.rejectApplication(appId);
        loadApplications();
      } catch (err) { console.error(err); }
    }
  };

  const filteredApps = applications.filter(app => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return app.id?.toLowerCase().includes(q) || app.travelerName?.toLowerCase().includes(q) || app.senderName?.toLowerCase().includes(q);
  });

  return (
    <div className="admin-applications-page" style={{ textAlign: 'left' }}>
      <div className="wizard-header" style={{ marginBottom: '24px' }}>
        <button className="back-btn-text" onClick={() => navigate('/admin')}>
          <ArrowLeft size={18} /> Back to Dashboard
        </button>
        <h2 className="page-title">Applications & Traveler Matches</h2>
      </div>

      <div className="search-filter-container card" style={{ marginBottom: '24px', padding: '16px' }}>
        <div className="input-with-icon">
          <Search className="input-icon-left" size={18} />
          <input type="text" className="form-control padded-left" placeholder="Search applications..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
      </div>

      <div className="admin-table-container">
        {loading ? (
          <div className="card text-center" style={{ padding: '40px' }}><p className="text-muted">Loading applications...</p></div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Application ID</th>
                <th>Traveler</th>
                <th>Parcel</th>
                <th>Route</th>
                <th>Status</th>
                <th>Applied At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredApps.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '32px' }}>No applications found.</td></tr>
              ) : (
                filteredApps.map((app, idx) => (
                  <tr key={app.id || idx}>
                    <td className="font-semibold" style={{ fontFamily: 'monospace' }}>{app.id?.slice(0, 10)}...</td>
                    <td>{app.travelerName || app.travelerId}</td>
                    <td>{app.parcelId?.slice(0, 10) || '—'}...</td>
                    <td style={{ fontSize: '13px' }}>{app.routeFrom} → {app.routeTo}</td>
                    <td>
                      <span className={`badge ${app.status === 'ACCEPTED' ? 'badge-completed' : app.status === 'REJECTED' ? 'badge-cancelled' : 'badge-pending'}`}>
                        {app.status || 'PENDING'}
                      </span>
                    </td>
                    <td>{app.appliedAt?.split('T')[0] || '—'}</td>
                    <td>
                      {(!app.status || app.status === 'PENDING') ? (
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button className="btn btn-secondary btn-sm" style={{ padding: '6px 8px', minWidth: 'auto', color: 'var(--color-success)' }} onClick={() => handleApprove(app.id)}>
                            <Check size={14} />
                          </button>
                          <button className="btn btn-secondary btn-sm" style={{ padding: '6px 8px', minWidth: 'auto', color: 'var(--color-error)' }} onClick={() => handleReject(app.id)}>
                            <X size={14} />
                          </button>
                        </div>
                      ) : (
                        <span className="text-muted" style={{ fontStyle: 'italic', fontSize: '13px' }}>Processed</span>
                      )}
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

      <style>{`
        .admin-applications-page { text-align: left; }
        .input-with-icon { position: relative; }
        .input-icon-left { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--color-text-secondary); pointer-events: none; }
        .form-control.padded-left { padding-left: 42px; }
      `}</style>
    </div>
  );
}
