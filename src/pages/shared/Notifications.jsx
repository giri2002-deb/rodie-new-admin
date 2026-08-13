import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ArrowLeft, BellOff, Inbox, Check, Calendar, ArrowRight } from 'lucide-react';

export default function Notifications() {
  const navigate = useNavigate();
  const { notifications, markNotificationsRead, currentUser } = useApp();

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  // Filter notifications for this user
  const userNotifs = notifications.filter(n => n.userId === currentUser.id);

  const handleMarkRead = () => {
    markNotificationsRead();
  };

  const getIcon = (type) => {
    switch (type) {
      case 'application': return '📦';
      case 'payment': return '💳';
      case 'transit': return '🚚';
      default: return '🔔';
    }
  };

  const handleNotificationClick = (n) => {
    if (n.orderId) {
      if (currentUser.role === 'TRAVELER') {
        navigate(`/traveler/delivery/${n.orderId}`);
      } else {
        navigate(`/orders/${n.orderId}`);
      }
    }
  };

  return (
    <div className="notifications-page" style={{ textAlign: 'left', maxWidth: '600px', margin: '0 auto' }}>
      <div className="wizard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <button className="back-btn-text" onClick={() => navigate(-1)}>
            <ArrowLeft size={18} /> Back
          </button>
          <h2 className="page-title">Notifications</h2>
        </div>
        
        {userNotifs.some(n => !n.read) && (
          <button className="btn btn-secondary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '6px' }} onClick={handleMarkRead}>
            <Check size={14} /> Mark Read
          </button>
        )}
      </div>

      <div className="notifications-list">
        {userNotifs.length === 0 ? (
          <div className="empty-state card text-center" style={{ padding: '60px 24px' }}>
            <BellOff size={48} className="text-muted" style={{ margin: '0 auto 12px' }} />
            <h3>All caught up!</h3>
            <p className="text-muted" style={{ margin: '8px 0 0' }}>
              You don't have any notifications at the moment.
            </p>
          </div>
        ) : (
          <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
            {userNotifs.map(n => (
              <div
                key={n.id}
                className={`notif-item ${!n.read ? 'unread' : ''}`}
                onClick={() => handleNotificationClick(n)}
              >
                <div className="notif-left">
                  {!n.read && <span className="unread-dot"></span>}
                  <span className="notif-bubble-icon">{getIcon(n.type)}</span>
                  <div>
                    <div className="notif-title font-semibold">{n.title}</div>
                    <div className="notif-text text-muted" style={{ fontSize: '13.5px', marginTop: '2px' }}>{n.text}</div>
                    <div className="notif-time text-muted" style={{ fontSize: '11px', marginTop: '6px' }}>{n.time}</div>
                  </div>
                </div>
                {n.orderId && <ArrowRight size={16} className="notif-arrow text-muted" />}
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        .notifications-page {
          text-align: left;
        }

        .notif-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 20px;
          border-bottom: 1px solid var(--color-border);
          cursor: pointer;
          transition: var(--transition);
          position: relative;
        }

        .notif-item:last-child {
          border-bottom: none;
        }

        .notif-item:hover {
          background-color: var(--color-input);
        }

        .notif-item.unread {
          background-color: var(--color-primary-light);
        }

        .notif-item.unread:hover {
          background-color: rgba(24, 191, 203, 0.25);
        }

        .unread-dot {
          position: absolute;
          left: 6px;
          top: 50%;
          transform: translateY(-50%);
          width: 8px;
          height: 8px;
          background-color: var(--color-primary);
          border-radius: 50%;
        }

        .notif-left {
          display: flex;
          align-items: flex-start;
          gap: 16px;
        }

        .notif-bubble-icon {
          font-size: 20px;
          background-color: var(--color-input);
          padding: 6px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .unread .notif-bubble-icon {
          background-color: var(--color-white);
        }

        .notif-title {
          font-size: 14.5px;
          color: var(--color-text);
        }

        .notif-arrow {
          opacity: 0.7;
          transition: var(--transition);
        }

        .notif-item:hover .notif-arrow {
          transform: translateX(4px);
          color: var(--color-primary);
        }
      `}</style>
    </div>
  );
}
