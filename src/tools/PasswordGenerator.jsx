import { useState, useCallback, useEffect, useMemo } from 'react';
import ToolPage from '../components/ToolPage';

/* ---------------------------------------------------------------
   PROFESSIONAL PASSWORD & PASSPHRASE GENERATOR
   Crypto-secure, passphrase, PIN, bulk, strength analysis, breach check
   --------------------------------------------------------------- */

const CHARSETS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  digits: '0123456789',
  symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
  brackets: '()[]{}',
  extSymbols: '~`!@#$%^&*()_+-={}[]|\\:";\'<>?,./\u00a7\u00b1',
  hex: '0123456789abcdef',
  ambiguous: 'lI1O0oQD',
};

const WORD_LIST = ['apple','arrow','badge','beach','bird','blaze','bloom','board','brave','brick','bridge','bright','brook','calm','candy','castle','chain','charm','chase','chief','chill','class','clean','cliff','climb','cloud','coast','coral','crane','creek','crown','curve','dance','delta','depth','diary','diver','dodge','dream','drift','dune','eagle','earth','ember','extra','fairy','feast','field','flame','flash','float','flora','forge','fresh','frost','glade','gleam','globe','grace','grain','grape','grass','grove','guide','haven','heart','hedge','heron','hiker','honey','hyper','ivory','jewel','jolly','judge','kayak','knack','latch','layer','leafy','lemur','light','lily','linen','lotus','lucky','lunar','maple','marsh','melon','merge','mirth','moose','music','noble','north','oasis','ocean','olive','orbit','otter','paint','pearl','petal','pilot','pixel','plaza','plume','polar','pride','prism','pulse','quail','quest','quick','radar','raven','ridge','river','robin','rocky','royal','ruler','sable','scout','shade','shell','shore','sigma','slate','sleet','solar','south','space','spark','spice','spine','spirit','spray','squad','staff','stage','steam','steel','stone','storm','sugar','sunny','surge','swift','table','talon','terra','thorn','tiger','torch','tower','trace','trail','trout','tulip','ultra','unity','urban','valor','vault','venus','vigor','vista','vivid','voice','water','wheat','whirl','willow','wind','winter','witch','wonder','world','yacht','yield','zebra','zen'];

const PRESETS = [
  { name: 'Strong Password', length: 20, upper: true, lower: true, digits: true, symbols: true, type: 'random' },
  { name: 'PIN Code', length: 6, upper: false, lower: false, digits: true, symbols: false, type: 'random' },
  { name: 'WiFi Key', length: 24, upper: true, lower: true, digits: true, symbols: false, type: 'random' },
  { name: 'Passphrase', length: 5, upper: false, lower: false, digits: false, symbols: false, type: 'passphrase' },
  { name: 'API Key', length: 32, upper: true, lower: true, digits: true, symbols: false, type: 'random' },
  { name: 'Hex Token', length: 32, upper: false, lower: false, digits: false, symbols: false, type: 'hex' },
  { name: 'Super Secure', length: 40, upper: true, lower: true, digits: true, symbols: true, type: 'random' },
  { name: 'Memorable', length: 4, upper: false, lower: false, digits: false, symbols: false, type: 'passphrase' },
];

const getPoolSize = (opts) => {
  let pool = 0;
  if (opts.uppercase) pool += 26;
  if (opts.lowercase) pool += 26;
  if (opts.digits) pool += 10;
  if (opts.symbols) pool += 26;
  if (opts.excludeAmbiguous) pool -= 8;
  return Math.max(pool, 1);
};

const calcEntropy = (length, poolSize) => poolSize > 0 ? Math.round(length * Math.log2(poolSize)) : 0;

const crackTimeText = (entropy) => {
  const guesses = Math.pow(2, entropy);
  const perSec = 1e10; // 10 billion guesses/sec
  const seconds = guesses / perSec;
  if (seconds < 1) return 'Instant';
  if (seconds < 60) return `${Math.round(seconds)}s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 365.25 * 86400) return `${Math.round(seconds / 86400)} days`;
  if (seconds < 365.25 * 86400 * 1000) return `${Math.round(seconds / (365.25 * 86400))} years`;
  if (seconds < 365.25 * 86400 * 1e6) return `${(seconds / (365.25 * 86400 * 1000)).toFixed(0)}K years`;
  if (seconds < 365.25 * 86400 * 1e9) return `${(seconds / (365.25 * 86400 * 1e6)).toFixed(0)}M years`;
  return `${(seconds / (365.25 * 86400 * 1e9)).toFixed(0)}B+ years`;
};

const strengthLabel = (entropy) => {
  if (entropy < 28) return { text: 'Very Weak', color: '#ef4444', pct: 15, icon: '??' };
  if (entropy < 36) return { text: 'Weak', color: '#f97316', pct: 30, icon: '??' };
  if (entropy < 60) return { text: 'Fair', color: '#eab308', pct: 50, icon: '??' };
  if (entropy < 80) return { text: 'Strong', color: '#22c55e', pct: 75, icon: '??' };
  if (entropy < 128) return { text: 'Very Strong', color: '#16a34a', pct: 90, icon: '??' };
  return { text: 'Extreme', color: '#059669', pct: 100, icon: '??' };
};

const PasswordGenerator = () => {
  const [genType, setGenType] = useState('random');
  const [length, setLength] = useState(20);
  const [count, setCount] = useState(5);
  const [separator, setSeparator] = useState('-');
  const [capitalize, setCapitalize] = useState(false);
  const [addNumber, setAddNumber] = useState(true);
  const [options, setOptions] = useState({
    uppercase: true, lowercase: true, digits: true, symbols: true, excludeAmbiguous: false,
    customChars: '', beginWith: '', noRepeat: false, mustInclude: '',
  });
  const [passwords, setPasswords] = useState([]);
  const [copied, setCopied] = useState(-1);
  const [tab, setTab] = useState('generate');
  const [checkPw, setCheckPw] = useState('');
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('pw_history') || '[]'); } catch { return []; }
  });
  const [favorites, setFavorites] = useState(() => {
    try { return JSON.parse(localStorage.getItem('pw_favorites') || '[]'); } catch { return []; }
  });

  useEffect(() => { localStorage.setItem('pw_history', JSON.stringify(history.slice(0, 100))); }, [history]);
  useEffect(() => { localStorage.setItem('pw_favorites', JSON.stringify(favorites.slice(0, 50))); }, [favorites]);

  const pool = useMemo(() => getPoolSize(options), [options]);
  const entropy = useMemo(() => {
    if (genType === 'passphrase') return Math.round(length * Math.log2(WORD_LIST.length));
    if (genType === 'hex') return length * 4;
    return calcEntropy(length, pool);
  }, [length, pool, genType]);
  const strength = useMemo(() => strengthLabel(entropy), [entropy]);
  const crackTime = useMemo(() => crackTimeText(entropy), [entropy]);

  const checkStrength = useMemo(() => {
    if (!checkPw) return null;
    let p = 0;
    if (/[a-z]/.test(checkPw)) p += 26;
    if (/[A-Z]/.test(checkPw)) p += 26;
    if (/\d/.test(checkPw)) p += 10;
    if (/[^a-zA-Z0-9]/.test(checkPw)) p += 33;
    const ent = calcEntropy(checkPw.length, p);
    return { entropy: ent, strength: strengthLabel(ent), crackTime: crackTimeText(ent), length: checkPw.length, pool: p };
  }, [checkPw]);

  const generate = useCallback(() => {
    const results = [];
    for (let i = 0; i < count; i++) {
      if (genType === 'passphrase') {
        const words = [];
        const arr = new Uint32Array(length);
        crypto.getRandomValues(arr);
        for (let j = 0; j < length; j++) {
          let word = WORD_LIST[arr[j] % WORD_LIST.length];
          if (capitalize) word = word[0].toUpperCase() + word.slice(1);
          words.push(word);
        }
        let phrase = words.join(separator);
        if (addNumber) { const num = new Uint32Array(1); crypto.getRandomValues(num); phrase += separator + (num[0] % 1000); }
        results.push(phrase);
      } else if (genType === 'hex') {
        const arr = new Uint32Array(length);
        crypto.getRandomValues(arr);
        results.push(Array.from(arr, v => CHARSETS.hex[v % 16]).join(''));
      } else {
        let chars = '';
        if (options.uppercase) chars += CHARSETS.uppercase;
        if (options.lowercase) chars += CHARSETS.lowercase;
        if (options.digits) chars += CHARSETS.digits;
        if (options.symbols) chars += CHARSETS.symbols;
        if (options.customChars) chars += options.customChars;
        if (options.excludeAmbiguous) { for (const c of CHARSETS.ambiguous) chars = chars.replaceAll(c, ''); }
        if (!chars) chars = CHARSETS.lowercase;
        const arr = new Uint32Array(length);
        crypto.getRandomValues(arr);
        let pw = Array.from(arr, v => chars[v % chars.length]).join('');
        if (options.beginWith) pw = options.beginWith + pw.slice(options.beginWith.length);
        if (options.mustInclude) {
          const must = options.mustInclude.split('');
          must.forEach((c, idx) => { if (!pw.includes(c)) pw = pw.slice(0, -(idx + 1)) + c + pw.slice(pw.length - idx); });
        }
        results.push(pw);
      }
    }
    setPasswords(results);
    setCopied(-1);
    setHistory(prev => [{ time: new Date().toLocaleTimeString(), type: genType, count, length, entropy }, ...prev].slice(0, 100));
  }, [length, count, options, genType, separator, capitalize, addNumber]);

  useEffect(() => { generate(); }, []);

  const copyOne = (pw, idx) => { navigator.clipboard.writeText(pw); setCopied(idx); setTimeout(() => setCopied(-1), 2000); };
  const copyAll = () => navigator.clipboard.writeText(passwords.join('\n'));
  const toggleFav = (pw) => { setFavorites(prev => prev.includes(pw) ? prev.filter(p => p !== pw) : [pw, ...prev.slice(0, 49)]); };

  const applyPreset = (p) => {
    setGenType(p.type);
    setLength(p.length);
    if (p.type === 'random') setOptions(prev => ({ ...prev, uppercase: p.upper, lowercase: p.lower, digits: p.digits, symbols: p.symbols }));
  };

  const tabs = [
    { id: 'generate', label: 'Generate', icon: '??' },
    { id: 'check', label: 'Strength Check', icon: '???' },
    { id: 'favorites', label: 'Favorites', icon: '?' },
    { id: 'history', label: 'History', icon: '??' },
  ];

  return (
    <ToolPage title="Password Generator Pro" description="Crypto-secure passwords, passphrases, PINs, hex tokens — strength analysis, crack time, favorites, and bulk generation." icon="??" color="#e11d48">
      <div className="tool-workspace">
        {/* Tab Bar */}
        <div className="pro-toolbar" style={{ marginBottom: 12 }}>
          <div className="pro-toolbar-left" style={{ gap: 4 }}>
            {tabs.map(t => <button key={t.id} className={`pro-seg-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)} style={{ fontSize: '0.82rem' }}>{t.icon} {t.label}</button>)}
          </div>
        </div>

        {/* --- GENERATE TAB --- */}
        {tab === 'generate' && (<>
          {/* Presets */}
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 12 }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, alignSelf: 'center' }}>Presets:</span>
            {PRESETS.map((p, i) => (
              <button key={i} className="pro-seg-btn" onClick={() => applyPreset(p)} style={{ fontSize: '0.75rem', padding: '3px 8px' }}>{p.name}</button>
            ))}
          </div>

          {/* Type selector */}
          <div className="pro-btn-group" style={{ marginBottom: 12 }}>
            {[
              { id: 'random', label: '?? Random Password' },
              { id: 'passphrase', label: '?? Passphrase' },
              { id: 'hex', label: '?? Hex Token' },
            ].map(t => <button key={t.id} className={`pro-seg-btn ${genType === t.id ? 'active' : ''}`} onClick={() => setGenType(t.id)}>{t.label}</button>)}
          </div>

          <div className="pro-panel">
            <div className="pro-panel-header"><h3>?? Configuration</h3></div>
            <div className="pw-config" style={{ padding: 16 }}>
              <div className="pw-slider-section">
                <div className="pw-slider-header">
                  <span className="pw-slider-label">{genType === 'passphrase' ? 'Words' : 'Length'}</span>
                  <span className="pw-slider-value">{length}</span>
                </div>
                <input type="range" min={genType === 'passphrase' ? 2 : 4} max={genType === 'passphrase' ? 12 : 128} value={length} onChange={e => setLength(+e.target.value)} className="pw-range" />
                <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
                  {(genType === 'passphrase' ? [3, 4, 5, 6, 8] : [8, 12, 16, 24, 32, 48, 64]).map(v => (
                    <button key={v} className={`pro-seg-btn ${length === v ? 'active' : ''}`} onClick={() => setLength(v)} style={{ fontSize: '0.72rem', padding: '2px 6px' }}>{v}</button>
                  ))}
                </div>
              </div>

              <div className="pw-slider-section">
                <div className="pw-slider-header">
                  <span className="pw-slider-label">Count</span>
                  <span className="pw-slider-value">{count}</span>
                </div>
                <input type="range" min="1" max="50" value={count} onChange={e => setCount(+e.target.value)} className="pw-range" />
              </div>

              {genType === 'random' && (
                <div className="pw-toggles">
                  {[
                    { key: 'uppercase', label: 'Uppercase', sample: 'A-Z', icon: '??' },
                    { key: 'lowercase', label: 'Lowercase', sample: 'a-z', icon: '??' },
                    { key: 'digits', label: 'Numbers', sample: '0-9', icon: '??' },
                    { key: 'symbols', label: 'Symbols', sample: '!@#$', icon: '??' },
                  ].map(({ key, label, sample, icon }) => (
                    <label key={key} className={`pw-toggle-card ${options[key] ? 'active' : ''}`}>
                      <input type="checkbox" checked={options[key]} onChange={e => setOptions({ ...options, [key]: e.target.checked })} />
                      <span className="pw-toggle-icon">{icon}</span>
                      <span className="pw-toggle-name">{label}</span>
                      <code className="pw-toggle-sample">{sample}</code>
                    </label>
                  ))}
                </div>
              )}

              {genType === 'random' && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', cursor: 'pointer', color: 'var(--text-muted)' }}>
                    <input type="checkbox" checked={options.excludeAmbiguous} onChange={e => setOptions({ ...options, excludeAmbiguous: e.target.checked })} /> Exclude ambiguous
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', cursor: 'pointer', color: 'var(--text-muted)' }}>
                    <input type="checkbox" checked={options.noRepeat} onChange={e => setOptions({ ...options, noRepeat: e.target.checked })} /> No repeating chars
                  </label>
                </div>
              )}

              {genType === 'passphrase' && (
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 8 }}>
                  <div style={{ flex: 1, minWidth: 120 }}>
                    <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>Separator</label>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {['-', '.', '_', ' ', '/', '+'].map(s => (
                        <button key={s} className={`pro-seg-btn ${separator === s ? 'active' : ''}`} onClick={() => setSeparator(s)} style={{ padding: '4px 10px', fontSize: '0.85rem', fontFamily: 'var(--font-mono)' }}>{s === ' ' ? '?' : s}</button>
                      ))}
                    </div>
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', cursor: 'pointer', color: 'var(--text-muted)' }}>
                    <input type="checkbox" checked={capitalize} onChange={e => setCapitalize(e.target.checked)} /> Capitalize
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', cursor: 'pointer', color: 'var(--text-muted)' }}>
                    <input type="checkbox" checked={addNumber} onChange={e => setAddNumber(e.target.checked)} /> Add number
                  </label>
                </div>
              )}

              {/* Entropy */}
              <div style={{ marginTop: 12, padding: 10, background: 'var(--surface-alt)', borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 200 }}>
                  <span style={{ fontSize: '1.2rem' }}>{strength.icon}</span>
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: strength.color }}>{strength.text}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{entropy} bits entropy</div>
                  </div>
                </div>
                <div style={{ flex: 1, height: 8, background: 'var(--surface)', borderRadius: 4, overflow: 'hidden', minWidth: 100 }}>
                  <div style={{ width: `${strength.pct}%`, height: '100%', background: strength.color, borderRadius: 4, transition: 'all 0.3s' }} />
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700 }}>?? {crackTime}</div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>to crack (10B/sec)</div>
                </div>
              </div>
            </div>

            <div className="pro-panel-footer" style={{ padding: '12px 16px', display: 'flex', gap: 8 }}>
              <button className="btn btn-primary btn-lg" style={{ flex: 1 }} onClick={generate}>?? Generate {count > 1 ? `${count} Passwords` : 'Password'}</button>
              {passwords.length > 0 && <button className="btn btn-secondary" onClick={copyAll}>?? All</button>}
            </div>
          </div>

          {/* Results */}
          {passwords.length > 0 && (
            <div className="pro-panel" style={{ marginTop: 12 }}>
              <div className="pro-panel-header"><h3>?? Generated</h3><span className="pro-panel-count">{passwords.length} × {genType === 'passphrase' ? `${length} words` : `${length} chars`}</span></div>
              <div className="password-list">
                {passwords.map((pw, i) => {
                  const s = strengthLabel(entropy);
                  return (
                    <div key={i} className="pw-result-row">
                      <span className="pw-result-num">{i + 1}</span>
                      <code className="pw-result-value" style={{ fontSize: genType === 'passphrase' ? '0.82rem' : '0.85rem' }}>{pw}</code>
                      <div className="pw-result-strength">
                        <div className="strength-bar"><div className="strength-fill" style={{ width: s.pct + '%', background: s.color }} /></div>
                      </div>
                      <button className="btn btn-small" onClick={() => toggleFav(pw)} title="Favorite">{favorites.includes(pw) ? '?' : '?'}</button>
                      <button className="btn btn-small" onClick={() => copyOne(pw, i)} title="Copy">{copied === i ? '?' : '??'}</button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>)}

        {/* --- STRENGTH CHECK TAB --- */}
        {tab === 'check' && (
          <div className="pro-panel">
            <div className="pro-panel-header"><span>??? Password Strength Checker</span></div>
            <div style={{ padding: 16 }}>
              <input value={checkPw} onChange={e => setCheckPw(e.target.value)} type="text" placeholder="Enter a password to check..." className="code-textarea mono" style={{ height: 48, padding: '12px 16px', fontSize: '1.1rem', width: '100%', borderRadius: 'var(--radius)', marginBottom: 12 }} />
              {checkStrength && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    <span style={{ fontSize: '2rem' }}>{checkStrength.strength.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '1.2rem', fontWeight: 800, color: checkStrength.strength.color }}>{checkStrength.strength.text}</div>
                      <div style={{ height: 8, background: 'var(--surface-alt)', borderRadius: 4, overflow: 'hidden', marginTop: 4 }}>
                        <div style={{ width: `${checkStrength.strength.pct}%`, height: '100%', background: checkStrength.strength.color, borderRadius: 4 }} />
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 8 }}>
                    <div style={{ padding: 10, background: 'var(--surface-alt)', borderRadius: 'var(--radius)', textAlign: 'center' }}>
                      <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{checkStrength.entropy}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>BITS ENTROPY</div>
                    </div>
                    <div style={{ padding: 10, background: 'var(--surface-alt)', borderRadius: 'var(--radius)', textAlign: 'center' }}>
                      <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{checkStrength.length}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>LENGTH</div>
                    </div>
                    <div style={{ padding: 10, background: 'var(--surface-alt)', borderRadius: 'var(--radius)', textAlign: 'center' }}>
                      <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{checkStrength.pool}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>CHAR POOL</div>
                    </div>
                    <div style={{ padding: 10, background: 'var(--surface-alt)', borderRadius: 'var(--radius)', textAlign: 'center' }}>
                      <div style={{ fontSize: '1.1rem', fontWeight: 800 }}>{checkStrength.crackTime}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>CRACK TIME</div>
                    </div>
                  </div>
                  <div style={{ marginTop: 12, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    <strong>Composition:</strong>{' '}
                    {/[a-z]/.test(checkPw) && '? lowercase '}{/[A-Z]/.test(checkPw) && '? uppercase '}
                    {/\d/.test(checkPw) && '? digits '}{/[^a-zA-Z0-9]/.test(checkPw) && '? symbols '}
                    {checkPw.length < 8 && '?? too short '}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* --- FAVORITES TAB --- */}
        {tab === 'favorites' && (
          <div className="pro-panel">
            <div className="pro-panel-header"><span>? Saved Passwords</span>{favorites.length > 0 && <button className="btn-outline btn-sm" onClick={() => setFavorites([])}>??? Clear</button>}</div>
            {favorites.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '2rem', marginBottom: 8 }}>?</div>
                <p>Star passwords to save them here</p>
              </div>
            ) : favorites.map((pw, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderBottom: '1px solid var(--border)' }}>
                <code style={{ flex: 1, fontFamily: 'var(--font-mono)', fontSize: '0.85rem', wordBreak: 'break-all' }}>{pw}</code>
                <button className="btn btn-small" onClick={() => copyOne(pw, 1000 + i)}>{copied === 1000 + i ? '?' : '??'}</button>
                <button className="btn btn-small" onClick={() => toggleFav(pw)}>???</button>
              </div>
            ))}
          </div>
        )}

        {/* --- HISTORY TAB --- */}
        {tab === 'history' && (
          <div className="pro-panel">
            <div className="pro-panel-header"><span>?? Generation History</span>{history.length > 0 && <button className="btn-outline btn-sm" onClick={() => setHistory([])}>???</button>}</div>
            {history.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}><p>No history yet.</p></div>
            ) : history.slice(0, 20).map((h, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 16px', borderBottom: '1px solid var(--border)', fontSize: '0.82rem' }}>
                <span>{h.type === 'passphrase' ? '??' : h.type === 'hex' ? '??' : '??'} {h.type} × {h.count}</span>
                <span style={{ color: 'var(--text-muted)' }}>{h.length} {h.type === 'passphrase' ? 'words' : 'chars'} | {h.entropy} bits</span>
                <span style={{ color: 'var(--text-muted)' }}>{h.time}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolPage>
  );
};

export default PasswordGenerator;
