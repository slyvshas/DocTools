import React, { useState, useCallback } from 'react';
import { PDFDocument } from 'pdf-lib';
import download from 'downloadjs';
import ToolPage from '../components/ToolPage';
import FileDropZone from '../components/FileDropZone';

const ImageToPDF = () => {
  const [images, setImages] = useState([]);
  const [converting, setConverting] = useState(false);
  const [pageSize, setPageSize] = useState('fit');
  const [done, setDone] = useState(false);

  const fmt = (b) => b < 1024 ? b+' B' : b < 1048576 ? (b/1024).toFixed(1)+' KB' : (b/1048576).toFixed(2)+' MB';

  const handleFiles = useCallback((newFiles) => {
    const imgFiles = newFiles.filter((f) => f.type.startsWith('image/'));
    if (!imgFiles.length) return;
    setDone(false);
    const readers = imgFiles.map((f) => new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve({ name: f.name, type: f.type, dataURL: reader.result, file: f });
      reader.readAsDataURL(f);
    }));
    Promise.all(readers).then((results) => setImages((prev) => [...prev, ...results]));
  }, []);

  const removeImage = (idx) => setImages((prev) => prev.filter((_, i) => i !== idx));
  const moveImage = (idx, dir) => {
    setImages((prev) => { const arr = [...prev]; const n = idx+dir; if (n<0||n>=arr.length) return arr; [arr[idx],arr[n]]=[arr[n],arr[idx]]; return arr; });
  };

  const convert = async () => {
    if (!images.length) return;
    setConverting(true); setDone(false);
    try {
      const pdf = await PDFDocument.create();
      for (const img of images) {
        const bytes = await img.file.arrayBuffer();
        const emb = img.type === 'image/png' ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
        let w, h;
        if (pageSize === 'a4') { w = 595.28; h = 841.89; } else if (pageSize === 'letter') { w = 612; h = 792; } else { w = emb.width; h = emb.height; }
        const page = pdf.addPage([w, h]);
        const s = Math.min(w/emb.width, h/emb.height);
        page.drawImage(emb, { x: (w-emb.width*s)/2, y: (h-emb.height*s)/2, width: emb.width*s, height: emb.height*s });
      }
      download(await pdf.save(), 'images.pdf', 'application/pdf');
      setDone(true);
    } catch (err) { console.error(err); }
    setConverting(false);
  };

  const totalSize = images.reduce((s, img) => s + (img.file?.size || 0), 0);

  return (
    <ToolPage title="Image to PDF" description="Convert images to a PDF document" icon="🖼️" color="#d946ef">
      <FileDropZone onFiles={handleFiles} accept="image/*" multiple label="Drop images here" sublabel="Supports JPG and PNG" icon="🖼️" />

      {images.length > 0 && (
        <div className="pro-panel" style={{ marginTop: 16 }}>
          <div className="pro-panel-header">
            <div className="pro-panel-title">
              <h3>🖼️ {images.length} Image{images.length > 1 ? 's' : ''}</h3>
              <span className="pro-panel-count">{fmt(totalSize)} total</span>
            </div>
            <div className="pro-panel-actions">
              <span className="pro-toolbar-label">Page Size</span>
              <div className="pro-btn-group">
                {[['fit','Fit'],['a4','A4'],['letter','Letter']].map(([v,l]) => (
                  <button key={v} className={`pro-seg-btn ${pageSize===v?'active':''}`} onClick={() => setPageSize(v)}>{l}</button>
                ))}
              </div>
              <button className="btn-outline btn-sm" onClick={() => { setImages([]); setDone(false); }}>🗑️ Clear</button>
            </div>
          </div>

          <div className="pro-file-list">
            {images.map((img, i) => (
              <div key={i} className="pro-file-item">
                <div className="pro-file-drag">
                  <button className="btn-icon" onClick={() => moveImage(i, -1)} disabled={i===0} style={{ fontSize: 10 }}>▲</button>
                  <button className="btn-icon" onClick={() => moveImage(i, 1)} disabled={i===images.length-1} style={{ fontSize: 10 }}>▼</button>
                </div>
                <span className="pro-file-num">{i + 1}</span>
                <img src={img.dataURL} alt="" style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--border)' }} />
                <div className="pro-file-info">
                  <span className="pro-file-name">{img.name}</span>
                  <span className="pro-file-size">{img.type.split('/')[1].toUpperCase()} · {fmt(img.file?.size || 0)}</span>
                </div>
                <button className="btn-icon danger" onClick={() => removeImage(i)}>✕</button>
              </div>
            ))}
          </div>

          {done && <div className="pro-success-banner">✅ PDF created with {images.length} pages!</div>}

          <div className="pro-panel-footer">
            <button className="btn btn-primary btn-lg" onClick={convert} disabled={converting}>
              {converting ? '⏳ Converting...' : `🖼️ Convert ${images.length} Image${images.length > 1 ? 's' : ''} to PDF`}
            </button>
          </div>
        </div>
      )}
    </ToolPage>
  );
};

export default ImageToPDF;
