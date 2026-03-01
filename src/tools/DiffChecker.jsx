import React, { useState, useMemo } from 'react';
import { diffLines, diffWords, diffChars } from 'diff';
import ToolPage from '../components/ToolPage';

const DiffChecker = () => {
  const [textA, setTextA] = useState('');
  const [textB, setTextB] = useState('');
  const [mode, setMode] = useState('lines');
  const [showDiff, setShowDiff] = useState(false);

  const diffResult = useMemo(() => {
    if (!showDiff) return [];
    const fn = mode === 'lines' ? diffLines : mode === 'words' ? diffWords : diffChars;
    return fn(textA, textB);
  }, [textA, textB, mode, showDiff]);

  const stats = useMemo(() => {
    let added = 0, removed = 0, unchanged = 0;
    diffResult.forEach((part) => {
      const count = part.count || part.value.length;
      if (part.added) added += count;
      else if (part.removed) removed += count;
      else unchanged += count;
    });
    return { added, removed, unchanged };
  }, [diffResult]);

  const loadSample = () => {
    setTextA(`function greet(name) {
  console.log("Hello, " + name);
  return true;
}

const users = ["Alice", "Bob"];
users.forEach(greet);`);
    setTextB(`function greet(name, greeting = "Hello") {
  console.log(greeting + ", " + name + "!");
  return true;
}

const users = ["Alice", "Bob", "Charlie"];
users.forEach((u) => greet(u));`);
    setShowDiff(true);
  };

  const swap = () => { const tmp = textA; setTextA(textB); setTextB(tmp); };

  return (
    <ToolPage title="Diff Checker" description="Compare two texts and highlight differences line by line, word by word, or character by character." icon="🔍" color="#7c3aed">
      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-toolbar-left">
          <div className="pro-btn-group">
            {[['lines','Lines'],['words','Words'],['chars','Chars']].map(([v,l]) => (
              <button key={v} className={`pro-seg-btn ${mode === v ? 'active' : ''}`} onClick={() => setMode(v)}>{l}</button>
            ))}
          </div>
        </div>
        <div className="pro-toolbar-right">
          <button className="btn btn-primary btn-sm" onClick={() => setShowDiff(true)}>🔍 Compare</button>
          <button className="btn-outline btn-sm" onClick={swap}>🔄 Swap</button>
          <button className="btn-outline btn-sm" onClick={loadSample}>📝 Sample</button>
          <button className="btn-outline btn-sm" onClick={() => { setTextA(''); setTextB(''); setShowDiff(false); }}>🗑️</button>
        </div>
      </div>

      <div className="split-editor">
        <div className="editor-pane">
          <div className="pane-header"><span>📄 Original Text</span><span className="pane-meta">{textA.split('\n').length} lines</span></div>
          <textarea value={textA} onChange={(e) => { setTextA(e.target.value); setShowDiff(false); }} placeholder="Paste the original text here..." className="code-textarea" spellCheck={false} />
        </div>
        <div className="editor-pane">
          <div className="pane-header"><span>📄 Modified Text</span><span className="pane-meta">{textB.split('\n').length} lines</span></div>
          <textarea value={textB} onChange={(e) => { setTextB(e.target.value); setShowDiff(false); }} placeholder="Paste the modified text here..." className="code-textarea" spellCheck={false} />
        </div>
      </div>

      {showDiff && diffResult.length > 0 && (
        <>
          <div className="pro-stats-row" style={{ marginTop: 16 }}>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">✅</span><div><span className="pro-stat-val">{stats.unchanged}</span><span className="pro-stat-key">Unchanged</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">➕</span><div><span className="pro-stat-val" style={{ color: '#16a34a' }}>{stats.added}</span><span className="pro-stat-key">Added</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">➖</span><div><span className="pro-stat-val" style={{ color: '#dc2626' }}>{stats.removed}</span><span className="pro-stat-key">Removed</span></div></div>
          </div>
          <div className="pro-panel" style={{ marginTop: 12 }}>
            <div className="pro-panel-header"><h3>📊 Diff Result</h3></div>
            <div style={{ padding: '0' }}>
              <pre className="diff-pre" style={{ margin: 0, padding: '16px 20px' }}>
                {diffResult.map((part, i) => (
                  <span key={i} className={part.added ? 'diff-added' : part.removed ? 'diff-removed' : 'diff-unchanged'}>
                    {part.value}
                  </span>
                ))}
              </pre>
            </div>
          </div>
        </>
      )}
    </ToolPage>
  );
};

export default DiffChecker;
