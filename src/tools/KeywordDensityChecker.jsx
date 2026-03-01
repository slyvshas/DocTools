import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const KeywordDensityChecker = () => {
  const [text, setText] = useState('');
  const [minLength, setMinLength] = useState(3);
  const [showNGrams, setShowNGrams] = useState('1');

  const analyze = () => {
    if (!text.trim()) return null;
    const words = text.toLowerCase().replace(/[^\w\s'-]/g, '').split(/\s+/).filter(w => w.length >= minLength);
    const totalWords = words.length;
    if (totalWords === 0) return null;

    // Frequency map
    const freq = {};
    words.forEach(w => { freq[w] = (freq[w] || 0) + 1; });

    // N-grams
    const ngramFreq = {};
    const n = parseInt(showNGrams);
    if (n > 1) {
      for (let i = 0; i <= words.length - n; i++) {
        const gram = words.slice(i, i + n).join(' ');
        ngramFreq[gram] = (ngramFreq[gram] || 0) + 1;
      }
    }

    const sorted = Object.entries(n === 1 ? freq : ngramFreq)
      .map(([word, count]) => ({ word, count, density: ((count / (n === 1 ? totalWords : totalWords - n + 1)) * 100).toFixed(2) }))
      .sort((a, b) => b.count - a.count);

    const sentences = text.split(/[.!?]+/).filter(s => s.trim());
    const paragraphs = text.split(/\n\n+/).filter(p => p.trim());
    const chars = text.length;
    const charsNoSpace = text.replace(/\s/g, '').length;
    const avgWordLen = (charsNoSpace / totalWords).toFixed(1);
    const readingTime = Math.ceil(totalWords / 225);

    return { sorted, totalWords, sentences: sentences.length, paragraphs: paragraphs.length, chars, charsNoSpace, avgWordLen, readingTime, unique: Object.keys(freq).length };
  };

  const result = analyze();

  const getDensityColor = (d) => {
    const density = parseFloat(d);
    if (density > 5) return '#ef4444';
    if (density > 3) return '#f59e0b';
    return '#22c55e';
  };

  return (
    <ToolPage title="Keyword Density Checker" description="Analyze keyword frequency, density, and n-gram patterns in your text for SEO optimization." icon="🔍" color="#7c3aed">
      <div className="tool-workspace">
        <div className="calc-field">
          <label>Paste your text content</label>
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            className="calc-num-input"
            rows={8}
            placeholder="Paste your article or page content here to analyze keyword density..."
            style={{ fontFamily: 'var(--font-body)', lineHeight: 1.6 }}
          />
        </div>

        <div className="calc-field-row">
          <div className="calc-field">
            <label>Min Word Length</label>
            <select value={minLength} onChange={e => setMinLength(parseInt(e.target.value))} className="calc-num-input">
              {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}+ characters</option>)}
            </select>
          </div>
          <div className="calc-field">
            <label>N-Gram Size</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 0 }}>
              {['1', '2', '3'].map(n => (
                <button key={n} className={`pro-seg-btn ${showNGrams === n ? 'active' : ''}`} onClick={() => setShowNGrams(n)}>
                  {n === '1' ? 'Single Words' : n === '2' ? '2-Word Phrases' : '3-Word Phrases'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {result && (
          <div className="calc-results">
            <div className="calc-grid">
              <div className="calc-stat"><span className="calc-stat-num">{result.totalWords}</span><span>Total Words</span></div>
              <div className="calc-stat"><span className="calc-stat-num">{result.unique}</span><span>Unique Words</span></div>
              <div className="calc-stat"><span className="calc-stat-num">{result.sentences}</span><span>Sentences</span></div>
              <div className="calc-stat"><span className="calc-stat-num">{result.paragraphs}</span><span>Paragraphs</span></div>
              <div className="calc-stat"><span className="calc-stat-num">{result.chars}</span><span>Characters</span></div>
              <div className="calc-stat"><span className="calc-stat-num">{result.avgWordLen}</span><span>Avg Word Len</span></div>
              <div className="calc-stat"><span className="calc-stat-num">{result.readingTime}m</span><span>Reading Time</span></div>
              <div className="calc-stat"><span className="calc-stat-num">{((result.unique / result.totalWords) * 100).toFixed(0)}%</span><span>Vocabulary Richness</span></div>
            </div>

            <h3 style={{ marginTop: '1.5rem' }}>📊 Top Keywords</h3>
            <div className="keyword-table">
              <div className="keyword-header">
                <span>#</span><span>Keyword</span><span>Count</span><span>Density</span><span>Bar</span>
              </div>
              {result.sorted.slice(0, 30).map((item, i) => (
                <div key={item.word} className="keyword-row">
                  <span className="keyword-rank">{i + 1}</span>
                  <span className="keyword-word">{item.word}</span>
                  <span className="keyword-count">{item.count}</span>
                  <span className="keyword-density" style={{ color: getDensityColor(item.density) }}>{item.density}%</span>
                  <div className="keyword-bar-wrap">
                    <div className="keyword-bar" style={{ width: `${Math.min(parseFloat(item.density) * 10, 100)}%`, background: getDensityColor(item.density) }} />
                  </div>
                </div>
              ))}
            </div>

            {parseFloat(result.sorted[0]?.density) > 5 && (
              <div className="seo-warning">
                ⚠️ <strong>Warning:</strong> Your top keyword density exceeds 5%. Search engines may consider this keyword stuffing. Aim for 1-3% density for primary keywords.
              </div>
            )}
          </div>
        )}
      </div>
    </ToolPage>
  );
};

export default KeywordDensityChecker;
