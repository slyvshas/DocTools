import React, { useState, useMemo } from 'react';
import ToolPage from '../components/ToolPage';

const BASES = [
  { name: 'Binary', base: 2, prefix: '0b' },
  { name: 'Octal', base: 8, prefix: '0o' },
  { name: 'Decimal', base: 10, prefix: '' },
  { name: 'Hex', base: 16, prefix: '0x' },
  { name: 'Base32', base: 32, prefix: '' },
  { name: 'Base36', base: 36, prefix: '' },
];

const NumberBaseConverter = () => {
  const [tab, setTab] = useState('convert');
  const [input, setInput] = useState('255');
  const [fromBase, setFromBase] = useState(10);
  const [batchInput, setBatchInput] = useState('');
  const [batchFrom, setBatchFrom] = useState(10);
  const [batchTo, setBatchTo] = useState(16);
  const [bitwiseA, setBitwiseA] = useState('170');
  const [bitwiseB, setBitwiseB] = useState('85');
  const [bitwiseBits, setBitwiseBits] = useState(8);
  const [floatInput, setFloatInput] = useState('3.14');
  const [copied, setCopied] = useState('');
  const [history, setHistory] = useState(() => { try { return JSON.parse(localStorage.getItem('baseHist'))||[]; } catch { return []; }});

  const cardStyle = { background: 'var(--bg-card)', borderRadius: 12, border: '1px solid var(--border)', padding: 20, marginBottom: 16 };
  const cardHeader = { margin: '0 0 12px', fontSize: '1rem', fontWeight: 600 };
  const tabs = ['convert','bitwise','float','ascii','history'];

  const decVal = useMemo(() => {
    try { const v = parseInt(input, fromBase); return isNaN(v) ? null : v; } catch { return null; }
  }, [input, fromBase]);

  const conversions = useMemo(() => {
    if (decVal === null) return {};
    const r = {};
    BASES.forEach(b => { r[b.base] = decVal.toString(b.base).toUpperCase(); });
    return r;
  }, [decVal]);

  const bitViews = useMemo(() => {
    if (decVal === null) return {};
    const unsigned = decVal >>> 0;
    return {
      '8-bit': (unsigned & 0xFF).toString(2).padStart(8, '0'),
      '16-bit': (unsigned & 0xFFFF).toString(2).padStart(16, '0'),
      '32-bit': (unsigned >>> 0).toString(2).padStart(32, '0'),
    };
  }, [decVal]);

  const twosComp = useMemo(() => {
    if (decVal === null) return {};
    return {
      '8-bit': decVal < 0 ? ((256 + decVal) & 0xFF).toString(2).padStart(8,'0') : (decVal & 0xFF).toString(2).padStart(8,'0'),
      '16-bit': decVal < 0 ? ((65536 + decVal) & 0xFFFF).toString(2).padStart(16,'0') : (decVal & 0xFFFF).toString(2).padStart(16,'0'),
      signed8: decVal > 127 ? decVal - 256 : (decVal < -128 ? 'overflow' : decVal),
      signed16: decVal > 32767 ? decVal - 65536 : (decVal < -32768 ? 'overflow' : decVal),
    };
  }, [decVal]);

  const batchResults = useMemo(() => {
    return batchInput.split('\n').filter(l => l.trim()).map(line => {
      try {
        const v = parseInt(line.trim(), batchFrom);
        return { input: line.trim(), output: isNaN(v) ? 'Invalid' : v.toString(batchTo).toUpperCase() };
      } catch { return { input: line.trim(), output: 'Error' }; }
    });
  }, [batchInput, batchFrom, batchTo]);

  const bitwiseResults = useMemo(() => {
    const a = parseInt(bitwiseA, 10);
    const b = parseInt(bitwiseB, 10);
    if (isNaN(a) || isNaN(b)) return null;
    const mask = (1 << bitwiseBits) - 1;
    return {
      AND: { dec: (a & b) & mask, bin: ((a & b) & mask).toString(2).padStart(bitwiseBits, '0') },
      OR: { dec: (a | b) & mask, bin: ((a | b) & mask).toString(2).padStart(bitwiseBits, '0') },
      XOR: { dec: (a ^ b) & mask, bin: ((a ^ b) & mask).toString(2).padStart(bitwiseBits, '0') },
      'NOT A': { dec: (~a) & mask, bin: ((~a) & mask).toString(2).padStart(bitwiseBits, '0') },
      'NOT B': { dec: (~b) & mask, bin: ((~b) & mask).toString(2).padStart(bitwiseBits, '0') },
      'A << 1': { dec: (a << 1) & mask, bin: ((a << 1) & mask).toString(2).padStart(bitwiseBits, '0') },
      'A >> 1': { dec: (a >> 1) & mask, bin: ((a >> 1) & mask).toString(2).padStart(bitwiseBits, '0') },
    };
  }, [bitwiseA, bitwiseB, bitwiseBits]);

  const floatIEEE = useMemo(() => {
    const f = parseFloat(floatInput);
    if (isNaN(f)) return null;
    const buf32 = new ArrayBuffer(4);
    new Float32Array(buf32)[0] = f;
    const i32 = new Uint32Array(buf32)[0];
    const bin32 = i32.toString(2).padStart(32, '0');
    const buf64 = new ArrayBuffer(8);
    new Float64Array(buf64)[0] = f;
    const arr64 = new Uint32Array(buf64);
    const hi = arr64[1].toString(2).padStart(32, '0');
    const lo = arr64[0].toString(2).padStart(32, '0');
    const bin64 = hi + lo;
    return {
      float32: { sign: bin32[0], exponent: bin32.slice(1, 9), mantissa: bin32.slice(9), hex: '0x' + i32.toString(16).toUpperCase().padStart(8, '0'), full: bin32 },
      float64: { sign: bin64[0], exponent: bin64.slice(1, 12), mantissa: bin64.slice(12), hex: '0x' + arr64[1].toString(16).toUpperCase().padStart(8, '0') + arr64[0].toString(16).toUpperCase().padStart(8, '0'), full: bin64 },
    };
  }, [floatInput]);

  const copy = (text, key) => { navigator.clipboard.writeText(text); setCopied(key); setTimeout(() => setCopied(''), 1500); };

  const presets = [
    { label: '255', value: '255', base: 10 },
    { label: '0xFF', value: 'FF', base: 16 },
    { label: '42', value: '42', base: 10 },
    { label: '0b11111111', value: '11111111', base: 2 },
    { label: '1024', value: '1024', base: 10 },
    { label: 'DEADBEEF', value: 'DEADBEEF', base: 16 },
    { label: '0o777', value: '777', base: 8 },
    { label: '2147483647', value: '2147483647', base: 10 },
  ];

  return (
    <ToolPage title="Number Base Converter" description="Convert between number bases with bitwise operations, IEEE 754 float analysis, ASCII table, and batch conversion." icon="??" color="#7c3aed">
      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-btn-group">
          {tabs.map(t => (
            <button key={t} className={`pro-seg-btn ${tab===t?'active':''}`} onClick={() => setTab(t)}>
              {t === 'convert' ? '??' : t === 'bitwise' ? '?' : t === 'float' ? '??' : t === 'ascii' ? '??' : '??'} {t[0].toUpperCase()+t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {tab === 'convert' && (
        <>
          <div style={cardStyle}>
            <h3 style={cardHeader}>?? Input</h3>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12, flexWrap: 'wrap' }}>
              <input value={input} onChange={e => setInput(e.target.value)} style={{ flex: 1, minWidth: 200, padding: 12, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', fontFamily: 'monospace', fontSize: '1.1rem' }} />
              <select value={fromBase} onChange={e => setFromBase(+e.target.value)} style={{ padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
                {BASES.map(b => <option key={b.base} value={b.base}>{b.name} (base {b.base})</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {presets.map((p, i) => <button key={i} className="btn-outline btn-sm" onClick={() => { setInput(p.value); setFromBase(p.base); }}>{p.label}</button>)}
            </div>
          </div>

          {decVal !== null && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
                {BASES.map(b => (
                  <div key={b.base} style={{ ...cardStyle, marginBottom: 0, cursor: 'pointer' }} onClick={() => copy(conversions[b.base], 'conv'+b.base)}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{b.name} (base {b.base})</span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{copied === 'conv'+b.base ? '?' : '??'}</span>
                    </div>
                    <div style={{ fontFamily: 'monospace', fontSize: '1rem', wordBreak: 'break-all', color: 'var(--text-primary)' }}>{b.prefix}{conversions[b.base]}</div>
                  </div>
                ))}
              </div>

              <div style={{ ...cardStyle, marginTop: 16 }}>
                <h3 style={cardHeader}>?? Bit Analysis</h3>
                {Object.entries(bitViews).map(([label, bits]) => (
                  <div key={label} style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{label}</span>
                      <span style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{bits.replace(/(.{4})/g, '$1 ').trim()}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 1 }}>
                      {bits.split('').map((bit, i) => (
                        <div key={i} style={{ flex: 1, height: 20, background: bit === '1' ? '#7c3aed' : 'var(--bg-secondary)', borderRadius: i === 0 ? '4px 0 0 4px' : i === bits.length-1 ? '0 4px 4px 0' : 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.55rem', color: bit === '1' ? 'white' : 'var(--text-secondary)', fontWeight: 600 }}>{bit}</div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div style={cardStyle}>
                <h3 style={cardHeader}>?? Two's Complement</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div style={{ padding: 12, borderRadius: 8, background: 'var(--bg-secondary)' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Signed 8-bit</div>
                    <div style={{ fontFamily: 'monospace', fontSize: '1rem' }}>{twosComp.signed8}</div>
                    <div style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{twosComp['8-bit']}</div>
                  </div>
                  <div style={{ padding: 12, borderRadius: 8, background: 'var(--bg-secondary)' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Signed 16-bit</div>
                    <div style={{ fontFamily: 'monospace', fontSize: '1rem' }}>{twosComp.signed16}</div>
                    <div style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{twosComp['16-bit']}</div>
                  </div>
                </div>
              </div>

              <div className="pro-stats-row">
                <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{decVal}</span><span className="pro-stat-key">Decimal</span></div></div>
                <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{decVal.toString(2).length}</span><span className="pro-stat-key">Bits Used</span></div></div>
                <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{Math.ceil(decVal.toString(2).length / 8)}</span><span className="pro-stat-key">Bytes</span></div></div>
                <div className="pro-stat-chip"><span className="pro-stat-emoji">{decVal % 2 === 0 ? '?' : '?'}</span><div><span className="pro-stat-val">{decVal % 2 === 0 ? 'Yes' : 'No'}</span><span className="pro-stat-key">Even</span></div></div>
                <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{(() => { if (decVal < 2) return 'No'; for (let i=2;i<=Math.sqrt(decVal);i++) if (decVal%i===0) return 'No'; return 'Yes'; })()}</span><span className="pro-stat-key">Prime</span></div></div>
              </div>
            </>
          )}

          <div style={{ ...cardStyle, marginTop: 16 }}>
            <h3 style={cardHeader}>?? Batch Convert</h3>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12, alignItems: 'center' }}>
              <select value={batchFrom} onChange={e => setBatchFrom(+e.target.value)} style={{ padding: 8, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
                {BASES.map(b => <option key={b.base} value={b.base}>From {b.name}</option>)}
              </select>
              <span>?</span>
              <select value={batchTo} onChange={e => setBatchTo(+e.target.value)} style={{ padding: 8, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
                {BASES.map(b => <option key={b.base} value={b.base}>To {b.name}</option>)}
              </select>
            </div>
            <textarea value={batchInput} onChange={e => setBatchInput(e.target.value)} placeholder="One number per line..." style={{ width: '100%', minHeight: 80, padding: 10, fontFamily: 'monospace', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', resize: 'vertical' }} />
            {batchResults.length > 0 && (
              <div style={{ marginTop: 8 }}>
                {batchResults.map((r, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', borderRadius: 6, background: i%2 ? 'var(--bg-secondary)' : 'transparent', fontFamily: 'monospace', fontSize: '0.85rem' }}>
                    <span>{r.input}</span><span style={{ fontWeight: 600 }}>{r.output}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {tab === 'bitwise' && (
        <div style={cardStyle}>
          <h3 style={cardHeader}>? Bitwise Operations</h3>
          <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>A (decimal)</label>
              <input value={bitwiseA} onChange={e => setBitwiseA(e.target.value)} style={{ display: 'block', padding: 10, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', fontFamily: 'monospace', width: 150 }} />
            </div>
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>B (decimal)</label>
              <input value={bitwiseB} onChange={e => setBitwiseB(e.target.value)} style={{ display: 'block', padding: 10, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', fontFamily: 'monospace', width: 150 }} />
            </div>
            <div className="pro-btn-group">
              {[8, 16, 32].map(n => <button key={n} className={`pro-seg-btn ${bitwiseBits===n?'active':''}`} onClick={() => setBitwiseBits(n)}>{n}-bit</button>)}
            </div>
          </div>
          {bitwiseResults && (
            <div style={{ display: 'grid', gap: 8 }}>
              <div style={{ padding: '8px 12px', borderRadius: 8, background: 'var(--bg-secondary)', fontFamily: 'monospace', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 600 }}>A</span>
                <span>{parseInt(bitwiseA,10).toString(2).padStart(bitwiseBits,'0').replace(/(.{4})/g,'$1 ')}</span>
                <span style={{ color: 'var(--text-secondary)' }}>{bitwiseA}</span>
              </div>
              <div style={{ padding: '8px 12px', borderRadius: 8, background: 'var(--bg-secondary)', fontFamily: 'monospace', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 600 }}>B</span>
                <span>{parseInt(bitwiseB,10).toString(2).padStart(bitwiseBits,'0').replace(/(.{4})/g,'$1 ')}</span>
                <span style={{ color: 'var(--text-secondary)' }}>{bitwiseB}</span>
              </div>
              <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '4px 0' }} />
              {Object.entries(bitwiseResults).map(([op, val]) => (
                <div key={op} style={{ padding: '8px 12px', borderRadius: 8, background: 'var(--bg-secondary)', fontFamily: 'monospace', display: 'flex', justifyContent: 'space-between', cursor: 'pointer' }} onClick={() => copy(val.dec.toString(), 'bw'+op)}>
                  <span style={{ fontWeight: 600, minWidth: 60 }}>{op}</span>
                  <span>{val.bin.replace(/(.{4})/g,'$1 ')}</span>
                  <span style={{ color: 'var(--text-secondary)', minWidth: 60, textAlign: 'right' }}>{val.dec} {copied==='bw'+op ? '?' : ''}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'float' && (
        <div style={cardStyle}>
          <h3 style={cardHeader}>?? IEEE 754 Floating Point</h3>
          <input value={floatInput} onChange={e => setFloatInput(e.target.value)} placeholder="Enter a number..." style={{ width: '100%', padding: 12, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', fontFamily: 'monospace', fontSize: '1.1rem', marginBottom: 16 }} />
          {floatIEEE && (
            <>
              {['float32', 'float64'].map(type => {
                const f = floatIEEE[type];
                const is32 = type === 'float32';
                return (
                  <div key={type} style={{ marginBottom: 20, padding: 16, borderRadius: 10, background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                    <h4 style={{ margin: '0 0 12px', fontSize: '0.95rem' }}>{is32 ? '32-bit (float)' : '64-bit (double)'}</h4>
                    <div style={{ display: 'flex', gap: 2, marginBottom: 8 }}>
                      <div style={{ background: '#ef4444', color: 'white', padding: '6px 10px', borderRadius: '6px 0 0 6px', textAlign: 'center', fontFamily: 'monospace', fontSize: '0.8rem' }} title="Sign bit">
                        {f.sign}
                      </div>
                      <div style={{ background: '#3b82f6', color: 'white', padding: '6px 10px', textAlign: 'center', fontFamily: 'monospace', fontSize: '0.8rem', flex: is32 ? 8 : 11 }} title="Exponent">
                        {f.exponent}
                      </div>
                      <div style={{ background: '#22c55e', color: 'white', padding: '6px 10px', borderRadius: '0 6px 6px 0', textAlign: 'center', fontFamily: 'monospace', fontSize: '0.8rem', flex: is32 ? 23 : 52, overflow: 'hidden', textOverflow: 'ellipsis' }} title="Mantissa">
                        {f.mantissa.slice(0, 24)}{f.mantissa.length > 24 ? '...' : ''}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 16, fontSize: '0.8rem' }}>
                      <span><span style={{ color: '#ef4444' }}>¦</span> Sign: {f.sign === '0' ? '+' : '-'}</span>
                      <span><span style={{ color: '#3b82f6' }}>¦</span> Exp: {parseInt(f.exponent, 2)}</span>
                      <span>Hex: {f.hex}</span>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      )}

      {tab === 'ascii' && (
        <div style={cardStyle}>
          <h3 style={cardHeader}>?? ASCII / Unicode Table</h3>
          <div style={{ maxHeight: 500, overflowY: 'auto' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 1, fontSize: '0.75rem', fontFamily: 'monospace' }}>
              <div style={{ padding: 8, fontWeight: 700, background: 'var(--bg-secondary)', borderRadius: '8px 0 0 0' }}>Dec</div>
              <div style={{ padding: 8, fontWeight: 700, background: 'var(--bg-secondary)' }}>Hex</div>
              <div style={{ padding: 8, fontWeight: 700, background: 'var(--bg-secondary)' }}>Oct</div>
              <div style={{ padding: 8, fontWeight: 700, background: 'var(--bg-secondary)' }}>Bin</div>
              <div style={{ padding: 8, fontWeight: 700, background: 'var(--bg-secondary)', borderRadius: '0 8px 0 0' }}>Char</div>
              {Array.from({length: 128}, (_, i) => {
                const ch = i < 32 ? ['NUL','SOH','STX','ETX','EOT','ENQ','ACK','BEL','BS','TAB','LF','VT','FF','CR','SO','SI','DLE','DC1','DC2','DC3','DC4','NAK','SYN','ETB','CAN','EM','SUB','ESC','FS','GS','RS','US'][i] : i === 127 ? 'DEL' : String.fromCharCode(i);
                return (
                  <React.Fragment key={i}>
                    <div style={{ padding: '4px 8px', background: i%2 ? 'transparent' : 'var(--bg-secondary)' }}>{i}</div>
                    <div style={{ padding: '4px 8px', background: i%2 ? 'transparent' : 'var(--bg-secondary)' }}>{i.toString(16).toUpperCase().padStart(2,'0')}</div>
                    <div style={{ padding: '4px 8px', background: i%2 ? 'transparent' : 'var(--bg-secondary)' }}>{i.toString(8).padStart(3,'0')}</div>
                    <div style={{ padding: '4px 8px', background: i%2 ? 'transparent' : 'var(--bg-secondary)' }}>{i.toString(2).padStart(8,'0')}</div>
                    <div style={{ padding: '4px 8px', background: i%2 ? 'transparent' : 'var(--bg-secondary)', fontWeight: i >= 33 && i <= 126 ? 700 : 400, color: i < 32 || i === 127 ? 'var(--text-secondary)' : 'var(--text-primary)' }}>{ch}</div>
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div style={cardStyle}>
          <div style={{ display:'flex',justifyContent:'space-between',marginBottom:12 }}>
            <h3 style={cardHeader}>?? History</h3>
            <button className="btn-outline btn-sm" onClick={() => { setHistory([]); localStorage.removeItem('baseHist'); }}>??? Clear</button>
          </div>
          {history.length === 0 ? <p style={{color:'var(--text-secondary)'}}>No conversions yet.</p> : history.map((h,i) => (
            <div key={i} style={{padding:10,borderRadius:8,background:'var(--bg-secondary)',marginBottom:6,fontFamily:'monospace',fontSize:'0.85rem',border:'1px solid var(--border)'}}>
              {h.input} (base {h.base}) ? {h.result}
            </div>
          ))}
        </div>
      )}
    </ToolPage>
  );
};

export default NumberBaseConverter;
