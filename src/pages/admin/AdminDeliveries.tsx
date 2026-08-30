import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { adminApi } from '../../api/adminApi';
import MapPlaceholder from '../../components/MapPlaceholder';
import { ArrowLeft, Compass, Search } from 'lucide-react';

export default function AdminDeliveries() {
  const navigate = useNavigate();
  const { currentUser, currentRole } = useApp();
  const [deliveries, setDeliveries] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole !== 'ADMIN') navigate('/dashboard');
    else loadDeliveries();
  }, [currentUser, currentRole, navigate]);

  const loadDeliveries = async () => {
    try {
      const data = await adminApi.getDeliveries();
      setDeliveries(data || []);
      if (data && data.length > 0 && !selectedId) setSelectedId(data[0].id);
    } catch (err) {
      console.error('Failed to load deliveries', err);
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) return null;

  const filteredDeliveries = deliveries.filter(d => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return d.id?.toLowerCase().includes(q) || d.pickupLocation?.toLowerCase().includes(q) || d.deliveryLocation?.toLowerCase().includes(q);
  });

  const selectedDelivery = deliveries.find(d => d.id === selectedId);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ASSIGNED': return <span className="badge badge-pending">Assigned</span>;
      case 'PICKED_UP': return <span className="badge badge-active">Picked Up</span>;
      case 'IN_TRANSIT': return <span className="badge badge-active">In Transit</span>;
      case 'OTP_VERIFIED': return <span className="badge badge-active">OTP Verified</span>;
      case 'COMPLETED': return <span className="badge badge-completed">Completed</span>;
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

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '24px', alignItems: 'start' }}>
        
        {/* Left: List */}
        <div>
          <div className="card" style={{ marginBottom: '16px', padding: '12px' }}>
            <div className="input-with-icon">
              <Search className="input-icon-left" size={16} />
              <input type="text" className="form-control padded-left" placeholder="Search active orders..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ fontSize: '13px' }} />
            </div>
          </div>
          <div className="card" style={{ padding: '0', overflow: 'hidden', maxHeight: '450px', overflowY: 'auto' }}>
            {loading ? (
              <div className="text-center" style={{ padding: '32px' }}><p className="text-muted">Loading...</p></div>
            ) : filteredDeliveries.length === 0 ? (
              <div className="text-center" style={{ padding: '32px' }}><p className="text-muted">No active shipments.</p></div>
            ) : (
              filteredDeliveries.map(delivery => (
                <div
                  key={delivery.id}
                  className={`delivery-sidebar-row ${selectedId === delivery.id ? 'active' : ''}`}
                  onClick={() => setSelectedId(delivery.id)}
                  style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '14px 16px', borderBottom: '1px solid var(--color-border)', cursor: 'pointer', transition: 'var(--transition)' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="font-semibold" style={{ fontSize: '13.5px', fontFamily: 'monospace' }}>{delivery.id?.slice(0, 10)}...</span>
                    {getStatusBadge(delivery.status)}
                  </div>
                  <div style={{ fontSize: '12.5px', fontWeight: '500' }}>
                    {delivery.pickupLocation?.split(',')[0]} → {delivery.deliveryLocation?.split(',')[0]}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Map */}
        <div>
          {selectedDelivery ? (
            <div className="card">
              <h3 className="card-title font-bold" style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Compass size={18} color="var(--color-primary)" /> Live Monitor: {selectedDelivery.id?.slice(0, 12)}
              </h3>
              <MapPlaceholder
                pickupCity={selectedDelivery.pickupLocation?.split(',')[0] || 'Pickup'}
                deliveryCity={selectedDelivery.deliveryLocation?.split(',')[0] || 'Delivery'}
                deliveryStatus={selectedDelivery.status}
              />
              <hr className="card-divider" style={{ margin: '20px 0' }} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', fontSize: '13.5px' }}>
                <div>
                  <span className="text-muted" style={{ display: 'block', fontSize: '10px', fontWeight: '700' }}>PARCEL ID</span>
                  <span className="font-semibold" style={{ fontFamily: 'monospace' }}>{selectedDelivery.parcelId?.slice(0, 10)}...</span>
                </div>
                <div>
                  <span className="text-muted" style={{ display: 'block', fontSize: '10px', fontWeight: '700' }}>STATUS</span>
                  <span className="font-semibold" style={{ color: 'var(--color-primary)' }}>{selectedDelivery.status}</span>
                </div>
                <div>
                  <span className="text-muted" style={{ display: 'block', fontSize: '10px', fontWeight: '700' }}>TRAVELER</span>
                  <span className="font-semibold">{selectedDelivery.travelerId || 'Unknown'}</span>
                </div>
                <div>
                  <span className="text-muted" style={{ display: 'block', fontSize: '10px', fontWeight: '700' }}>EARNINGS</span>
                  <span className="font-semibold" style={{ color: 'var(--color-success)' }}>₹{selectedDelivery.earnings || 0}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="card text-center" style={{ padding: '60px 24px' }}>
              <Compass size={48} className="text-muted" style={{ margin: '0 auto 12px' }} />
              <h3>Select a Shipment</h3>
              <p className="text-muted">Select an active delivery from the sidebar to track its progress.</p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .admin-deliveries-page { text-align: left; }
        .delivery-sidebar-row.active { background-color: var(--color-primary-light); border-left: 3px solid var(--color-primary); }
        .delivery-sidebar-row:hover:not(.active) { background-color: var(--color-input); }
        .input-with-icon { position: relative; }
        .input-icon-left { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--color-text-secondary); pointer-events: none; }
        .form-control.padded-left { padding-left: 42px; }
        @media (max-width: 1024px) {
          .admin-deliveries-page [style*="grid-template-columns: 1.2fr 1.8fr"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
