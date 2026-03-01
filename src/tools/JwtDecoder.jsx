import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const JwtDecoder = () => {
  const [token, setToken] = useState('');
  const [decoded, setDecoded] = useState(null);
  const [error, setError] = useState('');

  const decode = (jwt) => {
    setToken(jwt);
    setError('');
    setDecoded(null);
    if (!jwt.trim()) return;

    const parts = jwt.trim().split('.');
    if (parts.length !== 3) {
      setError('Invalid JWT: Expected 3 parts separated by dots (header.payload.signature)');
      return;
    }

    try {
      const decodeBase64 = (str) => {
        const base64 = str.replace(/-/g, '+').replace(/_/g, '/');
        return JSON.parse(atob(base64));
      };

      const header = decodeBase64(parts[0]);
      const payload = decodeBase64(parts[1]);
      const signature = parts[2];

      // Analyze claims
      const claims = [];
      const now = Math.floor(Date.now() / 1000);

      if (payload.exp) {
        const expDate = new Date(payload.exp * 1000);
        const expired = payload.exp < now;
        claims.push({ key: 'exp', label: 'Expires At', value: expDate.toLocaleString(), status: expired ? 'expired' : 'valid' });
      }
      if (payload.iat) {
        claims.push({ key: 'iat', label: 'Issued At', value: new Date(payload.iat * 1000).toLocaleString(), status: 'info' });
      }
      if (payload.nbf) {
        const nbfDate = new Date(payload.nbf * 1000);
        claims.push({ key: 'nbf', label: 'Not Before', value: nbfDate.toLocaleString(), status: payload.nbf > now ? 'pending' : 'valid' });
      }
      if (payload.iss) claims.push({ key: 'iss', label: 'Issuer', value: payload.iss, status: 'info' });
      if (payload.sub) claims.push({ key: 'sub', label: 'Subject', value: payload.sub, status: 'info' });
      if (payload.aud) claims.push({ key: 'aud', label: 'Audience', value: Array.isArray(payload.aud) ? payload.aud.join(', ') : payload.aud, status: 'info' });

      setDecoded({ header, payload, signature, claims, parts });
    } catch (e) {
      setError(`Failed to decode JWT: ${e.message}`);
    }
  };

  const sampleJWT = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE5MTYyMzkwMjIsImlzcyI6ImRvY3Rvb2xraXQuY29tIiwiYXVkIjoiaHR0cHM6Ly9hcGkuZXhhbXBsZS5jb20iLCJyb2xlIjoiYWRtaW4ifQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

  const [copiedPart, setCopiedPart] = useState(null);
  const copyJson = (obj, label) => {
    navigator.clipboard.writeText(JSON.stringify(obj, null, 2));
    setCopiedPart(label); setTimeout(() => setCopiedPart(null), 1500);
  };

  const statusColor = { valid: '#22c55e', expired: '#ef4444', pending: '#f59e0b', info: '#3b82f6' };
  const statusLabel = { valid: '✅ Valid', expired: '❌ Expired', pending: '⏳ Not yet valid', info: 'ℹ️' };

  return (
    <ToolPage title="JWT Decoder" description="Decode and inspect JSON Web Tokens. View header, payload, claims, and expiration status." icon="🔓" color="#dc2626">
      <div className="pro-panel">
        <div className="pro-panel-header">
          <h3>JWT Token</h3>
          <div className="pro-panel-actions">
            <button className="btn-outline btn-sm" onClick={() => decode(sampleJWT)}>📋 Try Sample</button>
          </div>
        </div>
        <div style={{ padding: '12px 20px' }}>
          <textarea value={token} onChange={e => decode(e.target.value)} className="code-textarea mono" rows={4} placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." style={{ fontSize: '0.85rem', wordBreak: 'break-all', width: '100%', boxSizing: 'border-box' }} />
        </div>
      </div>

      {error && <div className="pro-error" style={{ marginTop: 12 }}><span className="pro-error-icon">⚠️</span><div><strong>Invalid JWT</strong><p>{error}</p></div></div>}

        {decoded && (
          <div style={{ marginTop: 16 }}>
            {/* Colored token visualization */}
            <div className="jwt-visual">
              <span className="jwt-part jwt-header-color" title="Header">{decoded.parts[0]}</span>
              <span className="jwt-dot">.</span>
              <span className="jwt-part jwt-payload-color" title="Payload">{decoded.parts[1]}</span>
              <span className="jwt-dot">.</span>
              <span className="jwt-part jwt-sig-color" title="Signature">{decoded.parts[2]}</span>
            </div>

            {/* Claims */}
            {decoded.claims.length > 0 && (
              <div className="pro-panel" style={{ marginTop: 12 }}>
                <div className="pro-panel-header"><h3>🔍 Token Claims</h3></div>
                <div style={{ padding: '12px 20px' }}>
                  <div className="calc-grid">
                  {decoded.claims.map(c => (
                    <div key={c.key} className="calc-stat" style={{ borderLeft: `3px solid ${statusColor[c.status]}` }}>
                      <span className="calc-stat-num" style={{ fontSize: '0.9rem' }}>{c.value}</span>
                      <span>{c.label} <small style={{ color: statusColor[c.status] }}>{statusLabel[c.status]}</small></span>
                    </div>
                  ))}
                  </div>
                </div>
              </div>
            )}

            {/* Header */}
            <div className="pro-panel" style={{ marginTop: 12 }}>
              <div className="pro-panel-header" style={{ display: 'flex', justifyContent: 'space-between' }}>
                <h3 style={{ color: '#ef4444' }}>📋 Header</h3>
                <button className="btn-outline btn-sm" onClick={() => copyJson(decoded.header, 'header')}>
                  {copiedPart === 'header' ? '✅' : '📋'} Copy
                </button>
              </div>
              <div style={{ padding: '0 20px 12px' }}>
                <pre className="code-output" style={{ borderLeft: '3px solid #ef4444', margin: 0 }}>{JSON.stringify(decoded.header, null, 2)}</pre>
              </div>
            </div>

            {/* Payload */}
            <div className="pro-panel" style={{ marginTop: 12 }}>
              <div className="pro-panel-header" style={{ display: 'flex', justifyContent: 'space-between' }}>
                <h3 style={{ color: '#a855f7' }}>📦 Payload</h3>
                <button className="btn-outline btn-sm" onClick={() => copyJson(decoded.payload, 'payload')}>
                  {copiedPart === 'payload' ? '✅' : '📋'} Copy
                </button>
              </div>
              <div style={{ padding: '0 20px 12px' }}>
                <pre className="code-output" style={{ borderLeft: '3px solid #a855f7', margin: 0 }}>{JSON.stringify(decoded.payload, null, 2)}</pre>
              </div>
            </div>

            {/* Algorithm Info */}
            <div className="pro-stats-row" style={{ marginTop: 12 }}>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">🔐</span><div><span className="pro-stat-val">{decoded.header.alg || 'N/A'}</span><span className="pro-stat-key">Algorithm</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">📋</span><div><span className="pro-stat-val">{decoded.header.typ || 'N/A'}</span><span className="pro-stat-key">Type</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">📦</span><div><span className="pro-stat-val">{Object.keys(decoded.payload).length}</span><span className="pro-stat-key">Claims</span></div></div>
            </div>

            <div style={{ marginTop: 12, padding: '12px 16px', background: 'var(--bg-card)', borderRadius: 8, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              ⚠️ <strong>Note:</strong> This tool only decodes the JWT — it does not verify the signature. Never trust a JWT without server-side signature verification.
            </div>
          </div>
        )}
    </ToolPage>
  );
};

export default JwtDecoder;
