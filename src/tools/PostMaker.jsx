import React, { useState, useRef, useCallback } from 'react';
import html2canvas from 'html2canvas';
import ToolPage from '../components/ToolPage';

/* ═══════════════════════════════════════════════════════
   POST MAKER — Social Media Poster Generator
   ═══════════════════════════════════════════════════════ */

const GRADIENT_PRESETS = [
  { id: 'purple-green', name: 'Purple → Green', colors: ['#c4b5fd', '#86efac'], angle: 135 },
  { id: 'blue-pink', name: 'Blue → Pink', colors: ['#60a5fa', '#f472b6'], angle: 135 },
  { id: 'orange-yellow', name: 'Orange → Yellow', colors: ['#fb923c', '#fde047'], angle: 135 },
  { id: 'cyan-purple', name: 'Cyan → Purple', colors: ['#22d3ee', '#a78bfa'], angle: 135 },
  { id: 'rose-orange', name: 'Rose → Orange', colors: ['#fb7185', '#fdba74'], angle: 135 },
  { id: 'green-blue', name: 'Green → Blue', colors: ['#4ade80', '#38bdf8'], angle: 135 },
];

const BG_PRESETS = [
  { id: 'dark', name: 'Dark', gradient: 'radial-gradient(ellipse at top, #1a1a2e 0%, #0f0f0f 100%)' },
  { id: 'midnight', name: 'Midnight', gradient: 'radial-gradient(ellipse at top, #1e1b4b 0%, #0c0a09 100%)' },
  { id: 'ocean', name: 'Ocean', gradient: 'radial-gradient(ellipse at top, #0c4a6e 0%, #0f172a 100%)' },
  { id: 'forest', name: 'Forest', gradient: 'radial-gradient(ellipse at top, #14532d 0%, #0f0f0f 100%)' },
  { id: 'wine', name: 'Wine', gradient: 'radial-gradient(ellipse at top, #4c1d3f 0%, #0f0f0f 100%)' },
  { id: 'charcoal', name: 'Charcoal', gradient: 'radial-gradient(ellipse at top, #27272a 0%, #09090b 100%)' },
];

const FONT_PRESETS = [
  { id: 'inter', name: 'Inter', family: "'Inter', sans-serif" },
  { id: 'poppins', name: 'Poppins', family: "'Poppins', sans-serif" },
  { id: 'playfair', name: 'Playfair', family: "'Playfair Display', serif" },
  { id: 'space', name: 'Space Grotesk', family: "'Space Grotesk', sans-serif" },
  { id: 'outfit', name: 'Outfit', family: "'Outfit', sans-serif" },
];

const SHAPE_STYLES = [
  { id: 'dots-curve', name: 'Dots + Curve', icon: '⚪' },
  { id: 'dots-only', name: 'Dots Only', icon: '🔵' },
  { id: 'curve-only', name: 'Curve Only', icon: '〰️' },
  { id: 'none', name: 'No Shapes', icon: '✖️' },
];

/* ── Generate random dots ── */
const generateDots = (count, bounds, color) => {
  const dots = [];
  for (let i = 0; i < count; i++) {
    dots.push({
      x: bounds.x + Math.random() * bounds.width,
      y: bounds.y + Math.random() * bounds.height,
      r: 3 + Math.random() * 5,
      color,
    });
  }
  return dots;
};

/* ── Abstract Shapes Component ── */
const AbstractShapes = ({ style, colors, seed }) => {
  if (style === 'none') return null;

  // Use seed for consistent randomization
  const rand = (min, max, offset = 0) => {
    const x = Math.sin(seed + offset) * 10000;
    return min + (x - Math.floor(x)) * (max - min);
  };

  const showDots = style === 'dots-curve' || style === 'dots-only';
  const showCurve = style === 'dots-curve' || style === 'curve-only';

  // Generate dot positions
  const leftDots = showDots ? Array.from({ length: 35 }, (_, i) => ({
    x: rand(8, 45, i * 1.1),
    y: rand(45, 85, i * 2.3),
    r: rand(2, 6, i * 0.7),
  })) : [];

  const rightDots = showDots ? Array.from({ length: 35 }, (_, i) => ({
    x: rand(50, 92, i * 1.3 + 100),
    y: rand(50, 90, i * 2.1 + 100),
    r: rand(2, 6, i * 0.9 + 100),
  })) : [];

  return (
    <svg className="pm-shapes" viewBox="0 0 100 100" preserveAspectRatio="none">
      {/* Left cluster (color 1) */}
      {leftDots.map((d, i) => (
        <circle key={`l${i}`} cx={d.x} cy={d.y} r={d.r / 10} fill={colors[0]} opacity={0.85} />
      ))}
      {/* Right cluster (color 2) */}
      {rightDots.map((d, i) => (
        <circle key={`r${i}`} cx={d.x} cy={d.y} r={d.r / 10} fill={colors[1]} opacity={0.85} />
      ))}
      {/* Curved line */}
      {showCurve && (
        <path
          d={`M ${rand(5, 15, 200)} ${rand(55, 65, 201)} Q ${rand(40, 50, 202)} ${rand(75, 85, 203)} ${rand(85, 95, 204)} ${rand(45, 55, 205)}`}
          fill="none"
          stroke="rgba(255,255,255,0.4)"
          strokeWidth="0.3"
        />
      )}
    </svg>
  );
};

/* ── Poster Preview Component ── */
const PosterPreview = React.forwardRef(({
  topLabel,
  titleLine1,
  titleLine2,
  footerText,
  gradientPreset,
  bgPreset,
  fontPreset,
  shapeStyle,
  shapeSeed,
}, ref) => {
  const gradient = GRADIENT_PRESETS.find(g => g.id === gradientPreset) || GRADIENT_PRESETS[0];
  const bg = BG_PRESETS.find(b => b.id === bgPreset) || BG_PRESETS[0];
  const font = FONT_PRESETS.find(f => f.id === fontPreset) || FONT_PRESETS[0];

  const titleGradient = `linear-gradient(${gradient.angle}deg, ${gradient.colors[0]}, ${gradient.colors[1]})`;

  return (
    <div
      ref={ref}
      className="pm-poster"
      style={{
        background: bg.gradient,
        fontFamily: font.family,
      }}
    >
      {/* Abstract shapes */}
      <AbstractShapes style={shapeStyle} colors={gradient.colors} seed={shapeSeed} />

      {/* Content */}
      <div className="pm-poster-content">
        {/* Top label */}
        {topLabel && (
          <div className="pm-top-label">{topLabel}</div>
        )}

        {/* Title */}
        <h1 className="pm-title" style={{ backgroundImage: titleGradient }}>
          {titleLine1 && <span>{titleLine1}</span>}
          {titleLine2 && <span>{titleLine2}</span>}
        </h1>

        {/* Footer */}
        {footerText && (
          <div className="pm-footer">{footerText}</div>
        )}
      </div>

      {/* Subtle vignette */}
      <div className="pm-vignette" />
    </div>
  );
});

/* ═══════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════ */
const PostMaker = () => {
  // Text content
  const [topLabel, setTopLabel] = useState('UNDERSTANDING');
  const [titleLine1, setTitleLine1] = useState('Overfitting &');
  const [titleLine2, setTitleLine2] = useState('Underfitting');
  const [footerText, setFooterText] = useState('aifolks.org');

  // Style options
  const [gradientPreset, setGradientPreset] = useState('purple-green');
  const [bgPreset, setBgPreset] = useState('dark');
  const [fontPreset, setFontPreset] = useState('inter');
  const [shapeStyle, setShapeStyle] = useState('dots-curve');
  const [shapeSeed, setShapeSeed] = useState(42);

  // UI state
  const [exporting, setExporting] = useState(false);
  const [activeTab, setActiveTab] = useState('text');
  const posterRef = useRef(null);

  /* ── Randomize shapes ── */
  const randomizeShapes = () => setShapeSeed(Math.floor(Math.random() * 10000));

  /* ── Export as PNG ── */
  const exportPNG = useCallback(async () => {
    if (!posterRef.current) return;
    setExporting(true);

    try {
      const canvas = await html2canvas(posterRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: null,
        logging: false,
      });

      const link = document.createElement('a');
      link.download = `poster-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setExporting(false);
    }
  }, []);

  const currentGradient = GRADIENT_PRESETS.find(g => g.id === gradientPreset) || GRADIENT_PRESETS[0];

  return (
    <ToolPage
      title="Post Maker"
      description="Create beautiful social media posters with gradient text, abstract shapes, and dark aesthetic backgrounds."
      icon="🎨"
      color="#8b5cf6"
    >
      <div className="pm-workspace">
        {/* ── Left: Live Preview ── */}
        <div className="pm-preview-panel">
          <div className="pm-preview-header">
            <span>📱 Live Preview</span>
            <span className="pm-preview-size">1080 × 1350</span>
          </div>
          <div className="pm-preview-container">
            <PosterPreview
              ref={posterRef}
              topLabel={topLabel}
              titleLine1={titleLine1}
              titleLine2={titleLine2}
              footerText={footerText}
              gradientPreset={gradientPreset}
              bgPreset={bgPreset}
              fontPreset={fontPreset}
              shapeStyle={shapeStyle}
              shapeSeed={shapeSeed}
            />
          </div>
          <div className="pm-preview-footer">
            <button
              className="btn btn-primary btn-lg pm-export-btn"
              onClick={exportPNG}
              disabled={exporting}
            >
              {exporting ? (
                <><span className="ic-spinner" /> Exporting...</>
              ) : (
                <>⬇️ Download PNG</>
              )}
            </button>
          </div>
        </div>

        {/* ── Right: Controls ── */}
        <div className="pm-controls-panel">
          {/* Tabs */}
          <div className="pm-tabs">
            {[
              { id: 'text', icon: '✏️', label: 'Text' },
              { id: 'style', icon: '🎨', label: 'Style' },
              { id: 'shapes', icon: '✨', label: 'Shapes' },
            ].map(tab => (
              <button
                key={tab.id}
                className={`pm-tab ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>

          <div className="pm-controls-body">
            {/* ═══ Text Tab ═══ */}
            {activeTab === 'text' && (
              <div className="pm-tab-content">
                <div className="pm-field">
                  <label>Top Label</label>
                  <input
                    type="text"
                    value={topLabel}
                    onChange={(e) => setTopLabel(e.target.value)}
                    placeholder="CATEGORY"
                    className="pm-input"
                  />
                  <span className="pm-hint">Small uppercase text at top</span>
                </div>

                <div className="pm-field">
                  <label>Title Line 1</label>
                  <input
                    type="text"
                    value={titleLine1}
                    onChange={(e) => setTitleLine1(e.target.value)}
                    placeholder="First line..."
                    className="pm-input pm-input-lg"
                  />
                </div>

                <div className="pm-field">
                  <label>Title Line 2</label>
                  <input
                    type="text"
                    value={titleLine2}
                    onChange={(e) => setTitleLine2(e.target.value)}
                    placeholder="Second line..."
                    className="pm-input pm-input-lg"
                  />
                  <span className="pm-hint">Leave empty for single-line title</span>
                </div>

                <div className="pm-field">
                  <label>Footer Text</label>
                  <input
                    type="text"
                    value={footerText}
                    onChange={(e) => setFooterText(e.target.value)}
                    placeholder="yoursite.com"
                    className="pm-input"
                  />
                </div>
              </div>
            )}

            {/* ═══ Style Tab ═══ */}
            {activeTab === 'style' && (
              <div className="pm-tab-content">
                <div className="pm-field">
                  <label>Title Gradient</label>
                  <div className="pm-preset-grid">
                    {GRADIENT_PRESETS.map(g => (
                      <button
                        key={g.id}
                        className={`pm-gradient-btn ${gradientPreset === g.id ? 'active' : ''}`}
                        onClick={() => setGradientPreset(g.id)}
                        style={{
                          background: `linear-gradient(${g.angle}deg, ${g.colors[0]}, ${g.colors[1]})`,
                        }}
                        title={g.name}
                      />
                    ))}
                  </div>
                </div>

                <div className="pm-field">
                  <label>Background</label>
                  <div className="pm-bg-grid">
                    {BG_PRESETS.map(b => (
                      <button
                        key={b.id}
                        className={`pm-bg-btn ${bgPreset === b.id ? 'active' : ''}`}
                        onClick={() => setBgPreset(b.id)}
                        style={{ background: b.gradient }}
                        title={b.name}
                      >
                        {bgPreset === b.id && <span>✓</span>}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pm-field">
                  <label>Font</label>
                  <div className="pm-font-grid">
                    {FONT_PRESETS.map(f => (
                      <button
                        key={f.id}
                        className={`pm-font-btn ${fontPreset === f.id ? 'active' : ''}`}
                        onClick={() => setFontPreset(f.id)}
                        style={{ fontFamily: f.family }}
                      >
                        {f.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ═══ Shapes Tab ═══ */}
            {activeTab === 'shapes' && (
              <div className="pm-tab-content">
                <div className="pm-field">
                  <label>Shape Style</label>
                  <div className="pm-shape-grid">
                    {SHAPE_STYLES.map(s => (
                      <button
                        key={s.id}
                        className={`pm-shape-btn ${shapeStyle === s.id ? 'active' : ''}`}
                        onClick={() => setShapeStyle(s.id)}
                      >
                        <span>{s.icon}</span>
                        <span>{s.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {shapeStyle !== 'none' && (
                  <div className="pm-field">
                    <label>Shape Colors</label>
                    <div className="pm-color-preview">
                      <div
                        className="pm-color-dot"
                        style={{ background: currentGradient.colors[0] }}
                      />
                      <span>+</span>
                      <div
                        className="pm-color-dot"
                        style={{ background: currentGradient.colors[1] }}
                      />
                      <span className="pm-color-hint">Matches title gradient</span>
                    </div>
                  </div>
                )}

                {shapeStyle !== 'none' && (
                  <div className="pm-field">
                    <label>Randomize</label>
                    <button className="btn btn-secondary pm-random-btn" onClick={randomizeShapes}>
                      🎲 Generate New Pattern
                    </button>
                    <span className="pm-hint">Creates new random dot positions</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Quick tips */}
          <div className="pm-tips">
            <h4>💡 Tips</h4>
            <ul>
              <li>Keep titles short for max impact</li>
              <li>Use gradient colors that contrast well</li>
              <li>Export is 2× resolution for crisp quality</li>
            </ul>
          </div>
        </div>
      </div>
    </ToolPage>
  );
};

export default PostMaker;
