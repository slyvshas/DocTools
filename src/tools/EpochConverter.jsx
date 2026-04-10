import React, { useState, useEffect, useCallback } from 'react';
import ToolPage from '../components/ToolPage';

const TIMEZONES = [
  'UTC', 'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
  'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Europe/Moscow',
  'Asia/Tokyo', 'Asia/Shanghai', 'Asia/Kolkata', 'Asia/Dubai',
  'Australia/Sydney', 'Pacific/Auckland', 'Africa/Cairo', 'America/Sao_Paulo',
];

const FORMATS = [
  { id: 'iso', label: 'ISO 8601', fn: d => d.toISOString() },
  { id: 'utc', label: 'UTC String', fn: d => d.toUTCString() },
  { id: 'local', label: 'Local String', fn: d => d.toLocaleString() },
  { id: 'date', label: 'Date Only', fn: d => d.toISOString().split('T')[0] },
  { id: 'time', label: 'Time Only', fn: d => d.toTimeString().split(' ')[0] },
  { id: 'rfc2822', label: 'RFC 2822', fn: d => d.toUTCString().replace('GMT', '+0000') },
  { id: 'unix', label: 'Unix (seconds)', fn: d => Math.floor(d.getTime() / 1000).toString() },
  { id: 'ms', label: 'Milliseconds', fn: d => d.getTime().toString() },
  { id: 'relative', label: 'Relative', fn: d => getRelative(d) },
];

const getRelative = (date) => {
  const diff = Date.now() - date.getTime();
  const abs = Math.abs(diff);
  const suffix = diff > 0 ? 'ago' : 'from now';
  if (abs < 1000) return 'just now';
  if (abs < 60000) return Math.floor(abs / 1000) + ' seconds ' + suffix;
  if (abs < 3600000) return Math.floor(abs / 60000) + ' minutes ' + suffix;
  if (abs < 86400000) return Math.floor(abs / 3600000) + ' hours ' + suffix;
  if (abs < 2592000000) return Math.floor(abs / 86400000) + ' days ' + suffix;
  if (abs < 31536000000) return Math.floor(abs / 2592000000) + ' months ' + suffix;
  return Math.floor(abs / 31536000000) + ' years ' + suffix;
};

const EpochConverter = () => {
  const [tab, setTab] = useState('convert');
  const [epoch, setEpoch] = useState('');
  const [unit, setUnit] = useState('seconds');
  const [dateStr, setDateStr] = useState('');
  const [result, setResult] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [copied, setCopied] = useState('');
  const [diffA, setDiffA] = useState('');
  const [diffB, setDiffB] = useState('');
  const [diffResult, setDiffResult] = useState(null);
  const [countdownTarget, setCountdownTarget] = useState('');
  const [countdown, setCountdown] = useState(null);
  const [history, setHistory] = useState(() => { try { return JSON.parse(localStorage.getItem('epoch_history') || '[]'); } catch { return []; } });
  const [selectedTz, setSelectedTz] = useState('UTC');
  const [cronEpoch, setCronEpoch] = useState('');
  const [cronRepeat, setCronRepeat] = useState('daily');
  const [cronResults, setCronResults] = useState([]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(t);
  }, []);

  useEffect(() => { localStorage.setItem('epoch_history', JSON.stringify(history.slice(0, 50))); }, [history]);

  const currentEpoch = Math.floor(now / 1000);
  const currentMs = now;
  const currentDate = new Date(now);

  const epochToDate = () => {
    if (!epoch.trim()) return;
    const val = parseInt(epoch);
    if (isNaN(val)) return;
    const ms = unit === 'seconds' ? val * 1000 : unit === 'milliseconds' ? val : unit === 'nanoseconds' ? val / 1000000 : val;
    const d = new Date(ms);
    if (isNaN(d.getTime())) return;
    const res = { type: 'epoch-to-date', date: d, formats: FORMATS.map(f => ({ ...f, value: f.fn(d) })), dayOfYear: Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000), weekOfYear: Math.ceil((((d - new Date(d.getFullYear(), 0, 1)) / 86400000) + new Date(d.getFullYear(), 0, 1).getDay() + 1) / 7), leap: (d.getFullYear() % 4 === 0 && d.getFullYear() % 100 !== 0) || d.getFullYear() % 400 === 0, dayName: d.toLocaleDateString('en', { weekday: 'long' }), tzOffsets: TIMEZONES.map(tz => ({ tz, time: d.toLocaleString('en-US', { timeZone: tz, hour12: false }), short: d.toLocaleString('en-US', { timeZone: tz, timeZoneName: 'short' }).split(' ').pop() })) };
    setResult(res);
    setHistory(prev => [{ input: epoch, mode: 'epoch-to-date', unit, time: Date.now() }, ...prev].slice(0, 50));
  };

  const dateToEpoch = () => {
    if (!dateStr.trim()) return;
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return;
    const res = { type: 'date-to-epoch', date: d, seconds: Math.floor(d.getTime() / 1000), milliseconds: d.getTime(), nanoseconds: d.getTime() * 1000000, formats: FORMATS.map(f => ({ ...f, value: f.fn(d) })), dayName: d.toLocaleDateString('en', { weekday: 'long' }) };
    setResult(res);
    setHistory(prev => [{ input: dateStr, mode: 'date-to-epoch', time: Date.now() }, ...prev].slice(0, 50));
  };

  const calcDiff = () => {
    const a = parseInt(diffA), b = parseInt(diffB);
    if (isNaN(a) || isNaN(b)) return;
    const ms = Math.abs(a - b) * 1000;
    const secs = Math.floor(ms / 1000);
    setDiffResult({
      ms, seconds: secs, minutes: (secs / 60).toFixed(2), hours: (secs / 3600).toFixed(2),
      days: (secs / 86400).toFixed(4), weeks: (secs / 604800).toFixed(4), months: (secs / 2592000).toFixed(4), years: (secs / 31536000).toFixed(6),
      dateA: new Date(a * 1000).toLocaleString(), dateB: new Date(b * 1000).toLocaleString(),
      earlier: a < b ? 'A' : a > b ? 'B' : 'Same',
    });
  };

  useEffect(() => {
    if (!countdownTarget) { setCountdown(null); return; }
    const target = new Date(countdownTarget).getTime();
    if (isNaN(target)) { setCountdown(null); return; }
    const update = () => {
      const diff = target - Date.now();
      if (diff <= 0) { setCountdown({ expired: true }); return; }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      const ms = diff % 1000;
      setCountdown({ days: d, hours: h, minutes: m, seconds: s, ms, total: diff, epoch: Math.floor(target / 1000) });
    };
    update();
    const t = setInterval(update, 100);
    return () => clearInterval(t);
  }, [countdownTarget]);

  const genCronSchedule = () => {
    const start = parseInt(cronEpoch) || currentEpoch;
    const intervals = { minutely: 60, hourly: 3600, daily: 86400, weekly: 604800, monthly: 2592000 };
    const interval = intervals[cronRepeat] || 86400;
    const results = [];
    for (let i = 0; i < 10; i++) {
      const ts = start + (i * interval);
      results.push({ epoch: ts, date: new Date(ts * 1000).toLocaleString(), iso: new Date(ts * 1000).toISOString() });
    }
    setCronResults(results);
  };

  const copy = (text, label) => { navigator.clipboard.writeText(String(text)); setCopied(label); setTimeout(() => setCopied(''), 2000); };

  const presets = [
    { label: 'Unix Birth', epoch: '0' },
    { label: 'Y2K', epoch: '946684800' },
    { label: 'Moon Landing', epoch: '-14182940' },
    { label: '2038 Bug', epoch: '2147483647' },
    { label: 'iPhone Launch', epoch: '1183248000' },
    { label: '2025', epoch: '1735689600' },
    { label: 'GPS Epoch', epoch: '315964800' },
    { label: 'Max 32-bit', epoch: '2147483647' },
  ];

  const tabs = [
    { id: 'convert', label: '?? Convert' },
    { id: 'diff', label: '?? Time Diff' },
    { id: 'countdown', label: '?? Countdown' },
    { id: 'schedule', label: '?? Schedule' },
    { id: 'zones', label: '?? Time Zones' },
    { id: 'history', label: '?? History' },
  ];

  const cardStyle = { background: 'var(--bg-card)', borderRadius: 12, border: '1px solid var(--border)', overflow: 'hidden', marginBottom: 16 };
  const cardHeader = { padding: '12px 20px', borderBottom: '1px solid var(--border)', fontWeight: 600, display: 'flex', justifyContent: 'space-between', alignItems: 'center' };
  const bigNum = { fontSize: '2.2rem', fontWeight: 700, fontFamily: 'monospace', color: 'var(--accent-primary)', cursor: 'pointer', letterSpacing: '-0.02em' };

  return (
    <ToolPage title="Epoch / Unix Timestamp Converter" description="Convert timestamps, calculate time differences, countdown timers, schedule viewer, and world clock." icon="???" color="#d97706">
      <div style={cardStyle}>
        <div style={{ padding: 16, textAlign: 'center' }}>
          <div style={bigNum} onClick={() => copy(currentEpoch, 'current')}>
            {currentEpoch}
            {copied === 'current' && <span style={{ fontSize: '0.8rem', marginLeft: 8, color: '#10b981' }}>Copied!</span>}
          </div>
          <div style={{ fontFamily: 'monospace', fontSize: '0.95rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            .{String(currentMs).slice(-3)} ms — {currentDate.toLocaleString()} — Click to copy
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 8 }}>
            <button className="btn-outline btn-sm" onClick={() => copy(currentEpoch, 'sec')}>Seconds{copied === 'sec' ? ' ?' : ''}</button>
            <button className="btn-outline btn-sm" onClick={() => copy(currentMs, 'ms')}>Milliseconds{copied === 'ms' ? ' ?' : ''}</button>
            <button className="btn-outline btn-sm" onClick={() => copy(currentDate.toISOString(), 'iso')}>ISO{copied === 'iso' ? ' ?' : ''}</button>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 16 }}>
        {tabs.map(t => (
          <button key={t.id} className={`pro-seg-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </div>

      {tab === 'convert' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 16, marginBottom: 16 }}>
          <div style={cardStyle}>
            <div style={cardHeader}><span>?? Epoch ? Date</span></div>
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input value={epoch} onChange={e => setEpoch(e.target.value)} placeholder="Enter epoch timestamp..." className="code-textarea mono" style={{ height: 44, padding: '10px 14px', fontSize: '1rem' }} />
              <div className="pro-btn-group">
                {['seconds', 'milliseconds', 'nanoseconds'].map(u => (
                  <button key={u} className={`pro-seg-btn ${unit === u ? 'active' : ''}`} onClick={() => setUnit(u)} style={{ textTransform: 'capitalize', fontSize: '0.82rem' }}>{u}</button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {presets.map(p => (
                  <button key={p.label} className="pro-seg-btn" onClick={() => setEpoch(p.epoch)} style={{ padding: '4px 10px', fontSize: '0.75rem' }}>{p.label}</button>
                ))}
              </div>
              <button className="btn btn-primary" onClick={epochToDate}>?? Convert to Date</button>
            </div>
          </div>
          <div style={cardStyle}>
            <div style={cardHeader}><span>?? Date ? Epoch</span></div>
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input type="datetime-local" step="1" value={dateStr} onChange={e => setDateStr(e.target.value)} className="code-textarea" style={{ height: 44, padding: '10px 14px', fontSize: '1rem' }} />
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn-outline" style={{ flex: 1 }} onClick={() => {
                  const n = new Date();
                  setDateStr(new Date(n.getTime() - n.getTimezoneOffset() * 60000).toISOString().slice(0, 19));
                }}>?? Now</button>
                <button className="btn-outline" style={{ flex: 1 }} onClick={() => {
                  const n = new Date();
                  n.setHours(0, 0, 0, 0);
                  setDateStr(new Date(n.getTime() - n.getTimezoneOffset() * 60000).toISOString().slice(0, 19));
                }}>?? Start of Day</button>
              </div>
              <button className="btn btn-primary" onClick={dateToEpoch}>?? Convert to Epoch</button>
            </div>
          </div>
        </div>
      )}

      {tab === 'convert' && result && (
        <div style={cardStyle}>
          <div style={cardHeader}><span>?? Results &mdash; {result.dayName}</span></div>
          <div style={{ padding: 0 }}>
            {result.formats.map(f => (
              <div key={f.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 20px', borderBottom: '1px solid var(--border)', cursor: 'pointer' }} onClick={() => copy(f.value, f.id)}>
                <span style={{ fontWeight: 600, color: 'var(--text-secondary)', minWidth: 120, fontSize: '0.85rem' }}>{f.label}</span>
                <span className="mono" style={{ fontSize: '0.9rem' }}>{f.value}</span>
                {copied === f.id && <span style={{ fontSize: '0.8rem', color: '#10b981' }}>?</span>}
              </div>
            ))}
          </div>
          {result.type === 'epoch-to-date' && (
            <div style={{ padding: '12px 20px' }}>
              <div className="pro-stats-row">
                <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{result.dayOfYear}</span><span className="pro-stat-key">Day of Year</span></div></div>
                <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{result.weekOfYear}</span><span className="pro-stat-key">Week of Year</span></div></div>
                <div className="pro-stat-chip"><span className="pro-stat-emoji">{result.leap ? '?' : '?'}</span><div><span className="pro-stat-val">{result.leap ? 'Yes' : 'No'}</span><span className="pro-stat-key">Leap Year</span></div></div>
              </div>
            </div>
          )}
          {result.type === 'date-to-epoch' && (
            <div style={{ padding: '12px 20px' }}>
              <div className="pro-stats-row">
                <div className="pro-stat-chip" style={{ cursor: 'pointer' }} onClick={() => copy(result.seconds, 'ep-s')}><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{result.seconds.toLocaleString()}</span><span className="pro-stat-key">Seconds</span></div></div>
                <div className="pro-stat-chip" style={{ cursor: 'pointer' }} onClick={() => copy(result.milliseconds, 'ep-ms')}><span className="pro-stat-emoji">?</span><div><span className="pro-stat-val">{result.milliseconds.toLocaleString()}</span><span className="pro-stat-key">Milliseconds</span></div></div>
                <div className="pro-stat-chip" style={{ cursor: 'pointer' }} onClick={() => copy(result.nanoseconds, 'ep-ns')}><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{result.nanoseconds.toLocaleString()}</span><span className="pro-stat-key">Nanoseconds</span></div></div>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'diff' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div style={cardStyle}>
              <div style={cardHeader}><span>??? Timestamp A</span></div>
              <div style={{ padding: 16 }}>
                <input value={diffA} onChange={e => setDiffA(e.target.value)} placeholder="Epoch seconds..." className="code-textarea mono" style={{ height: 44, padding: '10px 14px', fontSize: '1rem' }} />
                <button className="btn-outline btn-sm" style={{ marginTop: 8 }} onClick={() => setDiffA(String(currentEpoch))}>Use Now</button>
              </div>
            </div>
            <div style={cardStyle}>
              <div style={cardHeader}><span>??? Timestamp B</span></div>
              <div style={{ padding: 16 }}>
                <input value={diffB} onChange={e => setDiffB(e.target.value)} placeholder="Epoch seconds..." className="code-textarea mono" style={{ height: 44, padding: '10px 14px', fontSize: '1rem' }} />
                <button className="btn-outline btn-sm" style={{ marginTop: 8 }} onClick={() => setDiffB(String(currentEpoch))}>Use Now</button>
              </div>
            </div>
          </div>
          <button className="btn btn-primary" style={{ marginBottom: 16, width: '100%' }} onClick={calcDiff}>?? Calculate Difference</button>
          {diffResult && (
            <div style={cardStyle}>
              <div style={cardHeader}><span>?? Time Difference — {diffResult.earlier === 'Same' ? 'Same time' : diffResult.earlier + ' is earlier'}</span></div>
              <div style={{ padding: '12px 20px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8, marginBottom: 12 }}>
                  {[
                    { label: 'Seconds', value: diffResult.seconds.toLocaleString() },
                    { label: 'Minutes', value: diffResult.minutes },
                    { label: 'Hours', value: diffResult.hours },
                    { label: 'Days', value: diffResult.days },
                    { label: 'Weeks', value: diffResult.weeks },
                    { label: 'Years', value: diffResult.years },
                  ].map(item => (
                    <div key={item.label} className="pro-stat-chip" style={{ cursor: 'pointer' }} onClick={() => copy(item.value, 'diff-' + item.label)}>
                      <div><span className="pro-stat-val">{item.value}</span><span className="pro-stat-key">{item.label}</span></div>
                    </div>
                  ))}
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <strong>A:</strong> {diffResult.dateA} &nbsp; <strong>B:</strong> {diffResult.dateB}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {tab === 'countdown' && (
        <>
          <div style={cardStyle}>
            <div style={cardHeader}><span>?? Countdown Timer</span></div>
            <div style={{ padding: 16 }}>
              <input type="datetime-local" step="1" value={countdownTarget} onChange={e => setCountdownTarget(e.target.value)} className="code-textarea" style={{ height: 44, padding: '10px 14px', fontSize: '1rem', width: '100%', marginBottom: 12 }} />
              <div style={{ display: 'flex', gap: 8 }}>
                {[
                  { label: '+1 hour', fn: () => { const d = new Date(Date.now() + 3600000); setCountdownTarget(new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19)); } },
                  { label: '+1 day', fn: () => { const d = new Date(Date.now() + 86400000); setCountdownTarget(new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19)); } },
                  { label: '+1 week', fn: () => { const d = new Date(Date.now() + 604800000); setCountdownTarget(new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19)); } },
                  { label: 'New Year', fn: () => { const y = new Date().getFullYear() + 1; setCountdownTarget(y + '-01-01T00:00:00'); } },
                ].map(btn => (
                  <button key={btn.label} className="btn-outline btn-sm" onClick={btn.fn}>{btn.label}</button>
                ))}
              </div>
            </div>
          </div>
          {countdown && (
            <div style={cardStyle}>
              <div style={{ padding: 24, textAlign: 'center' }}>
                {countdown.expired ? (
                  <div style={{ fontSize: '2rem', fontWeight: 700, color: '#ef4444' }}>? Time Expired!</div>
                ) : (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 16, flexWrap: 'wrap' }}>
                      {[
                        { val: countdown.days, label: 'Days' },
                        { val: countdown.hours, label: 'Hours' },
                        { val: countdown.minutes, label: 'Minutes' },
                        { val: countdown.seconds, label: 'Seconds' },
                      ].map(item => (
                        <div key={item.label} style={{ background: 'var(--bg)', borderRadius: 12, padding: '16px 24px', minWidth: 90 }}>
                          <div style={{ fontSize: '2.5rem', fontWeight: 700, fontFamily: 'monospace', color: 'var(--accent-primary)' }}>{String(item.val).padStart(2, '0')}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 4 }}>{item.label}</div>
                        </div>
                      ))}
                    </div>
                    <div style={{ marginTop: 16, fontFamily: 'monospace', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      Total: {Math.floor(countdown.total / 1000).toLocaleString()} seconds remaining | Epoch target: {countdown.epoch}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {tab === 'schedule' && (
        <>
          <div style={cardStyle}>
            <div style={cardHeader}><span>?? Epoch Schedule Generator</span></div>
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input value={cronEpoch} onChange={e => setCronEpoch(e.target.value)} placeholder={`Start epoch (default: now = ${currentEpoch})`} className="code-textarea mono" style={{ height: 44, padding: '10px 14px' }} />
              <div className="pro-btn-group">
                {['minutely', 'hourly', 'daily', 'weekly', 'monthly'].map(r => (
                  <button key={r} className={`pro-seg-btn ${cronRepeat === r ? 'active' : ''}`} onClick={() => setCronRepeat(r)} style={{ textTransform: 'capitalize' }}>{r}</button>
                ))}
              </div>
              <button className="btn btn-primary" onClick={genCronSchedule}>?? Generate Schedule</button>
            </div>
          </div>
          {cronResults.length > 0 && (
            <div style={cardStyle}>
              <div style={cardHeader}>
                <span>Next 10 Occurrences ({cronRepeat})</span>
                <button className="btn-outline btn-sm" onClick={() => copy(cronResults.map(r => r.epoch).join('\n'), 'cron')}>?? Copy Epochs</button>
              </div>
              <div style={{ padding: 0 }}>
                {cronResults.map((r, i) => (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: '40px 1fr 1fr', gap: 12, padding: '10px 20px', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
                    <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>#{i + 1}</span>
                    <code className="mono" style={{ fontSize: '0.88rem' }}>{r.epoch}</code>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{r.date}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {tab === 'zones' && (
        <div style={cardStyle}>
          <div style={cardHeader}><span>?? World Clock ({TIMEZONES.length} zones)</span></div>
          <div style={{ padding: 0 }}>
            {TIMEZONES.map(tz => {
              const time = currentDate.toLocaleString('en-US', { timeZone: tz, hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
              const date = currentDate.toLocaleDateString('en-US', { timeZone: tz, weekday: 'short', month: 'short', day: 'numeric' });
              const offset = currentDate.toLocaleString('en-US', { timeZone: tz, timeZoneName: 'shortOffset' }).split(' ').pop();
              return (
                <div key={tz} style={{ display: 'grid', gridTemplateColumns: '1fr 100px 120px 80px', gap: 12, padding: '10px 20px', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{tz}</span>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{date}</span>
                  <span className="mono" style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--accent-primary)' }}>{time}</span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{offset}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div style={cardStyle}>
          <div style={cardHeader}>
            <span>?? History ({history.length})</span>
            {history.length > 0 && <button className="btn-outline btn-sm" onClick={() => { setHistory([]); localStorage.removeItem('epoch_history'); }}>??? Clear</button>}
          </div>
          {history.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>No conversions yet.</div>
          ) : (
            <div style={{ maxHeight: 500, overflowY: 'auto' }}>
              {history.map((h, i) => (
                <div key={i} style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)', cursor: 'pointer' }} onClick={() => { if (h.mode === 'epoch-to-date') { setEpoch(h.input); setTab('convert'); } else { setDateStr(h.input); setTab('convert'); } }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.78rem', padding: '2px 8px', borderRadius: 8, background: 'rgba(217,119,6,0.1)', color: '#d97706' }}>{h.mode}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{new Date(h.time).toLocaleString()}</span>
                  </div>
                  <div className="mono" style={{ fontSize: '0.85rem', marginTop: 4 }}>{h.input}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </ToolPage>
  );
};

export default EpochConverter;
