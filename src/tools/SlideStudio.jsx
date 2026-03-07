import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import html2canvas from 'html2canvas';
import ToolPage from '../components/ToolPage';

/* ═══════════════════════════════════════════════════════
   CONSTANTS
   ═══════════════════════════════════════════════════════ */
let _idc = 0;
const uid = () => `el-${++_idc}-${Date.now().toString(36)}`;
const GRID = 10;
const snap = v => Math.round(v / GRID) * GRID;

const SIZES = [
  { id: 'square', label: '1:1', w: 1080, h: 1080, name: 'Square' },
  { id: 'portrait', label: '4:5', w: 1080, h: 1350, name: 'Portrait' },
  { id: 'story', label: '9:16', w: 1080, h: 1920, name: 'Story' },
  { id: 'wide', label: '16:9', w: 1920, h: 1080, name: 'Landscape' },
];

const THEMES = [
  { id: 'dark', name: 'Dark', bg1: '#0a0a0f', bg2: '#151520', cardBg: 'rgba(255,255,255,0.03)', border: 'rgba(255,255,255,0.08)', text: '#ffffff', muted: 'rgba(255,255,255,0.5)' },
  { id: 'midnight', name: 'Midnight', bg1: '#0d1117', bg2: '#161b22', cardBg: 'rgba(56,139,253,0.04)', border: 'rgba(56,139,253,0.15)', text: '#e6edf3', muted: 'rgba(230,237,243,0.5)' },
  { id: 'ocean', name: 'Ocean', bg1: '#0a192f', bg2: '#112240', cardBg: 'rgba(100,255,218,0.03)', border: 'rgba(100,255,218,0.1)', text: '#ccd6f6', muted: 'rgba(136,146,176,0.8)' },
  { id: 'charcoal', name: 'Charcoal', bg1: '#1a1a2e', bg2: '#16213e', cardBg: 'rgba(255,255,255,0.04)', border: 'rgba(255,255,255,0.1)', text: '#eaeaea', muted: 'rgba(255,255,255,0.45)' },
  { id: 'light', name: 'Light', bg1: '#f8f9fa', bg2: '#ffffff', cardBg: 'rgba(0,0,0,0.02)', border: 'rgba(0,0,0,0.1)', text: '#1a1a2e', muted: 'rgba(0,0,0,0.5)' },
];

const PALETTES = [
  { id: 'default', name: 'Default', colors: ['#5b8def', '#f5d76e', '#ff8a9b', '#80cbc4', '#b39ddb', '#81c784', '#ffb74d', '#f0f0f0'] },
  { id: 'pastel', name: 'Pastel', colors: ['#a8d8ea', '#f9e4c8', '#f9c4d2', '#b8e6c8', '#d5c4f7', '#c8e6f5', '#f5e6a8', '#e8d5f5'] },
  { id: 'vibrant', name: 'Vibrant', colors: ['#3b82f6', '#f59e0b', '#ef4444', '#10b981', '#8b5cf6', '#06b6d4', '#f97316', '#ec4899'] },
  { id: 'mono', name: 'Mono', colors: ['#ffffff', '#e0e0e0', '#b0b0b0', '#808080', '#606060', '#404040', '#202020', '#000000'] },
];

const FONTS = [
  { id: 'inter', name: 'Inter', family: "'Inter', sans-serif" },
  { id: 'poppins', name: 'Poppins', family: "'Poppins', sans-serif" },
  { id: 'roboto', name: 'Roboto', family: "'Roboto', sans-serif" },
  { id: 'playfair', name: 'Playfair', family: "'Playfair Display', serif" },
  { id: 'space', name: 'Space Grotesk', family: "'Space Grotesk', sans-serif" },
  { id: 'jetbrains', name: 'JetBrains Mono', family: "'JetBrains Mono', monospace" },
  { id: 'montserrat', name: 'Montserrat', family: "'Montserrat', sans-serif" },
  { id: 'dm', name: 'DM Sans', family: "'DM Sans', sans-serif" },
];

const FONT_LINK = 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Poppins:wght@300;400;500;600;700;800;900&family=Roboto:wght@300;400;700;900&family=Playfair+Display:wght@400;700;900&family=Space+Grotesk:wght@400;500;700&family=JetBrains+Mono:wght@400;700&family=Montserrat:wght@400;600;700;900&family=DM+Sans:wght@400;500;700&display=swap';

/* ═══════════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════════ */
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const deepClone = o => JSON.parse(JSON.stringify(o));

// Get edge point of a node for arrow connections
const getEdgePoint = (node, targetX, targetY) => {
  const cx = node.x + node.w / 2;
  const cy = node.y + node.h / 2;
  const dx = targetX - cx;
  const dy = targetY - cy;
  if (dx === 0 && dy === 0) return { x: cx, y: cy };

  if (node.shape === 'diamond') {
    const hw = node.w / 2, hh = node.h / 2;
    const adx = Math.abs(dx), ady = Math.abs(dy);
    const t = 1 / ((adx / hw) + (ady / hh));
    return { x: cx + dx * t, y: cy + dy * t };
  }
  // Rectangle / pill / roundedRect
  const hw = node.w / 2, hh = node.h / 2;
  const adx = Math.abs(dx), ady = Math.abs(dy);
  let t;
  if (ady * hw < adx * hh) {
    t = hw / adx;
  } else {
    t = hh / ady;
  }
  return { x: cx + dx * t, y: cy + dy * t };
};

// Build a cubic bezier path between two points with exit/entry directions
const buildArrowPath = (fromNode, toNode) => {
  const fcx = fromNode.x + fromNode.w / 2, fcy = fromNode.y + fromNode.h / 2;
  const tcx = toNode.x + toNode.w / 2, tcy = toNode.y + toNode.h / 2;
  const from = getEdgePoint(fromNode, tcx, tcy);
  const to = getEdgePoint(toNode, fcx, fcy);
  const dx = to.x - from.x, dy = to.y - from.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const off = clamp(dist * 0.35, 20, 80);
  // Determine dominant direction for nice bezier curves
  if (Math.abs(dx) > Math.abs(dy)) {
    const sx = Math.sign(dx);
    return { path: `M${from.x},${from.y} C${from.x + off * sx},${from.y} ${to.x - off * sx},${to.y} ${to.x},${to.y}`, from, to, midX: (from.x + to.x) / 2, midY: (from.y + to.y) / 2 };
  } else {
    const sy = Math.sign(dy);
    return { path: `M${from.x},${from.y} C${from.x},${from.y + off * sy} ${to.x},${to.y - off * sy} ${to.x},${to.y}`, from, to, midX: (from.x + to.x) / 2, midY: (from.y + to.y) / 2 };
  }
};

// Generate SVG noise pattern data URL
const noisePattern = (() => {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.08'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
})();

/* ═══════════════════════════════════════════════════════
   TEMPLATE FACTORIES
   ═══════════════════════════════════════════════════════ */
const makeSlide = (canvasW, canvasH, themeId = 'dark') => ({
  id: uid(),
  canvasW, canvasH,
  background: { type: 'gradient', color1: THEMES.find(t => t.id === themeId).bg1, color2: THEMES.find(t => t.id === themeId).bg2, angle: 180, noise: true },
  elements: [],
});

const TPL = {
  cover: (cw, ch) => {
    const s = makeSlide(cw, ch);
    s.elements = [
      { id: uid(), type: 'text', x: 60, y: Math.round(ch * 0.28), w: cw - 120, text: 'Agentic\nWorkflows', fontSize: 96, fontWeight: 900, fontFamily: "'Inter', sans-serif", color: '#ffffff', bg: '', borderRadius: 0, padding: 0, align: 'left', lineHeight: 1.05, letterSpacing: -1, italic: false, opacity: 1 },
      { id: uid(), type: 'text', x: 60, y: ch - 120, w: cw - 120, text: 'aifolks.org', fontSize: 20, fontWeight: 400, fontFamily: "'Inter', sans-serif", color: 'rgba(255,255,255,0.25)', bg: '', borderRadius: 0, padding: 0, align: 'center', lineHeight: 1.4, letterSpacing: 0.5, italic: false, opacity: 1 },
    ];
    return s;
  },

  titleContent: (cw, ch) => {
    const s = makeSlide(cw, ch);
    s.elements = [
      { id: uid(), type: 'container', x: 40, y: 40, w: cw - 80, h: 70, bg: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderStyle: 'solid', borderRadius: 16, label: '', labelColor: '#8b8b8b', opacity: 1 },
      { id: uid(), type: 'text', x: 60, y: 52, w: cw - 120, text: 'Section Title', fontSize: 28, fontWeight: 600, fontFamily: "'Inter', sans-serif", color: '#ffffff', bg: '', borderRadius: 0, padding: 0, align: 'center', lineHeight: 1.4, letterSpacing: 0, italic: false, opacity: 1 },
      { id: uid(), type: 'container', x: 40, y: 130, w: cw - 80, h: 200, bg: 'rgba(255,255,255,0.02)', borderColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderStyle: 'solid', borderRadius: 16, label: '', labelColor: '#8b8b8b', opacity: 1 },
      { id: uid(), type: 'text', x: 70, y: 160, w: cw - 140, text: 'The planning design pattern allows agents to autonomously break down more complex tasks into series of smaller and simpler tasks, a process known as task decomposition.', fontSize: 22, fontWeight: 400, fontFamily: "'Inter', sans-serif", color: 'rgba(255,255,255,0.65)', bg: '', borderRadius: 0, padding: 0, align: 'left', lineHeight: 1.65, letterSpacing: 0, italic: true, opacity: 1 },
    ];
    return s;
  },

  flowchart: (cw, ch) => {
    const s = makeSlide(cw, ch);
    const mTop = 40, cardH = 70, descH = 180, gap = 20;
    const diagTop = mTop + cardH + gap + descH + gap;
    const diagH = ch - diagTop - 40;
    // Title card
    s.elements.push({ id: uid(), type: 'container', x: 40, y: mTop, w: cw - 80, h: cardH, bg: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderStyle: 'solid', borderRadius: 16, label: '', labelColor: '', opacity: 1 });
    s.elements.push({ id: uid(), type: 'text', x: 60, y: mTop + 14, w: cw - 120, text: 'Planning Pattern', fontSize: 28, fontWeight: 600, fontFamily: "'Inter', sans-serif", color: '#ffffff', bg: '', borderRadius: 0, padding: 0, align: 'center', lineHeight: 1.4, letterSpacing: 0, italic: false, opacity: 1 });
    // Description card
    s.elements.push({ id: uid(), type: 'container', x: 40, y: mTop + cardH + gap, w: cw - 80, h: descH, bg: 'rgba(255,255,255,0.02)', borderColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderStyle: 'solid', borderRadius: 16, label: '', labelColor: '', opacity: 1 });
    s.elements.push({ id: uid(), type: 'text', x: 70, y: mTop + cardH + gap + 30, w: cw - 140, text: 'The planning design pattern allows agents to autonomously break down more complex tasks into smaller and simpler tasks.', fontSize: 21, fontWeight: 400, fontFamily: "'Inter', sans-serif", color: 'rgba(255,255,255,0.6)', bg: '', borderRadius: 0, padding: 0, align: 'left', lineHeight: 1.6, letterSpacing: 0, italic: true, opacity: 1 });
    // Diagram container
    s.elements.push({ id: uid(), type: 'container', x: 40, y: diagTop, w: cw - 80, h: diagH, bg: 'rgba(255,255,255,0.015)', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1, borderStyle: 'solid', borderRadius: 20, label: 'Agentic Workflow', labelColor: 'rgba(255,255,255,0.4)', opacity: 1 });
    // Legend container
    s.elements.push({ id: uid(), type: 'container', x: 65, y: diagTop + 20, w: 165, h: 110, bg: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderStyle: 'solid', borderRadius: 12, label: 'Legend', labelColor: 'rgba(255,255,255,0.5)', opacity: 1 });
    // Legend items
    const legendReasonId = uid(), legendToolId = uid();
    s.elements.push({ id: legendReasonId, type: 'node', x: 80, y: diagTop + 58, w: 120, h: 32, shape: 'roundedRect', text: 'Reasoning', bg: '#5b8def', color: '#fff', borderColor: '', borderWidth: 0, borderStyle: 'solid', fontSize: 13, fontWeight: 500, opacity: 1 });
    s.elements.push({ id: legendToolId, type: 'node', x: 80, y: diagTop + 95, w: 120, h: 32, shape: 'roundedRect', text: 'Tool Use', bg: '#f5d76e', color: '#333', borderColor: '', borderWidth: 0, borderStyle: 'solid', fontSize: 13, fontWeight: 500, opacity: 1 });
    // User Interface container
    s.elements.push({ id: uid(), type: 'container', x: 65, y: diagTop + 150, w: 165, h: 260, bg: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderStyle: 'solid', borderRadius: 12, label: 'User Interface', labelColor: 'rgba(255,255,255,0.5)', opacity: 1 });
    const userQueryId = uid(), responseId = uid();
    s.elements.push({ id: userQueryId, type: 'node', x: 80, y: diagTop + 188, w: 135, h: 36, shape: 'roundedRect', text: 'User Query', bg: '#ff8a9b', color: '#fff', borderColor: '', borderWidth: 0, borderStyle: 'solid', fontSize: 13, fontWeight: 500, opacity: 1 });
    s.elements.push({ id: responseId, type: 'node', x: 80, y: diagTop + 360, w: 135, h: 36, shape: 'roundedRect', text: 'Response', bg: '#80cbc4', color: '#333', borderColor: '', borderWidth: 0, borderStyle: 'solid', fontSize: 13, fontWeight: 500, opacity: 1 });
    // Main flowchart nodes
    const makePlanId = uid(), planId = uid(), executeId = uid(), toolsId = uid(), resultsId = uid(), doneId = uid(), genRespId = uid();
    s.elements.push({ id: makePlanId, type: 'node', x: 280, y: diagTop + 50, w: 170, h: 45, shape: 'roundedRect', text: 'Make a Plan', bg: '#5b8def', color: '#fff', borderColor: '', borderWidth: 0, borderStyle: 'solid', fontSize: 15, fontWeight: 600, opacity: 1 });
    // Plan container with tasks
    s.elements.push({ id: uid(), type: 'container', x: 530, y: diagTop + 30, w: 440, h: 100, bg: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1, borderStyle: 'solid', borderRadius: 14, label: 'PLANNING', labelColor: '#81c784', opacity: 1 });
    s.elements.push({ id: planId, type: 'node', x: 560, y: diagTop + 48, w: 140, h: 36, shape: 'roundedRect', text: 'Plan', bg: '#f0f0f0', color: '#333', borderColor: '', borderWidth: 0, borderStyle: 'solid', fontSize: 14, fontWeight: 600, opacity: 1 });
    s.elements.push({ id: uid(), type: 'node', x: 560, y: diagTop + 90, w: 80, h: 28, shape: 'roundedRect', text: 'Task 1', bg: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.7)', borderColor: 'rgba(255,255,255,0.15)', borderWidth: 1, borderStyle: 'solid', fontSize: 11, fontWeight: 500, opacity: 1 });
    s.elements.push({ id: uid(), type: 'node', x: 660, y: diagTop + 90, w: 80, h: 28, shape: 'roundedRect', text: 'Task 2', bg: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.7)', borderColor: 'rgba(255,255,255,0.15)', borderWidth: 1, borderStyle: 'solid', fontSize: 11, fontWeight: 500, opacity: 1 });
    s.elements.push({ id: uid(), type: 'node', x: 760, y: diagTop + 90, w: 80, h: 28, shape: 'roundedRect', text: 'Task 3', bg: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.7)', borderColor: 'rgba(255,255,255,0.15)', borderWidth: 1, borderStyle: 'solid', fontSize: 11, fontWeight: 500, opacity: 1 });
    // Execute tasks
    s.elements.push({ id: executeId, type: 'node', x: 530, y: diagTop + 170, w: 220, h: 50, shape: 'roundedRect', text: 'Execute Tasks', bg: '#f0f0f0', color: '#333', borderColor: '', borderWidth: 0, borderStyle: 'solid', fontSize: 16, fontWeight: 600, opacity: 1 });
    s.elements.push({ id: toolsId, type: 'node', x: 350, y: diagTop + 175, w: 110, h: 40, shape: 'rect', text: 'Tools', bg: 'rgba(245,215,110,0.15)', color: '#f5d76e', borderColor: '#f5d76e', borderWidth: 1, borderStyle: 'solid', fontSize: 14, fontWeight: 600, opacity: 1 });
    // Results
    s.elements.push({ id: resultsId, type: 'node', x: 550, y: diagTop + 260, w: 180, h: 45, shape: 'roundedRect', text: 'Results', bg: '#f5d76e', color: '#333', borderColor: '', borderWidth: 0, borderStyle: 'solid', fontSize: 15, fontWeight: 600, opacity: 1 });
    // Decision diamond
    s.elements.push({ id: doneId, type: 'node', x: 560, y: diagTop + 340, w: 150, h: 100, shape: 'diamond', text: 'All tasks\ndone?', bg: '#5b8def', color: '#fff', borderColor: '', borderWidth: 0, borderStyle: 'solid', fontSize: 14, fontWeight: 600, opacity: 1 });
    // Generate Response
    s.elements.push({ id: genRespId, type: 'node', x: 280, y: diagTop + 350, w: 200, h: 45, shape: 'roundedRect', text: 'Generate Response', bg: '#5b8def', color: '#fff', borderColor: '', borderWidth: 0, borderStyle: 'solid', fontSize: 15, fontWeight: 600, opacity: 1 });
    // Arrows
    const ac = 'rgba(255,255,255,0.7)';
    s.elements.push({ id: uid(), type: 'arrow', fromId: userQueryId, toId: makePlanId, color: ac, width: 2, style: 'solid', label: '', bidirectional: false });
    s.elements.push({ id: uid(), type: 'arrow', fromId: makePlanId, toId: planId, color: ac, width: 2, style: 'solid', label: '', bidirectional: false });
    s.elements.push({ id: uid(), type: 'arrow', fromId: planId, toId: executeId, color: ac, width: 2, style: 'solid', label: '', bidirectional: false });
    s.elements.push({ id: uid(), type: 'arrow', fromId: toolsId, toId: executeId, color: ac, width: 2, style: 'dashed', label: '', bidirectional: true });
    s.elements.push({ id: uid(), type: 'arrow', fromId: executeId, toId: resultsId, color: ac, width: 2, style: 'solid', label: '', bidirectional: false });
    s.elements.push({ id: uid(), type: 'arrow', fromId: resultsId, toId: doneId, color: ac, width: 2, style: 'solid', label: '', bidirectional: false });
    s.elements.push({ id: uid(), type: 'arrow', fromId: doneId, toId: genRespId, color: ac, width: 2, style: 'solid', label: 'YES', bidirectional: false });
    s.elements.push({ id: uid(), type: 'arrow', fromId: genRespId, toId: responseId, color: ac, width: 2, style: 'solid', label: '', bidirectional: false });
    // NO arrow loops back up (approximated)
    s.elements.push({ id: uid(), type: 'arrow', fromId: doneId, toId: planId, color: ac, width: 2, style: 'dashed', label: 'NO', bidirectional: false });
    return s;
  },

  comparison: (cw, ch) => {
    const s = makeSlide(cw, ch);
    // Title
    s.elements.push({ id: uid(), type: 'container', x: 40, y: 30, w: cw - 80, h: 70, bg: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderStyle: 'solid', borderRadius: 16, label: '', labelColor: '', opacity: 1 });
    s.elements.push({ id: uid(), type: 'text', x: 60, y: 42, w: cw - 120, text: 'Differences', fontSize: 30, fontWeight: 600, fontFamily: "'Inter', sans-serif", color: '#ffffff', bg: '', borderRadius: 0, padding: 0, align: 'center', lineHeight: 1.4, letterSpacing: 0, italic: false, opacity: 1 });
    // Description
    s.elements.push({ id: uid(), type: 'container', x: 40, y: 120, w: cw - 80, h: 170, bg: 'rgba(255,255,255,0.02)', borderColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderStyle: 'solid', borderRadius: 16, label: '', labelColor: '', opacity: 1 });
    s.elements.push({ id: uid(), type: 'text', x: 70, y: 140, w: cw - 140, text: "Not all workflows are agentic.\n\nHere's the difference between an Automated Workflow, AI Workflow & an Agentic Workflow", fontSize: 20, fontWeight: 400, fontFamily: "'Inter', sans-serif", color: 'rgba(255,255,255,0.6)', bg: '', borderRadius: 0, padding: 0, align: 'left', lineHeight: 1.6, letterSpacing: 0, italic: true, opacity: 1 });
    // Row 1 - Automated Workflow
    s.elements.push({ id: uid(), type: 'container', x: 40, y: 320, w: cw - 80, h: 210, bg: 'rgba(100,255,218,0.04)', borderColor: 'rgba(100,255,218,0.1)', borderWidth: 1, borderStyle: 'solid', borderRadius: 16, label: 'AUTOMATED WORKFLOW', labelColor: 'rgba(255,255,255,0.4)', opacity: 1 });
    const aq1 = uid(), as1 = uid(), adots = uid(), asn = uid(), ar1 = uid();
    s.elements.push({ id: aq1, type: 'node', x: 70, y: 390, w: 150, h: 42, shape: 'roundedRect', text: 'User Query', bg: '#f0f0f0', color: '#333', borderColor: '', borderWidth: 0, borderStyle: 'solid', fontSize: 14, fontWeight: 600, opacity: 1 });
    s.elements.push({ id: as1, type: 'node', x: 280, y: 390, w: 160, h: 42, shape: 'roundedRect', text: 'Defined step 1', bg: '#f0f0f0', color: '#333', borderColor: '', borderWidth: 0, borderStyle: 'solid', fontSize: 14, fontWeight: 600, opacity: 1 });
    s.elements.push({ id: adots, type: 'node', x: 500, y: 395, w: 40, h: 32, shape: 'roundedRect', text: '...', bg: 'transparent', color: 'rgba(255,255,255,0.5)', borderColor: '', borderWidth: 0, borderStyle: 'solid', fontSize: 16, fontWeight: 600, opacity: 1 });
    s.elements.push({ id: asn, type: 'node', x: 600, y: 390, w: 160, h: 42, shape: 'roundedRect', text: 'Defined step n', bg: '#f0f0f0', color: '#333', borderColor: '', borderWidth: 0, borderStyle: 'solid', fontSize: 14, fontWeight: 600, opacity: 1 });
    s.elements.push({ id: ar1, type: 'node', x: 820, y: 390, w: 150, h: 42, shape: 'roundedRect', text: 'Response', bg: '#f0f0f0', color: '#333', borderColor: '', borderWidth: 0, borderStyle: 'solid', fontSize: 14, fontWeight: 600, opacity: 1 });
    s.elements.push({ id: uid(), type: 'arrow', fromId: aq1, toId: as1, color: 'rgba(255,255,255,0.4)', width: 2, style: 'solid', label: '', bidirectional: false });
    s.elements.push({ id: uid(), type: 'arrow', fromId: as1, toId: adots, color: 'rgba(255,255,255,0.4)', width: 2, style: 'solid', label: '', bidirectional: false });
    s.elements.push({ id: uid(), type: 'arrow', fromId: adots, toId: asn, color: 'rgba(255,255,255,0.4)', width: 2, style: 'solid', label: '', bidirectional: false });
    s.elements.push({ id: uid(), type: 'arrow', fromId: asn, toId: ar1, color: 'rgba(255,255,255,0.4)', width: 2, style: 'solid', label: '', bidirectional: false });
    // Row 2 - AI Workflow
    s.elements.push({ id: uid(), type: 'container', x: 40, y: 550, w: cw - 80, h: 210, bg: 'rgba(245,215,110,0.04)', borderColor: 'rgba(245,215,110,0.1)', borderWidth: 1, borderStyle: 'solid', borderRadius: 16, label: 'AI WORKFLOW (NON-AGENTIC)', labelColor: 'rgba(255,255,255,0.4)', opacity: 1 });
    s.elements.push({ id: uid(), type: 'text', x: cw / 2 - 60, y: 572, w: 120, text: 'AI MODEL', fontSize: 12, fontWeight: 700, fontFamily: "'Inter', sans-serif", color: 'rgba(245,215,110,0.7)', bg: '', borderRadius: 0, padding: 0, align: 'center', lineHeight: 1.4, letterSpacing: 1, italic: false, opacity: 1 });
    const bq = uid(), bact = uid(), br = uid();
    s.elements.push({ id: bq, type: 'node', x: 70, y: 626, w: 150, h: 42, shape: 'roundedRect', text: 'User Query', bg: '#f0f0f0', color: '#333', borderColor: '', borderWidth: 0, borderStyle: 'solid', fontSize: 14, fontWeight: 600, opacity: 1 });
    s.elements.push({ id: bact, type: 'node', x: cw / 2 - 100, y: 610, w: 200, h: 60, shape: 'roundedRect', text: 'Act on\nuser query', bg: '#f0f0f0', color: '#333', borderColor: 'rgba(245,215,110,0.4)', borderWidth: 2, borderStyle: 'dashed', fontSize: 14, fontWeight: 600, opacity: 1 });
    s.elements.push({ id: br, type: 'node', x: cw - 220, y: 626, w: 150, h: 42, shape: 'roundedRect', text: 'Response', bg: '#f0f0f0', color: '#333', borderColor: '', borderWidth: 0, borderStyle: 'solid', fontSize: 14, fontWeight: 600, opacity: 1 });
    s.elements.push({ id: uid(), type: 'arrow', fromId: bq, toId: bact, color: 'rgba(255,255,255,0.4)', width: 2, style: 'solid', label: '', bidirectional: false });
    s.elements.push({ id: uid(), type: 'arrow', fromId: bact, toId: br, color: 'rgba(255,255,255,0.4)', width: 2, style: 'solid', label: '', bidirectional: false });
    // Row 3 - Agentic Workflow
    s.elements.push({ id: uid(), type: 'container', x: 40, y: 780, w: cw - 80, h: 250, bg: 'rgba(91,141,239,0.04)', borderColor: 'rgba(91,141,239,0.1)', borderWidth: 1, borderStyle: 'solid', borderRadius: 16, label: 'AGENTIC WORKFLOW', labelColor: 'rgba(255,255,255,0.4)', opacity: 1 });
    s.elements.push({ id: uid(), type: 'text', x: cw / 2 - 80, y: 802, w: 160, text: 'AI AGENT', fontSize: 12, fontWeight: 700, fontFamily: "'Inter', sans-serif", color: 'rgba(91,141,239,0.7)', bg: '', borderRadius: 0, padding: 0, align: 'center', lineHeight: 1.4, letterSpacing: 1, italic: false, opacity: 1 });
    const cq = uid(), cp = uid(), ce = uid(), cr2 = uid(), cre = uid();
    s.elements.push({ id: cq, type: 'node', x: 70, y: 870, w: 150, h: 42, shape: 'roundedRect', text: 'User Query', bg: '#f0f0f0', color: '#333', borderColor: '', borderWidth: 0, borderStyle: 'solid', fontSize: 14, fontWeight: 600, opacity: 1 });
    s.elements.push({ id: cp, type: 'node', x: 270, y: 855, w: 150, h: 60, shape: 'roundedRect', text: 'Make a plan', bg: '#f0f0f0', color: '#333', borderColor: 'rgba(91,141,239,0.4)', borderWidth: 2, borderStyle: 'dashed', fontSize: 13, fontWeight: 600, opacity: 1 });
    s.elements.push({ id: uid(), type: 'text', x: 290, y: 838, w: 110, text: 'Planning', fontSize: 11, fontWeight: 500, fontFamily: "'Inter', sans-serif", color: '#5b8def', bg: '', borderRadius: 0, padding: 0, align: 'center', lineHeight: 1, letterSpacing: 0, italic: false, opacity: 1 });
    s.elements.push({ id: ce, type: 'node', x: 470, y: 855, w: 160, h: 60, shape: 'roundedRect', text: 'Execute actions\nwith tools', bg: '#f0f0f0', color: '#333', borderColor: 'rgba(91,141,239,0.4)', borderWidth: 2, borderStyle: 'dashed', fontSize: 13, fontWeight: 600, opacity: 1 });
    s.elements.push({ id: uid(), type: 'text', x: 490, y: 838, w: 120, text: 'Tool Use', fontSize: 11, fontWeight: 500, fontFamily: "'Inter', sans-serif", color: '#5b8def', bg: '', borderRadius: 0, padding: 0, align: 'center', lineHeight: 1, letterSpacing: 0, italic: false, opacity: 1 });
    s.elements.push({ id: cr2, type: 'node', x: 680, y: 855, w: 160, h: 60, shape: 'roundedRect', text: 'Reflect on\nresults of actions', bg: '#f0f0f0', color: '#333', borderColor: 'rgba(91,141,239,0.4)', borderWidth: 2, borderStyle: 'dashed', fontSize: 13, fontWeight: 600, opacity: 1 });
    s.elements.push({ id: uid(), type: 'text', x: 700, y: 838, w: 120, text: 'Reflection', fontSize: 11, fontWeight: 500, fontFamily: "'Inter', sans-serif", color: '#5b8def', bg: '', borderRadius: 0, padding: 0, align: 'center', lineHeight: 1, letterSpacing: 0, italic: false, opacity: 1 });
    s.elements.push({ id: cre, type: 'node', x: cw - 220, y: 870, w: 150, h: 42, shape: 'roundedRect', text: 'Response', bg: '#f0f0f0', color: '#333', borderColor: '', borderWidth: 0, borderStyle: 'solid', fontSize: 14, fontWeight: 600, opacity: 1 });
    s.elements.push({ id: uid(), type: 'arrow', fromId: cq, toId: cp, color: 'rgba(255,255,255,0.4)', width: 2, style: 'solid', label: '', bidirectional: false });
    s.elements.push({ id: uid(), type: 'arrow', fromId: cp, toId: ce, color: 'rgba(255,255,255,0.4)', width: 2, style: 'solid', label: '', bidirectional: false });
    s.elements.push({ id: uid(), type: 'arrow', fromId: ce, toId: cr2, color: 'rgba(255,255,255,0.4)', width: 2, style: 'solid', label: '', bidirectional: false });
    s.elements.push({ id: uid(), type: 'arrow', fromId: cr2, toId: cre, color: 'rgba(255,255,255,0.4)', width: 2, style: 'solid', label: '', bidirectional: false });
    // Loop-back arrow text
    s.elements.push({ id: uid(), type: 'text', x: 350, y: 940, w: 200, text: 'Result not ok', fontSize: 12, fontWeight: 500, fontFamily: "'Inter', sans-serif", color: '#ef4444', bg: '', borderRadius: 0, padding: 0, align: 'center', lineHeight: 1.4, letterSpacing: 0, italic: false, opacity: 0.7 });
    return s;
  },

  quote: (cw, ch) => {
    const s = makeSlide(cw, ch);
    s.elements = [
      { id: uid(), type: 'text', x: 80, y: Math.round(ch * 0.2), w: cw - 160, text: '"Design is not just\nwhat it looks like\nand feels like.\nDesign is how\nit works."', fontSize: 52, fontWeight: 700, fontFamily: "'Playfair Display', serif", color: '#ffffff', bg: '', borderRadius: 0, padding: 0, align: 'left', lineHeight: 1.35, letterSpacing: -0.5, italic: true, opacity: 1 },
      { id: uid(), type: 'text', x: 80, y: Math.round(ch * 0.72), w: cw - 160, text: '— Steve Jobs', fontSize: 24, fontWeight: 400, fontFamily: "'Inter', sans-serif", color: 'rgba(255,255,255,0.4)', bg: '', borderRadius: 0, padding: 0, align: 'left', lineHeight: 1.4, letterSpacing: 0, italic: false, opacity: 1 },
      { id: uid(), type: 'container', x: 80, y: Math.round(ch * 0.68), w: 120, h: 3, bg: 'rgba(255,255,255,0.2)', borderColor: '', borderWidth: 0, borderStyle: 'solid', borderRadius: 2, label: '', labelColor: '', opacity: 1 },
    ];
    return s;
  },

  steps: (cw, ch) => {
    const s = makeSlide(cw, ch);
    s.elements.push({ id: uid(), type: 'text', x: 60, y: 50, w: cw - 120, text: 'How It Works', fontSize: 42, fontWeight: 800, fontFamily: "'Inter', sans-serif", color: '#ffffff', bg: '', borderRadius: 0, padding: 0, align: 'left', lineHeight: 1.2, letterSpacing: -0.5, italic: false, opacity: 1 });
    s.elements.push({ id: uid(), type: 'text', x: 60, y: 110, w: cw - 120, text: 'A simple 4-step process to get started.', fontSize: 20, fontWeight: 400, fontFamily: "'Inter', sans-serif", color: 'rgba(255,255,255,0.5)', bg: '', borderRadius: 0, padding: 0, align: 'left', lineHeight: 1.5, letterSpacing: 0, italic: false, opacity: 1 });
    const stepsData = [
      { num: '01', title: 'Define Your Goal', desc: 'Start by clearly stating what you want to achieve.' },
      { num: '02', title: 'Break It Down', desc: 'Split the goal into small, manageable tasks.' },
      { num: '03', title: 'Execute & Iterate', desc: 'Work through each task, reflecting after each step.' },
      { num: '04', title: 'Ship & Measure', desc: 'Deploy your solution and track the results.' },
    ];
    stepsData.forEach((step, i) => {
      const y = 180 + i * 130;
      s.elements.push({ id: uid(), type: 'container', x: 60, y, w: cw - 120, h: 110, bg: 'rgba(255,255,255,0.025)', borderColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderStyle: 'solid', borderRadius: 16, label: '', labelColor: '', opacity: 1 });
      s.elements.push({ id: uid(), type: 'text', x: 85, y: y + 18, w: 60, text: step.num, fontSize: 32, fontWeight: 800, fontFamily: "'Inter', sans-serif", color: '#5b8def', bg: '', borderRadius: 0, padding: 0, align: 'left', lineHeight: 1, letterSpacing: -1, italic: false, opacity: 0.6 });
      s.elements.push({ id: uid(), type: 'text', x: 155, y: y + 18, w: cw - 300, text: step.title, fontSize: 22, fontWeight: 700, fontFamily: "'Inter', sans-serif", color: '#ffffff', bg: '', borderRadius: 0, padding: 0, align: 'left', lineHeight: 1.3, letterSpacing: 0, italic: false, opacity: 1 });
      s.elements.push({ id: uid(), type: 'text', x: 155, y: y + 55, w: cw - 300, text: step.desc, fontSize: 16, fontWeight: 400, fontFamily: "'Inter', sans-serif", color: 'rgba(255,255,255,0.5)', bg: '', borderRadius: 0, padding: 0, align: 'left', lineHeight: 1.5, letterSpacing: 0, italic: false, opacity: 1 });
    });
    return s;
  },

  blank: (cw, ch) => makeSlide(cw, ch),
};

const TEMPLATE_LIST = [
  { id: 'cover', name: 'Cover', icon: '🎬', desc: 'Bold title with branding' },
  { id: 'titleContent', name: 'Title + Content', icon: '📄', desc: 'Title bar with body text' },
  { id: 'flowchart', name: 'Flowchart', icon: '🔀', desc: 'Full diagram with legend' },
  { id: 'comparison', name: 'Comparison', icon: '⚖️', desc: 'Stacked comparison rows' },
  { id: 'quote', name: 'Quote', icon: '💬', desc: 'Quote with attribution' },
  { id: 'steps', name: 'Steps', icon: '📋', desc: 'Numbered process steps' },
  { id: 'blank', name: 'Blank', icon: '📃', desc: 'Empty canvas' },
];

/* ═══════════════════════════════════════════════════════
   SLIDER SUB-COMPONENT
   ═══════════════════════════════════════════════════════ */
const SliderInput = ({ label, value, min, max, step = 1, onChange }) => (
  <div className="ss-slider-row">
    <label>{label}</label>
    <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} />
    <span className="ss-slider-val">{typeof value === 'number' ? (Number.isInteger(value) ? value : value.toFixed(2)) : value}</span>
  </div>
);

/* ═══════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════ */
const SlideStudio = () => {
  // ─── State ───
  const [sizeId, setSizeId] = useState('portrait');
  const size = SIZES.find(s => s.id === sizeId);
  const cw = size.w, ch = size.h;

  const [slides, setSlides] = useState(() => {
    const cover = TPL.cover(1080, 1350);
    const flow = TPL.flowchart(1080, 1350);
    const comp = TPL.comparison(1080, 1350);
    return [cover, flow, comp];
  });
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedElId, setSelectedElId] = useState(null);
  const [mode, setMode] = useState('select'); // select | connect | addText | addNode | addContainer
  const [connectFrom, setConnectFrom] = useState(null);
  const [editingTextId, setEditingTextId] = useState(null);
  const [showTemplates, setShowTemplates] = useState(false);
  const [canvasScale, setCanvasScale] = useState(0.45);
  const [enableGrid, setEnableGrid] = useState(false);
  const [enableSnap, setEnableSnap] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exportingAll, setExportingAll] = useState(false);
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  const canvasAreaRef = useRef(null);
  const canvasRef = useRef(null);
  const dragRef = useRef(null);
  const resizeRef = useRef(null);

  const slide = slides[activeIdx] || slides[0];
  const selectedEl = slide?.elements.find(e => e.id === selectedElId) || null;

  // ─── Font loading ───
  useEffect(() => {
    if (!document.getElementById('ss-fonts')) {
      const link = document.createElement('link');
      link.id = 'ss-fonts';
      link.rel = 'stylesheet';
      link.href = FONT_LINK;
      document.head.appendChild(link);
    }
  }, []);

  // ─── Canvas scaling ───
  useEffect(() => {
    const updateScale = () => {
      if (!canvasAreaRef.current) return;
      const rect = canvasAreaRef.current.getBoundingClientRect();
      const maxW = rect.width - 40;
      const maxH = rect.height - 40;
      const sc = Math.min(maxW / cw, maxH / ch, 0.75);
      setCanvasScale(Math.max(0.15, sc));
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, [cw, ch]);

  // ─── Helpers ───
  const pushUndo = useCallback(() => {
    setUndoStack(prev => [...prev.slice(-30), deepClone(slides)]);
    setRedoStack([]);
  }, [slides]);

  const undo = useCallback(() => {
    if (undoStack.length === 0) return;
    setRedoStack(prev => [...prev, deepClone(slides)]);
    const prev = undoStack[undoStack.length - 1];
    setUndoStack(s => s.slice(0, -1));
    setSlides(prev);
  }, [undoStack, slides]);

  const redo = useCallback(() => {
    if (redoStack.length === 0) return;
    setUndoStack(prev => [...prev, deepClone(slides)]);
    const next = redoStack[redoStack.length - 1];
    setRedoStack(s => s.slice(0, -1));
    setSlides(next);
  }, [redoStack, slides]);

  const updateSlide = useCallback((idx, updater) => {
    setSlides(prev => prev.map((s, i) => i === idx ? (typeof updater === 'function' ? updater(s) : { ...s, ...updater }) : s));
  }, []);

  const updateElement = useCallback((elId, props) => {
    updateSlide(activeIdx, s => ({
      ...s,
      elements: s.elements.map(e => e.id === elId ? { ...e, ...props } : e),
    }));
  }, [activeIdx, updateSlide]);

  const addElement = useCallback((el) => {
    pushUndo();
    updateSlide(activeIdx, s => ({ ...s, elements: [...s.elements, el] }));
    setSelectedElId(el.id);
  }, [activeIdx, updateSlide, pushUndo]);

  const deleteElement = useCallback((elId) => {
    pushUndo();
    updateSlide(activeIdx, s => ({
      ...s,
      elements: s.elements.filter(e => {
        if (e.id === elId) return false;
        if (e.type === 'arrow' && (e.fromId === elId || e.toId === elId)) return false;
        return true;
      }),
    }));
    setSelectedElId(null);
  }, [activeIdx, updateSlide, pushUndo]);

  const duplicateElement = useCallback((elId) => {
    const el = slide.elements.find(e => e.id === elId);
    if (!el || el.type === 'arrow') return;
    pushUndo();
    const newEl = { ...deepClone(el), id: uid(), x: (el.x || 0) + 20, y: (el.y || 0) + 20 };
    updateSlide(activeIdx, s => ({ ...s, elements: [...s.elements, newEl] }));
    setSelectedElId(newEl.id);
  }, [slide, activeIdx, updateSlide, pushUndo]);

  const moveElementOrder = useCallback((elId, direction) => {
    pushUndo();
    updateSlide(activeIdx, s => {
      const idx = s.elements.findIndex(e => e.id === elId);
      if (idx === -1) return s;
      const newEls = [...s.elements];
      const target = direction === 'up' ? idx + 1 : idx - 1;
      if (target < 0 || target >= newEls.length) return s;
      [newEls[idx], newEls[target]] = [newEls[target], newEls[idx]];
      return { ...s, elements: newEls };
    });
  }, [activeIdx, updateSlide, pushUndo]);

  // ─── Slide management ───
  const addSlide = useCallback((tplId) => {
    pushUndo();
    const factory = TPL[tplId] || TPL.blank;
    const newSlide = factory(cw, ch);
    setSlides(prev => {
      const next = [...prev];
      next.splice(activeIdx + 1, 0, newSlide);
      return next;
    });
    setActiveIdx(activeIdx + 1);
    setShowTemplates(false);
    setSelectedElId(null);
  }, [cw, ch, activeIdx, pushUndo]);

  const deleteSlide = useCallback((idx) => {
    if (slides.length <= 1) return;
    pushUndo();
    setSlides(prev => prev.filter((_, i) => i !== idx));
    setActiveIdx(Math.min(activeIdx, slides.length - 2));
    setSelectedElId(null);
  }, [slides.length, activeIdx, pushUndo]);

  const duplicateSlide = useCallback((idx) => {
    pushUndo();
    const cloned = deepClone(slides[idx]);
    cloned.id = uid();
    cloned.elements.forEach(e => { e.id = uid(); });
    // Fix arrow references (they point to old IDs)
    const oldToNew = {};
    slides[idx].elements.forEach((e, i) => { oldToNew[e.id] = cloned.elements[i].id; });
    cloned.elements.forEach(e => {
      if (e.type === 'arrow') {
        e.fromId = oldToNew[e.fromId] || e.fromId;
        e.toId = oldToNew[e.toId] || e.toId;
      }
    });
    setSlides(prev => {
      const next = [...prev];
      next.splice(idx + 1, 0, cloned);
      return next;
    });
    setActiveIdx(idx + 1);
  }, [slides, pushUndo]);

  const moveSlide = useCallback((idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= slides.length) return;
    pushUndo();
    setSlides(prev => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
    setActiveIdx(target);
  }, [slides.length, pushUndo]);

  // ─── Canvas mouse handlers (drag) ───
  const handleCanvasMouseDown = useCallback((e, elId) => {
    if (mode === 'connect') {
      const el = slide.elements.find(ee => ee.id === elId);
      if (!el || el.type !== 'node') return;
      if (!connectFrom) {
        setConnectFrom(elId);
        setSelectedElId(elId);
      } else if (connectFrom !== elId) {
        pushUndo();
        addElement({
          id: uid(), type: 'arrow', fromId: connectFrom, toId: elId,
          color: 'rgba(255,255,255,0.7)', width: 2, style: 'solid', label: '', bidirectional: false,
        });
        setConnectFrom(null);
      }
      return;
    }
    e.stopPropagation();
    setSelectedElId(elId);
    const el = slide.elements.find(ee => ee.id === elId);
    if (!el || el.type === 'arrow') return;
    pushUndo();
    dragRef.current = {
      id: elId,
      startX: e.clientX,
      startY: e.clientY,
      origX: el.x,
      origY: el.y,
    };
  }, [mode, connectFrom, slide, pushUndo, addElement]);

  const handleCanvasMouseMove = useCallback((e) => {
    if (dragRef.current) {
      const scale = canvasScale;
      const dx = (e.clientX - dragRef.current.startX) / scale;
      const dy = (e.clientY - dragRef.current.startY) / scale;
      let nx = dragRef.current.origX + dx;
      let ny = dragRef.current.origY + dy;
      if (enableSnap) { nx = snap(nx); ny = snap(ny); }
      updateElement(dragRef.current.id, { x: Math.round(nx), y: Math.round(ny) });
    }
    if (resizeRef.current) {
      const scale = canvasScale;
      const dx = (e.clientX - resizeRef.current.startX) / scale;
      const dy = (e.clientY - resizeRef.current.startY) / scale;
      const handles = resizeRef.current.handle;
      const el = resizeRef.current.orig;
      let nx = el.x, ny = el.y, nw = el.w, nh = el.h;
      if (handles.includes('e')) nw = Math.max(30, el.w + dx);
      if (handles.includes('s')) nh = Math.max(20, el.h + dy);
      if (handles.includes('w')) { nw = Math.max(30, el.w - dx); nx = el.x + dx; }
      if (handles.includes('n')) { nh = Math.max(20, el.h - dy); ny = el.y + dy; }
      if (enableSnap) { nw = snap(nw); nh = snap(nh); nx = snap(nx); ny = snap(ny); }
      updateElement(resizeRef.current.id, { x: Math.round(nx), y: Math.round(ny), w: Math.round(nw), h: Math.round(nh) });
    }
  }, [canvasScale, enableSnap, updateElement]);

  const handleCanvasMouseUp = useCallback(() => {
    dragRef.current = null;
    resizeRef.current = null;
  }, []);

  // ─── Resize handle ───
  const handleResizeStart = useCallback((e, elId, handle) => {
    e.stopPropagation();
    const el = slide.elements.find(ee => ee.id === elId);
    if (!el) return;
    pushUndo();
    resizeRef.current = {
      id: elId, handle, startX: e.clientX, startY: e.clientY,
      orig: { x: el.x, y: el.y, w: el.w, h: el.h },
    };
  }, [slide, pushUndo]);

  // ─── Canvas click to add ───
  const handleCanvasClick = useCallback((e) => {
    if (mode === 'select' || mode === 'connect') {
      if (e.target === e.currentTarget || e.target.classList.contains('ss-canvas-inner')) {
        setSelectedElId(null);
        setConnectFrom(null);
      }
      return;
    }
    // Adding new element at click position
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = snap((e.clientX - rect.left) / canvasScale);
    const y = snap((e.clientY - rect.top) / canvasScale);
    pushUndo();
    if (mode === 'addText') {
      addElement({
        id: uid(), type: 'text', x, y, w: 300,
        text: 'New text', fontSize: 24, fontWeight: 500,
        fontFamily: "'Inter', sans-serif", color: '#ffffff', bg: '', borderRadius: 0,
        padding: 0, align: 'left', lineHeight: 1.5, letterSpacing: 0, italic: false, opacity: 1,
      });
    } else if (mode === 'addNode') {
      addElement({
        id: uid(), type: 'node', x, y, w: 160, h: 50,
        shape: 'roundedRect', text: 'Node', bg: '#5b8def', color: '#ffffff',
        borderColor: '', borderWidth: 0, borderStyle: 'solid', fontSize: 15, fontWeight: 600, opacity: 1,
      });
    } else if (mode === 'addContainer') {
      addElement({
        id: uid(), type: 'container', x, y, w: 300, h: 200,
        bg: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1, borderStyle: 'solid', borderRadius: 16, label: 'Group', labelColor: 'rgba(255,255,255,0.4)', opacity: 1,
      });
    }
    setMode('select');
  }, [mode, canvasScale, pushUndo, addElement]);

  // ─── Keyboard shortcuts ───
  useEffect(() => {
    const handler = (e) => {
      if (editingTextId) return; // Don't intercept when editing text
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedElId) { e.preventDefault(); deleteElement(selectedElId); }
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
      if ((e.ctrlKey || e.metaKey) && e.key === 'y') { e.preventDefault(); redo(); }
      if ((e.ctrlKey || e.metaKey) && e.key === 'd') { e.preventDefault(); if (selectedElId) duplicateElement(selectedElId); }
      if (e.key === 'Escape') { setMode('select'); setConnectFrom(null); setSelectedElId(null); setEditingTextId(null); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [selectedElId, editingTextId, deleteElement, undo, redo, duplicateElement]);

  // ─── Global mouse up/move for dragging ───
  useEffect(() => {
    const move = (e) => handleCanvasMouseMove(e);
    const up = () => handleCanvasMouseUp();
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    return () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); };
  }, [handleCanvasMouseMove, handleCanvasMouseUp]);

  // ─── Export ───
  const exportSlide = useCallback(async (slideIdx) => {
    const slideData = slides[slideIdx];
    if (!slideData) return;
    // Temporarily render at full resolution
    const tempDiv = document.createElement('div');
    tempDiv.style.cssText = `position:fixed;left:-9999px;top:0;z-index:-1;`;
    document.body.appendChild(tempDiv);

    const container = document.createElement('div');
    container.style.cssText = `width:${cw}px;height:${ch}px;position:relative;overflow:hidden;`;
    const bg = slideData.background;
    if (bg.type === 'gradient') {
      container.style.background = `linear-gradient(${bg.angle}deg, ${bg.color1}, ${bg.color2})`;
    } else {
      container.style.background = bg.color1;
    }
    tempDiv.appendChild(container);

    // Render elements as HTML
    const els = slideData.elements;
    // First pass: non-arrow elements
    els.filter(e => e.type !== 'arrow').forEach(el => {
      const div = document.createElement('div');
      div.style.position = 'absolute';
      div.style.left = el.x + 'px';
      div.style.top = el.y + 'px';
      div.style.width = el.w + 'px';
      if (el.h) div.style.height = el.h + 'px';
      div.style.opacity = el.opacity ?? 1;

      if (el.type === 'text') {
        div.style.fontSize = el.fontSize + 'px';
        div.style.fontWeight = el.fontWeight;
        div.style.fontFamily = el.fontFamily || "'Inter', sans-serif";
        div.style.color = el.color;
        div.style.textAlign = el.align || 'left';
        div.style.lineHeight = el.lineHeight || 1.5;
        div.style.letterSpacing = (el.letterSpacing || 0) + 'px';
        if (el.italic) div.style.fontStyle = 'italic';
        if (el.bg) { div.style.background = el.bg; div.style.borderRadius = (el.borderRadius || 0) + 'px'; div.style.padding = (el.padding || 0) + 'px'; }
        div.style.whiteSpace = 'pre-wrap';
        div.style.wordWrap = 'break-word';
        div.textContent = el.text;
      } else if (el.type === 'node') {
        div.style.display = 'flex';
        div.style.alignItems = 'center';
        div.style.justifyContent = 'center';
        div.style.textAlign = 'center';
        div.style.fontSize = el.fontSize + 'px';
        div.style.fontWeight = el.fontWeight;
        div.style.fontFamily = "'Inter', sans-serif";
        div.style.color = el.color;
        div.style.background = el.bg;
        div.style.whiteSpace = 'pre-wrap';
        if (el.borderWidth) { div.style.border = `${el.borderWidth}px ${el.borderStyle || 'solid'} ${el.borderColor}`; }
        if (el.shape === 'roundedRect') div.style.borderRadius = '10px';
        else if (el.shape === 'pill') div.style.borderRadius = '999px';
        else if (el.shape === 'circle') div.style.borderRadius = '50%';
        else if (el.shape === 'diamond') { div.style.transform = 'rotate(45deg)'; div.style.borderRadius = '6px'; }
        div.textContent = el.shape === 'diamond' ? '' : el.text;
        if (el.shape === 'diamond') {
          const inner = document.createElement('div');
          inner.style.transform = 'rotate(-45deg)';
          inner.style.fontSize = el.fontSize + 'px';
          inner.style.fontWeight = el.fontWeight;
          inner.style.color = el.color;
          inner.style.textAlign = 'center';
          inner.style.lineHeight = '1.2';
          inner.textContent = el.text;
          div.textContent = '';
          div.appendChild(inner);
        }
      } else if (el.type === 'container') {
        if (el.bg) div.style.background = el.bg;
        if (el.borderWidth) div.style.border = `${el.borderWidth}px ${el.borderStyle || 'solid'} ${el.borderColor}`;
        div.style.borderRadius = (el.borderRadius || 0) + 'px';
        if (el.label) {
          const lab = document.createElement('div');
          lab.style.cssText = `position:absolute;top:-10px;left:16px;font-size:12px;font-weight:600;color:${el.labelColor || 'rgba(255,255,255,0.4)'};font-family:'Inter',sans-serif;letter-spacing:0.5px;background:${bg.type === 'gradient' ? bg.color2 : bg.color1};padding:0 8px;`;
          lab.textContent = el.label;
          div.appendChild(lab);
        }
      }
      container.appendChild(div);
    });

    // SVG arrows
    const arrowEls = els.filter(e => e.type === 'arrow');
    if (arrowEls.length > 0) {
      const svgNS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('width', cw);
      svg.setAttribute('height', ch);
      svg.style.cssText = 'position:absolute;top:0;left:0;pointer-events:none;';

      const defs = document.createElementNS(svgNS, 'defs');
      arrowEls.forEach(arrow => {
        const markerId = `mh-${arrow.id}`;
        const marker = document.createElementNS(svgNS, 'marker');
        marker.setAttribute('id', markerId);
        marker.setAttribute('markerWidth', '12');
        marker.setAttribute('markerHeight', '8');
        marker.setAttribute('refX', '11');
        marker.setAttribute('refY', '4');
        marker.setAttribute('orient', 'auto');
        const poly = document.createElementNS(svgNS, 'polygon');
        poly.setAttribute('points', '0 0, 12 4, 0 8');
        poly.setAttribute('fill', arrow.color);
        marker.appendChild(poly);
        defs.appendChild(marker);
        if (arrow.bidirectional) {
          const marker2 = document.createElementNS(svgNS, 'marker');
          marker2.setAttribute('id', markerId + '-start');
          marker2.setAttribute('markerWidth', '12');
          marker2.setAttribute('markerHeight', '8');
          marker2.setAttribute('refX', '1');
          marker2.setAttribute('refY', '4');
          marker2.setAttribute('orient', 'auto');
          const poly2 = document.createElementNS(svgNS, 'polygon');
          poly2.setAttribute('points', '12 0, 0 4, 12 8');
          poly2.setAttribute('fill', arrow.color);
          marker2.appendChild(poly2);
          defs.appendChild(marker2);
        }
      });
      svg.appendChild(defs);

      arrowEls.forEach(arrow => {
        const fromNode = els.find(e => e.id === arrow.fromId);
        const toNode = els.find(e => e.id === arrow.toId);
        if (!fromNode || !toNode) return;
        const { path: d, midX, midY } = buildArrowPath(fromNode, toNode);
        const markerId = `mh-${arrow.id}`;
        const p = document.createElementNS(svgNS, 'path');
        p.setAttribute('d', d);
        p.setAttribute('stroke', arrow.color);
        p.setAttribute('stroke-width', arrow.width);
        p.setAttribute('fill', 'none');
        p.setAttribute('marker-end', `url(#${markerId})`);
        if (arrow.bidirectional) p.setAttribute('marker-start', `url(#${markerId}-start)`);
        if (arrow.style === 'dashed') p.setAttribute('stroke-dasharray', '8,4');
        svg.appendChild(p);
        if (arrow.label) {
          const txt = document.createElementNS(svgNS, 'text');
          txt.setAttribute('x', midX);
          txt.setAttribute('y', midY - 8);
          txt.setAttribute('fill', arrow.color);
          txt.setAttribute('font-size', '13');
          txt.setAttribute('font-family', "'Inter', sans-serif");
          txt.setAttribute('font-weight', '600');
          txt.setAttribute('text-anchor', 'middle');
          txt.textContent = arrow.label;
          svg.appendChild(txt);
        }
      });
      container.appendChild(svg);
    }

    // noise overlay
    if (slideData.background.noise) {
      const noiseDiv = document.createElement('div');
      noiseDiv.style.cssText = `position:absolute;inset:0;opacity:0.06;pointer-events:none;background-image:${noisePattern};background-size:200px 200px;`;
      container.appendChild(noiseDiv);
    }

    await new Promise(r => setTimeout(r, 300));

    try {
      const canvas = await html2canvas(container, {
        width: cw, height: ch, scale: 2, useCORS: true, backgroundColor: null,
      });
      const a = document.createElement('a');
      a.download = `slide-${slideIdx + 1}.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
    } catch (err) {
      console.error('Export failed:', err);
    }
    document.body.removeChild(tempDiv);
  }, [slides, cw, ch]);

  const handleExportCurrent = async () => {
    setExporting(true);
    await exportSlide(activeIdx);
    setExporting(false);
  };

  const handleExportAll = async () => {
    setExportingAll(true);
    for (let i = 0; i < slides.length; i++) {
      await exportSlide(i);
      await new Promise(r => setTimeout(r, 200));
    }
    setExportingAll(false);
  };

  // ─── Background update ───
  const updateBg = (props) => {
    pushUndo();
    updateSlide(activeIdx, s => ({ ...s, background: { ...s.background, ...props } }));
  };

  /* ═══════════════════════════════════════════════════════
     RENDER
     ═══════════════════════════════════════════════════════ */
  const renderElement = (el) => {
    const isSelected = selectedElId === el.id;
    const isConnectHighlight = connectFrom === el.id;

    if (el.type === 'arrow') return null; // Rendered in SVG overlay

    const baseStyle = {
      position: 'absolute',
      left: el.x,
      top: el.y,
      width: el.w,
      height: el.h || 'auto',
      cursor: mode === 'connect' && el.type === 'node' ? 'crosshair' : 'move',
      opacity: el.opacity ?? 1,
      outline: isSelected ? '2px solid #5b8def' : isConnectHighlight ? '2px solid #81c784' : 'none',
      outlineOffset: 2,
      zIndex: isSelected ? 100 : undefined,
      userSelect: 'none',
    };

    if (el.type === 'text') {
      const isEditing = editingTextId === el.id;
      return (
        <div key={el.id} style={baseStyle}
          onMouseDown={e => handleCanvasMouseDown(e, el.id)}
          onDoubleClick={(e) => { e.stopPropagation(); setEditingTextId(el.id); }}
        >
          {isEditing ? (
            <textarea
              autoFocus
              value={el.text}
              onChange={e => updateElement(el.id, { text: e.target.value })}
              onBlur={() => setEditingTextId(null)}
              onKeyDown={e => { if (e.key === 'Escape') setEditingTextId(null); }}
              style={{
                width: '100%', minHeight: 50, background: 'rgba(91,141,239,0.1)',
                border: '1px solid #5b8def', borderRadius: 4, color: el.color,
                fontSize: el.fontSize, fontWeight: el.fontWeight,
                fontFamily: el.fontFamily || "'Inter', sans-serif",
                fontStyle: el.italic ? 'italic' : 'normal',
                textAlign: el.align || 'left', lineHeight: el.lineHeight || 1.5,
                letterSpacing: (el.letterSpacing || 0) + 'px',
                padding: (el.padding || 4) + 'px', resize: 'vertical', outline: 'none',
                whiteSpace: 'pre-wrap',
              }}
            />
          ) : (
            <div style={{
              fontSize: el.fontSize, fontWeight: el.fontWeight,
              fontFamily: el.fontFamily || "'Inter', sans-serif",
              color: el.color, textAlign: el.align || 'left',
              lineHeight: el.lineHeight || 1.5,
              letterSpacing: (el.letterSpacing || 0) + 'px',
              fontStyle: el.italic ? 'italic' : 'normal',
              background: el.bg || 'none',
              borderRadius: (el.borderRadius || 0) + 'px',
              padding: (el.padding || 0) + 'px',
              whiteSpace: 'pre-wrap', wordWrap: 'break-word',
              pointerEvents: 'auto',
            }}>
              {el.text}
            </div>
          )}
          {isSelected && !isEditing && el.type === 'text' && (
            <div className="ss-resize-handle ss-resize-e"
              onMouseDown={e => handleResizeStart(e, el.id, 'e')}
            />
          )}
        </div>
      );
    }

    if (el.type === 'node') {
      const shapeStyle = {
        ...baseStyle,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        textAlign: 'center', fontSize: el.fontSize, fontWeight: el.fontWeight,
        fontFamily: "'Inter', sans-serif", color: el.color, background: el.bg,
        whiteSpace: 'pre-wrap', overflow: 'hidden',
      };
      if (el.borderWidth) {
        shapeStyle.border = `${el.borderWidth}px ${el.borderStyle || 'solid'} ${el.borderColor}`;
      }
      if (el.shape === 'roundedRect') shapeStyle.borderRadius = 10;
      else if (el.shape === 'pill') shapeStyle.borderRadius = 999;
      else if (el.shape === 'circle') shapeStyle.borderRadius = '50%';
      else if (el.shape === 'diamond') {
        shapeStyle.transform = 'rotate(45deg)';
        shapeStyle.borderRadius = 6;
      }

      return (
        <div key={el.id} style={shapeStyle} onMouseDown={e => handleCanvasMouseDown(e, el.id)} onDoubleClick={e => { e.stopPropagation(); setEditingTextId(el.id); }}>
          {editingTextId === el.id ? (
            <input
              autoFocus type="text" value={el.text.replace(/\n/g, '|')}
              onChange={e => updateElement(el.id, { text: e.target.value.replace(/\|/g, '\n') })}
              onBlur={() => setEditingTextId(null)}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === 'Escape') setEditingTextId(null); }}
              style={{ width: '90%', background: 'transparent', border: 'none', color: el.color, fontSize: el.fontSize, fontWeight: el.fontWeight, textAlign: 'center', outline: 'none', transform: el.shape === 'diamond' ? 'rotate(-45deg)' : 'none' }}
            />
          ) : (
            <span style={{ transform: el.shape === 'diamond' ? 'rotate(-45deg)' : 'none', display: 'block', lineHeight: 1.2 }}>{el.text}</span>
          )}
          {isSelected && (
            <>
              <div className="ss-resize-handle ss-resize-se" onMouseDown={e => handleResizeStart(e, el.id, 'se')} />
              <div className="ss-resize-handle ss-resize-e" onMouseDown={e => handleResizeStart(e, el.id, 'e')} />
              <div className="ss-resize-handle ss-resize-s" onMouseDown={e => handleResizeStart(e, el.id, 's')} />
            </>
          )}
        </div>
      );
    }

    if (el.type === 'container') {
      const cStyle = { ...baseStyle, cursor: 'move', pointerEvents: 'auto' };
      if (el.bg) cStyle.background = el.bg;
      if (el.borderWidth) cStyle.border = `${el.borderWidth}px ${el.borderStyle || 'solid'} ${el.borderColor}`;
      cStyle.borderRadius = (el.borderRadius || 0) + 'px';

      return (
        <div key={el.id} style={cStyle} onMouseDown={e => handleCanvasMouseDown(e, el.id)}>
          {el.label && (
            <div style={{ position: 'absolute', top: -10, left: 16, fontSize: 12, fontWeight: 600, color: el.labelColor || 'rgba(255,255,255,0.4)', fontFamily: "'Inter', sans-serif", letterSpacing: 0.5, padding: '0 8px', background: slide.background.type === 'gradient' ? slide.background.color2 : slide.background.color1 }}>
              {editingTextId === el.id ? (
                <input autoFocus type="text" value={el.label} onChange={e => updateElement(el.id, { label: e.target.value })} onBlur={() => setEditingTextId(null)} onKeyDown={e => { if (e.key === 'Enter' || e.key === 'Escape') setEditingTextId(null); }} style={{ background: 'transparent', border: 'none', color: el.labelColor, fontSize: 12, fontWeight: 600, outline: 'none', width: 120 }} />
              ) : (
                <span onDoubleClick={e => { e.stopPropagation(); setEditingTextId(el.id); }}>{el.label}</span>
              )}
            </div>
          )}
          {isSelected && (
            <>
              <div className="ss-resize-handle ss-resize-se" onMouseDown={e => handleResizeStart(e, el.id, 'se')} />
              <div className="ss-resize-handle ss-resize-e" onMouseDown={e => handleResizeStart(e, el.id, 'e')} />
              <div className="ss-resize-handle ss-resize-s" onMouseDown={e => handleResizeStart(e, el.id, 's')} />
            </>
          )}
        </div>
      );
    }

    return null;
  };

  // ─── SVG arrow overlay ───
  const renderArrows = () => {
    const arrows = slide.elements.filter(e => e.type === 'arrow');
    if (arrows.length === 0) return null;

    return (
      <svg className="ss-arrow-svg" width={cw} height={ch} style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none', zIndex: 50 }}>
        <defs>
          {arrows.map(a => (
            <React.Fragment key={a.id}>
              <marker id={`mh-${a.id}`} markerWidth="12" markerHeight="8" refX="11" refY="4" orient="auto">
                <polygon points="0 0, 12 4, 0 8" fill={a.color} />
              </marker>
              {a.bidirectional && (
                <marker id={`mh-${a.id}-s`} markerWidth="12" markerHeight="8" refX="1" refY="4" orient="auto">
                  <polygon points="12 0, 0 4, 12 8" fill={a.color} />
                </marker>
              )}
            </React.Fragment>
          ))}
        </defs>
        {arrows.map(a => {
          const fromNode = slide.elements.find(e => e.id === a.fromId);
          const toNode = slide.elements.find(e => e.id === a.toId);
          if (!fromNode || !toNode) return null;
          let arrowInfo;
          try { arrowInfo = buildArrowPath(fromNode, toNode); } catch { return null; }
          const { path: d, midX, midY } = arrowInfo;
          const isSelected = selectedElId === a.id;
          return (
            <g key={a.id} style={{ pointerEvents: 'stroke', cursor: 'pointer' }} onClick={() => setSelectedElId(a.id)}>
              {/* Invisible wider path for easier clicking */}
              <path d={d} stroke="transparent" strokeWidth={12} fill="none" style={{ pointerEvents: 'stroke' }} />
              <path d={d} stroke={isSelected ? '#5b8def' : a.color} strokeWidth={a.width} fill="none"
                markerEnd={`url(#mh-${a.id})`} markerStart={a.bidirectional ? `url(#mh-${a.id}-s)` : undefined}
                strokeDasharray={a.style === 'dashed' ? '8,4' : 'none'}
              />
              {a.label && (
                <text x={midX} y={midY - 8} fill={a.color} fontSize={13} fontFamily="'Inter', sans-serif" fontWeight={600} textAnchor="middle">{a.label}</text>
              )}
            </g>
          );
        })}
      </svg>
    );
  };

  // ─── Property Panel ───
  const renderPropertyPanel = () => {
    if (!selectedEl) {
      // Show slide background properties
      const bg = slide.background;
      return (
        <div className="ss-props-section">
          <div className="ss-props-title">Slide Background</div>
          <div className="ss-prop-field">
            <label>Color 1</label>
            <div className="ss-color-input-row">
              <input type="color" value={bg.color1} onChange={e => updateBg({ color1: e.target.value })} />
              <input type="text" value={bg.color1} onChange={e => updateBg({ color1: e.target.value })} className="ss-text-input ss-sm" />
            </div>
          </div>
          <div className="ss-prop-field">
            <label>Color 2</label>
            <div className="ss-color-input-row">
              <input type="color" value={bg.color2} onChange={e => updateBg({ color2: e.target.value })} />
              <input type="text" value={bg.color2} onChange={e => updateBg({ color2: e.target.value })} className="ss-text-input ss-sm" />
            </div>
          </div>
          <SliderInput label="Angle" value={bg.angle} min={0} max={360} onChange={v => updateBg({ angle: v })} />
          <div className="ss-prop-field">
            <label className="ss-check-label">
              <input type="checkbox" checked={bg.noise} onChange={e => updateBg({ noise: e.target.checked })} />
              Film Grain
            </label>
          </div>
          <div className="ss-props-title" style={{ marginTop: 16 }}>Theme Presets</div>
          <div className="ss-theme-grid">
            {THEMES.map(t => (
              <button key={t.id} className="ss-theme-btn" onClick={() => updateBg({ color1: t.bg1, color2: t.bg2 })}
                style={{ background: `linear-gradient(135deg, ${t.bg1}, ${t.bg2})` }} title={t.name}>
                <span>{t.name}</span>
              </button>
            ))}
          </div>
        </div>
      );
    }

    const el = selectedEl;
    const updateSel = (props) => { pushUndo(); updateElement(el.id, props); };

    return (
      <div className="ss-props-section">
        <div className="ss-props-header">
          <span className="ss-props-title">{el.type === 'text' ? '📝 Text' : el.type === 'node' ? '🔷 Node' : el.type === 'container' ? '📦 Container' : '➡️ Arrow'}</span>
          <div className="ss-props-actions">
            <button title="Duplicate (Ctrl+D)" onClick={() => duplicateElement(el.id)}>⧉</button>
            <button title="Move Forward" onClick={() => moveElementOrder(el.id, 'up')}>↑</button>
            <button title="Move Back" onClick={() => moveElementOrder(el.id, 'down')}>↓</button>
            <button title="Delete" onClick={() => deleteElement(el.id)} className="ss-btn-danger">✕</button>
          </div>
        </div>

        {/* Position */}
        {el.type !== 'arrow' && (
          <div className="ss-prop-row">
            <div className="ss-prop-field ss-half">
              <label>X</label>
              <input type="number" value={el.x} onChange={e => updateSel({ x: Number(e.target.value) })} className="ss-text-input ss-sm" />
            </div>
            <div className="ss-prop-field ss-half">
              <label>Y</label>
              <input type="number" value={el.y} onChange={e => updateSel({ y: Number(e.target.value) })} className="ss-text-input ss-sm" />
            </div>
          </div>
        )}
        {(el.type !== 'arrow' && el.type !== 'text') && (
          <div className="ss-prop-row">
            <div className="ss-prop-field ss-half">
              <label>W</label>
              <input type="number" value={el.w} onChange={e => updateSel({ w: Number(e.target.value) })} className="ss-text-input ss-sm" />
            </div>
            <div className="ss-prop-field ss-half">
              <label>H</label>
              <input type="number" value={el.h} onChange={e => updateSel({ h: Number(e.target.value) })} className="ss-text-input ss-sm" />
            </div>
          </div>
        )}
        {el.type === 'text' && (
          <div className="ss-prop-field">
            <label>Width</label>
            <input type="number" value={el.w} onChange={e => updateSel({ w: Number(e.target.value) })} className="ss-text-input ss-sm" />
          </div>
        )}

        {/* TEXT PROPERTIES */}
        {el.type === 'text' && (<>
          <div className="ss-prop-field">
            <label>Content</label>
            <textarea value={el.text} onChange={e => updateSel({ text: e.target.value })} className="ss-textarea" rows={3} />
          </div>
          <SliderInput label="Font Size" value={el.fontSize} min={8} max={120} onChange={v => updateSel({ fontSize: v })} />
          <div className="ss-prop-field">
            <label>Weight</label>
            <select value={el.fontWeight} onChange={e => updateSel({ fontWeight: Number(e.target.value) })} className="ss-select">
              {[300, 400, 500, 600, 700, 800, 900].map(w => <option key={w} value={w}>{w}</option>)}
            </select>
          </div>
          <div className="ss-prop-field">
            <label>Font</label>
            <select value={el.fontFamily} onChange={e => updateSel({ fontFamily: e.target.value })} className="ss-select">
              {FONTS.map(f => <option key={f.id} value={f.family} style={{ fontFamily: f.family }}>{f.name}</option>)}
            </select>
          </div>
          <div className="ss-prop-field">
            <label>Color</label>
            <div className="ss-color-input-row">
              <input type="color" value={el.color.startsWith('rgba') ? '#ffffff' : el.color} onChange={e => updateSel({ color: e.target.value })} />
              <input type="text" value={el.color} onChange={e => updateSel({ color: e.target.value })} className="ss-text-input ss-sm" />
            </div>
          </div>
          <div className="ss-prop-field">
            <label>Align</label>
            <div className="ss-btn-group">
              {['left', 'center', 'right'].map(a => (
                <button key={a} className={el.align === a ? 'active' : ''} onClick={() => updateSel({ align: a })}>{a === 'left' ? '⬅' : a === 'center' ? '↔' : '➡'}</button>
              ))}
            </div>
          </div>
          <SliderInput label="Line Height" value={el.lineHeight || 1.5} min={0.8} max={3} step={0.05} onChange={v => updateSel({ lineHeight: v })} />
          <SliderInput label="Letter Spacing" value={el.letterSpacing || 0} min={-3} max={10} step={0.5} onChange={v => updateSel({ letterSpacing: v })} />
          <div className="ss-prop-field">
            <label className="ss-check-label"><input type="checkbox" checked={el.italic} onChange={e => updateSel({ italic: e.target.checked })} /> Italic</label>
          </div>
          <div className="ss-prop-field">
            <label>Background</label>
            <input type="text" value={el.bg || ''} onChange={e => updateSel({ bg: e.target.value })} className="ss-text-input" placeholder="e.g. rgba(255,255,255,0.05)" />
          </div>
          {el.bg && <SliderInput label="Border Radius" value={el.borderRadius || 0} min={0} max={32} onChange={v => updateSel({ borderRadius: v })} />}
          {el.bg && <SliderInput label="Padding" value={el.padding || 0} min={0} max={40} onChange={v => updateSel({ padding: v })} />}
          <SliderInput label="Opacity" value={el.opacity ?? 1} min={0} max={1} step={0.05} onChange={v => updateSel({ opacity: v })} />
        </>)}

        {/* NODE PROPERTIES */}
        {el.type === 'node' && (<>
          <div className="ss-prop-field">
            <label>Text</label>
            <input type="text" value={el.text} onChange={e => updateSel({ text: e.target.value })} className="ss-text-input" placeholder="Node label..." />
          </div>
          <div className="ss-prop-field">
            <label>Shape</label>
            <div className="ss-btn-group">
              {[['rect', '▬'], ['roundedRect', '▢'], ['diamond', '◇'], ['pill', '⬮'], ['circle', '●']].map(([s, icon]) => (
                <button key={s} className={el.shape === s ? 'active' : ''} onClick={() => updateSel({ shape: s })} title={s}>{icon}</button>
              ))}
            </div>
          </div>
          <div className="ss-prop-field">
            <label>Fill</label>
            <div className="ss-color-input-row">
              <input type="color" value={el.bg.startsWith('rgba') || el.bg === 'transparent' ? '#5b8def' : el.bg} onChange={e => updateSel({ bg: e.target.value })} />
              <input type="text" value={el.bg} onChange={e => updateSel({ bg: e.target.value })} className="ss-text-input ss-sm" />
            </div>
          </div>
          <div className="ss-prop-field">
            <label>Text Color</label>
            <div className="ss-color-input-row">
              <input type="color" value={el.color} onChange={e => updateSel({ color: e.target.value })} />
              <input type="text" value={el.color} onChange={e => updateSel({ color: e.target.value })} className="ss-text-input ss-sm" />
            </div>
          </div>
          <SliderInput label="Font Size" value={el.fontSize} min={8} max={40} onChange={v => updateSel({ fontSize: v })} />
          <div className="ss-prop-field">
            <label>Weight</label>
            <select value={el.fontWeight} onChange={e => updateSel({ fontWeight: Number(e.target.value) })} className="ss-select">
              {[400, 500, 600, 700, 800].map(w => <option key={w} value={w}>{w}</option>)}
            </select>
          </div>
          <div className="ss-prop-field">
            <label>Border</label>
            <div className="ss-color-input-row">
              <input type="color" value={el.borderColor || '#ffffff'} onChange={e => updateSel({ borderColor: e.target.value })} />
              <input type="number" value={el.borderWidth || 0} min={0} max={8} onChange={e => updateSel({ borderWidth: Number(e.target.value) })} className="ss-text-input ss-xs" />
              <select value={el.borderStyle || 'solid'} onChange={e => updateSel({ borderStyle: e.target.value })} className="ss-select ss-xs">
                <option value="solid">Solid</option>
                <option value="dashed">Dashed</option>
              </select>
            </div>
          </div>
          <SliderInput label="Opacity" value={el.opacity ?? 1} min={0} max={1} step={0.05} onChange={v => updateSel({ opacity: v })} />
          <div className="ss-props-title" style={{ marginTop: 8 }}>Quick Colors</div>
          <div className="ss-color-grid">
            {PALETTES[0].colors.map(c => (
              <button key={c} className="ss-color-swatch" style={{ background: c }}
                onClick={() => updateSel({ bg: c, color: c === '#f0f0f0' || c === '#f5d76e' || c === '#80cbc4' ? '#333' : '#fff' })}
              />
            ))}
          </div>
        </>)}

        {/* CONTAINER PROPERTIES */}
        {el.type === 'container' && (<>
          <div className="ss-prop-field">
            <label>Label</label>
            <input type="text" value={el.label || ''} onChange={e => updateSel({ label: e.target.value })} className="ss-text-input" />
          </div>
          <div className="ss-prop-field">
            <label>Label Color</label>
            <div className="ss-color-input-row">
              <input type="color" value={el.labelColor || '#888888'} onChange={e => updateSel({ labelColor: e.target.value })} />
              <input type="text" value={el.labelColor || ''} onChange={e => updateSel({ labelColor: e.target.value })} className="ss-text-input ss-sm" />
            </div>
          </div>
          <div className="ss-prop-field">
            <label>Background</label>
            <input type="text" value={el.bg || ''} onChange={e => updateSel({ bg: e.target.value })} className="ss-text-input" placeholder="rgba(255,255,255,0.03)" />
          </div>
          <div className="ss-prop-field">
            <label>Border Color</label>
            <div className="ss-color-input-row">
              <input type="color" value={el.borderColor || '#333333'} onChange={e => updateSel({ borderColor: e.target.value })} />
              <input type="text" value={el.borderColor || ''} onChange={e => updateSel({ borderColor: e.target.value })} className="ss-text-input ss-sm" />
            </div>
          </div>
          <div className="ss-prop-field">
            <label>Border</label>
            <div className="ss-color-input-row">
              <input type="number" value={el.borderWidth || 0} min={0} max={8} onChange={e => updateSel({ borderWidth: Number(e.target.value) })} className="ss-text-input ss-xs" />
              <select value={el.borderStyle || 'solid'} onChange={e => updateSel({ borderStyle: e.target.value })} className="ss-select ss-xs">
                <option value="solid">Solid</option>
                <option value="dashed">Dashed</option>
              </select>
            </div>
          </div>
          <SliderInput label="Radius" value={el.borderRadius || 0} min={0} max={40} onChange={v => updateSel({ borderRadius: v })} />
          <SliderInput label="Opacity" value={el.opacity ?? 1} min={0} max={1} step={0.05} onChange={v => updateSel({ opacity: v })} />
        </>)}

        {/* ARROW PROPERTIES */}
        {el.type === 'arrow' && (<>
          <div className="ss-prop-field">
            <label>Color</label>
            <div className="ss-color-input-row">
              <input type="color" value={el.color.startsWith('rgba') ? '#ffffff' : el.color} onChange={e => updateSel({ color: e.target.value })} />
              <input type="text" value={el.color} onChange={e => updateSel({ color: e.target.value })} className="ss-text-input ss-sm" />
            </div>
          </div>
          <SliderInput label="Width" value={el.width} min={1} max={6} onChange={v => updateSel({ width: v })} />
          <div className="ss-prop-field">
            <label>Style</label>
            <div className="ss-btn-group">
              <button className={el.style === 'solid' ? 'active' : ''} onClick={() => updateSel({ style: 'solid' })}>Solid</button>
              <button className={el.style === 'dashed' ? 'active' : ''} onClick={() => updateSel({ style: 'dashed' })}>Dashed</button>
            </div>
          </div>
          <div className="ss-prop-field">
            <label>Label</label>
            <input type="text" value={el.label} onChange={e => updateSel({ label: e.target.value })} className="ss-text-input" placeholder="e.g. YES, NO" />
          </div>
          <div className="ss-prop-field">
            <label className="ss-check-label"><input type="checkbox" checked={el.bidirectional} onChange={e => updateSel({ bidirectional: e.target.checked })} /> Bidirectional</label>
          </div>
        </>)}
      </div>
    );
  };

  // ─── Slide Thumbnail renderer ───
  const renderSlideThumbnail = (s, idx) => {
    const bg = s.background;
    const thumbScale = 0.08;
    return (
      <div key={s.id} className={`ss-slide-thumb ${idx === activeIdx ? 'active' : ''}`} onClick={() => { setActiveIdx(idx); setSelectedElId(null); }}>
        <div className="ss-thumb-num">{idx + 1}</div>
        <div className="ss-thumb-preview" style={{
          width: cw * thumbScale, height: ch * thumbScale,
          background: bg.type === 'gradient' ? `linear-gradient(${bg.angle}deg, ${bg.color1}, ${bg.color2})` : bg.color1,
        }}>
          {/* Mini element representations */}
          {s.elements.filter(e => e.type !== 'arrow').slice(0, 15).map(el => (
            <div key={el.id} style={{
              position: 'absolute',
              left: el.x * thumbScale,
              top: el.y * thumbScale,
              width: el.w * thumbScale,
              height: (el.h || 20) * thumbScale,
              background: el.type === 'node' ? el.bg : el.type === 'container' ? (el.borderColor || 'rgba(255,255,255,0.1)') : 'rgba(255,255,255,0.3)',
              borderRadius: el.type === 'node' && el.shape === 'diamond' ? 1 : 2,
              opacity: 0.6,
            }} />
          ))}
        </div>
        <div className="ss-thumb-actions">
          <button onClick={e => { e.stopPropagation(); duplicateSlide(idx); }} title="Duplicate">⧉</button>
          {slides.length > 1 && <button onClick={e => { e.stopPropagation(); deleteSlide(idx); }} title="Delete" className="ss-btn-danger">✕</button>}
        </div>
      </div>
    );
  };

  return (
    <ToolPage title="Slide Studio" description="Create professional carousel posts, flowcharts, and presentations — drag & drop editor with templates" icon="🎞️" color="#8b5cf6">
      <style>{CSS_STYLES}</style>
      <div className="ss-root" onMouseMove={handleCanvasMouseMove} onMouseUp={handleCanvasMouseUp}>
        {/* ═══ LEFT: Slide Panel ═══ */}
        <div className="ss-left-panel">
          <div className="ss-panel-header">
            <span>Slides ({slides.length})</span>
          </div>
          <div className="ss-slide-list">
            {slides.map((s, i) => renderSlideThumbnail(s, i))}
          </div>
          <button className="ss-add-slide-btn" onClick={() => setShowTemplates(!showTemplates)}>
            + Add Slide
          </button>
          {showTemplates && (
            <div className="ss-template-dropdown">
              {TEMPLATE_LIST.map(t => (
                <button key={t.id} className="ss-template-option" onClick={() => addSlide(t.id)}>
                  <span className="ss-tpl-icon">{t.icon}</span>
                  <div>
                    <div className="ss-tpl-name">{t.name}</div>
                    <div className="ss-tpl-desc">{t.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
          <div className="ss-slide-nav">
            <button disabled={activeIdx === 0} onClick={() => moveSlide(activeIdx, -1)}>▲</button>
            <button disabled={activeIdx === slides.length - 1} onClick={() => moveSlide(activeIdx, 1)}>▼</button>
          </div>
        </div>

        {/* ═══ CENTER: Canvas ═══ */}
        <div className="ss-center-panel">
          {/* Toolbar */}
          <div className="ss-toolbar">
            <div className="ss-toolbar-group">
              <button className={`ss-tool-btn ${mode === 'select' ? 'active' : ''}`} onClick={() => { setMode('select'); setConnectFrom(null); }} title="Select (V)">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 2l8 6-4 1-2 5L3 2z" fill="currentColor"/></svg>
              </button>
              <button className={`ss-tool-btn ${mode === 'addText' ? 'active' : ''}`} onClick={() => setMode('addText')} title="Add Text — click canvas to place">T</button>
              <button className={`ss-tool-btn ${mode === 'addNode' ? 'active' : ''}`} onClick={() => setMode('addNode')} title="Add Node — click canvas to place">◻</button>
              <button className={`ss-tool-btn ${mode === 'addContainer' ? 'active' : ''}`} onClick={() => setMode('addContainer')} title="Add Container — click canvas to place">▭</button>
              <button className={`ss-tool-btn ${mode === 'connect' ? 'active' : ''}`} onClick={() => { setMode(mode === 'connect' ? 'select' : 'connect'); setConnectFrom(null); }} title="Connect Nodes — click two nodes">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 8h12M10 4l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
            </div>
            <div className="ss-toolbar-sep" />
            <div className="ss-toolbar-group">
              <button className="ss-tool-btn" onClick={undo} disabled={undoStack.length === 0} title="Undo (Ctrl+Z)">↶</button>
              <button className="ss-tool-btn" onClick={redo} disabled={redoStack.length === 0} title="Redo (Ctrl+Y)">↷</button>
            </div>
            <div className="ss-toolbar-sep" />
            <div className="ss-toolbar-group">
              <button className={`ss-tool-btn ss-sm-btn ${enableGrid ? 'active' : ''}`} onClick={() => setEnableGrid(!enableGrid)} title="Toggle Grid">⊞</button>
              <button className={`ss-tool-btn ss-sm-btn ${enableSnap ? 'active' : ''}`} onClick={() => setEnableSnap(!enableSnap)} title="Snap to Grid">⊡</button>
            </div>
            <div className="ss-toolbar-sep" />
            <div className="ss-toolbar-group">
              <select className="ss-select ss-toolbar-select" value={sizeId} onChange={e => setSizeId(e.target.value)}>
                {SIZES.map(s => <option key={s.id} value={s.id}>{s.name} ({s.label})</option>)}
              </select>
            </div>
            <div style={{ flex: 1 }} />
            <div className="ss-toolbar-group">
              <button className="ss-tool-btn ss-export-btn" onClick={handleExportCurrent} disabled={exporting}>
                {exporting ? '⏳' : '📥'} Export Slide
              </button>
              <button className="ss-tool-btn ss-export-all-btn" onClick={handleExportAll} disabled={exportingAll}>
                {exportingAll ? '⏳' : '📦'} Export All
              </button>
            </div>
          </div>

          {/* Mode indicator */}
          {mode !== 'select' && (
            <div className="ss-mode-indicator">
              {mode === 'connect' ? (connectFrom ? '🔗 Click target node to connect' : '🔗 Click source node') :
                mode === 'addText' ? '📝 Click canvas to place text' :
                mode === 'addNode' ? '◻ Click canvas to place node' :
                '▭ Click canvas to place container'}
              <button onClick={() => { setMode('select'); setConnectFrom(null); }}>Cancel</button>
            </div>
          )}

          {/* Canvas */}
          <div className="ss-canvas-area" ref={canvasAreaRef}>
            <div className="ss-canvas-wrapper" style={{ width: cw * canvasScale, height: ch * canvasScale }}>
              <div ref={canvasRef} className="ss-canvas-inner" style={{
                width: cw, height: ch,
                transform: `scale(${canvasScale})`,
                transformOrigin: 'top left',
                background: slide.background.type === 'gradient'
                  ? `linear-gradient(${slide.background.angle}deg, ${slide.background.color1}, ${slide.background.color2})`
                  : slide.background.color1,
              }} onClick={handleCanvasClick}>
                {/* Grid overlay */}
                {enableGrid && (
                  <svg className="ss-grid-overlay" width={cw} height={ch} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.08 }}>
                    <defs>
                      <pattern id="ss-grid" width={GRID * 2} height={GRID * 2} patternUnits="userSpaceOnUse">
                        <path d={`M ${GRID * 2} 0 L 0 0 0 ${GRID * 2}`} fill="none" stroke="white" strokeWidth="0.5" />
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#ss-grid)" />
                  </svg>
                )}
                {/* Noise overlay */}
                {slide.background.noise && (
                  <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.06, backgroundImage: noisePattern, backgroundSize: '200px 200px' }} />
                )}
                {/* Elements */}
                {slide.elements.map(el => renderElement(el))}
                {/* Arrow SVG overlay */}
                {renderArrows()}
              </div>
            </div>
          </div>
        </div>

        {/* ═══ RIGHT: Property Panel ═══ */}
        <div className="ss-right-panel">
          <div className="ss-panel-header">
            <span>Properties</span>
          </div>
          <div className="ss-props-body">
            {renderPropertyPanel()}
          </div>
        </div>
      </div>
    </ToolPage>
  );
};

/* ═══════════════════════════════════════════════════════
   CSS
   ═══════════════════════════════════════════════════════ */
const CSS_STYLES = `
/* ─── ROOT LAYOUT ─── */
.ss-root {
  display: flex;
  height: calc(100vh - 200px);
  min-height: 600px;
  gap: 0;
  background: #0e0e12;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid rgba(255,255,255,0.06);
}

/* ─── LEFT PANEL (Slides) ─── */
.ss-left-panel {
  width: 140px;
  min-width: 140px;
  background: #111116;
  border-right: 1px solid rgba(255,255,255,0.06);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.ss-panel-header {
  padding: 12px 14px;
  font-size: 12px;
  font-weight: 700;
  color: rgba(255,255,255,0.5);
  text-transform: uppercase;
  letter-spacing: 0.8px;
  border-bottom: 1px solid rgba(255,255,255,0.04);
}
.ss-slide-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.ss-slide-thumb {
  position: relative;
  cursor: pointer;
  border-radius: 8px;
  overflow: hidden;
  border: 2px solid transparent;
  transition: border-color 0.15s;
}
.ss-slide-thumb:hover { border-color: rgba(91,141,239,0.3); }
.ss-slide-thumb.active { border-color: #5b8def; }
.ss-thumb-num {
  position: absolute;
  top: 2px;
  left: 4px;
  font-size: 9px;
  font-weight: 700;
  color: rgba(255,255,255,0.4);
  z-index: 2;
}
.ss-thumb-preview {
  position: relative;
  overflow: hidden;
  border-radius: 4px;
}
.ss-thumb-actions {
  display: flex;
  justify-content: center;
  gap: 4px;
  padding: 3px 0;
  background: rgba(0,0,0,0.3);
}
.ss-thumb-actions button {
  background: none;
  border: none;
  color: rgba(255,255,255,0.4);
  font-size: 11px;
  cursor: pointer;
  padding: 1px 4px;
  border-radius: 3px;
}
.ss-thumb-actions button:hover { color: #fff; background: rgba(255,255,255,0.1); }
.ss-thumb-actions .ss-btn-danger:hover { color: #ef4444; }
.ss-add-slide-btn {
  margin: 8px;
  padding: 8px;
  background: rgba(91,141,239,0.1);
  border: 1px dashed rgba(91,141,239,0.3);
  border-radius: 8px;
  color: #5b8def;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}
.ss-add-slide-btn:hover { background: rgba(91,141,239,0.2); }
.ss-template-dropdown {
  margin: 0 8px 8px;
  background: #1a1a22;
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 10px;
  overflow: hidden;
}
.ss-template-option {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 10px;
  background: none;
  border: none;
  border-bottom: 1px solid rgba(255,255,255,0.04);
  color: #fff;
  cursor: pointer;
  text-align: left;
  transition: background 0.1s;
}
.ss-template-option:hover { background: rgba(91,141,239,0.1); }
.ss-template-option:last-child { border-bottom: none; }
.ss-tpl-icon { font-size: 18px; }
.ss-tpl-name { font-size: 12px; font-weight: 600; }
.ss-tpl-desc { font-size: 10px; color: rgba(255,255,255,0.4); }
.ss-slide-nav {
  display: flex;
  gap: 4px;
  padding: 6px 8px;
  border-top: 1px solid rgba(255,255,255,0.04);
}
.ss-slide-nav button {
  flex: 1;
  padding: 4px;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.06);
  border-radius: 6px;
  color: rgba(255,255,255,0.5);
  font-size: 12px;
  cursor: pointer;
}
.ss-slide-nav button:hover:not(:disabled) { background: rgba(255,255,255,0.08); color: #fff; }
.ss-slide-nav button:disabled { opacity: 0.3; cursor: not-allowed; }

/* ─── CENTER PANEL (Canvas) ─── */
.ss-center-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #0a0a0e;
}
.ss-toolbar {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  background: #111116;
  border-bottom: 1px solid rgba(255,255,255,0.06);
  flex-wrap: wrap;
}
.ss-toolbar-group { display: flex; align-items: center; gap: 2px; }
.ss-toolbar-sep { width: 1px; height: 24px; background: rgba(255,255,255,0.08); margin: 0 4px; }
.ss-tool-btn {
  padding: 5px 8px;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.06);
  border-radius: 6px;
  color: rgba(255,255,255,0.65);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.12s;
  display: flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
}
.ss-tool-btn:hover { background: rgba(255,255,255,0.08); color: #fff; }
.ss-tool-btn.active { background: rgba(91,141,239,0.2); border-color: rgba(91,141,239,0.3); color: #5b8def; }
.ss-tool-btn:disabled { opacity: 0.3; cursor: not-allowed; }
.ss-sm-btn { font-size: 16px; padding: 3px 6px; }
.ss-export-btn, .ss-export-all-btn {
  background: rgba(91,141,239,0.15);
  border-color: rgba(91,141,239,0.2);
  color: #5b8def;
  font-weight: 600;
  font-size: 12px;
}
.ss-export-btn:hover, .ss-export-all-btn:hover { background: rgba(91,141,239,0.25); }
.ss-toolbar-select {
  font-size: 12px;
  padding: 4px 8px;
}
.ss-mode-indicator {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 16px;
  background: rgba(91,141,239,0.1);
  border-bottom: 1px solid rgba(91,141,239,0.2);
  font-size: 13px;
  color: #5b8def;
  font-weight: 500;
}
.ss-mode-indicator button {
  padding: 2px 10px;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 4px;
  color: rgba(255,255,255,0.6);
  font-size: 11px;
  cursor: pointer;
}
.ss-canvas-area {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: auto;
  padding: 20px;
  /* Checkered background */
  background-image:
    linear-gradient(45deg, rgba(255,255,255,0.02) 25%, transparent 25%),
    linear-gradient(-45deg, rgba(255,255,255,0.02) 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, rgba(255,255,255,0.02) 75%),
    linear-gradient(-45deg, transparent 75%, rgba(255,255,255,0.02) 75%);
  background-size: 20px 20px;
  background-position: 0 0, 0 10px, 10px -10px, -10px 0px;
}
.ss-canvas-wrapper {
  flex-shrink: 0;
  box-shadow: 0 8px 40px rgba(0,0,0,0.5);
  border-radius: 4px;
  overflow: hidden;
}
.ss-canvas-inner {
  position: relative;
  overflow: hidden;
  cursor: default;
}

/* ─── RIGHT PANEL (Properties) ─── */
.ss-right-panel {
  width: 265px;
  min-width: 265px;
  background: #111116;
  border-left: 1px solid rgba(255,255,255,0.06);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.ss-props-body {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
}
.ss-props-section { display: flex; flex-direction: column; gap: 8px; }
.ss-props-title {
  font-size: 11px;
  font-weight: 700;
  color: rgba(255,255,255,0.4);
  text-transform: uppercase;
  letter-spacing: 0.6px;
  padding: 4px 0;
}
.ss-props-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}
.ss-props-actions { display: flex; gap: 2px; }
.ss-props-actions button {
  padding: 2px 6px;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.06);
  border-radius: 4px;
  color: rgba(255,255,255,0.5);
  font-size: 12px;
  cursor: pointer;
}
.ss-props-actions button:hover { background: rgba(255,255,255,0.1); color: #fff; }
.ss-props-actions .ss-btn-danger:hover { color: #ef4444; }
.ss-prop-field {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.ss-prop-field label {
  font-size: 11px;
  font-weight: 600;
  color: rgba(255,255,255,0.45);
}
.ss-prop-row { display: flex; gap: 6px; }
.ss-half { flex: 1; }
.ss-text-input {
  width: 100%;
  padding: 5px 8px;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 6px;
  color: #fff;
  font-size: 12px;
  outline: none;
}
.ss-text-input:focus { border-color: rgba(91,141,239,0.4); }
.ss-text-input.ss-sm { padding: 4px 6px; font-size: 11px; }
.ss-text-input.ss-xs { width: 55px; padding: 3px 5px; font-size: 11px; }
.ss-textarea {
  width: 100%;
  padding: 6px 8px;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 6px;
  color: #fff;
  font-size: 12px;
  outline: none;
  resize: vertical;
  font-family: inherit;
}
.ss-textarea:focus { border-color: rgba(91,141,239,0.4); }
.ss-select {
  padding: 5px 8px;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 6px;
  color: #fff;
  font-size: 12px;
  outline: none;
}
.ss-select.ss-xs { padding: 3px 5px; font-size: 11px; }
.ss-color-input-row {
  display: flex;
  align-items: center;
  gap: 6px;
}
.ss-color-input-row input[type="color"] {
  width: 28px;
  height: 28px;
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 6px;
  padding: 0;
  cursor: pointer;
  background: none;
}
.ss-check-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: rgba(255,255,255,0.65);
  cursor: pointer;
}
.ss-check-label input[type="checkbox"] { accent-color: #5b8def; }
.ss-btn-group {
  display: flex;
  gap: 2px;
}
.ss-btn-group button {
  flex: 1;
  padding: 4px 8px;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.06);
  color: rgba(255,255,255,0.5);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.1s;
}
.ss-btn-group button:first-child { border-radius: 6px 0 0 6px; }
.ss-btn-group button:last-child { border-radius: 0 6px 6px 0; }
.ss-btn-group button.active { background: rgba(91,141,239,0.2); border-color: rgba(91,141,239,0.3); color: #5b8def; }
.ss-btn-group button:hover { background: rgba(255,255,255,0.08); }
.ss-color-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
}
.ss-color-swatch {
  width: 100%;
  aspect-ratio: 1;
  border-radius: 6px;
  border: 2px solid transparent;
  cursor: pointer;
  transition: all 0.1s;
}
.ss-color-swatch:hover { border-color: #fff; transform: scale(1.1); }
.ss-theme-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 4px;
}
.ss-theme-btn {
  padding: 10px 6px;
  border-radius: 8px;
  border: 1px solid rgba(255,255,255,0.08);
  cursor: pointer;
  transition: all 0.12s;
}
.ss-theme-btn span {
  font-size: 10px;
  font-weight: 600;
  color: rgba(255,255,255,0.7);
  text-shadow: 0 1px 3px rgba(0,0,0,0.5);
}
.ss-theme-btn:hover { border-color: rgba(91,141,239,0.4); transform: scale(1.02); }

/* ─── SLIDER ─── */
.ss-slider-row {
  display: flex;
  align-items: center;
  gap: 6px;
}
.ss-slider-row label {
  font-size: 11px;
  font-weight: 600;
  color: rgba(255,255,255,0.45);
  min-width: 70px;
  white-space: nowrap;
}
.ss-slider-row input[type="range"] {
  flex: 1;
  height: 4px;
  accent-color: #5b8def;
}
.ss-slider-val {
  font-size: 11px;
  color: rgba(255,255,255,0.5);
  min-width: 32px;
  text-align: right;
}

/* ─── RESIZE HANDLES ─── */
.ss-resize-handle {
  position: absolute;
  background: #5b8def;
  border: 1px solid #fff;
  border-radius: 2px;
  z-index: 200;
}
.ss-resize-se { right: -4px; bottom: -4px; width: 8px; height: 8px; cursor: se-resize; }
.ss-resize-e { right: -4px; top: 50%; transform: translateY(-50%); width: 6px; height: 16px; cursor: e-resize; }
.ss-resize-s { bottom: -4px; left: 50%; transform: translateX(-50%); width: 16px; height: 6px; cursor: s-resize; }

/* ─── SCROLLBAR ─── */
.ss-slide-list::-webkit-scrollbar, .ss-props-body::-webkit-scrollbar { width: 4px; }
.ss-slide-list::-webkit-scrollbar-track, .ss-props-body::-webkit-scrollbar-track { background: transparent; }
.ss-slide-list::-webkit-scrollbar-thumb, .ss-props-body::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }

/* ─── RESPONSIVE ─── */
@media (max-width: 900px) {
  .ss-left-panel { width: 80px; min-width: 80px; }
  .ss-right-panel { width: 220px; min-width: 220px; }
  .ss-tpl-desc { display: none; }
}
@media (max-width: 700px) {
  .ss-root { flex-direction: column; height: auto; }
  .ss-left-panel { width: 100%; min-width: 0; flex-direction: row; height: 80px; border-right: none; border-bottom: 1px solid rgba(255,255,255,0.06); }
  .ss-slide-list { flex-direction: row; overflow-x: auto; overflow-y: hidden; }
  .ss-right-panel { width: 100%; min-width: 0; max-height: 300px; border-left: none; border-top: 1px solid rgba(255,255,255,0.06); }
}
`;

export default SlideStudio;
