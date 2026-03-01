import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const CssGridGenerator = () => {
  const [cols, setCols] = useState(3);
  const [rows, setRows] = useState(3);
  const [gap, setGap] = useState(10);
  const [colSizes, setColSizes] = useState(['1fr', '1fr', '1fr']);
  const [rowSizes, setRowSizes] = useState(['1fr', '1fr', '1fr']);
  const [cells, setCells] = useState(Array.from({ length: 9 }, (_, i) => ({ id: i })));
  const [copied, setCopied] = useState('');

  const updateColCount = (n) => {
    setCols(n);
    setColSizes(Array.from({ length: n }, (_, i) => colSizes[i] || '1fr'));
    setCells(Array.from({ length: n * rows }, (_, i) => ({ id: i })));
  };
  const updateRowCount = (n) => {
    setRows(n);
    setRowSizes(Array.from({ length: n }, (_, i) => rowSizes[i] || '1fr'));
    setCells(Array.from({ length: cols * n }, (_, i) => ({ id: i })));
  };

  const gridCSS = `display: grid;\ngrid-template-columns: ${colSizes.join(' ')};\ngrid-template-rows: ${rowSizes.join(' ')};\ngap: ${gap}px;`;

  const copy = (text, label) => { navigator.clipboard.writeText(text); setCopied(label); setTimeout(() => setCopied(''), 2000); };

  const presets = [
    { name: 'Holy Grail', cols: 3, rows: 3, colSizes: ['200px', '1fr', '200px'], rowSizes: ['60px', '1fr', '40px'] },
    { name: '12-Col Grid', cols: 12, rows: 1, colSizes: Array(12).fill('1fr'), rowSizes: ['1fr'] },
    { name: 'Card Grid', cols: 3, rows: 2, colSizes: ['1fr', '1fr', '1fr'], rowSizes: ['1fr', '1fr'] },
    { name: 'Sidebar', cols: 2, rows: 1, colSizes: ['250px', '1fr'], rowSizes: ['1fr'] },
    { name: 'Dashboard', cols: 4, rows: 3, colSizes: ['1fr', '1fr', '1fr', '1fr'], rowSizes: ['80px', '1fr', '1fr'] },
  ];

  const applyPreset = (p) => {
    setCols(p.cols);
    setRows(p.rows);
    setColSizes(p.colSizes);
    setRowSizes(p.rowSizes);
    setCells(Array.from({ length: p.cols * p.rows }, (_, i) => ({ id: i })));
  };

  const sizeOptions = ['1fr', '2fr', '3fr', 'auto', '100px', '150px', '200px', '250px', 'minmax(100px, 1fr)'];
  const colors = ['#667eea', '#764ba2', '#f093fb', '#0891b2', '#059669', '#d97706', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16', '#f97316'];

  return (
    <ToolPage title="CSS Grid Generator" description="Build CSS Grid layouts visually with configurable columns, rows, gaps, and size units." icon="🔲" color="#7c3aed">
      <div style={{
        display: 'grid',
        gridTemplateColumns: colSizes.join(' '),
        gridTemplateRows: rowSizes.join(' '),
        gap: gap,
        minHeight: 300,
        padding: 16,
        borderRadius: 16,
        border: '2px dashed var(--border-color)',
        marginBottom: 16,
        background: 'var(--bg-primary)',
      }}>
        {cells.map((_, i) => (
          <div key={i} style={{
            background: colors[i % colors.length] + '30',
            border: `2px solid ${colors[i % colors.length]}`,
            borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: '0.9rem', color: colors[i % colors.length],
            minHeight: 40,
          }}>
            {i + 1}
          </div>
        ))}
      </div>

      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-toolbar-left" style={{ gap: 6 }}>
          {presets.map(p => (
            <button key={p.name} className="pro-seg-btn" onClick={() => applyPreset(p)} style={{ padding: '6px 14px', fontSize: '0.82rem' }}>{p.name}</button>
          ))}
        </div>
        <div className="pro-toolbar-right">
          <button className="btn btn-primary btn-sm" onClick={() => copy(gridCSS, 'css')}>{copied === 'css' ? '✅' : '📋'} CSS</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16, marginBottom: 16 }}>
        <div className="pro-panel">
          <div className="pro-panel-header"><span>📐 Grid Structure</span></div>
          <div style={{ padding: 16 }}>
            <div className="pw-slider-section" style={{ marginBottom: 12 }}>
              <div className="pw-slider-header"><span className="pw-slider-label">📊 Columns</span><span className="pw-slider-value">{cols}</span></div>
              <input type="range" min={1} max={12} value={cols} onChange={e => updateColCount(+e.target.value)} className="pw-range" />
            </div>
            <div className="pw-slider-section" style={{ marginBottom: 12 }}>
              <div className="pw-slider-header"><span className="pw-slider-label">📊 Rows</span><span className="pw-slider-value">{rows}</span></div>
              <input type="range" min={1} max={8} value={rows} onChange={e => updateRowCount(+e.target.value)} className="pw-range" />
            </div>
            <div className="pw-slider-section">
              <div className="pw-slider-header"><span className="pw-slider-label">📏 Gap</span><span className="pw-slider-value">{gap}px</span></div>
              <input type="range" min={0} max={40} value={gap} onChange={e => setGap(+e.target.value)} className="pw-range" />
            </div>
          </div>
        </div>

        <div className="pro-panel">
          <div className="pro-panel-header"><span>↔️ Column Sizes</span></div>
          <div style={{ padding: 12, maxHeight: 250, overflowY: 'auto' }}>
            {colSizes.map((s, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', minWidth: 50 }}>Col {i + 1}</span>
                <select value={s} onChange={e => setColSizes(cs => cs.map((c, j) => j === i ? e.target.value : c))} className="code-textarea" style={{ height: 36, padding: '6px 10px', fontSize: '0.85rem', flex: 1 }}>
                  {sizeOptions.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="pro-panel" style={{ marginBottom: 16 }}>
        <div className="pro-panel-header"><span>↕️ Row Sizes</span></div>
        <div style={{ padding: 12, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {rowSizes.map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Row {i + 1}</span>
              <select value={s} onChange={e => setRowSizes(rs => rs.map((r, j) => j === i ? e.target.value : r))} className="code-textarea" style={{ height: 36, padding: '6px 10px', fontSize: '0.85rem' }}>
                {sizeOptions.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
          ))}
        </div>
      </div>

      <div className="pro-panel">
        <div className="pro-panel-header"><span>📝 CSS Code</span><button className="btn btn-sm btn-primary" onClick={() => copy(gridCSS, 'css2')}>{copied === 'css2' ? '✅' : '📋'} Copy</button></div>
        <div style={{ padding: 16 }}>
          <pre className="mono" style={{ background: 'var(--bg-primary)', padding: 16, borderRadius: 10, fontSize: '0.88rem', whiteSpace: 'pre-wrap', border: '1px solid var(--border-color)' }}>{gridCSS}</pre>
        </div>
      </div>
    </ToolPage>
  );
};

export default CssGridGenerator;
