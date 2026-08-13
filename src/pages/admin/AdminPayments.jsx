import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ArrowLeft, Search } from 'lucide-react';

export default function AdminPayments() {
  const navigate = useNavigate();
  const { orders, users, currentUser, currentRole } = useApp();

  // Protection
  useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole !== 'ADMIN') navigate('/dashboard');
  }, [currentUser, currentRole, navigate]);

  const [searchQuery, setSearchQuery] = useState('');

  if (!currentUser) return null;

  // Filter orders that have transactions paid/matched/pickedup/transit/delivered
  const transactions = orders
    .filter(o => o.status !== 'PENDING')
    .map(order => {
      const sender = users.find(u => u.id === order.senderId);
      const traveler = users.find(u => u.id === order.travelerId);
      // Mock txn ID based on order ID hash
      const txnId = 'TXN_' + order.id.slice(1, 9);
      
      return {
        id: txnId,
        orderId: order.id,
        senderName: sender ? sender.name : 'Unknown',
        travelerName: traveler ? traveler.name : 'Awaiting Match',
        amount: order.priceDetails.total,
        method: order.paymentMethod || 'UPI',
        status: order.status === 'DELIVERED' ? 'DISBURSED' : 'ESCROWED',
        date: order.createdAt.split('T')[0]
      };
    });

  const getFilteredTransactions = () => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return transactions.filter(t => 
        t.id.toLowerCase().includes(q) ||
        t.orderId.toLowerCase().includes(q) ||
        t.senderName.toLowerCase().includes(q) ||
        t.travelerName.toLowerCase().includes(q)
      );
    }
    return transactions;
  };

  const filteredTxns = getFilteredTransactions();

  return (
    <div className="admin-payments-page" style={{ textAlign: 'left' }}>
      <div className="wizard-header" style={{ marginBottom: '24px' }}>
        <button className="back-btn-text" onClick={() => navigate('/admin')}>
          <ArrowLeft size={18} /> Back to Dashboard
        </button>
        <h2 className="page-title">Payments & Transactions Log Ledger</h2>
      </div>

      <div className="search-filter-container card" style={{ marginBottom: '24px', padding: '16px' }}>
        <div className="input-with-icon">
          <Search className="input-icon-left" size={18} />
          <input
            type="text"
            className="form-control padded-left"
            placeholder="Search transactions by TXN ID, order reference, sender, or traveler..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Transaction ID</th>
              <th>Order ID</th>
              <th>Sender</th>
              <th>Traveler</th>
              <th>Amount</th>
              <th>Payment Method</th>
              <th>Status</th>
              <th>Txn Date</th>
            </tr>
          </thead>
          <tbody>
            {filteredTxns.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '32px' }}>
                  No payment ledger transactions found.
                </td>
              </tr>
            ) : (
              filteredTxns.map((txn, idx) => (
                <tr key={idx}>
                  <td className="font-semibold" style={{ fontFamily: 'monospace' }}>{txn.id}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: '13px' }}>{txn.orderId.slice(0, 10)}...</td>
                  <td>{txn.senderName}</td>
                  <td>
                    {txn.travelerName === 'Awaiting Match' ? (
                      <span className="text-muted" style={{ fontStyle: 'italic', fontSize: '13px' }}>Awaiting Match</span>
                    ) : (
                      txn.travelerName
                    )}
                  </td>
                  <td className="font-bold">₹{txn.amount}</td>
                  <td>
                    <span className="badge badge-active">{txn.method}</span>
                  </td>
                  <td>
                    <span className={`badge ${txn.status === 'DISBURSED' ? 'badge-completed' : 'badge-pending'}`}>
                      {txn.status}
                    </span>
                  </td>
                  <td>{txn.date}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
