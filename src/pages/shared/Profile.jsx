import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import ImageEditorModal from '../../components/ImageEditorModal';
import {
  ArrowLeft,
  User,
  ShieldCheck,
  Star,
  Camera,
  ChevronRight,
  Mail,
  Phone,
  Landmark,
  Truck,
  FileText,
  Lock,
  Bell,
  ClipboardList,
  Wallet,
  MessageSquare,
  Moon,
  Check
} from 'lucide-react';

export default function Profile() {
  const navigate = useNavigate();
  const { currentUser, currentRole, switchRole, logout, updateProfile, darkMode, setDarkMode } = useApp();

  // Image Editor States
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingImage, setEditingImage] = useState(null);

  React.useEffect(() => {
    if (!currentUser) navigate('/login');
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  const handleAvatarChange = (e) => {
    const files = e.target.files;
    if (!files || !files[0]) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setEditingImage(reader.result);
      setEditorOpen(true);
    };
    reader.readAsDataURL(files[0]);
  };

  const handleSaveEditedImage = (editedDataUrl) => {
    updateProfile({ profileImage: editedDataUrl });
  };

  const handleRoleToggle = () => {
    if (currentRole === 'SENDER') {
      switchRole('TRAVELER');
      navigate('/traveler');
    } else {
      switchRole('SENDER');
      navigate('/dashboard');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Mock checking if verification flags exist in context. 
  // We'll treat currentUser.verified as indicating overall email/mobile/ID check status.
  const isEmailVerified = true; // Email shows green check in screenshots
  const isMobileVerified = currentUser.verified;
  const isBankVerified = currentUser.verified;
  const isGovIdVerified = currentUser.verified;
  const isTransportVerified = currentUser.verified;

  return (
    <div className="redesigned-profile-page">
      <div className="wizard-header" style={{ marginBottom: '10px' }}>
        <button type="button" className="back-btn-text" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} /> Back
        </button>
      </div>

      {/* Profile Header Block */}
      <div className="profile-header-card card text-center">
        <div className="profile-avatar-wrapper">
          <img
            src={currentUser.profileImage}
            alt={currentUser.name}
            className="profile-avatar-img"
          />
          <label className="avatar-camera-btn">
            <input type="file" accept="image/*" onChange={handleAvatarChange} style={{ display: 'none' }} />
            <Camera size={14} color="white" />
          </label>
        </div>

        <h2 className="profile-user-name">
          {currentUser.name}
        </h2>
        
        <p className="profile-user-subtitle">
          {currentRole === 'TRAVELER' ? (
            <span className="role-badge traveler-badge">
              Verified Traveler <ShieldCheck size={14} className="badge-check-icon" />
            </span>
          ) : (
            <span className="role-badge sender-badge">Product Owner</span>
          )}
        </p>

        {/* Stats card shown ONLY in Traveler Mode */}
        {currentRole === 'TRAVELER' && (
          <div className="traveler-stats-widget">
            <div className="stat-block">
              <span className="stat-number">₹ 2727</span>
              <span className="stat-desc">Lifetime</span>
            </div>
            <div className="stat-vertical-line"></div>
            <div className="stat-block">
              <span className="stat-number">6</span>
              <span className="stat-desc">Deliveries</span>
            </div>
            <div className="stat-vertical-line"></div>
            <div className="stat-block">
              <span className="stat-number">3.5 ★</span>
              <span className="stat-desc">Rating</span>
            </div>
          </div>
        )}
      </div>

      {/* Trust & Verification Checklist */}
      <div className="card verification-checklist-card">
        <h4 className="checklist-card-title">
          {currentRole === 'TRAVELER' ? 'TRAVELER VERIFICATION' : 'TRUST & VERIFICATION'}
        </h4>

        <div className="checklist-list">
          {currentRole === 'TRAVELER' ? (
            /* Traveler Checklist */
            <>
              <div className="checklist-row">
                <div className="checklist-left">
                  <span className="checklist-icon"><Truck size={18} /></span>
                  <span className="checklist-label">Transportation Details</span>
                </div>
                <div className="checklist-right">
                  {isTransportVerified ? (
                    <span className="status-verify-link" onClick={() => navigate('/profile/verification')}>Verify now</span>
                  ) : (
                    <span className="status-verify-link" onClick={() => navigate('/profile/verification')}>Verify now</span>
                  )}
                </div>
              </div>

              <div className="checklist-row">
                <div className="checklist-left">
                  <span className="checklist-icon"><Mail size={18} /></span>
                  <span className="checklist-label">Email Address</span>
                </div>
                <div className="checklist-right">
                  {isEmailVerified ? (
                    <span className="status-green-circle"><Check size={12} color="white" strokeWidth={3} /></span>
                  ) : (
                    <span className="status-verify-link" onClick={() => navigate('/profile/verification')}>Verify now</span>
                  )}
                </div>
              </div>

              <div className="checklist-row">
                <div className="checklist-left">
                  <span className="checklist-icon"><Phone size={18} /></span>
                  <span className="checklist-label">Mobile Number</span>
                </div>
                <div className="checklist-right">
                  {isMobileVerified ? (
                    <span className="status-green-circle"><Check size={12} color="white" strokeWidth={3} /></span>
                  ) : (
                    <span className="status-verify-link" onClick={() => navigate('/profile/verification')}>Verify now</span>
                  )}
                </div>
              </div>

              <div className="checklist-row">
                <div className="checklist-left">
                  <span className="checklist-icon"><Landmark size={18} /></span>
                  <span className="checklist-label">Bank account details</span>
                </div>
                <div className="checklist-right">
                  {isBankVerified ? (
                    <span className="status-green-circle"><Check size={12} color="white" strokeWidth={3} /></span>
                  ) : (
                    <span className="status-verify-link" onClick={() => navigate('/profile/verification')}>Verify now</span>
                  )}
                </div>
              </div>
            </>
          ) : (
            /* Sender Checklist */
            <>
              <div className="checklist-row">
                <div className="checklist-left">
                  <span className="checklist-icon"><FileText size={18} /></span>
                  <span className="checklist-label">Government ID</span>
                </div>
                <div className="checklist-right">
                  {isGovIdVerified ? (
                    <span className="status-green-circle"><Check size={12} color="white" strokeWidth={3} /></span>
                  ) : (
                    <span className="status-verify-link" onClick={() => navigate('/profile/verification')}>Verify now</span>
                  )}
                </div>
              </div>

              <div className="checklist-row">
                <div className="checklist-left">
                  <span className="checklist-icon"><Mail size={18} /></span>
                  <span className="checklist-label">Email Address</span>
                </div>
                <div className="checklist-right">
                  {isEmailVerified ? (
                    <span className="status-green-circle"><Check size={12} color="white" strokeWidth={3} /></span>
                  ) : (
                    <span className="status-verify-link" onClick={() => navigate('/profile/verification')}>Verify now</span>
                  )}
                </div>
              </div>

              <div className="checklist-row">
                <div className="checklist-left">
                  <span className="checklist-icon"><Phone size={18} /></span>
                  <span className="checklist-label">Mobile Number</span>
                </div>
                <div className="checklist-right">
                  {isMobileVerified ? (
                    <span className="status-green-circle"><Check size={12} color="white" strokeWidth={3} /></span>
                  ) : (
                    <span className="status-verify-link" onClick={() => navigate('/profile/verification')}>Verify now</span>
                  )}
                </div>
              </div>

              <div className="checklist-row">
                <div className="checklist-left">
                  <span className="checklist-icon"><Landmark size={18} /></span>
                  <span className="checklist-label">Bank account details</span>
                </div>
                <div className="checklist-right">
                  {isBankVerified ? (
                    <span className="status-green-circle"><Check size={12} color="white" strokeWidth={3} /></span>
                  ) : (
                    <span className="status-verify-link" onClick={() => navigate('/profile/verification')}>Verify now</span>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Menu list */}
      <div className="card menu-items-card">
        {currentRole === 'TRAVELER' ? (
          /* Traveler Menus */
          <>
            <div className="menu-item-row" onClick={() => navigate('/profile/edit')}>
              <div className="menu-item-left">
                <span className="menu-icon"><User size={18} /></span>
                <span className="menu-label font-medium">Edit Profile</span>
              </div>
              <ChevronRight size={16} className="menu-arrow" />
            </div>

            <div className="menu-item-row" onClick={() => navigate('/traveler/deliveries')}>
              <div className="menu-item-left">
                <span className="menu-icon"><Wallet size={18} /></span>
                <span className="menu-label font-medium">Earnings & Payouts</span>
              </div>
              <ChevronRight size={16} className="menu-arrow" />
            </div>

            <div className="menu-item-row" onClick={() => navigate('/messages')}>
              <div className="menu-item-left">
                <span className="menu-icon"><MessageSquare size={18} /></span>
                <span className="menu-label font-medium">Reviews from Senders</span>
              </div>
              <ChevronRight size={16} className="menu-arrow" />
            </div>
          </>
        ) : (
          /* Sender Menus */
          <>
            <div className="menu-item-row" onClick={() => navigate('/profile/edit')}>
              <div className="menu-item-left">
                <span className="menu-icon"><User size={18} /></span>
                <span className="menu-label font-medium">Edit Profile</span>
              </div>
              <ChevronRight size={16} className="menu-arrow" />
            </div>

            <div className="menu-item-row" onClick={() => navigate('/orders')}>
              <div className="menu-item-left">
                <span className="menu-icon"><ClipboardList size={18} /></span>
                <span className="menu-label font-medium">Order History</span>
              </div>
              <ChevronRight size={16} className="menu-arrow" />
            </div>

            <div className="menu-item-row" onClick={() => navigate('/notifications')}>
              <div className="menu-item-left">
                <span className="menu-icon"><Bell size={18} /></span>
                <span className="menu-label font-medium">Notifications</span>
              </div>
              <ChevronRight size={16} className="menu-arrow" />
            </div>

            <div className="menu-item-row" onClick={() => navigate('/forgot-password?step=3')}>
              <div className="menu-item-left">
                <span className="menu-icon"><Lock size={18} /></span>
                <span className="menu-label font-medium">Change Password</span>
              </div>
              <ChevronRight size={16} className="menu-arrow" />
            </div>

            <div className="menu-item-row no-click">
              <div className="menu-item-left">
                <span className="menu-icon"><Moon size={18} /></span>
                <span className="menu-label font-medium">Dark Mode</span>
              </div>
              <div className="menu-action-right">
                <label className="dark-toggle-switch">
                  <input
                    type="checkbox"
                    checked={darkMode}
                    onChange={() => setDarkMode(!darkMode)}
                  />
                  <span className="dark-toggle-slider"></span>
                </label>
              </div>
            </div>
          </>
        )}

        <hr className="menu-card-divider" />

        <div className="menu-item-row logout-row" onClick={handleLogout}>
          <div className="menu-item-left">
            <span className="menu-icon logout-icon"><User size={18} style={{ transform: 'rotate(180deg)', color: 'var(--color-error)' }} /></span>
            <span className="menu-label font-medium logout-label">Logout</span>
          </div>
          <ChevronRight size={16} className="menu-arrow logout-arrow" />
        </div>
      </div>

      {/* Image Editor Modal Portal */}
      <ImageEditorModal
        isOpen={editorOpen}
        onClose={() => setEditorOpen(false)}
        imageSrc={editingImage}
        onSave={handleSaveEditedImage}
      />

      <style>{`
        .redesigned-profile-page {
          text-align: left;
          max-width: 100%;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        /* Avatar styling */
        .profile-avatar-wrapper {
          position: relative;
          width: 104px;
          height: 104px;
          margin: 0 auto 16px;
        }

        .profile-avatar-img {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          object-fit: cover;
          border: 3.5px solid var(--color-white);
          box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
        }

        .avatar-camera-btn {
          position: absolute;
          bottom: 0;
          right: 0;
          background-color: var(--color-primary);
          width: 30px;
          height: 30px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          border: 2px solid var(--color-white);
          box-shadow: var(--shadow-sm);
          transition: var(--transition);
        }

        .avatar-camera-btn:hover {
          transform: scale(1.1);
          background-color: var(--color-primary-hover);
        }

        .profile-user-name {
          font-size: 24px;
          font-weight: 700;
          color: var(--color-text);
          margin-bottom: 4px;
        }

        .profile-user-subtitle {
          margin-bottom: 20px;
          display: flex;
          justify-content: center;
        }

        .role-badge {
          font-size: 13.5px;
          font-weight: 500;
          color: var(--color-text-secondary);
        }

        .traveler-badge {
          display: flex;
          align-items: center;
          gap: 6px;
          color: var(--color-text-secondary);
        }

        .badge-check-icon {
          color: var(--color-primary);
          fill: var(--color-primary-light);
        }

        /* Stats Widget (Traveler Only) */
        .traveler-stats-widget {
          display: flex;
          justify-content: space-around;
          align-items: center;
          background-color: #1a252c;
          border-radius: var(--radius-md);
          padding: 18px 12px;
          color: var(--color-white);
          margin-top: 10px;
        }

        .dark .traveler-stats-widget {
          background-color: #2b2d31;
        }

        .stat-block {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .stat-number {
          font-size: 18px;
          font-weight: 700;
        }

        .stat-desc {
          font-size: 11px;
          color: #9aa0a6;
          margin-top: 4px;
          text-transform: capitalize;
        }

        .stat-vertical-line {
          width: 1px;
          height: 32px;
          background-color: #2f3e46;
        }

        /* Verification checklist styling */
        .verification-checklist-card {
          padding: 20px 24px;
        }

        .checklist-card-title {
          font-size: 12.5px;
          font-weight: 700;
          color: var(--color-primary);
          letter-spacing: 0.8px;
          margin-bottom: 16px;
        }

        .checklist-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .checklist-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .checklist-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .checklist-icon {
          color: var(--color-text-secondary);
          display: flex;
        }

        .checklist-label {
          font-size: 14.5px;
          color: var(--color-text);
          font-weight: 500;
        }

        .status-verify-link {
          font-size: 13.5px;
          color: var(--color-primary);
          font-weight: 600;
          cursor: pointer;
          transition: var(--transition);
        }

        .status-verify-link:hover {
          text-decoration: underline;
          color: var(--color-primary-hover);
        }

        .status-green-circle {
          background-color: var(--color-success);
          width: 20px;
          height: 20px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        /* Menu row items styling */
        .menu-items-card {
          padding: 8px 0;
        }

        .menu-item-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 14px 24px;
          cursor: pointer;
          transition: var(--transition);
        }

        .menu-item-row:hover:not(.no-click) {
          background-color: var(--color-input);
        }

        .menu-item-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .menu-icon {
          color: var(--color-text-secondary);
          display: flex;
        }

        .menu-label {
          font-size: 15px;
          color: var(--color-text);
        }

        .menu-arrow {
          color: var(--color-text-secondary);
        }

        .menu-item-row:hover .menu-label {
          color: var(--color-primary);
        }

        .menu-item-row:hover .menu-icon {
          color: var(--color-primary);
        }

        .menu-item-row.logout-row:hover .logout-label {
          color: var(--color-error);
        }

        .menu-item-row.logout-row:hover .logout-icon {
          color: var(--color-error);
        }

        .menu-card-divider {
          border: 0;
          border-top: 1px solid var(--color-border);
          margin: 8px 0;
        }

        /* Custom Dark Mode toggle styling */
        .dark-toggle-switch {
          position: relative;
          display: inline-block;
          width: 44px;
          height: 24px;
        }

        .dark-toggle-switch input {
          opacity: 0;
          width: 0;
          height: 0;
        }

        .dark-toggle-slider {
          position: absolute;
          cursor: pointer;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: var(--color-border);
          transition: .3s;
          border-radius: 24px;
        }

        .dark-toggle-slider:before {
          position: absolute;
          content: "";
          height: 18px;
          width: 18px;
          left: 3px;
          bottom: 3px;
          background-color: var(--color-white);
          transition: .3s;
          border-radius: 50%;
          box-shadow: var(--shadow-sm);
        }

        .dark-toggle-switch input:checked + .dark-toggle-slider {
          background-color: var(--color-primary);
        }

        .dark-toggle-switch input:checked + .dark-toggle-slider:before {
          transform: translateX(20px);
        }

        .no-click {
          cursor: default;
        }
      `}</style>
    </div>
  );
}
