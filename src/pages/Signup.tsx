import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { User, Mail, Phone, Lock, Loader2, CheckCircle2 } from 'lucide-react';
import Modal from '../components/Modal';
import MessageBox from '../components/MessageBox';
import GoogleAuthButton from '../components/GoogleAuthButton';
import GoogleProfileModal, { PendingGoogleUser } from '../components/GoogleProfileModal';
import { authApi } from '../api/authApi';
import type { User as AppUser } from '../types';
import {
  buildGoogleUserDraft,
  fetchGoogleUserInfo,
  loadGoogleIdentityScript,
  requestGoogleAccessToken
} from '../utils/googleAuth';

export default function Signup() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { logout, signup, setAuthenticatedUser } = useApp();
  const initialRole = searchParams.get('role')?.toUpperCase() === 'TRAVELER' ? 'TRAVELER' : 'SENDER';

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [verifiedEmail, setVerifiedEmail] = useState(false);
  const [verifiedMobile, setVerifiedMobile] = useState(false);
  const [chosenRole, setChosenRole] = useState(initialRole);

  const [verificationType, setVerificationType] = useState<'email' | 'mobile' | null>(null);
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [otpMessage, setOtpMessage] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error'>('success');
  const [googleLoading, setGoogleLoading] = useState(false);
  const [pendingGoogleUser, setPendingGoogleUser] = useState<PendingGoogleUser | null>(null);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const mobileRegex = /^\d{10}$/;
  const isFormValid = Boolean(
    name.trim() && 
    emailRegex.test(email.trim()) && 
    mobileRegex.test(mobile) &&
    password.length >= 6 && 
    password.length <= 50 && 
    password === confirmPassword && 
    agreeTerms &&
    verifiedEmail && 
    verifiedMobile
  );

  useEffect(() => {
    loadGoogleIdentityScript().catch(() => undefined);
  }, []);

  const handleGoogleSignup = async () => {
    setGoogleLoading(true);
    setError('');
    setMessage('');
    try {
      const accessToken = await requestGoogleAccessToken();
      const response = await authApi.googleLogin({ accessToken });
      const token = response.token || response.accessToken;
      if (!token) {
        throw new Error(response.message || 'Google sign-in did not return an authentication token.');
      }

      localStorage.setItem('roadie_token', token);
      const [details, googleInfo] = await Promise.all([
        authApi.getCurrentUser().catch(() => null),
        response.displayName || response.name ? Promise.resolve(null) : fetchGoogleUserInfo(accessToken)
      ]);

      const defaultRoleId: 1 | 2 = chosenRole === 'TRAVELER' ? 2 : 1;
      const draft = buildGoogleUserDraft(response, details, googleInfo, defaultRoleId);
      const isNewGoogleUser =
        Boolean(response.requiresRoleSelection) ||
        Boolean(response.isNewUser) ||
        Boolean(response.newUser) ||
        !draft.existingRoleId;

      if (!isNewGoogleUser) {
        localStorage.removeItem('roadie_token');
        navigate('/login', {
          replace: true,
          state: { message: 'Account already exists. Please log in with Google.' }
        });
        return;
      }

      setPendingGoogleUser(draft);
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Google sign-up failed.';
      if (err?.response?.status === 409 || /already|exist/i.test(errorMessage)) {
        localStorage.removeItem('roadie_token');
        navigate('/login', {
          replace: true,
          state: { message: errorMessage || 'Account already exists. Please log in with Google.' }
        });
        return;
      }
      setError(errorMessage);
      setMessage(errorMessage);
      setMessageType('error');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleGoogleProfileComplete = (user: AppUser, redirectPath: string) => {
    setAuthenticatedUser(user);
    setPendingGoogleUser(null);
    setSuccess(true);
    setMessage('Account setup complete! Redirecting...');
    setMessageType('success');
    window.setTimeout(() => navigate(redirectPath, { replace: true }), 500);
  };

  const handleGoogleModalClose = () => {
    setPendingGoogleUser(null);
    localStorage.removeItem('roadie_token');
  };

  const openVerification = async (type: 'email' | 'mobile') => {
    const value = type === 'email' ? email.trim() : mobile;
    if (type === 'email' && !emailRegex.test(value)) {
      setError('Please enter a valid email address before verifying.');
      return;
    }
    if (type === 'mobile' && !mobileRegex.test(value)) {
      setError('Mobile number must be exactly 10 digits.');
      return;
    }
    setOtpLoading(true);
    setError('');
    try {
      const response = await authApi.sendOtp(value);
      setOtp('');
      setOtpError('');
      setOtpMessage(response.message || `A verification code was sent to ${value}.`);
      setVerificationType(type);
      setMessage(response.message || `${type === 'email' ? 'Email' : 'Mobile number'} OTP sent successfully.`);
      setMessageType('success');
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || `Unable to send ${type} OTP. Please try again.`;
      setError(errorMessage);
      setMessage(errorMessage);
      setMessageType('error');
    } finally {
      setOtpLoading(false);
    }
  };

  const verifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationType) return;
    setOtpLoading(true);
    setOtpError('');
    try {
      const value = verificationType === 'email' ? email.trim() : mobile;
      await authApi.verifyOtp(value, otp);
      if (verificationType === 'email') {
        setVerifiedEmail(true);
      } else {
        setVerifiedMobile(true);
      }
      setMessage(`${verificationType === 'email' ? 'Email' : 'Mobile number'} verified successfully.`);
      setMessageType('success');
      setVerificationType(null);
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || 'The code is incorrect. Please try again.';
      setOtpError(errorMessage);
      setMessage(errorMessage);
      setMessageType('error');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validations
    if (!name.trim()) return setError('Please enter your full name.');
    if (!emailRegex.test(email.trim())) return setError('Please enter a valid email address.');
    if (!mobileRegex.test(mobile)) return setError('Mobile number must be exactly 10 digits.');
    if (password.length < 6 || password.length > 50) return setError('Password must be between 6 and 50 characters.');
    if (password !== confirmPassword) return setError('Passwords do not match.');
    if (!agreeTerms) return setError('You must agree to the Terms & Conditions.');
    if (!verifiedEmail || !verifiedMobile) return setError('Please verify your email and mobile number.');

    setLoading(true);
    const roleId = chosenRole === 'TRAVELER' ? 2 : 1;
    const signupRes = await signup(name.trim(), email.trim(), mobile.trim(), password, roleId);
    if (signupRes.success) {
      setSuccess(true);
      setTimeout(async () => {
        logout();
        navigate('/login', {
          replace: true,
          state: { message: 'Account created successfully. Please log in.' }
        });
      }, 600);
    } else {
      const errorMessage = signupRes.message || 'An error occurred during account creation. Please try again.';
      setError(errorMessage);
      setMessage(errorMessage);
      setMessageType('error');
      setLoading(false);
    }
  };

  return (
    <div className="signup-page">
      <MessageBox
        type={message ? messageType : 'error'}
        message={message || error || null}
        onClose={() => {
          setMessage('');
          setError('');
        }}
      />
      <div className="signup-container">

        {/* Left marketing panel */}
        <div className="signup-left-panel">
          <div className="left-panel-content">
            <h1 className="left-logo">ROADIE</h1>
            <div className="illust-icon">📦</div>
            <h2 className="left-headline">Join the Community</h2>
            <p className="left-subtext">
              Create an account to start delivering packages or sharing routes. Get access to instant matching, automated payouts, and verified user profiles.
            </p>
          </div>
        </div>

        {/* Right form panel */}
        <div className="signup-right-panel">
          <div className="signup-card-wrapper">
            <div className="mobile-header-back">
              <span className="mobile-header-logo">ROADIE</span>
            </div>

            <div className="signup-header-text">
              <h2 className="page-title">Get Started!</h2>
              <p className="text-muted">Create your ROADIE account</p>
            </div>

            {success && (
              <div className="alert-message success-alert">
                <span>✓ Account Created! Redirecting...</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="signup-form">
              <div className="form-group">
                <label className="form-label form-label-required">Full Name</label>
                <div className="input-with-icon">
                  <User className="input-icon-left" size={18} />
                  <input
                    type="text"
                    className="form-control padded-left"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={loading || success}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label form-label-required">Email Address</label>
                <div className="input-with-icon">
                  <Mail className="input-icon-left" size={18} />
                  <input
                    type="email"
                    className="form-control padded-left"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setVerifiedEmail(false);
                    }}
                    disabled={loading || success}
                  />
                  {verifiedEmail ? <CheckCircle2 className="verification-success" size={18} /> : (
                    <button type="button" className="verify-button" onClick={() => openVerification('email')} disabled={loading || success || otpLoading}>Verify</button>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label form-label-required">Mobile Number</label>
                <div className="input-with-icon">
                  <Phone className="input-icon-left" size={18} />
                  <input
                    type="tel"
                    maxLength={16}
                    className="form-control padded-left"
                    placeholder="Enter 10 digit mobile"
                    value={mobile}
                    onChange={(e) => {
                      setMobile(e.target.value.replace(/[^\d]/g, ''));
                      setVerifiedMobile(false);
                    }}
                    disabled={loading || success}
                  />
                  {verifiedMobile ? <CheckCircle2 className="verification-success" size={18} /> : (
                    <button type="button" className="verify-button" onClick={() => openVerification('mobile')} disabled={loading || success || otpLoading}>Verify</button>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label form-label-required">Password</label>
                <div className="input-with-icon">
                  <Lock className="input-icon-left" size={18} />
                  <input
                    type="password"
                    className="form-control padded-left"
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading || success}
                  />
                </div>
                {password.length > 0 && password.length < 6 && <span className="form-error">Password must be at least 6 characters.</span>}
                {password.length > 50 && <span className="form-error">Password cannot exceed 50 characters.</span>}
              </div>

              <div className="form-group">
                <label className="form-label form-label-required">Confirm Password</label>
                <div className="input-with-icon">
                  <Lock className="input-icon-left" size={18} />
                  <input
                    type="password"
                    className="form-control padded-left"
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={loading || success}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label form-label-required">Sign up as</label>
                <select
                  className="form-control"
                  value={chosenRole}
                  onChange={(e) => setChosenRole(e.target.value)}
                  disabled={loading || success}
                  style={{
                    appearance: 'none',
                    backgroundImage: 'url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%238C8C8C\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpolyline points=\'6 9 12 15 18 9\'/%3E%3C/svg%3E")',
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'right 12px center',
                    backgroundSize: '16px',
                    paddingRight: '36px'
                  }}
                >
                  <option value="SENDER">Sender (I want to send packages)</option>
                  <option value="TRAVELER">Traveler (I want to deliver packages & switch roles)</option>
                </select>
              </div>

              <div className="form-group terms-checkbox-group">
                <label className="checkbox-option" style={{ padding: '0', background: 'none', border: 'none' }}>
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    disabled={loading || success}
                    style={{ marginRight: '8px', cursor: 'pointer' }}
                  />
                  <span className="text-muted" style={{ fontSize: '13.5px' }}>
                    I agree to the <span className="auth-redirect">Terms & Conditions</span>
                  </span>
                </label>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={loading || success || !isFormValid}
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={16} /> Creating Account...
                  </>
                ) : success ? (
                  '✓ Registered'
                ) : (
                  'Create Account'
                )}
              </button>
            </form>

            <div className="login-divider"><span>Or sign up with</span></div>
            <GoogleAuthButton
              onClick={handleGoogleSignup}
              loading={googleLoading}
              disabled={loading || success}
            />

            <div className="signup-footer">
              Already have an account? <span className="auth-redirect" onClick={() => navigate('/login')}>Login</span>
            </div>
          </div>
        </div>

      </div>

      <Modal
        isOpen={Boolean(verificationType)}
        onClose={() => setVerificationType(null)}
        title={`Verify ${verificationType === 'email' ? 'Email' : 'Mobile Number'}`}
      >
        <form onSubmit={verifyOtp} className="otp-form">
          <p className="text-muted">{otpMessage}</p>
          <label className="form-label form-label-required" htmlFor="signup-otp">Verification code</label>
          <input
            id="signup-otp"
            className="form-control"
            inputMode="numeric"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
            placeholder="Enter 6-digit code"
            autoFocus
          />
          {otpError && <span className="form-error">{otpError}</span>}
          <button type="submit" className="btn btn-primary btn-block" disabled={otp.length !== 6 || otpLoading}>{otpLoading ? 'Verifying...' : 'Verify code'}</button>
          <button type="button" className="resend-button" onClick={() => openVerification(verificationType!)} disabled={otpLoading}>Resend code</button>
        </form>
      </Modal>

      <GoogleProfileModal
        isOpen={Boolean(pendingGoogleUser)}
        pendingUser={pendingGoogleUser}
        onClose={handleGoogleModalClose}
        onSuccess={handleGoogleProfileComplete}
      />

      <style>{`
        .signup-page {
          min-height: 100vh;
          display: flex;
          background-color: var(--color-bg);
        }

        .signup-container {
          display: flex;
          width: 100%;
          min-height: 100vh;
        }

        .signup-left-panel {
          flex: 1.2;
          background-color: var(--color-primary);
          color: white;
          padding: 40px;
          display: flex;
          flex-direction: column;
          position: relative;
          justify-content: center;
          align-items: center;
        }
        .auth-redirect{
          color: var(--color-primary);
          font-weight: 600;
          cursor: pointer;
        }
        .auth-redirect:hover{
          text-decoration: underline;
        }
        .illust-icon {
          font-size: 96px;
          margin-bottom: 16px;
          animation: scale-icon 2s ease-in-out infinite alternate;
        }

        @keyframes scale-icon {
          from { transform: scale(0.95); }
          to { transform: scale(1.05); }
        }

        .left-panel-content {
          max-width: 440px;
          text-align: center;
        }

        .signup-right-panel {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: var(--color-bg);
          padding: 40px;
        }

        .signup-card-wrapper {
          background-color: var(--color-white);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: 40px;
          width: 100%;
          max-width: 440px;
          box-shadow: var(--shadow-lg);
          text-align: left;
        }

        .signup-header-text {
          margin-bottom: 20px;
        }

        .input-with-icon {
          display: flex;
          gap: 8px;
          align-items: center;
          position: relative;
        }

        .input-with-icon .input-icon-left {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--color-text-secondary);
          z-index: 1;
        }

        .input-with-icon .form-control.padded-left {
          flex: 1 1 auto;
          min-width: 0;
          padding-left: 42px;
        }

        .verify-button {
          flex: 0 0 auto;
          min-width: 88px;
          height: 44px;
          padding: 0 12px;
          color: var(--color-primary);
          background: none;
          border: 1px solid var(--color-primary);
          border-radius: var(--radius-sm);
          cursor: pointer;
        }

        .verification-success {
          margin: 0 12px;
          color: var(--color-success);
        }

        .otp-form {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .resend-button {
          color: var(--color-primary);
          background: none;
          border: 0;
          cursor: pointer;
        }

        .terms-checkbox-group {
          margin: 16px 0;
        }

        .signup-footer {
          margin-top: 24px;
          font-size: 14px;
          color: var(--color-text-secondary);
          text-align: center;
        }

        .login-divider {
          display: flex;
          align-items: center;
          text-align: center;
          margin: 20px 0;
          color: var(--color-text-secondary);
          font-size: 13px;
        }

        .login-divider::before, .login-divider::after {
          content: '';
          flex: 1;
          border-bottom: 1px solid var(--color-border);
        }

        .login-divider span {
          padding: 0 10px;
        }

        .google-signin-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
        }

        .animate-spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          .signup-left-panel {
            display: none;
          }

          .signup-right-panel {
            padding: 16px;
            width: 100%;
          }

          .signup-card-wrapper {
            border: none;
            box-shadow: none;
            padding: 16px 8px;
            max-width: 100%;
          }
        }
      `}</style>
    </div>
  );
}
