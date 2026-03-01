import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const MetaTagGenerator = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [keywords, setKeywords] = useState('');
  const [author, setAuthor] = useState('');
  const [url, setUrl] = useState('');
  const [image, setImage] = useState('');
  const [robots, setRobots] = useState('index, follow');
  const [ogType, setOgType] = useState('website');
  const [twitterCard, setTwitterCard] = useState('summary_large_image');
  const [copied, setCopied] = useState(false);

  const generateMeta = () => {
    let tags = [];
    tags.push(`<meta charset="UTF-8">`);
    tags.push(`<meta name="viewport" content="width=device-width, initial-scale=1.0">`);
    if (title) tags.push(`<title>${title}</title>`);
    if (description) tags.push(`<meta name="description" content="${description}">`);
    if (keywords) tags.push(`<meta name="keywords" content="${keywords}">`);
    if (author) tags.push(`<meta name="author" content="${author}">`);
    if (robots) tags.push(`<meta name="robots" content="${robots}">`);
    tags.push('');
    tags.push('<!-- Open Graph / Facebook -->');
    if (ogType) tags.push(`<meta property="og:type" content="${ogType}">`);
    if (title) tags.push(`<meta property="og:title" content="${title}">`);
    if (description) tags.push(`<meta property="og:description" content="${description}">`);
    if (url) tags.push(`<meta property="og:url" content="${url}">`);
    if (image) tags.push(`<meta property="og:image" content="${image}">`);
    tags.push('');
    tags.push('<!-- Twitter -->');
    tags.push(`<meta name="twitter:card" content="${twitterCard}">`);
    if (title) tags.push(`<meta name="twitter:title" content="${title}">`);
    if (description) tags.push(`<meta name="twitter:description" content="${description}">`);
    if (image) tags.push(`<meta name="twitter:image" content="${image}">`);
    return tags.join('\n');
  };

  const output = generateMeta();

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <ToolPage title="Meta Tag Generator" description="Generate SEO-optimized meta tags, Open Graph, and Twitter Card tags for your website." icon="🏷️" color="#ea580c">
      <div className="tool-workspace">
        <div className="seo-form">
          <div className="seo-section">
            <h3>📝 Basic Meta Tags</h3>
            <div className="calc-field">
              <label>Page Title <span className="char-count">{title.length}/60</span></label>
              <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="calc-num-input" placeholder="My Awesome Website" maxLength={70} />
              <div className="seo-meter"><div className="seo-meter-fill" style={{ width: `${Math.min(title.length / 60 * 100, 100)}%`, background: title.length > 60 ? '#ef4444' : title.length > 50 ? '#f59e0b' : '#22c55e' }} /></div>
            </div>
            <div className="calc-field">
              <label>Description <span className="char-count">{description.length}/160</span></label>
              <textarea value={description} onChange={e => setDescription(e.target.value)} className="calc-num-input" placeholder="A brief description of your page..." rows={3} maxLength={200} />
              <div className="seo-meter"><div className="seo-meter-fill" style={{ width: `${Math.min(description.length / 160 * 100, 100)}%`, background: description.length > 160 ? '#ef4444' : description.length > 140 ? '#f59e0b' : '#22c55e' }} /></div>
            </div>
            <div className="calc-field">
              <label>Keywords (comma separated)</label>
              <input type="text" value={keywords} onChange={e => setKeywords(e.target.value)} className="calc-num-input" placeholder="seo, tools, web development" />
            </div>
            <div className="calc-field-row">
              <div className="calc-field">
                <label>Author</label>
                <input type="text" value={author} onChange={e => setAuthor(e.target.value)} className="calc-num-input" placeholder="John Doe" />
              </div>
              <div className="calc-field">
                <label>Robots</label>
                <select value={robots} onChange={e => setRobots(e.target.value)} className="calc-num-input">
                  <option value="index, follow">Index, Follow</option>
                  <option value="noindex, follow">No Index, Follow</option>
                  <option value="index, nofollow">Index, No Follow</option>
                  <option value="noindex, nofollow">No Index, No Follow</option>
                </select>
              </div>
            </div>
          </div>

          <div className="seo-section">
            <h3>🌐 Open Graph & Social</h3>
            <div className="calc-field-row">
              <div className="calc-field">
                <label>Page URL</label>
                <input type="url" value={url} onChange={e => setUrl(e.target.value)} className="calc-num-input" placeholder="https://example.com" />
              </div>
              <div className="calc-field">
                <label>Image URL</label>
                <input type="url" value={image} onChange={e => setImage(e.target.value)} className="calc-num-input" placeholder="https://example.com/image.jpg" />
              </div>
            </div>
            <div className="calc-field-row">
              <div className="calc-field">
                <label>OG Type</label>
                <select value={ogType} onChange={e => setOgType(e.target.value)} className="calc-num-input">
                  {['website', 'article', 'blog', 'product', 'profile'].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="calc-field">
                <label>Twitter Card</label>
                <select value={twitterCard} onChange={e => setTwitterCard(e.target.value)} className="calc-num-input">
                  {['summary', 'summary_large_image', 'app', 'player'].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Google Preview */}
        {title && (
          <div className="seo-preview">
            <h3>🔍 Google Search Preview</h3>
            <div className="google-preview">
              <div className="gp-url">{url || 'https://example.com'}</div>
              <div className="gp-title">{title}</div>
              <div className="gp-desc">{description || 'No description provided.'}</div>
            </div>
          </div>
        )}

        <div className="pro-panel" style={{ marginTop: '1.5rem' }}>
          <div className="pro-panel-header">
            <h3>📋 Generated Code</h3>
            <div className="pro-panel-actions">
              <button className="btn btn-primary btn-sm" onClick={copy}>{copied ? '✅ Copied!' : '📋 Copy Code'}</button>
            </div>
          </div>
          <div style={{ padding: '0 20px 12px' }}>
            <pre className="code-output" style={{ margin: 0 }}>{output}</pre>
          </div>
        </div>
      </div>
    </ToolPage>
  );
};

export default MetaTagGenerator;
