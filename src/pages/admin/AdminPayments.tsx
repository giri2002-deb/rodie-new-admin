import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { adminApi } from '../../api/adminApi';
import { ArrowLeft, Search } from 'lucide-react';

export default function AdminPayments() {
  const navigate = useNavigate();
  const { currentUser, currentRole } = useApp();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole !== 'ADMIN') navigate('/dashboard');
    else loadPayments(page);
  }, [currentUser, currentRole, navigate, page]);

  const loadPayments = async (pageIndex = 0) => {
    setLoading(true);
    try {
      const result = await adminApi.getPayments(pageIndex, 20);
      setTransactions(result.data || []);
      setTotalPages(result.totalPages);
      setPage(result.page);
    } catch (err) {
      console.error('Failed to load payments', err);
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) return null;

  const filteredTxns = transactions.filter(t => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return t.id?.toLowerCase().includes(q) || t.parcelId?.toLowerCase().includes(q) || t.senderName?.toLowerCase().includes(q) || t.travelerName?.toLowerCase().includes(q);
  });

  return (
    <div className="admin-payments-page" style={{ textAlign: 'left' }}>
      <div className="wizard-header" style={{ marginBottom: '24px' }}>
        <button className="back-btn-text" onClick={() => navigate('/admin')}>
          <ArrowLeft size={18} /> Back to Dashboard
        </button>
        <h2 className="page-title">Payments & Transactions Ledger</h2>
      </div>

      <div className="search-filter-container card" style={{ marginBottom: '24px', padding: '16px' }}>
        <div className="input-with-icon">
          <Search className="input-icon-left" size={18} />
          <input type="text" className="form-control padded-left" placeholder="Search transactions by ID, sender, or traveler..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
      </div>

      <div className="admin-table-container">
        {loading ? (
          <div className="card text-center" style={{ padding: '40px' }}><p className="text-muted">Loading payments...</p></div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Parcel Ref</th>
                <th>Sender</th>
                <th>Traveler</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {filteredTxns.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: '32px' }}>No payment transactions found.</td></tr>
              ) : (
                filteredTxns.map((txn, idx) => (
                  <tr key={txn.id || idx}>
                    <td className="font-semibold" style={{ fontFamily: 'monospace' }}>{txn.id?.slice(0, 12) || `TXN_${idx}`}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '13px' }}>{txn.parcelId?.slice(0, 10) || '—'}...</td>
                    <td>{txn.senderName || '—'}</td>
                    <td>
                      {txn.travelerName ? txn.travelerName : (
                        <span className="text-muted" style={{ fontStyle: 'italic', fontSize: '13px' }}>Awaiting Match</span>
                      )}
                    </td>
                    <td className="font-bold">₹{txn.amount || 0}</td>
                    <td><span className="badge badge-active">{txn.method || 'UPI'}</span></td>
                    <td>
                      <span className={`badge ${txn.status === 'COMPLETED' || txn.status === 'DISBURSED' ? 'badge-completed' : 'badge-pending'}`}>
                        {txn.status || 'ESCROWED'}
                      </span>
                    </td>
                    <td>{txn.createdAt?.split('T')[0] || '—'}</td>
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
        .admin-payments-page { text-align: left; }
        .input-with-icon { position: relative; }
        .input-icon-left { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--color-text-secondary); pointer-events: none; }
        .form-control.padded-left { padding-left: 42px; }
      `}</style>
    </div>
  );
}
