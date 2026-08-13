import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { DeliveryService, OrderService, UserService } from '../../services/api';
import Modal from '../../components/Modal';
import MapPlaceholder from '../../components/MapPlaceholder';
import { ArrowLeft, Phone, MessageSquare, Compass, ShieldCheck, CheckCircle2, Lock, Star, Loader2, Sparkles } from 'lucide-react';

export default function ActiveDelivery() {
  const { id } = useParams();
  const navigate = useNavigate();
  const appState = useApp();
  const { orders, users, updateDeliveryStatus, currentUser } = appState;

  const [order, setOrder] = useState(null);
  const [senderUser, setSenderUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Verification codes states
  const [otpCode, setOtpCode] = useState(['', '', '', '']);
  const [verifying, setVerifying] = useState(false);
  const [verificationError, setVerificationError] = useState('');
  const [showCompletionModal, setShowCompletionModal] = useState(false);

  // Rating states (After completion)
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [ratingSubmitted, setRatingSubmitted] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    const fetchOrder = async () => {
      setLoading(true);
      const res = await OrderService.getById(id, appState);
      if (res.success) {
        setOrder(res.order);
        // Find sender info
        const sender = users.find(u => u.id === res.order.senderId);
        setSenderUser(sender);
      } else {
        alert('Delivery job not found');
        navigate('/traveler');
      }
      setLoading(false);
    };
    fetchOrder();
  }, [id, orders, currentUser, navigate]);

  if (loading) {
    return (
      <div className="card text-center" style={{ padding: '40px' }}>
        <Loader2 className="animate-spin" size={32} style={{ margin: '0 auto 16px', color: 'var(--color-primary)' }} />
        <p className="text-muted">Loading active delivery details...</p>
      </div>
    );
  }

  if (!order) return null;

  const handleOtpChange = (index, value) => {
    const cleanVal = value.replace(/\D/g, '');
    const newOtp = [...otpCode];
    newOtp[index] = cleanVal;
    setOtpCode(newOtp);

    // Focus next input automatically
    if (cleanVal && index < 3) {
      const nextInput = document.getElementById(`active-otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpCode[index] && index > 0) {
      const prevInput = document.getElementById(`active-otp-${index - 1}`);
      if (prevInput) {
        prevInput.focus();
        const newOtp = [...otpCode];
        newOtp[index - 1] = '';
        setOtpCode(newOtp);
      }
    }
  };

  const handlePickupConfirm = async (e) => {
    e.preventDefault();
    setVerificationError('');
    const otp = otpCode.join('');
    if (otp.length < 4) return setVerificationError('Please enter the full 4-digit code.');

    setVerifying(true);
    try {
      const res = await DeliveryService.verifyOtp(order.id, otp, 'pickup', appState);
      if (res.success) {
        setOtpCode(['', '', '', '']); // Clear
      } else {
        setVerificationError(res.message);
      }
    } catch (err) {
      setVerificationError('Verification failed. Try again.');
    } finally {
      setVerifying(false);
    }
  };

  const handleDeliveryConfirm = async (e) => {
    e.preventDefault();
    setVerificationError('');
    const otp = otpCode.join('');
    if (otp.length < 4) return setVerificationError('Please enter the full 4-digit code.');

    setVerifying(true);
    try {
      const res = await DeliveryService.verifyOtp(order.id, otp, 'delivery', appState);
      if (res.success) {
        setShowCompletionModal(true);
      } else {
        setVerificationError(res.message);
      }
    } catch (err) {
      setVerificationError('Verification failed. Try again.');
    } finally {
      setVerifying(false);
    }
  };

  const handleStartTransit = async () => {
    setVerifying(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    updateDeliveryStatus(order.id, 'In Transit');
    setVerifying(false);
  };

  const submitRating = async () => {
    setRatingSubmitted(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    // Close modal and go to dashboard
    setShowCompletionModal(false);
    navigate('/traveler');
  };

  return (
    <div className="active-delivery-page" style={{ textAlign: 'left' }}>
      <div className="wizard-header">
        <button className="back-btn-text" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} /> Back
        </button>
        <h2 className="page-title">Active Delivery Action</h2>
      </div>

      <div className="grid-3" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', alignItems: 'start' }}>
        
        {/* Left Column: Routing and Map */}
        <div className="delivery-left-col">
          {/* Stylized tracking map */}
          <div className="card" style={{ padding: '16px', marginBottom: '24px' }}>
            <MapPlaceholder
              pickupCity={order.pickup.address.split(',')[0]}
              deliveryCity={order.delivery.address.split(',')[0]}
              deliveryStatus={order.deliveryStatus}
            />
          </div>

          {/* Action step container card */}
          <div className="card" style={{ marginBottom: '24px' }}>
            <h3 className="section-title" style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Compass size={20} color="var(--color-success)" />
              {order.deliveryStatus === 'Order Confirmed' && '1. Head to Pickup'}
              {order.deliveryStatus === 'Traveler at Pickup' && '2. Confirm Package Handover'}
              {order.deliveryStatus === 'Package Received' && '3. Start Shipment Transit'}
              {order.deliveryStatus === 'In Transit' && '4. Navigate to Destination'}
              {order.deliveryStatus === 'Delivered' && '5. Delivery Completed'}
            </h3>

            {/* Subtexts */}
            {order.deliveryStatus === 'Order Confirmed' && (
              <div className="action-step-body">
                <p className="body-text">Navigate to the pickup location in Salem. Once you arrive at the spot, click the button below to verify package reception.</p>
                <button 
                  className="btn btn-primary" 
                  style={{ backgroundColor: 'var(--color-success)', borderColor: 'var(--color-success)', marginTop: '20px' }}
                  onClick={() => updateDeliveryStatus(order.id, 'Traveler at Pickup')}
                  disabled={verifying}
                >
                  {verifying ? <Loader2 className="animate-spin" size={16} /> : 'Arrived at Pickup'}
                </button>
              </div>
            )}

            {order.deliveryStatus === 'Traveler at Pickup' && (
              <div className="action-step-body">
                <p className="body-text" style={{ marginBottom: '16px' }}>
                  Ask the sender for the 4-digit <strong>PICKUP SECURITY CODE</strong> to confirm package handover.
                </p>
                
                {verificationError && (
                  <div className="alert-message error-alert" style={{ marginBottom: '16px' }}>
                    <span>⚠️ {verificationError}</span>
                  </div>
                )}

                <form onSubmit={handlePickupConfirm}>
                  <div className="otp-inputs-row" style={{ maxWidth: '280px', margin: '0 0 20px' }}>
                    {otpCode.map((val, idx) => (
                      <input
                        key={idx}
                        id={`active-otp-${idx}`}
                        type="text"
                        maxLength="1"
                        className="otp-input-field"
                        value={val}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(idx, e)}
                        disabled={verifying}
                      />
                    ))}
                  </div>
                  <button 
                    type="submit" 
                    className="btn btn-primary" 
                    style={{ backgroundColor: 'var(--color-success)', borderColor: 'var(--color-success)' }}
                    disabled={verifying}
                  >
                    {verifying ? <Loader2 className="animate-spin" size={16} /> : 'Verify & Receive'}
                  </button>
                </form>

                <p className="text-muted" style={{ fontSize: '11px', marginTop: '12px' }}>
                  Hint: The sender's mock pickup code is: <strong style={{ color: 'var(--color-success)' }}>{order.pickupOtp}</strong>
                </p>
              </div>
            )}

            {order.deliveryStatus === 'Package Received' && (
              <div className="action-step-body">
                <p className="body-text">You have successfully collected the package! Ensure all items are safely stowed, then click the button below to transition status to "In Transit" and start driving.</p>
                <button 
                  className="btn btn-primary" 
                  style={{ backgroundColor: 'var(--color-success)', borderColor: 'var(--color-success)', marginTop: '20px' }}
                  onClick={handleStartTransit}
                  disabled={verifying}
                >
                  {verifying ? <Loader2 className="animate-spin" size={16} /> : 'Start Transit'}
                </button>
              </div>
            )}

            {order.deliveryStatus === 'In Transit' && (
              <div className="action-step-body">
                <p className="body-text">You are currently in transit heading to Chennai. Once you arrive at the recipient's destination address, request their delivery PIN to complete this shipment.</p>
                
                {verificationError && (
                  <div className="alert-message error-alert" style={{ marginBottom: '16px' }}>
                    <span>⚠️ {verificationError}</span>
                  </div>
                )}

                <div className="otp-confirm-section" style={{ border: '1px solid var(--color-border)', padding: '20px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-input)', marginTop: '20px' }}>
                  <form onSubmit={handleDeliveryConfirm}>
                    <label className="form-label form-label-required">Enter Recipient's 4-digit Delivery Pin</label>
                    <div className="otp-inputs-row" style={{ maxWidth: '280px', margin: '8px 0 16px' }}>
                      {otpCode.map((val, idx) => (
                        <input
                          key={idx}
                          id={`active-otp-${idx}`}
                          type="text"
                          maxLength="1"
                          className="otp-input-field"
                          value={val}
                          onChange={(e) => handleOtpChange(idx, e.target.value)}
                          onKeyDown={(e) => handleKeyDown(idx, e)}
                          disabled={verifying}
                        />
                      ))}
                    </div>
                    <button 
                      type="submit" 
                      className="btn btn-primary" 
                      style={{ backgroundColor: 'var(--color-success)', borderColor: 'var(--color-success)' }}
                      disabled={verifying}
                    >
                      {verifying ? <Loader2 className="animate-spin" size={16} /> : 'Verify & Complete Delivery'}
                    </button>
                  </form>
                  <p className="text-muted" style={{ fontSize: '11px', marginTop: '12px' }}>
                    Hint: The recipient's mock delivery code is: <strong style={{ color: 'var(--color-success)' }}>{order.deliveryOtp}</strong>
                  </p>
                </div>
              </div>
            )}

            {order.deliveryStatus === 'Delivered' && (
              <div className="action-step-body text-center" style={{ padding: '20px 0' }}>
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

        {/* Right Column: Sender and Package Overview */}
        <div className="delivery-right-col" style={{ position: 'sticky', top: '90px' }}>
          
          {/* Sender card */}
          {senderUser && (
            <div className="card" style={{ marginBottom: '24px' }}>
              <h4 className="detail-section-title" style={{ marginBottom: '16px' }}>Sender Contacts</h4>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <img src={senderUser.profileImage} alt={senderUser.name} style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover' }} />
                <div>
                  <div className="font-semibold" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {senderUser.name}
                    {senderUser.verified && <ShieldCheck size={14} fill="var(--color-primary)" color="white" />}
                  </div>
                  <span className="text-muted" style={{ fontSize: '12px' }}>Verified Client</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <a href={`tel:${senderUser.mobile}`} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>
                  <Phone size={14} /> Call
                </a>
                <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => navigate(`/messages?orderId=${order.id}&userId=${senderUser.id}`)}>
                  <MessageSquare size={14} /> Message
                </button>
              </div>
            </div>
          )}

          {/* Job Fare card */}
          <div className="card">
            <h4 className="detail-section-title" style={{ marginBottom: '16px' }}>Shipment Payout</h4>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--color-input)', padding: '16px', borderRadius: 'var(--radius-sm)' }}>
              <div>
                <span className="text-muted" style={{ fontSize: '11px', fontWeight: '600', display: 'block' }}>YOUR NET PAYOUT</span>
                <span className="font-bold" style={{ fontSize: '20px', color: 'var(--color-success)' }}>₹{order.priceDetails.total - order.priceDetails.serviceFee}</span>
              </div>
              <span className="badge badge-paid">Escrowed</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-muted">Weight:</span>
                <span className="font-semibold">{order.package.weight} kg</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-muted">Size:</span>
                <span className="font-semibold">{order.package.size}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-muted">Estimated Distance:</span>
                <span className="font-semibold">{order.distance} km</span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Completion Modal / Rating Overlay */}
      <Modal isOpen={showCompletionModal} onClose={() => { setShowCompletionModal(false); navigate('/traveler'); }} title="Job Complete!">
        <div className="completion-modal-content text-center">
          <div className="icon-circle success-light" style={{ margin: '0 auto 16px', width: '70px', height: '70px' }}>
            <Sparkles size={36} color="var(--color-success)" />
          </div>
          <h3 className="page-title" style={{ color: 'var(--color-success)' }}>Delivery Completed!</h3>
          <p className="text-muted" style={{ margin: '8px 0 20px', fontSize: '14.5px', lineHeight: '1.5' }}>
            Package has been successfully handed over to the destination recipient.
          </p>

          <div style={{ backgroundColor: 'var(--color-success-light)', padding: '16px', borderRadius: 'var(--radius-md)', margin: '16px 0', border: '1px dashed var(--color-success)' }}>
            <span className="text-muted" style={{ fontSize: '11px', fontWeight: '700', color: 'var(--color-success)' }}>ADDED TO YOUR EARNINGS</span>
            <span className="font-bold" style={{ fontSize: '28px', color: 'var(--color-success)', display: 'block', marginTop: '4px' }}>
              + ₹{order.priceDetails.total - order.priceDetails.serviceFee}
            </span>
          </div>

          {/* Rating Senders */}
          {!ratingSubmitted ? (
            <div className="rate-sender-section" style={{ borderTop: '1px solid var(--color-border)', paddingTop: '20px', marginTop: '20px', textAlign: 'left' }}>
              <h4 className="card-title" style={{ fontSize: '15px', marginBottom: '8px' }}>Rate your experience with the sender</h4>
              
              <div className="rating-stars-row" style={{ display: 'flex', gap: '8px', margin: '12px 0' }}>
                {[1, 2, 3, 4, 5].map(starNum => (
                  <button 
                    key={starNum} 
                    type="button" 
                    style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                    onClick={() => setRating(starNum)}
                  >
                    <Star 
                      size={28} 
                      fill={starNum <= rating ? 'var(--color-warning)' : 'none'} 
                      stroke={starNum <= rating ? 'none' : 'var(--color-text-secondary)'} 
                    />
                  </button>
                ))}
              </div>

              <div className="form-group">
                <textarea
                  className="form-control"
                  rows="2"
                  placeholder="Write a comment about this shipment..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => { setShowCompletionModal(false); navigate('/traveler'); }}>
                  Skip
                </button>
                <button className="btn btn-primary" style={{ flex: 2, backgroundColor: 'var(--color-success)', borderColor: 'var(--color-success)' }} onClick={submitRating}>
                  Submit Rating
                </button>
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
        .active-delivery-page {
          text-align: left;
        }

        .action-step-body {
          margin-top: 12px;
        }

        .otp-inputs-row {
          display: flex;
          justify-content: space-between;
          gap: 12px;
        }

        .otp-input-field {
          width: 56px;
          height: 56px;
          background-color: var(--color-input);
          border: 2px solid transparent;
          border-radius: var(--radius-sm);
          font-size: 24px;
          font-weight: 700;
          text-align: center;
          color: var(--color-text);
          transition: var(--transition);
        }

        .otp-input-field:focus {
          outline: none;
          background-color: var(--color-white);
          border-color: var(--color-primary);
          box-shadow: 0 0 0 3px var(--color-primary-light);
        }

        @media (max-width: 1024px) {
          .active-delivery-page .grid-3 {
            grid-template-columns: 1fr !important;
            gap: 20px;
          }
        }
      `}</style>
    </div>
  );
}
