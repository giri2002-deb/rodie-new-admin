import { useEffect } from 'react';
import { CheckCircle, X, XCircle } from 'lucide-react';

interface MessageBoxProps {
  type?: 'success' | 'error';
  message: string | null;
  onClose: () => void;
}

export default function MessageBox({ type = 'success', message, onClose }: MessageBoxProps) {
  useEffect(() => {
    if (!message || !onClose) return undefined;

    const timeoutId = setTimeout(onClose, 3000);
    return () => clearTimeout(timeoutId);
  }, [message, onClose]);

  if (!message) return null;

  const isSuccess = type === 'success';
  const Icon = isSuccess ? CheckCircle : XCircle;

  return (
    <div
      className={`message-box ${isSuccess ? 'message-box-success' : 'message-box-error'}`}
      role="alert"
      aria-live="polite"
    >
      <Icon size={18} aria-hidden="true" />
      <span>{message}</span>
      <button
        type="button"
        className="message-box-close"
        onClick={onClose}
        aria-label="Close message"
      >
        <X size={18} aria-hidden="true" />
      </button>
      <style>{`
        .message-box {
          position: fixed;
          top: 22px;
          right: 22px;
          z-index: 2000;
          display: flex;
          align-items: center;
          gap: 10px;
          width: auto;
          min-height: 50px;
          padding: 12px 16px;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 6px;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.24);
          color: #f5f5f5;
          font-size: 14.5px;
          font-weight: 500;
          animation: message-box-enter 180ms ease-out;
        }

        .message-box-close {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin-left: 8px;
          padding: 4px;
          border: 0;
          background: transparent;
          color: #c7c7c7;
          cursor: pointer;
        }

        .message-box-close:hover {
          color: #ffffff;
        }

        .message-box-success {
          background: #2d2f32;
        }

        .message-box-error {
          background: #2d2f32;
        }

        .message-box-success svg {
          color: #70d59b;
        }

        .message-box-error svg {
          color: #ff8785;
        }

        @keyframes message-box-enter {
          from {
            opacity: 0;
            transform: translateY(-8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 560px) {
          .message-box {
            top: 16px;
            left: 16px;
            width: calc(100vw - 32px);
          }
        }
      `}</style>
    </div>
  );
}
