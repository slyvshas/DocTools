import React, { useState } from 'react';
import { html as beautifyHtml, css as beautifyCss, js as beautifyJs } from 'js-beautify';
import ToolPage from '../components/ToolPage';

const HtmlBeautifier = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState('html');
  const [indent, setIndent] = useState(2);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const beautify = () => {
    setError('');
    if (!input.trim()) { setError('Please enter some code.'); return; }
    try {
      const opts = { indent_size: indent, wrap_line_length: 120, end_with_newline: true, preserve_newlines: true, max_preserve_newlines: 2 };
      let result = '';
      if (mode === 'html') result = beautifyHtml(input, { ...opts, indent_inner_html: true, unformatted: ['code', 'pre'] });
      else if (mode === 'css') result = beautifyCss(input, opts);
      else result = beautifyJs(input, { ...opts, space_in_empty_paren: false });
      setOutput(result);
    } catch (e) { setError(e.message); }
  };

  const minify = () => {
    if (!input.trim()) return;
    if (mode === 'css') setOutput(input.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{}:;,>+~])\s*/g, '$1').trim());
    else if (mode === 'javascript') setOutput(input.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').trim());
    else setOutput(input.replace(/<!--[\s\S]*?-->/g, '').replace(/\s+/g, ' ').replace(/>\s+</g, '><').trim());
  };

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  const samples = {
    html: '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Document</title><style>body{margin:0;font-family:sans-serif;}</style></head><body><div class="container"><header><nav><ul><li><a href="/">Home</a></li><li><a href="/about">About</a></li></ul></nav></header><main><section id="hero"><h1>Welcome</h1><p>This is a paragraph.</p></section></main></div></body></html>',
    css: '.container{display:flex;flex-direction:column;min-height:100vh;}.header{background:#1a1a2e;color:white;padding:1rem 2rem;display:flex;align-items:center;justify-content:space-between;}.nav ul{display:flex;list-style:none;gap:1.5rem;}.nav a{color:white;text-decoration:none;font-weight:500;transition:opacity 0.2s;}.nav a:hover{opacity:0.8;}.main{flex:1;padding:2rem;max-width:1200px;margin:0 auto;}@media(max-width:768px){.header{flex-direction:column;gap:1rem;}.nav ul{gap:0.75rem;}}',
    javascript: 'const fetchData=async(url,options={})=>{try{const response=await fetch(url,{headers:{"Content-Type":"application/json",...options.headers},...options});if(!response.ok){throw new Error(`HTTP ${response.status}: ${response.statusText}`)}const data=await response.json();return{success:true,data}}catch(error){console.error("Fetch failed:",error.message);return{success:false,error:error.message}}};const debounce=(fn,delay=300)=>{let timer;return(...args)=>{clearTimeout(timer);timer=setTimeout(()=>fn(...args),delay)}};',
  };

  const modeInfo = { html: { icon: '🌐', label: 'HTML', ext: '.html' }, css: { icon: '🎨', label: 'CSS', ext: '.css' }, javascript: { icon: '⚡', label: 'JavaScript', ext: '.js' } };

  return (
    <ToolPage title="HTML / CSS / JS Beautifier" description="Beautify and minify HTML, CSS, and JavaScript with configurable formatting options." icon="💅" color="#8b5cf6">
      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-toolbar-left" style={{ flexWrap: 'wrap', gap: 8 }}>
          <div className="pro-btn-group">
            {Object.entries(modeInfo).map(([key, info]) => (
              <button key={key} className={`pro-seg-btn ${mode === key ? 'active' : ''}`} onClick={() => { setMode(key); setOutput(''); setError(''); }}>{info.icon} {info.label}</button>
            ))}
          </div>
          <div className="pro-btn-group">
            {[2, 4].map(n => (
              <button key={n} className={`pro-seg-btn ${indent === n ? 'active' : ''}`} onClick={() => setIndent(n)}>{n}sp</button>
            ))}
          </div>
        </div>
        <div className="pro-toolbar-right">
          <button className="btn btn-primary btn-sm" onClick={beautify}>✨ Beautify</button>
          <button className="btn-outline btn-sm" onClick={minify}>🗜️ Minify</button>
          <button className="btn-outline btn-sm" onClick={() => setInput(samples[mode])}>📝 Sample</button>
          <button className="btn-outline btn-sm" onClick={() => { setInput(''); setOutput(''); setError(''); }}>🗑️</button>
        </div>
      </div>

      <div className="split-editor">
        <div className="editor-pane">
          <div className="pane-header"><span>{modeInfo[mode].icon} Input {modeInfo[mode].ext}</span><span className="pane-meta">{input.length} chars</span></div>
          <textarea value={input} onChange={e => setInput(e.target.value)} placeholder={`Paste your ${modeInfo[mode].label} code here...`} className="code-textarea mono" spellCheck={false} />
        </div>
        <div className="editor-pane">
          <div className="pane-header"><span>✨ Output</span>{output && <button className="btn btn-sm btn-primary" onClick={copy}>{copied ? '✅' : '📋'} Copy</button>}</div>
          <textarea value={output} readOnly placeholder="Formatted output..." className="code-textarea mono" spellCheck={false} />
        </div>
      </div>

      {error && <div className="pro-error" style={{ marginTop: 12 }}><span className="pro-error-icon">⚠️</span><div><strong>Error</strong><p>{error}</p></div></div>}

      {output && (
        <div className="pro-stats-row" style={{ marginTop: 12 }}>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">📄</span><div><span className="pro-stat-val">{output.split('\n').length}</span><span className="pro-stat-key">Lines</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">📝</span><div><span className="pro-stat-val">{output.length}</span><span className="pro-stat-key">Chars</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">📊</span><div><span className="pro-stat-val">{input.length > 0 ? ((output.length / input.length) * 100).toFixed(0) + '%' : '—'}</span><span className="pro-stat-key">Size Ratio</span></div></div>
        </div>
      )}
    </ToolPage>
  );
};

export default HtmlBeautifier;
