import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { routeApi } from '../../api/routeApi';
import { ArrowLeft, Compass, Calendar, Clock, Check, Loader2 } from 'lucide-react';
import Modal from '../../components/Modal';

const LOCAL_LOCATIONS = [
  'Salem, Tamil Nadu',
  'Chennai, Tamil Nadu',
  'Coimbatore, Tamil Nadu',
  'Bengaluru, Karnataka',
  'Madurai, Tamil Nadu',
  'Tiruchirappalli, Tamil Nadu'
];

export default function PostRoute() {
  const navigate = useNavigate();
  const { currentUser, currentRole } = useApp();

  useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole === 'SENDER') navigate('/dashboard');
  }, [currentUser, currentRole, navigate]);

  const [fromLocation, setFromLocation] = useState('Salem, Tamil Nadu');
  const [toLocation, setToLocation] = useState('Chennai, Tamil Nadu');
  const [travelDate, setTravelDate] = useState('');
  const [time, setTime] = useState('13:30');
  const [capacity, setCapacity] = useState('CAR');
  const [maxWeight, setMaxWeight] = useState('10');

  const [startSuggestions, setStartSuggestions] = useState<string[]>([]);
  const [destSuggestions, setDestSuggestions] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleStartSearch = (val: string) => {
    setFromLocation(val);
    if (val.length >= 2) {
      setStartSuggestions(LOCAL_LOCATIONS.filter(l => l.toLowerCase().includes(val.toLowerCase())));
    } else {
      setStartSuggestions([]);
    }
  };

  const handleDestSearch = (val: string) => {
    setToLocation(val);
    if (val.length >= 2) {
      setDestSuggestions(LOCAL_LOCATIONS.filter(l => l.toLowerCase().includes(val.toLowerCase())));
    } else {
      setDestSuggestions([]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fromLocation.trim()) return setErrorMsg('Starting location is required.');
    if (!toLocation.trim()) return setErrorMsg('Destination location is required.');
    if (!travelDate) return setErrorMsg('Travel date is required.');
    if (parseFloat(maxWeight) <= 0 || isNaN(parseFloat(maxWeight))) return setErrorMsg('Max weight must be greater than 0.');

    setLoading(true);
    try {
      await routeApi.createRoute({
        fromRegion: fromLocation.split(',')[0].trim(),  // "Salem, Tamil Nadu" → "Salem"
        toRegion: toLocation.split(',')[0].trim(),      // "Chennai, Tamil Nadu" → "Chennai"
        travelDate,
        availableWeight: parseFloat(maxWeight)
      });
      setShowSuccessModal(true);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="post-route-page">
      <div className="wizard-header">
        <button className="back-btn-text" onClick={() => navigate('/traveler')}>
          <ArrowLeft size={18} /> Back
        </button>
        <h2 className="page-title">Post My Route</h2>
      </div>

      {errorMsg && (
        <div className="alert-message error-alert" style={{ marginBottom: '20px', maxWidth: '600px', margin: '0 auto 20px' }}>
          <span>⚠️ {errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="wizard-step-form card" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div className="form-group autocomplete-group">
          <label className="form-label form-label-required">Starting Location</label>
          <div className="input-with-icon">
            <Compass className="input-icon-left" size={18} />
            <input
              type="text"
              className="form-control padded-left"
              placeholder="e.g. Salem, Tamil Nadu"
              value={fromLocation}
              onChange={(e) => handleStartSearch(e.target.value)}
            />
          </div>
          {startSuggestions.length > 0 && (
            <div className="autocomplete-suggestions">
              {startSuggestions.map((sug, i) => (
                <div key={i} className="suggestion-item" onClick={() => { setFromLocation(sug); setStartSuggestions([]); }}>
                  {sug}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="form-group autocomplete-group">
          <label className="form-label form-label-required">Destination</label>
          <div className="input-with-icon">
            <Compass className="input-icon-left" size={18} />
            <input
              type="text"
              className="form-control padded-left"
              placeholder="e.g. Chennai, Tamil Nadu"
              value={toLocation}
              onChange={(e) => handleDestSearch(e.target.value)}
            />
          </div>
          {destSuggestions.length > 0 && (
            <div className="autocomplete-suggestions">
              {destSuggestions.map((sug, i) => (
                <div key={i} className="suggestion-item" onClick={() => { setToLocation(sug); setDestSuggestions([]); }}>
                  {sug}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label className="form-label form-label-required">Travel Date</label>
            <div className="input-with-icon">
              <Calendar className="input-icon-left" size={18} />
              <input type="date" className="form-control padded-left" value={travelDate} onChange={(e) => setTravelDate(e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label form-label-required">Departure Time</label>
            <div className="input-with-icon">
              <Clock className="input-icon-left" size={18} />
              <input type="time" className="form-control padded-left" value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
          </div>
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label className="form-label form-label-required">Transport Mode</label>
            <select className="form-control" value={capacity} onChange={(e) => setCapacity(e.target.value)}>
              <option value="BIKE">Bike</option>
              <option value="CAR">Car</option>
              <option value="TRAIN">Train</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label form-label-required">Maximum Weight (kg)</label>
            <div className="input-with-suffix">
              <input type="number" className="form-control" placeholder="e.g. 10" value={maxWeight} onChange={(e) => setMaxWeight(e.target.value)} />
              <span className="input-suffix">kg</span>
            </div>
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-block" style={{ backgroundColor: 'var(--color-success)', borderColor: 'var(--color-success)', marginTop: '16px' }} disabled={loading}>
          {loading ? <Loader2 className="animate-spin" size={16} /> : 'Post My Route'}
        </button>
      </form>

      <Modal isOpen={showSuccessModal} onClose={() => { setShowSuccessModal(false); navigate('/traveler'); }} title="Route Posted Successfully">
        <div className="success-modal-content text-center">
          <div className="icon-circle success-light" style={{ margin: '0 auto 16px' }}>
            <Check size={32} color="var(--color-success)" />
          </div>
          <h3 className="card-title">Route Published!</h3>
          <p className="text-muted" style={{ margin: '12px 0 24px', fontSize: '14.5px', lineHeight: '1.5' }}>
            Your travel schedule has been listed. Senders looking to ship along your route can match with you directly.
          </p>
          <button className="btn btn-primary btn-block" style={{ backgroundColor: 'var(--color-success)', borderColor: 'var(--color-success)' }} onClick={() => { setShowSuccessModal(false); navigate('/traveler'); }}>
            Back to Dashboard
          </button>
        </div>
      </Modal>

      <style>{`
        .post-route-page { text-align: left; }
        .autocomplete-group { position: relative; }
        .autocomplete-suggestions { position: absolute; top: 100%; left: 0; right: 0; background: var(--color-white); border: 1px solid var(--color-border); border-radius: var(--radius-sm); box-shadow: var(--shadow-md); z-index: 10; }
        .suggestion-item { padding: 10px 16px; cursor: pointer; font-size: 13.5px; }
        .suggestion-item:hover { background-color: var(--color-input); }
        .input-with-suffix { display: flex; align-items: center; gap: 8px; }
        .input-suffix { font-size: 13px; color: var(--color-text-secondary); white-space: nowrap; }
        .input-with-icon { position: relative; }
        .input-icon-left { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--color-text-secondary); pointer-events: none; }
        .form-control.padded-left { padding-left: 42px; }
      `}</style>
    </div>
  );
}
