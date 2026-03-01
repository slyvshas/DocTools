import React, { useState, useMemo } from 'react';
import ToolPage from '../components/ToolPage';

const RegexTester = () => {
  const [pattern, setPattern] = useState('');
  const [flags, setFlags] = useState('gi');
  const [testString, setTestString] = useState('');
  const [error, setError] = useState('');

  const results = useMemo(() => {
    setError('');
    if (!pattern || !testString) return { matches: [], highlighted: testString };
    try {
      const regex = new RegExp(pattern, flags);
      const matches = [];
      let match;

      if (flags.includes('g')) {
        while ((match = regex.exec(testString)) !== null) {
          matches.push({
            value: match[0],
            index: match.index,
            groups: match.slice(1),
          });
          if (match[0].length === 0) regex.lastIndex++;
        }
      } else {
        match = regex.exec(testString);
        if (match) {
          matches.push({
            value: match[0],
            index: match.index,
            groups: match.slice(1),
          });
        }
      }

      // Build highlighted text
      let highlighted = '';
      let lastIdx = 0;
      const globalRegex = new RegExp(pattern, flags.includes('g') ? flags : flags + 'g');
      let m;
      while ((m = globalRegex.exec(testString)) !== null) {
        highlighted += escapeHtml(testString.slice(lastIdx, m.index));
        highlighted += `<mark class="regex-match">${escapeHtml(m[0])}</mark>`;
        lastIdx = m.index + m[0].length;
        if (m[0].length === 0) globalRegex.lastIndex++;
      }
      highlighted += escapeHtml(testString.slice(lastIdx));

      return { matches, highlighted };
    } catch (e) {
      setError(e.message);
      return { matches: [], highlighted: testString };
    }
  }, [pattern, flags, testString]);

  const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const toggleFlag = (flag) => {
    setFlags(flags.includes(flag) ? flags.replace(flag, '') : flags + flag);
  };

  const loadSample = () => {
    setPattern('\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Z]{2,}\\b');
    setFlags('gi');
    setTestString(`Contact us at:
- support@doctoolkit.com
- hello@example.org  
- invalid@
- admin@company.co.uk
- test.user+tag@gmail.com
Not an email: @twitter or plain text`);
  };

  const commonPatterns = [
    { label: 'Email', pattern: '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Z]{2,}' },
    { label: 'URL', pattern: 'https?://[^\\s]+' },
    { label: 'Phone', pattern: '\\+?[\\d\\s()-]{7,15}' },
    { label: 'IP Address', pattern: '\\b\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\b' },
    { label: 'Hex Color', pattern: '#[0-9a-fA-F]{3,8}\\b' },
    { label: 'Date (YYYY-MM-DD)', pattern: '\\d{4}-\\d{2}-\\d{2}' },
  ];

  return (
    <ToolPage title="Regex Tester" description="Test regular expressions in real-time with match highlighting, capture groups, and common patterns." icon=".*" color="#dc2626">
      <div className="pro-panel">
        <div className="pro-panel-header"><h3>Pattern</h3></div>
        <div style={{ padding: '12px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="regex-input-row">
            <span className="regex-slash">/</span>
            <input type="text" value={pattern} onChange={(e) => setPattern(e.target.value)} placeholder="Enter regex pattern..." className="regex-pattern-input" spellCheck={false} />
            <span className="regex-slash">/</span>
            <input type="text" value={flags} onChange={(e) => setFlags(e.target.value)} className="regex-flags-input" placeholder="gi" />
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            {[{ flag: 'g', label: 'Global' },{ flag: 'i', label: 'Insensitive' },{ flag: 'm', label: 'Multiline' },{ flag: 's', label: 'Dotall' }].map(({ flag, label }) => (
              <label key={flag} className="pw-toggle-card" style={{ cursor: 'pointer', padding: '4px 10px' }}>
                <input type="checkbox" checked={flags.includes(flag)} onChange={() => toggleFlag(flag)} style={{ display: 'none' }} />
                <span className="pw-toggle-icon" style={{ fontSize: 14 }}>{flags.includes(flag) ? '✅' : '⬜'}</span>
                <span className="pw-toggle-name"><code style={{ fontWeight: 700 }}>{flag}</code> {label}</span>
              </label>
            ))}
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
              <button className="btn-outline btn-sm" onClick={loadSample}>📝 Sample</button>
              <button className="btn-outline btn-sm" onClick={() => { setPattern(''); setTestString(''); setFlags('gi'); }}>🗑️</button>
            </div>
          </div>
        </div>
      </div>

      <div className="pro-panel" style={{ marginTop: 12 }}>
        <div className="pro-panel-header"><h3>Quick Patterns</h3></div>
        <div style={{ padding: '10px 20px', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {commonPatterns.map((p) => (
            <button key={p.label} className="pro-seg-btn" onClick={() => setPattern(p.pattern)} style={{ padding: '4px 12px', fontSize: '0.8rem' }}>{p.label}</button>
          ))}
        </div>
      </div>

      <div className="pro-panel" style={{ marginTop: 12 }}>
        <div className="pro-panel-header"><span>📝 Test String</span></div>
        <div style={{ padding: '0' }}>
          <textarea value={testString} onChange={(e) => setTestString(e.target.value)} placeholder="Enter text to test against..." className="code-textarea" style={{ minHeight: '150px', border: 'none', borderRadius: 0 }} spellCheck={false} />
        </div>
      </div>

      {error && <div className="pro-error" style={{ marginTop: 12 }}><span className="pro-error-icon">❌</span><div><strong>Regex Error</strong><p>{error}</p></div></div>}

      {testString && pattern && !error && (
        <>
          <div className="pro-stats-row" style={{ marginTop: 12 }}>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">🎯</span><div><span className="pro-stat-val">{results.matches.length}</span><span className="pro-stat-key">Matches</span></div></div>
          </div>

          <div className="pro-panel" style={{ marginTop: 12 }}>
            <div className="pro-panel-header"><h3>🎨 Highlighted Matches</h3></div>
            <div style={{ padding: '12px 20px' }}>
              <div className="regex-highlight-output" dangerouslySetInnerHTML={{ __html: results.highlighted }} />
            </div>
          </div>

          {results.matches.length > 0 && (
            <div className="pro-panel" style={{ marginTop: 12 }}>
              <div className="pro-panel-header"><h3>📊 Match Details</h3><span className="pro-panel-count">{results.matches.length} matches</span></div>
              <div style={{ padding: '0' }}>
                <div className="match-table">
                  <div className="match-table-header"><span>#</span><span>Match</span><span>Index</span><span>Groups</span></div>
                  {results.matches.slice(0, 50).map((m, i) => (
                    <div key={i} className="match-table-row">
                      <span>{i + 1}</span><code>{m.value}</code><span>{m.index}</span>
                      <span>{m.groups.length > 0 ? m.groups.map((g, j) => <code key={j}>{g || '(empty)'}</code>) : '—'}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </ToolPage>
  );
};

export default RegexTester;
