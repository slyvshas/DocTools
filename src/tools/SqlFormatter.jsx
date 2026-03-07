import React, { useState, useMemo } from 'react';
import { format as sqlFormat } from 'sql-formatter';
import ToolPage from '../components/ToolPage';

const SQL_SNIPPETS = {
  'SELECT': "SELECT u.id, u.name, u.email, o.order_id, o.total FROM users u INNER JOIN orders o ON u.id = o.user_id WHERE u.active = 1 AND o.total > 100 ORDER BY o.total DESC LIMIT 50;",
  'INSERT': "INSERT INTO products (name, price, category, stock, created_at) VALUES ('Widget Pro', 29.99, 'electronics', 150, NOW()), ('Gadget X', 49.99, 'electronics', 75, NOW());",
  'CREATE': "CREATE TABLE IF NOT EXISTS users (id SERIAL PRIMARY KEY, username VARCHAR(50) NOT NULL UNIQUE, email VARCHAR(100) NOT NULL, password_hash TEXT NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, INDEX idx_email (email));",
  'SubQuery': "SELECT d.name AS department, COUNT(e.id) AS employees, AVG(e.salary) AS avg_salary FROM departments d LEFT JOIN employees e ON d.id = e.department_id WHERE d.id IN (SELECT department_id FROM employees GROUP BY department_id HAVING COUNT(*) > 5) GROUP BY d.name ORDER BY avg_salary DESC;",
  'UPDATE': "UPDATE employees SET salary = salary * 1.1, updated_at = NOW() WHERE department_id IN (SELECT id FROM departments WHERE name = 'Engineering') AND performance_rating >= 4;",
  'DELETE': "DELETE FROM sessions WHERE last_activity < DATE_SUB(NOW(), INTERVAL 30 DAY) AND user_id NOT IN (SELECT id FROM users WHERE role = 'admin');",
  'CTE': "WITH monthly_sales AS (SELECT DATE_TRUNC('month', order_date) AS month, SUM(total) AS revenue, COUNT(*) AS orders FROM orders WHERE order_date >= '2024-01-01' GROUP BY DATE_TRUNC('month', order_date)), ranked AS (SELECT *, RANK() OVER (ORDER BY revenue DESC) AS rank FROM monthly_sales) SELECT * FROM ranked WHERE rank <= 6;",
  'Window': "SELECT employee_name, department, salary, AVG(salary) OVER (PARTITION BY department) AS dept_avg, salary - AVG(salary) OVER (PARTITION BY department) AS diff_from_avg, DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS dept_rank FROM employees ORDER BY department, salary DESC;",
};

const KEYWORDS = ['SELECT','FROM','WHERE','JOIN','INNER JOIN','LEFT JOIN','RIGHT JOIN','FULL JOIN','CROSS JOIN','INSERT','INTO','UPDATE','DELETE','CREATE','ALTER','DROP','TABLE','INDEX','VIEW','AND','OR','ON','IN','NOT','IS','NULL','AS','SET','VALUES','GROUP BY','ORDER BY','HAVING','LIMIT','OFFSET','UNION','UNION ALL','EXCEPT','INTERSECT','EXISTS','BETWEEN','LIKE','CASE','WHEN','THEN','ELSE','END','DISTINCT','WITH','OVER','PARTITION BY','WINDOW','RETURNING','GRANT','REVOKE','BEGIN','COMMIT','ROLLBACK','TRIGGER','FUNCTION','PROCEDURE'];

const SqlFormatter = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [dialect, setDialect] = useState('sql');
  const [indent, setIndent] = useState(2);
  const [uppercase, setUppercase] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState('format');
  const [history, setHistory] = useState(() => { try { return JSON.parse(localStorage.getItem('sql_fmt_history') || '[]'); } catch { return []; } });
  const [linesBetween, setLinesBetween] = useState(2);
  const [showLineNums, setShowLineNums] = useState(false);
  const [highlightEnabled, setHighlightEnabled] = useState(true);

  const formatSql = () => {
    setError('');
    if (!input.trim()) { setError('Please enter a SQL query.'); return; }
    try {
      const result = sqlFormat(input, {
        language: dialect,
        tabWidth: indent,
        keywordCase: uppercase ? 'upper' : 'preserve',
        linesBetweenQueries: linesBetween,
      });
      setOutput(result);
      setHistory(prev => {
        const h = [{ input: input.slice(0, 80), dialect, time: Date.now() }, ...prev].slice(0, 30);
        localStorage.setItem('sql_fmt_history', JSON.stringify(h));
        return h;
      });
    } catch (e) { setError(e.message); }
  };

  const minify = () => {
    if (!input.trim()) return;
    const result = input.replace(/--[^\n]*\n/g, ' ').replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\s+/g, ' ').replace(/\s*([,;()])\s*/g, '$1').trim();
    setOutput(result);
  };

  const beautifyInline = () => {
    if (!input.trim()) return;
    try {
      const result = sqlFormat(input, { language: dialect, tabWidth: indent, keywordCase: uppercase ? 'upper' : 'preserve', linesBetweenQueries: 0 });
      const inline = result.replace(/\n\s*/g, ' ').replace(/\s+/g, ' ').trim();
      setOutput(inline);
    } catch (e) { setError(e.message); }
  };

  const stats = useMemo(() => {
    const text = output || input;
    if (!text) return null;
    const upper = text.toUpperCase();
    const kwMap = {};
    KEYWORDS.forEach(kw => {
      const regex = new RegExp('\\b' + kw.replace(/ /g, '\\s+') + '\\b', 'gi');
      const matches = text.match(regex);
      if (matches) kwMap[kw] = matches.length;
    });
    const tables = [];
    const tableRegex = /(?:FROM|JOIN|INTO|UPDATE|TABLE)\s+(\w+)/gi;
    let m;
    while ((m = tableRegex.exec(upper)) !== null) tables.push(m[1]);
    const uniqueTables = [...new Set(tables)];
    const queries = text.split(';').filter(q => q.trim());

    return {
      lines: text.split('\n').length,
      chars: text.length,
      keywords: kwMap,
      totalKeywords: Object.values(kwMap).reduce((a, b) => a + b, 0),
      tables: uniqueTables,
      queries: queries.length,
      hasSubquery: /\(\s*SELECT/i.test(text),
      hasJoin: /JOIN/i.test(text),
      hasGroupBy: /GROUP\s+BY/i.test(text),
      hasOrderBy: /ORDER\s+BY/i.test(text),
      hasWindow: /OVER\s*\(/i.test(text),
      hasCTE: /WITH\s+\w+\s+AS/i.test(text),
    };
  }, [output, input]);

  const highlightedOutput = useMemo(() => {
    if (!output || !highlightEnabled) return null;
    return output.split('\n').map((line, i) => {
      let html = line
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/\b(SELECT|FROM|WHERE|JOIN|INNER|LEFT|RIGHT|FULL|CROSS|INSERT|INTO|UPDATE|DELETE|CREATE|ALTER|DROP|TABLE|INDEX|VIEW|AND|OR|ON|IN|NOT|IS|NULL|AS|SET|VALUES|GROUP|ORDER|BY|HAVING|LIMIT|OFFSET|UNION|ALL|EXCEPT|INTERSECT|EXISTS|BETWEEN|LIKE|CASE|WHEN|THEN|ELSE|END|DISTINCT|WITH|OVER|PARTITION|WINDOW|RETURNING|GRANT|REVOKE|BEGIN|COMMIT|ROLLBACK)\b/gi, '<kw>$1</kw>')
        .replace(/'[^']*'/g, '<str>$&</str>')
        .replace(/\b(\d+\.?\d*)\b/g, '<num>$1</num>')
        .replace(/--.*$/g, '<cmt>$&</cmt>');
      return { num: i + 1, html };
    });
  }, [output, highlightEnabled]);

  const copy = (text) => { navigator.clipboard.writeText(text || output); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  const download = () => {
    if (!output) return;
    const blob = new Blob([output], { type: 'text/sql' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'formatted.sql';
    a.click();
  };

  const tabs = [
    { id: 'format', label: '? Format' },
    { id: 'highlight', label: '?? Highlighted' },
    { id: 'analyze', label: '?? Analyze' },
    { id: 'reference', label: '?? Reference' },
    { id: 'history', label: '?? History' },
  ];

  const cardStyle = { background: 'var(--bg-card)', borderRadius: 12, border: '1px solid var(--border)', overflow: 'hidden', marginBottom: 16 };
  const cardHeader = { padding: '12px 20px', borderBottom: '1px solid var(--border)', fontWeight: 600, display: 'flex', justifyContent: 'space-between', alignItems: 'center' };

  return (
    <ToolPage title="SQL Formatter" description="Format, beautify, minify, analyze, and highlight SQL queries with dialect support." icon="???" color="#0891b2">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 12 }}>
        {tabs.map(t => (
          <button key={t.id} className={`pro-seg-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </div>

      {(tab === 'format' || tab === 'highlight') && (
        <>
          <div className="pro-toolbar" style={{ marginBottom: 12 }}>
            <div className="pro-toolbar-left" style={{ flexWrap: 'wrap', gap: 8 }}>
              <div className="pro-btn-group">
                {['sql', 'mysql', 'postgresql', 'sqlite', 'tsql', 'plsql'].map(d => (
                  <button key={d} className={`pro-seg-btn ${dialect === d ? 'active' : ''}`} onClick={() => setDialect(d)} style={{ textTransform: 'uppercase', fontSize: '0.75rem' }}>{d}</button>
                ))}
              </div>
              <div className="pro-btn-group">
                {[2, 4, 8].map(n => (
                  <button key={n} className={`pro-seg-btn ${indent === n ? 'active' : ''}`} onClick={() => setIndent(n)}>{n}sp</button>
                ))}
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.82rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={uppercase} onChange={e => setUppercase(e.target.checked)} /> UPPERCASE
              </label>
            </div>
            <div className="pro-toolbar-right" style={{ flexWrap: 'wrap', gap: 6 }}>
              <button className="btn btn-primary btn-sm" onClick={formatSql}>? Format</button>
              <button className="btn-outline btn-sm" onClick={minify}>??? Minify</button>
              <button className="btn-outline btn-sm" onClick={beautifyInline}>?? Inline</button>
              <button className="btn-outline btn-sm" onClick={() => { setInput(''); setOutput(''); setError(''); }}>???</button>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
            {Object.entries(SQL_SNIPPETS).map(([label, sql]) => (
              <button key={label} className="pro-seg-btn" onClick={() => setInput(sql)} style={{ padding: '4px 10px', fontSize: '0.75rem' }}>{label}</button>
            ))}
          </div>

          {tab === 'format' && (
            <div className="split-editor">
              <div className="editor-pane">
                <div className="pane-header"><span>??? SQL Input</span><span className="pane-meta">{input.length} chars</span></div>
                <textarea value={input} onChange={e => setInput(e.target.value)} placeholder="Paste your SQL query here..." className="code-textarea mono" spellCheck={false} />
              </div>
              <div className="editor-pane">
                <div className="pane-header">
                  <span>? Formatted</span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {output && <button className="btn btn-sm btn-primary" onClick={() => copy()}>{copied ? '?' : '??'} Copy</button>}
                    {output && <button className="btn btn-sm btn-outline" onClick={download}>??</button>}
                    {output && <button className="btn btn-sm btn-outline" onClick={() => setInput(output)}>?? Use as Input</button>}
                  </div>
                </div>
                <textarea value={output} readOnly placeholder="Formatted SQL will appear here..." className="code-textarea mono" spellCheck={false} />
              </div>
            </div>
          )}

          {tab === 'highlight' && output && (
            <div style={cardStyle}>
              <div style={cardHeader}>
                <span>?? Syntax Highlighted</span>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.82rem', cursor: 'pointer' }}>
                    <input type="checkbox" checked={showLineNums} onChange={e => setShowLineNums(e.target.checked)} /> Line #
                  </label>
                  <button className="btn btn-primary btn-sm" onClick={() => copy()}>{copied ? '?' : '??'} Copy</button>
                </div>
              </div>
              <pre style={{ margin: 0, padding: '16px 20px', overflow: 'auto', maxHeight: 600, fontSize: '0.85rem', lineHeight: 1.6, fontFamily: 'monospace' }}>
                {highlightedOutput && highlightedOutput.map((line, i) => (
                  <div key={i} style={{ display: 'flex', gap: 12 }}>
                    {showLineNums && <span style={{ minWidth: 32, color: 'var(--text-secondary)', textAlign: 'right', opacity: 0.4, userSelect: 'none' }}>{line.num}</span>}
                    <span dangerouslySetInnerHTML={{ __html: line.html.replace(/<kw>/g, '<span style="color:#0891b2;font-weight:700">').replace(/<\/kw>/g, '</span>').replace(/<str>/g, '<span style="color:#16a34a">').replace(/<\/str>/g, '</span>').replace(/<num>/g, '<span style="color:#d97706">').replace(/<\/num>/g, '</span>').replace(/<cmt>/g, '<span style="color:#9ca3af;font-style:italic">').replace(/<\/cmt>/g, '</span>') }} />
                  </div>
                ))}
              </pre>
            </div>
          )}

          {tab === 'highlight' && !output && (
            <div style={{ ...cardStyle, padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>Format a query first to see syntax highlighting.</div>
          )}
        </>
      )}

      {tab === 'analyze' && (
        <>
          {!stats ? (
            <div style={{ ...cardStyle, padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>Enter and format a SQL query to see analysis.</div>
          ) : (
            <>
              <div className="pro-stats-row" style={{ marginBottom: 16 }}>
                <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.lines}</span><span className="pro-stat-key">Lines</span></div></div>
                <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.chars}</span><span className="pro-stat-key">Chars</span></div></div>
                <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.totalKeywords}</span><span className="pro-stat-key">Keywords</span></div></div>
                <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.tables.length}</span><span className="pro-stat-key">Tables</span></div></div>
                <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.queries}</span><span className="pro-stat-key">Queries</span></div></div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
                <div style={cardStyle}>
                  <div style={cardHeader}><span>?? Keyword Usage</span></div>
                  <div style={{ padding: 0, maxHeight: 300, overflowY: 'auto' }}>
                    {Object.entries(stats.keywords).sort((a, b) => b[1] - a[1]).map(([kw, count]) => (
                      <div key={kw} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 20px', borderBottom: '1px solid var(--border)' }}>
                        <code style={{ color: '#0891b2', fontWeight: 600, fontSize: '0.82rem' }}>{kw}</code>
                        <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={cardStyle}>
                  <div style={cardHeader}><span>?? Tables Referenced</span></div>
                  <div style={{ padding: 16 }}>
                    {stats.tables.length === 0 ? (
                      <div style={{ color: 'var(--text-secondary)', textAlign: 'center' }}>No tables detected</div>
                    ) : (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {stats.tables.map(t => (
                          <span key={t} style={{ padding: '4px 12px', borderRadius: 8, background: 'rgba(8,145,178,0.1)', color: '#0891b2', fontSize: '0.85rem', fontWeight: 600, fontFamily: 'monospace' }}>{t}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)' }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: 8 }}>Query Features</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {[
                        { label: 'Subquery', active: stats.hasSubquery },
                        { label: 'JOIN', active: stats.hasJoin },
                        { label: 'GROUP BY', active: stats.hasGroupBy },
                        { label: 'ORDER BY', active: stats.hasOrderBy },
                        { label: 'Window Fn', active: stats.hasWindow },
                        { label: 'CTE', active: stats.hasCTE },
                      ].map(f => (
                        <span key={f.label} style={{ padding: '3px 10px', borderRadius: 8, fontSize: '0.78rem', background: f.active ? 'rgba(16,185,129,0.1)' : 'var(--bg)', color: f.active ? '#10b981' : 'var(--text-secondary)', fontWeight: 600 }}>
                          {f.active ? '?' : '?'} {f.label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </>
      )}

      {tab === 'reference' && (
        <div style={cardStyle}>
          <div style={cardHeader}><span>?? SQL Keyword Reference ({KEYWORDS.length})</span></div>
          <div style={{ padding: 16 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {KEYWORDS.map(kw => (
                <span key={kw} style={{ padding: '4px 10px', borderRadius: 8, background: 'rgba(8,145,178,0.08)', color: '#0891b2', fontSize: '0.78rem', fontWeight: 600, fontFamily: 'monospace', cursor: 'pointer' }} onClick={() => { setInput(prev => prev + ' ' + kw); setTab('format'); }}>
                  {kw}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div style={cardStyle}>
          <div style={cardHeader}>
            <span>?? History ({history.length})</span>
            {history.length > 0 && <button className="btn-outline btn-sm" onClick={() => { setHistory([]); localStorage.removeItem('sql_fmt_history'); }}>??? Clear</button>}
          </div>
          {history.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>No formatting history yet.</div>
          ) : (
            <div style={{ maxHeight: 400, overflowY: 'auto' }}>
              {history.map((h, i) => (
                <div key={i} style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)', cursor: 'pointer' }} onClick={() => { setInput(h.input); setTab('format'); }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem' }}>
                    <span style={{ padding: '2px 8px', borderRadius: 8, background: 'rgba(8,145,178,0.1)', color: '#0891b2', textTransform: 'uppercase' }}>{h.dialect}</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{new Date(h.time).toLocaleString()}</span>
                  </div>
                  <code className="mono" style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'block', marginTop: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.input}</code>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {error && <div className="pro-error" style={{ marginTop: 12 }}><span className="pro-error-icon">??</span><div><strong>Error</strong><p>{error}</p></div></div>}

      {stats && (tab === 'format' || tab === 'highlight') && (
        <div className="pro-stats-row" style={{ marginTop: 12 }}>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.totalKeywords}</span><span className="pro-stat-key">Keywords</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.tables.length}</span><span className="pro-stat-key">Tables</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.lines}</span><span className="pro-stat-key">Lines</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.chars}</span><span className="pro-stat-key">Chars</span></div></div>
        </div>
      )}
    </ToolPage>
  );
};

export default SqlFormatter;
