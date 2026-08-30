import React, { useEffect, useState } from 'react';
import { Compass, AlertCircle } from 'lucide-react';

interface MapPlaceholderProps {
  pickupCity?: string;
  deliveryCity?: string;
  deliveryStatus?: string;
  hasError?: boolean;
}

export default function MapPlaceholder({ 
  pickupCity = 'Salem', 
  deliveryCity = 'Chennai', 
  deliveryStatus = 'Order Confirmed', 
  hasError = false 
}: MapPlaceholderProps) {
  const [truckProgress, setTruckProgress] = useState(0.1); // 0 to 1
  const [isError, setIsError] = useState(hasError);

  useEffect(() => {
    // Map status to progress along the path
    switch (deliveryStatus) {
      case 'CREATED':
      case 'AVAILABLE':
      case 'ASSIGNED':
        setTruckProgress(0.15);
        break;
      case 'PICKED_UP':
        setTruckProgress(0.4);
        break;
      case 'IN_TRANSIT':
        setTruckProgress(0.7);
        break;
      case 'OTP_VERIFIED':
        setTruckProgress(0.9);
        break;
      case 'COMPLETED':
        setTruckProgress(1.0);
        break;
      default:
        setTruckProgress(0.1);
    }
  }, [deliveryStatus]);

  if (isError) {
    return (
      <div className="map-error-container">
        <AlertCircle size={48} className="map-error-icon" />
        <h4 className="card-title">Unable to load the map</h4>
        <p className="text-muted" style={{ margin: '8px 0 16px' }}>
          Please check your connection. You can continue by entering the address manually.
        </p>
        <button className="btn btn-primary btn-sm" onClick={() => setIsError(false)}>
          Try Again
        </button>
      </div>
    );
  }

  // Calculate truck coordinates along a curved path
  // SVG size is 500x300
  // Curve: start (80, 200), control1 (200, 80), control2 (300, 220), end (420, 100)
  const getCoordinatesAtProgress = (t: number) => {
    const p0 = { x: 80, y: 200 };
    const p1 = { x: 200, y: 60 };
    const p2 = { x: 300, y: 240 };
    const p3 = { x: 420, y: 100 };

    // Bezier curve formula
    const x = Math.pow(1 - t, 3) * p0.x +
              3 * Math.pow(1 - t, 2) * t * p1.x +
              3 * (1 - t) * Math.pow(t, 2) * p2.x +
              Math.pow(t, 3) * p3.x;
              
    const y = Math.pow(1 - t, 3) * p0.y +
              3 * Math.pow(1 - t, 2) * t * p1.y +
              3 * (1 - t) * Math.pow(t, 2) * p2.y +
              Math.pow(t, 3) * p3.y;

    return { x, y };
  };

  const truckPos = getCoordinatesAtProgress(truckProgress);

  return (
    <div className="map-wrapper">
      {/* Map Control Actions overlay */}
      <div className="map-badge-overlay tracking-indicator">
        <Compass size={14} className="spin-slow" />
        <span>GPS Tracking Live</span>
      </div>

      <div className="map-badge-overlay route-indicator">
        <span>{pickupCity} ➔ {deliveryCity}</span>
      </div>

      <svg viewBox="0 0 500 300" className="map-svg">
        {/* Background land/grid patterns */}
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="var(--color-border)" strokeWidth="0.5" opacity="0.4" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="var(--color-bg)" />
        <rect width="100%" height="100%" fill="url(#grid)" />

        {/* Abstract terrain outlines for premium aesthetic */}
        <path d="M 0 50 Q 150 120 300 40 T 500 120 L 500 300 L 0 300 Z" fill="rgba(24, 191, 203, 0.03)" />
        <path d="M 0 150 Q 120 200 280 140 T 500 200 L 500 300 L 0 300 Z" fill="rgba(24, 191, 203, 0.02)" />

        {/* Route Path (Bezier) */}
        <path
          id="routePath"
          d="M 80 200 C 200 60, 300 240, 420 100"
          fill="none"
          stroke="var(--color-border)"
          strokeWidth="4"
          strokeLinecap="round"
        />

        <path
          d="M 80 200 C 200 60, 300 240, 420 100"
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray="6, 6"
          className="animated-dash"
        />

        {/* Active Route Progress (Drawn dynamically) */}
        {truckProgress > 0 && (
          <path
            d={`M 80 200 C 200 60, 300 240, 420 100`}
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="500"
            strokeDashoffset={500 - (500 * truckProgress)}
            style={{ transition: 'stroke-dashoffset 0.8s ease' }}
          />
        )}

        {/* Pickup Pin */}
        <g transform="translate(80, 200)" className="map-marker">
          <circle r="12" fill="var(--color-primary-light)" />
          <circle r="6" fill="var(--color-primary)" />
          <foreignObject x="-30" y="-38" width="60" height="20">
            <div className="map-pin-label">PICKUP</div>
          </foreignObject>
        </g>

        {/* Destination Pin */}
        <g transform="translate(420, 100)" className="map-marker">
          <circle r="12" fill="rgba(32, 178, 107, 0.2)" />
          <circle r="6" fill="var(--color-success)" />
          <foreignObject x="-40" y="-38" width="80" height="20">
            <div className="map-pin-label success">DESTINATION</div>
          </foreignObject>
        </g>

        {/* Moving Delivery Truck */}
        {truckProgress < 1.0 && (
          <g 
            transform={`translate(${truckPos.x}, ${truckPos.y})`} 
            style={{ transition: 'transform 0.8s cubic-bezier(0.4, 0, 0.2, 1)' }}
          >
            <circle r="16" fill="var(--color-primary)" className="truck-pulse" />
            <foreignObject x="-10" y="-10" width="20" height="20">
              <div style={{ color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                🚚
              </div>
            </foreignObject>
          </g>
        )}

        {/* Delivered success pin overlay */}
        {truckProgress === 1.0 && (
          <g transform="translate(420, 100)">
            <circle r="20" fill="var(--color-success)" opacity="0.3" className="truck-pulse" />
          </g>
        )}
      </svg>

      <style>{`
        .map-wrapper {
          position: relative;
          width: 100%;
          background-color: var(--color-white);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          overflow: hidden;
          aspect-ratio: 5/3;
        }

        .map-svg {
          width: 100%;
          height: 100%;
          display: block;
        }

        .map-badge-overlay {
          position: absolute;
          z-index: 10;
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(4px);
          padding: 6px 12px;
          border-radius: var(--radius-full);
          font-size: 11px;
          font-weight: 600;
          box-shadow: var(--shadow-sm);
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .dark .map-badge-overlay {
          background: rgba(30, 31, 34, 0.85);
          color: var(--color-white);
        }

        .tracking-indicator {
          top: 12px;
          left: 12px;
          color: var(--color-primary);
          border: 1px solid var(--color-primary-light);
        }

        .route-indicator {
          top: 12px;
          right: 12px;
          color: var(--color-text);
          border: 1px solid var(--color-border);
        }

        .spin-slow {
          animation: spin 6s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .animated-dash {
          animation: dash 12s linear infinite;
        }

        @keyframes dash {
          to {
            stroke-dashoffset: -100;
          }
        }

        .map-pin-label {
          background-color: var(--color-primary);
          color: white;
          font-size: 8px;
          font-weight: 700;
          padding: 2px 4px;
          border-radius: var(--radius-sm);
          text-align: center;
          box-shadow: var(--shadow-sm);
        }

        .map-pin-label.success {
          background-color: var(--color-success);
        }

        .truck-pulse {
          animation: pulse-truck 1.5s infinite;
        }

        @keyframes pulse-truck {
          0% { box-shadow: 0 0 0 0 rgba(24, 191, 203, 0.5); }
          70% { box-shadow: 0 0 0 10px rgba(24, 191, 203, 0); }
          100% { box-shadow: 0 0 0 0 rgba(24, 191, 203, 0); }
        }

        .map-error-container {
          width: 100%;
          aspect-ratio: 5/3;
          background-color: var(--color-white);
          border: 1px dashed var(--color-error);
          border-radius: var(--radius-md);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 24px;
          text-align: center;
        }

        .map-error-icon {
          color: var(--color-error);
          margin-bottom: 12px;
        }
      `}</style>
    </div>
  );
}
