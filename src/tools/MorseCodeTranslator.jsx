import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const MORSE_MAP = {
  'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.', 'F': '..-.', 'G': '--.', 'H': '....', 'I': '..', 'J': '.---',
  'K': '-.-', 'L': '.-..', 'M': '--', 'N': '-.', 'O': '---', 'P': '.--.', 'Q': '--.-', 'R': '.-.', 'S': '...', 'T': '-',
  'U': '..-', 'V': '...-', 'W': '.--', 'X': '-..-', 'Y': '-.--', 'Z': '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....',
  '6': '-....', '7': '--...', '8': '---..', '9': '----.',
  '.': '.-.-.-', ',': '--..--', '?': '..--..', "'": '.----.', '!': '-.-.--', '/': '-..-.',
  '(': '-.--.', ')': '-.--.-', '&': '.-...', ':': '---...', ';': '-.-.-.', '=': '-...-',
  '+': '.-.-.', '-': '-....-', '_': '..--.-', '"': '.-..-.', '$': '...-..-', '@': '.--.-.',
};
const REVERSE = Object.fromEntries(Object.entries(MORSE_MAP).map(([k, v]) => [v, k]));

const MorseCodeTranslator = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState('text-to-morse');
  const [copied, setCopied] = useState(false);
  const [playing, setPlaying] = useState(false);

  const convert = () => {
    if (!input.trim()) return;
    if (mode === 'text-to-morse') {
      setOutput(input.toUpperCase().split('').map(c => c === ' ' ? '/' : MORSE_MAP[c] || '').filter(Boolean).join(' '));
    } else {
      setOutput(input.split(' / ').map(word => word.split(' ').map(c => REVERSE[c] || '').join('')).join(' '));
    }
  };

  const swap = () => {
    setMode(m => m === 'text-to-morse' ? 'morse-to-text' : 'text-to-morse');
    setInput(output); setOutput('');
  };

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  const playMorse = async () => {
    const morseText = mode === 'text-to-morse' ? output : input;
    if (!morseText || playing) return;
    setPlaying(true);
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const freq = 600;
    const dot = 0.08;
    const dash = dot * 3;
    const gap = dot;
    const letterGap = dot * 3;
    const wordGap = dot * 7;
    let time = audioCtx.currentTime;

    for (const char of morseText) {
      if (char === '.') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.3, time);
        osc.start(time);
        osc.stop(time + dot);
        time += dot + gap;
      } else if (char === '-') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.3, time);
        osc.start(time);
        osc.stop(time + dash);
        time += dash + gap;
      } else if (char === ' ') {
        time += letterGap;
      } else if (char === '/') {
        time += wordGap;
      }
    }
    setTimeout(() => setPlaying(false), (time - audioCtx.currentTime) * 1000 + 200);
  };

  const samples = [
    { label: 'Hello World', text: 'Hello World' },
    { label: 'SOS', text: 'SOS' },
    { label: 'CQ CQ CQ', text: 'CQ CQ CQ' },
  ];

  return (
    <ToolPage title="Morse Code Translator" description="Translate between text and Morse code with audio playback, visual dots/dashes, and reference chart." icon="📡" color="#0891b2">
      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-toolbar-left" style={{ gap: 8 }}>
          <div className="pro-btn-group">
            <button className={`pro-seg-btn ${mode === 'text-to-morse' ? 'active' : ''}`} onClick={() => { setMode('text-to-morse'); setOutput(''); }}>Text → Morse</button>
            <button className={`pro-seg-btn ${mode === 'morse-to-text' ? 'active' : ''}`} onClick={() => { setMode('morse-to-text'); setOutput(''); }}>Morse → Text</button>
          </div>
        </div>
        <div className="pro-toolbar-right">
          <button className="btn btn-primary btn-sm" onClick={convert}>🔄 Convert</button>
          <button className="btn-outline btn-sm" onClick={swap}>🔀 Swap</button>
          <button className="btn-outline btn-sm" onClick={playMorse} disabled={playing}>{playing ? '🔊 Playing...' : '🔊 Play'}</button>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
        {samples.map(s => (
          <button key={s.label} className="pro-seg-btn" onClick={() => { setInput(mode === 'text-to-morse' ? s.text : ''); if (mode === 'text-to-morse') { setInput(s.text); } }} style={{ padding: '4px 12px', fontSize: '0.82rem' }}>{s.label}</button>
        ))}
      </div>

      <div className="split-editor">
        <div className="editor-pane">
          <div className="pane-header"><span>{mode === 'text-to-morse' ? '📝 Text' : '📡 Morse Code'}</span><span className="pane-meta">{input.length} chars</span></div>
          <textarea value={input} onChange={e => setInput(e.target.value)} placeholder={mode === 'text-to-morse' ? 'Enter text...' : 'Enter morse code (use . - / space)...'} className="code-textarea mono" spellCheck={false} />
        </div>
        <div className="editor-pane">
          <div className="pane-header"><span>{mode === 'text-to-morse' ? '📡 Morse Code' : '📝 Text'}</span>{output && <button className="btn btn-sm btn-primary" onClick={copy}>{copied ? '✅' : '📋'} Copy</button>}</div>
          <textarea value={output} readOnly placeholder="Result..." className="code-textarea mono" spellCheck={false} style={{ fontSize: mode === 'text-to-morse' ? '1.2rem' : '1rem', letterSpacing: mode === 'text-to-morse' ? 2 : 0 }} />
        </div>
      </div>

      {output && mode === 'text-to-morse' && (
        <div className="pro-panel" style={{ marginTop: 16 }}>
          <div className="pro-panel-header"><span>👁️ Visual</span></div>
          <div style={{ padding: 16, display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
            {output.split(' ').map((code, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <div style={{ display: 'flex', gap: 3, alignItems: 'center', minHeight: 20 }}>
                  {code === '/' ? <div style={{ width: 20 }} /> : code.split('').map((c, j) => (
                    <div key={j} style={{
                      width: c === '.' ? 10 : 30,
                      height: 10,
                      borderRadius: c === '.' ? '50%' : 5,
                      background: 'var(--accent-primary)',
                    }} />
                  ))}
                </div>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                  {code === '/' ? ' ' : Object.entries(MORSE_MAP).find(([_, v]) => v === code)?.[0] || ''}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="pro-panel" style={{ marginTop: 16 }}>
        <div className="pro-panel-header"><span>📖 Reference Chart</span></div>
        <div style={{ padding: 12, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: 4 }}>
          {Object.entries(MORSE_MAP).slice(0, 36).map(([char, code]) => (
            <div key={char} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 8px', borderRadius: 6, background: 'var(--bg-primary)', cursor: 'pointer', fontSize: '0.82rem' }} onClick={() => { if (mode === 'text-to-morse') setInput(i => i + char); }}>
              <span style={{ fontWeight: 700, minWidth: 16 }}>{char}</span>
              <span className="mono" style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>{code}</span>
            </div>
          ))}
        </div>
      </div>
    </ToolPage>
  );
};

export default MorseCodeTranslator;
