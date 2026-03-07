import React, { useState, useCallback, useMemo, useRef } from 'react';
import ToolPage from '../components/ToolPage';

/* ---------------------------------------------------------------
   PROFESSIONAL JSON FORMATTER / VALIDATOR / TRANSFORMER
   Tree view, diff, path finder, query, schema, transform
   --------------------------------------------------------------- */

const SAMPLES = {
  'Package.json': { name: "DocToolKit", version: "3.0.0", private: true, dependencies: { react: "^18.2.0", vite: "^6.3.6" }, scripts: { start: "vite --port 3000", build: "vite build" }, author: "DocTools", license: "MIT" },
  'API Response': { status: 200, data: { users: [{ id: 1, name: "Alice", email: "alice@example.com", roles: ["admin", "editor"] }, { id: 2, name: "Bob", email: "bob@example.com", roles: ["viewer"] }], pagination: { page: 1, perPage: 20, total: 42 } }, meta: { timestamp: "2025-01-15T10:30:00Z", version: "v2" } },
  'Config': { database: { host: "localhost", port: 5432, name: "mydb", pool: { min: 2, max: 10 } }, redis: { url: "redis://localhost:6379" }, auth: { jwt: { secret: "super-secret-key", expiresIn: "7d" }, oauth: { google: { clientId: "xxx", clientSecret: "yyy" } } }, logging: { level: "info", format: "json" } },
  'GeoJSON': { type: "FeatureCollection", features: [{ type: "Feature", geometry: { type: "Point", coordinates: [-73.9857, 40.7484] }, properties: { name: "Empire State Building", height: 443 } }] },
  'Nested Deep': { a: { b: { c: { d: { e: { f: { g: { value: "deep!", array: [1, [2, [3, [4]]]] } } } } } } } },
};

const countNodes = (obj) => {
  if (obj === null || typeof obj !== 'object') return 1;
  if (Array.isArray(obj)) return obj.reduce((s, v) => s + countNodes(v), 1);
  return Object.values(obj).reduce((s, v) => s + countNodes(v), 1);
};

const getDepth = (obj, d = 0) => {
  if (obj === null || typeof obj !== 'object') return d;
  const children = Array.isArray(obj) ? obj : Object.values(obj);
  if (children.length === 0) return d + 1;
  return Math.max(...children.map(v => getDepth(v, d + 1)));
};

const getTypes = (obj) => {
  const types = {};
  const walk = (v) => {
    const t = v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v;
    types[t] = (types[t] || 0) + 1;
    if (v && typeof v === 'object') (Array.isArray(v) ? v : Object.values(v)).forEach(walk);
  };
  walk(obj);
  return types;
};

const getAllPaths = (obj, prefix = '') => {
  const paths = [];
  if (obj && typeof obj === 'object') {
    const entries = Array.isArray(obj) ? obj.map((v, i) => [i, v]) : Object.entries(obj);
    entries.forEach(([k, v]) => {
      const path = prefix ? `${prefix}.${k}` : String(k);
      paths.push({ path, type: v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v, value: v });
      if (v && typeof v === 'object') paths.push(...getAllPaths(v, path));
    });
  }
  return paths;
};

const getByPath = (obj, path) => {
  const parts = path.replace(/\[(\d+)\]/g, '.$1').split('.');
  let cur = obj;
  for (const p of parts) {
    if (cur == null) return undefined;
    cur = cur[p];
  }
  return cur;
};

const JsonFormatter = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [indent, setIndent] = useState(2);
  const [error, setError] = useState('');
  const [stats, setStats] = useState(null);
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState('format');
  const [sortKeys, setSortKeys] = useState(false);
  const [pathQuery, setPathQuery] = useState('');
  const [pathResult, setPathResult] = useState('');
  const [filterText, setFilterText] = useState('');
  const [transformCode, setTransformCode] = useState('// Transform: data is the parsed JSON\n// Return the transformed result\nreturn data;');
  const [transformOut, setTransformOut] = useState('');
  const [transformErr, setTransformErr] = useState('');
  const [compareInput, setCompareInput] = useState('');
  const [diffResult, setDiffResult] = useState(null);
  const [treeExpanded, setTreeExpanded] = useState(new Set(['$']));
  const inputRef = useRef(null);

  const parsed = useMemo(() => {
    try { return input.trim() ? JSON.parse(input) : null; } catch { return null; }
  }, [input]);

  const analyze = useCallback((obj) => {
    const types = getTypes(obj);
    return {
      keys: typeof obj === 'object' && !Array.isArray(obj) ? Object.keys(obj).length : 0,
      nodes: countNodes(obj),
      isArray: Array.isArray(obj),
      length: Array.isArray(obj) ? obj.length : null,
      depth: getDepth(obj),
      types,
      totalKeys: getAllPaths(obj).filter(p => p.type !== 'object' && p.type !== 'array').length,
    };
  }, []);

  const format = useCallback(() => {
    setError('');
    if (!input.trim()) { setError('Please enter some JSON.'); return; }
    try {
      const p = JSON.parse(input);
      const replacer = sortKeys ? (key, val) => {
        if (val && typeof val === 'object' && !Array.isArray(val)) {
          return Object.keys(val).sort().reduce((o, k) => { o[k] = val[k]; return o; }, {});
        }
        return val;
      } : null;
      const formatted = JSON.stringify(p, replacer, indent);
      setOutput(formatted);
      const s = analyze(p);
      setStats({ ...s, chars: formatted.length, lines: formatted.split('\n').length, minChars: JSON.stringify(p).length });
    } catch (e) { setError(e.message); setOutput(''); }
  }, [input, indent, sortKeys, analyze]);

  const minify = () => {
    setError('');
    try {
      const m = JSON.stringify(JSON.parse(input));
      setOutput(m);
      setStats(s => s ? { ...s, chars: m.length, lines: 1 } : null);
    } catch (e) { setError(e.message); }
  };

  const copy = () => { navigator.clipboard.writeText(output || input); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  const queryPath = useCallback(() => {
    if (!parsed || !pathQuery) return;
    try {
      const result = getByPath(parsed, pathQuery);
      setPathResult(result === undefined ? 'undefined' : JSON.stringify(result, null, 2));
    } catch (e) { setPathResult('Error: ' + e.message); }
  }, [parsed, pathQuery]);

  const runTransform = useCallback(() => {
    if (!parsed) { setTransformErr('No valid JSON input'); return; }
    try {
      const fn = new Function('data', transformCode);
      const result = fn(JSON.parse(JSON.stringify(parsed)));
      setTransformOut(JSON.stringify(result, null, 2));
      setTransformErr('');
    } catch (e) { setTransformErr(e.message); setTransformOut(''); }
  }, [parsed, transformCode]);

  const computeDiff = useCallback(() => {
    if (!parsed) { setDiffResult({ error: 'Left side is not valid JSON' }); return; }
    try {
      const right = JSON.parse(compareInput);
      const diffs = [];
      const walk = (a, b, path = '$') => {
        if (a === b) return;
        if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b)) {
          diffs.push({ path, type: 'changed', from: a, to: b });
          return;
        }
        if (a && typeof a === 'object') {
          const allKeys = new Set([...Object.keys(a), ...Object.keys(b)]);
          allKeys.forEach(k => {
            const p = Array.isArray(a) ? `${path}[${k}]` : `${path}.${k}`;
            if (!(k in a)) diffs.push({ path: p, type: 'added', value: b[k] });
            else if (!(k in b)) diffs.push({ path: p, type: 'removed', value: a[k] });
            else walk(a[k], b[k], p);
          });
        } else if (a !== b) {
          diffs.push({ path, type: 'changed', from: a, to: b });
        }
      };
      walk(parsed, right);
      setDiffResult({ diffs, leftCount: countNodes(parsed), rightCount: countNodes(right) });
    } catch (e) { setDiffResult({ error: 'Right side: ' + e.message }); }
  }, [parsed, compareInput]);

  const allPaths = useMemo(() => parsed ? getAllPaths(parsed) : [], [parsed]);
  const filteredPaths = useMemo(() => {
    if (!filterText) return allPaths;
    const q = filterText.toLowerCase();
    return allPaths.filter(p => p.path.toLowerCase().includes(q) || String(p.value).toLowerCase().includes(q));
  }, [allPaths, filterText]);

  const toggleTreeNode = (path) => {
    setTreeExpanded(prev => {
      const next = new Set(prev);
      next.has(path) ? next.delete(path) : next.add(path);
      return next;
    });
  };

  const expandAll = () => {
    if (!parsed) return;
    const paths = new Set(['$']);
    const walk = (obj, prefix) => {
      if (obj && typeof obj === 'object') {
        paths.add(prefix);
        (Array.isArray(obj) ? obj.map((v, i) => [i, v]) : Object.entries(obj)).forEach(([k, v]) => {
          const p = `${prefix}.${k}`;
          walk(v, p);
        });
      }
    };
    walk(parsed, '$');
    setTreeExpanded(paths);
  };

  const renderTree = (obj, path = '$', depth = 0) => {
    if (obj === null) return <span style={{ color: '#f97316' }}>null</span>;
    if (typeof obj !== 'object') {
      const color = typeof obj === 'string' ? '#22c55e' : typeof obj === 'number' ? '#3b82f6' : typeof obj === 'boolean' ? '#f59e0b' : '#94a3b8';
      return <span style={{ color, fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>{JSON.stringify(obj)}</span>;
    }
    const entries = Array.isArray(obj) ? obj.map((v, i) => [i, v]) : Object.entries(obj);
    const isOpen = treeExpanded.has(path);
    const bracket = Array.isArray(obj) ? ['[', ']'] : ['{', '}'];
    return (
      <span>
        <span onClick={() => toggleTreeNode(path)} style={{ cursor: 'pointer', userSelect: 'none' }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem', marginRight: 4 }}>{isOpen ? '?' : '?'}</span>
          <span style={{ color: '#94a3b8' }}>{bracket[0]}</span>
          {!isOpen && <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}> ...{entries.length} items </span>}
          {!isOpen && <span style={{ color: '#94a3b8' }}>{bracket[1]}</span>}
        </span>
        {isOpen && (
          <div style={{ paddingLeft: 20, borderLeft: '1px solid var(--border)' }}>
            {entries.map(([k, v], i) => (
              <div key={k} style={{ lineHeight: 1.5 }}>
                <span style={{ color: Array.isArray(obj) ? '#94a3b8' : '#e879f9', fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>{Array.isArray(obj) ? k : `"${k}"`}</span>
                <span style={{ color: '#94a3b8' }}>: </span>
                {renderTree(v, `${path}.${k}`, depth + 1)}
                {i < entries.length - 1 && <span style={{ color: '#94a3b8' }}>,</span>}
              </div>
            ))}
          </div>
        )}
        {isOpen && <span style={{ color: '#94a3b8' }}>{bracket[1]}</span>}
      </span>
    );
  };

  const tabs = [
    { id: 'format', label: 'Format', icon: '?' },
    { id: 'tree', label: 'Tree View', icon: '??' },
    { id: 'paths', label: 'Paths', icon: '??' },
    { id: 'transform', label: 'Transform', icon: '?' },
    { id: 'diff', label: 'Diff', icon: '??' },
  ];

  return (
    <ToolPage title="JSON Formatter Pro" description="Format, validate, tree view, path query, transform, and diff JSON data." icon="{ }" color="#f59e0b">
      <div className="tool-workspace">
        {/* Tab Bar */}
        <div className="pro-toolbar" style={{ marginBottom: 8 }}>
          <div className="pro-toolbar-left" style={{ gap: 4 }}>
            {tabs.map(t => <button key={t.id} className={`pro-seg-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)} style={{ fontSize: '0.82rem' }}>{t.icon} {t.label}</button>)}
          </div>
        </div>

        {/* --- FORMAT TAB --- */}
        {tab === 'format' && (<>
          <div className="pro-toolbar">
            <div className="pro-toolbar-left">
              <span className="pro-toolbar-label">Indent</span>
              <div className="pro-btn-group">
                {[{ v: 2, l: '2sp' }, { v: 4, l: '4sp' }, { v: 1, l: '1sp' }, { v: 8, l: 'Tab' }].map(({ v, l }) => (
                  <button key={v} className={`pro-seg-btn ${indent === v ? 'active' : ''}`} onClick={() => setIndent(v)}>{l}</button>
                ))}
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <input type="checkbox" checked={sortKeys} onChange={e => setSortKeys(e.target.checked)} /> Sort keys
              </label>
            </div>
            <div className="pro-toolbar-right">
              <button className="btn btn-primary" onClick={format}>? Format</button>
              <button className="btn btn-secondary" onClick={minify}>?? Minify</button>
              <div style={{ position: 'relative', display: 'inline-block' }}>
                <select onChange={e => { if (e.target.value) setInput(JSON.stringify(SAMPLES[e.target.value], null, 2)); e.target.value = ''; }} style={{ padding: '6px 10px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)', cursor: 'pointer', fontSize: '0.82rem' }}>
                  <option value="">?? Samples</option>
                  {Object.keys(SAMPLES).map(k => <option key={k} value={k}>{k}</option>)}
                </select>
              </div>
              <button className="btn btn-secondary" onClick={() => { setInput(''); setOutput(''); setError(''); setStats(null); }}>???</button>
            </div>
          </div>

          <div className="split-editor">
            <div className="editor-pane">
              <div className="pane-header">
                <span>?? Input</span>
                <span className="pane-meta">{input.split('\n').length} lines · {input.length.toLocaleString()} chars {parsed ? '?' : input.trim() ? '?' : ''}</span>
              </div>
              <textarea ref={inputRef} value={input} onChange={e => setInput(e.target.value)} placeholder='Paste JSON here...' className="code-textarea mono" spellCheck={false} />
            </div>
            <div className="editor-pane">
              <div className="pane-header">
                <span>?? Output</span>
                <div className="pane-actions">
                  {output && <button className="btn btn-small btn-primary" onClick={copy}>{copied ? '? Copied!' : '?? Copy'}</button>}
                  {output && <button className="btn btn-small" onClick={() => { setInput(output); }}>?? Use as Input</button>}
                </div>
              </div>
              <textarea value={output} readOnly placeholder="Formatted output appears here..." className="code-textarea mono" spellCheck={false} />
            </div>
          </div>

          {error && <div className="pro-error"><span className="pro-error-icon">?</span><div><strong>Invalid JSON</strong><p>{error}</p></div></div>}

          {stats && (
            <div className="pro-stats-row">
              <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.isArray ? `Array[${stats.length}]` : `Object{${stats.keys}}`}</span><span className="pro-stat-key">Type</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.nodes}</span><span className="pro-stat-key">Nodes</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.lines}</span><span className="pro-stat-key">Lines</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.depth}</span><span className="pro-stat-key">Depth</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.chars.toLocaleString()}</span><span className="pro-stat-key">Formatted</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.minChars.toLocaleString()}</span><span className="pro-stat-key">Minified</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.totalKeys}</span><span className="pro-stat-key">Leaf Values</span></div></div>
            </div>
          )}
        </>)}

        {/* --- TREE VIEW TAB --- */}
        {tab === 'tree' && (
          <div className="pro-panel">
            <div className="pro-panel-header"><h3>?? Tree View</h3>
              <div style={{ display: 'flex', gap: 4 }}>
                <button className="btn btn-small" onClick={expandAll}>Expand All</button>
                <button className="btn btn-small" onClick={() => setTreeExpanded(new Set(['$']))}>Collapse</button>
              </div>
            </div>
            <div style={{ padding: 16, fontFamily: 'var(--font-mono)', fontSize: '0.85rem', overflow: 'auto', maxHeight: 600 }}>
              {parsed ? <div>$: {renderTree(parsed)}</div> : <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 40 }}>Enter valid JSON in the Format tab first</div>}
            </div>
          </div>
        )}

        {/* --- PATHS TAB --- */}
        {tab === 'paths' && (
          <div className="pro-panel">
            <div className="pro-panel-header"><h3>?? JSON Path Explorer</h3></div>
            <div style={{ padding: 16 }}>
              <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                <input value={pathQuery} onChange={e => setPathQuery(e.target.value)} placeholder="Enter path (e.g. data.users.0.name)" className="code-textarea mono" style={{ height: 40, padding: '8px 12px', flex: 1 }} onKeyDown={e => e.key === 'Enter' && queryPath()} />
                <button className="btn btn-primary" onClick={queryPath}>Query</button>
              </div>
              {pathResult && (
                <pre style={{ background: 'var(--surface-alt)', padding: 12, borderRadius: 'var(--radius)', fontSize: '0.82rem', maxHeight: 200, overflow: 'auto', fontFamily: 'var(--font-mono)' }}>{pathResult}</pre>
              )}
              <div style={{ marginTop: 12 }}>
                <input value={filterText} onChange={e => setFilterText(e.target.value)} placeholder="Filter paths..." style={{ width: '100%', padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)', marginBottom: 8, fontSize: '0.82rem' }} />
                <div style={{ maxHeight: 400, overflow: 'auto' }}>
                  {filteredPaths.length === 0 && <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 20 }}>No paths. Enter JSON in Format tab.</div>}
                  {filteredPaths.slice(0, 200).map((p, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8, padding: '4px 8px', borderBottom: '1px solid var(--border)', fontSize: '0.78rem', fontFamily: 'var(--font-mono)', cursor: 'pointer' }} onClick={() => { setPathQuery(p.path); setPathResult(JSON.stringify(p.value, null, 2)); }}>
                      <span style={{ color: '#e879f9', minWidth: 200, flexShrink: 0 }}>{p.path}</span>
                      <span style={{ color: p.type === 'string' ? '#22c55e' : p.type === 'number' ? '#3b82f6' : p.type === 'boolean' ? '#f59e0b' : p.type === 'null' ? '#f97316' : '#94a3b8', fontSize: '0.72rem', minWidth: 50 }}>{p.type}</span>
                      <span style={{ color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{typeof p.value === 'object' ? (Array.isArray(p.value) ? `[${p.value.length}]` : `{${Object.keys(p.value).length}}`) : String(p.value)}</span>
                    </div>
                  ))}
                  {filteredPaths.length > 200 && <div style={{ padding: 8, color: 'var(--text-muted)', fontSize: '0.78rem' }}>...and {filteredPaths.length - 200} more</div>}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- TRANSFORM TAB --- */}
        {tab === 'transform' && (
          <div className="pro-panel">
            <div className="pro-panel-header"><h3>? Transform</h3><button className="btn btn-primary btn-sm" onClick={runTransform}>? Run</button></div>
            <div className="split-editor" style={{ height: 300 }}>
              <div className="editor-pane">
                <div className="pane-header"><span>?? Transform Code</span></div>
                <textarea value={transformCode} onChange={e => setTransformCode(e.target.value)} className="code-textarea mono" spellCheck={false} />
              </div>
              <div className="editor-pane">
                <div className="pane-header"><span>?? Result</span></div>
                <textarea value={transformErr || transformOut} readOnly className="code-textarea mono" style={transformErr ? { color: '#ef4444' } : {}} spellCheck={false} />
              </div>
            </div>
            <div style={{ padding: 12, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              <strong>Templates:</strong>{' '}
              {[
                { label: 'Extract keys', code: 'return Object.keys(data);' },
                { label: 'Flatten', code: 'const flat = {};\nconst walk = (obj, prefix = "") => {\n  Object.entries(obj).forEach(([k, v]) => {\n    const key = prefix ? `${prefix}.${k}` : k;\n    if (v && typeof v === "object" && !Array.isArray(v)) walk(v, key);\n    else flat[key] = v;\n  });\n};\nwalk(data);\nreturn flat;' },
                { label: 'Count types', code: 'const counts = {};\nconst walk = v => {\n  const t = v === null ? "null" : Array.isArray(v) ? "array" : typeof v;\n  counts[t] = (counts[t] || 0) + 1;\n  if (v && typeof v === "object") Object.values(v).forEach(walk);\n};\nwalk(data);\nreturn counts;' },
                { label: 'Values only', code: 'const vals = [];\nconst walk = v => {\n  if (v === null || typeof v !== "object") vals.push(v);\n  else Object.values(v).forEach(walk);\n};\nwalk(data);\nreturn vals;' },
              ].map((t, i) => (
                <button key={i} className="pro-seg-btn" onClick={() => setTransformCode(t.code)} style={{ fontSize: '0.72rem', padding: '2px 8px', marginLeft: 4 }}>{t.label}</button>
              ))}
            </div>
          </div>
        )}

        {/* --- DIFF TAB --- */}
        {tab === 'diff' && (
          <div className="pro-panel">
            <div className="pro-panel-header"><h3>?? JSON Diff</h3><button className="btn btn-primary btn-sm" onClick={computeDiff}>Compare</button></div>
            <div style={{ padding: 16 }}>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 8 }}>Paste the JSON you want to compare with in the Format tab input (left side). Enter the second JSON below (right side).</p>
              <textarea value={compareInput} onChange={e => setCompareInput(e.target.value)} placeholder="Paste second JSON here..." className="code-textarea mono" style={{ height: 150, marginBottom: 12 }} spellCheck={false} />
              {diffResult && diffResult.error && <div className="pro-error"><span className="pro-error-icon">?</span><p>{diffResult.error}</p></div>}
              {diffResult && diffResult.diffs && (
                <div>
                  <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                    <span className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{diffResult.diffs.length}</span><span className="pro-stat-key">Differences</span></div></span>
                    <span className="pro-stat-chip"><span className="pro-stat-emoji">?</span><div><span className="pro-stat-val">{diffResult.diffs.filter(d => d.type === 'added').length}</span><span className="pro-stat-key">Added</span></div></span>
                    <span className="pro-stat-chip"><span className="pro-stat-emoji">?</span><div><span className="pro-stat-val">{diffResult.diffs.filter(d => d.type === 'removed').length}</span><span className="pro-stat-key">Removed</span></div></span>
                    <span className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{diffResult.diffs.filter(d => d.type === 'changed').length}</span><span className="pro-stat-key">Changed</span></div></span>
                  </div>
                  {diffResult.diffs.length === 0 && <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)' }}>? Both JSON objects are identical!</div>}
                  <div style={{ maxHeight: 400, overflow: 'auto' }}>
                    {diffResult.diffs.map((d, i) => (
                      <div key={i} style={{ padding: '6px 10px', borderBottom: '1px solid var(--border)', fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
                        <span style={{ color: d.type === 'added' ? '#22c55e' : d.type === 'removed' ? '#ef4444' : '#f59e0b', fontWeight: 700, marginRight: 8 }}>
                          {d.type === 'added' ? '+ ADDED' : d.type === 'removed' ? '- REMOVED' : '~ CHANGED'}
                        </span>
                        <span style={{ color: '#e879f9' }}>{d.path}</span>
                        {d.type === 'changed' && <span style={{ color: 'var(--text-muted)' }}> : {JSON.stringify(d.from)} ? {JSON.stringify(d.to)}</span>}
                        {d.type !== 'changed' && <span style={{ color: 'var(--text-muted)' }}> : {JSON.stringify(d.value)}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </ToolPage>
  );
};

export default JsonFormatter;
