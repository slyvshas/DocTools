import React, { useState, useCallback, useEffect } from 'react';
import ToolPage from '../components/ToolPage';

const CHARSETS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  digits: '0123456789',
  symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
  ambiguous: 'lI1O0',
};

const getStrength = (password) => {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (password.length >= 16) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;
  if (password.length >= 20) score++;
  return score;
};

const strengthLabel = (score) => {
  if (score <= 2) return { text: 'Weak', color: '#dc2626', bg: '#fef2f2', percent: 25 };
  if (score <= 3) return { text: 'Fair', color: '#f59e0b', bg: '#fffbeb', percent: 50 };
  if (score <= 5) return { text: 'Strong', color: '#16a34a', bg: '#f0fdf4', percent: 75 };
  return { text: 'Very Strong', color: '#059669', bg: '#ecfdf5', percent: 100 };
};

const calcEntropy = (length, poolSize) => {
  if (poolSize <= 0) return 0;
  return Math.round(length * Math.log2(poolSize));
};

const PasswordGenerator = () => {
  const [length, setLength] = useState(16);
  const [options, setOptions] = useState({
    uppercase: true, lowercase: true, digits: true, symbols: true, excludeAmbiguous: false,
  });
  const [count, setCount] = useState(5);
  const [passwords, setPasswords] = useState([]);
  const [copied, setCopied] = useState(-1);

  // Calculate pool size
  const getPoolSize = () => {
    let pool = 0;
    if (options.uppercase) pool += 26;
    if (options.lowercase) pool += 26;
    if (options.digits) pool += 10;
    if (options.symbols) pool += CHARSETS.symbols.length;
    if (options.excludeAmbiguous) pool -= 5;
    return Math.max(pool, 1);
  };

  const entropy = calcEntropy(length, getPoolSize());

  const generate = useCallback(() => {
    let chars = '';
    if (options.uppercase) chars += CHARSETS.uppercase;
    if (options.lowercase) chars += CHARSETS.lowercase;
    if (options.digits) chars += CHARSETS.digits;
    if (options.symbols) chars += CHARSETS.symbols;
    if (options.excludeAmbiguous) {
      for (const c of CHARSETS.ambiguous) chars = chars.replace(c, '');
    }
    if (!chars) chars = CHARSETS.lowercase;
    const results = [];
    for (let i = 0; i < count; i++) {
      const array = new Uint32Array(length);
      crypto.getRandomValues(array);
      results.push(Array.from(array, (x) => chars[x % chars.length]).join(''));
    }
    setPasswords(results);
    setCopied(-1);
  }, [length, options, count]);

  useEffect(() => { generate(); }, []); // auto-generate on mount

  const copyOne = (pw, idx) => {
    navigator.clipboard.writeText(pw);
    setCopied(idx);
    setTimeout(() => setCopied(-1), 2000);
  };

  const copyAll = () => navigator.clipboard.writeText(passwords.join('\n'));

  return (
    <ToolPage title="Password Generator" description="Cryptographically secure password generation with entropy analysis" icon="🔑" color="#e11d48">
      <div className="tool-workspace">
        {/* Settings panel */}
        <div className="pro-panel">
          <div className="pro-panel-header">
            <h3>⚙️ Configuration</h3>
          </div>

          <div className="pw-config">
            {/* Length slider */}
            <div className="pw-slider-section">
              <div className="pw-slider-header">
                <span className="pw-slider-label">Password Length</span>
                <span className="pw-slider-value">{length}</span>
              </div>
              <input type="range" min="4" max="128" value={length} onChange={(e) => setLength(+e.target.value)} className="pw-range" />
              <div className="pw-slider-markers">
                <span>4</span><span>32</span><span>64</span><span>128</span>
              </div>
            </div>

            {/* Count slider */}
            <div className="pw-slider-section">
              <div className="pw-slider-header">
                <span className="pw-slider-label">Generate Count</span>
                <span className="pw-slider-value">{count}</span>
              </div>
              <input type="range" min="1" max="20" value={count} onChange={(e) => setCount(+e.target.value)} className="pw-range" />
            </div>

            {/* Character toggles */}
            <div className="pw-toggles">
              {[
                { key: 'uppercase', label: 'Uppercase', sample: 'A-Z', icon: '🔠' },
                { key: 'lowercase', label: 'Lowercase', sample: 'a-z', icon: '🔡' },
                { key: 'digits', label: 'Numbers', sample: '0-9', icon: '🔢' },
                { key: 'symbols', label: 'Symbols', sample: '!@#$', icon: '🔣' },
              ].map(({ key, label, sample, icon }) => (
                <label key={key} className={`pw-toggle-card ${options[key] ? 'active' : ''}`}>
                  <input type="checkbox" checked={options[key]} onChange={(e) => setOptions({ ...options, [key]: e.target.checked })} />
                  <span className="pw-toggle-icon">{icon}</span>
                  <span className="pw-toggle-name">{label}</span>
                  <code className="pw-toggle-sample">{sample}</code>
                </label>
              ))}
            </div>

            <label className="toggle-label" style={{ marginTop: '0.5rem' }}>
              <input type="checkbox" checked={options.excludeAmbiguous} onChange={(e) => setOptions({ ...options, excludeAmbiguous: e.target.checked })} />
              Exclude ambiguous characters (l, I, 1, O, 0)
            </label>

            {/* Entropy info */}
            <div className="pw-entropy-bar">
              <div className="pw-entropy-info">
                <span>🛡️ Entropy: <strong>{entropy} bits</strong></span>
                <span>Pool: <strong>{getPoolSize()}</strong> chars</span>
              </div>
              <div className="pw-entropy-visual">
                <div className="pw-entropy-fill" style={{ width: Math.min(100, (entropy / 128) * 100) + '%', background: entropy < 40 ? '#dc2626' : entropy < 60 ? '#f59e0b' : entropy < 80 ? '#16a34a' : '#059669' }} />
              </div>
              <span className="pw-entropy-label" style={{ color: entropy < 40 ? '#dc2626' : entropy < 60 ? '#f59e0b' : '#059669' }}>
                {entropy < 40 ? 'Low' : entropy < 60 ? 'Moderate' : entropy < 80 ? 'High' : 'Very High'}
              </span>
            </div>
          </div>

          <div className="pro-panel-footer">
            <button className="btn btn-primary btn-lg" onClick={generate}>🔑 Generate Passwords</button>
            {passwords.length > 0 && <button className="btn btn-secondary" onClick={copyAll}>📋 Copy All</button>}
          </div>
        </div>

        {/* Password results */}
        {passwords.length > 0 && (
          <div className="pro-panel">
            <div className="pro-panel-header">
              <h3>🔑 Generated Passwords</h3>
              <span className="pro-panel-count">{passwords.length} passwords · {length} chars each</span>
            </div>
            <div className="password-list">
              {passwords.map((pw, i) => {
                const s = strengthLabel(getStrength(pw));
                return (
                  <div key={i} className="pw-result-row">
                    <span className="pw-result-num">{i + 1}</span>
                    <code className="pw-result-value">{pw}</code>
                    <div className="pw-result-strength">
                      <div className="strength-bar"><div className="strength-fill" style={{ width: s.percent + '%', background: s.color }} /></div>
                      <span className="pw-strength-label" style={{ color: s.color, background: s.bg }}>{s.text}</span>
                    </div>
                    <button className="btn btn-small" onClick={() => copyOne(pw, i)} title="Copy">
                      {copied === i ? '✅' : '📋'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </ToolPage>
  );
};

export default PasswordGenerator;
