import React, { useState, useMemo } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import ToolPage from '../components/ToolPage';

const SAMPLE = `# Welcome to the Markdown Editor

## Features
- **Bold**, *italic*, and ~~strikethrough~~
- [Links](https://example.com)
- Lists, tables, and code blocks

## Code Example
\`\`\`javascript
function greet(name) {
  return \`Hello, \${name}!\`;
}
\`\`\`

## Table
| Feature | Status |
|---------|--------|
| Bold    | ✅     |
| Italic  | ✅     |
| Tables  | ✅     |

> This is a blockquote. It looks great!

---

Enjoy writing in Markdown! 🎉
`;

const MarkdownEditor = () => {
  const [markdown, setMarkdown] = useState(SAMPLE);

  const html = useMemo(() => {
    const raw = marked.parse(markdown, { breaks: true, gfm: true });
    return DOMPurify.sanitize(raw);
  }, [markdown]);

  const copyHTML = () => {
    navigator.clipboard.writeText(html);
  };

  const downloadMD = () => {
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'document.md'; a.click();
    URL.revokeObjectURL(url);
  };

  const downloadHTML = () => {
    const fullHTML = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Document</title><style>body{font-family:sans-serif;max-width:800px;margin:40px auto;padding:0 20px;line-height:1.6;}pre{background:#f4f4f4;padding:16px;border-radius:8px;overflow-x:auto;}code{background:#f4f4f4;padding:2px 6px;border-radius:4px;}table{border-collapse:collapse;width:100%;}th,td{border:1px solid #ddd;padding:8px 12px;text-align:left;}th{background:#f8f8f8;}</style></head><body>${html}</body></html>`;
    const blob = new Blob([fullHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'document.html'; a.click();
    URL.revokeObjectURL(url);
  };

  const wordCount = markdown.split(/\s+/).filter(Boolean).length;
  const charCount = markdown.length;

  return (
    <ToolPage title="Markdown Editor" description="Write Markdown with live preview" icon="📝" color="#6366f1">
      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-toolbar-left">
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{wordCount} words · {charCount} chars</span>
        </div>
        <div className="pro-toolbar-right">
          <button className="btn-outline btn-sm" onClick={copyHTML}>📋 HTML</button>
          <button className="btn-outline btn-sm" onClick={downloadMD}>💾 .md</button>
          <button className="btn btn-primary btn-sm" onClick={downloadHTML}>💾 .html</button>
        </div>
      </div>

      <div className="md-editor-layout">
        <div className="md-pane">
          <div className="md-pane-header">✏️ Editor</div>
          <textarea
            className="md-textarea"
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            spellCheck={false}
          />
        </div>
        <div className="md-pane">
          <div className="md-pane-header">👁️ Preview</div>
          <div className="md-preview" dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      </div>
    </ToolPage>
  );
};

export default MarkdownEditor;
