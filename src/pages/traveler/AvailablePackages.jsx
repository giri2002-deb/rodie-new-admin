import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { TravelerService } from '../../services/api';
import Modal from '../../components/Modal';
import { ArrowLeft, Search, MapPin, Inbox, Check, ShieldCheck, Loader2 } from 'lucide-react';

export default function AvailablePackages() {
  const navigate = useNavigate();
  const appState = useApp();
  const { orders, currentUser, applyForOrder, currentRole } = appState;

  // Route protection
  useEffect(() => {
    if (!currentUser) navigate('/login');
  }, [currentUser, navigate]);

  const [filter, setFilter] = useState('ALL'); // ALL, NEARBY, TODAY, HIGHEST
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  
  // UX states
  const [loadingOrderId, setLoadingOrderId] = useState(null);
  const [successApply, setSuccessApply] = useState(false);

  // Filter paid, un-matched packages
  const availablePackages = orders.filter(o => o.status === 'PAID');

  const getFilteredPackages = () => {
    let list = [...availablePackages];

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(o => 
        o.pickup.address.toLowerCase().includes(q) ||
        o.delivery.address.toLowerCase().includes(q) ||
        o.package.description.toLowerCase().includes(q)
      );
    }

    // Category Filter
    switch (filter) {
      case 'NEARBY':
        // Mock Salem-based nearby filter
        list = list.filter(o => o.pickup.address.toLowerCase().includes('salem') || o.pickup.address.toLowerCase().includes('coimbatore'));
        break;
      case 'TODAY':
        list = list.filter(o => o.createdAt.startsWith(new Date().toISOString().split('T')[0]));
        break;
      case 'HIGHEST':
        list.sort((a, b) => b.priceDetails.total - a.priceDetails.total);
        break;
      default:
        break;
    }

    return list;
  };

  const filteredList = getFilteredPackages();

  const handleApply = async (orderId) => {
    setLoadingOrderId(orderId);
    try {
      await TravelerService.apply(orderId, currentUser.id, appState);
      setSuccessApply(true);
      setTimeout(() => {
        setSuccessApply(false);
        setSelectedOrder(null);
      }, 1500);
    } catch (err) {
      alert('Application failed. Try again.');
    } finally {
      setLoadingOrderId(null);
    }
  };

  return (
    <div className="available-packages-page">
      <div className="wizard-header">
        <button className="back-btn-text" onClick={() => navigate(currentRole === 'TRAVELER' ? '/traveler' : '/dashboard')}>
          <ArrowLeft size={18} /> Back
        </button>
        <h2 className="page-title">{currentRole === 'TRAVELER' ? 'Available Packages' : 'Find Travelers'}</h2>
      </div>

      {/* Filter and Search controls */}
      <div className="search-filter-container card" style={{ marginBottom: '24px', padding: '16px' }}>
        <div className="input-with-icon" style={{ marginBottom: '16px' }}>
          <Search className="input-icon-left" size={18} />
          <input
            type="text"
            className="form-control padded-left"
            placeholder="Search by city, address, or package keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="tab-container" style={{ margin: '0', borderBottom: 'none', gap: '16px' }}>
          <div className={`chip ${filter === 'ALL' ? 'selected' : ''}`} onClick={() => setFilter('ALL')}>All Packages</div>
          <div className={`chip ${filter === 'NEARBY' ? 'selected' : ''}`} onClick={() => setFilter('NEARBY')}>Nearby Salem</div>
          <div className={`chip ${filter === 'TODAY' ? 'selected' : ''}`} onClick={() => setFilter('TODAY')}>Posted Today</div>
          <div className={`chip ${filter === 'HIGHEST' ? 'selected' : ''}`} onClick={() => setFilter('HIGHEST')}>Highest Payout</div>
        </div>
      </div>

      {/* Feed list */}
      <div className="packages-feed">
        {filteredList.length === 0 ? (
          <div className="empty-state card text-center">
            <Inbox size={48} className="text-muted" style={{ margin: '0 auto 12px' }} />
            <h3>No packages available</h3>
            <p className="text-muted" style={{ margin: '8px 0 0' }}>
              No items match your active filters. Try resetting the criteria or query.
            </p>
          </div>
        ) : (
          <div className="grid-2">
            {filteredList.map(order => {
              const alreadyApplied = order.applications?.includes(currentUser.id);
              return (
                <div key={order.id} className="card order-card card-hover">
                  <div className="order-card-header">
                    <span className="font-bold text-muted" style={{ fontSize: '13px' }}>PACKAGE: {order.package.description.slice(0, 15)}...</span>
                    {alreadyApplied && <span className="badge badge-active">Applied</span>}
                  </div>

                  <div className="order-route" style={{ margin: '8px 0' }}>
                    <div className="route-stop">
                      <span className="route-dot"></span>
                      <span className="route-city">{order.pickup.address.split(',')[0]}</span>
                    </div>
                    <div className="route-line-spacer" style={{ margin: '0 8px' }}>
                      <span className="route-distance-text">{order.distance} km</span>
                    </div>
                    <div className="route-stop">
                      <span className="route-dot destination"></span>
                      <span className="route-city">{order.delivery.address.split(',')[0]}</span>
                    </div>
                  </div>

                  <hr className="card-divider" />

                  <div className="order-card-details" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', fontSize: '13px', margin: '8px 0' }}>
                    <div>
                      <span className="text-muted" style={{ display: 'block', fontSize: '10px' }}>WEIGHT</span>
                      <span className="font-semibold">{order.package.weight} kg</span>
                    </div>
                    <div>
                      <span className="text-muted" style={{ display: 'block', fontSize: '10px' }}>SIZE</span>
                      <span className="font-semibold">{order.package.size}</span>
                    </div>
                    <div>
                      <span className="text-muted" style={{ display: 'block', fontSize: '10px' }}>PRICE OFFER</span>
                      <span className="font-bold price-text">₹{order.priceDetails.total}</span>
                    </div>
                  </div>

                  <div className="order-card-actions" style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                    <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => setSelectedOrder(order)}>
                      View Details
                    </button>
                    {currentRole === 'TRAVELER' && (
                      <button
                        className="btn btn-primary btn-sm"
                        style={{ flex: 1, backgroundColor: 'var(--color-success)', borderColor: 'var(--color-success)' }}
                        onClick={() => handleApply(order.id)}
                        disabled={alreadyApplied || loadingOrderId === order.id}
                      >
                        {loadingOrderId === order.id ? (
                          <Loader2 className="animate-spin" size={14} />
                        ) : alreadyApplied ? (
                          'Applied'
                        ) : (
                          'Apply to Deliver'
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Detail inspect modal */}
      {selectedOrder && (
        <Modal isOpen={!!selectedOrder} onClose={() => setSelectedOrder(null)} title="Package Details">
          <div className="available-package-modal-detail" style={{ textAlign: 'left' }}>
            <h4 className="detail-section-title">Package Description</h4>
            <p className="body-text" style={{ fontSize: '16px', fontWeight: '500' }}>{selectedOrder.package.description}</p>

            <div className="details-spec-grid" style={{ display: 'flex', gap: '32px', marginTop: '16px' }}>
              <div>
                <span className="text-muted" style={{ display: 'block', fontSize: '10px', fontWeight: '600' }}>SIZE</span>
                <span className="font-semibold">{selectedOrder.package.size}</span>
              </div>
              <div>
                <span className="text-muted" style={{ display: 'block', fontSize: '10px', fontWeight: '600' }}>WEIGHT</span>
                <span className="font-semibold">{selectedOrder.package.weight} kg</span>
              </div>
              <div>
                <span className="text-muted" style={{ display: 'block', fontSize: '10px', fontWeight: '600' }}>OFFERED EARNINGS</span>
                <span className="font-bold price-text" style={{ fontSize: '18px' }}>₹{selectedOrder.priceDetails.total - selectedOrder.priceDetails.serviceFee}</span>
              </div>
            </div>

            <div className="photos-uploader-grid" style={{ marginTop: '16px' }}>
              {selectedOrder.package.photos?.map((photo, idx) => (
                <div key={idx} className="uploaded-photo-card preview-only" style={{ width: '90px', height: '90px' }}>
                  <img src={photo} alt={`Package preview`}  style={{ width: '90px', height: '90px' }}/>
                </div>
              ))}
            </div>

            {selectedOrder.package.specialInstructions?.length > 0 && (
              <div style={{ marginTop: '16px' }}>
                <span className="text-muted" style={{ display: 'block', fontSize: '10px', fontWeight: '600', marginBottom: '6px' }}>HANDLING RULES</span>
                <div className="chip-container">
                  {selectedOrder.package.specialInstructions.map((chip, i) => (
                    <span key={i} className="badge badge-active">{chip}</span>
                  ))}
                </div>
              </div>
            )}

            <hr className="card-divider" style={{ margin: '16px 0' }} />

            <h4 className="detail-section-title">Transit Route</h4>
            <p className="body-text" style={{ fontSize: '13.5px' }}>
              <strong>From:</strong> {selectedOrder.pickup.address}
            </p>
            <p className="body-text" style={{ fontSize: '13.5px', marginTop: '6px' }}>
              <strong>To:</strong> {selectedOrder.delivery.address}
            </p>
            <p className="body-text" style={{ fontSize: '13.5px', marginTop: '6px' }}>
              <strong>Total Distance:</strong> {selectedOrder.distance} km
            </p>

            <hr className="card-divider" style={{ margin: '16px 0' }} />

            {successApply ? (
              <div className="alert-message success-alert" style={{ margin: '0' }}>
                <span>✓ Offer Submitted! Senders will notify you upon match acceptance.</span>
              </div>
            ) : (
              currentRole === 'TRAVELER' && (
                <button
                  className="btn btn-primary btn-block"
                  style={{ backgroundColor: 'var(--color-success)', borderColor: 'var(--color-success)' }}
                  onClick={() => handleApply(selectedOrder.id)}
                  disabled={selectedOrder.applications?.includes(currentUser.id) || loadingOrderId === selectedOrder.id}
                >
                  {loadingOrderId === selectedOrder.id ? (
                    <Loader2 className="animate-spin" size={16} />
                  ) : selectedOrder.applications?.includes(currentUser.id) ? (
                    'Applied Successfully'
                  ) : (
                    'Apply to Deliver'
                  )}
                </button>
              )
            )}
          </div>
        </Modal>
      )}

      <style>{`
        .available-packages-page {
          text-align: left;
        }
      `}</style>
    </div>
  );
}
