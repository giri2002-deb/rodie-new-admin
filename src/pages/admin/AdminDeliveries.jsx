import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import MapPlaceholder from '../../components/MapPlaceholder';
import { ArrowLeft, Compass, Search } from 'lucide-react';

export default function AdminDeliveries() {
  const navigate = useNavigate();
  const { orders, users, currentUser, currentRole } = useApp();

  // Protection
  useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole !== 'ADMIN') navigate('/dashboard');
  }, [currentUser, currentRole, navigate]);

  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter orders that are in active transit: MATCHED, PICKED_UP, IN_TRANSIT
  const activeDeliveries = orders.filter(o => ['MATCHED', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED'].includes(o.status));

  // Set first delivery as active by default if available
  useEffect(() => {
    if (activeDeliveries.length > 0 && !selectedOrderId) {
      setSelectedOrderId(activeDeliveries[0].id);
    }
  }, [activeDeliveries, selectedOrderId]);

  if (!currentUser) return null;

  const getFilteredDeliveries = () => {
    let list = [...activeDeliveries];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(o => 
        o.id.toLowerCase().includes(q) ||
        o.pickup.address.toLowerCase().includes(q) ||
        o.delivery.address.toLowerCase().includes(q)
      );
    }
    return list;
  };

  const filteredDeliveries = getFilteredDeliveries();
  const selectedOrder = orders.find(o => o.id === selectedOrderId);
  const matchedTraveler = selectedOrder ? users.find(u => u.id === selectedOrder.travelerId) : null;

  const getStatusBadge = (status) => {
    switch (status) {
      case 'MATCHED': return <span className="badge badge-pending">Assigned</span>;
      case 'PICKED_UP': return <span className="badge badge-active">Picked Up</span>;
      case 'IN_TRANSIT': return <span className="badge badge-active">In Transit</span>;
      case 'DELIVERED': return <span className="badge badge-completed">Delivered</span>;
      default: return <span className="badge">{status}</span>;
    }
  };

  return (
    <div className="admin-deliveries-page" style={{ textAlign: 'left' }}>
      <div className="wizard-header" style={{ marginBottom: '24px' }}>
        <button className="back-btn-text" onClick={() => navigate('/admin')}>
          <ArrowLeft size={18} /> Back to Dashboard
        </button>
        <h2 className="page-title">Active Shipment GPS Tracking</h2>
      </div>

      <div className="grid-3" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '24px', alignItems: 'start' }}>
        
        {/* Left Column: Active list */}
        <div className="deliveries-list-panel">
          <div className="search-filter-container card" style={{ marginBottom: '16px', padding: '12px' }}>
            <div className="input-with-icon">
              <Search className="input-icon-left" size={16} />
              <input
                type="text"
                className="form-control padded-left"
                placeholder="Search active orders..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ padding: '8px 12px 8px 36px', fontSize: '13px' }}
              />
            </div>
          </div>

          <div className="card" style={{ padding: '0', overflow: 'hidden', maxHeight: '450px', overflowY: 'auto' }}>
            {filteredDeliveries.length === 0 ? (
              <div className="text-center" style={{ padding: '32px' }}>
                <p className="text-muted">No active shipments.</p>
              </div>
            ) : (
              filteredDeliveries.map(order => (
                <div
                  key={order.id}
                  className={`delivery-sidebar-row ${selectedOrderId === order.id ? 'active' : ''}`}
                  onClick={() => setSelectedOrderId(order.id)}
                  style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '14px 16px', borderBottom: '1px solid var(--color-border)', cursor: 'pointer', transition: 'var(--transition)' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="font-semibold" style={{ fontSize: '13.5px', fontFamily: 'monospace' }}>{order.id.slice(0, 10)}...</span>
                    {getStatusBadge(order.status)}
                  </div>
                  <div style={{ fontSize: '12.5px', fontWeight: '500' }}>
                    {order.pickup.address.split(',')[0]} ➔ {order.delivery.address.split(',')[0]}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Tracking Map Display */}
        <div className="deliveries-map-panel">
          {selectedOrder ? (
            <div className="card">
              <h3 className="card-title font-bold" style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Compass size={18} color="var(--color-primary)" /> Live Monitor: {selectedOrder.id}
              </h3>
              
              <MapPlaceholder
                pickupCity={selectedOrder.pickup.address.split(',')[0]}
                deliveryCity={selectedOrder.delivery.address.split(',')[0]}
                deliveryStatus={selectedOrder.deliveryStatus}
              />

              <hr className="card-divider" style={{ margin: '20px 0' }} />

              <div className="delivery-metadata grid-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', fontSize: '13.5px' }}>
                <div>
                  <span className="text-muted" style={{ display: 'block', fontSize: '10px', fontWeight: '700' }}>ASSIGNED DRIVER</span>
                  <span className="font-semibold">{matchedTraveler ? matchedTraveler.name : 'Unassigned'}</span>
                </div>
                <div>
                  <span className="text-muted" style={{ display: 'block', fontSize: '10px', fontWeight: '700' }}>MILESTONE STATUS</span>
                  <span className="font-semibold" style={{ color: 'var(--color-primary)' }}>{selectedOrder.deliveryStatus}</span>
                </div>
                <div>
                  <span className="text-muted" style={{ display: 'block', fontSize: '10px', fontWeight: '700' }}>PICKUP OTP</span>
                  <span className="font-semibold" style={{ fontFamily: 'monospace' }}>{selectedOrder.pickupOtp}</span>
                </div>
                <div>
                  <span className="text-muted" style={{ display: 'block', fontSize: '10px', fontWeight: '700' }}>DELIVERY OTP</span>
                  <span className="font-semibold" style={{ fontFamily: 'monospace' }}>{selectedOrder.deliveryOtp}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="card text-center" style={{ padding: '60px 24px' }}>
              <Compass size={48} className="text-muted" style={{ margin: '0 auto 12px' }} />
              <h3>Select a Shipment</h3>
              <p className="text-muted">Select an active order from the sidebar to track its live GPS progress.</p>
            </div>
          )}
        </div>

      </div>

      <style>{`
        .admin-deliveries-page {
          text-align: left;
        }

        .delivery-sidebar-row.active {
          background-color: var(--color-primary-light);
          border-left: 3px solid var(--color-primary);
        }

        .delivery-sidebar-row:hover:not(.active) {
          background-color: var(--color-input);
        }

        @media (max-width: 1024px) {
          .admin-deliveries-page .grid-3 {
            grid-template-columns: 1fr !important;
            gap: 20px;
          }
        }
      `}</style>
    </div>
  );
}
