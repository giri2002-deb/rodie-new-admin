import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { AuthService } from '../services/api';
import { Eye, EyeOff, Lock, Mail, ArrowLeft, Loader2 } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useApp();
  const [emailOrMobile, setEmailOrMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // States
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Quick validation
    if (!emailOrMobile.trim()) {
      setError('Please enter your email or 10-digit mobile number.');
      return;
    }
    if (!password) {
      setError('Password is required.');
      return;
    }

    setLoading(true);
    try {
      // Simulate network request
      await new Promise(resolve => setTimeout(resolve, 800));
      const res = login(emailOrMobile.trim(), password);
      
      if (res.success) {
        setSuccess(true);
        // Short success message flash, then redirect
        setTimeout(() => {
          if (res.user.role === 'ADMIN') {
            navigate('/admin');
          } else {
            navigate('/dashboard');
          }
        }, 600);
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Two-Column split screen container */}
      <div className="login-container">
        
        {/* Left Column: ROADIE cyan branding & Marketing */}
        <div className="login-left-panel">
          <button className="back-home-btn" onClick={() => navigate('/')}>
            <ArrowLeft size={16} /> Back to Home
          </button>
          
          <div className="left-panel-content">
            <h1 className="left-logo">ROADIE</h1>
            <div className="truck-graphic">🚚</div>
            <h2 className="left-headline">Deliveries, Simplified.</h2>
            <p className="left-subtext">
              Log in to connect with senders and travelers. Send packages on-demand, track routes live, and manage payouts in one spot.
            </p>
          </div>
        </div>

        {/* Right Column: Sign-in Card */}
        <div className="login-right-panel">
          <div className="login-card-wrapper">
            <div className="mobile-header-back">
              <button className="mobile-back-btn" onClick={() => navigate('/')}>
                <ArrowLeft size={18} />
              </button>
              <span className="mobile-header-logo">ROADIE</span>
            </div>

            <div className="login-header-text">
              <h2 className="page-title">Welcome Back!</h2>
              <p className="text-muted">Sign in to your account to continue</p>
            </div>

            {error && (
              <div className="alert-message error-alert">
                <span>⚠️ {error}</span>
              </div>
            )}

            {success && (
              <div className="alert-message success-alert">
                <span>✓ Access Granted! Redirecting...</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="login-form">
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
                    disabled={loading || success}
                  />
                </div>
              </div>

              <div className="form-group">
                <div className="forgot-pass-row">
                  <label className="form-label form-label-required">Password</label>
                  <span className="forgot-pass-link" onClick={() => navigate('/forgot-password')}>
                    Forgot Password?
                  </span>
                </div>
                <div className="input-with-icon">
                  <Lock className="input-icon-left" size={18} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="form-control padded-left padded-right"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading || success}
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={loading || success}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={loading || success}
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={16} /> Signing in...
                  </>
                ) : success ? (
                  '✓ Signed In'
                ) : (
                  'Login'
                )}
              </button>
            </form>

            <div className="login-divider">
              <span>Or</span>
            </div>

            <button 
              type="button" 
              className="btn btn-secondary btn-block google-signin-btn"
              onClick={() => {
                setError('Google sign-in is disabled. Use email credential: sender@roadie.com');
              }}
              disabled={loading || success}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" className="google-icon-svg">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              Continue with Google
            </button>

            <div className="login-footer">
              Don't have an account? <span className="auth-redirect" onClick={() => navigate('/signup')}>Sign up</span>
            </div>
          </div>
        </div>

      </div>

      <style>{`
        .login-page {
          min-height: 100vh;
          display: flex;
          background-color: var(--color-bg);
        }

        .login-container {
          display: flex;
          width: 100%;
          min-height: 100vh;
        }

        /* Left Panel branding styles */
        .login-left-panel {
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

        .back-home-btn {
          position: absolute;
          top: 32px;
          left: 32px;
          background: rgba(255, 255, 255, 0.2);
          border: 1px solid rgba(255, 255, 255, 0.4);
          color: white;
          padding: 8px 16px;
          border-radius: var(--radius-full);
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          transition: var(--transition);
        }

        .back-home-btn:hover {
          background: white;
          color: var(--color-primary);
        }

        .left-panel-content {
          max-width: 440px;
          text-align: center;
        }

        .left-logo {
          font-size: 64px;
          font-weight: 800;
          letter-spacing: 2px;
          margin-bottom: 24px;
        }

        .truck-graphic {
          font-size: 96px;
          margin-bottom: 16px;
          animation: truck-drive 3s ease-in-out infinite alternate;
        }

        @keyframes truck-drive {
          from { transform: translateX(-15px); }
          to { transform: translateX(15px); }
        }

        .left-headline {
          font-size: 32px;
          font-weight: 700;
          margin-bottom: 12px;
        }

        .left-subtext {
          font-size: 16px;
          opacity: 0.9;
          line-height: 1.6;
        }

        /* Right Panel Sign In styles */
        .login-right-panel {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: var(--color-bg);
          padding: 40px;
        }

        .login-card-wrapper {
          background-color: var(--color-white);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: 40px;
          width: 100%;
          max-width: 440px;
          box-shadow: var(--shadow-lg);
          text-align: left;
        }

        .mobile-header-back {
          display: none;
        }

        .login-header-text {
          margin-bottom: 28px;
        }

        .input-with-icon {
          position: relative;
        }

        .input-icon-left {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--color-text-secondary);
        }

        .form-control.padded-left {
          padding-left: 42px;
        }

        .form-control.padded-right {
          padding-right: 42px;
        }

        .forgot-pass-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .forgot-pass-link {
          font-size: 12.5px;
          font-weight: 600;
          color: var(--color-primary);
          cursor: pointer;
        }

        .forgot-pass-link:hover {
          text-decoration: underline;
        }

        .password-toggle-btn {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: var(--color-text-secondary);
          cursor: pointer;
        }

        .alert-message {
          padding: 12px 16px;
          border-radius: var(--radius-sm);
          font-size: 13.5px;
          font-weight: 500;
          margin-bottom: 20px;
        }

        .error-alert {
          background-color: var(--color-error-light);
          color: var(--color-error);
          border: 1px solid rgba(239, 83, 80, 0.3);
        }

        .success-alert {
          background-color: var(--color-success-light);
          color: var(--color-success);
          border: 1px solid rgba(32, 178, 107, 0.3);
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

        .google-icon-svg {
          flex-shrink: 0;
        }

        .login-footer {
          margin-top: 24px;
          font-size: 14px;
          color: var(--color-text-secondary);
          text-align: center;
        }

        .auth-redirect {
          color: var(--color-primary);
          font-weight: 600;
          cursor: pointer;
        }

        .auth-redirect:hover {
          text-decoration: underline;
        }

        .animate-spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        /* Mobile Layout adaptations */
        @media (max-width: 768px) {
          .login-left-panel {
            display: none;
          }

          .login-right-panel {
            padding: 16px;
            width: 100%;
            align-items: flex-start;
          }

          .login-card-wrapper {
            border: none;
            box-shadow: none;
            padding: 16px 8px;
            max-width: 100%;
          }

          .mobile-header-back {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 24px;
          }

          .mobile-back-btn {
            background: none;
            border: none;
            color: var(--color-text);
            cursor: pointer;
          }

          .mobile-header-logo {
            font-size: 20px;
            font-weight: 800;
            color: var(--color-primary);
            letter-spacing: 0.5px;
          }
        }
      `}</style>
    </div>
  );
}
