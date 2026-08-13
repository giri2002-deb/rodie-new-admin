import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { User, ShieldCheck, Star, Edit3, Settings, Bell, Lock, HelpCircle, LogOut, ChevronRight, ClipboardList } from 'lucide-react';

export default function Profile() {
  const navigate = useNavigate();
  const { currentUser, currentRole, logout } = useApp();

  React.useEffect(() => {
    if (!currentUser) navigate('/login');
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  const menuItems = [
    { label: 'Edit Profile', icon: <Edit3 size={18} />, path: '/profile/edit' },
    { label: 'Trust & Verification', icon: <ShieldCheck size={18} />, path: '/profile/verification' },
    { label: 'My Orders', icon: <ClipboardList size={18} />, path: '/orders' },
    { label: 'Notifications Center', icon: <Bell size={18} />, path: '/notifications' },
    { label: 'Change Password', icon: <Lock size={18} />, path: '/forgot-password?step=3' },
    { label: 'Account Settings', icon: <Settings size={18} />, path: '/settings' },
    { label: 'Help & Support', icon: <HelpCircle size={18} />, path: '/settings?tab=help' }
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="profile-page" style={{ textAlign: 'left', maxWidth: '600px', margin: '0 auto' }}>
      <h2 className="page-title" style={{ marginBottom: '24px' }}>My Profile</h2>

      {/* Main Profile Header Info card */}
      <div className="card text-center" style={{ padding: '32px 24px', marginBottom: '24px' }}>
        <div className="profile-avatar-container" style={{ position: 'relative', width: '96px', height: '96px', margin: '0 auto 16px' }}>
          <img src={currentUser.profileImage} alt={currentUser.name} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--color-primary)' }} />
          {currentUser.verified && (
            <div className="verified-badge-overlay" style={{ position: 'absolute', bottom: '0', right: '0', backgroundColor: 'var(--color-primary)', color: 'white', width: '26px', height: '26px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid var(--color-white)' }}>
              <ShieldCheck size={16} fill="white" color="var(--color-primary)" />
            </div>
          )}
        </div>

        <h3 className="card-title font-bold" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
          {currentUser.name}
        </h3>
        
        <p className="text-muted" style={{ margin: '4px 0 12px' }}>{currentUser.email} • {currentUser.mobile}</p>
        
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px' }}>
          <span className="badge badge-active">{currentRole} Mode</span>
          <div className="stars" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Star size={14} fill="var(--color-warning)" stroke="none" />
            <span style={{ fontSize: '13.5px', fontWeight: '700' }}>{currentUser.rating} Rating</span>
          </div>
        </div>
      </div>

      {/* Menu Options List */}
      <div className="card" style={{ padding: '8px 0' }}>
        {menuItems.map((item, idx) => (
          <div key={idx} className="profile-menu-row" onClick={() => navigate(item.path)}>
            <div className="menu-row-left">
              <span className="menu-row-icon">{item.icon}</span>
              <span className="menu-row-label font-semibold">{item.label}</span>
            </div>
            <ChevronRight size={16} className="text-muted" />
          </div>
        ))}
        
        <hr className="card-divider" style={{ margin: '8px 0' }} />

        <div className="profile-menu-row logout-row" onClick={handleLogout}>
          <div className="menu-row-left">
            <span className="menu-row-icon" style={{ color: 'var(--color-error)' }}><LogOut size={18} /></span>
            <span className="menu-row-label font-semibold" style={{ color: 'var(--color-error)' }}>Logout</span>
          </div>
          <ChevronRight size={16} style={{ color: 'var(--color-error)' }} />
        </div>
      </div>

      <style>{`
        .profile-page {
          text-align: left;
        }

        .profile-menu-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 14px 20px;
          cursor: pointer;
          transition: var(--transition);
        }

        .profile-menu-row:hover {
          background-color: var(--color-input);
          color: var(--color-primary);
        }

        .profile-menu-row.logout-row:hover {
          background-color: var(--color-error-light);
        }

        .menu-row-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .menu-row-icon {
          color: var(--color-text-secondary);
          display: flex;
        }

        .profile-menu-row:hover .menu-row-icon {
          color: var(--color-primary);
        }

        .menu-row-label {
          font-size: 15px;
          color: var(--color-text);
        }

        .profile-menu-row:hover .menu-row-label {
          color: var(--color-primary);
        }

        .profile-menu-row.logout-row:hover .menu-row-label {
          color: var(--color-error);
        }
      `}</style>
    </div>
  );
}
