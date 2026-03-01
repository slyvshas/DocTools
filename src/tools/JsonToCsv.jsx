import React, { useState, useMemo } from 'react';
import Papa from 'papaparse';
import ToolPage from '../components/ToolPage';

const JsonToCsv = () => {
  const [mode, setMode] = useState('json2csv');
  const [input, setInput] = useState(JSON.stringify([
    { name: 'Alice Johnson', email: 'alice@example.com', age: 28, role: 'Engineer', salary: 95000 },
    { name: 'Bob Smith', email: 'bob@example.com', age: 34, role: 'Designer', salary: 82000 },
    { name: 'Carol White', email: 'carol@example.com', age: 31, role: 'Manager', salary: 105000 },
    { name: 'David Lee', email: 'david@example.com', age: 26, role: 'Developer', salary: 88000 },
    { name: 'Eve Brown', email: 'eve@example.com', age: 29, role: 'Analyst', salary: 78000 },
  ], null, 2));
  const [delimiter, setDelimiter] = useState(',');
  const [includeHeader, setIncludeHeader] = useState(true);
  const [quoteAll, setQuoteAll] = useState(false);

  const output = useMemo(() => {
    try {
      if (mode === 'json2csv') {
        const data = JSON.parse(input);
        const arr = Array.isArray(data) ? data : [data];
        if (arr.length === 0) return { text: '', error: null, rows: 0, cols: 0 };
        const headers = [...new Set(arr.flatMap(Object.keys))];
        const quote = v => {
          const s = v === null || v === undefined ? '' : String(v);
          return quoteAll || s.includes(delimiter) || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s;
        };
        const rows = arr.map(row => headers.map(h => quote(row[h])).join(delimiter));
        const csv = includeHeader ? [headers.map(quote).join(delimiter), ...rows].join('\n') : rows.join('\n');
        return { text: csv, error: null, rows: arr.length, cols: headers.length };
      } else {
        const result = Papa.parse(input.trim(), { header: true, delimiter: delimiter === '\\t' ? '\t' : delimiter, skipEmptyLines: true });
        if (result.errors.length > 0) return { text: '', error: result.errors[0].message, rows: 0, cols: 0 };
        const json = JSON.stringify(result.data, null, 2);
        return { text: json, error: null, rows: result.data.length, cols: result.meta.fields?.length || 0 };
      }
    } catch (e) {
      return { text: '', error: e.message, rows: 0, cols: 0 };
    }
  }, [input, mode, delimiter, includeHeader, quoteAll]);

  const presets = {
    json2csv: [
      { name: 'Users', data: JSON.stringify([{ name: 'Alice', email: 'alice@example.com', age: 28 }, { name: 'Bob', email: 'bob@example.com', age: 34 }], null, 2) },
      { name: 'Products', data: JSON.stringify([{ id: 1, product: 'Laptop', price: 999.99, stock: 45 }, { id: 2, product: 'Phone', price: 699.99, stock: 120 }, { id: 3, product: 'Tablet', price: 449.99, stock: 78 }], null, 2) },
      { name: 'Nested', data: JSON.stringify([{ name: 'Alice', address: { city: 'NYC', zip: '10001' } }], null, 2) },
    ],
    csv2json: [
      { name: 'Users', data: 'name,email,age\nAlice,alice@example.com,28\nBob,bob@example.com,34\nCarol,carol@example.com,31' },
      { name: 'Products', data: 'id,product,price,stock\n1,Laptop,999.99,45\n2,Phone,699.99,120\n3,Tablet,449.99,78' },
      { name: 'TSV', data: 'name\temail\tage\nAlice\talice@example.com\t28\nBob\tbob@example.com\t34' },
    ],
  };

  const swap = () => {
    if (output.text && !output.error) {
      setInput(output.text);
      setMode(mode === 'json2csv' ? 'csv2json' : 'json2csv');
    }
  };

  const copy = () => output.text && navigator.clipboard.writeText(output.text);
  const download = () => {
    if (!output.text) return;
    const ext = mode === 'json2csv' ? 'csv' : 'json';
    const mime = mode === 'json2csv' ? 'text/csv' : 'application/json';
    const blob = new Blob([output.text], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `converted.${ext}`;
    a.click();
  };

  const handleFile = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      setInput(ev.target.result);
      if (file.name.endsWith('.csv') || file.name.endsWith('.tsv')) setMode('csv2json');
      else if (file.name.endsWith('.json')) setMode('json2csv');
    };
    reader.readAsText(file);
  };

  return (
    <ToolPage title="JSON ↔ CSV Converter" description="Convert between JSON and CSV formats with delimiter options, quoting, and file upload support." icon="🔄" color="#06b6d4">
      <div className="pro-toolbar" style={{ marginBottom: 12 }}>
        <div className="pro-toolbar-left">
          <div className="pro-btn-group">
            <button className={`pro-seg-btn ${mode === 'json2csv' ? 'active' : ''}`} onClick={() => setMode('json2csv')}>JSON → CSV</button>
            <button className={`pro-seg-btn ${mode === 'csv2json' ? 'active' : ''}`} onClick={() => setMode('csv2json')}>CSV → JSON</button>
          </div>
          <button className="pro-seg-btn" onClick={swap} title="Swap input/output">⇄ Swap</button>
        </div>
        <div className="pro-toolbar-right">
          <label className="btn-outline btn-sm" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            📁 Upload <input type="file" accept=".json,.csv,.tsv" onChange={handleFile} style={{ display: 'none' }} />
          </label>
        </div>
      </div>

      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-toolbar-left">
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Presets:</span>
          <div className="pro-btn-group">
            {(presets[mode] || []).map(p => (
              <button key={p.name} className="pro-seg-btn" onClick={() => setInput(p.data)}>{p.name}</button>
            ))}
          </div>
        </div>
        <div className="pro-toolbar-right" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Delimiter:</span>
          <div className="pro-btn-group">
            {[{ v: ',', l: 'Comma' }, { v: ';', l: 'Semi' }, { v: '\\t', l: 'Tab' }, { v: '|', l: 'Pipe' }].map(d => (
              <button key={d.v} className={`pro-seg-btn ${delimiter === d.v ? 'active' : ''}`} onClick={() => setDelimiter(d.v)}>{d.l}</button>
            ))}
          </div>
          {mode === 'json2csv' && (
            <>
              <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={includeHeader} onChange={e => setIncludeHeader(e.target.checked)} /> Headers
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={quoteAll} onChange={e => setQuoteAll(e.target.checked)} /> Quote All
              </label>
            </>
          )}
        </div>
      </div>

      <div className="pro-stats-row" style={{ marginBottom: 16 }}>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">📝</span><div><span className="pro-stat-val">{output.rows}</span><span className="pro-stat-key">Rows</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">📊</span><div><span className="pro-stat-val">{output.cols}</span><span className="pro-stat-key">Columns</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">📦</span><div><span className="pro-stat-val">{(input.length / 1024).toFixed(1)}KB</span><span className="pro-stat-key">Input</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">📤</span><div><span className="pro-stat-val">{(output.text.length / 1024).toFixed(1)}KB</span><span className="pro-stat-key">Output</span></div></div>
      </div>

      <div className="split-editor">
        <div className="editor-pane">
          <div className="pane-header">
            <span>{mode === 'json2csv' ? '📥 JSON Input' : '📥 CSV Input'}</span>
            <span className="pane-meta">{input.split('\n').length} lines</span>
          </div>
          <textarea className="code-textarea" value={input} onChange={e => setInput(e.target.value)} placeholder={mode === 'json2csv' ? 'Paste JSON array...' : 'Paste CSV data...'} style={{ minHeight: 300 }} />
        </div>

        <div className="editor-pane">
          <div className="pane-header">
            <span>{mode === 'json2csv' ? '📤 CSV Output' : '📤 JSON Output'}</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn-outline btn-sm" onClick={copy}>📋 Copy</button>
              <button className="btn-outline btn-sm" onClick={download}>💾 Download</button>
            </div>
          </div>
          {output.error ? (
            <div className="pro-error" style={{ margin: 16 }}><span className="pro-error-icon">⚠️</span> {output.error}</div>
          ) : (
            <textarea className="code-textarea code-output" value={output.text} readOnly style={{ minHeight: 300 }} />
          )}
        </div>
      </div>
    </ToolPage>
  );
};

export default JsonToCsv;
