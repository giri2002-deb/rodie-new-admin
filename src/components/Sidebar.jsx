import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  MapPin,
  Search,
  Users,
  CreditCard,
  Bell,
  User,
  Settings,
  HelpCircle,
  LogOut,
  ArrowLeftRight,
  ClipboardList
} from 'lucide-react';

export default function Sidebar() {
  const { currentRole, currentUser, switchRole, notifications, logout } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  if (!currentUser) return null;

  const isActive = (path) => {
    if (path === '/orders' && location.pathname.startsWith('/orders')) return true;
    return location.pathname === path;
  };

  const handleRoleToggle = () => {
    if (currentRole === 'SENDER') {
      switchRole('TRAVELER');
      navigate('/traveler');
    } else if (currentRole === 'TRAVELER') {
      switchRole('SENDER');
      navigate('/dashboard');
    } else {
      switchRole('SENDER');
      navigate('/dashboard');
    }
  };

  const unreadCount = notifications.filter(n => n.userId === currentUser.id && !n.read).length;

  const renderNavItems = () => {
    if (currentRole === 'ADMIN') {
      return (
        <>
          <div className="sidebar-section-title">Admin Management</div>
          <div className={`sidebar-item ${isActive('/admin') ? 'active' : ''}`} onClick={() => navigate('/admin')}>
            <LayoutDashboard size={18} /> <span>Dashboard</span>
          </div>
          <div className={`sidebar-item ${isActive('/admin/users') ? 'active' : ''}`} onClick={() => navigate('/admin/users')}>
            <Users size={18} /> <span>Users CRUD</span>
          </div>
          <div className={`sidebar-item ${isActive('/admin/travelers') ? 'active' : ''}`} onClick={() => navigate('/admin/travelers')}>
            <ClipboardList size={18} /> <span>Travelers Verification</span>
          </div>
          <div className={`sidebar-item ${isActive('/admin/orders') ? 'active' : ''}`} onClick={() => navigate('/admin/orders')}>
            <Package size={18} /> <span>Orders Panel</span>
          </div>
          <div className={`sidebar-item ${isActive('/admin/applications') ? 'active' : ''}`} onClick={() => navigate('/admin/applications')}>
            <ClipboardList size={18} /> <span>Applications Bids</span>
          </div>
          <div className={`sidebar-item ${isActive('/admin/deliveries') ? 'active' : ''}`} onClick={() => navigate('/admin/deliveries')}>
            <MapPin size={18} /> <span>Active Deliveries Map</span>
          </div>
          <div className={`sidebar-item ${isActive('/admin/payments') ? 'active' : ''}`} onClick={() => navigate('/admin/payments')}>
            <CreditCard size={18} /> <span>Payments Ledger</span>
          </div>
        </>
      );
    }

    if (currentRole === 'TRAVELER') {
      return (
        <>
          <div className="sidebar-section-title">Traveler Actions</div>
          <div className={`sidebar-item ${isActive('/traveler') ? 'active' : ''}`} onClick={() => navigate('/traveler')}>
            <LayoutDashboard size={18} /> <span>Dashboard</span>
          </div>
          <div className={`sidebar-item ${isActive('/traveler/deliveries') ? 'active' : ''}`} onClick={() => navigate('/traveler/deliveries')}>
            <Package size={18} /> <span>My Deliveries</span>
          </div>
          <div className={`sidebar-item ${isActive('/traveler/post-route') ? 'active' : ''}`} onClick={() => navigate('/traveler/post-route')}>
            <PlusCircle size={18} /> <span>Post My Route</span>
          </div>
          <div className={`sidebar-item ${isActive('/traveler/packages') ? 'active' : ''}`} onClick={() => navigate('/traveler/packages')}>
            <Search size={18} /> <span>Find Packages</span>
          </div>
        </>
      );
    }

    // Default SENDER Navigation
    return (
      <>
        <div className="sidebar-section-title">Sender Actions</div>
        <div className={`sidebar-item ${isActive('/dashboard') ? 'active' : ''}`} onClick={() => navigate('/dashboard')}>
          <LayoutDashboard size={18} /> <span>Dashboard</span>
        </div>
        <div className={`sidebar-item ${isActive('/orders') ? 'active' : ''}`} onClick={() => navigate('/orders')}>
          <Package size={18} /> <span>My Orders</span>
        </div>
        <div className={`sidebar-item ${isActive('/send-package') ? 'active' : ''}`} onClick={() => navigate('/send-package')}>
          <PlusCircle size={18} /> <span>Send a Package</span>
        </div>
        <div className={`sidebar-item ${isActive('/traveler/packages') ? 'active' : ''}`} onClick={() => navigate('/traveler/packages')}>
          <Search size={18} /> <span>Find Travelers</span>
        </div>
      </>
    );
  };

  return (
    <aside className="app-sidebar">
      <div className="sidebar-header">
        <span className="sidebar-logo" onClick={() => navigate('/')}>ROADIE</span>
      </div>

      <nav className="sidebar-menu">
        {renderNavItems()}

        <hr className="sidebar-divider" />

        {currentUser.role !== 'ADMIN' && (
          <div className="sidebar-item role-toggle-item" onClick={handleRoleToggle}>
            <ArrowLeftRight size={18} />
            <span>{currentRole === 'SENDER' ? 'Switch to Traveler' : 'Switch to Sender'}</span>
          </div>
        )}

        <hr className="sidebar-divider" />

        <div className="sidebar-section-title">Settings & Account</div>
        <div className={`sidebar-item ${isActive('/notifications') ? 'active' : ''}`} onClick={() => navigate('/notifications')}>
          <Bell size={18} />
          <span>Notifications</span>
          {unreadCount > 0 && <span className="sidebar-badge">{unreadCount}</span>}
        </div>
        <div className={`sidebar-item ${isActive('/profile') ? 'active' : ''}`} onClick={() => navigate('/profile')}>
          <User size={18} />
          <span>Profile</span>
        </div>
        <div className={`sidebar-item ${isActive('/settings') ? 'active' : ''}`} onClick={() => navigate('/settings')}>
          <Settings size={18} />
          <span>Settings</span>
        </div>
        <div className={`sidebar-item ${isActive('/support') ? 'active' : ''}`} onClick={() => navigate('/settings?tab=help')}>
          <HelpCircle size={18} />
          <span>Help & Support</span>
        </div>

        <div className="sidebar-item logout-item" onClick={() => { logout(); navigate('/'); }}>
          <LogOut size={18} />
          <span>Logout</span>
        </div>
      </nav>

      <style>{`
        .app-sidebar {
          width: var(--sidebar-width);
          background-color: var(--color-white);
          border-right: 1px solid var(--color-border);
          display: flex;
          flex-direction: column;
          height: 100vh;
          position: sticky;
          top: 0;
          z-index: 90;
          flex-shrink: 0;
        }

        .sidebar-header {
          height: var(--header-height);
          display: flex;
          align-items: center;
          padding: 0 24px;
          border-bottom: 1px solid var(--color-border);
        }

        .sidebar-logo {
          font-size: 24px;
          font-weight: 800;
          color: var(--color-primary);
          cursor: pointer;
        }

        .sidebar-menu {
          flex: 1;
          padding: 20px 16px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .sidebar-section-title {
          font-size: 11px;
          font-weight: 700;
          color: var(--color-text-secondary);
          text-transform: uppercase;
          letter-spacing: 1px;
          padding: 12px 12px 6px;
        }

        .sidebar-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 12px;
          border-radius: var(--radius-sm);
          color: var(--color-text);
          font-size: 14.5px;
          font-weight: 500;
          cursor: pointer;
          transition: var(--transition);
        }

        .sidebar-item:hover {
          background-color: var(--color-input);
          color: var(--color-primary);
        }

        .sidebar-item.active {
          background-color: var(--color-primary);
          color: white;
        }

        .sidebar-item.active:hover {
          color: white;
        }

        .sidebar-badge {
          margin-left: auto;
          background-color: var(--color-error);
          color: white;
          font-size: 11px;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: var(--radius-full);
        }

        .sidebar-divider {
          border: 0;
          border-top: 1px solid var(--color-border);
          margin: 12px 0;
        }

        .role-toggle-item {
          color: var(--color-primary);
          background-color: var(--color-primary-light);
          font-weight: 600;
        }

        .role-toggle-item:hover {
          background-color: var(--color-primary);
          color: white;
        }

        .logout-item {
          margin-top: auto;
          color: var(--color-error);
        }

        .logout-item:hover {
          background-color: var(--color-error-light);
          color: var(--color-error);
        }

        @media (max-width: 1024px) {
          .app-sidebar {
            display: none;
          }
        }
      `}</style>
    </aside>
  );
}
