import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminApi } from '../../api/adminApi';
import { useApp } from '../../context/AppContext';
import { TravelerVerification } from '../../types';
import { AlertTriangle, ArrowLeft, Check, Eye, Loader2, X } from 'lucide-react';
import { resolveResourceUrl } from '../../config/env';

const STATUSES = ['PENDING', 'APPROVED', 'REJECTED', 'ALL'] as const;

const getApiMessage = (error: any) =>
  error.response?.data?.message || error.message || 'An unexpected error occurred.';

export default function AdminVerifications() {
  const navigate = useNavigate();
  const { currentUser, currentRole } = useApp();
  const [status, setStatus] = useState<(typeof STATUSES)[number]>('PENDING');
  const [verifications, setVerifications] = useState<TravelerVerification[]>([]);
  const [selected, setSelected] = useState<TravelerVerification | null>(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | number | null>(null);
  const [remarks, setRemarks] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [error, setError] = useState('');

  const loadVerifications = async (pageIndex = page, selectedStatus = status) => {
    setLoading(true);
    setError('');
    try {
      const result = await adminApi.getVerifications(selectedStatus, pageIndex, 20);
      setVerifications(result.data);
      setTotalPages(result.totalPages);
      setPage(result.page);
    } catch (requestError: any) {
      setError(getApiMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole !== 'ADMIN') navigate('/dashboard');
    else void loadVerifications(page, status);
  }, [currentUser, currentRole, navigate, page, status]);

  if (!currentUser || currentRole !== 'ADMIN') return null;

  const getId = (verification: TravelerVerification) => verification.verificationId ?? verification.id;

  const openDetails = async (verification: TravelerVerification) => {
    const id = getId(verification);
    if (!id) {
      setError('This verification record has no ID.');
      return;
    }
    try {
      setError('');
      const detail = await adminApi.getVerification(id);
      setSelected(detail);
      setRemarks('');
      setRejectionReason('');
    } catch (requestError: any) {
      setError(getApiMessage(requestError));
    }
  };

  const handleApprove = async (verification: TravelerVerification) => {
    const id = getId(verification);
    if (!id) return setError('This verification record has no ID.');
    setActionId(id);
    setError('');
    try {
      await adminApi.approveVerification(id, remarks);
      setSelected(null);
      await loadVerifications(page, status);
    } catch (requestError: any) {
      setError(getApiMessage(requestError));
    } finally {
      setActionId(null);
    }
  };

  const handleReject = async (verification: TravelerVerification) => {
    const id = getId(verification);
    if (!id) return setError('This verification record has no ID.');
    if (!rejectionReason.trim()) {
      setError('Enter a rejection reason before rejecting this verification.');
      return;
    }
    setActionId(id);
    setError('');
    try {
      await adminApi.rejectVerification(id, rejectionReason, remarks);
      setSelected(null);
      await loadVerifications(page, status);
    } catch (requestError: any) {
      setError(getApiMessage(requestError));
    } finally {
      setActionId(null);
    }
  };

  const documentLink = (url?: string, label = 'Open document') => {
    const resolvedUrl = resolveResourceUrl(url);
    return resolvedUrl
      ? <a href={resolvedUrl} target="_blank" rel="noreferrer">{label}</a>
      : <span className="text-muted">Not provided</span>;
  };

  return (
    <div className="admin-verifications-page" style={{ textAlign: 'left' }}>
      <div className="wizard-header" style={{ marginBottom: '24px' }}>
        <button className="back-btn-text" onClick={() => navigate('/admin')}>
          <ArrowLeft size={18} /> Back to Dashboard
        </button>
        <h2 className="page-title">Traveler Verifications</h2>
      </div>

      {error && <div className="alert-message error-alert" role="alert" style={{ marginBottom: '16px' }}><AlertTriangle size={17} /> {error}</div>}

      <div className="tab-container" role="tablist" style={{ marginBottom: '20px' }}>
        {STATUSES.map(value => (
          <button
            key={value}
            className={`chip ${status === value ? 'selected' : ''}`}
            role="tab"
            aria-selected={status === value}
            onClick={() => { setStatus(value); setPage(0); }}
          >
            {value}
          </button>
        ))}
      </div>

      <div className="admin-table-container">
        {loading ? (
          <div className="card text-center" style={{ padding: '40px' }}><Loader2 className="animate-spin" size={28} style={{ margin: '0 auto 12px' }} /><p className="text-muted">Loading verifications...</p></div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr><th>Traveler</th><th>Verification code</th><th>Government ID</th><th>Vehicle</th><th>Submitted</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {verifications.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '32px' }}>No verifications found.</td></tr>
              ) : verifications.map((verification, index) => {
                const id = getId(verification);
                return (
                  <tr key={id ?? `verification-${index}`}>
                    <td>
                      <strong>{verification.userName || verification.fullName || 'Traveler'}</strong>
                      <div className="text-muted" style={{ fontSize: '12px' }}>{verification.userEmail || ''}</div>
                      <div className="text-muted" style={{ fontSize: '12px' }}>{verification.userMobile || verification.phone || ''}</div>
                    </td>
                    <td>{verification.verificationCode || '—'}</td>
                    <td>{verification.governmentIdType || '—'}<div className="text-muted" style={{ fontSize: '12px' }}>{verification.governmentIdNumber || ''}</div></td>
                    <td>{verification.vehicleType || '—'}<div className="text-muted" style={{ fontSize: '12px' }}>{verification.vehicleNumber || ''}</div></td>
                    <td>{verification.submittedAt ? new Date(verification.submittedAt).toLocaleString() : '—'}</td>
                    <td><span className={`badge ${verification.status === 'APPROVED' ? 'badge-completed' : verification.status === 'REJECTED' ? 'badge-cancelled' : 'badge-pending'}`}>{verification.status}</span></td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => void openDetails(verification)}><Eye size={14} /> Details</button>
                        {verification.status === 'PENDING' && (
                          <button
                            className="btn btn-primary btn-sm"
                            disabled={actionId === id}
                            onClick={() => { setSelected(verification); setRemarks(''); setRejectionReason(''); }}
                          >
                            {actionId === id ? <Loader2 className="animate-spin" size={14} /> : <Check size={14} />} Approve/Reject
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {!loading && totalPages > 1 && (
        <div className="pagination-controls" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px', marginTop: '24px' }}>
          <button className="btn btn-secondary" disabled={page === 0} onClick={() => setPage(current => current - 1)}>Previous</button>
          <span>Page {page + 1} of {totalPages}</span>
          <button className="btn btn-secondary" disabled={page >= totalPages - 1} onClick={() => setPage(current => current + 1)}>Next</button>
        </div>
      )}

      {selected && (
        <div className="modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget && actionId === null) setSelected(null); }}>
          <div className="modal-content card verification-detail-modal" role="dialog" aria-modal="true" aria-labelledby="verification-detail-title">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <h3 id="verification-detail-title" style={{ margin: 0 }}>Traveler verification details</h3>
              <button className="btn btn-secondary btn-sm" aria-label="Close" onClick={() => setSelected(null)} disabled={actionId !== null}><X size={16} /></button>
            </div>
            <div className="verification-details-grid">
              <div><span className="text-muted">Verification code</span><strong>{selected.verificationCode || '—'}</strong></div>
              <div><span className="text-muted">Status</span><strong>{selected.status}</strong></div>
              <div><span className="text-muted">Name</span><strong>{selected.userName || selected.fullName || '—'}</strong></div>
              <div><span className="text-muted">Email</span><strong>{selected.userEmail || '—'}</strong></div>
              <div><span className="text-muted">Mobile</span><strong>{selected.userMobile || selected.phone || '—'}</strong></div>
              <div><span className="text-muted">Submitted</span><strong>{selected.submittedAt ? new Date(selected.submittedAt).toLocaleString() : '—'}</strong></div>
              <div><span className="text-muted">Government ID</span><strong>{selected.governmentIdType || '—'} — {selected.governmentIdNumber || '—'}</strong></div>
              <div><span className="text-muted">Government ID document</span>{documentLink(selected.governmentIdUrl)}</div>
              <div><span className="text-muted">Selfie</span>{documentLink(selected.selfieUrl, 'View selfie')}</div>
              <div><span className="text-muted">Vehicle</span><strong>{selected.vehicleType || '—'} — {selected.vehicleNumber || '—'}</strong></div>
              <div><span className="text-muted">Driving license number</span><strong>{selected.drivingLicenseNumber || '—'}</strong></div>
              <div><span className="text-muted">Driving license</span>{documentLink(selected.drivingLicenseUrl)}</div>
              <div className="verification-detail-wide"><span className="text-muted">Address</span><strong>{selected.address || '—'}</strong></div>
              <div className="verification-detail-wide">
                <span className="text-muted">Additional documents</span>
                {(selected.documents || []).length ? (selected.documents || []).map((document, index) => (
                  <div key={`${document.documentType}-${index}`} className="verification-document-row">
                    <strong>{document.documentType}{document.documentNumber ? ` — ${document.documentNumber}` : ''}</strong>
                    {documentLink(document.documentUrl)}
                  </div>
                )) : <span className="text-muted">No additional documents</span>}
              </div>
            </div>

            {selected.status === 'PENDING' && (
              <>
                <label className="verification-field" style={{ marginTop: '18px' }}>
                  <span className="form-label">Remarks (optional)</span>
                  <textarea className="form-control" rows={2} value={remarks} onChange={event => setRemarks(event.target.value)} />
                </label>
                <label className="verification-field" style={{ marginTop: '12px' }}>
                  <span className="form-label">Rejection reason (required to reject)</span>
                  <textarea className="form-control" rows={2} value={rejectionReason} onChange={event => setRejectionReason(event.target.value)} />
                </label>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '18px' }}>
                  <button className="btn btn-secondary" disabled={actionId !== null} onClick={() => void handleReject(selected)}>
                    {actionId === getId(selected) ? <Loader2 className="animate-spin" size={15} /> : <X size={15} />} Reject
                  </button>
                  <button className="btn btn-primary" disabled={actionId !== null} onClick={() => void handleApprove(selected)}>
                    {actionId === getId(selected) ? <Loader2 className="animate-spin" size={15} /> : <Check size={15} />} Approve
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <style>{`
        .admin-verifications-page .chip { border: 1px solid var(--color-border); background: transparent; padding: 8px 14px; cursor: pointer; }
        .admin-verifications-page .chip.selected { border-color: var(--color-primary); color: var(--color-primary); }
        .verification-detail-modal { width: min(760px, 94vw); max-height: 88vh; overflow-y: auto; padding: 24px; }
        .verification-details-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
        .verification-details-grid > div { display: flex; flex-direction: column; gap: 4px; min-width: 0; overflow-wrap: anywhere; }
        .verification-detail-wide { grid-column: 1 / -1; }
        .verification-document-row { display: flex; justify-content: space-between; gap: 12px; padding: 8px 0; border-bottom: 1px solid var(--color-border); }
        .modal-backdrop { position: fixed; inset: 0; z-index: 1000; background: rgba(0,0,0,.5); display: flex; justify-content: center; align-items: center; padding: 16px; }
        @media (max-width: 600px) { .verification-details-grid { grid-template-columns: 1fr; } .verification-detail-wide { grid-column: auto; } }
      `}</style>
    </div>
  );
}
