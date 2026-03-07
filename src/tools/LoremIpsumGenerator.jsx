import React, { useState, useMemo, useCallback } from 'react';
import ToolPage from '../components/ToolPage';

/* ---------------------------------------------------------------
   PROFESSIONAL LOREM IPSUM & PLACEHOLDER TEXT GENERATOR
   Multiple styles, HTML output, formats, live preview
   --------------------------------------------------------------- */

const LOREM_WORDS = [
  'lorem','ipsum','dolor','sit','amet','consectetur','adipiscing','elit','sed','do',
  'eiusmod','tempor','incididunt','ut','labore','et','dolore','magna','aliqua','enim',
  'ad','minim','veniam','quis','nostrud','exercitation','ullamco','laboris','nisi',
  'aliquip','ex','ea','commodo','consequat','duis','aute','irure','in','reprehenderit',
  'voluptate','velit','esse','cillum','fugiat','nulla','pariatur','excepteur','sint',
  'occaecat','cupidatat','non','proident','sunt','culpa','qui','officia','deserunt',
  'mollit','anim','id','est','laborum','porta','nibh','venenatis','cras','fermentum',
  'odio','eu','feugiat','pretium','vulputate','sapien','nec','sagittis','aliquam',
  'malesuada','bibendum','arcu','vitae','elementum','curabitur','turpis','massa',
  'tincidunt','dui','blandit','volutpat','maecenas','pharetra','convallis','posuere',
  'morbi','leo','urna','molestie','at','proin','gravida','hendrerit','lectus','a',
  'dapibus','eget','aliquet','auctor','neque','ornare','pellentesque','risus','felis',
  'tristique','purus','semper','egestas','fringilla','donec','scelerisque','varius',
];

const HIPSTER_WORDS = [
  'artisan','sustainable','craft','organic','vegan','gluten-free','kombucha','vinyl','aesthetic',
  'minimalist','curated','bespoke','handcrafted','locally-sourced','fair-trade','cold-brew',
  'avocado','quinoa','kale','freegan','normcore','taxidermy','brunch','selfie','fixie',
  'portland','brooklyn','austin','bushwick','williamsburg','shoreditch','typewriter','polaroid',
  'dreamcatcher','thundercats','kitsch','retro','8-bit','chillwave','synth','lo-fi','vaporwave',
  'microdosing','gastropub','heirloom','pork-belly','street-art','flannel','denim','raw',
];

const TECH_WORDS = [
  'cloud','API','microservice','container','serverless','kubernetes','docker','scalable',
  'blockchain','machine-learning','deep-learning','neural-network','algorithm','pipeline',
  'deployment','agile','sprint','kanban','DevOps','CI/CD','infrastructure','frontend',
  'backend','fullstack','responsive','reactive','component','module','framework','library',
  'async','callback','promise','middleware','endpoint','webhook','GraphQL','REST','payload',
  'schema','migration','index','query','cache','cluster','node','instance','volume','proxy',
];

const PIRATE_WORDS = [
  'ahoy','matey','avast','ye','scallywag','landlubber','plunder','treasure','doubloons',
  'buccaneer','corsair','galleon','jolly-roger','cutlass','rum','grog','crow-nest','port',
  'starboard','anchor','cannon','plank','kraken','davy-jones','booty','sail','compass',
  'parrot','pegleg','hook','island','shipwreck','mutiny','marooned','yo-ho-ho','arrr',
  'shiver-me-timbers','blimey','barnacle','swashbuckler','captain','first-mate','deck',
];

const STYLES = [
  { id: 'lorem', label: '?? Classic Latin', words: LOREM_WORDS },
  { id: 'hipster', label: '?? Hipster', words: HIPSTER_WORDS },
  { id: 'tech', label: '?? Tech/Dev', words: TECH_WORDS },
  { id: 'pirate', label: '????? Pirate', words: PIRATE_WORDS },
];

const capitalize = s => s.charAt(0).toUpperCase() + s.slice(1);
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

const genSentence = (words, min = 6, max = 14) => {
  const len = randInt(min, max);
  const w = Array.from({ length: len }, () => pick(words));
  w[0] = capitalize(w[0]);
  return w.join(' ') + '.';
};

const genParagraph = (words, min = 3, max = 7) => Array.from({ length: randInt(min, max) }, () => genSentence(words)).join(' ');

const LoremIpsumGenerator = () => {
  const [count, setCount] = useState(3);
  const [type, setType] = useState('paragraphs');
  const [style, setStyle] = useState('lorem');
  const [startClassic, setStartClassic] = useState(true);
  const [output, setOutput] = useState('');
  const [htmlWrap, setHtmlWrap] = useState(false);
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState('generate');

  const words = useMemo(() => STYLES.find(s => s.id === style)?.words || LOREM_WORDS, [style]);

  const generate = useCallback(() => {
    let result = '';
    const prefix = startClassic ? 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. ' : '';
    if (type === 'paragraphs') {
      const paras = Array.from({ length: count }, () => genParagraph(words));
      if (prefix) paras[0] = prefix + paras[0];
      result = htmlWrap ? paras.map(p => `<p>${p}</p>`).join('\n\n') : paras.join('\n\n');
    } else if (type === 'sentences') {
      const sents = Array.from({ length: count }, () => genSentence(words));
      if (prefix) sents[0] = prefix.trim();
      result = sents.join(' ');
    } else if (type === 'words') {
      const w = Array.from({ length: count }, () => pick(words));
      if (startClassic && w.length >= 2) { w[0] = 'lorem'; w[1] = 'ipsum'; }
      result = w.join(' ');
    } else if (type === 'list') {
      const items = Array.from({ length: count }, () => genSentence(words, 4, 10));
      if (prefix) items[0] = prefix.trim();
      result = htmlWrap ? '<ul>\n' + items.map(i => `  <li>${i}</li>`).join('\n') + '\n</ul>' : items.map((item, i) => `${i + 1}. ${item}`).join('\n');
    } else if (type === 'headings') {
      const headings = Array.from({ length: count }, () => {
        const hw = Array.from({ length: randInt(2, 5) }, () => capitalize(pick(words)));
        return hw.join(' ');
      });
      result = htmlWrap ? headings.map((h, i) => `<h${(i % 3) + 1}>${h}</h${(i % 3) + 1}>`).join('\n') : headings.join('\n');
    }
    setOutput(result);
  }, [count, type, words, startClassic, htmlWrap]);

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  const stats = useMemo(() => {
    if (!output) return null;
    const text = output.replace(/<[^>]*>/g, '');
    return {
      chars: text.length, words: text.split(/\s+/).filter(Boolean).length,
      lines: output.split('\n').length, paragraphs: output.split(/\n\n+/).filter(Boolean).length,
      bytes: new TextEncoder().encode(output).length,
    };
  }, [output]);

  const tabs = [
    { id: 'generate', label: 'Generate', icon: '??' },
    { id: 'preview', label: 'Preview', icon: '???' },
  ];

  return (
    <ToolPage title="Lorem Ipsum Generator Pro" description="Generate placeholder text in multiple styles: Classic Latin, Hipster, Tech, Pirate — with HTML output and live preview." icon="??" color="#8b5cf6">
      <div className="tool-workspace">
        <div className="pro-toolbar" style={{ marginBottom: 8 }}>
          <div className="pro-toolbar-left" style={{ gap: 4 }}>
            {tabs.map(t => <button key={t.id} className={`pro-seg-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)} style={{ fontSize: '0.82rem' }}>{t.icon} {t.label}</button>)}
          </div>
          <div className="pro-toolbar-right" style={{ gap: 6 }}>
            {output && <button className="btn-outline btn-sm" onClick={copy}>{copied ? '? Copied!' : '?? Copy'}</button>}
            <button className="btn-outline btn-sm" onClick={() => setOutput('')}>???</button>
          </div>
        </div>

        {tab === 'generate' && (<>
          <div className="pro-panel">
            <div className="pro-panel-header"><h3>?? Settings</h3></div>
            <div style={{ padding: 16 }}>
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontWeight: 600, fontSize: '0.82rem', marginBottom: 6 }}>Text Style</div>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {STYLES.map(s => <button key={s.id} className={`pro-seg-btn ${style === s.id ? 'active' : ''}`} onClick={() => setStyle(s.id)} style={{ fontSize: '0.82rem' }}>{s.label}</button>)}
                </div>
              </div>
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontWeight: 600, fontSize: '0.82rem', marginBottom: 6 }}>Type</div>
                <div className="pro-btn-group">
                  {[['paragraphs','?? Paragraphs'],['sentences','?? Sentences'],['words','?? Words'],['list','?? List'],['headings','?? Headings']].map(([v,l]) => (
                    <button key={v} className={`pro-seg-btn ${type === v ? 'active' : ''}`} onClick={() => setType(v)}>{l}</button>
                  ))}
                </div>
              </div>
              <div className="pw-slider-section" style={{ marginBottom: 12 }}>
                <div className="pw-slider-header"><span className="pw-slider-label">Count</span><span className="pw-slider-value">{count}</span></div>
                <input type="range" className="pw-range" min="1" max={type === 'words' ? 500 : 30} value={count} onChange={e => setCount(+e.target.value)} />
                <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
                  {(type === 'words' ? [10, 25, 50, 100, 200, 500] : [1, 3, 5, 10, 15, 20]).map(v => (
                    <button key={v} className={`pro-seg-btn ${count === v ? 'active' : ''}`} onClick={() => setCount(v)} style={{ fontSize: '0.72rem', padding: '2px 6px' }}>{v}</button>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.82rem', cursor: 'pointer' }}>
                  <input type="checkbox" checked={startClassic} onChange={e => setStartClassic(e.target.checked)} /> Start with "Lorem ipsum..."
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.82rem', cursor: 'pointer' }}>
                  <input type="checkbox" checked={htmlWrap} onChange={e => setHtmlWrap(e.target.checked)} /> HTML tags
                </label>
              </div>
            </div>
            <div className="pro-panel-footer">
              <button className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={generate}>?? Generate Text</button>
            </div>
          </div>

          {output && (
            <div className="pro-panel" style={{ marginTop: 8 }}>
              <div className="pro-panel-header"><h3>?? Output</h3></div>
              <textarea value={output} readOnly className="code-textarea mono" style={{ minHeight: 250, width: '100%', border: 'none', borderRadius: 0 }} />
            </div>
          )}
        </>)}

        {tab === 'preview' && output && (
          <div className="pro-panel">
            <div className="pro-panel-header"><h3>??? Rendered Preview</h3></div>
            <div style={{ padding: 20, lineHeight: 1.8, fontSize: '0.95rem' }}>
              {htmlWrap ? <div dangerouslySetInnerHTML={{ __html: output }} /> : output.split('\n\n').map((p, i) => <p key={i} style={{ marginBottom: 12 }}>{p}</p>)}
            </div>
          </div>
        )}

        {stats && (
          <div className="pro-stats-row" style={{ marginTop: 8 }}>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.words.toLocaleString()}</span><span className="pro-stat-key">Words</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.chars.toLocaleString()}</span><span className="pro-stat-key">Characters</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.paragraphs}</span><span className="pro-stat-key">Paragraphs</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.lines}</span><span className="pro-stat-key">Lines</span></div></div>
            <div className="pro-stat-chip"><span className="pro-stat-emoji">??</span><div><span className="pro-stat-val">{stats.bytes.toLocaleString()}</span><span className="pro-stat-key">Bytes</span></div></div>
          </div>
        )}
      </div>
    </ToolPage>
  );
};

export default LoremIpsumGenerator;
