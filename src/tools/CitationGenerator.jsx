import React, { useState } from 'react';
import ToolPage from '../components/ToolPage';

const STYLES = {
  apa7: { label: 'APA 7th', color: '#2563eb' },
  mla9: { label: 'MLA 9th', color: '#16a34a' },
  chicago: { label: 'Chicago 17th', color: '#dc2626' },
  harvard: { label: 'Harvard', color: '#7c3aed' },
  ieee: { label: 'IEEE', color: '#0891b2' },
};

const TYPES = [
  { id: 'book', label: '📚 Book', fields: ['authors', 'title', 'publisher', 'year', 'edition', 'city'] },
  { id: 'journal', label: '📄 Journal Article', fields: ['authors', 'title', 'journal', 'year', 'volume', 'issue', 'pages', 'doi'] },
  { id: 'website', label: '🌐 Website', fields: ['authors', 'title', 'siteName', 'year', 'url', 'accessDate'] },
  { id: 'conference', label: '🎤 Conference Paper', fields: ['authors', 'title', 'conference', 'year', 'pages', 'city', 'doi'] },
];

const fieldLabels = {
  authors: 'Author(s)', title: 'Title', publisher: 'Publisher', year: 'Year', edition: 'Edition',
  city: 'City', journal: 'Journal Name', volume: 'Volume', issue: 'Issue', pages: 'Pages',
  doi: 'DOI', siteName: 'Website Name', url: 'URL', accessDate: 'Access Date', conference: 'Conference Name',
};

const CitationGenerator = () => {
  const [style, setStyle] = useState('apa7');
  const [type, setType] = useState('book');
  const [fields, setFields] = useState({});
  const [citations, setCitations] = useState([]);
  const [copied, setCopied] = useState(null);

  const update = (key, val) => setFields({ ...fields, [key]: val });
  const f = (key) => fields[key] || '';

  const formatAuthorsAPA = (authors) => {
    if (!authors) return '';
    const list = authors.split(',').map(a => a.trim());
    if (list.length === 1) return list[0];
    if (list.length === 2) return `${list[0]}, & ${list[1]}`;
    return `${list.slice(0, -1).join(', ')}, & ${list[list.length - 1]}`;
  };

  const generate = () => {
    const a = f('authors'), t = f('title'), y = f('year');
    if (!t) return;
    let citation = '';

    if (style === 'apa7') {
      const auth = formatAuthorsAPA(a);
      if (type === 'book') {
        citation = `${auth} (${y}). *${t}*${f('edition') ? ` (${f('edition')} ed.)` : ''}. ${f('publisher')}.`;
      } else if (type === 'journal') {
        citation = `${auth} (${y}). ${t}. *${f('journal')}*, *${f('volume')}*${f('issue') ? `(${f('issue')})` : ''}, ${f('pages')}.${f('doi') ? ` https://doi.org/${f('doi')}` : ''}`;
      } else if (type === 'website') {
        citation = `${auth} (${y}). ${t}. ${f('siteName')}. ${f('url')}`;
      } else {
        citation = `${auth} (${y}). ${t}. In *${f('conference')}* (pp. ${f('pages')}). ${f('city')}.`;
      }
    } else if (style === 'mla9') {
      if (type === 'book') {
        citation = `${a}. *${t}*. ${f('publisher')}, ${y}.`;
      } else if (type === 'journal') {
        citation = `${a}. "${t}." *${f('journal')}*, vol. ${f('volume')}, no. ${f('issue')}, ${y}, pp. ${f('pages')}.`;
      } else if (type === 'website') {
        citation = `${a}. "${t}." *${f('siteName')}*, ${y}, ${f('url')}. Accessed ${f('accessDate')}.`;
      } else {
        citation = `${a}. "${t}." *${f('conference')}*, ${y}, pp. ${f('pages')}.`;
      }
    } else if (style === 'chicago') {
      if (type === 'book') {
        citation = `${a}. *${t}*. ${f('city')}: ${f('publisher')}, ${y}.`;
      } else if (type === 'journal') {
        citation = `${a}. "${t}." *${f('journal')}* ${f('volume')}, no. ${f('issue')} (${y}): ${f('pages')}.`;
      } else if (type === 'website') {
        citation = `${a}. "${t}." ${f('siteName')}. ${y}. ${f('url')}.`;
      } else {
        citation = `${a}. "${t}." Paper presented at ${f('conference')}, ${f('city')}, ${y}.`;
      }
    } else if (style === 'harvard') {
      if (type === 'book') {
        citation = `${a} (${y}) *${t}*. ${f('city')}: ${f('publisher')}.`;
      } else if (type === 'journal') {
        citation = `${a} (${y}) '${t}', *${f('journal')}*, ${f('volume')}(${f('issue')}), pp. ${f('pages')}.`;
      } else if (type === 'website') {
        citation = `${a} (${y}) *${t}*. Available at: ${f('url')} (Accessed: ${f('accessDate')}).`;
      } else {
        citation = `${a} (${y}) '${t}', *${f('conference')}*, ${f('city')}, pp. ${f('pages')}.`;
      }
    } else if (style === 'ieee') {
      const num = citations.length + 1;
      if (type === 'book') {
        citation = `[${num}] ${a}, *${t}*. ${f('city')}: ${f('publisher')}, ${y}.`;
      } else if (type === 'journal') {
        citation = `[${num}] ${a}, "${t}," *${f('journal')}*, vol. ${f('volume')}, no. ${f('issue')}, pp. ${f('pages')}, ${y}.`;
      } else if (type === 'website') {
        citation = `[${num}] ${a}, "${t}," ${f('siteName')}. [Online]. Available: ${f('url')}. [Accessed: ${f('accessDate')}].`;
      } else {
        citation = `[${num}] ${a}, "${t}," in *${f('conference')}*, ${f('city')}, ${y}, pp. ${f('pages')}.`;
      }
    }

    setCitations([...citations, { text: citation, style: STYLES[style].label, type: TYPES.find(tt => tt.id === type).label }]);
    setFields({});
  };

  const copyOne = (i) => {
    const plain = citations[i].text.replace(/\*/g, '');
    navigator.clipboard.writeText(plain);
    setCopied(i); setTimeout(() => setCopied(null), 2000);
  };

  const copyAll = () => {
    const all = citations.map(c => c.text.replace(/\*/g, '')).join('\n\n');
    navigator.clipboard.writeText(all);
    setCopied('all'); setTimeout(() => setCopied(null), 2000);
  };

  const currentType = TYPES.find(tt => tt.id === type);

  return (
    <ToolPage title="Citation Generator" description="Generate citations in APA, MLA, Chicago, Harvard, and IEEE formats for books, journals, websites, and more." icon="📝" color="#7c3aed">
      <div className="tool-workspace">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
          {Object.entries(STYLES).map(([key, s]) => (
            <button key={key} className={`pro-seg-btn ${style === key ? 'active' : ''}`} onClick={() => setStyle(key)}>
              {s.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: '1rem' }}>
          {TYPES.map(t => (
            <button key={t.id} className={`pro-seg-btn ${type === t.id ? 'active' : ''}`} onClick={() => setType(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="seo-form">
          <div className="calc-field-row" style={{ flexWrap: 'wrap' }}>
            {currentType.fields.map(fld => (
              <div key={fld} className="calc-field" style={{ minWidth: '200px', flex: fld === 'authors' || fld === 'title' || fld === 'url' ? '1 1 100%' : '1 1 45%' }}>
                <label>{fieldLabels[fld]}</label>
                <input type={fld === 'url' ? 'url' : fld === 'accessDate' ? 'date' : 'text'} value={f(fld)} onChange={e => update(fld, e.target.value)} className="calc-num-input" placeholder={fld === 'authors' ? 'Last, F.M. (comma separated for multiple)' : ''} />
              </div>
            ))}
          </div>
          <button className="btn btn-primary" onClick={generate} disabled={!f('title')}>📝 Generate Citation</button>
        </div>

        {citations.length > 0 && (
          <div className="pro-panel" style={{ marginTop: '1.5rem' }}>
            <div className="pro-panel-header">
              <h3>📋 Citations ({citations.length})</h3>
              <div className="pro-panel-actions">
                <button className="btn btn-primary btn-sm" onClick={copyAll}>{copied === 'all' ? '✅ Copied!' : '📋 Copy All'}</button>
                <button className="btn-outline btn-sm" onClick={() => setCitations([])}>🗑️ Clear</button>
              </div>
            </div>
            <div className="pro-file-list">
            {citations.map((c, i) => (
              <div key={i} className="citation-card">
                <div className="citation-badges">
                  <span className="citation-badge" style={{ background: Object.values(STYLES).find(s => s.label === c.style)?.color || '#666' }}>{c.style}</span>
                  <span className="citation-badge-type">{c.type}</span>
                </div>
                <div className="citation-text" dangerouslySetInnerHTML={{ __html: c.text.replace(/\*([^*]+)\*/g, '<em>$1</em>') }} />
                <button className="btn-outline btn-sm" style={{ marginTop: '0.5rem' }} onClick={() => copyOne(i)}>
                  {copied === i ? '✅' : '📋'} Copy
                </button>
              </div>
            ))}
            </div>
          </div>
        )}
      </div>
    </ToolPage>
  );
};

export default CitationGenerator;
