import React, { useState } from 'react';
import { format as sqlFormat } from 'sql-formatter';
import ToolPage from '../components/ToolPage';

const SqlFormatter = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [dialect, setDialect] = useState('sql');
  const [indent, setIndent] = useState(2);
  const [uppercase, setUppercase] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const formatSql = () => {
    setError('');
    if (!input.trim()) { setError('Please enter a SQL query.'); return; }
    try {
      const result = sqlFormat(input, {
        language: dialect,
        tabWidth: indent,
        keywordCase: uppercase ? 'upper' : 'preserve',
        linesBetweenQueries: 2,
      });
      setOutput(result);
    } catch (e) {
      setError(e.message);
    }
  };

  const minify = () => {
    if (!input.trim()) return;
    setOutput(input.replace(/\s+/g, ' ').replace(/\s*([,;()])\s*/g, '$1').trim());
  };

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  const samples = [
    { label: 'SELECT', sql: "SELECT u.id, u.name, u.email, o.order_id, o.total FROM users u INNER JOIN orders o ON u.id = o.user_id WHERE u.active = 1 AND o.total > 100 ORDER BY o.total DESC LIMIT 50;" },
    { label: 'INSERT', sql: "INSERT INTO products (name, price, category, stock, created_at) VALUES ('Widget Pro', 29.99, 'electronics', 150, NOW()), ('Gadget X', 49.99, 'electronics', 75, NOW());" },
    { label: 'CREATE', sql: "CREATE TABLE IF NOT EXISTS users (id SERIAL PRIMARY KEY, username VARCHAR(50) NOT NULL UNIQUE, email VARCHAR(100) NOT NULL, password_hash TEXT NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, INDEX idx_email (email));" },
    { label: 'SubQuery', sql: "SELECT d.name AS department, COUNT(e.id) AS employees, AVG(e.salary) AS avg_salary FROM departments d LEFT JOIN employees e ON d.id = e.department_id WHERE d.id IN (SELECT department_id FROM employees GROUP BY department_id HAVING COUNT(*) > 5) GROUP BY d.name ORDER BY avg_salary DESC;" },
  ];

  const stats = output ? {
    keywords: (output.match(/\b(SELECT|FROM|WHERE|JOIN|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|AND|OR|ON|IN|GROUP BY|ORDER BY|HAVING|LIMIT|SET|VALUES|INTO)\b/gi) || []).length,
    lines: output.split('\n').length,
    chars: output.length,
  } : null;

  return (
    <ToolPage title="SQL Formatter" description="Format, beautify, and minify SQL queries with dialect support and keyword styling." icon="🗃️" color="#0891b2">
      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-toolbar-left" style={{ flexWrap: 'wrap', gap: 8 }}>
          <div className="pro-btn-group">
            {['sql', 'mysql', 'postgresql', 'sqlite', 'tsql'].map(d => (
              <button key={d} className={`pro-seg-btn ${dialect === d ? 'active' : ''}`} onClick={() => setDialect(d)} style={{ textTransform: 'uppercase', fontSize: '0.78rem' }}>{d}</button>
            ))}
          </div>
          <div className="pro-btn-group">
            {[2, 4].map(n => (
              <button key={n} className={`pro-seg-btn ${indent === n ? 'active' : ''}`} onClick={() => setIndent(n)}>{n}sp</button>
            ))}
          </div>
          <label className="pw-toggle-card" style={{ cursor: 'pointer', padding: '4px 10px' }}>
            <input type="checkbox" checked={uppercase} onChange={e => setUppercase(e.target.checked)} style={{ display: 'none' }} />
            <span className="pw-toggle-icon" style={{ fontSize: 14 }}>{uppercase ? '✅' : '⬜'}</span>
            <span className="pw-toggle-name">UPPERCASE Keywords</span>
          </label>
        </div>
        <div className="pro-toolbar-right">
          <button className="btn btn-primary btn-sm" onClick={formatSql}>✨ Format</button>
          <button className="btn-outline btn-sm" onClick={minify}>🗜️ Minify</button>
          <button className="btn-outline btn-sm" onClick={() => { setInput(''); setOutput(''); setError(''); }}>🗑️</button>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
        {samples.map(s => (
          <button key={s.label} className="pro-seg-btn" onClick={() => setInput(s.sql)} style={{ padding: '4px 12px', fontSize: '0.8rem' }}>{s.label}</button>
        ))}
      </div>

      <div className="split-editor">
        <div className="editor-pane">
          <div className="pane-header"><span>🗃️ SQL Input</span><span className="pane-meta">{input.length} chars</span></div>
          <textarea value={input} onChange={e => setInput(e.target.value)} placeholder="Paste your SQL query here..." className="code-textarea mono" spellCheck={false} />
        </div>
        <div className="editor-pane">
          <div className="pane-header"><span>✨ Formatted Output</span>{output && <button className="btn btn-sm btn-primary" onClick={copy}>{copied ? '✅' : '📋'} Copy</button>}</div>
          <textarea value={output} readOnly placeholder="Formatted SQL will appear here..." className="code-textarea mono" spellCheck={false} />
        </div>
      </div>

      {error && <div className="pro-error" style={{ marginTop: 12 }}><span className="pro-error-icon">⚠️</span><div><strong>Error</strong><p>{error}</p></div></div>}

      {stats && (
        <div className="pro-stats-row" style={{ marginTop: 12 }}>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">🔑</span><div><span className="pro-stat-val">{stats.keywords}</span><span className="pro-stat-key">Keywords</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">📄</span><div><span className="pro-stat-val">{stats.lines}</span><span className="pro-stat-key">Lines</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">📝</span><div><span className="pro-stat-val">{stats.chars}</span><span className="pro-stat-key">Chars</span></div></div>
        </div>
      )}
    </ToolPage>
  );
};

export default SqlFormatter;
