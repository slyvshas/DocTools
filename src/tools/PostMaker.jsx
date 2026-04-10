import React, { useState, useRef, useCallback, useEffect } from 'react';
import html2canvas from 'html2canvas';
import ToolPage from '../components/ToolPage';

/* ═══════════════════════════════════════════════════════
   CAROUSEL POST MAKER — Multi-slide social media posts
   ═══════════════════════════════════════════════════════ */

const GRADIENTS = [
  { id: 'purple-cyan', name: 'Purple Cyan', colors: ['#a855f7', '#06b6d4'], angle: 135 },
  { id: 'sunset', name: 'Sunset', colors: ['#f97316', '#ec4899'], angle: 135 },
  { id: 'ocean', name: 'Ocean', colors: ['#0ea5e9', '#6366f1'], angle: 150 },
  { id: 'mint', name: 'Mint', colors: ['#34d399', '#0ea5e9'], angle: 135 },
  { id: 'fire', name: 'Fire', colors: ['#ef4444', '#fbbf24'], angle: 120 },
  { id: 'rose', name: 'Rose', colors: ['#fb7185', '#c084fc'], angle: 135 },
  { id: 'emerald', name: 'Emerald', colors: ['#10b981', '#22d3ee'], angle: 135 },
  { id: 'gold', name: 'Gold', colors: ['#fbbf24', '#f97316'], angle: 135 },
  { id: 'neon', name: 'Neon', colors: ['#f0abfc', '#818cf8'], angle: 90 },
  { id: 'arctic', name: 'Arctic', colors: ['#7dd3fc', '#c4b5fd'], angle: 180 },
  { id: 'berry', name: 'Berry', colors: ['#ec4899', '#8b5cf6'], angle: 150 },
  { id: 'forest', name: 'Forest', colors: ['#22c55e', '#14b8a6'], angle: 135 },
];

const BACKGROUNDS = [
  { id: 'midnight', name: 'Midnight', bg: '#0a0a0f', accent: '#1a1a2e' },
  { id: 'charcoal', name: 'Charcoal', bg: '#121212', accent: '#1e1e1e' },
  { id: 'deep-blue', name: 'Deep Blue', bg: '#0c1222', accent: '#162032' },
  { id: 'deep-purple', name: 'Deep Purple', bg: '#120c1c', accent: '#1c1428' },
  { id: 'warm-dark', name: 'Warm Dark', bg: '#1a1410', accent: '#2a2018' },
  { id: 'slate', name: 'Slate', bg: '#0f172a', accent: '#1e293b' },
];

const FONTS = [
  { id: 'inter', name: 'Inter', family: "'Inter', sans-serif" },
  { id: 'poppins', name: 'Poppins', family: "'Poppins', sans-serif" },
  { id: 'playfair', name: 'Playfair', family: "'Playfair Display', serif" },
  { id: 'space', name: 'Space Grotesk', family: "'Space Grotesk', sans-serif" },
  { id: 'outfit', name: 'Outfit', family: "'Outfit', sans-serif" },
  { id: 'dm-sans', name: 'DM Sans', family: "'DM Sans', sans-serif" },
];

const SLIDE_LAYOUTS = [
  { id: 'cover', name: 'Cover', icon: '📰' },
  { id: 'text', name: 'Text', icon: '📝' },
  { id: 'list', name: 'List', icon: '📋' },
  { id: 'bignum', name: 'Big Number', icon: '🔢' },
  { id: 'quote', name: 'Quote', icon: '💬' },
  { id: 'cta', name: 'CTA', icon: '🎯' },
];

const FORMATS = [
  { id: 'instagram', name: 'Instagram', label: '4:5', width: 1080, height: 1350 },
  { id: 'square', name: 'Square', label: '1:1', width: 1080, height: 1080 },
  { id: 'story', name: 'Story', label: '9:16', width: 1080, height: 1920 },
];

/* ── Carousel Templates ── */
const TEMPLATES = [
  {
    id: 'tips', name: 'Design Tips', icon: '💡', desc: '7 slides',
    slides: [
      { layout: 'cover', tag: '5 DESIGN TIPS', headline: 'Design Tips\nFor Beginners', subtitle: 'Swipe to level up your designs' },
      { layout: 'bignum', number: '01', headline: 'White Space', body: 'Give elements room to breathe. Cluttered designs overwhelm viewers and reduce readability.' },
      { layout: 'bignum', number: '02', headline: 'Color Palette', body: 'Stick to 2–3 colors max. Consistency builds brand recognition and looks professional.' },
      { layout: 'bignum', number: '03', headline: 'Typography', body: 'One display font + one body font is all you need. Pair a bold with something clean.' },
      { layout: 'bignum', number: '04', headline: 'Alignment', body: 'Align everything to a grid. Small details compound into big differences.' },
      { layout: 'bignum', number: '05', headline: 'Simplicity', body: 'If in doubt, remove it. The best designs communicate with less.' },
      { layout: 'cta', headline: 'Save This\nFor Later', subtitle: 'Follow for more design tips' },
    ],
  },
  {
    id: 'howto', name: 'How-To Guide', icon: '📖', desc: '6 slides',
    slides: [
      { layout: 'cover', tag: 'STEP-BY-STEP', headline: 'Morning Routine\nThat Works', subtitle: 'Build habits that stick' },
      { layout: 'bignum', number: '01', headline: 'Wake Up Early', body: 'Set your alarm 30 minutes earlier. Your future self will thank you.' },
      { layout: 'bignum', number: '02', headline: 'Hydrate First', body: 'Drink a glass of water before reaching for coffee. Your body needs it.' },
      { layout: 'bignum', number: '03', headline: 'Move Your Body', body: '10 minutes of movement — stretching, walking, or exercise.' },
      { layout: 'bignum', number: '04', headline: 'Plan Your Day', body: 'Write your top 3 priorities before checking your phone.' },
      { layout: 'cta', headline: 'Start\nTomorrow', subtitle: 'Share with someone who needs this' },
    ],
  },
  {
    id: 'facts', name: 'Facts & Stats', icon: '📊', desc: '6 slides',
    slides: [
      { layout: 'cover', tag: 'DID YOU KNOW?', headline: 'Productivity\nFacts', subtitle: 'Backed by research' },
      { layout: 'bignum', number: '73%', headline: 'Task Switching Cost', body: 'of workers report that multitasking reduces their output quality.' },
      { layout: 'bignum', number: '25m', headline: 'Recovery Time', body: 'It takes 25 minutes to refocus after a single interruption at work.' },
      { layout: 'bignum', number: '2hrs', headline: 'Peak Focus', body: 'The average person only has about 2 hours of peak cognitive focus per day.' },
      { layout: 'quote', body: 'Productivity is never an accident. It is always the result of a commitment to excellence.', author: '— Paul J. Meyer' },
      { layout: 'cta', headline: 'Boost Your\nProductivity', subtitle: 'Save this for your next work session' },
    ],
  },
  {
    id: 'checklist', name: 'Checklist', icon: '✅', desc: '5 slides',
    slides: [
      { layout: 'cover', tag: 'CHECKLIST', headline: 'Content Creator\nStarter Kit', subtitle: 'Everything you need to begin' },
      { layout: 'list', headline: 'Essential Tools', items: ['Quality camera or smartphone', 'Editing software', 'Scheduling app', 'Analytics dashboard', 'Design tool like Canva'] },
      { layout: 'list', headline: 'Daily Habits', items: ['Post consistently', 'Engage with your community', 'Study your analytics', 'Learn one new skill', 'Stay authentic always'] },
      { layout: 'list', headline: 'Common Mistakes', items: ['Comparing to others', 'Buying followers', 'Ignoring analytics', 'Being inconsistent', 'Chasing every trend'] },
      { layout: 'cta', headline: 'Ready to\nCreate?', subtitle: 'Tag someone who needs this list' },
    ],
  },
  {
    id: 'quotes', name: 'Quote Series', icon: '💬', desc: '5 slides',
    slides: [
      { layout: 'cover', tag: 'DAILY WISDOM', headline: 'Quotes That Hit\nDifferent', subtitle: 'Words worth reading twice' },
      { layout: 'quote', body: 'The only way to do great work is to love what you do.', author: '— Steve Jobs' },
      { layout: 'quote', body: 'Success is not final, failure is not fatal: it is the courage to continue that counts.', author: '— Winston Churchill' },
      { layout: 'quote', body: 'In the middle of difficulty lies opportunity.', author: '— Albert Einstein' },
      { layout: 'cta', headline: 'Which One\nHit Different?', subtitle: 'Comment your favorite below' },
    ],
  },
];

const makeSlide = (overrides = {}) => ({
  id: Date.now() + Math.random(),
  layout: 'text',
  tag: '',
  headline: 'New Slide',
  subtitle: '',
  body: 'Add your content here.',
  number: '',
  items: ['Item one', 'Item two', 'Item three'],
  author: '',
  ...overrides,
});

const defaultSlides = [
  makeSlide({ id: 1, layout: 'cover', tag: '5 TIPS', headline: 'Design Tips\nFor Beginners', subtitle: 'Swipe to learn more' }),
  makeSlide({ id: 2, layout: 'bignum', number: '01', headline: 'White Space', body: 'Give your content room to breathe. Cramped designs feel overwhelming.' }),
  makeSlide({ id: 3, layout: 'bignum', number: '02', headline: 'Color Palette', body: 'Stick to 2–3 colors. Consistency builds brand recognition.' }),
  makeSlide({ id: 4, layout: 'bignum', number: '03', headline: 'Typography', body: 'Choose one heading font and one body font. Less is more.' }),
  makeSlide({ id: 5, layout: 'list', headline: 'Quick Wins', items: ['Align everything to a grid', 'Use sufficient contrast', 'Keep layouts consistent', 'Remove unnecessary elements'] }),
  makeSlide({ id: 6, layout: 'cta', headline: 'Follow For\nMore Tips', subtitle: 'Like & share if this helped' }),
];

/* ═══════════════════════════════════════════════════════
   SLIDE PREVIEW
   ═══════════════════════════════════════════════════════ */
const SlidePreview = React.forwardRef(({ slide, theme, brand, slideIndex, totalSlides }, ref) => {
  const grad = GRADIENTS.find(g => g.id === theme.gradient) || GRADIENTS[0];
  const bg = BACKGROUNDS.find(b => b.id === theme.background) || BACKGROUNDS[0];
  const font = FONTS.find(f => f.id === theme.font) || FONTS[0];
  const gradientCSS = `linear-gradient(${grad.angle}deg, ${grad.colors[0]}, ${grad.colors[1]})`;
  const seed = (theme.seed || 42) + slideIndex * 137;

  const rand = (min, max, offset = 0) => {
    const x = Math.sin(seed + offset) * 10000;
    return min + (x - Math.floor(x)) * (max - min);
  };

  const gradText = {
    background: gradientCSS,
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  };

  const renderLayout = () => {
    switch (slide.layout) {
      case 'cover':
        return (
          <div className="cm-layout cm-layout-cover">
            {slide.tag && <div className="cm-tag">{slide.tag}</div>}
            <h1 className="cm-headline cm-headline-lg" style={gradText}>
              {(slide.headline || '').split('\n').map((l, i) => <span key={i}>{l}</span>)}
            </h1>
            {slide.subtitle && <p className="cm-subtitle">{slide.subtitle}</p>}
            {brand.showSwipe && slideIndex === 0 && (
              <div className="cm-swipe">Swipe <span className="cm-swipe-arrow">→</span></div>
            )}
          </div>
        );

      case 'text':
        return (
          <div className="cm-layout cm-layout-text">
            {slide.number && <div className="cm-num-badge">{slide.number}</div>}
            <div className="cm-accent" style={{ background: gradientCSS }} />
            <h2 className="cm-headline" style={gradText}>
              {(slide.headline || '').split('\n').map((l, i) => <span key={i}>{l}</span>)}
            </h2>
            {slide.body && <p className="cm-body">{slide.body}</p>}
          </div>
        );

      case 'bignum':
        return (
          <div className="cm-layout cm-layout-bignum">
            <div className="cm-bignum" style={gradText}>{slide.number || '01'}</div>
            <div className="cm-accent cm-accent-center" style={{ background: gradientCSS }} />
            <h2 className="cm-headline cm-headline-center">{slide.headline}</h2>
            {slide.body && <p className="cm-body cm-body-center">{slide.body}</p>}
          </div>
        );

      case 'list':
        return (
          <div className="cm-layout cm-layout-list">
            <h2 className="cm-headline" style={gradText}>
              {(slide.headline || '').split('\n').map((l, i) => <span key={i}>{l}</span>)}
            </h2>
            <div className="cm-accent" style={{ background: gradientCSS }} />
            <ul className="cm-list">
              {(slide.items || []).map((item, i) => (
                <li key={i}>
                  <span className="cm-bullet" style={{ background: gradientCSS }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        );

      case 'quote':
        return (
          <div className="cm-layout cm-layout-quote">
            <div className="cm-quote-mark" style={gradText}>❝</div>
            <blockquote className="cm-quote-body">{slide.body}</blockquote>
            {slide.author && <div className="cm-quote-author">{slide.author}</div>}
          </div>
        );

      case 'cta':
        return (
          <div className="cm-layout cm-layout-cta">
            <h1 className="cm-headline cm-headline-lg cm-headline-center" style={gradText}>
              {(slide.headline || '').split('\n').map((l, i) => <span key={i}>{l}</span>)}
            </h1>
            {slide.subtitle && <p className="cm-cta-sub">{slide.subtitle}</p>}
            {brand.handle && <div className="cm-cta-handle" style={gradText}>{brand.handle}</div>}
          </div>
        );

      default: return null;
    }
  };

  return (
    <div ref={ref} className="cm-slide" style={{ fontFamily: font.family, background: bg.bg }}>
      {/* Glow */}
      <div className="cm-glow" style={{
        background: `
          radial-gradient(ellipse 60% 40% at ${65 + rand(-15, 15, 1)}% ${25 + rand(-10, 10, 2)}%, ${grad.colors[0]}22, transparent),
          radial-gradient(ellipse 50% 35% at ${30 + rand(-15, 15, 3)}% ${75 + rand(-10, 10, 4)}%, ${grad.colors[1]}1a, transparent)
        `,
      }} />
      {/* Dots */}
      <svg className="cm-dots-svg" viewBox="0 0 100 125" preserveAspectRatio="none">
        {Array.from({ length: 14 }, (_, i) => (
          <circle key={i} cx={rand(5, 95, i * 2.1)} cy={rand(5, 120, i * 3.7)}
            r={rand(0.35, 0.85, i * 1.3)} fill={grad.colors[i % 2]} opacity={rand(0.15, 0.4, i * 0.9)} />
        ))}
      </svg>
      {/* Content */}
      <div className="cm-content">{renderLayout()}</div>
      {/* Footer */}
      <div className="cm-footer">
        <div className="cm-footer-l">
          {brand.showDots && (
            <div className="cm-dots">
              {Array.from({ length: totalSlides }, (_, i) => (
                <span key={i} className={`cm-dot${i === slideIndex ? ' active' : ''}`}
                  style={i === slideIndex ? { background: grad.colors[0] } : {}} />
              ))}
            </div>
          )}
        </div>
        <div className="cm-footer-r">
          {brand.handle && slide.layout !== 'cta' && <span className="cm-handle">{brand.handle}</span>}
          {brand.showNumbers && <span className="cm-pagenum">{slideIndex + 1}/{totalSlides}</span>}
        </div>
      </div>
      {/* Vignette */}
      <div className="cm-vignette" />
import { useState, useRef, useCallback, useEffect, forwardRef } from 'react';
import html2canvas from 'html2canvas';
import ToolPage from '../components/ToolPage';

/* ---------------------------------------------------------------
   PROFESSIONAL POST MAKER — Social Media Content Creator
   --------------------------------------------------------------- */

// -- Platform / Export Sizes --
const PLATFORMS = [
  { id: 'ig-post',  name: 'Instagram Post',    w: 1080, h: 1350, label: '4:5',    icon: '📸' },
  { id: 'ig-story', name: 'Instagram Story',   w: 1080, h: 1920, label: '9:16',   icon: '📱' },
  { id: 'square',   name: 'Square',            w: 1080, h: 1080, label: '1:1',    icon: '⬜' },
  { id: 'twitter',  name: 'Twitter / X',       w: 1200, h: 675,  label: '16:9',   icon: '🐦' },
  { id: 'linkedin', name: 'LinkedIn',          w: 1200, h: 627,  label: '1.91:1', icon: '💼' },
  { id: 'facebook', name: 'Facebook',          w: 1200, h: 630,  label: '1.91:1', icon: '👤' },
  { id: 'pinterest',name: 'Pinterest',         w: 1000, h: 1500, label: '2:3',    icon: '📌' },
  { id: 'yt-thumb', name: 'YouTube Thumbnail', w: 1280, h: 720,  label: '16:9',   icon: '🎬' },
];

// -- Gradients --
const GRADIENTS = [
  { id: 'aurora',   colors: ['#a855f7','#06b6d4','#22c55e'], angle: 135 },
  { id: 'sunset',   colors: ['#f97316','#ec4899','#8b5cf6'], angle: 120 },
  { id: 'ocean',    colors: ['#0ea5e9','#6366f1','#a855f7'], angle: 150 },
  { id: 'fire',     colors: ['#ef4444','#f97316','#fbbf24'], angle: 120 },
  { id: 'neon',     colors: ['#f0abfc','#c084fc','#818cf8'], angle: 90  },
  { id: 'mint',     colors: ['#34d399','#2dd4bf','#67e8f9'], angle: 135 },
  { id: 'berry',    colors: ['#f472b6','#c084fc','#818cf8'], angle: 150 },
  { id: 'gold',     colors: ['#fbbf24','#f59e0b','#d97706'], angle: 135 },
  { id: 'cosmic',   colors: ['#8b5cf6','#ec4899','#06b6d4'], angle: 180 },
  { id: 'emerald',  colors: ['#10b981','#059669','#047857'], angle: 135 },
  { id: 'rose',     colors: ['#fb7185','#f43f5e','#e11d48'], angle: 120 },
  { id: 'sky',      colors: ['#7dd3fc','#38bdf8','#0ea5e9'], angle: 180 },
  { id: 'lavender', colors: ['#c4b5fd','#a78bfa','#8b5cf6'], angle: 135 },
  { id: 'arctic',   colors: ['#e0f2fe','#7dd3fc','#0ea5e9'], angle: 180 },
  { id: 'forest',   colors: ['#22c55e','#14b8a6','#0ea5e9'], angle: 135 },
  { id: 'peach',    colors: ['#fcd34d','#fbbf24','#f97316'], angle: 150 },
];

// -- Background Colors --
const BG_COLORS = [
  { id: 'midnight',    color: '#0a0a0f', accent: '#1a1a2e' },
  { id: 'charcoal',    color: '#121212', accent: '#1e1e1e' },
  { id: 'deep-blue',   color: '#0c1222', accent: '#162032' },
  { id: 'deep-purple', color: '#120c1c', accent: '#1c1428' },
  { id: 'dark-teal',   color: '#0a1615', accent: '#122220' },
  { id: 'wine',        color: '#1a0c14', accent: '#281420' },
  { id: 'slate',       color: '#0f172a', accent: '#1e293b' },
  { id: 'obsidian',    color: '#050505', accent: '#111111' },
  { id: 'navy',        color: '#0a1628', accent: '#152238' },
  { id: 'warm-dark',   color: '#1c1410', accent: '#28201a' },
];

// -- BG Styles --
const BG_STYLES = [
  { id: 'radial-glow', name: 'Radial Glow', icon: '🌟' },
  { id: 'mesh',        name: 'Mesh',        icon: '🎨' },
  { id: 'spotlight',   name: 'Spotlight',   icon: '💡' },
  { id: 'aurora',      name: 'Aurora',      icon: '🌈' },
  { id: 'duotone',     name: 'Duotone',     icon: '🎭' },
  { id: 'glass',       name: 'Glass',       icon: '🪟' },
  { id: 'waves',       name: 'Waves',       icon: '🌊' },
  { id: 'particles',   name: 'Particles',   icon: '✨'  },
];

// -- Fonts --
const FONTS = [
  { id: 'inter',       name: 'Inter',         family: "'Inter', sans-serif",         weight: 800 },
  { id: 'poppins',     name: 'Poppins',       family: "'Poppins', sans-serif",       weight: 800 },
  { id: 'playfair',    name: 'Playfair',      family: "'Playfair Display', serif",   weight: 700 },
  { id: 'space',       name: 'Space Grotesk', family: "'Space Grotesk', sans-serif", weight: 700 },
  { id: 'outfit',      name: 'Outfit',        family: "'Outfit', sans-serif",        weight: 800 },
  { id: 'montserrat',  name: 'Montserrat',    family: "'Montserrat', sans-serif",    weight: 800 },
  { id: 'raleway',     name: 'Raleway',       family: "'Raleway', sans-serif",       weight: 700 },
  { id: 'dm-sans',     name: 'DM Sans',       family: "'DM Sans', sans-serif",       weight: 700 },
  { id: 'bebas',       name: 'Bebas Neue',    family: "'Bebas Neue', sans-serif",    weight: 400 },
  { id: 'oswald',      name: 'Oswald',        family: "'Oswald', sans-serif",        weight: 700 },
  { id: 'lato',        name: 'Lato',          family: "'Lato', sans-serif",          weight: 900 },
  { id: 'roboto-slab', name: 'Roboto Slab',   family: "'Roboto Slab', serif",        weight: 700 },
];

// -- Text Effects --
const TEXT_EFFECTS = [
  { id: 'gradient', name: 'Gradient', icon: '🌈' },
  { id: 'solid',    name: 'Solid',    icon: '⬜' },
  { id: 'glow',     name: 'Glow',     icon: '💫' },
  { id: 'neon',     name: 'Neon',     icon: '⚡' },
  { id: 'outline',  name: 'Outline',  icon: '🔲' },
  { id: 'shadow',   name: 'Shadow',   icon: '🌑' },
  { id: '3d',       name: '3D',       icon: '🧊' },
  { id: 'retro',    name: 'Retro',    icon: '📺' },
];

// -- Shapes --
const SHAPES = [
  { id: 'none',     name: 'None',     icon: '🚫'  },
  { id: 'dots',     name: 'Dots',     icon: '•' },
  { id: 'circles',  name: 'Circles',  icon: '○'  },
  { id: 'grid',     name: 'Grid',     icon: '▦'  },
  { id: 'bokeh',    name: 'Bokeh',    icon: '🔵' },
  { id: 'stars',    name: 'Stars',    icon: '★' },
  { id: 'lines',    name: 'Lines',    icon: '═'  },
  { id: 'confetti', name: 'Confetti', icon: '🎊' },
];

// -- Frames --
const FRAMES = [
  { id: 'none',    name: 'None'    },
  { id: 'thin',    name: 'Thin'    },
  { id: 'thick',   name: 'Thick'   },
  { id: 'rounded', name: 'Rounded' },
  { id: 'double',  name: 'Double'  },
  { id: 'corner',  name: 'Corners' },
];

// -- Templates --
const TEMPLATES = [
  { id: 'bold', name: 'Bold Statement', icon: '💪',
    defaults: { topLabel: 'FEATURED', titleLine1: 'Make Your', titleLine2: 'Ideas Stand Out', subtitle: '', footer: '@yourhandle', textAlign: 'left', verticalAlign: 'center' }},
  { id: 'quote', name: 'Quote', icon: '💬',
    defaults: { topLabel: '', titleLine1: '"Design is not just', titleLine2: 'what it looks like."', subtitle: '— Steve Jobs', footer: '', textAlign: 'center', verticalAlign: 'center' }},
  { id: 'tip', name: 'Tip / Hack', icon: '💡',
    defaults: { topLabel: '💡 PRO TIP', titleLine1: 'Always Use', titleLine2: 'White Space', subtitle: 'Great design uses space intentionally to guide the eye.', footer: '@designtips', textAlign: 'left', verticalAlign: 'center' }},
  { id: 'announce', name: 'Announcement', icon: '📢',
    defaults: { topLabel: '📢 NEW LAUNCH', titleLine1: 'Something Big', titleLine2: 'Is Coming', subtitle: 'Stay tuned for the reveal', footer: 'yourbrand.com', textAlign: 'center', verticalAlign: 'center' }},
  { id: 'stat', name: 'Statistic', icon: '📊',
    defaults: { topLabel: 'DID YOU KNOW?', titleLine1: '73% of Users', titleLine2: 'Prefer Visual Content', subtitle: 'Source: HubSpot Research 2024', footer: '', textAlign: 'left', verticalAlign: 'center' }},
  { id: 'minimal', name: 'Minimal', icon: '○',
    defaults: { topLabel: '', titleLine1: 'Less is', titleLine2: 'More', subtitle: '', footer: 'yourname.com', textAlign: 'center', verticalAlign: 'center' }},
  { id: 'cta', name: 'Call to Action', icon: '🚀',
    defaults: { topLabel: 'LIMITED OFFER', titleLine1: 'Join the', titleLine2: 'Waitlist Now', subtitle: 'Be the first 1000 to get early access.', footer: 'signup.link/early', textAlign: 'center', verticalAlign: 'center' }},
  { id: 'carousel', name: 'Carousel Slide', icon: '📑',
    defaults: { topLabel: 'SLIDE 01 / 10', titleLine1: 'How to Build', titleLine2: 'a Great Brand', subtitle: 'A step-by-step guide to modern branding.', footer: '@creativestudio', textAlign: 'left', verticalAlign: 'center' }},
];

/* ----------------------------------------
   RENDERING HELPERS
   ---------------------------------------- */

const sr = (seed, i) => { const x = Math.sin(seed * 9301 + i * 49297) * 10000; return x - Math.floor(x); };

const opHex = (val) => Math.round(Math.max(0, Math.min(255, val))).toString(16).padStart(2, '0');

// -- BG Renderer --
const BgRenderer = ({ style, baseColor, gradient, intensity, seed }) => {
  const base = BG_COLORS.find(b => b.id === baseColor) || BG_COLORS[0];
  const grad = GRADIENTS.find(g => g.id === gradient) || GRADIENTS[0];
  const abs = { position: 'absolute', inset: 0 };

  switch (style) {
    case 'mesh': {
      const blobs = grad.colors.map((c, i) => ({ c, x: 20 + sr(seed, i*3)*60, y: 20 + sr(seed, i*3+1)*60, s: 40 + sr(seed, i*3+2)*40 }));
      return (<div style={{ ...abs, background: base.color, overflow: 'hidden' }}>
        <div style={{ ...abs, inset: '-50%', filter: 'blur(80px)' }}>
          {blobs.map((b, i) => (<div key={i} style={{ position: 'absolute', left: `${b.x}%`, top: `${b.y}%`, width: `${b.s}%`, height: `${b.s}%`, borderRadius: '50%', background: b.c, opacity: intensity/255, transform: 'translate(-50%,-50%)' }} />))}
        </div>
      </div>);
    }
    case 'spotlight':
      return (<div style={{ ...abs, background: base.color }}>
        <div style={{ ...abs, left: `${30+sr(seed,1)*40}%`, top: `${20+sr(seed,2)*30}%`, width: '80%', height: '80%', background: `radial-gradient(ellipse at center, ${grad.colors[0]}${opHex(intensity*0.6)}, transparent 60%)`, transform: 'translate(-50%,-50%)' }} />
        <div style={{ ...abs, background: `radial-gradient(ellipse 100% 100% at 50% 120%, ${grad.colors[1]}30, transparent 50%)` }} />
      </div>);
    case 'aurora':
      return (<div style={{ ...abs, background: base.color, overflow: 'hidden' }}>
        {[0,1,2,3].map(i => (<div key={i} style={{ position: 'absolute', top: `${-20+sr(seed,i*2)*40}%`, left: `${sr(seed,i*2+1)*100}%`, width: '100%', height: '60%', background: `linear-gradient(180deg, ${grad.colors[i%grad.colors.length]}00, ${grad.colors[i%grad.colors.length]}${opHex(intensity*0.4)}, ${grad.colors[i%grad.colors.length]}00)`, filter: `blur(${40+sr(seed,i)*40}px)`, transform: `skewX(${-20+sr(seed,i)*40}deg) translateX(-50%)` }} />))}
      </div>);
    case 'duotone':
      return (<div style={{ ...abs, background: base.color }}>
        <div style={{ ...abs, background: `linear-gradient(135deg, ${grad.colors[0]} 0%, ${base.color} 50%, ${grad.colors[1]} 100%)`, opacity: intensity/255 }} />
        <div style={{ ...abs, background: `radial-gradient(ellipse at 30% 20%, ${grad.colors[0]}40, transparent 50%)` }} />
        <div style={{ ...abs, background: `radial-gradient(ellipse at 70% 80%, ${grad.colors[1]}40, transparent 50%)` }} />
      </div>);
    case 'glass':
      return (<div style={{ ...abs, background: base.color, overflow: 'hidden' }}>
        <div style={{ position:'absolute', top:'-20%', left:'-10%', width:'60%', height:'60%', background:grad.colors[0], filter:'blur(80px)', opacity:intensity/255*0.6, borderRadius:'50%' }} />
        <div style={{ position:'absolute', bottom:'-20%', right:'-10%', width:'50%', height:'50%', background:grad.colors[1], filter:'blur(80px)', opacity:intensity/255*0.5, borderRadius:'50%' }} />
        <div style={{ ...abs, inset:'8%', background:'rgba(255,255,255,0.03)', backdropFilter:'blur(40px)', borderRadius:'24px', border:'1px solid rgba(255,255,255,0.08)' }} />
      </div>);
    case 'waves':
      return (<div style={{ ...abs, background: base.color }}>
        <svg style={{ position:'absolute', bottom:0, left:0, width:'100%', height:'60%' }} viewBox="0 0 100 100" preserveAspectRatio="none">
          {[0,1,2].map(i => (<path key={i} d={`M0,${60+i*15} Q25,${50+i*15+(seed%10)} 50,${60+i*15} T100,${60+i*15} L100,100 L0,100 Z`} fill={grad.colors[i%grad.colors.length]} opacity={intensity/255*(0.3+i*0.15)} />))}
        </svg>
      </div>);
    case 'particles':
      return (<div style={{ ...abs, background: base.color }}>
        <div style={{ ...abs, background: `radial-gradient(ellipse at center, ${grad.colors[0]}20, transparent 70%)` }} />
        {Array.from({length:40},(_,i) => (<div key={i} style={{ position:'absolute', left:`${sr(seed,i*2)*100}%`, top:`${sr(seed,i*2+1)*100}%`, width:`${2+sr(seed,i*2+2)*6}px`, height:`${2+sr(seed,i*2+2)*6}px`, background:grad.colors[i%grad.colors.length], borderRadius:'50%', opacity:intensity/255*(0.2+sr(seed,i*2+3)*0.6), boxShadow:`0 0 ${4+sr(seed,i)*8}px ${grad.colors[i%grad.colors.length]}` }} />))}
      </div>);
    default: // radial-glow
      return (<div style={{ ...abs, background: `radial-gradient(ellipse 80% 50% at 50% -20%, ${grad.colors[0]}${opHex(intensity*0.5)}, transparent), radial-gradient(ellipse 60% 40% at 80% 100%, ${grad.colors[1]}${opHex(intensity*0.4)}, transparent), radial-gradient(ellipse 50% 30% at 10% 80%, ${(grad.colors[2]||grad.colors[0])}${opHex(intensity*0.3)}, transparent), linear-gradient(180deg, ${base.accent} 0%, ${base.color} 100%)` }} />);
  }
};

// -- Shape Overlay --
const ShapeOverlay = ({ shape, gradient, seed, opacity }) => {
  const grad = GRADIENTS.find(g => g.id === gradient) || GRADIENTS[0];
  if (shape === 'none') return null;
  const svgStyle = { position:'absolute', inset:0, width:'100%', height:'100%', opacity, pointerEvents:'none', zIndex:3 };
  const elements = {
    dots: Array.from({length:30},(_,i) => <circle key={i} cx={`${sr(seed,i*2)*100}%`} cy={`${sr(seed,i*2+1)*100}%`} r={2+sr(seed,i*2+2)*6} fill={grad.colors[i%grad.colors.length]} opacity={0.3+sr(seed,i)*0.5} />),
    circles: [0,1,2,3,4].map(i => <circle key={i} cx={`${15+sr(seed,i)*70}%`} cy={`${15+sr(seed,i+5)*70}%`} r={20+sr(seed,i+10)*40} fill="none" stroke={grad.colors[i%grad.colors.length]} strokeWidth={0.8} opacity={0.2+sr(seed,i)*0.3} />),
    grid: Array.from({length:64},(_,i) => <circle key={i} cx={`${(i%8)*14+4}%`} cy={`${Math.floor(i/8)*14+4}%`} r={2} fill={grad.colors[i%grad.colors.length]} opacity={0.15+sr(seed,i)*0.25} />),
    bokeh: Array.from({length:16},(_,i) => <circle key={i} cx={`${sr(seed,i*2)*100}%`} cy={`${sr(seed,i*2+1)*100}%`} r={5+sr(seed,i)*20} fill={grad.colors[i%grad.colors.length]} opacity={0.05+sr(seed,i)*0.12} />),
    stars: Array.from({length:18},(_,i) => { const cx=sr(seed,i*2)*100,cy=sr(seed,i*2+1)*100,s=1.5+sr(seed,i)*3; return <polygon key={i} points={`${cx},${cy-s} ${cx+s*0.3},${cy-s*0.3} ${cx+s},${cy} ${cx+s*0.3},${cy+s*0.3} ${cx},${cy+s} ${cx-s*0.3},${cy+s*0.3} ${cx-s},${cy} ${cx-s*0.3},${cy-s*0.3}`} fill={grad.colors[i%grad.colors.length]} opacity={0.3+sr(seed,i)*0.5} />; }),
    lines: Array.from({length:8},(_,i) => <line key={i} x1={`${sr(seed,i*4)*100}%`} y1={`${sr(seed,i*4+1)*100}%`} x2={`${sr(seed,i*4+2)*100}%`} y2={`${sr(seed,i*4+3)*100}%`} stroke={grad.colors[i%grad.colors.length]} strokeWidth={0.6} opacity={0.15+sr(seed,i)*0.2} />),
    confetti: Array.from({length:35},(_,i) => { const x=sr(seed,i*2)*100,y=sr(seed,i*2+1)*100,w=0.8+sr(seed,i)*2,h=2+sr(seed,i+1)*5; return <rect key={i} x={x} y={y} width={w} height={h} fill={grad.colors[i%grad.colors.length]} opacity={0.25+sr(seed,i)*0.45} transform={`rotate(${sr(seed,i+2)*360} ${x} ${y})`} />; }),
  };
  return <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={svgStyle}>{elements[shape]}</svg>;
};

// -- Frame Overlay --
const FrameOverlay = ({ frame, colors }) => {
  if (frame === 'none') return null;
  const a = { position:'absolute', inset:0, pointerEvents:'none', zIndex:8 };
  const bc = `${colors[0]}60`;
  switch (frame) {
    case 'thin': return <div style={{ ...a, border:`1px solid ${bc}`, inset:'12px' }} />;
    case 'thick': return <div style={{ ...a, border:`3px solid ${bc}`, inset:'10px' }} />;
    case 'rounded': return <div style={{ ...a, border:`2px solid ${bc}`, inset:'12px', borderRadius:'16px' }} />;
    case 'double': return <><div style={{ ...a, border:`1px solid ${bc}`, inset:'10px' }} /><div style={{ ...a, border:`1px solid ${bc}`, inset:'16px' }} /></>;
    case 'corner': { const m = { position:'absolute', width:'24px', height:'24px', borderColor:bc, borderStyle:'solid' }; return <div style={a}><div style={{...m,top:12,left:12,borderWidth:'2px 0 0 2px'}} /><div style={{...m,top:12,right:12,borderWidth:'2px 2px 0 0'}} /><div style={{...m,bottom:12,left:12,borderWidth:'0 0 2px 2px'}} /><div style={{...m,bottom:12,right:12,borderWidth:'0 2px 2px 0'}} /></div>; }
    default: return null;
  }
};

// -- Text Style --
const getTextStyle = (effect, gradientId, fontId, fontSize) => {
  const grad = GRADIENTS.find(g => g.id === gradientId) || GRADIENTS[0];
  const f = FONTS.find(fn => fn.id === fontId) || FONTS[0];
  const base = { fontFamily:f.family, fontWeight:f.weight, fontSize:`${fontSize}px`, lineHeight:1.15, letterSpacing:'-0.02em', margin:0, display:'flex', flexDirection:'column' };
  switch (effect) {
    case 'gradient': return { ...base, background:`linear-gradient(${grad.angle}deg, ${grad.colors.join(', ')})`, backgroundClip:'text', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' };
    case 'solid': return { ...base, color:'#ffffff' };
    case 'glow': return { ...base, color:grad.colors[0], textShadow:`0 0 20px ${grad.colors[0]}80, 0 0 40px ${grad.colors[0]}40, 0 0 60px ${grad.colors[0]}20` };
    case 'neon': return { ...base, color:'#fff', textShadow:`0 0 5px #fff, 0 0 10px #fff, 0 0 20px ${grad.colors[0]}, 0 0 40px ${grad.colors[0]}, 0 0 60px ${grad.colors[0]}` };
    case 'outline': return { ...base, color:'transparent', WebkitTextStroke:`2px ${grad.colors[0]}` };
    case 'shadow': return { ...base, color:'#fff', textShadow:`4px 4px 0 ${grad.colors[0]}, 8px 8px 0 ${grad.colors[1]}40` };
    case '3d': return { ...base, color:'#fff', textShadow:`1px 1px 0 ${grad.colors[0]}, 2px 2px 0 ${grad.colors[0]}cc, 3px 3px 0 ${grad.colors[0]}99, 4px 4px 0 ${grad.colors[0]}66, 5px 5px 10px rgba(0,0,0,0.5)` };
    case 'retro': return { ...base, color:grad.colors[0], textShadow:`3px 3px 0 ${grad.colors[1]}, 6px 6px 0 ${(grad.colors[2]||grad.colors[0])}40` };
    default: return { ...base, color:'#ffffff' };
  }
};

/* ----------------------------------------
   POSTER PREVIEW
   ---------------------------------------- */
const PosterPreview = forwardRef(({ config, platform }, ref) => {
  const plat = PLATFORMS.find(p => p.id === platform) || PLATFORMS[0];
  const aspect = plat.w / plat.h;
  const previewH = 420;
  const previewW = previewH * aspect;
  const grad = GRADIENTS.find(g => g.id === config.gradient) || GRADIENTS[0];
  const titleStyle = getTextStyle(config.textEffect, config.gradient, config.font, config.fontSize);
  const fontFamily = FONTS.find(fn => fn.id === config.font)?.family || "'Inter', sans-serif";

  return (
    <div ref={ref} className="pm-poster" style={{ width: Math.min(previewW, 380), height: Math.min(previewW, 380)/aspect, position:'relative', overflow:'hidden', borderRadius:'12px', boxShadow:'0 12px 48px rgba(0,0,0,0.5)', flexShrink:0 }}>
      {config.bgImage ? (
        <div style={{ position:'absolute', inset:0 }}>
          <div style={{ position:'absolute', inset:0, backgroundImage:`url(${config.bgImage})`, backgroundSize:'cover', backgroundPosition:'center' }} />
          <div style={{ position:'absolute', inset:0, background:`rgba(0,0,0,${config.imageOverlay/100})` }} />
        </div>
      ) : (
        <BgRenderer style={config.bgStyle} baseColor={config.baseColor} gradient={config.gradient} intensity={config.intensity} seed={config.seed} />
      )}
      <ShapeOverlay shape={config.shape} gradient={config.gradient} seed={config.seed} opacity={config.shapeOpacity} />
      <FrameOverlay frame={config.frame} colors={grad.colors} />
      {config.grain > 0 && <div style={{ position:'absolute', inset:0, zIndex:6, pointerEvents:'none', backgroundImage:`url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E")`, opacity:config.grain/100*0.5, mixBlendMode:'overlay' }} />}
      {config.vignette > 0 && <div style={{ position:'absolute', inset:0, zIndex:7, pointerEvents:'none', background:`radial-gradient(ellipse 70% 70% at center, transparent 40%, rgba(0,0,0,${config.vignette/100}) 100%)` }} />}
      <div style={{ position:'relative', zIndex:10, display:'flex', flexDirection:'column', height:'100%', padding:`${config.paddingY}px ${config.paddingX}px`, textAlign:config.textAlign, justifyContent: config.verticalAlign==='top'?'flex-start':config.verticalAlign==='bottom'?'flex-end':'center' }}>
        {config.topLabel && <div style={{ fontSize:'9px', fontWeight:700, letterSpacing:'0.2em', textTransform:'uppercase', color:'rgba(255,255,255,0.5)', marginBottom:'10px', fontFamily }}>{config.topLabel}</div>}
        <h1 style={titleStyle}>
          {config.titleLine1 && <span>{config.titleLine1}</span>}
          {config.titleLine2 && <span>{config.titleLine2}</span>}
        </h1>
        {config.subtitle && <p style={{ fontSize:'10px', color:'rgba(255,255,255,0.55)', marginTop:'10px', lineHeight:1.5, fontWeight:400, margin:'10px 0 0 0', fontFamily }}>{config.subtitle}</p>}
        <div style={{ flex:1 }} />
        {config.footer && <div style={{ fontSize:'10px', color:'rgba(255,255,255,0.5)', fontWeight:600, fontFamily }}>{config.footer}</div>}
      </div>
    </div>
  );
});

/* -- Slider -- */
const Slider = ({ label, value, min, max, onChange, step = 1 }) => (
  <div className="pm-slider-field">
    <div className="pm-slider-header">
      <span className="pm-slider-label">{label}</span>
      <span className="pm-slider-value">{Number.isInteger(step) ? value : value.toFixed(2)}</span>
    </div>
    <input type="range" className="pm-slider" min={min} max={max} step={step} value={value} onChange={e => onChange(parseFloat(e.target.value))} />
  </div>
);

/* ---------------------------------------
   MAIN COMPONENT
   --------------------------------------- */
const PostMaker = () => {
  const [slides, setSlides] = useState(defaultSlides);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [theme, setTheme] = useState({ gradient: 'purple-cyan', background: 'midnight', font: 'inter', seed: 42 });
  const [brand, setBrand] = useState({ handle: '@yourhandle', showNumbers: true, showDots: true, showSwipe: true });
  const [format, setFormat] = useState('instagram');
  const [activeTab, setActiveTab] = useState('slides');
  const [exporting, setExporting] = useState(false);
  const posterRef = useRef(null);
  const fileRef = useRef(null);
  const [activeTab, setActiveTab] = useState('template');
  const [platform, setPlatform] = useState('ig-post');
  const [exporting, setExporting] = useState(false);

  const [config, setConfig] = useState({
    topLabel: 'FEATURED', titleLine1: 'Make Your', titleLine2: 'Ideas Stand Out',
    subtitle: '', footer: '@yourhandle',
    bgStyle: 'radial-glow', baseColor: 'midnight', gradient: 'aurora', intensity: 180, seed: 42,
    bgImage: null, imageOverlay: 50,
    font: 'inter', fontSize: 32, textEffect: 'gradient', textAlign: 'left', verticalAlign: 'center',
    paddingX: 24, paddingY: 28,
    shape: 'dots', shapeOpacity: 0.6, frame: 'none', grain: 0, vignette: 20,
  });

  const update = (k, v) => setConfig(prev => ({ ...prev, [k]: v }));
  const updateMulti = (o) => setConfig(prev => ({ ...prev, ...o }));

  useEffect(() => {
    if (!document.getElementById('pm-google-fonts')) {
      const fams = ['Inter:wght@400;600;700;800','Poppins:wght@400;600;700;800','Playfair+Display:wght@400;700','Space+Grotesk:wght@400;500;600;700','Outfit:wght@400;500;600;700;800','Montserrat:wght@400;500;600;700;800','Raleway:wght@400;500;600;700','DM+Sans:wght@400;500;600;700','Bebas+Neue','Oswald:wght@400;500;600;700','Lato:wght@400;700;900','Roboto+Slab:wght@400;500;600;700'];
      const link = document.createElement('link'); link.id = 'pm-google-fonts'; link.rel = 'stylesheet';
      link.href = `https://fonts.googleapis.com/css2?${fams.map(f=>`family=${f}`).join('&')}&display=swap`;
      document.head.appendChild(link);
    }
  }, []);

  const applyTemplate = (tpl) => updateMulti({ topLabel: tpl.defaults.topLabel, titleLine1: tpl.defaults.titleLine1, titleLine2: tpl.defaults.titleLine2, subtitle: tpl.defaults.subtitle||'', footer: tpl.defaults.footer||'', textAlign: tpl.defaults.textAlign||'left', verticalAlign: tpl.defaults.verticalAlign||'center' });

  const randomize = () => updateMulti({ gradient: GRADIENTS[Math.floor(Math.random()*GRADIENTS.length)].id, bgStyle: BG_STYLES[Math.floor(Math.random()*BG_STYLES.length)].id, baseColor: BG_COLORS[Math.floor(Math.random()*BG_COLORS.length)].id, shape: SHAPES[Math.floor(Math.random()*SHAPES.length)].id, textEffect: TEXT_EFFECTS[Math.floor(Math.random()*TEXT_EFFECTS.length)].id, seed: Math.floor(Math.random()*10000), intensity: 120+Math.floor(Math.random()*100), grain: Math.floor(Math.random()*25), vignette: 10+Math.floor(Math.random()*35) });

  /* Load Google Fonts */
  useEffect(() => {
    if (document.getElementById('cm-gfonts')) return;
    const link = document.createElement('link');
    link.id = 'cm-gfonts';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=Poppins:wght@400;600;700;800&family=Playfair+Display:wght@400;700&family=Space+Grotesk:wght@400;600;700&family=Outfit:wght@400;600;700;800&family=DM+Sans:wght@400;600;700&display=swap';
    document.head.appendChild(link);
  }, []);

  const current = slides[currentSlide] || slides[0];
  const fmt = FORMATS.find(f => f.id === format) || FORMATS[0];
  const previewW = 320;
  const previewH = Math.round(previewW * (fmt.height / fmt.width));

  const updateSlide = (field, value) => {
    setSlides(s => s.map((sl, i) => i === currentSlide ? { ...sl, [field]: value } : sl));
  };

  const addSlide = () => {
    const ns = makeSlide({ number: String(slides.length + 1).padStart(2, '0') });
    setSlides([...slides, ns]);
    setCurrentSlide(slides.length);
    setActiveTab('content');
  };

  const removeSlide = (idx) => {
    if (slides.length <= 1) return;
    const next = slides.filter((_, i) => i !== idx);
    setSlides(next);
    if (currentSlide >= next.length) setCurrentSlide(next.length - 1);
  };

  const moveSlide = (from, to) => {
    if (to < 0 || to >= slides.length) return;
    const arr = [...slides];
    const [moved] = arr.splice(from, 1);
    arr.splice(to, 0, moved);
    setSlides(arr);
    setCurrentSlide(to);
  };

  const applyTemplate = (tpl) => {
    setSlides(tpl.slides.map((s, i) => makeSlide({ ...s, id: Date.now() + i })));
    setCurrentSlide(0);
  };

  const duplicateSlide = (idx) => {
    const clone = { ...slides[idx], id: Date.now() + Math.random() };
    const arr = [...slides];
    arr.splice(idx + 1, 0, clone);
    setSlides(arr);
    setCurrentSlide(idx + 1);
  };

  const prev = () => setCurrentSlide(Math.max(0, currentSlide - 1));
  const next = () => setCurrentSlide(Math.min(slides.length - 1, currentSlide + 1));

  /* ── Export ── */
  const exportCurrent = useCallback(async () => {
    if (!posterRef.current || exporting) return;
    setExporting(true);
    try {
      const canvas = await html2canvas(posterRef.current, {
        scale: fmt.width / posterRef.current.offsetWidth,
        useCORS: true, backgroundColor: null, logging: false,
      });
      const a = document.createElement('a');
      a.download = `carousel-${currentSlide + 1}.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
    } catch (e) { console.error('Export failed:', e); }
    finally { setExporting(false); }
  }, [currentSlide, fmt, exporting]);

  const exportAll = useCallback(async () => {
    if (!posterRef.current || exporting) return;
    setExporting(true);
    const orig = currentSlide;
    try {
      for (let i = 0; i < slides.length; i++) {
        setCurrentSlide(i);
        await new Promise(r => setTimeout(r, 250));
        const canvas = await html2canvas(posterRef.current, {
          scale: fmt.width / posterRef.current.offsetWidth,
          useCORS: true, backgroundColor: null, logging: false,
        });
        const a = document.createElement('a');
        a.download = `carousel-slide-${i + 1}.png`;
        a.href = canvas.toDataURL('image/png');
        a.click();
        await new Promise(r => setTimeout(r, 150));
      }
    } catch (e) { console.error('Export all failed:', e); }
    finally { setCurrentSlide(orig); setExporting(false); }
  }, [slides, fmt, currentSlide, exporting]);

  const grad = GRADIENTS.find(g => g.id === theme.gradient) || GRADIENTS[0];

  return (
    <ToolPage
      title="Post Maker"
      description="Create stunning carousel posts with multiple slides, aesthetic templates, and one-click export."
      icon="🎨"
      color="#8b5cf6"
    >
      <div className="pm-workspace">
        {/* ══ LEFT: Preview ══ */}
        <div className="pm-preview-panel">
          <div className="pm-preview-header">
            <span>📱 Live Preview</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button className="cm-nav-btn" onClick={prev} disabled={currentSlide === 0}>‹</button>
              <span className="pm-preview-size">{currentSlide + 1} / {slides.length}</span>
              <button className="cm-nav-btn" onClick={next} disabled={currentSlide === slides.length - 1}>›</button>
=======
  const handleImageUpload = (e) => { const f=e.target.files?.[0]; if(f){const r=new FileReader(); r.onload=(ev)=>update('bgImage',ev.target?.result); r.readAsDataURL(f);} };

  const exportPNG = useCallback(async () => {
    if (!posterRef.current || exporting) return;
    setExporting(true);
    try {
      const plat = PLATFORMS.find(p => p.id === platform) || PLATFORMS[0];
      const canvas = await html2canvas(posterRef.current, { scale: plat.w/posterRef.current.offsetWidth, useCORS:true, backgroundColor:null, logging:false });
      const link = document.createElement('a');
      link.download = `post-${platform}-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png', 1.0);
      link.click();
    } catch(err) { console.error('Export failed:', err); } finally { setExporting(false); }
  }, [platform, exporting]);

  const currentP = PLATFORMS.find(p => p.id === platform) || PLATFORMS[0];

  const tabs = [
    { id: 'template', label: 'Templates', icon: '📋' },
    { id: 'text',     label: 'Text',      icon: '✏️' },
    { id: 'bg',       label: 'Background', icon: '🖼️' },
    { id: 'style',    label: 'Style',     icon: '🎨' },
    { id: 'effects',  label: 'Effects',   icon: '✨' },
    { id: 'export',   label: 'Export',    icon: '📤' },
  ];

  return (
    <ToolPage title="Post Maker" description="Create stunning social media posts with templates, gradient text, custom backgrounds, and professional effects." icon="??" color="#8b5cf6">
      <input type="file" ref={fileRef} accept="image/*" onChange={handleImageUpload} style={{ display:'none' }} />

      <div className="pm-workspace">
        {/* LEFT: Preview */}
        <div className="pm-preview-panel">
          <div className="pm-preview-header">
            <span>Live Preview</span>
            <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
              <button className="pm-action-btn" onClick={randomize} title="Randomize">🎲</button>
              <span className="pm-preview-size">{currentP.icon} {currentP.w}×{currentP.h}</span>
            </div>
          </div>

          <div className="pm-preview-container">
            <PosterPreview ref={posterRef} config={config} platform={platform} />
          </div>
          <div className="pm-preview-footer">
            <div className="pm-platform-bar">
              {PLATFORMS.slice(0,6).map(p => (
                <button key={p.id} className={`pm-platform-btn ${platform===p.id?'active':''}`} onClick={()=>setPlatform(p.id)} title={p.name}>{p.icon}</button>
              ))}
            </div>
            <button className="btn btn-primary btn-lg pm-export-btn" onClick={exportPNG} disabled={exporting}>
              {exporting ? '⏳ Exporting...' : `📥 Download ${currentP.name} PNG`}
            </button>
          </div>
        </div>

        {/* RIGHT: Controls */}
        <div className="pm-controls-panel">
          <div className="pm-tabs">
            {tabs.map(tab => (
              <button key={tab.id} className={`pm-tab ${activeTab===tab.id?'active':''}`} onClick={()=>setActiveTab(tab.id)} title={tab.label}>
                <span className="pm-tab-icon">{tab.icon}</span>
                <span className="pm-tab-label">{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="pm-controls-body">
            {/* Templates */}
            {activeTab === 'template' && (
              <div className="pm-tab-content">
                <div className="pm-section-label">Quick Start Templates</div>
                <div className="pm-template-grid">
                  {TEMPLATES.map(tpl => (
                    <button key={tpl.id} className="pm-template-btn" onClick={() => applyTemplate(tpl)}>
                      <span className="pm-template-icon">{tpl.icon}</span>
                      <span className="pm-template-name">{tpl.name}</span>
                    </button>
                  ))}
                </div>
                <div className="pm-hint-box">💡 Templates set text & layout. Customize everything in the other tabs.</div>
              </div>
            )}

            {/* Text */}
            {activeTab === 'text' && (
              <div className="pm-tab-content">
                <div className="pm-field"><label>Top Label</label><input type="text" className="pm-input" value={config.topLabel} onChange={e=>update('topLabel',e.target.value)} placeholder="CATEGORY" /></div>
                <div className="pm-field"><label>Title Line 1</label><input type="text" className="pm-input pm-input-lg" value={config.titleLine1} onChange={e=>update('titleLine1',e.target.value)} placeholder="First line..." /></div>
                <div className="pm-field"><label>Title Line 2</label><input type="text" className="pm-input pm-input-lg" value={config.titleLine2} onChange={e=>update('titleLine2',e.target.value)} placeholder="Second line..." /></div>
                <div className="pm-field"><label>Subtitle</label><textarea className="pm-input pm-textarea" value={config.subtitle} onChange={e=>update('subtitle',e.target.value)} placeholder="Optional subtitle..." rows={2} /></div>
                <div className="pm-field"><label>Footer / Brand</label><input type="text" className="pm-input" value={config.footer} onChange={e=>update('footer',e.target.value)} placeholder="@handle" /></div>
                <div className="pm-section-label" style={{marginTop:12}}>Layout</div>
                <div className="pm-field"><label>Text Align</label>
                  <div className="pm-align-row">{['left','center','right'].map(a => <button key={a} className={`pm-align-btn ${config.textAlign===a?'active':''}`} onClick={()=>update('textAlign',a)}>{a==='left'?'⬅️':a==='center'?'↔️':'➡️'}</button>)}</div>
                </div>
                <div className="pm-field"><label>Vertical Position</label>
                  <div className="pm-align-row">{['top','center','bottom'].map(v => <button key={v} className={`pm-align-btn ${config.verticalAlign===v?'active':''}`} onClick={()=>update('verticalAlign',v)}>{v==='top'?'⬆️':v==='center'?'↕️':'⬇️'}</button>)}</div>
                </div>
                <Slider label="H Padding" value={config.paddingX} min={10} max={50} onChange={v=>update('paddingX',v)} />
                <Slider label="V Padding" value={config.paddingY} min={10} max={50} onChange={v=>update('paddingY',v)} />
              </div>
            )}

            {/* Background */}
            {activeTab === 'bg' && (
              <div className="pm-tab-content">
                <div className="pm-field"><label>Background Image</label>
                  <div className="pm-image-upload-row">
                    <button className="btn btn-secondary btn-sm" onClick={()=>fileRef.current?.click()}>📁 Upload Image</button>
                    {config.bgImage && <button className="btn btn-ghost btn-sm" onClick={()=>update('bgImage',null)}>✕ Remove</button>}
                  </div>
                  {config.bgImage && <Slider label="Overlay Darkness" value={config.imageOverlay} min={0} max={90} onChange={v=>update('imageOverlay',v)} />}
                </div>
                {!config.bgImage && (<>
                  <div className="pm-field"><label>Style</label>
                    <div className="pm-mini-grid cols-4">{BG_STYLES.map(s => <button key={s.id} className={`pm-chip ${config.bgStyle===s.id?'active':''}`} onClick={()=>update('bgStyle',s.id)}><span>{s.icon}</span><span>{s.name}</span></button>)}</div>
                  </div>
                  <div className="pm-field"><label>Base Color</label>
                    <div className="pm-color-grid">{BG_COLORS.map(c => <button key={c.id} className={`pm-color-swatch ${config.baseColor===c.id?'active':''}`} onClick={()=>update('baseColor',c.id)} style={{background:c.color}} title={c.id} />)}</div>
                  </div>
                  <div className="pm-field"><label>Gradient</label>
                    <div className="pm-gradient-grid">{GRADIENTS.map(g => <button key={g.id} className={`pm-gradient-btn ${config.gradient===g.id?'active':''}`} onClick={()=>update('gradient',g.id)} style={{background:`linear-gradient(${g.angle}deg, ${g.colors.join(', ')})`}} title={g.id} />)}</div>
                  </div>
                  <Slider label="Intensity" value={config.intensity} min={50} max={255} onChange={v=>update('intensity',v)} />
                </>)}
              </div>
            )}

            {/* Style */}
            {activeTab === 'style' && (
              <div className="pm-tab-content">
                <div className="pm-field"><label>Text Effect</label>
                  <div className="pm-mini-grid cols-4">{TEXT_EFFECTS.map(e => <button key={e.id} className={`pm-chip ${config.textEffect===e.id?'active':''}`} onClick={()=>update('textEffect',e.id)}><span>{e.icon}</span><span>{e.name}</span></button>)}</div>
                </div>
                <div className="pm-field"><label>Font ({FONTS.length})</label>
                  <div className="pm-font-grid">{FONTS.map(f => <button key={f.id} className={`pm-font-btn ${config.font===f.id?'active':''}`} onClick={()=>update('font',f.id)} style={{fontFamily:f.family}}>{f.name}</button>)}</div>
                </div>
                <Slider label="Font Size" value={config.fontSize} min={18} max={56} onChange={v=>update('fontSize',v)} />
                <div className="pm-section-label" style={{marginTop:8}}>Decorative</div>
                <div className="pm-field"><label>Shapes</label>
                  <div className="pm-mini-grid cols-4">{SHAPES.map(s => <button key={s.id} className={`pm-chip ${config.shape===s.id?'active':''}`} onClick={()=>update('shape',s.id)}><span>{s.icon}</span><span>{s.name}</span></button>)}</div>
                </div>
                {config.shape !== 'none' && (<>
                  <Slider label="Shape Opacity" value={Math.round(config.shapeOpacity*100)} min={0} max={100} onChange={v=>update('shapeOpacity',v/100)} />
                  <button className="btn btn-ghost btn-sm" style={{width:'100%'}} onClick={()=>update('seed',Math.floor(Math.random()*10000))}>🎲 Randomize Pattern</button>
                </>)}
                <div className="pm-field" style={{marginTop:8}}><label>Frame</label>
                  <div className="pm-mini-grid cols-3">{FRAMES.map(f => <button key={f.id} className={`pm-chip ${config.frame===f.id?'active':''}`} onClick={()=>update('frame',f.id)}><span>{f.name}</span></button>)}</div>
                </div>
              </div>
            )}

            {/* Effects */}
            {activeTab === 'effects' && (
              <div className="pm-tab-content">
                <Slider label="Film Grain" value={config.grain} min={0} max={80} onChange={v=>update('grain',v)} />
                <Slider label="Vignette" value={config.vignette} min={0} max={80} onChange={v=>update('vignette',v)} />
                <button className="btn btn-ghost btn-sm" style={{width:'100%',marginTop:8}} onClick={()=>updateMulti({grain:0,vignette:0})}>✖ Reset Effects</button>
              </div>
            )}

            {/* Export */}
            {activeTab === 'export' && (
              <div className="pm-tab-content">
                <div className="pm-section-label">Platform / Size</div>
                <div className="pm-export-grid">
                  {PLATFORMS.map(p => (
                    <button key={p.id} className={`pm-export-size-btn ${platform===p.id?'active':''}`} onClick={()=>setPlatform(p.id)}>
                      <div className="pm-export-icon">{p.icon}</div>
                      <div className="pm-export-name">{p.name}</div>
                      <div className="pm-export-dims">{p.w}×{p.h}</div>
                      <div className="pm-export-ratio">{p.label}</div>
                    </button>
                  ))}
                </div>
                <div className="pm-export-info">
                  <div className="pm-export-info-row"><span>Format</span><strong>PNG (Lossless)</strong></div>
                  <div className="pm-export-info-row"><span>Resolution</span><strong>{currentP.w}×{currentP.h}px</strong></div>
                  <div className="pm-export-info-row"><span>Aspect Ratio</span><strong>{currentP.label}</strong></div>
                </div>
                <button className="btn btn-primary btn-lg pm-download-btn" onClick={exportPNG} disabled={exporting}>
                  {exporting ? '⏳ Generating...' : `📥 Download ${currentP.name} PNG`}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolPage>
  );
};

export default PostMaker;
