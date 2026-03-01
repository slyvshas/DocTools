import React, { useState } from 'react';
import { XMLParser, XMLBuilder } from 'fast-xml-parser';
import ToolPage from '../components/ToolPage';

const XmlJsonConverter = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState('xml-to-json');
  const [indent, setIndent] = useState(2);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const convert = () => {
    setError('');
    if (!input.trim()) { setError('Please enter data to convert.'); return; }
    try {
      if (mode === 'xml-to-json') {
        const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_', allowBooleanAttributes: true });
        const result = parser.parse(input);
        setOutput(JSON.stringify(result, null, indent));
      } else {
        const obj = JSON.parse(input);
        const builder = new XMLBuilder({ ignoreAttributes: false, attributeNamePrefix: '@_', format: true, indentBy: ' '.repeat(indent), suppressEmptyNode: true });
        setOutput(builder.build(obj));
      }
    } catch (e) { setError(e.message); }
  };

  const swap = () => {
    setMode(m => m === 'xml-to-json' ? 'json-to-xml' : 'xml-to-json');
    setInput(output); setOutput(''); setError('');
  };

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  const sample = mode === 'xml-to-json'
    ? `<?xml version="1.0" encoding="UTF-8"?>
<bookstore>
  <book category="fiction" lang="en">
    <title>The Great Gatsby</title>
    <author>F. Scott Fitzgerald</author>
    <year>1925</year>
    <price>12.99</price>
    <reviews>
      <review rating="5">A masterpiece!</review>
      <review rating="4">Great read.</review>
    </reviews>
  </book>
  <book category="science" lang="en">
    <title>A Brief History of Time</title>
    <author>Stephen Hawking</author>
    <year>1988</year>
    <price>15.99</price>
  </book>
</bookstore>`
    : `{
  "bookstore": {
    "book": [
      {
        "@_category": "fiction",
        "@_lang": "en",
        "title": "The Great Gatsby",
        "author": "F. Scott Fitzgerald",
        "year": 1925,
        "price": 12.99
      }
    ]
  }
}`;

  const isXml = mode === 'xml-to-json';

  return (
    <ToolPage title="XML ↔ JSON Converter" description="Convert between XML and JSON formats with attribute support and configurable formatting." icon="📐" color="#0d9488">
      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-toolbar-left" style={{ gap: 8 }}>
          <div className="pro-btn-group">
            <button className={`pro-seg-btn ${isXml ? 'active' : ''}`} onClick={() => { setMode('xml-to-json'); setOutput(''); setError(''); }}>XML → JSON</button>
            <button className={`pro-seg-btn ${!isXml ? 'active' : ''}`} onClick={() => { setMode('json-to-xml'); setOutput(''); setError(''); }}>JSON → XML</button>
          </div>
          <div className="pro-btn-group">
            {[2, 4].map(n => (
              <button key={n} className={`pro-seg-btn ${indent === n ? 'active' : ''}`} onClick={() => setIndent(n)}>{n}sp</button>
            ))}
          </div>
        </div>
        <div className="pro-toolbar-right">
          <button className="btn btn-primary btn-sm" onClick={convert}>🔄 Convert</button>
          <button className="btn-outline btn-sm" onClick={swap} title="Swap">🔀 Swap</button>
          <button className="btn-outline btn-sm" onClick={() => setInput(sample)}>📝 Sample</button>
          <button className="btn-outline btn-sm" onClick={() => { setInput(''); setOutput(''); setError(''); }}>🗑️</button>
        </div>
      </div>

      <div className="split-editor">
        <div className="editor-pane">
          <div className="pane-header"><span>{isXml ? '📄 XML' : '📋 JSON'} Input</span><span className="pane-meta">{input.length} chars</span></div>
          <textarea value={input} onChange={e => setInput(e.target.value)} placeholder={`Paste your ${isXml ? 'XML' : 'JSON'} here...`} className="code-textarea mono" spellCheck={false} />
        </div>
        <div className="editor-pane">
          <div className="pane-header"><span>{!isXml ? '📄 XML' : '📋 JSON'} Output</span>{output && <button className="btn btn-sm btn-primary" onClick={copy}>{copied ? '✅' : '📋'} Copy</button>}</div>
          <textarea value={output} readOnly placeholder="Converted output..." className="code-textarea mono" spellCheck={false} />
        </div>
      </div>

      {error && <div className="pro-error" style={{ marginTop: 12 }}><span className="pro-error-icon">⚠️</span><div><strong>Error</strong><p>{error}</p></div></div>}

      {output && (
        <div className="pro-stats-row" style={{ marginTop: 12 }}>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">📥</span><div><span className="pro-stat-val">{input.length}</span><span className="pro-stat-key">Input</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">📤</span><div><span className="pro-stat-val">{output.length}</span><span className="pro-stat-key">Output</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">📄</span><div><span className="pro-stat-val">{output.split('\n').length}</span><span className="pro-stat-key">Lines</span></div></div>
        </div>
      )}
    </ToolPage>
  );
};

export default XmlJsonConverter;
