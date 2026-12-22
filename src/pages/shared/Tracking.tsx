import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { parcelApi } from '../../api/parcelApi';
import { trackingApi } from '../../api/trackingApi';
import { userApi } from '../../api/userApi';
import MapPlaceholder from '../../components/MapPlaceholder';
import { ArrowLeft, Phone, MessageSquare, ShieldCheck, Check } from 'lucide-react';
import { Parcel, TrackingResponse } from '../../types';

export default function Tracking() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser } = useApp();

  const [parcel, setParcel] = useState<Parcel | null>(null);
  const [timeline, setTimeline] = useState<TrackingResponse | null>(null);
  const [travelerUser, setTravelerUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      if (!id || id === 'undefined' || id === 'null' || id === '') {
        setParcel(null);
        setErrorMessage('Parcel not found. Please open tracking from the order details page.');
        setLoading(false);
        return;
      }
      setLoading(true);
      setErrorMessage('');
      try {
        const parcelData = await parcelApi.getDetails(id);
        setParcel(parcelData);

        const timelineData = await trackingApi.getTimeline(id);
        setTimeline(timelineData);

        // Fetch traveler profile if assigned
        // In Delivery response it is USR + traveler ID, or parcel doesn't expose it directly, 
        // but we can query it, or if sender/traveler is known, we can fetch traveler profile
        // Let's assume we can fetch the user profile if traveler details are visible
        // If not assigned yet, travelerUser remains null
      } catch (err: any) {
        setErrorMessage(
          err.response?.data?.message ||
          err.message ||
          'Unable to load tracking details.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, currentUser, navigate]);

  if (loading) {
    return (
      <div className="card text-center" style={{ padding: '40px' }}>
        <p className="text-muted">Loading live tracking details...</p>
      </div>
    );
  }

  if (!parcel) {
    return (
      <div className="card text-center" style={{ padding: '40px' }}>
        <p className="text-muted">{errorMessage || 'Tracking details are unavailable.'}</p>
        <button className="btn btn-secondary" onClick={() => navigate(-1)}>
          Go Back
        </button>
      </div>
    );
  }

  const getLocation = (location: unknown, address: unknown, region: unknown, fallback: string) => {
    const candidates = [location, address, region];
    const value = candidates.find(candidate => {
      if (typeof candidate !== 'string') return Boolean(candidate);
      return candidate.trim() && !/^null(?:\s*,\s*null)?$/i.test(candidate.trim());
    });
    return String(value || fallback).trim();
  };

  const pickupLocation = getLocation(
    parcel.pickupLocation,
    (parcel as any).pickupAddress,
    (parcel as any).pickupRegion,
    'Pickup location unavailable'
  );
  const deliveryLocation = getLocation(
    parcel.deliveryLocation,
    (parcel as any).deliveryAddress,
    (parcel as any).deliveryRegion,
    'Delivery location unavailable'
  );

  const getStepClass = (stepStatus: string) => {
    const statusOrder = ['CREATED', 'AVAILABLE', 'ASSIGNED', 'PICKED_UP', 'IN_TRANSIT', 'OTP_VERIFIED', 'COMPLETED'];
    const currentIdx = statusOrder.indexOf(parcel.status);
    const stepIdx = statusOrder.indexOf(stepStatus);

    if (stepIdx < currentIdx) return 'completed';
    if (stepIdx === currentIdx) return 'active';
    return 'pending';
  };

  const trackingSteps = [
    { status: 'CREATED', label: 'Order Created', desc: 'Package order registered' },
    { status: 'AVAILABLE', label: 'Published', desc: 'Available for travelers' },
    { status: 'ASSIGNED', label: 'Assigned', desc: 'Traveler matched' },
    { status: 'PICKED_UP', label: 'Picked Up', desc: 'Traveler collected package' },
    { status: 'IN_TRANSIT', label: 'In Transit', desc: 'On route to destination' },
    { status: 'COMPLETED', label: 'Delivered', desc: 'Successfully handed over' }
  ];

  return (
    <div className="tracking-page" style={{ textAlign: 'left' }}>
      <div className="wizard-header" style={{ marginBottom: '16px' }}>
        <button className="back-btn-text" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} /> Back
        </button>
        <h2 className="page-title">Live Tracking</h2>
      </div>

      <div className="tracking-grid" style={{ display: 'grid', gridTemplateColumns: '1.8fr 1.2fr', alignItems: 'start', gap: '24px' }}>
        
        {/* Left Column: Tracking Map */}
        <div className="tracking-map-panel">
          <div className="card" style={{ padding: '16px' }}>
            <div className="tracking-banner-text" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <span className="text-muted" style={{ fontSize: '10px', fontWeight: '700', textTransform: 'uppercase' }}>Current Status</span>
                <h4 className="card-title font-bold" style={{ color: 'var(--color-primary)', textTransform: 'uppercase' }}>
                  {parcel.status}
                </h4>
              </div>
              <span className="text-muted" style={{ fontSize: '12px' }}>ETA: Same Day</span>
            </div>
            <MapPlaceholder
              pickupCity={pickupLocation.split(',')[0].trim()}
              deliveryCity={deliveryLocation.split(',')[0].trim()}
              deliveryStatus={parcel.status}
            />
          </div>
        </div>

        {/* Right Column: Status info timeline */}
        <div className="tracking-info-panel">
          
          {/* Timeline events from database */}
          <div className="card" style={{ marginBottom: '20px' }}>
            <h4 className="detail-section-title" style={{ marginBottom: '16px' }}>Recent Checkpoints</h4>
            <div className="checkpoint-list" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {timeline?.events && timeline.events.length > 0 ? (
                timeline.events.map((e, idx) => (
                  <div key={idx} style={{ fontSize: '13.5px', borderLeft: '2px solid var(--color-primary)', paddingLeft: '12px' }}>
                    <div className="font-semibold" style={{ color: 'var(--color-text)' }}>{e.status}</div>
                    <div className="text-muted" style={{ fontSize: '12.5px' }}>{e.description}</div>
                    <div className="text-muted" style={{ fontSize: '10px', marginTop: '2px' }}>{e.createdAt}</div>
                  </div>
                ))
              ) : (
                <p className="text-muted" style={{ fontSize: '13px' }}>No checkpoints logged yet.</p>
              )}
            </div>
          </div>

          {/* Delivery Progress Vertical Timeline */}
          <div className="card">
            <h4 className="detail-section-title" style={{ marginBottom: '20px' }}>Delivery Progress</h4>
            <div className="timeline">
              {trackingSteps.map((step, idx) => {
                const stepClass = getStepClass(step.status);
                return (
                  <div key={idx} className={`timeline-step ${stepClass}`}>
                    <div className="timeline-node">
                      {stepClass === 'completed' && <Check size={8} color="white" />}
                    </div>
                    <div className="timeline-content">
                      <div className="timeline-title font-semibold" style={{ color: stepClass === 'pending' ? 'var(--color-text-secondary)' : 'var(--color-text)' }}>
                        {step.label}
                      </div>
                      <div className="timeline-time text-muted" style={{ fontSize: '12px', marginTop: '2px' }}>
                        {stepClass === 'completed' ? 'Done' : stepClass === 'active' ? 'Active Status' : step.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

      <style>{`
        .tracking-page {
          text-align: left;
        }

        @media (max-width: 1024px) {
          .tracking-grid {
            grid-template-columns: 1fr !important;
            gap: 20px;
          }
        }
      `}</style>
    </div>
  );
}
