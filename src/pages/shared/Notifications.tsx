import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ArrowLeft, BellOff, Check, ArrowRight } from 'lucide-react';
import { notificationApi } from '../../api/notificationApi';

export default function Notifications() {
  const navigate = useNavigate();
  const { notifications, currentUser, loadInitialData, currentRole } = useApp();

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  const handleMarkRead = async () => {
    try {
      await notificationApi.markAllRead();
      await loadInitialData();
    } catch (err) {
      console.error("Failed to mark all as read", err);
    }
  };

  const getIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'traveler_applied':
      case 'traveler_accepted':
      case 'traveler_rejected':
        return '📦';
      case 'payment_completed':
        return '💳';
      case 'parcel_picked_up':
      case 'delivery_started':
      case 'delivery_completed':
        return '🚚';
      default:
        return '🔔';
    }
  };

  const handleNotificationClick = (n: any) => {
    // If the notification title contains parcel IDs, we could navigate, or we can just view
    // Since notifications are read-only alerts, clicking them can navigate to my orders / deliveries dashboard
    if (currentRole === 'TRAVELER') {
      navigate('/traveler/deliveries');
    } else {
      navigate('/orders');
    }
  };

  return (
    <div className="notifications-page" style={{ textAlign: 'left', maxWidth: '100%', margin: '0 auto' }}>
      <div className="wizard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <button className="back-btn-text" onClick={() => navigate(-1)}>
            <ArrowLeft size={18} /> Back
          </button>
          <h2 className="page-title">Notifications</h2>
        </div>
        
        {notifications.some(n => n.status === 'UNREAD') && (
          <button className="btn btn-secondary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '6px' }} onClick={handleMarkRead}>
            <Check size={14} /> Mark All Read
          </button>
        )}
      </div>

      <div className="notifications-list">
        {notifications.length === 0 ? (
          <div className="empty-state card text-center" style={{ padding: '60px 24px' }}>
            <BellOff size={48} className="text-muted" style={{ margin: '0 auto 12px' }} />
            <h3>All caught up!</h3>
            <p className="text-muted" style={{ margin: '8px 0 0' }}>
              You don't have any notifications at the moment.
            </p>
          </div>
        ) : (
          <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
            {notifications.map(n => (
              <div
                key={n.id}
                className={`notif-item ${n.status === 'UNREAD' ? 'unread' : ''}`}
                onClick={() => handleNotificationClick(n)}
              >
                <div className="notif-left">
                  {n.status === 'UNREAD' && <span className="unread-dot"></span>}
                  <span className="notif-bubble-icon">{getIcon(n.type)}</span>
                  <div>
                    <div className="notif-title font-semibold">{n.title}</div>
                    <div className="notif-text text-muted" style={{ fontSize: '13.5px', marginTop: '2px' }}>{n.message}</div>
                    <div className="notif-time text-muted" style={{ fontSize: '11px', marginTop: '6px' }}>{n.createdAt}</div>
                  </div>
                </div>
                <ArrowRight size={16} className="notif-arrow text-muted" />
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
