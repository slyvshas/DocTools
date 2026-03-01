import { useState, useRef, forwardRef, useCallback, useEffect, useMemo } from 'react';
import html2canvas from 'html2canvas';
import ToolPage from '../components/ToolPage';

// ============================================
// MASSIVE PRESETS & CONFIGURATIONS
// ============================================

const GRADIENT_PRESETS = [
  { id: 'aurora', name: 'Aurora', colors: ['#a855f7', '#06b6d4', '#22c55e'], angle: 135 },
  { id: 'sunset', name: 'Sunset', colors: ['#f97316', '#ec4899', '#8b5cf6'], angle: 120 },
  { id: 'ocean', name: 'Ocean', colors: ['#0ea5e9', '#6366f1', '#a855f7'], angle: 150 },
  { id: 'forest', name: 'Forest', colors: ['#22c55e', '#14b8a6', '#0ea5e9'], angle: 135 },
  { id: 'fire', name: 'Fire', colors: ['#ef4444', '#f97316', '#fbbf24'], angle: 120 },
  { id: 'neon', name: 'Neon', colors: ['#f0abfc', '#c084fc', '#818cf8'], angle: 90 },
  { id: 'mint', name: 'Mint', colors: ['#34d399', '#2dd4bf', '#67e8f9'], angle: 135 },
  { id: 'berry', name: 'Berry', colors: ['#f472b6', '#c084fc', '#818cf8'], angle: 150 },
  { id: 'gold', name: 'Gold', colors: ['#fbbf24', '#f59e0b', '#d97706'], angle: 135 },
  { id: 'cosmic', name: 'Cosmic', colors: ['#8b5cf6', '#ec4899', '#06b6d4'], angle: 180 },
  { id: 'emerald', name: 'Emerald', colors: ['#10b981', '#059669', '#047857'], angle: 135 },
  { id: 'rose', name: 'Rose', colors: ['#fb7185', '#f43f5e', '#e11d48'], angle: 120 },
  { id: 'sky', name: 'Sky', colors: ['#7dd3fc', '#38bdf8', '#0ea5e9'], angle: 180 },
  { id: 'lavender', name: 'Lavender', colors: ['#c4b5fd', '#a78bfa', '#8b5cf6'], angle: 135 },
  { id: 'peach', name: 'Peach', colors: ['#fcd34d', '#fbbf24', '#f97316'], angle: 150 },
  { id: 'arctic', name: 'Arctic', colors: ['#e0f2fe', '#7dd3fc', '#0ea5e9'], angle: 180 },
];

const BG_STYLES = [
  { id: 'dark-gradient', name: 'Dark Gradient', icon: '🌑' },
  { id: 'mesh-gradient', name: 'Mesh Gradient', icon: '🎨' },
  { id: 'gradient-glow', name: 'Gradient Glow', icon: '✨' },
  { id: 'abstract-blobs', name: 'Abstract Blobs', icon: '💫' },
  { id: 'noise-texture', name: 'Noise Texture', icon: '📺' },
  { id: 'glass-morph', name: 'Glassmorphism', icon: '🪟' },
  { id: 'duotone', name: 'Duotone', icon: '🎭' },
  { id: 'spotlight', name: 'Spotlight', icon: '🔦' },
  { id: 'aurora-bg', name: 'Aurora', icon: '🌌' },
  { id: 'waves-bg', name: 'Waves', icon: '🌊' },
  { id: 'geometric', name: 'Geometric', icon: '📐' },
  { id: 'particles-bg', name: 'Particles', icon: '✦' },
];

const BASE_COLORS = [
  { id: 'midnight', name: 'Midnight', color: '#0a0a0f', accent: '#1a1a2e' },
  { id: 'charcoal', name: 'Charcoal', color: '#121212', accent: '#1e1e1e' },
  { id: 'deep-blue', name: 'Deep Blue', color: '#0c1222', accent: '#162032' },
  { id: 'deep-purple', name: 'Deep Purple', color: '#120c1c', accent: '#1c1428' },
  { id: 'dark-teal', name: 'Dark Teal', color: '#0a1615', accent: '#122220' },
  { id: 'wine', name: 'Wine', color: '#1a0c14', accent: '#281420' },
  { id: 'slate', name: 'Slate', color: '#0f172a', accent: '#1e293b' },
  { id: 'obsidian', name: 'Obsidian', color: '#050505', accent: '#111111' },
  { id: 'navy', name: 'Navy', color: '#0a1628', accent: '#152238' },
  { id: 'forest-dark', name: 'Forest', color: '#0a1410', accent: '#142018' },
];

const FONT_PRESETS = [
  { id: 'inter', name: 'Inter', family: "'Inter', sans-serif", weight: 800 },
  { id: 'poppins', name: 'Poppins', family: "'Poppins', sans-serif", weight: 800 },
  { id: 'playfair', name: 'Playfair', family: "'Playfair Display', serif", weight: 700 },
  { id: 'space', name: 'Space Grotesk', family: "'Space Grotesk', sans-serif", weight: 700 },
  { id: 'outfit', name: 'Outfit', family: "'Outfit', sans-serif", weight: 800 },
  { id: 'dm-sans', name: 'DM Sans', family: "'DM Sans', sans-serif", weight: 700 },
  { id: 'montserrat', name: 'Montserrat', family: "'Montserrat', sans-serif", weight: 800 },
  { id: 'raleway', name: 'Raleway', family: "'Raleway', sans-serif", weight: 700 },
  { id: 'bebas', name: 'Bebas Neue', family: "'Bebas Neue', sans-serif", weight: 400 },
  { id: 'oswald', name: 'Oswald', family: "'Oswald', sans-serif", weight: 700 },
  { id: 'roboto', name: 'Roboto', family: "'Roboto', sans-serif", weight: 700 },
  { id: 'lato', name: 'Lato', family: "'Lato', sans-serif", weight: 900 },
];

const SHAPE_CONFIGS = [
  { id: 'dots-scatter', name: 'Scattered Dots', icon: '⚫' },
  { id: 'dots-grid', name: 'Dot Grid', icon: '⊡' },
  { id: 'circles', name: 'Circles', icon: '◎' },
  { id: 'lines', name: 'Lines', icon: '╱' },
  { id: 'waves', name: 'Waves', icon: '〰' },
  { id: 'particles', name: 'Particles', icon: '✦' },
  { id: 'bokeh', name: 'Bokeh', icon: '💠' },
  { id: 'stars', name: 'Stars', icon: '⭐' },
  { id: 'hexagons', name: 'Hexagons', icon: '⬡' },
  { id: 'triangles', name: 'Triangles', icon: '△' },
  { id: 'confetti', name: 'Confetti', icon: '🎊' },
  { id: 'none', name: 'None', icon: '∅' },
];

const EXPORT_SIZES = [
  { id: 'instagram', name: 'Instagram', width: 1080, height: 1350, label: '4:5' },
  { id: 'square', name: 'Square', width: 1080, height: 1080, label: '1:1' },
  { id: 'twitter', name: 'Twitter/X', width: 1200, height: 675, label: '16:9' },
  { id: 'story', name: 'Story', width: 1080, height: 1920, label: '9:16' },
  { id: 'linkedin', name: 'LinkedIn', width: 1200, height: 627, label: '1.91:1' },
  { id: 'pinterest', name: 'Pinterest', width: 1000, height: 1500, label: '2:3' },
  { id: 'youtube', name: 'YouTube', width: 1280, height: 720, label: '16:9 HD' },
  { id: 'facebook', name: 'Facebook', width: 1200, height: 630, label: '1.91:1' },
  { id: '4k', name: '4K', width: 3840, height: 2160, label: '4K UHD' },
  { id: 'a4', name: 'A4 Print', width: 2480, height: 3508, label: 'A4' },
];

const TEXT_EFFECTS = [
  { id: 'gradient', name: 'Gradient', icon: '🌈' },
  { id: 'glow', name: 'Glow', icon: '💡' },
  { id: 'outline', name: 'Outline', icon: '◻️' },
  { id: 'shadow', name: 'Shadow', icon: '🌑' },
  { id: 'neon', name: 'Neon', icon: '⚡' },
  { id: 'emboss', name: 'Emboss', icon: '🔳' },
  { id: 'retro', name: 'Retro', icon: '📼' },
  { id: 'glitch', name: 'Glitch', icon: '📺' },
  { id: '3d', name: '3D', icon: '🎲' },
  { id: 'chrome', name: 'Chrome', icon: '🪞' },
  { id: 'none', name: 'Plain', icon: '✓' },
];

// ============================================
// 30+ FILTER PRESETS (Snapseed/VSCO/Lightroom style)
// ============================================

const FILTER_PRESETS = [
  { id: 'none', name: 'None', icon: '○', adjustments: {} },
  // Classic
  { id: 'vintage', name: 'Vintage', icon: '📷', category: 'classic', adjustments: { brightness: -5, contrast: 10, saturation: -20, warmth: 15, grain: 25, vignette: 30, fade: 15 }},
  { id: 'noir', name: 'Noir', icon: '🎬', category: 'classic', adjustments: { brightness: -10, contrast: 30, saturation: -100, grain: 20, vignette: 40, shadows: -20 }},
  { id: 'sepia', name: 'Sepia', icon: '🟤', category: 'classic', adjustments: { saturation: -60, warmth: 40, contrast: 5, fade: 10, vignette: 20 }},
  { id: 'bw-high', name: 'B&W High', icon: '⬛', category: 'classic', adjustments: { saturation: -100, contrast: 50, clarity: 30, grain: 15 }},
  { id: 'bw-soft', name: 'B&W Soft', icon: '⬜', category: 'classic', adjustments: { saturation: -100, contrast: -10, brightness: 10, fade: 20 }},
  // Mood
  { id: 'dramatic', name: 'Dramatic', icon: '🎭', category: 'mood', adjustments: { brightness: -15, contrast: 40, saturation: 20, clarity: 30, vignette: 25, shadows: -30 }},
  { id: 'moody', name: 'Moody', icon: '🌙', category: 'mood', adjustments: { brightness: -20, contrast: 20, saturation: -15, highlights: -20, shadows: 10, vignette: 35, fade: 10 }},
  { id: 'dark', name: 'Dark', icon: '🖤', category: 'mood', adjustments: { brightness: -30, contrast: 25, saturation: -10, vignette: 45, shadows: -40 }},
  { id: 'mystery', name: 'Mystery', icon: '🔮', category: 'mood', adjustments: { brightness: -25, contrast: 15, saturation: -20, tint: 10, vignette: 50, glow: 15 }},
  // Cinema
  { id: 'cinema', name: 'Cinema', icon: '🎥', category: 'cinema', adjustments: { brightness: -5, contrast: 15, saturation: -10, warmth: -10, tint: 5, vignette: 20, grain: 10 }},
  { id: 'blockbuster', name: 'Blockbuster', icon: '🎞️', category: 'cinema', adjustments: { contrast: 20, saturation: 15, warmth: 5, tint: -5, vignette: 15, clarity: 20 }},
  { id: 'indie', name: 'Indie Film', icon: '🎬', category: 'cinema', adjustments: { brightness: 5, contrast: -5, saturation: -15, warmth: 10, grain: 35, fade: 20, vignette: 25 }},
  { id: 'scifi', name: 'Sci-Fi', icon: '🚀', category: 'cinema', adjustments: { brightness: -10, contrast: 30, saturation: -20, tint: -20, clarity: 25, glow: 20 }},
  // Vibrant
  { id: 'vibrant', name: 'Vibrant', icon: '🌈', category: 'vibrant', adjustments: { brightness: 5, contrast: 10, saturation: 35, clarity: 15, highlights: 10 }},
  { id: 'pop', name: 'Pop', icon: '💥', category: 'vibrant', adjustments: { contrast: 25, saturation: 40, clarity: 25, vibrance: 30 }},
  { id: 'punch', name: 'Punch', icon: '👊', category: 'vibrant', adjustments: { contrast: 35, saturation: 25, clarity: 40, shadows: 20, highlights: -10 }},
  { id: 'neon-filter', name: 'Neon', icon: '💜', category: 'vibrant', adjustments: { saturation: 50, contrast: 20, glow: 30, clarity: 20 }},
  // Soft
  { id: 'soft', name: 'Soft Glow', icon: '✨', category: 'soft', adjustments: { brightness: 10, contrast: -10, saturation: -5, blur: 8, glow: 20, highlights: 15 }},
  { id: 'dreamy', name: 'Dreamy', icon: '💭', category: 'soft', adjustments: { brightness: 15, contrast: -15, saturation: -10, blur: 15, glow: 35, fade: 15 }},
  { id: 'haze', name: 'Haze', icon: '🌫️', category: 'soft', adjustments: { brightness: 10, contrast: -20, fade: 35, glow: 25 }},
  { id: 'pastel', name: 'Pastel', icon: '🌸', category: 'soft', adjustments: { brightness: 15, saturation: -25, contrast: -10, fade: 20, highlights: 20 }},
  // Temperature
  { id: 'cold', name: 'Cold', icon: '❄️', category: 'temp', adjustments: { brightness: 5, contrast: 5, saturation: -10, warmth: -30, tint: -10, highlights: 10 }},
  { id: 'warm', name: 'Warm', icon: '🔥', category: 'temp', adjustments: { brightness: 5, contrast: 5, saturation: 10, warmth: 30, tint: 5, shadows: 10 }},
  { id: 'golden', name: 'Golden Hour', icon: '🌅', category: 'temp', adjustments: { brightness: 10, warmth: 40, saturation: 15, contrast: 5, highlights: 15, glow: 10 }},
  { id: 'arctic', name: 'Arctic', icon: '🧊', category: 'temp', adjustments: { brightness: 10, warmth: -50, saturation: -20, contrast: 10, clarity: 15 }},
  // Retro
  { id: 'retro', name: 'Retro', icon: '📼', category: 'retro', adjustments: { brightness: 5, contrast: -5, saturation: -25, warmth: 20, grain: 40, fade: 25, vignette: 20 }},
  { id: '70s', name: '70s', icon: '🕺', category: 'retro', adjustments: { warmth: 30, saturation: -15, contrast: -10, grain: 30, fade: 30, vignette: 25 }},
  { id: '80s', name: '80s', icon: '🎸', category: 'retro', adjustments: { saturation: 20, contrast: 15, tint: 15, grain: 20, chromatic: 20 }},
  { id: 'polaroid', name: 'Polaroid', icon: '📸', category: 'retro', adjustments: { brightness: 5, contrast: -5, saturation: -15, warmth: 10, fade: 25, vignette: 15 }},
  // Pro
  { id: 'hdr', name: 'HDR', icon: '📸', category: 'pro', adjustments: { brightness: 0, contrast: 25, saturation: 15, clarity: 40, highlights: -20, shadows: 30 }},
  { id: 'clarity', name: 'Clarity+', icon: '💎', category: 'pro', adjustments: { clarity: 50, contrast: 10, sharpen: 20 }},
  { id: 'portrait', name: 'Portrait', icon: '👤', category: 'pro', adjustments: { brightness: 5, contrast: 5, saturation: -5, blur: 5, glow: 10, highlights: 10 }},
  { id: 'landscape', name: 'Landscape', icon: '🏔️', category: 'pro', adjustments: { contrast: 15, saturation: 20, clarity: 30, highlights: -15, shadows: 20, vignette: 10 }},
];

// Default adjustment values
const DEFAULT_ADJUSTMENTS = {
  // Basic
  brightness: 0, contrast: 0, saturation: 0, exposure: 0,
  // Color
  warmth: 0, tint: 0, vibrance: 0,
  // Tone
  highlights: 0, shadows: 0, whites: 0, blacks: 0,
  // Detail
  clarity: 0, sharpen: 0, denoise: 0,
  // Effects
  grain: 0, grainSize: 50, vignette: 0, vignetteSize: 50, vignetteFeather: 50,
  blur: 0, glow: 0, fade: 0, chromatic: 0,
  // Split Toning
  highlightHue: 0, highlightSat: 0, shadowHue: 0, shadowSat: 0,
  // Color Overlay
  colorOverlay: '', colorOverlayOpacity: 0, colorBlendMode: 'overlay',
  // Lens
  lensFlare: 0, lensFlareX: 50, lensFlareY: 30,
  // Film
  dustScratches: 0, filmBurn: 0, lightLeak: 0, lightLeakColor: '#ff6b00',
};

// Blend modes for color overlay
const BLEND_MODES = [
  { id: 'overlay', name: 'Overlay' },
  { id: 'multiply', name: 'Multiply' },
  { id: 'screen', name: 'Screen' },
  { id: 'soft-light', name: 'Soft Light' },
  { id: 'hard-light', name: 'Hard Light' },
  { id: 'color', name: 'Color' },
  { id: 'hue', name: 'Hue' },
  { id: 'saturation', name: 'Saturation' },
  { id: 'luminosity', name: 'Luminosity' },
  { id: 'difference', name: 'Difference' },
  { id: 'exclusion', name: 'Exclusion' },
];

// Text alignment options
const TEXT_ALIGNS = [
  { id: 'left', icon: '⬅️' },
  { id: 'center', icon: '↔️' },
  { id: 'right', icon: '➡️' },
];

// ============================================
// BACKGROUND RENDERERS
// ============================================

const DarkGradientBg = ({ baseColor, gradient, intensity }) => {
  const base = BASE_COLORS.find(b => b.id === baseColor) || BASE_COLORS[0];
  const grad = GRADIENT_PRESETS.find(g => g.id === gradient) || GRADIENT_PRESETS[0];
  return (
    <div style={{
      position: 'absolute', inset: 0,
      background: `
        radial-gradient(ellipse 80% 50% at 50% -20%, ${grad.colors[0]}${Math.round(intensity * 0.5).toString(16).padStart(2, '0')}, transparent),
        radial-gradient(ellipse 60% 40% at 80% 100%, ${grad.colors[1]}${Math.round(intensity * 0.4).toString(16).padStart(2, '0')}, transparent),
        radial-gradient(ellipse 50% 30% at 10% 80%, ${grad.colors[2] || grad.colors[0]}${Math.round(intensity * 0.3).toString(16).padStart(2, '0')}, transparent),
        linear-gradient(180deg, ${base.accent} 0%, ${base.color} 100%)
      `,
    }} />
  );
};

const MeshGradientBg = ({ baseColor, gradient, intensity, seed }) => {
  const base = BASE_COLORS.find(b => b.id === baseColor) || BASE_COLORS[0];
  const grad = GRADIENT_PRESETS.find(g => g.id === gradient) || GRADIENT_PRESETS[0];
  const random = (i) => ((seed * (i + 1) * 9301 + 49297) % 233280) / 233280;
  const blobs = grad.colors.map((color, i) => ({
    color, x: 20 + random(i * 3) * 60, y: 20 + random(i * 3 + 1) * 60, size: 40 + random(i * 3 + 2) * 40,
  }));
  return (
    <div style={{ position: 'absolute', inset: 0, background: base.color, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: '-50%', filter: 'blur(80px)' }}>
        {blobs.map((blob, i) => (
          <div key={i} style={{
            position: 'absolute', left: `${blob.x}%`, top: `${blob.y}%`,
            width: `${blob.size}%`, height: `${blob.size}%`, borderRadius: '50%',
            background: blob.color, opacity: intensity / 255, transform: 'translate(-50%, -50%)',
          }} />
        ))}
      </div>
    </div>
  );
};

const GradientGlowBg = ({ baseColor, gradient, intensity }) => {
  const base = BASE_COLORS.find(b => b.id === baseColor) || BASE_COLORS[0];
  const grad = GRADIENT_PRESETS.find(g => g.id === gradient) || GRADIENT_PRESETS[0];
  return (
    <div style={{ position: 'absolute', inset: 0, background: base.color }}>
      <div style={{
        position: 'absolute', top: '50%', left: '50%', width: '120%', height: '120%',
        transform: 'translate(-50%, -50%)',
        background: `conic-gradient(from 180deg at 50% 50%, ${grad.colors.join(', ')}, ${grad.colors[0]})`,
        filter: 'blur(100px)', opacity: intensity / 255 * 0.6,
      }} />
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at center, transparent 0%, ${base.color} 70%)` }} />
    </div>
  );
};

const AbstractBlobsBg = ({ baseColor, gradient, intensity, seed }) => {
  const base = BASE_COLORS.find(b => b.id === baseColor) || BASE_COLORS[0];
  const grad = GRADIENT_PRESETS.find(g => g.id === gradient) || GRADIENT_PRESETS[0];
  const random = (i) => ((seed * (i + 1) * 9301 + 49297) % 233280) / 233280;
  return (
    <div style={{ position: 'absolute', inset: 0, background: base.color, overflow: 'hidden' }}>
      {[0, 1, 2, 3, 4].map(i => (
        <div key={i} style={{
          position: 'absolute', left: `${random(i * 4) * 100}%`, top: `${random(i * 4 + 1) * 100}%`,
          width: `${30 + random(i * 4 + 2) * 40}%`, height: `${30 + random(i * 4 + 3) * 40}%`,
          background: `radial-gradient(ellipse at center, ${grad.colors[i % grad.colors.length]}${Math.round(intensity * 0.7).toString(16).padStart(2, '0')}, transparent 70%)`,
          transform: 'translate(-50%, -50%)',
          borderRadius: `${30 + random(i * 4) * 40}% ${60 - random(i * 4 + 1) * 30}% ${40 + random(i * 4 + 2) * 30}% ${50 - random(i * 4 + 3) * 20}%`,
        }} />
      ))}
    </div>
  );
};

const NoiseTextureBg = ({ baseColor, gradient, intensity, noiseOpacity }) => {
  const base = BASE_COLORS.find(b => b.id === baseColor) || BASE_COLORS[0];
  const grad = GRADIENT_PRESETS.find(g => g.id === gradient) || GRADIENT_PRESETS[0];
  return (
    <div style={{ position: 'absolute', inset: 0, background: base.color }}>
      <div style={{
        position: 'absolute', inset: 0,
        background: `linear-gradient(${grad.angle}deg, ${grad.colors[0]}${Math.round(intensity * 0.4).toString(16).padStart(2, '0')}, ${grad.colors[1]}${Math.round(intensity * 0.3).toString(16).padStart(2, '0')}, transparent)`,
      }} />
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        opacity: noiseOpacity, mixBlendMode: 'overlay',
      }} />
    </div>
  );
};

const GlassmorphismBg = ({ baseColor, gradient, intensity }) => {
  const base = BASE_COLORS.find(b => b.id === baseColor) || BASE_COLORS[0];
  const grad = GRADIENT_PRESETS.find(g => g.id === gradient) || GRADIENT_PRESETS[0];
  return (
    <div style={{ position: 'absolute', inset: 0, background: base.color, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: '-20%', left: '-10%', width: '60%', height: '60%', background: grad.colors[0], filter: 'blur(80px)', opacity: intensity / 255 * 0.6, borderRadius: '50%' }} />
      <div style={{ position: 'absolute', bottom: '-20%', right: '-10%', width: '50%', height: '50%', background: grad.colors[1], filter: 'blur(80px)', opacity: intensity / 255 * 0.5, borderRadius: '50%' }} />
      <div style={{ position: 'absolute', inset: '10%', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(40px)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.08)' }} />
    </div>
  );
};

const DuotoneBg = ({ baseColor, gradient, intensity }) => {
  const base = BASE_COLORS.find(b => b.id === baseColor) || BASE_COLORS[0];
  const grad = GRADIENT_PRESETS.find(g => g.id === gradient) || GRADIENT_PRESETS[0];
  return (
    <div style={{ position: 'absolute', inset: 0, background: base.color }}>
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(135deg, ${grad.colors[0]} 0%, ${base.color} 50%, ${grad.colors[1]} 100%)`, opacity: intensity / 255 }} />
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 30% 20%, ${grad.colors[0]}40, transparent 50%)` }} />
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 70% 80%, ${grad.colors[1]}40, transparent 50%)` }} />
    </div>
  );
};

const SpotlightBg = ({ baseColor, gradient, intensity, seed }) => {
  const base = BASE_COLORS.find(b => b.id === baseColor) || BASE_COLORS[0];
  const grad = GRADIENT_PRESETS.find(g => g.id === gradient) || GRADIENT_PRESETS[0];
  const random = (i) => ((seed * (i + 1) * 9301 + 49297) % 233280) / 233280;
  return (
    <div style={{ position: 'absolute', inset: 0, background: base.color }}>
      <div style={{
        position: 'absolute', left: `${30 + random(1) * 40}%`, top: `${20 + random(2) * 30}%`, width: '80%', height: '80%',
        background: `radial-gradient(ellipse at center, ${grad.colors[0]}${Math.round(intensity * 0.6).toString(16).padStart(2, '0')}, transparent 60%)`,
        transform: 'translate(-50%, -50%)',
      }} />
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 100% 100% at 50% 120%, ${grad.colors[1]}30, transparent 50%)` }} />
    </div>
  );
};

const AuroraBg = ({ baseColor, gradient, intensity, seed }) => {
  const base = BASE_COLORS.find(b => b.id === baseColor) || BASE_COLORS[0];
  const grad = GRADIENT_PRESETS.find(g => g.id === gradient) || GRADIENT_PRESETS[0];
  const random = (i) => ((seed * (i + 1) * 9301 + 49297) % 233280) / 233280;
  return (
    <div style={{ position: 'absolute', inset: 0, background: base.color, overflow: 'hidden' }}>
      {[0, 1, 2, 3].map(i => (
        <div key={i} style={{
          position: 'absolute', top: `${-20 + random(i * 2) * 40}%`, left: `${random(i * 2 + 1) * 100}%`,
          width: '100%', height: '60%',
          background: `linear-gradient(180deg, ${grad.colors[i % grad.colors.length]}00, ${grad.colors[i % grad.colors.length]}${Math.round(intensity * 0.4).toString(16).padStart(2, '0')}, ${grad.colors[i % grad.colors.length]}00)`,
          filter: `blur(${40 + random(i) * 40}px)`, transform: `skewX(${-20 + random(i) * 40}deg) translateX(-50%)`,
        }} />
      ))}
    </div>
  );
};

const WavesBg = ({ baseColor, gradient, intensity, seed }) => {
  const base = BASE_COLORS.find(b => b.id === baseColor) || BASE_COLORS[0];
  const grad = GRADIENT_PRESETS.find(g => g.id === gradient) || GRADIENT_PRESETS[0];
  return (
    <div style={{ position: 'absolute', inset: 0, background: base.color }}>
      <svg style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', height: '60%' }} viewBox="0 0 100 100" preserveAspectRatio="none">
        {[0, 1, 2].map(i => (
          <path key={i} d={`M0,${60 + i * 15} Q25,${50 + i * 15 + (seed % 10)} 50,${60 + i * 15} T100,${60 + i * 15} L100,100 L0,100 Z`}
            fill={grad.colors[i % grad.colors.length]} opacity={intensity / 255 * (0.3 + i * 0.15)} />
        ))}
      </svg>
    </div>
  );
};

const GeometricBg = ({ baseColor, gradient, intensity, seed }) => {
  const base = BASE_COLORS.find(b => b.id === baseColor) || BASE_COLORS[0];
  const grad = GRADIENT_PRESETS.find(g => g.id === gradient) || GRADIENT_PRESETS[0];
  const random = (i) => ((seed * (i + 1) * 9301 + 49297) % 233280) / 233280;
  return (
    <div style={{ position: 'absolute', inset: 0, background: base.color, overflow: 'hidden' }}>
      {Array.from({ length: 12 }, (_, i) => (
        <div key={i} style={{
          position: 'absolute', left: `${random(i * 4) * 100}%`, top: `${random(i * 4 + 1) * 100}%`,
          width: `${20 + random(i * 4 + 2) * 30}%`, height: `${20 + random(i * 4 + 2) * 30}%`,
          background: grad.colors[i % grad.colors.length],
          opacity: intensity / 255 * (0.05 + random(i * 4 + 3) * 0.15),
          transform: `translate(-50%, -50%) rotate(${random(i) * 360}deg)`,
          clipPath: i % 3 === 0 ? 'polygon(50% 0%, 100% 100%, 0% 100%)' : i % 3 === 1 ? 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)' : 'none',
          borderRadius: i % 3 === 2 ? '10%' : '0',
        }} />
      ))}
    </div>
  );
};

const ParticlesBg = ({ baseColor, gradient, intensity, seed }) => {
  const base = BASE_COLORS.find(b => b.id === baseColor) || BASE_COLORS[0];
  const grad = GRADIENT_PRESETS.find(g => g.id === gradient) || GRADIENT_PRESETS[0];
  const random = (i) => ((seed * (i + 1) * 9301 + 49297) % 233280) / 233280;
  return (
    <div style={{ position: 'absolute', inset: 0, background: base.color }}>
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at center, ${grad.colors[0]}20, transparent 70%)` }} />
      {Array.from({ length: 50 }, (_, i) => (
        <div key={i} style={{
          position: 'absolute', left: `${random(i * 2) * 100}%`, top: `${random(i * 2 + 1) * 100}%`,
          width: `${2 + random(i * 2 + 2) * 6}px`, height: `${2 + random(i * 2 + 2) * 6}px`,
          background: grad.colors[i % grad.colors.length], borderRadius: '50%',
          opacity: intensity / 255 * (0.2 + random(i * 2 + 3) * 0.6),
          boxShadow: `0 0 ${4 + random(i) * 8}px ${grad.colors[i % grad.colors.length]}`,
        }} />
      ))}
    </div>
  );
};

const BackgroundRenderer = ({ style, baseColor, gradient, intensity, seed, noiseOpacity }) => {
  const props = { baseColor, gradient, intensity, seed, noiseOpacity };
  switch (style) {
    case 'mesh-gradient': return <MeshGradientBg {...props} />;
    case 'gradient-glow': return <GradientGlowBg {...props} />;
    case 'abstract-blobs': return <AbstractBlobsBg {...props} />;
    case 'noise-texture': return <NoiseTextureBg {...props} />;
    case 'glass-morph': return <GlassmorphismBg {...props} />;
    case 'duotone': return <DuotoneBg {...props} />;
    case 'spotlight': return <SpotlightBg {...props} />;
    case 'aurora-bg': return <AuroraBg {...props} />;
    case 'waves-bg': return <WavesBg {...props} />;
    case 'geometric': return <GeometricBg {...props} />;
    case 'particles-bg': return <ParticlesBg {...props} />;
    default: return <DarkGradientBg {...props} />;
  }
};

// ============================================
// DECORATIVE SHAPES (Extended)
// ============================================

const ShapesRenderer = ({ config, gradient, seed, opacity }) => {
  const grad = GRADIENT_PRESETS.find(g => g.id === gradient) || GRADIENT_PRESETS[0];
  const random = (i) => ((seed * (i + 1) * 9301 + 49297) % 233280) / 233280;
  if (config === 'none') return null;

  const shapes = {
    'dots-scatter': Array.from({ length: 30 }, (_, i) => (
      <circle key={i} cx={`${random(i * 2) * 100}%`} cy={`${random(i * 2 + 1) * 100}%`} r={2 + random(i * 2 + 2) * 6}
        fill={grad.colors[i % grad.colors.length]} opacity={0.3 + random(i) * 0.5} />
    )),
    'dots-grid': Array.from({ length: 64 }, (_, i) => (
      <circle key={i} cx={`${(i % 8) * 14 + 4}%`} cy={`${Math.floor(i / 8) * 14 + 4}%`} r={3}
        fill={grad.colors[i % grad.colors.length]} opacity={0.2 + random(i) * 0.3} />
    )),
    'circles': [0, 1, 2, 3].map(i => (
      <circle key={i} cx={`${20 + random(i) * 60}%`} cy={`${20 + random(i + 3) * 60}%`} r={30 + random(i + 6) * 50}
        fill="none" stroke={grad.colors[i % grad.colors.length]} strokeWidth={1} opacity={0.2 + random(i) * 0.3} />
    )),
    'lines': Array.from({ length: 10 }, (_, i) => (
      <line key={i} x1={`${random(i * 4) * 100}%`} y1={`${random(i * 4 + 1) * 100}%`}
        x2={`${random(i * 4 + 2) * 100}%`} y2={`${random(i * 4 + 3) * 100}%`}
        stroke={grad.colors[i % grad.colors.length]} strokeWidth={1} opacity={0.15 + random(i) * 0.25} />
    )),
    'waves': [0, 1, 2].map(i => {
      const y = 30 + i * 25; const amp = 10 + random(i) * 20;
      return <path key={i} d={`M0,${y} Q25,${y - amp} 50,${y} T100,${y}`} fill="none"
        stroke={grad.colors[i % grad.colors.length]} strokeWidth={1.5} opacity={0.2 + random(i) * 0.3} vectorEffect="non-scaling-stroke" />;
    }),
    'particles': Array.from({ length: 25 }, (_, i) => {
      const size = 1 + random(i) * 3; const x = random(i * 2) * 100; const y = random(i * 2 + 1) * 100;
      return <g key={i} transform={`translate(${x}%, ${y}%)`}>
        <polygon points={`0,-${size} ${size * 0.6},${size * 0.3} -${size * 0.6},${size * 0.3}`}
          fill={grad.colors[i % grad.colors.length]} opacity={0.3 + random(i) * 0.5} />
      </g>;
    }),
    'bokeh': Array.from({ length: 20 }, (_, i) => (
      <circle key={i} cx={`${random(i * 2) * 100}%`} cy={`${random(i * 2 + 1) * 100}%`} r={5 + random(i) * 25}
        fill={grad.colors[i % grad.colors.length]} opacity={0.05 + random(i) * 0.15} filter="url(#bokeh-blur)" />
    )),
    'stars': Array.from({ length: 20 }, (_, i) => {
      const x = random(i * 2) * 100; const y = random(i * 2 + 1) * 100; const size = 2 + random(i) * 4;
      return <polygon key={i} points={`${x},${y-size} ${x+size*0.3},${y-size*0.3} ${x+size},${y} ${x+size*0.3},${y+size*0.3} ${x},${y+size} ${x-size*0.3},${y+size*0.3} ${x-size},${y} ${x-size*0.3},${y-size*0.3}`}
        fill={grad.colors[i % grad.colors.length]} opacity={0.3 + random(i) * 0.5} />;
    }),
    'hexagons': Array.from({ length: 15 }, (_, i) => {
      const x = random(i * 2) * 100; const y = random(i * 2 + 1) * 100; const size = 3 + random(i) * 8;
      return <polygon key={i} points={`${x},${y-size} ${x+size*0.866},${y-size*0.5} ${x+size*0.866},${y+size*0.5} ${x},${y+size} ${x-size*0.866},${y+size*0.5} ${x-size*0.866},${y-size*0.5}`}
        fill="none" stroke={grad.colors[i % grad.colors.length]} strokeWidth={0.5} opacity={0.2 + random(i) * 0.4} />;
    }),
    'triangles': Array.from({ length: 15 }, (_, i) => {
      const x = random(i * 2) * 100; const y = random(i * 2 + 1) * 100; const size = 4 + random(i) * 10;
      return <polygon key={i} points={`${x},${y-size} ${x+size*0.866},${y+size*0.5} ${x-size*0.866},${y+size*0.5}`}
        fill={grad.colors[i % grad.colors.length]} opacity={0.1 + random(i) * 0.2} />;
    }),
    'confetti': Array.from({ length: 40 }, (_, i) => {
      const x = random(i * 2) * 100; const y = random(i * 2 + 1) * 100; const w = 1 + random(i) * 3; const h = 3 + random(i + 1) * 6;
      return <rect key={i} x={x} y={y} width={w} height={h} fill={grad.colors[i % grad.colors.length]}
        opacity={0.3 + random(i) * 0.5} transform={`rotate(${random(i + 2) * 360} ${x} ${y})`} />;
    }),
  };

  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity, pointerEvents: 'none' }}>
      <defs><filter id="bokeh-blur"><feGaussianBlur stdDeviation="2" /></filter></defs>
      {shapes[config]}
    </svg>
  );
};

// ============================================
// EFFECTS OVERLAY (Advanced)
// ============================================

const EffectsOverlay = ({ adjustments }) => {
  const { grain, grainSize, vignette, vignetteSize, vignetteFeather, glow, fade, chromatic,
    colorOverlay, colorOverlayOpacity, colorBlendMode, dustScratches, filmBurn, lightLeak, lightLeakColor,
    lensFlare, lensFlareX, lensFlareY } = adjustments;
  
  const grainFrequency = 0.4 + (grainSize / 100) * 1.2;
  const grainSvg = `url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='grain'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='${grainFrequency}' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23grain)'/%3E%3C/svg%3E")`;
  
  return (
    <>
      {grain > 0 && <div style={{ position: 'absolute', inset: 0, zIndex: 20, backgroundImage: grainSvg, opacity: grain / 100 * 0.5, mixBlendMode: 'overlay', pointerEvents: 'none' }} />}
      
      {vignette > 0 && <div style={{ position: 'absolute', inset: 0, zIndex: 21,
        background: `radial-gradient(ellipse ${100 - vignetteSize * 0.5}% ${100 - vignetteSize * 0.5}% at center, transparent ${vignetteFeather}%, rgba(0,0,0,${vignette / 100}) 100%)`,
        pointerEvents: 'none' }} />}
      
      {glow > 0 && <div style={{ position: 'absolute', inset: 0, zIndex: 22,
        background: `radial-gradient(ellipse at center, rgba(255,255,255,${glow / 100 * 0.3}) 0%, transparent 70%)`,
        pointerEvents: 'none', mixBlendMode: 'soft-light' }} />}
      
      {fade > 0 && <div style={{ position: 'absolute', inset: 0, zIndex: 23, background: `rgba(20, 20, 25, ${fade / 100 * 0.4})`, pointerEvents: 'none', mixBlendMode: 'lighten' }} />}
      
      {chromatic > 0 && <>
        <div style={{ position: 'absolute', inset: 0, zIndex: 24, background: 'rgba(255,0,0,0.1)', transform: `translateX(${chromatic * 0.02}%)`, mixBlendMode: 'screen', pointerEvents: 'none', opacity: chromatic / 100 }} />
        <div style={{ position: 'absolute', inset: 0, zIndex: 24, background: 'rgba(0,0,255,0.1)', transform: `translateX(-${chromatic * 0.02}%)`, mixBlendMode: 'screen', pointerEvents: 'none', opacity: chromatic / 100 }} />
      </>}
      
      {colorOverlay && colorOverlayOpacity > 0 && <div style={{ position: 'absolute', inset: 0, zIndex: 25, background: colorOverlay, opacity: colorOverlayOpacity / 100, pointerEvents: 'none', mixBlendMode: colorBlendMode }} />}
      
      {dustScratches > 0 && <div style={{ position: 'absolute', inset: 0, zIndex: 26, 
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='d'%3E%3CfeTurbulence baseFrequency='0.02' numOctaves='1'/%3E%3CfeColorMatrix values='1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 20 -10'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23d)'/%3E%3C/svg%3E")`,
        opacity: dustScratches / 100 * 0.3, mixBlendMode: 'overlay', pointerEvents: 'none' }} />}
      
      {filmBurn > 0 && <div style={{ position: 'absolute', inset: 0, zIndex: 27,
        background: `radial-gradient(ellipse at 20% 10%, rgba(255,100,50,${filmBurn / 100 * 0.4}), transparent 50%),
          radial-gradient(ellipse at 90% 90%, rgba(255,150,50,${filmBurn / 100 * 0.3}), transparent 40%)`,
        pointerEvents: 'none', mixBlendMode: 'screen' }} />}
      
      {lightLeak > 0 && <div style={{ position: 'absolute', inset: 0, zIndex: 28,
        background: `linear-gradient(135deg, ${lightLeakColor}${Math.round(lightLeak * 1.5).toString(16).padStart(2, '0')} 0%, transparent 50%)`,
        pointerEvents: 'none', mixBlendMode: 'screen' }} />}
      
      {lensFlare > 0 && <div style={{ position: 'absolute', left: `${lensFlareX}%`, top: `${lensFlareY}%`, zIndex: 29, transform: 'translate(-50%, -50%)',
        width: `${40 + lensFlare}%`, height: `${40 + lensFlare}%`,
        background: `radial-gradient(circle, rgba(255,255,255,${lensFlare / 100 * 0.6}) 0%, rgba(255,200,100,${lensFlare / 100 * 0.3}) 30%, transparent 70%)`,
        pointerEvents: 'none', mixBlendMode: 'screen' }} />}
    </>
  );
};

const getFilterString = (adjustments) => {
  const filters = [];
  if (adjustments.brightness !== 0) filters.push(`brightness(${100 + adjustments.brightness}%)`);
  if (adjustments.contrast !== 0) filters.push(`contrast(${100 + adjustments.contrast}%)`);
  if (adjustments.saturation !== 0) filters.push(`saturate(${100 + adjustments.saturation}%)`);
  if (adjustments.exposure !== 0) filters.push(`brightness(${100 + adjustments.exposure * 2}%)`);
  if (adjustments.blur > 0) filters.push(`blur(${adjustments.blur * 0.15}px)`);
  if (adjustments.warmth !== 0) filters.push(`sepia(${Math.abs(adjustments.warmth) * 0.3}%)`);
  if (adjustments.warmth > 0) filters.push(`hue-rotate(-5deg)`);
  if (adjustments.warmth < 0) filters.push(`hue-rotate(5deg)`);
  return filters.length > 0 ? filters.join(' ') : 'none';
};

// ============================================
// TEXT STYLE RENDERER (Extended)
// ============================================

const getTextStyle = (effect, gradient, font, textConfig) => {
  const grad = GRADIENT_PRESETS.find(g => g.id === gradient) || GRADIENT_PRESETS[0];
  const fontConfig = FONT_PRESETS.find(f => f.id === font) || FONT_PRESETS[0];
  const { fontSize, letterSpacing, lineHeight, textAlign } = textConfig;
  
  const baseStyle = {
    fontFamily: fontConfig.family, fontWeight: fontConfig.weight,
    fontSize: `${fontSize}px`, letterSpacing: `${letterSpacing}em`, lineHeight: lineHeight, textAlign,
  };
  
  switch (effect) {
    case 'gradient': return { ...baseStyle, background: `linear-gradient(${grad.angle}deg, ${grad.colors.join(', ')})`, backgroundClip: 'text', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' };
    case 'glow': return { ...baseStyle, color: grad.colors[0], textShadow: `0 0 20px ${grad.colors[0]}80, 0 0 40px ${grad.colors[0]}40, 0 0 60px ${grad.colors[0]}20` };
    case 'neon': return { ...baseStyle, color: '#ffffff', textShadow: `0 0 5px #fff, 0 0 10px #fff, 0 0 20px ${grad.colors[0]}, 0 0 40px ${grad.colors[0]}, 0 0 60px ${grad.colors[0]}` };
    case 'outline': return { ...baseStyle, color: 'transparent', WebkitTextStroke: `2px ${grad.colors[0]}` };
    case 'shadow': return { ...baseStyle, color: '#ffffff', textShadow: `4px 4px 0 ${grad.colors[0]}, 8px 8px 0 ${grad.colors[1]}40` };
    case 'emboss': return { ...baseStyle, color: '#ffffff', textShadow: `-1px -1px 0 rgba(255,255,255,0.3), 1px 1px 2px rgba(0,0,0,0.5), 2px 2px 4px ${grad.colors[0]}40` };
    case 'retro': return { ...baseStyle, color: grad.colors[0], textShadow: `3px 3px 0 ${grad.colors[1]}, 6px 6px 0 ${grad.colors[2] || grad.colors[0]}40` };
    case 'glitch': return { ...baseStyle, color: '#ffffff', textShadow: `2px 0 ${grad.colors[0]}, -2px 0 ${grad.colors[1]}` };
    case '3d': return { ...baseStyle, color: '#ffffff', textShadow: `1px 1px 0 ${grad.colors[0]}, 2px 2px 0 ${grad.colors[0]}cc, 3px 3px 0 ${grad.colors[0]}99, 4px 4px 0 ${grad.colors[0]}66, 5px 5px 0 ${grad.colors[0]}33, 6px 6px 10px rgba(0,0,0,0.5)` };
    case 'chrome': return { ...baseStyle, background: `linear-gradient(180deg, #fff 0%, #999 40%, #fff 50%, #666 60%, #fff 100%)`, backgroundClip: 'text', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', filter: 'drop-shadow(2px 2px 2px rgba(0,0,0,0.5))' };
    default: return { ...baseStyle, color: '#ffffff' };
  }
};

// ============================================
// POSTER PREVIEW COMPONENT
// ============================================

const PosterPreview = forwardRef(({ config, exportSize, adjustments, textConfig, customImage }, ref) => {
  const size = EXPORT_SIZES.find(s => s.id === exportSize) || EXPORT_SIZES[0];
  const aspectRatio = size.width / size.height;
  const previewHeight = 400;
  const previewWidth = previewHeight * aspectRatio;
  const textStyle = getTextStyle(config.textEffect, config.gradient, config.font, textConfig);
  const filterStyle = getFilterString(adjustments);
  
  return (
    <div ref={ref} className="pmp-poster" style={{ width: previewWidth, height: previewHeight, maxWidth: '100%', filter: filterStyle }}>
      {customImage ? (
        <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${customImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
      ) : (
        <BackgroundRenderer style={config.bgStyle} baseColor={config.baseColor} gradient={config.gradient}
          intensity={config.intensity} seed={config.seed} noiseOpacity={config.noiseOpacity} />
      )}
      <ShapesRenderer config={config.shapes} gradient={config.gradient} seed={config.seed} opacity={config.shapesOpacity} />
      <EffectsOverlay adjustments={adjustments} />
      <div className="pmp-vignette" style={{ opacity: adjustments.vignette > 0 ? 0 : 1 }} />
      <div className="pmp-content" style={{ padding: `${textConfig.paddingY}px ${textConfig.paddingX}px` }}>
        {config.topLabel && <div className="pmp-top-label" style={{ textAlign: textConfig.textAlign }}>{config.topLabel}</div>}
        <div className="pmp-title-wrapper" style={{ justifyContent: textConfig.verticalAlign }}>
          <h1 className="pmp-title" style={textStyle}>
            {config.titleLine1 && <span>{config.titleLine1}</span>}
            {config.titleLine2 && <span>{config.titleLine2}</span>}
            {config.titleLine3 && <span>{config.titleLine3}</span>}
          </h1>
          {config.subtitle && <p className="pmp-subtitle" style={{ textAlign: textConfig.textAlign }}>{config.subtitle}</p>}
        </div>
        <div className="pmp-footer-area">
          {config.footer && <div className="pmp-footer" style={{ textAlign: textConfig.textAlign }}>{config.footer}</div>}
          {config.badge && <div className="pmp-badge">{config.badge}</div>}
        </div>
      </div>
    </div>
  );
});

// ============================================
// SLIDER COMPONENT
// ============================================

const Slider = ({ label, value, min, max, onChange, unit = '', icon, step = 1 }) => (
  <div className="pmp-slider-field">
    <div className="pmp-slider-header">
      {icon && <span className="pmp-slider-icon">{icon}</span>}
      <span className="pmp-slider-label">{label}</span>
      <span className="pmp-slider-value">{value > 0 && min < 0 ? '+' : ''}{value}{unit}</span>
    </div>
    <input type="range" className="pmp-slider" min={min} max={max} step={step} value={value} onChange={e => onChange(parseFloat(e.target.value))} />
  </div>
);

// ============================================
// MAIN COMPONENT
// ============================================

export default function PostMakerPro() {
  const posterRef = useRef(null);
  const fileInputRef = useRef(null);
  const [activeTab, setActiveTab] = useState('content');
  const [filterCategory, setFilterCategory] = useState('all');
  const [isExporting, setIsExporting] = useState(false);
  const [exportSize, setExportSize] = useState('instagram');
  const [customImage, setCustomImage] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  
  const [config, setConfig] = useState({
    topLabel: 'DESIGN TIP', titleLine1: 'Create Stunning', titleLine2: 'Visual Content', titleLine3: '',
    subtitle: '', footer: '@yourhandle', badge: '', bgStyle: 'mesh-gradient', baseColor: 'midnight',
    gradient: 'aurora', intensity: 180, noiseOpacity: 0.05, font: 'inter', textEffect: 'gradient',
    shapes: 'dots-scatter', shapesOpacity: 0.6, seed: 42,
  });
  
  const [adjustments, setAdjustments] = useState({ ...DEFAULT_ADJUSTMENTS });
  const [activeFilter, setActiveFilter] = useState('none');
  
  const [textConfig, setTextConfig] = useState({
    fontSize: 34, letterSpacing: -0.02, lineHeight: 1.12, textAlign: 'left',
    paddingX: 28, paddingY: 32, verticalAlign: 'center',
  });
  
  const saveToHistory = useCallback((newConfig, newAdjustments) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push({ config: newConfig, adjustments: newAdjustments });
    if (newHistory.length > 50) newHistory.shift();
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [history, historyIndex]);
  
  const updateConfig = (key, value) => {
    const newConfig = { ...config, [key]: value };
    setConfig(newConfig);
    saveToHistory(newConfig, adjustments);
  };
  
  const updateAdjustment = (key, value) => {
    const newAdjustments = { ...adjustments, [key]: value };
    setAdjustments(newAdjustments);
    setActiveFilter('none');
  };
  
  const updateTextConfig = (key, value) => setTextConfig(prev => ({ ...prev, [key]: value }));
  
  const applyFilter = (filterId) => {
    const filter = FILTER_PRESETS.find(f => f.id === filterId);
    if (filter) {
      setActiveFilter(filterId);
      const newAdjustments = { ...DEFAULT_ADJUSTMENTS, ...filter.adjustments };
      setAdjustments(newAdjustments);
      saveToHistory(config, newAdjustments);
    }
  };
  
  const resetAdjustments = () => { setAdjustments({ ...DEFAULT_ADJUSTMENTS }); setActiveFilter('none'); };
  const undo = () => { if (historyIndex > 0) { setHistoryIndex(historyIndex - 1); const h = history[historyIndex - 1]; setConfig(h.config); setAdjustments(h.adjustments); }};
  const redo = () => { if (historyIndex < history.length - 1) { setHistoryIndex(historyIndex + 1); const h = history[historyIndex + 1]; setConfig(h.config); setAdjustments(h.adjustments); }};
  
  const randomizeAll = () => {
    const newConfig = {
      ...config,
      gradient: GRADIENT_PRESETS[Math.floor(Math.random() * GRADIENT_PRESETS.length)].id,
      bgStyle: BG_STYLES[Math.floor(Math.random() * BG_STYLES.length)].id,
      baseColor: BASE_COLORS[Math.floor(Math.random() * BASE_COLORS.length)].id,
      shapes: SHAPE_CONFIGS[Math.floor(Math.random() * (SHAPE_CONFIGS.length - 1))].id,
      textEffect: TEXT_EFFECTS[Math.floor(Math.random() * TEXT_EFFECTS.length)].id,
      seed: Math.floor(Math.random() * 10000),
      intensity: 120 + Math.floor(Math.random() * 100),
    };
    setConfig(newConfig);
    setAdjustments(prev => ({ ...prev, grain: Math.floor(Math.random() * 30), vignette: Math.floor(Math.random() * 40) }));
  };
  
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setCustomImage(ev.target?.result);
      reader.readAsDataURL(file);
    }
  };
  
  const handleExport = useCallback(async () => {
    if (!posterRef.current || isExporting) return;
    setIsExporting(true);
    try {
      const size = EXPORT_SIZES.find(s => s.id === exportSize) || EXPORT_SIZES[0];
      const canvas = await html2canvas(posterRef.current, { scale: size.width / posterRef.current.offsetWidth, useCORS: true, backgroundColor: null, logging: false });
      const link = document.createElement('a');
      link.download = `poster-${exportSize}-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png', 1.0);
      link.click();
    } catch (err) { console.error('Export failed:', err); } finally { setIsExporting(false); }
  }, [exportSize, isExporting]);
  
  useEffect(() => {
    const fonts = ['Inter:wght@400;600;700;800', 'Poppins:wght@400;600;700;800', 'Playfair+Display:wght@400;700', 'Space+Grotesk:wght@400;500;600;700', 'Outfit:wght@400;500;600;700;800', 'DM+Sans:wght@400;500;600;700', 'Montserrat:wght@400;500;600;700;800', 'Raleway:wght@400;500;600;700', 'Bebas+Neue', 'Oswald:wght@400;500;600;700', 'Roboto:wght@400;500;700', 'Lato:wght@400;700;900'];
    const existing = document.getElementById('pmp-google-fonts');
    if (!existing) {
      const link = document.createElement('link'); link.id = 'pmp-google-fonts'; link.rel = 'stylesheet';
      link.href = `https://fonts.googleapis.com/css2?${fonts.map(f => `family=${f}`).join('&')}&display=swap`;
      document.head.appendChild(link);
    }
  }, []);
  
  const filteredFilters = useMemo(() => filterCategory === 'all' 
    ? FILTER_PRESETS 
    : FILTER_PRESETS.filter(f => f.category === filterCategory || f.id === 'none'), [filterCategory]);
  
  const tabs = [
    { id: 'content', label: 'Content', icon: '✏️' },
    { id: 'background', label: 'BG', icon: '🖼️' },
    { id: 'basic', label: 'Basic', icon: '☀️' },
    { id: 'color', label: 'Color', icon: '🎨' },
    { id: 'effects', label: 'FX', icon: '✨' },
    { id: 'film', label: 'Film', icon: '🎞️' },
    { id: 'filters', label: 'Filters', icon: '🎬' },
    { id: 'text', label: 'Text', icon: '🔤' },
    { id: 'shapes', label: '◆', icon: '◆' },
    { id: 'export', label: 'Export', icon: '📤' },
  ];

  return (
    <ToolPage title="Post Maker Pro" description="Professional poster editor with 30+ filters, film effects, split toning, lens flare & more" badge="PRO">
      <input type="file" ref={fileInputRef} accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
      
      <div className="pmp-workspace">
        <div className="pmp-preview-panel">
          <div className="pmp-preview-header">
            <span>Live Preview</span>
            <div className="pmp-header-actions">
              <button className="btn btn-ghost btn-xs" onClick={undo} disabled={historyIndex <= 0} title="Undo">↩</button>
              <button className="btn btn-ghost btn-xs" onClick={redo} disabled={historyIndex >= history.length - 1} title="Redo">↪</button>
              <div className="pmp-size-info">{EXPORT_SIZES.find(s => s.id === exportSize)?.label}</div>
            </div>
          </div>
          <div className="pmp-preview-container">
            <PosterPreview ref={posterRef} config={config} exportSize={exportSize} adjustments={adjustments} textConfig={textConfig} customImage={customImage} />
          </div>
          <div className="pmp-preview-actions">
            <button className="btn btn-ghost btn-sm" onClick={() => fileInputRef.current?.click()}>📷 Image</button>
            {customImage && <button className="btn btn-ghost btn-sm" onClick={() => setCustomImage(null)}>✕ Clear</button>}
            <button className="btn btn-ghost btn-sm" onClick={randomizeAll}>🎲 Random</button>
            <button className="btn btn-ghost btn-sm" onClick={resetAdjustments}>↺ Reset</button>
            <button className="btn btn-primary pmp-export-btn" onClick={handleExport} disabled={isExporting}>
              {isExporting ? '⏳' : '⬇️'} Export
            </button>
          </div>
        </div>
        
        <div className="pmp-controls-panel">
          <div className="pmp-tabs pmp-tabs-scroll">
            {tabs.map(tab => (
              <button key={tab.id} className={`pmp-tab ${activeTab === tab.id ? 'active' : ''}`} onClick={() => setActiveTab(tab.id)} title={tab.label}>
                <span>{tab.icon}</span>
              </button>
            ))}
          </div>
          
          <div className="pmp-controls-body">
            {activeTab === 'content' && (
              <div className="pmp-tab-content">
                <div className="pmp-field"><label>Top Label</label><input type="text" className="pmp-input" value={config.topLabel} onChange={e => updateConfig('topLabel', e.target.value)} placeholder="DESIGN TIP" /></div>
                <div className="pmp-field"><label>Title Line 1</label><input type="text" className="pmp-input pmp-input-lg" value={config.titleLine1} onChange={e => updateConfig('titleLine1', e.target.value)} /></div>
                <div className="pmp-field"><label>Title Line 2</label><input type="text" className="pmp-input pmp-input-lg" value={config.titleLine2} onChange={e => updateConfig('titleLine2', e.target.value)} /></div>
                <div className="pmp-field"><label>Title Line 3</label><input type="text" className="pmp-input pmp-input-lg" value={config.titleLine3} onChange={e => updateConfig('titleLine3', e.target.value)} /></div>
                <div className="pmp-field"><label>Subtitle</label><input type="text" className="pmp-input" value={config.subtitle} onChange={e => updateConfig('subtitle', e.target.value)} /></div>
                <div className="pmp-row">
                  <div className="pmp-field" style={{ flex: 1 }}><label>Footer</label><input type="text" className="pmp-input" value={config.footer} onChange={e => updateConfig('footer', e.target.value)} /></div>
                  <div className="pmp-field" style={{ flex: 1 }}><label>Badge</label><input type="text" className="pmp-input" value={config.badge} onChange={e => updateConfig('badge', e.target.value)} /></div>
                </div>
              </div>
            )}
            
            {activeTab === 'background' && (
              <div className="pmp-tab-content">
                <div className="pmp-field"><label>Style</label>
                  <div className="pmp-style-grid">
                    {BG_STYLES.map(style => (
                      <button key={style.id} className={`pmp-style-btn ${config.bgStyle === style.id ? 'active' : ''}`} onClick={() => updateConfig('bgStyle', style.id)}>
                        <span>{style.icon}</span><span>{style.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="pmp-field"><label>Base</label>
                  <div className="pmp-color-grid">{BASE_COLORS.map(c => <button key={c.id} className={`pmp-color-btn ${config.baseColor === c.id ? 'active' : ''}`} onClick={() => updateConfig('baseColor', c.id)} style={{ background: c.color }} title={c.name} />)}</div>
                </div>
                <div className="pmp-field"><label>Gradient ({GRADIENT_PRESETS.length})</label>
                  <div className="pmp-gradient-grid">{GRADIENT_PRESETS.map(g => <button key={g.id} className={`pmp-gradient-btn ${config.gradient === g.id ? 'active' : ''}`} onClick={() => updateConfig('gradient', g.id)} style={{ background: `linear-gradient(${g.angle}deg, ${g.colors.join(', ')})` }} title={g.name} />)}</div>
                </div>
                <Slider label="Intensity" value={config.intensity} min={50} max={255} onChange={v => updateConfig('intensity', v)} icon="💧" />
              </div>
            )}
            
            {activeTab === 'basic' && (
              <div className="pmp-tab-content">
                <div className="pmp-section-title"><span>☀️</span> Light</div>
                <Slider label="Exposure" icon="💡" value={adjustments.exposure} min={-100} max={100} onChange={v => updateAdjustment('exposure', v)} />
                <Slider label="Brightness" icon="☀️" value={adjustments.brightness} min={-100} max={100} onChange={v => updateAdjustment('brightness', v)} />
                <Slider label="Contrast" icon="◐" value={adjustments.contrast} min={-100} max={100} onChange={v => updateAdjustment('contrast', v)} />
                <Slider label="Highlights" icon="🔆" value={adjustments.highlights} min={-100} max={100} onChange={v => updateAdjustment('highlights', v)} />
                <Slider label="Shadows" icon="🌑" value={adjustments.shadows} min={-100} max={100} onChange={v => updateAdjustment('shadows', v)} />
                <Slider label="Whites" icon="⬜" value={adjustments.whites} min={-100} max={100} onChange={v => updateAdjustment('whites', v)} />
                <Slider label="Blacks" icon="⬛" value={adjustments.blacks} min={-100} max={100} onChange={v => updateAdjustment('blacks', v)} />
                <div className="pmp-section-title" style={{ marginTop: 16 }}><span>🔍</span> Detail</div>
                <Slider label="Clarity" icon="💎" value={adjustments.clarity} min={0} max={100} onChange={v => updateAdjustment('clarity', v)} />
                <Slider label="Sharpen" icon="⚔️" value={adjustments.sharpen} min={0} max={100} onChange={v => updateAdjustment('sharpen', v)} />
                <Slider label="Denoise" icon="🔇" value={adjustments.denoise} min={0} max={100} onChange={v => updateAdjustment('denoise', v)} />
              </div>
            )}
            
            {activeTab === 'color' && (
              <div className="pmp-tab-content">
                <div className="pmp-section-title"><span>🎨</span> Color</div>
                <Slider label="Saturation" icon="🎨" value={adjustments.saturation} min={-100} max={100} onChange={v => updateAdjustment('saturation', v)} />
                <Slider label="Vibrance" icon="💜" value={adjustments.vibrance} min={-100} max={100} onChange={v => updateAdjustment('vibrance', v)} />
                <Slider label="Warmth" icon="🌡️" value={adjustments.warmth} min={-100} max={100} onChange={v => updateAdjustment('warmth', v)} />
                <Slider label="Tint" icon="🟢" value={adjustments.tint} min={-100} max={100} onChange={v => updateAdjustment('tint', v)} />
                <div className="pmp-section-title" style={{ marginTop: 16 }}><span>🌈</span> Split Toning</div>
                <Slider label="Highlight Hue" icon="🔆" value={adjustments.highlightHue} min={0} max={360} onChange={v => updateAdjustment('highlightHue', v)} />
                <Slider label="Highlight Sat" icon="💧" value={adjustments.highlightSat} min={0} max={100} onChange={v => updateAdjustment('highlightSat', v)} />
                <Slider label="Shadow Hue" icon="🌑" value={adjustments.shadowHue} min={0} max={360} onChange={v => updateAdjustment('shadowHue', v)} />
                <Slider label="Shadow Sat" icon="💧" value={adjustments.shadowSat} min={0} max={100} onChange={v => updateAdjustment('shadowSat', v)} />
                <div className="pmp-section-title" style={{ marginTop: 16 }}><span>🎭</span> Color Overlay</div>
                <div className="pmp-color-overlay-row">
                  <input type="color" value={adjustments.colorOverlay || '#8b5cf6'} onChange={e => updateAdjustment('colorOverlay', e.target.value)} className="pmp-color-picker" />
                  <select className="pmp-select" value={adjustments.colorBlendMode} onChange={e => updateAdjustment('colorBlendMode', e.target.value)}>
                    {BLEND_MODES.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>
                <Slider label="Opacity" icon="💧" value={adjustments.colorOverlayOpacity} min={0} max={100} onChange={v => updateAdjustment('colorOverlayOpacity', v)} />
              </div>
            )}
            
            {activeTab === 'effects' && (
              <div className="pmp-tab-content">
                <div className="pmp-section-title"><span>📺</span> Grain</div>
                <Slider label="Amount" icon="🎞️" value={adjustments.grain} min={0} max={100} onChange={v => updateAdjustment('grain', v)} />
                <Slider label="Size" icon="📐" value={adjustments.grainSize} min={0} max={100} onChange={v => updateAdjustment('grainSize', v)} />
                <div className="pmp-section-title" style={{ marginTop: 16 }}><span>⬛</span> Vignette</div>
                <Slider label="Amount" icon="⬛" value={adjustments.vignette} min={0} max={100} onChange={v => updateAdjustment('vignette', v)} />
                <Slider label="Size" icon="⭕" value={adjustments.vignetteSize} min={0} max={100} onChange={v => updateAdjustment('vignetteSize', v)} />
                <Slider label="Feather" icon="🪶" value={adjustments.vignetteFeather} min={0} max={100} onChange={v => updateAdjustment('vignetteFeather', v)} />
                <div className="pmp-section-title" style={{ marginTop: 16 }}><span>✨</span> Lens</div>
                <Slider label="Blur" icon="💨" value={adjustments.blur} min={0} max={100} onChange={v => updateAdjustment('blur', v)} />
                <Slider label="Glow" icon="💫" value={adjustments.glow} min={0} max={100} onChange={v => updateAdjustment('glow', v)} />
                <Slider label="Fade" icon="🌫️" value={adjustments.fade} min={0} max={100} onChange={v => updateAdjustment('fade', v)} />
                <Slider label="Chromatic" icon="🌈" value={adjustments.chromatic} min={0} max={100} onChange={v => updateAdjustment('chromatic', v)} />
              </div>
            )}
            
            {activeTab === 'film' && (
              <div className="pmp-tab-content">
                <div className="pmp-section-title"><span>🎬</span> Film Effects</div>
                <Slider label="Dust & Scratches" icon="🧹" value={adjustments.dustScratches} min={0} max={100} onChange={v => updateAdjustment('dustScratches', v)} />
                <Slider label="Film Burn" icon="🔥" value={adjustments.filmBurn} min={0} max={100} onChange={v => updateAdjustment('filmBurn', v)} />
                <Slider label="Light Leak" icon="☀️" value={adjustments.lightLeak} min={0} max={100} onChange={v => updateAdjustment('lightLeak', v)} />
                <div className="pmp-color-overlay-row" style={{ marginTop: 8 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Leak Color:</span>
                  <input type="color" value={adjustments.lightLeakColor} onChange={e => updateAdjustment('lightLeakColor', e.target.value)} className="pmp-color-picker" />
                </div>
                <div className="pmp-section-title" style={{ marginTop: 16 }}><span>🔦</span> Lens Flare</div>
                <Slider label="Intensity" icon="✨" value={adjustments.lensFlare} min={0} max={100} onChange={v => updateAdjustment('lensFlare', v)} />
                <Slider label="X Position" icon="↔️" value={adjustments.lensFlareX} min={0} max={100} onChange={v => updateAdjustment('lensFlareX', v)} />
                <Slider label="Y Position" icon="↕️" value={adjustments.lensFlareY} min={0} max={100} onChange={v => updateAdjustment('lensFlareY', v)} />
              </div>
            )}
            
            {activeTab === 'filters' && (
              <div className="pmp-tab-content">
                <div className="pmp-filter-cats">
                  {['all', 'classic', 'mood', 'cinema', 'vibrant', 'soft', 'temp', 'retro', 'pro'].map(cat => (
                    <button key={cat} className={`pmp-cat-btn ${filterCategory === cat ? 'active' : ''}`} onClick={() => setFilterCategory(cat)}>{cat}</button>
                  ))}
                </div>
                <div className="pmp-filter-grid">
                  {filteredFilters.map(filter => (
                    <button key={filter.id} className={`pmp-filter-btn ${activeFilter === filter.id ? 'active' : ''}`} onClick={() => applyFilter(filter.id)}>
                      <span className="pmp-filter-icon">{filter.icon}</span>
                      <span className="pmp-filter-name">{filter.name}</span>
                    </button>
                  ))}
                </div>
                {activeFilter !== 'none' && (
                  <div className="pmp-filter-info">✓ {FILTER_PRESETS.find(f => f.id === activeFilter)?.name}<button className="btn btn-ghost btn-sm" onClick={resetAdjustments}>Clear</button></div>
                )}
              </div>
            )}
            
            {activeTab === 'text' && (
              <div className="pmp-tab-content">
                <div className="pmp-field"><label>Effect ({TEXT_EFFECTS.length})</label>
                  <div className="pmp-effect-grid">
                    {TEXT_EFFECTS.map(e => (
                      <button key={e.id} className={`pmp-effect-btn ${config.textEffect === e.id ? 'active' : ''}`} onClick={() => updateConfig('textEffect', e.id)}>
                        <span>{e.icon}</span><span>{e.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="pmp-field"><label>Font ({FONT_PRESETS.length})</label>
                  <div className="pmp-font-grid">
                    {FONT_PRESETS.map(f => <button key={f.id} className={`pmp-font-btn ${config.font === f.id ? 'active' : ''}`} onClick={() => updateConfig('font', f.id)} style={{ fontFamily: f.family }}>{f.name}</button>)}
                  </div>
                </div>
                <div className="pmp-section-title" style={{ marginTop: 16 }}><span>📏</span> Typography</div>
                <Slider label="Size" icon="🔤" value={textConfig.fontSize} min={16} max={80} onChange={v => updateTextConfig('fontSize', v)} unit="px" />
                <Slider label="Spacing" icon="↔️" value={textConfig.letterSpacing} min={-0.1} max={0.3} step={0.01} onChange={v => updateTextConfig('letterSpacing', v)} unit="em" />
                <Slider label="Height" icon="↕️" value={textConfig.lineHeight} min={0.8} max={2} step={0.05} onChange={v => updateTextConfig('lineHeight', v)} />
                <div className="pmp-field"><label>Align</label>
                  <div className="pmp-align-btns">{TEXT_ALIGNS.map(a => <button key={a.id} className={`pmp-align-btn ${textConfig.textAlign === a.id ? 'active' : ''}`} onClick={() => updateTextConfig('textAlign', a.id)}>{a.icon}</button>)}</div>
                </div>
                <div className="pmp-section-title" style={{ marginTop: 16 }}><span>📐</span> Padding</div>
                <Slider label="Horizontal" icon="↔️" value={textConfig.paddingX} min={10} max={60} onChange={v => updateTextConfig('paddingX', v)} unit="px" />
                <Slider label="Vertical" icon="↕️" value={textConfig.paddingY} min={10} max={60} onChange={v => updateTextConfig('paddingY', v)} unit="px" />
              </div>
            )}
            
            {activeTab === 'shapes' && (
              <div className="pmp-tab-content">
                <div className="pmp-field"><label>Style ({SHAPE_CONFIGS.length})</label>
                  <div className="pmp-shape-grid">
                    {SHAPE_CONFIGS.map(s => <button key={s.id} className={`pmp-shape-btn ${config.shapes === s.id ? 'active' : ''}`} onClick={() => updateConfig('shapes', s.id)}><span>{s.icon}</span><span>{s.name}</span></button>)}
                  </div>
                </div>
                <Slider label="Opacity" value={Math.round(config.shapesOpacity * 100)} min={0} max={100} onChange={v => updateConfig('shapesOpacity', v / 100)} unit="%" icon="👁️" />
                <Slider label="Seed" value={config.seed} min={0} max={9999} onChange={v => updateConfig('seed', v)} icon="🎲" />
                <button className="btn btn-ghost" style={{ width: '100%', marginTop: 8 }} onClick={() => updateConfig('seed', Math.floor(Math.random() * 10000))}>🎲 Randomize Shapes</button>
              </div>
            )}
            
            {activeTab === 'export' && (
              <div className="pmp-tab-content">
                <div className="pmp-field"><label>Size ({EXPORT_SIZES.length})</label>
                  <div className="pmp-export-grid">
                    {EXPORT_SIZES.map(s => (
                      <button key={s.id} className={`pmp-export-size-btn ${exportSize === s.id ? 'active' : ''}`} onClick={() => setExportSize(s.id)}>
                        <div className="pmp-export-size-name">{s.name}</div>
                        <div className="pmp-export-size-info">{s.width}×{s.height}</div>
                        <div className="pmp-export-size-ratio">{s.label}</div>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="pmp-export-info">
                  <div className="pmp-export-info-row"><span>Format:</span><strong>PNG (Lossless)</strong></div>
                  <div className="pmp-export-info-row"><span>Resolution:</span><strong>{EXPORT_SIZES.find(s => s.id === exportSize)?.width}×{EXPORT_SIZES.find(s => s.id === exportSize)?.height}px</strong></div>
                </div>
                <button className="btn btn-primary btn-lg pmp-download-btn" onClick={handleExport} disabled={isExporting}>
                  {isExporting ? '⏳ Generating...' : '⬇️ Download PNG'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolPage>
  );
}
