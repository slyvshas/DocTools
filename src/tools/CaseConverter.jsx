import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const CaseConverter = () => {
  const [text, setText] = useState('');
  const [converted, setConverted] = useState('');
  const [activeCase, setActiveCase] = useState('');
  const [copied, setCopied] = useState(false);

  const cases = [
    { id: 'upper', label: 'UPPER CASE', fn: t => t.toUpperCase() },
    { id: 'lower', label: 'lower case', fn: t => t.toLowerCase() },
    { id: 'title', label: 'Title Case', fn: t => t.replace(/\w\S*/g, w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()) },
    { id: 'sentence', label: 'Sentence case', fn: t => t.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, c => c.toUpperCase()) },
    { id: 'capitalize', label: 'Capitalize Each Word', fn: t => t.replace(/\b\w/g, c => c.toUpperCase()) },
    { id: 'toggle', label: 'tOGGLE cASE', fn: t => t.split('').map(c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()).join('') },
    { id: 'alternating', label: 'aLtErNaTiNg', fn: t => t.split('').map((c, i) => i % 2 === 0 ? c.toLowerCase() : c.toUpperCase()).join('') },
    { id: 'camel', label: 'camelCase', fn: t => t.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase()) },
    { id: 'pascal', label: 'PascalCase', fn: t => t.toLowerCase().replace(/(^|[^a-zA-Z0-9]+)(.)/g, (_, __, c) => c.toUpperCase()) },
    { id: 'snake', label: 'snake_case', fn: t => t.toLowerCase().replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '') },
    { id: 'kebab', label: 'kebab-case', fn: t => t.toLowerCase().replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '') },
    { id: 'constant', label: 'CONSTANT_CASE', fn: t => t.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '') },
    { id: 'dot', label: 'dot.case', fn: t => t.toLowerCase().replace(/[^a-zA-Z0-9]+/g, '.').replace(/^\.|\.$/g, '') },
    { id: 'reverse', label: 'esreveR', fn: t => t.split('').reverse().join('') },
    { id: 'slug', label: 'url-slug', fn: t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') },
  ];

  const apply = (c) => {
    setActiveCase(c.id);
    setConverted(c.fn(text));
  };

  const copy = () => { navigator.clipboard.writeText(converted); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  const stats = text ? {
    chars: text.length, words: text.split(/\s+/).filter(Boolean).length,
    lines: text.split('\n').length, sentences: text.split(/[.!?]+/).filter(s => s.trim()).length
  } : null;

  return (
    <ToolPage title="Case Converter" description="Convert text between 15+ case styles: UPPER, lower, Title, camelCase, snake_case, kebab-case, and more." icon="🔠" color="#d946ef">
      <div className="pro-panel">
        <div className="pro-panel-header">
          <h3>Input Text</h3>
          {stats && <span className="pro-panel-count">{stats.words} words · {stats.chars} chars</span>}
        </div>
        <div style={{ padding: '12px 20px' }}>
          <textarea value={text} onChange={e => setText(e.target.value)} className="code-textarea" rows={5} placeholder="Type or paste your text here..." style={{ fontFamily: 'var(--font-body)', lineHeight: 1.6, width: '100%', boxSizing: 'border-box' }} />
        </div>
        {stats && (
          <div className="pro-stats-row" style={{ padding: '0 20px 12px' }}>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">📝</span><div><span className="pro-stat-val">{stats.chars}</span><span className="pro-stat-key">Characters</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">📖</span><div><span className="pro-stat-val">{stats.words}</span><span className="pro-stat-key">Words</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">📄</span><div><span className="pro-stat-val">{stats.lines}</span><span className="pro-stat-key">Lines</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">💬</span><div><span className="pro-stat-val">{stats.sentences}</span><span className="pro-stat-key">Sentences</span></div></div>
          </div>
        )}
      </div>

      <div className="pro-panel" style={{ marginTop: 16 }}>
        <div className="pro-panel-header"><h3>Select Case Style</h3></div>
        <div style={{ padding: '12px 20px', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {cases.map(c => (
            <button key={c.id} className={`pro-seg-btn ${activeCase === c.id ? 'active' : ''}`} onClick={() => apply(c)} disabled={!text} style={{ padding: '6px 14px', fontSize: '0.82rem' }}>
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {converted && (
        <div className="pro-panel" style={{ marginTop: 16 }}>
          <div className="pro-panel-header">
            <h3>Result — {cases.find(c => c.id === activeCase)?.label}</h3>
            <div className="pro-panel-actions">
              <button className="btn btn-primary btn-sm" onClick={copy}>{copied ? '✅ Copied!' : '📋 Copy'}</button>
            </div>
          </div>
          <div style={{ padding: '12px 20px' }}>
            <pre className="code-output" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', margin: 0 }}>{converted}</pre>
          </div>
        </div>
      )}
    </ToolPage>
  );
};

export default CaseConverter;
