import React, { useState, useMemo, useCallback, useEffect } from 'react';
import ToolPage from '../components/ToolPage';

/* ---------------------------------------------------------------
   PROFESSIONAL UUID / ID GENERATOR
   v4, v7, ULID, nanoid, CUID, snowflake-like, validator, batch, history
   --------------------------------------------------------------- */

const HEX = '0123456789abcdef';
const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const NANO_ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

const generateV4 = () => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = crypto.getRandomValues(new Uint8Array(1))[0] % 16; return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16); });

const generateV7 = () => {
  const now = Date.now();
  const hex = now.toString(16).padStart(12, '0');
  const rest = Array.from(crypto.getRandomValues(new Uint8Array(8)), b => HEX[b % 16]).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-7${rest.slice(0, 3)}-${HEX[(crypto.getRandomValues(new Uint8Array(1))[0] % 4) + 8]}${rest.slice(3, 6)}-${rest.slice(6)}${Array.from(crypto.getRandomValues(new Uint8Array(6)), b => HEX[b % 16]).join('')}`;
};

const generateNil = () => '00000000-0000-0000-0000-000000000000';

const generateULID = () => {
  const t = Date.now();
  let ts = '';
  let time = t;
  for (let i = 9; i >= 0; i--) { ts = CROCKFORD[time % 32] + ts; time = Math.floor(time / 32); }
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => CROCKFORD[b % 32]).join('').slice(0, 16);
  return ts + rand;
};

const generateNanoId = (size = 21) => Array.from(crypto.getRandomValues(new Uint8Array(size)), b => NANO_ALPHA[b % 64]).join('');

const generateShortId = () => {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), b => chars[b % 36]).join('');
};

const generateSnowflake = () => {
  const epoch = 1609459200000n;
  const now = BigInt(Date.now()) - epoch;
  const rand = BigInt(crypto.getRandomValues(new Uint32Array(1))[0] % 4096);
  return ((now << 22n) | rand).toString();
};

const GENERATORS = [
  { id: 'v4', label: '?? UUID v4', desc: 'Random (RFC 4122)', fn: generateV4 },
  { id: 'v7', label: '? UUID v7', desc: 'Timestamp-based', fn: generateV7 },
  { id: 'nil', label: '? Nil UUID', desc: 'All zeros', fn: generateNil },
  { id: 'ulid', label: '?? ULID', desc: 'Sortable, Crockford Base32', fn: generateULID },
  { id: 'nanoid', label: '?? NanoID', desc: 'URL-safe, 21 chars', fn: () => generateNanoId(21) },
  { id: 'short', label: '?? Short ID', desc: '8-char alphanumeric', fn: generateShortId },
  { id: 'snowflake', label: '?? Snowflake', desc: 'Twitter-style numeric', fn: generateSnowflake },
];

const FORMATS = [
  { id: 'standard', label: 'abc-def', fn: u => u },
  { id: 'uppercase', label: 'ABC-DEF', fn: u => u.toUpperCase() },
  { id: 'noDashes', label: 'abcdef', fn: u => u.replace(/-/g, '') },
  { id: 'braces', label: '{abc}', fn: u => `{${u}}` },
  { id: 'urn', label: 'urn:uuid:', fn: u => `urn:uuid:${u}` },
  { id: 'quotes', label: '"abc"', fn: u => `"${u}"` },
];

const validateUuid = (s) => {
  const v4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const v7 = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const nil = /^0{8}-0{4}-0{4}-0{4}-0{12}$/;
  const generic = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (nil.test(s)) return { valid: true, version: 'Nil' };
  if (v4.test(s)) return { valid: true, version: 'v4' };
  if (v7.test(s)) return { valid: true, version: 'v7' };
  if (generic.test(s)) return { valid: true, version: 'Unknown version' };
  return { valid: false, version: null };
};

const UuidGenerator = () => {
  const [genType, setGenType] = useState('v4');
  const [count, setCount] = useState(5);
  const [format, setFormat] = useState('standard');
  const [ids, setIds] = useState([]);
  const [copied, setCopied] = useState(null);
  const [tab, setTab] = useState('generate');
  const [validateInput, setValidateInput] = useState('');
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('uuid_history') || '[]'); } catch { return []; }
  });
  const [separator, setSeparator] = useState('newline');

  useEffect(() => { localStorage.setItem('uuid_history', JSON.stringify(history.slice(0, 50))); }, [history]);

  const generator = useMemo(() => GENERATORS.find(g => g.id === genType), [genType]);
  const formatter = useMemo(() => FORMATS.find(f => f.id === format)?.fn || (u => u), [format]);

  const generate = useCallback(() => {
    const list = Array.from({ length: count }, () => generator.fn());
    setIds(list);
    setHistory(prev => [{ type: genType, count, time: new Date().toLocaleTimeString(), sample: list[0]?.slice(0, 20) }, ...prev].slice(0, 50));
  }, [count, generator, genType]);

  useEffect(() => { generate(); }, []);

  const copyOne = (idx) => { navigator.clipboard.writeText(formatter(ids[idx])); setCopied(idx); setTimeout(() => setCopied(null), 1500); };
  const copyAll = () => {
    const sep = separator === 'newline' ? '\n' : separator === 'comma' ? ', ' : separator === 'json' ? '' : '\n';
    const text = separator === 'json' ? JSON.stringify(ids.map(formatter), null, 2) : ids.map(formatter).join(sep);
    navigator.clipboard.writeText(text);
    setCopied('all'); setTimeout(() => setCopied(null), 1500);
  };

  const validation = useMemo(() => {
    if (!validateInput.trim()) return null;
    return validateUuid(validateInput.trim());
  }, [validateInput]);

  const tabs = [
    { id: 'generate', label: 'Generate', icon: '??' },
    { id: 'validate', label: 'Validate', icon: '?' },
    { id: 'history', label: 'History', icon: '??' },
  ];

  return (
    <ToolPage title="UUID Generator Pro" description="Generate UUIDs v4/v7, ULIDs, NanoIDs, Short IDs, Snowflakes — with validation, bulk export, and history." icon="??" color="#0d9488">
      <div className="tool-workspace">
        <div className="pro-toolbar" style={{ marginBottom: 8 }}>
          <div className="pro-toolbar-left" style={{ gap: 4 }}>
            {tabs.map(t => <button key={t.id} className={`pro-seg-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)} style={{ fontSize: '0.82rem' }}>{t.icon} {t.label}</button>)}
          </div>
        </div>

        {tab === 'generate' && (<>
          <div className="pro-panel">
            <div className="pro-panel-header"><h3>?? Generator</h3><button className="btn btn-primary btn-sm" onClick={generate}>?? Generate</button></div>
            <div style={{ padding: 16 }}>
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontWeight: 600, fontSize: '0.82rem', marginBottom: 6 }}>ID Type</div>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {GENERATORS.map(g => (
                    <button key={g.id} className={`pro-seg-btn ${genType === g.id ? 'active' : ''}`} onClick={() => setGenType(g.id)} style={{ padding: '5px 10px', fontSize: '0.78rem' }}>
                      {g.label}
                    </button>
                  ))}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>{generator.desc}</div>
              </div>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.78rem', marginBottom: 4 }}>Count</div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {[1, 5, 10, 25, 50, 100].map(v => (
                      <button key={v} className={`pro-seg-btn ${count === v ? 'active' : ''}`} onClick={() => setCount(v)} style={{ padding: '3px 8px', fontSize: '0.78rem' }}>{v}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.78rem', marginBottom: 4 }}>Format</div>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {FORMATS.map(f => (
                      <button key={f.id} className={`pro-seg-btn ${format === f.id ? 'active' : ''}`} onClick={() => setFormat(f.id)} style={{ padding: '3px 8px', fontSize: '0.72rem' }}>{f.label}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.78rem', marginBottom: 4 }}>Copy as</div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {[['newline','Lines'],['comma','CSV'],['json','JSON']].map(([v,l]) => (
                      <button key={v} className={`pro-seg-btn ${separator === v ? 'active' : ''}`} onClick={() => setSeparator(v)} style={{ padding: '3px 8px', fontSize: '0.72rem' }}>{l}</button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {ids.length > 0 && (
            <div className="pro-panel" style={{ marginTop: 8 }}>
              <div className="pro-panel-header"><h3>{ids.length} IDs Generated</h3><button className="btn btn-primary btn-sm" onClick={copyAll}>{copied === 'all' ? '? Copied!' : '?? Copy All'}</button></div>
              <div style={{ maxHeight: 400, overflow: 'auto' }}>
                {ids.map((id, i) => (
                  <div key={i} className="pw-result-row" onClick={() => copyOne(i)} style={{ cursor: 'pointer' }}>
                    <span className="pw-result-num">{i + 1}</span>
                    <code className="pw-result-value" style={{ fontSize: '0.82rem' }}>{formatter(id)}</code>
                    <span style={{ marginLeft: 'auto', fontSize: '0.8rem', opacity: 0.6 }}>{copied === i ? '?' : '??'}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>)}

        {tab === 'validate' && (
          <div className="pro-panel">
            <div className="pro-panel-header"><h3>? UUID Validator</h3></div>
            <div style={{ padding: 16 }}>
              <input value={validateInput} onChange={e => setValidateInput(e.target.value)} placeholder="Paste a UUID to validate..." className="code-textarea mono" style={{ height: 44, padding: '10px 14px', width: '100%', marginBottom: 12, fontSize: '1rem' }} />
              {validation && (
                <div style={{ padding: 16, background: validation.valid ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', borderRadius: 'var(--radius)', fontSize: '0.9rem' }}>
                  {validation.valid ? <><span style={{ fontSize: '1.5rem' }}>?</span> <strong>Valid UUID</strong> — Version: <strong>{validation.version}</strong></> : <><span style={{ fontSize: '1.5rem' }}>?</span> <strong>Invalid UUID format</strong></>}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'history' && (
          <div className="pro-panel">
            <div className="pro-panel-header"><h3>?? History</h3>{history.length > 0 && <button className="btn-outline btn-sm" onClick={() => setHistory([])}>???</button>}</div>
            {history.length === 0 ? <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>No history yet.</div> :
              history.map((h, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, padding: '6px 16px', borderBottom: '1px solid var(--border)', fontSize: '0.78rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>{h.time}</span>
                  <span style={{ color: 'var(--primary)', fontWeight: 600, textTransform: 'uppercase' }}>{h.type}</span>
                  <span>x{h.count}</span>
                  <code style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>{h.sample}...</code>
                </div>
              ))}
          </div>
        )}
      </div>
    </ToolPage>
  );
};

export default UuidGenerator;
