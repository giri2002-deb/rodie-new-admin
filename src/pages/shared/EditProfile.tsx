import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { userApi } from '../../api/userApi';
import { ArrowLeft, User, Mail, Phone, MapPin, Camera, Loader2 } from 'lucide-react';

export default function EditProfile() {
  const navigate = useNavigate();
  const { currentUser, updateProfile } = useApp();

  useEffect(() => {
    if (!currentUser) navigate('/login');
  }, [currentUser, navigate]);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpType, setOtpType] = useState<'email' | 'mobile' | null>(null);
  const [otp, setOtp] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [verifiedChanges, setVerifiedChanges] = useState({ email: false, mobile: false });

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name || '');
      setEmail(currentUser.email || '');
      setMobile(currentUser.mobile || '');
      setAddress((currentUser as any).address || '');
    }
  }, [currentUser]);

  if (!currentUser) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!name.trim()) return setErrorMsg('Full Name is required.');
    if (!email.trim() || !email.includes('@')) return setErrorMsg('Please enter a valid email.');
    if (!mobile.trim() || mobile.length < 10) return setErrorMsg('Please enter a valid mobile number.');
    if (email !== currentUser.email && !verifiedChanges.email) return setErrorMsg('Verify your new email before saving.');
    if (mobile !== currentUser.mobile && !verifiedChanges.mobile) return setErrorMsg('Verify your new mobile number before saving.');

    setLoading(true);
    try {
      const res = await userApi.updateProfile({ name, email, mobile });
      updateProfile({ name, email, mobile });
      setSuccessMsg('Profile updated successfully!');
      setTimeout(() => setSuccessMsg(''), 2000);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="edit-profile-page" style={{ textAlign: 'left', maxWidth: '100%', margin: '0 auto' }}>
      <div className="wizard-header">
        <button className="back-btn-text" onClick={() => navigate('/profile')}>
          <ArrowLeft size={18} /> Back
        </button>
        <h2 className="page-title">Edit Profile</h2>
      </div>

      {errorMsg && (
        <div className="alert-message error-alert" style={{ marginBottom: '20px' }}>
          <span>⚠️ {errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="alert-message success-alert" style={{ marginBottom: '20px' }}>
          <span>✓ {successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card" style={{ marginTop: '20px' }}>
        
        {/* Avatar preview */}
        <div className="avatar-uploader-section text-center" style={{ marginBottom: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div className="profile-avatar-container" style={{ position: 'relative', width: '90px', height: '90px' }}>
            <img
              src={currentUser.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=18BFCB&color=fff`}
              alt={name}
              style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--color-primary)' }}
            />
          </div>
          <span className="text-muted" style={{ fontSize: '11px', marginTop: '8px' }}>Profile photo from your account</span>
        </div>

        <div className="form-group">
          <label className="form-label form-label-required">Full Name</label>
          <div className="input-with-icon">
            <User className="input-icon-left" size={18} />
            <input type="text" className="form-control padded-left" value={name} onChange={(e) => setName(e.target.value)} disabled={loading} />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label form-label-required">Email Address</label>
          <div className="input-with-icon">
            <Mail className="input-icon-left" size={18} />
            <input
              type="email"
              className="form-control padded-left"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setVerifiedChanges(p => ({ ...p, email: false })); }}
              disabled={loading}
            />
          </div>
          {email !== currentUser.email && !verifiedChanges.email && (
            <button type="button" className="btn btn-secondary btn-small" style={{ marginTop: '8px' }} disabled={loading || otpLoading}>
              Verify new email
            </button>
          )}
        </div>

        <div className="form-group">
          <label className="form-label form-label-required">Mobile Number</label>
          <div className="input-with-icon">
            <Phone className="input-icon-left" size={18} />
            <input
              type="tel"
              className="form-control padded-left"
              value={mobile}
              onChange={(e) => { setMobile(e.target.value); setVerifiedChanges(p => ({ ...p, mobile: false })); }}
              disabled={loading}
            />
          </div>
          {mobile !== currentUser.mobile && !verifiedChanges.mobile && (
            <button type="button" className="btn btn-secondary btn-small" style={{ marginTop: '8px' }} disabled={loading || otpLoading}>
              Verify new mobile
            </button>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">Base Location Address</label>
          <div className="input-with-icon">
            <MapPin className="input-icon-left" size={18} />
            <input type="text" className="form-control padded-left" value={address} onChange={(e) => setAddress(e.target.value)} disabled={loading} />
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: '16px' }} disabled={loading}>
          {loading ? <Loader2 className="animate-spin" size={16} /> : 'Save Changes'}
        </button>

      </form>

      <style>{`
        .input-with-icon {
          position: relative;
        }
        .input-icon-left {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--color-text-secondary);
          pointer-events: none;
        }
        .form-control.padded-left {
          padding-left: 42px;
        }
      `}</style>
    </div>
  );
}
