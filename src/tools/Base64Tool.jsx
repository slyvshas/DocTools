import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const Base64Tool = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState('encode');
  const [error, setError] = useState('');
  const [fileMode, setFileMode] = useState(false);

  const encode = (text) => {
    try {
      setError('');
      const encoded = btoa(unescape(encodeURIComponent(text)));
      setOutput(encoded);
    } catch (e) {
      setError('Failed to encode: ' + e.message);
    }
  };

  const decode = (text) => {
    try {
      setError('');
      const decoded = decodeURIComponent(escape(atob(text.trim())));
      setOutput(decoded);
    } catch (e) {
      setError('Invalid Base64 string. Please check your input.');
    }
  };

  const handleConvert = () => {
    if (!input.trim()) { setError('Please enter some text.'); return; }
    if (mode === 'encode') encode(input);
    else decode(input);
  };

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result.split(',')[1];
      setOutput(`data:${file.type};base64,${base64}`);
      setInput(`[File: ${file.name} — ${(file.size / 1024).toFixed(1)} KB]`);
      setMode('encode');
    };
    reader.readAsDataURL(file);
  };

  const copy = () => navigator.clipboard.writeText(output);
  const swap = () => { setInput(output); setOutput(''); setMode(mode === 'encode' ? 'decode' : 'encode'); };

  return (
    <ToolPage title="Base64 Encode/Decode" description="Encode text or files to Base64, or decode Base64 back to text." icon="🔐" color="#6366f1">
      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-toolbar-left">
          <div className="pro-btn-group">
            <button className={`pro-seg-btn ${mode === 'encode' ? 'active' : ''}`} onClick={() => setMode('encode')}>🔒 Encode</button>
            <button className={`pro-seg-btn ${mode === 'decode' ? 'active' : ''}`} onClick={() => setMode('decode')}>🔓 Decode</button>
          </div>
          <label className="pw-toggle-card" style={{ cursor: 'pointer', padding: '4px 10px' }}>
            <input type="checkbox" checked={fileMode} onChange={(e) => setFileMode(e.target.checked)} style={{ display: 'none' }} />
            <span className="pw-toggle-icon" style={{ fontSize: 14 }}>{fileMode ? '✅' : '⬜'}</span>
            <span className="pw-toggle-name">File</span>
          </label>
          {fileMode && <label className="btn-outline btn-sm" style={{ cursor: 'pointer' }}>📁 Choose<input type="file" onChange={handleFile} style={{ display: 'none' }} /></label>}
        </div>
        <div className="pro-toolbar-right">
          <button className="btn btn-primary btn-sm" onClick={handleConvert}>{mode === 'encode' ? '🔒 Encode' : '🔓 Decode'}</button>
          <button className="btn-outline btn-sm" onClick={swap}>🔄 Swap</button>
          <button className="btn-outline btn-sm" onClick={() => { setInput(''); setOutput(''); setError(''); }}>🗑️</button>
        </div>
      </div>

      <div className="split-editor">
        <div className="editor-pane">
          <div className="pane-header"><span>{mode === 'encode' ? '📝 Plain Text' : '🔐 Base64 Input'}</span><span className="pane-meta">{input.length.toLocaleString()} chars</span></div>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder={mode === 'encode' ? 'Enter text to encode...' : 'Enter Base64 to decode...'} className="code-textarea mono" spellCheck={false} />
        </div>
        <div className="editor-pane">
          <div className="pane-header"><span>{mode === 'encode' ? '🔐 Base64 Output' : '📝 Decoded Text'}</span>{output && <button className="btn btn-sm btn-primary" onClick={copy}>📋 Copy</button>}</div>
          <textarea value={output} readOnly placeholder="Result will appear here..." className="code-textarea mono" spellCheck={false} />
        </div>
      </div>

      {error && <div className="pro-error" style={{ marginTop: 12 }}><span className="pro-error-icon">⚠️</span><div><strong>Error</strong><p>{error}</p></div></div>}

      {output && (
        <div className="pro-stats-row" style={{ marginTop: 12 }}>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">📥</span><div><span className="pro-stat-val">{input.length.toLocaleString()}</span><span className="pro-stat-key">Input Chars</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">📤</span><div><span className="pro-stat-val">{output.length.toLocaleString()}</span><span className="pro-stat-key">Output Chars</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">📊</span><div><span className="pro-stat-val">{input.length > 0 ? (output.length / input.length).toFixed(2) : '—'}x</span><span className="pro-stat-key">Ratio</span></div></div>
        </div>
      )}
    </ToolPage>
  );
};

export default Base64Tool;
