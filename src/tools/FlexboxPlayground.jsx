import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const FlexboxPlayground = () => {
  const [container, setContainer] = useState({
    flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'stretch', flexWrap: 'nowrap', gap: 10, padding: 16,
  });
  const [items, setItems] = useState([
    { id: 1, flexGrow: 0, flexShrink: 1, flexBasis: 'auto', alignSelf: 'auto', order: 0 },
    { id: 2, flexGrow: 0, flexShrink: 1, flexBasis: 'auto', alignSelf: 'auto', order: 0 },
    { id: 3, flexGrow: 0, flexShrink: 1, flexBasis: 'auto', alignSelf: 'auto', order: 0 },
  ]);
  const [activeItem, setActiveItem] = useState(null);
  const [copied, setCopied] = useState('');

  const addItem = () => setItems(i => [...i, { id: Date.now(), flexGrow: 0, flexShrink: 1, flexBasis: 'auto', alignSelf: 'auto', order: 0 }]);
  const removeItem = (id) => items.length > 1 && setItems(i => i.filter(x => x.id !== id));

  const updateItem = (id, field, value) => setItems(i => i.map(x => x.id === id ? { ...x, [field]: value } : x));

  const containerCSS = `display: flex;\nflex-direction: ${container.flexDirection};\njustify-content: ${container.justifyContent};\nalign-items: ${container.alignItems};\nflex-wrap: ${container.flexWrap};\ngap: ${container.gap}px;\npadding: ${container.padding}px;`;

  const copy = (text, label) => { navigator.clipboard.writeText(text); setCopied(label); setTimeout(() => setCopied(''), 2000); };

  const containerProps = [
    { key: 'flexDirection', label: '↔️ Direction', options: ['row', 'row-reverse', 'column', 'column-reverse'] },
    { key: 'justifyContent', label: '⬅➡ Justify', options: ['flex-start', 'flex-end', 'center', 'space-between', 'space-around', 'space-evenly'] },
    { key: 'alignItems', label: '⬆⬇ Align', options: ['stretch', 'flex-start', 'flex-end', 'center', 'baseline'] },
    { key: 'flexWrap', label: '🔄 Wrap', options: ['nowrap', 'wrap', 'wrap-reverse'] },
  ];

  const presets = [
    { name: 'Center', vals: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', flexWrap: 'nowrap' } },
    { name: 'Space Between', vals: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap' } },
    { name: 'Column Center', vals: { flexDirection: 'column', justifyContent: 'center', alignItems: 'center', flexWrap: 'nowrap' } },
    { name: 'Wrap Grid', vals: { flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'stretch', flexWrap: 'wrap' } },
    { name: 'Sidebar', vals: { flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'stretch', flexWrap: 'nowrap' } },
  ];

  const colors = ['#667eea', '#764ba2', '#f093fb', '#0891b2', '#059669', '#d97706', '#ef4444', '#8b5cf6', '#ec4899'];

  return (
    <ToolPage title="Flexbox Playground" description="Visualize and learn CSS Flexbox with interactive controls for container and child properties." icon="📦" color="#0891b2">
      <div style={{
        display: 'flex', flexDirection: container.flexDirection, justifyContent: container.justifyContent,
        alignItems: container.alignItems, flexWrap: container.flexWrap, gap: container.gap, padding: container.padding,
        minHeight: 250, borderRadius: 16, border: '2px dashed var(--border-color)', marginBottom: 16, background: 'var(--bg-primary)',
      }}>
        {items.map((item, i) => (
          <div key={item.id} onClick={() => setActiveItem(activeItem === item.id ? null : item.id)} style={{
            flexGrow: item.flexGrow, flexShrink: item.flexShrink, flexBasis: item.flexBasis === 'auto' ? 'auto' : item.flexBasis + 'px',
            alignSelf: item.alignSelf, order: item.order,
            minWidth: 60, minHeight: 60, padding: 12, borderRadius: 10,
            background: colors[i % colors.length], color: '#fff', fontWeight: 700, fontSize: '0.9rem',
            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
            border: activeItem === item.id ? '3px solid #fff' : '3px solid transparent',
            boxShadow: activeItem === item.id ? '0 0 0 2px var(--accent-primary)' : 'none',
            transition: 'all 0.15s',
          }}>
            {i + 1}
          </div>
        ))}
      </div>

      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-toolbar-left" style={{ gap: 6 }}>
          {presets.map(p => (
            <button key={p.name} className="pro-seg-btn" onClick={() => setContainer(c => ({ ...c, ...p.vals }))} style={{ padding: '6px 12px', fontSize: '0.82rem' }}>{p.name}</button>
          ))}
        </div>
        <div className="pro-toolbar-right">
          <button className="btn-outline btn-sm" onClick={addItem}>➕ Item</button>
          <button className="btn btn-primary btn-sm" onClick={() => copy(containerCSS, 'css')}>{copied === 'css' ? '✅' : '📋'} CSS</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: activeItem ? '1fr 1fr' : '1fr', gap: 16, marginBottom: 16 }}>
        <div className="pro-panel">
          <div className="pro-panel-header"><span>📦 Container Properties</span></div>
          <div style={{ padding: 16 }}>
            {containerProps.map(p => (
              <div key={p.key} style={{ marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>{p.label}</label>
                <div className="pro-btn-group" style={{ flexWrap: 'wrap' }}>
                  {p.options.map(o => (
                    <button key={o} className={`pro-seg-btn ${container[p.key] === o ? 'active' : ''}`} onClick={() => setContainer(c => ({ ...c, [p.key]: o }))} style={{ padding: '5px 10px', fontSize: '0.78rem' }}>{o}</button>
                  ))}
                </div>
              </div>
            ))}
            <div className="pw-slider-section">
              <div className="pw-slider-header"><span className="pw-slider-label">📏 Gap</span><span className="pw-slider-value">{container.gap}px</span></div>
              <input type="range" min={0} max={40} value={container.gap} onChange={e => setContainer(c => ({ ...c, gap: +e.target.value }))} className="pw-range" />
            </div>
            <div className="pw-slider-section" style={{ marginTop: 8 }}>
              <div className="pw-slider-header"><span className="pw-slider-label">📐 Padding</span><span className="pw-slider-value">{container.padding}px</span></div>
              <input type="range" min={0} max={40} value={container.padding} onChange={e => setContainer(c => ({ ...c, padding: +e.target.value }))} className="pw-range" />
            </div>
          </div>
        </div>

        {activeItem && (
          <div className="pro-panel">
            <div className="pro-panel-header">
              <span>🎯 Item {items.findIndex(i => i.id === activeItem) + 1} Properties</span>
              <button className="btn-outline btn-sm" onClick={() => removeItem(activeItem)}>🗑️ Remove</button>
            </div>
            <div style={{ padding: 16 }}>
              {[
                { key: 'flexGrow', label: '📈 Flex Grow', min: 0, max: 5 },
                { key: 'flexShrink', label: '📉 Flex Shrink', min: 0, max: 5 },
                { key: 'order', label: '🔢 Order', min: -5, max: 5 },
              ].map(s => (
                <div key={s.key} className="pw-slider-section" style={{ marginBottom: 12 }}>
                  <div className="pw-slider-header"><span className="pw-slider-label">{s.label}</span><span className="pw-slider-value">{items.find(i => i.id === activeItem)?.[s.key]}</span></div>
                  <input type="range" min={s.min} max={s.max} value={items.find(i => i.id === activeItem)?.[s.key] || 0} onChange={e => updateItem(activeItem, s.key, +e.target.value)} className="pw-range" />
                </div>
              ))}
              <div style={{ marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>🎯 Align Self</label>
                <div className="pro-btn-group" style={{ flexWrap: 'wrap' }}>
                  {['auto', 'flex-start', 'flex-end', 'center', 'stretch'].map(o => (
                    <button key={o} className={`pro-seg-btn ${items.find(i => i.id === activeItem)?.alignSelf === o ? 'active' : ''}`} onClick={() => updateItem(activeItem, 'alignSelf', o)} style={{ padding: '5px 10px', fontSize: '0.78rem' }}>{o}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="pro-panel">
        <div className="pro-panel-header"><span>📝 CSS Code</span><button className="btn btn-sm btn-primary" onClick={() => copy(containerCSS, 'css2')}>{copied === 'css2' ? '✅' : '📋'} Copy</button></div>
        <div style={{ padding: 16 }}>
          <pre className="mono" style={{ background: 'var(--bg-primary)', padding: 16, borderRadius: 10, fontSize: '0.88rem', whiteSpace: 'pre-wrap', border: '1px solid var(--border-color)' }}>{containerCSS}</pre>
        </div>
      </div>
    </ToolPage>
  );
};

export default FlexboxPlayground;
