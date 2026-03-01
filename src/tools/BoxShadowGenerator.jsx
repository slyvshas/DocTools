import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const BoxShadowGenerator = () => {
  const [shadows, setShadows] = useState([
    { x: 0, y: 10, blur: 30, spread: 0, color: '#0000001a', inset: false },
    { x: 0, y: 4, blur: 10, spread: 0, color: '#0000000d', inset: false },
  ]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [bgColor, setBgColor] = useState('#ffffff');
  const [boxColor, setBoxColor] = useState('#ffffff');
  const [borderRadius, setBorderRadius] = useState(16);
  const [copied, setCopied] = useState('');

  const active = shadows[activeIdx] || shadows[0];

  const updateShadow = (field, value) => {
    setShadows(s => s.map((sh, i) => i === activeIdx ? { ...sh, [field]: value } : sh));
  };

  const addShadow = () => {
    setShadows(s => [...s, { x: 0, y: 5, blur: 15, spread: 0, color: '#00000020', inset: false }]);
    setActiveIdx(shadows.length);
  };

  const removeShadow = (i) => {
    if (shadows.length <= 1) return;
    setShadows(s => s.filter((_, j) => j !== i));
    setActiveIdx(Math.max(0, activeIdx - 1));
  };

  const shadowCSS = shadows.map(s => `${s.inset ? 'inset ' : ''}${s.x}px ${s.y}px ${s.blur}px ${s.spread}px ${s.color}`).join(',\n    ');
  const fullCSS = `box-shadow: ${shadowCSS};\nborder-radius: ${borderRadius}px;`;

  const copy = (text, label) => { navigator.clipboard.writeText(text); setCopied(label); setTimeout(() => setCopied(''), 2000); };

  const presets = [
    { name: 'Soft', shadows: [{ x: 0, y: 10, blur: 30, spread: 0, color: '#0000001a', inset: false }] },
    { name: 'Hard', shadows: [{ x: 5, y: 5, blur: 0, spread: 0, color: '#00000040', inset: false }] },
    { name: 'Elevated', shadows: [{ x: 0, y: 20, blur: 60, spread: -15, color: '#00000030', inset: false }] },
    { name: 'Neumorphic', shadows: [{ x: 8, y: 8, blur: 16, spread: 0, color: '#d1d1d1', inset: false }, { x: -8, y: -8, blur: 16, spread: 0, color: '#ffffff', inset: false }] },
    { name: 'Inner Glow', shadows: [{ x: 0, y: 0, blur: 20, spread: -5, color: '#667eea60', inset: true }] },
    { name: 'Layered', shadows: [{ x: 0, y: 1, blur: 3, spread: 0, color: '#0000001a', inset: false }, { x: 0, y: 5, blur: 15, spread: 0, color: '#0000000d', inset: false }, { x: 0, y: 20, blur: 60, spread: -15, color: '#00000010', inset: false }] },
  ];

  const sliders = [
    { key: 'x', label: 'Offset X', min: -100, max: 100, icon: '↔️' },
    { key: 'y', label: 'Offset Y', min: -100, max: 100, icon: '↕️' },
    { key: 'blur', label: 'Blur', min: 0, max: 100, icon: '🌫️' },
    { key: 'spread', label: 'Spread', min: -50, max: 50, icon: '📐' },
  ];

  return (
    <ToolPage title="Box Shadow Generator" description="Design beautiful CSS box shadows with multi-layer support, live preview, and neumorphic presets." icon="🎭" color="#8b5cf6">
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 260, background: bgColor, borderRadius: 16, marginBottom: 16, border: '2px solid var(--border-color)', padding: 40 }}>
        <div style={{ width: 200, height: 200, background: boxColor, borderRadius: borderRadius, boxShadow: shadows.map(s => `${s.inset ? 'inset ' : ''}${s.x}px ${s.y}px ${s.blur}px ${s.spread}px ${s.color}`).join(', '), transition: 'box-shadow 0.2s, border-radius 0.2s' }} />
      </div>

      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-toolbar-left" style={{ gap: 8, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>BG</span>
            <input type="color" value={bgColor} onChange={e => setBgColor(e.target.value)} style={{ width: 32, height: 28, border: 'none', borderRadius: 6, cursor: 'pointer' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Box</span>
            <input type="color" value={boxColor} onChange={e => setBoxColor(e.target.value)} style={{ width: 32, height: 28, border: 'none', borderRadius: 6, cursor: 'pointer' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Radius</span>
            <input type="range" min={0} max={100} value={borderRadius} onChange={e => setBorderRadius(+e.target.value)} className="pw-range" style={{ width: 80 }} />
            <span className="mono" style={{ fontSize: '0.82rem', fontWeight: 600 }}>{borderRadius}px</span>
          </div>
        </div>
        <div className="pro-toolbar-right">
          <button className="btn-outline btn-sm" onClick={addShadow}>➕ Layer</button>
          <button className="btn btn-primary btn-sm" onClick={() => copy(fullCSS, 'css')}>{copied === 'css' ? '✅' : '📋'} Copy CSS</button>
        </div>
      </div>

      <div className="pro-panel" style={{ marginBottom: 16 }}>
        <div className="pro-panel-header"><span>📋 Presets</span></div>
        <div style={{ padding: 12, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {presets.map(p => (
            <button key={p.name} className="pro-seg-btn" onClick={() => { setShadows(p.shadows); setActiveIdx(0); }} style={{ padding: '6px 14px', fontSize: '0.82rem' }}>{p.name}</button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 2fr)', gap: 16, marginBottom: 16 }}>
        <div className="pro-panel">
          <div className="pro-panel-header"><span>📚 Layers</span><span className="pane-meta">{shadows.length}</span></div>
          <div style={{ padding: 8 }}>
            {shadows.map((s, i) => (
              <div key={i} className="pw-result-row" onClick={() => setActiveIdx(i)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', cursor: 'pointer', borderRadius: 8, background: i === activeIdx ? 'var(--accent-primary)10' : 'transparent', border: i === activeIdx ? '1px solid var(--accent-primary)' : '1px solid transparent' }}>
                <div style={{ width: 20, height: 20, borderRadius: 4, background: s.color, border: '1px solid var(--border-color)' }} />
                <span style={{ fontSize: '0.82rem', fontWeight: 600, flex: 1 }}>{s.inset ? 'Inset ' : ''}Shadow {i + 1}</span>
                {shadows.length > 1 && <button onClick={e => { e.stopPropagation(); removeShadow(i); }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>✕</button>}
              </div>
            ))}
          </div>
        </div>

        <div className="pro-panel">
          <div className="pro-panel-header"><span>🎛️ Shadow {activeIdx + 1} Controls</span></div>
          <div style={{ padding: 16 }}>
            {sliders.map(s => (
              <div key={s.key} className="pw-slider-section" style={{ marginBottom: 12 }}>
                <div className="pw-slider-header">
                  <span className="pw-slider-label">{s.icon} {s.label}</span>
                  <span className="pw-slider-value">{active[s.key]}px</span>
                </div>
                <input type="range" min={s.min} max={s.max} value={active[s.key]} onChange={e => updateShadow(s.key, +e.target.value)} className="pw-range" />
              </div>
            ))}
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Color</span>
                <input type="color" value={active.color.slice(0, 7)} onChange={e => updateShadow('color', e.target.value + '40')} style={{ width: 36, height: 32, border: 'none', borderRadius: 6, cursor: 'pointer' }} />
              </div>
              <label className="pw-toggle-card" style={{ cursor: 'pointer', padding: '4px 10px' }} onClick={() => updateShadow('inset', !active.inset)}>
                <span className="pw-toggle-icon" style={{ fontSize: 14 }}>{active.inset ? '✅' : '⬜'}</span>
                <span className="pw-toggle-name">Inset</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="pro-panel">
        <div className="pro-panel-header"><span>📝 CSS Code</span><button className="btn btn-sm btn-primary" onClick={() => copy(fullCSS, 'css2')}>{copied === 'css2' ? '✅' : '📋'} Copy</button></div>
        <div style={{ padding: 16 }}>
          <pre className="mono" style={{ background: 'var(--bg-primary)', padding: 16, borderRadius: 10, fontSize: '0.88rem', whiteSpace: 'pre-wrap', border: '1px solid var(--border-color)' }}>{fullCSS}</pre>
        </div>
      </div>
    </ToolPage>
  );
};

export default BoxShadowGenerator;
