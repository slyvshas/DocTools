import React, { useState, useMemo, useRef, useCallback } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import ToolPage from '../components/ToolPage';

const TEMPLATES = {
  'README': `# Project Name

![Version](https://img.shields.io/badge/version-1.0.0-blue)

## Description
A brief description of what this project does.

## Installation
` + '```bash\nnpm install my-project\n```' + `

## Usage
` + '```javascript\nimport { myFunction } from "my-project";\nmyFunction();\n```' + `

## API Reference
| Parameter | Type | Description |
|-----------|------|-------------|
| \`id\` | \`string\` | **Required**. Item ID |
| \`name\` | \`string\` | Item name |

## License
[MIT](https://choosealicense.com/licenses/mit/)`,

  'Blog Post': `# My Blog Post Title

*Published on ${new Date().toLocaleDateString()} by Author Name*

![Cover Image](https://via.placeholder.com/800x400)

## Introduction
Start with a hook that grabs the reader.

## Main Point 1
Elaborate on your first key point.

> "A great quote that supports your argument." — Someone Famous

## Main Point 2
Continue building your narrative.

### Sub-point
- Detail one
- Detail two
- Detail three

## Conclusion
Wrap up with a call to action.

---
*Thanks for reading! Share your thoughts in the comments.*`,

  'Meeting Notes': `# Meeting Notes - ${new Date().toLocaleDateString()}

**Attendees:** @alice, @bob, @carol
**Duration:** 30 minutes

## Agenda
1. Project status update
2. Blockers discussion
3. Next steps

## Discussion

### Project Status
- [x] Task 1 completed
- [x] Task 2 completed
- [ ] Task 3 in progress
- [ ] Task 4 not started

### Blockers
| Blocker | Owner | Status |
|---------|-------|--------|
| API delay | Bob | Escalated |
| Design review | Carol | Pending |

## Action Items
- [ ] **Alice:** Review PR #42 by Friday
- [ ] **Bob:** Follow up with API team
- [ ] **Carol:** Share updated designs

## Next Meeting
*${new Date(Date.now() + 7 * 86400000).toLocaleDateString()} at 10:00 AM*`,

  'Changelog': `# Changelog

## [1.2.0] - ${new Date().toISOString().split('T')[0]}

### Added
- New feature X for better Y
- Support for Z format

### Changed
- Improved performance of data processing
- Updated dependencies

### Fixed
- Fixed bug where items were not sorted correctly
- Resolved memory leak in event handlers

### Deprecated
- Old API endpoint \`/v1/data\` (use \`/v2/data\` instead)

## [1.1.0] - 2024-01-15

### Added
- Initial release with core features
- Documentation and examples`,
};

const TOOLBAR_ITEMS = [
  { icon: 'B', label: 'Bold', before: '**', after: '**' },
  { icon: 'I', label: 'Italic', before: '*', after: '*' },
  { icon: 'S', label: 'Strikethrough', before: '~~', after: '~~' },
  { icon: '`', label: 'Inline Code', before: '`', after: '`' },
  { icon: 'H1', label: 'Heading 1', before: '# ', after: '', line: true },
  { icon: 'H2', label: 'Heading 2', before: '## ', after: '', line: true },
  { icon: 'H3', label: 'Heading 3', before: '### ', after: '', line: true },
  { icon: '—', label: 'Horizontal Rule', before: '\n---\n', after: '', line: true },
  { icon: '•', label: 'Bullet List', before: '- ', after: '', line: true },
  { icon: '1.', label: 'Numbered List', before: '1. ', after: '', line: true },
  { icon: '?', label: 'Task', before: '- [ ] ', after: '', line: true },
  { icon: '""', label: 'Blockquote', before: '> ', after: '', line: true },
  { icon: '??', label: 'Link', before: '[', after: '](url)' },
  { icon: '??', label: 'Image', before: '![alt](', after: ')' },
  { icon: '<>', label: 'Code Block', before: '\n```\n', after: '\n```\n' },
  { icon: '??', label: 'Table', before: '\n| Header | Header |\n|--------|--------|\n| Cell   | Cell   |\n', after: '', line: true },
];

const MarkdownEditor = () => {
  const [markdown, setMarkdown] = useState(TEMPLATES['README']);
  const [tab, setTab] = useState('edit');
  const [viewMode, setViewMode] = useState('split');
  const [wordGoal, setWordGoal] = useState(0);
  const [showToc, setShowToc] = useState(false);
  const [copied, setCopied] = useState('');
  const [history, setHistory] = useState(() => { try { return JSON.parse(localStorage.getItem('mdDrafts'))||[]; } catch { return []; }});
  const textareaRef = useRef(null);

  const html = useMemo(() => {
    const raw = marked.parse(markdown, { breaks: true, gfm: true });
    return DOMPurify.sanitize(raw);
  }, [markdown]);

  const stats = useMemo(() => {
    const words = markdown.split(/\s+/).filter(Boolean).length;
    const chars = markdown.length;
    const lines = markdown.split('\n').length;
    const paragraphs = markdown.split(/\n\s*\n/).filter(p => p.trim()).length;
    const headings = (markdown.match(/^#{1,6}\s/gm) || []).length;
    const links = (markdown.match(/\[.*?\]\(.*?\)/g) || []).length;
    const images = (markdown.match(/!\[.*?\]\(.*?\)/g) || []).length;
    const codeBlocks = (markdown.match(/```/g) || []).length / 2;
    const readTime = Math.max(1, Math.ceil(words / 200));
    return { words, chars, lines, paragraphs, headings, links, images, codeBlocks: Math.floor(codeBlocks), readTime };
  }, [markdown]);

  const toc = useMemo(() => {
    const matches = [];
    markdown.split('\n').forEach((line, i) => {
      const m = line.match(/^(#{1,6})\s+(.+)/);
      if (m) matches.push({ level: m[1].length, text: m[2], line: i });
    });
    return matches;
  }, [markdown]);

  const insertMarkdown = useCallback((before, after, isLine) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const selected = markdown.substring(start, end);
    const replacement = before + (selected || 'text') + after;
    const newText = markdown.substring(0, start) + replacement + markdown.substring(end);
    setMarkdown(newText);
    setTimeout(() => {
      ta.focus();
      ta.selectionStart = start + before.length;
      ta.selectionEnd = start + before.length + (selected || 'text').length;
    }, 0);
  }, [markdown]);

  const copy = (text, key) => { navigator.clipboard.writeText(text); setCopied(key); setTimeout(() => setCopied(''), 1500); };

  const downloadMD = () => {
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'document.md'; a.click();
  };

  const downloadHTML = () => {
    const full = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Document</title><style>body{font-family:-apple-system,BlinkMacSystemFont,sans-serif;max-width:800px;margin:40px auto;padding:0 20px;line-height:1.7;color:#1a1a2e;}h1,h2,h3{margin-top:1.5em;}pre{background:#f4f4f4;padding:16px;border-radius:8px;overflow-x:auto;}code{background:#f4f4f4;padding:2px 6px;border-radius:4px;font-size:0.9em;}table{border-collapse:collapse;width:100%;}th,td{border:1px solid #ddd;padding:10px 14px;text-align:left;}th{background:#f8f8f8;}blockquote{border-left:4px solid #6366f1;margin:1em 0;padding:0.5em 1em;color:#555;}img{max-width:100%;border-radius:8px;}</style></head><body>' + html + '</body></html>';
    const blob = new Blob([full], { type: 'text/html' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'document.html'; a.click();
  };

  const saveDraft = () => {
    const d = [{ name: 'Draft ' + new Date().toLocaleString(), content: markdown.slice(0, 200), full: markdown, time: Date.now() }, ...history].slice(0, 15);
    setHistory(d);
    localStorage.setItem('mdDrafts', JSON.stringify(d));
  };

  const cardStyle = { background: 'var(--bg-card)', borderRadius: 12, border: '1px solid var(--border)', padding: 20, marginBottom: 16 };

  return (
    <ToolPage title="Markdown Editor" description="Full-featured Markdown editor with live preview, toolbar, templates, TOC, drafts, and export to HTML/MD." icon="??" color="#6366f1">
      <div className="pro-toolbar" style={{ marginBottom: 12 }}>
        <div className="pro-toolbar-left" style={{ gap: 8, flexWrap: 'wrap' }}>
          <div className="pro-btn-group">
            {['edit', 'preview', 'drafts'].map(t => (
              <button key={t} className={`pro-seg-btn ${tab===t?'active':''}`} onClick={() => setTab(t)}>
                {t === 'edit' ? '??' : t === 'preview' ? '???' : '??'} {t[0].toUpperCase()+t.slice(1)}
              </button>
            ))}
          </div>
          {tab === 'edit' && (
            <div className="pro-btn-group">
              {['split', 'editor', 'preview'].map(m => (
                <button key={m} className={`pro-seg-btn ${viewMode===m?'active':''}`} onClick={() => setViewMode(m)} style={{ padding: '4px 8px', fontSize: '0.75rem' }}>
                  {m === 'split' ? '??' : m === 'editor' ? '??' : '???'}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="pro-toolbar-right" style={{ gap: 6 }}>
          <button className="btn-outline btn-sm" onClick={saveDraft}>?? Save</button>
          <button className="btn-outline btn-sm" onClick={() => copy(html, 'html')}>{copied==='html'?'?':'??'} HTML</button>
          <button className="btn-outline btn-sm" onClick={downloadMD}>?? .md</button>
          <button className="btn btn-primary btn-sm" onClick={downloadHTML}>?? .html</button>
        </div>
      </div>

      {tab === 'edit' && (
        <>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', flex: 1 }}>
              {Object.keys(TEMPLATES).map(name => (
                <button key={name} className="btn-outline btn-sm" onClick={() => setMarkdown(TEMPLATES[name])} style={{ fontSize: '0.75rem', padding: '3px 8px' }}>?? {name}</button>
              ))}
              <button className="btn-outline btn-sm" onClick={() => setShowToc(!showToc)} style={{ fontSize: '0.75rem', padding: '3px 8px' }}>{showToc ? '?? Hide TOC' : '?? TOC'}</button>
            </div>
          </div>

          {showToc && toc.length > 0 && (
            <div style={{ ...cardStyle, padding: 12, fontSize: '0.85rem' }}>
              <strong>Table of Contents</strong>
              {toc.map((h, i) => (
                <div key={i} style={{ paddingLeft: (h.level - 1) * 16, padding: '2px 0 2px ' + (h.level-1)*16 + 'px', color: 'var(--text-secondary)', cursor: 'pointer' }} onClick={() => {
                  const ta = textareaRef.current;
                  if (!ta) return;
                  const lines = markdown.split('\n');
                  let pos = 0;
                  for (let j = 0; j < h.line; j++) pos += lines[j].length + 1;
                  ta.focus();
                  ta.setSelectionRange(pos, pos);
                }}>
                  {'#'.repeat(h.level)} {h.text}
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', gap: 4, marginBottom: 8, flexWrap: 'wrap' }}>
            {TOOLBAR_ITEMS.map((item, i) => (
              <button key={i} title={item.label} onClick={() => insertMarkdown(item.before, item.after, item.line)} style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', cursor: 'pointer', fontWeight: 700, fontSize: item.icon.length > 2 ? '0.7rem' : '0.85rem', minWidth: 30 }}>{item.icon}</button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: viewMode === 'split' ? '1fr 1fr' : '1fr', gap: 12 }}>
            {(viewMode === 'split' || viewMode === 'editor') && (
              <div style={{ borderRadius: 12, border: '1px solid var(--border)', overflow: 'hidden' }}>
                <div style={{ padding: '8px 12px', background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)', fontSize: '0.8rem', fontWeight: 600, display: 'flex', justifyContent: 'space-between' }}>
                  <span>?? Editor</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{stats.words} words · {stats.chars} chars</span>
                </div>
                <textarea ref={textareaRef} value={markdown} onChange={e => setMarkdown(e.target.value)} spellCheck={false} style={{ width: '100%', minHeight: 500, padding: 16, fontFamily: 'monospace', fontSize: '0.9rem', lineHeight: 1.6, border: 'none', background: 'var(--bg-card)', color: 'var(--text-primary)', resize: 'vertical', boxSizing: 'border-box', outline: 'none' }} />
              </div>
            )}
            {(viewMode === 'split' || viewMode === 'preview') && (
              <div style={{ borderRadius: 12, border: '1px solid var(--border)', overflow: 'hidden' }}>
                <div style={{ padding: '8px 12px', background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)', fontSize: '0.8rem', fontWeight: 600 }}>??? Preview</div>
                <div className="md-preview" style={{ padding: 20, minHeight: 500, overflow: 'auto' }} dangerouslySetInnerHTML={{ __html: html }} />
              </div>
            )}
          </div>
        </>
      )}

      {tab === 'preview' && (
        <div style={{ borderRadius: 12, border: '1px solid var(--border)', overflow: 'hidden' }}>
          <div className="md-preview" style={{ padding: 30, minHeight: 500 }} dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      )}

      {tab === 'drafts' && (
        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600 }}>?? Saved Drafts</h3>
            <button className="btn-outline btn-sm" onClick={() => { setHistory([]); localStorage.removeItem('mdDrafts'); }}>??? Clear</button>
          </div>
          {history.length === 0 ? <p style={{ color: 'var(--text-secondary)' }}>No saved drafts. Click Save to store your work.</p> : history.map((d, i) => (
            <div key={i} style={{ padding: 12, borderRadius: 8, background: 'var(--bg-secondary)', marginBottom: 8, border: '1px solid var(--border)', cursor: 'pointer' }} onClick={() => { setMarkdown(d.full); setTab('edit'); }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{d.name}</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{new Date(d.time).toLocaleString()}</span>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{d.content}...</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'edit' && (
        <div className="pro-stats-row" style={{ marginTop: 12 }}>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.words}</span><span className="pro-stat-key">Words</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.paragraphs}</span><span className="pro-stat-key">Paragraphs</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.headings}</span><span className="pro-stat-key">Headings</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.links}</span><span className="pro-stat-key">Links</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">???</span><div><span className="pro-stat-val">{stats.images}</span><span className="pro-stat-key">Images</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.readTime}m</span><span className="pro-stat-key">Read Time</span></div></div>
        </div>
      )}
    </ToolPage>
  );
};

export default MarkdownEditor;
