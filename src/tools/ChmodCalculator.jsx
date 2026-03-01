import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const ChmodCalculator = () => {
  const [perms, setPerms] = useState({ owner: { r: true, w: true, x: false }, group: { r: true, w: false, x: false }, others: { r: true, w: false, x: false } });
  const [special, setSpecial] = useState({ setuid: false, setgid: false, sticky: false });
  const [numericInput, setNumericInput] = useState('');
  const [copied, setCopied] = useState('');

  const togglePerm = (who, perm) => setPerms(p => ({ ...p, [who]: { ...p[who], [perm]: !p[who][perm] } }));

  const getOctal = (p) => (p.r ? 4 : 0) + (p.w ? 2 : 0) + (p.x ? 1 : 0);
  const getSpecialOctal = () => (special.setuid ? 4 : 0) + (special.setgid ? 2 : 0) + (special.sticky ? 1 : 0);

  const octalStr = () => {
    const sp = getSpecialOctal();
    return (sp > 0 ? sp.toString() : '') + getOctal(perms.owner) + '' + getOctal(perms.group) + '' + getOctal(perms.others);
  };

  const symbolicStr = () => {
    const sym = (p) => (p.r ? 'r' : '-') + (p.w ? 'w' : '-') + (p.x ? 'x' : '-');
    return sym(perms.owner) + sym(perms.group) + sym(perms.others);
  };

  const applyNumeric = () => {
    const n = numericInput.trim();
    if (!/^[0-7]{3,4}$/.test(n)) return;
    const digits = n.length === 4 ? n : '0' + n;
    const sp = parseInt(digits[0]);
    const o = parseInt(digits[1]);
    const g = parseInt(digits[2]);
    const t = parseInt(digits[3]);
    const fromOctal = (v) => ({ r: !!(v & 4), w: !!(v & 2), x: !!(v & 1) });
    setPerms({ owner: fromOctal(o), group: fromOctal(g), others: fromOctal(t) });
    setSpecial({ setuid: !!(sp & 4), setgid: !!(sp & 2), sticky: !!(sp & 1) });
  };

  const presets = [
    { label: '755', desc: 'Standard directory/exec', perms: '755' },
    { label: '644', desc: 'Standard file', perms: '644' },
    { label: '777', desc: 'Full access', perms: '777' },
    { label: '600', desc: 'Owner only', perms: '600' },
    { label: '700', desc: 'Owner only (exec)', perms: '700' },
    { label: '444', desc: 'Read-only all', perms: '444' },
    { label: '666', desc: 'Read-write all', perms: '666' },
    { label: '1777', desc: 'Sticky /tmp', perms: '1777' },
  ];

  const applyPreset = (p) => { setNumericInput(p); const temp = numericInput; setNumericInput(p); setTimeout(() => { const digits = p.length === 4 ? p : '0' + p; const sp = parseInt(digits[0]); const o = parseInt(digits[1]); const g = parseInt(digits[2]); const t = parseInt(digits[3]); const fromOctal = (v) => ({ r: !!(v & 4), w: !!(v & 2), x: !!(v & 1) }); setPerms({ owner: fromOctal(o), group: fromOctal(g), others: fromOctal(t) }); setSpecial({ setuid: !!(sp & 4), setgid: !!(sp & 2), sticky: !!(sp & 1) }); }, 0); };

  const copy = (text, label) => { navigator.clipboard.writeText(text); setCopied(label); setTimeout(() => setCopied(''), 2000); };

  const who = ['owner', 'group', 'others'];
  const permLabels = [{ key: 'r', label: 'Read', icon: '📖' }, { key: 'w', label: 'Write', icon: '✏️' }, { key: 'x', label: 'Execute', icon: '⚡' }];

  return (
    <ToolPage title="Chmod Calculator" description="Calculate file permissions with an interactive visual builder, common presets, and instant conversion." icon="🔐" color="#7c3aed">
      <div className="pro-panel" style={{ marginBottom: 16 }}>
        <div className="pro-panel-header"><span>📊 Result</span></div>
        <div style={{ padding: 20, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 20, textAlign: 'center' }}>
          <div style={{ cursor: 'pointer' }} onClick={() => copy('chmod ' + octalStr(), 'octal')}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Octal</div>
            <div className="mono" style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--accent-primary)' }}>chmod {octalStr()}</div>
            {copied === 'octal' && <span style={{ fontSize: '0.8rem' }}>✅ Copied</span>}
          </div>
          <div style={{ width: 1, background: 'var(--border-color)' }} />
          <div style={{ cursor: 'pointer' }} onClick={() => copy(symbolicStr(), 'sym')}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Symbolic</div>
            <div className="mono" style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--accent-primary)' }}>{symbolicStr()}</div>
            {copied === 'sym' && <span style={{ fontSize: '0.8rem' }}>✅ Copied</span>}
          </div>
        </div>
      </div>

      <div className="pro-panel" style={{ marginBottom: 16 }}>
        <div className="pro-panel-header"><span>🔧 Permission Matrix</span></div>
        <div style={{ padding: 16, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '10px 16px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.85rem' }}></th>
                {permLabels.map(pl => (
                  <th key={pl.key} style={{ textAlign: 'center', padding: '10px 16px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{pl.icon} {pl.label}</th>
                ))}
                <th style={{ textAlign: 'center', padding: '10px 16px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Octal</th>
              </tr>
            </thead>
            <tbody>
              {who.map(w => (
                <tr key={w} style={{ borderTop: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600, textTransform: 'capitalize', fontSize: '0.92rem' }}>{w === 'owner' ? '👤' : w === 'group' ? '👥' : '🌍'} {w}</td>
                  {permLabels.map(pl => (
                    <td key={pl.key} style={{ textAlign: 'center', padding: '12px 16px' }}>
                      <button onClick={() => togglePerm(w, pl.key)} style={{ width: 44, height: 44, borderRadius: 10, border: `2px solid ${perms[w][pl.key] ? 'var(--accent-primary)' : 'var(--border-color)'}`, background: perms[w][pl.key] ? 'var(--accent-primary)' : 'transparent', color: perms[w][pl.key] ? '#fff' : 'var(--text-secondary)', fontSize: '1.1rem', cursor: 'pointer', transition: 'all 0.15s' }}>
                        {perms[w][pl.key] ? '✓' : '—'}
                      </button>
                    </td>
                  ))}
                  <td style={{ textAlign: 'center', padding: '12px 16px' }}>
                    <span className="mono" style={{ fontSize: '1.5rem', fontWeight: 700 }}>{getOctal(perms[w])}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16, marginBottom: 16 }}>
        <div className="pro-panel">
          <div className="pro-panel-header"><span>🎯 Special Bits</span></div>
          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[{ key: 'setuid', label: 'Set UID', icon: '🔑', desc: 'Run as file owner' }, { key: 'setgid', label: 'Set GID', icon: '🔑', desc: 'Run as group owner' }, { key: 'sticky', label: 'Sticky Bit', icon: '📌', desc: 'Only owner can delete' }].map(s => (
              <label key={s.key} className="pw-toggle-card" style={{ cursor: 'pointer' }} onClick={() => setSpecial(sp => ({ ...sp, [s.key]: !sp[s.key] }))}>
                <span className="pw-toggle-icon">{s.icon}</span>
                <span className="pw-toggle-name">{s.label}</span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', flex: 1 }}>{s.desc}</span>
                <span style={{ fontSize: '1.2rem' }}>{special[s.key] ? '✅' : '⬜'}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="pro-panel">
          <div className="pro-panel-header"><span>🔢 Numeric Input</span></div>
          <div style={{ padding: 16 }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <input value={numericInput} onChange={e => setNumericInput(e.target.value)} placeholder="e.g. 755" className="code-textarea mono" style={{ height: 44, padding: '10px 14px', fontSize: '1.2rem', flex: 1 }} maxLength={4} />
              <button className="btn btn-primary" onClick={applyNumeric}>Apply</button>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {presets.map(p => (
                <button key={p.label} className="pro-seg-btn" onClick={() => applyPreset(p.perms)} title={p.desc} style={{ padding: '4px 10px', fontSize: '0.82rem' }}>{p.label}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="pro-panel">
        <div className="pro-panel-header"><span>📋 Commands</span></div>
        <div style={{ padding: 12 }}>
          {[
            { label: 'Set permission', cmd: `chmod ${octalStr()} filename` },
            { label: 'Recursive', cmd: `chmod -R ${octalStr()} directory/` },
            { label: 'Symbolic', cmd: `chmod u=${symbolicStr().slice(0,3).replace(/-/g,'')},g=${symbolicStr().slice(3,6).replace(/-/g,'')},o=${symbolicStr().slice(6).replace(/-/g,'')} filename` },
          ].map(c => (
            <div key={c.label} className="pw-result-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', cursor: 'pointer' }} onClick={() => copy(c.cmd, c.label)}>
              <span style={{ fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{c.label}</span>
              <span className="mono" style={{ fontSize: '0.88rem' }}>{c.cmd}</span>
              {copied === c.label && <span style={{ fontSize: '0.8rem' }}>✅</span>}
            </div>
          ))}
        </div>
      </div>
    </ToolPage>
  );
};

export default ChmodCalculator;
