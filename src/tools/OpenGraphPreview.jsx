import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const OpenGraphPreview = () => {
  const [title, setTitle] = useState('My Amazing Website');
  const [description, setDescription] = useState('This is a description of my amazing website that will appear in social media previews.');
  const [image, setImage] = useState('');
  const [url, setUrl] = useState('https://example.com');
  const [siteName, setSiteName] = useState('Example');
  const [activeTab, setActiveTab] = useState('facebook');

  const tabs = [
    { id: 'facebook', label: '📘 Facebook', color: '#1877f2' },
    { id: 'twitter', label: '🐦 Twitter / X', color: '#1da1f2' },
    { id: 'linkedin', label: '💼 LinkedIn', color: '#0a66c2' },
    { id: 'discord', label: '🎮 Discord', color: '#5865f2' },
    { id: 'slack', label: '💬 Slack', color: '#4a154b' },
  ];

  const truncate = (str, len) => str.length > len ? str.slice(0, len) + '...' : str;
  const domain = url ? (() => { try { return new URL(url).hostname; } catch { return 'example.com'; }})() : 'example.com';

  return (
    <ToolPage title="Open Graph Preview" description="Preview how your website will look when shared on Facebook, Twitter, LinkedIn, Discord, and Slack." icon="👁️" color="#e11d48">
      <div className="tool-workspace">
        <div className="seo-form">
          <div className="calc-field">
            <label>OG Title</label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="calc-num-input" placeholder="Page Title" />
          </div>
          <div className="calc-field">
            <label>OG Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} className="calc-num-input" rows={2} placeholder="Page description" />
          </div>
          <div className="calc-field-row">
            <div className="calc-field">
              <label>OG Image URL</label>
              <input type="url" value={image} onChange={e => setImage(e.target.value)} className="calc-num-input" placeholder="https://example.com/image.jpg" />
            </div>
            <div className="calc-field">
              <label>Page URL</label>
              <input type="url" value={url} onChange={e => setUrl(e.target.value)} className="calc-num-input" placeholder="https://example.com" />
            </div>
            <div className="calc-field">
              <label>Site Name</label>
              <input type="text" value={siteName} onChange={e => setSiteName(e.target.value)} className="calc-num-input" placeholder="My Site" />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: '1.5rem' }}>
          {tabs.map(t => (
            <button key={t.id} className={`pro-seg-btn ${activeTab === t.id ? 'active' : ''}`} onClick={() => setActiveTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="og-preview-container">
          {/* Facebook */}
          {activeTab === 'facebook' && (
            <div className="og-preview og-facebook">
              <div className="og-img-placeholder">{image ? <img src={image} alt="og" onError={e => e.target.style.display = 'none'} /> : <span>🖼️ 1200×630 Image</span>}</div>
              <div className="og-card-body">
                <div className="og-domain">{domain.toUpperCase()}</div>
                <div className="og-title">{truncate(title, 65)}</div>
                <div className="og-desc">{truncate(description, 155)}</div>
              </div>
            </div>
          )}

          {/* Twitter */}
          {activeTab === 'twitter' && (
            <div className="og-preview og-twitter">
              <div className="og-img-placeholder">{image ? <img src={image} alt="og" onError={e => e.target.style.display = 'none'} /> : <span>🖼️ 1200×628 Image</span>}</div>
              <div className="og-card-body">
                <div className="og-title">{truncate(title, 70)}</div>
                <div className="og-desc">{truncate(description, 125)}</div>
                <div className="og-domain">🔗 {domain}</div>
              </div>
            </div>
          )}

          {/* LinkedIn */}
          {activeTab === 'linkedin' && (
            <div className="og-preview og-linkedin">
              <div className="og-img-placeholder">{image ? <img src={image} alt="og" onError={e => e.target.style.display = 'none'} /> : <span>🖼️ 1200×627 Image</span>}</div>
              <div className="og-card-body">
                <div className="og-title">{truncate(title, 70)}</div>
                <div className="og-domain">{domain}</div>
              </div>
            </div>
          )}

          {/* Discord */}
          {activeTab === 'discord' && (
            <div className="og-preview og-discord">
              <div className="og-card-body" style={{ borderLeft: '4px solid #5865f2' }}>
                <div className="og-domain" style={{ color: '#5865f2' }}>{siteName || domain}</div>
                <div className="og-title" style={{ color: '#00aff4' }}>{truncate(title, 70)}</div>
                <div className="og-desc">{truncate(description, 200)}</div>
              </div>
              {image && (
                <div className="og-img-placeholder small"><img src={image} alt="og" onError={e => e.target.style.display = 'none'} /></div>
              )}
            </div>
          )}

          {/* Slack */}
          {activeTab === 'slack' && (
            <div className="og-preview og-slack">
              <div className="og-card-body" style={{ borderLeft: '4px solid #4a154b' }}>
                <div className="og-domain">{siteName || domain}</div>
                <div className="og-title" style={{ color: '#1264a3' }}>{truncate(title, 70)}</div>
                <div className="og-desc">{truncate(description, 200)}</div>
              </div>
              {image && (
                <div className="og-img-placeholder small"><img src={image} alt="og" onError={e => e.target.style.display = 'none'} /></div>
              )}
            </div>
          )}
        </div>

        {/* Recommended sizes */}
        <div className="seo-section" style={{ marginTop: '1.5rem' }}>
          <h3>📐 Recommended Image Sizes</h3>
          <div className="calc-grid">
            <div className="calc-stat"><span className="calc-stat-num">1200×630</span><span>Facebook</span></div>
            <div className="calc-stat"><span className="calc-stat-num">1200×628</span><span>Twitter</span></div>
            <div className="calc-stat"><span className="calc-stat-num">1200×627</span><span>LinkedIn</span></div>
            <div className="calc-stat"><span className="calc-stat-num">1200×630</span><span>Discord</span></div>
          </div>
        </div>
      </div>
    </ToolPage>
  );
};

export default OpenGraphPreview;
