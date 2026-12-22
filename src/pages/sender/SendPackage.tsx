import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { locationApi, LocationResult } from '../../api/locationApi';
import { parcelApi } from '../../api/parcelApi';
import { pricingApi, DistancePriceResponse } from '../../api/pricingApi';
import GoogleRouteMap from '../../components/GoogleRouteMap';
import Modal from '../../components/Modal';
import MessageBox from '../../components/MessageBox';
import { ArrowLeft, Check, Camera, Trash2, MapPin, Search, CreditCard, Wallet, Smartphone, Loader2 } from 'lucide-react';

const HANDLING_CHIPS = ['Fragile', 'Keep Upright', 'Keep Dry', 'This Side Up', 'Handle With Care'];

export default function SendPackage() {
  const navigate = useNavigate();
  const { currentUser, currentRole } = useApp();

  useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole === 'TRAVELER') navigate('/traveler');
  }, [currentUser, currentRole, navigate]);

  const [step, setStep] = useState(1);

  // Step 1: Package
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [size, setSize] = useState('Medium');
  const [weight, setWeight] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [selectedChips, setSelectedChips] = useState<string[]>([]);

  // Step 2: Route
  const [pickupQuery, setPickupQuery] = useState('');
  const [pickupLocation, setPickupLocation] = useState<LocationResult | null>(null);
  const [pickupSuggestions, setPickupSuggestions] = useState<LocationResult[]>([]);
  const [pickupSearching, setPickupSearching] = useState(false);
  const [pickupLandmark, setPickupLandmark] = useState('');
  const [pickupContact, setPickupContact] = useState('I will be there');

  const [deliveryQuery, setDeliveryQuery] = useState('');
  const [deliveryLocation, setDeliveryLocation] = useState<LocationResult | null>(null);
  const [deliverySuggestions, setDeliverySuggestions] = useState<LocationResult[]>([]);
  const [deliverySearching, setDeliverySearching] = useState(false);
  const [deliveryLandmark, setDeliveryLandmark] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [locationSearchError, setLocationSearchError] = useState('');

  // Step 3: Payment
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [loading, setLoading] = useState(false);
  const [pricingLoading, setPricingLoading] = useState(false);
  const [priceDetails, setPriceDetails] = useState<DistancePriceResponse | null>(null);
  const [postedParcel, setPostedParcel] = useState<any>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const getParcelId = (parcel: any) => {
    const payload = parcel?.data ?? parcel?.parcel ?? parcel ?? {};
    return payload?.parcelId ?? payload?.id ?? parcel?.parcelId ?? parcel?.id ?? null;
  };
  const handlePickupSearch = (val: string) => {
    setPickupQuery(val);
    setPickupLocation(null);
    setPickupSuggestions([]);
    setPriceDetails(null);
    setLocationSearchError('');
  };

  const handleDeliverySearch = (val: string) => {
    setDeliveryQuery(val);
    setDeliveryLocation(null);
    setDeliverySuggestions([]);
    setPriceDetails(null);
    setLocationSearchError('');
  };

  useEffect(() => {
    let active = true;
    const query = pickupQuery.trim();

    if (query.length < 2 || pickupLocation?.displayName === pickupQuery) {
      setPickupSearching(false);
      setPickupSuggestions([]);
      return () => { active = false; };
    }

    setPickupSearching(true);
    setPickupSuggestions([]);
    const timeout = window.setTimeout(() => {
      locationApi.searchLocations(query)
        .then((results) => {
          if (active) setPickupSuggestions(results);
        })
        .catch(() => {
          if (active) setLocationSearchError('Could not search pickup locations. Please try again.');
        })
        .finally(() => {
          if (active) setPickupSearching(false);
        });
    }, 300);

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [pickupQuery, pickupLocation]);

  useEffect(() => {
    let active = true;
    const query = deliveryQuery.trim();

    if (query.length < 2 || deliveryLocation?.displayName === deliveryQuery) {
      setDeliverySearching(false);
      setDeliverySuggestions([]);
      return () => { active = false; };
    }

    setDeliverySearching(true);
    setDeliverySuggestions([]);
    const timeout = window.setTimeout(() => {
      locationApi.searchLocations(query)
        .then((results) => {
          if (active) setDeliverySuggestions(results);
        })
        .catch(() => {
          if (active) setLocationSearchError('Could not search destination locations. Please try again.');
        })
        .finally(() => {
          if (active) setDeliverySearching(false);
        });
    }, 300);

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [deliveryQuery, deliveryLocation]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    if (photos.length >= 5) { alert('Max 5 photos allowed.'); return; }
    const reader = new FileReader();
    reader.onloadend = () => setPhotos(prev => [...prev, reader.result as string]);
    if (files[0]) reader.readAsDataURL(files[0]);
  };

  const toggleChip = (chip: string) => {
    setSelectedChips(prev => prev.includes(chip) ? prev.filter(c => c !== chip) : [...prev, chip]);
  };

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!title.trim()) return setErrorMsg('Please enter a title for your package.');
    if (!description.trim()) return setErrorMsg('Please describe what you are sending.');
    if (!weight || parseFloat(weight) <= 0) return setErrorMsg('Please enter a valid weight.');
    setStep(2);
  };

  const handleStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!pickupLocation) return setErrorMsg('Select a pickup location from the search results.');
    if (!deliveryLocation) return setErrorMsg('Select a destination from the search results.');
    if (!receiverName.trim()) return setErrorMsg("Receiver's name is required.");
    if (!receiverPhone.trim()) return setErrorMsg("Receiver's phone number is required.");

    setPricingLoading(true);
    try {
      const quote = await pricingApi.calculate({
        pickupLat: pickupLocation.latitude,
        pickupLng: pickupLocation.longitude,
        destinationLat: deliveryLocation.latitude,
        destinationLng: deliveryLocation.longitude
      });
      setPriceDetails(quote);
      setStep(3);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || err.message || 'Could not calculate the route price.');
    } finally {
      setPricingLoading(false);
    }
  };

  const handlePayment = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      // Extract region (city) from full address string e.g. "Salem, Tamil Nadu" → "Salem"
      if (!pickupLocation || !deliveryLocation) {
        setErrorMsg('Select pickup and destination locations before continuing.');
        return;
      }
      if (!priceDetails) {
        setErrorMsg('Calculate the route price before creating the parcel.');
        return;
      }

      const pickupRegion = pickupLocation.city || pickupLocation.name;
      const deliveryRegion = deliveryLocation.city || deliveryLocation.name;

      // Delivery date: 3 days from today as default
      const deliveryDate = new Date();
      deliveryDate.setDate(deliveryDate.getDate() + 3);
      const deliveryDateStr = deliveryDate.toISOString().split('T')[0]; // "YYYY-MM-DD"

      const parcelPayload = {
        title: title.trim(),
        description,
        size: size.toUpperCase(),
        packageType: size.toUpperCase(),   // "Small" → "SMALL", "Medium" → "MEDIUM", "Large" → "LARGE"
        weight: parseFloat(weight),
        pickupRegion,
        pickupAddress: pickupLocation.displayName,
        pickupLat: pickupLocation.latitude,
        pickupLng: pickupLocation.longitude,
        deliveryRegion,
        deliveryAddress: deliveryLocation.displayName,
        destinationLat: deliveryLocation.latitude,
        destinationLng: deliveryLocation.longitude,
        receiverName,
        receiverMobile: receiverPhone,      // backend field is receiverMobile
        deliveryDate: deliveryDateStr,
        specialInstructions: selectedChips.join(', '),
        publish: true
      };
      const created = await parcelApi.create(parcelPayload);
      const parcelId = getParcelId(created);
      if (!parcelId) {
        setErrorMsg('Parcel was created, but the order ID was not returned. Please refresh and try again.');
        return;
      }
      setPostedParcel({ ...created, parcelId, id: parcelId });
      setShowSuccessModal(true);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) return null;

  const orderId = getParcelId(postedParcel) ?? 'N/A';

  return (
    <div className="send-package-page">
      <div className="wizard-header">
        <button className="back-btn-text" onClick={() => step > 1 ? setStep(step - 1) : navigate('/dashboard')}>
          <ArrowLeft size={18} /> Back
        </button>
        <h2 className="page-title">Send a Package</h2>
      </div>

      {/* Progress bar */}
      <div className="wizard-progress-bar">
        {['Package', 'Route', 'Review'].map((label, i) => (
          <React.Fragment key={label}>
            <div className={`progress-step-item ${step >= i + 1 ? 'active' : ''}`}>
              <span className="step-circle">{step > i + 1 ? <Check size={12} /> : i + 1}</span>
              <span className="step-label">{label}</span>
            </div>
            {i < 2 && <div className="progress-connector"></div>}
          </React.Fragment>
        ))}
      </div>

      <MessageBox type="error" message={errorMsg} onClose={() => setErrorMsg('')} />

      {/* Step 1: Package */}
      {step === 1 && (
        <form onSubmit={handleStep1Submit} className="wizard-step-form card">
          <h3 className="section-title" style={{ marginBottom: '20px' }}>Package Details</h3>

          <div className="form-group">
            <label className="form-label form-label-required">Package Title</label>
            <input type="text" maxLength={100} className="form-control" placeholder="e.g. Birthday gift" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>

          <div className="form-group">
            <label className="form-label form-label-required">What are you sending?</label>
            <textarea maxLength={200} rows={3} className="form-control" placeholder="Describe your package content..." value={description} onChange={(e) => setDescription(e.target.value)} />
            <div className="text-muted" style={{ fontSize: '12px', textAlign: 'right', marginTop: '4px' }}>{description.length}/200</div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label form-label-required">Package Size</label>
              <select className="form-control" value={size} onChange={(e) => setSize(e.target.value)}>
                <option value="Small">Small (fits in letterbox)</option>
                <option value="Medium">Medium (fits in backpack)</option>
                <option value="Large">Large (fits in car boot)</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label form-label-required">Weight (kg)</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input type="number" step={0.1} min={0.1} className="form-control" placeholder="e.g. 4.0" value={weight} onChange={(e) => setWeight(e.target.value)} />
                <span className="text-muted" style={{ whiteSpace: 'nowrap', fontSize: '13px' }}>kg</span>
              </div>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Package Photos (optional, max 5)</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '8px' }}>
              {photos.map((photo, idx) => (
                <div key={idx} style={{ width: '80px', height: '80px', borderRadius: '8px', overflow: 'hidden', position: 'relative', border: '1px solid var(--color-border)' }}>
                  <img src={photo} alt="Package" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <button type="button" onClick={() => setPhotos(prev => prev.filter((_, i) => i !== idx))} style={{ position: 'absolute', top: '4px', right: '4px', background: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: '50%', color: 'white', width: '20px', height: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Trash2 size={10} />
                  </button>
                </div>
              ))}
              {photos.length < 5 && (
                <label style={{ width: '80px', height: '80px', border: '2px dashed var(--color-border)', borderRadius: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', gap: '4px' }}>
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
                  <Camera size={20} color="var(--color-primary)" />
                  <span style={{ fontSize: '11px', color: 'var(--color-primary)' }}>Add Photo</span>
                </label>
              )}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Special Handling Instructions</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
              {HANDLING_CHIPS.map((chip) => (
                <div key={chip} onClick={() => toggleChip(chip)}
                  style={{ padding: '6px 14px', borderRadius: '20px', border: `1.5px solid ${selectedChips.includes(chip) ? 'var(--color-primary)' : 'var(--color-border)'}`, backgroundColor: selectedChips.includes(chip) ? 'var(--color-primary-light)' : 'transparent', color: selectedChips.includes(chip) ? 'var(--color-primary)' : 'var(--color-text-secondary)', fontSize: '13px', cursor: 'pointer', fontWeight: selectedChips.includes(chip) ? '600' : '400', transition: 'all 0.2s' }}>
                  {chip}
                </div>
              ))}
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: '12px' }}>Continue</button>
        </form>
      )}

      {/* Step 2: Route */}
      {step === 2 && (
        <form onSubmit={handleStep2Submit} className="wizard-step-form card">
          <h3 className="section-title" style={{ marginBottom: '20px' }}>Route Details</h3>

          <div className="form-group" style={{ position: 'relative' }}>
            <label className="form-label form-label-required">Pickup Address</label>
            <div style={{ position: 'relative' }}>
              <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-secondary)' }} size={18} />
              <input type="text" className="form-control" style={{ paddingLeft: '42px' }} placeholder="Search pickup location..." value={pickupQuery} onChange={(e) => handlePickupSearch(e.target.value)} />
            </div>
            {pickupSuggestions.length > 0 && (
              <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'var(--color-white)', border: '1px solid var(--color-border)', borderRadius: '8px', boxShadow: 'var(--shadow-md)', zIndex: 10 }}>
                {pickupSuggestions.map((location) => (
                  <button type="button" key={`${location.latitude},${location.longitude}`} onClick={() => { setPickupLocation(location); setPickupQuery(location.displayName); setPickupSuggestions([]); }} style={{ width: '100%', padding: '10px 16px', border: 0, background: 'transparent', cursor: 'pointer', fontSize: '13.5px', display: 'flex', alignItems: 'center', gap: '8px', textAlign: 'left' }}>
                    <MapPin size={14} /> {location.displayName}
                  </button>
                ))}
              </div>
            )}
            {pickupSearching && <div className="text-muted" style={{ fontSize: '12px', marginTop: '6px' }}>Searching locations...</div>}
            {!pickupSearching && pickupQuery.trim().length >= 2 && !pickupLocation && pickupSuggestions.length === 0 && (
              <div className="text-muted" style={{ fontSize: '12px', marginTop: '6px' }}>No pickup locations found.</div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Landmark (optional)</label>
            <input type="text" className="form-control" placeholder="e.g. Near Clock Tower" value={pickupLandmark} onChange={(e) => setPickupLandmark(e.target.value)} />
          </div>

          <hr style={{ margin: '24px 0', border: '0', borderTop: '1px solid var(--color-border)' }} />

          <div className="form-group" style={{ position: 'relative' }}>
            <label className="form-label form-label-required">Delivery Address</label>
            <div style={{ position: 'relative' }}>
              <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-secondary)' }} size={18} />
              <input type="text" className="form-control" style={{ paddingLeft: '42px' }} placeholder="Search destination..." value={deliveryQuery} onChange={(e) => handleDeliverySearch(e.target.value)} />
            </div>
            {deliverySuggestions.length > 0 && (
              <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'var(--color-white)', border: '1px solid var(--color-border)', borderRadius: '8px', boxShadow: 'var(--shadow-md)', zIndex: 10 }}>
                {deliverySuggestions.map((location) => (
                  <button type="button" key={`${location.latitude},${location.longitude}`} onClick={() => { setDeliveryLocation(location); setDeliveryQuery(location.displayName); setDeliverySuggestions([]); }} style={{ width: '100%', padding: '10px 16px', border: 0, background: 'transparent', cursor: 'pointer', fontSize: '13.5px', display: 'flex', alignItems: 'center', gap: '8px', textAlign: 'left' }}>
                    <MapPin size={14} /> {location.displayName}
                  </button>
                ))}
              </div>
            )}
            {deliverySearching && <div className="text-muted" style={{ fontSize: '12px', marginTop: '6px' }}>Searching locations...</div>}
            {!deliverySearching && deliveryQuery.trim().length >= 2 && !deliveryLocation && deliverySuggestions.length === 0 && (
              <div className="text-muted" style={{ fontSize: '12px', marginTop: '6px' }}>No destination locations found.</div>
            )}
          </div>
          {locationSearchError && <p role="alert" className="text-muted">{locationSearchError}</p>}

          <div className="form-group">
            <label className="form-label">Delivery Landmark (optional)</label>
            <input type="text" className="form-control" placeholder="e.g. Opposite Tech Park Gate" value={deliveryLandmark} onChange={(e) => setDeliveryLandmark(e.target.value)} />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label form-label-required">Receiver Name</label>
              <input type="text" className="form-control" placeholder="Receiver's full name" value={receiverName} onChange={(e) => setReceiverName(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label form-label-required">Receiver Phone</label>
              <input type="tel" className="form-control" placeholder="10-digit phone" value={receiverPhone} onChange={(e) => setReceiverPhone(e.target.value)} />
            </div>
          </div>

          <div className="form-group" style={{ marginTop: '20px' }}>
            <label className="form-label">Estimated Route Map</label>
            <GoogleRouteMap pickup={pickupLocation} destination={deliveryLocation} />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={pricingLoading}>
            {pricingLoading ? <><Loader2 className="animate-spin" size={16} /> Calculating route price...</> : 'Continue'}
          </button>
        </form>
      )}

      {/* Step 3: Review & Payment */}
      {step === 3 && (
        <div className="wizard-step-form" style={{ maxWidth: '700px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', alignItems: 'start' }}>
          {/* Left: Summary */}
          <div className="card">
            <h3 className="section-title" style={{ marginBottom: '20px' }}>Review Summary</h3>
            <div>
              <h4 style={{ fontSize: '13.5px', color: 'var(--color-primary)', fontWeight: '700', textTransform: 'uppercase', marginBottom: '12px' }}>Package Info</h4>
              <p style={{ fontWeight: '600', fontSize: '15px' }}>{title}</p>
              <p style={{ fontWeight: '500', fontSize: '15px' }}>{description}</p>
              <div style={{ display: 'flex', gap: '24px', marginTop: '12px', fontSize: '13.5px' }}>
                <div><span className="text-muted">Size:</span> <span className="font-semibold">{size}</span></div>
                <div><span className="text-muted">Weight:</span> <span className="font-semibold">{weight} kg</span></div>
              </div>
            </div>
            <hr style={{ margin: '20px 0', border: '0', borderTop: '1px solid var(--color-border)' }} />
            <div>
              <h4 style={{ fontSize: '13.5px', color: 'var(--color-primary)', fontWeight: '700', textTransform: 'uppercase', marginBottom: '12px' }}>Route Info</h4>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--color-primary)', flexShrink: 0 }}></div>
                <span className="font-semibold">{pickupLocation?.displayName}</span>
              </div>
              <div style={{ marginLeft: '5px', borderLeft: '2px dashed var(--color-border)', height: '24px' }}></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--color-success)', flexShrink: 0 }}></div>
                <span className="font-semibold">{deliveryLocation?.displayName}</span>
              </div>
              <div style={{ marginTop: '12px', fontSize: '13px' }}>
                <span className="text-muted">Receiver:</span> <span className="font-semibold">{receiverName}</span> · <span className="font-semibold">{receiverPhone}</span>
              </div>
            </div>
          </div>

          {/* Right: Payment */}
          <div className="card">
            <h3 className="section-title" style={{ marginBottom: '20px' }}>Pricing & Publish</h3>
            <div style={{ backgroundColor: 'var(--color-bg)', borderRadius: '8px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13.5px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-muted">Distance</span>
                <span className="font-semibold">{priceDetails?.distanceText || `${priceDetails?.distanceKm.toFixed(2)} km`}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-muted">Price per km</span>
                <span className="font-semibold">{priceDetails?.currency} {priceDetails?.pricePerKm.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-muted">Base Fare</span>
                <span className="font-semibold">{priceDetails?.currency} {priceDetails?.baseFare.toFixed(2)}</span>
              </div>
              <hr style={{ border: '0', borderTop: '1px solid var(--color-border)', margin: '4px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="font-bold" style={{ fontSize: '18px' }}>Total Amount</span>
                <span className="font-bold" style={{ fontSize: '22px', color: 'var(--color-primary)' }}>{priceDetails?.currency} {priceDetails?.totalPrice.toFixed(2)}</span>
              </div>
            </div>

            <p className="text-muted" style={{ marginTop: '16px', fontSize: '13px' }}>
              Publishing makes the parcel available to verified travelers. Payment is collected after you accept a traveler.
            </p>

            {errorMsg && <div className="alert-message error-alert" style={{ margin: '12px 0' }}><span>⚠️ {errorMsg}</span></div>}

            <button type="button" className="btn btn-primary btn-block btn-lg" onClick={handlePayment} disabled={loading || !priceDetails} style={{ marginTop: '16px' }}>
              {loading ? <><Loader2 className="animate-spin" size={18} /> Publishing...</> : 'Post & Publish Parcel'}
            </button>
          </div>
        </div>
      )}

      {/* Success Modal */}
      <Modal isOpen={showSuccessModal} onClose={() => { setShowSuccessModal(false); navigate('/dashboard'); }} title="Parcel Published">
        <div className="text-center">
          <div className="icon-circle success-light" style={{ margin: '0 auto 16px' }}>
            <Check size={32} color="var(--color-success)" />
          </div>
          <h3 className="card-title">Order Posted!</h3>
          <p className="text-muted" style={{ margin: '12px 0 20px', fontSize: '14.5px', lineHeight: '1.5' }}>
            Your package is now available for travelers heading toward your destination.
          </p>
          <div style={{ background: 'var(--color-bg)', padding: '12px', borderRadius: '8px', marginBottom: '20px' }}>
            <span style={{ display: 'block', fontSize: '10px', fontWeight: '700', color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>ORDER ID</span>
            <span className="font-bold" style={{ fontFamily: 'monospace', fontSize: '16px' }}>{orderId}</span>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn btn-secondary btn-block" onClick={() => { setShowSuccessModal(false); navigate('/dashboard'); }}>Go to Dashboard</button>
            <button className="btn btn-primary btn-block" onClick={() => { setShowSuccessModal(false); navigate(`/tracking/${orderId === 'N/A' ? '' : orderId}`); }}>Track Order</button>
          </div>
        </div>
      </Modal>

      <style>{`
        .send-package-page { text-align: left; }
        .wizard-header { display: flex; align-items: center; gap: 20px; margin-bottom: 24px; }
        .back-btn-text { background: none; border: none; color: var(--color-text-secondary); font-size: 15px; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; transition: var(--transition); }
        .back-btn-text:hover { color: var(--color-primary); }
        .wizard-progress-bar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 32px; max-width: 600px; margin-left: auto; margin-right: auto; }
        .progress-step-item { display: flex; flex-direction: column; align-items: center; gap: 6px; color: var(--color-text-secondary); transition: var(--transition); flex: 1; }
        .progress-step-item.active { color: var(--color-primary); }
        .step-circle { width: 28px; height: 28px; border-radius: 50%; border: 2px solid var(--color-border); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 13px; background-color: var(--color-white); transition: var(--transition); }
        .progress-step-item.active .step-circle { border-color: var(--color-primary); background-color: var(--color-primary-light); }
        .step-label { font-size: 12px; font-weight: 600; text-transform: uppercase; }
        .progress-connector { flex: 1.5; height: 2px; background-color: var(--color-border); margin-bottom: 20px; }
        .wizard-step-form { max-width: 700px; margin: 0 auto; }
        @media (max-width: 768px) {
          .wizard-step-form[style*="grid-template-columns: 1fr 1fr"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
