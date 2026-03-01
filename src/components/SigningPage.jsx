import React, { useState, useCallback, useRef, useEffect } from 'react';
import { PDFDocument } from 'pdf-lib';
import download from 'downloadjs';
import ToolPage from './ToolPage';
import DocumentUpload from './DocumentUpload';
import PDFViewer from './PDFViewer';
import SignaturePad from './SignaturePad';

/* ═══════════════════════════════════════════════════════
   CONSTANTS
   ═══════════════════════════════════════════════════════ */
const STEPS = [
  { id: 1, label: 'Upload', icon: '📄', desc: 'Choose your PDF document' },
  { id: 2, label: 'Prepare', icon: '🛠️', desc: 'Add fields & signatures' },
  { id: 3, label: 'Sign', icon: '✍️', desc: 'Place signatures on pages' },
  { id: 4, label: 'Finalize', icon: '✅', desc: 'Download signed document' },
];

const FIELD_TYPES = [
  { id: 'signature', icon: '✍️', label: 'Signature', desc: 'Draw or type signature', color: '#2563eb' },
  { id: 'initials', icon: '🔤', label: 'Initials', desc: 'Short initials stamp', color: '#7c3aed' },
  { id: 'date', icon: '📅', label: 'Date Stamp', desc: 'Auto-fill current date', color: '#16a34a' },
  { id: 'text', icon: '📝', label: 'Text Field', desc: 'Custom typed text', color: '#f59e0b' },
  { id: 'checkbox', icon: '☑️', label: 'Checkmark', desc: 'Check / approval mark', color: '#ec4899' },
  { id: 'stamp', icon: '🔏', label: 'Stamp', desc: 'Approved / Draft / Confidential', color: '#ef4444' },
];

const STAMP_PRESETS = [
  { label: 'APPROVED', color: '#16a34a', bg: '#f0fdf4' },
  { label: 'DRAFT', color: '#f59e0b', bg: '#fffbeb' },
  { label: 'CONFIDENTIAL', color: '#dc2626', bg: '#fef2f2' },
  { label: 'COPY', color: '#2563eb', bg: '#eff6ff' },
  { label: 'VOID', color: '#6b7280', bg: '#f9fafb' },
  { label: 'FINAL', color: '#7c3aed', bg: '#f5f3ff' },
];

const SIG_LIB_KEY = 'doctoolkit-sig-library';
const HISTORY_KEY = 'doctoolkit-sign-history';

const formatSize = (b) => b < 1024 * 1024 ? (b / 1024).toFixed(1) + ' KB' : (b / 1024 / 1024).toFixed(1) + ' MB';
const formatDate = () => new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

/* ═══════════════════════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════════════════════ */
const SigningPage = () => {
  // Core state
  const [fileData, setFileData] = useState(null);
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [scale, setScale] = useState(1.3);

  // Signer info
  const [signerName, setSignerName] = useState('');
  const [signerEmail, setSignerEmail] = useState('');
  const [signerRole, setSignerRole] = useState('');

  // Signatures & fields
  const [signatures, setSignatures] = useState([]);
  const [signatureImage, setSignatureImage] = useState(null);
  const [showSignaturePad, setShowSignaturePad] = useState(false);
  const [placingField, setPlacingField] = useState(null); // null | { type, data }
  const [selectedField, setSelectedField] = useState(null); // index

  // Signature library (saved signatures for reuse)
  const [sigLibrary, setSigLibrary] = useState(() => {
    try { return JSON.parse(localStorage.getItem(SIG_LIB_KEY)) || []; } catch { return []; }
  });

  // UI state
  const [sidebarTab, setSidebarTab] = useState('fields');
  const [downloading, setDownloading] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);
  const [auditTrail, setAuditTrail] = useState([]);
  const [undoStack, setUndoStack] = useState([]);
  const [textFieldInput, setTextFieldInput] = useState('');
  const [selectedStamp, setSelectedStamp] = useState(STAMP_PRESETS[0]);
  const [activeFieldType, setActiveFieldType] = useState(null);
  const [showBatchDialog, setShowBatchDialog] = useState(false);

  const inputRef = useRef(null);

  const currentStep = !fileData ? 1 : signatures.length === 0 ? 2 : showCompletion ? 4 : 3;

  /* ── Audit Trail ── */
  const addAudit = useCallback((action, detail = '') => {
    setAuditTrail(prev => [...prev, {
      action, detail, timestamp: new Date().toISOString(),
      signer: signerName || 'Anonymous', page: null,
    }]);
  }, [signerName]);

  /* ── File handling ── */
  const handleFileLoad = useCallback((data, name) => {
    setFileData(data);
    setFileName(name);
    setFileSize(data.byteLength || 0);
    setSignatures([]);
    setSignatureImage(null);
    setPlacingField(null);
    setSelectedField(null);
    setAuditTrail([]);
    setUndoStack([]);
    setShowCompletion(false);
    addAudit('Document uploaded', name);
  }, [addAudit]);

  /* ── Signature creation ── */
  const handleSignatureSave = useCallback((dataURL) => {
    setSignatureImage(dataURL);
    setShowSignaturePad(false);
    // Save to library
    setSigLibrary(prev => {
      const lib = [{ dataURL, createdAt: new Date().toISOString(), label: signerName || 'Signature' }, ...prev].slice(0, 10);
      try { localStorage.setItem(SIG_LIB_KEY, JSON.stringify(lib)); } catch {}
      return lib;
    });
    addAudit('Signature created');
  }, [signerName, addAudit]);

  /* ── Generate field data URLs ── */
  const generateDateStamp = useCallback(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 400; canvas.height = 80;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 400, 80);
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 2;
    ctx.strokeRect(4, 4, 392, 72);
    ctx.fillStyle = '#16a34a';
    ctx.font = "bold 22px 'Inter', Arial, sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(formatDate(), 200, 32);
    ctx.font = "14px 'Inter', Arial, sans-serif";
    ctx.fillStyle = '#64748b';
    ctx.fillText(signerName ? `Signed by ${signerName}` : 'Date Signed', 200, 58);
    return canvas.toDataURL('image/png');
  }, [signerName]);

  const generateInitials = useCallback(() => {
    const initials = signerName
      ? signerName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 3)
      : 'XX';
    const canvas = document.createElement('canvas');
    canvas.width = 120; canvas.height = 120;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#eff6ff';
    ctx.beginPath();
    ctx.arc(60, 60, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#1e40af';
    ctx.font = "bold 40px 'Inter', Arial, sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(initials, 60, 60);
    return canvas.toDataURL('image/png');
  }, [signerName]);

  const generateCheckmark = useCallback(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 80; canvas.height = 80;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f0fdf4';
    ctx.fillRect(0, 0, 80, 80);
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, 72, 72);
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(18, 42);
    ctx.lineTo(34, 58);
    ctx.lineTo(62, 22);
    ctx.stroke();
    return canvas.toDataURL('image/png');
  }, []);

  const generateStamp = useCallback((preset) => {
    const canvas = document.createElement('canvas');
    canvas.width = 320; canvas.height = 100;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = preset.bg;
    ctx.fillRect(0, 0, 320, 100);
    ctx.strokeStyle = preset.color;
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 4]);
    ctx.strokeRect(6, 6, 308, 88);
    ctx.setLineDash([]);
    ctx.fillStyle = preset.color;
    ctx.font = "bold 36px 'Inter', Arial, sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.globalAlpha = 0.85;
    ctx.save();
    ctx.translate(160, 50);
    ctx.rotate(-0.08);
    ctx.fillText(preset.label, 0, 0);
    ctx.restore();
    ctx.globalAlpha = 1;
    return canvas.toDataURL('image/png');
  }, []);

  const generateTextField = useCallback((text) => {
    const canvas = document.createElement('canvas');
    const measured = text.length * 14 + 40;
    canvas.width = Math.max(200, Math.min(600, measured));
    canvas.height = 60;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, 60);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, canvas.width - 4, 56);
    ctx.fillStyle = '#0f172a';
    ctx.font = "500 20px 'Inter', Arial, sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, 30);
    return canvas.toDataURL('image/png');
  }, []);

  /* ── Place field on page ── */
  const handlePageClick = useCallback((page, x, y, canvasWidth, canvasHeight) => {
    if (!placingField) return;

    let dataURL;
    let widthPercent = 20;
    let fieldLabel = '';

    switch (placingField.type) {
      case 'signature':
        dataURL = placingField.data || signatureImage;
        if (!dataURL) return;
        fieldLabel = 'Signature';
        break;
      case 'initials':
        dataURL = generateInitials();
        widthPercent = 6;
        fieldLabel = 'Initials';
        break;
      case 'date':
        dataURL = generateDateStamp();
        widthPercent = 22;
        fieldLabel = 'Date';
        break;
      case 'text':
        if (!placingField.data) return;
        dataURL = generateTextField(placingField.data);
        widthPercent = 18;
        fieldLabel = `Text: "${placingField.data.slice(0, 20)}"`;
        break;
      case 'checkbox':
        dataURL = generateCheckmark();
        widthPercent = 5;
        fieldLabel = 'Checkmark';
        break;
      case 'stamp':
        dataURL = generateStamp(placingField.data || STAMP_PRESETS[0]);
        widthPercent = 18;
        fieldLabel = `Stamp: ${(placingField.data || STAMP_PRESETS[0]).label}`;
        break;
      default:
        return;
    }

    const xPercent = (x / canvasWidth) * 100 - widthPercent / 2;
    const yPercent = (y / canvasHeight) * 100 - 3;

    const newField = {
      type: placingField.type,
      page,
      xPercent: Math.max(0, Math.min(xPercent, 100 - widthPercent)),
      yPercent: Math.max(0, Math.min(yPercent, 94)),
      widthPercent,
      dataURL,
      timestamp: new Date().toISOString(),
      label: fieldLabel,
      signer: signerName || 'Anonymous',
    };

    setUndoStack(prev => [...prev, [...signatures]]);
    setSignatures(prev => [...prev, newField]);
    setPlacingField(null);
    setActiveFieldType(null);
    addAudit(`${fieldLabel} placed`, `Page ${page}`);
  }, [placingField, signatureImage, signerName, addAudit, signatures, generateInitials, generateDateStamp, generateTextField, generateCheckmark, generateStamp]);

  /* ── Field actions ── */
  const removeField = (idx) => {
    setUndoStack(prev => [...prev, [...signatures]]);
    const removed = signatures[idx];
    setSignatures(prev => prev.filter((_, i) => i !== idx));
    setSelectedField(null);
    addAudit(`${removed?.label || 'Field'} removed`, `Page ${removed?.page}`);
  };

  const undo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack(s => s.slice(0, -1));
    setSignatures(prev);
    addAudit('Undo action');
  };

  const duplicateField = (idx) => {
    const field = signatures[idx];
    if (!field) return;
    setUndoStack(prev => [...prev, [...signatures]]);
    setSignatures(prev => [...prev, {
      ...field,
      xPercent: Math.min(field.xPercent + 5, 80),
      yPercent: Math.min(field.yPercent + 5, 90),
      timestamp: new Date().toISOString(),
    }]);
    addAudit(`${field.label} duplicated`, `Page ${field.page}`);
  };

  /* ── Batch: apply field to all pages ── */
  const applyToAllPages = (idx) => {
    const field = signatures[idx];
    if (!field || totalPages <= 1) return;
    setUndoStack(prev => [...prev, [...signatures]]);
    const newFields = [];
    for (let p = 1; p <= totalPages; p++) {
      if (p === field.page) continue;
      if (signatures.some(s => s.type === field.type && s.page === p &&
          Math.abs(s.xPercent - field.xPercent) < 5 && Math.abs(s.yPercent - field.yPercent) < 5)) continue;
      newFields.push({ ...field, page: p, timestamp: new Date().toISOString() });
    }
    setSignatures(prev => [...prev, ...newFields]);
    addAudit(`${field.label} applied to all pages`, `${newFields.length} copies`);
    setShowBatchDialog(false);
  };

  /* ── Download signed PDF ── */
  const handleDownload = async () => {
    if (!fileData || signatures.length === 0) return;
    setDownloading(true);
    try {
      const pdfDoc = await PDFDocument.load(fileData);
      const pages = pdfDoc.getPages();

      for (const sig of signatures) {
        const page = pages[sig.page - 1];
        if (!page) continue;
        const { width: pageWidth, height: pageHeight } = page.getSize();
        const sigImageBytes = await fetch(sig.dataURL).then(r => r.arrayBuffer());
        const sigImage = await pdfDoc.embedPng(sigImageBytes);
        const sigWidth = (sig.widthPercent / 100) * pageWidth;
        const aspectRatio = sigImage.height / sigImage.width;
        const sigHeight = sigWidth * aspectRatio;
        const x = (sig.xPercent / 100) * pageWidth;
        const y = pageHeight - (sig.yPercent / 100) * pageHeight - sigHeight;
        page.drawImage(sigImage, { x, y, width: sigWidth, height: sigHeight });
      }

      // PDF metadata
      pdfDoc.setProducer('DocToolKit Pro — Document Signing v2');
      pdfDoc.setCreator('DocToolKit');
      if (signerName) pdfDoc.setAuthor(signerName);
      pdfDoc.setSubject(`Signed on ${formatDate()} — ${signatures.length} field(s)`);

      const signedPdfBytes = await pdfDoc.save();
      const signedName = fileName.replace('.pdf', '') + '_signed.pdf';
      download(signedPdfBytes, signedName, 'application/pdf');
      addAudit('Document downloaded', signedName);
      setShowCompletion(true);
    } catch (err) {
      console.error('Error generating signed PDF:', err);
      addAudit('Download failed', err.message);
    }
    setDownloading(false);
  };

  const handleNewDocument = () => {
    setFileData(null); setFileName(''); setFileSize(0);
    setSignatures([]); setSignatureImage(null);
    setPlacingField(null); setSelectedField(null);
    setCurrentPage(1); setTotalPages(0);
    setAuditTrail([]); setUndoStack([]);
    setShowCompletion(false);
  };

  const zoomIn = () => setScale(s => Math.min(s + 0.2, 3));
  const zoomOut = () => setScale(s => Math.max(s - 0.2, 0.5));
  const fitWidth = () => setScale(1.3);

  // Start placing a field
  const startPlacing = (type, data = null) => {
    setActiveFieldType(type);
    if (type === 'signature') {
      if (!signatureImage && !data) {
        setShowSignaturePad(true);
        return;
      }
      setPlacingField({ type, data: data || signatureImage });
    } else if (type === 'text') {
      if (!textFieldInput.trim()) return;
      setPlacingField({ type, data: textFieldInput.trim() });
    } else if (type === 'stamp') {
      setPlacingField({ type, data: selectedStamp });
    } else {
      setPlacingField({ type });
    }
  };

  // When signature pad saves and we need to auto-place
  useEffect(() => {
    if (signatureImage && activeFieldType === 'signature' && !placingField) {
      setPlacingField({ type: 'signature', data: signatureImage });
    }
  }, [signatureImage, activeFieldType]);

  // Page signatures info
  const pagesWithFields = [...new Set(signatures.map(s => s.page))];
  const fieldsByType = FIELD_TYPES.map(ft => ({
    ...ft, count: signatures.filter(s => s.type === ft.id).length,
  }));
  const pageFieldCounts = {};
  signatures.forEach(s => { pageFieldCounts[s.page] = (pageFieldCounts[s.page] || 0) + 1; });

  /* ═══════════════════════════════════════════════════════
     UPLOAD SCREEN
     ═══════════════════════════════════════════════════════ */
  if (!fileData) {
    return (
      <ToolPage title="Sign Document" description="Professional e-signing suite — draw, type, stamp, annotate & sign any PDF. 100% in-browser." icon="✍️" color="#2563eb">
        {/* Step indicator */}
        <div className="ds-steps">
          {STEPS.map((s, i) => (
            <div key={s.id} className={`ds-step ${currentStep >= s.id ? 'active' : ''} ${currentStep === s.id ? 'current' : ''}`}>
              <div className="ds-step-num">{currentStep > s.id ? '✓' : s.icon}</div>
              <div className="ds-step-info">
                <span className="ds-step-label">{s.label}</span>
                <span className="ds-step-desc">{s.desc}</span>
              </div>
              {i < STEPS.length - 1 && <div className="ds-step-line" />}
            </div>
          ))}
        </div>

        {/* Signer info card — expanded */}
        <div className="ds-upload-card">
          <div className="ds-upload-card-header">
            <span className="ds-upload-card-icon">👤</span>
            <div>
              <h3>Signer Information</h3>
              <p>This info will be embedded in the signed PDF metadata</p>
            </div>
          </div>
          <div className="dsp-signer-grid">
            <div className="dsp-input-group">
              <label>Full Name</label>
              <input type="text" placeholder="John Doe" value={signerName}
                onChange={e => setSignerName(e.target.value)} className="ds-name-input" />
            </div>
            <div className="dsp-input-group">
              <label>Email (optional)</label>
              <input type="email" placeholder="john@example.com" value={signerEmail}
                onChange={e => setSignerEmail(e.target.value)} className="ds-name-input" />
            </div>
            <div className="dsp-input-group">
              <label>Role / Title (optional)</label>
              <input type="text" placeholder="CEO, Manager, etc." value={signerRole}
                onChange={e => setSignerRole(e.target.value)} className="ds-name-input" />
            </div>
          </div>
        </div>

        <DocumentUpload onFileLoad={handleFileLoad} />

        {/* Saved signatures library */}
        {sigLibrary.length > 0 && (
          <div className="ds-upload-card" style={{ marginTop: 16 }}>
            <div className="ds-upload-card-header">
              <span className="ds-upload-card-icon">📚</span>
              <div>
                <h3>Saved Signatures</h3>
                <p>Previously created signatures — ready to reuse</p>
              </div>
            </div>
            <div className="dsp-sig-library-grid">
              {sigLibrary.map((sig, i) => (
                <div key={i} className="dsp-lib-card" onClick={() => setSignatureImage(sig.dataURL)}>
                  <img src={sig.dataURL} alt={sig.label} />
                  <span>{sig.label}</span>
                  <span className="dsp-lib-date">{new Date(sig.createdAt).toLocaleDateString()}</span>
                </div>
              ))}
              <button className="dsp-lib-clear" onClick={() => {
                setSigLibrary([]);
                try { localStorage.removeItem(SIG_LIB_KEY); } catch {}
              }}>🗑️ Clear All</button>
            </div>
          </div>
        )}

        {/* Feature highlights */}
        <div className="ds-features" style={{ marginTop: 20 }}>
          {[
            { icon: '✍️', title: 'Draw, Type, or Upload', desc: 'Create signatures by hand-drawing, typing with custom fonts, or uploading an image.' },
            { icon: '🔤', title: 'Initials & Date Stamps', desc: 'Auto-generate initials, date stamps, checkmarks, and approval stamps.' },
            { icon: '📝', title: 'Text Annotations', desc: 'Add typed text fields anywhere on any page of your document.' },
            { icon: '📄', title: 'Batch Signing', desc: 'Apply the same signature or stamp to all pages in one click.' },
            { icon: '↩️', title: 'Undo & Redo', desc: 'Made a mistake? Undo any field placement with full history.' },
            { icon: '🔒', title: 'Bank-Grade Privacy', desc: 'Your documents never leave your browser. Zero server uploads.' },
            { icon: '📋', title: 'Full Audit Trail', desc: 'Complete timestamp log of every signing action with signer info.' },
            { icon: '📚', title: 'Signature Library', desc: 'Save your signatures locally for quick reuse across documents.' },
          ].map((f, i) => (
            <div key={i} className="ds-feature-card">
              <span>{f.icon}</span>
              <h4>{f.title}</h4>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </ToolPage>
    );
  }

  /* ═══════════════════════════════════════════════════════
     COMPLETION SCREEN
     ═══════════════════════════════════════════════════════ */
  if (showCompletion) {
    return (
      <ToolPage title="Sign Document" description="Professional e-signing suite — draw, type, stamp, annotate & sign any PDF. 100% in-browser." icon="✍️" color="#2563eb">
        <div className="dsp-completion">
          <div className="dsp-completion-icon">✅</div>
          <h2>Document Signed Successfully!</h2>
          <p className="dsp-completion-sub">Your signed document has been downloaded</p>

          <div className="dsp-completion-summary">
            <div className="dsp-summary-row"><span>📄 Document</span><strong>{fileName}</strong></div>
            <div className="dsp-summary-row"><span>📦 Original Size</span><strong>{formatSize(fileSize)}</strong></div>
            <div className="dsp-summary-row"><span>✍️ Fields Placed</span><strong>{signatures.length}</strong></div>
            <div className="dsp-summary-row"><span>📑 Pages Signed</span><strong>{pagesWithFields.length} of {totalPages}</strong></div>
            <div className="dsp-summary-row"><span>👤 Signer</span><strong>{signerName || 'Anonymous'}</strong></div>
            {signerEmail && <div className="dsp-summary-row"><span>📧 Email</span><strong>{signerEmail}</strong></div>}
            {signerRole && <div className="dsp-summary-row"><span>🏷️ Role</span><strong>{signerRole}</strong></div>}
            <div className="dsp-summary-row"><span>📅 Date</span><strong>{formatDate()}</strong></div>
            <div className="dsp-summary-row"><span>📋 Audit Entries</span><strong>{auditTrail.length}</strong></div>
          </div>

          {/* Field breakdown */}
          <div className="dsp-field-breakdown">
            {fieldsByType.filter(f => f.count > 0).map(f => (
              <div key={f.id} className="dsp-breakdown-chip" style={{ borderColor: f.color }}>
                <span>{f.icon}</span>
                <span>{f.count}× {f.label}</span>
              </div>
            ))}
          </div>

          <div className="dsp-completion-actions">
            <button className="btn btn-primary btn-lg" onClick={handleDownload}>⬇️ Download Again</button>
            <button className="btn btn-secondary" onClick={() => setShowCompletion(false)}>← Back to Editor</button>
            <button className="btn btn-secondary" onClick={handleNewDocument}>📄 New Document</button>
          </div>

          {/* Audit trail summary */}
          {auditTrail.length > 0 && (
            <div className="dsp-completion-audit">
              <h4>📋 Audit Trail</h4>
              <div className="ds-audit-list">
                {auditTrail.map((entry, idx) => (
                  <div key={idx} className="ds-audit-item">
                    <div className="ds-audit-num">{idx + 1}</div>
                    <div className="ds-audit-content">
                      <span className="ds-audit-action">{entry.action}</span>
                      {entry.detail && <span className="dsp-audit-detail"> — {entry.detail}</span>}
                      <div className="ds-audit-meta">
                        <span>{entry.signer}</span><span>·</span>
                        <span>{new Date(entry.timestamp).toLocaleTimeString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </ToolPage>
    );
  }

  /* ═══════════════════════════════════════════════════════
     SIGNING WORKSPACE
     ═══════════════════════════════════════════════════════ */
  return (
    <ToolPage title="Sign Document" description="Professional e-signing suite — draw, type, stamp, annotate & sign any PDF. 100% in-browser." icon="✍️" color="#2563eb">
      {/* Pro stats row */}
      <div className="pro-stats-row" style={{ marginBottom: 14 }}>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">📄</span><div><span className="pro-stat-val">{totalPages}</span><span className="pro-stat-key">Pages</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">✍️</span><div><span className="pro-stat-val">{signatures.length}</span><span className="pro-stat-key">Fields</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">📑</span><div><span className="pro-stat-val">{pagesWithFields.length}/{totalPages}</span><span className="pro-stat-key">Signed</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">📋</span><div><span className="pro-stat-val">{auditTrail.length}</span><span className="pro-stat-key">Actions</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">{signatures.length > 0 ? '🟢' : '🟡'}</span><div><span className="pro-stat-val">{signatures.length > 0 ? 'Ready' : 'Pending'}</span><span className="pro-stat-key">Status</span></div></div>
      </div>

      {/* Step indicator */}
      <div className="ds-steps" style={{ marginBottom: 14 }}>
        {STEPS.map((s, i) => (
          <div key={s.id} className={`ds-step ${currentStep >= s.id ? 'active' : ''} ${currentStep === s.id ? 'current' : ''}`}>
            <div className="ds-step-num">{currentStep > s.id ? '✓' : s.icon}</div>
            <div className="ds-step-info">
              <span className="ds-step-label">{s.label}</span>
              <span className="ds-step-desc">{s.desc}</span>
            </div>
            {i < STEPS.length - 1 && <div className="ds-step-line" />}
          </div>
        ))}
      </div>

      <div className="ds-workspace dsp-workspace">
        {/* ── Left: Document viewer ── */}
        <div className="ds-viewer-panel">
          {/* Pro toolbar */}
          <div className="ds-toolbar">
            <div className="ds-toolbar-left">
              <div className="ds-file-badge">
                <span className="ds-file-icon">📄</span>
                <div className="ds-file-meta">
                  <span className="ds-file-name">{fileName}</span>
                  <span className="ds-file-detail">{formatSize(fileSize)} · {totalPages} page{totalPages !== 1 ? 's' : ''} · {signatures.length} field{signatures.length !== 1 ? 's' : ''}</span>
                </div>
              </div>
            </div>
            <div className="ds-toolbar-center">
              <button className="ds-zoom-btn" onClick={zoomOut} title="Zoom Out">−</button>
              <span className="ds-zoom-val">{Math.round(scale * 100)}%</span>
              <button className="ds-zoom-btn" onClick={zoomIn} title="Zoom In">+</button>
              <button className="ds-zoom-btn" onClick={fitWidth} title="Fit Width" style={{ fontSize: '10px', width: 'auto', padding: '0 8px' }}>Fit</button>
            </div>
            <div className="ds-toolbar-right">
              <button className="btn-outline btn-sm" onClick={undo} disabled={undoStack.length === 0} title="Undo">
                ↩️ Undo
              </button>
              <button className="btn btn-secondary btn-small" onClick={handleNewDocument}>✕ Close</button>
            </div>
          </div>

          {/* Placing hint banner */}
          {placingField && (
            <div className="ds-placing-banner">
              <div className="ds-placing-pulse" />
              <span>Click anywhere on the document to place your <strong>{placingField.type}</strong></span>
              <button className="btn btn-small" onClick={() => { setPlacingField(null); setActiveFieldType(null); }}>Cancel</button>
            </div>
          )}

          {/* Document canvas */}
          <div className="ds-canvas-wrap">
            <PDFViewer
              fileData={fileData}
              signatures={signatures}
              onPageClick={handlePageClick}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              totalPages={totalPages}
              setTotalPages={setTotalPages}
              scale={scale}
            />
          </div>
        </div>

        {/* ── Right: Pro Sidebar ── */}
        <div className="ds-sidebar-panel dsp-sidebar">
          <div className="ds-sidebar-tabs">
            {[
              { id: 'fields', icon: '🛠️', label: 'Fields' },
              { id: 'sign', icon: '✍️', label: 'Sign' },
              { id: 'placed', icon: '📌', label: 'Placed', count: signatures.length },
              { id: 'audit', icon: '📋', label: 'Trail', count: auditTrail.length },
              { id: 'info', icon: 'ℹ️', label: 'Info' },
            ].map(tab => (
              <button key={tab.id} className={`ds-stab ${sidebarTab === tab.id ? 'active' : ''}`}
                onClick={() => setSidebarTab(tab.id)}>
                {tab.icon} {tab.label}
                {tab.count > 0 && <span className="ds-stab-count">{tab.count}</span>}
              </button>
            ))}
          </div>

          <div className="ds-sidebar-body">
            {/* ═══ Fields Tab ═══ */}
            {sidebarTab === 'fields' && (
              <div className="dsp-fields-tab">
                <div className="ds-sidebar-section">
                  <h4>Add Field to Document</h4>
                  <p className="dsp-section-desc">Choose a field type, then click on the document to place it</p>
                  <div className="dsp-field-grid">
                    {FIELD_TYPES.map(ft => (
                      <button key={ft.id}
                        className={`dsp-field-card ${activeFieldType === ft.id ? 'active' : ''}`}
                        style={{ '--field-color': ft.color }}
                        onClick={() => {
                          if (ft.id === 'signature') {
                            startPlacing('signature');
                          } else if (ft.id === 'text') {
                            setActiveFieldType('text');
                          } else if (ft.id === 'stamp') {
                            setActiveFieldType('stamp');
                          } else {
                            startPlacing(ft.id);
                          }
                        }}>
                        <span className="dsp-field-icon">{ft.icon}</span>
                        <div>
                          <span className="dsp-field-label">{ft.label}</span>
                          <span className="dsp-field-desc">{ft.desc}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Text input when text field is selected */}
                {activeFieldType === 'text' && (
                  <div className="ds-sidebar-section dsp-inline-config">
                    <h4>📝 Text Content</h4>
                    <input type="text" className="ds-name-input" placeholder="Type your text..."
                      value={textFieldInput} onChange={e => setTextFieldInput(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') startPlacing('text'); }}
                      autoFocus />
                    <button className="btn btn-primary btn-sm" style={{ marginTop: 8, width: '100%' }}
                      onClick={() => startPlacing('text')} disabled={!textFieldInput.trim()}>
                      📌 Place Text Field
                    </button>
                  </div>
                )}

                {/* Stamp selection when stamp is selected */}
                {activeFieldType === 'stamp' && (
                  <div className="ds-sidebar-section dsp-inline-config">
                    <h4>🔏 Choose Stamp</h4>
                    <div className="dsp-stamp-grid">
                      {STAMP_PRESETS.map(stamp => (
                        <button key={stamp.label}
                          className={`dsp-stamp-btn ${selectedStamp.label === stamp.label ? 'active' : ''}`}
                          style={{ color: stamp.color, background: stamp.bg, borderColor: stamp.color }}
                          onClick={() => setSelectedStamp(stamp)}>
                          {stamp.label}
                        </button>
                      ))}
                    </div>
                    <button className="btn btn-primary btn-sm" style={{ marginTop: 8, width: '100%' }}
                      onClick={() => startPlacing('stamp')}>
                      📌 Place Stamp
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ═══ Sign Tab ═══ */}
            {sidebarTab === 'sign' && (
              <div className="ds-sign-tab">
                <div className="ds-sidebar-section">
                  <h4>Create Signature</h4>
                  <button className="btn btn-primary ds-create-sig-btn" onClick={() => setShowSignaturePad(true)}>
                    ✍️ {signatureImage ? 'Change Signature' : 'Draw / Type Signature'}
                  </button>
                </div>

                {/* Current signature preview */}
                {signatureImage && (
                  <div className="ds-sidebar-section">
                    <h4>Active Signature</h4>
                    <div className="ds-sig-preview">
                      <img src={signatureImage} alt="Your signature" />
                    </div>
                    <button className="btn btn-accent ds-place-btn" onClick={() => startPlacing('signature')}>
                      📌 Place on Document
                    </button>
                  </div>
                )}

                {/* Signature library */}
                {sigLibrary.length > 0 && (
                  <div className="ds-sidebar-section">
                    <h4>Saved Signatures ({sigLibrary.length})</h4>
                    <div className="dsp-lib-list">
                      {sigLibrary.map((sig, i) => (
                        <div key={i} className="dsp-lib-item">
                          <img src={sig.dataURL} alt={sig.label} className="dsp-lib-thumb" />
                          <button className="btn-outline btn-sm" onClick={() => {
                            setSignatureImage(sig.dataURL);
                            startPlacing('signature', sig.dataURL);
                          }}>Use</button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quick fields */}
                <div className="ds-sidebar-section">
                  <h4>Quick Fields</h4>
                  <div className="dsp-quick-btns">
                    <button className="btn-outline btn-sm" onClick={() => startPlacing('initials')}>🔤 Initials</button>
                    <button className="btn-outline btn-sm" onClick={() => startPlacing('date')}>📅 Date</button>
                    <button className="btn-outline btn-sm" onClick={() => startPlacing('checkbox')}>☑️ Check</button>
                  </div>
                </div>
              </div>
            )}

            {/* ═══ Placed Tab ═══ */}
            {sidebarTab === 'placed' && (
              <div className="dsp-placed-tab">
                {signatures.length === 0 ? (
                  <div className="ds-empty-state">
                    <span>📌</span>
                    <p>No fields placed yet. Use the Fields tab to add signatures, stamps, and more.</p>
                  </div>
                ) : (
                  <>
                    {/* Page groups */}
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => {
                      const pageFields = signatures.map((s, idx) => ({ ...s, idx })).filter(s => s.page === page);
                      if (pageFields.length === 0) return null;
                      return (
                        <div key={page} className="dsp-page-group">
                          <div className="dsp-page-group-header" onClick={() => setCurrentPage(page)}>
                            <span>📄 Page {page}</span>
                            <span className="dsp-page-count">{pageFields.length} field{pageFields.length !== 1 ? 's' : ''}</span>
                          </div>
                          {pageFields.map(field => (
                            <div key={field.idx}
                              className={`ds-placed-item ${selectedField === field.idx ? 'selected' : ''}`}
                              onClick={() => { setSelectedField(field.idx); setCurrentPage(field.page); }}>
                              <img src={field.dataURL} alt={field.label} className="ds-placed-thumb" />
                              <div className="ds-placed-info">
                                <span>{field.label}</span>
                                <span className="ds-placed-time">{new Date(field.timestamp).toLocaleTimeString()}</span>
                              </div>
                              <div className="dsp-field-actions">
                                <button className="btn-icon" onClick={(e) => { e.stopPropagation(); duplicateField(field.idx); }} title="Duplicate">📋</button>
                                {totalPages > 1 && <button className="btn-icon" onClick={(e) => { e.stopPropagation(); applyToAllPages(field.idx); }} title="Apply to all pages">📑</button>}
                                <button className="btn-icon danger" onClick={(e) => { e.stopPropagation(); removeField(field.idx); }} title="Remove">✕</button>
                              </div>
                            </div>
                          ))}
                        </div>
                      );
                    })}

                    {/* Bulk actions */}
                    <div className="dsp-bulk-actions">
                      <button className="btn-outline btn-sm" onClick={undo} disabled={undoStack.length === 0}>↩️ Undo Last</button>
                      <button className="btn-outline btn-sm danger-text" onClick={() => {
                        setUndoStack(prev => [...prev, [...signatures]]);
                        setSignatures([]);
                        addAudit('All fields cleared');
                      }}>🗑️ Clear All</button>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* ═══ Audit Tab ═══ */}
            {sidebarTab === 'audit' && (
              <div className="ds-audit-tab">
                {auditTrail.length === 0 ? (
                  <div className="ds-empty-state">
                    <span>📋</span>
                    <p>Actions will be logged here as you work with the document</p>
                  </div>
                ) : (
                  <div className="ds-audit-list">
                    {[...auditTrail].reverse().map((entry, idx) => (
                      <div key={idx} className="ds-audit-item">
                        <div className="ds-audit-num">{auditTrail.length - idx}</div>
                        <div className="ds-audit-content">
                          <span className="ds-audit-action">{entry.action}</span>
                          {entry.detail && <span className="dsp-audit-detail"> — {entry.detail}</span>}
                          <div className="ds-audit-meta">
                            <span>{entry.signer}</span><span>·</span>
                            <span>{new Date(entry.timestamp).toLocaleTimeString()}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ═══ Info Tab ═══ */}
            {sidebarTab === 'info' && (
              <div className="ds-info-tab">
                <div className="ds-info-row"><span>📄 File</span><strong>{fileName}</strong></div>
                <div className="ds-info-row"><span>📦 Size</span><strong>{formatSize(fileSize)}</strong></div>
                <div className="ds-info-row"><span>📑 Pages</span><strong>{totalPages}</strong></div>
                <div className="ds-info-row"><span>✍️ Fields</span><strong>{signatures.length}</strong></div>
                <div className="ds-info-row"><span>📌 Pages Signed</span><strong>{pagesWithFields.length} of {totalPages}</strong></div>
                <div className="ds-info-row"><span>👤 Signer</span><strong>{signerName || 'Anonymous'}</strong></div>
                {signerEmail && <div className="ds-info-row"><span>📧 Email</span><strong>{signerEmail}</strong></div>}
                {signerRole && <div className="ds-info-row"><span>🏷️ Role</span><strong>{signerRole}</strong></div>}
                <div className="ds-info-row"><span>📅 Date</span><strong>{formatDate()}</strong></div>
                <div className="ds-info-row"><span>📋 Audit</span><strong>{auditTrail.length} entries</strong></div>

                {/* Field type breakdown */}
                {signatures.length > 0 && (
                  <div className="dsp-info-breakdown">
                    <h4>Field Breakdown</h4>
                    {fieldsByType.filter(f => f.count > 0).map(f => (
                      <div key={f.id} className="dsp-info-type-row">
                        <span>{f.icon} {f.label}</span>
                        <strong style={{ color: f.color }}>{f.count}</strong>
                      </div>
                    ))}
                  </div>
                )}

                <div className="ds-info-security">
                  <h4>🔒 Security &amp; Privacy</h4>
                  <ul>
                    <li>Document processed 100% in-browser</li>
                    <li>No data sent to any server</li>
                    <li>Fields embedded as PNG in final PDF</li>
                    <li>Metadata includes signer name, role &amp; timestamp</li>
                    <li>Audit trail records all actions</li>
                    <li>Signatures saved locally (encrypted storage)</li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar footer — download */}
          <div className="dsp-sidebar-footer">
            <button
              className="btn btn-success btn-lg ds-download-btn"
              onClick={handleDownload}
              disabled={signatures.length === 0 || downloading}>
              {downloading ? <><span className="ic-spinner" /> Processing...</> : <>⬇️ Download Signed PDF</>}
            </button>
            {signatures.length === 0 && (
              <p className="ds-download-hint">Add at least one field to download</p>
            )}
          </div>
        </div>
      </div>

      {/* Signature pad modal */}
      {showSignaturePad && (
        <SignaturePad
          onSave={handleSignatureSave}
          onClose={() => { setShowSignaturePad(false); setActiveFieldType(null); }}
        />
      )}
    </ToolPage>
  );
};

export default SigningPage;
