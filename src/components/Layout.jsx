import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { TOOL_CATEGORIES } from '../data/tools';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dark, setDark] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('doctoolkit-theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    localStorage.setItem('doctoolkit-theme', dark ? 'dark' : 'light');
  }, [dark]);

  // Close sidebar on route change
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // Lock body scroll when sidebar is open on mobile
  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [sidebarOpen]);

  return (
    <div className="app-layout">
      {/* Top Nav */}
      <nav className="top-nav">
        <div className="nav-left">
          <button className="hamburger" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Menu">
            <span className={sidebarOpen ? 'open' : ''}></span>
            <span className={sidebarOpen ? 'open' : ''}></span>
            <span className={sidebarOpen ? 'open' : ''}></span>
          </button>
          <Link to="/" className="nav-brand">
            <span className="brand-icon">⚡</span>
            <span className="brand-text">DocToolKit</span>
          </Link>
          <span className="nav-badge">FREE</span>
        </div>
        <div className="nav-center">
          <span className="nav-tagline">Free Online Document Tools — 100% Private, Runs in Your Browser</span>
        </div>
        <div className="nav-right">
          <button className="theme-toggle" onClick={() => setDark(!dark)} aria-label="Toggle theme" title={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
            {dark ? '☀️' : '🌙'}
          </button>
          <a href="https://github.com" target="_blank" rel="noreferrer" className="nav-link github-link">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
            <span>GitHub</span>
          </a>
        </div>
      </nav>

      <div className="app-body">
        {/* Sidebar */}
        <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="sidebar-header">
            <h3>All Tools</h3>
            <button className="sidebar-close" onClick={() => setSidebarOpen(false)} aria-label="Close">&times;</button>
          </div>
          <div className="sidebar-content">
            {TOOL_CATEGORIES.map((category) => (
              <div key={category.name} className="sidebar-category">
                <h4 className="category-title">{category.icon} {category.name}</h4>
                {category.tools.map((tool) => (
                  <Link
                    key={tool.path}
                    to={tool.path}
                    className={`sidebar-link ${location.pathname === tool.path ? 'active' : ''}`}
                  >
                    <span className="sidebar-link-icon">{tool.icon}</span>
                    <span className="sidebar-link-text">{tool.name}</span>
                    {location.pathname === tool.path && <span className="sidebar-active-dot" />}
                  </Link>
                ))}
              </div>
            ))}
          </div>
          <div className="sidebar-footer">
            <div className="sidebar-footer-badge">
              <span>🔒</span> All processing happens locally
            </div>
          </div>
        </aside>

        {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

        {/* Main Content */}
        <main className={`main-content ${isHome ? 'home-content' : ''}`} key={location.pathname}>
          {children}
        </main>
      </div>

      {/* Footer */}
      <footer className="app-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <span className="footer-logo">⚡ DocToolKit</span>
            <p>Your all-in-one document toolkit. Free, private, and open source.</p>
          </div>
          <div className="footer-links">
            <div className="footer-col">
              <h4>PDF Tools</h4>
              <Link to="/sign">Sign Document</Link>
              <Link to="/merge">Merge PDFs</Link>
              <Link to="/split">Split PDF</Link>
              <Link to="/compress">Compress PDF</Link>
            </div>
            <div className="footer-col">
              <h4>Convert</h4>
              <Link to="/image-to-pdf">Image to PDF</Link>
              <Link to="/pdf-to-image">PDF to Image</Link>
              <Link to="/watermark">Add Watermark</Link>
              <Link to="/rotate">Rotate Pages</Link>
            </div>
            <div className="footer-col">
              <h4>Text & More</h4>
              <Link to="/word-counter">Word Counter</Link>
              <Link to="/markdown">Markdown Editor</Link>
              <Link to="/qr-code">QR Generator</Link>
              <Link to="/extract-text">Extract Text</Link>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>Built with React, pdf-lib, pdf.js, and open source libraries. No files ever leave your browser.</p>
          <p className="footer-copy">© {new Date().getFullYear()} DocToolKit. Open Source.</p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
