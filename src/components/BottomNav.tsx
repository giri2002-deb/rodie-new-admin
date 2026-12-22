import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Home, Package, MessageSquare, User, Navigation } from 'lucide-react';

export default function BottomNav() {
  const { currentRole, currentUser } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  if (!currentUser || currentRole === 'ADMIN' || currentRole === 'SUPER_ADMIN') return null;

  const isActive = (path: string) => {
    if (path === '/orders' && location.pathname.startsWith('/orders')) return true;
    return location.pathname === path;
  };

  const handleCenterAction = () => {
    if (currentRole === 'SENDER') {
      navigate('/send-package');
    } else {
      navigate('/traveler/post-route');
    }
  };

  const getDashboardPath = () => {
    return currentRole === 'TRAVELER' ? '/traveler' : '/dashboard';
  };

  return (
    <div className="mobile-bottom-nav">
      <div className={`nav-tab-item ${isActive('/dashboard') || isActive('/traveler') ? 'active' : ''}`} onClick={() => navigate(getDashboardPath())}>
        <Home size={20} />
        <span>Home</span>
      </div>

      <div className={`nav-tab-item ${isActive('/orders') ? 'active' : ''}`} onClick={() => navigate('/orders')}>
        <Package size={20} />
        <span>Orders</span>
      </div>

      <div className="center-action-wrapper">
        <button className="floating-center-btn" onClick={handleCenterAction}>
          <Navigation size={22} className="navigation-icon-rotate" />
        </button>
        <span className="floating-btn-label">{currentRole === 'SENDER' ? 'Send' : 'Post Route'}</span>
      </div>

      <div className={`nav-tab-item ${isActive('/messages') ? 'active' : ''}`} onClick={() => navigate('/messages')}>
        <MessageSquare size={20} />
        <span>Messages</span>
      </div>

      <div className={`nav-tab-item ${isActive('/profile') ? 'active' : ''}`} onClick={() => navigate('/profile')}>
        <User size={20} />
        <span>Profile</span>
      </div>

      <style>{`
        .mobile-bottom-nav {
          display: none;
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          height: var(--bottom-nav-height);
          background-color: var(--color-white);
          border-top: 1px solid var(--color-border);
          box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.08);
          z-index: 100;
          justify-content: space-around;
          align-items: center;
          padding: 0 10px;
        }

        .nav-tab-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 4px;
          color: var(--color-text-secondary);
          font-size: 11px;
          font-weight: 500;
          cursor: pointer;
          flex: 1;
          height: 100%;
          transition: var(--transition);
        }

        .nav-tab-item:hover, .nav-tab-item.active {
          color: var(--color-primary);
        }

        .center-action-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          position: relative;
          top: -12px;
          flex: 1;
        }

        .floating-center-btn {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          background-color: var(--color-primary);
          color: white;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 10px rgba(24, 191, 203, 0.4);
          cursor: pointer;
          transition: var(--transition);
        }

        .floating-center-btn:hover {
          transform: scale(1.05);
          background-color: var(--color-primary-hover);
        }

        .navigation-icon-rotate {
          transform: rotate(45deg);
        }

        .floating-btn-label {
          font-size: 10px;
          font-weight: 600;
          color: var(--color-text-secondary);
          margin-top: 4px;
        }

        @media (max-width: 768px) {
          .mobile-bottom-nav {
            display: flex;
          }
        }
      `}</style>
    </div>
  );
}
