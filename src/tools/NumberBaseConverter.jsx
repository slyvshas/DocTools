import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const NumberBaseConverter = () => {
  const [input, setInput] = useState('');
  const [fromBase, setFromBase] = useState(10);
  const [copied, setCopied] = useState('');
  const [error, setError] = useState('');

  const bases = [
    { value: 2, label: 'Binary', prefix: '0b', icon: '💻' },
    { value: 8, label: 'Octal', prefix: '0o', icon: '8️⃣' },
    { value: 10, label: 'Decimal', prefix: '', icon: '🔢' },
    { value: 16, label: 'Hexadecimal', prefix: '0x', icon: '🔤' },
  ];

  const getDecimalValue = () => {
    if (!input.trim()) return null;
    try {
      const clean = input.trim().replace(/^(0x|0b|0o)/i, '');
      const val = parseInt(clean, fromBase);
      if (isNaN(val)) return null;
      return val;
    } catch { return null; }
  };

  const dec = getDecimalValue();

  const conversions = dec !== null ? [
    { base: 2, label: 'Binary', prefix: '0b', value: dec.toString(2), icon: '💻' },
    { base: 8, label: 'Octal', prefix: '0o', value: dec.toString(8), icon: '8️⃣' },
    { base: 10, label: 'Decimal', prefix: '', value: dec.toString(10), icon: '🔢' },
    { base: 16, label: 'Hexadecimal', prefix: '0x', value: dec.toString(16).toUpperCase(), icon: '🔤' },
    { base: 32, label: 'Base32', prefix: '', value: dec.toString(32).toUpperCase(), icon: '📊' },
    { base: 36, label: 'Base36', prefix: '', value: dec.toString(36).toUpperCase(), icon: '🅰️' },
  ] : [];

  const bitInfo = dec !== null && dec >= 0 ? {
    bits: dec.toString(2).length,
    bytes: Math.ceil(dec.toString(2).length / 8),
    binary8: dec.toString(2).padStart(8, '0'),
    binary16: dec.toString(2).padStart(16, '0'),
    binary32: dec.toString(2).padStart(32, '0'),
  } : null;

  const copy = (text, label) => { navigator.clipboard.writeText(text); setCopied(label); setTimeout(() => setCopied(''), 2000); };

  const presets = [
    { label: '255', base: 10 },
    { label: 'FF', base: 16 },
    { label: '11111111', base: 2 },
    { label: '42', base: 10 },
    { label: '1024', base: 10 },
    { label: 'DEADBEEF', base: 16 },
  ];

  return (
    <ToolPage title="Number Base Converter" description="Convert numbers between binary, octal, decimal, hex, and more with bit analysis." icon="🔢" color="#6366f1">
      <div className="pro-panel" style={{ marginBottom: 16 }}>
        <div className="pro-panel-header"><span>🔧 Input</span></div>
        <div style={{ padding: 16 }}>
          <div style={{ display: 'flex', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 300px' }}>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>Number</label>
              <input value={input} onChange={e => { setInput(e.target.value); setError(''); }} placeholder="Enter a number..." className="code-textarea mono" style={{ height: 48, padding: '10px 14px', fontSize: '1.1rem', width: '100%' }} />
            </div>
            <div>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>From Base</label>
              <div className="pro-btn-group">
                {bases.map(b => (
                  <button key={b.value} className={`pro-seg-btn ${fromBase === b.value ? 'active' : ''}`} onClick={() => setFromBase(b.value)} style={{ padding: '10px 14px' }}>{b.icon} {b.label}</button>
                ))}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {presets.map((p, i) => (
              <button key={i} className="pro-seg-btn" onClick={() => { setInput(p.label); setFromBase(p.base); }} style={{ padding: '4px 12px', fontSize: '0.82rem' }}>{p.label} (base {p.base})</button>
            ))}
          </div>
        </div>
      </div>

      {dec !== null && (
        <>
          <div className="pro-panel" style={{ marginBottom: 16 }}>
            <div className="pro-panel-header"><span>📊 Conversions</span></div>
            <div style={{ padding: 12 }}>
              {conversions.map(c => (
                <div key={c.base} className="pw-result-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', cursor: 'pointer' }} onClick={() => copy(c.prefix + c.value, c.label)}>
                  <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-secondary)', minWidth: 120 }}>{c.icon} {c.label}</span>
                  <span className="mono" style={{ fontSize: '1rem', fontWeight: 600, wordBreak: 'break-all' }}>
                    <span style={{ opacity: 0.5 }}>{c.prefix}</span>{c.value}
                  </span>
                  {copied === c.label && <span style={{ fontSize: '0.8rem', marginLeft: 8 }}>✅</span>}
                </div>
              ))}
            </div>
          </div>

          {bitInfo && (
            <div className="pro-panel">
              <div className="pro-panel-header"><span>💻 Bit Analysis</span></div>
              <div style={{ padding: 16 }}>
                <div className="pro-stats-row" style={{ marginBottom: 16 }}>
                  <div className="pro-stat-chip"><span className="pro-stat-emoji">📏</span><div><span className="pro-stat-val">{bitInfo.bits}</span><span className="pro-stat-key">Bits</span></div></div>
                  <div className="pro-stat-chip"><span className="pro-stat-emoji">📦</span><div><span className="pro-stat-val">{bitInfo.bytes}</span><span className="pro-stat-key">Bytes</span></div></div>
                  <div className="pro-stat-chip"><span className="pro-stat-emoji">🔢</span><div><span className="pro-stat-val">{dec.toLocaleString()}</span><span className="pro-stat-key">Decimal</span></div></div>
                </div>
                {[
                  { label: '8-bit', value: bitInfo.binary8 },
                  { label: '16-bit', value: bitInfo.binary16 },
                  { label: '32-bit', value: bitInfo.binary32 },
                ].map(b => (
                  <div key={b.label} style={{ marginBottom: 8 }}>
                    <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{b.label}</span>
                    <div className="mono" style={{ fontSize: '0.9rem', background: 'var(--bg-primary)', borderRadius: 8, padding: '8px 12px', marginTop: 4, wordBreak: 'break-all', letterSpacing: 1, cursor: 'pointer', border: '1px solid var(--border-color)' }} onClick={() => copy(b.value, b.label)}>
                      {b.value.replace(/(.{4})/g, '$1 ').trim()}
                      {copied === b.label && <span style={{ marginLeft: 8 }}>✅</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {input.trim() && dec === null && (
        <div className="pro-error" style={{ marginTop: 12 }}><span className="pro-error-icon">⚠️</span><div><strong>Invalid number</strong><p>Cannot parse "{input}" as base {fromBase}</p></div></div>
      )}
    </ToolPage>
  );
};

export default NumberBaseConverter;
