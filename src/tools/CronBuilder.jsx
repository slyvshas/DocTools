import React, { useState, useEffect } from 'react';
import cronstrue from 'cronstrue';
import ToolPage from '../components/ToolPage';

const CronBuilder = () => {
  const [parts, setParts] = useState({ minute: '*', hour: '*', day: '*', month: '*', weekday: '*' });
  const [expression, setExpression] = useState('* * * * *');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [next5, setNext5] = useState([]);

  const presets = [
    { label: 'Every Minute', cron: '* * * * *' },
    { label: 'Every Hour', cron: '0 * * * *' },
    { label: 'Every Day 00:00', cron: '0 0 * * *' },
    { label: 'Every Monday', cron: '0 9 * * 1' },
    { label: 'Every Weekday 9AM', cron: '0 9 * * 1-5' },
    { label: 'Twice Daily', cron: '0 9,18 * * *' },
    { label: 'Every 5 Min', cron: '*/5 * * * *' },
    { label: 'Every 15 Min', cron: '*/15 * * * *' },
    { label: 'Every 30 Min', cron: '*/30 * * * *' },
    { label: 'Monthly 1st', cron: '0 0 1 * *' },
    { label: 'Quarterly', cron: '0 0 1 1,4,7,10 *' },
    { label: 'Yearly Jan 1', cron: '0 0 1 1 *' },
  ];

  useEffect(() => {
    const expr = `${parts.minute} ${parts.hour} ${parts.day} ${parts.month} ${parts.weekday}`;
    setExpression(expr);
    try {
      const desc = cronstrue.toString(expr, { use24HourTimeFormat: false });
      setDescription(desc);
      setError('');
      computeNextRuns(expr);
    } catch (e) {
      setDescription('');
      setError(e.message || 'Invalid cron expression');
      setNext5([]);
    }
  }, [parts]);

  const computeNextRuns = (cron) => {
    try {
      const [min, hr, dom, mon, dow] = cron.split(' ');
      const runs = [];
      let d = new Date();
      d.setSeconds(0); d.setMilliseconds(0);
      for (let i = 0; i < 525960 && runs.length < 5; i++) {
        d = new Date(d.getTime() + 60000);
        if (!matchField(min, d.getMinutes(), 0, 59)) continue;
        if (!matchField(hr, d.getHours(), 0, 23)) continue;
        if (!matchField(dom, d.getDate(), 1, 31)) continue;
        if (!matchField(mon, d.getMonth() + 1, 1, 12)) continue;
        if (!matchField(dow, d.getDay(), 0, 6)) continue;
        runs.push(new Date(d));
      }
      setNext5(runs);
    } catch { setNext5([]); }
  };

  const matchField = (field, value, min, max) => {
    if (field === '*') return true;
    return field.split(',').some(part => {
      if (part.includes('/')) {
        const [range, step] = part.split('/');
        const s = parseInt(step);
        const start = range === '*' ? min : parseInt(range);
        for (let i = start; i <= max; i += s) { if (i === value) return true; }
        return false;
      }
      if (part.includes('-')) {
        const [a, b] = part.split('-').map(Number);
        return value >= a && value <= b;
      }
      return parseInt(part) === value;
    });
  };

  const applyPreset = (cron) => {
    const [minute, hour, day, month, weekday] = cron.split(' ');
    setParts({ minute, hour, day, month, weekday });
  };

  const copy = () => { navigator.clipboard.writeText(expression); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  const fieldInfo = [
    { key: 'minute', label: 'Minute', range: '0-59', icon: '⏱️' },
    { key: 'hour', label: 'Hour', range: '0-23', icon: '🕐' },
    { key: 'day', label: 'Day', range: '1-31', icon: '📅' },
    { key: 'month', label: 'Month', range: '1-12', icon: '🗓️' },
    { key: 'weekday', label: 'Weekday', range: '0-6', icon: '📆' },
  ];

  return (
    <ToolPage title="Cron Expression Builder" description="Build, validate, and understand cron expressions with an interactive visual builder." icon="⏰" color="#059669">
      <div className="pro-panel" style={{ marginBottom: 16 }}>
        <div className="pro-panel-header"><span>📋 Presets</span></div>
        <div style={{ padding: 16, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {presets.map(p => (
            <button key={p.label} className="pro-seg-btn" onClick={() => applyPreset(p.cron)} style={{ padding: '6px 12px', fontSize: '0.82rem' }}>{p.label}</button>
          ))}
        </div>
      </div>

      <div className="pro-panel" style={{ marginBottom: 16 }}>
        <div className="pro-panel-header"><span>🔧 Builder</span></div>
        <div style={{ padding: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
            {fieldInfo.map(f => (
              <div key={f.key} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{f.icon} {f.label} <span style={{ opacity: 0.6, fontWeight: 400 }}>({f.range})</span></label>
                <input value={parts[f.key]} onChange={e => setParts(p => ({ ...p, [f.key]: e.target.value }))} className="code-textarea mono" style={{ height: 40, padding: '8px 12px', fontSize: '1rem' }} placeholder={f.range} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="pro-panel" style={{ marginBottom: 16 }}>
        <div className="pro-panel-header"><span>📝 Expression</span><button className="btn btn-primary btn-sm" onClick={copy}>{copied ? '✅ Copied!' : '📋 Copy'}</button></div>
        <div style={{ padding: 16 }}>
          <div style={{ background: 'var(--bg-primary)', borderRadius: 10, padding: 16, textAlign: 'center', border: '2px solid var(--border-color)' }}>
            <div className="mono" style={{ fontSize: '1.8rem', fontWeight: 700, letterSpacing: 4, color: 'var(--accent-primary)' }}>{expression}</div>
            {description && <div style={{ marginTop: 8, fontSize: '1rem', color: 'var(--text-secondary)' }}>📖 {description}</div>}
            {error && <div style={{ marginTop: 8, fontSize: '0.9rem', color: '#ef4444' }}>⚠️ {error}</div>}
          </div>
        </div>
      </div>

      {next5.length > 0 && (
        <div className="pro-panel">
          <div className="pro-panel-header"><span>🕐 Next 5 Runs</span></div>
          <div style={{ padding: 12 }}>
            {next5.map((d, i) => (
              <div key={i} className="pw-result-row" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px' }}>
                <span className="pw-result-num">{i + 1}</span>
                <span className="mono" style={{ fontSize: '0.9rem' }}>{d.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </ToolPage>
  );
};

export default CronBuilder;
