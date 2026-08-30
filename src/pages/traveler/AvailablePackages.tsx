import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { parcelApi } from '../../api/parcelApi';
import { routeApi } from '../../api/routeApi';
import Modal from '../../components/Modal';
import { ArrowLeft, Search, MapPin, Inbox, Check, Loader2 } from 'lucide-react';

export default function AvailablePackages() {
  const navigate = useNavigate();
  const { currentUser, currentRole, routes } = useApp();

  useEffect(() => {
    if (!currentUser) navigate('/login');
  }, [currentUser, navigate]);

  const [filter, setFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [parcels, setParcels] = useState<any[]>([]);
  const [selectedParcel, setSelectedParcel] = useState<any>(null);
  const [loadingParcelId, setLoadingParcelId] = useState<string | null>(null);
  const [successApply, setSuccessApply] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedRouteId, setSelectedRouteId] = useState('');

  useEffect(() => {
    loadParcels();
  }, []);

  const loadParcels = async () => {
    try {
      const data = await parcelApi.getAvailableParcels();
      setParcels((Array.isArray(data) ? data : []).map((parcel: any) => ({
        ...parcel,
        pickupAddress: parcel.pickupAddress || parcel.pickupLocation,
        deliveryAddress: parcel.deliveryAddress || parcel.deliveryLocation,
        size: parcel.size || parcel.parcelType
      })));
    } catch (err) {
      console.error('Failed to load parcels', err);
    } finally {
      setLoading(false);
    }
  };

  const myRoutes = (routes || []).filter((r: any) => String(r.travelerId) === String(currentUser?.id));

  const getFilteredParcels = () => {
    let list = [...parcels];
    
    // Only show packages that match at least one of the traveler's posted routes
    if (myRoutes.length > 0) {
      list = list.filter(p => {
        return myRoutes.some(r => {
          const rFrom = (r.fromRegion || '').split(',')[0].toLowerCase().trim();
          const rTo = (r.toRegion || '').split(',')[0].toLowerCase().trim();
          const pFrom = (p.pickupAddress || p.pickupRegion || '').toLowerCase();
          const pTo = (p.deliveryAddress || p.deliveryRegion || '').toLowerCase();
          
          return pFrom.includes(rFrom) && pTo.includes(rTo);
        });
      });
    } else {
      // If traveler has no routes, they shouldn't see packages to apply for
      list = [];
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(p =>
        p.pickupAddress?.toLowerCase().includes(q) ||
        p.deliveryAddress?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q)
      );
    }
    if (filter === 'HIGHEST') {
      list.sort((a, b) => (b.price || 0) - (a.price || 0));
    }
    return list;
  };

  const filteredList = getFilteredParcels();

  const handleApply = async (parcelId: string) => {
    if (!selectedRouteId) {
      alert('Please select one of your posted routes to apply.');
      return;
    }
    setLoadingParcelId(parcelId);
    try {
      await routeApi.applyForParcel(selectedRouteId, parcelId);
      setSuccessApply(true);
      setTimeout(() => { setSuccessApply(false); setSelectedParcel(null); }, 1500);
    } catch (err: any) {
      alert(err.response?.data?.message || err.message || 'Application failed. Try again.');
    } finally {
      setLoadingParcelId(null);
    }
  };

  if (!currentUser) return null;

  if (!currentUser) return null;

  return (
    <div className="available-packages-page">
      <div className="wizard-header">
        <button className="back-btn-text" onClick={() => navigate('/traveler')}>
          <ArrowLeft size={18} /> Back
        </button>
        <h2 className="page-title">Available Packages</h2>
      </div>

      {/* Filter and Search controls */}
      <div className="search-filter-container card" style={{ marginBottom: '24px', padding: '16px' }}>
        <div className="input-with-icon" style={{ marginBottom: '16px' }}>
          <Search className="input-icon-left" size={18} />
          <input
            type="text"
            className="form-control padded-left"
            placeholder="Search by city or keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="tab-container" style={{ margin: '0', borderBottom: 'none', gap: '16px' }}>
          <div className={`chip ${filter === 'ALL' ? 'selected' : ''}`} onClick={() => setFilter('ALL')}>All Packages</div>
          <div className={`chip ${filter === 'HIGHEST' ? 'selected' : ''}`} onClick={() => setFilter('HIGHEST')}>Highest Payout</div>
        </div>

        {myRoutes.length > 0 && (
          <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--color-border)' }}>
            <label className="form-label" style={{ fontWeight: '600', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <MapPin size={15} color="var(--color-success)" /> Select your route to apply:
            </label>
            <select className="form-control" value={selectedRouteId} onChange={(e) => setSelectedRouteId(e.target.value)}>
              <option value="">-- Select a route --</option>
              {myRoutes.map((r: any, index: number) => {
                const routeId = r.routeId ?? r.id ?? `route-${index}`;
                return (
                <option key={routeId} value={routeId}>
                  {r.fromRegion?.split(',')[0]} → {r.toRegion?.split(',')[0]} ({r.travelDate})
                </option>
                );
              })}
            </select>
          </div>
        )}
      </div>

      {/* Feed list */}
      <div className="packages-feed">
        {loading ? (
          <div className="card text-center" style={{ padding: '40px' }}>
            <Loader2 className="animate-spin text-muted" size={32} style={{ margin: '0 auto 12px' }} />
            <p className="text-muted">Loading available packages...</p>
          </div>
        ) : filteredList.length === 0 ? (
          <div className="empty-state card text-center">
            <Inbox size={48} className="text-muted" style={{ margin: '0 auto 12px' }} />
            <h3>No matching packages</h3>
            <p className="text-muted" style={{ margin: '8px 0 0' }}>
              {myRoutes.length === 0 
                ? "Post a route first to see matching packages."
                : "No items match your active routes and filters."}
            </p>
          </div>
        ) : (
          <div className="grid-2">
            {filteredList.map((parcel, index) => {
              const parcelId = parcel.parcelId ?? parcel.id ?? `parcel-${index}`;
              return (
              <div key={parcelId} className="card order-card card-hover">
                <div className="order-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="font-bold text-muted" style={{ fontSize: '13px' }}>
                    {parcel.description?.slice(0, 20) || 'Package'}...
                  </span>
                  <span className="badge badge-active">Available</span>
                </div>

                <div className="order-route" style={{ margin: '8px 0' }}>
                  <div className="route-stop">
                    <span className="route-dot"></span>
                    <span className="route-city">{parcel.pickupAddress?.split(',')[0] || 'Pickup'}</span>
                  </div>
                  <div className="route-line-spacer" style={{ margin: '0 8px' }}></div>
                  <div className="route-stop">
                    <span className="route-dot destination"></span>
                    <span className="route-city">{parcel.deliveryAddress?.split(',')[0] || 'Delivery'}</span>
                  </div>
                </div>

                <hr className="card-divider" />

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', fontSize: '13px' }}>
                  <div>
                    <span className="text-muted" style={{ display: 'block', fontSize: '10px' }}>WEIGHT</span>
                    <span className="font-semibold">{parcel.weight} kg</span>
                  </div>
                  <div>
                    <span className="text-muted" style={{ display: 'block', fontSize: '10px' }}>SIZE</span>
                    <span className="font-semibold">{parcel.size}</span>
                  </div>
                  <div>
                    <span className="text-muted" style={{ display: 'block', fontSize: '10px' }}>PRICE OFFER</span>
                    <span className="font-bold price-text">₹{parcel.price || 0}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                  <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => setSelectedParcel(parcel)}>
                    View Details
                  </button>
                  {currentRole === 'TRAVELER' && (
                    <button
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1, backgroundColor: 'var(--color-success)', borderColor: 'var(--color-success)' }}
                      onClick={() => handleApply(parcelId)}
                      disabled={loadingParcelId === parcelId}
                    >
                      {loadingParcelId === parcelId ? <Loader2 className="animate-spin" size={14} /> : 'Apply to Deliver'}
                    </button>
                  )}
                </div>
              </div>
              );
            })}
          </div>
        )}
      </div>

      {selectedParcel && (
        <Modal isOpen={!!selectedParcel} onClose={() => setSelectedParcel(null)} title="Package Details">
          <div style={{ textAlign: 'left' }}>
            <h4 style={{ marginBottom: '8px' }}>Package Description</h4>
            <p style={{ fontSize: '16px', fontWeight: '500' }}>{selectedParcel.description}</p>

            <div style={{ display: 'flex', gap: '32px', marginTop: '16px' }}>
              <div>
                <span className="text-muted" style={{ display: 'block', fontSize: '10px', fontWeight: '600' }}>SIZE</span>
                <span className="font-semibold">{selectedParcel.size}</span>
              </div>
              <div>
                <span className="text-muted" style={{ display: 'block', fontSize: '10px', fontWeight: '600' }}>WEIGHT</span>
                <span className="font-semibold">{selectedParcel.weight} kg</span>
              </div>
              <div>
                <span className="text-muted" style={{ display: 'block', fontSize: '10px', fontWeight: '600' }}>PRICE OFFER</span>
                <span className="font-bold price-text" style={{ fontSize: '18px' }}>₹{selectedParcel.price || 0}</span>
              </div>
            </div>

            <hr className="card-divider" style={{ margin: '16px 0' }} />

            <h4 style={{ marginBottom: '8px' }}>Transit Route</h4>
            <p style={{ fontSize: '13.5px' }}><strong>From:</strong> {selectedParcel.pickupAddress}</p>
            <p style={{ fontSize: '13.5px', marginTop: '6px' }}><strong>To:</strong> {selectedParcel.deliveryAddress}</p>

            <hr className="card-divider" style={{ margin: '16px 0' }} />

            {successApply ? (
              <div className="alert-message success-alert">
                <span>✓ Offer submitted! Senders will notify you upon match acceptance.</span>
              </div>
            ) : (
              currentRole === 'TRAVELER' && (
                <button
                  className="btn btn-primary btn-block"
                  style={{ backgroundColor: 'var(--color-success)', borderColor: 'var(--color-success)' }}
                  onClick={() => handleApply(selectedParcel.parcelId || selectedParcel.id)}
                  disabled={loadingParcelId === (selectedParcel.parcelId || selectedParcel.id)}
                >
                  {loadingParcelId === (selectedParcel.parcelId || selectedParcel.id) ? <Loader2 className="animate-spin" size={16} /> : 'Apply to Deliver'}
                </button>
              )
            )}
          </div>
        </Modal>
      )}

      <style>{`
        .available-packages-page { text-align: left; }
        .chip { display: inline-flex; align-items: center; padding: 6px 14px; border-radius: 20px; font-size: 13px; cursor: pointer; border: 1.5px solid var(--color-border); color: var(--color-text-secondary); transition: var(--transition); }
        .chip.selected { border-color: var(--color-success); color: var(--color-success); background-color: rgba(16, 185, 129, 0.08); font-weight: 600; }
        .input-with-icon { position: relative; }
        .input-icon-left { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--color-text-secondary); pointer-events: none; }
        .form-control.padded-left { padding-left: 42px; }
        .price-text { color: var(--color-primary); }
      `}</style>
    </div>
  );
}
