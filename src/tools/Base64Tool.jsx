import { useState, useRef, useMemo, useCallback } from 'react';
import ToolPage from '../components/ToolPage';

/* ---------------------------------------------------------------
   PROFESSIONAL BASE64 TOOLKIT
   Text, File, Image, URL-Safe, Data URI builder, JWT detect
   --------------------------------------------------------------- */

const MIME_TYPES = [
  { ext: 'png', mime: 'image/png' }, { ext: 'jpg', mime: 'image/jpeg' }, { ext: 'gif', mime: 'image/gif' },
  { ext: 'svg', mime: 'image/svg+xml' }, { ext: 'webp', mime: 'image/webp' }, { ext: 'ico', mime: 'image/x-icon' },
  { ext: 'pdf', mime: 'application/pdf' }, { ext: 'json', mime: 'application/json' },
  { ext: 'xml', mime: 'application/xml' }, { ext: 'css', mime: 'text/css' },
  { ext: 'js', mime: 'application/javascript' }, { ext: 'html', mime: 'text/html' },
  { ext: 'txt', mime: 'text/plain' }, { ext: 'csv', mime: 'text/csv' },
  { ext: 'mp3', mime: 'audio/mpeg' }, { ext: 'wav', mime: 'audio/wav' },
  { ext: 'mp4', mime: 'video/mp4' }, { ext: 'woff2', mime: 'font/woff2' },
];

const PRESETS = [
  { name: 'Hello World', text: 'Hello, World!' },
  { name: 'JSON Sample', text: '{"name":"John","age":30,"city":"NYC"}' },
  { name: 'HTML Sample', text: '<h1>Hello</h1><p>World</p>' },
  { name: 'CSS Gradient', text: 'background: linear-gradient(45deg, #ff6b6b, #ffd93d);' },
  { name: 'SVG Circle', text: '<svg width="100" height="100"><circle cx="50" cy="50" r="40" fill="#6366f1"/></svg>' },
  { name: 'Lorem Ipsum', text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.' },
];

const isValidBase64 = (str) => {
  try { return btoa(atob(str)) === str || /^[A-Za-z0-9+/]*={0,2}$/.test(str.trim()); }
  catch { return false; }
};

const isJWT = (str) => {
  const parts = str.trim().split('.');
  if (parts.length !== 3) return false;
  try { JSON.parse(atob(parts[0].replace(/-/g, '+').replace(/_/g, '/'))); return true; }
  catch { return false; }
};

const decodeJWT = (jwt) => {
  try {
    const parts = jwt.trim().split('.');
    const header = JSON.parse(atob(parts[0].replace(/-/g, '+').replace(/_/g, '/')));
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    return { header, payload, signature: parts[2] };
  } catch { return null; }
};

const Base64Tool = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState('encode');
  const [tab, setTab] = useState('text');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');
  const [urlSafe, setUrlSafe] = useState(false);
  const [lineBreaks, setLineBreaks] = useState(false);
  const [lineLength, setLineLength] = useState(76);
  const [fileInfo, setFileInfo] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [dataUriMime, setDataUriMime] = useState('image/png');
  const [liveMode, setLiveMode] = useState(true);
  const [history, setHistory] = useState([]);
  const fileRef = useRef(null);

  const encode = useCallback((text) => {
    try {
      let encoded = btoa(unescape(encodeURIComponent(text)));
      if (urlSafe) encoded = encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      if (lineBreaks && lineLength > 0) encoded = encoded.match(new RegExp(`.{1,${lineLength}}`, 'g'))?.join('\n') || encoded;
      return encoded;
    } catch (e) { throw new Error('Encoding failed: ' + e.message); }
  }, [urlSafe, lineBreaks, lineLength]);

  const decode = useCallback((text) => {
    try {
      let cleaned = text.replace(/[\n\r\s]/g, '');
      if (urlSafe) cleaned = cleaned.replace(/-/g, '+').replace(/_/g, '/');
      while (cleaned.length % 4) cleaned += '=';
      return decodeURIComponent(escape(atob(cleaned)));
    } catch { throw new Error('Invalid Base64. Check your input.'); }
  }, [urlSafe]);

  const convert = useCallback(() => {
    setError('');
    if (!input.trim()) { setError('Please enter some text.'); return; }
    try {
      const result = mode === 'encode' ? encode(input) : decode(input);
      setOutput(result);
      setHistory(prev => [{ mode, time: new Date().toLocaleTimeString(), inLen: input.length, outLen: result.length }, ...prev].slice(0, 20));
    } catch (e) { setError(e.message); }
  }, [input, mode, encode, decode]);

  // Live encoding
  useMemo(() => {
    if (!liveMode || !input.trim()) { if (liveMode) setOutput(''); return; }
    try {
      setError('');
      setOutput(mode === 'encode' ? encode(input) : decode(input));
    } catch (e) { setError(e.message); }
  }, [input, mode, liveMode, encode, decode]);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileInfo({ name: file.name, size: file.size, type: file.type });
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result.split(',')[1];
      setInput('');
      setOutput(base64);
      setMode('encode');
      if (file.type.startsWith('image/')) setImagePreview(reader.result);
      else setImagePreview(null);
      setHistory(prev => [{ mode: 'file-encode', time: new Date().toLocaleTimeString(), inLen: file.size, outLen: base64.length }, ...prev].slice(0, 20));
    };
    reader.readAsDataURL(file);
  };

  const buildDataUri = () => {
    const b64 = output || input;
    if (!b64.trim()) { setError('No Base64 data to build URI from.'); return; }
    const clean = b64.replace(/[\n\r\s]/g, '').replace(/^data:[^;]+;base64,/, '');
    setOutput(`data:${dataUriMime};base64,${clean}`);
  };

  const copyText = (text, label) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(''), 2000);
  };

  const swap = () => {
    setMode(m => m === 'encode' ? 'decode' : 'encode');
    setInput(output);
    setOutput('');
    setError('');
  };

  const clear = () => { setInput(''); setOutput(''); setError(''); setFileInfo(null); setImagePreview(null); };

  const downloadOutput = () => {
    const blob = new Blob([output], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `base64-${mode}-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const jwtDetected = useMemo(() => mode === 'decode' && isJWT(input), [input, mode]);
  const jwtData = useMemo(() => jwtDetected ? decodeJWT(input) : null, [input, jwtDetected]);
  const inputValid = useMemo(() => mode === 'decode' ? isValidBase64(input.replace(/[\n\r\s]/g, '')) : true, [input, mode]);

  const stats = useMemo(() => {
    const inSize = new Blob([input]).size;
    const outSize = new Blob([output]).size;
    const ratio = inSize > 0 ? (outSize / inSize).toFixed(2) : '—';
    return { inSize, outSize, ratio };
  }, [input, output]);

  const tabs = [
    { id: 'text', label: 'Text', icon: '??' },
    { id: 'file', label: 'File', icon: '??' },
    { id: 'datauri', label: 'Data URI', icon: '??' },
    { id: 'history', label: 'History', icon: '??' },
  ];

  return (
    <ToolPage title="Base64 Toolkit" description="Professional Base64 encoder/decoder — text, files, URL-safe, data URI builder, JWT detection, image preview." icon="??" color="#6366f1">
      <input type="file" ref={fileRef} onChange={handleFile} style={{ display: 'none' }} />

      {/* Toolbar */}
      <div className="pro-toolbar" style={{ marginBottom: 12 }}>
        <div className="pro-toolbar-left" style={{ gap: 6, flexWrap: 'wrap' }}>
          {tabs.map(t => (
            <button key={t.id} className={`pro-seg-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)} style={{ fontSize: '0.82rem' }}>{t.icon} {t.label}</button>
          ))}
        </div>
        <div className="pro-toolbar-right" style={{ gap: 4 }}>
          <button className="btn-outline btn-sm" onClick={clear}>???</button>
        </div>
      </div>

      {/* --- TEXT TAB --- */}
      {tab === 'text' && (<>
        <div className="pro-toolbar" style={{ marginBottom: 12 }}>
          <div className="pro-toolbar-left" style={{ gap: 8, flexWrap: 'wrap' }}>
            <div className="pro-btn-group">
              <button className={`pro-seg-btn ${mode === 'encode' ? 'active' : ''}`} onClick={() => { setMode('encode'); setOutput(''); setError(''); }}>?? Encode</button>
              <button className={`pro-seg-btn ${mode === 'decode' ? 'active' : ''}`} onClick={() => { setMode('decode'); setOutput(''); setError(''); }}>?? Decode</button>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', cursor: 'pointer', color: 'var(--text-muted)' }}>
              <input type="checkbox" checked={urlSafe} onChange={e => setUrlSafe(e.target.checked)} /> URL-Safe
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', cursor: 'pointer', color: 'var(--text-muted)' }}>
              <input type="checkbox" checked={lineBreaks} onChange={e => setLineBreaks(e.target.checked)} /> Line Breaks
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', cursor: 'pointer', color: 'var(--text-muted)' }}>
              <input type="checkbox" checked={liveMode} onChange={e => setLiveMode(e.target.checked)} /> Live
            </label>
          </div>
          <div className="pro-toolbar-right" style={{ gap: 4 }}>
            {!liveMode && <button className="btn btn-primary btn-sm" onClick={convert}>{mode === 'encode' ? '?? Encode' : '?? Decode'}</button>}
            <button className="btn-outline btn-sm" onClick={swap}>?? Swap</button>
          </div>
        </div>

        {/* Presets */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 12, flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', alignSelf: 'center', fontWeight: 600 }}>Presets:</span>
          {PRESETS.map((p, i) => (
            <button key={i} className="pro-seg-btn" onClick={() => { setMode('encode'); setInput(p.text); }} style={{ fontSize: '0.75rem', padding: '3px 8px' }}>{p.name}</button>
          ))}
        </div>

        {/* Validation badge */}
        {mode === 'decode' && input.trim() && (
          <div style={{ marginBottom: 8, padding: '6px 12px', borderRadius: 'var(--radius)', fontSize: '0.82rem', fontWeight: 600, background: inputValid ? 'rgba(34,197,94,0.06)' : 'rgba(239,68,68,0.06)', color: inputValid ? '#22c55e' : '#ef4444', border: `1px solid ${inputValid ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)'}` }}>
            {inputValid ? '? Valid Base64 input' : '? Invalid Base64 — check for typos'}
            {jwtDetected && ' | ?? JWT Token Detected!'}
          </div>
        )}

        <div className="split-editor">
          <div className="editor-pane">
            <div className="pane-header"><span>{mode === 'encode' ? '?? Plain Text' : '?? Base64 Input'}</span><span className="pane-meta">{input.length.toLocaleString()} chars • {stats.inSize.toLocaleString()} bytes</span></div>
            <textarea value={input} onChange={e => setInput(e.target.value)} placeholder={mode === 'encode' ? 'Enter text to encode...' : 'Enter Base64 to decode...'} className="code-textarea mono" spellCheck={false} />
          </div>
          <div className="editor-pane">
            <div className="pane-header">
              <span>{mode === 'encode' ? '?? Base64 Output' : '?? Decoded Text'}</span>
              <div style={{ display: 'flex', gap: 4 }}>
                {output && <button className="btn btn-sm btn-primary" onClick={() => copyText(output, 'out')}>{copied === 'out' ? '?' : '??'} Copy</button>}
                {output && <button className="btn-outline btn-sm" onClick={downloadOutput}>??</button>}
              </div>
            </div>
            <textarea value={output} readOnly placeholder="Result will appear here..." className="code-textarea mono" spellCheck={false} />
          </div>
        </div>

        {/* JWT Decoded */}
        {jwtData && (
          <div className="pro-panel" style={{ marginTop: 12 }}>
            <div className="pro-panel-header"><span>?? JWT Token Decoded</span></div>
            <div style={{ padding: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: '0.82rem' }}>
              <div>
                <strong style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>HEADER</strong>
                <pre style={{ background: 'var(--surface-alt)', padding: 8, borderRadius: 'var(--radius)', fontSize: '0.78rem', overflow: 'auto', margin: '4px 0 0', fontFamily: 'var(--font-mono)' }}>{JSON.stringify(jwtData.header, null, 2)}</pre>
              </div>
              <div>
                <strong style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>PAYLOAD</strong>
                <pre style={{ background: 'var(--surface-alt)', padding: 8, borderRadius: 'var(--radius)', fontSize: '0.78rem', overflow: 'auto', margin: '4px 0 0', fontFamily: 'var(--font-mono)' }}>{JSON.stringify(jwtData.payload, null, 2)}</pre>
              </div>
            </div>
          </div>
        )}
      </>)}

      {/* --- FILE TAB --- */}
      {tab === 'file' && (
        <div>
          <div style={{ border: '2px dashed var(--border)', borderRadius: 'var(--radius-lg)', padding: 40, textAlign: 'center', cursor: 'pointer', transition: 'border-color 0.2s' }} onClick={() => fileRef.current?.click()}>
            <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>??</div>
            <div style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 4 }}>Click to upload a file</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Images, PDFs, fonts, or any file — converts to Base64 instantly</div>
          </div>
          {fileInfo && (
            <div style={{ marginTop: 12, padding: '12px 16px', background: 'var(--surface-alt)', borderRadius: 'var(--radius-lg)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <strong>{fileInfo.name}</strong>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{(fileInfo.size / 1024).toFixed(1)} KB | {fileInfo.type || 'unknown'}</span>
              </div>
              {imagePreview && (
                <div style={{ marginBottom: 8, textAlign: 'center' }}>
                  <img src={imagePreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: 200, borderRadius: 'var(--radius)', border: '1px solid var(--border)' }} />
                </div>
              )}
              {output && (
                <div>
                  <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
                    <button className="btn btn-primary btn-sm" onClick={() => copyText(output, 'file')}>?? {copied === 'file' ? '? Copied' : 'Copy Base64'}</button>
                    <button className="btn-outline btn-sm" onClick={() => copyText(`data:${fileInfo.type};base64,${output}`, 'uri')}>?? {copied === 'uri' ? '?' : 'Copy Data URI'}</button>
                    <button className="btn-outline btn-sm" onClick={downloadOutput}>?? Save .txt</button>
                  </div>
                  <textarea value={output} readOnly className="code-textarea mono" style={{ minHeight: 120 }} spellCheck={false} />
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
                    Output: {output.length.toLocaleString()} chars | ~{(output.length * 0.75 / 1024).toFixed(1)} KB | Ratio: {(output.length / fileInfo.size).toFixed(2)}x
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* --- DATA URI TAB --- */}
      {tab === 'datauri' && (
        <div>
          <div className="pro-panel" style={{ marginBottom: 12 }}>
            <div className="pro-panel-header"><span>?? Data URI Builder</span></div>
            <div style={{ padding: 12 }}>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 12 }}>Build a data URI from Base64 content for embedding in HTML, CSS, or JavaScript.</p>
              <div style={{ marginBottom: 8 }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>MIME Type</label>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {MIME_TYPES.slice(0, 10).map(m => (
                    <button key={m.mime} className={`pro-seg-btn ${dataUriMime === m.mime ? 'active' : ''}`} onClick={() => setDataUriMime(m.mime)} style={{ fontSize: '0.75rem', padding: '3px 8px' }}>.{m.ext}</button>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <input value={dataUriMime} onChange={e => setDataUriMime(e.target.value)} className="code-textarea mono" style={{ height: 36, padding: '6px 12px', flex: 1, borderRadius: 'var(--radius)', fontSize: '0.85rem' }} placeholder="Custom MIME type..." />
                  <button className="btn btn-primary btn-sm" onClick={buildDataUri}>?? Build URI</button>
                </div>
              </div>
            </div>
          </div>
          <div className="editor-pane">
            <div className="pane-header"><span>?? Base64 Input</span></div>
            <textarea value={input} onChange={e => setInput(e.target.value)} placeholder="Paste Base64 content..." className="code-textarea mono" style={{ minHeight: 100 }} spellCheck={false} />
          </div>
          {output && output.startsWith('data:') && (
            <div style={{ marginTop: 12, padding: 12, background: 'var(--surface-alt)', borderRadius: 'var(--radius-lg)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <strong style={{ fontSize: '0.85rem' }}>Generated Data URI</strong>
                <button className="btn btn-primary btn-sm" onClick={() => copyText(output, 'duri')}>?? {copied === 'duri' ? '?' : 'Copy'}</button>
              </div>
              <textarea value={output} readOnly className="code-textarea mono" style={{ minHeight: 80 }} spellCheck={false} />
              {dataUriMime.startsWith('image/') && (
                <div style={{ marginTop: 8, textAlign: 'center' }}>
                  <img src={output} alt="Preview" style={{ maxWidth: '100%', maxHeight: 200, borderRadius: 'var(--radius)', border: '1px solid var(--border)' }} onError={() => {}} />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* --- HISTORY TAB --- */}
      {tab === 'history' && (
        <div className="pro-panel">
          <div className="pro-panel-header">
            <span>?? Conversion History</span>
            {history.length > 0 && <button className="btn-outline btn-sm" style={{ fontSize: '0.75rem' }} onClick={() => setHistory([])}>??? Clear</button>}
          </div>
          {history.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: '2rem', marginBottom: 8 }}>??</div>
              <p>No conversions yet.</p>
            </div>
          ) : (
            history.map((h, i) => (
              <div key={i} style={{ padding: '8px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                <span>{h.mode === 'encode' ? '??' : h.mode === 'file-encode' ? '??' : '??'} {h.mode}</span>
                <span style={{ color: 'var(--text-muted)' }}>{h.inLen.toLocaleString()} ? {h.outLen.toLocaleString()} chars</span>
                <span style={{ color: 'var(--text-muted)' }}>{h.time}</span>
              </div>
            ))
          )}
        </div>
      )}

      {error && <div className="pro-error" style={{ marginTop: 12 }}><span className="pro-error-icon">??</span><div><strong>Error</strong><p>{error}</p></div></div>}

      {output && tab === 'text' && (
        <div className="pro-stats-row" style={{ marginTop: 12 }}>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{input.length.toLocaleString()}</span><span className="pro-stat-key">Input Chars</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{output.length.toLocaleString()}</span><span className="pro-stat-key">Output Chars</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.ratio}x</span><span className="pro-stat-key">Ratio</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.outSize.toLocaleString()}</span><span className="pro-stat-key">Output Bytes</span></div></div>
          {urlSafe && <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">Yes</span><span className="pro-stat-key">URL-Safe</span></div></div>}
        </div>
      )}
    </ToolPage>
  );
};

export default Base64Tool;
