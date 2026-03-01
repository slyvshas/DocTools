import React, { useState, useRef } from 'react';
import ToolPage from '../components/ToolPage';

const GradientGenerator = () => {
  const [type, setType] = useState('linear');
  const [angle, setAngle] = useState(135);
  const [stops, setStops] = useState([
    { color: '#667eea', position: 0 },
    { color: '#764ba2', position: 50 },
    { color: '#f093fb', position: 100 },
  ]);
  const [copied, setCopied] = useState('');

  const updateStop = (i, field, value) => setStops(s => s.map((st, j) => j === i ? { ...st, [field]: value } : st));
  const addStop = () => setStops(s => [...s, { color: '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0'), position: 50 }]);
  const removeStop = (i) => stops.length > 2 && setStops(s => s.filter((_, j) => j !== i));

  const gradient = type === 'linear'
    ? `linear-gradient(${angle}deg, ${stops.map(s => `${s.color} ${s.position}%`).join(', ')})`
    : type === 'radial'
    ? `radial-gradient(circle, ${stops.map(s => `${s.color} ${s.position}%`).join(', ')})`
    : `conic-gradient(from ${angle}deg, ${stops.map(s => `${s.color} ${s.position}%`).join(', ')})`;

  const cssCode = `background: ${gradient};`;

  const copy = (text, label) => { navigator.clipboard.writeText(text); setCopied(label); setTimeout(() => setCopied(''), 2000); };

  const presets = [
    { name: 'Sunset', stops: [{ color: '#ff6b6b', position: 0 }, { color: '#ffa500', position: 50 }, { color: '#ffd93d', position: 100 }], angle: 135 },
    { name: 'Ocean', stops: [{ color: '#667eea', position: 0 }, { color: '#764ba2', position: 100 }], angle: 135 },
    { name: 'Forest', stops: [{ color: '#11998e', position: 0 }, { color: '#38ef7d', position: 100 }], angle: 135 },
    { name: 'Midnight', stops: [{ color: '#0f0c29', position: 0 }, { color: '#302b63', position: 50 }, { color: '#24243e', position: 100 }], angle: 135 },
    { name: 'Peach', stops: [{ color: '#ed6ea0', position: 0 }, { color: '#ec8c69', position: 100 }], angle: 135 },
    { name: 'Northern', stops: [{ color: '#43cea2', position: 0 }, { color: '#185a9d', position: 100 }], angle: 135 },
    { name: 'Fire', stops: [{ color: '#f12711', position: 0 }, { color: '#f5af19', position: 100 }], angle: 90 },
    { name: 'Cotton Candy', stops: [{ color: '#B8CEFF', position: 0 }, { color: '#F5E6FF', position: 50 }, { color: '#FFD6E8', position: 100 }], angle: 135 },
  ];

  const applyPreset = (p) => { setStops(p.stops); setAngle(p.angle); };

  const randomGradient = () => {
    const rc = () => '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
    const count = 2 + Math.floor(Math.random() * 2);
    setStops(Array.from({ length: count }, (_, i) => ({ color: rc(), position: Math.round((i / (count - 1)) * 100) })));
    setAngle(Math.floor(Math.random() * 360));
  };

  return (
    <ToolPage title="CSS Gradient Generator" description="Create stunning CSS gradients with live preview, presets, and multi-stop color control." icon="🌈" color="#f59e0b">
      <div style={{ borderRadius: 16, overflow: 'hidden', height: 200, background: gradient, marginBottom: 16, border: '2px solid var(--border-color)', position: 'relative' }}>
        <div style={{ position: 'absolute', bottom: 12, right: 12, display: 'flex', gap: 6 }}>
          <button className="btn btn-sm btn-primary" onClick={() => copy(cssCode, 'css')} style={{ backdropFilter: 'blur(10px)' }}>{copied === 'css' ? '✅' : '📋'} CSS</button>
          <button className="btn-outline btn-sm" onClick={randomGradient} style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.3)', color: '#fff' }}>🎲 Random</button>
        </div>
      </div>

      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-toolbar-left" style={{ gap: 8 }}>
          <div className="pro-btn-group">
            {['linear', 'radial', 'conic'].map(t => (
              <button key={t} className={`pro-seg-btn ${type === t ? 'active' : ''}`} onClick={() => setType(t)} style={{ textTransform: 'capitalize' }}>{t}</button>
            ))}
          </div>
          {(type === 'linear' || type === 'conic') && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Angle</span>
              <input type="range" min={0} max={360} value={angle} onChange={e => setAngle(+e.target.value)} className="pw-range" style={{ width: 120 }} />
              <span className="mono" style={{ fontSize: '0.85rem', minWidth: 40, fontWeight: 600 }}>{angle}°</span>
            </div>
          )}
        </div>
        <div className="pro-toolbar-right">
          <button className="btn-outline btn-sm" onClick={addStop}>➕ Add Stop</button>
        </div>
      </div>

      <div className="pro-panel" style={{ marginBottom: 16 }}>
        <div className="pro-panel-header"><span>📋 Presets</span></div>
        <div style={{ padding: 12, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {presets.map(p => (
            <button key={p.name} onClick={() => applyPreset(p)} style={{ padding: '6px 14px', borderRadius: 10, border: '2px solid var(--border-color)', background: `linear-gradient(135deg, ${p.stops.map(s => s.color).join(', ')})`, color: '#fff', fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer', textShadow: '0 1px 3px rgba(0,0,0,0.5)', minWidth: 80 }}>
              {p.name}
            </button>
          ))}
        </div>
      </div>

      <div className="pro-panel" style={{ marginBottom: 16 }}>
        <div className="pro-panel-header"><span>🎨 Color Stops</span><span className="pane-meta">{stops.length} stops</span></div>
        <div style={{ padding: 12 }}>
          {stops.map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 12px', borderRadius: 10, marginBottom: 6, background: 'var(--bg-primary)' }}>
              <input type="color" value={s.color} onChange={e => updateStop(i, 'color', e.target.value)} style={{ width: 44, height: 36, border: 'none', borderRadius: 8, cursor: 'pointer' }} />
              <input value={s.color} onChange={e => updateStop(i, 'color', e.target.value)} className="code-textarea mono" style={{ height: 36, width: 100, padding: '6px 10px', fontSize: '0.88rem' }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1 }}>
                <input type="range" min={0} max={100} value={s.position} onChange={e => updateStop(i, 'position', +e.target.value)} className="pw-range" style={{ flex: 1 }} />
                <span className="mono" style={{ fontSize: '0.82rem', minWidth: 35, fontWeight: 600 }}>{s.position}%</span>
              </div>
              {stops.length > 2 && <button className="btn-outline btn-sm" onClick={() => removeStop(i)} style={{ padding: '4px 8px' }}>✕</button>}
            </div>
          ))}
        </div>
      </div>

      <div className="pro-panel">
        <div className="pro-panel-header"><span>📝 CSS Code</span><button className="btn btn-sm btn-primary" onClick={() => copy(cssCode, 'css2')}>{copied === 'css2' ? '✅' : '📋'} Copy</button></div>
        <div style={{ padding: 16 }}>
          <pre className="mono" style={{ background: 'var(--bg-primary)', padding: 16, borderRadius: 10, fontSize: '0.9rem', whiteSpace: 'pre-wrap', border: '1px solid var(--border-color)' }}>{cssCode}</pre>
        </div>
      </div>
    </ToolPage>
  );
};

export default GradientGenerator;
