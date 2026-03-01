import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { TOOL_CATEGORIES, ALL_TOOLS } from '../data/tools';

const AnimatedCounter = ({ end, suffix = '', duration = 1200 }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const counted = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !counted.current) {
          counted.current = true;
          const startTime = performance.now();
          const animate = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.round(eased * end));
            if (progress < 1) requestAnimationFrame(animate);
          };
          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end, duration]);

  return <strong ref={ref}>{count}{suffix}</strong>;
};

const Home = () => {
  const [search, setSearch] = useState('');
  const [visibleSections, setVisibleSections] = useState(new Set());

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisibleSections((prev) => new Set([...prev, entry.target.dataset.section]));
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );
    document.querySelectorAll('[data-section]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [search]);

  const filteredTools = search.trim()
    ? ALL_TOOLS.filter(
        (t) =>
          t.name.toLowerCase().includes(search.toLowerCase()) ||
          t.description.toLowerCase().includes(search.toLowerCase())
      )
    : null;

  return (
    <div className="home-page">
      {/* Floating Particles Background */}
      <div className="hero-particles" aria-hidden="true">
        {[...Array(6)].map((_, i) => (
          <div key={i} className={`particle particle-${i + 1}`} />
        ))}
      </div>

      {/* Hero */}
      <section className="hero">
        <div className="hero-glow" aria-hidden="true" />
        <div className="hero-badge">
          <span className="badge-dot" />
          100% Free & Open Source
        </div>
        <h1 className="hero-title">
          Your All-in-One
          <span className="hero-gradient">Document Toolkit</span>
        </h1>
        <p className="hero-subtitle">
          Sign, merge, split, compress, convert, and edit documents — all in your browser.
          <span className="subtitle-emphasis">No uploads. No signups. No limits. Completely private.</span>
        </p>
        <div className="hero-stats">
          <div className="stat">
            <AnimatedCounter end={ALL_TOOLS.length} />
            <span>Free Tools</span>
          </div>
          <div className="stat-divider" />
          <div className="stat">
            <strong>0</strong>
            <span>Files Uploaded</span>
          </div>
          <div className="stat-divider" />
          <div className="stat">
            <AnimatedCounter end={100} suffix="%" />
            <span>Private</span>
          </div>
        </div>
        <div className="hero-cta">
          <Link to="/sign" className="cta-primary">
            Get Started — It's Free
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m9 18 6-6-6-6"/></svg>
          </Link>
          <a href="#tools" className="cta-secondary" onClick={(e) => { e.preventDefault(); document.querySelector('.tools-section')?.scrollIntoView({ behavior: 'smooth' }); }}>
            Explore All Tools ↓
          </a>
        </div>
      </section>

      {/* Search Results */}
      {filteredTools && (
        <section className="tools-section" data-section="search" >
          <div className="section-header">
            <h2 className="section-title">
              Search Results <span className="result-count">({filteredTools.length} found)</span>
            </h2>
          </div>
          <div className="tools-grid">
            {filteredTools.map((tool, i) => (
              <ToolCard key={tool.path} tool={tool} delay={i * 60} />
            ))}
          </div>
          {filteredTools.length === 0 && (
            <div className="no-results">
              <span className="no-results-icon">🔍</span>
              <p>No tools found matching "<strong>{search}</strong>"</p>
              <button className="no-results-clear" onClick={() => setSearch('')}>Clear search</button>
            </div>
          )}
        </section>
      )}

      {/* Tool Categories */}
      {!filteredTools &&
        TOOL_CATEGORIES.map((category, catIdx) => (
          <section
            key={category.name}
            className={`tools-section ${visibleSections.has(category.name) ? 'visible' : ''}`}
            data-section={category.name}
          >
            <div className="section-header">
              <h2 className="section-title">
                <span className="section-icon">{category.icon}</span>
                {category.name}
              </h2>
              <span className="section-count">{category.tools.length} tools</span>
            </div>
            <div className="tools-grid">
              {category.tools.map((tool, i) => (
                <ToolCard key={tool.path} tool={tool} delay={i * 80} />
              ))}
            </div>
          </section>
        ))}

      {/* Feature Strip */}
      <section className={`features-strip ${visibleSections.has('features') ? 'visible' : ''}`} data-section="features">
        <div className="features-header">
          <h2>Why DocToolKit?</h2>
          <p>Built with privacy, speed, and simplicity in mind.</p>
        </div>
        <div className="features-grid">
          <div className="feature">
            <div className="feature-icon-wrap">
              <span className="feature-icon">🔒</span>
            </div>
            <h3>100% Private</h3>
            <p>Files never leave your device. All processing happens locally in your browser using WebAssembly.</p>
          </div>
          <div className="feature">
            <div className="feature-icon-wrap">
              <span className="feature-icon">⚡</span>
            </div>
            <h3>Lightning Fast</h3>
            <p>No server round-trips. Instant results with zero latency, powered by modern browser APIs.</p>
          </div>
          <div className="feature">
            <div className="feature-icon-wrap">
              <span className="feature-icon">🆓</span>
            </div>
            <h3>Free Forever</h3>
            <p>No hidden fees, no premium tiers, no signup required. Open source and community driven.</p>
          </div>
          <div className="feature">
            <div className="feature-icon-wrap">
              <span className="feature-icon">📱</span>
            </div>
            <h3>Works Everywhere</h3>
            <p>Fully responsive design works beautifully on desktop, tablet, and mobile browsers.</p>
          </div>
        </div>
      </section>
    </div>
  );
};

const ToolCard = ({ tool, delay = 0 }) => (
  <Link
    to={tool.path}
    className="tool-card"
    style={{ '--card-accent': tool.color, '--card-delay': `${delay}ms` }}
  >
    <div className="tool-card-glow" style={{ background: `radial-gradient(circle, ${tool.color}20 0%, transparent 70%)` }} />
    <div className="tool-card-icon" style={{ background: tool.color + '12', color: tool.color }}>
      {tool.icon}
    </div>
    <div className="tool-card-body">
      <h3>{tool.name}</h3>
      <p>{tool.description}</p>
    </div>
    <span className="tool-card-arrow">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m9 18 6-6-6-6"/></svg>
    </span>
  </Link>
);

export default Home;
