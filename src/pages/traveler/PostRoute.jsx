import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { LocationService, TravelerService } from '../../services/api';
import { ArrowLeft, Compass, Calendar, Clock, Weight, Scale, ChevronRight, Loader2, Check } from 'lucide-react';
import Modal from '../../components/Modal';

export default function PostRoute() {
  const navigate = useNavigate();
  const appState = useApp();
  const { currentUser, currentRole } = appState;

  // Route protection
  useEffect(() => {
    if (!currentUser) navigate('/login');
    else if (currentRole === 'SENDER') navigate('/dashboard');
  }, [currentUser, currentRole, navigate]);

  // Form states
  const [starting, setStarting] = useState('Salem, Tamil Nadu');
  const [destination, setDestination] = useState('Chennai, Tamil Nadu');
  const [date, setDate] = useState('2026-08-14');
  const [time, setTime] = useState('13:30');
  const [capacity, setCapacity] = useState('Medium'); // Small, Medium, Large
  const [maxWeight, setMaxWeight] = useState('10');

  // Suggestions states
  const [startSuggestions, setStartSuggestions] = useState([]);
  const [destSuggestions, setDestSuggestions] = useState([]);

  // UX states
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleStartSearch = async (val) => {
    setStarting(val);
    if (val.length >= 2) {
      const sug = await LocationService.autocomplete(val);
      setStartSuggestions(sug);
    } else {
      setStartSuggestions([]);
    }
  };

  const handleDestSearch = async (val) => {
    setDestination(val);
    if (val.length >= 2) {
      const sug = await LocationService.autocomplete(val);
      setDestSuggestions(sug);
    } else {
      setDestSuggestions([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!starting.trim()) return setErrorMsg('Starting location is required.');
    if (!destination.trim()) return setErrorMsg('Destination location is required.');
    if (!date) return setErrorMsg('Travel date is required.');
    if (!time) return setErrorMsg('Departure time is required.');
    if (parseFloat(maxWeight) <= 0 || isNaN(parseFloat(maxWeight))) return setErrorMsg('Max weight must be greater than 0.');

    setLoading(true);
    try {
      const res = await TravelerService.postRoute({
        starting: starting.split(',')[0],
        destination: destination.split(',')[0],
        date,
        time,
        capacity,
        maxWeight
      }, appState);

      if (res.success) {
        setShowSuccessModal(true);
      } else {
        setErrorMsg('Failed to post route. Try again.');
      }
    } catch (err) {
      setErrorMsg('An unexpected error occurred.');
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
              value={starting}
              onChange={(e) => handleStartSearch(e.target.value)}
            />
          </div>
          {startSuggestions.length > 0 && (
            <div className="autocomplete-suggestions">
              {startSuggestions.map((sug, i) => (
                <div key={i} className="suggestion-item" onClick={() => {
                  setStarting(sug);
                  setStartSuggestions([]);
                }}>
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
              value={destination}
              onChange={(e) => handleDestSearch(e.target.value)}
            />
          </div>
          {destSuggestions.length > 0 && (
            <div className="autocomplete-suggestions">
              {destSuggestions.map((sug, i) => (
                <div key={i} className="suggestion-item" onClick={() => {
                  setDestination(sug);
                  setDestSuggestions([]);
                }}>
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
              <input
                type="date"
                className="form-control padded-left"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label form-label-required">Departure Time</label>
            <div className="input-with-icon">
              <Clock className="input-icon-left" size={18} />
              <input
                type="time"
                className="form-control padded-left"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label className="form-label form-label-required">Available Capacity</label>
            <select className="form-control" value={capacity} onChange={(e) => setCapacity(e.target.value)}>
              <option value="Small">Small (fits in pockets)</option>
              <option value="Medium">Medium (fits in backpack)</option>
              <option value="Large">Large (fits in car boot)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label form-label-required">Maximum Weight (kg)</label>
            <div className="input-with-suffix">
              <input
                type="number"
                className="form-control"
                placeholder="e.g. 10"
                value={maxWeight}
                onChange={(e) => setMaxWeight(e.target.value)}
              />
              <span className="input-suffix">kg</span>
            </div>
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-block" style={{ backgroundColor: 'var(--color-success)', borderColor: 'var(--color-success)', marginTop: '16px' }} disabled={loading}>
          {loading ? <Loader2 className="animate-spin" size={16} /> : 'Post My Route'}
        </button>
      </form>

      {/* Success Modal */}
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
        .post-route-page {
          text-align: left;
        }
      `}</style>
    </div>
  );
}
