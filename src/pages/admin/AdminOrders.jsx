import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { AdminService } from '../../services/api';
import { ArrowLeft, Search, Edit2 } from 'lucide-react';
import Modal from '../../components/Modal';

export default function AdminOrders() {
  const navigate = useNavigate();
  const appState = useApp();
  const { orders, users, currentUser, currentRole, updateOrderStatusAdmin } = appState;

  // Protection
  useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole !== 'ADMIN') navigate('/dashboard');
  }, [currentUser, currentRole, navigate]);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  
  // Edit Order Status modal
  const [editingOrder, setEditingOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('');

  if (!currentUser) return null;

  const handleEditStatus = (order) => {
    setEditingOrder(order);
    setNewStatus(order.status);
  };

  const handleSaveStatus = async (e) => {
    e.preventDefault();
    await AdminService.updateOrderStatus(editingOrder.id, newStatus, appState);
    setEditingOrder(null);
  };

  const getFilteredOrders = () => {
    let list = [...orders];

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(o => 
        o.id.toLowerCase().includes(q) ||
        o.package.description.toLowerCase().includes(q) ||
        o.pickup.address.toLowerCase().includes(q) ||
        o.delivery.address.toLowerCase().includes(q)
      );
    }

    // Status filter
    if (statusFilter !== 'ALL') {
      list = list.filter(o => o.status === statusFilter);
    }

    return list;
  };

  const filteredOrders = getFilteredOrders();

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING': return <span className="badge badge-pending">Pending</span>;
      case 'PAID': return <span className="badge badge-paid">Paid</span>;
      case 'MATCHED': return <span className="badge badge-active">Matched</span>;
      case 'PICKED_UP': return <span className="badge badge-active">Picked Up</span>;
      case 'IN_TRANSIT': return <span className="badge badge-active">In Transit</span>;
      case 'DELIVERED': return <span className="badge badge-completed">Delivered</span>;
      case 'CANCELLED': return <span className="badge badge-cancelled">Cancelled</span>;
      default: return <span className="badge">{status}</span>;
    }
  };

  return (
    <div className="admin-orders-page" style={{ textAlign: 'left' }}>
      <div className="wizard-header" style={{ marginBottom: '24px' }}>
        <button className="back-btn-text" onClick={() => navigate('/admin')}>
          <ArrowLeft size={18} /> Back to Dashboard
        </button>
        <h2 className="page-title">Orders Management</h2>
      </div>

      <div className="search-filter-container card" style={{ marginBottom: '24px', padding: '16px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        <div className="input-with-icon" style={{ flex: 2, minWidth: '240px' }}>
          <Search className="input-icon-left" size={18} />
          <input
            type="text"
            className="form-control padded-left"
            placeholder="Search orders by ID, description, or address..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <select className="form-control" style={{ flex: 1, minWidth: '150px' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="ALL">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="PAID">Paid</option>
          <option value="MATCHED">Matched</option>
          <option value="PICKED_UP">Picked Up</option>
          <option value="IN_TRANSIT">In Transit</option>
          <option value="DELIVERED">Delivered</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Sender</th>
              <th>Traveler</th>
              <th>Route</th>
              <th>Package</th>
              <th>Weight</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan="9" style={{ textAlign: 'center', padding: '32px' }}>
                  No orders found matching filters.
                </td>
              </tr>
            ) : (
              filteredOrders.map(order => {
                const sender = users.find(u => u.id === order.senderId);
                const traveler = users.find(u => u.id === order.travelerId);
                return (
                  <tr key={order.id}>
                    <td className="font-semibold" style={{ fontFamily: 'monospace' }}>{order.id.slice(0, 10)}...</td>
                    <td>{sender ? sender.name : 'Unknown'}</td>
                    <td>{traveler ? traveler.name : <span className="text-muted" style={{ fontStyle: 'italic' }}>Not Matched</span>}</td>
                    <td>
                      <div style={{ fontSize: '13px' }}>
                        <div>{order.pickup.address.split(',')[0]}</div>
                        <div style={{ color: 'var(--color-primary)', fontWeight: '600' }}>➔</div>
                        <div>{order.delivery.address.split(',')[0]}</div>
                      </div>
                    </td>
                    <td>{order.package.description.slice(0, 20)}...</td>
                    <td>{order.package.weight} kg</td>
                    <td className="font-bold">₹{order.priceDetails.total}</td>
                    <td>{getStatusBadge(order.status)}</td>
                    <td>
                      <button 
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '6px 8px', minWidth: 'auto' }}
                        title="Update status"
                        onClick={() => handleToggleVerify(order.id)} // Wait, using handleEditStatus
                        onClick={() => handleEditStatus(order)}
                      >
                        <Edit2 size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Status Modal */}
      {editingOrder && (
        <Modal isOpen={!!editingOrder} onClose={() => setEditingOrder(null)} title="Update Order Status">
          <form onSubmit={handleSaveStatus} style={{ textAlign: 'left' }}>
            <p className="text-muted" style={{ marginBottom: '16px', fontSize: '13.5px' }}>
              Override the status for order <strong>{editingOrder.id}</strong>. This forces database updates.
            </p>
            
            <div className="form-group">
              <label className="form-label">Select Order Status</label>
              <select className="form-control" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                <option value="PENDING">Pending (Unpaid)</option>
                <option value="PAID">Paid (Matching)</option>
                <option value="MATCHED">Matched (Traveler Assigned)</option>
                <option value="PICKED_UP">Picked Up (Handover complete)</option>
                <option value="IN_TRANSIT">In Transit (Shipping)</option>
                <option value="DELIVERED">Delivered (Pin verified)</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary btn-block">
              Save Status Changes
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
