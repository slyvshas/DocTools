import React, { useState, useRef, useEffect } from 'react';
import ToolPage from '../components/ToolPage';

const TextToSpeech = () => {
  const [text, setText] = useState('');
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState('');
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [volume, setVolume] = useState(1);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const utteranceRef = useRef(null);

  useEffect(() => {
    const loadVoices = () => {
      const v = window.speechSynthesis.getVoices();
      setVoices(v);
      if (v.length && !selectedVoice) {
        const def = v.find(voice => voice.default) || v[0];
        setSelectedVoice(def.name);
      }
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => { window.speechSynthesis.cancel(); };
  }, []);

  const speak = () => {
    if (!text.trim()) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = voices.find(v => v.name === selectedVoice);
    if (voice) utterance.voice = voice;
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = volume;

    utterance.onstart = () => { setSpeaking(true); setPaused(false); };
    utterance.onend = () => { setSpeaking(false); setPaused(false); setProgress(100); };
    utterance.onpause = () => setPaused(true);
    utterance.onresume = () => setPaused(false);
    utterance.onboundary = (e) => {
      if (text.length > 0) setProgress(Math.round((e.charIndex / text.length) * 100));
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const pause = () => window.speechSynthesis.pause();
  const resume = () => window.speechSynthesis.resume();
  const stop = () => { window.speechSynthesis.cancel(); setSpeaking(false); setPaused(false); setProgress(0); };

  const presets = [
    { label: '🐢 Slow', rate: 0.5, pitch: 1 },
    { label: '🗣️ Normal', rate: 1, pitch: 1 },
    { label: '🐇 Fast', rate: 1.5, pitch: 1 },
    { label: '⚡ Very Fast', rate: 2, pitch: 1 },
    { label: '🤖 Robot', rate: 0.8, pitch: 0.1 },
    { label: '🎵 High Pitch', rate: 1, pitch: 2 },
  ];

  const voicesByLang = voices.reduce((acc, v) => {
    const lang = v.lang.split('-')[0].toUpperCase();
    acc[lang] = acc[lang] || [];
    acc[lang].push(v);
    return acc;
  }, {});

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const estDuration = wordCount > 0 ? Math.ceil(wordCount / (150 * rate) * 60) : 0;

  return (
    <ToolPage title="Text to Speech" description="Convert text to natural speech using your browser's built-in voices. Supports 50+ languages." icon="🔊" color="#0891b2">
      <div className="pro-panel">
        <div className="pro-panel-header">
          <h3>Text Input</h3>
          <span className="pro-panel-count">{wordCount} words · {text.length} chars · ~{estDuration}s</span>
        </div>
        <div style={{ padding: '12px 20px' }}>
          <textarea value={text} onChange={e => setText(e.target.value)} className="code-textarea" rows={6} placeholder="Type or paste text here... Supports multiple languages." style={{ fontFamily: 'var(--font-body)', lineHeight: 1.6, width: '100%', boxSizing: 'border-box' }} />
        </div>
      </div>

      <div className="pro-panel" style={{ marginTop: 12 }}>
        <div className="pro-panel-header"><h3>Voice Presets</h3></div>
        <div style={{ padding: '10px 20px', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {presets.map(p => (
            <button key={p.label} className={`pro-seg-btn ${rate === p.rate && pitch === p.pitch ? 'active' : ''}`} onClick={() => { setRate(p.rate); setPitch(p.pitch); }} style={{ padding: '5px 12px', fontSize: '0.82rem' }}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="pro-panel" style={{ marginTop: 12 }}>
        <div className="pro-panel-header"><h3>Settings</h3></div>
        <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <div className="pro-toolbar-label" style={{ marginBottom: 6 }}>Voice</div>
            <select value={selectedVoice} onChange={e => setSelectedVoice(e.target.value)} className="calc-num-input">
              {Object.entries(voicesByLang).map(([lang, list]) => (
                <optgroup key={lang} label={lang}>
                  {list.map(v => <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>)}
                </optgroup>
              ))}
            </select>
          </div>
          <div className="pw-slider-section">
            <div className="pw-slider-header"><span className="pw-slider-label">Speed</span><span className="pw-slider-value">{rate}x</span></div>
            <input type="range" className="pw-range" min="0.1" max="3" step="0.1" value={rate} onChange={e => setRate(parseFloat(e.target.value))} />
          </div>
          <div className="pw-slider-section">
            <div className="pw-slider-header"><span className="pw-slider-label">Pitch</span><span className="pw-slider-value">{pitch}</span></div>
            <input type="range" className="pw-range" min="0" max="2" step="0.1" value={pitch} onChange={e => setPitch(parseFloat(e.target.value))} />
          </div>
          <div className="pw-slider-section">
            <div className="pw-slider-header"><span className="pw-slider-label">Volume</span><span className="pw-slider-value">{Math.round(volume * 100)}%</span></div>
            <input type="range" className="pw-range" min="0" max="1" step="0.1" value={volume} onChange={e => setVolume(parseFloat(e.target.value))} />
          </div>
        </div>
      </div>

      {speaking && (
        <div className="pro-progress" style={{ marginTop: 12 }}><div className="pro-progress-bar" style={{ width: `${progress}%` }} /></div>
      )}

      <div className="pro-panel" style={{ marginTop: 12 }}>
        <div className="pro-panel-footer" style={{ justifyContent: 'flex-start', gap: 8 }}>
          {!speaking ? (
            <button className="btn btn-primary" onClick={speak} disabled={!text.trim()}>▶ Play</button>
          ) : (
            <>
              {paused ? (
                <button className="btn btn-primary" onClick={resume}>▶ Resume</button>
              ) : (
                <button className="btn-outline" onClick={pause}>⏸ Pause</button>
              )}
              <button className="btn-outline" onClick={stop}>⏹ Stop</button>
            </>
          )}
        </div>
      </div>

      <div className="pro-stats-row" style={{ marginTop: 12 }}>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">🎙️</span><div><span className="pro-stat-val">{voices.length}</span><span className="pro-stat-key">Voices</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">🌐</span><div><span className="pro-stat-val">{Object.keys(voicesByLang).length}</span><span className="pro-stat-key">Languages</span></div></div>
      </div>
    </ToolPage>
  );
};

export default TextToSpeech;
