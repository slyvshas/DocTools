import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const JsonToTypescript = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [rootName, setRootName] = useState('Root');
  const [style, setStyle] = useState('interface');
  const [optional, setOptional] = useState(false);
  const [readonly_, setReadonly] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const inferType = (value) => {
    if (value === null) return 'null';
    if (Array.isArray(value)) {
      if (value.length === 0) return 'any[]';
      const types = [...new Set(value.map(v => inferType(v)))];
      if (types.length === 1) return types[0] + '[]';
      return '(' + types.join(' | ') + ')[]';
    }
    return typeof value;
  };

  const generateInterfaces = (obj, name, interfaces = []) => {
    const lines = [];
    const prefix = style === 'interface' ? `export interface ${name}` : `export type ${name} =`;
    lines.push(prefix + ' {');

    for (const [key, value] of Object.entries(obj)) {
      const safeName = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? key : `'${key}'`;
      const opt = optional ? '?' : '';
      const ro = readonly_ ? 'readonly ' : '';

      if (value === null) {
        lines.push(`  ${ro}${safeName}${opt}: null;`);
      } else if (Array.isArray(value)) {
        if (value.length > 0 && typeof value[0] === 'object' && value[0] !== null) {
          const subName = capitalize(key) + 'Item';
          generateInterfaces(value[0], subName, interfaces);
          lines.push(`  ${ro}${safeName}${opt}: ${subName}[];`);
        } else {
          lines.push(`  ${ro}${safeName}${opt}: ${inferType(value)};`);
        }
      } else if (typeof value === 'object') {
        const subName = capitalize(key);
        generateInterfaces(value, subName, interfaces);
        lines.push(`  ${ro}${safeName}${opt}: ${subName};`);
      } else {
        lines.push(`  ${ro}${safeName}${opt}: ${typeof value};`);
      }
    }
    lines.push('}');
    interfaces.push(lines.join('\n'));
    return interfaces;
  };

  const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1).replace(/[_-](.)/g, (_, c) => c.toUpperCase());

  const convert = () => {
    setError('');
    if (!input.trim()) { setError('Enter some JSON.'); return; }
    try {
      const parsed = JSON.parse(input);
      if (typeof parsed !== 'object' || parsed === null) { setError('JSON must be an object or array.'); return; }
      let result;
      if (Array.isArray(parsed)) {
        if (parsed.length === 0) {
          result = [`export type ${rootName} = any[];`];
        } else if (typeof parsed[0] === 'object' && parsed[0] !== null) {
          const interfaces = generateInterfaces(parsed[0], rootName + 'Item', []);
          interfaces.push(`export type ${rootName} = ${rootName}Item[];`);
          result = interfaces;
        } else {
          result = [`export type ${rootName} = ${inferType(parsed)};`];
        }
      } else {
        result = generateInterfaces(parsed, rootName, []);
      }
      setOutput(result.join('\n\n'));
    } catch (e) { setError(e.message); }
  };

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  const sample = JSON.stringify({
    id: 1,
    name: "John Doe",
    email: "john@example.com",
    age: 30,
    active: true,
    address: {
      street: "123 Main St",
      city: "Anytown",
      state: "CA",
      zip: "12345",
      coordinates: { lat: 37.7749, lng: -122.4194 }
    },
    roles: ["admin", "user"],
    orders: [
      { id: 101, product: "Widget", quantity: 3, price: 9.99, shipping: { method: "express", tracking: "ABC123" } },
      { id: 102, product: "Gadget", quantity: 1, price: 24.99, shipping: { method: "standard", tracking: "XYZ789" } }
    ],
    metadata: null,
    createdAt: "2024-01-15T10:30:00Z"
  }, null, 2);

  return (
    <ToolPage title="JSON → TypeScript" description="Generate TypeScript interfaces or types from JSON data with nested object support." icon="📘" color="#3178c6">
      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-toolbar-left" style={{ gap: 8, flexWrap: 'wrap' }}>
          <div className="pro-btn-group">
            <button className={`pro-seg-btn ${style === 'interface' ? 'active' : ''}`} onClick={() => setStyle('interface')}>Interface</button>
            <button className={`pro-seg-btn ${style === 'type' ? 'active' : ''}`} onClick={() => setStyle('type')}>Type</button>
          </div>
          <input value={rootName} onChange={e => setRootName(e.target.value)} placeholder="Root name" className="code-textarea mono" style={{ height: 36, width: 120, padding: '6px 10px', fontSize: '0.9rem' }} />
          <label className="pw-toggle-card" style={{ cursor: 'pointer', padding: '4px 10px' }} onClick={() => setOptional(!optional)}>
            <span className="pw-toggle-icon" style={{ fontSize: 14 }}>{optional ? '✅' : '⬜'}</span>
            <span className="pw-toggle-name">Optional</span>
          </label>
          <label className="pw-toggle-card" style={{ cursor: 'pointer', padding: '4px 10px' }} onClick={() => setReadonly(!readonly_)}>
            <span className="pw-toggle-icon" style={{ fontSize: 14 }}>{readonly_ ? '✅' : '⬜'}</span>
            <span className="pw-toggle-name">Readonly</span>
          </label>
        </div>
        <div className="pro-toolbar-right">
          <button className="btn btn-primary btn-sm" onClick={convert}>⚡ Generate</button>
          <button className="btn-outline btn-sm" onClick={() => setInput(sample)}>📝 Sample</button>
          <button className="btn-outline btn-sm" onClick={() => { setInput(''); setOutput(''); setError(''); }}>🗑️</button>
        </div>
      </div>

      <div className="split-editor">
        <div className="editor-pane">
          <div className="pane-header"><span>📋 JSON Input</span><span className="pane-meta">{input.length} chars</span></div>
          <textarea value={input} onChange={e => setInput(e.target.value)} placeholder="Paste your JSON here..." className="code-textarea mono" spellCheck={false} />
        </div>
        <div className="editor-pane">
          <div className="pane-header"><span>📘 TypeScript Output</span>{output && <button className="btn btn-sm btn-primary" onClick={copy}>{copied ? '✅' : '📋'} Copy</button>}</div>
          <textarea value={output} readOnly placeholder="Generated TypeScript..." className="code-textarea mono" spellCheck={false} />
        </div>
      </div>

      {error && <div className="pro-error" style={{ marginTop: 12 }}><span className="pro-error-icon">⚠️</span><div><strong>Error</strong><p>{error}</p></div></div>}

      {output && (
        <div className="pro-stats-row" style={{ marginTop: 12 }}>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">📘</span><div><span className="pro-stat-val">{(output.match(/export (interface|type)/g) || []).length}</span><span className="pro-stat-key">Types</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">📄</span><div><span className="pro-stat-val">{output.split('\n').length}</span><span className="pro-stat-key">Lines</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">📝</span><div><span className="pro-stat-val">{output.length}</span><span className="pro-stat-key">Chars</span></div></div>
        </div>
      )}
    </ToolPage>
  );
};

export default JsonToTypescript;
