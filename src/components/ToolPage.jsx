import React from 'react';
import { Link } from 'react-router-dom';

const ToolPage = ({ title, description, icon, color, children }) => (
  <div className="tool-page">
    {/* Gradient header band */}
    <div className="tool-page-hero" style={{ '--tool-color': color }}>
      <div className="tool-page-hero-bg" />
      <div className="tool-page-hero-content">
        <Link to="/" className="back-link">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 12L6 8l4-4"/></svg>
          All Tools
        </Link>
        <div className="tool-page-title-row">
          <div className="tool-page-icon-wrap" style={{ background: color + '20', boxShadow: `0 8px 32px ${color}30` }}>
            <span className="tool-page-icon">{icon}</span>
          </div>
          <div className="tool-page-title-block">
            <h1 className="tool-page-title">{title}</h1>
            <p className="tool-page-desc">{description}</p>
            <div className="tool-page-badges">
              <span className="tool-badge tool-badge-free">Free</span>
              <span className="tool-badge tool-badge-privacy">🔒 100% Private</span>
              <span className="tool-badge tool-badge-browser">⚡ Runs in Browser</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div className="tool-page-body">
      {children}
    </div>
  </div>
);

export default ToolPage;
