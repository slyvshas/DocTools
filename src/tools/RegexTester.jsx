import React, { useState, useMemo, useCallback } from 'react';
import ToolPage from '../components/ToolPage';

/* ---------------------------------------------------------------
   PROFESSIONAL REGEX TESTER
   Live matching, groups, replace, library, explain, cheatsheet
   --------------------------------------------------------------- */

const LIBRARY = [
  { cat: 'Common', items: [
    { label: 'Email', pattern: '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Z]{2,}', desc: 'Email addresses' },
    { label: 'URL', pattern: 'https?:\\/\\/[^\\s]+', desc: 'HTTP(S) URLs' },
    { label: 'Phone', pattern: '\\+?[\\d\\s()-]{7,15}', desc: 'Phone numbers' },
    { label: 'IPv4', pattern: '\\b\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\b', desc: 'IP addresses' },
    { label: 'Hex Color', pattern: '#[0-9a-fA-F]{3,8}\\b', desc: 'CSS hex colors' },
    { label: 'Date ISO', pattern: '\\d{4}-\\d{2}-\\d{2}', desc: 'YYYY-MM-DD' },
  ]},
  { cat: 'Code', items: [
    { label: 'HTML Tag', pattern: '<\\/?[a-zA-Z][^>]*>', desc: 'HTML/XML tags' },
    { label: 'CSS Class', pattern: '\\.[a-zA-Z_][a-zA-Z0-9_-]*', desc: 'CSS class selectors' },
    { label: 'JS Variable', pattern: '(?:let|const|var)\\s+([a-zA-Z_$][\\w$]*)', desc: 'JS variable declarations' },
    { label: 'Import', pattern: "import\\s+.*?from\\s+['\"]([^'\"]+)['\"]", desc: 'ES module imports' },
    { label: 'Function', pattern: '(?:function\\s+)([a-zA-Z_$][\\w$]*)\\s*\\(', desc: 'Function declarations' },
  ]},
  { cat: 'Data', items: [
    { label: 'UUID', pattern: '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}', desc: 'UUIDs' },
    { label: 'JSON Key', pattern: '"([^"]+)"\\s*:', desc: 'JSON keys' },
    { label: 'Markdown Link', pattern: '\\[([^\\]]+)\\]\\(([^)]+)\\)', desc: 'Markdown links' },
    { label: 'Credit Card', pattern: '\\b\\d{4}[- ]?\\d{4}[- ]?\\d{4}[- ]?\\d{4}\\b', desc: 'CC numbers' },
    { label: 'SSN', pattern: '\\b\\d{3}-\\d{2}-\\d{4}\\b', desc: 'US SSNs' },
  ]},
];

const CHEATSHEET = [
  { cat: 'Anchors', items: ['^: Start', '$: End', '\\\\b: Word boundary'] },
  { cat: 'Quantifiers', items: ['*: 0+', '+: 1+', '?: 0 or 1', '{n}: exactly n', '{n,m}: n to m'] },
  { cat: 'Classes', items: ['.: Any char', '\\\\d: Digit', '\\\\w: Word char', '\\\\s: Whitespace', '[abc]: Set', '[^abc]: Negated'] },
  { cat: 'Groups', items: ['(abc): Capture', '(?:abc): Non-capture', '(?=abc): Lookahead', '(?!abc): Neg lookahead', '(?<=abc): Lookbehind'] },
  { cat: 'Flags', items: ['g: Global', 'i: Case-insensitive', 'm: Multiline', 's: Dotall', 'u: Unicode'] },
];

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const RegexTester = () => {
  const [pattern, setPattern] = useState('');
  const [flags, setFlags] = useState('gi');
  const [testString, setTestString] = useState('');
  const [replaceWith, setReplaceWith] = useState('');
  const [tab, setTab] = useState('test');
  const [error, setError] = useState('');
  const [copiedIdx, setCopiedIdx] = useState(-1);
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('regex_history') || '[]'); } catch { return []; }
  });

  const results = useMemo(() => {
    setError('');
    if (!pattern || !testString) return { matches: [], highlighted: testString, replaced: '' };
    try {
      const regex = new RegExp(pattern, flags);
      const matches = [];

      if (flags.includes('g')) {
        let match;
        while ((match = regex.exec(testString)) !== null) {
          matches.push({ value: match[0], index: match.index, length: match[0].length, groups: match.slice(1), namedGroups: match.groups || {} });
          if (match[0].length === 0) regex.lastIndex++;
        }
      } else {
        const match = regex.exec(testString);
        if (match) matches.push({ value: match[0], index: match.index, length: match[0].length, groups: match.slice(1), namedGroups: match.groups || {} });
      }

      let highlighted = '';
      let lastIdx = 0;
      const colors = ['#fbbf24', '#34d399', '#60a5fa', '#f472b6', '#a78bfa', '#fb923c'];
      const gr = new RegExp(pattern, flags.includes('g') ? flags : flags + 'g');
      let m; let ci = 0;
      while ((m = gr.exec(testString)) !== null) {
        highlighted += escapeHtml(testString.slice(lastIdx, m.index));
        const color = colors[ci % colors.length];
        highlighted += `<mark style="background:${color}33;border-bottom:2px solid ${color};padding:1px 2px;border-radius:2px">${escapeHtml(m[0])}</mark>`;
        lastIdx = m.index + m[0].length;
        if (m[0].length === 0) gr.lastIndex++;
        ci++;
      }
      highlighted += escapeHtml(testString.slice(lastIdx));

      let replaced = '';
      if (replaceWith !== undefined) {
        try { replaced = testString.replace(new RegExp(pattern, flags), replaceWith); } catch { replaced = ''; }
      }

      return { matches, highlighted, replaced };
    } catch (e) { setError(e.message); return { matches: [], highlighted: escapeHtml(testString), replaced: '' }; }
  }, [pattern, flags, testString, replaceWith]);

  const toggleFlag = (f) => setFlags(prev => prev.includes(f) ? prev.replace(f, '') : prev + f);

  const saveToHistory = useCallback(() => {
    if (!pattern) return;
    setHistory(prev => {
      const next = [{ pattern, flags, time: new Date().toLocaleTimeString(), matches: results.matches.length }, ...prev.filter(h => h.pattern !== pattern)].slice(0, 30);
      localStorage.setItem('regex_history', JSON.stringify(next));
      return next;
    });
  }, [pattern, flags, results.matches.length]);

  const loadSample = () => {
    setPattern('[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Z]{2,}');
    setFlags('gi');
    setTestString('Contact us at:\n- support@doctoolkit.com\n- hello@example.org\n- invalid@\n- admin@company.co.uk\n- test.user+tag@gmail.com\nNot an email: @twitter or plain text');
  };

  const copy = (text, idx) => { navigator.clipboard.writeText(text); setCopiedIdx(idx); setTimeout(() => setCopiedIdx(-1), 2000); };

  const tabs = [
    { id: 'test', label: 'Test', icon: '??' },
    { id: 'replace', label: 'Replace', icon: '??' },
    { id: 'library', label: 'Library', icon: '??' },
    { id: 'cheatsheet', label: 'Cheatsheet', icon: '??' },
    { id: 'history', label: 'History', icon: '??' },
  ];

  return (
    <ToolPage title="Regex Tester Pro" description="Real-time regex testing with colorized matches, capture groups, replace, pattern library, and cheatsheet." icon=".*" color="#dc2626">
      <div className="tool-workspace">
        <div className="pro-toolbar" style={{ marginBottom: 8 }}>
          <div className="pro-toolbar-left" style={{ gap: 4 }}>
            {tabs.map(t => <button key={t.id} className={`pro-seg-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)} style={{ fontSize: '0.82rem' }}>{t.icon} {t.label}</button>)}
          </div>
          <div className="pro-toolbar-right">
            <button className="btn-outline btn-sm" onClick={loadSample}>?? Sample</button>
            <button className="btn-outline btn-sm" onClick={saveToHistory}>?? Save</button>
            <button className="btn-outline btn-sm" onClick={() => { setPattern(''); setTestString(''); setFlags('gi'); setReplaceWith(''); }}>???</button>
          </div>
        </div>

        {/* Pattern Input - always visible */}
        <div className="pro-panel">
          <div className="pro-panel-header"><h3>?? Pattern</h3></div>
          <div style={{ padding: '12px 16px' }}>
            <div style={{ display: 'flex', gap: 0, alignItems: 'center', border: '2px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', background: 'var(--surface)' }}>
              <span style={{ padding: '8px 10px', fontFamily: 'var(--font-mono)', fontSize: '1.1rem', color: 'var(--text-muted)', fontWeight: 700, background: 'var(--surface-alt)' }}>/</span>
              <input type="text" value={pattern} onChange={e => setPattern(e.target.value)} placeholder="Enter regex..." style={{ flex: 1, padding: '10px 12px', border: 'none', background: 'transparent', fontFamily: 'var(--font-mono)', fontSize: '1rem', color: 'var(--text)', outline: 'none' }} spellCheck={false} />
              <span style={{ padding: '8px 10px', fontFamily: 'var(--font-mono)', fontSize: '1.1rem', color: 'var(--text-muted)', fontWeight: 700, background: 'var(--surface-alt)' }}>/</span>
              <input type="text" value={flags} onChange={e => setFlags(e.target.value)} style={{ width: 50, padding: '10px 8px', border: 'none', borderLeft: '1px solid var(--border)', background: 'var(--surface-alt)', fontFamily: 'var(--font-mono)', fontSize: '1rem', color: 'var(--primary)', fontWeight: 700, outline: 'none', textAlign: 'center' }} />
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
              {[{ f: 'g', l: 'Global', d: 'Find all matches' }, { f: 'i', l: 'Insensitive', d: 'Case-insensitive' }, { f: 'm', l: 'Multiline', d: '^$ match line start/end' }, { f: 's', l: 'Dotall', d: '. matches newlines' }, { f: 'u', l: 'Unicode', d: 'Unicode support' }].map(({ f, l, d }) => (
                <button key={f} className={`pro-seg-btn ${flags.includes(f) ? 'active' : ''}`} onClick={() => toggleFlag(f)} title={d} style={{ padding: '4px 10px', fontSize: '0.78rem' }}>
                  <code style={{ fontWeight: 700 }}>{f}</code> {l}
                </button>
              ))}
            </div>
          </div>
        </div>

        {error && <div className="pro-error" style={{ marginTop: 8 }}><span className="pro-error-icon">?</span><div><strong>Regex Error</strong><p>{error}</p></div></div>}

        {/* TEST TAB */}
        {(tab === 'test' || tab === 'replace') && (<>
          <div className="pro-panel" style={{ marginTop: 8 }}>
            <div className="pro-panel-header"><span>?? Test String</span><span className="pane-meta">{testString.length} chars | {testString.split('\n').length} lines</span></div>
            <textarea value={testString} onChange={e => setTestString(e.target.value)} placeholder="Enter text to test against..." className="code-textarea mono" style={{ minHeight: 120, border: 'none', borderRadius: 0, width: '100%' }} spellCheck={false} />
          </div>

          {tab === 'replace' && (
            <div className="pro-panel" style={{ marginTop: 8 }}>
              <div className="pro-panel-header"><span>?? Replace With</span></div>
              <div style={{ padding: '8px 16px' }}>
                <input value={replaceWith} onChange={e => setReplaceWith(e.target.value)} placeholder="Replacement string ($1, $2 for groups)..." style={{ width: '100%', padding: '10px 12px', fontFamily: 'var(--font-mono)', fontSize: '0.9rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)' }} />
                {results.replaced && (
                  <div style={{ marginTop: 8, position: 'relative' }}>
                    <pre style={{ background: 'var(--surface-alt)', padding: 12, borderRadius: 'var(--radius)', fontSize: '0.82rem', whiteSpace: 'pre-wrap', fontFamily: 'var(--font-mono)', maxHeight: 200, overflow: 'auto' }}>{results.replaced}</pre>
                    <button className="btn btn-small" style={{ position: 'absolute', top: 8, right: 8 }} onClick={() => copy(results.replaced, 999)}>{copiedIdx === 999 ? '?' : '??'}</button>
                  </div>
                )}
              </div>
            </div>
          )}

          {testString && pattern && !error && (<>
            <div className="pro-stats-row" style={{ marginTop: 8 }}>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{results.matches.length}</span><span className="pro-stat-key">Matches</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{results.matches.filter(m => m.groups.length > 0).length}</span><span className="pro-stat-key">With Groups</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{results.matches.length > 0 ? results.matches.map(m => m.length).reduce((a, b) => a + b, 0) : 0}</span><span className="pro-stat-key">Chars Matched</span></div></div>
            </div>

            <div className="pro-panel" style={{ marginTop: 8 }}>
              <div className="pro-panel-header"><h3>?? Highlighted</h3></div>
              <div style={{ padding: '12px 16px', fontFamily: 'var(--font-mono)', fontSize: '0.85rem', whiteSpace: 'pre-wrap', lineHeight: 1.7, maxHeight: 300, overflow: 'auto' }} dangerouslySetInnerHTML={{ __html: results.highlighted }} />
            </div>

            {results.matches.length > 0 && (
              <div className="pro-panel" style={{ marginTop: 8 }}>
                <div className="pro-panel-header"><h3>?? Matches</h3><span className="pro-panel-count">{results.matches.length}</span></div>
                <div style={{ maxHeight: 300, overflow: 'auto' }}>
                  {results.matches.slice(0, 100).map((m, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8, padding: '6px 16px', borderBottom: '1px solid var(--border)', fontFamily: 'var(--font-mono)', fontSize: '0.78rem', alignItems: 'center' }}>
                      <span style={{ color: 'var(--primary)', fontWeight: 700, minWidth: 25 }}>#{i + 1}</span>
                      <code style={{ background: 'var(--surface-alt)', padding: '2px 6px', borderRadius: 4, color: '#f59e0b' }}>{m.value}</code>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>@{m.index}</span>
                      {m.groups.length > 0 && m.groups.map((g, j) => (
                        <span key={j} style={{ background: 'rgba(168,139,250,0.15)', padding: '2px 6px', borderRadius: 4, fontSize: '0.72rem', color: '#a78bfa' }}>${ j + 1}: {g || '(empty)'}</span>
                      ))}
                      <button className="btn btn-small" style={{ marginLeft: 'auto' }} onClick={() => copy(m.value, i)}>{copiedIdx === i ? '?' : '??'}</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>)}
        </>)}

        {/* LIBRARY TAB */}
        {tab === 'library' && (
          <div>
            {LIBRARY.map(cat => (
              <div key={cat.cat} className="pro-panel" style={{ marginTop: 8 }}>
                <div className="pro-panel-header"><h3>{cat.cat}</h3></div>
                <div style={{ padding: 8 }}>
                  {cat.items.map((item, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderBottom: '1px solid var(--border)', cursor: 'pointer' }} onClick={() => { setPattern(item.pattern); setTab('test'); }}>
                      <span style={{ fontWeight: 700, minWidth: 100, fontSize: '0.85rem' }}>{item.label}</span>
                      <code style={{ flex: 1, fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: '#f59e0b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.pattern}</code>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{item.desc}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CHEATSHEET TAB */}
        {tab === 'cheatsheet' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 8, marginTop: 8 }}>
            {CHEATSHEET.map(cat => (
              <div key={cat.cat} className="pro-panel">
                <div className="pro-panel-header"><h3>{cat.cat}</h3></div>
                <div style={{ padding: 12 }}>
                  {cat.items.map((item, i) => {
                    const [sym, desc] = item.split(': ');
                    return <div key={i} style={{ display: 'flex', gap: 8, padding: '3px 0', fontSize: '0.82rem' }}><code style={{ color: '#f59e0b', fontFamily: 'var(--font-mono)', fontWeight: 700, minWidth: 60 }}>{sym}</code><span style={{ color: 'var(--text-muted)' }}>{desc}</span></div>;
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* HISTORY TAB */}
        {tab === 'history' && (
          <div className="pro-panel" style={{ marginTop: 8 }}>
            <div className="pro-panel-header"><h3>?? History</h3>{history.length > 0 && <button className="btn-outline btn-sm" onClick={() => { setHistory([]); localStorage.removeItem('regex_history'); }}>???</button>}</div>
            {history.length === 0 ? <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Save patterns to see them here.</div> :
              history.map((h, i) => (
                <div key={i} style={{ display: 'flex', gap: 8, padding: '8px 16px', borderBottom: '1px solid var(--border)', cursor: 'pointer', alignItems: 'center' }} onClick={() => { setPattern(h.pattern); setFlags(h.flags); setTab('test'); }}>
                  <code style={{ flex: 1, fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: '#f59e0b' }}>/{h.pattern}/{h.flags}</code>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{h.matches} matches</span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{h.time}</span>
                </div>
              ))}
          </div>
        )}
      </div>
    </ToolPage>
  );
};

export default RegexTester;
