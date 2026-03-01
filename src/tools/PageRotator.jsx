import React, { useState, useCallback } from 'react';
import { PDFDocument, degrees } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import download from 'downloadjs';
import ToolPage from '../components/ToolPage';
import FileDropZone from '../components/FileDropZone';

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

const PageRotator = () => {
  const [file, setFile] = useState(null);
  const [pages, setPages] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);

  const handleFiles = useCallback(async ([f]) => {
    if (f.type !== 'application/pdf') return;
    setFile(f); setDone(false);
    const bytes = await f.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
    const pageData = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const vp = page.getViewport({ scale: 0.3 });
      const canvas = document.createElement('canvas');
      canvas.width = vp.width; canvas.height = vp.height;
      await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
      pageData.push({ num: i, rotation: 0, thumb: canvas.toDataURL() });
    }
    setPages(pageData);
  }, []);

  const rotatePage = (idx, deg) => setPages((prev) => prev.map((p, i) => i === idx ? { ...p, rotation: (p.rotation + deg + 360) % 360 } : p));
  const rotateAll = (deg) => setPages((prev) => prev.map((p) => ({ ...p, rotation: (p.rotation + deg + 360) % 360 })));
  const resetAll = () => setPages((prev) => prev.map((p) => ({ ...p, rotation: 0 })));
  const modified = pages.filter(p => p.rotation !== 0).length;

  const apply = async () => {
    if (!file) return;
    setProcessing(true); setDone(false);
    try {
      const bytes = await file.arrayBuffer();
      const pdf = await PDFDocument.load(bytes);
      const pdfPages = pdf.getPages();
      pages.forEach((p, i) => { if (p.rotation !== 0) { pdfPages[i].setRotation(degrees(pdfPages[i].getRotation().angle + p.rotation)); } });
      download(await pdf.save(), file.name.replace('.pdf', '_rotated.pdf'), 'application/pdf');
      setDone(true);
    } catch (err) { console.error(err); }
    setProcessing(false);
  };

  return (
    <ToolPage title="Rotate Pages" description="Rotate individual or all pages in a PDF" icon="🔄" color="#0891b2">
      {!file && <FileDropZone onFiles={handleFiles} accept="application/pdf" label="Drop a PDF here" icon="📄" />}
      {file && (
        <div className="pro-panel">
          <div className="pro-panel-header">
            <div className="pro-panel-title">
              <h3>📄 {file.name}</h3>
              <span className="pro-panel-count">{pages.length} pages · {modified} modified</span>
            </div>
            <div className="pro-panel-actions">
              <div className="pro-btn-group">
                <button className="pro-seg-btn" onClick={() => rotateAll(90)}>↻ 90°</button>
                <button className="pro-seg-btn" onClick={() => rotateAll(180)}>↻ 180°</button>
                <button className="pro-seg-btn" onClick={() => rotateAll(-90)}>↺ 90°</button>
              </div>
              <button className="btn-outline btn-sm" onClick={resetAll}>Reset</button>
              <button className="btn-outline btn-sm" onClick={() => { setFile(null); setPages([]); setDone(false); }}>✕</button>
            </div>
          </div>

          <div className="page-grid" style={{ padding: 16 }}>
            {pages.map((p, i) => (
              <div key={p.num} className="page-card" style={{ border: p.rotation ? '2px solid var(--primary)' : undefined }}>
                <div className="page-thumb" style={{ transform: `rotate(${p.rotation}deg)`, transition: 'transform 0.3s' }}>
                  <img src={p.thumb} alt={`Page ${p.num}`} />
                </div>
                <div className="page-card-info">
                  <span>Page {p.num}</span>
                  {p.rotation !== 0 && <span className="rotation-badge" style={{ background: 'var(--primary)', color: 'white', padding: '1px 6px', borderRadius: 99, fontSize: 10 }}>{p.rotation}°</span>}
                </div>
                <div className="page-card-actions">
                  <button className="btn-icon" onClick={() => rotatePage(i, -90)}>↺</button>
                  <button className="btn-icon" onClick={() => rotatePage(i, 90)}>↻</button>
                </div>
              </div>
            ))}
          </div>

          {done && <div className="pro-success-banner">✅ Rotations applied to {modified} pages!</div>}

          <div className="pro-panel-footer">
            <button className="btn btn-primary btn-lg" onClick={apply} disabled={processing || modified === 0}>
              {processing ? '⏳ Applying...' : `🔄 Apply ${modified} Rotation${modified !== 1 ? 's' : ''} & Download`}
            </button>
          </div>
        </div>
      )}
    </ToolPage>
  );
};

export default PageRotator;
