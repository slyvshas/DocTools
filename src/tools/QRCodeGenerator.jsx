import React, { useState, useRef } from 'react';
import { QRCodeSVG, QRCodeCanvas } from 'qrcode.react';
import ToolPage from '../components/ToolPage';

const PRESETS = [
  { label: '🌐 URL', value: 'https://' },
  { label: '📧 Email', value: 'mailto:' },
  { label: '📞 Phone', value: 'tel:+' },
  { label: '📶 WiFi', value: 'WIFI:T:WPA;S:NetworkName;P:Password;;' },
  { label: '💬 SMS', value: 'sms:+1234567890?body=Hello' },
];

const QRCodeGenerator = () => {
  const [text, setText] = useState('https://example.com');
  const [size, setSize] = useState(256);
  const [fgColor, setFgColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [level, setLevel] = useState('M');
  const canvasRef = useRef(null);

  const downloadPNG = () => {
    const canvas = document.querySelector('.qr-canvas-hidden canvas');
    if (!canvas) return;
    const a = document.createElement('a'); a.href = canvas.toDataURL('image/png'); a.download = 'qrcode.png'; a.click();
  };
  const downloadSVG = () => {
    const svg = document.querySelector('.qr-display svg');
    if (!svg) return;
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'qrcode.svg'; a.click(); URL.revokeObjectURL(url);
  };

  return (
    <ToolPage title="QR Code Generator" description="Generate QR codes for URLs, text, and more" icon="📱" color="#0d9488">
      <div className="qr-layout">
        <div className="qr-settings">
          <div className="pro-panel">
            <div className="pro-panel-header"><h3>Content</h3></div>
            <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <textarea className="ds-name-input" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="Enter URL, text, email, phone..." style={{ resize: 'vertical', fontFamily: 'var(--font-mono)', fontSize: 13 }} />
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {PRESETS.map(p => (
                  <button key={p.label} className="pro-seg-btn" style={{ border: '1.5px solid var(--border)', borderRadius: 'var(--radius)' }} onClick={() => setText(p.value)}>{p.label}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="pro-panel" style={{ marginTop: 12 }}>
            <div className="pro-panel-header"><h3>Settings</h3></div>
            <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="pw-slider-section">
                <div className="pw-slider-header"><span className="pw-slider-label">Size</span><span className="pw-slider-value">{size}px</span></div>
                <input type="range" className="pw-range" min={128} max={512} step={16} value={size} onChange={(e) => setSize(Number(e.target.value))} />
              </div>

              <div>
                <div className="pro-toolbar-label" style={{ marginBottom: 6 }}>Error Correction</div>
                <div className="pro-btn-group">
                  {[['L','Low'],['M','Med'],['Q','High'],['H','Max']].map(([v,l]) => (
                    <button key={v} className={`pro-seg-btn ${level===v?'active':''}`} onClick={() => setLevel(v)}>{l} ({v})</button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="pro-toolbar-label">FG</span>
                  <input type="color" value={fgColor} onChange={(e) => setFgColor(e.target.value)} style={{ width: 36, height: 28, border: 'none', borderRadius: 6, cursor: 'pointer' }} />
                  <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>{fgColor}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="pro-toolbar-label">BG</span>
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} style={{ width: 36, height: 28, border: 'none', borderRadius: 6, cursor: 'pointer' }} />
                  <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>{bgColor}</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={downloadPNG}>⬇️ PNG</button>
                <button className="btn-outline" style={{ flex: 1, textAlign: 'center', display: 'flex', justifyContent: 'center' }} onClick={downloadSVG}>⬇️ SVG</button>
              </div>
            </div>
          </div>
        </div>

        <div className="qr-preview-area">
          <div className="qr-display" style={{ background: bgColor, borderRadius: 'var(--radius-xl)', border: '1.5px solid var(--border)', padding: 24 }}>
            {text ? (
              <QRCodeSVG value={text} size={size} fgColor={fgColor} bgColor={bgColor} level={level} includeMargin />
            ) : (
              <p className="qr-placeholder">Enter text to generate QR code</p>
            )}
          </div>
          <div className="qr-canvas-hidden" style={{ position: 'absolute', left: '-9999px' }}>
            <QRCodeCanvas ref={canvasRef} value={text || ' '} size={size} fgColor={fgColor} bgColor={bgColor} level={level} includeMargin />
          </div>
        </div>
      </div>
    </ToolPage>
  );
};

export default QRCodeGenerator;
