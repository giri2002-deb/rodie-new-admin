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
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole !== 'ADMIN') navigate('/dashboard');
    else loadDeliveries(page);
  }, [currentUser, currentRole, navigate, page]);

  const loadDeliveries = async (pageIndex = 0) => {
    setLoading(true);
    try {
      const result = await adminApi.getDeliveries(pageIndex, 20);
      setDeliveries(result.data || []);
      setTotalPages(result.totalPages);
      setPage(result.page);
      if (result.data && result.data.length > 0 && !selectedId) setSelectedId(getDeliveryId(result.data[0]));
    } catch (err) {
      console.error('Failed to load deliveries', err);
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) return null;

  const getDeliveryId = (delivery: any) => String(delivery.deliveryId ?? delivery.id ?? '');
  const getParcel = (delivery: any) => delivery.parcel || {};
  const getPickupLocation = (delivery: any) => {
    const parcel = getParcel(delivery);
    return delivery.pickupLocation || parcel.pickupLocation || parcel.pickupAddress || '';
  };
  const getDeliveryLocation = (delivery: any) => {
    const parcel = getParcel(delivery);
    return delivery.deliveryLocation || parcel.deliveryLocation || parcel.deliveryAddress || '';
  };

  const filteredDeliveries = deliveries.filter(d => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return getDeliveryId(d).toLowerCase().includes(q) || getPickupLocation(d).toLowerCase().includes(q) || getDeliveryLocation(d).toLowerCase().includes(q);
  });

  const selectedDelivery = deliveries.find(d => getDeliveryId(d) === selectedId);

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
              filteredDeliveries.map((delivery, index) => {
                const deliveryId = getDeliveryId(delivery);
                const parcel = getParcel(delivery);
                const pickupLocation = getPickupLocation(delivery);
                const deliveryLocation = getDeliveryLocation(delivery);
                return (
                <div
                  key={deliveryId || `delivery-${index}`}
                  className={`delivery-sidebar-row ${selectedId === deliveryId ? 'active' : ''}`}
                  onClick={() => setSelectedId(deliveryId)}
                  style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '14px 16px', borderBottom: '1px solid var(--color-border)', cursor: 'pointer', transition: 'var(--transition)' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="font-semibold" style={{ fontSize: '13.5px', fontFamily: 'monospace' }}>{deliveryId.slice(0, 10)}...</span>
                    {getStatusBadge(delivery.status)}
                  </div>
                  <div style={{ fontSize: '12.5px', fontWeight: '500' }}>
                    {pickupLocation.split(',')[0] || 'Pickup'} → {deliveryLocation.split(',')[0] || 'Delivery'}
                  </div>
                </div>
                );
              })
            )}
          </div>
          {!loading && totalPages > 1 && (
            <div className="pagination-controls" style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '16px' }}>
              <button className="btn btn-secondary btn-sm" disabled={page === 0} onClick={() => setPage(page - 1)}>Prev</button>
              <span style={{ fontSize: '12px', padding: '4px 8px', backgroundColor: 'var(--color-bg-secondary)', borderRadius: '4px' }}>
                {page + 1}/{totalPages}
              </span>
              <button className="btn btn-secondary btn-sm" disabled={page >= totalPages - 1} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          )}
        </div>

        {/* Right: Map */}
        <div>
          {selectedDelivery ? (
            <div className="card">
              <h3 className="card-title font-bold" style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Compass size={18} color="var(--color-primary)" /> Live Monitor: {getDeliveryId(selectedDelivery).slice(0, 12)}
              </h3>
              <MapPlaceholder
                pickupCity={getPickupLocation(selectedDelivery).split(',')[0] || 'Pickup'}
                deliveryCity={getDeliveryLocation(selectedDelivery).split(',')[0] || 'Delivery'}
                deliveryStatus={selectedDelivery.status}
              />
              <hr className="card-divider" style={{ margin: '20px 0' }} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', fontSize: '13.5px' }}>
                <div>
                  <span className="text-muted" style={{ display: 'block', fontSize: '10px', fontWeight: '700' }}>PARCEL ID</span>
                  <span className="font-semibold" style={{ fontFamily: 'monospace' }}>{String(selectedDelivery.parcelId || getParcel(selectedDelivery).parcelId || '—').slice(0, 10)}...</span>
                </div>
                <div>
                  <span className="text-muted" style={{ display: 'block', fontSize: '10px', fontWeight: '700' }}>STATUS</span>
                  <span className="font-semibold" style={{ color: 'var(--color-primary)' }}>{selectedDelivery.status}</span>
                </div>
                <div>
                  <span className="text-muted" style={{ display: 'block', fontSize: '10px', fontWeight: '700' }}>TRAVELER</span>
                  <span className="font-semibold">{selectedDelivery.travelerId || selectedDelivery.traveler?.id || 'Unknown'}</span>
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
