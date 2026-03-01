import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const UuidGenerator = () => {
  const [count, setCount] = useState(5);
  const [version, setVersion] = useState('v4');
  const [uuids, setUuids] = useState([]);
  const [format, setFormat] = useState('standard');
  const [copied, setCopied] = useState(null);

  const generateV4 = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
  };

  const generateNilUUID = () => '00000000-0000-0000-0000-000000000000';

  const generateV7 = () => {
    const now = Date.now();
    const hex = now.toString(16).padStart(12, '0');
    const timePart = `${hex.slice(0, 8)}-${hex.slice(8, 12)}`;
    const rest = 'xxxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
    return `${timePart}-7${rest.slice(1)}`;
  };

  const generate = () => {
    const gen = version === 'v4' ? generateV4 : version === 'v7' ? generateV7 : generateNilUUID;
    const list = Array.from({ length: count }, () => gen());
    setUuids(list);
  };

  const formatUuid = (uuid) => {
    switch (format) {
      case 'uppercase': return uuid.toUpperCase();
      case 'noDashes': return uuid.replace(/-/g, '');
      case 'braces': return `{${uuid}}`;
      case 'urn': return `urn:uuid:${uuid}`;
      default: return uuid;
    }
  };

  const copyOne = (i) => {
    navigator.clipboard.writeText(formatUuid(uuids[i]));
    setCopied(i); setTimeout(() => setCopied(null), 1500);
  };

  const copyAll = () => {
    navigator.clipboard.writeText(uuids.map(formatUuid).join('\n'));
    setCopied('all'); setTimeout(() => setCopied(null), 1500);
  };

  return (
    <ToolPage title="UUID Generator" description="Generate RFC 4122 compliant UUIDs (v4 random, v7 timestamp-based). Bulk generation with multiple formats." icon="🆔" color="#0d9488">
      <div className="pro-panel">
        <div className="pro-panel-header">
          <h3>Settings</h3>
          <div className="pro-panel-actions">
            <button className="btn btn-primary btn-sm" onClick={generate}>🆔 Generate</button>
          </div>
        </div>
        <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <div className="pro-toolbar-label" style={{ marginBottom: 6 }}>Version</div>
            <div className="pro-btn-group">
              {[{ id: 'v4', label: '🎲 UUID v4' },{ id: 'v7', label: '⏰ UUID v7' },{ id: 'nil', label: '⬜ Nil UUID' }].map(v => (
                <button key={v.id} className={`pro-seg-btn ${version === v.id ? 'active' : ''}`} onClick={() => setVersion(v.id)}>{v.label}</button>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ flex: 1 }}>
              <div className="pro-toolbar-label" style={{ marginBottom: 6 }}>Count</div>
              <input type="number" min="1" max="100" value={count} onChange={e => setCount(Math.min(100, parseInt(e.target.value) || 1))} className="calc-num-input" />
            </div>
            <div style={{ flex: 1 }}>
              <div className="pro-toolbar-label" style={{ marginBottom: 6 }}>Format</div>
              <div className="pro-btn-group" style={{ flexWrap: 'wrap' }}>
                {[['standard','abc'],['uppercase','ABC'],['noDashes','No‐'],['braces','{..}'],['urn','URN']].map(([v,l]) => (
                  <button key={v} className={`pro-seg-btn ${format === v ? 'active' : ''}`} onClick={() => setFormat(v)} style={{ padding: '4px 10px', fontSize: '0.78rem' }}>{l}</button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {uuids.length > 0 && (
        <div className="pro-panel" style={{ marginTop: 16 }}>
          <div className="pro-panel-header">
            <h3>{uuids.length} UUIDs Generated</h3>
            <div className="pro-panel-actions">
              <button className="btn btn-primary btn-sm" onClick={copyAll}>{copied === 'all' ? '✅ Copied!' : '📋 Copy All'}</button>
            </div>
          </div>
          <div className="pro-file-list">
            {uuids.map((uuid, i) => (
              <div key={i} className="pw-result-row" onClick={() => copyOne(i)} style={{ cursor: 'pointer' }}>
                <span className="pw-result-num">{i + 1}</span>
                <code className="pw-result-pass" style={{ fontSize: '0.85rem' }}>{formatUuid(uuid)}</code>
                <span style={{ marginLeft: 'auto', fontSize: '0.8rem', opacity: 0.6 }}>{copied === i ? '✅' : '📋'}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </ToolPage>
  );
};

export default UuidGenerator;
