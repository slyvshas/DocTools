import React, { useState, useCallback, useEffect } from 'react';
import ToolPage from '../components/ToolPage';

const hexToRgb = (hex) => {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
};

const rgbToHex = ({ r, g, b }) => '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');

const rgbToHsl = ({ r, g, b }) => {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
  else if (max === gn) h = ((bn - rn) / d + 2) / 6;
  else h = ((rn - gn) / d + 4) / 6;
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
};

const hslToRgb = ({ h, s, l }) => {
  const sn = s / 100, ln = l / 100;
  if (sn === 0) { const v = Math.round(ln * 255); return { r: v, g: v, b: v }; }
  const hue2rgb = (p, q, t) => {
    if (t < 0) t += 1; if (t > 1) t -= 1;
    if (t < 1/6) return p + (q - p) * 6 * t;
    if (t < 1/2) return q;
    if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
    return p;
  };
  const hn = h / 360;
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  return {
    r: Math.round(hue2rgb(p, q, hn + 1/3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1/3) * 255),
  };
};

const generatePalette = (hex, count = 5) => {
  const rgb = hexToRgb(hex);
  const hsl = rgbToHsl(rgb);
  const shades = [];
  for (let i = 0; i < count; i++) {
    const lightness = Math.max(5, Math.min(95, hsl.l - 30 + (60 / (count - 1)) * i));
    shades.push(rgbToHex(hslToRgb({ h: hsl.h, s: hsl.s, l: Math.round(lightness) })));
  }
  return shades;
};

const getContrastRatio = (hex1, hex2) => {
  const luminance = ({ r, g, b }) => {
    const [rs, gs, bs] = [r, g, b].map((c) => {
      c /= 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  };
  const l1 = luminance(hexToRgb(hex1));
  const l2 = luminance(hexToRgb(hex2));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return ((lighter + 0.05) / (darker + 0.05)).toFixed(2);
};

const ColorConverter = () => {
  const [hex, setHex] = useState('#2563eb');
  const [rgb, setRgb] = useState({ r: 37, g: 99, b: 235 });
  const [hsl, setHsl] = useState({ h: 217, s: 83, l: 53 });
  const [copied, setCopied] = useState('');

  const updateFromHex = useCallback((h) => {
    try {
      const r = hexToRgb(h);
      setRgb(r);
      setHsl(rgbToHsl(r));
    } catch {}
  }, []);

  const updateFromRgb = useCallback((newRgb) => {
    setRgb(newRgb);
    setHex(rgbToHex(newRgb));
    setHsl(rgbToHsl(newRgb));
  }, []);

  const updateFromHsl = useCallback((newHsl) => {
    setHsl(newHsl);
    const r = hslToRgb(newHsl);
    setRgb(r);
    setHex(rgbToHex(r));
  }, []);

  useEffect(() => { updateFromHex(hex); }, []);

  const palette = generatePalette(hex);
  const contrastWhite = getContrastRatio(hex, '#ffffff');
  const contrastBlack = getContrastRatio(hex, '#000000');

  const copy = (text, label) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(''), 1500);
  };

  const randomColor = () => {
    const h = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
    setHex(h);
    updateFromHex(h);
  };

  return (
    <ToolPage title="Color Converter" description="Convert between HEX, RGB, and HSL color formats. Generate palettes and check contrast ratios." icon="🎨" color="#d946ef">
      <div className="tool-workspace">
        <div className="color-preview-large" style={{ background: hex }}>
          <span style={{ color: contrastWhite > contrastBlack ? '#fff' : '#000', fontWeight: 700, fontSize: '1.5rem' }}>{hex}</span>
        </div>

        <div className="color-inputs">
          <div className="color-input-group">
            <label>🎨 HEX</label>
            <div className="color-input-row">
              <input type="color" value={hex} onChange={(e) => { setHex(e.target.value); updateFromHex(e.target.value); }} className="color-picker-native" />
              <input type="text" value={hex} onChange={(e) => { setHex(e.target.value); if (/^#[0-9a-f]{6}$/i.test(e.target.value)) updateFromHex(e.target.value); }} className="color-text-input mono" />
              <button className="btn btn-sm btn-outline" onClick={() => copy(hex, 'hex')}>{copied === 'hex' ? '✅' : '📋'}</button>
            </div>
          </div>

          <div className="color-input-group">
            <label>🔴 RGB</label>
            <div className="color-sliders">
              {['r', 'g', 'b'].map((ch) => (
                <div key={ch} className="slider-row">
                  <span className="slider-label">{ch.toUpperCase()}</span>
                  <input type="range" min="0" max="255" value={rgb[ch]} onChange={(e) => updateFromRgb({ ...rgb, [ch]: +e.target.value })} />
                  <input type="number" min="0" max="255" value={rgb[ch]} onChange={(e) => updateFromRgb({ ...rgb, [ch]: +e.target.value })} className="slider-num" />
                </div>
              ))}
            </div>
            <button className="btn btn-sm btn-outline" onClick={() => copy(`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`, 'rgb')}>{copied === 'rgb' ? '✅' : '📋'} {`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`}</button>
          </div>

          <div className="color-input-group">
            <label>🌈 HSL</label>
            <div className="color-sliders">
              {[
                { key: 'h', label: 'H', max: 360 },
                { key: 's', label: 'S', max: 100 },
                { key: 'l', label: 'L', max: 100 },
              ].map(({ key, label, max }) => (
                <div key={key} className="slider-row">
                  <span className="slider-label">{label}</span>
                  <input type="range" min="0" max={max} value={hsl[key]} onChange={(e) => updateFromHsl({ ...hsl, [key]: +e.target.value })} />
                  <input type="number" min="0" max={max} value={hsl[key]} onChange={(e) => updateFromHsl({ ...hsl, [key]: +e.target.value })} className="slider-num" />
                </div>
              ))}
            </div>
            <button className="btn btn-sm btn-outline" onClick={() => copy(`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`, 'hsl')}>{copied === 'hsl' ? '✅' : '📋'} {`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`}</button>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', margin: '1rem 0' }}>
          <button className="btn btn-primary" onClick={randomColor}>🎲 Random Color</button>
        </div>

        <div className="color-section">
          <h3>🎨 Shades Palette</h3>
          <div className="color-palette">
            {palette.map((c, i) => (
              <div key={i} className="palette-swatch" style={{ background: c }} onClick={() => copy(c, 'swatch-' + i)} title={c}>
                <span style={{ color: getContrastRatio(c, '#ffffff') > getContrastRatio(c, '#000000') ? '#fff' : '#000' }}>{c}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="color-section">
          <h3>♿ Contrast Ratios</h3>
          <div className="contrast-grid">
            <div className="contrast-card" style={{ background: hex, color: '#fff' }}>
              <span>White Text</span>
              <strong>{contrastWhite}:1</strong>
              <span className={`badge ${contrastWhite >= 4.5 ? 'badge-success' : contrastWhite >= 3 ? 'badge-warning' : 'badge-danger'}`}>
                {contrastWhite >= 4.5 ? 'AA ✓' : contrastWhite >= 3 ? 'Large AA' : 'Fail'}
              </span>
            </div>
            <div className="contrast-card" style={{ background: hex, color: '#000' }}>
              <span>Black Text</span>
              <strong>{contrastBlack}:1</strong>
              <span className={`badge ${contrastBlack >= 4.5 ? 'badge-success' : contrastBlack >= 3 ? 'badge-warning' : 'badge-danger'}`}>
                {contrastBlack >= 4.5 ? 'AA ✓' : contrastBlack >= 3 ? 'Large AA' : 'Fail'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </ToolPage>
  );
};

export default ColorConverter;
