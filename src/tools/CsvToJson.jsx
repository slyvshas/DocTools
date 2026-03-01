import React, { useState } from 'react';
import Papa from 'papaparse';
import ToolPage from '../components/ToolPage';

const CsvToJson = () => {
  const [csv, setCsv] = useState('');
  const [json, setJson] = useState('');
  const [error, setError] = useState('');
  const [options, setOptions] = useState({ header: true, skipEmpty: true, delimiter: '' });
  const [rowCount, setRowCount] = useState(0);

  const convert = () => {
    setError('');
    if (!csv.trim()) { setError('Please enter some CSV data.'); return; }
    try {
      const result = Papa.parse(csv.trim(), {
        header: options.header,
        skipEmptyLines: options.skipEmpty,
        delimiter: options.delimiter || undefined,
        dynamicTyping: true,
      });
      if (result.errors.length > 0) {
        setError(result.errors.map((e) => `Row ${e.row}: ${e.message}`).join('\n'));
      }
      setJson(JSON.stringify(result.data, null, 2));
      setRowCount(result.data.length);
    } catch (e) {
      setError(e.message);
    }
  };

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setCsv(ev.target.result);
    reader.readAsText(file);
  };

  const copyJson = () => {
    navigator.clipboard.writeText(json);
  };

  const downloadJson = () => {
    const blob = new Blob([json], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'data.json';
    a.click();
  };

  const sampleCsv = `name,age,city,email
John Doe,32,New York,john@example.com
Jane Smith,28,London,jane@example.com
Bob Wilson,45,Sydney,bob@example.com
Alice Brown,36,Tokyo,alice@example.com`;

  return (
    <ToolPage title="CSV to JSON" description="Convert CSV data to JSON format instantly. Upload a file or paste CSV directly." icon="📊" color="#0891b2">
      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-toolbar-left" style={{ flexWrap: 'wrap', gap: 8 }}>
          <label className="pw-toggle-card" style={{ cursor: 'pointer', padding: '4px 10px' }}>
            <input type="checkbox" checked={options.header} onChange={(e) => setOptions({ ...options, header: e.target.checked })} style={{ display: 'none' }} />
            <span className="pw-toggle-icon" style={{ fontSize: 14 }}>{options.header ? '✅' : '⬜'}</span>
            <span className="pw-toggle-name">Headers</span>
          </label>
          <label className="pw-toggle-card" style={{ cursor: 'pointer', padding: '4px 10px' }}>
            <input type="checkbox" checked={options.skipEmpty} onChange={(e) => setOptions({ ...options, skipEmpty: e.target.checked })} style={{ display: 'none' }} />
            <span className="pw-toggle-icon" style={{ fontSize: 14 }}>{options.skipEmpty ? '✅' : '⬜'}</span>
            <span className="pw-toggle-name">Skip Empty</span>
          </label>
          <div className="pro-btn-group">
            {[['','Auto'],[ ',','Comma'],[';','Semi'],['\t','Tab'],['|','Pipe']].map(([v,l]) => (
              <button key={l} className={`pro-seg-btn ${options.delimiter === v ? 'active' : ''}`} onClick={() => setOptions({ ...options, delimiter: v })}>{l}</button>
            ))}
          </div>
          <label className="btn-outline btn-sm" style={{ cursor: 'pointer' }}>📁 Upload<input type="file" accept=".csv,.tsv,.txt" onChange={handleFile} style={{ display: 'none' }} /></label>
        </div>
        <div className="pro-toolbar-right">
          <button className="btn btn-primary btn-sm" onClick={convert}>🔄 Convert</button>
          <button className="btn-outline btn-sm" onClick={() => setCsv(sampleCsv)}>📝 Sample</button>
          <button className="btn-outline btn-sm" onClick={() => { setCsv(''); setJson(''); setError(''); setRowCount(0); }}>🗑️</button>
        </div>
      </div>

      <div className="split-editor">
        <div className="editor-pane">
          <div className="pane-header"><span>📄 CSV Input</span><span className="pane-meta">{csv.split('\n').length} lines</span></div>
          <textarea value={csv} onChange={(e) => setCsv(e.target.value)} placeholder="Paste CSV data here..." className="code-textarea" spellCheck={false} />
        </div>
        <div className="editor-pane">
          <div className="pane-header"><span>📋 JSON Output</span>{rowCount > 0 && <span className="pane-meta">{rowCount} rows</span>}{json && <button className="btn btn-sm btn-primary" onClick={copyJson}>📋 Copy</button>}{json && <button className="btn btn-sm btn-outline" onClick={downloadJson}>💾</button>}</div>
          <textarea value={json} readOnly placeholder="JSON output will appear here..." className="code-textarea" spellCheck={false} />
        </div>
      </div>

      {error && <div className="pro-error" style={{ marginTop: 12 }}><span className="pro-error-icon">⚠️</span><div><strong>Parse Error</strong><p style={{ whiteSpace: 'pre-wrap' }}>{error}</p></div></div>}

      {json && (
        <div className="pro-stats-row" style={{ marginTop: 12 }}>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">📊</span><div><span className="pro-stat-val">{rowCount}</span><span className="pro-stat-key">Rows</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">📝</span><div><span className="pro-stat-val">{csv.length.toLocaleString()}</span><span className="pro-stat-key">CSV Chars</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">📋</span><div><span className="pro-stat-val">{json.length.toLocaleString()}</span><span className="pro-stat-key">JSON Chars</span></div></div>
        </div>
      )}
    </ToolPage>
  );
};

export default CsvToJson;
