import React, { useState, useEffect } from 'react';
import { RotateCw, ZoomIn, Sun, Sliders, Check, X, RefreshCw } from 'lucide-react';

interface ImageEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageSrc: string;
  onSave: (dataUrl: string) => void;
}

export default function ImageEditorModal({ isOpen, onClose, imageSrc, onSave }: ImageEditorModalProps) {
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [grayscale, setGrayscale] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (isOpen) {
      // Reset controls on open
      setBrightness(100);
      setContrast(100);
      setSaturation(100);
      setGrayscale(0);
      setRotation(0);
      setZoom(1);
    }
  }, [isOpen, imageSrc]);

  if (!isOpen) return null;

  const handleRotate = () => {
    setRotation(prev => (prev + 90) % 360);
  };

  const handleReset = () => {
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setGrayscale(0);
    setRotation(0);
    setZoom(1);
  };

  const handleSave = () => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageSrc;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        onSave(imageSrc);
        onClose();
        return;
      }

      const isRotated = (rotation / 90) % 2 !== 0;
      const width = img.naturalWidth || img.width || 300;
      const height = img.naturalHeight || img.height || 300;

      canvas.width = isRotated ? height : width;
      canvas.height = isRotated ? width : height;

      // Apply CSS-like filter parameters to the canvas context
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) grayscale(${grayscale}%)`;

      // Draw with transformations
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(zoom, zoom);
      ctx.drawImage(img, -width / 2, -height / 2, width, height);

      try {
        const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
        onSave(dataUrl);
        onClose();
      } catch (err) {
        console.warn('Canvas export failed due to security context (CORS). Saving source image directly.', err);
        onSave(imageSrc);
        onClose();
      }
    };
    img.onerror = () => {
      onSave(imageSrc);
      onClose();
    };
  };

  return (
    <div className="image-editor-backdrop">
      <div className="image-editor-container card">
        <div className="image-editor-header">
          <h3>Edit & Modify Photo</h3>
          <button className="close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="image-editor-body">
          {/* Preview Window */}
          <div className="preview-window">
            <div className="preview-canvas-wrapper" style={{ overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <img
                src={imageSrc}
                alt="Editing source"
                style={{
                  filter: `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) grayscale(${grayscale}%)`,
                  transform: `rotate(${rotation}deg) scale(${zoom})`,
                  transition: 'filter 0.15s ease, transform 0.2s ease',
                  maxWidth: '100%',
                  maxHeight: '100%',
                  objectFit: 'contain',
                }}
              />
            </div>
          </div>

          {/* Editor Sidebar / Sliders */}
          <div className="editor-controls">
            <div className="control-section-title">
              <Sun size={14} /> Brightness & Contrast
            </div>
            
            <div className="slider-group">
              <label>Brightness: {brightness}%</label>
              <input
                type="range"
                min="50"
                max="175"
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
              />
            </div>

            <div className="slider-group">
              <label>Contrast: {contrast}%</label>
              <input
                type="range"
                min="50"
                max="175"
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
              />
            </div>

            <div className="control-section-title">
              <Sliders size={14} /> Saturation & Filters
            </div>

            <div className="slider-group">
              <label>Saturation: {saturation}%</label>
              <input
                type="range"
                min="0"
                max="200"
                value={saturation}
                onChange={(e) => setSaturation(Number(e.target.value))}
              />
            </div>

            <div className="slider-group">
              <label>Grayscale Filter: {grayscale}%</label>
              <input
                type="range"
                min="0"
                max="100"
                value={grayscale}
                onChange={(e) => setGrayscale(Number(e.target.value))}
              />
            </div>

            <div className="control-section-title">
              <ZoomIn size={14} /> Rotation & Zoom
            </div>

            <div className="slider-group">
              <label>Zoom Scale: {zoom.toFixed(1)}x</label>
              <input
                type="range"
                min="1"
                max="2.5"
                step="0.1"
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
              />
            </div>

            <div className="quick-actions">
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleRotate} title="Rotate 90°">
                <RotateCw size={14} /> Rotate 90°
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleReset} title="Reset sliders">
                <RefreshCw size={14} /> Reset All
              </button>
            </div>
          </div>
        </div>

        <div className="image-editor-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary" onClick={handleSave}>
            <Check size={16} /> Apply & Save
          </button>
        </div>
      </div>

      <style>{`
        .image-editor-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1100;
          padding: 16px;
        }

        .image-editor-container {
          background-color: var(--color-white);
          width: 100%;
          max-width: 680px;
          border-radius: var(--radius-lg);
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 16px;
          box-shadow: var(--shadow-lg);
        }

        .image-editor-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid var(--color-border);
          padding-bottom: 12px;
        }

        .image-editor-header h3 {
          font-weight: 700;
          font-size: 18px;
        }

        .close-btn {
          border: none;
          background: none;
          cursor: pointer;
          color: var(--color-text-secondary);
        }

        .image-editor-body {
          display: grid;
          grid-template-columns: 1.2fr 1fr;
          gap: 20px;
          min-height: 320px;
        }

        .preview-window {
          background-color: #efefef;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          padding: 12px;
          min-height: 240px;
          border: 1px solid var(--color-border);
        }

        .preview-canvas-wrapper {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          max-width: 280px;
          max-height: 280px;
        }

        .editor-controls {
          display: flex;
          flex-direction: column;
          gap: 14px;
          text-align: left;
        }

        .control-section-title {
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: var(--color-primary);
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 4px;
        }

        .slider-group {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .slider-group label {
          font-size: 12.5px;
          font-weight: 500;
        }

        .slider-group input[type="range"] {
          width: 100%;
          accent-color: var(--color-primary);
        }

        .quick-actions {
          display: flex;
          gap: 8px;
          margin-top: 6px;
        }

        .image-editor-footer {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          border-top: 1px solid var(--color-border);
          padding-top: 16px;
        }

        @media (max-width: 768px) {
          .image-editor-body {
            grid-template-columns: 1fr;
            gap: 16px;
          }
          .image-editor-container {
            max-height: 90vh;
            overflow-y: auto;
            padding: 16px;
          }
          .preview-window {
            min-height: 180px;
          }
        }
      `}</style>
    </div>
  );
}
