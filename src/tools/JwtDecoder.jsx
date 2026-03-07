import React, { useState, useMemo, useEffect } from 'react';
import ToolPage from '../components/ToolPage';

const KNOWN_CLAIMS = {
  iss: { label: 'Issuer', desc: 'Principal that issued the JWT' },
  sub: { label: 'Subject', desc: 'Principal subject of the JWT' },
  aud: { label: 'Audience', desc: 'Recipients that the JWT is intended for' },
  exp: { label: 'Expiration Time', desc: 'Time after which the JWT expires' },
  nbf: { label: 'Not Before', desc: 'Time before which the JWT must not be accepted' },
  iat: { label: 'Issued At', desc: 'Time at which the JWT was issued' },
  jti: { label: 'JWT ID', desc: 'Unique identifier for the JWT' },
  name: { label: 'Full Name', desc: 'Full name of the user' },
  email: { label: 'Email', desc: 'Email address of the user' },
  email_verified: { label: 'Email Verified', desc: 'Whether the email is verified' },
  picture: { label: 'Picture', desc: 'URL of the user profile picture' },
  role: { label: 'Role', desc: 'User role or permission level' },
  roles: { label: 'Roles', desc: 'List of user roles' },
  scope: { label: 'Scope', desc: 'OAuth scopes granted' },
  azp: { label: 'Authorized Party', desc: 'Party to which the ID Token was issued' },
  at_hash: { label: 'Access Token Hash', desc: 'Hash of the access token' },
  nonce: { label: 'Nonce', desc: 'Value used to associate client session' },
};

const ALGORITHMS = {
  HS256: { name: 'HMAC SHA-256', type: 'Symmetric', strength: 'Standard' },
  HS384: { name: 'HMAC SHA-384', type: 'Symmetric', strength: 'Strong' },
  HS512: { name: 'HMAC SHA-512', type: 'Symmetric', strength: 'Very Strong' },
  RS256: { name: 'RSA SHA-256', type: 'Asymmetric', strength: 'Standard' },
  RS384: { name: 'RSA SHA-384', type: 'Asymmetric', strength: 'Strong' },
  RS512: { name: 'RSA SHA-512', type: 'Asymmetric', strength: 'Very Strong' },
  ES256: { name: 'ECDSA P-256', type: 'Asymmetric', strength: 'Standard' },
  ES384: { name: 'ECDSA P-384', type: 'Asymmetric', strength: 'Strong' },
  ES512: { name: 'ECDSA P-521', type: 'Asymmetric', strength: 'Very Strong' },
  PS256: { name: 'RSA-PSS SHA-256', type: 'Asymmetric', strength: 'Standard' },
  EdDSA: { name: 'Edwards-curve DSA', type: 'Asymmetric', strength: 'Very Strong' },
  none: { name: 'No Signature', type: 'None', strength: '?? Unsafe' },
};

const JwtDecoder = () => {
  const [token, setToken] = useState('');
  const [decoded, setDecoded] = useState(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('decode');
  const [copiedPart, setCopiedPart] = useState(null);
  const [history, setHistory] = useState(() => { try { return JSON.parse(localStorage.getItem('jwt_history') || '[]'); } catch { return []; } });
  const [now, setNow] = useState(Math.floor(Date.now() / 1000));
  const [builderHeader, setBuilderHeader] = useState(JSON.stringify({ alg: 'HS256', typ: 'JWT' }, null, 2));
  const [builderPayload, setBuilderPayload] = useState(JSON.stringify({ sub: '1234567890', name: 'John Doe', iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 3600 }, null, 2));

  useEffect(() => { const t = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000); return () => clearInterval(t); }, []);
  useEffect(() => { localStorage.setItem('jwt_history', JSON.stringify(history.slice(0, 30))); }, [history]);

  const decodeBase64 = (str) => {
    const base64 = str.replace(/-/g, '+').replace(/_/g, '/');
    const pad = base64.length % 4;
    const padded = pad ? base64 + '='.repeat(4 - pad) : base64;
    return JSON.parse(atob(padded));
  };

  const encodeBase64 = (obj) => {
    return btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  };

  const decode = (jwt) => {
    setToken(jwt);
    setError('');
    setDecoded(null);
    if (!jwt.trim()) return;
    const parts = jwt.trim().split('.');
    if (parts.length !== 3) { setError('Invalid JWT: Expected 3 parts (header.payload.signature)'); return; }
    try {
      const header = decodeBase64(parts[0]);
      const payload = decodeBase64(parts[1]);
      const signature = parts[2];
      const claims = [];
      if (payload.exp) {
        const expired = payload.exp < now;
        const remaining = payload.exp - now;
        claims.push({ key: 'exp', label: 'Expires', value: new Date(payload.exp * 1000).toLocaleString(), status: expired ? 'expired' : 'valid', extra: expired ? `Expired ${formatDuration(Math.abs(remaining))} ago` : `Expires in ${formatDuration(remaining)}` });
      }
      if (payload.iat) claims.push({ key: 'iat', label: 'Issued', value: new Date(payload.iat * 1000).toLocaleString(), status: 'info', extra: formatDuration(now - payload.iat) + ' ago' });
      if (payload.nbf) {
        const active = payload.nbf <= now;
        claims.push({ key: 'nbf', label: 'Not Before', value: new Date(payload.nbf * 1000).toLocaleString(), status: active ? 'valid' : 'pending', extra: active ? 'Active' : `Activates in ${formatDuration(payload.nbf - now)}` });
      }
      if (payload.iss) claims.push({ key: 'iss', label: 'Issuer', value: payload.iss, status: 'info' });
      if (payload.sub) claims.push({ key: 'sub', label: 'Subject', value: payload.sub, status: 'info' });
      if (payload.aud) claims.push({ key: 'aud', label: 'Audience', value: Array.isArray(payload.aud) ? payload.aud.join(', ') : payload.aud, status: 'info' });
      if (payload.jti) claims.push({ key: 'jti', label: 'JWT ID', value: payload.jti, status: 'info' });

      const algoInfo = ALGORITHMS[header.alg] || { name: header.alg, type: 'Unknown', strength: 'Unknown' };
      const isExpired = payload.exp ? payload.exp < now : false;
      const lifetime = payload.exp && payload.iat ? payload.exp - payload.iat : null;
      const sizes = { header: parts[0].length, payload: parts[1].length, signature: parts[2].length, total: jwt.trim().length };

      setDecoded({ header, payload, signature, claims, parts, algoInfo, isExpired, lifetime, sizes });
      setHistory(prev => [{ sub: payload.sub || payload.name || 'N/A', alg: header.alg, expired: isExpired, time: Date.now() }, ...prev].slice(0, 30));
    } catch (e) { setError('Failed to decode: ' + e.message); }
  };

  const formatDuration = (seconds) => {
    const abs = Math.abs(seconds);
    if (abs < 60) return abs + 's';
    if (abs < 3600) return Math.floor(abs / 60) + 'm ' + (abs % 60) + 's';
    if (abs < 86400) return Math.floor(abs / 3600) + 'h ' + Math.floor((abs % 3600) / 60) + 'm';
    return Math.floor(abs / 86400) + 'd ' + Math.floor((abs % 86400) / 3600) + 'h';
  };

  const copyJson = (obj, label) => { navigator.clipboard.writeText(typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2)); setCopiedPart(label); setTimeout(() => setCopiedPart(null), 1500); };

  const buildToken = () => {
    try {
      const h = JSON.parse(builderHeader);
      const p = JSON.parse(builderPayload);
      const headerEnc = encodeBase64(h);
      const payloadEnc = encodeBase64(p);
      const fakeToken = headerEnc + '.' + payloadEnc + '.UNSIGNED_TOKEN_FOR_TESTING';
      return fakeToken;
    } catch { return 'Invalid JSON in header or payload'; }
  };

  const sampleTokens = [
    { label: 'Basic', token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE5MTYyMzkwMjIsImlzcyI6ImRvY3Rvb2xraXQuY29tIiwiYXVkIjoiaHR0cHM6Ly9hcGkuZXhhbXBsZS5jb20iLCJyb2xlIjoiYWRtaW4ifQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c' },
    { label: 'Expired', token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyMTIzIiwibmFtZSI6IkphbmUgU21pdGgiLCJlbWFpbCI6ImphbmVAZXhhbXBsZS5jb20iLCJyb2xlIjoiZWRpdG9yIiwiaWF0IjoxNjAwMDAwMDAwLCJleHAiOjE2MDAwMDM2MDAsIm5iZiI6MTYwMDAwMDAwMCwiaXNzIjoiYXV0aC5leGFtcGxlLmNvbSJ9.4pcPyMD09olPSyXnrXCjTwXyr4BsezdI1AVTb3ROM1Q' },
    { label: 'RS256', token: 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6InJzYS0xIn0.eyJpc3MiOiJodHRwczovL2F1dGguZXhhbXBsZS5jb20iLCJzdWIiOiJhdXRoMHwxMjM0NTYiLCJhdWQiOlsiaHR0cHM6Ly9hcGkuZXhhbXBsZS5jb20iLCJodHRwczovL2V4YW1wbGUuY29tIl0sImlhdCI6MTcwMDAwMDAwMCwiZXhwIjoyMDAwMDAwMDAwLCJhenAiOiJteS1hcHAiLCJzY29wZSI6Im9wZW5pZCBwcm9maWxlIGVtYWlsIiwicGVybWlzc2lvbnMiOlsicmVhZDpkYXRhIiwid3JpdGU6ZGF0YSJdfQ.signature' },
  ];

  const tabs = [
    { id: 'decode', label: '?? Decode' },
    { id: 'claims', label: '?? Claims Map' },
    { id: 'builder', label: '?? Builder' },
    { id: 'reference', label: '?? Reference' },
    { id: 'history', label: '?? History' },
  ];

  const statusColor = { valid: '#22c55e', expired: '#ef4444', pending: '#f59e0b', info: '#3b82f6' };
  const cardStyle = { background: 'var(--bg-card)', borderRadius: 12, border: '1px solid var(--border)', overflow: 'hidden', marginBottom: 16 };
  const cardHeader = { padding: '12px 20px', borderBottom: '1px solid var(--border)', fontWeight: 600, display: 'flex', justifyContent: 'space-between', alignItems: 'center' };

  return (
    <ToolPage title="JWT Decoder & Inspector" description="Decode, inspect, and build JWTs. View claims, token timeline, algorithm info, and claim reference." icon="??" color="#dc2626">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 16 }}>
        {tabs.map(t => (
          <button key={t.id} className={`pro-seg-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </div>

      {tab === 'decode' && (
        <>
          <div style={cardStyle}>
            <div style={cardHeader}>
              <span>?? JWT Token</span>
              <div style={{ display: 'flex', gap: 6 }}>
                {sampleTokens.map(s => (
                  <button key={s.label} className="pro-seg-btn" onClick={() => decode(s.token)} style={{ fontSize: '0.75rem', padding: '3px 10px' }}>{s.label}</button>
                ))}
              </div>
            </div>
            <textarea value={token} onChange={e => decode(e.target.value)} className="code-textarea mono" rows={4} placeholder="Paste your JWT token here..." style={{ border: 'none', borderRadius: 0, fontSize: '0.85rem', wordBreak: 'break-all' }} />
          </div>

          {error && <div className="pro-error" style={{ marginBottom: 12 }}>?? {error}</div>}

          {decoded && (
            <>
              <div style={{ ...cardStyle, fontFamily: 'monospace', fontSize: '0.8rem', padding: '16px 20px', wordBreak: 'break-all', lineHeight: 1.6 }}>
                <span style={{ color: '#ef4444' }}>{decoded.parts[0]}</span>
                <span style={{ color: 'var(--text-secondary)' }}>.</span>
                <span style={{ color: '#a855f7' }}>{decoded.parts[1]}</span>
                <span style={{ color: 'var(--text-secondary)' }}>.</span>
                <span style={{ color: '#0891b2' }}>{decoded.parts[2]}</span>
              </div>

              <div className="pro-stats-row" style={{ marginBottom: 16 }}>
                <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{decoded.header.alg}</span><span className="pro-stat-key">{decoded.algoInfo.name}</span></div></div>
                <div className="pro-stat-chip"><span className="pro-stat-emoji">{decoded.isExpired ? '?' : '?'}</span><div><span className="pro-stat-val" style={{ color: decoded.isExpired ? '#ef4444' : '#22c55e' }}>{decoded.isExpired ? 'Expired' : 'Valid'}</span><span className="pro-stat-key">Status</span></div></div>
                <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{Object.keys(decoded.payload).length}</span><span className="pro-stat-key">Claims</span></div></div>
                <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{decoded.sizes.total}</span><span className="pro-stat-key">Total Bytes</span></div></div>
                {decoded.lifetime && <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{formatDuration(decoded.lifetime)}</span><span className="pro-stat-key">Lifetime</span></div></div>}
              </div>

              {decoded.claims.length > 0 && (
                <div style={cardStyle}>
                  <div style={cardHeader}><span>?? Time Claims (live)</span></div>
                  <div style={{ padding: 0 }}>
                    {decoded.claims.map(c => (
                      <div key={c.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 20px', borderBottom: '1px solid var(--border)', borderLeft: `3px solid ${statusColor[c.status]}` }}>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{c.label} <code style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>({c.key})</code></div>
                          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{c.value}</div>
                        </div>
                        <span style={{ fontSize: '0.82rem', color: statusColor[c.status], fontWeight: 600 }}>{c.extra || ''}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {decoded.payload.exp && decoded.payload.iat && (
                <div style={cardStyle}>
                  <div style={cardHeader}><span>?? Token Timeline</span></div>
                  <div style={{ padding: '16px 20px' }}>
                    <div style={{ position: 'relative', height: 40, background: 'var(--bg)', borderRadius: 8, overflow: 'hidden' }}>
                      {(() => {
                        const start = decoded.payload.iat;
                        const end = decoded.payload.exp;
                        const total = end - start;
                        const elapsed = Math.min(Math.max(now - start, 0), total);
                        const pct = total > 0 ? (elapsed / total) * 100 : 0;
                        return (
                          <>
                            <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: Math.min(pct, 100) + '%', background: pct >= 100 ? '#ef4444' : pct > 75 ? '#f59e0b' : '#22c55e', borderRadius: 8, transition: 'width 1s' }} />
                            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: '0.82rem', fontWeight: 700, zIndex: 1 }}>
                              {pct >= 100 ? 'EXPIRED' : `${pct.toFixed(1)}% elapsed`}
                            </div>
                          </>
                        );
                      })()}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                      <span>Issued: {new Date(decoded.payload.iat * 1000).toLocaleString()}</span>
                      <span>Expires: {new Date(decoded.payload.exp * 1000).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: 16 }}>
                <div style={cardStyle}>
                  <div style={cardHeader}>
                    <span style={{ color: '#ef4444' }}>?? Header</span>
                    <button className="btn-outline btn-sm" onClick={() => copyJson(decoded.header, 'header')}>{copiedPart === 'header' ? '?' : '??'} Copy</button>
                  </div>
                  <pre style={{ margin: 0, padding: '12px 20px', fontSize: '0.85rem', fontFamily: 'monospace', borderLeft: '3px solid #ef4444', overflow: 'auto' }}>{JSON.stringify(decoded.header, null, 2)}</pre>
                </div>
                <div style={cardStyle}>
                  <div style={cardHeader}>
                    <span style={{ color: '#a855f7' }}>?? Payload</span>
                    <button className="btn-outline btn-sm" onClick={() => copyJson(decoded.payload, 'payload')}>{copiedPart === 'payload' ? '?' : '??'} Copy</button>
                  </div>
                  <pre style={{ margin: 0, padding: '12px 20px', fontSize: '0.85rem', fontFamily: 'monospace', borderLeft: '3px solid #a855f7', overflow: 'auto' }}>{JSON.stringify(decoded.payload, null, 2)}</pre>
                </div>
              </div>

              <div style={cardStyle}>
                <div style={cardHeader}><span>?? Size Breakdown</span></div>
                <div style={{ padding: '12px 20px' }}>
                  {[
                    { label: 'Header', size: decoded.sizes.header, color: '#ef4444' },
                    { label: 'Payload', size: decoded.sizes.payload, color: '#a855f7' },
                    { label: 'Signature', size: decoded.sizes.signature, color: '#0891b2' },
                  ].map(p => (
                    <div key={p.label} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                      <span style={{ minWidth: 80, fontSize: '0.82rem', fontWeight: 600 }}>{p.label}</span>
                      <div style={{ flex: 1, height: 20, background: 'var(--bg)', borderRadius: 8, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: (p.size / decoded.sizes.total * 100) + '%', background: p.color, borderRadius: 8 }} />
                      </div>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', minWidth: 60 }}>{p.size} bytes</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </>
      )}

      {tab === 'claims' && (
        <div style={cardStyle}>
          <div style={cardHeader}><span>?? Known JWT Claims ({Object.keys(KNOWN_CLAIMS).length})</span></div>
          <div style={{ padding: 0 }}>
            {Object.entries(KNOWN_CLAIMS).map(([key, info]) => (
              <div key={key} style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: 12, padding: '10px 20px', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
                <code style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--accent-primary)' }}>{key}</code>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{info.label}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{info.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'builder' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div style={cardStyle}>
              <div style={cardHeader}><span style={{ color: '#ef4444' }}>?? Header</span></div>
              <textarea value={builderHeader} onChange={e => setBuilderHeader(e.target.value)} className="code-textarea mono" rows={5} style={{ border: 'none', borderRadius: 0, fontSize: '0.85rem' }} />
            </div>
            <div style={cardStyle}>
              <div style={cardHeader}>
                <span style={{ color: '#a855f7' }}>?? Payload</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="btn-outline btn-sm" onClick={() => { try { const p = JSON.parse(builderPayload); p.iat = Math.floor(Date.now() / 1000); setBuilderPayload(JSON.stringify(p, null, 2)); } catch {} }}>Set iat</button>
                  <button className="btn-outline btn-sm" onClick={() => { try { const p = JSON.parse(builderPayload); p.exp = Math.floor(Date.now() / 1000) + 3600; setBuilderPayload(JSON.stringify(p, null, 2)); } catch {} }}>Set exp +1h</button>
                </div>
              </div>
              <textarea value={builderPayload} onChange={e => setBuilderPayload(e.target.value)} className="code-textarea mono" rows={8} style={{ border: 'none', borderRadius: 0, fontSize: '0.85rem' }} />
            </div>
          </div>
          <div style={cardStyle}>
            <div style={cardHeader}>
              <span>?? Generated Token (unsigned)</span>
              <button className="btn btn-primary btn-sm" onClick={() => copyJson(buildToken(), 'built')}>{copiedPart === 'built' ? '? Copied!' : '?? Copy'}</button>
            </div>
            <div style={{ padding: '16px 20px' }}>
              <code className="mono" style={{ fontSize: '0.82rem', wordBreak: 'break-all', color: 'var(--text-secondary)' }}>{buildToken()}</code>
            </div>
            <div style={{ padding: '0 20px 12px' }}>
              <button className="btn-outline btn-sm" onClick={() => decode(buildToken())}>?? Decode This Token</button>
            </div>
          </div>
          <div style={{ padding: '12px 16px', background: 'rgba(239,68,68,0.05)', borderRadius: 8, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            ?? This builder creates unsigned tokens for testing/development only. Never use unsigned tokens in production.
          </div>
        </>
      )}

      {tab === 'reference' && (
        <div style={cardStyle}>
          <div style={cardHeader}><span>?? JWT Algorithm Reference ({Object.keys(ALGORITHMS).length})</span></div>
          <div style={{ padding: 0 }}>
            {Object.entries(ALGORITHMS).map(([alg, info]) => (
              <div key={alg} style={{ display: 'grid', gridTemplateColumns: '80px 1fr 100px 100px', gap: 12, padding: '10px 20px', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
                <code style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--accent-primary)' }}>{alg}</code>
                <span style={{ fontSize: '0.85rem' }}>{info.name}</span>
                <span style={{ fontSize: '0.78rem', padding: '2px 8px', borderRadius: 8, background: info.type === 'Symmetric' ? 'rgba(37,99,235,0.1)' : info.type === 'Asymmetric' ? 'rgba(124,58,237,0.1)' : 'rgba(239,68,68,0.1)', color: info.type === 'Symmetric' ? '#2563eb' : info.type === 'Asymmetric' ? '#7c3aed' : '#ef4444', textAlign: 'center' }}>{info.type}</span>
                <span style={{ fontSize: '0.78rem', color: info.strength.includes('Unsafe') ? '#ef4444' : '#22c55e' }}>{info.strength}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div style={cardStyle}>
          <div style={cardHeader}>
            <span>?? History ({history.length})</span>
            {history.length > 0 && <button className="btn-outline btn-sm" onClick={() => { setHistory([]); localStorage.removeItem('jwt_history'); }}>??? Clear</button>}
          </div>
          {history.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>No tokens decoded yet.</div>
          ) : (
            <div style={{ maxHeight: 400, overflowY: 'auto' }}>
              {history.map((h, i) => (
                <div key={i} style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{h.sub}</span>
                      <span style={{ marginLeft: 8, padding: '2px 8px', borderRadius: 8, fontSize: '0.75rem', background: 'rgba(220,38,38,0.1)', color: '#dc2626' }}>{h.alg}</span>
                      <span style={{ marginLeft: 8, fontSize: '0.78rem', color: h.expired ? '#ef4444' : '#22c55e' }}>{h.expired ? '? Expired' : '? Valid'}</span>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{new Date(h.time).toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </ToolPage>
  );
};

export default JwtDecoder;
