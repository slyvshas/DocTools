import React, { useState, useMemo, useCallback } from 'react';
import { diffLines, diffWords, diffChars } from 'diff';
import ToolPage from '../components/ToolPage';

const DiffChecker = () => {
  const [textA, setTextA] = useState('');
  const [textB, setTextB] = useState('');
  const [mode, setMode] = useState('lines');
  const [showDiff, setShowDiff] = useState(false);
  const [tab, setTab] = useState('inline');
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState(() => { try { return JSON.parse(localStorage.getItem('diff_history') || '[]'); } catch { return []; } });

  const preA = useMemo(() => {
    let t = textA;
    if (ignoreCase) t = t.toLowerCase();
    if (ignoreWhitespace) t = t.replace(/[ \t]+/g, ' ').replace(/^ +| +$/gm, '');
    return t;
  }, [textA, ignoreCase, ignoreWhitespace]);

  const preB = useMemo(() => {
    let t = textB;
    if (ignoreCase) t = t.toLowerCase();
    if (ignoreWhitespace) t = t.replace(/[ \t]+/g, ' ').replace(/^ +| +$/gm, '');
    return t;
  }, [textB, ignoreCase, ignoreWhitespace]);

  const diffResult = useMemo(() => {
    if (!showDiff || (!preA && !preB)) return [];
    const fn = mode === 'lines' ? diffLines : mode === 'words' ? diffWords : diffChars;
    return fn(preA, preB);
  }, [preA, preB, mode, showDiff]);

  const stats = useMemo(() => {
    let added = 0, removed = 0, unchanged = 0, addedLines = 0, removedLines = 0;
    diffResult.forEach(part => {
      const count = part.count || part.value.length;
      if (part.added) { added += count; addedLines += part.value.split('\n').length - 1; }
      else if (part.removed) { removed += count; removedLines += part.value.split('\n').length - 1; }
      else unchanged += count;
    });
    const total = added + removed + unchanged;
    const similarity = total > 0 ? ((unchanged / total) * 100).toFixed(1) : '100.0';
    return { added, removed, unchanged, addedLines, removedLines, similarity };
  }, [diffResult]);

  const sideBySide = useMemo(() => {
    if (!showDiff || mode !== 'lines') return { left: [], right: [] };
    const left = [], right = [];
    let leftLine = 1, rightLine = 1;
    diffResult.forEach(part => {
      const lines = part.value.split('\n');
      if (lines[lines.length - 1] === '') lines.pop();
      if (part.removed) {
        lines.forEach(l => { left.push({ num: leftLine++, text: l, type: 'removed' }); right.push({ num: '', text: '', type: 'empty' }); });
      } else if (part.added) {
        lines.forEach(l => { left.push({ num: '', text: '', type: 'empty' }); right.push({ num: rightLine++, text: l, type: 'added' }); });
      } else {
        lines.forEach(l => { left.push({ num: leftLine++, text: l, type: 'unchanged' }); right.push({ num: rightLine++, text: l, type: 'unchanged' }); });
      }
    });
    return { left, right };
  }, [diffResult, mode, showDiff]);

  const unifiedPatch = useMemo(() => {
    if (!showDiff || mode !== 'lines') return '';
    const lines = [];
    lines.push('--- a/original');
    lines.push('+++ b/modified');
    let lineA = 1, lineB = 1;
    diffResult.forEach(part => {
      const plines = part.value.split('\n');
      if (plines[plines.length - 1] === '') plines.pop();
      if (part.removed) {
        plines.forEach(l => { lines.push('-' + l); lineA++; });
      } else if (part.added) {
        plines.forEach(l => { lines.push('+' + l); lineB++; });
      } else {
        plines.forEach(l => { lines.push(' ' + l); lineA++; lineB++; });
      }
    });
    return lines.join('\n');
  }, [diffResult, mode, showDiff]);

  const compare = () => {
    setShowDiff(true);
    if (textA.trim() || textB.trim()) {
      const entry = { textA: textA.slice(0, 100), textB: textB.slice(0, 100), mode, time: Date.now() };
      setHistory(prev => { const h = [entry, ...prev].slice(0, 30); localStorage.setItem('diff_history', JSON.stringify(h)); return h; });
    }
  };

  const swap = () => { const tmp = textA; setTextA(textB); setTextB(tmp); setShowDiff(false); };

  const loadSample = (idx) => {
    const samples = [
      {
        a: `function greet(name) {\n  console.log("Hello, " + name);\n  return true;\n}\n\nconst users = ["Alice", "Bob"];\nusers.forEach(greet);`,
        b: `function greet(name, greeting = "Hello") {\n  console.log(greeting + ", " + name + "!");\n  return true;\n}\n\nconst users = ["Alice", "Bob", "Charlie"];\nusers.forEach((u) => greet(u));`
      },
      {
        a: `{\n  "name": "my-app",\n  "version": "1.0.0",\n  "description": "A test app",\n  "main": "index.js",\n  "scripts": {\n    "start": "node index.js",\n    "test": "jest"\n  },\n  "dependencies": {\n    "express": "^4.17.1"\n  }\n}`,
        b: `{\n  "name": "my-app",\n  "version": "2.0.0",\n  "description": "A production app",\n  "main": "src/index.js",\n  "scripts": {\n    "start": "node src/index.js",\n    "test": "jest --coverage",\n    "build": "webpack"\n  },\n  "dependencies": {\n    "express": "^4.18.2",\n    "cors": "^2.8.5"\n  }\n}`
      },
      {
        a: `# My Project\n\nA simple project.\n\n## Installation\n\nnpm install\n\n## Usage\n\nRun the app.`,
        b: `# My Awesome Project\n\nA professional project with great features.\n\n## Installation\n\nnpm install\nnpm run setup\n\n## Usage\n\nRun the app with:\n\n\`\`\`bash\nnpm start\n\`\`\`\n\n## License\n\nMIT`
      },
    ];
    const s = samples[idx] || samples[0];
    setTextA(s.a);
    setTextB(s.b);
    setShowDiff(true);
  };

  const copy = (text) => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  const tabs = [
    { id: 'inline', label: '?? Inline' },
    { id: 'side', label: '?? Side by Side' },
    { id: 'unified', label: '?? Unified Patch' },
    { id: 'stats', label: '?? Statistics' },
    { id: 'history', label: '?? History' },
  ];

  const lineStyle = (type) => ({
    padding: '2px 8px',
    fontFamily: 'monospace',
    fontSize: '0.82rem',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-all',
    background: type === 'added' ? 'rgba(34,197,94,0.12)' : type === 'removed' ? 'rgba(239,68,68,0.12)' : type === 'empty' ? 'var(--bg)' : 'transparent',
    color: type === 'added' ? '#16a34a' : type === 'removed' ? '#dc2626' : 'var(--text-primary)',
    borderLeft: type === 'added' ? '3px solid #16a34a' : type === 'removed' ? '3px solid #dc2626' : '3px solid transparent',
    minHeight: 24,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  });

  const cardStyle = { background: 'var(--bg-card)', borderRadius: 12, border: '1px solid var(--border)', overflow: 'hidden', marginBottom: 16 };
  const cardHeader = { padding: '12px 20px', borderBottom: '1px solid var(--border)', fontWeight: 600, display: 'flex', justifyContent: 'space-between', alignItems: 'center' };

  return (
    <ToolPage title="Diff Checker" description="Compare texts with inline, side-by-side, and unified patch views. Line, word, and character-level diff." icon="??" color="#7c3aed">
      <div className="pro-toolbar" style={{ marginBottom: 12 }}>
        <div className="pro-toolbar-left" style={{ flexWrap: 'wrap', gap: 8 }}>
          <div className="pro-btn-group">
            {[['lines','Lines'],['words','Words'],['chars','Chars']].map(([v,l]) => (
              <button key={v} className={`pro-seg-btn ${mode === v ? 'active' : ''}`} onClick={() => { setMode(v); if (showDiff) setShowDiff(true); }}>{l}</button>
            ))}
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.82rem', cursor: 'pointer' }}>
            <input type="checkbox" checked={ignoreCase} onChange={e => { setIgnoreCase(e.target.checked); setShowDiff(false); }} /> Ignore Case
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.82rem', cursor: 'pointer' }}>
            <input type="checkbox" checked={ignoreWhitespace} onChange={e => { setIgnoreWhitespace(e.target.checked); setShowDiff(false); }} /> Ignore Whitespace
          </label>
        </div>
        <div className="pro-toolbar-right" style={{ flexWrap: 'wrap', gap: 6 }}>
          <button className="btn btn-primary btn-sm" onClick={compare}>?? Compare</button>
          <button className="btn-outline btn-sm" onClick={swap}>?? Swap</button>
          <div className="pro-btn-group">
            {[0,1,2].map(i => (
              <button key={i} className="pro-seg-btn" onClick={() => loadSample(i)} style={{ fontSize: '0.78rem' }}>{['JS', 'JSON', 'MD'][i]}</button>
            ))}
          </div>
          <button className="btn-outline btn-sm" onClick={() => { setTextA(''); setTextB(''); setShowDiff(false); }}>???</button>
        </div>
      </div>

      <div className="split-editor">
        <div className="editor-pane">
          <div className="pane-header"><span>?? Original</span><span className="pane-meta">{textA.split('\n').length} lines | {textA.length} chars</span></div>
          <textarea value={textA} onChange={e => { setTextA(e.target.value); setShowDiff(false); }} placeholder="Paste original text..." className="code-textarea" spellCheck={false} />
        </div>
        <div className="editor-pane">
          <div className="pane-header"><span>?? Modified</span><span className="pane-meta">{textB.split('\n').length} lines | {textB.length} chars</span></div>
          <textarea value={textB} onChange={e => { setTextB(e.target.value); setShowDiff(false); }} placeholder="Paste modified text..." className="code-textarea" spellCheck={false} />
        </div>
      </div>

      {showDiff && diffResult.length > 0 && (
        <>
          <div className="pro-stats-row" style={{ marginTop: 16 }}>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">?</span><div><span className="pro-stat-val">{stats.unchanged}</span><span className="pro-stat-key">Unchanged</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">?</span><div><span className="pro-stat-val" style={{ color: '#16a34a' }}>{stats.added}</span><span className="pro-stat-key">Added</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">?</span><div><span className="pro-stat-val" style={{ color: '#dc2626' }}>{stats.removed}</span><span className="pro-stat-key">Removed</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.similarity}%</span><span className="pro-stat-key">Similarity</span></div></div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 16, marginBottom: 12 }}>
            {tabs.map(t => (
              <button key={t.id} className={`pro-seg-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>{t.label}</button>
            ))}
          </div>

          {tab === 'inline' && (
            <div style={cardStyle}>
              <div style={cardHeader}><span>?? Inline Diff</span></div>
              <pre style={{ margin: 0, padding: '16px 20px', overflow: 'auto', maxHeight: 600 }}>
                {diffResult.map((part, i) => (
                  <span key={i} style={{ background: part.added ? 'rgba(34,197,94,0.15)' : part.removed ? 'rgba(239,68,68,0.15)' : 'transparent', color: part.added ? '#16a34a' : part.removed ? '#dc2626' : 'inherit', textDecoration: part.removed ? 'line-through' : 'none' }}>
                    {part.value}
                  </span>
                ))}
              </pre>
            </div>
          )}

          {tab === 'side' && mode === 'lines' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0, ...cardStyle }}>
              <div style={{ borderRight: '1px solid var(--border)' }}>
                <div style={{ padding: '8px 16px', fontWeight: 600, fontSize: '0.85rem', borderBottom: '1px solid var(--border)', background: 'rgba(239,68,68,0.05)' }}>Original</div>
                <div style={{ maxHeight: 500, overflowY: 'auto' }}>
                  {sideBySide.left.map((l, i) => (
                    <div key={i} style={lineStyle(l.type)}>
                      <span style={{ minWidth: 32, color: 'var(--text-secondary)', fontSize: '0.75rem', textAlign: 'right', opacity: l.num ? 1 : 0 }}>{l.num}</span>
                      <span>{l.type === 'removed' ? '- ' : ''}{l.text}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ padding: '8px 16px', fontWeight: 600, fontSize: '0.85rem', borderBottom: '1px solid var(--border)', background: 'rgba(34,197,94,0.05)' }}>Modified</div>
                <div style={{ maxHeight: 500, overflowY: 'auto' }}>
                  {sideBySide.right.map((l, i) => (
                    <div key={i} style={lineStyle(l.type)}>
                      <span style={{ minWidth: 32, color: 'var(--text-secondary)', fontSize: '0.75rem', textAlign: 'right', opacity: l.num ? 1 : 0 }}>{l.num}</span>
                      <span>{l.type === 'added' ? '+ ' : ''}{l.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'side' && mode !== 'lines' && (
            <div style={{ ...cardStyle, padding: 20, textAlign: 'center', color: 'var(--text-secondary)' }}>
              Side-by-side view is only available in Line mode. Switch to Lines mode to use this view.
            </div>
          )}

          {tab === 'unified' && (
            <div style={cardStyle}>
              <div style={cardHeader}>
                <span>?? Unified Patch</span>
                <button className="btn btn-primary btn-sm" onClick={() => copy(unifiedPatch)}>{copied ? '? Copied!' : '?? Copy'}</button>
              </div>
              <pre style={{ margin: 0, padding: '16px 20px', overflow: 'auto', maxHeight: 600, fontSize: '0.82rem', fontFamily: 'monospace' }}>
                {unifiedPatch.split('\n').map((line, i) => (
                  <div key={i} style={{ padding: '1px 0', background: line.startsWith('+') && !line.startsWith('+++') ? 'rgba(34,197,94,0.12)' : line.startsWith('-') && !line.startsWith('---') ? 'rgba(239,68,68,0.12)' : line.startsWith('@@') ? 'rgba(124,58,237,0.1)' : 'transparent', color: line.startsWith('+') && !line.startsWith('+++') ? '#16a34a' : line.startsWith('-') && !line.startsWith('---') ? '#dc2626' : line.startsWith('@@') ? '#7c3aed' : 'inherit' }}>
                    {line}
                  </div>
                ))}
              </pre>
            </div>
          )}

          {tab === 'stats' && (
            <div style={cardStyle}>
              <div style={cardHeader}><span>?? Detailed Statistics</span></div>
              <div style={{ padding: 20 }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
                  {[
                    { label: 'Original Lines', value: textA.split('\n').length, emoji: '??' },
                    { label: 'Modified Lines', value: textB.split('\n').length, emoji: '??' },
                    { label: 'Original Characters', value: textA.length.toLocaleString(), emoji: '??' },
                    { label: 'Modified Characters', value: textB.length.toLocaleString(), emoji: '??' },
                    { label: 'Added', value: stats.added, emoji: '?', color: '#16a34a' },
                    { label: 'Removed', value: stats.removed, emoji: '?', color: '#dc2626' },
                    { label: 'Unchanged', value: stats.unchanged, emoji: '?' },
                    { label: 'Similarity', value: stats.similarity + '%', emoji: '??' },
                    { label: 'Diff Chunks', value: diffResult.filter(p => p.added || p.removed).length, emoji: '??' },
                    { label: 'Mode', value: mode.charAt(0).toUpperCase() + mode.slice(1), emoji: '??' },
                  ].map((item, i) => (
                    <div key={i} className="pro-stat-chip">
                      <span className="pro-stat-emoji">{item.emoji}</span>
                      <div>
                        <span className="pro-stat-val" style={item.color ? { color: item.color } : {}}>{item.value}</span>
                        <span className="pro-stat-key">{item.label}</span>
                      </div>
                    </div>
                  ))}
                </div>
                {stats.similarity !== '100.0' && (
                  <div style={{ marginTop: 16 }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>Similarity</div>
                    <div style={{ height: 24, borderRadius: 12, background: 'var(--bg)', overflow: 'hidden', position: 'relative' }}>
                      <div style={{ height: '100%', width: stats.similarity + '%', background: parseFloat(stats.similarity) > 80 ? '#16a34a' : parseFloat(stats.similarity) > 50 ? '#d97706' : '#dc2626', borderRadius: 12, transition: 'width 0.3s' }} />
                      <span style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: '0.75rem', fontWeight: 700 }}>{stats.similarity}%</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'history' && (
            <div style={cardStyle}>
              <div style={cardHeader}>
                <span>?? Comparison History ({history.length})</span>
                {history.length > 0 && <button className="btn-outline btn-sm" onClick={() => { setHistory([]); localStorage.removeItem('diff_history'); }}>??? Clear</button>}
              </div>
              {history.length === 0 ? (
                <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>No comparisons yet.</div>
              ) : (
                <div style={{ maxHeight: 400, overflowY: 'auto' }}>
                  {history.map((h, i) => (
                    <div key={i} style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 4 }}>
                        <span style={{ padding: '2px 8px', borderRadius: 8, background: 'rgba(124,58,237,0.1)', color: '#7c3aed' }}>{h.mode} diff</span>
                        <span style={{ color: 'var(--text-secondary)' }}>{new Date(h.time).toLocaleString()}</span>
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        A: {h.textA.slice(0, 60)}... | B: {h.textB.slice(0, 60)}...
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </ToolPage>
  );
};

export default DiffChecker;
