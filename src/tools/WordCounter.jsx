import { useState, useMemo } from 'react';
import ToolPage from '../components/ToolPage';

/* ---------------------------------------------------------------
   PROFESSIONAL TEXT ANALYZER
   Word count, readability, density, sentiment, language stats
   --------------------------------------------------------------- */

const COMMON_WORDS = new Set(['the','be','to','of','and','a','in','that','have','i','it','for','not','on','with','he','as','you','do','at','this','but','his','by','from','they','we','her','she','or','an','will','my','one','all','would','there','their','what','so','up','out','if','about','who','get','which','go','me','when','make','can','like','time','no','just','him','know','take','people','into','year','your','good','some','could','them','see','other','than','then','now','look','only','come','its','over','think','also','back','after','use','two','how','our','work','first','well','way','even','new','want','because','any','these','give','day','most','us']);

const STOP_WORDS = new Set([...COMMON_WORDS, 'am','is','are','was','were','been','being','has','had','having','does','did','doing','shall','should','may','might','must','need','dare','ought','used','above','below','between','each','few','more','less','such','own','same','before','during','while','where','why','how','both','either','neither','nor','much','many','several','through','very','too','quite','rather','also','already','still','yet']);

const WordCounter = () => {
  const [text, setText] = useState('');
  const [tab, setTab] = useState('stats');
  const [searchWord, setSearchWord] = useState('');
  const [targetWords, setTargetWords] = useState(500);
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s/g, '').length;
    const sentences = trimmed ? (trimmed.match(/[.!?]+(\s|$)/g) || []).length || (trimmed.length > 0 ? 1 : 0) : 0;
    const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter(Boolean).length : 0;
    const lines = text ? text.split('\n').length : 0;
    const readingTime = Math.ceil(words / 200);
    const speakingTime = Math.ceil(words / 130);
    const avgWordLen = words > 0 ? (charsNoSpaces / words).toFixed(1) : 0;
    const avgSentLen = sentences > 0 ? (words / sentences).toFixed(1) : 0;

    // Unique words
    const allWords = trimmed ? trimmed.toLowerCase().match(/\b[a-z']+\b/g) || [] : [];
    const uniqueWords = new Set(allWords).size;
    const lexicalDiversity = allWords.length > 0 ? (uniqueWords / allWords.length * 100).toFixed(1) : 0;

    // Syllable count (approx)
    const countSyllables = (word) => {
      word = word.toLowerCase().replace(/[^a-z]/g, '');
      if (word.length <= 3) return 1;
      word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
      word = word.replace(/^y/, '');
      const m = word.match(/[aeiouy]{1,2}/g);
      return m ? m.length : 1;
    };
    const totalSyllables = allWords.reduce((sum, w) => sum + countSyllables(w), 0);
    const polySyllables = allWords.filter(w => countSyllables(w) >= 3).length;

    // Readability scores
    const fleschEase = sentences > 0 ? Math.round(206.835 - 1.015 * (words / sentences) - 84.6 * (totalSyllables / words)) : 0;
    const fleschGrade = sentences > 0 ? Math.round((0.39 * (words / sentences) + 11.8 * (totalSyllables / words) - 15.59) * 10) / 10 : 0;
    const gunningFog = sentences > 0 ? Math.round((0.4 * ((words / sentences) + 100 * (polySyllables / words))) * 10) / 10 : 0;
    const colemanLiau = sentences > 0 ? Math.round((0.0588 * (chars / words * 100) - 0.296 * (sentences / words * 100) - 15.8) * 10) / 10 : 0;
    const ari = sentences > 0 ? Math.round((4.71 * (chars / words) + 0.5 * (words / sentences) - 21.43) * 10) / 10 : 0;

    // Word frequency
    const wordFreq = {};
    allWords.forEach(w => { if (w.length >= 2) wordFreq[w] = (wordFreq[w] || 0) + 1; });
    const topWords = Object.entries(wordFreq).sort((a, b) => b[1] - a[1]).slice(0, 20);
    const topKeywords = Object.entries(wordFreq).filter(([w]) => !STOP_WORDS.has(w)).sort((a, b) => b[1] - a[1]).slice(0, 15);

    // N-grams
    const bigrams = {};
    const trigrams = {};
    for (let i = 0; i < allWords.length - 1; i++) {
      const bi = `${allWords[i]} ${allWords[i+1]}`;
      bigrams[bi] = (bigrams[bi] || 0) + 1;
      if (i < allWords.length - 2) {
        const tri = `${allWords[i]} ${allWords[i+1]} ${allWords[i+2]}`;
        trigrams[tri] = (trigrams[tri] || 0) + 1;
      }
    }
    const topBigrams = Object.entries(bigrams).sort((a, b) => b[1] - a[1]).slice(0, 10);
    const topTrigrams = Object.entries(trigrams).sort((a, b) => b[1] - a[1]).slice(0, 10);

    // Sentiment (basic)
    const posWords = new Set(['good','great','best','happy','love','excellent','wonderful','amazing','beautiful','fantastic','perfect','awesome','brilliant','superb','outstanding','positive','joy','enjoy','pleased','nice']);
    const negWords = new Set(['bad','worst','terrible','horrible','awful','hate','ugly','poor','sad','angry','negative','fail','wrong','boring','annoying','stupid','useless','weak','disgusting','pathetic']);
    let posCount = 0, negCount = 0;
    allWords.forEach(w => { if (posWords.has(w)) posCount++; if (negWords.has(w)) negCount++; });
    const sentimentScore = allWords.length > 0 ? ((posCount - negCount) / allWords.length * 100).toFixed(2) : 0;
    const sentiment = posCount > negCount ? 'Positive' : negCount > posCount ? 'Negative' : 'Neutral';

    // Letter frequency
    const letterFreq = {};
    text.toLowerCase().replace(/[^a-z]/g, '').split('').forEach(c => { letterFreq[c] = (letterFreq[c] || 0) + 1; });
    const topLetters = Object.entries(letterFreq).sort((a, b) => b[1] - a[1]);

    // Special counts
    const numbers = (text.match(/\d+/g) || []).length;
    const urls = (text.match(/https?:\/\/[^\s]+/g) || []).length;
    const emails = (text.match(/[\w.-]+@[\w.-]+\.\w+/g) || []).length;
    const hashtags = (text.match(/#\w+/g) || []).length;
    const mentions = (text.match(/@\w+/g) || []).length;

    // Character types
    const uppercase = (text.match(/[A-Z]/g) || []).length;
    const lowercase = (text.match(/[a-z]/g) || []).length;
    const digits = (text.match(/\d/g) || []).length;
    const punctuation = (text.match(/[^\w\s]/g) || []).length;
    const spaces = (text.match(/\s/g) || []).length;

    return {
      words, chars, charsNoSpaces, sentences, paragraphs, lines, readingTime, speakingTime,
      avgWordLen, avgSentLen, uniqueWords, lexicalDiversity, totalSyllables, polySyllables,
      fleschEase, fleschGrade, gunningFog, colemanLiau, ari,
      topWords, topKeywords, topBigrams, topTrigrams, topLetters,
      sentiment, sentimentScore, posCount, negCount,
      numbers, urls, emails, hashtags, mentions,
      uppercase, lowercase, digits, punctuation, spaces,
    };
  }, [text]);

  const searchResults = useMemo(() => {
    if (!searchWord.trim() || !text.trim()) return null;
    const regex = new RegExp(searchWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    const matches = text.match(regex) || [];
    return { count: matches.length, word: searchWord };
  }, [text, searchWord]);

  const copy = () => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  const wordProgress = stats.words > 0 ? Math.min((stats.words / targetWords) * 100, 100) : 0;

  const fleschLabel = (score) => {
    if (score >= 90) return { label: 'Very Easy', color: '#16a34a', grade: '5th grade' };
    if (score >= 80) return { label: 'Easy', color: '#22c55e', grade: '6th grade' };
    if (score >= 70) return { label: 'Fairly Easy', color: '#84cc16', grade: '7th grade' };
    if (score >= 60) return { label: 'Standard', color: '#eab308', grade: '8-9th grade' };
    if (score >= 50) return { label: 'Fairly Hard', color: '#f59e0b', grade: '10-12th grade' };
    if (score >= 30) return { label: 'Hard', color: '#ea580c', grade: 'College' };
    return { label: 'Very Hard', color: '#dc2626', grade: 'College graduate' };
  };

  const fl = fleschLabel(stats.fleschEase);

  const tabs = [
    { id: 'stats', label: 'Statistics', icon: '??' },
    { id: 'readability', label: 'Readability', icon: '??' },
    { id: 'keywords', label: 'Keywords', icon: '??' },
    { id: 'ngrams', label: 'N-Grams', icon: '??' },
    { id: 'sentiment', label: 'Sentiment', icon: '??' },
    { id: 'details', label: 'Details', icon: '??' },
  ];

  const cardStyle = { padding: '12px', background: 'var(--surface-alt)', borderRadius: 'var(--radius-lg)', textAlign: 'center' };
  const valStyle = { fontSize: '1.4rem', fontWeight: 800, color: 'var(--text)', lineHeight: 1.2 };
  const labelStyle = { fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600, marginTop: 2 };

  return (
    <ToolPage title="Text Analyzer" description="Professional word counter with readability scores, keyword density, sentiment analysis, n-grams, and detailed statistics." icon="??" color="#16a34a">
      <div className="wc-layout" style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16 }}>
        {/* Main Editor */}
        <div>
          <div style={{ position: 'relative' }}>
            <textarea className="wc-textarea" value={text} onChange={e => setText(e.target.value)} placeholder="Start typing or paste your text here..." rows={14} style={{ width: '100%', minHeight: 300, padding: 16, fontSize: '0.95rem', lineHeight: 1.8, border: '1.5px solid var(--border)', borderRadius: 'var(--radius-lg)', background: 'var(--surface)', color: 'var(--text)', resize: 'vertical', fontFamily: 'inherit' }} />
            <div style={{ position: 'absolute', bottom: 8, right: 8, display: 'flex', gap: 4 }}>
              {text && <button className="btn-outline btn-sm" style={{ fontSize: '0.72rem', padding: '2px 8px' }} onClick={() => setText('')}>Clear</button>}
              {text && <button className="btn-outline btn-sm" style={{ fontSize: '0.72rem', padding: '2px 8px' }} onClick={copy}>{copied ? '?' : '??'}</button>}
            </div>
          </div>

          {/* Word Target Progress */}
          <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ flex: 1, height: 6, background: 'var(--surface-alt)', borderRadius: 3, overflow: 'hidden' }}>
              <div style={{ width: `${wordProgress}%`, height: '100%', background: wordProgress >= 100 ? '#16a34a' : '#6366f1', borderRadius: 3, transition: 'width 0.3s' }} />
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{stats.words}/{targetWords} words</span>
            <input type="number" value={targetWords} onChange={e => setTargetWords(parseInt(e.target.value) || 100)} style={{ width: 60, height: 24, fontSize: '0.75rem', padding: '2px 6px', borderRadius: 4, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)', textAlign: 'center' }} />
          </div>

          {/* Search */}
          <div style={{ marginTop: 8, display: 'flex', gap: 8, alignItems: 'center' }}>
            <input value={searchWord} onChange={e => setSearchWord(e.target.value)} placeholder="Search for a word..." style={{ flex: 1, height: 32, padding: '4px 10px', fontSize: '0.82rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)' }} />
            {searchResults && <span style={{ fontSize: '0.82rem', fontWeight: 600, color: searchResults.count > 0 ? '#16a34a' : '#ef4444' }}>Found: {searchResults.count}x</span>}
          </div>

          {/* Tabs & Content */}
          <div style={{ marginTop: 12 }}>
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 12 }}>
              {tabs.map(t => (
                <button key={t.id} className={`pro-seg-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)} style={{ fontSize: '0.78rem' }}>{t.icon} {t.label}</button>
              ))}
            </div>

            {/* Readability Tab */}
            {tab === 'readability' && stats.words > 0 && (
              <div>
                <div style={{ padding: 16, background: `linear-gradient(135deg, ${fl.color}10, ${fl.color}05)`, borderRadius: 'var(--radius-lg)', marginBottom: 12, textAlign: 'center', border: `1px solid ${fl.color}20` }}>
                  <div style={{ fontSize: '2.5rem', fontWeight: 900, color: fl.color }}>{stats.fleschEase}</div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: fl.color }}>{fl.label}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Flesch Reading Ease | {fl.grade}</div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                  <div style={cardStyle}><div style={valStyle}>{stats.fleschGrade}</div><div style={labelStyle}>Flesch-Kincaid Grade</div></div>
                  <div style={cardStyle}><div style={valStyle}>{stats.gunningFog}</div><div style={labelStyle}>Gunning Fog Index</div></div>
                  <div style={cardStyle}><div style={valStyle}>{stats.colemanLiau}</div><div style={labelStyle}>Coleman-Liau Index</div></div>
                  <div style={cardStyle}><div style={valStyle}>{stats.ari}</div><div style={labelStyle}>Automated Readability</div></div>
                  <div style={cardStyle}><div style={valStyle}>{stats.avgSentLen}</div><div style={labelStyle}>Avg Words/Sentence</div></div>
                  <div style={cardStyle}><div style={valStyle}>{stats.totalSyllables}</div><div style={labelStyle}>Total Syllables</div></div>
                </div>
              </div>
            )}

            {/* Keywords Tab */}
            {tab === 'keywords' && stats.topKeywords.length > 0 && (
              <div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 8 }}>Keywords (excluding stop words)</div>
                {stats.topKeywords.map(([word, count], i) => (
                  <div key={word} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, fontSize: '0.85rem' }}>
                    <span style={{ width: 20, textAlign: 'right', color: 'var(--text-muted)', fontSize: '0.72rem' }}>{i + 1}</span>
                    <span style={{ width: 100, fontWeight: 600 }}>{word}</span>
                    <div style={{ flex: 1, height: 8, background: 'var(--surface-alt)', borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{ width: `${(count / stats.topKeywords[0][1]) * 100}%`, height: '100%', background: '#6366f1', borderRadius: 4 }} />
                    </div>
                    <span style={{ width: 30, textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>{count}</span>
                    <span style={{ width: 50, textAlign: 'right', fontSize: '0.72rem', color: 'var(--text-muted)' }}>{(count / stats.words * 100).toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            )}

            {/* N-Grams Tab */}
            {tab === 'ngrams' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>Bigrams (2-word phrases)</div>
                  {stats.topBigrams.map(([phrase, count], i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: '0.82rem', borderBottom: '1px solid var(--border)' }}>
                      <span>{phrase}</span>
                      <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>{count}</span>
                    </div>
                  ))}
                </div>
                <div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>Trigrams (3-word phrases)</div>
                  {stats.topTrigrams.map(([phrase, count], i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: '0.82rem', borderBottom: '1px solid var(--border)' }}>
                      <span>{phrase}</span>
                      <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sentiment Tab */}
            {tab === 'sentiment' && stats.words > 0 && (
              <div>
                <div style={{ padding: 16, textAlign: 'center', background: 'var(--surface-alt)', borderRadius: 'var(--radius-lg)', marginBottom: 12 }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: 4 }}>{stats.sentiment === 'Positive' ? '??' : stats.sentiment === 'Negative' ? '??' : '??'}</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 700, color: stats.sentiment === 'Positive' ? '#16a34a' : stats.sentiment === 'Negative' ? '#ef4444' : '#eab308' }}>{stats.sentiment}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Score: {stats.sentimentScore}%</div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <div style={{ ...cardStyle, borderTop: '3px solid #16a34a' }}><div style={valStyle}>{stats.posCount}</div><div style={labelStyle}>Positive Words</div></div>
                  <div style={{ ...cardStyle, borderTop: '3px solid #ef4444' }}><div style={valStyle}>{stats.negCount}</div><div style={labelStyle}>Negative Words</div></div>
                </div>
              </div>
            )}

            {/* Details Tab */}
            {tab === 'details' && stats.chars > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 8 }}>
                <div style={cardStyle}><div style={valStyle}>{stats.uppercase}</div><div style={labelStyle}>Uppercase</div></div>
                <div style={cardStyle}><div style={valStyle}>{stats.lowercase}</div><div style={labelStyle}>Lowercase</div></div>
                <div style={cardStyle}><div style={valStyle}>{stats.digits}</div><div style={labelStyle}>Digits</div></div>
                <div style={cardStyle}><div style={valStyle}>{stats.punctuation}</div><div style={labelStyle}>Punctuation</div></div>
                <div style={cardStyle}><div style={valStyle}>{stats.spaces}</div><div style={labelStyle}>Spaces</div></div>
                <div style={cardStyle}><div style={valStyle}>{stats.numbers}</div><div style={labelStyle}>Numbers</div></div>
                <div style={cardStyle}><div style={valStyle}>{stats.urls}</div><div style={labelStyle}>URLs</div></div>
                <div style={cardStyle}><div style={valStyle}>{stats.emails}</div><div style={labelStyle}>Emails</div></div>
                <div style={cardStyle}><div style={valStyle}>{stats.hashtags}</div><div style={labelStyle}>Hashtags</div></div>
                <div style={cardStyle}><div style={valStyle}>{stats.mentions}</div><div style={labelStyle}>@Mentions</div></div>
              </div>
            )}

            {tab === 'stats' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 8 }}>
                {[
                  { v: stats.words.toLocaleString(), l: 'Words', icon: '??' },
                  { v: stats.chars.toLocaleString(), l: 'Characters', icon: '??' },
                  { v: stats.charsNoSpaces.toLocaleString(), l: 'No Spaces', icon: '??' },
                  { v: stats.sentences, l: 'Sentences', icon: '??' },
                  { v: stats.paragraphs, l: 'Paragraphs', icon: '??' },
                  { v: stats.lines, l: 'Lines', icon: '??' },
                  { v: `${stats.readingTime} min`, l: 'Reading Time', icon: '??' },
                  { v: `${stats.speakingTime} min`, l: 'Speaking Time', icon: '??' },
                  { v: stats.avgWordLen, l: 'Avg Word Len', icon: '??' },
                  { v: stats.uniqueWords, l: 'Unique Words', icon: '??' },
                  { v: `${stats.lexicalDiversity}%`, l: 'Lexical Diversity', icon: '??' },
                  { v: stats.polySyllables, l: 'Complex Words', icon: '??' },
                ].map((s, i) => (
                  <div key={i} style={cardStyle}>
                    <div style={{ fontSize: '1.1rem', marginBottom: 2 }}>{s.icon}</div>
                    <div style={valStyle}>{s.v}</div>
                    <div style={labelStyle}>{s.l}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar - Top Words */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {stats.topWords.length > 0 && (
            <div style={{ background: 'var(--surface-alt)', borderRadius: 'var(--radius-lg)', padding: 14 }}>
              <h4 style={{ margin: '0 0 8px', fontSize: '0.85rem', fontWeight: 700 }}>Top Words</h4>
              {stats.topWords.map(([word, count], i) => (
                <div key={word} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3, fontSize: '0.82rem' }}>
                  <span style={{ width: 14, textAlign: 'right', color: 'var(--text-muted)', fontSize: '0.68rem' }}>{i + 1}</span>
                  <span style={{ flex: 1, fontWeight: 500 }}>{word}</span>
                  <div style={{ width: 60, height: 6, background: 'var(--surface)', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ width: `${(count / stats.topWords[0][1]) * 100}%`, height: '100%', background: '#6366f1', borderRadius: 3 }} />
                  </div>
                  <span style={{ width: 20, textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-muted)' }}>{count}</span>
                </div>
              ))}
            </div>
          )}

          {stats.topLetters.length > 0 && (
            <div style={{ background: 'var(--surface-alt)', borderRadius: 'var(--radius-lg)', padding: 14 }}>
              <h4 style={{ margin: '0 0 8px', fontSize: '0.85rem', fontWeight: 700 }}>Letter Frequency</h4>
              {stats.topLetters.slice(0, 10).map(([letter, count]) => (
                <div key={letter} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3, fontSize: '0.82rem' }}>
                  <span style={{ width: 16, fontWeight: 700, fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>{letter}</span>
                  <div style={{ flex: 1, height: 6, background: 'var(--surface)', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ width: `${(count / stats.topLetters[0][1]) * 100}%`, height: '100%', background: '#16a34a', borderRadius: 3 }} />
                  </div>
                  <span style={{ width: 24, textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-muted)' }}>{count}</span>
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
