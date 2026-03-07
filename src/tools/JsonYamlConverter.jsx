import React, { useState, useMemo } from 'react';
import yaml from 'js-yaml';
import ToolPage from '../components/ToolPage';

const SAMPLES = {
  'Config': `{
  "server": {
    "host": "localhost",
    "port": 8080,
    "ssl": true,
    "cors": { "origins": ["https://example.com"], "methods": ["GET", "POST"] }
  },
  "database": {
    "driver": "postgres",
    "host": "db.example.com",
    "port": 5432,
    "name": "myapp",
    "pool": { "min": 2, "max": 10 }
  },
  "logging": { "level": "info", "format": "json" }
}`,
  'Docker Compose': `{
  "version": "3.8",
  "services": {
    "web": {
      "image": "nginx:alpine",
      "ports": ["80:80", "443:443"],
      "volumes": ["./html:/usr/share/nginx/html"],
      "restart": "unless-stopped",
      "environment": { "NGINX_HOST": "example.com" }
    },
    "api": {
      "build": { "context": ".", "dockerfile": "Dockerfile" },
      "ports": ["3000:3000"],
      "depends_on": ["db"],
      "env_file": ".env"
    },
    "db": {
      "image": "postgres:15",
      "volumes": ["pgdata:/var/lib/postgresql/data"],
      "environment": { "POSTGRES_DB": "myapp", "POSTGRES_PASSWORD": "secret" }
    }
  },
  "volumes": { "pgdata": {} }
}`,
  'CI Pipeline': `{
  "name": "CI",
  "on": { "push": { "branches": ["main"] }, "pull_request": { "branches": ["main"] } },
  "jobs": {
    "build": {
      "runs-on": "ubuntu-latest",
      "steps": [
        { "uses": "actions/checkout@v4" },
        { "uses": "actions/setup-node@v4", "with": { "node-version": "20" } },
        { "run": "npm ci" },
        { "run": "npm test" },
        { "run": "npm run build" }
      ]
    }
  }
}`,
  'K8s Deployment': `{
  "apiVersion": "apps/v1",
  "kind": "Deployment",
  "metadata": { "name": "myapp", "labels": { "app": "myapp" } },
  "spec": {
    "replicas": 3,
    "selector": { "matchLabels": { "app": "myapp" } },
    "template": {
      "metadata": { "labels": { "app": "myapp" } },
      "spec": {
        "containers": [{
          "name": "myapp",
          "image": "myapp:latest",
          "ports": [{ "containerPort": 8080 }],
          "resources": { "requests": { "cpu": "100m", "memory": "128Mi" }, "limits": { "cpu": "500m", "memory": "512Mi" } }
        }]
      }
    }
  }
}`
};

const JsonYamlConverter = () => {
  const [tab, setTab] = useState('convert');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState('json-to-yaml');
  const [indent, setIndent] = useState(2);
  const [flowLevel, setFlowLevel] = useState(-1);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState(() => { try { return JSON.parse(localStorage.getItem('yamlHist'))||[]; } catch { return []; }});

  const cardStyle = { background: 'var(--bg-card)', borderRadius: 12, border: '1px solid var(--border)', padding: 20, marginBottom: 16 };
  const cardHeader = { margin: '0 0 12px', fontSize: '1rem', fontWeight: 600 };

  const convert = () => {
    setError('');
    if (!input.trim()) { setError('Please enter data to convert.'); return; }
    try {
      let result;
      if (mode === 'json-to-yaml') {
        const obj = JSON.parse(input);
        result = yaml.dump(obj, { indent, flowLevel: flowLevel >= 0 ? flowLevel : -1, lineWidth: 120, noRefs: true });
      } else {
        const obj = yaml.load(input);
        result = JSON.stringify(obj, null, indent);
      }
      setOutput(result);
      const h = [{ mode, input: input.slice(0, 60), time: Date.now() }, ...history].slice(0, 20);
      setHistory(h);
      localStorage.setItem('yamlHist', JSON.stringify(h));
    } catch (e) { setError(e.message); }
  };

  const swap = () => {
    setMode(m => m === 'json-to-yaml' ? 'yaml-to-json' : 'json-to-yaml');
    setInput(output); setOutput(''); setError('');
  };

  const minify = () => {
    setError('');
    if (!input.trim()) return;
    try {
      if (mode === 'json-to-yaml') {
        setOutput(JSON.stringify(JSON.parse(input)));
      } else {
        setOutput(yaml.dump(yaml.load(input), { flowLevel: 0, lineWidth: -1 }));
      }
    } catch (e) { setError(e.message); }
  };

  const treeData = useMemo(() => {
    try {
      const obj = mode === 'json-to-yaml' ? JSON.parse(input) : yaml.load(input);
      return obj;
    } catch { return null; }
  }, [input, mode]);

  const renderTree = (data, depth = 0) => {
    if (data === null || data === undefined) return <span style={{ color: '#9ca3af' }}>null</span>;
    if (typeof data !== 'object') return <span style={{ color: typeof data === 'string' ? '#22c55e' : typeof data === 'number' ? '#f59e0b' : typeof data === 'boolean' ? '#3b82f6' : '#9ca3af' }}>{JSON.stringify(data)}</span>;
    if (Array.isArray(data)) {
      return (
        <div style={{ paddingLeft: depth > 0 ? 16 : 0 }}>
          {data.map((item, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, padding: '2px 0' }}>
              <span style={{ color: 'var(--text-secondary)', minWidth: 20 }}>[{i}]</span>
              {renderTree(item, depth + 1)}
            </div>
          ))}
        </div>
      );
    }
    return (
      <div style={{ paddingLeft: depth > 0 ? 16 : 0 }}>
        {Object.entries(data).map(([key, val]) => (
          <div key={key} style={{ padding: '2px 0' }}>
            <span style={{ color: '#a78bfa', fontWeight: 600 }}>{key}: </span>
            {typeof val === 'object' && val !== null ? renderTree(val, depth + 1) : renderTree(val, depth + 1)}
          </div>
        ))}
      </div>
    );
  };

  const copy = (t) => { navigator.clipboard.writeText(t || output); setCopied(true); setTimeout(() => setCopied(false), 1500); };
  const isJson = mode === 'json-to-yaml';

  return (
    <ToolPage title="JSON / YAML Converter" description="Convert between JSON and YAML with tree view, flow control, minification, and format samples." icon="??" color="#0d9488">
      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-btn-group">
          {['convert', 'tree', 'history'].map(t => (
            <button key={t} className={`pro-seg-btn ${tab===t?'active':''}`} onClick={() => setTab(t)}>
              {t === 'convert' ? '??' : t === 'tree' ? '??' : '??'} {t[0].toUpperCase()+t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {tab === 'convert' && (
        <>
          <div className="pro-toolbar" style={{ marginBottom: 12 }}>
            <div className="pro-toolbar-left" style={{ gap: 8, flexWrap: 'wrap' }}>
              <div className="pro-btn-group">
                <button className={`pro-seg-btn ${isJson?'active':''}`} onClick={() => { setMode('json-to-yaml'); setOutput(''); setError(''); }}>JSON ? YAML</button>
                <button className={`pro-seg-btn ${!isJson?'active':''}`} onClick={() => { setMode('yaml-to-json'); setOutput(''); setError(''); }}>YAML ? JSON</button>
              </div>
              <div className="pro-btn-group">
                {[2, 4].map(n => <button key={n} className={`pro-seg-btn ${indent===n?'active':''}`} onClick={() => setIndent(n)}>{n}sp</button>)}
              </div>
              {isJson && (
                <select value={flowLevel} onChange={e => setFlowLevel(+e.target.value)} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', fontSize: '0.8rem' }}>
                  <option value={-1}>Block style</option>
                  <option value={0}>Flow (inline)</option>
                  <option value={1}>Flow depth 1</option>
                  <option value={2}>Flow depth 2</option>
                </select>
              )}
            </div>
            <div className="pro-toolbar-right" style={{ gap: 6 }}>
              <button className="btn btn-primary btn-sm" onClick={convert}>?? Convert</button>
              <button className="btn-outline btn-sm" onClick={swap}>?? Swap</button>
              <button className="btn-outline btn-sm" onClick={minify}>??? Minify</button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            {Object.keys(SAMPLES).map(name => (
              <button key={name} className="btn-outline btn-sm" onClick={() => { setInput(SAMPLES[name]); setMode('json-to-yaml'); setOutput(''); }}>?? {name}</button>
            ))}
          </div>

          <div className="split-editor">
            <div className="editor-pane">
              <div className="pane-header"><span>{isJson ? '?? JSON' : '?? YAML'} Input</span><span className="pane-meta">{input.length} chars</span></div>
              <textarea value={input} onChange={e => setInput(e.target.value)} placeholder={`Paste ${isJson ? 'JSON' : 'YAML'} here...`} className="code-textarea mono" spellCheck={false} />
            </div>
            <div className="editor-pane">
              <div className="pane-header"><span>{!isJson ? '?? JSON' : '?? YAML'} Output</span>{output && <button className="btn btn-sm btn-primary" onClick={() => copy()}>{copied ? '?' : '??'} Copy</button>}</div>
              <textarea value={output} readOnly placeholder="Converted output..." className="code-textarea mono" spellCheck={false} />
            </div>
          </div>

          {error && <div className="pro-error" style={{ marginTop: 12 }}><span className="pro-error-icon">??</span><div><strong>Error</strong><p>{error}</p></div></div>}

          {output && (
            <div className="pro-stats-row" style={{ marginTop: 12 }}>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{input.length}</span><span className="pro-stat-key">Input</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{output.length}</span><span className="pro-stat-key">Output</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{input.length > 0 ? ((output.length / input.length) * 100).toFixed(0)+'%' : '—'}</span><span className="pro-stat-key">Ratio</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{output.split('\n').length}</span><span className="pro-stat-key">Lines</span></div></div>
            </div>
          )}
        </>
      )}

      {tab === 'tree' && (
        <div style={cardStyle}>
          <h3 style={cardHeader}>?? Tree View</h3>
          {treeData ? (
            <div style={{ fontFamily: 'monospace', fontSize: '0.85rem', lineHeight: 1.6, maxHeight: 500, overflowY: 'auto' }}>
              {renderTree(treeData)}
            </div>
          ) : <p style={{ color: 'var(--text-secondary)' }}>Enter valid JSON or YAML in the Convert tab to see the tree view.</p>}
        </div>
      )}

      {tab === 'history' && (
        <div style={cardStyle}>
          <div style={{ display:'flex',justifyContent:'space-between',marginBottom:12 }}>
            <h3 style={cardHeader}>?? History</h3>
            <button className="btn-outline btn-sm" onClick={() => { setHistory([]); localStorage.removeItem('yamlHist'); }}>??? Clear</button>
          </div>
          {history.length === 0 ? <p style={{color:'var(--text-secondary)'}}>No conversions yet.</p> : history.map((h,i) => (
            <div key={i} style={{padding:10,borderRadius:8,background:'var(--bg-secondary)',marginBottom:6,display:'flex',justifyContent:'space-between',border:'1px solid var(--border)'}}>
              <span style={{fontSize:'0.85rem'}}>{h.mode === 'json-to-yaml' ? 'JSON?YAML' : 'YAML?JSON'}: {h.input}...</span>
              <span style={{fontSize:'0.7rem',color:'var(--text-secondary)'}}>{new Date(h.time).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}
    </ToolPage>
  );
};

export default JsonYamlConverter;
