import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Bell, User, Menu, X, LogOut, ShieldAlert, Navigation } from 'lucide-react';

export default function Header({ toggleMobileSidebar }) {
  const { currentUser, currentRole, switchRole, notifications, logout } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const unreadCount = notifications.filter(n => currentUser && n.userId === currentUser.id && !n.read).length;

  const handleRoleToggle = () => {
    if (currentRole === 'SENDER') {
      switchRole('TRAVELER');
      navigate('/traveler');
    } else {
      switchRole('SENDER');
      navigate('/dashboard');
    }
  };

  const isActive = (path) => location.pathname === path;

  if (!currentUser) return null;

  return (
    <>
      {/* Desktop Header */}
      <header className="desktop-header">
        <div className="header-left">
          <div className="logo" onClick={() => navigate(currentRole === 'ADMIN' ? '/admin' : currentRole === 'TRAVELER' ? '/traveler' : '/dashboard')}>
            ROADIE
          </div>
          {currentRole !== 'ADMIN' && (
            <nav className="desktop-nav">
              <span className={`nav-link ${isActive('/dashboard') || isActive('/traveler') ? 'active' : ''}`} onClick={() => navigate(currentRole === 'TRAVELER' ? '/traveler' : '/dashboard')}>
                Home
              </span>
              {/* <span className={`nav-link ${isActive('/orders') ? 'active' : ''}`} onClick={() => navigate('/orders')}>
                Orders
              </span>
              <span className={`nav-link ${isActive('/tracking') ? 'active' : ''}`} onClick={() => navigate('/orders?tab=active')}>
                Tracking
              </span> */}
              {currentRole === 'SENDER' ? (
                <span className={`nav-link ${isActive('/traveler/packages') ? 'active' : ''}`} onClick={() => navigate('/traveler/packages')}>
                  Find Travelers
                </span>
              ) : (
                <span className={`nav-link ${isActive('/traveler/packages') ? 'active' : ''}`} onClick={() => navigate('/traveler/packages')}>
                  Find Packages
                </span>
              )}
            </nav>
          )}
        </div>

        <div className="header-right">
          {currentUser.role === 'ADMIN' && (
            <button className="role-btn admin-badge" onClick={() => navigate('/admin')}>
              <ShieldAlert size={16} /> Admin Panel
            </button>
          )}

          {currentUser.role !== 'ADMIN' && (
            <button className="role-btn" onClick={handleRoleToggle}>
              {currentRole === 'SENDER' ? 'Switch to Traveler' : 'Switch to Sender'}
            </button>
          )}

          <div className="notification-bell" onClick={() => navigate('/notifications')}>
            <Bell size={22} />
            {unreadCount > 0 && <span className="notification-count">{unreadCount}</span>}
          </div>

          <div className="profile-dropdown-container">
            <div className="avatar-btn" onClick={() => setShowProfileMenu(!showProfileMenu)}>
              <img src={currentUser.profileImage} alt={currentUser.name} className="user-avatar-img" />
            </div>

            {showProfileMenu && (
              <div className="dropdown-menu">
                <div className="dropdown-user-info">
                  <div className="dropdown-name">{currentUser.name}</div>
                  <div className="dropdown-role">{currentRole} Mode</div>
                </div>
                <hr />
                <div className="dropdown-item" onClick={() => { setShowProfileMenu(false); navigate('/profile'); }}>
                  <User size={16} /> Profile
                </div>
                {currentUser.role === 'ADMIN' && currentRole !== 'ADMIN' && (
                  <div className="dropdown-item" onClick={() => { setShowProfileMenu(false); switchRole('ADMIN'); navigate('/admin'); }}>
                    <ShieldAlert size={16} /> Admin Portal
                  </div>
                )}
                {currentRole === 'ADMIN' && (
                  <div className="dropdown-item" onClick={() => { setShowProfileMenu(false); switchRole('SENDER'); navigate('/dashboard'); }}>
                    <User size={16} /> Exit Admin Portal
                  </div>
                )}
                <div className="dropdown-item logout" onClick={() => { setShowProfileMenu(false); logout(); navigate('/'); }}>
                  <LogOut size={16} /> Logout
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Header */}
      <header className={`mobile-header ${currentRole === 'TRAVELER' ? 'traveler-bg' : ''}`}>
        <div className="mobile-header-left">
          <span className="mobile-logo">
            {currentRole === 'TRAVELER' ? 'TRAVELER' : 'ROADIE'}
          </span>
        </div>

        <div className="mobile-header-right">
          {currentUser.role !== 'ADMIN' && (
            <button className="mobile-role-toggle" onClick={handleRoleToggle}>
              {currentRole === 'SENDER' ? 'Switch to Traveler' : 'Switch to Sender'}
            </button>
          )}
          <div className="notification-bell" onClick={() => navigate('/notifications')}>
            <Bell size={20} color="white" />
            {unreadCount > 0 && <span className="notification-count">{unreadCount}</span>}
          </div>
        </div>
      </header>

      {/* Custom Styles for Desktop & Mobile Header inside index.css or locally */}
      <style>{`
        .desktop-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          height: var(--header-height);
          padding: 0 32px;
          background-color: var(--color-white);
          border-bottom: 1px solid var(--color-border);
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .header-left {
          display: flex;
          align-items: center;
          gap: 40px;
        }

        .logo {
          font-size: 24px;
          font-weight: 800;
          color: var(--color-primary);
          letter-spacing: 1px;
          cursor: pointer;
          user-select: none;
        }

        .desktop-nav {
          display: flex;
          gap: 28px;
        }

        .nav-link {
          font-size: 15px;
          font-weight: 500;
          color: var(--color-text);
          cursor: pointer;
          padding: 8px 4px;
          transition: var(--transition);
          position: relative;
        }

        .nav-link:hover {
          color: var(--color-primary);
        }

        .nav-link.active {
          color: var(--color-primary);
          font-weight: 600;
        }

        .nav-link.active::after {
          content: '';
          position: absolute;
          bottom: -4px;
          left: 0;
          right: 0;
          height: 2.5px;
          background-color: var(--color-primary);
          border-radius: var(--radius-full);
        }

        .header-right {
          display: flex;
          align-items: center;
          gap: 24px;
        }

        .role-btn {
          font-size: 14px;
          font-weight: 600;
          color: var(--color-primary);
          background-color: var(--color-primary-light);
          border: 1px solid var(--color-primary);
          padding: 8px 16px;
          border-radius: var(--radius-full);
          cursor: pointer;
          transition: var(--transition);
        }

        .role-btn:hover {
          background-color: var(--color-primary);
          color: white;
        }

        .admin-badge {
          background-color: var(--color-error-light);
          border-color: var(--color-error);
          color: var(--color-error);
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .admin-badge:hover {
          background-color: var(--color-error);
          color: white;
        }

        .avatar-btn {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          overflow: hidden;
          cursor: pointer;
          border: 2px solid var(--color-primary);
          transition: var(--transition);
        }

        .avatar-btn:hover {
          transform: scale(1.05);
        }

        .user-avatar-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .profile-dropdown-container {
          position: relative;
        }

        .dropdown-menu {
          position: absolute;
          right: 0;
          top: 48px;
          background-color: var(--color-white);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          box-shadow: var(--shadow-lg);
          width: 200px;
          padding: 8px 0;
          z-index: 101;
          display: flex;
          flex-direction: column;
        }

        .dropdown-user-info {
          padding: 8px 16px;
          font-size: 13px;
        }

        .dropdown-name {
          font-weight: 600;
          color: var(--color-text);
        }

        .dropdown-role {
          color: var(--color-text-secondary);
          font-size: 11px;
          margin-top: 2px;
        }

        .dropdown-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 16px;
          font-size: 14px;
          cursor: pointer;
          color: var(--color-text);
          transition: var(--transition);
        }

        .dropdown-item:hover {
          background-color: var(--color-input);
          color: var(--color-primary);
        }

        .dropdown-item.logout:hover {
          background-color: var(--color-error-light);
          color: var(--color-error);
        }

        hr {
          border: 0;
          border-top: 1px solid var(--color-border);
          margin: 6px 0;
        }

        /* Mobile Header Styling */
        .mobile-header {
          display: none;
          justify-content: space-between;
          align-items: center;
          height: 64px;
          padding: 0 16px;
          background-color: var(--color-primary);
          color: white;
          position: sticky;
          top: 0;
          z-index: 100;
          box-shadow: var(--shadow-md);
        }

        .mobile-header.traveler-bg {
          background-color: #129aa5; /* Darker cyan for traveler mode */
        }

        .mobile-logo {
          font-size: 20px;
          font-weight: 800;
          letter-spacing: 0.5px;
        }

        .mobile-header-right {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .mobile-role-toggle {
          background-color: rgba(255, 255, 255, 0.2);
          border: 1px solid white;
          color: white;
          padding: 6px 12px;
          border-radius: var(--radius-full);
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        @media (max-width: 768px) {
          .desktop-header {
            display: none;
          }
          .mobile-header {
            display: flex;
          }
        }
      `}</style>
    </>
  );
}
