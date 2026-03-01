import React, { useState, useRef, useEffect } from 'react';
import ToolPage from '../components/ToolPage';

const Whiteboard = () => {
  const canvasRef = useRef(null);
  const [drawing, setDrawing] = useState(false);
  const [tool, setTool] = useState('pen');
  const [color, setColor] = useState('#000000');
  const [size, setSize] = useState(3);
  const [history, setHistory] = useState([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const lastPos = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = canvas.offsetWidth;
    canvas.height = 500;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    saveState();
  }, []);

  const saveState = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const data = canvas.toDataURL();
    setHistory(h => {
      const newH = [...h.slice(0, historyIdx + 1), data];
      setHistoryIdx(newH.length - 1);
      return newH;
    });
  };

  const restoreState = (idx) => {
    const canvas = canvasRef.current;
    if (!canvas || !history[idx]) return;
    const img = new Image();
    img.onload = () => {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
    };
    img.src = history[idx];
  };

  const undo = () => { if (historyIdx > 0) { const nIdx = historyIdx - 1; setHistoryIdx(nIdx); restoreState(nIdx); } };
  const redo = () => { if (historyIdx < history.length - 1) { const nIdx = historyIdx + 1; setHistoryIdx(nIdx); restoreState(nIdx); } };

  const getPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const startDraw = (e) => {
    e.preventDefault();
    setDrawing(true);
    lastPos.current = getPos(e);
    if (tool === 'text') {
      const pos = getPos(e);
      const text = prompt('Enter text:');
      if (text) {
        const ctx = canvasRef.current.getContext('2d');
        ctx.fillStyle = color;
        ctx.font = `${size * 5}px Inter, sans-serif`;
        ctx.fillText(text, pos.x, pos.y);
        saveState();
      }
      setDrawing(false);
    }
  };

  const draw = (e) => {
    if (!drawing || !canvasRef.current) return;
    e.preventDefault();
    const pos = getPos(e);
    const ctx = canvasRef.current.getContext('2d');
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (tool === 'pen' || tool === 'eraser') {
      ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
      ctx.strokeStyle = color;
      ctx.lineWidth = tool === 'eraser' ? size * 5 : size;
      ctx.beginPath();
      ctx.moveTo(lastPos.current.x, lastPos.current.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    } else if (tool === 'highlighter') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = color + '40';
      ctx.lineWidth = size * 4;
      ctx.beginPath();
      ctx.moveTo(lastPos.current.x, lastPos.current.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    }
    lastPos.current = pos;
  };

  const endDraw = () => { if (drawing) { setDrawing(false); saveState(); } };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    saveState();
  };

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'whiteboard.png';
    link.href = canvas.toDataURL();
    link.click();
  };

  const colors = ['#000000', '#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16', '#f97316'];
  const tools = [
    { id: 'pen', label: '✏️ Pen' },
    { id: 'highlighter', label: '🖍️ Highlight' },
    { id: 'eraser', label: '🧹 Eraser' },
    { id: 'text', label: '📝 Text' },
  ];

  return (
    <ToolPage title="Whiteboard" description="A freeform digital whiteboard with pen, highlighter, eraser, text, undo/redo and export." icon="🎨" color="#8b5cf6">
      <div className="pro-toolbar" style={{ marginBottom: 12 }}>
        <div className="pro-toolbar-left" style={{ gap: 8, flexWrap: 'wrap' }}>
          <div className="pro-btn-group">
            {tools.map(t => (
              <button key={t.id} className={`pro-seg-btn ${tool === t.id ? 'active' : ''}`} onClick={() => setTool(t.id)}>{t.label}</button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 3 }}>
            {colors.map(c => (
              <button key={c} onClick={() => setColor(c)} style={{ width: 26, height: 26, borderRadius: 6, background: c, border: color === c ? '3px solid var(--accent-primary)' : '2px solid var(--border-color)', cursor: 'pointer' }} />
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Size</span>
            <input type="range" min={1} max={20} value={size} onChange={e => setSize(+e.target.value)} className="pw-range" style={{ width: 80 }} />
            <span className="mono" style={{ fontSize: '0.78rem', fontWeight: 600, minWidth: 20 }}>{size}</span>
          </div>
        </div>
        <div className="pro-toolbar-right">
          <button className="btn-outline btn-sm" onClick={undo} disabled={historyIdx <= 0}>↩️</button>
          <button className="btn-outline btn-sm" onClick={redo} disabled={historyIdx >= history.length - 1}>↪️</button>
          <button className="btn-outline btn-sm" onClick={clearCanvas}>🗑️ Clear</button>
          <button className="btn btn-primary btn-sm" onClick={download}>📥 Save</button>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        onMouseDown={startDraw}
        onMouseMove={draw}
        onMouseUp={endDraw}
        onMouseLeave={endDraw}
        onTouchStart={startDraw}
        onTouchMove={draw}
        onTouchEnd={endDraw}
        style={{
          width: '100%',
          height: 500,
          borderRadius: 12,
          border: '2px solid var(--border-color)',
          cursor: tool === 'pen' ? 'crosshair' : tool === 'eraser' ? 'cell' : tool === 'text' ? 'text' : 'crosshair',
          touchAction: 'none',
        }}
      />

      <div className="pro-stats-row" style={{ marginTop: 12 }}>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">✏️</span><div><span className="pro-stat-val">{tools.find(t => t.id === tool)?.label}</span><span className="pro-stat-key">Tool</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">🎨</span><div><span className="pro-stat-val" style={{ display: 'inline-block', width: 16, height: 16, background: color, borderRadius: 4, verticalAlign: 'middle' }} /><span className="pro-stat-key">Color</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">📏</span><div><span className="pro-stat-val">{size}px</span><span className="pro-stat-key">Size</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">📚</span><div><span className="pro-stat-val">{historyIdx + 1}</span><span className="pro-stat-key">Steps</span></div></div>
      </div>
    </ToolPage>
  );
};

export default Whiteboard;
