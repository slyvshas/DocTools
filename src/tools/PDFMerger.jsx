import React, { useState, useCallback } from 'react';
import { PDFDocument } from 'pdf-lib';
import download from 'downloadjs';
import ToolPage from '../components/ToolPage';
import FileDropZone from '../components/FileDropZone';

const PDFMerger = () => {
  const [files, setFiles] = useState([]);
  const [merging, setMerging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  const handleFiles = useCallback((newFiles) => {
    const pdfFiles = newFiles.filter((f) => f.type === 'application/pdf');
    if (pdfFiles.length === 0) { alert('Please select PDF files only.'); return; }
    setFiles((prev) => [...prev, ...pdfFiles.map((f) => ({ file: f, name: f.name, size: f.size }))]);
    setDone(false);
  }, []);

  const removeFile = (idx) => { setFiles((prev) => prev.filter((_, i) => i !== idx)); setDone(false); };
  const clearAll = () => { setFiles([]); setDone(false); };

  const moveFile = (idx, dir) => {
    setFiles((prev) => {
      const arr = [...prev];
      const newIdx = idx + dir;
      if (newIdx < 0 || newIdx >= arr.length) return arr;
      [arr[idx], arr[newIdx]] = [arr[newIdx], arr[idx]];
      return arr;
    });
  };

  const merge = async () => {
    if (files.length < 2) return;
    setMerging(true); setProgress(0); setDone(false);
    try {
      const merged = await PDFDocument.create();
      for (let i = 0; i < files.length; i++) {
        const bytes = await files[i].file.arrayBuffer();
        const src = await PDFDocument.load(bytes);
        const pages = await merged.copyPages(src, src.getPageIndices());
        pages.forEach((p) => merged.addPage(p));
        setProgress(Math.round(((i + 1) / files.length) * 100));
      }
      const pdfBytes = await merged.save();
      download(pdfBytes, 'merged.pdf', 'application/pdf');
      setDone(true);
    } catch (err) {
      console.error(err);
      alert('Error merging PDFs.');
    }
    setMerging(false);
  };

  const formatSize = (bytes) => bytes < 1024 * 1024 ? (bytes / 1024).toFixed(1) + ' KB' : (bytes / 1024 / 1024).toFixed(1) + ' MB';
  const totalSize = files.reduce((s, f) => s + f.size, 0);

  return (
    <ToolPage title="Merge PDFs" description="Combine multiple PDF files into a single document — drag to reorder" icon="🔗" color="#7c3aed">
      <FileDropZone onFiles={handleFiles} accept="application/pdf" multiple label="Drop PDF files here" sublabel="Add 2 or more PDF files to merge them" icon="📄" />

      {files.length > 0 && (
        <div className="pro-panel">
          <div className="pro-panel-header">
            <div className="pro-panel-title">
              <h3>📑 Files to Merge</h3>
              <span className="pro-panel-count">{files.length} files · {formatSize(totalSize)} total</span>
            </div>
            <div className="pro-panel-actions">
              <label className="btn btn-secondary btn-small">
                ➕ Add More
                <input type="file" accept="application/pdf" multiple onChange={(e) => {
                  const f = Array.from(e.target.files);
                  if (f.length) handleFiles(f);
                }} hidden />
              </label>
              <button className="btn btn-small" onClick={clearAll} style={{ color: 'var(--danger)' }}>🗑️ Clear All</button>
            </div>
          </div>

          <div className="pro-file-list">
            {files.map((f, i) => (
              <div key={i} className="pro-file-item">
                <div className="pro-file-drag">
                  <button className="btn-icon" onClick={() => moveFile(i, -1)} disabled={i === 0}>
                    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M4 10l4-4 4 4"/></svg>
                  </button>
                  <span className="pro-file-num">{i + 1}</span>
                  <button className="btn-icon" onClick={() => moveFile(i, 1)} disabled={i === files.length - 1}>
                    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M4 6l4 4 4-4"/></svg>
                  </button>
                </div>
                <div className="pro-file-icon">📄</div>
                <div className="pro-file-info">
                  <span className="pro-file-name">{f.name}</span>
                  <span className="pro-file-size">{formatSize(f.size)}</span>
                </div>
                <button className="btn-icon danger" onClick={() => removeFile(i)} title="Remove">
                  <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>
                </button>
              </div>
            ))}
          </div>

          {/* Progress bar */}
          {merging && (
            <div className="pro-progress">
              <div className="pro-progress-bar">
                <div className="pro-progress-fill" style={{ width: progress + '%' }} />
              </div>
              <span className="pro-progress-text">Merging... {progress}%</span>
            </div>
          )}

          {/* Success state */}
          {done && !merging && (
            <div className="pro-success-banner">
              <span>✅</span> PDF merged successfully! Your download should begin automatically.
            </div>
          )}

          <div className="pro-panel-footer">
            <button className="btn btn-primary btn-lg" onClick={merge} disabled={merging || files.length < 2}>
              {merging ? (
                <><span className="ic-spinner" /> Merging {files.length} files...</>
              ) : done ? (
                '🔄 Merge Again'
              ) : (
                `🔗 Merge ${files.length} File${files.length !== 1 ? 's' : ''} into One PDF`
              )}
            </button>
          </div>
        </div>
      )}
    </ToolPage>
  );
};

export default PDFMerger;
