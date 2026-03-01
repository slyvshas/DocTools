import React, { useCallback } from 'react';

const DocumentUpload = ({ onFileLoad }) => {
  const handleFileChange = useCallback(
    (e) => {
      const file = e.target.files[0];
      if (!file) return;

      if (file.type !== 'application/pdf') {
        alert('Please upload a PDF file.');
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const arrayBuffer = event.target.result;
        onFileLoad(new Uint8Array(arrayBuffer), file.name);
      };
      reader.readAsArrayBuffer(file);
    },
    [onFileLoad]
  );

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      const file = e.dataTransfer.files[0];
      if (!file) return;

      if (file.type !== 'application/pdf') {
        alert('Please upload a PDF file.');
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const arrayBuffer = event.target.result;
        onFileLoad(new Uint8Array(arrayBuffer), file.name);
      };
      reader.readAsArrayBuffer(file);
    },
    [onFileLoad]
  );

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div
      className="upload-area"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      <div className="upload-content">
        <div className="upload-icon">📄</div>
        <h2>Upload a Document to Sign</h2>
        <p>Drag and drop a PDF file here, or click to browse</p>
        <label className="btn btn-primary upload-btn">
          Choose PDF File
          <input
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
            hidden
          />
        </label>
      </div>
    </div>
  );
};

export default DocumentUpload;
