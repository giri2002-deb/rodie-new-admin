import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { adminApi } from '../../api/adminApi';
import { ArrowLeft, Search, Edit2 } from 'lucide-react';
import Modal from '../../components/Modal';

export default function AdminOrders() {
  const navigate = useNavigate();
  const { currentUser, currentRole } = useApp();
  const [orders, setOrders] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [editingOrder, setEditingOrder] = useState<any>(null);
  const [newStatus, setNewStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole !== 'ADMIN') navigate('/dashboard');
    else loadOrders(page);
  }, [currentUser, currentRole, navigate, page]);

  const loadOrders = async (pageIndex = 0) => {
    setLoading(true);
    try {
      const result = await adminApi.getOrders(pageIndex, 20);
      setOrders(result.data || []);
      setTotalPages(result.totalPages);
      setPage(result.page);
    } catch (err) {
      console.error('Failed to load orders', err);
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) return null;

  const handleEditStatus = (order: any) => {
    setEditingOrder(order);
    setNewStatus(order.status);
  };

  const handleSaveStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.updateOrderStatus(editingOrder.id, newStatus);
      setEditingOrder(null);
      loadOrders();
    } catch (err) { console.error(err); }
  };

  const filteredOrders = orders.filter(o => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q || o.id?.toLowerCase().includes(q) || o.description?.toLowerCase().includes(q) || o.pickupAddress?.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'ALL' || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'CREATED': return <span className="badge badge-pending">Created</span>;
      case 'AVAILABLE': return <span className="badge badge-paid">Available</span>;
      case 'ASSIGNED': return <span className="badge badge-active">Assigned</span>;
      case 'PICKED_UP': return <span className="badge badge-active">Picked Up</span>;
      case 'IN_TRANSIT': return <span className="badge badge-active">In Transit</span>;
      case 'OTP_VERIFIED': return <span className="badge badge-active">OTP Verified</span>;
      case 'COMPLETED': return <span className="badge badge-completed">Completed</span>;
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
          <input type="text" className="form-control padded-left" placeholder="Search orders by ID or address..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
        <select className="form-control" style={{ flex: 1, minWidth: '150px' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="ALL">All Statuses</option>
          <option value="CREATED">Created</option>
          <option value="AVAILABLE">Available</option>
          <option value="ASSIGNED">Assigned</option>
          <option value="PICKED_UP">Picked Up</option>
          <option value="IN_TRANSIT">In Transit</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      <div className="admin-table-container">
        {loading ? (
          <div className="card text-center" style={{ padding: '40px' }}><p className="text-muted">Loading orders...</p></div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Description</th>
                <th>Pickup</th>
                <th>Delivery</th>
                <th>Weight</th>
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: '32px' }}>No orders found.</td></tr>
              ) : (
                filteredOrders.map(order => (
                  <tr key={order.id}>
                    <td className="font-semibold" style={{ fontFamily: 'monospace' }}>{order.id?.slice(0, 10)}...</td>
                    <td>{order.description?.slice(0, 20) || '—'}</td>
                    <td>{order.pickupAddress?.split(',')[0] || '—'}</td>
                    <td>{order.deliveryAddress?.split(',')[0] || '—'}</td>
                    <td>{order.weight} kg</td>
                    <td className="font-bold">₹{order.price || 0}</td>
                    <td>{getStatusBadge(order.status)}</td>
                    <td>
                      <button className="btn btn-secondary btn-sm" style={{ padding: '6px 8px', minWidth: 'auto' }} onClick={() => handleEditStatus(order)}>
                        <Edit2 size={14} />
                      </button>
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

      {editingOrder && (
        <Modal isOpen={!!editingOrder} onClose={() => setEditingOrder(null)} title="Update Order Status">
          <form onSubmit={handleSaveStatus} style={{ textAlign: 'left' }}>
            <p className="text-muted" style={{ marginBottom: '16px', fontSize: '13.5px' }}>
              Override the status for order <strong>{editingOrder.id}</strong>.
            </p>
            <div className="form-group">
              <label className="form-label">Select Order Status</label>
              <select className="form-control" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                <option value="CREATED">Created</option>
                <option value="AVAILABLE">Available (Matching)</option>
                <option value="ASSIGNED">Assigned (Traveler Matched)</option>
                <option value="PICKED_UP">Picked Up</option>
                <option value="IN_TRANSIT">In Transit</option>
                <option value="OTP_VERIFIED">OTP Verified</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary btn-block">Save Status Changes</button>
          </form>
        </Modal>
      )}

      <style>{`
        .admin-orders-page { text-align: left; }
        .input-with-icon { position: relative; }
        .input-icon-left { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--color-text-secondary); pointer-events: none; }
        .form-control.padded-left { padding-left: 42px; }
      `}</style>
    </div>
  );
}
