import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const UrlEncoderDecoder = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState('encode');
  const [component, setComponent] = useState('full');
  const [parsed, setParsed] = useState(null);
  const [copied, setCopied] = useState(false);

  const process = (text, m, comp) => {
    if (!text) { setOutput(''); setParsed(null); return; }
    try {
      let result;
      if (m === 'encode') {
        result = comp === 'component' ? encodeURIComponent(text) : encodeURI(text);
      } else {
        result = comp === 'component' ? decodeURIComponent(text) : decodeURI(text);
      }
      setOutput(result);

      // Try to parse as URL
      try {
        const url = new URL(text.startsWith('http') ? text : `https://${text}`);
        const params = [];
        url.searchParams.forEach((v, k) => params.push({ key: k, value: v }));
        setParsed({
          protocol: url.protocol,
          hostname: url.hostname,
          port: url.port || '(default)',
          pathname: url.pathname,
          search: url.search,
          hash: url.hash,
          origin: url.origin,
          params
        });
      } catch { setParsed(null); }
    } catch (e) {
      setOutput(`Error: ${e.message}`);
      setParsed(null);
    }
  };

  const handleInput = (text) => {
    setInput(text);
    process(text, mode, component);
  };

  const changeMode = (m) => {
    setMode(m);
    process(input, m, component);
  };

  const changeComponent = (c) => {
    setComponent(c);
    process(input, mode, c);
  };

  const swap = () => {
    const newInput = output;
    const newMode = mode === 'encode' ? 'decode' : 'encode';
    setInput(newInput);
    setMode(newMode);
    process(newInput, newMode, component);
  };

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  const examples = [
    { label: 'URL with params', value: 'https://example.com/search?q=hello world&lang=en&page=1' },
    { label: 'Special chars', value: 'name=John Doe&email=john@example.com&msg=Hello! How are you?' },
    { label: 'Unicode', value: 'https://example.com/café/über/日本語' },
    { label: 'Already encoded', value: 'https%3A%2F%2Fexample.com%2Fpath%3Fq%3Dhello%20world' },
  ];

  return (
    <ToolPage title="URL Encoder / Decoder" description="Encode and decode URLs and URI components. Includes URL parser to break down components." icon="🔗" color="#2563eb">
      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-toolbar-left">
          <div className="pro-btn-group">
            <button className={`pro-seg-btn ${mode === 'encode' ? 'active' : ''}`} onClick={() => changeMode('encode')}>🔒 Encode</button>
            <button className={`pro-seg-btn ${mode === 'decode' ? 'active' : ''}`} onClick={() => changeMode('decode')}>🔓 Decode</button>
          </div>
          <div className="pro-btn-group">
            <button className={`pro-seg-btn ${component === 'full' ? 'active' : ''}`} onClick={() => changeComponent('full')}>Full URI</button>
            <button className={`pro-seg-btn ${component === 'component' ? 'active' : ''}`} onClick={() => changeComponent('component')}>Component</button>
          </div>
        </div>
        <div className="pro-toolbar-right">
          <button className="btn-outline btn-sm" onClick={swap}>⇅ Swap</button>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
        {examples.map(ex => (
          <button key={ex.label} className="pro-seg-btn" onClick={() => handleInput(ex.value)} style={{ padding: '4px 12px', fontSize: '0.8rem' }}>{ex.label}</button>
        ))}
      </div>

      <div className="pro-panel">
        <div className="pro-panel-header"><h3>{mode === 'encode' ? '📝 Text to Encode' : '🔗 Encoded URL to Decode'}</h3></div>
        <div style={{ padding: '0' }}>
          <textarea value={input} onChange={e => handleInput(e.target.value)} className="code-textarea mono" rows={3} placeholder={mode === 'encode' ? 'Enter text or URL to encode...' : 'Enter encoded URL to decode...'} style={{ border: 'none', borderRadius: 0, fontSize: '0.9rem' }} />
        </div>
      </div>

      <div className="pro-panel" style={{ marginTop: 12 }}>
        <div className="pro-panel-header">
          <h3>{mode === 'encode' ? '🔒 Encoded Result' : '📝 Decoded Result'}</h3>
          <div className="pro-panel-actions">
            <button className="btn btn-primary btn-sm" onClick={copy}>{copied ? '✅ Copied!' : '📋 Copy'}</button>
          </div>
        </div>
        <div style={{ padding: '0' }}>
          <textarea value={output} readOnly className="code-textarea mono" rows={3} style={{ border: 'none', borderRadius: 0, fontSize: '0.9rem', background: 'var(--bg)' }} />
        </div>
      </div>

      {parsed && (
        <div className="pro-panel" style={{ marginTop: 12 }}>
          <div className="pro-panel-header"><h3>🔍 URL Components</h3></div>
          <div style={{ padding: '12px 20px' }}>
            <div className="pro-stats-row">
              <div className="pro-stat-chip"><span className="pro-stat-emoji">🌐</span><div><span className="pro-stat-val" style={{ fontSize: '0.82rem' }}>{parsed.protocol}</span><span className="pro-stat-key">Protocol</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">🏠</span><div><span className="pro-stat-val" style={{ fontSize: '0.82rem' }}>{parsed.hostname}</span><span className="pro-stat-key">Host</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">📂</span><div><span className="pro-stat-val" style={{ fontSize: '0.82rem' }}>{parsed.pathname}</span><span className="pro-stat-key">Path</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">🔌</span><div><span className="pro-stat-val" style={{ fontSize: '0.82rem' }}>{parsed.port}</span><span className="pro-stat-key">Port</span></div></div>
            </div>

            {parsed.params.length > 0 && (
              <div style={{ marginTop: 12 }}>
                <h4 style={{ margin: '0 0 8px', fontSize: '0.9rem' }}>📊 Query Parameters</h4>
                <div className="match-table">
                  <div className="match-table-header"><span>Key</span><span>Value</span></div>
                  {parsed.params.map((p, i) => (
                    <div key={i} className="match-table-row">
                      <code>{p.key}</code><code>{p.value}</code>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </ToolPage>
  );
};

export default UrlEncoderDecoder;
