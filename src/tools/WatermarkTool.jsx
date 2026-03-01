import React, { useState, useCallback } from 'react';
import { PDFDocument, rgb, degrees } from 'pdf-lib';
import download from 'downloadjs';
import ToolPage from '../components/ToolPage';
import FileDropZone from '../components/FileDropZone';

const PRESETS = [
  { label: 'CONFIDENTIAL', text: 'CONFIDENTIAL' },
  { label: 'DRAFT', text: 'DRAFT' },
  { label: 'SAMPLE', text: 'SAMPLE' },
  { label: 'DO NOT COPY', text: 'DO NOT COPY' },
  { label: 'APPROVED', text: 'APPROVED' },
];

const WatermarkTool = () => {
  const [file, setFile] = useState(null);
  const [text, setText] = useState('CONFIDENTIAL');
  const [fontSize, setFontSize] = useState(50);
  const [opacity, setOpacity] = useState(0.2);
  const [rotation, setRotation] = useState(45);
  const [color, setColor] = useState('#888888');
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);

  const handleFiles = useCallback(([f]) => {
    if (f.type !== 'application/pdf') return;
    setFile(f); setDone(false);
  }, []);

  const hexToRgb = (hex) => {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    return rgb(r, g, b);
  };

  const apply = async () => {
    if (!file || !text.trim()) return;
    setProcessing(true); setDone(false);
    try {
      const bytes = await file.arrayBuffer();
      const pdf = await PDFDocument.load(bytes);
      const font = await pdf.embedFont('Helvetica');
      const pages = pdf.getPages();
      for (const page of pages) {
        const { width, height } = page.getSize();
        const tw = font.widthOfTextAtSize(text, fontSize);
        page.drawText(text, { x: width/2 - tw/2, y: height/2, size: fontSize, font, color: hexToRgb(color), opacity, rotate: degrees(rotation) });
      }
      download(await pdf.save(), file.name.replace('.pdf', '_watermarked.pdf'), 'application/pdf');
      setDone(true);
    } catch (err) { console.error(err); }
    setProcessing(false);
  };

  return (
    <ToolPage title="Add Watermark" description="Add text watermarks to every page of your PDF" icon="💧" color="#4f46e5">
      {!file && <FileDropZone onFiles={handleFiles} accept="application/pdf" label="Drop a PDF here" icon="📄" />}
      {file && (
        <div className="pro-panel">
          <div className="pro-panel-header">
            <div className="pro-panel-title">
              <h3>📄 {file.name}</h3>
              <span className="pro-panel-count">{(file.size/1024).toFixed(1)} KB</span>
            </div>
            <button className="btn-outline btn-sm" onClick={() => { setFile(null); setDone(false); }}>✕ Remove</button>
          </div>

          <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <div className="pro-toolbar-label" style={{ marginBottom: 6 }}>Watermark Text</div>
              <input className="ds-name-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Enter watermark text..." />
              <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                {PRESETS.map(p => (
                  <button key={p.label} className={`pro-seg-btn ${text === p.text ? 'active' : ''}`}
                    style={{ border: '1.5px solid var(--border)', borderRadius: 'var(--radius)' }}
                    onClick={() => setText(p.text)}>{p.label}</button>
                ))}
              </div>
            </div>

            <div className="pw-slider-section">
              <div className="pw-slider-header"><span className="pw-slider-label">Font Size</span><span className="pw-slider-value">{fontSize}px</span></div>
              <input type="range" className="pw-range" min={10} max={120} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} />
            </div>
            <div className="pw-slider-section">
              <div className="pw-slider-header"><span className="pw-slider-label">Opacity</span><span className="pw-slider-value">{Math.round(opacity*100)}%</span></div>
              <input type="range" className="pw-range" min={5} max={100} value={Math.round(opacity*100)} onChange={(e) => setOpacity(e.target.value/100)} />
            </div>
            <div className="pw-slider-section">
              <div className="pw-slider-header"><span className="pw-slider-label">Rotation</span><span className="pw-slider-value">{rotation}°</span></div>
              <input type="range" className="pw-range" min={-90} max={90} value={rotation} onChange={(e) => setRotation(Number(e.target.value))} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="pro-toolbar-label">Color</span>
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)} style={{ width: 40, height: 32, border: 'none', borderRadius: 6, cursor: 'pointer' }} />
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{color}</span>
            </div>

            <div style={{ border: '1.5px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '30px 20px', textAlign: 'center', background: 'white', position: 'relative', overflow: 'hidden' }}>
              <div style={{ opacity, color, fontSize: `${Math.min(fontSize, 44)}px`, transform: `rotate(-${rotation}deg)`, fontWeight: 700, fontFamily: 'Helvetica, sans-serif', letterSpacing: '0.02em', userSelect: 'none' }}>
                {text || 'Preview'}
              </div>
              <div style={{ position: 'absolute', bottom: 6, right: 10, fontSize: 10, color: '#94a3b8' }}>Live Preview</div>
            </div>
          </div>

          {done && <div className="pro-success-banner">✅ Watermark applied successfully!</div>}

          <div className="pro-panel-footer">
            <button className="btn btn-primary btn-lg" onClick={apply} disabled={processing || !text.trim()}>
              {processing ? '⏳ Applying...' : '💧 Add Watermark & Download'}
            </button>
          </div>
        </div>
      )}
    </ToolPage>
  );
};

export default WatermarkTool;
