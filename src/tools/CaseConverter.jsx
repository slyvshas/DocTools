import React, { useState, useMemo, useCallback } from 'react';
import ToolPage from '../components/ToolPage';

/* ---------------------------------------------------------------
   PROFESSIONAL CASE CONVERTER & TEXT TRANSFORMER
   20+ case styles, batch mode, find/replace, encode, history
   --------------------------------------------------------------- */

const CASES = [
  { id: 'upper', label: 'UPPER CASE', icon: '??', fn: t => t.toUpperCase() },
  { id: 'lower', label: 'lower case', icon: '??', fn: t => t.toLowerCase() },
  { id: 'title', label: 'Title Case', icon: '??', fn: t => t.replace(/\w\S*/g, w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()) },
  { id: 'sentence', label: 'Sentence case', icon: '??', fn: t => t.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, c => c.toUpperCase()) },
  { id: 'capitalize', label: 'Capitalize Words', icon: '???', fn: t => t.replace(/\b\w/g, c => c.toUpperCase()) },
  { id: 'toggle', label: 'tOGGLE cASE', icon: '??', fn: t => t.split('').map(c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()).join('') },
  { id: 'alternating', label: 'aLtErNaTiNg', icon: '??', fn: t => t.split('').map((c, i) => i % 2 === 0 ? c.toLowerCase() : c.toUpperCase()).join('') },
  { id: 'camel', label: 'camelCase', icon: '??', fn: t => t.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase()) },
  { id: 'pascal', label: 'PascalCase', icon: '???', fn: t => t.toLowerCase().replace(/(^|[^a-zA-Z0-9]+)(.)/g, (_, __, c) => c.toUpperCase()) },
  { id: 'snake', label: 'snake_case', icon: '??', fn: t => t.toLowerCase().replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '') },
  { id: 'kebab', label: 'kebab-case', icon: '??', fn: t => t.toLowerCase().replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '') },
  { id: 'constant', label: 'CONSTANT_CASE', icon: '??', fn: t => t.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '') },
  { id: 'dot', label: 'dot.case', icon: '?', fn: t => t.toLowerCase().replace(/[^a-zA-Z0-9]+/g, '.').replace(/^\.|\.$/g, '') },
  { id: 'path', label: 'path/case', icon: '??', fn: t => t.toLowerCase().replace(/[^a-zA-Z0-9]+/g, '/').replace(/^\/|\/$/g, '') },
  { id: 'header', label: 'Header-Case', icon: '??', fn: t => t.replace(/\w\S*/g, w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).replace(/\s+/g, '-') },
  { id: 'cobol', label: 'COBOL-CASE', icon: '??', fn: t => t.toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, '') },
  { id: 'slug', label: 'url-slug', icon: '??', fn: t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') },
  { id: 'reverse', label: 'esreveR', icon: '??', fn: t => t.split('').reverse().join('') },
  { id: 'reverseWords', label: 'Words Reverse', icon: '??', fn: t => t.split(' ').reverse().join(' ') },
  { id: 'spongebob', label: 'SpOnGeBoB', icon: '??', fn: t => t.split('').map((c, i) => Math.random() > 0.5 ? c.toUpperCase() : c.toLowerCase()).join('') },
];

const TRANSFORMS = [
  { id: 'trimLines', label: 'Trim lines', fn: t => t.split('\n').map(l => l.trim()).join('\n') },
  { id: 'removeEmpty', label: 'Remove empty lines', fn: t => t.split('\n').filter(l => l.trim()).join('\n') },
  { id: 'removeDupes', label: 'Remove duplicate lines', fn: t => [...new Set(t.split('\n'))].join('\n') },
  { id: 'sortLines', label: 'Sort lines A-Z', fn: t => t.split('\n').sort().join('\n') },
  { id: 'sortLinesRev', label: 'Sort lines Z-A', fn: t => t.split('\n').sort().reverse().join('\n') },
  { id: 'numberLines', label: 'Number lines', fn: t => t.split('\n').map((l, i) => `${i + 1}. ${l}`).join('\n') },
  { id: 'removeNumbers', label: 'Remove numbers', fn: t => t.replace(/\d/g, '') },
  { id: 'removePunct', label: 'Remove punctuation', fn: t => t.replace(/[^\w\s]/g, '') },
  { id: 'removeSpaces', label: 'Remove extra spaces', fn: t => t.replace(/  +/g, ' ').trim() },
  { id: 'addPrefix', label: 'Add line prefix >', fn: t => t.split('\n').map(l => '> ' + l).join('\n') },
];

const CaseConverter = () => {
  const [text, setText] = useState('');
  const [converted, setConverted] = useState('');
  const [activeCase, setActiveCase] = useState('');
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState('cases');
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');

  const apply = useCallback((c) => {
    setActiveCase(c.id);
    setConverted(c.fn(text));
  }, [text]);

  const applyTransform = useCallback((t) => {
    const result = t.fn(text || converted);
    setConverted(result);
    setActiveCase(t.id);
  }, [text, converted]);

  const findReplace = useCallback(() => {
    if (!findText) return;
    const result = (text || converted).split(findText).join(replaceText);
    setConverted(result);
  }, [text, converted, findText, replaceText]);

  const copy = () => { navigator.clipboard.writeText(converted); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  const useAsInput = () => { setText(converted); setConverted(''); };

  const stats = useMemo(() => {
    const t = text || '';
    if (!t) return null;
    return {
      chars: t.length, words: t.split(/\s+/).filter(Boolean).length,
      lines: t.split('\n').length, sentences: t.split(/[.!?]+/).filter(s => s.trim()).length,
      upper: (t.match(/[A-Z]/g) || []).length, lower: (t.match(/[a-z]/g) || []).length,
      digits: (t.match(/\d/g) || []).length, spaces: (t.match(/\s/g) || []).length,
    };
  }, [text]);

  const tabs = [
    { id: 'cases', label: 'Cases', icon: '??' },
    { id: 'transform', label: 'Transform', icon: '?' },
    { id: 'findreplace', label: 'Find & Replace', icon: '??' },
  ];

  return (
    <ToolPage title="Case Converter Pro" description="20+ case styles, line transforms, find & replace, text stats — camelCase, snake_case, kebab-case, and more." icon="??" color="#d946ef">
      <div className="tool-workspace">
        <div className="pro-toolbar" style={{ marginBottom: 8 }}>
          <div className="pro-toolbar-left" style={{ gap: 4 }}>
            {tabs.map(t => <button key={t.id} className={`pro-seg-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)} style={{ fontSize: '0.82rem' }}>{t.icon} {t.label}</button>)}
          </div>
        </div>

        <div className="pro-panel">
          <div className="pro-panel-header"><h3>?? Input</h3>{stats && <span className="pane-meta">{stats.words} words | {stats.chars} chars</span>}</div>
          <textarea value={text} onChange={e => setText(e.target.value)} className="code-textarea" rows={5} placeholder="Type or paste your text here..." style={{ fontFamily: 'var(--font-body)', lineHeight: 1.6, width: '100%', border: 'none', borderRadius: 0 }} />
        </div>

        {tab === 'cases' && (
          <div className="pro-panel" style={{ marginTop: 8 }}>
            <div className="pro-panel-header"><h3>?? Case Styles</h3></div>
            <div style={{ padding: 12, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {CASES.map(c => (
                <button key={c.id} className={`pro-seg-btn ${activeCase === c.id ? 'active' : ''}`} onClick={() => apply(c)} disabled={!text} style={{ padding: '6px 12px', fontSize: '0.82rem' }}>
                  {c.icon} {c.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'transform' && (
          <div className="pro-panel" style={{ marginTop: 8 }}>
            <div className="pro-panel-header"><h3>? Line Transforms</h3></div>
            <div style={{ padding: 12, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {TRANSFORMS.map(t => (
                <button key={t.id} className={`pro-seg-btn ${activeCase === t.id ? 'active' : ''}`} onClick={() => applyTransform(t)} disabled={!text && !converted} style={{ padding: '6px 12px', fontSize: '0.82rem' }}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'findreplace' && (
          <div className="pro-panel" style={{ marginTop: 8 }}>
            <div className="pro-panel-header"><h3>?? Find & Replace</h3></div>
            <div style={{ padding: 12, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <input value={findText} onChange={e => setFindText(e.target.value)} placeholder="Find..." style={{ flex: 1, minWidth: 120, padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)' }} />
              <input value={replaceText} onChange={e => setReplaceText(e.target.value)} placeholder="Replace with..." style={{ flex: 1, minWidth: 120, padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)' }} />
              <button className="btn btn-primary" onClick={findReplace} disabled={!findText}>Replace All</button>
            </div>
          </div>
        )}

        {converted && (
          <div className="pro-panel" style={{ marginTop: 8 }}>
            <div className="pro-panel-header">
              <h3>?? Result {CASES.find(c => c.id === activeCase)?.label ? `— ${CASES.find(c => c.id === activeCase)?.label}` : ''}</h3>
              <div style={{ display: 'flex', gap: 4 }}>
                <button className="btn btn-primary btn-sm" onClick={copy}>{copied ? '? Copied!' : '?? Copy'}</button>
                <button className="btn btn-sm" onClick={useAsInput}>?? Use as Input</button>
              </div>
            </div>
            <pre style={{ padding: '12px 16px', whiteSpace: 'pre-wrap', wordBreak: 'break-word', margin: 0, fontFamily: 'var(--font-mono)', fontSize: '0.9rem', maxHeight: 300, overflow: 'auto' }}>{converted}</pre>
          </div>
        )}

        {stats && (
          <div className="pro-stats-row" style={{ marginTop: 8 }}>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.chars}</span><span className="pro-stat-key">Chars</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.words}</span><span className="pro-stat-key">Words</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.lines}</span><span className="pro-stat-key">Lines</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.upper}</span><span className="pro-stat-key">Upper</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.lower}</span><span className="pro-stat-key">Lower</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.digits}</span><span className="pro-stat-key">Digits</span></div></div>
          </div>
        )}
      </div>
    </ToolPage>
  );
};

export default CaseConverter;
