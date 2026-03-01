import React, { useState, useEffect } from 'react';
import ToolPage from '../components/ToolPage';

const EpochConverter = () => {
  const [epoch, setEpoch] = useState('');
  const [unit, setUnit] = useState('seconds');
  const [dateStr, setDateStr] = useState('');
  const [result, setResult] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [copied, setCopied] = useState('');

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const currentEpoch = Math.floor(now / 1000);

  const epochToDate = () => {
    if (!epoch.trim()) return;
    const val = parseInt(epoch);
    const ms = unit === 'seconds' ? val * 1000 : unit === 'milliseconds' ? val : val * 1000000;
    const d = new Date(ms);
    if (isNaN(d.getTime())) return;
    setResult({
      type: 'epoch-to-date',
      date: d,
      utc: d.toUTCString(),
      iso: d.toISOString(),
      local: d.toLocaleString(),
      relative: getRelative(d),
    });
  };

  const dateToEpoch = () => {
    if (!dateStr.trim()) return;
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return;
    setResult({
      type: 'date-to-epoch',
      date: d,
      seconds: Math.floor(d.getTime() / 1000),
      milliseconds: d.getTime(),
      iso: d.toISOString(),
      utc: d.toUTCString(),
      relative: getRelative(d),
    });
  };

  const getRelative = (date) => {
    const diff = Date.now() - date.getTime();
    const abs = Math.abs(diff);
    const suffix = diff > 0 ? 'ago' : 'from now';
    if (abs < 60000) return `${Math.floor(abs / 1000)} seconds ${suffix}`;
    if (abs < 3600000) return `${Math.floor(abs / 60000)} minutes ${suffix}`;
    if (abs < 86400000) return `${Math.floor(abs / 3600000)} hours ${suffix}`;
    if (abs < 2592000000) return `${Math.floor(abs / 86400000)} days ${suffix}`;
    if (abs < 31536000000) return `${Math.floor(abs / 2592000000)} months ${suffix}`;
    return `${Math.floor(abs / 31536000000)} years ${suffix}`;
  };

  const copy = (text, label) => { navigator.clipboard.writeText(String(text)); setCopied(label); setTimeout(() => setCopied(''), 2000); };

  const presets = [
    { label: 'Y2K', epoch: '946684800' },
    { label: 'Unix Birth', epoch: '0' },
    { label: '2038 Bug', epoch: '2147483647' },
    { label: 'Moon Landing', epoch: '-14182940' },
    { label: '2025-01-01', epoch: '1735689600' },
  ];

  return (
    <ToolPage title="Epoch / Unix Timestamp Converter" description="Convert between Unix timestamps and human-readable dates with live clock and relative time." icon="🕰️" color="#d97706">
      <div className="pro-panel" style={{ marginBottom: 16 }}>
        <div className="pro-panel-header"><span>⏱️ Current Epoch</span></div>
        <div style={{ padding: 16, textAlign: 'center' }}>
          <div className="mono" style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--accent-primary)', cursor: 'pointer' }} onClick={() => copy(currentEpoch, 'current')}>
            {currentEpoch}
            {copied === 'current' && <span style={{ fontSize: '0.8rem', marginLeft: 8 }}>✅</span>}
          </div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: 4 }}>{new Date(now).toLocaleString()} — Click to copy</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 16, marginBottom: 16 }}>
        <div className="pro-panel">
          <div className="pro-panel-header"><span>🔢 Epoch → Date</span></div>
          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <input value={epoch} onChange={e => setEpoch(e.target.value)} placeholder="Enter epoch timestamp..." className="code-textarea mono" style={{ height: 44, padding: '10px 14px', fontSize: '1rem' }} />
            <div className="pro-btn-group">
              {['seconds', 'milliseconds'].map(u => (
                <button key={u} className={`pro-seg-btn ${unit === u ? 'active' : ''}`} onClick={() => setUnit(u)} style={{ textTransform: 'capitalize' }}>{u}</button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {presets.map(p => (
                <button key={p.label} className="pro-seg-btn" onClick={() => { setEpoch(p.epoch); }} style={{ padding: '4px 10px', fontSize: '0.78rem' }}>{p.label}</button>
              ))}
            </div>
            <button className="btn btn-primary" onClick={epochToDate}>🔄 Convert to Date</button>
          </div>
        </div>
        <div className="pro-panel">
          <div className="pro-panel-header"><span>📅 Date → Epoch</span></div>
          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <input type="datetime-local" value={dateStr} onChange={e => setDateStr(e.target.value)} className="code-textarea" style={{ height: 44, padding: '10px 14px', fontSize: '1rem' }} />
            <button className="btn-outline" onClick={() => {
              const now = new Date();
              const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
              setDateStr(local);
            }}>📌 Use Current Time</button>
            <button className="btn btn-primary" onClick={dateToEpoch}>🔄 Convert to Epoch</button>
          </div>
        </div>
      </div>

      {result && (
        <div className="pro-panel">
          <div className="pro-panel-header"><span>📊 Result</span></div>
          <div style={{ padding: 12 }}>
            {result.type === 'epoch-to-date' ? (
              <>
                {[
                  { label: 'Local', value: result.local, key: 'local' },
                  { label: 'UTC', value: result.utc, key: 'utc' },
                  { label: 'ISO 8601', value: result.iso, key: 'iso' },
                  { label: 'Relative', value: result.relative, key: 'rel' },
                ].map(r => (
                  <div key={r.key} className="pw-result-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', cursor: 'pointer' }} onClick={() => copy(r.value, r.key)}>
                    <span style={{ fontWeight: 600, color: 'var(--text-secondary)', minWidth: 80 }}>{r.label}</span>
                    <span className="mono" style={{ fontSize: '0.92rem' }}>{r.value}</span>
                    {copied === r.key && <span style={{ fontSize: '0.8rem' }}>✅</span>}
                  </div>
                ))}
              </>
            ) : (
              <>
                {[
                  { label: 'Seconds', value: result.seconds, key: 'sec' },
                  { label: 'Milliseconds', value: result.milliseconds, key: 'ms' },
                  { label: 'ISO 8601', value: result.iso, key: 'iso' },
                  { label: 'UTC', value: result.utc, key: 'utc' },
                  { label: 'Relative', value: result.relative, key: 'rel' },
                ].map(r => (
                  <div key={r.key} className="pw-result-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', cursor: 'pointer' }} onClick={() => copy(String(r.value), r.key)}>
                    <span style={{ fontWeight: 600, color: 'var(--text-secondary)', minWidth: 100 }}>{r.label}</span>
                    <span className="mono" style={{ fontSize: '0.92rem' }}>{r.value}</span>
                    {copied === r.key && <span style={{ fontSize: '0.8rem' }}>✅</span>}
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      )}
    </ToolPage>
  );
};

export default EpochConverter;
