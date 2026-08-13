import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ArrowLeft, User, Mail, Phone, Lock, Loader2 } from 'lucide-react';

export default function Signup() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { signup } = useApp();
  
  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);

  // Status fields
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validations
    if (!name.trim()) return setError('Please enter your full name.');
    if (!email.trim() || !email.includes('@')) return setError('Please enter a valid email address.');
    if (!mobile.trim() || mobile.length < 10) return setError('Please enter a valid 10-digit mobile number.');
    if (password.length < 6) return setError('Password must be at least 6 characters long.');
    if (password !== confirmPassword) return setError('Passwords do not match.');
    if (!agreeTerms) return setError('You must agree to the Terms & Conditions.');

    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      const res = signup(name.trim(), email.trim(), mobile.trim(), password);

      if (res.success) {
        setSuccess(true);
        setTimeout(() => {
          // Check role query parameter
          const targetRole = searchParams.get('role');
          if (targetRole === 'TRAVELER') {
            navigate('/traveler');
          } else {
            navigate('/dashboard');
          }
        }, 600);
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError('An error occurred during account creation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-page">
      <div className="signup-container">
        
        {/* Left marketing panel */}
        <div className="signup-left-panel">
          <button className="back-home-btn" onClick={() => navigate('/')}>
            <ArrowLeft size={16} /> Back to Home
          </button>
          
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
              <button className="mobile-back-btn" onClick={() => navigate('/')}>
                <ArrowLeft size={18} />
              </button>
              <span className="mobile-header-logo">ROADIE</span>
            </div>

            <div className="signup-header-text">
              <h2 className="page-title">Get Started!</h2>
              <p className="text-muted">Create your ROADIE account</p>
            </div>

            {error && (
              <div className="alert-message error-alert">
                <span>⚠️ {error}</span>
              </div>
            )}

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
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading || success}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label form-label-required">Mobile Number</label>
                <div className="input-with-icon">
                  <Phone className="input-icon-left" size={18} />
                  <input
                    type="tel"
                    maxLength="10"
                    className="form-control padded-left"
                    placeholder="Enter 10-digit mobile"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                    disabled={loading || success}
                  />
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
                disabled={loading || success}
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

            <div className="signup-footer">
              Already have an account? <span className="auth-redirect" onClick={() => navigate('/login')}>Login</span>
            </div>
          </div>
        </div>

      </div>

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

        .terms-checkbox-group {
          margin: 16px 0;
        }

        .signup-footer {
          margin-top: 24px;
          font-size: 14px;
          color: var(--color-text-secondary);
          text-align: center;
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
