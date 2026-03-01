import React, { useState, useCallback } from 'react';
import { PDFDocument } from 'pdf-lib';
import download from 'downloadjs';
import ToolPage from '../components/ToolPage';
import FileDropZone from '../components/FileDropZone';

const PDFCompressor = () => {
  const [file, setFile] = useState(null);
  const [originalSize, setOriginalSize] = useState(0);
  const [compressedSize, setCompressedSize] = useState(null);
  const [processing, setProcessing] = useState(false);

  const handleFiles = useCallback(([f]) => {
    if (f.type !== 'application/pdf') return;
    setFile(f); setOriginalSize(f.size); setCompressedSize(null);
  }, []);

  const compress = async () => {
    if (!file) return;
    setProcessing(true);
    try {
      const bytes = await file.arrayBuffer();
      const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true });
      pdf.setTitle(''); pdf.setAuthor(''); pdf.setSubject('');
      pdf.setKeywords([]); pdf.setProducer(''); pdf.setCreator('');
      const pdfBytes = await pdf.save({ useObjectStreams: true, addDefaultPage: false, objectsPerTick: 100 });
      setCompressedSize(pdfBytes.length);
      download(pdfBytes, file.name.replace('.pdf', '_compressed.pdf'), 'application/pdf');
    } catch (err) { console.error(err); }
    setProcessing(false);
  };

  const fmt = (b) => b < 1024 ? b + ' B' : b < 1048576 ? (b/1024).toFixed(1)+' KB' : (b/1048576).toFixed(2)+' MB';
  const savings = compressedSize !== null ? Math.max(0, ((1 - compressedSize / originalSize) * 100)).toFixed(1) : null;
  const savingsColor = savings > 30 ? '#16a34a' : savings > 10 ? '#ca8a04' : '#dc2626';

  return (
    <ToolPage title="Compress PDF" description="Reduce PDF file size by removing unnecessary data" icon="📦" color="#ea580c">
      {!file && <FileDropZone onFiles={handleFiles} accept="application/pdf" label="Drop a PDF here" icon="📄" />}
      {file && (
        <div className="pro-panel">
          <div className="pro-panel-header">
            <div className="pro-panel-title">
              <h3>📄 {file.name}</h3>
              <span className="pro-panel-count">{fmt(originalSize)}</span>
            </div>
            <div className="pro-panel-actions">
              <button className="btn-outline btn-sm" onClick={() => { setFile(null); setCompressedSize(null); }}>✕ Remove</button>
            </div>
          </div>

          <div style={{ padding: '16px 20px' }}>
            <div className="pro-stats-row">
              <div className="pro-stat-chip">
                <span className="pro-stat-emoji">📁</span>
                <div><span className="pro-stat-val">{fmt(originalSize)}</span><span className="pro-stat-key">Original</span></div>
              </div>
              {compressedSize !== null && (
                <>
                  <div className="pro-stat-chip">
                    <span className="pro-stat-emoji">📦</span>
                    <div><span className="pro-stat-val">{fmt(compressedSize)}</span><span className="pro-stat-key">Compressed</span></div>
                  </div>
                  <div className="pro-stat-chip" style={{ borderColor: savingsColor }}>
                    <span className="pro-stat-emoji">🎯</span>
                    <div><span className="pro-stat-val" style={{ color: savingsColor }}>{savings}%</span><span className="pro-stat-key">Saved</span></div>
                  </div>
                </>
              )}
            </div>

            {compressedSize !== null && (
              <div className="pw-entropy-bar" style={{ marginTop: 12 }}>
                <div className="pw-entropy-info">
                  <span>Compression ratio</span>
                  <strong style={{ color: savingsColor }}>{savings}% reduction</strong>
                </div>
                <div className="pw-entropy-visual">
                  <div className="pw-entropy-fill" style={{ width: `${Math.min(100, savings)}%`, background: savingsColor }} />
                </div>
              </div>
            )}

            <div className="ds-features" style={{ marginTop: 16 }}>
              <div className="ds-feature-card"><span>🧹</span><h4>Strip Metadata</h4><p>Removes author, title, subject info</p></div>
              <div className="ds-feature-card"><span>📐</span><h4>Object Streams</h4><p>Compresses internal data structures</p></div>
              <div className="ds-feature-card"><span>🔒</span><h4>Safe Process</h4><p>100% client-side, nothing uploaded</p></div>
            </div>
          </div>

          {compressedSize !== null && <div className="pro-success-banner">✅ Compressed! Saved {fmt(originalSize - compressedSize)} ({savings}%)</div>}

          <div className="pro-panel-footer">
            <button className="btn btn-primary btn-lg" onClick={compress} disabled={processing}>
              {processing ? '⏳ Compressing...' : '📦 Compress & Download'}
            </button>
          </div>
        </div>
      )}
    </ToolPage>
  );
};

export default PDFCompressor;
