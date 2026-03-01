import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const CaesarCipher = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [shift, setShift] = useState(3);
  const [mode, setMode] = useState('encrypt');
  const [showAll, setShowAll] = useState(false);
  const [copied, setCopied] = useState(false);

  const caesar = (text, s, encrypt = true) => {
    const actualShift = encrypt ? s : (26 - s);
    return text.split('').map(c => {
      if (c >= 'A' && c <= 'Z') return String.fromCharCode(((c.charCodeAt(0) - 65 + actualShift) % 26) + 65);
      if (c >= 'a' && c <= 'z') return String.fromCharCode(((c.charCodeAt(0) - 97 + actualShift) % 26) + 97);
      return c;
    }).join('');
  };

  const convert = () => {
    if (!input.trim()) return;
    setOutput(caesar(input, shift, mode === 'encrypt'));
  };

  const bruteForce = () => Array.from({ length: 26 }, (_, i) => ({
    shift: i,
    text: caesar(input, i, true),
  }));

  const rot13 = () => { setShift(13); setOutput(caesar(input, 13, true)); };

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  const swap = () => { setMode(m => m === 'encrypt' ? 'decrypt' : 'encrypt'); setInput(output); setOutput(''); };

  const samples = [
    { label: 'Hello World', text: 'Hello World' },
    { label: 'Secret Message', text: 'The quick brown fox jumps over the lazy dog' },
    { label: 'ROT13 Test', text: 'Gur dhvpx oebja sbk whzcf bire gur ynml qbt' },
  ];

  const frequencyAnalysis = (text) => {
    const counts = {};
    let total = 0;
    for (const c of text.toLowerCase()) {
      if (c >= 'a' && c <= 'z') { counts[c] = (counts[c] || 0) + 1; total++; }
    }
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([c, n]) => ({ char: c.toUpperCase(), count: n, pct: ((n / total) * 100).toFixed(1) }));
  };

  return (
    <ToolPage title="Caesar Cipher" description="Encrypt and decrypt with Caesar cipher, brute-force all shifts, ROT13, and frequency analysis." icon="🏛️" color="#d97706">
      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-toolbar-left" style={{ gap: 8, flexWrap: 'wrap' }}>
          <div className="pro-btn-group">
            <button className={`pro-seg-btn ${mode === 'encrypt' ? 'active' : ''}`} onClick={() => { setMode('encrypt'); setOutput(''); }}>🔒 Encrypt</button>
            <button className={`pro-seg-btn ${mode === 'decrypt' ? 'active' : ''}`} onClick={() => { setMode('decrypt'); setOutput(''); }}>🔓 Decrypt</button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Shift</span>
            <input type="range" min={1} max={25} value={shift} onChange={e => setShift(+e.target.value)} className="pw-range" style={{ width: 120 }} />
            <span className="mono" style={{ fontSize: '1rem', fontWeight: 700, minWidth: 30, textAlign: 'center', color: 'var(--accent-primary)' }}>{shift}</span>
          </div>
        </div>
        <div className="pro-toolbar-right">
          <button className="btn btn-primary btn-sm" onClick={convert}>⚡ Apply</button>
          <button className="btn-outline btn-sm" onClick={rot13}>🔄 ROT13</button>
          <button className="btn-outline btn-sm" onClick={swap}>🔀 Swap</button>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
        {samples.map(s => (
          <button key={s.label} className="pro-seg-btn" onClick={() => setInput(s.text)} style={{ padding: '4px 12px', fontSize: '0.82rem' }}>{s.label}</button>
        ))}
      </div>

      <div className="split-editor">
        <div className="editor-pane">
          <div className="pane-header"><span>{mode === 'encrypt' ? '📝 Plain Text' : '🔒 Cipher Text'}</span><span className="pane-meta">{input.length} chars</span></div>
          <textarea value={input} onChange={e => setInput(e.target.value)} placeholder="Enter text..." className="code-textarea" spellCheck={false} />
        </div>
        <div className="editor-pane">
          <div className="pane-header"><span>{mode === 'encrypt' ? '🔒 Cipher Text' : '📝 Plain Text'}</span>{output && <button className="btn btn-sm btn-primary" onClick={copy}>{copied ? '✅' : '📋'} Copy</button>}</div>
          <textarea value={output} readOnly placeholder="Result..." className="code-textarea" spellCheck={false} />
        </div>
      </div>

      <div className="pro-panel" style={{ marginTop: 16 }}>
        <div className="pro-panel-header"><span>🔍 Alphabet Mapping (Shift {shift})</span></div>
        <div style={{ padding: 12, overflowX: 'auto' }}>
          <div style={{ display: 'flex', gap: 2, minWidth: 'max-content' }}>
            {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c => (
              <div key={c} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 28 }}>
                <span style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{c}</span>
                <span style={{ fontSize: '0.8rem' }}>↓</span>
                <span style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--accent-primary)' }}>{String.fromCharCode(((c.charCodeAt(0) - 65 + shift) % 26) + 65)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {input.trim() && (
        <div className="pro-panel" style={{ marginTop: 16 }}>
          <div className="pro-panel-header">
            <span>💪 Brute Force (All 25 Shifts)</span>
            <button className="btn-outline btn-sm" onClick={() => setShowAll(!showAll)}>{showAll ? '🔽 Collapse' : '🔼 Expand'}</button>
          </div>
          {showAll && (
            <div style={{ padding: 8, maxHeight: 400, overflowY: 'auto' }}>
              {bruteForce().map(b => (
                <div key={b.shift} className="pw-result-row" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', cursor: 'pointer' }} onClick={() => { setShift(b.shift); setOutput(b.text); }}>
                  <span className="pw-result-num" style={{ minWidth: 30 }}>{b.shift}</span>
                  <span style={{ fontSize: '0.88rem', flex: 1, fontFamily: 'monospace' }}>{b.text.slice(0, 80)}{b.text.length > 80 ? '...' : ''}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {input.trim() && (
        <div className="pro-panel" style={{ marginTop: 16 }}>
          <div className="pro-panel-header"><span>📊 Frequency Analysis</span></div>
          <div style={{ padding: 16 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', height: 120 }}>
              {frequencyAnalysis(input).map(f => (
                <div key={f.char} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{f.pct}%</span>
                  <div style={{ width: '100%', height: `${Math.min(80, f.pct * 5)}px`, background: 'var(--accent-primary)', borderRadius: '4px 4px 0 0', minHeight: 4 }} />
                  <span style={{ fontWeight: 700, fontSize: '0.82rem' }}>{f.char}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </ToolPage>
  );
};

export default CaesarCipher;
