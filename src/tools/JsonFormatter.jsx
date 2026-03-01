import React, { useState, useCallback } from 'react';
import ToolPage from '../components/ToolPage';

const JsonFormatter = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [indent, setIndent] = useState(2);
  const [error, setError] = useState('');
  const [stats, setStats] = useState(null);
  const [copied, setCopied] = useState(false);

  const format = useCallback(() => {
    setError(''); setStats(null);
    if (!input.trim()) { setError('Please enter some JSON.'); return; }
    try {
      const parsed = JSON.parse(input);
      const formatted = JSON.stringify(parsed, null, indent);
      setOutput(formatted);
      const countNodes = (obj) => {
        if (obj === null || typeof obj !== 'object') return 1;
        if (Array.isArray(obj)) return obj.reduce((s, v) => s + countNodes(v), 1);
        return Object.values(obj).reduce((s, v) => s + countNodes(v), 1);
      };
      setStats({
        keys: typeof parsed === 'object' && !Array.isArray(parsed) ? Object.keys(parsed).length : 0,
        nodes: countNodes(parsed),
        isArray: Array.isArray(parsed),
        length: Array.isArray(parsed) ? parsed.length : null,
        chars: formatted.length,
        lines: formatted.split('\n').length,
        depth: (() => {
          let max = 0, curr = 0;
          for (const c of formatted) { if (c === '{' || c === '[') curr++; if (curr > max) max = curr; if (c === '}' || c === ']') curr--; }
          return max;
        })(),
      });
    } catch (e) {
      setError(e.message);
      setOutput('');
    }
  }, [input, indent]);

  const minify = () => {
    setError('');
    try {
      const m = JSON.stringify(JSON.parse(input));
      setOutput(m);
      setStats((s) => s ? { ...s, chars: m.length, lines: 1 } : null);
    } catch (e) { setError(e.message); }
  };

  const copy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadSample = () => {
    setInput(JSON.stringify({
      name: "DocToolKit",
      version: "3.0.0",
      features: ["sign", "merge", "split", "compress", "watermark", "convert"],
      config: { theme: "dark", language: "en", maxFileSize: "50MB" },
      stats: { tools: 37, users: 50000, uptime: "99.9%" },
      nested: { deeply: { nested: { value: true } } }
    }));
  };

  const inputLines = input.split('\n').length;
  const inputChars = input.length;

  return (
    <ToolPage title="JSON Formatter" description="Format, validate, and beautify JSON data with syntax analysis" icon="{ }" color="#f59e0b">
      <div className="tool-workspace">
        {/* Pro toolbar */}
        <div className="pro-toolbar">
          <div className="pro-toolbar-left">
            <div className="pro-toolbar-group">
              <span className="pro-toolbar-label">Indent</span>
              <div className="pro-btn-group">
                {[{v:2,l:'2sp'},{v:4,l:'4sp'},{v:1,l:'1sp'},{v:8,l:'Tab'}].map(({v,l}) => (
                  <button key={v} className={`pro-seg-btn ${indent===v?'active':''}`} onClick={() => setIndent(v)}>{l}</button>
                ))}
              </div>
            </div>
          </div>
          <div className="pro-toolbar-right">
            <button className="btn btn-primary" onClick={format}>✨ Format</button>
            <button className="btn btn-secondary" onClick={minify}>📦 Minify</button>
            <button className="btn btn-secondary" onClick={loadSample}>📝 Sample</button>
            <button className="btn btn-secondary" onClick={() => { setInput(''); setOutput(''); setError(''); setStats(null); }}>🗑️ Clear</button>
          </div>
        </div>

        {/* Split editor */}
        <div className="split-editor">
          <div className="editor-pane">
            <div className="pane-header">
              <span>📥 Input</span>
              <span className="pane-meta">{inputLines} lines · {inputChars.toLocaleString()} chars</span>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='Paste JSON here...\n\n{\n  "key": "value"\n}'
              className="code-textarea mono"
              spellCheck={false}
            />
          </div>
          <div className="editor-pane">
            <div className="pane-header">
              <span>📤 Output</span>
              <div className="pane-actions">
                {output && (
                  <button className="btn btn-small btn-primary" onClick={copy}>
                    {copied ? '✅ Copied!' : '📋 Copy'}
                  </button>
                )}
              </div>
            </div>
            <textarea
              value={output}
              readOnly
              placeholder="Formatted output appears here..."
              className="code-textarea mono"
              spellCheck={false}
            />
          </div>
        </div>

        {/* Error state */}
        {error && (
          <div className="pro-error">
            <span className="pro-error-icon">❌</span>
            <div>
              <strong>Invalid JSON</strong>
              <p>{error}</p>
            </div>
          </div>
        )}

        {/* Stats dashboard */}
        {stats && (
          <div className="pro-stats-row">
            <div className="pro-stat-chip">
              <span className="pro-stat-emoji">📦</span>
              <div><span className="pro-stat-val">{stats.isArray ? `Array [${stats.length}]` : `Object {${stats.keys}}`}</span><span className="pro-stat-key">Type</span></div>
            </div>
            <div className="pro-stat-chip">
              <span className="pro-stat-emoji">🌲</span>
              <div><span className="pro-stat-val">{stats.nodes}</span><span className="pro-stat-key">Nodes</span></div>
            </div>
            <div className="pro-stat-chip">
              <span className="pro-stat-emoji">📏</span>
              <div><span className="pro-stat-val">{stats.lines}</span><span className="pro-stat-key">Lines</span></div>
            </div>
            <div className="pro-stat-chip">
              <span className="pro-stat-emoji">📐</span>
              <div><span className="pro-stat-val">{stats.depth}</span><span className="pro-stat-key">Depth</span></div>
            </div>
            <div className="pro-stat-chip">
              <span className="pro-stat-emoji">✏️</span>
              <div><span className="pro-stat-val">{stats.chars.toLocaleString()}</span><span className="pro-stat-key">Chars</span></div>
            </div>
          </div>
        )}
      </div>
    </ToolPage>
  );
};

export default JsonFormatter;
