import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const ALGORITHMS = ['SHA-256', 'SHA-384', 'SHA-512', 'SHA-1'];

const HashGenerator = () => {
  const [input, setInput] = useState('');
  const [hashes, setHashes] = useState({});
  const [loading, setLoading] = useState(false);
  const [fileInfo, setFileInfo] = useState(null);
  const [copied, setCopied] = useState('');

  const generateHashes = async (data) => {
    setLoading(true);
    const results = {};
    for (const algo of ALGORITHMS) {
      try {
        const encoded = typeof data === 'string' ? new TextEncoder().encode(data) : data;
        const hashBuffer = await crypto.subtle.digest(algo, encoded);
        results[algo] = Array.from(new Uint8Array(hashBuffer)).map((b) => b.toString(16).padStart(2, '0')).join('');
      } catch { results[algo] = 'Not supported'; }
    }
    setHashes(results); setLoading(false);
  };

  const handleText = () => { if (!input.trim()) return; setFileInfo(null); generateHashes(input); };
  const handleFile = (e) => {
    const file = e.target.files[0]; if (!file) return;
    setFileInfo({ name: file.name, size: (file.size / 1024).toFixed(1) + ' KB' });
    const reader = new FileReader(); reader.onload = () => generateHashes(reader.result); reader.readAsArrayBuffer(file);
  };
  const copy = (algo, text) => { navigator.clipboard.writeText(text); setCopied(algo); setTimeout(() => setCopied(''), 2000); };

  return (
    <ToolPage title="Hash Generator" description="Generate SHA-256, SHA-384, SHA-512, and SHA-1 hashes" icon="#️⃣" color="#059669">
      <div className="pro-panel">
        <div className="pro-panel-header">
          <h3>Input</h3>
          <div className="pro-panel-actions">
            <label className="btn-outline btn-sm" style={{ cursor: 'pointer' }}>📁 File<input type="file" onChange={handleFile} style={{ display: 'none' }} /></label>
            <button className="btn-outline btn-sm" onClick={() => { setInput(''); setHashes({}); setFileInfo(null); }}>🗑️ Clear</button>
          </div>
        </div>
        <div style={{ padding: '16px 20px' }}>
          {fileInfo && (
            <div className="pro-stats-row" style={{ marginBottom: 12 }}>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">📁</span><div><span className="pro-stat-val">{fileInfo.name}</span><span className="pro-stat-key">{fileInfo.size}</span></div></div>
            </div>
          )}
          <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type or paste text to hash..." className="code-textarea" style={{ minHeight: 100, width: '100%', boxSizing: 'border-box' }} spellCheck={false} />
        </div>
        <div className="pro-panel-footer">
          <button className="btn btn-primary btn-lg" onClick={handleText} disabled={loading || !input.trim()}>
            {loading ? '⏳ Hashing...' : '#️⃣ Generate Hashes'}
          </button>
        </div>
      </div>

      {Object.keys(hashes).length > 0 && (
        <div className="pro-panel" style={{ marginTop: 16 }}>
          <div className="pro-panel-header"><h3>Hash Results</h3></div>
          <div style={{ padding: '8px 20px' }}>
            {ALGORITHMS.map((algo) => (
              <div key={algo} className="pw-result-row">
                <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--primary)', minWidth: 70 }}>{algo}</span>
                <code className="pw-result-value" style={{ fontSize: 12 }}>{hashes[algo]}</code>
                <button className="btn-outline btn-sm" onClick={() => copy(algo, hashes[algo])}>{copied === algo ? '✅' : '📋'}</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </ToolPage>
  );
};

export default HashGenerator;
