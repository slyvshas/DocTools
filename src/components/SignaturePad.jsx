import React, { useRef, useState, useCallback } from 'react';
import SignatureCanvas from 'react-signature-canvas';

const PEN_COLORS = [
  { color: '#000000', label: 'Black' },
  { color: '#1e3a5f', label: 'Navy' },
  { color: '#2563eb', label: 'Blue' },
  { color: '#dc2626', label: 'Red' },
  { color: '#7c3aed', label: 'Purple' },
  { color: '#16a34a', label: 'Green' },
];

const PEN_SIZES = [
  { size: 1.5, label: 'Fine' },
  { size: 2.5, label: 'Medium' },
  { size: 4, label: 'Bold' },
];

const SignaturePad = ({ onSave, onClose }) => {
  const sigCanvas = useRef(null);
  const fileInputRef = useRef(null);
  const [penColor, setPenColor] = useState('#1e3a5f');
  const [penSize, setPenSize] = useState(2.5);
  const [tabMode, setTabMode] = useState('draw');
  const [typedName, setTypedName] = useState('');
  const [fontStyle, setFontStyle] = useState('cursive');
  const [uploadedImage, setUploadedImage] = useState(null);
  const [uploadDragOver, setUploadDragOver] = useState(false);

  const clear = () => { if (sigCanvas.current) sigCanvas.current.clear(); };

  const saveDrawnSignature = () => {
    if (sigCanvas.current && !sigCanvas.current.isEmpty()) {
      const dataURL = sigCanvas.current.getTrimmedCanvas().toDataURL('image/png');
      onSave(dataURL);
    }
  };

  const saveTypedSignature = () => {
    if (!typedName.trim()) return;
    const canvas = document.createElement('canvas');
    canvas.width = 600; canvas.height = 200;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = penColor;
    ctx.font = `56px ${fontStyle}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(typedName, canvas.width / 2, canvas.height / 2);
    onSave(canvas.toDataURL('image/png'));
  };

  const saveUploadedSignature = () => {
    if (uploadedImage) onSave(uploadedImage);
  };

  const handleSave = () => {
    if (tabMode === 'draw') saveDrawnSignature();
    else if (tabMode === 'type') saveTypedSignature();
    else if (tabMode === 'upload') saveUploadedSignature();
  };

  // Handle file upload for the upload tab
  const handleImageFile = useCallback((file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      // Convert to PNG on white background for consistency
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = 600, maxH = 200;
        let w = img.width, h = img.height;
        if (w > maxW) { h = h * (maxW / w); w = maxW; }
        if (h > maxH) { w = w * (maxH / h); h = maxH; }
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        setUploadedImage(canvas.toDataURL('image/png'));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleUploadDrop = useCallback((e) => {
    e.preventDefault();
    setUploadDragOver(false);
    const file = e.dataTransfer?.files?.[0];
    handleImageFile(file);
  }, [handleImageFile]);

  const fonts = [
    { label: 'Cursive', value: 'cursive', preview: 'Aa' },
    { label: 'Serif', value: "'Times New Roman', serif", preview: 'Aa' },
    { label: 'Sans', value: 'Arial, sans-serif', preview: 'Aa' },
    { label: 'Mono', value: "'Courier New', monospace", preview: 'Aa' },
  ];

  return (
    <div className="signature-modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="signature-modal ds-sig-modal">
        {/* Header */}
        <div className="signature-modal-header">
          <div className="ds-sig-header-left">
            <span className="ds-sig-header-icon">✍️</span>
            <div>
              <h3>Create Your Signature</h3>
              <p className="ds-sig-header-sub">Draw, type, or upload your signature</p>
            </div>
          </div>
          <button className="btn-close" onClick={onClose}>&times;</button>
        </div>

        {/* Tab switcher — 3 tabs */}
        <div className="signature-tabs ds-sig-tabs">
          <button className={`tab-btn ${tabMode === 'draw' ? 'active' : ''}`} onClick={() => setTabMode('draw')}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M11.5 1.5l3 3L5 14H2v-3L11.5 1.5z"/></svg>
            Draw
          </button>
          <button className={`tab-btn ${tabMode === 'type' ? 'active' : ''}`} onClick={() => setTabMode('type')}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 3h10M3 8h6M3 13h8"/></svg>
            Type
          </button>
          <button className={`tab-btn ${tabMode === 'upload' ? 'active' : ''}`} onClick={() => setTabMode('upload')}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 14h8M8 10V2M5 5l3-3 3 3"/></svg>
            Upload
          </button>
        </div>

        {tabMode === 'draw' ? (
          <div className="signature-draw-area">
            {/* Canvas with guide line */}
            <div className="ds-canvas-container">
              <SignatureCanvas
                ref={sigCanvas}
                penColor={penColor}
                minWidth={penSize * 0.5}
                maxWidth={penSize * 1.5}
                canvasProps={{ className: 'signature-canvas', width: 500, height: 200 }}
              />
              <div className="ds-canvas-guide" />
              <span className="ds-canvas-hint">Sign above the line</span>
            </div>
            {/* Controls row */}
            <div className="ds-draw-controls">
              <div className="ds-color-group">
                <span className="ds-ctrl-label">Color</span>
                <div className="ds-color-dots">
                  {PEN_COLORS.map((c) => (
                    <button
                      key={c.color}
                      className={`ds-color-dot ${penColor === c.color ? 'active' : ''}`}
                      style={{ background: c.color }}
                      onClick={() => setPenColor(c.color)}
                      title={c.label}
                    />
                  ))}
                </div>
              </div>
              <div className="ds-size-group">
                <span className="ds-ctrl-label">Weight</span>
                <div className="ds-size-btns">
                  {PEN_SIZES.map((s) => (
                    <button
                      key={s.size}
                      className={`ds-size-btn ${penSize === s.size ? 'active' : ''}`}
                      onClick={() => setPenSize(s.size)}
                    >
                      <span className="ds-size-preview" style={{ width: s.size * 3, height: s.size * 3 }} />
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
              <button className="btn btn-secondary btn-small" onClick={clear}>
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M2 4h12M5 4V2h6v2M6 7v5M10 7v5"/></svg>
                Clear
              </button>
            </div>
          </div>
        ) : tabMode === 'type' ? (
          <div className="signature-type-area">
            <input
              type="text"
              className="signature-text-input ds-type-input"
              placeholder="Type your full name..."
              value={typedName}
              onChange={(e) => setTypedName(e.target.value)}
              autoFocus
            />
            <div className="ds-font-grid">
              {fonts.map((f) => (
                <button
                  key={f.value}
                  className={`ds-font-card ${fontStyle === f.value ? 'active' : ''}`}
                  onClick={() => setFontStyle(f.value)}
                >
                  <span className="ds-font-preview" style={{ fontFamily: f.value, color: penColor }}>
                    {typedName || 'Signature'}
                  </span>
                  <span className="ds-font-label">{f.label}</span>
                </button>
              ))}
            </div>
            <div className="ds-type-preview-wrap">
              <div className="ds-type-preview" style={{ fontFamily: fontStyle, color: penColor }}>
                {typedName || 'Your Signature'}
              </div>
              <div className="ds-canvas-guide" />
            </div>
            <div className="ds-draw-controls">
              <div className="ds-color-group">
                <span className="ds-ctrl-label">Color</span>
                <div className="ds-color-dots">
                  {PEN_COLORS.map((c) => (
                    <button
                      key={c.color}
                      className={`ds-color-dot ${penColor === c.color ? 'active' : ''}`}
                      style={{ background: c.color }}
                      onClick={() => setPenColor(c.color)}
                      title={c.label}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Upload tab */
          <div className="dsp-upload-tab">
            <div
              className={`dsp-upload-drop ${uploadDragOver ? 'drag-over' : ''} ${uploadedImage ? 'has-image' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setUploadDragOver(true); }}
              onDragLeave={() => setUploadDragOver(false)}
              onDrop={handleUploadDrop}
              onClick={() => fileInputRef.current?.click()}>
              {uploadedImage ? (
                <div className="dsp-upload-preview">
                  <img src={uploadedImage} alt="Uploaded signature" />
                  <p>Click or drag to replace</p>
                </div>
              ) : (
                <div className="dsp-upload-placeholder">
                  <span className="dsp-upload-icon">📁</span>
                  <h4>Upload Signature Image</h4>
                  <p>Drag & drop an image, or click to browse</p>
                  <span className="dsp-upload-formats">PNG, JPG, SVG, WebP</span>
                </div>
              )}
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }}
              onChange={(e) => handleImageFile(e.target.files?.[0])} />
            {uploadedImage && (
              <button className="btn btn-secondary btn-small" style={{ marginTop: 8 }}
                onClick={() => setUploadedImage(null)}>🗑️ Remove Image</button>
            )}
          </div>
        )}

        <div className="signature-modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={handleSave}>
            Apply Signature
          </button>
        </div>
      </div>
    </div>
  );
};

export default SignaturePad;
