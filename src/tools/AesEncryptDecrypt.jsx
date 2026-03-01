import React, { useState } from 'react';
import CryptoJS from 'crypto-js';
import ToolPage from '../components/ToolPage';

const AesEncryptDecrypt = () => {
  const [mode, setMode] = useState('encrypt');
  const [input, setInput] = useState('');
  const [password, setPassword] = useState('');
  const [output, setOutput] = useState('');
  const [algorithm, setAlgorithm] = useState('AES');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const process = () => {
    setError('');
    if (!input.trim()) { setError('Please enter text.'); return; }
    if (!password.trim()) { setError('Please enter a password.'); return; }
    try {
      if (mode === 'encrypt') {
        let result;
        switch (algorithm) {
          case 'AES': result = CryptoJS.AES.encrypt(input, password).toString(); break;
          case 'DES': result = CryptoJS.DES.encrypt(input, password).toString(); break;
          case 'TripleDES': result = CryptoJS.TripleDES.encrypt(input, password).toString(); break;
          case 'Rabbit': result = CryptoJS.Rabbit.encrypt(input, password).toString(); break;
          case 'RC4': result = CryptoJS.RC4.encrypt(input, password).toString(); break;
          default: result = CryptoJS.AES.encrypt(input, password).toString();
        }
        setOutput(result);
      } else {
        let bytes;
        switch (algorithm) {
          case 'AES': bytes = CryptoJS.AES.decrypt(input, password); break;
          case 'DES': bytes = CryptoJS.DES.decrypt(input, password); break;
          case 'TripleDES': bytes = CryptoJS.TripleDES.decrypt(input, password); break;
          case 'Rabbit': bytes = CryptoJS.Rabbit.decrypt(input, password); break;
          case 'RC4': bytes = CryptoJS.RC4.decrypt(input, password); break;
          default: bytes = CryptoJS.AES.decrypt(input, password);
        }
        const result = bytes.toString(CryptoJS.enc.Utf8);
        if (!result) throw new Error('Decryption failed. Wrong password or algorithm?');
        setOutput(result);
      }
    } catch (e) { setError(e.message || 'Processing failed'); }
  };

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  const swap = () => { setMode(m => m === 'encrypt' ? 'decrypt' : 'encrypt'); setInput(output); setOutput(''); setError(''); };

  const generatePassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    setPassword(Array.from({ length: 24 }, () => chars[Math.floor(Math.random() * chars.length)]).join(''));
  };

  const hashText = (algo) => {
    if (!input.trim()) return;
    let hash;
    switch (algo) {
      case 'MD5': hash = CryptoJS.MD5(input).toString(); break;
      case 'SHA1': hash = CryptoJS.SHA1(input).toString(); break;
      case 'SHA256': hash = CryptoJS.SHA256(input).toString(); break;
      case 'SHA512': hash = CryptoJS.SHA512(input).toString(); break;
      default: hash = CryptoJS.SHA256(input).toString();
    }
    setOutput(hash);
  };

  return (
    <ToolPage title="AES Encrypt / Decrypt" description="Encrypt and decrypt text with AES, DES, TripleDES, and more. Generate hashes with MD5, SHA." icon="🔒" color="#dc2626">
      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-toolbar-left" style={{ gap: 8, flexWrap: 'wrap' }}>
          <div className="pro-btn-group">
            <button className={`pro-seg-btn ${mode === 'encrypt' ? 'active' : ''}`} onClick={() => { setMode('encrypt'); setOutput(''); setError(''); }}>🔒 Encrypt</button>
            <button className={`pro-seg-btn ${mode === 'decrypt' ? 'active' : ''}`} onClick={() => { setMode('decrypt'); setOutput(''); setError(''); }}>🔓 Decrypt</button>
          </div>
          <div className="pro-btn-group">
            {['AES', 'DES', 'TripleDES', 'Rabbit', 'RC4'].map(a => (
              <button key={a} className={`pro-seg-btn ${algorithm === a ? 'active' : ''}`} onClick={() => setAlgorithm(a)} style={{ fontSize: '0.78rem' }}>{a}</button>
            ))}
          </div>
        </div>
        <div className="pro-toolbar-right">
          <button className="btn btn-primary btn-sm" onClick={process}>⚡ {mode === 'encrypt' ? 'Encrypt' : 'Decrypt'}</button>
          <button className="btn-outline btn-sm" onClick={swap}>🔀 Swap</button>
        </div>
      </div>

      <div className="pro-panel" style={{ marginBottom: 16 }}>
        <div className="pro-panel-header"><span>🔑 Password / Key</span></div>
        <div style={{ padding: 16 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <input value={password} onChange={e => setPassword(e.target.value)} type={showPw ? 'text' : 'password'} placeholder="Enter encryption password..." className="code-textarea mono" style={{ height: 44, padding: '10px 14px', fontSize: '1rem', width: '100%', paddingRight: 40 }} />
              <button onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.1rem' }}>{showPw ? '🙈' : '👁️'}</button>
            </div>
            <button className="btn-outline" onClick={generatePassword}>🎲 Generate</button>
          </div>
          {password && <div style={{ marginTop: 6, fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Strength: {password.length < 8 ? '🔴 Weak' : password.length < 16 ? '🟡 Medium' : '🟢 Strong'} ({password.length} chars)</div>}
        </div>
      </div>

      <div className="split-editor">
        <div className="editor-pane">
          <div className="pane-header"><span>{mode === 'encrypt' ? '📝 Plain Text' : '🔒 Cipher Text'}</span><span className="pane-meta">{input.length} chars</span></div>
          <textarea value={input} onChange={e => setInput(e.target.value)} placeholder={mode === 'encrypt' ? 'Enter text to encrypt...' : 'Paste encrypted text...'} className="code-textarea mono" spellCheck={false} />
        </div>
        <div className="editor-pane">
          <div className="pane-header"><span>{mode === 'encrypt' ? '🔒 Encrypted' : '📝 Decrypted'}</span>{output && <button className="btn btn-sm btn-primary" onClick={copy}>{copied ? '✅' : '📋'} Copy</button>}</div>
          <textarea value={output} readOnly placeholder="Result will appear here..." className="code-textarea mono" spellCheck={false} />
        </div>
      </div>

      {error && <div className="pro-error" style={{ marginTop: 12 }}><span className="pro-error-icon">⚠️</span><div><strong>Error</strong><p>{error}</p></div></div>}

      <div className="pro-panel" style={{ marginTop: 16 }}>
        <div className="pro-panel-header"><span>#️⃣ Quick Hash</span></div>
        <div style={{ padding: 12, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {['MD5', 'SHA1', 'SHA256', 'SHA512'].map(h => (
            <button key={h} className="pro-seg-btn" onClick={() => hashText(h)} style={{ padding: '6px 14px', fontSize: '0.82rem' }}>{h}</button>
          ))}
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', alignSelf: 'center', marginLeft: 8 }}>Hash the input text</span>
        </div>
      </div>

      {output && (
        <div className="pro-stats-row" style={{ marginTop: 12 }}>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">🔒</span><div><span className="pro-stat-val">{algorithm}</span><span className="pro-stat-key">Algorithm</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">📝</span><div><span className="pro-stat-val">{output.length}</span><span className="pro-stat-key">Output Chars</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">🔑</span><div><span className="pro-stat-val">{password.length}</span><span className="pro-stat-key">Key Length</span></div></div>
        </div>
      )}
    </ToolPage>
  );
};

export default AesEncryptDecrypt;
