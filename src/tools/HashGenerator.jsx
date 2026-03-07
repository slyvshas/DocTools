import React, { useState, useCallback, useMemo, useEffect } from 'react';
import ToolPage from '../components/ToolPage';

/* ---------------------------------------------------------------
   PROFESSIONAL HASH GENERATOR
   Web Crypto API: SHA-1/256/384/512, compare, file, batch, checksum
   --------------------------------------------------------------- */

const ALGORITHMS = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'];

const toHex = (buf) => Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
const toBase64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));

const HashGenerator = () => {
  const [tab, setTab] = useState('text');
  const [input, setInput] = useState('');
  const [hashes, setHashes] = useState({});
  const [loading, setLoading] = useState(false);
  const [fileInfo, setFileInfo] = useState(null);
  const [copied, setCopied] = useState('');
  const [format, setFormat] = useState('hex');
  const [uppercase, setUppercase] = useState(false);
  const [compareHash, setCompareHash] = useState('');
  const [compareResult, setCompareResult] = useState(null);
  const [batchInput, setBatchInput] = useState('');
  const [batchResults, setBatchResults] = useState([]);
  const [batchAlgo, setBatchAlgo] = useState('SHA-256');
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('hash_history') || '[]'); } catch { return []; }
  });
  const [liveMode, setLiveMode] = useState(false);

  useEffect(() => { localStorage.setItem('hash_history', JSON.stringify(history.slice(0, 50))); }, [history]);

  const computeHash = useCallback(async (data, algo) => {
    const encoded = typeof data === 'string' ? new TextEncoder().encode(data) : data;
    const buf = await crypto.subtle.digest(algo, encoded);
    return format === 'base64' ? toBase64(buf) : uppercase ? toHex(buf).toUpperCase() : toHex(buf);
  }, [format, uppercase]);

  const generateAll = useCallback(async (data, source = 'text') => {
    setLoading(true);
    const results = {};
    for (const algo of ALGORITHMS) {
      try { results[algo] = await computeHash(data, algo); }
      catch { results[algo] = 'Not supported'; }
    }
    setHashes(results);
    setLoading(false);
    const inputStr = typeof data === 'string' ? data.slice(0, 40) : source;
    setHistory(prev => [{ time: new Date().toLocaleTimeString(), input: inputStr, algo: 'ALL', hash: results['SHA-256']?.slice(0, 16) + '...' }, ...prev].slice(0, 50));
  }, [computeHash]);

  const handleText = () => { if (!input.trim()) return; setFileInfo(null); generateAll(input, 'text'); };

  useEffect(() => {
    if (liveMode && input.trim() && tab === 'text') {
      const t = setTimeout(() => generateAll(input, 'text'), 300);
      return () => clearTimeout(t);
    }
  }, [input, liveMode, tab, generateAll]);

  const handleFile = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    setFileInfo({ name: file.name, size: file.size, type: file.type || 'unknown' });
    const buf = await file.arrayBuffer();
    generateAll(buf, file.name);
  };

  const handleBatch = async () => {
    const lines = batchInput.split('\n').filter(l => l.trim());
    setLoading(true);
    const results = [];
    for (const line of lines) {
      try {
        const hash = await computeHash(line.trim(), batchAlgo);
        results.push({ input: line.trim(), hash, ok: true });
      } catch { results.push({ input: line.trim(), hash: 'Error', ok: false }); }
    }
    setBatchResults(results);
    setLoading(false);
  };

  const compareHashes = () => {
    if (!compareHash.trim() || !hashes['SHA-256']) return;
    const norm = compareHash.trim().toLowerCase();
    const found = Object.entries(hashes).find(([, h]) => h.toLowerCase() === norm);
    setCompareResult(found ? { match: true, algo: found[0] } : { match: false });
  };

  const copy = (algo, text) => { navigator.clipboard.writeText(text); setCopied(algo); setTimeout(() => setCopied(''), 2000); };
  const copyAll = () => { navigator.clipboard.writeText(Object.entries(hashes).map(([a, h]) => `${a}: ${h}`).join('\n')); setCopied('all'); setTimeout(() => setCopied(''), 2000); };

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const tabs = [
    { id: 'text', label: 'Text', icon: '??' },
    { id: 'file', label: 'File', icon: '??' },
    { id: 'batch', label: 'Batch', icon: '??' },
    { id: 'compare', label: 'Compare', icon: '??' },
    { id: 'history', label: 'History', icon: '??' },
  ];

  return (
    <ToolPage title="Hash Generator Pro" description="SHA-1/256/384/512 hashing with file support, batch mode, hash comparison, and history." icon="#??" color="#059669">
      <div className="tool-workspace">
        <div className="pro-toolbar" style={{ marginBottom: 8 }}>
          <div className="pro-toolbar-left" style={{ gap: 4 }}>
            {tabs.map(t => <button key={t.id} className={`pro-seg-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)} style={{ fontSize: '0.82rem' }}>{t.icon} {t.label}</button>)}
          </div>
          <div className="pro-toolbar-right" style={{ gap: 6 }}>
            <div className="pro-btn-group">
              {[{ v: 'hex', l: 'Hex' }, { v: 'base64', l: 'Base64' }].map(f => (
                <button key={f.v} className={`pro-seg-btn ${format === f.v ? 'active' : ''}`} onClick={() => setFormat(f.v)}>{f.l}</button>
              ))}
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', cursor: 'pointer', color: 'var(--text-muted)' }}>
              <input type="checkbox" checked={uppercase} onChange={e => setUppercase(e.target.checked)} /> UPPER
            </label>
          </div>
        </div>

        {/* TEXT TAB */}
        {tab === 'text' && (
          <div className="pro-panel">
            <div className="pro-panel-header"><h3>?? Text Input</h3>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', cursor: 'pointer', color: 'var(--text-muted)' }}>
                  <input type="checkbox" checked={liveMode} onChange={e => setLiveMode(e.target.checked)} /> Live
                </label>
                <button className="btn-outline btn-sm" onClick={() => { setInput(''); setHashes({}); }}>???</button>
              </div>
            </div>
            <div style={{ padding: 16 }}>
              <textarea value={input} onChange={e => setInput(e.target.value)} placeholder="Type or paste text to hash..." className="code-textarea mono" style={{ minHeight: 120, width: '100%' }} spellCheck={false} />
              <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{input.length} chars | {new TextEncoder().encode(input).length} bytes | {input.split('\n').length} lines</span>
              </div>
            </div>
            {!liveMode && <div className="pro-panel-footer"><button className="btn btn-primary btn-lg" onClick={handleText} disabled={loading || !input.trim()}>{loading ? '? Hashing...' : '#?? Generate Hashes'}</button></div>}
          </div>
        )}

        {/* FILE TAB */}
        {tab === 'file' && (
          <div className="pro-panel">
            <div className="pro-panel-header"><h3>?? File Hashing</h3></div>
            <div style={{ padding: 20 }}>
              <label style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 40, border: '2px dashed var(--border)', borderRadius: 'var(--radius-lg)', cursor: 'pointer', background: 'var(--surface-alt)', transition: 'all 0.2s' }}>
                <span style={{ fontSize: '2rem', marginBottom: 8 }}>??</span>
                <span style={{ fontWeight: 600 }}>Click to select a file</span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>Any file type supported</span>
                <input type="file" onChange={handleFile} style={{ display: 'none' }} />
              </label>
              {fileInfo && (
                <div className="pro-stats-row" style={{ marginTop: 12 }}>
                  <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{fileInfo.name}</span><span className="pro-stat-key">File</span></div></div>
                  <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{formatSize(fileInfo.size)}</span><span className="pro-stat-key">Size</span></div></div>
                  <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{fileInfo.type}</span><span className="pro-stat-key">Type</span></div></div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* BATCH TAB */}
        {tab === 'batch' && (
          <div className="pro-panel">
            <div className="pro-panel-header"><h3>?? Batch Hash</h3>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <select value={batchAlgo} onChange={e => setBatchAlgo(e.target.value)} style={{ padding: '4px 8px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)', fontSize: '0.82rem' }}>
                  {ALGORITHMS.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
                <button className="btn btn-primary btn-sm" onClick={handleBatch} disabled={loading}>Hash All</button>
              </div>
            </div>
            <div style={{ padding: 16 }}>
              <textarea value={batchInput} onChange={e => setBatchInput(e.target.value)} placeholder="Enter one string per line..." className="code-textarea mono" style={{ minHeight: 120, width: '100%' }} spellCheck={false} />
              {batchResults.length > 0 && (
                <div style={{ marginTop: 12, maxHeight: 400, overflow: 'auto' }}>
                  {batchResults.map((r, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8, padding: '6px 8px', borderBottom: '1px solid var(--border)', fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
                      <span style={{ color: 'var(--primary)', minWidth: 30 }}>#{i + 1}</span>
                      <span style={{ minWidth: 120, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.input}</span>
                      <span style={{ flex: 1, wordBreak: 'break-all' }}>{r.hash}</span>
                      <button className="btn btn-small" onClick={() => copy(`batch-${i}`, r.hash)}>{copied === `batch-${i}` ? '?' : '??'}</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* COMPARE TAB */}
        {tab === 'compare' && (
          <div className="pro-panel">
            <div className="pro-panel-header"><h3>?? Hash Compare / Verify</h3></div>
            <div style={{ padding: 16 }}>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 12 }}>Generate hashes first (Text or File tab), then paste a hash below to verify which algorithm matches.</p>
              <input value={compareHash} onChange={e => { setCompareHash(e.target.value); setCompareResult(null); }} placeholder="Paste a hash to compare..." className="code-textarea mono" style={{ height: 44, padding: '10px 14px', width: '100%', marginBottom: 8 }} />
              <button className="btn btn-primary" onClick={compareHashes} disabled={!compareHash.trim()}>?? Compare</button>
              {compareResult && (
                <div style={{ marginTop: 12, padding: 16, background: compareResult.match ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', borderRadius: 'var(--radius)', fontSize: '0.9rem' }}>
                  {compareResult.match ? <span style={{ color: '#22c55e' }}>? Match found! Algorithm: <strong>{compareResult.algo}</strong></span> : <span style={{ color: '#ef4444' }}>? No match. Hash does not match any computed result.</span>}
                </div>
              )}
            </div>
          </div>
        )}

        {/* HISTORY TAB */}
        {tab === 'history' && (
          <div className="pro-panel">
            <div className="pro-panel-header"><h3>?? History</h3>{history.length > 0 && <button className="btn-outline btn-sm" onClick={() => setHistory([])}>???</button>}</div>
            {history.length === 0 ? <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>No history yet.</div> :
              history.map((h, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, padding: '6px 16px', borderBottom: '1px solid var(--border)', fontSize: '0.78rem' }}>
                  <span style={{ minWidth: 60, color: 'var(--text-muted)' }}>{h.time}</span>
                  <span style={{ minWidth: 40, color: 'var(--primary)', fontWeight: 600 }}>{h.algo}</span>
                  <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.input}</span>
                  <code style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{h.hash}</code>
                </div>
              ))}
          </div>
        )}

        {/* Hash Results (visible from text/file tabs) */}
        {Object.keys(hashes).length > 0 && (tab === 'text' || tab === 'file') && (
          <div className="pro-panel" style={{ marginTop: 12 }}>
            <div className="pro-panel-header"><h3>Hash Results</h3>
              <button className="btn-outline btn-sm" onClick={copyAll}>{copied === 'all' ? '? Copied!' : '?? Copy All'}</button>
            </div>
            <div style={{ padding: '8px 16px' }}>
              {ALGORITHMS.map(algo => (
                <div key={algo} className="pw-result-row">
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', minWidth: 70 }}>{algo}</span>
                  <code className="pw-result-value" style={{ fontSize: '0.78rem', wordBreak: 'break-all' }}>{hashes[algo]}</code>
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', minWidth: 40 }}>{hashes[algo]?.length}ch</span>
                  <button className="btn-outline btn-sm" onClick={() => copy(algo, hashes[algo])}>{copied === algo ? '?' : '??'}</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolPage>
  );
};

export default HashGenerator;
