import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const ImageFormatConverter = () => {
  const [images, setImages] = useState([]);
  const [targetFormat, setTargetFormat] = useState('webp');
  const [quality, setQuality] = useState(85);
  const [converted, setConverted] = useState([]);
  const [processing, setProcessing] = useState(false);

  const handleFiles = (e) => {
    const files = Array.from(e.target.files);
    setImages(files.map(f => ({ file: f, name: f.name, size: f.size, preview: URL.createObjectURL(f) })));
    setConverted([]);
  };

  const convertAll = async () => {
    setProcessing(true);
    const results = [];
    for (const img of images) {
      try {
        const bitmap = await createImageBitmap(img.file);
        const canvas = document.createElement('canvas');
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        const ctx = canvas.getContext('2d');
        if (targetFormat === 'jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(bitmap, 0, 0);
        const mimeType = `image/${targetFormat}`;
        const blob = await new Promise(r => canvas.toBlob(r, mimeType, quality / 100));
        const name = img.name.replace(/\.[^.]+$/, `.${targetFormat === 'jpeg' ? 'jpg' : targetFormat}`);
        results.push({ name, blob, size: blob.size, width: bitmap.width, height: bitmap.height, originalSize: img.size });
      } catch (e) {
        results.push({ name: img.name, error: e.message });
      }
    }
    setConverted(results);
    setProcessing(false);
  };

  const downloadOne = (item) => {
    const url = URL.createObjectURL(item.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = item.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadAll = () => converted.filter(c => !c.error).forEach(c => downloadOne(c));

  const formatBytes = (b) => b < 1024 ? b + ' B' : b < 1048576 ? (b / 1024).toFixed(1) + ' KB' : (b / 1048576).toFixed(2) + ' MB';

  const totalSaved = converted.filter(c => !c.error).reduce((sum, c) => sum + (c.originalSize - c.size), 0);

  return (
    <ToolPage title="Image Format Converter" description="Convert images between PNG, JPEG, WebP formats with quality control and batch processing." icon="🔄" color="#0891b2">
      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-toolbar-left" style={{ gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Convert to:</span>
          <div className="pro-btn-group">
            {[{ v: 'webp', l: 'WebP' }, { v: 'png', l: 'PNG' }, { v: 'jpeg', l: 'JPEG' }].map(f => (
              <button key={f.v} className={`pro-seg-btn ${targetFormat === f.v ? 'active' : ''}`} onClick={() => setTargetFormat(f.v)}>{f.l}</button>
            ))}
          </div>
        </div>
        <div className="pro-toolbar-right">
          <label className="btn-outline btn-sm" style={{ cursor: 'pointer' }}>
            📁 Add Images
            <input type="file" accept="image/*" multiple onChange={handleFiles} style={{ display: 'none' }} />
          </label>
          {images.length > 0 && <button className="btn btn-primary btn-sm" onClick={convertAll} disabled={processing}>{processing ? '⏳' : '🔄'} Convert All</button>}
        </div>
      </div>

      {targetFormat !== 'png' && (
        <div className="pw-slider-section" style={{ marginBottom: 16 }}>
          <div className="pw-slider-header"><span className="pw-slider-label">🎨 Quality</span><span className="pw-slider-value">{quality}%</span></div>
          <input type="range" min={10} max={100} value={quality} onChange={e => setQuality(+e.target.value)} className="pw-range" />
        </div>
      )}

      {images.length === 0 ? (
        <div className="pro-panel">
          <div style={{ padding: 40, textAlign: 'center' }}>
            <div style={{ fontSize: '4rem', marginBottom: 16 }}>🔄</div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>Select images to convert between formats</p>
            <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
              📁 Choose Images
              <input type="file" accept="image/*" multiple onChange={handleFiles} style={{ display: 'none' }} />
            </label>
          </div>
        </div>
      ) : (
        <>
          <div className="pro-panel" style={{ marginBottom: 16 }}>
            <div className="pro-panel-header"><span>📁 Source Images</span><span className="pane-meta">{images.length} files</span></div>
            <div className="pro-file-list">
              {images.map((img, i) => (
                <div key={i} className="pro-file-item">
                  <img src={img.preview} alt={img.name} style={{ width: 40, height: 40, borderRadius: 6, objectFit: 'cover' }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{img.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{formatBytes(img.size)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {converted.length > 0 && (
            <div className="pro-panel">
              <div className="pro-panel-header">
                <span>✅ Converted</span>
                <button className="btn btn-primary btn-sm" onClick={downloadAll}>📥 Download All</button>
              </div>
              <div className="pro-file-list">
                {converted.map((c, i) => (
                  <div key={i} className="pro-file-item">
                    {c.error ? (
                      <div style={{ color: '#ef4444', flex: 1 }}>❌ {c.name}: {c.error}</div>
                    ) : (
                      <>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{c.name}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                            {formatBytes(c.size)} • {c.width}×{c.height}
                            {c.originalSize > c.size && <span style={{ color: '#10b981', marginLeft: 6 }}>-{((1 - c.size / c.originalSize) * 100).toFixed(0)}%</span>}
                            {c.originalSize < c.size && <span style={{ color: '#ef4444', marginLeft: 6 }}>+{(((c.size / c.originalSize) - 1) * 100).toFixed(0)}%</span>}
                          </div>
                        </div>
                        <button className="btn-outline btn-sm" onClick={() => downloadOne(c)}>📥</button>
                      </>
                    )}
                  </div>
                ))}
              </div>
              {totalSaved !== 0 && (
                <div className="pro-stats-row" style={{ padding: '8px 12px' }}>
                  <div className="pro-stat-chip"><span className="pro-stat-emoji">📊</span><div><span className="pro-stat-val">{converted.filter(c => !c.error).length}</span><span className="pro-stat-key">Converted</span></div></div>
                  <div className="pro-stat-chip"><span className="pro-stat-emoji">{totalSaved > 0 ? '📉' : '📈'}</span><div><span className="pro-stat-val">{formatBytes(Math.abs(totalSaved))}</span><span className="pro-stat-key">{totalSaved > 0 ? 'Saved' : 'Added'}</span></div></div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </ToolPage>
  );
};

export default ImageFormatConverter;
