import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as pdfjsLib from 'pdfjs-dist';

// Set worker path for pdf.js
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

const PDFViewer = ({
  fileData,
  signatures,
  onPageClick,
  currentPage,
  setCurrentPage,
  totalPages,
  setTotalPages,
  scale,
}) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [pdfDoc, setPdfDoc] = useState(null);
  const [rendering, setRendering] = useState(false);

  // Load PDF document
  useEffect(() => {
    if (!fileData) return;

    const loadPDF = async () => {
      try {
        const loadingTask = pdfjsLib.getDocument({ data: fileData });
        const pdf = await loadingTask.promise;
        setPdfDoc(pdf);
        setTotalPages(pdf.numPages);
        setCurrentPage(1);
      } catch (err) {
        console.error('Error loading PDF:', err);
      }
    };

    loadPDF();
  }, [fileData, setTotalPages, setCurrentPage]);

  // Render current page
  const renderPage = useCallback(async () => {
    if (!pdfDoc || rendering) return;
    setRendering(true);

    try {
      const page = await pdfDoc.getPage(currentPage);
      const viewport = page.getViewport({ scale });
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      await page.render({
        canvasContext: ctx,
        viewport,
      }).promise;
    } catch (err) {
      console.error('Error rendering page:', err);
    } finally {
      setRendering(false);
    }
  }, [pdfDoc, currentPage, scale, rendering]);

  useEffect(() => {
    renderPage();
  }, [pdfDoc, currentPage, scale]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCanvasClick = (e) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    onPageClick(currentPage, x, y, rect.width, rect.height);
  };

  const goToPrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const pageSignatures = signatures.filter((s) => s.page === currentPage);

  return (
    <div className="pdf-viewer">
      <div className="pdf-toolbar">
        <button className="btn btn-small" onClick={goToPrevPage} disabled={currentPage <= 1}>
          ◀ Prev
        </button>
        <span className="page-info">
          Page {currentPage} of {totalPages}
        </span>
        <button className="btn btn-small" onClick={goToNextPage} disabled={currentPage >= totalPages}>
          Next ▶
        </button>
      </div>

      <div className="pdf-canvas-container" ref={containerRef}>
        <canvas
          ref={canvasRef}
          className="pdf-canvas"
          onClick={handleCanvasClick}
        />
        {/* Render placed signatures as overlays */}
        {pageSignatures.map((sig, idx) => (
          <img
            key={idx}
            src={sig.dataURL}
            alt="Signature"
            className="placed-signature"
            style={{
              left: `${sig.xPercent}%`,
              top: `${sig.yPercent}%`,
              width: `${sig.widthPercent}%`,
            }}
            draggable={false}
          />
        ))}
      </div>
    </div>
  );
};

export default PDFViewer;
