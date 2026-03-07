import React, { useState, useRef, useCallback, useEffect } from 'react';
import ToolPage from '../components/ToolPage';

const MORSE_MAP = {
  'A':'.-','B':'-...','C':'-.-.','D':'-..','E':'.','F':'..-.','G':'--.','H':'....','I':'..','J':'.---',
  'K':'-.-','L':'.-..','M':'--','N':'-.','O':'---','P':'.--.','Q':'--.-','R':'.-.','S':'...','T':'-',
  'U':'..-','V':'...-','W':'.--','X':'-..-','Y':'-.--','Z':'--..','0':'-----','1':'.----','2':'..---',
  '3':'...--','4':'....-','5':'.....','6':'-....','7':'--...','8':'---..','9':'----.', '.':'.-.-.-',
  ',':'--..--','?':'..--..','!':'-.-.--','\'':'.----.','\"':'.-..-.','(':'-.--.',')':'-.--.-',
  '&':'.-...',':':'---...',';':'-.-.-.','=':'-...-','+':'.-.-.','-':'-....-','/':'-..-.','@':'.--.-.',
  ' ':' / '
};
const REVERSE_MAP = Object.fromEntries(Object.entries(MORSE_MAP).map(([k,v])=>[v.trim(),k]));

const PROSIGNS = {'AR':'.-.-.','AS':'.-...','BK':'-...-.-','BT':'-...-','CL':'-.-..-..','CT':'-.-.-','DO':'-..---','HH':'........','KN':'-.--.','NJ':'-..---','SK':'...-.-','SN':'...-.','SOS':'...---...'};

const NATO = {'A':'Alfa','B':'Bravo','C':'Charlie','D':'Delta','E':'Echo','F':'Foxtrot','G':'Golf','H':'Hotel','I':'India','J':'Juliet','K':'Kilo','L':'Lima','M':'Mike','N':'November','O':'Oscar','P':'Papa','Q':'Quebec','R':'Romeo','S':'Sierra','T':'Tango','U':'Uniform','V':'Victor','W':'Whiskey','X':'X-ray','Y':'Yankee','Z':'Zulu','0':'Zero','1':'One','2':'Two','3':'Three','4':'Four','5':'Five','6':'Six','7':'Seven','8':'Eight','9':'Niner'};

const textToMorse = (text) => text.toUpperCase().split('').map(c => MORSE_MAP[c] || '').join(' ').replace(/  \/ {2}/g, ' / ');
const morseToText = (morse) => morse.split(' / ').map(word => word.split(' ').map(c => REVERSE_MAP[c] || '').join('')).join(' ');

const MorseCodeTranslator = () => {
  const [tab, setTab] = useState('translate');
  const [text, setText] = useState('');
  const [morse, setMorse] = useState('');
  const [direction, setDirection] = useState('text-to-morse');
  const [speed, setSpeed] = useState(15);
  const [freq, setFreq] = useState(700);
  const [playing, setPlaying] = useState(false);
  const [flashMode, setFlashMode] = useState(false);
  const [flashOn, setFlashOn] = useState(false);
  const [quizChar, setQuizChar] = useState('');
  const [quizInput, setQuizInput] = useState('');
  const [quizResult, setQuizResult] = useState(null);
  const [quizScore, setQuizScore] = useState({correct:0,total:0});
  const [quizMode, setQuizMode] = useState('text-to-morse');
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState(() => { try { return JSON.parse(localStorage.getItem('morseHist'))||[]; } catch { return []; }});
  const audioCtxRef = useRef(null);
  const stopRef = useRef(false);

  const cardStyle = { background: 'var(--bg-card)', borderRadius: 12, border: '1px solid var(--border)', padding: 20, marginBottom: 16 };
  const cardHeader = { margin: '0 0 12px', fontSize: '1rem', fontWeight: 600 };
  const tabs = ['translate','visual','quiz','reference','history'];

  const handleConvert = () => {
    if (direction === 'text-to-morse') {
      const m = textToMorse(text);
      setMorse(m);
      saveHistory(text, m);
    } else {
      const t = morseToText(morse);
      setText(t);
      saveHistory(t, morse);
    }
  };

  const saveHistory = (t, m) => {
    const h = [{ text: t, morse: m, time: Date.now() }, ...history].slice(0, 30);
    setHistory(h);
    localStorage.setItem('morseHist', JSON.stringify(h));
  };

  const playMorse = useCallback(async (morseStr) => {
    if (!morseStr) return;
    stopRef.current = false;
    setPlaying(true);
    const ctx = audioCtxRef.current || new (window.AudioContext || window.webkitAudioContext)();
    audioCtxRef.current = ctx;
    const dotLen = 1.2 / speed;
    for (const ch of morseStr) {
      if (stopRef.current) break;
      if (ch === '.') {
        const osc = ctx.createOscillator(); const gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        osc.frequency.value = freq; osc.type = 'sine';
        osc.start(); if (flashMode) setFlashOn(true);
        await new Promise(r => setTimeout(r, dotLen * 1000));
        osc.stop(); if (flashMode) setFlashOn(false);
        await new Promise(r => setTimeout(r, dotLen * 1000));
      } else if (ch === '-') {
        const osc = ctx.createOscillator(); const gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        osc.frequency.value = freq; osc.type = 'sine';
        osc.start(); if (flashMode) setFlashOn(true);
        await new Promise(r => setTimeout(r, dotLen * 3 * 1000));
        osc.stop(); if (flashMode) setFlashOn(false);
        await new Promise(r => setTimeout(r, dotLen * 1000));
      } else if (ch === ' ') {
        await new Promise(r => setTimeout(r, dotLen * 3 * 1000));
      } else if (ch === '/') {
        await new Promise(r => setTimeout(r, dotLen * 7 * 1000));
      }
    }
    setPlaying(false);
    setFlashOn(false);
  }, [speed, freq, flashMode]);

  const stopPlay = () => { stopRef.current = true; setPlaying(false); setFlashOn(false); };

  const genQuiz = () => {
    const chars = Object.keys(MORSE_MAP).filter(c => c !== ' ');
    setQuizChar(chars[Math.floor(Math.random() * chars.length)]);
    setQuizInput('');
    setQuizResult(null);
  };

  const checkQuiz = () => {
    let correct = false;
    if (quizMode === 'text-to-morse') {
      correct = quizInput.trim() === MORSE_MAP[quizChar];
    } else {
      correct = quizInput.trim().toUpperCase() === quizChar;
    }
    setQuizResult(correct);
    setQuizScore(s => ({ correct: s.correct + (correct ? 1 : 0), total: s.total + 1 }));
  };

  useEffect(() => { genQuiz(); }, []);

  const copy = (t) => { navigator.clipboard.writeText(t); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  return (
    <ToolPage title="Morse Code Translator" description="Translate text to Morse code and back with audio, visual flash, practice quiz, NATO phonetics, and prosigns reference." icon="??" color="#ea580c">
      <div className="pro-toolbar" style={{ marginBottom: 16 }}>
        <div className="pro-btn-group">
          {tabs.map(t => <button key={t} className={`pro-seg-btn ${tab===t?'active':''}`} onClick={() => setTab(t)}>{t === 'translate' ? '??' : t === 'visual' ? '??' : t === 'quiz' ? '??' : t === 'reference' ? '??' : '??'} {t[0].toUpperCase() + t.slice(1)}</button>)}
        </div>
      </div>

      {tab === 'translate' && (
        <>
          <div style={cardStyle}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <div className="pro-btn-group">
                <button className={`pro-seg-btn ${direction==='text-to-morse'?'active':''}`} onClick={() => setDirection('text-to-morse')}>Text ? Morse</button>
                <button className={`pro-seg-btn ${direction==='morse-to-text'?'active':''}`} onClick={() => setDirection('morse-to-text')}>Morse ? Text</button>
              </div>
              <button className="btn btn-primary btn-sm" onClick={handleConvert}>?? Convert</button>
              <button className="btn-outline btn-sm" onClick={() => { setText('SOS THIS IS AN EMERGENCY'); setDirection('text-to-morse'); }}>?? Sample</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: 4, display: 'block' }}>Text</label>
                <textarea value={text} onChange={e => { setText(e.target.value); if (direction === 'text-to-morse') setMorse(textToMorse(e.target.value)); }} placeholder="Enter text..." style={{ width: '100%', minHeight: 120, fontFamily: 'monospace', fontSize: '0.9rem', padding: 12, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', resize: 'vertical' }} />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: 4, display: 'block' }}>Morse Code</label>
                <textarea value={morse} onChange={e => { setMorse(e.target.value); if (direction === 'morse-to-text') setText(morseToText(e.target.value)); }} placeholder="Enter morse (dots and dashes)..." style={{ width: '100%', minHeight: 120, fontFamily: 'monospace', fontSize: '1rem', padding: 12, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', resize: 'vertical', letterSpacing: 2 }} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <button className="btn-outline btn-sm" onClick={() => copy(direction === 'text-to-morse' ? morse : text)}>{copied ? '? Copied' : '?? Copy Result'}</button>
            </div>
          </div>

          <div style={cardStyle}>
            <h3 style={cardHeader}>?? Audio Playback</h3>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Speed (WPM): {speed}</label>
                <input type="range" min="5" max="40" value={speed} onChange={e => setSpeed(+e.target.value)} style={{ width: 120 }} />
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Frequency: {freq}Hz</label>
                <input type="range" min="300" max="1200" step="50" value={freq} onChange={e => setFreq(+e.target.value)} style={{ width: 120 }} />
              </div>
              <label style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
                <input type="checkbox" checked={flashMode} onChange={e => setFlashMode(e.target.checked)} /> ?? Flash
              </label>
              {!playing ? (
                <button className="btn btn-primary btn-sm" onClick={() => playMorse(morse)} disabled={!morse}>?? Play</button>
              ) : (
                <button className="btn btn-sm" style={{ background: '#ef4444', color: 'white' }} onClick={stopPlay}>? Stop</button>
              )}
            </div>
          </div>

          {flashMode && flashOn && (
            <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(255,255,200,0.6)', zIndex: 10000, pointerEvents: 'none', transition: 'opacity 0.05s' }} />
          )}
        </>
      )}

      {tab === 'visual' && (
        <>
          <div style={cardStyle}>
            <h3 style={cardHeader}>?? Visual Morse Display</h3>
            <input value={text} onChange={e => { setText(e.target.value); setMorse(textToMorse(e.target.value)); }} placeholder="Type to see visual morse..." style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', marginBottom: 16, fontSize: '1rem' }} />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
              {text.toUpperCase().split('').filter(c => c !== ' ').map((ch, i) => {
                const m = MORSE_MAP[ch] || '';
                return (
                  <div key={i} style={{ textAlign: 'center', padding: '12px 16px', borderRadius: 10, background: 'var(--bg-secondary)', border: '1px solid var(--border)', minWidth: 60 }}>
                    <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>{ch}</div>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 4, margin: '8px 0' }}>
                      {m.split('').map((s, j) => (
                        <div key={j} style={{ width: s === '.' ? 10 : 28, height: 10, borderRadius: 5, background: s === '.' ? '#f59e0b' : '#ea580c' }} />
                      ))}
                    </div>
                    <div style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: 'var(--text-secondary)', letterSpacing: 2 }}>{m}</div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', marginTop: 4 }}>{NATO[ch] || ''}</div>
                  </div>
                );
              })}
            </div>
          </div>
          {text && (
            <div style={cardStyle}>
              <h3 style={cardHeader}>?? NATO Phonetic</h3>
              <div style={{ fontSize: '1rem', lineHeight: 2, fontFamily: 'monospace' }}>
                {text.toUpperCase().split('').map((c, i) => NATO[c] ? <span key={i} style={{ background: 'var(--bg-secondary)', padding: '4px 8px', borderRadius: 6, margin: '2px 4px', display: 'inline-block', border: '1px solid var(--border)' }}>{NATO[c]}</span> : c === ' ' ? <span key={i}>&nbsp;&nbsp;</span> : null)}
              </div>
            </div>
          )}
        </>
      )}

      {tab === 'quiz' && (
        <div style={cardStyle}>
          <h3 style={cardHeader}>?? Practice Quiz</h3>
          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <div className="pro-btn-group">
              <button className={`pro-seg-btn ${quizMode==='text-to-morse'?'active':''}`} onClick={() => { setQuizMode('text-to-morse'); genQuiz(); }}>Char ? Morse</button>
              <button className={`pro-seg-btn ${quizMode==='morse-to-text'?'active':''}`} onClick={() => { setQuizMode('morse-to-text'); genQuiz(); }}>Morse ? Char</button>
            </div>
          </div>
          <div style={{ textAlign: 'center', padding: 24, background: 'var(--bg-secondary)', borderRadius: 12 }}>
            <div style={{ fontSize: '3rem', fontWeight: 700, marginBottom: 16, fontFamily: 'monospace', letterSpacing: quizMode === 'morse-to-text' ? 6 : 0 }}>
              {quizMode === 'text-to-morse' ? quizChar : MORSE_MAP[quizChar] || ''}
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
              {quizMode === 'text-to-morse' ? 'Type the Morse code for this character' : 'Type the character for this Morse code'}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, alignItems: 'center' }}>
              <input value={quizInput} onChange={e => setQuizInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && checkQuiz()} placeholder={quizMode === 'text-to-morse' ? 'e.g. .-' : 'e.g. A'} style={{ padding: '10px 16px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-card)', color: 'var(--text-primary)', fontFamily: 'monospace', fontSize: '1.2rem', width: 200, textAlign: 'center', letterSpacing: 4 }} />
              <button className="btn btn-primary btn-sm" onClick={checkQuiz}>Check</button>
              <button className="btn-outline btn-sm" onClick={genQuiz}>Skip</button>
              <button className="btn-outline btn-sm" onClick={() => playMorse(MORSE_MAP[quizChar])} disabled={playing}>??</button>
            </div>
            {quizResult !== null && (
              <div style={{ marginTop: 16, padding: 12, borderRadius: 8, background: quizResult ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)', color: quizResult ? '#22c55e' : '#ef4444', fontWeight: 600, fontSize: '1.1rem' }}>
                {quizResult ? '? Correct!' : `? Wrong! Answer: ${quizMode === 'text-to-morse' ? MORSE_MAP[quizChar] : quizChar}`}
              </div>
            )}
          </div>
          <div className="pro-stats-row" style={{ marginTop: 16 }}>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{quizScore.total}</span><span className="pro-stat-key">Attempted</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">?</span><div><span className="pro-stat-val">{quizScore.correct}</span><span className="pro-stat-key">Correct</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{quizScore.total ? Math.round(quizScore.correct/quizScore.total*100) : 0}%</span><span className="pro-stat-key">Accuracy</span></div></div>
          </div>
        </div>
      )}

      {tab === 'reference' && (
        <>
          <div style={cardStyle}>
            <h3 style={cardHeader}>?? Morse Code Reference</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: 8 }}>
              {Object.entries(MORSE_MAP).filter(([k]) => k !== ' ').map(([char, code]) => (
                <div key={char} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 8, background: 'var(--bg-secondary)', border: '1px solid var(--border)', cursor: 'pointer' }} onClick={() => { setText(char); setMorse(code); setTab('translate'); }}>
                  <span style={{ fontWeight: 700, fontSize: '1.1rem', minWidth: 20 }}>{char}</span>
                  <span style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--text-secondary)', letterSpacing: 2 }}>{code}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={cardStyle}>
            <h3 style={cardHeader}>?? Prosigns</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 8 }}>
              {Object.entries(PROSIGNS).map(([name, code]) => (
                <div key={name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', borderRadius: 8, background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                  <span style={{ fontWeight: 600 }}>{name}</span>
                  <span style={{ fontFamily: 'monospace', fontSize: '0.85rem', color: 'var(--text-secondary)', letterSpacing: 2 }}>{code}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={cardStyle}>
            <h3 style={cardHeader}>?? NATO Phonetic Alphabet</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 8 }}>
              {Object.entries(NATO).map(([char, word]) => (
                <div key={char} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', borderRadius: 8, background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                  <span style={{ fontWeight: 700, fontSize: '1rem' }}>{char}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{word}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {tab === 'history' && (
        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 style={cardHeader}>?? History</h3>
            <button className="btn-outline btn-sm" onClick={() => { setHistory([]); localStorage.removeItem('morseHist'); }}>??? Clear</button>
          </div>
          {history.length === 0 ? <p style={{ color: 'var(--text-secondary)' }}>No conversions yet.</p> : history.map((h, i) => (
            <div key={i} style={{ padding: 12, borderRadius: 8, background: 'var(--bg-secondary)', marginBottom: 8, border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{h.text.slice(0, 40)}{h.text.length > 40 ? '...' : ''}</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{new Date(h.time).toLocaleString()}</span>
              </div>
              <div style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--text-secondary)', letterSpacing: 1, wordBreak: 'break-all' }}>{h.morse.slice(0, 80)}{h.morse.length > 80 ? '...' : ''}</div>
            </div>
          ))}
        </div>
      )}
    </ToolPage>
  );
};

export default MorseCodeTranslator;
