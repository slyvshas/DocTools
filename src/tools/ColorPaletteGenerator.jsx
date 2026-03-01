import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const ColorPaletteGenerator = () => {
  const [baseColor, setBaseColor] = useState('#667eea');
  const [harmony, setHarmony] = useState('analogous');
  const [palette, setPalette] = useState([]);
  const [saved, setSaved] = useState([]);
  const [copied, setCopied] = useState('');

  const hexToHsl = (hex) => {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;
    if (max === min) { h = s = 0; } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
        case g: h = ((b - r) / d + 2) / 6; break;
        case b: h = ((r - g) / d + 4) / 6; break;
      }
    }
    return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
  };

  const hslToHex = (h, s, l) => {
    h = ((h % 360) + 360) % 360;
    s = Math.max(0, Math.min(100, s)) / 100;
    l = Math.max(0, Math.min(100, l)) / 100;
    const f = (n) => {
      const k = (n + h / 30) % 12;
      const a = s * Math.min(l, 1 - l);
      return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
    };
    return '#' + [f(0), f(8), f(4)].map(x => x.toString(16).padStart(2, '0')).join('');
  };

  const generatePalette = () => {
    const [h, s, l] = hexToHsl(baseColor);
    let colors = [];
    switch (harmony) {
      case 'analogous': colors = [-30, -15, 0, 15, 30].map(d => hslToHex(h + d, s, l)); break;
      case 'complementary': colors = [0, 180].map(d => hslToHex(h + d, s, l)); break;
      case 'triadic': colors = [0, 120, 240].map(d => hslToHex(h + d, s, l)); break;
      case 'tetradic': colors = [0, 90, 180, 270].map(d => hslToHex(h + d, s, l)); break;
      case 'split-complementary': colors = [0, 150, 210].map(d => hslToHex(h + d, s, l)); break;
      case 'monochromatic': colors = [-20, -10, 0, 10, 20].map(d => hslToHex(h, s, Math.max(10, Math.min(90, l + d)))); break;
      case 'shades': colors = [90, 70, 50, 30, 10].map(lv => hslToHex(h, s, lv)); break;
      case 'warm': colors = [0, 15, 30, 45, 60].map(d => hslToHex(h + d, Math.min(100, s + 10), l)); break;
      case 'cool': colors = [180, 195, 210, 225, 240].map(d => hslToHex(d, s, l)); break;
      default: colors = [0, 72, 144, 216, 288].map(d => hslToHex(h + d, s, l));
    }
    setPalette(colors);
  };

  const randomColor = () => setBaseColor('#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0'));

  const copy = (text, label) => { navigator.clipboard.writeText(text); setCopied(label); setTimeout(() => setCopied(''), 2000); };

  const savePalette = () => { if (palette.length > 0) setSaved(s => [...s, palette]); };

  const hexToRgb = (hex) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgb(${r}, ${g}, ${b})`;
  };

  const getLuminance = (hex) => {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    return 0.299 * r + 0.587 * g + 0.114 * b;
  };

  React.useEffect(() => { generatePalette(); }, [baseColor, harmony]);

  return (
    <ToolPage title="Color Palette Generator" description="Generate harmonious color palettes with multiple color theory modes, export options, and palette saving." icon="🎨" color="#ec4899">
      {palette.length > 0 && (
        <div style={{ display: 'flex', borderRadius: 16, overflow: 'hidden', height: 180, marginBottom: 16, border: '2px solid var(--border-color)' }}>
          {palette.map((c, i) => (
            <div key={i} style={{ flex: 1, background: c, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'flex 0.2s' }} onClick={() => copy(c, 'pal' + i)}>
              <span style={{ fontSize: '1rem', fontWeight: 700, color: getLuminance(c) > 0.5 ? '#000' : '#fff', textShadow: '0 1px 3px rgba(0,0,0,0.3)' }}>{c.toUpperCase()}</span>
              {copied === 'pal' + i && <span style={{ fontSize: '0.75rem', color: getLuminance(c) > 0.5 ? '#000' : '#fff', marginTop: 4 }}>✅ Copied</span>}
            </div>
          ))}
        </div>
      )}

      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-toolbar-left" style={{ gap: 8, flexWrap: 'wrap' }}>
          <input type="color" value={baseColor} onChange={e => setBaseColor(e.target.value)} style={{ width: 44, height: 36, border: 'none', borderRadius: 8, cursor: 'pointer' }} />
          <input value={baseColor} onChange={e => /^#[0-9a-f]{6}$/i.test(e.target.value) && setBaseColor(e.target.value)} className="code-textarea mono" style={{ height: 36, width: 100, padding: '6px 10px', fontSize: '0.88rem' }} />
        </div>
        <div className="pro-toolbar-right">
          <button className="btn-outline btn-sm" onClick={randomColor}>🎲 Random</button>
          <button className="btn-outline btn-sm" onClick={savePalette}>💾 Save</button>
          <button className="btn btn-primary btn-sm" onClick={() => copy(palette.join(', '), 'all')}>{copied === 'all' ? '✅' : '📋'} All</button>
        </div>
      </div>

      <div className="pro-panel" style={{ marginBottom: 16 }}>
        <div className="pro-panel-header"><span>🎵 Harmony Mode</span></div>
        <div style={{ padding: 12, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {['analogous', 'complementary', 'triadic', 'tetradic', 'split-complementary', 'monochromatic', 'shades', 'warm', 'cool'].map(h => (
            <button key={h} className={`pro-seg-btn ${harmony === h ? 'active' : ''}`} onClick={() => setHarmony(h)} style={{ padding: '6px 14px', fontSize: '0.82rem', textTransform: 'capitalize' }}>{h}</button>
          ))}
        </div>
      </div>

      {palette.length > 0 && (
        <div className="pro-panel" style={{ marginBottom: 16 }}>
          <div className="pro-panel-header"><span>📊 Color Details</span></div>
          <div style={{ padding: 12 }}>
            {palette.map((c, i) => {
              const [h, s, l] = hexToHsl(c);
              return (
                <div key={i} className="pw-result-row" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', cursor: 'pointer' }} onClick={() => copy(c, 'det' + i)}>
                  <div style={{ width: 36, height: 36, borderRadius: 8, background: c, border: '1px solid var(--border-color)', flexShrink: 0 }} />
                  <span className="mono" style={{ fontSize: '0.88rem', fontWeight: 700, minWidth: 80 }}>{c.toUpperCase()}</span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{hexToRgb(c)}</span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>hsl({h}, {s}%, {l}%)</span>
                  {copied === 'det' + i && <span style={{ marginLeft: 'auto', fontSize: '0.8rem' }}>✅</span>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {saved.length > 0 && (
        <div className="pro-panel">
          <div className="pro-panel-header"><span>💾 Saved Palettes</span><span className="pane-meta">{saved.length}</span></div>
          <div style={{ padding: 12 }}>
            {saved.map((pal, i) => (
              <div key={i} style={{ display: 'flex', borderRadius: 10, overflow: 'hidden', height: 40, marginBottom: 6, cursor: 'pointer', border: '1px solid var(--border-color)' }} onClick={() => { setPalette(pal); setBaseColor(pal[Math.floor(pal.length / 2)]); }}>
                {pal.map((c, j) => <div key={j} style={{ flex: 1, background: c }} />)}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="pro-panel" style={{ marginTop: 16 }}>
        <div className="pro-panel-header"><span>📝 CSS Variables</span><button className="btn btn-sm btn-primary" onClick={() => copy(palette.map((c, i) => `  --color-${i + 1}: ${c};`).join('\n'), 'vars')}>{copied === 'vars' ? '✅' : '📋'} Copy</button></div>
        <div style={{ padding: 16 }}>
          <pre className="mono" style={{ background: 'var(--bg-primary)', padding: 16, borderRadius: 10, fontSize: '0.88rem', whiteSpace: 'pre-wrap', border: '1px solid var(--border-color)' }}>
{`:root {\n${palette.map((c, i) => `  --color-${i + 1}: ${c};`).join('\n')}\n}`}
          </pre>
        </div>
      </div>
    </ToolPage>
  );
};

export default ColorPaletteGenerator;
