import React, { useState, useMemo } from 'react';
import ToolPage from '../components/ToolPage';

const caesar = (text, shift, decrypt = false) => {
  const s = decrypt ? (26 - shift) % 26 : shift % 26;
  return text.split('').map(c => {
    if (c >= 'A' && c <= 'Z') return String.fromCharCode(((c.charCodeAt(0) - 65 + s) % 26) + 65);
    if (c >= 'a' && c <= 'z') return String.fromCharCode(((c.charCodeAt(0) - 97 + s) % 26) + 97);
    return c;
  }).join('');
};

const vigenere = (text, key, decrypt = false) => {
  const k = key.toUpperCase().replace(/[^A-Z]/g, '');
  if (!k) return text;
  let ki = 0;
  return text.split('').map(c => {
    const isUpper = c >= 'A' && c <= 'Z';
    const isLower = c >= 'a' && c <= 'z';
    if (!isUpper && !isLower) return c;
    const base = isUpper ? 65 : 97;
    const shift = k.charCodeAt(ki % k.length) - 65;
    ki++;
    const s = decrypt ? (26 - shift) : shift;
    return String.fromCharCode(((c.charCodeAt(0) - base + s) % 26) + base);
  }).join('');
};

const atbash = (text) => text.split('').map(c => {
  if (c >= 'A' && c <= 'Z') return String.fromCharCode(90 - (c.charCodeAt(0) - 65));
  if (c >= 'a' && c <= 'z') return String.fromCharCode(122 - (c.charCodeAt(0) - 97));
  return c;
}).join('');

const rot13 = (text) => caesar(text, 13);
const rot47 = (text) => text.split('').map(c => { const code = c.charCodeAt(0); return code >= 33 && code <= 126 ? String.fromCharCode(((code - 33 + 47) % 94) + 33) : c; }).join('');

const affineEncrypt = (text, a, b) => text.split('').map(c => {
  if (c >= 'A' && c <= 'Z') return String.fromCharCode(((a * (c.charCodeAt(0) - 65) + b) % 26) + 65);
  if (c >= 'a' && c <= 'z') return String.fromCharCode(((a * (c.charCodeAt(0) - 97) + b) % 26) + 97);
  return c;
}).join('');

const modInverse = (a, m) => { for (let i = 1; i < m; i++) if ((a * i) % m === 1) return i; return null; };
const affineDecrypt = (text, a, b) => {
  const inv = modInverse(a, 26);
  if (inv === null) return 'Error: a has no modular inverse (must be coprime with 26)';
  return text.split('').map(c => {
    if (c >= 'A' && c <= 'Z') return String.fromCharCode((((inv * (c.charCodeAt(0) - 65 - b + 260)) % 26) + 26) % 26 + 65);
    if (c >= 'a' && c <= 'z') return String.fromCharCode((((inv * (c.charCodeAt(0) - 97 - b + 260)) % 26) + 26) % 26 + 97);
    return c;
  }).join('');
};

const getFrequency = (text) => {
  const freq = {};
  text.toUpperCase().split('').forEach(c => { if (c >= 'A' && c <= 'Z') freq[c] = (freq[c] || 0) + 1; });
  const total = Object.values(freq).reduce((a, b) => a + b, 0) || 1;
  return Object.fromEntries(Object.entries(freq).map(([k, v]) => [k, (v / total * 100)]));
};

const ENGLISH_FREQ = { E:12.7,T:9.1,A:8.2,O:7.5,I:7.0,N:6.7,S:6.3,H:6.1,R:6.0,D:4.3,L:4.0,C:2.8,U:2.8,M:2.4,W:2.4,F:2.2,G:2.0,Y:2.0,P:1.9,B:1.5,V:1.0,K:0.8,J:0.15,X:0.15,Q:0.10,Z:0.07 };

const chiSquared = (text) => {
  const freq = getFrequency(text);
  const n = text.toUpperCase().split('').filter(c => c >= 'A' && c <= 'Z').length || 1;
  return Object.entries(ENGLISH_FREQ).reduce((sum, [ch, expected]) => {
    const observed = (freq[ch] || 0) / 100 * n;
    const exp = expected / 100 * n;
    return sum + (exp > 0 ? Math.pow(observed - exp, 2) / exp : 0);
  }, 0);
};

const CaesarCipher = () => {
  const [tab, setTab] = useState('caesar');
  const [text, setText] = useState('The quick brown fox jumps over the lazy dog');
  const [shift, setShift] = useState(3);
  const [decrypt, setDecrypt] = useState(false);
  const [vigKey, setVigKey] = useState('SECRET');
  const [affineA, setAffineA] = useState(5);
  const [affineB, setAffineB] = useState(8);
  const [copied, setCopied] = useState(false);
  const tabs = ['caesar', 'vigenere', 'affine', 'others', 'bruteforce', 'analysis'];

  const cardStyle = { background: 'var(--bg-card)', borderRadius: 12, border: '1px solid var(--border)', padding: 20, marginBottom: 16 };
  const cardHeader = { margin: '0 0 12px', fontSize: '1rem', fontWeight: 600 };

  const caesarResult = useMemo(() => caesar(text, shift, decrypt), [text, shift, decrypt]);
  const vigResult = useMemo(() => vigenere(text, vigKey, decrypt), [text, vigKey, decrypt]);
  const affineResult = useMemo(() => decrypt ? affineDecrypt(text, affineA, affineB) : affineEncrypt(text, affineA, affineB), [text, affineA, affineB, decrypt]);

  const bruteForceResults = useMemo(() => {
    return Array.from({length: 25}, (_, i) => {
      const s = i + 1;
      const dec = caesar(text, s, true);
      return { shift: s, text: dec, chi: chiSquared(dec) };
    }).sort((a, b) => a.chi - b.chi);
  }, [text]);

  const inputFreq = useMemo(() => getFrequency(text), [text]);

  const copy = (t) => { navigator.clipboard.writeText(t); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  return (
    <ToolPage title="Cipher Suite" description="Caesar, Vigenere, Affine, Atbash, ROT13, ROT47 ciphers with brute force cracking and frequency analysis." icon="??" color="#dc2626">
      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-btn-group" style={{ flexWrap: 'wrap' }}>
          {tabs.map(t => (
            <button key={t} className={`pro-seg-btn ${tab===t?'active':''}`} onClick={() => setTab(t)}>
              {t === 'caesar' ? '??' : t === 'vigenere' ? '??' : t === 'affine' ? '??' : t === 'others' ? '??' : t === 'bruteforce' ? '??' : '??'} {t[0].toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, alignItems: 'center' }}>
          <h3 style={cardHeader}>?? Input Text</h3>
          <div className="pro-btn-group">
            <button className={`pro-seg-btn ${!decrypt?'active':''}`} onClick={() => setDecrypt(false)}>?? Encrypt</button>
            <button className={`pro-seg-btn ${decrypt?'active':''}`} onClick={() => setDecrypt(true)}>?? Decrypt</button>
          </div>
        </div>
        <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Enter text..." style={{ width: '100%', minHeight: 80, padding: 12, fontFamily: 'monospace', fontSize: '0.95rem', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', resize: 'vertical' }} />
      </div>

      {tab === 'caesar' && (
        <div style={cardStyle}>
          <h3 style={cardHeader}>?? Caesar Cipher (Shift: {shift})</h3>
          <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center', flexWrap: 'wrap' }}>
            <input type="range" min="1" max="25" value={shift} onChange={e => setShift(+e.target.value)} style={{ flex: 1, minWidth: 150 }} />
            <span style={{ fontFamily: 'monospace', fontWeight: 600, fontSize: '1.1rem', minWidth: 30 }}>{shift}</span>
            <button className="btn-outline btn-sm" onClick={() => setShift(13)}>ROT13</button>
          </div>
          <div style={{ padding: 16, borderRadius: 10, background: 'var(--bg-secondary)', fontFamily: 'monospace', fontSize: '1rem', lineHeight: 1.8, wordBreak: 'break-all', marginBottom: 12 }}>
            {caesarResult}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn-outline btn-sm" onClick={() => copy(caesarResult)}>{copied ? '? Copied' : '?? Copy'}</button>
          </div>
          <div style={{ marginTop: 16 }}>
            <h4 style={{ fontSize: '0.85rem', marginBottom: 8 }}>Alphabet Mapping</h4>
            <div style={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c => (
                <div key={c} style={{ textAlign: 'center', padding: '4px 6px', borderRadius: 6, background: 'var(--bg-secondary)', border: '1px solid var(--border)', minWidth: 28, fontSize: '0.75rem', fontFamily: 'monospace' }}>
                  <div style={{ fontWeight: 700 }}>{c}</div>
                  <div style={{ color: '#dc2626' }}>{String.fromCharCode(((c.charCodeAt(0) - 65 + shift) % 26) + 65)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'vigenere' && (
        <div style={cardStyle}>
          <h3 style={cardHeader}>?? Vigenere Cipher</h3>
          <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center' }}>
            <input value={vigKey} onChange={e => setVigKey(e.target.value)} placeholder="Secret key..." style={{ padding: 10, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', fontFamily: 'monospace', fontSize: '1rem', width: 200 }} />
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Key length: {vigKey.replace(/[^a-zA-Z]/g, '').length}</span>
          </div>
          <div style={{ padding: 16, borderRadius: 10, background: 'var(--bg-secondary)', fontFamily: 'monospace', fontSize: '1rem', lineHeight: 1.8, wordBreak: 'break-all', marginBottom: 12 }}>
            {vigResult}
          </div>
          <button className="btn-outline btn-sm" onClick={() => copy(vigResult)}>{copied ? '?' : '??'} Copy</button>
        </div>
      )}

      {tab === 'affine' && (
        <div style={cardStyle}>
          <h3 style={cardHeader}>?? Affine Cipher (E(x) = {affineA}x + {affineB} mod 26)</h3>
          <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center', flexWrap: 'wrap' }}>
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>a (coprime of 26)</label>
              <select value={affineA} onChange={e => setAffineA(+e.target.value)} style={{ display: 'block', padding: 8, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
                {[1,3,5,7,9,11,15,17,19,21,23,25].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>b (shift)</label>
              <input type="number" min="0" max="25" value={affineB} onChange={e => setAffineB(+e.target.value)} style={{ display: 'block', padding: 8, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', width: 80 }} />
            </div>
          </div>
          <div style={{ padding: 16, borderRadius: 10, background: 'var(--bg-secondary)', fontFamily: 'monospace', fontSize: '1rem', lineHeight: 1.8, wordBreak: 'break-all', marginBottom: 12 }}>
            {affineResult}
          </div>
          <button className="btn-outline btn-sm" onClick={() => copy(affineResult)}>{copied ? '?' : '??'} Copy</button>
        </div>
      )}

      {tab === 'others' && (
        <>
          {[
            { name: '?? ROT13', desc: 'Shifts all letters by 13 positions', fn: () => rot13(text) },
            { name: '?? ROT47', desc: 'Shifts all printable ASCII by 47 positions', fn: () => rot47(text) },
            { name: '?? Atbash', desc: 'Reverses alphabet (A?Z, B?Y...)', fn: () => atbash(text) },
            { name: '?? Reverse', desc: 'Reverses the entire string', fn: () => text.split('').reverse().join('') },
          ].map((cipher, i) => (
            <div key={i} style={cardStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <div>
                  <h3 style={{ ...cardHeader, marginBottom: 2 }}>{cipher.name}</h3>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{cipher.desc}</div>
                </div>
                <button className="btn-outline btn-sm" onClick={() => copy(cipher.fn())}>{copied ? '?' : '??'}</button>
              </div>
              <div style={{ padding: 12, borderRadius: 8, background: 'var(--bg-secondary)', fontFamily: 'monospace', fontSize: '0.95rem', wordBreak: 'break-all' }}>
                {cipher.fn()}
              </div>
            </div>
          ))}
        </>
      )}

      {tab === 'bruteforce' && (
        <div style={cardStyle}>
          <h3 style={cardHeader}>?? Brute Force Caesar (sorted by likelihood)</h3>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 12 }}>Uses chi-squared analysis against English letter frequency to rank shifts. Lower chi-squared = more likely English text.</div>
          <div style={{ maxHeight: 500, overflowY: 'auto' }}>
            {bruteForceResults.map((r, i) => (
              <div key={r.shift} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 8, background: i === 0 ? 'rgba(34,197,94,0.1)' : i%2 ? 'transparent' : 'var(--bg-secondary)', border: i === 0 ? '1px solid rgba(34,197,94,0.3)' : '1px solid transparent', marginBottom: 2, cursor: 'pointer' }} onClick={() => copy(r.text)}>
                <span style={{ fontFamily: 'monospace', fontWeight: 700, minWidth: 55, color: i === 0 ? '#22c55e' : 'var(--text-primary)' }}>Shift {r.shift}</span>
                <span style={{ fontFamily: 'monospace', fontSize: '0.85rem', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.text}</span>
                <span style={{ fontFamily: 'monospace', fontSize: '0.7rem', color: 'var(--text-secondary)', minWidth: 65 }}>X2={r.chi.toFixed(1)}</span>
                {i === 0 && <span style={{ color: '#22c55e', fontWeight: 600, fontSize: '0.75rem' }}>Best</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'analysis' && (
        <div style={cardStyle}>
          <h3 style={cardHeader}>?? Frequency Analysis</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
            <div>
              <h4 style={{ fontSize: '0.85rem', marginBottom: 12 }}>Your Text</h4>
              {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c => {
                const pct = inputFreq[c] || 0;
                return (
                  <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                    <span style={{ fontFamily: 'monospace', fontWeight: 700, minWidth: 16 }}>{c}</span>
                    <div style={{ flex: 1, height: 14, borderRadius: 4, background: 'var(--bg-secondary)', overflow: 'hidden' }}>
                      <div style={{ width: `${pct * 5}%`, height: '100%', background: '#dc2626', borderRadius: 4, transition: 'width 0.3s' }} />
                    </div>
                    <span style={{ fontFamily: 'monospace', fontSize: '0.7rem', minWidth: 40, textAlign: 'right', color: 'var(--text-secondary)' }}>{pct.toFixed(1)}%</span>
                  </div>
                );
              })}
            </div>
            <div>
              <h4 style={{ fontSize: '0.85rem', marginBottom: 12 }}>English Average</h4>
              {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c => {
                const pct = ENGLISH_FREQ[c] || 0;
                return (
                  <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                    <span style={{ fontFamily: 'monospace', fontWeight: 700, minWidth: 16 }}>{c}</span>
                    <div style={{ flex: 1, height: 14, borderRadius: 4, background: 'var(--bg-secondary)', overflow: 'hidden' }}>
                      <div style={{ width: `${pct * 5}%`, height: '100%', background: '#3b82f6', borderRadius: 4 }} />
                    </div>
                    <span style={{ fontFamily: 'monospace', fontSize: '0.7rem', minWidth: 40, textAlign: 'right', color: 'var(--text-secondary)' }}>{pct.toFixed(1)}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </ToolPage>
  );
};

export default CaesarCipher;
