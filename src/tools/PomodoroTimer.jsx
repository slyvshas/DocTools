import React, { useState, useEffect, useRef } from 'react';
import ToolPage from '../components/ToolPage';

const PomodoroTimer = () => {
  const [workMin, setWorkMin] = useState(25);
  const [breakMin, setBreakMin] = useState(5);
  const [longBreakMin, setLongBreakMin] = useState(15);
  const [phase, setPhase] = useState('work'); // work, break, longBreak
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);
  const [totalWorkSec, setTotalWorkSec] = useState(0);
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');
  const intervalRef = useRef(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSeconds(s => {
          if (s <= 1) {
            clearInterval(intervalRef.current);
            playAlarm();
            handlePhaseEnd();
            return 0;
          }
          if (phase === 'work') setTotalWorkSec(t => t + 1);
          return s - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, phase]);

  const playAlarm = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.2, 0.4].forEach(t => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.3, ctx.currentTime + t);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + t + 0.15);
        osc.start(ctx.currentTime + t);
        osc.stop(ctx.currentTime + t + 0.15);
      });
    } catch {}
  };

  const handlePhaseEnd = () => {
    setRunning(false);
    if (phase === 'work') {
      const newCount = sessionCount + 1;
      setSessionCount(newCount);
      if (newCount % 4 === 0) {
        setPhase('longBreak');
        setSeconds(longBreakMin * 60);
      } else {
        setPhase('break');
        setSeconds(breakMin * 60);
      }
    } else {
      setPhase('work');
      setSeconds(workMin * 60);
    }
  };

  const reset = () => { setRunning(false); setPhase('work'); setSeconds(workMin * 60); };
  const skip = () => { setRunning(false); handlePhaseEnd(); };

  const formatTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  const totalMins = phase === 'work' ? workMin : phase === 'break' ? breakMin : longBreakMin;
  const progress = ((totalMins * 60 - seconds) / (totalMins * 60)) * 100;

  const addTask = () => {
    if (!newTask.trim()) return;
    setTasks(t => [...t, { id: Date.now(), text: newTask, done: false, pomodoros: 0 }]);
    setNewTask('');
  };

  const toggleTask = (id) => setTasks(t => t.map(x => x.id === id ? { ...x, done: !x.done } : x));
  const removeTask = (id) => setTasks(t => t.filter(x => x.id !== id));

  const phaseColors = { work: '#ef4444', break: '#10b981', longBreak: '#3b82f6' };
  const phaseLabels = { work: '🔥 Focus', break: '☕ Break', longBreak: '🌴 Long Break' };

  const presets = [
    { label: 'Classic', w: 25, b: 5, lb: 15 },
    { label: 'Short', w: 15, b: 3, lb: 10 },
    { label: 'Long', w: 50, b: 10, lb: 20 },
    { label: '52/17', w: 52, b: 17, lb: 30 },
  ];

  return (
    <ToolPage title="Pomodoro Timer" description="Boost productivity with the Pomodoro technique — customizable work/break intervals with task tracking." icon="🍅" color="#ef4444">
      <div className="pro-panel" style={{ marginBottom: 16, textAlign: 'center' }}>
        <div style={{ padding: '32px 16px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 220, height: 220, borderRadius: '50%', background: `conic-gradient(${phaseColors[phase]} ${progress}%, var(--bg-primary) ${progress}%)`, position: 'relative', marginBottom: 16 }}>
            <div style={{ width: 190, height: 190, borderRadius: '50%', background: 'var(--bg-secondary)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 600, color: phaseColors[phase] }}>{phaseLabels[phase]}</span>
              <span className="mono" style={{ fontSize: '3rem', fontWeight: 700, lineHeight: 1.2 }}>{formatTime(seconds)}</span>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Session #{sessionCount + 1}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 16 }}>
            <button className="btn btn-primary btn-lg" onClick={() => setRunning(!running)} style={{ minWidth: 120, background: phaseColors[phase] }}>
              {running ? '⏸ Pause' : '▶️ Start'}
            </button>
            <button className="btn-outline" onClick={skip}>⏭ Skip</button>
            <button className="btn-outline" onClick={reset}>🔄 Reset</button>
          </div>

          <div className="pro-btn-group" style={{ justifyContent: 'center' }}>
            {['work', 'break', 'longBreak'].map(p => (
              <button key={p} className={`pro-seg-btn ${phase === p ? 'active' : ''}`} onClick={() => { setPhase(p); setSeconds((p === 'work' ? workMin : p === 'break' ? breakMin : longBreakMin) * 60); setRunning(false); }} style={{ color: phase === p ? '#fff' : undefined, background: phase === p ? phaseColors[p] : undefined }}>
                {phaseLabels[p]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, marginBottom: 16 }}>
        <div className="pro-panel">
          <div className="pro-panel-header"><span>⚙️ Settings</span></div>
          <div style={{ padding: 16 }}>
            {[
              { label: '🔥 Work', value: workMin, set: v => { setWorkMin(v); if (phase === 'work' && !running) setSeconds(v * 60); } },
              { label: '☕ Break', value: breakMin, set: v => { setBreakMin(v); if (phase === 'break' && !running) setSeconds(v * 60); } },
              { label: '🌴 Long Break', value: longBreakMin, set: v => { setLongBreakMin(v); if (phase === 'longBreak' && !running) setSeconds(v * 60); } },
            ].map(s => (
              <div key={s.label} className="pw-slider-section" style={{ marginBottom: 12 }}>
                <div className="pw-slider-header"><span className="pw-slider-label">{s.label}</span><span className="pw-slider-value">{s.value} min</span></div>
                <input type="range" min={1} max={90} value={s.value} onChange={e => s.set(+e.target.value)} className="pw-range" />
              </div>
            ))}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
              {presets.map(p => (
                <button key={p.label} className="pro-seg-btn" onClick={() => { setWorkMin(p.w); setBreakMin(p.b); setLongBreakMin(p.lb); if (!running) { if (phase === 'work') setSeconds(p.w * 60); else if (phase === 'break') setSeconds(p.b * 60); else setSeconds(p.lb * 60); } }} style={{ padding: '5px 12px', fontSize: '0.82rem' }}>{p.label} ({p.w}/{p.b}/{p.lb})</button>
              ))}
            </div>
          </div>
        </div>

        <div className="pro-panel">
          <div className="pro-panel-header"><span>✅ Tasks</span><span className="pane-meta">{tasks.filter(t => t.done).length}/{tasks.length}</span></div>
          <div style={{ padding: 12 }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <input value={newTask} onChange={e => setNewTask(e.target.value)} onKeyDown={e => e.key === 'Enter' && addTask()} placeholder="Add a task..." className="code-textarea" style={{ height: 38, padding: '8px 12px', flex: 1 }} />
              <button className="btn btn-primary btn-sm" onClick={addTask}>➕</button>
            </div>
            <div style={{ maxHeight: 200, overflowY: 'auto' }}>
              {tasks.map(t => (
                <div key={t.id} className="pw-result-row" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px' }}>
                  <button onClick={() => toggleTask(t.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.1rem' }}>{t.done ? '✅' : '⬜'}</button>
                  <span style={{ flex: 1, textDecoration: t.done ? 'line-through' : 'none', color: t.done ? 'var(--text-secondary)' : 'var(--text-primary)', fontSize: '0.88rem' }}>{t.text}</span>
                  <button onClick={() => removeTask(t.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>✕</button>
                </div>
              ))}
              {tasks.length === 0 && <p style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem', padding: 16 }}>No tasks yet</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="pro-stats-row">
        <div className="pro-stat-chip"><span className="pro-stat-emoji">🍅</span><div><span className="pro-stat-val">{sessionCount}</span><span className="pro-stat-key">Sessions</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">⏱️</span><div><span className="pro-stat-val">{Math.floor(totalWorkSec / 60)}m</span><span className="pro-stat-key">Focus Time</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">✅</span><div><span className="pro-stat-val">{tasks.filter(t => t.done).length}</span><span className="pro-stat-key">Completed</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">🎯</span><div><span className="pro-stat-val">{4 - (sessionCount % 4)}</span><span className="pro-stat-key">Until Long Break</span></div></div>
      </div>
    </ToolPage>
  );
};

export default PomodoroTimer;
