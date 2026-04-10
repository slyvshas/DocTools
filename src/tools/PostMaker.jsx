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
    </div>
  );
});

/* ═══════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════ */
const PostMaker = () => {
  const [slides, setSlides] = useState(defaultSlides);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [theme, setTheme] = useState({ gradient: 'purple-cyan', background: 'midnight', font: 'inter', seed: 42 });
  const [brand, setBrand] = useState({ handle: '@yourhandle', showNumbers: true, showDots: true, showSwipe: true });
  const [format, setFormat] = useState('instagram');
  const [activeTab, setActiveTab] = useState('slides');
  const [exporting, setExporting] = useState(false);
  const posterRef = useRef(null);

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
            </div>
          </div>

          <div className="pm-preview-container">
            <SlidePreview
              ref={posterRef}
              slide={current}
              theme={theme}
              brand={brand}
              slideIndex={currentSlide}
              totalSlides={slides.length}
              key={currentSlide}
              style={{ width: previewW, height: previewH }}
            />
          </div>

          {/* Thumbnail strip */}
          <div className="cm-thumbs">
            {slides.map((s, i) => (
              <button key={s.id} className={`cm-thumb${i === currentSlide ? ' active' : ''}`}
                onClick={() => setCurrentSlide(i)}
                style={i === currentSlide ? { borderColor: grad.colors[0] } : {}}>
                <span className="cm-thumb-icon">{SLIDE_LAYOUTS.find(l => l.id === s.layout)?.icon}</span>
                <span className="cm-thumb-num">{i + 1}</span>
              </button>
            ))}
            <button className="cm-thumb cm-thumb-add" onClick={addSlide}>+</button>
          </div>

          <div className="pm-preview-footer" style={{ display: 'flex', gap: 6 }}>
            <button className="btn btn-primary pm-export-btn" style={{ flex: 1 }} onClick={exportCurrent} disabled={exporting}>
              {exporting ? '⏳ Exporting...' : '⬇️ Download Slide'}
            </button>
            <button className="btn btn-secondary" style={{ whiteSpace: 'nowrap' }} onClick={exportAll} disabled={exporting}>
              📦 All
            </button>
          </div>
        </div>

        {/* ══ RIGHT: Controls ══ */}
        <div className="pm-controls-panel">
          <div className="pm-tabs">
            {[
              { id: 'slides', icon: '🗂️', label: 'Slides' },
              { id: 'content', icon: '✏️', label: 'Edit' },
              { id: 'style', icon: '🎨', label: 'Style' },
              { id: 'export', icon: '📤', label: 'Export' },
            ].map(t => (
              <button key={t.id} className={`pm-tab ${activeTab === t.id ? 'active' : ''}`}
                onClick={() => setActiveTab(t.id)}>{t.icon} {t.label}</button>
            ))}
          </div>

          <div className="pm-controls-body">
            {/* ═══ SLIDES TAB ═══ */}
            {activeTab === 'slides' && (
              <div className="pm-tab-content">
                <div className="pm-field">
                  <label>Templates</label>
                  <div className="cm-tpl-grid">
                    {TEMPLATES.map(tpl => (
                      <button key={tpl.id} className="cm-tpl-card" onClick={() => applyTemplate(tpl)}>
                        <span className="cm-tpl-icon">{tpl.icon}</span>
                        <span className="cm-tpl-name">{tpl.name}</span>
                        <span className="cm-tpl-desc">{tpl.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pm-field">
                  <label>Slides ({slides.length})</label>
                  <div className="cm-slide-list">
                    {slides.map((s, i) => (
                      <div key={s.id} className={`cm-slide-item${i === currentSlide ? ' active' : ''}`}
                        onClick={() => { setCurrentSlide(i); setActiveTab('content'); }}>
                        <span className="cm-slide-item-icon">{SLIDE_LAYOUTS.find(l => l.id === s.layout)?.icon}</span>
                        <div className="cm-slide-item-info">
                          <div className="cm-slide-item-title">{s.headline?.split('\n')[0] || s.body?.slice(0, 30) || `Slide ${i + 1}`}</div>
                          <div className="cm-slide-item-type">{SLIDE_LAYOUTS.find(l => l.id === s.layout)?.name}</div>
                        </div>
                        <div className="cm-slide-item-actions" onClick={e => e.stopPropagation()}>
                          <button className="cm-si-btn" onClick={() => moveSlide(i, i - 1)} disabled={i === 0} title="Move up">↑</button>
                          <button className="cm-si-btn" onClick={() => moveSlide(i, i + 1)} disabled={i === slides.length - 1} title="Move down">↓</button>
                          <button className="cm-si-btn" onClick={() => duplicateSlide(i)} title="Duplicate">⧉</button>
                          <button className="cm-si-btn cm-si-del" onClick={() => removeSlide(i)} disabled={slides.length <= 1} title="Delete">✕</button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button className="btn btn-ghost" style={{ width: '100%', marginTop: 8 }} onClick={addSlide}>+ Add Slide</button>
                </div>
              </div>
            )}

            {/* ═══ CONTENT TAB ═══ */}
            {activeTab === 'content' && (
              <div className="pm-tab-content">
                <div className="pm-field">
                  <label>Layout</label>
                  <div className="cm-layout-grid">
                    {SLIDE_LAYOUTS.map(l => (
                      <button key={l.id}
                        className={`cm-layout-btn${current.layout === l.id ? ' active' : ''}`}
                        onClick={() => updateSlide('layout', l.id)}>
                        <span>{l.icon}</span><span>{l.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tag (cover only) */}
                {current.layout === 'cover' && (
                  <div className="pm-field">
                    <label>Tag / Category</label>
                    <input className="pm-input" value={current.tag || ''} onChange={e => updateSlide('tag', e.target.value)} placeholder="DESIGN TIPS" />
                    <span className="pm-hint">Small uppercase label at top</span>
                  </div>
                )}

                {/* Number (text / bignum) */}
                {(current.layout === 'text' || current.layout === 'bignum') && (
                  <div className="pm-field">
                    <label>{current.layout === 'bignum' ? 'Big Number / Stat' : 'Number'}</label>
                    <input className={`pm-input${current.layout === 'bignum' ? ' pm-input-lg' : ''}`}
                      value={current.number || ''} onChange={e => updateSlide('number', e.target.value)}
                      placeholder={current.layout === 'bignum' ? '01' : '01'} />
                  </div>
                )}

                {/* Headline (all except quote) */}
                {current.layout !== 'quote' && (
                  <div className="pm-field">
                    <label>Headline</label>
                    <textarea className="pm-input" rows={2} value={current.headline || ''}
                      onChange={e => updateSlide('headline', e.target.value)}
                      placeholder="Title text..." style={{ resize: 'vertical', fontFamily: 'inherit' }} />
                    <span className="pm-hint">Use Enter for line breaks</span>
                  </div>
                )}

                {/* Body (text / bignum / quote) */}
                {['text', 'bignum', 'quote'].includes(current.layout) && (
                  <div className="pm-field">
                    <label>{current.layout === 'quote' ? 'Quote Text' : 'Body'}</label>
                    <textarea className="pm-input" rows={3} value={current.body || ''}
                      onChange={e => updateSlide('body', e.target.value)}
                      placeholder={current.layout === 'quote' ? 'The quote goes here...' : 'Body text...'}
                      style={{ resize: 'vertical', fontFamily: 'inherit' }} />
                  </div>
                )}

                {/* Author (quote) */}
                {current.layout === 'quote' && (
                  <div className="pm-field">
                    <label>Author</label>
                    <input className="pm-input" value={current.author || ''} onChange={e => updateSlide('author', e.target.value)} placeholder="— Author Name" />
                  </div>
                )}

                {/* Subtitle (cover / cta) */}
                {(current.layout === 'cover' || current.layout === 'cta') && (
                  <div className="pm-field">
                    <label>Subtitle</label>
                    <input className="pm-input" value={current.subtitle || ''} onChange={e => updateSlide('subtitle', e.target.value)} placeholder="Supporting text..." />
                  </div>
                )}

                {/* List items */}
                {current.layout === 'list' && (
                  <div className="pm-field">
                    <label>List Items</label>
                    <div className="cm-list-editor">
                      {(current.items || []).map((item, i) => (
                        <div key={i} className="cm-list-edit-row">
                          <span className="cm-list-edit-num">{i + 1}</span>
                          <input className="pm-input" value={item}
                            onChange={e => {
                              const arr = [...(current.items || [])];
                              arr[i] = e.target.value;
                              updateSlide('items', arr);
                            }}
                            placeholder={`Item ${i + 1}`} />
                          <button className="cm-del-btn" onClick={() => {
                            updateSlide('items', (current.items || []).filter((_, j) => j !== i));
                          }}>✕</button>
                        </div>
                      ))}
                      <button className="btn btn-ghost btn-sm" style={{ width: '100%' }}
                        onClick={() => updateSlide('items', [...(current.items || []), ''])}>+ Add Item</button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ═══ STYLE TAB ═══ */}
            {activeTab === 'style' && (
              <div className="pm-tab-content">
                <div className="pm-field">
                  <label>Gradient</label>
                  <div className="pm-preset-grid">
                    {GRADIENTS.map(g => (
                      <button key={g.id}
                        className={`pm-gradient-btn${theme.gradient === g.id ? ' active' : ''}`}
                        onClick={() => setTheme({ ...theme, gradient: g.id })}
                        style={{ background: `linear-gradient(${g.angle}deg, ${g.colors[0]}, ${g.colors[1]})` }}
                        title={g.name} />
                    ))}
                  </div>
                </div>

                <div className="pm-field">
                  <label>Background</label>
                  <div className="pm-bg-grid">
                    {BACKGROUNDS.map(b => (
                      <button key={b.id}
                        className={`pm-bg-btn${theme.background === b.id ? ' active' : ''}`}
                        onClick={() => setTheme({ ...theme, background: b.id })}
                        style={{ background: b.bg }}
                        title={b.name}>
                        {theme.background === b.id && '✓'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pm-field">
                  <label>Font</label>
                  <div className="pm-font-grid">
                    {FONTS.map(f => (
                      <button key={f.id}
                        className={`pm-font-btn${theme.font === f.id ? ' active' : ''}`}
                        onClick={() => setTheme({ ...theme, font: f.id })}
                        style={{ fontFamily: f.family }}>{f.name}</button>
                    ))}
                  </div>
                </div>

                <div className="pm-field">
                  <label>Decorations</label>
                  <button className="btn btn-ghost" style={{ width: '100%' }}
                    onClick={() => setTheme({ ...theme, seed: Math.floor(Math.random() * 10000) })}>
                    🎲 Randomize Dot Pattern
                  </button>
                </div>

                <div className="pm-field" style={{ marginTop: 8 }}>
                  <label>Branding</label>
                  <input className="pm-input" value={brand.handle}
                    onChange={e => setBrand({ ...brand, handle: e.target.value })}
                    placeholder="@yourhandle" />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                    {[
                      ['showNumbers', 'Slide numbers (1/6)'],
                      ['showDots', 'Progress dots'],
                      ['showSwipe', 'Swipe indicator on cover'],
                    ].map(([key, label]) => (
                      <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                        <input type="checkbox" checked={brand[key]}
                          onChange={e => setBrand({ ...brand, [key]: e.target.checked })} />
                        {label}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ═══ EXPORT TAB ═══ */}
            {activeTab === 'export' && (
              <div className="pm-tab-content">
                <div className="pm-field">
                  <label>Format</label>
                  <div className="cm-format-grid">
                    {FORMATS.map(f => (
                      <button key={f.id} className={`cm-format-btn${format === f.id ? ' active' : ''}`}
                        onClick={() => setFormat(f.id)}>
                        <strong>{f.name}</strong>
                        <span>{f.width}×{f.height}</span>
                        <span className="cm-format-ratio">{f.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pm-field">
                  <label>Download</label>
                  <button className="btn btn-primary btn-lg" style={{ width: '100%', marginBottom: 8 }}
                    onClick={exportCurrent} disabled={exporting}>
                    {exporting ? '⏳ Exporting...' : `⬇️ Download Slide ${currentSlide + 1}`}
                  </button>
                  <button className="btn btn-secondary btn-lg" style={{ width: '100%' }}
                    onClick={exportAll} disabled={exporting}>
                    📦 Download All {slides.length} Slides
                  </button>
                  <span className="pm-hint" style={{ marginTop: 8 }}>
                    Exports as high-resolution PNG ({fmt.width}×{fmt.height}px). All slides download as individual files.
                  </span>
                </div>

                <div className="pm-tips">
                  <h4>💡 Tips</h4>
                  <ul>
                    <li>Use "Download All" to get every slide at once</li>
                    <li>4:5 ratio is ideal for Instagram carousels</li>
                    <li>1:1 works great for LinkedIn carousels</li>
                    <li>Keep 5–10 slides for best engagement</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolPage>
  );
};

export default PostMaker;
