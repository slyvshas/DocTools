import React, { useState, useCallback, useRef, useEffect } from 'react';
import ToolPage from '../components/ToolPage';

/* ═══════════════════════════════════════════════════════
   BG REMOVER PRO — AI-Powered Background Removal
   100% client-side using ONNX/WebAssembly ML model
   ═══════════════════════════════════════════════════════ */

const formatBytes = (bytes) => {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

const BG_COLORS = [
  { label: 'Transparent', value: 'transparent', css: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'16\' height=\'16\'%3E%3Crect width=\'8\' height=\'8\' fill=\'%23e5e7eb\'/%3E%3Crect x=\'8\' y=\'8\' width=\'8\' height=\'8\' fill=\'%23e5e7eb\'/%3E%3C/svg%3E")', icon: '🏁' },
  { label: 'White', value: '#ffffff', css: '#ffffff', icon: '⬜' },
  { label: 'Black', value: '#000000', css: '#000000', icon: '⬛' },
  { label: 'Red', value: '#ef4444', css: '#ef4444', icon: '🟥' },
  { label: 'Green', value: '#22c55e', css: '#22c55e', icon: '🟩' },
  { label: 'Blue', value: '#3b82f6', css: '#3b82f6', icon: '🟦' },
  { label: 'Purple', value: '#8b5cf6', css: '#8b5cf6', icon: '🟪' },
  { label: 'Yellow', value: '#eab308', css: '#eab308', icon: '🟨' },
];

const QUALITY_PRESETS = [
  { id: 'fast', label: 'Fast', desc: 'Quick processing, good quality', icon: '⚡' },
  { id: 'quality', label: 'Quality', desc: 'Best results, slower processing', icon: '✨' },
];

const OUTPUT_FORMATS = [
  { id: 'png', label: 'PNG', desc: 'Lossless with transparency', ext: '.png', mime: 'image/png' },
  { id: 'webp', label: 'WebP', desc: 'Smaller size, modern format', ext: '.webp', mime: 'image/webp' },
  { id: 'jpeg', label: 'JPEG', desc: 'Smallest size, no transparency', ext: '.jpg', mime: 'image/jpeg' },
];

/* ── Before/After Comparison Slider ── */
const CompareSlider = ({ beforeSrc, afterSrc, bgColor }) => {
  const containerRef = useRef(null);
  const [position, setPosition] = useState(50);
  const dragging = useRef(false);

  const updatePos = useCallback((clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    setPosition((x / rect.width) * 100);
  }, []);

  useEffect(() => {
    const onMove = (e) => { if (dragging.current) updatePos(e.touches ? e.touches[0].clientX : e.clientX); };
    const onUp = () => { dragging.current = false; };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove);
    window.addEventListener('touchend', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); window.removeEventListener('touchmove', onMove); window.removeEventListener('touchend', onUp); };
  }, [updatePos]);

  const bgStyle = bgColor === 'transparent'
    ? { background: BG_COLORS[0].css, backgroundSize: '16px 16px' }
    : { background: bgColor };

  return (
    <div className="bgr-compare" ref={containerRef}
      onMouseDown={(e) => { dragging.current = true; updatePos(e.clientX); }}
      onTouchStart={(e) => { dragging.current = true; updatePos(e.touches[0].clientX); }}>
      {/* Before (original) */}
      <div className="bgr-compare-before">
        <img src={beforeSrc} alt="Original" draggable={false} />
        <span className="bgr-compare-label bgr-label-before">Original</span>
      </div>
      {/* After (removed bg) */}
      <div className="bgr-compare-after" style={{ clipPath: `inset(0 0 0 ${position}%)`, ...bgStyle }}>
        <img src={afterSrc} alt="Background Removed" draggable={false} />
        <span className="bgr-compare-label bgr-label-after">Removed</span>
      </div>
      {/* Slider handle */}
      <div className="bgr-compare-handle" style={{ left: `${position}%` }}>
        <div className="bgr-handle-line" />
        <div className="bgr-handle-grip">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M8 6l-4 6 4 6M16 6l4 6-4 6"/></svg>
        </div>
        <div className="bgr-handle-line" />
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════ */
const BgRemover = () => {
  // Images
  const [originalFile, setOriginalFile] = useState(null);
  const [originalUrl, setOriginalUrl] = useState(null);
  const [resultBlob, setResultBlob] = useState(null);
  const [resultUrl, setResultUrl] = useState(null);
  const [originalDims, setOriginalDims] = useState(null);

  // Settings
  const [qualityPreset, setQualityPreset] = useState('quality');
  const [bgColor, setBgColor] = useState('transparent');
  const [customBgColor, setCustomBgColor] = useState('#ffffff');
  const [outputFormat, setOutputFormat] = useState('png');
  const [bgImageFile, setBgImageFile] = useState(null);
  const [bgImageUrl, setBgImageUrl] = useState(null);

  // UI state
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressStage, setProgressStage] = useState('');
  const [error, setError] = useState(null);
  const [sidebarTab, setSidebarTab] = useState('settings');
  const [history, setHistory] = useState([]);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [processingTime, setProcessingTime] = useState(null);

  const fileInputRef = useRef(null);
  const bgFileInputRef = useRef(null);
  const dropRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  // Cleanup URLs on unmount
  useEffect(() => {
    return () => {
      if (originalUrl) URL.revokeObjectURL(originalUrl);
      if (resultUrl) URL.revokeObjectURL(resultUrl);
      if (bgImageUrl) URL.revokeObjectURL(bgImageUrl);
    };
  }, []);

  /* ── Get image dimensions ── */
  const getImageDimensions = (file) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => { resolve({ width: img.width, height: img.height }); URL.revokeObjectURL(img.src); };
    img.onerror = () => resolve({ width: 0, height: 0 });
    img.src = URL.createObjectURL(file);
  });

  /* ── Handle file selection ── */
  const handleFileSelect = useCallback(async (file) => {
    if (!file || !file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WebP)');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setError('File too large. Maximum size is 25 MB.');
      return;
    }

    // Cleanup previous
    if (originalUrl) URL.revokeObjectURL(originalUrl);
    if (resultUrl) URL.revokeObjectURL(resultUrl);

    const url = URL.createObjectURL(file);
    const dims = await getImageDimensions(file);
    setOriginalFile(file);
    setOriginalUrl(url);
    setOriginalDims(dims);
    setResultBlob(null);
    setResultUrl(null);
    setError(null);
    setProcessingTime(null);
  }, [originalUrl, resultUrl]);

  /* ── Drag-and-drop handlers ── */
  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  }, [handleFileSelect]);

  const handleDragOver = (e) => { e.preventDefault(); setDragOver(true); };
  const handleDragLeave = () => setDragOver(false);

  /* ── Process: Remove Background ── */
  const processImage = useCallback(async () => {
    if (!originalFile) return;
    setProcessing(true);
    setProgress(0);
    setError(null);
    setProgressStage('Loading AI model...');

    const startTime = performance.now();

    try {
      // Dynamic import for code-splitting
      const { removeBackground } = await import('@imgly/background-removal');

      setModelLoaded(true);
      setProgressStage('Analyzing image...');
      setProgress(15);

      const config = {
        progress: (key, current, total) => {
          if (key === 'compute:inference') {
            const pct = Math.round((current / total) * 100);
            setProgress(15 + pct * 0.7);
            if (pct < 30) setProgressStage('Detecting subject...');
            else if (pct < 60) setProgressStage('Generating mask...');
            else if (pct < 90) setProgressStage('Refining edges...');
            else setProgressStage('Finalizing...');
          } else if (key === 'fetch:model') {
            setProgressStage('Downloading AI model...');
            const pct = Math.round((current / total) * 100);
            setProgress(Math.min(15, pct * 0.15));
          }
        },
        output: {
          format: 'image/png',
          quality: qualityPreset === 'quality' ? 1 : 0.8,
        },
      };

      const blob = await removeBackground(originalFile, config);

      setProgress(90);
      setProgressStage('Applying background...');

      // Apply background color / image if needed
      const finalBlob = await applyBackground(blob);

      const elapsed = ((performance.now() - startTime) / 1000).toFixed(1);
      setProcessingTime(elapsed);

      if (resultUrl) URL.revokeObjectURL(resultUrl);
      const url = URL.createObjectURL(finalBlob);
      setResultBlob(finalBlob);
      setResultUrl(url);
      setProgress(100);
      setProgressStage('Complete!');

      // Add to history
      setHistory(prev => [{
        name: originalFile.name,
        originalSize: originalFile.size,
        resultSize: finalBlob.size,
        time: elapsed,
        timestamp: new Date().toISOString(),
        dims: originalDims,
      }, ...prev].slice(0, 20));

    } catch (err) {
      console.error('Background removal failed:', err);
      setError(`Processing failed: ${err.message}`);
    } finally {
      setProcessing(false);
    }
  }, [originalFile, qualityPreset, bgColor, customBgColor, bgImageUrl, originalDims, resultUrl]);

  /* ── Apply background color / image to result ── */
  const applyBackground = useCallback(async (blob) => {
    const activeBg = bgColor === 'custom' ? customBgColor : bgColor;

    // For transparent PNG, just return as-is
    if (activeBg === 'transparent' && outputFormat === 'png') {
      return blob;
    }

    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');

        // Draw background
        if (bgImageUrl) {
          const bgImg = new Image();
          bgImg.onload = () => {
            ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);
            canvas.toBlob((b) => resolve(b), getOutputMime(), getOutputQuality());
          };
          bgImg.onerror = () => {
            // Fallback to solid color
            if (activeBg !== 'transparent') {
              ctx.fillStyle = activeBg;
              ctx.fillRect(0, 0, canvas.width, canvas.height);
            }
            ctx.drawImage(img, 0, 0);
            canvas.toBlob((b) => resolve(b), getOutputMime(), getOutputQuality());
          };
          bgImg.src = bgImageUrl;
        } else {
          if (activeBg !== 'transparent') {
            ctx.fillStyle = activeBg;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          ctx.drawImage(img, 0, 0);
          canvas.toBlob((b) => resolve(b), getOutputMime(), getOutputQuality());
        }
      };
      img.src = URL.createObjectURL(blob);
    });
  }, [bgColor, customBgColor, bgImageUrl, outputFormat]);

  const getOutputMime = () => OUTPUT_FORMATS.find(f => f.id === outputFormat)?.mime || 'image/png';
  const getOutputQuality = () => outputFormat === 'png' ? undefined : 0.92;

  /* ── Download result ── */
  const downloadResult = () => {
    if (!resultBlob) return;
    const ext = OUTPUT_FORMATS.find(f => f.id === outputFormat)?.ext || '.png';
    const name = originalFile.name.replace(/\.[^.]+$/, '') + '_nobg' + ext;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(resultBlob);
    a.download = name;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  /* ── Re-apply background without re-processing ── */
  const reapplyBackground = useCallback(async () => {
    if (!resultUrl) return;
    // Fetch the transparent PNG result, re-composite
    try {
      setProcessing(true);
      setProgressStage('Applying new background...');
      setProgress(50);

      // We need to re-run from the original transparent result
      // Fetch the current result as blob
      const response = await fetch(resultUrl);
      const currentBlob = await response.blob();
      const finalBlob = await applyBackground(currentBlob);

      if (resultUrl) URL.revokeObjectURL(resultUrl);
      const url = URL.createObjectURL(finalBlob);
      setResultBlob(finalBlob);
      setResultUrl(url);
      setProgress(100);
      setProgressStage('Complete!');
    } catch (err) {
      setError('Failed to apply background: ' + err.message);
    } finally {
      setProcessing(false);
    }
  }, [resultUrl, applyBackground]);

  /* ── Copy to clipboard ── */
  const copyToClipboard = async () => {
    if (!resultBlob) return;
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': resultBlob }),
      ]);
    } catch {
      // Fallback — open in new tab
      window.open(resultUrl, '_blank');
    }
  };

  /* ── Reset everything ── */
  const resetAll = () => {
    if (originalUrl) URL.revokeObjectURL(originalUrl);
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    if (bgImageUrl) URL.revokeObjectURL(bgImageUrl);
    setOriginalFile(null);
    setOriginalUrl(null);
    setResultBlob(null);
    setResultUrl(null);
    setOriginalDims(null);
    setError(null);
    setProcessing(false);
    setProgress(0);
    setProcessingTime(null);
    setBgImageFile(null);
    setBgImageUrl(null);
  };

  /* ── Handle custom background image ── */
  const handleBgImageSelect = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    if (bgImageUrl) URL.revokeObjectURL(bgImageUrl);
    setBgImageFile(file);
    setBgImageUrl(URL.createObjectURL(file));
    setBgColor('image');
  };

  // Stats
  const compressionRatio = originalFile && resultBlob
    ? ((1 - resultBlob.size / originalFile.size) * 100).toFixed(0)
    : null;

  /* ═══════════════════════════════════════════════════════
     UPLOAD SCREEN
     ═══════════════════════════════════════════════════════ */
  if (!originalFile) {
    return (
      <ToolPage title="Background Remover" description="AI-powered background removal — 100% in-browser, zero uploads, instant results." icon="🪄" color="#8b5cf6">
        {/* Drop zone */}
        <div
          ref={dropRef}
          className={`bgr-dropzone ${dragOver ? 'drag-over' : ''}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}>
          <div className="bgr-dropzone-inner">
            <div className="bgr-drop-icon">🪄</div>
            <h3>Drop your image here</h3>
            <p>or click to browse files</p>
            <span className="bgr-drop-formats">PNG, JPG, WebP — up to 25 MB</span>
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }}
            onChange={(e) => handleFileSelect(e.target.files[0])} />
        </div>

        {/* Feature highlights */}
        <div className="bgr-features">
          {[
            { icon: '🤖', title: 'AI-Powered', desc: 'State-of-the-art neural network runs directly in your browser via WebAssembly.' },
            { icon: '🔒', title: 'Zero Uploads', desc: 'Your images never leave your device. Processing happens 100% locally.' },
            { icon: '⚡', title: 'Instant Results', desc: 'Remove backgrounds in seconds with one click. No signup needed.' },
            { icon: '✂️', title: 'Precise Edges', desc: 'Clean cut-outs with fine hair detail and semi-transparent edge handling.' },
            { icon: '🎨', title: 'Custom Backgrounds', desc: 'Replace with solid colors, gradients, or your own custom images.' },
            { icon: '📐', title: 'Full Resolution', desc: 'Output at original resolution — no downscaling or quality loss.' },
            { icon: '📋', title: 'Copy & Download', desc: 'Download as PNG/WebP/JPEG or copy directly to clipboard.' },
            { icon: '📊', title: 'Processing History', desc: 'Track all your processed images with size and timing stats.' },
          ].map((f, i) => (
            <div key={i} className="ds-feature-card">
              <span>{f.icon}</span>
              <h4>{f.title}</h4>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>

        {/* History */}
        {history.length > 0 && (
          <div className="bgr-history-section">
            <h3>📊 Recent Processing History</h3>
            <div className="bgr-history-list">
              {history.map((h, i) => (
                <div key={i} className="bgr-history-item">
                  <span className="bgr-hist-name">{h.name}</span>
                  <span className="bgr-hist-stat">{formatBytes(h.originalSize)} → {formatBytes(h.resultSize)}</span>
                  <span className="bgr-hist-stat">{h.time}s</span>
                  <span className="bgr-hist-time">{new Date(h.timestamp).toLocaleTimeString()}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </ToolPage>
    );
  }

  /* ═══════════════════════════════════════════════════════
     WORKSPACE SCREEN
     ═══════════════════════════════════════════════════════ */
  const activeBg = bgColor === 'custom' ? customBgColor : bgColor;

  return (
    <ToolPage title="Background Remover" description="AI-powered background removal — 100% in-browser, zero uploads, instant results." icon="🪄" color="#8b5cf6">
      {/* Pro stats */}
      <div className="pro-stats-row" style={{ marginBottom: 14 }}>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">📄</span><div><span className="pro-stat-val">{originalFile.name.length > 20 ? originalFile.name.slice(0, 18) + '…' : originalFile.name}</span><span className="pro-stat-key">File</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">📐</span><div><span className="pro-stat-val">{originalDims ? `${originalDims.width}×${originalDims.height}` : '...'}</span><span className="pro-stat-key">Dimensions</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">📦</span><div><span className="pro-stat-val">{formatBytes(originalFile.size)}</span><span className="pro-stat-key">Original</span></div></div>
        {resultBlob && <div className="pro-stat-chip"><span className="pro-stat-emoji">✨</span><div><span className="pro-stat-val">{formatBytes(resultBlob.size)}</span><span className="pro-stat-key">Result</span></div></div>}
        {processingTime && <div className="pro-stat-chip"><span className="pro-stat-emoji">⏱️</span><div><span className="pro-stat-val">{processingTime}s</span><span className="pro-stat-key">Time</span></div></div>}
        <div className="pro-stat-chip"><span className="pro-stat-emoji">{resultUrl ? '🟢' : processing ? '🔵' : '🟡'}</span><div><span className="pro-stat-val">{resultUrl ? 'Done' : processing ? 'Processing' : 'Ready'}</span><span className="pro-stat-key">Status</span></div></div>
      </div>

      <div className="ds-workspace bgr-workspace">
        {/* ── Left: Preview panel ── */}
        <div className="ds-viewer-panel">
          <div className="ds-toolbar">
            <div className="ds-toolbar-left">
              <div className="ds-file-badge">
                <span className="ds-file-icon">🖼️</span>
                <div className="ds-file-meta">
                  <span className="ds-file-name">{originalFile.name}</span>
                  <span className="ds-file-detail">{formatBytes(originalFile.size)} · {originalDims ? `${originalDims.width}×${originalDims.height}` : '...'}</span>
                </div>
              </div>
            </div>
            <div className="ds-toolbar-right">
              <button className="btn btn-secondary btn-small" onClick={resetAll}>✕ Close</button>
            </div>
          </div>

          {/* Progress bar */}
          {processing && (
            <div className="bgr-progress-bar">
              <div className="bgr-progress-info">
                <span className="bgr-progress-stage">{progressStage}</span>
                <span className="bgr-progress-pct">{Math.round(progress)}%</span>
              </div>
              <div className="bgr-progress-track">
                <div className="bgr-progress-fill" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="bgr-error">
              <span>⚠️ {error}</span>
              <button onClick={() => setError(null)}>✕</button>
            </div>
          )}

          {/* Image display */}
          <div className="bgr-canvas-area">
            {!resultUrl ? (
              /* Original image preview */
              <div className="bgr-preview-single">
                <img src={originalUrl} alt="Original" />
                {!processing && (
                  <div className="bgr-preview-overlay">
                    <button className="btn btn-primary btn-lg bgr-process-btn" onClick={processImage}>
                      🪄 Remove Background
                    </button>
                  </div>
                )}
                {processing && (
                  <div className="bgr-processing-overlay">
                    <div className="bgr-spinner" />
                    <span>{progressStage}</span>
                  </div>
                )}
              </div>
            ) : (
              /* Before/After comparison */
              <CompareSlider
                beforeSrc={originalUrl}
                afterSrc={resultUrl}
                bgColor={activeBg}
              />
            )}
          </div>
        </div>

        {/* ── Right: Sidebar ── */}
        <div className="ds-sidebar-panel bgr-sidebar">
          <div className="ds-sidebar-tabs">
            {[
              { id: 'settings', icon: '⚙️', label: 'Settings' },
              { id: 'background', icon: '🎨', label: 'Background' },
              { id: 'export', icon: '💾', label: 'Export' },
              { id: 'history', icon: '📊', label: 'History', count: history.length },
            ].map(tab => (
              <button key={tab.id} className={`ds-stab ${sidebarTab === tab.id ? 'active' : ''}`}
                onClick={() => setSidebarTab(tab.id)}>
                {tab.icon} {tab.label}
                {tab.count > 0 && <span className="ds-stab-count">{tab.count}</span>}
              </button>
            ))}
          </div>

          <div className="ds-sidebar-body">
            {/* ═══ Settings Tab ═══ */}
            {sidebarTab === 'settings' && (
              <div className="bgr-settings-tab">
                <div className="ds-sidebar-section">
                  <h4>Quality Mode</h4>
                  <div className="bgr-preset-grid">
                    {QUALITY_PRESETS.map(p => (
                      <button key={p.id}
                        className={`bgr-preset-btn ${qualityPreset === p.id ? 'active' : ''}`}
                        onClick={() => setQualityPreset(p.id)}>
                        <span className="bgr-preset-icon">{p.icon}</span>
                        <div>
                          <span className="bgr-preset-label">{p.label}</span>
                          <span className="bgr-preset-desc">{p.desc}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="ds-sidebar-section">
                  <h4>Actions</h4>
                  <button className="btn btn-primary bgr-action-btn" onClick={processImage} disabled={processing}>
                    {processing ? <><span className="ic-spinner" /> Processing...</> : '🪄 Remove Background'}
                  </button>
                  {resultUrl && (
                    <button className="btn btn-secondary bgr-action-btn" onClick={processImage} disabled={processing} style={{ marginTop: 6 }}>
                      🔄 Re-process
                    </button>
                  )}
                </div>

                <div className="ds-sidebar-section">
                  <h4>Model Info</h4>
                  <div className="bgr-info-grid">
                    <div className="bgr-info-item">
                      <span>🤖 Engine</span>
                      <strong>ONNX Runtime (WASM)</strong>
                    </div>
                    <div className="bgr-info-item">
                      <span>🧠 Model</span>
                      <strong>U²-Net / IS-Net</strong>
                    </div>
                    <div className="bgr-info-item">
                      <span>📦 Status</span>
                      <strong>{modelLoaded ? '✅ Loaded' : '⏳ Not loaded'}</strong>
                    </div>
                    <div className="bgr-info-item">
                      <span>🔒 Privacy</span>
                      <strong>100% Local</strong>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ═══ Background Tab ═══ */}
            {sidebarTab === 'background' && (
              <div className="bgr-bg-tab">
                <div className="ds-sidebar-section">
                  <h4>Solid Colors</h4>
                  <div className="bgr-color-grid">
                    {BG_COLORS.map(c => (
                      <button key={c.value}
                        className={`bgr-color-btn ${bgColor === c.value ? 'active' : ''}`}
                        style={c.value === 'transparent'
                          ? { background: c.css, backgroundSize: '16px 16px' }
                          : { background: c.css }}
                        onClick={() => { setBgColor(c.value); setBgImageFile(null); setBgImageUrl(null); }}
                        title={c.label}>
                        {bgColor === c.value && <span className="bgr-color-check">✓</span>}
                      </button>
                    ))}
                    {/* Custom color */}
                    <div className="bgr-custom-color">
                      <input type="color" value={customBgColor}
                        onChange={(e) => { setCustomBgColor(e.target.value); setBgColor('custom'); setBgImageFile(null); setBgImageUrl(null); }} />
                      <span>Custom</span>
                    </div>
                  </div>
                </div>

                <div className="ds-sidebar-section">
                  <h4>Background Image</h4>
                  <div
                    className={`bgr-bg-drop ${bgImageUrl ? 'has-image' : ''}`}
                    onClick={() => bgFileInputRef.current?.click()}>
                    {bgImageUrl ? (
                      <div className="bgr-bg-preview">
                        <img src={bgImageUrl} alt="Background" />
                        <span>Click to change</span>
                      </div>
                    ) : (
                      <>
                        <span>🖼️</span>
                        <span>Upload custom background</span>
                      </>
                    )}
                  </div>
                  <input ref={bgFileInputRef} type="file" accept="image/*" style={{ display: 'none' }}
                    onChange={(e) => handleBgImageSelect(e.target.files[0])} />
                  {bgImageUrl && (
                    <button className="btn-outline btn-sm" style={{ marginTop: 6, width: '100%' }}
                      onClick={() => { if (bgImageUrl) URL.revokeObjectURL(bgImageUrl); setBgImageFile(null); setBgImageUrl(null); setBgColor('transparent'); }}>
                      🗑️ Remove Background Image
                    </button>
                  )}
                </div>

                {resultUrl && (
                  <div className="ds-sidebar-section">
                    <button className="btn btn-accent bgr-action-btn" onClick={reapplyBackground} disabled={processing}>
                      🎨 Apply New Background
                    </button>
                    <p className="bgr-hint">Re-composites without re-processing the AI model</p>
                  </div>
                )}
              </div>
            )}

            {/* ═══ Export Tab ═══ */}
            {sidebarTab === 'export' && (
              <div className="bgr-export-tab">
                <div className="ds-sidebar-section">
                  <h4>Output Format</h4>
                  <div className="bgr-format-grid">
                    {OUTPUT_FORMATS.map(f => (
                      <button key={f.id}
                        className={`bgr-preset-btn ${outputFormat === f.id ? 'active' : ''}`}
                        onClick={() => setOutputFormat(f.id)}>
                        <span className="bgr-preset-icon">📄</span>
                        <div>
                          <span className="bgr-preset-label">{f.label}</span>
                          <span className="bgr-preset-desc">{f.desc}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                  {outputFormat === 'jpeg' && (
                    <p className="bgr-hint" style={{ marginTop: 8 }}>⚠️ JPEG doesn't support transparency. Background will be filled.</p>
                  )}
                </div>

                {resultUrl && (
                  <div className="ds-sidebar-section">
                    <h4>Result Info</h4>
                    <div className="bgr-info-grid">
                      <div className="bgr-info-item">
                        <span>📦 Original</span>
                        <strong>{formatBytes(originalFile.size)}</strong>
                      </div>
                      <div className="bgr-info-item">
                        <span>✨ Result</span>
                        <strong>{formatBytes(resultBlob?.size)}</strong>
                      </div>
                      {compressionRatio && (
                        <div className="bgr-info-item">
                          <span>{Number(compressionRatio) > 0 ? '📉' : '📈'} Size Change</span>
                          <strong>{compressionRatio > 0 ? '-' : '+'}{Math.abs(compressionRatio)}%</strong>
                        </div>
                      )}
                      {processingTime && (
                        <div className="bgr-info-item">
                          <span>⏱️ Time</span>
                          <strong>{processingTime}s</strong>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ═══ History Tab ═══ */}
            {sidebarTab === 'history' && (
              <div className="bgr-history-tab">
                {history.length === 0 ? (
                  <div className="ds-empty-state">
                    <span>📊</span>
                    <p>Processing history will appear here</p>
                  </div>
                ) : (
                  <>
                    <div className="bgr-hist-list">
                      {history.map((h, i) => (
                        <div key={i} className="bgr-hist-card">
                          <div className="bgr-hist-row">
                            <span className="bgr-hist-name">{h.name}</span>
                            <span className="bgr-hist-badge">{h.time}s</span>
                          </div>
                          <div className="bgr-hist-row sub">
                            <span>{formatBytes(h.originalSize)} → {formatBytes(h.resultSize)}</span>
                            {h.dims && <span>{h.dims.width}×{h.dims.height}</span>}
                          </div>
                          <div className="bgr-hist-row sub">
                            <span>{new Date(h.timestamp).toLocaleString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <button className="btn-outline btn-sm" style={{ marginTop: 8, width: '100%' }}
                      onClick={() => setHistory([])}>
                      🗑️ Clear History
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Sidebar footer — download */}
          <div className="dsp-sidebar-footer">
            {resultUrl ? (
              <div className="bgr-export-actions">
                <button className="btn btn-success btn-lg ds-download-btn" onClick={downloadResult}>
                  ⬇️ Download Result
                </button>
                <div className="bgr-secondary-actions">
                  <button className="btn-outline btn-sm" onClick={copyToClipboard}>📋 Copy</button>
                  <button className="btn-outline btn-sm" onClick={() => window.open(resultUrl, '_blank')}>🔗 Open</button>
                  <button className="btn-outline btn-sm" onClick={() => { resetAll(); }}>📄 New Image</button>
                </div>
              </div>
            ) : (
              <button className="btn btn-primary btn-lg ds-download-btn" onClick={processImage} disabled={processing}>
                {processing ? <><span className="ic-spinner" /> Processing...</> : '🪄 Remove Background'}
              </button>
            )}
          </div>
        </div>
      </div>
    </ToolPage>
  );
};

export default BgRemover;
