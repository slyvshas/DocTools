import React, { useState, useCallback, useEffect } from 'react';
import ToolPage from '../components/ToolPage';

const ENCODINGS = [
  { id: 'url', label: 'URL (encodeURI)', encode: t => encodeURI(t), decode: t => decodeURI(t) },
  { id: 'component', label: 'Component (encodeURIComponent)', encode: t => encodeURIComponent(t), decode: t => decodeURIComponent(t) },
  { id: 'base64', label: 'Base64', encode: t => btoa(unescape(encodeURIComponent(t))), decode: t => decodeURIComponent(escape(atob(t))) },
  { id: 'html', label: 'HTML Entities', encode: t => t.replace(/[&<>"'\/]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','/':'&#x2F;'}[c]||c)), decode: t => { const el = document.createElement('div'); el.innerHTML = t; return el.textContent; } },
  { id: 'hex', label: 'Hex Escape', encode: t => Array.from(new TextEncoder().encode(t)).map(b => '%' + b.toString(16).toUpperCase().padStart(2,'0')).join(''), decode: t => decodeURIComponent(t) },
  { id: 'unicode', label: 'Unicode Escape', encode: t => Array.from(t).map(c => '\\u' + c.codePointAt(0).toString(16).padStart(4,'0')).join(''), decode: t => t.replace(/\\u([0-9a-fA-F]{4,6})/g, (_, h) => String.fromCodePoint(parseInt(h, 16))) },
];

const UrlEncoderDecoder = () => {
  const [tab, setTab] = useState('encode');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [encoding, setEncoding] = useState('url');
  const [live, setLive] = useState(true);
  const [parsed, setParsed] = useState(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [batchInput, setBatchInput] = useState('');
  const [batchResults, setBatchResults] = useState([]);
  const [batchMode, setBatchMode] = useState('encode');
  const [batchEncoding, setBatchEncoding] = useState('component');
  const [buildParts, setBuildParts] = useState({ protocol: 'https', host: '', port: '', path: '', params: [{ key: '', value: '' }], hash: '' });
  const [builtUrl, setBuiltUrl] = useState('');
  const [history, setHistory] = useState(() => { try { return JSON.parse(localStorage.getItem('url_enc_history') || '[]'); } catch { return []; } });
  const [charTable, setCharTable] = useState([]);

  useEffect(() => { localStorage.setItem('url_enc_history', JSON.stringify(history.slice(0, 50))); }, [history]);

  const enc = ENCODINGS.find(e => e.id === encoding) || ENCODINGS[0];

  const process = useCallback((text, isEncode, encId) => {
    if (!text) { setOutput(''); setError(''); setParsed(null); return; }
    const e = ENCODINGS.find(x => x.id === encId) || ENCODINGS[0];
    try {
      const result = isEncode ? e.encode(text) : e.decode(text);
      setOutput(result);
      setError('');
      try {
        const raw = isEncode ? text : result;
        const url = new URL(raw.startsWith('http') ? raw : 'https://' + raw);
        const params = [];
        url.searchParams.forEach((v, k) => params.push({ key: k, value: v }));
        setParsed({ protocol: url.protocol, hostname: url.hostname, port: url.port || '(default)', pathname: url.pathname, search: url.search, hash: url.hash, origin: url.origin, params });
      } catch { setParsed(null); }
    } catch (err) {
      setOutput('');
      setError(err.message);
      setParsed(null);
    }
  }, []);

  useEffect(() => { if (live && input) process(input, tab === 'encode', encoding); }, [input, tab, encoding, live, process]);

  const handleProcess = () => {
    process(input, tab === 'encode', encoding);
    if (input && output) {
      setHistory(prev => [{ input: input.slice(0, 60), output: output.slice(0, 60), encoding, mode: tab, time: Date.now() }, ...prev].slice(0, 50));
    }
  };

  const swap = () => {
    const newTab = tab === 'encode' ? 'decode' : 'encode';
    setInput(output);
    setTab(newTab);
    process(output, newTab === 'encode', encoding);
  };

  const copy = (text) => { navigator.clipboard.writeText(text || output); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  const processBatch = () => {
    const lines = batchInput.split('\n').filter(l => l.trim());
    const e = ENCODINGS.find(x => x.id === batchEncoding) || ENCODINGS[0];
    const results = lines.map(line => {
      try {
        return { input: line, output: batchMode === 'encode' ? e.encode(line) : e.decode(line), ok: true };
      } catch (err) {
        return { input: line, output: err.message, ok: false };
      }
    });
    setBatchResults(results);
  };

  const buildUrl = () => {
    const p = buildParts;
    let url = p.protocol + '://' + p.host;
    if (p.port) url += ':' + p.port;
    url += p.path || '/';
    const params = p.params.filter(x => x.key.trim());
    if (params.length) url += '?' + params.map(x => encodeURIComponent(x.key) + '=' + encodeURIComponent(x.value)).join('&');
    if (p.hash) url += '#' + p.hash;
    setBuiltUrl(url);
  };

  useEffect(() => { buildUrl(); }, [buildParts]);

  const addParam = () => setBuildParts(p => ({ ...p, params: [...p.params, { key: '', value: '' }] }));
  const removeParam = (i) => setBuildParts(p => ({ ...p, params: p.params.filter((_, j) => j !== i) }));
  const updateParam = (i, field, val) => setBuildParts(p => ({ ...p, params: p.params.map((x, j) => j === i ? { ...x, [field]: val } : x) }));

  const generateCharTable = () => {
    const chars = [];
    for (let i = 32; i < 127; i++) {
      const c = String.fromCharCode(i);
      chars.push({
        char: c,
        code: i,
        hex: '%' + i.toString(16).toUpperCase().padStart(2, '0'),
        uri: encodeURIComponent(c),
        html: c.replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch] || ch)),
        needsEncoding: encodeURIComponent(c) !== c,
      });
    }
    setCharTable(chars);
  };

  useEffect(() => { generateCharTable(); }, []);

  const examples = [
    { label: 'URL with params', value: 'https://example.com/search?q=hello world&lang=en&page=1' },
    { label: 'Special chars', value: 'name=John Doe&email=john@example.com&msg=Hello! How are you?' },
    { label: 'Unicode', value: 'https://example.com/cafe/uber/???' },
    { label: 'Encoded URL', value: 'https%3A%2F%2Fexample.com%2Fpath%3Fq%3Dhello%20world' },
    { label: 'HTML string', value: '<div class="test">Hello & Goodbye</div>' },
    { label: 'JSON payload', value: '{"name":"John","age":30,"city":"New York"}' },
  ];

  const tabs = [
    { id: 'encode', label: '?? Encode', icon: '' },
    { id: 'decode', label: '?? Decode', icon: '' },
    { id: 'batch', label: '?? Batch', icon: '' },
    { id: 'builder', label: '?? URL Builder', icon: '' },
    { id: 'reference', label: '?? Reference', icon: '' },
    { id: 'history', label: '?? History', icon: '' },
  ];

  const cardStyle = { background: 'var(--bg-card)', borderRadius: 12, border: '1px solid var(--border)', overflow: 'hidden', marginBottom: 16 };
  const cardHeader = { padding: '12px 20px', borderBottom: '1px solid var(--border)', fontWeight: 600, display: 'flex', justifyContent: 'space-between', alignItems: 'center' };

  const inputLen = new TextEncoder().encode(input).length;
  const outputLen = new TextEncoder().encode(output).length;

  return (
    <ToolPage title="URL Encoder / Decoder" description="Multi-format encoding/decoding: URL, Base64, HTML entities, Hex, Unicode. URL builder and character reference." icon="??" color="#2563eb">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 16 }}>
        {tabs.map(t => (
          <button key={t.id} className={`pro-seg-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </div>

      {(tab === 'encode' || tab === 'decode') && (
        <>
          <div className="pro-toolbar" style={{ marginBottom: 12 }}>
            <div className="pro-toolbar-left">
              <select value={encoding} onChange={e => setEncoding(e.target.value)} style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-card)', color: 'var(--text-primary)', fontSize: '0.85rem' }}>
                {ENCODINGS.map(e => <option key={e.id} value={e.id}>{e.label}</option>)}
              </select>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={live} onChange={e => setLive(e.target.checked)} /> Live
              </label>
            </div>
            <div className="pro-toolbar-right">
              <button className="btn-outline btn-sm" onClick={swap}>? Swap</button>
              {!live && <button className="btn btn-primary btn-sm" onClick={handleProcess}>? Process</button>}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
            {examples.map(ex => (
              <button key={ex.label} className="pro-seg-btn" onClick={() => setInput(ex.value)} style={{ padding: '4px 12px', fontSize: '0.78rem' }}>{ex.label}</button>
            ))}
          </div>

          <div style={cardStyle}>
            <div style={cardHeader}>
              <span>{tab === 'encode' ? '?? Input Text' : '?? Encoded Input'}</span>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{inputLen} bytes | {input.length} chars</span>
            </div>
            <textarea value={input} onChange={e => setInput(e.target.value)} className="code-textarea mono" rows={4} placeholder={tab === 'encode' ? 'Enter text to encode...' : 'Enter encoded text to decode...'} style={{ border: 'none', borderRadius: 0, fontSize: '0.9rem' }} />
          </div>

          {error && <div className="pro-error" style={{ marginBottom: 12 }}>?? {error}</div>}

          <div style={cardStyle}>
            <div style={cardHeader}>
              <span>{tab === 'encode' ? '?? Encoded Result' : '?? Decoded Result'}</span>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{outputLen} bytes</span>
                <button className="btn btn-primary btn-sm" onClick={() => copy()}>{copied ? '? Copied!' : '?? Copy'}</button>
              </div>
            </div>
            <textarea value={output} readOnly className="code-textarea mono" rows={4} style={{ border: 'none', borderRadius: 0, fontSize: '0.9rem', background: 'var(--bg)' }} />
          </div>

          {output && (
            <div className="pro-stats-row">
              <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{input.length}</span><span className="pro-stat-key">Input Chars</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{output.length}</span><span className="pro-stat-key">Output Chars</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">{output.length > input.length ? '??' : '??'}</span><div><span className="pro-stat-val">{output.length > 0 ? ((output.length / input.length) * 100).toFixed(1) + '%' : '0%'}</span><span className="pro-stat-key">Size Ratio</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{encoding.toUpperCase()}</span><span className="pro-stat-key">Encoding</span></div></div>
            </div>
          )}

          {parsed && (
            <div style={{ ...cardStyle, marginTop: 16 }}>
              <div style={cardHeader}><span>?? URL Components</span></div>
              <div style={{ padding: '12px 20px' }}>
                <div className="pro-stats-row">
                  <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val" style={{ fontSize: '0.82rem' }}>{parsed.protocol}</span><span className="pro-stat-key">Protocol</span></div></div>
                  <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val" style={{ fontSize: '0.82rem' }}>{parsed.hostname}</span><span className="pro-stat-key">Host</span></div></div>
                  <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val" style={{ fontSize: '0.82rem' }}>{parsed.pathname}</span><span className="pro-stat-key">Path</span></div></div>
                  <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val" style={{ fontSize: '0.82rem' }}>{parsed.port}</span><span className="pro-stat-key">Port</span></div></div>
                  {parsed.hash && <div className="pro-stat-chip"><span className="pro-stat-emoji">#??</span><div><span className="pro-stat-val" style={{ fontSize: '0.82rem' }}>{parsed.hash}</span><span className="pro-stat-key">Hash</span></div></div>}
                </div>
                {parsed.params.length > 0 && (
                  <div style={{ marginTop: 12 }}>
                    <h4 style={{ margin: '0 0 8px', fontSize: '0.9rem' }}>?? Query Parameters ({parsed.params.length})</h4>
                    <div className="match-table">
                      <div className="match-table-header"><span>Key</span><span>Value</span><span>Encoded</span></div>
                      {parsed.params.map((p, i) => (
                        <div key={i} className="match-table-row">
                          <code>{p.key}</code><code>{p.value}</code><code>{encodeURIComponent(p.key)}={encodeURIComponent(p.value)}</code>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {tab === 'batch' && (
        <>
          <div className="pro-toolbar" style={{ marginBottom: 12 }}>
            <div className="pro-toolbar-left">
              <div className="pro-btn-group">
                <button className={`pro-seg-btn ${batchMode === 'encode' ? 'active' : ''}`} onClick={() => setBatchMode('encode')}>Encode</button>
                <button className={`pro-seg-btn ${batchMode === 'decode' ? 'active' : ''}`} onClick={() => setBatchMode('decode')}>Decode</button>
              </div>
              <select value={batchEncoding} onChange={e => setBatchEncoding(e.target.value)} style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-card)', color: 'var(--text-primary)', fontSize: '0.85rem' }}>
                {ENCODINGS.map(e => <option key={e.id} value={e.id}>{e.label}</option>)}
              </select>
            </div>
            <div className="pro-toolbar-right">
              <button className="btn btn-primary btn-sm" onClick={processBatch}>? Process All</button>
            </div>
          </div>
          <div style={cardStyle}>
            <div style={cardHeader}><span>?? Input (one per line)</span></div>
            <textarea value={batchInput} onChange={e => setBatchInput(e.target.value)} className="code-textarea mono" rows={6} placeholder="Enter one string per line to batch encode/decode..." style={{ border: 'none', borderRadius: 0, fontSize: '0.9rem' }} />
          </div>
          {batchResults.length > 0 && (
            <div style={cardStyle}>
              <div style={cardHeader}>
                <span>?? Results ({batchResults.filter(r=>r.ok).length}/{batchResults.length} success)</span>
                <button className="btn btn-primary btn-sm" onClick={() => copy(batchResults.filter(r => r.ok).map(r => r.output).join('\n'))}>?? Copy All</button>
              </div>
              <div style={{ maxHeight: 400, overflowY: 'auto' }}>
                {batchResults.map((r, i) => (
                  <div key={i} style={{ padding: '10px 20px', borderBottom: '1px solid var(--border)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, background: r.ok ? 'transparent' : 'rgba(239,68,68,0.05)' }}>
                    <code style={{ fontSize: '0.82rem', wordBreak: 'break-all' }}>{r.input}</code>
                    <code style={{ fontSize: '0.82rem', wordBreak: 'break-all', color: r.ok ? 'var(--accent-primary)' : '#ef4444' }}>{r.output}</code>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {tab === 'builder' && (
        <>
          <div style={cardStyle}>
            <div style={cardHeader}><span>?? URL Builder</span></div>
            <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr 80px 1fr', gap: 8, alignItems: 'center' }}>
                <select value={buildParts.protocol} onChange={e => setBuildParts(p => ({ ...p, protocol: e.target.value }))} style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-primary)' }}>
                  {['https', 'http', 'ftp', 'ws', 'wss'].map(p => <option key={p} value={p}>{p}://</option>)}
                </select>
                <input value={buildParts.host} onChange={e => setBuildParts(p => ({ ...p, host: e.target.value }))} placeholder="example.com" className="code-textarea mono" style={{ height: 40, padding: '8px 12px' }} />
                <input value={buildParts.port} onChange={e => setBuildParts(p => ({ ...p, port: e.target.value }))} placeholder="Port" className="code-textarea mono" style={{ height: 40, padding: '8px 12px' }} />
                <input value={buildParts.path} onChange={e => setBuildParts(p => ({ ...p, path: e.target.value }))} placeholder="/path/to/resource" className="code-textarea mono" style={{ height: 40, padding: '8px 12px' }} />
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>?? Query Parameters</span>
                  <button className="btn-outline btn-sm" onClick={addParam}>+ Add</button>
                </div>
                {buildParts.params.map((p, i) => (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 32px', gap: 8, marginBottom: 6 }}>
                    <input value={p.key} onChange={e => updateParam(i, 'key', e.target.value)} placeholder="Key" className="code-textarea mono" style={{ height: 36, padding: '6px 12px' }} />
                    <input value={p.value} onChange={e => updateParam(i, 'value', e.target.value)} placeholder="Value" className="code-textarea mono" style={{ height: 36, padding: '6px 12px' }} />
                    <button className="btn-outline btn-sm" onClick={() => removeParam(i)} style={{ padding: 0 }}>?</button>
                  </div>
                ))}
              </div>
              <input value={buildParts.hash} onChange={e => setBuildParts(p => ({ ...p, hash: e.target.value }))} placeholder="Fragment (#hash)" className="code-textarea mono" style={{ height: 40, padding: '8px 12px' }} />
            </div>
          </div>
          {builtUrl && (
            <div style={cardStyle}>
              <div style={cardHeader}>
                <span>?? Generated URL</span>
                <button className="btn btn-primary btn-sm" onClick={() => copy(builtUrl)}>{copied ? '? Copied!' : '?? Copy'}</button>
              </div>
              <div style={{ padding: '16px 20px' }}>
                <code className="mono" style={{ fontSize: '0.92rem', wordBreak: 'break-all', color: 'var(--accent-primary)' }}>{builtUrl}</code>
              </div>
              <div style={{ padding: '0 20px 16px' }}>
                <button className="btn-outline btn-sm" onClick={() => { setInput(builtUrl); setTab('encode'); }}>?? Use in Encoder</button>
              </div>
            </div>
          )}
        </>
      )}

      {tab === 'reference' && (
        <div style={cardStyle}>
          <div style={cardHeader}><span>?? ASCII Character Encoding Reference</span><span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{charTable.filter(c => c.needsEncoding).length} chars need encoding</span></div>
          <div style={{ maxHeight: 600, overflowY: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
              <thead>
                <tr style={{ position: 'sticky', top: 0, background: 'var(--bg-card)', borderBottom: '2px solid var(--border)' }}>
                  <th style={{ padding: '10px 14px', textAlign: 'left' }}>Char</th>
                  <th style={{ padding: '10px 14px', textAlign: 'left' }}>Code</th>
                  <th style={{ padding: '10px 14px', textAlign: 'left' }}>Hex</th>
                  <th style={{ padding: '10px 14px', textAlign: 'left' }}>URI Encoded</th>
                  <th style={{ padding: '10px 14px', textAlign: 'left' }}>HTML</th>
                  <th style={{ padding: '10px 14px', textAlign: 'center' }}>Needs Encoding</th>
                </tr>
              </thead>
              <tbody>
                {charTable.map((c, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border)', background: c.needsEncoding ? 'rgba(239,68,68,0.04)' : 'transparent' }}>
                    <td style={{ padding: '6px 14px', fontWeight: 600, fontFamily: 'monospace' }}>{c.char === ' ' ? '(space)' : c.char}</td>
                    <td style={{ padding: '6px 14px', fontFamily: 'monospace' }}>{c.code}</td>
                    <td style={{ padding: '6px 14px', fontFamily: 'monospace' }}>{c.hex}</td>
                    <td style={{ padding: '6px 14px', fontFamily: 'monospace', color: c.needsEncoding ? '#ef4444' : 'var(--text-secondary)' }}>{c.uri}</td>
                    <td style={{ padding: '6px 14px', fontFamily: 'monospace' }}>{c.html}</td>
                    <td style={{ padding: '6px 14px', textAlign: 'center' }}>{c.needsEncoding ? '??' : '?'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div style={cardStyle}>
          <div style={cardHeader}>
            <span>?? History ({history.length})</span>
            {history.length > 0 && <button className="btn-outline btn-sm" onClick={() => { setHistory([]); localStorage.removeItem('url_enc_history'); }}>??? Clear</button>}
          </div>
          {history.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>No history yet. Encode or decode something to start.</div>
          ) : (
            <div style={{ maxHeight: 500, overflowY: 'auto' }}>
              {history.map((h, i) => (
                <div key={i} style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)', cursor: 'pointer' }} onClick={() => { setInput(h.input.length <= 60 ? h.input : ''); setTab(h.mode); setEncoding(h.encoding); }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: '0.78rem', padding: '2px 8px', borderRadius: 8, background: h.mode === 'encode' ? 'rgba(37,99,235,0.1)' : 'rgba(16,185,129,0.1)', color: h.mode === 'encode' ? '#2563eb' : '#10b981' }}>{h.mode} ({h.encoding})</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{new Date(h.time).toLocaleString()}</span>
                  </div>
                  <div className="mono" style={{ fontSize: '0.82rem', marginTop: 4 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>{h.input}</span>
                    <span style={{ margin: '0 8px' }}>?</span>
                    <span style={{ color: 'var(--accent-primary)' }}>{h.output}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </ToolPage>
  );
};

export default UrlEncoderDecoder;
