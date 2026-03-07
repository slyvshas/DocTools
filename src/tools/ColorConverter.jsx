import React, { useState, useCallback, useEffect, useMemo } from 'react';
import ToolPage from '../components/ToolPage';

/* ---------------------------------------------------------------
   PROFESSIONAL COLOR CONVERTER & DESIGNER
   HEX/RGB/HSL/HSV/CMYK, palettes, harmonies, contrast, gradients, eyedropper
   --------------------------------------------------------------- */

const hexToRgb = (hex) => {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  const n = parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
};
const rgbToHex = ({ r, g, b }) => '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
const rgbToHsl = ({ r, g, b }) => {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn), l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) };
  const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h; if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6; else if (max === gn) h = ((bn - rn) / d + 2) / 6; else h = ((rn - gn) / d + 4) / 6;
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
};
const hslToRgb = ({ h, s, l }) => {
  const sn = s / 100, ln = l / 100;
  if (sn === 0) { const v = Math.round(ln * 255); return { r: v, g: v, b: v }; }
  const hue2rgb = (p, q, t) => { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; };
  const hn = h / 360, q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn, p = 2 * ln - q;
  return { r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255), g: Math.round(hue2rgb(p, q, hn) * 255), b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255) };
};
const rgbToHsv = ({ r, g, b }) => {
  const rn = r / 255, gn = g / 255, bn = b / 255, max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn), d = max - min;
  let h = 0; if (d !== 0) { if (max === rn) h = ((gn - bn) / d) % 6; else if (max === gn) h = (bn - rn) / d + 2; else h = (rn - gn) / d + 4; h = Math.round(h * 60); if (h < 0) h += 360; }
  return { h, s: Math.round((max === 0 ? 0 : d / max) * 100), v: Math.round(max * 100) };
};
const rgbToCmyk = ({ r, g, b }) => {
  const rn = r / 255, gn = g / 255, bn = b / 255, k = 1 - Math.max(rn, gn, bn);
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  return { c: Math.round((1 - rn - k) / (1 - k) * 100), m: Math.round((1 - gn - k) / (1 - k) * 100), y: Math.round((1 - bn - k) / (1 - k) * 100), k: Math.round(k * 100) };
};
const luminance = ({ r, g, b }) => {
  const [rs, gs, bs] = [r, g, b].map(c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
};
const contrastRatio = (hex1, hex2) => {
  const l1 = luminance(hexToRgb(hex1)), l2 = luminance(hexToRgb(hex2));
  return ((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2);
};
const harmonies = (h) => ({
  complementary: [(h + 180) % 360],
  analogous: [(h + 30) % 360, (h - 30 + 360) % 360],
  triadic: [(h + 120) % 360, (h + 240) % 360],
  tetradic: [(h + 90) % 360, (h + 180) % 360, (h + 270) % 360],
  splitComp: [(h + 150) % 360, (h + 210) % 360],
});

const CSS_COLORS = { aliceblue: '#f0f8ff', coral: '#ff7f50', crimson: '#dc143c', cyan: '#00ffff', dodgerblue: '#1e90ff', gold: '#ffd700', hotpink: '#ff69b4', indigo: '#4b0082', khaki: '#f0e68c', lavender: '#e6e6fa', lime: '#00ff00', magenta: '#ff00ff', navy: '#000080', olive: '#808000', orange: '#ffa500', orchid: '#da70d6', plum: '#dda0dd', salmon: '#fa8072', teal: '#008080', tomato: '#ff6347', turquoise: '#40e0d0', violet: '#ee82ee' };

const ColorConverter = () => {
  const [hex, setHex] = useState('#2563eb');
  const [rgb, setRgb] = useState({ r: 37, g: 99, b: 235 });
  const [hsl, setHsl] = useState({ h: 217, s: 83, l: 53 });
  const [copied, setCopied] = useState('');
  const [tab, setTab] = useState('converter');
  const [savedColors, setSavedColors] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cc_saved') || '[]'); } catch { return []; }
  });
  const [gradAngle, setGradAngle] = useState(90);
  const [gradColor2, setGradColor2] = useState('#f59e0b');

  useEffect(() => { localStorage.setItem('cc_saved', JSON.stringify(savedColors.slice(0, 50))); }, [savedColors]);

  const updateFromHex = useCallback((h) => { try { const r = hexToRgb(h); setRgb(r); setHsl(rgbToHsl(r)); } catch {} }, []);
  const updateFromRgb = useCallback((nr) => { setRgb(nr); setHex(rgbToHex(nr)); setHsl(rgbToHsl(nr)); }, []);
  const updateFromHsl = useCallback((nh) => { setHsl(nh); const r = hslToRgb(nh); setRgb(r); setHex(rgbToHex(r)); }, []);

  useEffect(() => { updateFromHex(hex); }, []);

  const hsv = useMemo(() => rgbToHsv(rgb), [rgb]);
  const cmyk = useMemo(() => rgbToCmyk(rgb), [rgb]);
  const cWhite = useMemo(() => contrastRatio(hex, '#ffffff'), [hex]);
  const cBlack = useMemo(() => contrastRatio(hex, '#000000'), [hex]);
  const harm = useMemo(() => harmonies(hsl.h), [hsl.h]);
  const shades = useMemo(() => Array.from({ length: 10 }, (_, i) => rgbToHex(hslToRgb({ h: hsl.h, s: hsl.s, l: 5 + i * 10 }))), [hsl.h, hsl.s]);
  const tints = useMemo(() => Array.from({ length: 10 }, (_, i) => rgbToHex(hslToRgb({ h: hsl.h, s: 10 + i * 9, l: hsl.l }))), [hsl.h, hsl.l]);

  const copy = (text, label) => { navigator.clipboard.writeText(text); setCopied(label); setTimeout(() => setCopied(''), 1500); };
  const randomColor = () => { const h = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0'); setHex(h); updateFromHex(h); };
  const saveColor = () => { if (!savedColors.includes(hex)) setSavedColors(prev => [hex, ...prev].slice(0, 50)); };

  const tabs = [
    { id: 'converter', label: 'Convert', icon: '??' },
    { id: 'harmony', label: 'Harmony', icon: '??' },
    { id: 'palette', label: 'Palette', icon: '??' },
    { id: 'contrast', label: 'Contrast', icon: '?' },
    { id: 'gradient', label: 'Gradient', icon: '??' },
    { id: 'saved', label: 'Saved', icon: '??' },
  ];

  const swatchStyle = (c) => ({ width: 40, height: 40, borderRadius: 'var(--radius)', background: c, cursor: 'pointer', border: '2px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', color: contrastRatio(c, '#ffffff') > contrastRatio(c, '#000000') ? '#fff' : '#000', fontFamily: 'var(--font-mono)', fontWeight: 600 });

  return (
    <ToolPage title="Color Converter Pro" description="HEX/RGB/HSL/HSV/CMYK conversion, harmonies, palettes, contrast checker, and gradient builder." icon="??" color="#d946ef">
      <div className="tool-workspace">
        {/* Preview */}
        <div className="color-preview-large" style={{ background: hex, marginBottom: 12 }}>
          <span style={{ color: cWhite > cBlack ? '#fff' : '#000', fontWeight: 700, fontSize: '1.5rem' }}>{hex}</span>
        </div>

        <div className="pro-toolbar" style={{ marginBottom: 8 }}>
          <div className="pro-toolbar-left" style={{ gap: 4 }}>
            {tabs.map(t => <button key={t.id} className={`pro-seg-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)} style={{ fontSize: '0.82rem' }}>{t.icon} {t.label}</button>)}
          </div>
          <div className="pro-toolbar-right" style={{ gap: 4 }}>
            <button className="btn btn-sm" onClick={randomColor}>??</button>
            <button className="btn btn-sm" onClick={saveColor}>??</button>
          </div>
        </div>

        {/* CONVERTER */}
        {tab === 'converter' && (
          <div className="color-inputs">
            <div className="color-input-group">
              <label>?? HEX</label>
              <div className="color-input-row">
                <input type="color" value={hex} onChange={e => { setHex(e.target.value); updateFromHex(e.target.value); }} className="color-picker-native" />
                <input type="text" value={hex} onChange={e => { setHex(e.target.value); if (/^#[0-9a-f]{6}$/i.test(e.target.value)) updateFromHex(e.target.value); }} className="color-text-input mono" />
                <button className="btn btn-sm btn-outline" onClick={() => copy(hex, 'hex')}>{copied === 'hex' ? '?' : '??'}</button>
              </div>
            </div>
            <div className="color-input-group">
              <label>?? RGB</label>
              <div className="color-sliders">
                {['r', 'g', 'b'].map(ch => (
                  <div key={ch} className="slider-row"><span className="slider-label">{ch.toUpperCase()}</span><input type="range" min="0" max="255" value={rgb[ch]} onChange={e => updateFromRgb({ ...rgb, [ch]: +e.target.value })} /><input type="number" min="0" max="255" value={rgb[ch]} onChange={e => updateFromRgb({ ...rgb, [ch]: +e.target.value })} className="slider-num" /></div>
                ))}
              </div>
              <button className="btn btn-sm btn-outline" onClick={() => copy(`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`, 'rgb')}>{copied === 'rgb' ? '?' : '??'} rgb({rgb.r}, {rgb.g}, {rgb.b})</button>
            </div>
            <div className="color-input-group">
              <label>?? HSL</label>
              <div className="color-sliders">
                {[{ key: 'h', label: 'H', max: 360 }, { key: 's', label: 'S', max: 100 }, { key: 'l', label: 'L', max: 100 }].map(({ key, label, max }) => (
                  <div key={key} className="slider-row"><span className="slider-label">{label}</span><input type="range" min="0" max={max} value={hsl[key]} onChange={e => updateFromHsl({ ...hsl, [key]: +e.target.value })} /><input type="number" min="0" max={max} value={hsl[key]} onChange={e => updateFromHsl({ ...hsl, [key]: +e.target.value })} className="slider-num" /></div>
                ))}
              </div>
              <button className="btn btn-sm btn-outline" onClick={() => copy(`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`, 'hsl')}>{copied === 'hsl' ? '?' : '??'} hsl({hsl.h}, {hsl.s}%, {hsl.l}%)</button>
            </div>
            {/* Additional Formats */}
            <div className="pro-stats-row" style={{ marginTop: 8 }}>
              <div className="pro-stat-chip" style={{ cursor: 'pointer' }} onClick={() => copy(`hsv(${hsv.h}, ${hsv.s}%, ${hsv.v}%)`, 'hsv')}><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">HSV({hsv.h}, {hsv.s}%, {hsv.v}%)</span><span className="pro-stat-key">{copied === 'hsv' ? '? Copied' : 'Click to copy'}</span></div></div>
              <div className="pro-stat-chip" style={{ cursor: 'pointer' }} onClick={() => copy(`cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`, 'cmyk')}><span className="pro-stat-emoji">???</span><div><span className="pro-stat-val">CMYK({cmyk.c}, {cmyk.m}, {cmyk.y}, {cmyk.k})</span><span className="pro-stat-key">{copied === 'cmyk' ? '? Copied' : 'Click to copy'}</span></div></div>
            </div>
          </div>
        )}

        {/* HARMONY */}
        {tab === 'harmony' && (
          <div className="pro-panel">
            <div className="pro-panel-header"><h3>?? Color Harmonies</h3></div>
            <div style={{ padding: 16 }}>
              {Object.entries(harm).map(([name, hues]) => (
                <div key={name} style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: 6, textTransform: 'capitalize' }}>{name}</div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <div style={swatchStyle(hex)} onClick={() => copy(hex, name + '-base')} title="Base">{hex.slice(1, 4)}</div>
                    {hues.map((hue, i) => {
                      const c = rgbToHex(hslToRgb({ h: hue, s: hsl.s, l: hsl.l }));
                      return <div key={i} style={swatchStyle(c)} onClick={() => { copy(c, name + i); }} title={c}>{c.slice(1, 4)}</div>;
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PALETTE */}
        {tab === 'palette' && (
          <div className="pro-panel">
            <div className="pro-panel-header"><h3>?? Shades & Tints</h3></div>
            <div style={{ padding: 16 }}>
              <div style={{ marginBottom: 12 }}><div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: 6 }}>Lightness Scale</div>
                <div className="color-palette">{shades.map((c, i) => <div key={i} className="palette-swatch" style={{ background: c }} onClick={() => { copy(c, 'shade' + i); setHex(c); updateFromHex(c); }} title={c}><span style={{ color: contrastRatio(c, '#fff') > contrastRatio(c, '#000') ? '#fff' : '#000', fontSize: '0.65rem' }}>{c}</span></div>)}</div>
              </div>
              <div><div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: 6 }}>Saturation Scale</div>
                <div className="color-palette">{tints.map((c, i) => <div key={i} className="palette-swatch" style={{ background: c }} onClick={() => { copy(c, 'tint' + i); setHex(c); updateFromHex(c); }} title={c}><span style={{ color: contrastRatio(c, '#fff') > contrastRatio(c, '#000') ? '#fff' : '#000', fontSize: '0.65rem' }}>{c}</span></div>)}</div>
              </div>
              <div style={{ marginTop: 16 }}><div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: 6 }}>CSS Named Colors</div>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{Object.entries(CSS_COLORS).map(([name, c]) => <div key={name} style={{ ...swatchStyle(c), width: 'auto', padding: '4px 8px', height: 'auto', fontSize: '0.7rem' }} onClick={() => { copy(c, 'css-' + name); setHex(c); updateFromHex(c); }} title={`${name}: ${c}`}>{name}</div>)}</div>
              </div>
            </div>
          </div>
        )}

        {/* CONTRAST */}
        {tab === 'contrast' && (
          <div className="pro-panel">
            <div className="pro-panel-header"><h3>? WCAG Contrast Checker</h3></div>
            <div style={{ padding: 16 }}>
              <div className="contrast-grid">
                <div className="contrast-card" style={{ background: hex, color: '#fff' }}><span>White Text</span><strong>{cWhite}:1</strong><span className={`badge ${cWhite >= 7 ? 'badge-success' : cWhite >= 4.5 ? 'badge-success' : cWhite >= 3 ? 'badge-warning' : 'badge-danger'}`}>{cWhite >= 7 ? 'AAA ?' : cWhite >= 4.5 ? 'AA ?' : cWhite >= 3 ? 'AA Large' : 'Fail ?'}</span></div>
                <div className="contrast-card" style={{ background: hex, color: '#000' }}><span>Black Text</span><strong>{cBlack}:1</strong><span className={`badge ${cBlack >= 7 ? 'badge-success' : cBlack >= 4.5 ? 'badge-success' : cBlack >= 3 ? 'badge-warning' : 'badge-danger'}`}>{cBlack >= 7 ? 'AAA ?' : cBlack >= 4.5 ? 'AA ?' : cBlack >= 3 ? 'AA Large' : 'Fail ?'}</span></div>
              </div>
              <div style={{ marginTop: 16, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                <p><strong>WCAG 2.1 Levels:</strong></p>
                <p>AAA: 7:1+ (enhanced) | AA: 4.5:1+ (normal text) | AA Large: 3:1+ (18px+ bold or 24px+)</p>
              </div>
            </div>
          </div>
        )}

        {/* GRADIENT */}
        {tab === 'gradient' && (
          <div className="pro-panel">
            <div className="pro-panel-header"><h3>?? Gradient Builder</h3></div>
            <div style={{ padding: 16 }}>
              <div style={{ height: 100, borderRadius: 'var(--radius-lg)', background: `linear-gradient(${gradAngle}deg, ${hex}, ${gradColor2})`, marginBottom: 16 }} />
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ fontSize: '0.78rem', fontWeight: 600 }}>Color 1</span><input type="color" value={hex} onChange={e => { setHex(e.target.value); updateFromHex(e.target.value); }} style={{ width: 32, height: 24, border: 'none', cursor: 'pointer' }} /></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ fontSize: '0.78rem', fontWeight: 600 }}>Color 2</span><input type="color" value={gradColor2} onChange={e => setGradColor2(e.target.value)} style={{ width: 32, height: 24, border: 'none', cursor: 'pointer' }} /></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ fontSize: '0.78rem', fontWeight: 600 }}>Angle</span><input type="range" min="0" max="360" value={gradAngle} onChange={e => setGradAngle(+e.target.value)} /><span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>{gradAngle}°</span></div>
              </div>
              <div style={{ background: 'var(--surface-alt)', padding: 10, borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: '0.82rem', cursor: 'pointer' }} onClick={() => copy(`linear-gradient(${gradAngle}deg, ${hex}, ${gradColor2})`, 'gradient')}>
                {copied === 'gradient' ? '? Copied!' : `background: linear-gradient(${gradAngle}deg, ${hex}, ${gradColor2});`}
              </div>
            </div>
          </div>
        )}

        {/* SAVED */}
        {tab === 'saved' && (
          <div className="pro-panel">
            <div className="pro-panel-header"><h3>?? Saved Colors</h3>{savedColors.length > 0 && <button className="btn-outline btn-sm" onClick={() => setSavedColors([])}>???</button>}</div>
            {savedColors.length === 0 ? <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Click ?? to save colors here</div> :
              <div style={{ padding: 12, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {savedColors.map((c, i) => <div key={i} style={swatchStyle(c)} onClick={() => { setHex(c); updateFromHex(c); }} title={c}>{c.slice(1)}</div>)}
              </div>}
          </div>
        )}
      </div>
    </ToolPage>
  );
};

export default ColorConverter;
