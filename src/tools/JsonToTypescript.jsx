import React, { useState, useMemo } from 'react';
import ToolPage from '../components/ToolPage';

const SAMPLES = {
  'User API': `{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "age": 30,
  "isActive": true,
  "roles": ["admin", "user"],
  "address": {
    "street": "123 Main St",
    "city": "Springfield",
    "state": "IL",
    "zip": "62701",
    "coordinates": { "lat": 39.7817, "lng": -89.6501 }
  },
  "preferences": { "theme": "dark", "notifications": true, "language": "en" },
  "createdAt": "2024-01-15T10:30:00Z",
  "metadata": null
}`,
  'Product': `{
  "products": [
    {
      "id": "prod_001",
      "name": "Wireless Mouse",
      "price": 29.99,
      "currency": "USD",
      "inStock": true,
      "tags": ["electronics", "peripherals"],
      "variants": [
        { "color": "black", "sku": "WM-BLK", "stock": 150 },
        { "color": "white", "sku": "WM-WHT", "stock": 85 }
      ],
      "rating": { "average": 4.5, "count": 238 }
    }
  ],
  "pagination": { "page": 1, "pageSize": 20, "total": 156 }
}`,
  'Config': `{
  "database": {
    "host": "localhost",
    "port": 5432,
    "name": "myapp",
    "ssl": false,
    "pool": { "min": 2, "max": 10, "idleTimeout": 30000 }
  },
  "redis": { "url": "redis://localhost:6379", "prefix": "app:" },
  "features": { "darkMode": true, "beta": false, "maintenance": false }
}`
};

const inferType = (val) => {
  if (val === null || val === undefined) return 'null';
  if (Array.isArray(val)) {
    if (val.length === 0) return 'any[]';
    const types = [...new Set(val.map(v => typeof v === 'object' && v !== null ? 'object' : typeof v))];
    if (types.length === 1 && types[0] !== 'object') return `${types[0]}[]`;
    return 'object[]';
  }
  return typeof val;
};

const jsonToInterface = (obj, name = 'Root', opts = {}) => {
  const { useType = false, optional = false, readonly = false, exportKw = true } = opts;
  const lines = [];
  const nested = [];
  const kw = useType ? 'type' : 'interface';
  const eq = useType ? ' = ' : ' ';
  const prefix = exportKw ? 'export ' : '';

  const processObj = (o, n) => {
    const props = [];
    Object.entries(o).forEach(([key, val]) => {
      const opt = optional ? '?' : '';
      const ro = readonly ? 'readonly ' : '';
      const safeName = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? key : `'${key}'`;
      if (val === null || val === undefined) {
        props.push(`  ${ro}${safeName}${opt}: null;`);
      } else if (Array.isArray(val)) {
        if (val.length > 0 && typeof val[0] === 'object' && val[0] !== null) {
          const childName = n + key.charAt(0).toUpperCase() + key.slice(1) + 'Item';
          processObj(val[0], childName);
          props.push(`  ${ro}${safeName}${opt}: ${childName}[];`);
        } else if (val.length > 0) {
          const types = [...new Set(val.map(v => typeof v))];
          props.push(`  ${ro}${safeName}${opt}: ${types.join(' | ')}[];`);
        } else {
          props.push(`  ${ro}${safeName}${opt}: any[];`);
        }
      } else if (typeof val === 'object') {
        const childName = n + key.charAt(0).toUpperCase() + key.slice(1);
        processObj(val, childName);
        props.push(`  ${ro}${safeName}${opt}: ${childName};`);
      } else {
        props.push(`  ${ro}${safeName}${opt}: ${typeof val};`);
      }
    });
    if (useType) {
      nested.push(`${prefix}${kw} ${n}${eq}{`);
    } else {
      nested.push(`${prefix}${kw} ${n}${eq}{`);
    }
    props.forEach(p => nested.push(p));
    nested.push(useType ? '};\n' : '}\n');
  };

  if (typeof obj === 'object' && obj !== null && !Array.isArray(obj)) {
    processObj(obj, name);
  }
  return nested.join('\n');
};

const jsonToZod = (obj, name = 'root', depth = 0) => {
  const indent = '  '.repeat(depth);
  if (obj === null || obj === undefined) return `${indent}z.null()`;
  if (Array.isArray(obj)) {
    if (obj.length === 0) return `${indent}z.array(z.any())`;
    if (typeof obj[0] === 'object' && obj[0] !== null) return `${indent}z.array(\n${jsonToZod(obj[0], name, depth + 1)}\n${indent})`;
    return `${indent}z.array(z.${typeof obj[0]}())`;
  }
  if (typeof obj === 'object') {
    const entries = Object.entries(obj).map(([key, val]) => {
      const safeName = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? key : `'${key}'`;
      if (val === null) return `${indent}  ${safeName}: z.null()`;
      if (Array.isArray(val)) {
        if (val.length > 0 && typeof val[0] === 'object') return `${indent}  ${safeName}: z.array(\n${jsonToZod(val[0], key, depth + 2)}\n${indent}  )`;
        if (val.length > 0) return `${indent}  ${safeName}: z.array(z.${typeof val[0]}())`;
        return `${indent}  ${safeName}: z.array(z.any())`;
      }
      if (typeof val === 'object') return `${indent}  ${safeName}: ${jsonToZod(val, key, depth + 1).trim()}`;
      return `${indent}  ${safeName}: z.${typeof val}()`;
    });
    return `${indent}z.object({\n${entries.join(',\n')}\n${indent}})`;
  }
  return `${indent}z.${typeof obj}()`;
};

const jsonToJsonSchema = (obj, title = 'Root') => {
  const gen = (val) => {
    if (val === null) return { type: 'null' };
    if (Array.isArray(val)) {
      return { type: 'array', items: val.length > 0 ? gen(val[0]) : {} };
    }
    if (typeof val === 'object') {
      const props = {};
      const required = [];
      Object.entries(val).forEach(([k, v]) => {
        props[k] = gen(v);
        required.push(k);
      });
      return { type: 'object', properties: props, required };
    }
    return { type: typeof val };
  };
  return JSON.stringify({ '$schema': 'https://json-schema.org/draft/2020-12/schema', title, ...gen(obj) }, null, 2);
};

const JsonToTypescript = () => {
  const [input, setInput] = useState(SAMPLES['User API']);
  const [rootName, setRootName] = useState('Root');
  const [outputMode, setOutputMode] = useState('interface');
  const [optional, setOptional] = useState(false);
  const [readonly, setReadonly] = useState(false);
  const [exportKw, setExportKw] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const output = useMemo(() => {
    setError('');
    if (!input.trim()) return '';
    try {
      const obj = JSON.parse(input);
      if (outputMode === 'interface') return jsonToInterface(obj, rootName, { useType: false, optional, readonly, exportKw });
      if (outputMode === 'type') return jsonToInterface(obj, rootName, { useType: true, optional, readonly, exportKw });
      if (outputMode === 'zod') return `import { z } from 'zod';\n\nexport const ${rootName.charAt(0).toLowerCase() + rootName.slice(1)}Schema = ${jsonToZod(obj, rootName).trim()};\n\nexport type ${rootName} = z.infer<typeof ${rootName.charAt(0).toLowerCase() + rootName.slice(1)}Schema>;`;
      if (outputMode === 'jsonschema') return jsonToJsonSchema(obj, rootName);
      return '';
    } catch (e) { setError(e.message); return ''; }
  }, [input, rootName, outputMode, optional, readonly, exportKw]);

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  const cardStyle = { background: 'var(--bg-card)', borderRadius: 12, border: '1px solid var(--border)', padding: 20, marginBottom: 16 };

  return (
    <ToolPage title="JSON to TypeScript" description="Generate TypeScript interfaces, types, Zod schemas, and JSON Schema from JSON data." icon="??" color="#3178c6">
      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-toolbar-left" style={{ gap: 8, flexWrap: 'wrap' }}>
          <div className="pro-btn-group">
            {[
              { key: 'interface', label: 'Interface' },
              { key: 'type', label: 'Type' },
              { key: 'zod', label: 'Zod Schema' },
              { key: 'jsonschema', label: 'JSON Schema' },
            ].map(m => <button key={m.key} className={`pro-seg-btn ${outputMode===m.key?'active':''}`} onClick={() => setOutputMode(m.key)}>{m.label}</button>)}
          </div>
          <input value={rootName} onChange={e => setRootName(e.target.value)} placeholder="Root name" style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', width: 100, fontSize: '0.85rem' }} />
        </div>
        <div className="pro-toolbar-right" style={{ gap: 6 }}>
          {outputMode !== 'zod' && outputMode !== 'jsonschema' && (
            <>
              <label style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
                <input type="checkbox" checked={optional} onChange={e => setOptional(e.target.checked)} /> Optional
              </label>
              <label style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
                <input type="checkbox" checked={readonly} onChange={e => setReadonly(e.target.checked)} /> Readonly
              </label>
              <label style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
                <input type="checkbox" checked={exportKw} onChange={e => setExportKw(e.target.checked)} /> Export
              </label>
            </>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        {Object.keys(SAMPLES).map(name => (
          <button key={name} className="btn-outline btn-sm" onClick={() => setInput(SAMPLES[name])}>?? {name}</button>
        ))}
      </div>

      <div className="split-editor">
        <div className="editor-pane">
          <div className="pane-header"><span>?? JSON Input</span><span className="pane-meta">{input.length} chars</span></div>
          <textarea value={input} onChange={e => setInput(e.target.value)} placeholder="Paste JSON here..." className="code-textarea mono" spellCheck={false} />
        </div>
        <div className="editor-pane">
          <div className="pane-header">
            <span>{outputMode === 'interface' ? '?? Interface' : outputMode === 'type' ? '?? Type' : outputMode === 'zod' ? '??? Zod Schema' : '?? JSON Schema'}</span>
            {output && <button className="btn btn-sm btn-primary" onClick={copy}>{copied ? '?' : '??'} Copy</button>}
          </div>
          <textarea value={output} readOnly placeholder="Generated output..." className="code-textarea mono" spellCheck={false} />
        </div>
      </div>

      {error && <div className="pro-error" style={{ marginTop: 12 }}><span className="pro-error-icon">??</span><div><strong>Error</strong><p>{error}</p></div></div>}

      {output && (
        <div className="pro-stats-row" style={{ marginTop: 12 }}>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{output.split('\n').length}</span><span className="pro-stat-key">Lines</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{output.length}</span><span className="pro-stat-key">Chars</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{(output.match(/interface|type /g)||[]).length}</span><span className="pro-stat-key">Types</span></div></div>
        </div>
      )}

      <div style={cardStyle}>
        <h3 style={{ margin: '0 0 12px', fontSize: '1rem', fontWeight: 600 }}>?? Output Formats</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
          {[
            { title: 'Interface', desc: 'Standard TS interfaces with nested types', icon: '??' },
            { title: 'Type Alias', desc: 'Uses type keyword instead of interface', icon: '??' },
            { title: 'Zod Schema', desc: 'Runtime validation with Zod library', icon: '???' },
            { title: 'JSON Schema', desc: 'Standard JSON Schema draft 2020-12', icon: '??' },
          ].map(f => (
            <div key={f.title} style={{ padding: 12, borderRadius: 8, background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: '1.2rem', marginBottom: 4 }}>{f.icon}</div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{f.title}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </ToolPage>
  );
};

export default JsonToTypescript;
