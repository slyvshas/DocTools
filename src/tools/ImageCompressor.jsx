import React, { useState, useCallback, useRef, useEffect } from 'react';
import imageCompression from 'browser-image-compression';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import ToolPage from '../components/ToolPage';
import FileDropZone from '../components/FileDropZone';

const formatBytes = (bytes) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

const getImageDimensions = (file) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => { resolve({ width: img.width, height: img.height }); URL.revokeObjectURL(img.src); };
    img.onerror = () => resolve({ width: 0, height: 0 });
    img.src = URL.createObjectURL(file);
  });

const PRESETS = [
  { name: 'Web Optimal', quality: 0.75, maxWidth: 1920, icon: '🌐', desc: 'Best for websites — small files, great quality' },
  { name: 'Social Media', quality: 0.8, maxWidth: 1200, icon: '📱', desc: 'Optimized for Instagram, Twitter, Facebook' },
  { name: 'Email Friendly', quality: 0.6, maxWidth: 1024, icon: '📧', desc: 'Under 500KB — safe for email attachments' },
  { name: 'High Quality', quality: 0.9, maxWidth: 3840, icon: '🖼️', desc: 'Minimal compression — preserve detail' },
  { name: 'Thumbnail', quality: 0.65, maxWidth: 400, icon: '🔍', desc: 'Small preview images, very compact' },
  { name: 'Maximum Compression', quality: 0.3, maxWidth: 1280, icon: '🗜️', desc: 'Smallest file size possible' },
];

/* ---- Before/After Slider ---- */
const BeforeAfterSlider = ({ beforeSrc, afterSrc, label }) => {
  const containerRef = useRef(null);
  const [position, setPosition] = useState(50);
  const dragging = useRef(false);

  const updatePosition = useCallback((clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    setPosition((x / rect.width) * 100);
  }, []);

  useEffect(() => {
    const onMove = (e) => { if (dragging.current) updatePosition(e.touches ? e.touches[0].clientX : e.clientX); };
    const onUp = () => { dragging.current = false; };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove);
    window.addEventListener('touchend', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); window.removeEventListener('touchmove', onMove); window.removeEventListener('touchend', onUp); };
  }, [updatePosition]);

  return (
    <div className="ic-compare" ref={containerRef}
      onMouseDown={(e) => { dragging.current = true; updatePosition(e.clientX); }}
      onTouchStart={(e) => { dragging.current = true; updatePosition(e.touches[0].clientX); }}
    >
      <img src={beforeSrc} alt="Before" className="ic-compare-img" draggable={false} />
      <div className="ic-compare-after" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
        <img src={afterSrc} alt="After" className="ic-compare-img" draggable={false} />
      </div>
      <div className="ic-compare-slider" style={{ left: `${position}%` }}>
        <div className="ic-compare-handle">
          <span>◀</span><span>▶</span>
        </div>
      </div>
      <span className="ic-compare-label ic-label-before">Before</span>
      <span className="ic-compare-label ic-label-after">After</span>
    </div>
  );
};

/* ---- Main Component ---- */
const ImageCompressor = () => {
  const [images, setImages] = useState([]);
  const [quality, setQuality] = useState(0.75);
  const [maxWidth, setMaxWidth] = useState(1920);
  const [outputFormat, setOutputFormat] = useState('original');
  const [activePreset, setActivePreset] = useState('Web Optimal');
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [selectedImage, setSelectedImage] = useState(null);
  const [viewMode, setViewMode] = useState('grid'); // grid | list

  const handleFiles = useCallback(async (files) => {
    const imageFiles = Array.from(files).filter((f) => f.type.startsWith('image/'));
    const newImages = await Promise.all(
      imageFiles.map(async (f) => {
        const dims = await getImageDimensions(f);
        return {
          id: Math.random().toString(36).slice(2),
          file: f,
          name: f.name,
          type: f.type,
          originalSize: f.size,
          width: dims.width,
          height: dims.height,
          compressed: null,
          compressedSize: null,
          compressedDims: null,
          preview: URL.createObjectURL(f),
          compressedPreview: null,
          status: 'pending',
          progress: 0,
        };
      })
    );
    setImages((prev) => [...prev, ...newImages]);
  }, []);

  const addMore = (e) => {
    const files = Array.from(e.target.files);
    if (files.length) handleFiles(files);
  };

  const removeImage = (id) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
    if (selectedImage === id) setSelectedImage(null);
  };

  const applyPreset = (preset) => {
    setQuality(preset.quality);
    setMaxWidth(preset.maxWidth);
    setActivePreset(preset.name);
  };

  const getFileType = (img) => {
    if (outputFormat === 'original') return img.type;
    return `image/${outputFormat}`;
  };

  const compressAll = async () => {
    setProcessing(true);
    setProgress({ current: 0, total: images.length });

    const updated = [...images];
    for (let i = 0; i < updated.length; i++) {
      if (updated[i].status === 'done') { setProgress((p) => ({ ...p, current: p.current + 1 })); continue; }
      updated[i] = { ...updated[i], status: 'compressing', progress: 0 };
      setImages([...updated]);

      try {
        const fileType = getFileType(updated[i]);
        const options = {
          maxSizeMB: quality < 0.4 ? 0.3 : quality < 0.6 ? 0.8 : quality < 0.8 ? 1.5 : 3,
          maxWidthOrHeight: maxWidth,
          useWebWorker: true,
          initialQuality: quality,
          fileType: outputFormat !== 'original' ? fileType : undefined,
          onProgress: (p) => {
            updated[i] = { ...updated[i], progress: p };
            setImages([...updated]);
          },
        };

        const compressed = await imageCompression(updated[i].file, options);
        const compressedDims = await getImageDimensions(compressed);

        updated[i] = {
          ...updated[i],
          compressed,
          compressedSize: compressed.size,
          compressedDims,
          compressedPreview: URL.createObjectURL(compressed),
          status: 'done',
          progress: 100,
        };
      } catch (err) {
        updated[i] = { ...updated[i], status: 'error', error: err.message, progress: 0 };
      }
      setImages([...updated]);
      setProgress((p) => ({ ...p, current: p.current + 1 }));
    }
    setProcessing(false);
  };

  const downloadOne = (img) => {
    const ext = outputFormat !== 'original' ? outputFormat : img.name.split('.').pop();
    const baseName = img.name.replace(/\.[^.]+$/, '');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(img.compressed);
    a.download = `${baseName}-compressed.${ext}`;
    a.click();
  };

  const downloadAllZip = async () => {
    const zip = new JSZip();
    const doneImages = images.filter((i) => i.compressed);
    for (const img of doneImages) {
      const ext = outputFormat !== 'original' ? outputFormat : img.name.split('.').pop();
      const baseName = img.name.replace(/\.[^.]+$/, '');
      const arrayBuf = await img.compressed.arrayBuffer();
      zip.file(`${baseName}-compressed.${ext}`, arrayBuf);
    }
    const blob = await zip.generateAsync({ type: 'blob' });
    saveAs(blob, 'compressed-images.zip');
  };

  const retryImage = async (id) => {
    const idx = images.findIndex((img) => img.id === id);
    if (idx === -1) return;
    const updated = [...images];
    updated[idx] = { ...updated[idx], status: 'compressing', progress: 0, error: null };
    setImages(updated);

    try {
      const fileType = getFileType(updated[idx]);
      const options = {
        maxSizeMB: quality < 0.4 ? 0.3 : quality < 0.6 ? 0.8 : quality < 0.8 ? 1.5 : 3,
        maxWidthOrHeight: maxWidth,
        useWebWorker: true,
        initialQuality: quality,
        fileType: outputFormat !== 'original' ? fileType : undefined,
        onProgress: (p) => { updated[idx] = { ...updated[idx], progress: p }; setImages([...updated]); },
      };
      const compressed = await imageCompression(updated[idx].file, options);
      const compressedDims = await getImageDimensions(compressed);
      updated[idx] = { ...updated[idx], compressed, compressedSize: compressed.size, compressedDims, compressedPreview: URL.createObjectURL(compressed), status: 'done', progress: 100 };
    } catch (err) {
      updated[idx] = { ...updated[idx], status: 'error', error: err.message, progress: 0 };
    }
    setImages([...updated]);
  };

  const totalOriginal = images.reduce((s, i) => s + i.originalSize, 0);
  const doneImages = images.filter((i) => i.compressedSize);
  const totalCompressed = doneImages.reduce((s, i) => s + i.compressedSize, 0);
  const totalSavings = totalOriginal > 0 && totalCompressed > 0 ? ((1 - totalCompressed / totalOriginal) * 100).toFixed(1) : 0;
  const allDone = images.length > 0 && images.every((i) => i.status === 'done' || i.status === 'error');
  const selected = images.find((i) => i.id === selectedImage);

  return (
    <ToolPage title="Image Compressor" description="Professional image compression with before/after preview, format conversion, presets, and batch ZIP download." icon="🗜️" color="#e11d48">
      {images.length === 0 ? (
        <div className="ic-intro">
          <FileDropZone onFiles={handleFiles} accept="image/*" multiple label="Drop images here to compress" sublabel="JPG, PNG, WebP, GIF, BMP, TIFF — up to 50MB each" icon="🗜️" />
          <div className="ic-presets-intro">
            <h3>Quick Presets</h3>
            <div className="ic-presets-grid">
              {PRESETS.map((p) => (
                <div key={p.name} className="ic-preset-card">
                  <span className="ic-preset-icon">{p.icon}</span>
                  <div>
                    <strong>{p.name}</strong>
                    <span>{p.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="ic-features-row">
            <div className="ic-feature-pill">🔒 100% Private — No uploads</div>
            <div className="ic-feature-pill">⚡ WebWorker powered</div>
            <div className="ic-feature-pill">📦 Batch ZIP download</div>
            <div className="ic-feature-pill">🔄 Format conversion</div>
            <div className="ic-feature-pill">👁️ Before/After compare</div>
          </div>
        </div>
      ) : (
        <div className="ic-workspace">
          {/* ---- Top Controls ---- */}
          <div className="ic-controls">
            <div className="ic-controls-left">
              <div className="ic-presets-bar">
                {PRESETS.map((p) => (
                  <button
                    key={p.name}
                    className={`ic-preset-btn ${activePreset === p.name ? 'active' : ''}`}
                    onClick={() => applyPreset(p)}
                    title={p.desc}
                  >
                    {p.icon} {p.name}
                  </button>
                ))}
              </div>
              <div className="ic-sliders">
                <div className="ic-slider-group">
                  <label>Quality</label>
                  <input type="range" min="0.1" max="1" step="0.05" value={quality} onChange={(e) => { setQuality(+e.target.value); setActivePreset(''); }} />
                  <span className="ic-slider-value">{Math.round(quality * 100)}%</span>
                </div>
                <div className="ic-slider-group">
                  <label>Max Width</label>
                  <input type="range" min="320" max="3840" step="80" value={maxWidth} onChange={(e) => { setMaxWidth(+e.target.value); setActivePreset(''); }} />
                  <span className="ic-slider-value">{maxWidth}px</span>
                </div>
                <div className="ic-slider-group">
                  <label>Format</label>
                  <select value={outputFormat} onChange={(e) => setOutputFormat(e.target.value)} className="ic-select">
                    <option value="original">Original Format</option>
                    <option value="jpeg">JPEG</option>
                    <option value="png">PNG</option>
                    <option value="webp">WebP</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="ic-controls-right">
              <button className="btn btn-primary ic-compress-btn" onClick={compressAll} disabled={processing}>
                {processing ? (
                  <><span className="ic-spinner" /> Compressing {progress.current}/{progress.total}</>
                ) : allDone ? '✅ Recompress All' : '🗜️ Compress All'}
              </button>
              {doneImages.length > 0 && (
                <button className="btn btn-success" onClick={downloadAllZip}>
                  📦 Download ZIP ({doneImages.length})
                </button>
              )}
              <label className="btn btn-outline ic-add-btn">
                ➕ Add More
                <input type="file" accept="image/*" multiple onChange={addMore} hidden />
              </label>
              <button className="btn btn-outline" onClick={() => { setImages([]); setSelectedImage(null); }}>🗑️ Clear All</button>
            </div>
          </div>

          {/* ---- Progress Bar ---- */}
          {processing && (
            <div className="ic-progress-bar">
              <div className="ic-progress-fill" style={{ width: `${(progress.current / progress.total) * 100}%` }} />
              <span className="ic-progress-text">{progress.current} / {progress.total} images</span>
            </div>
          )}

          {/* ---- Stats Dashboard ---- */}
          {doneImages.length > 0 && (
            <div className="ic-stats">
              <div className="ic-stat-card">
                <span className="ic-stat-icon">📁</span>
                <div><span className="ic-stat-label">Original</span><strong>{formatBytes(totalOriginal)}</strong></div>
              </div>
              <div className="ic-stat-card">
                <span className="ic-stat-icon">📦</span>
                <div><span className="ic-stat-label">Compressed</span><strong>{formatBytes(totalCompressed)}</strong></div>
              </div>
              <div className="ic-stat-card ic-stat-savings">
                <span className="ic-stat-icon">🎉</span>
                <div><span className="ic-stat-label">Space Saved</span><strong>{totalSavings}%</strong></div>
              </div>
              <div className="ic-stat-card">
                <span className="ic-stat-icon">📊</span>
                <div><span className="ic-stat-label">Images</span><strong>{doneImages.length} / {images.length}</strong></div>
              </div>
            </div>
          )}

          {/* ---- View Switcher ---- */}
          <div className="ic-view-bar">
            <span className="ic-count">{images.length} image{images.length !== 1 ? 's' : ''}</span>
            <div className="ic-view-toggle">
              <button className={viewMode === 'grid' ? 'active' : ''} onClick={() => setViewMode('grid')} title="Grid view">▦</button>
              <button className={viewMode === 'list' ? 'active' : ''} onClick={() => setViewMode('list')} title="List view">☰</button>
            </div>
          </div>

          {/* ---- Image Grid/List ---- */}
          <div className={`ic-images ${viewMode === 'list' ? 'ic-list-view' : 'ic-grid-view'}`}>
            {images.map((img) => (
              <div
                key={img.id}
                className={`ic-card ${img.status} ${selectedImage === img.id ? 'selected' : ''}`}
                onClick={() => setSelectedImage(img.id)}
              >
                <div className="ic-card-preview">
                  <img src={img.compressedPreview || img.preview} alt={img.name} draggable={false} />
                  {img.status === 'compressing' && (
                    <div className="ic-card-overlay">
                      <div className="ic-card-progress">
                        <svg viewBox="0 0 36 36" className="ic-ring">
                          <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="3" />
                          <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            fill="none" stroke="#fff" strokeWidth="3"
                            strokeDasharray={`${img.progress}, 100`} strokeLinecap="round" />
                        </svg>
                        <span>{Math.round(img.progress)}%</span>
                      </div>
                    </div>
                  )}
                  {img.status === 'done' && (
                    <div className="ic-card-badge">
                      -{((1 - img.compressedSize / img.originalSize) * 100).toFixed(0)}%
                    </div>
                  )}
                  {img.status === 'error' && (
                    <div className="ic-card-overlay ic-error-overlay">
                      <span>❌</span>
                      <button className="btn btn-sm btn-primary" onClick={(e) => { e.stopPropagation(); retryImage(img.id); }}>Retry</button>
                    </div>
                  )}
                </div>
                <div className="ic-card-info">
                  <span className="ic-card-name" title={img.name}>{img.name}</span>
                  <div className="ic-card-meta">
                    <span>{formatBytes(img.originalSize)}</span>
                    {img.compressedSize && <span className="ic-arrow">→</span>}
                    {img.compressedSize && <span className="ic-compressed-size">{formatBytes(img.compressedSize)}</span>}
                  </div>
                  <div className="ic-card-dims">{img.width}×{img.height}{img.compressedDims ? ` → ${img.compressedDims.width}×${img.compressedDims.height}` : ''}</div>
                  <div className="ic-card-actions">
                    {img.status === 'done' && (
                      <button className="btn btn-sm btn-primary" onClick={(e) => { e.stopPropagation(); downloadOne(img); }}>💾 Download</button>
                    )}
                    <button className="btn btn-sm btn-outline ic-remove-btn" onClick={(e) => { e.stopPropagation(); removeImage(img.id); }}>✕</button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ---- Before/After Detail Panel ---- */}
          {selected && selected.status === 'done' && (
            <div className="ic-detail">
              <div className="ic-detail-header">
                <h3>👁️ Before / After Comparison</h3>
                <span className="ic-detail-name">{selected.name}</span>
                <button className="btn btn-sm btn-outline" onClick={() => setSelectedImage(null)}>✕ Close</button>
              </div>
              <BeforeAfterSlider beforeSrc={selected.preview} afterSrc={selected.compressedPreview} />
              <div className="ic-detail-stats">
                <div className="ic-detail-col">
                  <h4>Original</h4>
                  <span>{formatBytes(selected.originalSize)}</span>
                  <span>{selected.width} × {selected.height}</span>
                  <span>{selected.type}</span>
                </div>
                <div className="ic-detail-arrow">→</div>
                <div className="ic-detail-col">
                  <h4>Compressed</h4>
                  <span>{formatBytes(selected.compressedSize)}</span>
                  <span>{selected.compressedDims?.width} × {selected.compressedDims?.height}</span>
                  <span className="ic-savings-badge">-{((1 - selected.compressedSize / selected.originalSize) * 100).toFixed(1)}% saved</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </ToolPage>
  );
};

export default ImageCompressor;
