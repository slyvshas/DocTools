import React, { useState, useMemo } from 'react';
import Papa from 'papaparse';
import ToolPage from '../components/ToolPage';

const CsvToJson = () => {
  const [csv, setCsv] = useState('');
  const [json, setJson] = useState('');
  const [error, setError] = useState('');
  const [options, setOptions] = useState({ header: true, skipEmpty: true, delimiter: '', dynamicTyping: true, trimHeaders: true });
  const [tab, setTab] = useState('convert');
  const [copied, setCopied] = useState(false);
  const [outputFormat, setOutputFormat] = useState('array');
  const [indentSize, setIndentSize] = useState(2);
  const [previewData, setPreviewData] = useState(null);
  const [history, setHistory] = useState(() => { try { return JSON.parse(localStorage.getItem('csv2j_history') || '[]'); } catch { return []; } });
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [filterColumn, setFilterColumn] = useState('');
  const [filterValue, setFilterValue] = useState('');
  const [sortColumn, setSortColumn] = useState('');
  const [sortDir, setSortDir] = useState('asc');

  const convert = () => {
    setError('');
    if (!csv.trim()) { setError('Please enter some CSV data.'); return; }
    try {
      const result = Papa.parse(csv.trim(), {
        header: options.header,
        skipEmptyLines: options.skipEmpty,
        delimiter: options.delimiter || undefined,
        dynamicTyping: options.dynamicTyping,
        transformHeader: options.trimHeaders ? h => h.trim() : undefined,
      });
      if (result.errors.length > 0) {
        setError(result.errors.map(e => `Row ${e.row}: ${e.message}`).join('\n'));
      }
      let data = result.data;

      if (selectedColumns.length > 0 && options.header) {
        data = data.map(row => {
          const obj = {};
          selectedColumns.forEach(col => { if (row[col] !== undefined) obj[col] = row[col]; });
          return obj;
        });
      }

      if (filterColumn && filterValue && options.header) {
        data = data.filter(row => String(row[filterColumn] || '').toLowerCase().includes(filterValue.toLowerCase()));
      }

      if (sortColumn && options.header) {
        data = [...data].sort((a, b) => {
          const va = a[sortColumn], vb = b[sortColumn];
          if (va == null) return 1; if (vb == null) return -1;
          const cmp = typeof va === 'number' && typeof vb === 'number' ? va - vb : String(va).localeCompare(String(vb));
          return sortDir === 'asc' ? cmp : -cmp;
        });
      }

      let output;
      if (outputFormat === 'array') {
        output = JSON.stringify(data, null, indentSize);
      } else if (outputFormat === 'ndjson') {
        output = data.map(row => JSON.stringify(row)).join('\n');
      } else if (outputFormat === 'object') {
        const key = options.header && result.meta.fields ? result.meta.fields[0] : '0';
        const obj = {};
        data.forEach((row, i) => { obj[options.header ? (row[key] || i) : i] = row; });
        output = JSON.stringify(obj, null, indentSize);
      } else if (outputFormat === 'columns') {
        const cols = {};
        if (options.header && result.meta.fields) {
          result.meta.fields.forEach(f => { cols[f] = data.map(row => row[f]); });
        }
        output = JSON.stringify(cols, null, indentSize);
      }

      setJson(output);
      setPreviewData({ data, fields: result.meta.fields || [], totalRows: result.data.length, filteredRows: data.length });

      setHistory(prev => {
        const h = [{ rows: data.length, cols: (result.meta.fields || []).length, format: outputFormat, time: Date.now() }, ...prev].slice(0, 30);
        localStorage.setItem('csv2j_history', JSON.stringify(h));
        return h;
      });
    } catch (e) { setError(e.message); }
  };

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => { setCsv(ev.target.result); };
    reader.readAsText(file);
  };

  const copy = (text) => { navigator.clipboard.writeText(text || json); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  const download = (text, ext, mime) => {
    const blob = new Blob([text || json], { type: mime || 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `data.${ext || 'json'}`;
    a.click();
  };

  const samples = [
    { label: 'Users', csv: 'name,age,city,email\nJohn Doe,32,New York,john@example.com\nJane Smith,28,London,jane@example.com\nBob Wilson,45,Sydney,bob@example.com\nAlice Brown,36,Tokyo,alice@example.com\nCarol White,31,Paris,carol@example.com' },
    { label: 'Products', csv: 'id,product,price,stock,category\n1,Laptop Pro,999.99,45,electronics\n2,Wireless Mouse,29.99,200,accessories\n3,USB-C Hub,49.99,88,accessories\n4,Monitor 27"",449.99,32,electronics\n5,Keyboard,79.99,156,accessories' },
    { label: 'TSV', csv: 'name\tage\tcity\nAlice\t28\tNYC\nBob\t34\tLondon\nCarol\t31\tTokyo' },
    { label: 'Semi-colon', csv: 'name;score;grade\nAlice;95;A\nBob;82;B\nCarol;78;C\nDavid;91;A' },
    { label: 'Sales Data', csv: 'date,region,product,units,revenue\n2024-01-15,North,Widget A,150,4500\n2024-01-15,South,Widget B,200,8000\n2024-02-01,North,Widget A,180,5400\n2024-02-01,East,Widget C,90,3600\n2024-02-15,South,Widget A,220,6600' },
  ];

  const fields = previewData?.fields || [];

  const tabs = [
    { id: 'convert', label: '?? Convert' },
    { id: 'preview', label: '?? Table Preview' },
    { id: 'transform', label: '?? Transform' },
    { id: 'schema', label: '?? Schema' },
    { id: 'history', label: '?? History' },
  ];

  const cardStyle = { background: 'var(--bg-card)', borderRadius: 12, border: '1px solid var(--border)', overflow: 'hidden', marginBottom: 16 };
  const cardHeader = { padding: '12px 20px', borderBottom: '1px solid var(--border)', fontWeight: 600, display: 'flex', justifyContent: 'space-between', alignItems: 'center' };

  const schema = useMemo(() => {
    if (!previewData || !previewData.data.length || !previewData.fields.length) return [];
    return previewData.fields.map(f => {
      const values = previewData.data.map(r => r[f]).filter(v => v != null && v !== '');
      const types = values.map(v => typeof v);
      const uniqueTypes = [...new Set(types)];
      const unique = new Set(values).size;
      const nullCount = previewData.data.length - values.length;
      return { field: f, type: uniqueTypes.length === 1 ? uniqueTypes[0] : 'mixed', unique, nulls: nullCount, sample: values.slice(0, 3).join(', ') };
    });
  }, [previewData]);

  return (
    <ToolPage title="CSV to JSON" description="Convert CSV to JSON with column selection, filtering, sorting, table preview, and schema analysis." icon="??" color="#0891b2">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 12 }}>
        {tabs.map(t => (
          <button key={t.id} className={`pro-seg-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </div>

      {tab === 'convert' && (
        <>
          <div className="pro-toolbar" style={{ marginBottom: 12 }}>
            <div className="pro-toolbar-left" style={{ flexWrap: 'wrap', gap: 8 }}>
              <div className="pro-btn-group">
                {[['', 'Auto'], [',', 'Comma'], [';', 'Semi'], ['\t', 'Tab'], ['|', 'Pipe']].map(([v, l]) => (
                  <button key={l} className={`pro-seg-btn ${options.delimiter === v ? 'active' : ''}`} onClick={() => setOptions({ ...options, delimiter: v })} style={{ fontSize: '0.78rem' }}>{l}</button>
                ))}
              </div>
              {[['header', 'Headers'], ['skipEmpty', 'Skip Empty'], ['dynamicTyping', 'Auto Types'], ['trimHeaders', 'Trim']].map(([key, label]) => (
                <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', cursor: 'pointer' }}>
                  <input type="checkbox" checked={options[key]} onChange={e => setOptions({ ...options, [key]: e.target.checked })} /> {label}
                </label>
              ))}
              <label className="btn-outline btn-sm" style={{ cursor: 'pointer' }}>?? Upload<input type="file" accept=".csv,.tsv,.txt" onChange={handleFile} style={{ display: 'none' }} /></label>
            </div>
            <div className="pro-toolbar-right">
              <select value={outputFormat} onChange={e => setOutputFormat(e.target.value)} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-card)', color: 'var(--text-primary)', fontSize: '0.82rem' }}>
                <option value="array">Array of Objects</option>
                <option value="ndjson">NDJSON (line-delimited)</option>
                <option value="object">Keyed Object</option>
                <option value="columns">Column-oriented</option>
              </select>
              <button className="btn btn-primary btn-sm" onClick={convert}>?? Convert</button>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
            {samples.map(s => (
              <button key={s.label} className="pro-seg-btn" onClick={() => setCsv(s.csv)} style={{ padding: '4px 12px', fontSize: '0.78rem' }}>{s.label}</button>
            ))}
          </div>

          <div className="split-editor">
            <div className="editor-pane">
              <div className="pane-header"><span>?? CSV Input</span><span className="pane-meta">{csv.split('\n').length} lines</span></div>
              <textarea value={csv} onChange={e => setCsv(e.target.value)} placeholder="Paste CSV data here..." className="code-textarea mono" spellCheck={false} />
            </div>
            <div className="editor-pane">
              <div className="pane-header">
                <span>?? JSON Output</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  {json && <button className="btn btn-sm btn-primary" onClick={() => copy()}>{copied ? '?' : '??'} Copy</button>}
                  {json && <button className="btn btn-sm btn-outline" onClick={() => download()}>??</button>}
                </div>
              </div>
              <textarea value={json} readOnly placeholder="JSON output will appear here..." className="code-textarea mono" spellCheck={false} />
            </div>
          </div>

          {error && <div className="pro-error" style={{ marginTop: 12 }}><span className="pro-error-icon">??</span><div><strong>Parse Error</strong><p style={{ whiteSpace: 'pre-wrap' }}>{error}</p></div></div>}

          {previewData && (
            <div className="pro-stats-row" style={{ marginTop: 12 }}>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{previewData.filteredRows}</span><span className="pro-stat-key">Rows</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{previewData.fields.length}</span><span className="pro-stat-key">Columns</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{(csv.length / 1024).toFixed(1)}KB</span><span className="pro-stat-key">CSV Size</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{(json.length / 1024).toFixed(1)}KB</span><span className="pro-stat-key">JSON Size</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{json.length > 0 ? ((json.length / csv.length) * 100).toFixed(0) + '%' : '0%'}</span><span className="pro-stat-key">Size Ratio</span></div></div>
            </div>
          )}
        </>
      )}

      {tab === 'preview' && (
        <div style={cardStyle}>
          <div style={cardHeader}><span>?? Table Preview</span>{previewData && <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{previewData.filteredRows} rows x {fields.length} cols</span>}</div>
          {!previewData ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>Convert CSV first to see table preview.</div>
          ) : (
            <div style={{ overflow: 'auto', maxHeight: 500 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
                <thead>
                  <tr style={{ position: 'sticky', top: 0, background: 'var(--bg-card)', borderBottom: '2px solid var(--border)' }}>
                    <th style={{ padding: '8px 12px', textAlign: 'left', minWidth: 40 }}>#</th>
                    {fields.map(f => (
                      <th key={f} style={{ padding: '8px 12px', textAlign: 'left', cursor: 'pointer', whiteSpace: 'nowrap' }} onClick={() => { setSortColumn(f); setSortDir(prev => sortColumn === f && prev === 'asc' ? 'desc' : 'asc'); }}>
                        {f} {sortColumn === f ? (sortDir === 'asc' ? '?' : '?') : ''}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {previewData.data.slice(0, 100).map((row, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '6px 12px', color: 'var(--text-secondary)' }}>{i + 1}</td>
                      {fields.map(f => (
                        <td key={f} style={{ padding: '6px 12px', fontFamily: typeof row[f] === 'number' ? 'monospace' : 'inherit', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {row[f] === null ? <span style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>null</span> : String(row[f])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {previewData.data.length > 100 && <div style={{ padding: 12, textAlign: 'center', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Showing first 100 of {previewData.data.length} rows</div>}
            </div>
          )}
        </div>
      )}

      {tab === 'transform' && (
        <>
          {!previewData || fields.length === 0 ? (
            <div style={{ ...cardStyle, padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>Convert CSV first to configure transforms.</div>
          ) : (
            <>
              <div style={cardStyle}>
                <div style={cardHeader}><span>?? Select Columns</span><span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{selectedColumns.length || 'All'} selected</span></div>
                <div style={{ padding: 16, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <button className="btn-outline btn-sm" onClick={() => setSelectedColumns([])}>All</button>
                  {fields.map(f => (
                    <button key={f} className={`pro-seg-btn ${selectedColumns.includes(f) ? 'active' : ''}`} onClick={() => setSelectedColumns(prev => prev.includes(f) ? prev.filter(x => x !== f) : [...prev, f])} style={{ fontSize: '0.82rem' }}>{f}</button>
                  ))}
                </div>
              </div>
              <div style={cardStyle}>
                <div style={cardHeader}><span>?? Filter</span></div>
                <div style={{ padding: 16, display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 12 }}>
                  <select value={filterColumn} onChange={e => setFilterColumn(e.target.value)} style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-primary)' }}>
                    <option value="">No filter</option>
                    {fields.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                  <input value={filterValue} onChange={e => setFilterValue(e.target.value)} placeholder="Filter value (contains)..." className="code-textarea" style={{ height: 38, padding: '8px 12px' }} />
                </div>
              </div>
              <div style={cardStyle}>
                <div style={cardHeader}><span>?? Sort</span></div>
                <div style={{ padding: 16, display: 'flex', gap: 12, alignItems: 'center' }}>
                  <select value={sortColumn} onChange={e => setSortColumn(e.target.value)} style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-primary)', flex: 1 }}>
                    <option value="">No sort</option>
                    {fields.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                  <div className="pro-btn-group">
                    <button className={`pro-seg-btn ${sortDir === 'asc' ? 'active' : ''}`} onClick={() => setSortDir('asc')}>? Asc</button>
                    <button className={`pro-seg-btn ${sortDir === 'desc' ? 'active' : ''}`} onClick={() => setSortDir('desc')}>? Desc</button>
                  </div>
                </div>
              </div>
              <button className="btn btn-primary" style={{ width: '100%' }} onClick={convert}>?? Re-convert with Transforms</button>
            </>
          )}
        </>
      )}

      {tab === 'schema' && (
        <div style={cardStyle}>
          <div style={cardHeader}><span>?? Data Schema</span></div>
          {schema.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>Convert CSV first to see schema.</div>
          ) : (
            <div style={{ padding: 0 }}>
              {schema.map((s, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 80px 60px 60px 1fr', gap: 12, padding: '10px 20px', borderBottom: '1px solid var(--border)', alignItems: 'center', fontSize: '0.85rem' }}>
                  <span style={{ fontWeight: 600, fontFamily: 'monospace' }}>{s.field}</span>
                  <span style={{ padding: '2px 8px', borderRadius: 8, background: s.type === 'number' ? 'rgba(217,119,6,0.1)' : s.type === 'string' ? 'rgba(37,99,235,0.1)' : 'rgba(124,58,237,0.1)', color: s.type === 'number' ? '#d97706' : s.type === 'string' ? '#2563eb' : '#7c3aed', fontSize: '0.75rem', textAlign: 'center' }}>{s.type}</span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{s.unique} unique</span>
                  <span style={{ fontSize: '0.78rem', color: s.nulls > 0 ? '#ef4444' : 'var(--text-secondary)' }}>{s.nulls} null</span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.sample}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'history' && (
        <div style={cardStyle}>
          <div style={cardHeader}>
            <span>?? History ({history.length})</span>
            {history.length > 0 && <button className="btn-outline btn-sm" onClick={() => { setHistory([]); localStorage.removeItem('csv2j_history'); }}>??? Clear</button>}
          </div>
          {history.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>No conversions yet.</div>
          ) : (
            <div style={{ maxHeight: 400, overflowY: 'auto' }}>
              {history.map((h, i) => (
                <div key={i} style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem' }}>
                    <span>{h.rows} rows, {h.cols} cols ({h.format})</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{new Date(h.time).toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </ToolPage>
  );
};

export default CsvToJson;
