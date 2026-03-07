import { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import CryptoJS from 'crypto-js';
import ToolPage from '../components/ToolPage';

/* ---------------------------------------------------------------
   PROFESSIONAL ENCRYPTION SUITE
   AES / DES / 3DES / Rabbit / RC4 + Hash + HMAC + PBKDF2
   --------------------------------------------------------------- */

const ALGORITHMS = [
  { id: 'AES', name: 'AES-256', desc: 'Industry standard, most secure', strength: 5, keyBits: 256 },
  { id: 'TripleDES', name: '3DES', desc: 'Triple-strength DES', strength: 3, keyBits: 168 },
  { id: 'DES', name: 'DES', desc: 'Legacy, not recommended', strength: 1, keyBits: 56 },
  { id: 'Rabbit', name: 'Rabbit', desc: 'Fast stream cipher', strength: 4, keyBits: 128 },
  { id: 'RC4', name: 'RC4', desc: 'Stream cipher, deprecated', strength: 2, keyBits: 128 },
];

const HASH_ALGOS = [
  { id: 'MD5', name: 'MD5', bits: 128, secure: false },
  { id: 'SHA1', name: 'SHA-1', bits: 160, secure: false },
  { id: 'SHA256', name: 'SHA-256', bits: 256, secure: true },
  { id: 'SHA384', name: 'SHA-384', bits: 384, secure: true },
  { id: 'SHA512', name: 'SHA-512', bits: 512, secure: true },
  { id: 'SHA3', name: 'SHA-3', bits: 256, secure: true },
  { id: 'RIPEMD160', name: 'RIPEMD-160', bits: 160, secure: true },
];

const OUTPUT_FORMATS = [
  { id: 'base64', name: 'Base64' },
  { id: 'hex', name: 'Hexadecimal' },
  { id: 'binary', name: 'Binary' },
];

const PRESETS = [
  { name: 'Maximum Security', algo: 'AES', iterations: 100000, outputFmt: 'base64' },
  { name: 'Balanced', algo: 'AES', iterations: 10000, outputFmt: 'base64' },
  { name: 'Fast Processing', algo: 'Rabbit', iterations: 1000, outputFmt: 'hex' },
  { name: 'Legacy Compatible', algo: 'TripleDES', iterations: 5000, outputFmt: 'base64' },
];

const calcEntropy = (pw) => {
  if (!pw) return 0;
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[0-9]/.test(pw)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(pw)) pool += 33;
  return Math.round(pw.length * Math.log2(pool || 1));
};

const strengthLabel = (entropy) => {
  if (entropy < 28) return { text: 'Very Weak', color: '#ef4444', icon: '??', pct: 15 };
  if (entropy < 36) return { text: 'Weak', color: '#f97316', icon: '??', pct: 30 };
  if (entropy < 60) return { text: 'Fair', color: '#eab308', icon: '??', pct: 50 };
  if (entropy < 80) return { text: 'Strong', color: '#22c55e', icon: '??', pct: 75 };
  return { text: 'Very Strong', color: '#059669', icon: '??', pct: 100 };
};

const hexToBin = (hex) => hex.split('').map(c => parseInt(c, 16).toString(2).padStart(4, '0')).join(' ');

const AesEncryptDecrypt = () => {
  const [mode, setMode] = useState('encrypt');
  const [tab, setTab] = useState('cipher');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [password, setPassword] = useState('');
  const [algorithm, setAlgorithm] = useState('AES');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');
  const [outputFmt, setOutputFmt] = useState('base64');
  const [pbkdf2Iterations, setPbkdf2Iterations] = useState(10000);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [hmacKey, setHmacKey] = useState('');
  const [hmacAlgo, setHmacAlgo] = useState('SHA256');
  const [hashResults, setHashResults] = useState(null);
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('enc_history') || '[]'); } catch { return []; }
  });
  const [processing, setProcessing] = useState(false);
  const [batchMode, setBatchMode] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [compareText, setCompareText] = useState('');
  const [fileInfo, setFileInfo] = useState(null);
  const fileRef = useRef(null);

  const entropy = useMemo(() => calcEntropy(password), [password]);
  const strength = useMemo(() => strengthLabel(entropy), [entropy]);
  const algoInfo = ALGORITHMS.find(a => a.id === algorithm) || ALGORITHMS[0];

  useEffect(() => {
    localStorage.setItem('enc_history', JSON.stringify(history.slice(0, 50)));
  }, [history]);

  const copyText = (text, label) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(''), 2000);
  };

  const addToHistory = (action, algo, inputLen, outputLen) => {
    setHistory(prev => [{
      id: Date.now(),
      action,
      algo,
      inputLen,
      outputLen,
      time: new Date().toLocaleTimeString(),
      date: new Date().toLocaleDateString(),
    }, ...prev].slice(0, 50));
  };

  const encrypt = (text, pw, algo) => {
    const fn = CryptoJS[algo];
    if (!fn) throw new Error(`Algorithm ${algo} not available`);
    return fn.encrypt(text, pw).toString();
  };

  const decrypt = (text, pw, algo) => {
    const fn = CryptoJS[algo];
    if (!fn) throw new Error(`Algorithm ${algo} not available`);
    const bytes = fn.decrypt(text, pw);
    const result = bytes.toString(CryptoJS.enc.Utf8);
    if (!result) throw new Error('Decryption failed — wrong password, algorithm, or corrupted data.');
    return result;
  };

  const formatOutput = (raw, fmt) => {
    switch (fmt) {
      case 'hex': {
        try {
          const wa = CryptoJS.enc.Base64.parse(raw);
          return CryptoJS.enc.Hex.stringify(wa);
        } catch { return raw; }
      }
      case 'binary': {
        try {
          const wa = CryptoJS.enc.Base64.parse(raw);
          const hex = CryptoJS.enc.Hex.stringify(wa);
          return hexToBin(hex);
        } catch { return raw; }
      }
      default: return raw;
    }
  };

  const process = useCallback(() => {
    setError('');
    if (!input.trim()) { setError('Please enter text to process.'); return; }
    if (!password.trim()) { setError('Please enter an encryption password.'); return; }
    setProcessing(true);

    try {
      if (batchMode) {
        const lines = input.split('\n').filter(l => l.trim());
        const results = lines.map((line, i) => {
          try {
            const r = mode === 'encrypt' ? encrypt(line, password, algorithm) : decrypt(line.trim(), password, algorithm);
            return `[${i + 1}] ${mode === 'encrypt' ? formatOutput(r, outputFmt) : r}`;
          } catch (e) {
            return `[${i + 1}] ERROR: ${e.message}`;
          }
        });
        setOutput(results.join('\n'));
        addToHistory(`batch-${mode}`, algorithm, lines.length, results.length);
      } else {
        if (mode === 'encrypt') {
          const raw = encrypt(input, password, algorithm);
          setOutput(formatOutput(raw, outputFmt));
          addToHistory('encrypt', algorithm, input.length, raw.length);
        } else {
          const result = decrypt(input, password, algorithm);
          setOutput(result);
          addToHistory('decrypt', algorithm, input.length, result.length);
        }
      }
    } catch (e) {
      setError(e.message || 'Processing failed');
    } finally {
      setProcessing(false);
    }
  }, [input, password, algorithm, mode, outputFmt, batchMode]);

  const computeAllHashes = () => {
    if (!input.trim()) { setError('Enter text to hash.'); return; }
    const results = {};
    HASH_ALGOS.forEach(h => {
      try {
        switch (h.id) {
          case 'MD5': results[h.id] = CryptoJS.MD5(input).toString(); break;
          case 'SHA1': results[h.id] = CryptoJS.SHA1(input).toString(); break;
          case 'SHA256': results[h.id] = CryptoJS.SHA256(input).toString(); break;
          case 'SHA384': results[h.id] = CryptoJS.SHA384(input).toString(); break;
          case 'SHA512': results[h.id] = CryptoJS.SHA512(input).toString(); break;
          case 'SHA3': results[h.id] = CryptoJS.SHA3(input).toString(); break;
          case 'RIPEMD160': results[h.id] = CryptoJS.RIPEMD160(input).toString(); break;
          default: results[h.id] = CryptoJS.SHA256(input).toString();
        }
      } catch { results[h.id] = 'N/A'; }
    });
    setHashResults(results);
    addToHistory('hash-all', 'multi', input.length, 0);
  };

  const computeHMAC = () => {
    if (!input.trim()) { setError('Enter text for HMAC.'); return; }
    if (!hmacKey.trim()) { setError('Enter HMAC secret key.'); return; }
    let result;
    switch (hmacAlgo) {
      case 'MD5': result = CryptoJS.HmacMD5(input, hmacKey).toString(); break;
      case 'SHA1': result = CryptoJS.HmacSHA1(input, hmacKey).toString(); break;
      case 'SHA256': result = CryptoJS.HmacSHA256(input, hmacKey).toString(); break;
      case 'SHA384': result = CryptoJS.HmacSHA384 ? CryptoJS.HmacSHA384(input, hmacKey).toString() : 'N/A'; break;
      case 'SHA512': result = CryptoJS.HmacSHA512(input, hmacKey).toString(); break;
      default: result = CryptoJS.HmacSHA256(input, hmacKey).toString();
    }
    setOutput(result);
    addToHistory('hmac', hmacAlgo, input.length, result.length);
  };

  const derivePBKDF2 = () => {
    if (!password.trim()) { setError('Enter a password for key derivation.'); return; }
    const salt = CryptoJS.lib.WordArray.random(128 / 8);
    const key = CryptoJS.PBKDF2(password, salt, { keySize: 256 / 32, iterations: pbkdf2Iterations });
    const result = `Salt: ${salt.toString()}\nKey:  ${key.toString()}\nIterations: ${pbkdf2Iterations.toLocaleString()}`;
    setOutput(result);
    addToHistory('pbkdf2', `${pbkdf2Iterations}i`, password.length, key.toString().length);
  };

  const generatePassword = (length = 24) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?';
    const arr = new Uint32Array(length);
    crypto.getRandomValues(arr);
    setPassword(Array.from(arr, v => chars[v % chars.length]).join(''));
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileInfo({ name: file.name, size: file.size, type: file.type });
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target?.result;
      if (typeof content === 'string') {
        setInput(btoa(content));
      } else {
        const wa = CryptoJS.lib.WordArray.create(content);
        setInput(CryptoJS.enc.Base64.stringify(wa));
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const downloadOutput = () => {
    const blob = new Blob([output], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `encrypted-${algorithm.toLowerCase()}-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const swap = () => {
    setMode(m => m === 'encrypt' ? 'decrypt' : 'encrypt');
    setInput(output);
    setOutput('');
    setError('');
  };

  const clearAll = () => {
    setInput(''); setOutput(''); setError(''); setFileInfo(null); setHashResults(null);
  };

  const applyPreset = (preset) => {
    setAlgorithm(preset.algo);
    setPbkdf2Iterations(preset.iterations);
    setOutputFmt(preset.outputFmt);
  };

  const tabs = [
    { id: 'cipher', label: 'Encrypt / Decrypt', icon: '??' },
    { id: 'hash', label: 'Hash Generator', icon: '#??' },
    { id: 'hmac', label: 'HMAC', icon: '???' },
    { id: 'pbkdf2', label: 'Key Derivation', icon: '??' },
    { id: 'history', label: 'History', icon: '??' },
  ];

  return (
    <ToolPage title="Encryption Suite" description="Professional encryption toolkit — AES, 3DES, hashing, HMAC, PBKDF2 key derivation, batch processing, and more." icon="??" color="#dc2626">
      <input type="file" ref={fileRef} onChange={handleFile} style={{ display: 'none' }} />

      {/* Tab Bar */}
      <div className="pro-toolbar" style={{ marginBottom: 16, flexWrap: 'wrap' }}>
        <div className="pro-toolbar-left" style={{ gap: 4, flexWrap: 'wrap' }}>
          {tabs.map(t => (
            <button key={t.id} className={`pro-seg-btn ${tab === t.id ? 'active' : ''}`} onClick={() => { setTab(t.id); setError(''); }} style={{ fontSize: '0.82rem' }}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>
        <div className="pro-toolbar-right">
          <button className="btn-outline btn-sm" onClick={clearAll}>??? Clear</button>
        </div>
      </div>

      {/* --- CIPHER TAB --- */}
      {tab === 'cipher' && (<>
        {/* Presets */}
        <div className="pro-panel" style={{ marginBottom: 12 }}>
          <div className="pro-panel-header"><span>? Quick Presets</span></div>
          <div style={{ padding: 12, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {PRESETS.map((p, i) => (
              <button key={i} className="pro-seg-btn" onClick={() => applyPreset(p)} style={{ fontSize: '0.82rem', padding: '6px 14px' }}>{p.name}</button>
            ))}
          </div>
        </div>

        {/* Mode & Algorithm */}
        <div className="pro-toolbar" style={{ marginBottom: 12 }}>
          <div className="pro-toolbar-left" style={{ gap: 8, flexWrap: 'wrap' }}>
            <div className="pro-btn-group">
              <button className={`pro-seg-btn ${mode === 'encrypt' ? 'active' : ''}`} onClick={() => { setMode('encrypt'); setOutput(''); setError(''); }}>?? Encrypt</button>
              <button className={`pro-seg-btn ${mode === 'decrypt' ? 'active' : ''}`} onClick={() => { setMode('decrypt'); setOutput(''); setError(''); }}>?? Decrypt</button>
            </div>
            <div className="pro-btn-group">
              {ALGORITHMS.map(a => (
                <button key={a.id} className={`pro-seg-btn ${algorithm === a.id ? 'active' : ''}`} onClick={() => setAlgorithm(a.id)} style={{ fontSize: '0.78rem' }} title={a.desc}>{a.name}</button>
              ))}
            </div>
          </div>
          <div className="pro-toolbar-right" style={{ gap: 6 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.82rem', cursor: 'pointer', color: 'var(--text-muted)' }}>
              <input type="checkbox" checked={batchMode} onChange={e => setBatchMode(e.target.checked)} /> Batch
            </label>
            <button className="btn btn-primary btn-sm" onClick={process} disabled={processing}>
              {processing ? '?' : '?'} {mode === 'encrypt' ? 'Encrypt' : 'Decrypt'}
            </button>
            <button className="btn-outline btn-sm" onClick={swap}>?? Swap</button>
          </div>
        </div>

        {/* Algorithm Info Bar */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 200, padding: '8px 12px', background: 'var(--surface-alt)', borderRadius: 'var(--radius)', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: '1.1rem' }}>??</span>
            <div>
              <strong>{algoInfo.name}</strong> — {algoInfo.desc}
              <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: 2 }}>
                Key: {algoInfo.keyBits}-bit | Security: {'?'.repeat(algoInfo.strength)}{'?'.repeat(5 - algoInfo.strength)}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            {OUTPUT_FORMATS.map(f => (
              <button key={f.id} className={`pro-seg-btn ${outputFmt === f.id ? 'active' : ''}`} onClick={() => setOutputFmt(f.id)} style={{ fontSize: '0.75rem', padding: '4px 10px' }}>{f.name}</button>
            ))}
          </div>
        </div>

        {/* Password */}
        <div className="pro-panel" style={{ marginBottom: 12 }}>
          <div className="pro-panel-header">
            <span>?? Encryption Key</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn-outline btn-sm" style={{ fontSize: '0.75rem' }} onClick={() => generatePassword(16)}>16 chars</button>
              <button className="btn-outline btn-sm" style={{ fontSize: '0.75rem' }} onClick={() => generatePassword(24)}>24 chars</button>
              <button className="btn-outline btn-sm" style={{ fontSize: '0.75rem' }} onClick={() => generatePassword(32)}>32 chars</button>
              <button className="btn-outline btn-sm" style={{ fontSize: '0.75rem' }} onClick={() => fileRef.current?.click()}>?? File</button>
            </div>
          </div>
          <div style={{ padding: 12 }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <div style={{ flex: 1, position: 'relative' }}>
                <input value={password} onChange={e => setPassword(e.target.value)} type={showPw ? 'text' : 'password'} placeholder="Enter encryption password..." className="code-textarea mono" style={{ height: 44, padding: '10px 44px 10px 14px', fontSize: '0.95rem', width: '100%', borderRadius: 'var(--radius)' }} />
                <button onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.1rem' }}>{showPw ? '??' : '???'}</button>
              </div>
              {password && <button className="btn-outline btn-sm" onClick={() => copyText(password, 'pw')}>?? {copied === 'pw' ? '?' : 'Copy'}</button>}
            </div>
            {password && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ flex: 1, height: 6, background: 'var(--surface-alt)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ width: `${strength.pct}%`, height: '100%', background: strength.color, borderRadius: 3, transition: 'all 0.3s' }} />
                </div>
                <span style={{ fontSize: '0.78rem', color: strength.color, fontWeight: 600, whiteSpace: 'nowrap' }}>{strength.icon} {strength.text}</span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{entropy} bits | {password.length} chars</span>
              </div>
            )}
          </div>
        </div>

        {fileInfo && (
          <div style={{ marginBottom: 12, padding: '8px 12px', background: 'var(--surface-alt)', borderRadius: 'var(--radius)', fontSize: '0.82rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>?? {fileInfo.name} ({(fileInfo.size / 1024).toFixed(1)} KB)</span>
            <button className="btn-outline btn-sm" onClick={() => { setFileInfo(null); setInput(''); }} style={{ fontSize: '0.75rem' }}>? Remove</button>
          </div>
        )}

        {batchMode && (
          <div style={{ marginBottom: 12, padding: '8px 12px', background: 'linear-gradient(135deg, rgba(99,102,241,0.08), rgba(139,92,246,0.08))', borderRadius: 'var(--radius)', fontSize: '0.82rem', border: '1px solid rgba(99,102,241,0.15)' }}>
            ?? <strong>Batch Mode:</strong> Each line will be processed separately. Results are numbered.
          </div>
        )}

        {/* Editor */}
        <div className="split-editor">
          <div className="editor-pane">
            <div className="pane-header">
              <span>{mode === 'encrypt' ? '?? Plain Text' : '?? Cipher Text'}</span>
              <span className="pane-meta">{input.length.toLocaleString()} chars{batchMode ? ` | ${input.split('\n').filter(l => l.trim()).length} lines` : ''}</span>
            </div>
            <textarea value={input} onChange={e => setInput(e.target.value)} placeholder={mode === 'encrypt' ? (batchMode ? 'Enter text to encrypt (one per line)...' : 'Enter text to encrypt...') : 'Paste encrypted text...'} className="code-textarea mono" spellCheck={false} />
          </div>
          <div className="editor-pane">
            <div className="pane-header">
              <span>{mode === 'encrypt' ? '?? Encrypted' : '?? Decrypted'}</span>
              <div style={{ display: 'flex', gap: 4 }}>
                {output && (<>
                  <button className="btn btn-sm btn-primary" onClick={() => copyText(output, 'out')}>{copied === 'out' ? '? Copied' : '?? Copy'}</button>
                  <button className="btn-outline btn-sm" onClick={downloadOutput}>?? Save</button>
                </>)}
              </div>
            </div>
            <textarea value={output} readOnly placeholder="Result will appear here..." className="code-textarea mono" spellCheck={false} />
          </div>
        </div>

        {/* Compare */}
        {output && (
          <div style={{ marginTop: 8 }}>
            <button className="btn-outline btn-sm" onClick={() => setCompareMode(!compareMode)} style={{ fontSize: '0.82rem' }}>
              {compareMode ? '? Close' : '?? Compare / Verify'}
            </button>
            {compareMode && (
              <div style={{ marginTop: 8, padding: 12, background: 'var(--surface-alt)', borderRadius: 'var(--radius)' }}>
                <input value={compareText} onChange={e => setCompareText(e.target.value)} placeholder="Paste text to compare with output..." className="code-textarea mono" style={{ height: 40, padding: '8px 12px', fontSize: '0.85rem', width: '100%', marginBottom: 8, borderRadius: 'var(--radius)' }} />
                {compareText && (
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: compareText === output ? '#22c55e' : '#ef4444' }}>
                    {compareText === output ? '? Match! Texts are identical.' : '? No match. Texts differ.'}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {error && <div className="pro-error" style={{ marginTop: 12 }}><span className="pro-error-icon">??</span><div><strong>Error</strong><p>{error}</p></div></div>}

        {output && (
          <div className="pro-stats-row" style={{ marginTop: 12 }}>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{algoInfo.name}</span><span className="pro-stat-key">Algorithm</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{input.length.toLocaleString()}</span><span className="pro-stat-key">Input Chars</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{output.length.toLocaleString()}</span><span className="pro-stat-key">Output Chars</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{input.length > 0 ? (output.length / input.length).toFixed(2) : '—'}x</span><span className="pro-stat-key">Expansion</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{algoInfo.keyBits}-bit</span><span className="pro-stat-key">Key Size</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">{strength.icon}</span><div><span className="pro-stat-val">{entropy} bits</span><span className="pro-stat-key">Password Entropy</span></div></div>
          </div>
        )}
      </>)}

      {/* --- HASH TAB --- */}
      {tab === 'hash' && (<>
        <div className="split-editor" style={{ marginBottom: 0 }}>
          <div className="editor-pane">
            <div className="pane-header"><span>?? Input Text</span><span className="pane-meta">{input.length.toLocaleString()} chars</span></div>
            <textarea value={input} onChange={e => setInput(e.target.value)} placeholder="Enter text to hash..." className="code-textarea mono" spellCheck={false} />
          </div>
          <div className="editor-pane" style={{ minHeight: 320 }}>
            <div className="pane-header">
              <span>#?? Hash Results</span>
              <button className="btn btn-primary btn-sm" onClick={computeAllHashes}>? Compute All</button>
            </div>
            <div style={{ padding: 12, overflowY: 'auto', flex: 1 }}>
              {hashResults ? (
                HASH_ALGOS.map(h => (
                  <div key={h.id} style={{ marginBottom: 10, padding: '8px 10px', background: 'var(--surface-alt)', borderRadius: 'var(--radius)', fontSize: '0.82rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        {h.name}
                        <span style={{ fontSize: '0.7rem', padding: '1px 6px', borderRadius: 4, background: h.secure ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', color: h.secure ? '#22c55e' : '#ef4444' }}>{h.secure ? '? Secure' : '? Weak'}</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{h.bits}-bit</span>
                      </strong>
                      <button className="btn-outline btn-sm" style={{ fontSize: '0.7rem', padding: '2px 8px' }} onClick={() => copyText(hashResults[h.id], h.id)}>{copied === h.id ? '?' : '??'}</button>
                    </div>
                    <code style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', wordBreak: 'break-all', color: 'var(--text)' }}>{hashResults[h.id]}</code>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                  <div style={{ fontSize: '2rem', marginBottom: 8 }}>#??</div>
                  <p>Enter text and click <strong>Compute All</strong> to generate hashes</p>
                </div>
              )}
            </div>
          </div>
        </div>
        {error && <div className="pro-error" style={{ marginTop: 12 }}><span className="pro-error-icon">??</span><div><strong>Error</strong><p>{error}</p></div></div>}
      </>)}

      {/* --- HMAC TAB --- */}
      {tab === 'hmac' && (<>
        <div className="pro-panel" style={{ marginBottom: 12 }}>
          <div className="pro-panel-header"><span>??? HMAC Configuration</span></div>
          <div style={{ padding: 12 }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>Secret Key</label>
                <input value={hmacKey} onChange={e => setHmacKey(e.target.value)} type="text" placeholder="Enter HMAC secret key..." className="code-textarea mono" style={{ height: 40, padding: '8px 12px', fontSize: '0.9rem', width: '100%', borderRadius: 'var(--radius)' }} />
              </div>
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>Algorithm</label>
                <div className="pro-btn-group">
                  {['MD5', 'SHA1', 'SHA256', 'SHA512'].map(a => (
                    <button key={a} className={`pro-seg-btn ${hmacAlgo === a ? 'active' : ''}`} onClick={() => setHmacAlgo(a)} style={{ fontSize: '0.78rem' }}>{a}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="split-editor">
          <div className="editor-pane">
            <div className="pane-header"><span>?? Message</span></div>
            <textarea value={input} onChange={e => setInput(e.target.value)} placeholder="Enter message for HMAC..." className="code-textarea mono" spellCheck={false} />
          </div>
          <div className="editor-pane">
            <div className="pane-header">
              <span>??? HMAC Output</span>
              <div style={{ display: 'flex', gap: 4 }}>
                <button className="btn btn-primary btn-sm" onClick={computeHMAC}>? Compute</button>
                {output && <button className="btn-outline btn-sm" onClick={() => copyText(output, 'hmac')}>{copied === 'hmac' ? '?' : '??'}</button>}
              </div>
            </div>
            <textarea value={output} readOnly placeholder="HMAC result..." className="code-textarea mono" spellCheck={false} />
          </div>
        </div>
        {error && <div className="pro-error" style={{ marginTop: 12 }}><span className="pro-error-icon">??</span><div><strong>Error</strong><p>{error}</p></div></div>}
      </>)}

      {/* --- PBKDF2 TAB --- */}
      {tab === 'pbkdf2' && (<>
        <div className="pro-panel" style={{ marginBottom: 12 }}>
          <div className="pro-panel-header"><span>?? PBKDF2 Key Derivation</span></div>
          <div style={{ padding: 12 }}>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 12 }}>
              Derive a cryptographic key from a password using PBKDF2 with a random salt. Higher iterations = more secure but slower.
            </p>
            <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 200 }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>Password</label>
                <input value={password} onChange={e => setPassword(e.target.value)} type={showPw ? 'text' : 'password'} placeholder="Enter password..." className="code-textarea mono" style={{ height: 40, padding: '8px 12px', fontSize: '0.9rem', width: '100%', borderRadius: 'var(--radius)' }} />
              </div>
              <div style={{ width: 200 }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>Iterations</label>
                <input type="number" value={pbkdf2Iterations} onChange={e => setPbkdf2Iterations(parseInt(e.target.value) || 1000)} min={1000} max={1000000} className="code-textarea mono" style={{ height: 40, padding: '8px 12px', fontSize: '0.9rem', width: '100%', borderRadius: 'var(--radius)' }} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {[1000, 10000, 50000, 100000, 500000].map(n => (
                <button key={n} className={`pro-seg-btn ${pbkdf2Iterations === n ? 'active' : ''}`} onClick={() => setPbkdf2Iterations(n)} style={{ fontSize: '0.75rem', padding: '4px 10px' }}>{n.toLocaleString()}</button>
              ))}
            </div>
          </div>
        </div>
        <div className="editor-pane" style={{ marginBottom: 12 }}>
          <div className="pane-header">
            <span>?? Derived Key</span>
            <div style={{ display: 'flex', gap: 4 }}>
              <button className="btn btn-primary btn-sm" onClick={derivePBKDF2}>? Derive Key</button>
              {output && <button className="btn-outline btn-sm" onClick={() => copyText(output, 'pbkdf2')}>{copied === 'pbkdf2' ? '?' : '??'}</button>}
            </div>
          </div>
          <textarea value={output} readOnly placeholder="Derived key will appear here..." className="code-textarea mono" style={{ minHeight: 100 }} spellCheck={false} />
        </div>
        {error && <div className="pro-error" style={{ marginTop: 12 }}><span className="pro-error-icon">??</span><div><strong>Error</strong><p>{error}</p></div></div>}
      </>)}

      {/* --- HISTORY TAB --- */}
      {tab === 'history' && (
        <div className="pro-panel">
          <div className="pro-panel-header">
            <span>?? Operation History</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{history.length} entries</span>
              {history.length > 0 && <button className="btn-outline btn-sm" style={{ fontSize: '0.75rem' }} onClick={() => setHistory([])}>??? Clear</button>}
            </div>
          </div>
          <div style={{ maxHeight: 400, overflowY: 'auto' }}>
            {history.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '2rem', marginBottom: 8 }}>??</div>
                <p>No operations yet. Start encrypting or hashing to see history.</p>
              </div>
            ) : (
              history.map((h, i) => (
                <div key={h.id} style={{ padding: '10px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: '1rem' }}>{h.action.includes('encrypt') ? '??' : h.action.includes('decrypt') ? '??' : h.action.includes('hash') ? '#??' : h.action.includes('hmac') ? '???' : '??'}</span>
                    <div>
                      <strong>{h.action}</strong> <span style={{ color: 'var(--text-muted)' }}>({h.algo})</span>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{h.inputLen} ? {h.outputLen} chars</div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    <div>{h.time}</div>
                    <div>{h.date}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </ToolPage>
  );
};

export default AesEncryptDecrypt;
