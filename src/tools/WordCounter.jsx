import React, { useState, useMemo } from 'react';
import ToolPage from '../components/ToolPage';

const WordCounter = () => {
  const [text, setText] = useState('');

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s/g, '').length;
    const sentences = trimmed ? (trimmed.match(/[.!?]+/g) || []).length || (trimmed.length > 0 ? 1 : 0) : 0;
    const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter(Boolean).length : 0;
    const readingTime = Math.ceil(words / 200); // avg 200 wpm
    const speakingTime = Math.ceil(words / 130); // avg 130 wpm

    // Top words
    const wordFreq = {};
    if (trimmed) {
      trimmed.toLowerCase().match(/\b[a-z]{2,}\b/g)?.forEach((w) => {
        wordFreq[w] = (wordFreq[w] || 0) + 1;
      });
    }
    const topWords = Object.entries(wordFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);

    return { words, chars, charsNoSpaces, sentences, paragraphs, readingTime, speakingTime, topWords };
  }, [text]);

  const clearText = () => setText('');

  const formatTime = (mins) => {
    if (mins < 1) return '< 1 min';
    if (mins === 1) return '1 min';
    return `${mins} mins`;
  };

  return (
    <ToolPage title="Word Counter" description="Count words, characters, sentences and more" icon="🔢" color="#16a34a">
      <div className="wc-layout">
        <div className="wc-main">
          <div className="wc-textarea-wrap">
            <textarea
              className="wc-textarea"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Start typing or paste your text here..."
              rows={16}
            />
            {text && (
              <button className="btn-icon wc-clear" onClick={clearText}>✕</button>
            )}
          </div>
        </div>

        <div className="wc-sidebar">
          <div className="wc-stat-grid">
            <div className="wc-stat">
              <span className="wc-stat-value">{stats.words.toLocaleString()}</span>
              <span className="wc-stat-label">Words</span>
            </div>
            <div className="wc-stat">
              <span className="wc-stat-value">{stats.chars.toLocaleString()}</span>
              <span className="wc-stat-label">Characters</span>
            </div>
            <div className="wc-stat">
              <span className="wc-stat-value">{stats.charsNoSpaces.toLocaleString()}</span>
              <span className="wc-stat-label">No Spaces</span>
            </div>
            <div className="wc-stat">
              <span className="wc-stat-value">{stats.sentences}</span>
              <span className="wc-stat-label">Sentences</span>
            </div>
            <div className="wc-stat">
              <span className="wc-stat-value">{stats.paragraphs}</span>
              <span className="wc-stat-label">Paragraphs</span>
            </div>
            <div className="wc-stat">
              <span className="wc-stat-value">{formatTime(stats.readingTime)}</span>
              <span className="wc-stat-label">Reading Time</span>
            </div>
            <div className="wc-stat">
              <span className="wc-stat-value">{formatTime(stats.speakingTime)}</span>
              <span className="wc-stat-label">Speaking Time</span>
            </div>
          </div>

          {stats.topWords.length > 0 && (
            <div className="wc-top-words">
              <h4>Top Words</h4>
              {stats.topWords.map(([word, count]) => (
                <div key={word} className="wc-word-row">
                  <span className="wc-word">{word}</span>
                  <div className="wc-word-bar">
                    <div
                      className="wc-word-bar-fill"
                      style={{ width: `${(count / stats.topWords[0][1]) * 100}%` }}
                    />
                  </div>
                  <span className="wc-word-count">{count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </ToolPage>
  );
};

export default WordCounter;
