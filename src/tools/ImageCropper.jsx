import React, { useState, useRef, useCallback } from 'react';
import ToolPage from '../components/ToolPage';

const ImageCropper = () => {
  const [image, setImage] = useState(null);
  const [imgEl, setImgEl] = useState(null);
  const [crop, setCrop] = useState({ x: 50, y: 50, w: 200, h: 200 });
  const [dragging, setDragging] = useState(null);
  const [aspect, setAspect] = useState('free');
  const [quality, setQuality] = useState(92);
  const [format, setFormat] = useState('png');
  const containerRef = useRef(null);
  const [downloaded, setDownloaded] = useState(false);

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        setImgEl(img);
        setImage(ev.target.result);
        setCrop({ x: 20, y: 20, w: Math.min(300, img.width - 40), h: Math.min(300, img.height - 40) });
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const aspectRatios = [
    { label: 'Free', value: 'free' },
    { label: '1:1', value: '1:1' },
    { label: '4:3', value: '4:3' },
    { label: '16:9', value: '16:9' },
    { label: '3:2', value: '3:2' },
    { label: '2:3', value: '2:3' },
  ];

  const handleMouseDown = (e, type) => {
    e.preventDefault();
    const rect = containerRef.current.getBoundingClientRect();
    const startX = e.clientX - rect.left;
    const startY = e.clientY - rect.top;
    const startCrop = { ...crop };

    const handleMouseMove = (ev) => {
      const dx = ev.clientX - rect.left - startX;
      const dy = ev.clientY - rect.top - startY;
      
      setCrop(prev => {
        let newCrop = { ...prev };
        if (type === 'move') {
          newCrop.x = Math.max(0, startCrop.x + dx);
          newCrop.y = Math.max(0, startCrop.y + dy);
        } else {
          newCrop.w = Math.max(20, startCrop.w + dx);
          newCrop.h = Math.max(20, startCrop.h + dy);
          if (aspect !== 'free') {
            const [aw, ah] = aspect.split(':').map(Number);
            newCrop.h = newCrop.w * (ah / aw);
          }
        }
        return newCrop;
      });
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const doCrop = () => {
    if (!imgEl) return;
    const canvas = document.createElement('canvas');
    const container = containerRef.current;
    if (!container) return;
    
    const displayWidth = container.offsetWidth;
    const displayHeight = container.offsetHeight;
    const scaleX = imgEl.naturalWidth / displayWidth;
    const scaleY = imgEl.naturalHeight / displayHeight;

    canvas.width = crop.w * scaleX;
    canvas.height = crop.h * scaleY;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(imgEl, crop.x * scaleX, crop.y * scaleY, crop.w * scaleX, crop.h * scaleY, 0, 0, canvas.width, canvas.height);

    const mimeType = format === 'jpeg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';
    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cropped.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 2000);
    }, mimeType, quality / 100);
  };

  return (
    <ToolPage title="Image Cropper" description="Crop images with aspect ratio presets, quality control, and multi-format export." icon="✂️" color="#ef4444">
      {!image ? (
        <div className="pro-panel">
          <div style={{ padding: 40, textAlign: 'center' }}>
            <div style={{ fontSize: '4rem', marginBottom: 16 }}>✂️</div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>Drop an image or click to upload</p>
            <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
              📁 Choose Image
              <input type="file" accept="image/*" onChange={handleFile} style={{ display: 'none' }} />
            </label>
          </div>
        </div>
      ) : (
        <>
          <div className="pro-toolbar" style={{ marginBottom: 16 }}>
            <div className="pro-toolbar-left" style={{ gap: 8, flexWrap: 'wrap' }}>
              <div className="pro-btn-group">
                {aspectRatios.map(a => (
                  <button key={a.value} className={`pro-seg-btn ${aspect === a.value ? 'active' : ''}`} onClick={() => setAspect(a.value)}>{a.label}</button>
                ))}
              </div>
              <div className="pro-btn-group">
                {['png', 'jpeg', 'webp'].map(f => (
                  <button key={f} className={`pro-seg-btn ${format === f ? 'active' : ''}`} onClick={() => setFormat(f)} style={{ textTransform: 'uppercase' }}>{f}</button>
                ))}
              </div>
            </div>
            <div className="pro-toolbar-right">
              <label className="btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                🔄 New Image
                <input type="file" accept="image/*" onChange={handleFile} style={{ display: 'none' }} />
              </label>
              <button className="btn btn-primary btn-sm" onClick={doCrop}>{downloaded ? '✅' : '📥'} Crop & Download</button>
            </div>
          </div>

          {format === 'jpeg' && (
            <div className="pw-slider-section" style={{ marginBottom: 16 }}>
              <div className="pw-slider-header"><span className="pw-slider-label">🎨 Quality</span><span className="pw-slider-value">{quality}%</span></div>
              <input type="range" min={10} max={100} value={quality} onChange={e => setQuality(+e.target.value)} className="pw-range" />
            </div>
          )}

          <div ref={containerRef} style={{ position: 'relative', display: 'inline-block', maxWidth: '100%', borderRadius: 12, overflow: 'hidden', border: '2px solid var(--border-color)' }}>
            <img src={image} style={{ display: 'block', maxWidth: '100%', maxHeight: 500 }} alt="source" />
            {/* Overlay */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, pointerEvents: 'none' }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: crop.y, background: 'rgba(0,0,0,0.5)' }} />
              <div style={{ position: 'absolute', top: crop.y, left: 0, width: crop.x, height: crop.h, background: 'rgba(0,0,0,0.5)' }} />
              <div style={{ position: 'absolute', top: crop.y, left: crop.x + crop.w, right: 0, height: crop.h, background: 'rgba(0,0,0,0.5)' }} />
              <div style={{ position: 'absolute', top: crop.y + crop.h, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)' }} />
            </div>
            {/* Crop area */}
            <div
              onMouseDown={e => handleMouseDown(e, 'move')}
              style={{
                position: 'absolute', left: crop.x, top: crop.y, width: crop.w, height: crop.h,
                border: '2px solid #fff', cursor: 'move',
                boxShadow: '0 0 0 9999px rgba(0,0,0,0)',
              }}
            >
              {/* Resize handle */}
              <div
                onMouseDown={e => { e.stopPropagation(); handleMouseDown(e, 'resize'); }}
                style={{ position: 'absolute', right: -6, bottom: -6, width: 14, height: 14, background: '#fff', borderRadius: 3, cursor: 'nwse-resize', border: '2px solid var(--accent-primary)' }}
              />
              {/* Grid lines */}
              <div style={{ position: 'absolute', left: '33%', top: 0, bottom: 0, width: 1, background: 'rgba(255,255,255,0.3)' }} />
              <div style={{ position: 'absolute', left: '66%', top: 0, bottom: 0, width: 1, background: 'rgba(255,255,255,0.3)' }} />
              <div style={{ position: 'absolute', top: '33%', left: 0, right: 0, height: 1, background: 'rgba(255,255,255,0.3)' }} />
              <div style={{ position: 'absolute', top: '66%', left: 0, right: 0, height: 1, background: 'rgba(255,255,255,0.3)' }} />
            </div>
          </div>

          <div className="pro-stats-row" style={{ marginTop: 12 }}>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">📐</span><div><span className="pro-stat-val">{Math.round(crop.w)}×{Math.round(crop.h)}</span><span className="pro-stat-key">Crop Size</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">🖼️</span><div><span className="pro-stat-val">{imgEl?.naturalWidth}×{imgEl?.naturalHeight}</span><span className="pro-stat-key">Original</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">🎯</span><div><span className="pro-stat-val">{aspect}</span><span className="pro-stat-key">Aspect</span></div></div>
          </div>
        </>
      )}
    </ToolPage>
  );
};

export default ImageCropper;
