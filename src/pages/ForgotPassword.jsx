import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, ShieldAlert, Key, CheckCircle, Loader2 } from 'lucide-react';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Pass, 4: Success
  const [emailOrMobile, setEmailOrMobile] = useState('');
  const [otpCode, setOtpCode] = useState(['', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // States
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!emailOrMobile.trim()) return setError('Please enter your email or mobile.');

    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      setStep(2);
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const fullOtp = otpCode.join('');
    if (fullOtp.length < 4) return setError('Please enter the complete 4-digit code.');

    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      setStep(3);
    } catch (err) {
      setError('Invalid OTP code.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword.length < 6) return setError('Password must be at least 6 characters long.');
    if (newPassword !== confirmPassword) return setError('Passwords do not match.');

    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      setStep(4);
    } catch (err) {
      setError('Unable to update password. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    const cleanVal = value.replace(/\D/g, '');
    const newOtp = [...otpCode];
    newOtp[index] = cleanVal;
    setOtpCode(newOtp);

    // Focus next input automatically
    if (cleanVal && index < 3) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    // Backspace to focus previous input
    if (e.key === 'Backspace' && !otpCode[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      if (prevInput) {
        prevInput.focus();
        const newOtp = [...otpCode];
        newOtp[index - 1] = '';
        setOtpCode(newOtp);
      }
    }
  };

  return (
    <div className="forgot-page">
      <div className="forgot-container">
        
        <div className="forgot-card">
          <button className="back-link-btn" onClick={() => navigate('/login')} disabled={loading}>
            <ArrowLeft size={16} /> Back to Login
          </button>

          {error && (
            <div className="alert-message error-alert" style={{ marginTop: '16px' }}>
              <span>⚠️ {error}</span>
            </div>
          )}

          {/* STEP 1: Enter Email/Mobile */}
          {step === 1 && (
            <form onSubmit={handleEmailSubmit}>
              <h2 className="page-title">Forgot Password?</h2>
              <p className="text-muted" style={{ margin: '8px 0 24px' }}>
                Enter your registered Email or Mobile number to reset your password.
              </p>
              <div className="form-group">
                <label className="form-label form-label-required">Email or Mobile Number</label>
                <div className="input-with-icon">
                  <Mail className="input-icon-left" size={18} />
                  <input
                    type="text"
                    className="form-control padded-left"
                    placeholder="Enter email or 10-digit mobile"
                    value={emailOrMobile}
                    onChange={(e) => setEmailOrMobile(e.target.value)}
                    disabled={loading}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                {loading ? <Loader2 className="animate-spin" size={16} /> : 'Send Code'}
              </button>
            </form>
          )}

          {/* STEP 2: OTP Verification */}
          {step === 2 && (
            <form onSubmit={handleOtpSubmit}>
              <h2 className="page-title">OTP Verification</h2>
              <p className="text-muted" style={{ margin: '8px 0 24px' }}>
                We sent a 4-digit verification code to your email/mobile.
              </p>
              <div className="form-group">
                <label className="form-label form-label-required text-center" style={{ display: 'block' }}>Enter OTP</label>
                <div className="otp-inputs-row">
                  {otpCode.map((val, idx) => (
                    <input
                      key={idx}
                      id={`otp-${idx}`}
                      type="text"
                      maxLength="1"
                      className="otp-input-field"
                      value={val}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(idx, e)}
                      disabled={loading}
                    />
                  ))}
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                {loading ? <Loader2 className="animate-spin" size={16} /> : 'Verify OTP'}
              </button>
              <div className="resend-otp-wrapper text-center">
                Didn't receive the code? <span className="auth-redirect" onClick={() => alert('OTP resent successfully (Mock Code: 1234)')}>Resend Code</span>
              </div>
            </form>
          )}

          {/* STEP 3: Create New Password */}
          {step === 3 && (
            <form onSubmit={handlePasswordSubmit}>
              <h2 className="page-title">Create New Password</h2>
              <p className="text-muted" style={{ margin: '8px 0 24px' }}>
                Enter your new security password. Make sure it is at least 6 characters.
              </p>
              <div className="form-group">
                <label className="form-label form-label-required">New Password</label>
                <div className="input-with-icon">
                  <Key className="input-icon-left" size={18} />
                  <input
                    type="password"
                    className="form-control padded-left"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    disabled={loading}
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label form-label-required">Confirm Password</label>
                <div className="input-with-icon">
                  <Key className="input-icon-left" size={18} />
                  <input
                    type="password"
                    className="form-control padded-left"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={loading}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                {loading ? <Loader2 className="animate-spin" size={16} /> : 'Update Password'}
              </button>
            </form>
          )}

          {/* STEP 4: Success Screen */}
          {step === 4 && (
            <div className="text-center">
              <div className="icon-circle success-light" style={{ margin: '0 auto 16px' }}>
                <CheckCircle size={32} color="var(--color-success)" />
              </div>
              <h2 className="page-title">Password Updated!</h2>
              <p className="text-muted" style={{ margin: '12px 0 24px' }}>
                Your password has been reset successfully. You can now log in with your new password.
              </p>
              <button className="btn btn-primary btn-block" onClick={() => navigate('/login')}>
                Go to Login
              </button>
            </div>
          )}

        </div>

      </div>

      <style>{`
        .forgot-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: var(--color-bg);
          padding: 16px;
        }

        .forgot-container {
          width: 100%;
          max-width: 440px;
        }

        .forgot-card {
          background-color: var(--color-white);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: 40px;
          box-shadow: var(--shadow-lg);
          text-align: left;
        }

        .back-link-btn {
          background: none;
          border: none;
          color: var(--color-text-secondary);
          font-size: 13.5px;
          font-weight: 500;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 24px;
          padding: 0;
          transition: var(--transition);
        }

        .back-link-btn:hover {
          color: var(--color-primary);
        }

        .otp-inputs-row {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          margin: 16px 0;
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

        .resend-otp-wrapper {
          margin-top: 20px;
          font-size: 13.5px;
          color: var(--color-text-secondary);
        }

        @media (max-width: 768px) {
          .forgot-card {
            border: none;
            box-shadow: none;
            padding: 16px 8px;
          }
        }
      `}</style>
    </div>
  );
}
