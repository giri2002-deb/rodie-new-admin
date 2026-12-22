import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { parcelApi } from '../../api/parcelApi';
import { routeApi } from '../../api/routeApi';
import { verificationApi } from '../../api/verificationApi';
import Modal from '../../components/Modal';
import { ArrowLeft, Search, MapPin, Inbox, Loader2, AlertTriangle, LocateFixed } from 'lucide-react';

type CoordinatePair = { lat: number; lng: number };

const formatDistance = (value: unknown) => {
  const distance = Number(value);
  return Number.isFinite(distance) ? `${distance.toFixed(1)} km` : '—';
};

const parseCoordinatePair = (latitude: string, longitude: string, label: string): CoordinatePair | undefined => {
  if (!latitude.trim() && !longitude.trim()) return undefined;
  if (!latitude.trim() || !longitude.trim()) {
    throw new Error(`Enter both latitude and longitude for ${label}.`);
  }

  const lat = Number(latitude);
  const lng = Number(longitude);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
    throw new Error(`Enter valid coordinates for ${label}.`);
  }
  return { lat, lng };
};

const normalizeParcels = (response: any) => {
  const payload = response?.data ?? response;
  const items = Array.isArray(payload)
    ? payload
    : [payload?.parcels, payload?.matches, payload?.matchedParcels, payload?.routeMatchedParcels, payload?.results, payload?.content, payload?.data]
      .find(Array.isArray) || [];
  return items.map((parcel: any) => ({
    ...parcel,
    pickupAddress: parcel.pickupAddress || parcel.pickupLocation,
    deliveryAddress: parcel.deliveryAddress || parcel.deliveryLocation,
    size: parcel.size || parcel.parcelType
  }));
};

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
  const [accessDenied, setAccessDenied] = useState(false);
  const [accessMessage, setAccessMessage] = useState('');
  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');
  const [fromLat, setFromLat] = useState('');
  const [fromLng, setFromLng] = useState('');
  const [toLat, setToLat] = useState('');
  const [toLng, setToLng] = useState('');
  const [searchMode, setSearchMode] = useState<'route' | 'nearby'>('route');
  const [nearbyLocation, setNearbyLocation] = useState('');
  const [nearbySearchField, setNearbySearchField] = useState<'location' | 'from' | 'to'>('location');
  const [nearbyLat, setNearbyLat] = useState('');
  const [nearbyLng, setNearbyLng] = useState('');
  const [radiusKm, setRadiusKm] = useState('50');
  const [routePoints, setRoutePoints] = useState<any[]>([]);
  const [citySearchError, setCitySearchError] = useState('');
  const [searchingCities, setSearchingCities] = useState(false);
  const [searchedCities, setSearchedCities] = useState(false);

  useEffect(() => {
    if (currentRole !== 'TRAVELER') {
      navigate('/traveler', { replace: true });
      return;
    }
    loadParcels();
  }, [currentRole, navigate]);

  const loadParcels = async () => {
    try {
      setAccessDenied(false);
      setAccessMessage('');
      const verification = await verificationApi.getMine();
      if (!verification.canAccessParcels) {
        setAccessDenied(true);
        setAccessMessage(
          verification.status === 'PENDING'
            ? 'Your traveler verification is pending admin approval.'
            : verification.status === 'REJECTED'
              ? verification.rejectionReason || 'Your traveler verification was rejected. Please update and resubmit it.'
              : 'Submit your traveler verification to access available parcels.'
        );
        return;
      }
      // Backend now filters based on the traveler's posted routes
      const data = await parcelApi.getMatchingParcels();
      setParcels(normalizeParcels(data));
    } catch (err: any) {
      console.error('Failed to load parcels', err);
      if (err.response?.status === 403) {
        setAccessDenied(true);
        setAccessMessage(err.response?.data?.message || 'Traveler verification is required to access parcels.');
      }
    } finally {
      setLoading(false);
    }
  };

  const searchCities = async (event: React.FormEvent) => {
    event.preventDefault();
    setSearchingCities(true);
    setCitySearchError('');
    setSearchedCities(true);
    try {
      if (searchMode === 'route') {
        const fromCoordinates = parseCoordinatePair(fromLat, fromLng, 'the origin');
        const toCoordinates = parseCoordinatePair(toLat, toLng, 'the destination');
        const radius = Number(radiusKm);
        if ((!fromCity.trim() && !fromCoordinates) || (!toCity.trim() && !toCoordinates)) {
          throw new Error('Enter both a pickup and delivery location, or provide coordinates for each.');
        }
        if (!Number.isFinite(radius) || radius <= 0) {
          throw new Error('Enter a radius greater than zero.');
        }
        const response = await parcelApi.searchRoute({
          from: fromCity.trim() || undefined,
          to: toCity.trim() || undefined,
          fromLat: fromCoordinates?.lat,
          fromLng: fromCoordinates?.lng,
          toLat: toCoordinates?.lat,
          toLng: toCoordinates?.lng,
          radiusKm: radius
        });
        const data = response?.data ?? response;
        setParcels(normalizeParcels(data));
        setRoutePoints(Array.isArray(data?.routePoints) ? data.routePoints : []);
      } else {
        const coordinates = parseCoordinatePair(nearbyLat, nearbyLng, 'the location');
        const radius = Number(radiusKm);
        if (!nearbyLocation.trim() && !coordinates) {
          throw new Error('Enter a location or provide its coordinates.');
        }
        if (!Number.isFinite(radius) || radius <= 0) {
          throw new Error('Enter a radius greater than zero.');
        }
        const data = await parcelApi.searchNearby({
          ...(nearbySearchField === 'location'
            ? {
                location: nearbyLocation.trim() || undefined,
                lat: coordinates?.lat,
                lng: coordinates?.lng
              }
            : nearbySearchField === 'from'
              ? {
                  from: nearbyLocation.trim() || undefined,
                  fromLat: coordinates?.lat,
                  fromLng: coordinates?.lng
                }
              : {
                  to: nearbyLocation.trim() || undefined,
                  toLat: coordinates?.lat,
                  toLng: coordinates?.lng
                }),
          radiusKm: radius
        });
        setParcels(normalizeParcels(data));
        setRoutePoints([]);
      }
    } catch (err: any) {
      if (err.response?.status === 403) {
        setAccessDenied(true);
        setAccessMessage(err.response?.data?.message || 'Traveler verification is required to search parcels.');
      } else {
        setCitySearchError(err.response?.data?.message || err.message || 'Could not search parcels. Please try again.');
      }
    } finally {
      setSearchingCities(false);
    }
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setCitySearchError('Your browser does not support location access.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      position => {
        setNearbyLat(String(position.coords.latitude));
        setNearbyLng(String(position.coords.longitude));
        setCitySearchError('');
      },
      error => {
        setCitySearchError(error.message || 'Could not get your current location.');
      }
    );
  };

  const myRoutes = (routes || []).filter((r: any) => String(r.travelerId) === String(currentUser?.id));

  useEffect(() => {
    const hasSelectedRoute = myRoutes.some((route: any) => String(route.routeId ?? route.id) === selectedRouteId);
    if (!hasSelectedRoute) {
      setSelectedRouteId(myRoutes.length === 1 ? String(myRoutes[0].routeId ?? myRoutes[0].id) : '');
    }
  }, [routes, currentUser?.id, selectedRouteId]);

  const getFilteredParcels = () => {
    let list = [...parcels];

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

  const handleApply = async (parcelId: string, parcel?: any) => {
    if (parcel?.alreadyApplied || parcel?.canApply === false) return;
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
      const message = err.response?.data?.message || err.message || 'Application failed. Try again.';
      if (err.response?.status === 403) {
        setAccessDenied(true);
        setAccessMessage(message);
        setSelectedParcel(null);
      } else {
        alert(message);
      }
    } finally {
      setLoadingParcelId(null);
    }
  };

  if (!currentUser) return null;

  return (
    <div className="available-packages-page">
      <div className="wizard-header">
        <button className="back-btn-text" onClick={() => navigate('/traveler')}>
          <ArrowLeft size={18} /> Back
        </button>
        <h2 className="page-title">Available Packages</h2>
      </div>

      {!loading && !accessDenied && <div className="search-filter-container card" style={{ marginBottom: '24px', padding: '16px' }}>
        <div role="tablist" aria-label="Parcel search type" style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
          <button
            type="button"
            role="tab"
            aria-selected={searchMode === 'route'}
            className={`btn ${searchMode === 'route' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setSearchMode('route')}
          >
            Search a route
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={searchMode === 'nearby'}
            className={`btn ${searchMode === 'nearby' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setSearchMode('nearby')}
          >
            Search nearby
          </button>
        </div>

        <form onSubmit={searchCities}>
          {searchMode === 'route' ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px', marginBottom: '12px' }}>
              <input className="form-control" value={fromCity} onChange={event => setFromCity(event.target.value)} placeholder="From city or address" aria-label="From city or address" />
              <input className="form-control" value={toCity} onChange={event => setToCity(event.target.value)} placeholder="To city or address" aria-label="To city or address" />
              <input className="form-control" type="number" min="0.1" step="any" value={radiusKm} onChange={event => setRadiusKm(event.target.value)} aria-label="Route search radius in kilometers" placeholder="Radius (km)" />
              <details style={{ gridColumn: '1 / -1' }}>
                <summary style={{ cursor: 'pointer', fontSize: '13px' }}>Use exact coordinates (optional)</summary>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px', marginTop: '10px' }}>
                  <input className="form-control" type="number" step="any" value={fromLat} onChange={event => setFromLat(event.target.value)} placeholder="From latitude" aria-label="From latitude" />
                  <input className="form-control" type="number" step="any" value={fromLng} onChange={event => setFromLng(event.target.value)} placeholder="From longitude" aria-label="From longitude" />
                  <input className="form-control" type="number" step="any" value={toLat} onChange={event => setToLat(event.target.value)} placeholder="To latitude" aria-label="To latitude" />
                  <input className="form-control" type="number" step="any" value={toLng} onChange={event => setToLng(event.target.value)} placeholder="To longitude" aria-label="To longitude" />
                </div>
              </details>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px', marginBottom: '12px' }}>
              <select
                className="form-control"
                value={nearbySearchField}
                onChange={event => setNearbySearchField(
                  event.target.value === 'from' || event.target.value === 'to' ? event.target.value : 'location'
                )}
                aria-label="Nearby search field"
              >
                <option value="location">Search around a location</option>
                <option value="from">Search around a From location</option>
                <option value="to">Search around a To location</option>
              </select>
              <input className="form-control" value={nearbyLocation} onChange={event => setNearbyLocation(event.target.value)} placeholder="City or street address" aria-label="Nearby city or address" />
              <input className="form-control" type="number" min="0.1" step="any" value={radiusKm} onChange={event => setRadiusKm(event.target.value)} aria-label="Search radius in kilometers" placeholder="Radius (km)" />
              <details style={{ gridColumn: '1 / -1' }}>
                <summary style={{ cursor: 'pointer', fontSize: '13px' }}>Use GPS coordinates (optional)</summary>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                  <input className="form-control" style={{ flex: '1 1 150px' }} type="number" step="any" value={nearbyLat} onChange={event => setNearbyLat(event.target.value)} placeholder="Latitude" aria-label="Nearby latitude" />
                  <input className="form-control" style={{ flex: '1 1 150px' }} type="number" step="any" value={nearbyLng} onChange={event => setNearbyLng(event.target.value)} placeholder="Longitude" aria-label="Nearby longitude" />
                  {nearbySearchField === 'location' && (
                    <button className="btn btn-secondary" type="button" onClick={useCurrentLocation}>
                      <LocateFixed size={16} /> Use my location
                    </button>
                  )}
                </div>
              </details>
            </div>
          )}
          {citySearchError && <p className="text-muted" role="alert" style={{ color: 'var(--color-danger)', margin: '0 0 10px' }}>{citySearchError}</p>}
          <button className="btn btn-primary" type="submit" disabled={searchingCities}>
            {searchingCities ? <Loader2 className="animate-spin" size={16} /> : <Search size={16} />}
            {searchMode === 'route' ? ' Search route' : ' Search nearby parcels'}
          </button>
        </form>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '14px' }}>
          <input
            className="form-control"
            style={{ flex: '1 1 220px' }}
            value={searchQuery}
            onChange={event => setSearchQuery(event.target.value)}
            placeholder="Filter results by address or description"
            aria-label="Filter parcel results"
          />
          <select className="form-control" style={{ flex: '0 1 180px' }} value={filter} onChange={event => setFilter(event.target.value)} aria-label="Sort parcel results">
            <option value="ALL">Default order</option>
            <option value="HIGHEST">Highest payout</option>
          </select>
        </div>

        {routePoints.length > 0 && (
          <p className="text-muted" role="status" style={{ margin: '12px 0 0', fontSize: '13px' }}>
            Road route found with {routePoints.length} route points. Parcels below are ranked by route match.
          </p>
        )}

    
      </div>
      }

      {!loading && !accessDenied && searchMode === 'route' && (
        <div className="card" style={{ marginBottom: '16px', padding: '16px' }}>
          <label htmlFor="application-route" className="form-label">Apply using route</label>
          {myRoutes.length > 0 ? (
            <select
              id="application-route"
              className="form-control"
              value={selectedRouteId}
              onChange={event => setSelectedRouteId(event.target.value)}
            >
              <option value="">Select a route</option>
              {myRoutes.map((route: any) => {
                const routeId = String(route.routeId ?? route.id);
                return (
                  <option key={routeId} value={routeId}>
                    {route.fromRegion || route.fromLocation || 'Origin'} → {route.toRegion || route.toLocation || 'Destination'}
                    {route.travelDate ? ` · ${route.travelDate}` : ''}
                  </option>
                );
              })}
            </select>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px' }}>
              <p className="text-muted" style={{ margin: 0 }}>Post a route before applying to deliver a parcel.</p>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate('/traveler/post-route')}>
                Post a route
              </button>
            </div>
          )}
          {myRoutes.length > 1 && !selectedRouteId && (
            <p className="text-muted" style={{ margin: '8px 0 0', fontSize: '12px' }}>Select the route you’ll use for this delivery.</p>
          )}
        </div>
      )}

      {/* Feed list */}
      <div className="packages-feed">
        {loading ? (
          <div className="card text-center" style={{ padding: '40px' }}>
            <Loader2 className="animate-spin text-muted" size={32} style={{ margin: '0 auto 12px' }} />
            <p className="text-muted">Loading available packages...</p>
          </div>
        ) : accessDenied ? (
          <div className="empty-state card text-center">
            <AlertTriangle size={42} color="var(--color-warning)" style={{ margin: '0 auto 12px' }} />
            <h3>Traveler verification required</h3>
            <p className="text-muted" role="status" style={{ margin: '8px 0 0' }}>
              {accessMessage || 'Your account needs admin approval before you can access parcels.'}
            </p>
            <button className="btn btn-primary" style={{ marginTop: '20px' }} onClick={() => navigate('/profile/verification')}>
              View verification status
            </button>
          </div>
        ) : filteredList.length === 0 ? (
          <div className="empty-state card text-center">
            <Inbox size={48} className="text-muted" style={{ margin: '0 auto 12px' }} />
            <h3>No matching packages</h3>
            <p className="text-muted" style={{ margin: '8px 0 0' }}>
              {searchedCities
                ? `No available parcels matched this search within ${radiusKm} km.`
                : myRoutes.length === 0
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

                {(parcel.matchScore != null || parcel.distanceFromRouteKm != null || parcel.estimatedDetourKm != null || parcel.matchType) && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', fontSize: '12px', marginBottom: '8px' }}>
                    {parcel.matchScore != null && <span><strong>Match score:</strong> {Number(parcel.matchScore).toFixed(1)}</span>}
                    {parcel.distanceFromRouteKm != null && <span><strong>From route:</strong> {Number(parcel.distanceFromRouteKm).toFixed(1)} km</span>}
                    {parcel.estimatedDetourKm != null && <span><strong>Detour:</strong> {Number(parcel.estimatedDetourKm).toFixed(1)} km</span>}
                    {parcel.matchType && <span><strong>Match:</strong> {parcel.matchType}</span>}
                  </div>
                )}

                <hr className="card-divider" />

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', fontSize: '13px' }}>
                  <div>
                    <span className="text-muted" style={{ display: 'block', fontSize: '10px' }}>WEIGHT</span>
                    <span className="font-semibold">{parcel.weight} kg</span>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '12px', fontSize: '12px' }}>
                    {parcel.distance != null && <span><strong>Distance:</strong> {formatDistance(parcel.distance)}</span>}
                    {parcel.pickupDistanceKm != null && <span><strong>Pickup match:</strong> {formatDistance(parcel.pickupDistanceKm)}</span>}
                    {parcel.deliveryDistanceKm != null && <span><strong>Delivery match:</strong> {formatDistance(parcel.deliveryDistanceKm)}</span>}
                  </div>

                  {parcel.trackingEvents?.length > 0 && (
                    <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid var(--color-border)' }}>
                      <strong style={{ fontSize: '12px' }}>Tracking updates</strong>
                      <ol style={{ margin: '8px 0 0', paddingLeft: '18px', display: 'grid', gap: '6px' }}>
                        {parcel.trackingEvents.map((event: any, eventIndex: number) => (
                          <li key={`${event.status}-${event.createdAt}-${eventIndex}`} style={{ fontSize: '12px' }}>
                            <span className="font-semibold">{event.status}</span>
                            {event.description && <span className="text-muted"> — {event.description}</span>}
                            {event.createdAt && <div className="text-muted" style={{ fontSize: '10px' }}>{new Date(event.createdAt).toLocaleString()}</div>}
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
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
                      onClick={() => handleApply(parcelId, parcel)}
                      disabled={loadingParcelId === parcelId || !selectedRouteId || parcel.canApply === false || parcel.alreadyApplied}
                    >
                      {loadingParcelId === parcelId
                        ? <Loader2 className="animate-spin" size={14} />
                        : parcel.alreadyApplied
                          ? 'Already applied'
                          : parcel.canApply === false
                            ? 'Cannot apply'
                            : 'Apply to Deliver'}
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
                  onClick={() => handleApply(selectedParcel.parcelId || selectedParcel.id, selectedParcel)}
                  disabled={loadingParcelId === (selectedParcel.parcelId || selectedParcel.id) || !selectedRouteId || selectedParcel.canApply === false || selectedParcel.alreadyApplied}
                >
                  {loadingParcelId === (selectedParcel.parcelId || selectedParcel.id)
                    ? <Loader2 className="animate-spin" size={16} />
                    : selectedParcel.alreadyApplied
                      ? 'Already applied'
                      : selectedParcel.canApply === false
                        ? 'Cannot apply'
                        : 'Apply to Deliver'}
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
