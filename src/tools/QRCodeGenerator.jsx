import React, { useState, useRef, useCallback, useEffect } from 'react';
import { QRCodeSVG, QRCodeCanvas } from 'qrcode.react';
import ToolPage from '../components/ToolPage';

/* ---------------------------------------------------------------
   PROFESSIONAL QR CODE GENERATOR
   URL/WiFi/vCard/Email/SMS/Crypto, styles, bulk, history
   --------------------------------------------------------------- */

const PRESETS = [
  { label: '?? URL', value: 'https://', type: 'url' },
  { label: '?? Email', value: 'mailto:', type: 'email' },
  { label: '?? Phone', value: 'tel:+', type: 'phone' },
  { label: '?? WiFi', value: '', type: 'wifi' },
  { label: '?? SMS', value: 'sms:', type: 'sms' },
  { label: '?? vCard', value: '', type: 'vcard' },
  { label: '?? Geo', value: 'geo:', type: 'geo' },
  { label: '?? Text', value: '', type: 'text' },
];

const TEMPLATES = [
  { name: 'Classic', fg: '#000000', bg: '#ffffff' },
  { name: 'Dark Mode', fg: '#e2e8f0', bg: '#1e293b' },
  { name: 'Blue', fg: '#1d4ed8', bg: '#eff6ff' },
  { name: 'Green', fg: '#15803d', bg: '#f0fdf4' },
  { name: 'Red', fg: '#dc2626', bg: '#fef2f2' },
  { name: 'Purple', fg: '#7c3aed', bg: '#faf5ff' },
  { name: 'Orange', fg: '#ea580c', bg: '#fff7ed' },
  { name: 'Teal', fg: '#0d9488', bg: '#f0fdfa' },
];

const QRCodeGenerator = () => {
  const [text, setText] = useState('https://example.com');
  const [size, setSize] = useState(300);
  const [fgColor, setFgColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [level, setLevel] = useState('M');
  const [tab, setTab] = useState('content');
  const [contentType, setContentType] = useState('url');
  const [wifi, setWifi] = useState({ ssid: '', password: '', encryption: 'WPA', hidden: false });
  const [vcard, setVcard] = useState({ fn: '', tel: '', email: '', org: '', url: '' });
  const [bulkTexts, setBulkTexts] = useState('');
  const [bulkIdx, setBulkIdx] = useState(0);
  const [includeMargin, setIncludeMargin] = useState(true);
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('qr_history') || '[]'); } catch { return []; }
  });
  const canvasRef = useRef(null);

  useEffect(() => { localStorage.setItem('qr_history', JSON.stringify(history.slice(0, 30))); }, [history]);

  const buildWifi = useCallback(() => `WIFI:T:${wifi.encryption};S:${wifi.ssid};P:${wifi.password};H:${wifi.hidden};;`, [wifi]);
  const buildVcard = useCallback(() => `BEGIN:VCARD\nVERSION:3.0\nFN:${vcard.fn}\nTEL:${vcard.tel}\nEMAIL:${vcard.email}\nORG:${vcard.org}\nURL:${vcard.url}\nEND:VCARD`, [vcard]);

  useEffect(() => {
    if (contentType === 'wifi') setText(buildWifi());
    if (contentType === 'vcard') setText(buildVcard());
  }, [contentType, wifi, vcard, buildWifi, buildVcard]);

  const saveToHistory = useCallback(() => {
    if (!text) return;
    setHistory(prev => [{ text: text.slice(0, 60), type: contentType, time: new Date().toLocaleTimeString(), full: text }, ...prev.filter(h => h.full !== text)].slice(0, 30));
  }, [text, contentType]);

  const bulkItems = bulkTexts.split('\n').filter(l => l.trim());

  const downloadPNG = () => {
    const canvas = document.querySelector('.qr-canvas-hidden canvas');
    if (!canvas) return;
    const a = document.createElement('a'); a.href = canvas.toDataURL('image/png'); a.download = 'qrcode.png'; a.click();
    saveToHistory();
  };
  const downloadSVG = () => {
    const svg = document.querySelector('.qr-display svg');
    if (!svg) return;
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'qrcode.svg'; a.click(); URL.revokeObjectURL(url);
    saveToHistory();
  };

  const applyTemplate = (t) => { setFgColor(t.fg); setBgColor(t.bg); };

  const charCount = text.length;
  const maxChars = level === 'L' ? 2953 : level === 'M' ? 2331 : level === 'Q' ? 1663 : 1273;
  const pctUsed = Math.min(100, Math.round((charCount / maxChars) * 100));

  const tabs = [
    { id: 'content', label: 'Content', icon: '??' },
    { id: 'style', label: 'Style', icon: '??' },
    { id: 'bulk', label: 'Bulk', icon: '??' },
    { id: 'history', label: 'History', icon: '??' },
  ];

  return (
    <ToolPage title="QR Code Generator Pro" description="Generate QR codes for URLs, WiFi, vCards, email, phone, SMS — with styling, bulk mode, and export." icon="??" color="#0d9488">
      <div className="tool-workspace">
        <div className="pro-toolbar" style={{ marginBottom: 8 }}>
          <div className="pro-toolbar-left" style={{ gap: 4 }}>
            {tabs.map(t => <button key={t.id} className={`pro-seg-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)} style={{ fontSize: '0.82rem' }}>{t.icon} {t.label}</button>)}
          </div>
        </div>

        <div className="qr-layout">
          <div className="qr-settings">
            {/* CONTENT TAB */}
            {tab === 'content' && (<>
              <div className="pro-panel">
                <div className="pro-panel-header"><h3>?? Content Type</h3></div>
                <div style={{ padding: 12 }}>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 12 }}>
                    {PRESETS.map(p => (
                      <button key={p.type} className={`pro-seg-btn ${contentType === p.type ? 'active' : ''}`} onClick={() => { setContentType(p.type); if (p.value) setText(p.value); }} style={{ padding: '4px 10px', fontSize: '0.78rem' }}>{p.label}</button>
                    ))}
                  </div>

                  {contentType === 'wifi' ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <input placeholder="Network name (SSID)" value={wifi.ssid} onChange={e => setWifi({ ...wifi, ssid: e.target.value })} style={{ padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)' }} />
                      <input placeholder="Password" value={wifi.password} onChange={e => setWifi({ ...wifi, password: e.target.value })} style={{ padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)' }} />
                      <div style={{ display: 'flex', gap: 6 }}>
                        {['WPA', 'WEP', 'nopass'].map(enc => (
                          <button key={enc} className={`pro-seg-btn ${wifi.encryption === enc ? 'active' : ''}`} onClick={() => setWifi({ ...wifi, encryption: enc })} style={{ fontSize: '0.78rem' }}>{enc}</button>
                        ))}
                        <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', marginLeft: 8 }}>
                          <input type="checkbox" checked={wifi.hidden} onChange={e => setWifi({ ...wifi, hidden: e.target.checked })} /> Hidden
                        </label>
                      </div>
                    </div>
                  ) : contentType === 'vcard' ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <input placeholder="Full Name" value={vcard.fn} onChange={e => setVcard({ ...vcard, fn: e.target.value })} style={{ padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)' }} />
                      <input placeholder="Phone" value={vcard.tel} onChange={e => setVcard({ ...vcard, tel: e.target.value })} style={{ padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)' }} />
                      <input placeholder="Email" value={vcard.email} onChange={e => setVcard({ ...vcard, email: e.target.value })} style={{ padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)' }} />
                      <input placeholder="Organization" value={vcard.org} onChange={e => setVcard({ ...vcard, org: e.target.value })} style={{ padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)' }} />
                      <input placeholder="Website" value={vcard.url} onChange={e => setVcard({ ...vcard, url: e.target.value })} style={{ padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)' }} />
                    </div>
                  ) : (
                    <textarea className="code-textarea mono" rows={3} value={text} onChange={e => setText(e.target.value)} placeholder="Enter URL, text, email, phone..." style={{ width: '100%', resize: 'vertical' }} />
                  )}
                </div>
              </div>

              <div className="pro-panel" style={{ marginTop: 8 }}>
                <div className="pro-panel-header"><h3>?? Settings</h3></div>
                <div style={{ padding: 12 }}>
                  <div className="pw-slider-section">
                    <div className="pw-slider-header"><span className="pw-slider-label">Size</span><span className="pw-slider-value">{size}px</span></div>
                    <input type="range" className="pw-range" min={128} max={512} step={16} value={size} onChange={e => setSize(+e.target.value)} />
                  </div>
                  <div style={{ marginTop: 8 }}>
                    <div className="pro-toolbar-label" style={{ marginBottom: 4 }}>Error Correction</div>
                    <div className="pro-btn-group">
                      {[['L', '7%'], ['M', '15%'], ['Q', '25%'], ['H', '30%']].map(([v, pct]) => (
                        <button key={v} className={`pro-seg-btn ${level === v ? 'active' : ''}`} onClick={() => setLevel(v)}>{v} ({pct})</button>
                      ))}
                    </div>
                  </div>
                  <div style={{ marginTop: 8, display: 'flex', gap: 6, alignItems: 'center' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', cursor: 'pointer' }}>
                      <input type="checkbox" checked={includeMargin} onChange={e => setIncludeMargin(e.target.checked)} /> Include margin
                    </label>
                    <span style={{ flex: 1 }} />
                    <span style={{ fontSize: '0.72rem', color: pctUsed > 80 ? '#ef4444' : 'var(--text-muted)' }}>{charCount}/{maxChars} chars ({pctUsed}%)</span>
                  </div>
                </div>
              </div>
            </>)}

            {/* STYLE TAB */}
            {tab === 'style' && (
              <div className="pro-panel">
                <div className="pro-panel-header"><h3>?? Color Themes</h3></div>
                <div style={{ padding: 12 }}>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                    {TEMPLATES.map(t => (
                      <button key={t.name} className="pro-seg-btn" onClick={() => applyTemplate(t)} style={{ padding: '6px 10px', fontSize: '0.78rem' }}>
                        <span style={{ display: 'inline-block', width: 12, height: 12, background: t.fg, borderRadius: '50%', border: '1px solid var(--border)', marginRight: 4 }} />
                        <span style={{ display: 'inline-block', width: 12, height: 12, background: t.bg, borderRadius: '50%', border: '1px solid var(--border)', marginRight: 4 }} />
                        {t.name}
                      </button>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>Foreground</span>
                      <input type="color" value={fgColor} onChange={e => setFgColor(e.target.value)} style={{ width: 36, height: 28, border: 'none', borderRadius: 6, cursor: 'pointer' }} />
                      <code style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{fgColor}</code>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>Background</span>
                      <input type="color" value={bgColor} onChange={e => setBgColor(e.target.value)} style={{ width: 36, height: 28, border: 'none', borderRadius: 6, cursor: 'pointer' }} />
                      <code style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{bgColor}</code>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* BULK TAB */}
            {tab === 'bulk' && (
              <div className="pro-panel">
                <div className="pro-panel-header"><h3>?? Bulk QR Codes</h3></div>
                <div style={{ padding: 12 }}>
                  <textarea value={bulkTexts} onChange={e => setBulkTexts(e.target.value)} placeholder="Enter one item per line..." className="code-textarea mono" style={{ minHeight: 120, width: '100%', marginBottom: 8 }} />
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 8 }}>{bulkItems.length} items</div>
                  {bulkItems.length > 0 && (
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {bulkItems.map((item, i) => (
                        <button key={i} className={`pro-seg-btn ${bulkIdx === i ? 'active' : ''}`} onClick={() => { setBulkIdx(i); setText(item.trim()); }} style={{ fontSize: '0.72rem', padding: '2px 8px' }}>#{i + 1}</button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* HISTORY TAB */}
            {tab === 'history' && (
              <div className="pro-panel">
                <div className="pro-panel-header"><h3>?? History</h3>{history.length > 0 && <button className="btn-outline btn-sm" onClick={() => setHistory([])}>???</button>}</div>
                {history.length === 0 ? <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Download a QR to save to history.</div> :
                  history.map((h, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8, padding: '8px 12px', borderBottom: '1px solid var(--border)', cursor: 'pointer', fontSize: '0.82rem' }} onClick={() => { setText(h.full); setContentType(h.type); }}>
                      <span style={{ color: 'var(--text-muted)' }}>{h.time}</span>
                      <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.text}</span>
                      <span style={{ color: 'var(--primary)', fontSize: '0.72rem', textTransform: 'uppercase' }}>{h.type}</span>
                    </div>
                  ))}
              </div>
            )}

            {/* Download buttons - always visible */}
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={downloadPNG}>?? PNG</button>
              <button className="btn-outline" style={{ flex: 1, textAlign: 'center', display: 'flex', justifyContent: 'center', alignItems: 'center' }} onClick={downloadSVG}>?? SVG</button>
            </div>
          </div>

          <div className="qr-preview-area">
            <div className="qr-display" style={{ background: bgColor, borderRadius: 'var(--radius-xl)', border: '1.5px solid var(--border)', padding: 24 }}>
              {text ? (
                <QRCodeSVG value={text} size={size} fgColor={fgColor} bgColor={bgColor} level={level} includeMargin={includeMargin} />
              ) : (
                <p className="qr-placeholder">Enter text to generate QR code</p>
              )}
            </div>
            <div style={{ textAlign: 'center', marginTop: 8, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {size}×{size}px | Level {level} | {charCount} chars
            </div>
            <div className="qr-canvas-hidden" style={{ position: 'absolute', left: '-9999px' }}>
              <QRCodeCanvas ref={canvasRef} value={text || ' '} size={size} fgColor={fgColor} bgColor={bgColor} level={level} includeMargin={includeMargin} />
            </div>
          </div>
        </div>
      </div>
    </ToolPage>
  );
};

export default QRCodeGenerator;
