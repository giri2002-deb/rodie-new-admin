import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Eye, EyeOff, Lock, Mail, ArrowLeft, Loader2 } from 'lucide-react';
import MessageBox from '../components/MessageBox';
import GoogleAuthButton from '../components/GoogleAuthButton';
import GoogleProfileModal, { PendingGoogleUser } from '../components/GoogleProfileModal';
import { authApi } from '../api/authApi';
import { User } from '../types';
import {
  buildAuthenticatedUser,
  buildGoogleUserDraft,
  fetchGoogleUserInfo,
  getPostAuthRoute,
  loadGoogleIdentityScript,
  requestGoogleAccessToken
} from '../utils/googleAuth';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, setAuthenticatedUser } = useApp();
  const [emailOrMobile, setEmailOrMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState((location.state as any)?.message || '');
  const [googleLoading, setGoogleLoading] = useState(false);
  const [pendingGoogleUser, setPendingGoogleUser] = useState<PendingGoogleUser | null>(null);

  useEffect(() => {
    loadGoogleIdentityScript().catch(() => undefined);
  }, []);

  const completeLogin = (user: User, redirectPath?: string) => {
    setAuthenticatedUser(user);
    setPendingGoogleUser(null);
    setSuccess(true);
    setTimeout(() => navigate(redirectPath || getPostAuthRoute(user)), 600);
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    setError('');
    setMessage('');
    try {
      const accessToken = await requestGoogleAccessToken();
      const res = await authApi.googleLogin({ accessToken });
      const token = res.token || res.accessToken;
      if (!token) {
        throw new Error(res.message || 'Google login did not return a token.');
      }

      localStorage.setItem('roadie_token', token);

      if (res.requiresRoleSelection) {
        const [details, googleInfo] = await Promise.all([
          authApi.getCurrentUser().catch(() => null),
          res.displayName || res.name ? Promise.resolve(null) : fetchGoogleUserInfo(accessToken)
        ]);
        setPendingGoogleUser(buildGoogleUserDraft(res, details, googleInfo, 1));
        return;
      }

      const details =
        res.displayName && res.mobile && (res.roleId || res.role_id || res.roles?.length)
          ? null
          : await authApi.getCurrentUser().catch(() => null);
      const user = buildAuthenticatedUser(res, details);
      completeLogin(user);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Google sign-in failed.');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleGoogleModalClose = () => {
    setPendingGoogleUser(null);
    localStorage.removeItem('roadie_token');
  };

  const trimmedEmailOrMobile = emailOrMobile.trim();
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmailOrMobile);
  const isMobile = /^\d{10}$/.test(trimmedEmailOrMobile);
  const isFormValid = (isEmail || isMobile) && password.trim().length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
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
      const res = await login(emailOrMobile.trim(), password);
      if (res.success && res.user) {
        setSuccess(true);
        const roleId = Number(res.user.roleId);
        const hasRoleId = Number.isInteger(roleId) && roleId >= 1 && roleId <= 4;
        const isSuperAdmin = hasRoleId ? roleId === 4 : res.user.roles.includes('SUPER_ADMIN');
        const isSystemAdmin = hasRoleId ? roleId === 3 : res.user.roles.includes('ADMIN');
        const isTraveler = hasRoleId ? roleId === 2 : res.user.roles.includes('TRAVELER');
        setTimeout(() => {
          if (isSuperAdmin) navigate('/super-admin');
          else if (isSystemAdmin) navigate('/admin');
          else if (isTraveler) navigate('/traveler');
          else navigate('/dashboard');
        }, 600);
      } else {
        setError(res.message || 'Invalid email/mobile number or password.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <MessageBox
        type={message ? 'success' : 'error'}
        message={message || error || null}
        onClose={() => {
          setMessage('');
          setError('');
        }}
      />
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
                disabled={!isFormValid || loading || success}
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

            <GoogleAuthButton
              onClick={handleGoogleSignIn}
              loading={googleLoading}
              disabled={loading || success}
            />

            <div className="login-footer">
              Don't have an account? <span className="auth-redirect" onClick={() => navigate('/signup')}>Sign up</span>
            </div>
          </div>
        </div>

      </div>

      <GoogleProfileModal
        isOpen={Boolean(pendingGoogleUser)}
        pendingUser={pendingGoogleUser}
        onClose={handleGoogleModalClose}
        onSuccess={completeLogin}
      />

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
