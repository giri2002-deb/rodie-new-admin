import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { LocationService, PackageService, OrderService, PaymentService } from '../../services/api';
import MapPlaceholder from '../../components/MapPlaceholder';
import Modal from '../../components/Modal';
import ImageEditorModal from '../../components/ImageEditorModal';
import { ArrowLeft, Check, Camera, Trash2, MapPin, Search, AlertCircle, CreditCard, Wallet, Smartphone, ShieldCheck, Loader2 } from 'lucide-react';

export default function SendPackage() {
  const navigate = useNavigate();
  const appState = useApp();
  const { createOrder, currentUser, currentRole } = appState;

  // Route protection
  useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole === 'TRAVELER') navigate('/traveler');
  }, [currentUser, currentRole, navigate]);

  const [step, setStep] = useState(1); // 1: Package, 2: Route, 3: Review

  // --- STEP 1 STATE: Package Details ---
  const [description, setDescription] = useState('');
  const [size, setSize] = useState('Medium'); // Small, Medium, Large
  const [weight, setWeight] = useState('4.0');
  const [photos, setPhotos] = useState([
    'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400' // Pre-populate one image for convenience
  ]);
  const [selectedChips, setSelectedChips] = useState(['Fragile', 'Keep Dry']);
  const handlingChips = ['Fragile', 'Keep Upright', 'Keep Dry', 'This Side Up', 'Handle With Care'];
  const [editorOpen, setEditorOpen] = useState(false);
  const [tempImage, setTempImage] = useState(null);

  // --- STEP 2 STATE: Route Details ---
  const [pickupQuery, setPickupQuery] = useState('Salem, Tamil Nadu');
  const [pickupAddress, setPickupAddress] = useState('12, Gandhi Road, Salem, Tamil Nadu');
  const [pickupLandmark, setPickupLandmark] = useState('Opposite Town Hall');
  const [pickupSuggestions, setPickupSuggestions] = useState([]);
  const [pickupContact, setPickupContact] = useState('I will be there'); // "I will be there", "Someone else", "Pickup from location"

  const [deliveryQuery, setDeliveryQuery] = useState('Chennai, Tamil Nadu');
  const [deliveryAddress, setDeliveryAddress] = useState('45, Anna Salai, Chennai, Tamil Nadu');
  const [deliveryLandmark, setDeliveryLandmark] = useState('Near Metro Station');
  const [deliverySuggestions, setDeliverySuggestions] = useState([]);

  const [distance, setDistance] = useState(336); // Mock distance in km

  // --- STEP 3 STATE: Review & Payment ---
  const [paymentMethod, setPaymentMethod] = useState('UPI'); // UPI, Card, Net Banking, Wallet
  const [priceDetails, setPriceDetails] = useState({ basePrice: 0, distanceCharge: 0, serviceFee: 0, total: 0 });

  // Loading & Success modals
  const [loading, setLoading] = useState(false);
  const [postedOrder, setPostedOrder] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Auto calculate pricing on fields change
  useEffect(() => {
    const calc = PackageService.calculatePrice(distance, parseFloat(weight) || 1, size);
    setPriceDetails(calc);
  }, [size, weight, distance]);

  // Handle Autocomplete lookups
  const handlePickupSearch = async (val) => {
    setPickupQuery(val);
    setPickupAddress(val); // Fallback if autocomplete not selected
    if (val.length >= 2) {
      const sug = await LocationService.autocomplete(val);
      setPickupSuggestions(sug);
    } else {
      setPickupSuggestions([]);
    }
  };

  const handleDeliverySearch = async (val) => {
    setDeliveryQuery(val);
    setDeliveryAddress(val);
    if (val.length >= 2) {
      const sug = await LocationService.autocomplete(val);
      setDeliverySuggestions(sug);
    } else {
      setDeliverySuggestions([]);
    }
  };

  // Image Upload Simulators
  const handlePhotoUpload = (e) => {
    const files = e.target.files;
    if (!files) return;

    if (photos.length >= 5) {
      alert('You can upload up to 5 photos.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setTempImage(reader.result);
      setEditorOpen(true);
    };
    if (files[0]) {
      reader.readAsDataURL(files[0]);
    }
  };

  const handleSaveEditedImage = (editedDataUrl) => {
    setPhotos(prev => [...prev, editedDataUrl]);
  };

  const removePhoto = (idx) => {
    setPhotos(prev => prev.filter((_, i) => i !== idx));
  };

  const toggleChip = (chip) => {
    if (selectedChips.includes(chip)) {
      setSelectedChips(prev => prev.filter(c => c !== chip));
    } else {
      setSelectedChips(prev => [...prev, chip]);
    }
  };

  // Step Navigations
  const handleStep1Submit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!description.trim()) {
      setErrorMsg('Please describe what you are sending.');
      return;
    }
    if (photos.length === 0) {
      setErrorMsg('Please upload at least one photo of the package.');
      return;
    }
    if (parseFloat(weight) <= 0 || isNaN(parseFloat(weight))) {
      setErrorMsg('Please enter a valid weight.');
      return;
    }

    setStep(2);
  };

  const handleStep2Submit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!pickupAddress.trim()) {
      setErrorMsg('Pickup address is required.');
      return;
    }
    if (!deliveryAddress.trim()) {
      setErrorMsg('Delivery address is required.');
      return;
    }

    // Simulate distance computation based on inputs
    if (pickupAddress.toLowerCase().includes('salem') && deliveryAddress.toLowerCase().includes('chennai')) {
      setDistance(336);
    } else if (pickupAddress.toLowerCase().includes('coimbatore') && deliveryAddress.toLowerCase().includes('bangalore')) {
      setDistance(365);
    } else {
      setDistance(Math.floor(150 + Math.random() * 300));
    }

    setStep(3);
  };

  const handlePayment = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const orderPayload = {
        package: {
          description,
          size,
          weight,
          photos,
          specialInstructions: selectedChips
        },
        pickup: {
          address: pickupAddress,
          landmark: pickupLandmark,
          contact: pickupContact
        },
        delivery: {
          address: deliveryAddress,
          landmark: deliveryLandmark,
          contact: 'I will be there'
        },
        distance,
        priceDetails
      };

      // Create Order API wrapper
      const orderRes = await OrderService.create(orderPayload, appState);
      if (orderRes.success) {
        // Pay API wrapper
        const payRes = await PaymentService.pay(orderRes.order.id, priceDetails.total, paymentMethod, appState);
        if (payRes.success) {
          setPostedOrder(orderRes.order);
          setShowSuccessModal(true);
        } else {
          setErrorMsg('Payment gateway error. Please try again.');
        }
      } else {
        setErrorMsg('Error posting order. Try again.');
      }
    } catch (err) {
      setErrorMsg('An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="send-package-page">
      <div className="wizard-header">
        <button className="back-btn-text" onClick={() => step > 1 ? setStep(step - 1) : navigate('/dashboard')}>
          <ArrowLeft size={18} /> Back
        </button>
        <h2 className="page-title">Send a Package</h2>
      </div>

      {/* Step Indicators */}
      <div className="wizard-progress-bar">
        <div className={`progress-step-item ${step >= 1 ? 'active' : ''}`}>
          <span className="step-circle">{step > 1 ? <Check size={12} /> : '1'}</span>
          <span className="step-label">Package</span>
        </div>
        <div className="progress-connector"></div>
        <div className={`progress-step-item ${step >= 2 ? 'active' : ''}`}>
          <span className="step-circle">{step > 2 ? <Check size={12} /> : '2'}</span>
          <span className="step-label">Route</span>
        </div>
        <div className="progress-connector"></div>
        <div className={`progress-step-item ${step >= 3 ? 'active' : ''}`}>
          <span className="step-circle">3</span>
          <span className="step-label">Review</span>
        </div>
      </div>

      {errorMsg && (
        <div className="alert-message error-alert" style={{ marginBottom: '20px' }}>
          <span>⚠️ {errorMsg}</span>
        </div>
      )}

      {/* STEP 1: Package details Form */}
      {step === 1 && (
        <form onSubmit={handleStep1Submit} className="wizard-step-form card">
          <h3 className="section-title" style={{ marginBottom: '20px' }}>Package Details</h3>
          
          <div className="form-group">
            <label className="form-label form-label-required">What are you sending?</label>
            <textarea
              maxLength="200"
              rows="3"
              className="form-control"
              placeholder="Describe your package content (e.g. 10 engineering books)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <div className="text-muted text-right" style={{ fontSize: '12px', marginTop: '4px' }}>
              {description.length}/200
            </div>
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
              <div className="input-with-suffix">
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  className="form-control"
                  placeholder="e.g. 4.0"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                />
                <span className="input-suffix">kg</span>
              </div>
            </div>
          </div>

          {/* Package Photos */}
          <div className="form-group">
            <label className="form-label form-label-required">Package Photos (min 1, max 5)</label>
            <div className="photos-uploader-grid">
              {photos.map((photo, idx) => (
                <div key={idx} className="uploaded-photo-card">
                  <img src={photo} alt={`Package preview ${idx + 1}`} />
                  <button type="button" className="delete-photo-btn" onClick={() => removePhoto(idx)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              
              {photos.length < 5 && (
                <label className="photo-uploader-label">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    style={{ display: 'none' }}
                  />
                  <Camera size={24} color="var(--color-primary)" />
                  <span>+ Photo</span>
                </label>
              )}
            </div>
          </div>

          {/* Special Handling Chips */}
          <div className="form-group">
            <label className="form-label">Special Handling Instructions</label>
            <div className="chip-container">
              {handlingChips.map((chip, idx) => (
                <div
                  key={idx}
                  className={`chip ${selectedChips.includes(chip) ? 'selected' : ''}`}
                  onClick={() => toggleChip(chip)}
                >
                  {chip}
                </div>
              ))}
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: '12px' }}>
            Continue
          </button>
        </form>
      )}

      {/* STEP 2: Route details Form */}
      {step === 2 && (
        <form onSubmit={handleStep2Submit} className="wizard-step-form card">
          <h3 className="section-title" style={{ marginBottom: '20px' }}>Route Details</h3>

          {/* Pickup Address */}
          <div className="form-group autocomplete-group">
            <label className="form-label form-label-required">Pickup Address</label>
            <div className="input-with-icon">
              <Search className="input-icon-left" size={18} />
              <input
                type="text"
                className="form-control padded-left"
                placeholder="Search pickup location (e.g. Salem)"
                value={pickupQuery}
                onChange={(e) => handlePickupSearch(e.target.value)}
              />
            </div>
            {pickupSuggestions.length > 0 && (
              <div className="autocomplete-suggestions">
                {pickupSuggestions.map((sug, i) => (
                  <div key={i} className="suggestion-item" onClick={() => {
                    setPickupAddress(sug);
                    setPickupQuery(sug);
                    setPickupSuggestions([]);
                  }}>
                    <MapPin size={14} /> {sug}
                  </div>
                ))}
              </div>
            )}
            <span className="text-muted" style={{ fontSize: '11px', marginTop: '4px', display: 'block' }}>
              Note: If search fails, just type the address and proceed.
            </span>
          </div>

          <div className="form-group">
            <label className="form-label">Floor / Apartment / Landmark (optional)</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. 3rd Floor, Landmark Near Clock Tower"
              value={pickupLandmark}
              onChange={(e) => setPickupLandmark(e.target.value)}
            />
          </div>

          {/* Who will be at pickup */}
          <div className="form-group">
            <label className="form-label">Who will be at pickup?</label>
            <div className="radio-group">
              <label className={`radio-option ${pickupContact === 'I will be there' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="pickupContact"
                  checked={pickupContact === 'I will be there'}
                  onChange={() => setPickupContact('I will be there')}
                  style={{ display: 'none' }}
                />
                <span className="custom-radio"></span>
                <span>I will be there</span>
              </label>

              <label className={`radio-option ${pickupContact === 'Someone else' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="pickupContact"
                  checked={pickupContact === 'Someone else'}
                  onChange={() => setPickupContact('Someone else')}
                  style={{ display: 'none' }}
                />
                <span className="custom-radio"></span>
                <span>Someone else</span>
              </label>

              <label className={`radio-option ${pickupContact === 'Pickup from location' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="pickupContact"
                  checked={pickupContact === 'Pickup from location'}
                  onChange={() => setPickupContact('Pickup from location')}
                  style={{ display: 'none' }}
                />
                <span className="custom-radio"></span>
                <span>Pickup from a location</span>
              </label>
            </div>
          </div>

          <hr className="form-divider" style={{ margin: '24px 0' }} />

          {/* Delivery Address */}
          <div className="form-group autocomplete-group">
            <label className="form-label form-label-required">Delivery Address</label>
            <div className="input-with-icon">
              <Search className="input-icon-left" size={18} />
              <input
                type="text"
                className="form-control padded-left"
                placeholder="Search destination location (e.g. Chennai)"
                value={deliveryQuery}
                onChange={(e) => handleDeliverySearch(e.target.value)}
              />
            </div>
            {deliverySuggestions.length > 0 && (
              <div className="autocomplete-suggestions">
                {deliverySuggestions.map((sug, i) => (
                  <div key={i} className="suggestion-item" onClick={() => {
                    setDeliveryAddress(sug);
                    setDeliveryQuery(sug);
                    setDeliverySuggestions([]);
                  }}>
                    <MapPin size={14} /> {sug}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Floor / Apartment / Landmark (optional)</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Landmark next to Tech Park Gate"
              value={deliveryLandmark}
              onChange={(e) => setDeliveryLandmark(e.target.value)}
            />
          </div>

          {/* Interactive Routing map */}
          <div className="form-group" style={{ marginTop: '20px' }}>
            <label className="form-label">Estimated Routing Map</label>
            <MapPlaceholder
              pickupCity={pickupAddress.split(',')[0]}
              deliveryCity={deliveryAddress.split(',')[0]}
              deliveryStatus="Order Confirmed"
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block">
            Continue
          </button>
        </form>
      )}

      {/* STEP 3: Review and Payment */}
      {step === 3 && (
        <div className="wizard-step-form grid-2" style={{ display: 'grid', alignItems: 'start' }}>
          
          {/* Review Card */}
          <div className="card">
            <h3 className="section-title" style={{ marginBottom: '20px' }}>Review Summary</h3>
            
            <div className="review-block">
              <h4 className="card-title review-sec-title">Package Info</h4>
              <p className="body-text"><strong>Description:</strong> {description}</p>
              <div className="review-spec-grid">
                <p className="body-text"><strong>Size:</strong> {size}</p>
                <p className="body-text"><strong>Weight:</strong> {weight} kg</p>
              </div>
              <div className="photos-uploader-grid" style={{ marginTop: '10px' }}>
                {photos.map((photo, idx) => (
                  <div key={idx} className="uploaded-photo-card preview-only">
                    <img src={photo} alt={`Package review ${idx + 1}`} />
                  </div>
                ))}
              </div>
              {selectedChips.length > 0 && (
                <div className="chip-container" style={{ marginTop: '10px' }}>
                  {selectedChips.map((chip, idx) => (
                    <span key={idx} className="badge badge-active">{chip}</span>
                  ))}
                </div>
              )}
            </div>

            <hr className="card-divider" style={{ margin: '16px 0' }} />

            <div className="review-block">
              <h4 className="card-title review-sec-title">Route Info</h4>
              <div className="route-summary-timeline">
                <div className="route-stop">
                  <span className="route-dot"></span>
                  <div>
                    <div className="route-address-text font-semibold">{pickupAddress}</div>
                    <div className="text-muted" style={{ fontSize: '12px' }}>Landmark: {pickupLandmark || 'None'} • Contact: {pickupContact}</div>
                  </div>
                </div>
                <div className="route-line-connector-v"></div>
                <div className="route-stop">
                  <span className="route-dot destination"></span>
                  <div>
                    <div className="route-address-text font-semibold">{deliveryAddress}</div>
                    <div className="text-muted" style={{ fontSize: '12px' }}>Landmark: {deliveryLandmark || 'None'}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Pricing & Payment Card */}
          <div className="card">
            <h3 className="section-title" style={{ marginBottom: '20px' }}>Pricing & Payment</h3>

            <div className="price-breakdown-box">
              <div className="price-row">
                <span className="text-muted">Delivery Distance</span>
                <span className="font-semibold">{distance} km</span>
              </div>
              <div className="price-row">
                <span className="text-muted">Package Weight ({weight} kg)</span>
                <span className="font-semibold">₹{parseFloat(weight) * 10}</span>
              </div>
              <div className="price-row">
                <span className="text-muted">Base Fare ({size})</span>
                <span className="font-semibold">₹{priceDetails.basePrice}</span>
              </div>
              <div className="price-row">
                <span className="text-muted">Distance Charge</span>
                <span className="font-semibold">₹{priceDetails.distanceCharge - (parseFloat(weight) * 10)}</span>
              </div>
              <div className="price-row">
                <span className="text-muted">Service Fee</span>
                <span className="font-semibold">₹{priceDetails.serviceFee}</span>
              </div>
              <hr className="card-divider" style={{ margin: '12px 0' }} />
              <div className="price-row total-row">
                <span className="font-bold" style={{ fontSize: '18px' }}>Total Amount</span>
                <span className="font-bold price-text" style={{ fontSize: '22px' }}>₹{priceDetails.total}</span>
              </div>
            </div>

            <div className="form-group" style={{ marginTop: '24px' }}>
              <label className="form-label">Select Payment Method</label>
              <div className="payment-options-grid">
                <div className={`payment-method-card ${paymentMethod === 'UPI' ? 'selected' : ''}`} onClick={() => setPaymentMethod('UPI')}>
                  <Smartphone size={20} /> <span>UPI</span>
                </div>
                <div className={`payment-method-card ${paymentMethod === 'Card' ? 'selected' : ''}`} onClick={() => setPaymentMethod('Card')}>
                  <CreditCard size={20} /> <span>Card</span>
                </div>
                <div className={`payment-method-card ${paymentMethod === 'Wallet' ? 'selected' : ''}`} onClick={() => setPaymentMethod('Wallet')}>
                  <Wallet size={20} /> <span>Wallet</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-block btn-lg"
              onClick={handlePayment}
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={18} /> Processing Payment...
                </>
              ) : (
                `Pay ₹${priceDetails.total}`
              )}
            </button>
          </div>

        </div>
      )}

      {/* Success Modal */}
      <Modal isOpen={showSuccessModal} onClose={() => { setShowSuccessModal(false); navigate('/dashboard'); }} title="Payment Successful">
        <div className="success-modal-content text-center">
          <div className="icon-circle success-light" style={{ margin: '0 auto 16px' }}>
            <Check size={32} color="var(--color-success)" />
          </div>
          <h3 className="card-title">Order Posted!</h3>
          <p className="text-muted" style={{ margin: '12px 0 20px', fontSize: '14.5px', lineHeight: '1.5' }}>
            Your package is now available for travelers heading toward your destination.
          </p>
          
          <div className="posted-order-id-box">
            <span className="order-id-title">ORDER ID</span>
            <span className="order-id-code font-bold">{postedOrder?.id}</span>
          </div>

          <div className="modal-actions-row" style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button className="btn btn-secondary btn-block" onClick={() => { setShowSuccessModal(false); navigate('/dashboard'); }}>
              Go to Dashboard
            </button>
            <button className="btn btn-primary btn-block" onClick={() => { setShowSuccessModal(false); navigate(`/tracking/${postedOrder?.id}`); }}>
              Track Order
            </button>
          </div>
        </div>
      </Modal>

      <style>{`
        .send-package-page {
          text-align: left;
        }

        .wizard-header {
          display: flex;
          align-items: center;
          gap: 20px;
          margin-bottom: 24px;
        }

        .back-btn-text {
          background: none;
          border: none;
          color: var(--color-text-secondary);
          font-size: 15px;
          font-weight: 500;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: var(--transition);
        }

        .back-btn-text:hover {
          color: var(--color-primary);
        }

        /* Progress Steps */
        .wizard-progress-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 32px;
          max-width: 600px;
          margin-left: auto;
          margin-right: auto;
        }

        .progress-step-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          color: var(--color-text-secondary);
          transition: var(--transition);
          flex: 1;
        }

        .progress-step-item.active {
          color: var(--color-primary);
        }

        .step-circle {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          border: 2px solid var(--color-border);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 13px;
          background-color: var(--color-white);
          transition: var(--transition);
        }

        .progress-step-item.active .step-circle {
          border-color: var(--color-primary);
          background-color: var(--color-primary-light);
        }

        .step-label {
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
        }

        .progress-connector {
          flex: 1.5;
          height: 2px;
          background-color: var(--color-border);
          margin-bottom: 20px;
        }

        .wizard-step-form {
          max-width: 700px;
          margin: 0 auto;
        }

        /* Photos Uploader Grid */
        .photos-uploader-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 8px;
        }

        .uploaded-photo-card {
          width: 80px;
          height: 80px;
          border-radius: var(--radius-sm);
          overflow: hidden;
          position: relative;
          border: 1px solid var(--color-border);
        }

        .uploaded-photo-card img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .delete-photo-btn {
          position: absolute;
          top: 4px;
          right: 4px;
          background-color: rgba(239, 83, 80, 0.9);
          color: white;
          border: none;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: var(--transition);
        }

        .delete-photo-btn:hover {
          transform: scale(1.1);
        }

        .photo-uploader-label {
          width: 80px;
          height: 80px;
          border: 2px dashed var(--color-primary);
          border-radius: var(--radius-sm);
          background-color: var(--color-primary-light);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 11px;
          font-weight: 600;
          color: var(--color-primary);
          transition: var(--transition);
          gap: 4px;
        }

        .photo-uploader-label:hover {
          background-color: rgba(24, 191, 203, 0.25);
        }

        .input-with-suffix {
          position: relative;
          display: flex;
        }

        .input-suffix {
          position: absolute;
          right: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--color-text-secondary);
          font-size: 14px;
          font-weight: 600;
        }

        /* Autocomplete Suggestions */
        .autocomplete-group {
          position: relative;
        }

        .autocomplete-suggestions {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background-color: var(--color-white);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-sm);
          z-index: 10;
          box-shadow: var(--shadow-lg);
          max-height: 200px;
          overflow-y: auto;
        }

        .suggestion-item {
          padding: 12px 16px;
          cursor: pointer;
          font-size: 14.5px;
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--color-text);
          transition: var(--transition);
        }

        .suggestion-item:hover {
          background-color: var(--color-primary-light);
          color: var(--color-primary);
        }

        /* Step 3 reviews styling */
        .review-block {
          text-align: left;
        }

        .review-sec-title {
          font-size: 15px;
          color: var(--color-primary);
          margin-bottom: 12px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .review-spec-grid {
          display: flex;
          gap: 24px;
          margin-top: 6px;
        }

        .route-summary-timeline {
          position: relative;
          padding-left: 20px;
        }

        .route-line-connector-v {
          width: 2px;
          height: 32px;
          background-color: var(--color-border);
          margin-left: -15px;
          margin-top: 4px;
          margin-bottom: 4px;
        }

        .route-summary-timeline .route-dot {
          position: absolute;
          left: -20px;
          top: 6px;
        }

        .price-breakdown-box {
          background-color: var(--color-input);
          border-radius: var(--radius-md);
          padding: 20px;
        }

        .price-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 12px;
          font-size: 14.5px;
        }

        .price-row:last-child {
          margin-bottom: 0;
        }

        .total-row {
          margin-top: 12px;
        }

        .payment-options-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-top: 8px;
        }

        .payment-method-card {
          border: 1.5px solid var(--color-border);
          background-color: var(--color-white);
          padding: 12px;
          border-radius: var(--radius-sm);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
          color: var(--color-text-secondary);
          transition: var(--transition);
        }

        .payment-method-card:hover {
          border-color: var(--color-primary);
          color: var(--color-text);
        }

        .payment-method-card.selected {
          border-color: var(--color-primary);
          color: var(--color-primary);
          background-color: var(--color-primary-light);
        }

        /* Success modal styles */
        .posted-order-id-box {
          background-color: var(--color-input);
          border-radius: var(--radius-sm);
          padding: 16px;
          margin: 20px 0;
        }

        .order-id-title {
          display: block;
          font-size: 10px;
          font-weight: 700;
          color: var(--color-text-secondary);
          letter-spacing: 0.5px;
        }

        .order-id-code {
          font-size: 16px;
          font-family: monospace;
          color: var(--color-text);
          margin-top: 4px;
          display: block;
        }

        @media (max-width: 768px) {
          .wizard-progress-bar {
            margin-bottom: 24px;
          }
          .wizard-step-form.grid-2 {
            grid-template-columns: 1fr !important;
            gap: 20px;
          }
        }
      `}</style>

      <ImageEditorModal
        isOpen={editorOpen}
        onClose={() => setEditorOpen(false)}
        imageSrc={tempImage}
        onSave={handleSaveEditedImage}
      />
    </div>
  );
}
