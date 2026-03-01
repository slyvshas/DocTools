import React, { useState } from 'react';

const FileDropZone = ({ onFiles, accept, multiple = false, label, sublabel, icon = '📁' }) => {
  const [dragActive, setDragActive] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length) onFiles(multiple ? files : [files[0]]);
  };

  const handleChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length) onFiles(multiple ? files : [files[0]]);
  };

  return (
    <div
      className={`drop-zone ${dragActive ? 'drop-zone-active' : ''}`}
      onDrop={handleDrop}
      onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
      onDragLeave={() => setDragActive(false)}
    >
      <div className="drop-zone-ring">
        <span className="drop-zone-icon">{icon}</span>
      </div>
      <h3>{label || 'Drop your file here'}</h3>
      <p>{sublabel || 'or click to browse'}</p>
      <div className="drop-zone-formats">
        {accept && accept.split(',').map(a => (
          <span key={a} className="drop-zone-format">{a.replace('application/', '').replace('image/', '').trim().toUpperCase()}</span>
        ))}
      </div>
      <label className="btn btn-primary btn-lg drop-zone-btn">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M8 12V3m0 0L4 7m4-4l4 4"/><path d="M2 13h12"/></svg>
        Choose File{multiple ? 's' : ''}
        <input
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleChange}
          hidden
        />
      </label>
      <span className="drop-zone-hint">
        {multiple ? 'You can select multiple files' : 'Max file size: 50MB'}
      </span>
    </div>
  );
};

export default FileDropZone;
