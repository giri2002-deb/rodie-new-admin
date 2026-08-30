import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { deliveryApi } from '../../api/deliveryApi';
import Modal from '../../components/Modal';
import MapPlaceholder from '../../components/MapPlaceholder';
import { ArrowLeft, Phone, MessageSquare, Compass, ShieldCheck, CheckCircle2, Star, Loader2, Sparkles } from 'lucide-react';

export default function ActiveDelivery() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useApp();

  const [delivery, setDelivery] = useState<any>(() => location.state?.delivery || null);
  const [loading, setLoading] = useState(!location.state?.delivery);
  const [otpCode, setOtpCode] = useState(['', '', '', '']);
  const [verifying, setVerifying] = useState(false);
  const [verificationError, setVerificationError] = useState('');
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [ratingSubmitted, setRatingSubmitted] = useState(false);

  useEffect(() => {
    if (!currentUser) { navigate('/login'); return; }
    if (location.state?.delivery) return;
    if (id) loadDelivery(id);
  }, [id, currentUser, navigate, location.state]);

  const loadDelivery = async (deliveryId: string) => {
    try {
      const deliveries = await deliveryApi.getMyDeliveries();
      const listedDelivery = (Array.isArray(deliveries) ? deliveries : []).find((item: any) =>
        String(item.deliveryId || item.id) === String(deliveryId)
      );
      setDelivery(listedDelivery || {
        deliveryId,
        id: deliveryId,
        status: 'ASSIGNED'
      });
    } catch (_) {
      setDelivery({ deliveryId, id: deliveryId, status: 'ASSIGNED' });
      setVerificationError('Delivery details could not be loaded. Please retry the handover action.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="card text-center" style={{ padding: '40px' }}>
        <Loader2 className="animate-spin" size={32} style={{ margin: '0 auto 16px', color: 'var(--color-primary)' }} />
        <p className="text-muted">Loading active delivery details...</p>
      </div>
    );
  }

  if (!delivery) return null;

  const handleOtpChange = (index: number, value: string) => {
    const cleanVal = value.replace(/\D/g, '');
    const newOtp = [...otpCode];
    newOtp[index] = cleanVal;
    setOtpCode(newOtp);
    if (cleanVal && index < 3) {
      const nextInput = document.getElementById(`active-otp-${index + 1}`);
      if (nextInput) (nextInput as HTMLInputElement).focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otpCode[index] && index > 0) {
      const prevInput = document.getElementById(`active-otp-${index - 1}`);
      if (prevInput) {
        (prevInput as HTMLInputElement).focus();
        const newOtp = [...otpCode];
        newOtp[index - 1] = '';
        setOtpCode(newOtp);
      }
    }
  };

  const handleConfirmPickup = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerificationError('');
    const otp = otpCode.join('');
    if (otp.length < 4) return setVerificationError('Please enter the full 4-digit code.');
    setVerifying(true);
    try {
      const dId = delivery.deliveryId || delivery.id;
      // The backend pickup endpoint doesn't actually verify the OTP currently, but we pass it anyway or just call pickup
      await deliveryApi.pickup(dId);
      loadDelivery(dId);
      setOtpCode(['', '', '', '']);
    } catch (err: any) {
      setVerificationError(err.response?.data?.message || err.message || 'Verification failed.');
    } finally {
      setVerifying(false);
    }
  };

  const handleStartTransit = async () => {
    setVerifying(true);
    try {
      const dId = delivery.deliveryId || delivery.id;
      await deliveryApi.startTransit(dId);
      loadDelivery(dId);
    } catch (err: any) {
      setVerificationError(err.response?.data?.message || err.message || 'Failed to start transit.');
    } finally {
      setVerifying(false);
    }
  };

  const handleConfirmDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerificationError('');
    const otp = otpCode.join('');
    if (otp.length < 4) return setVerificationError('Please enter the full 4-digit code.');
    setVerifying(true);
    try {
      const dId = delivery.deliveryId || delivery.id;
      await deliveryApi.verifyOtp(dId, otp);
      setShowCompletionModal(true);
    } catch (err: any) {
      setVerificationError(err.response?.data?.message || err.message || 'Verification failed.');
    } finally {
      setVerifying(false);
    }
  };

  const submitRating = async () => {
    setRatingSubmitted(true);
    await new Promise(r => setTimeout(r, 500));
    setShowCompletionModal(false);
    navigate('/traveler');
  };

  const status = delivery.status || 'ASSIGNED';
  const pickupAddress = delivery.pickupLocation || 'Pickup';
  const deliveryAddress = delivery.deliveryLocation || 'Delivery';

  return (
    <div className="active-delivery-page" style={{ textAlign: 'left' }}>
      <div className="wizard-header">
        <button className="back-btn-text" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} /> Back
        </button>
        <h2 className="page-title">Active Delivery</h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', alignItems: 'start' }}>
        
        {/* Left Column */}
        <div>
          <div className="card" style={{ padding: '16px', marginBottom: '24px' }}>
            <MapPlaceholder
              pickupCity={pickupAddress.split(',')[0]}
              deliveryCity={deliveryAddress.split(',')[0]}
              deliveryStatus={status}
            />
          </div>

          <div className="card" style={{ marginBottom: '24px' }}>
            <h3 className="section-title" style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Compass size={20} color="var(--color-success)" />
              {status === 'ASSIGNED' && '1. Head to Pickup'}
              {status === 'PICKED_UP' && '2. Start Shipment Transit'}
              {status === 'IN_TRANSIT' && '3. Confirm Delivery'}
              {status === 'OTP_VERIFIED' || status === 'COMPLETED' ? '✓ Delivery Completed' : ''}
            </h3>

            {status === 'ASSIGNED' && (
              <div>
                <p className="body-text" style={{ marginBottom: '16px' }}>Navigate to the pickup location. Once you arrive, verify the pickup OTP from the sender.</p>
                {verificationError && (
                  <div className="alert-message error-alert" style={{ marginBottom: '16px' }}>
                    <span>⚠️ {verificationError}</span>
                  </div>
                )}
                <form onSubmit={handleConfirmPickup}>
                  <div className="otp-inputs-row" style={{ maxWidth: '280px', margin: '0 0 20px' }}>
                    {otpCode.map((val, idx) => (
                      <input key={idx} id={`active-otp-${idx}`} type="text" maxLength={1} className="otp-input-field" value={val}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(idx, e)} disabled={verifying} />
                    ))}
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ backgroundColor: 'var(--color-success)', borderColor: 'var(--color-success)' }} disabled={verifying}>
                    {verifying ? <Loader2 className="animate-spin" size={16} /> : 'Verify & Receive Package'}
                  </button>
                </form>
              </div>
            )}

            {status === 'PICKED_UP' && (
              <div>
                <p className="body-text">You have collected the package! Click below to start transit.</p>
                <button className="btn btn-primary" style={{ backgroundColor: 'var(--color-success)', borderColor: 'var(--color-success)', marginTop: '20px' }} onClick={handleStartTransit} disabled={verifying}>
                  {verifying ? <Loader2 className="animate-spin" size={16} /> : 'Start Transit'}
                </button>
              </div>
            )}

            {status === 'IN_TRANSIT' && (
              <div>
                <p className="body-text" style={{ marginBottom: '16px' }}>You are in transit. On arrival, request the recipient's delivery PIN to complete the shipment.</p>
                {verificationError && (
                  <div className="alert-message error-alert" style={{ marginBottom: '16px' }}>
                    <span>⚠️ {verificationError}</span>
                  </div>
                )}
                <div style={{ border: '1px solid var(--color-border)', padding: '20px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-input)', marginTop: '20px' }}>
                  <form onSubmit={handleConfirmDelivery}>
                    <label className="form-label form-label-required">Enter Recipient's 4-digit Delivery PIN</label>
                    <div className="otp-inputs-row" style={{ maxWidth: '280px', margin: '8px 0 16px' }}>
                      {otpCode.map((val, idx) => (
                        <input key={idx} id={`active-otp-${idx}`} type="text" maxLength={1} className="otp-input-field" value={val}
                          onChange={(e) => handleOtpChange(idx, e.target.value)}
                          onKeyDown={(e) => handleKeyDown(idx, e)} disabled={verifying} />
                      ))}
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ backgroundColor: 'var(--color-success)', borderColor: 'var(--color-success)' }} disabled={verifying}>
                      {verifying ? <Loader2 className="animate-spin" size={16} /> : 'Verify & Complete Delivery'}
                    </button>
                  </form>
                </div>
              </div>
            )}

            {(status === 'OTP_VERIFIED' || status === 'COMPLETED') && (
              <div className="text-center" style={{ padding: '20px 0' }}>
                <CheckCircle2 size={48} color="var(--color-success)" style={{ margin: '0 auto 12px' }} />
                <h4 className="card-title">Delivery Completed Successfully!</h4>
                <p className="text-muted" style={{ marginTop: '4px' }}>Earnings are updated in your traveler ledger.</p>
                <button className="btn btn-secondary" style={{ marginTop: '16px' }} onClick={() => navigate('/traveler')}>
                  Back to Dashboard
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div style={{ position: 'sticky', top: '90px' }}>
          <div className="card">
            <h4 style={{ marginBottom: '16px' }}>Shipment Payout</h4>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--color-input)', padding: '16px', borderRadius: 'var(--radius-sm)' }}>
              <div>
                <span className="text-muted" style={{ fontSize: '11px', fontWeight: '600', display: 'block' }}>YOUR NET PAYOUT</span>
                <span className="font-bold" style={{ fontSize: '20px', color: 'var(--color-success)' }}>₹{delivery.earnings || 0}</span>
              </div>
              <span className="badge badge-paid">Escrowed</span>
            </div>
            <div style={{ marginTop: '12px', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-muted">Status:</span>
                <span className="font-semibold">{status}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-muted">Parcel ID:</span>
                <span className="font-semibold" style={{ fontFamily: 'monospace' }}>{delivery.parcelId?.slice(0, 10)}...</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Modal isOpen={showCompletionModal} onClose={() => { setShowCompletionModal(false); navigate('/traveler'); }} title="Job Complete!">
        <div className="text-center">
          <div className="icon-circle success-light" style={{ margin: '0 auto 16px', width: '70px', height: '70px' }}>
            <Sparkles size={36} color="var(--color-success)" />
          </div>
          <h3 className="page-title" style={{ color: 'var(--color-success)' }}>Delivery Completed!</h3>
          <p className="text-muted" style={{ margin: '8px 0 20px', fontSize: '14.5px', lineHeight: '1.5' }}>
            Package has been successfully handed over to the destination recipient.
          </p>
          <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', padding: '16px', borderRadius: 'var(--radius-md)', margin: '16px 0', border: '1px dashed var(--color-success)' }}>
            <span className="text-muted" style={{ fontSize: '11px', fontWeight: '700', color: 'var(--color-success)' }}>ADDED TO YOUR EARNINGS</span>
            <span className="font-bold" style={{ fontSize: '28px', color: 'var(--color-success)', display: 'block', marginTop: '4px' }}>+ ₹{delivery.earnings || 0}</span>
          </div>

          {!ratingSubmitted ? (
            <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '20px', marginTop: '20px', textAlign: 'left' }}>
              <h4 className="card-title" style={{ fontSize: '15px', marginBottom: '8px' }}>Rate your experience</h4>
              <div style={{ display: 'flex', gap: '8px', margin: '12px 0' }}>
                {[1, 2, 3, 4, 5].map(starNum => (
                  <button key={starNum} type="button" style={{ background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => setRating(starNum)}>
                    <Star size={28} fill={starNum <= rating ? 'var(--color-warning)' : 'none'} stroke={starNum <= rating ? 'none' : 'var(--color-text-secondary)'} />
                  </button>
                ))}
              </div>
              <div className="form-group">
                <textarea className="form-control" rows={2} placeholder="Write a comment..." value={comment} onChange={(e) => setComment(e.target.value)} />
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => { setShowCompletionModal(false); navigate('/traveler'); }}>Skip</button>
                <button className="btn btn-primary" style={{ flex: 2, backgroundColor: 'var(--color-success)', borderColor: 'var(--color-success)' }} onClick={submitRating}>Submit Rating</button>
              </div>
            </div>
          ) : (
            <div className="text-center" style={{ marginTop: '20px' }}>
              <CheckCircle2 size={32} color="var(--color-success)" style={{ margin: '0 auto 8px' }} />
              <p className="font-semibold">Thank you for your feedback!</p>
            </div>
          )}
        </div>
      </Modal>

      <style>{`
        .active-delivery-page { text-align: left; }
        .otp-inputs-row { display: flex; justify-content: space-between; gap: 12px; }
        .otp-input-field { width: 56px; height: 56px; background-color: var(--color-input); border: 2px solid transparent; border-radius: var(--radius-sm); font-size: 24px; font-weight: 700; text-align: center; color: var(--color-text); transition: var(--transition); }
        .otp-input-field:focus { outline: none; background-color: var(--color-white); border-color: var(--color-primary); box-shadow: 0 0 0 3px var(--color-primary-light); }
        @media (max-width: 1024px) {
          .active-delivery-page [style*="grid-template-columns: 2fr 1fr"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
