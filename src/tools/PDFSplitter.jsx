import React, { useState, useCallback } from 'react';
import { PDFDocument } from 'pdf-lib';
import download from 'downloadjs';
import JSZip from 'jszip';
import ToolPage from '../components/ToolPage';
import FileDropZone from '../components/FileDropZone';

const PDFSplitter = () => {
  const [file, setFile] = useState(null);
  const [pageCount, setPageCount] = useState(0);
  const [mode, setMode] = useState('all');
  const [rangeText, setRangeText] = useState('');
  const [splitting, setSplitting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  const fmt = (b) => b < 1024 ? b + ' B' : b < 1048576 ? (b/1024).toFixed(1)+' KB' : (b/1048576).toFixed(2)+' MB';

  const handleFiles = useCallback(async ([f]) => {
    if (f.type !== 'application/pdf') return;
    setFile(f); setDone(false);
    const bytes = await f.arrayBuffer();
    const pdf = await PDFDocument.load(bytes);
    setPageCount(pdf.getPageCount());
  }, []);

  const parseRanges = (text, max) => {
    const pages = new Set();
    text.split(',').forEach((part) => {
      const trimmed = part.trim();
      if (trimmed.includes('-')) {
        const [a, b] = trimmed.split('-').map(Number);
        for (let i = Math.max(1, a); i <= Math.min(max, b); i++) pages.add(i);
      } else { const n = Number(trimmed); if (n >= 1 && n <= max) pages.add(n); }
    });
    return Array.from(pages).sort((a, b) => a - b);
  };

  const split = async () => {
    if (!file) return;
    setSplitting(true); setProgress(0); setDone(false);
    try {
      const bytes = await file.arrayBuffer();
      const src = await PDFDocument.load(bytes);
      const total = src.getPageCount();
      const pagesToExtract = mode === 'all' ? Array.from({ length: total }, (_, i) => i + 1) : parseRanges(rangeText, total);
      if (pagesToExtract.length === 0) { setSplitting(false); return; }
      if (pagesToExtract.length === 1) {
        const newPdf = await PDFDocument.create();
        const [page] = await newPdf.copyPages(src, [pagesToExtract[0] - 1]);
        newPdf.addPage(page); setProgress(100);
        download(await newPdf.save(), `page-${pagesToExtract[0]}.pdf`, 'application/pdf');
      } else {
        const zip = new JSZip();
        for (let i = 0; i < pagesToExtract.length; i++) {
          const p = pagesToExtract[i];
          const newPdf = await PDFDocument.create();
          const [page] = await newPdf.copyPages(src, [p - 1]);
          newPdf.addPage(page);
          zip.file(`page-${p}.pdf`, await newPdf.save());
          setProgress(Math.round(((i + 1) / pagesToExtract.length) * 100));
        }
        download(await zip.generateAsync({ type: 'blob' }), 'split-pages.zip', 'application/zip');
      }
      setDone(true);
    } catch (err) { console.error(err); }
    setSplitting(false);
  };

  const selectedPages = mode === 'all' ? pageCount : (rangeText ? parseRanges(rangeText, pageCount).length : 0);

  return (
    <ToolPage title="Split PDF" description="Extract pages from a PDF into separate files" icon="✂️" color="#dc2626">
      {!file && <FileDropZone onFiles={handleFiles} accept="application/pdf" label="Drop a PDF file here" icon="📄" />}
      {file && (
        <div className="pro-panel">
          <div className="pro-panel-header">
            <div className="pro-panel-title">
              <h3>📄 {file.name}</h3>
              <span className="pro-panel-count">{pageCount} pages · {fmt(file.size)}</span>
            </div>
            <div className="pro-panel-actions">
              <button className="btn-outline btn-sm" onClick={() => { setFile(null); setPageCount(0); setDone(false); }}>✕ Remove</button>
            </div>
          </div>

          <div style={{ padding: '16px 20px' }}>
            <div className="pro-toolbar-label" style={{ marginBottom: 10 }}>Extraction Mode</div>
            <div className="pro-btn-group" style={{ marginBottom: 16 }}>
              <button className={`pro-seg-btn ${mode === 'all' ? 'active' : ''}`} onClick={() => setMode('all')}>All Pages</button>
              <button className={`pro-seg-btn ${mode === 'range' ? 'active' : ''}`} onClick={() => setMode('range')}>Custom Range</button>
            </div>

            {mode === 'range' && (
              <div style={{ marginBottom: 14 }}>
                <input className="ds-name-input" placeholder="e.g. 1, 3, 5-8, 12" value={rangeText} onChange={(e) => setRangeText(e.target.value)} />
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Use commas and dashes for ranges. Pages: 1–{pageCount}</div>
              </div>
            )}

            <div className="pro-stats-row">
              <div className="pro-stat-chip"><span className="pro-stat-emoji">📑</span><div><span className="pro-stat-val">{pageCount}</span><span className="pro-stat-key">Total Pages</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">✂️</span><div><span className="pro-stat-val">{selectedPages}</span><span className="pro-stat-key">To Extract</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">📦</span><div><span className="pro-stat-val">{selectedPages > 1 ? 'ZIP' : 'PDF'}</span><span className="pro-stat-key">Output</span></div></div>
            </div>
          </div>

          {splitting && (
            <div className="pro-progress">
              <div className="pro-progress-bar"><div className="pro-progress-fill" style={{ width: `${progress}%` }} /></div>
              <span className="pro-progress-text">Splitting... {progress}%</span>
            </div>
          )}
          {done && <div className="pro-success-banner">✅ Successfully split into {selectedPages} file{selectedPages > 1 ? 's' : ''}!</div>}

          <div className="pro-panel-footer">
            <button className="btn btn-primary btn-lg" onClick={split} disabled={splitting || selectedPages === 0}>
              {splitting ? '⏳ Splitting...' : `✂️ Split into ${selectedPages} File${selectedPages !== 1 ? 's' : ''}`}
            </button>
          </div>
        </div>
      )}
    </ToolPage>
  );
};

export default PDFSplitter;
