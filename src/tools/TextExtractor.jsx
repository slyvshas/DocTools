import React, { useState, useCallback } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import ToolPage from '../components/ToolPage';
import FileDropZone from '../components/FileDropZone';

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

const TextExtractor = () => {
  const [file, setFile] = useState(null);
  const [text, setText] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [pageCount, setPageCount] = useState(0);
  const [copied, setCopied] = useState(false);

  const handleFiles = useCallback(async ([f]) => {
    if (f.type !== 'application/pdf') return;
    setFile(f); setText(''); setExtracting(true);
    try {
      const bytes = await f.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
      setPageCount(pdf.numPages);
      let fullText = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        fullText += `--- Page ${i} ---\n${content.items.map((item) => item.str).join(' ')}\n\n`;
      }
      setText(fullText);
    } catch (err) { console.error(err); }
    setExtracting(false);
  }, []);

  const copyText = () => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  const downloadText = () => {
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = (file?.name || 'extracted').replace('.pdf', '.txt'); a.click();
    URL.revokeObjectURL(url);
  };

  const wordCount = text ? text.split(/\s+/).filter(Boolean).length : 0;
  const charCount = text.length;
  const lineCount = text ? text.split('\n').length : 0;

  return (
    <ToolPage title="Extract Text" description="Extract all text content from a PDF" icon="📝" color="#059669">
      {!file && <FileDropZone onFiles={handleFiles} accept="application/pdf" label="Drop a PDF here" icon="📄" />}
      {file && (
        <div className="pro-panel">
          <div className="pro-panel-header">
            <div className="pro-panel-title">
              <h3>📄 {file.name}</h3>
              <span className="pro-panel-count">{pageCount} pages</span>
            </div>
            <div className="pro-panel-actions">
              {text && <button className="btn-outline btn-sm" onClick={copyText}>{copied ? '✅ Copied!' : '📋 Copy'}</button>}
              {text && <button className="btn-outline btn-sm" onClick={downloadText}>💾 .txt</button>}
              <button className="btn-outline btn-sm" onClick={() => { setFile(null); setText(''); }}>✕</button>
            </div>
          </div>

          {extracting && (
            <div className="pro-progress">
              <div className="pro-progress-bar"><div className="pro-progress-fill" style={{ width: '100%', animation: 'shimmer 1.5s infinite' }} /></div>
              <span className="pro-progress-text">Extracting text from {pageCount} pages...</span>
            </div>
          )}

          {text && (
            <>
              <div style={{ padding: '12px 20px' }}>
                <div className="pro-stats-row">
                  <div className="pro-stat-chip"><span className="pro-stat-emoji">📝</span><div><span className="pro-stat-val">{wordCount.toLocaleString()}</span><span className="pro-stat-key">Words</span></div></div>
                  <div className="pro-stat-chip"><span className="pro-stat-emoji">🔤</span><div><span className="pro-stat-val">{charCount.toLocaleString()}</span><span className="pro-stat-key">Characters</span></div></div>
                  <div className="pro-stat-chip"><span className="pro-stat-emoji">📄</span><div><span className="pro-stat-val">{lineCount}</span><span className="pro-stat-key">Lines</span></div></div>
                  <div className="pro-stat-chip"><span className="pro-stat-emoji">📑</span><div><span className="pro-stat-val">{pageCount}</span><span className="pro-stat-key">Pages</span></div></div>
                </div>
              </div>
              <div style={{ padding: '0 20px 16px' }}>
                <textarea className="code-textarea" value={text} readOnly style={{ minHeight: 350, width: '100%', boxSizing: 'border-box' }} />
              </div>
            </>
          )}
        </div>
      )}
    </ToolPage>
  );
};

export default TextExtractor;
