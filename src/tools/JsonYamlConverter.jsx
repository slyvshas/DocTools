import React, { useState } from 'react';
import yaml from 'js-yaml';
import ToolPage from '../components/ToolPage';

const JsonYamlConverter = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState('json-to-yaml');
  const [indent, setIndent] = useState(2);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const convert = () => {
    setError('');
    if (!input.trim()) { setError('Please enter some data.'); return; }
    try {
      if (mode === 'json-to-yaml') {
        const obj = JSON.parse(input);
        setOutput(yaml.dump(obj, { indent, lineWidth: -1, noRefs: true, sortKeys: false }));
      } else {
        const obj = yaml.load(input);
        setOutput(JSON.stringify(obj, null, indent));
      }
    } catch (e) {
      setError(e.message);
    }
  };

  const swap = () => {
    const newMode = mode === 'json-to-yaml' ? 'yaml-to-json' : 'json-to-yaml';
    setMode(newMode);
    if (output) { setInput(output); setOutput(''); }
  };

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  const sampleJson = `{
  "name": "DocToolKit",
  "version": "2.0.0",
  "features": ["PDF Tools", "Developer Tools", "Converters"],
  "config": {
    "theme": "dark",
    "language": "en",
    "analytics": false
  },
  "dependencies": {
    "react": "^18.2.0",
    "vite": "^6.0.0"
  }
}`;

  const sampleYaml = `name: DocToolKit
version: 2.0.0
features:
  - PDF Tools
  - Developer Tools
  - Converters
config:
  theme: dark
  language: en
  analytics: false
dependencies:
  react: ^18.2.0
  vite: ^6.0.0`;

  return (
    <ToolPage title="JSON ↔ YAML Converter" description="Convert between JSON and YAML formats instantly with formatting options." icon="🔄" color="#f59e0b">
      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-toolbar-left">
          <div className="pro-btn-group">
            <button className={`pro-seg-btn ${mode === 'json-to-yaml' ? 'active' : ''}`} onClick={() => setMode('json-to-yaml')}>JSON → YAML</button>
            <button className={`pro-seg-btn ${mode === 'yaml-to-json' ? 'active' : ''}`} onClick={() => setMode('yaml-to-json')}>YAML → JSON</button>
          </div>
          <div className="pro-btn-group">
            {[2, 4].map(n => (
              <button key={n} className={`pro-seg-btn ${indent === n ? 'active' : ''}`} onClick={() => setIndent(n)}>{n}sp</button>
            ))}
          </div>
        </div>
        <div className="pro-toolbar-right">
          <button className="btn btn-primary btn-sm" onClick={convert}>🔄 Convert</button>
          <button className="btn-outline btn-sm" onClick={swap}>⇄ Swap</button>
          <button className="btn-outline btn-sm" onClick={() => setInput(mode === 'json-to-yaml' ? sampleJson : sampleYaml)}>📝 Sample</button>
          <button className="btn-outline btn-sm" onClick={() => { setInput(''); setOutput(''); setError(''); }}>🗑️</button>
        </div>
      </div>

      <div className="split-editor">
        <div className="editor-pane">
          <div className="pane-header"><span>{mode === 'json-to-yaml' ? '{ } JSON Input' : '📄 YAML Input'}</span><span className="pane-meta">{input.split('\n').length} lines</span></div>
          <textarea value={input} onChange={e => setInput(e.target.value)} placeholder={mode === 'json-to-yaml' ? 'Paste JSON here...' : 'Paste YAML here...'} className="code-textarea mono" spellCheck={false} />
        </div>
        <div className="editor-pane">
          <div className="pane-header"><span>{mode === 'json-to-yaml' ? '📄 YAML Output' : '{ } JSON Output'}</span>{output && <button className="btn btn-sm btn-primary" onClick={copy}>{copied ? '✅' : '📋'} Copy</button>}</div>
          <textarea value={output} readOnly placeholder="Result will appear here..." className="code-textarea mono" spellCheck={false} />
        </div>
      </div>

      {error && <div className="pro-error" style={{ marginTop: 12 }}><span className="pro-error-icon">⚠️</span><div><strong>Parse Error</strong><p>{error}</p></div></div>}

      {output && (
        <div className="pro-stats-row" style={{ marginTop: 12 }}>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">📥</span><div><span className="pro-stat-val">{input.length.toLocaleString()}</span><span className="pro-stat-key">Input Chars</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">📤</span><div><span className="pro-stat-val">{output.length.toLocaleString()}</span><span className="pro-stat-key">Output Chars</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">📊</span><div><span className="pro-stat-val">{output.split('\n').length}</span><span className="pro-stat-key">Lines</span></div></div>
        </div>
      )}
    </ToolPage>
  );
};

export default JsonYamlConverter;
