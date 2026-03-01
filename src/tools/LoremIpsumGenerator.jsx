import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const LOREM_WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
  'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore',
  'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud',
  'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip', 'ex', 'ea', 'commodo',
  'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate',
  'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint',
  'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui', 'officia',
  'deserunt', 'mollit', 'anim', 'id', 'est', 'laborum', 'porta', 'nibh',
  'venenatis', 'cras', 'fermentum', 'odio', 'eu', 'feugiat', 'pretium',
  'vulputate', 'sapien', 'nec', 'sagittis', 'aliquam', 'malesuada', 'bibendum',
  'arcu', 'vitae', 'elementum', 'curabitur', 'turpis', 'massa', 'tincidunt',
  'dui', 'blandit', 'volutpat', 'maecenas', 'pharetra', 'convallis', 'posuere',
  'morbi', 'leo', 'urna', 'molestie', 'at', 'proin', 'gravida', 'hendrerit',
  'lectus', 'a', 'dapibus', 'eget', 'aliquet', 'auctor', 'neque', 'ornare',
  'pellentesque', 'risus', 'felis', 'tristique', 'purus', 'semper', 'egestas',
];

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const generateSentence = (minWords = 6, maxWords = 14) => {
  const len = Math.floor(Math.random() * (maxWords - minWords + 1)) + minWords;
  const words = Array.from({ length: len }, () => LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]);
  words[0] = capitalize(words[0]);
  return words.join(' ') + '.';
};

const generateParagraph = (minSentences = 3, maxSentences = 7) => {
  const len = Math.floor(Math.random() * (maxSentences - minSentences + 1)) + minSentences;
  return Array.from({ length: len }, () => generateSentence()).join(' ');
};

const LoremIpsumGenerator = () => {
  const [count, setCount] = useState(3);
  const [type, setType] = useState('paragraphs');
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [output, setOutput] = useState('');

  const generate = () => {
    let result = '';
    if (type === 'paragraphs') {
      const paras = Array.from({ length: count }, () => generateParagraph());
      if (startWithLorem) paras[0] = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. ' + paras[0];
      result = paras.join('\n\n');
    } else if (type === 'sentences') {
      const sentences = Array.from({ length: count }, () => generateSentence());
      if (startWithLorem) sentences[0] = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';
      result = sentences.join(' ');
    } else if (type === 'words') {
      const words = Array.from({ length: count }, () => LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]);
      if (startWithLorem && words.length >= 2) { words[0] = 'lorem'; words[1] = 'ipsum'; }
      result = words.join(' ');
    } else if (type === 'list') {
      const items = Array.from({ length: count }, () => generateSentence(4, 10));
      if (startWithLorem) items[0] = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';
      result = items.map((item, i) => `${i + 1}. ${item}`).join('\n');
    }
    setOutput(result);
  };

  const copy = () => navigator.clipboard.writeText(output);

  const wordCount = output ? output.split(/\s+/).filter(Boolean).length : 0;
  const charCount = output.length;

  return (
    <ToolPage title="Lorem Ipsum Generator" description="Generate placeholder text for designs, layouts, and mockups." icon="📜" color="#8b5cf6">
      <div className="pro-panel">
        <div className="pro-panel-header">
          <h3>Generation Settings</h3>
          <div className="pro-panel-actions">
            {output && <button className="btn-outline btn-sm" onClick={copy}>📋 Copy</button>}
            <button className="btn-outline btn-sm" onClick={() => setOutput('')}>🗑️</button>
          </div>
        </div>
        <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <div className="pro-toolbar-label" style={{ marginBottom: 6 }}>Type</div>
            <div className="pro-btn-group">
              {[['paragraphs','Paragraphs'],['sentences','Sentences'],['words','Words'],['list','List']].map(([v,l]) => (
                <button key={v} className={`pro-seg-btn ${type===v?'active':''}`} onClick={() => setType(v)}>{l}</button>
              ))}
            </div>
          </div>
          <div className="pw-slider-section">
            <div className="pw-slider-header"><span className="pw-slider-label">Count</span><span className="pw-slider-value">{count}</span></div>
            <input type="range" className="pw-range" min="1" max={type === 'words' ? 500 : 20} value={count} onChange={(e) => setCount(+e.target.value)} />
          </div>
          <label className="pw-toggle-card" style={{ cursor: 'pointer' }}>
            <input type="checkbox" checked={startWithLorem} onChange={(e) => setStartWithLorem(e.target.checked)} style={{ display: 'none' }} />
            <span className="pw-toggle-icon">{startWithLorem ? '✅' : '⬜'}</span>
            <span className="pw-toggle-name">Start with "Lorem ipsum..."</span>
          </label>
        </div>
        <div className="pro-panel-footer">
          <button className="btn btn-primary btn-lg" onClick={generate}>📜 Generate</button>
        </div>
      </div>

      {output && (
        <div className="pro-panel" style={{ marginTop: 16 }}>
          <div className="pro-panel-header">
            <h3>Generated Text</h3>
            <span className="pro-panel-count">{wordCount} words · {charCount.toLocaleString()} chars</span>
          </div>
          <div style={{ padding: '12px 20px' }}>
            <textarea value={output} readOnly className="code-textarea" style={{ minHeight: 280, width: '100%', boxSizing: 'border-box' }} />
          </div>
        </div>
      )}
    </ToolPage>
  );
};

export default LoremIpsumGenerator;
