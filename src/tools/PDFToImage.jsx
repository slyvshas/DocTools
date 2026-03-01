import React, { useState, useCallback } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import JSZip from 'jszip';
import download from 'downloadjs';
import ToolPage from '../components/ToolPage';
import FileDropZone from '../components/FileDropZone';

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

const PDFToImage = () => {
  const [file, setFile] = useState(null);
  const [pageCount, setPageCount] = useState(0);
  const [converting, setConverting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [previews, setPreviews] = useState([]);
  const [scale, setScale] = useState(2);
  const [format, setFormat] = useState('png');
  const [done, setDone] = useState(false);

  const handleFiles = useCallback(async ([f]) => {
    if (f.type !== 'application/pdf') return;
    setFile(f); setPreviews([]); setDone(false);
    const bytes = await f.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
    setPageCount(pdf.numPages);
  }, []);

  const convert = async () => {
    if (!file) return;
    setConverting(true); setProgress(0); setDone(false);
    try {
      const bytes = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
      const results = []; const zip = new JSZip();
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width; canvas.height = viewport.height;
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
        const mime = format === 'png' ? 'image/png' : 'image/jpeg';
        const dataURL = canvas.toDataURL(mime, 0.92);
        results.push({ page: i, dataURL });
        zip.file(`page-${i}.${format}`, dataURL.split(',')[1], { base64: true });
        setProgress(Math.round((i / pdf.numPages) * 100));
      }
      setPreviews(results);
      if (results.length > 1) download(await zip.generateAsync({ type: 'blob' }), `pdf-images.zip`, 'application/zip');
      else if (results.length === 1) { const a = document.createElement('a'); a.href = results[0].dataURL; a.download = `page-1.${format}`; a.click(); }
      setDone(true);
    } catch (err) { console.error(err); }
    setConverting(false);
  };

  const qualityLabels = { 1: 'Standard', 2: 'High', 3: 'Ultra HD' };

  return (
    <ToolPage title="PDF to Image" description="Convert PDF pages to high-quality images" icon="📸" color="#f59e0b">
      {!file && <FileDropZone onFiles={handleFiles} accept="application/pdf" label="Drop a PDF here" icon="📄" />}
      {file && (
        <div className="pro-panel">
          <div className="pro-panel-header">
            <div className="pro-panel-title">
              <h3>📄 {file.name}</h3>
              <span className="pro-panel-count">{pageCount} pages</span>
            </div>
            <button className="btn-outline btn-sm" onClick={() => { setFile(null); setPreviews([]); setDone(false); }}>✕ Remove</button>
          </div>

          <div style={{ padding: '16px 20px' }}>
            <div className="pro-toolbar" style={{ marginBottom: 16 }}>
              <div className="pro-toolbar-left">
                <span className="pro-toolbar-label">Format</span>
                <div className="pro-btn-group">
                  <button className={`pro-seg-btn ${format === 'png' ? 'active' : ''}`} onClick={() => setFormat('png')}>PNG</button>
                  <button className={`pro-seg-btn ${format === 'jpg' ? 'active' : ''}`} onClick={() => setFormat('jpg')}>JPEG</button>
                </div>
              </div>
              <div className="pro-toolbar-right">
                <span className="pro-toolbar-label">Quality</span>
                <div className="pro-btn-group">
                  {[1,2,3].map(s => (
                    <button key={s} className={`pro-seg-btn ${scale === s ? 'active' : ''}`} onClick={() => setScale(s)}>{s}x</button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pro-stats-row">
              <div className="pro-stat-chip"><span className="pro-stat-emoji">📑</span><div><span className="pro-stat-val">{pageCount}</span><span className="pro-stat-key">Pages</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">🖼️</span><div><span className="pro-stat-val">{format.toUpperCase()}</span><span className="pro-stat-key">Format</span></div></div>
              <div className="pro-stat-chip"><span className="pro-stat-emoji">✨</span><div><span className="pro-stat-val">{qualityLabels[scale]}</span><span className="pro-stat-key">Quality</span></div></div>
            </div>
          </div>

          {converting && (
            <div className="pro-progress">
              <div className="pro-progress-bar"><div className="pro-progress-fill" style={{ width: `${progress}%` }} /></div>
              <span className="pro-progress-text">Converting page {Math.ceil((progress/100)*pageCount)} of {pageCount}... {progress}%</span>
            </div>
          )}
          {done && <div className="pro-success-banner">✅ Converted {pageCount} pages to {format.toUpperCase()}!</div>}

          {previews.length > 0 && (
            <div style={{ padding: '12px 20px' }}>
              <div className="image-grid">
                {previews.map((p) => (
                  <div key={p.page} className="image-grid-item">
                    <img src={p.dataURL} alt={`Page ${p.page}`} />
                    <span className="image-grid-name">Page {p.page}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="pro-panel-footer">
            <button className="btn btn-primary btn-lg" onClick={convert} disabled={converting}>
              {converting ? `⏳ Converting... ${progress}%` : `📸 Convert ${pageCount} Pages`}
            </button>
          </div>
        </div>
      )}
    </ToolPage>
  );
};

export default PDFToImage;
