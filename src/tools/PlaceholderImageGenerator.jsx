import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const PlaceholderImageGenerator = () => {
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(400);
  const [bgColor, setBgColor] = useState('#e2e8f0');
  const [textColor, setTextColor] = useState('#64748b');
  const [text, setText] = useState('');
  const [format, setFormat] = useState('png');
  const [fontSize, setFontSize] = useState(24);
  const [downloaded, setDownloaded] = useState(false);

  const displayText = text || `${width} × ${height}`;

  const presets = [
    { label: 'Thumbnail', w: 150, h: 150 },
    { label: 'Icon', w: 64, h: 64 },
    { label: 'Banner', w: 1200, h: 400 },
    { label: 'Square', w: 500, h: 500 },
    { label: 'HD', w: 1920, h: 1080 },
    { label: 'Social', w: 1200, h: 630 },
    { label: 'Avatar', w: 128, h: 128 },
    { label: 'Card', w: 400, h: 300 },
  ];

  const colorPresets = [
    { bg: '#e2e8f0', fg: '#64748b', name: 'Slate' },
    { bg: '#dbeafe', fg: '#3b82f6', name: 'Blue' },
    { bg: '#dcfce7', fg: '#16a34a', name: 'Green' },
    { bg: '#fef3c7', fg: '#d97706', name: 'Amber' },
    { bg: '#fce7f3', fg: '#db2777', name: 'Pink' },
    { bg: '#1a1a2e', fg: '#8b5cf6', name: 'Dark' },
  ];

  const generateCanvas = () => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, width, height);

    // Cross pattern
    ctx.strokeStyle = textColor + '20';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(width, height);
    ctx.moveTo(width, 0); ctx.lineTo(0, height);
    ctx.stroke();

    // Border
    ctx.strokeStyle = textColor + '30';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, width - 2, height - 2);

    // Text
    const fs = Math.min(fontSize, width / displayText.length * 1.5, height * 0.3);
    ctx.fillStyle = textColor;
    ctx.font = `600 ${fs}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(displayText, width / 2, height / 2);

    // Size label at bottom
    const sizeLabel = `${width}×${height}`;
    ctx.font = `400 ${Math.max(10, fs * 0.4)}px Inter, sans-serif`;
    ctx.fillStyle = textColor + '80';
    ctx.fillText(sizeLabel, width / 2, height - Math.max(12, fs * 0.3));

    return canvas;
  };

  const download = () => {
    const canvas = generateCanvas();
    const mimeType = format === 'jpeg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';
    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `placeholder-${width}x${height}.${format === 'jpeg' ? 'jpg' : format}`;
      a.click();
      URL.revokeObjectURL(url);
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 2000);
    }, mimeType, 0.92);
  };

  const copyDataUrl = () => {
    const canvas = generateCanvas();
    navigator.clipboard.writeText(canvas.toDataURL());
  };

  const previewStyle = {
    width: '100%',
    maxHeight: 300,
    aspectRatio: `${width}/${height}`,
    background: bgColor,
    borderRadius: 12,
    border: '2px solid var(--border-color)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  };

  return (
    <ToolPage title="Placeholder Image Generator" description="Generate placeholder images with custom sizes, colors, text, and download in multiple formats." icon="🖼️" color="#06b6d4">
      <div style={previewStyle}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.1 }}>
          <svg width="100%" height="100%"><line x1="0" y1="0" x2="100%" y2="100%" stroke={textColor} strokeWidth="1" /><line x1="100%" y1="0" x2="0" y2="100%" stroke={textColor} strokeWidth="1" /></svg>
        </div>
        <span style={{ fontSize: Math.min(fontSize, 48), fontWeight: 600, color: textColor, zIndex: 1 }}>{displayText}</span>
        <span style={{ fontSize: '0.82rem', color: textColor + '80', marginTop: 8, zIndex: 1 }}>{width} × {height}</span>
      </div>

      <div style={{ marginTop: 16, display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
        {presets.map(p => (
          <button key={p.label} className="pro-seg-btn" onClick={() => { setWidth(p.w); setHeight(p.h); }} style={{ padding: '6px 12px', fontSize: '0.82rem' }}>{p.label} ({p.w}×{p.h})</button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, marginBottom: 16 }}>
        <div className="pro-panel">
          <div className="pro-panel-header"><span>📐 Dimensions</span></div>
          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>Width</label>
                <input type="number" value={width} onChange={e => setWidth(+e.target.value)} className="code-textarea mono" style={{ height: 40, padding: '8px 12px', width: '100%' }} min={1} max={4096} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>Height</label>
                <input type="number" value={height} onChange={e => setHeight(+e.target.value)} className="code-textarea mono" style={{ height: 40, padding: '8px 12px', width: '100%' }} min={1} max={4096} />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>Custom Text</label>
              <input value={text} onChange={e => setText(e.target.value)} placeholder={`${width} × ${height}`} className="code-textarea" style={{ height: 40, padding: '8px 12px', width: '100%' }} />
            </div>
            <div className="pw-slider-section">
              <div className="pw-slider-header"><span className="pw-slider-label">📏 Font Size</span><span className="pw-slider-value">{fontSize}px</span></div>
              <input type="range" min={10} max={72} value={fontSize} onChange={e => setFontSize(+e.target.value)} className="pw-range" />
            </div>
          </div>
        </div>

        <div className="pro-panel">
          <div className="pro-panel-header"><span>🎨 Colors</span></div>
          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>Background</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input type="color" value={bgColor} onChange={e => setBgColor(e.target.value)} style={{ width: 40, height: 36, border: 'none', borderRadius: 6, cursor: 'pointer' }} />
                  <input value={bgColor} onChange={e => setBgColor(e.target.value)} className="code-textarea mono" style={{ height: 36, flex: 1, padding: '6px 10px', fontSize: '0.85rem' }} />
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>Text</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input type="color" value={textColor} onChange={e => setTextColor(e.target.value)} style={{ width: 40, height: 36, border: 'none', borderRadius: 6, cursor: 'pointer' }} />
                  <input value={textColor} onChange={e => setTextColor(e.target.value)} className="code-textarea mono" style={{ height: 36, flex: 1, padding: '6px 10px', fontSize: '0.85rem' }} />
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {colorPresets.map(c => (
                <button key={c.name} onClick={() => { setBgColor(c.bg); setTextColor(c.fg); }} style={{ padding: '6px 12px', borderRadius: 8, background: c.bg, color: c.fg, border: '2px solid var(--border-color)', cursor: 'pointer', fontWeight: 600, fontSize: '0.78rem' }}>{c.name}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="pro-panel">
        <div className="pro-panel-header"><span>📦 Export</span></div>
        <div style={{ padding: 16, display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <div className="pro-btn-group">
            {['png', 'jpeg', 'webp'].map(f => (
              <button key={f} className={`pro-seg-btn ${format === f ? 'active' : ''}`} onClick={() => setFormat(f)} style={{ textTransform: 'uppercase' }}>{f}</button>
            ))}
          </div>
          <button className="btn btn-primary" onClick={download}>{downloaded ? '✅' : '📥'} Download</button>
          <button className="btn-outline" onClick={copyDataUrl}>📋 Copy Data URL</button>
        </div>
      </div>
    </ToolPage>
  );
};

export default PlaceholderImageGenerator;
