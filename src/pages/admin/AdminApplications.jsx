import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ArrowLeft, Search, Check, X, ShieldAlert } from 'lucide-react';

export default function AdminApplications() {
  const navigate = useNavigate();
  const { orders, users, currentUser, currentRole, acceptTraveler, rejectTraveler } = useApp();

  // Protection
  useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole !== 'ADMIN') navigate('/dashboard');
  }, [currentUser, currentRole, navigate]);

  const [searchQuery, setSearchQuery] = useState('');

  if (!currentUser) return null;

  // Compile all traveler applications across orders
  const getApplications = () => {
    const list = [];
    orders.forEach(order => {
      if (order.applications && order.applications.length > 0) {
        order.applications.forEach(travelerId => {
          const traveler = users.find(u => u.id === travelerId);
          const sender = users.find(u => u.id === order.senderId);
          
          list.push({
            orderId: order.id,
            orderObj: order,
            travelerId,
            travelerName: traveler ? traveler.name : 'Unknown',
            senderName: sender ? sender.name : 'Unknown',
            route: `${order.pickup.address.split(',')[0]} ➔ ${order.delivery.address.split(',')[0]}`,
            price: order.priceDetails.total,
            status: order.travelerId === travelerId ? 'ACCEPTED' : order.travelerId ? 'REJECTED' : 'PENDING',
            date: order.createdAt.split('T')[0]
          });
        });
      }
    });

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return list.filter(app => 
        app.orderId.toLowerCase().includes(q) ||
        app.travelerName.toLowerCase().includes(q) ||
        app.senderName.toLowerCase().includes(q) ||
        app.route.toLowerCase().includes(q)
      );
    }

    return list;
  };

  const applicationsList = getApplications();

  const handleApproveMatch = async (orderId, travelerId) => {
    if (window.confirm('Do you want to manually force match this traveler to this order?')) {
      await acceptTraveler(orderId, travelerId);
    }
  };

  const handleRejectMatch = async (orderId, travelerId) => {
    if (window.confirm('Do you want to manually reject this traveler bid?')) {
      await rejectTraveler(orderId, travelerId);
    }
  };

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
          <input
            type="text"
            className="form-control padded-left"
            placeholder="Search bids by order ID, traveler, or sender..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Traveler</th>
              <th>Sender</th>
              <th>Route</th>
              <th>Bid Price</th>
              <th>Match Status</th>
              <th>Bid Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {applicationsList.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '32px' }}>
                  No match applications found.
                </td>
              </tr>
            ) : (
              applicationsList.map((app, idx) => (
                <tr key={idx}>
                  <td className="font-semibold" style={{ fontFamily: 'monospace' }}>{app.orderId.slice(0, 10)}...</td>
                  <td>{app.travelerName}</td>
                  <td>{app.senderName}</td>
                  <td style={{ fontSize: '13px' }}>{app.route}</td>
                  <td className="font-bold">₹{app.price}</td>
                  <td>
                    <span className={`badge ${app.status === 'ACCEPTED' ? 'badge-completed' : app.status === 'REJECTED' ? 'badge-cancelled' : 'badge-pending'}`}>
                      {app.status}
                    </span>
                  </td>
                  <td>{app.date}</td>
                  <td>
                    {app.status === 'PENDING' ? (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button 
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '6px 8px', minWidth: 'auto', color: 'var(--color-success)' }}
                          title="Force accept bid"
                          onClick={() => handleApproveMatch(app.orderId, app.travelerId)}
                        >
                          <Check size={14} />
                        </button>
                        <button 
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '6px 8px', minWidth: 'auto', color: 'var(--color-error)' }}
                          title="Force reject bid"
                          onClick={() => handleRejectMatch(app.orderId, app.travelerId)}
                        >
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
      </div>
    </div>
  );
}
