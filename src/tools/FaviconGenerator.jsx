import React, { useState, useRef } from 'react';
import ToolPage from '../components/ToolPage';

const FaviconGenerator = () => {
  const [text, setText] = useState('A');
  const [bgColor, setBgColor] = useState('#667eea');
  const [textColor, setTextColor] = useState('#ffffff');
  const [fontSize, setFontSize] = useState(70);
  const [shape, setShape] = useState('rounded');
  const [fontFamily, setFontFamily] = useState('Inter');
  const [fontWeight, setFontWeight] = useState('700');
  const [sizes] = useState([16, 32, 48, 64, 128, 192, 512]);
  const canvasRef = useRef(null);
  const [downloaded, setDownloaded] = useState('');

  const drawFavicon = (size) => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    // Background
    if (shape === 'circle') {
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      ctx.fillStyle = bgColor;
      ctx.fill();
    } else if (shape === 'rounded') {
      const r = size * 0.15;
      ctx.beginPath();
      ctx.moveTo(r, 0);
      ctx.lineTo(size - r, 0);
      ctx.quadraticCurveTo(size, 0, size, r);
      ctx.lineTo(size, size - r);
      ctx.quadraticCurveTo(size, size, size - r, size);
      ctx.lineTo(r, size);
      ctx.quadraticCurveTo(0, size, 0, size - r);
      ctx.lineTo(0, r);
      ctx.quadraticCurveTo(0, 0, r, 0);
      ctx.fillStyle = bgColor;
      ctx.fill();
    } else {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, size, size);
    }

    // Text
    const fs = (size * fontSize) / 100;
    ctx.fillStyle = textColor;
    ctx.font = `${fontWeight} ${fs}px ${fontFamily}, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text.slice(0, 3), size / 2, size / 2 + fs * 0.05);

    return canvas;
  };

  const download = (size, format = 'png') => {
    const canvas = drawFavicon(size);
    const link = document.createElement('a');
    link.download = `favicon-${size}x${size}.${format}`;
    link.href = canvas.toDataURL(`image/${format}`);
    link.click();
    setDownloaded(`${size}`);
    setTimeout(() => setDownloaded(''), 2000);
  };

  const downloadICO = () => {
    const canvas = drawFavicon(32);
    const link = document.createElement('a');
    link.download = 'favicon.ico';
    link.href = canvas.toDataURL('image/png');
    link.click();
    setDownloaded('ico');
    setTimeout(() => setDownloaded(''), 2000);
  };

  const downloadAll = () => {
    sizes.forEach((s, i) => setTimeout(() => download(s), i * 200));
  };

  const previewCanvas = drawFavicon(128);

  const presets = [
    { text: 'A', bg: '#667eea', fg: '#fff' },
    { text: '🚀', bg: '#1a1a2e', fg: '#fff' },
    { text: 'D', bg: '#ef4444', fg: '#fff' },
    { text: 'Pro', bg: '#059669', fg: '#fff' },
    { text: '⚡', bg: '#f59e0b', fg: '#000' },
    { text: 'X', bg: '#000000', fg: '#fff' },
  ];

  return (
    <ToolPage title="Favicon Generator" description="Create professional favicons from text or emoji with customizable shapes, colors, and multi-size export." icon="🖼️" color="#0891b2">
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 40, background: 'var(--bg-primary)', borderRadius: 16, marginBottom: 16, border: '2px solid var(--border-color)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <canvas ref={el => {
            if (el) {
              const ctx = el.getContext('2d');
              const src = drawFavicon(128);
              el.width = 128;
              el.height = 128;
              ctx.drawImage(src, 0, 0);
            }
          }} width={128} height={128} style={{ borderRadius: shape === 'circle' ? '50%' : shape === 'rounded' ? 16 : 0, boxShadow: '0 10px 40px rgba(0,0,0,0.15)' }} />
          <div style={{ display: 'flex', gap: 8 }}>
            {[16, 32, 48].map(s => (
              <canvas key={s} ref={el => {
                if (el) {
                  const ctx = el.getContext('2d');
                  const src = drawFavicon(s);
                  el.width = s;
                  el.height = s;
                  ctx.drawImage(src, 0, 0);
                }
              }} width={s} height={s} style={{ borderRadius: shape === 'circle' ? '50%' : shape === 'rounded' ? s * 0.15 : 0, border: '1px solid var(--border-color)' }} />
            ))}
          </div>
        </div>
      </div>

      <div className="pro-panel" style={{ marginBottom: 16 }}>
        <div className="pro-panel-header"><span>📋 Presets</span></div>
        <div style={{ padding: 12, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {presets.map((p, i) => (
            <button key={i} onClick={() => { setText(p.text); setBgColor(p.bg); setTextColor(p.fg); }} style={{ width: 44, height: 44, borderRadius: 10, background: p.bg, color: p.fg, border: '2px solid var(--border-color)', cursor: 'pointer', fontSize: '1rem', fontWeight: 700 }}>{p.text}</button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, marginBottom: 16 }}>
        <div className="pro-panel">
          <div className="pro-panel-header"><span>✏️ Content</span></div>
          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Text / Emoji</label>
              <input value={text} onChange={e => setText(e.target.value)} maxLength={3} className="code-textarea" style={{ height: 44, padding: '10px 14px', fontSize: '1.2rem', textAlign: 'center', fontWeight: 700, width: '100%' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Font</label>
              <div className="pro-btn-group" style={{ flexWrap: 'wrap' }}>
                {['Inter', 'Arial', 'Georgia', 'Courier New'].map(f => (
                  <button key={f} className={`pro-seg-btn ${fontFamily === f ? 'active' : ''}`} onClick={() => setFontFamily(f)} style={{ fontFamily: f, padding: '5px 10px', fontSize: '0.82rem' }}>{f}</button>
                ))}
              </div>
            </div>
            <div className="pw-slider-section">
              <div className="pw-slider-header"><span className="pw-slider-label">📏 Font Size</span><span className="pw-slider-value">{fontSize}%</span></div>
              <input type="range" min={30} max={100} value={fontSize} onChange={e => setFontSize(+e.target.value)} className="pw-range" />
            </div>
          </div>
        </div>

        <div className="pro-panel">
          <div className="pro-panel-header"><span>🎨 Style</span></div>
          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Background</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input type="color" value={bgColor} onChange={e => setBgColor(e.target.value)} style={{ width: 44, height: 36, border: 'none', borderRadius: 6, cursor: 'pointer' }} />
                  <input value={bgColor} onChange={e => setBgColor(e.target.value)} className="code-textarea mono" style={{ height: 36, flex: 1, padding: '6px 10px', fontSize: '0.85rem' }} />
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Text Color</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input type="color" value={textColor} onChange={e => setTextColor(e.target.value)} style={{ width: 44, height: 36, border: 'none', borderRadius: 6, cursor: 'pointer' }} />
                  <input value={textColor} onChange={e => setTextColor(e.target.value)} className="code-textarea mono" style={{ height: 36, flex: 1, padding: '6px 10px', fontSize: '0.85rem' }} />
                </div>
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Shape</label>
              <div className="pro-btn-group">
                {[{ v: 'square', l: '◼️ Square' }, { v: 'rounded', l: '🔲 Rounded' }, { v: 'circle', l: '⭕ Circle' }].map(s => (
                  <button key={s.v} className={`pro-seg-btn ${shape === s.v ? 'active' : ''}`} onClick={() => setShape(s.v)}>{s.l}</button>
                ))}
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Weight</label>
              <div className="pro-btn-group">
                {['400', '600', '700', '900'].map(w => (
                  <button key={w} className={`pro-seg-btn ${fontWeight === w ? 'active' : ''}`} onClick={() => setFontWeight(w)}>{w}</button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="pro-panel">
        <div className="pro-panel-header"><span>📦 Export</span><button className="btn btn-primary btn-sm" onClick={downloadAll}>📥 Download All</button></div>
        <div style={{ padding: 12, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {sizes.map(s => (
            <button key={s} className="pro-seg-btn" onClick={() => download(s)} style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
              {downloaded === `${s}` ? '✅' : '📥'} {s}×{s}
            </button>
          ))}
          <button className="pro-seg-btn" onClick={downloadICO} style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
            {downloaded === 'ico' ? '✅' : '📥'} .ICO
          </button>
        </div>
      </div>
    </ToolPage>
  );
};

export default FaviconGenerator;
