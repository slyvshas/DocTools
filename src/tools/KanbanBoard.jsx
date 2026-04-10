import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const KanbanBoard = () => {
  const [columns, setColumns] = useState([
    { id: 'todo', title: '📋 To Do', color: '#6366f1', cards: [{ id: 1, text: 'Research project requirements', label: 'planning', priority: 'high' }, { id: 2, text: 'Design wireframes', label: 'design', priority: 'medium' }] },
    { id: 'progress', title: '🔨 In Progress', color: '#f59e0b', cards: [{ id: 3, text: 'Build authentication module', label: 'dev', priority: 'high' }] },
    { id: 'review', title: '👀 Review', color: '#8b5cf6', cards: [] },
    { id: 'done', title: '✅ Done', color: '#10b981', cards: [{ id: 4, text: 'Setup development environment', label: 'dev', priority: 'low' }] },
  ]);
  const [dragCard, setDragCard] = useState(null);
  const [dragCol, setDragCol] = useState(null);
  const [newCardText, setNewCardText] = useState('');
  const [addingTo, setAddingTo] = useState(null);
  const [editingCard, setEditingCard] = useState(null);
  const [nextId, setNextId] = useState(5);

  const labels = { planning: '#3b82f6', design: '#ec4899', dev: '#10b981', bug: '#ef4444', feature: '#8b5cf6', docs: '#06b6d4' };

  const addCard = (colId) => {
    if (!newCardText.trim()) return;
    setColumns(cols => cols.map(c => c.id === colId ? { ...c, cards: [...c.cards, { id: nextId, text: newCardText, label: 'planning', priority: 'medium' }] } : c));
    setNextId(n => n + 1);
    setNewCardText('');
    setAddingTo(null);
  };

  const removeCard = (colId, cardId) => setColumns(cols => cols.map(c => c.id === colId ? { ...c, cards: c.cards.filter(x => x.id !== cardId) } : c));

  const moveCard = (fromCol, cardId, toCol) => {
    if (fromCol === toCol) return;
    let card;
    setColumns(cols => {
      const newCols = cols.map(c => {
        if (c.id === fromCol) {
          card = c.cards.find(x => x.id === cardId);
          return { ...c, cards: c.cards.filter(x => x.id !== cardId) };
        }
        return c;
      });
      return newCols.map(c => c.id === toCol && card ? { ...c, cards: [...c.cards, card] } : c);
    });
  };

  const updateCardPriority = (colId, cardId, priority) => {
    setColumns(cols => cols.map(c => c.id === colId ? { ...c, cards: c.cards.map(x => x.id === cardId ? { ...x, priority } : x) } : c));
  };

  const updateCardLabel = (colId, cardId, label) => {
    setColumns(cols => cols.map(c => c.id === colId ? { ...c, cards: c.cards.map(x => x.id === cardId ? { ...x, label } : x) } : c));
  };

  const totalCards = columns.reduce((s, c) => s + c.cards.length, 0);
  const doneCards = columns.find(c => c.id === 'done')?.cards.length || 0;
  const priorityColors = { high: '#ef4444', medium: '#f59e0b', low: '#10b981' };

  return (
    <ToolPage title="Kanban Board" description="Organize tasks with a drag-and-drop Kanban board featuring labels, priorities, and columns." icon="📌" color="#6366f1">
      <div className="pro-stats-row" style={{ marginBottom: 16 }}>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">📋</span><div><span className="pro-stat-val">{totalCards}</span><span className="pro-stat-key">Total</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">✅</span><div><span className="pro-stat-val">{doneCards}</span><span className="pro-stat-key">Done</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">📊</span><div><span className="pro-stat-val">{totalCards > 0 ? Math.round((doneCards / totalCards) * 100) : 0}%</span><span className="pro-stat-key">Progress</span></div></div>
        {totalCards > 0 && (
          <div className="pro-stat-chip"><span className="pro-stat-emoji">🔥</span><div><span className="pro-stat-val">{columns.reduce((s, c) => s + c.cards.filter(x => x.priority === 'high').length, 0)}</span><span className="pro-stat-key">High Priority</span></div></div>
        )}
      </div>

      {totalCards > 0 && (
        <div className="pro-progress" style={{ marginBottom: 16 }}>
          <div className="pro-progress-bar" style={{ width: `${totalCards > 0 ? (doneCards / totalCards) * 100 : 0}%` }} />
        </div>
      )}

      <div className="responsive-grid-kanban" style={{ display: 'grid', gridTemplateColumns: `repeat(${columns.length}, minmax(220px, 1fr))`, gap: 12, overflowX: 'auto', paddingBottom: 8 }}>
        {columns.map(col => (
          <div key={col.id}
            onDragOver={e => e.preventDefault()}
            onDrop={() => { if (dragCard && dragCol !== col.id) { moveCard(dragCol, dragCard, col.id); setDragCard(null); setDragCol(null); } }}
            style={{ background: 'var(--bg-primary)', borderRadius: 12, border: '2px solid var(--border-color)', minHeight: 300 }}
          >
            <div style={{ padding: '12px 16px', borderBottom: '2px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>{col.title}</span>
              <span style={{ background: col.color + '20', color: col.color, fontWeight: 700, fontSize: '0.78rem', padding: '2px 8px', borderRadius: 8 }}>{col.cards.length}</span>
            </div>

            <div style={{ padding: 8, display: 'flex', flexDirection: 'column', gap: 6, minHeight: 100 }}>
              {col.cards.map(card => (
                <div key={card.id}
                  draggable
                  onDragStart={() => { setDragCard(card.id); setDragCol(col.id); }}
                  style={{ background: 'var(--bg-secondary)', borderRadius: 10, padding: 12, border: '1px solid var(--border-color)', cursor: 'grab', transition: 'box-shadow 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'}
                  onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
                >
                  <div style={{ display: 'flex', gap: 6, marginBottom: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.68rem', padding: '2px 6px', borderRadius: 4, background: (labels[card.label] || '#888') + '20', color: labels[card.label] || '#888', fontWeight: 600 }}>{card.label}</span>
                    <span style={{ fontSize: '0.68rem', padding: '2px 6px', borderRadius: 4, background: priorityColors[card.priority] + '20', color: priorityColors[card.priority], fontWeight: 600 }}>{card.priority}</span>
                  </div>
                  <p style={{ fontSize: '0.85rem', margin: 0, lineHeight: 1.4, fontWeight: 500 }}>{card.text}</p>
                  <div style={{ display: 'flex', gap: 4, marginTop: 8 }}>
                    <select value={card.priority} onChange={e => updateCardPriority(col.id, card.id, e.target.value)} style={{ fontSize: '0.7rem', padding: '2px 4px', borderRadius: 4, border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)', cursor: 'pointer' }}>
                      {Object.keys(priorityColors).map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                    <select value={card.label} onChange={e => updateCardLabel(col.id, card.id, e.target.value)} style={{ fontSize: '0.7rem', padding: '2px 4px', borderRadius: 4, border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)', cursor: 'pointer' }}>
                      {Object.keys(labels).map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                    <button onClick={() => removeCard(col.id, card.id)} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>✕</button>
                  </div>
                </div>
              ))}

              {addingTo === col.id ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <input value={newCardText} onChange={e => setNewCardText(e.target.value)} onKeyDown={e => e.key === 'Enter' && addCard(col.id)} placeholder="Card title..." className="code-textarea" style={{ height: 36, padding: '6px 10px', fontSize: '0.85rem' }} autoFocus />
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button className="btn btn-primary btn-sm" onClick={() => addCard(col.id)}>Add</button>
                    <button className="btn-outline btn-sm" onClick={() => { setAddingTo(null); setNewCardText(''); }}>Cancel</button>
                  </div>
                </div>
              ) : (
                <button onClick={() => setAddingTo(col.id)} style={{ background: 'none', border: '2px dashed var(--border-color)', borderRadius: 8, padding: '8px 12px', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '0.82rem', fontWeight: 600 }}>
                  ➕ Add Card
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </ToolPage>
  );
};

export default KanbanBoard;
