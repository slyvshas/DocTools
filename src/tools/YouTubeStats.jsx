import React, { useState, useCallback, useRef } from 'react';
import ToolPage from '../components/ToolPage';

/* ═══════════════════════════════════════════
   Constants
   ═══════════════════════════════════════════ */
const HISTORY_KEY = 'doctoolkit-yt-history';
const RPM = { low: 0.25, mid: 1.0, high: 5.0 };

const INNERTUBE_CTX = {
  client: { clientName: 'WEB', clientVersion: '2.20250101.00.00' },
};

/* ── Helpers ── */
const fmt = (n) => {
  if (n == null) return '—';
  const v = Number(n);
  if (v >= 1e9) return (v / 1e9).toFixed(2) + 'B';
  if (v >= 1e6) return (v / 1e6).toFixed(2) + 'M';
  if (v >= 1e3) return (v / 1e3).toFixed(1) + 'K';
  return v.toLocaleString();
};

const money = (n) => {
  if (n == null) return '—';
  const v = Number(n);
  if (v >= 1e6) return '$' + (v / 1e6).toFixed(2) + 'M';
  if (v >= 1e3) return '$' + (v / 1e3).toFixed(1) + 'K';
  return '$' + v.toFixed(0);
};

/** Parse "16.8M subscribers" or "7.3K videos" → number */
const parseHumanCount = (str) => {
  if (!str) return 0;
  const clean = str.replace(/[^0-9.KMBkmb]/g, '').trim();
  const num = parseFloat(clean);
  if (isNaN(num)) return 0;
  if (/B/i.test(clean)) return Math.round(num * 1e9);
  if (/M/i.test(clean)) return Math.round(num * 1e6);
  if (/K/i.test(clean)) return Math.round(num * 1e3);
  return Math.round(num);
};

/** Parse "5,622,887 views" → number */
const parseViewCount = (str) => {
  if (!str) return 0;
  const m = str.replace(/[^0-9]/g, '');
  return m ? parseInt(m, 10) : 0;
};

/** Parse "13:38" or "1:02:15" → seconds */
const parseDuration = (str) => {
  if (!str) return 0;
  const parts = str.split(':').map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 0;
};

const durStr = (sec) => {
  if (!sec) return '0:00';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return h > 0
    ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    : `${m}:${String(s).padStart(2, '0')}`;
};

/* ── Extract channel identifier from user input ── */
const parseInput = (raw) => {
  const input = raw.trim();
  if (/^UC[\w-]{22}$/.test(input)) return { type: 'id', value: input };
  if (input.startsWith('@')) return { type: 'handle', value: input };

  const patterns = [
    { re: /youtube\.com\/channel\/(UC[\w-]{22})/, type: 'id' },
    { re: /youtube\.com\/(@[\w.-]+)/, type: 'handle' },
    { re: /youtube\.com\/c\/([\w.-]+)/, type: 'name' },
    { re: /youtube\.com\/user\/([\w.-]+)/, type: 'name' },
  ];
  for (const pat of patterns) {
    const m = input.match(pat.re);
    if (m) return { type: pat.type, value: pat.type === 'handle' ? m[1] : m[1] };
  }
  // Treat as handle or name
  return { type: 'handle', value: input.startsWith('@') ? input : '@' + input };
};

/* ── Deep key finder ── */
const deepFind = (obj, key, depth = 0) => {
  if (depth > 20 || !obj) return undefined;
  if (typeof obj !== 'object') return undefined;
  if (Array.isArray(obj)) {
    for (const item of obj) {
      const r = deepFind(item, key, depth + 1);
      if (r !== undefined) return r;
    }
    return undefined;
  }
  if (key in obj) return obj[key];
  for (const k of Object.keys(obj)) {
    const r = deepFind(obj[k], key, depth + 1);
    if (r !== undefined) return r;
  }
  return undefined;
};

/* ═══════════════════════════════════════════
   Component
   ═══════════════════════════════════════════ */
const YouTubeStats = () => {
  const [channelInput, setChannelInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState('');
  const [error, setError] = useState('');
  const [channelData, setChannelData] = useState(null);
  const [recentVideos, setRecentVideos] = useState([]);
  const [topVideos, setTopVideos] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; } catch { return []; }
  });
  const inputRef = useRef(null);

  /* ── InnerTube POST helper ── */
  const ytPost = useCallback(async (endpoint, body) => {
    const res = await fetch(`/api/yt/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ context: INNERTUBE_CTX, ...body }),
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) throw new Error(`YouTube API error (${res.status})`);
    return res.json();
  }, []);

  /* ── Resolve handle / URL → browseId ── */
  const resolveId = useCallback(async (input) => {
    const parsed = parseInput(input);
    if (parsed.type === 'id') return parsed.value;

    // Use resolve_url endpoint to convert handle/URL to browseId
    const url = parsed.type === 'handle'
      ? `https://www.youtube.com/${parsed.value}`
      : `https://www.youtube.com/@${parsed.value}`;

    setPhase('Resolving channel...');
    const data = await ytPost('navigation/resolve_url', { url });

    const browseId =
      data?.endpoint?.browseEndpoint?.browseId ||
      deepFind(data, 'browseId');

    if (!browseId || !browseId.startsWith('UC')) {
      throw new Error(`Channel "${parsed.value}" not found. Try a YouTube URL or channel ID.`);
    }
    return browseId;
  }, [ytPost]);

  /* ── Extract header data from browse response ── */
  const extractHeader = (data) => {
    const meta = data?.metadata?.channelMetadataRenderer || {};
    const pageHeader = deepFind(data, 'pageHeaderViewModel') || {};

    // Title & desc
    const title = meta.title || pageHeader?.title?.dynamicTextViewModel?.text?.content || 'Unknown';
    const description = meta.description || '';
    const externalId = meta.externalId || '';
    const vanityUrl = meta.vanityChannelUrl || '';

    // Avatar
    let avatar = '';
    try {
      const avatarVm = pageHeader?.image?.decoratedAvatarViewModel?.avatar?.avatarViewModel;
      avatar = avatarVm?.image?.sources?.[0]?.url || '';
    } catch {}
    if (!avatar) avatar = meta.avatar?.thumbnails?.[0]?.url || '';

    // Banner
    let banner = '';
    try {
      banner = pageHeader?.banner?.imageBannerViewModel?.image?.sources?.sort((a, b) => (b.width || 0) - (a.width || 0))?.[0]?.url || '';
    } catch {}

    // Subscriber & video count from metadata rows
    let subsText = '', videoCountText = '';
    try {
      const rows = pageHeader?.metadata?.contentMetadataViewModel?.metadataRows || [];
      for (const row of rows) {
        for (const part of (row.metadataParts || [])) {
          const txt = part?.text?.content || '';
          if (/subscriber/i.test(txt)) subsText = txt;
          if (/video/i.test(txt)) videoCountText = txt;
        }
      }
    } catch {}

    const totalSubs = parseHumanCount(subsText);
    const totalVideos = parseHumanCount(videoCountText);

    return { title, description, externalId, vanityUrl, avatar, banner, totalSubs, totalVideos, subsText, videoCountText };
  };

  /* ── Extract videos from Videos tab response ── */
  const extractVideos = (data) => {
    const videos = [];
    const contents = deepFind(data, 'richGridRenderer')?.contents || [];

    for (const item of contents) {
      const vr = item?.richItemRenderer?.content?.videoRenderer;
      if (!vr) continue;

      const viewText = vr.viewCountText?.simpleText || vr.shortViewCountText?.simpleText || '';
      const durationText = vr.lengthText?.simpleText || '';

      videos.push({
        id: vr.videoId,
        title: vr.title?.runs?.[0]?.text || 'Untitled',
        thumbnail: vr.thumbnail?.thumbnails?.sort((a, b) => (b.width || 0) - (a.width || 0))?.[0]?.url || '',
        views: parseViewCount(viewText),
        viewsText: viewText,
        publishedText: vr.publishedTimeText?.simpleText || '',
        durationSec: parseDuration(durationText),
        durationStr: durationText || '0:00',
        url: `https://www.youtube.com/watch?v=${vr.videoId}`,
      });
    }

    // Also try gridVideoRenderer (home tab shelves)
    if (videos.length === 0) {
      const grids = [];
      const findGridVideos = (obj, depth = 0) => {
        if (depth > 15 || !obj) return;
        if (typeof obj !== 'object') return;
        if (Array.isArray(obj)) {
          for (const item of obj) findGridVideos(item, depth + 1);
          return;
        }
        if (obj.gridVideoRenderer) {
          grids.push(obj.gridVideoRenderer);
        }
        if (obj.videoRenderer) {
          grids.push(obj.videoRenderer);
        }
        for (const k of Object.keys(obj)) {
          findGridVideos(obj[k], depth + 1);
        }
      };
      findGridVideos(data);

      for (const vr of grids) {
        const viewText = vr.viewCountText?.simpleText || vr.shortViewCountText?.simpleText || '';
        const durationText = vr.lengthText?.simpleText || '';
        videos.push({
          id: vr.videoId,
          title: vr.title?.runs?.[0]?.text || vr.title?.simpleText || 'Untitled',
          thumbnail: vr.thumbnail?.thumbnails?.sort((a, b) => (b.width || 0) - (a.width || 0))?.[0]?.url || '',
          views: parseViewCount(viewText),
          viewsText: viewText,
          publishedText: vr.publishedTimeText?.simpleText || '',
          durationSec: parseDuration(durationText),
          durationStr: durationText || '0:00',
          url: `https://www.youtube.com/watch?v=${vr.videoId}`,
        });
      }
    }

    // Deduplicate
    const seen = new Set();
    return videos.filter(v => {
      if (seen.has(v.id)) return false;
      seen.add(v.id);
      return true;
    });
  };

  /* ── Main fetch ── */
  const fetchChannel = useCallback(async () => {
    if (!channelInput.trim()) { setError('Enter a channel URL, @handle, or name'); return; }

    setLoading(true);
    setError('');
    setChannelData(null);
    setRecentVideos([]);
    setTopVideos([]);

    try {
      /* 1. Resolve channel ID */
      const channelId = await resolveId(channelInput);

      /* 2. Fetch channel page (header + home tab) */
      setPhase('Fetching channel stats...');
      const browseData = await ytPost('browse', { browseId: channelId });
      const header = extractHeader(browseData);

      if (!header.title || header.title === 'Unknown') {
        throw new Error('Channel not found or empty response.');
      }

      /* 3. Fetch Videos tab */
      setPhase('Loading videos...');
      let videos = [];
      try {
        const videosData = await ytPost('browse', {
          browseId: channelId,
          params: 'EgZ2aWRlb3PyBgQKAjoA', // Videos tab
        });
        videos = extractVideos(videosData);
      } catch {
        // Fallback: extract from home tab
        videos = extractVideos(browseData);
      }

      // If still no videos from Videos tab, try home tab
      if (videos.length === 0) {
        videos = extractVideos(browseData);
      }

      /* 4. Calculate derived stats */
      const totalViews = videos.reduce((s, v) => s + v.views, 0);
      const avgViewsPerVideo = videos.length > 0 ? Math.round(totalViews / videos.length) : 0;

      // Estimate total channel views: avg views/video × total video count
      const estTotalViews = header.totalVideos > 0 ? avgViewsPerVideo * header.totalVideos : totalViews;
      const estViewsPerDay = Math.round(estTotalViews / 365); // rough daily estimate

      const estMonthly = { low: estViewsPerDay * 30 / 1000 * RPM.low, mid: estViewsPerDay * 30 / 1000 * RPM.mid, high: estViewsPerDay * 30 / 1000 * RPM.high };
      const estYearly = { low: estMonthly.low * 12, mid: estMonthly.mid * 12, high: estMonthly.high * 12 };

      const info = {
        id: channelId,
        title: header.title,
        description: header.description,
        thumbnail: header.avatar,
        banner: header.banner,
        totalSubs: header.totalSubs,
        subsText: header.subsText,
        totalVideos: header.totalVideos,
        videoCountText: header.videoCountText,
        hiddenSubs: header.totalSubs === 0 && !header.subsText,
        vanityUrl: header.vanityUrl,
        // Estimated / derived
        estTotalViews: estTotalViews,
        avgViewsPerVideo,
        estViewsPerDay,
        estIncomeMonthly: estMonthly,
        estIncomeYearly: estYearly,
      };

      const sortedByViews = [...videos].sort((a, b) => b.views - a.views);

      setChannelData(info);
      setRecentVideos(videos);
      setTopVideos(sortedByViews.slice(0, 10));
      setActiveTab('overview');

      // Save history
      setHistory(prev => {
        const next = [
          { id: channelId, title: header.title, thumbnail: header.avatar, date: new Date().toISOString() },
          ...prev.filter(h => h.id !== channelId),
        ].slice(0, 10);
        try { localStorage.setItem(HISTORY_KEY, JSON.stringify(next)); } catch {}
        return next;
      });

    } catch (err) {
      setError(err.message || 'Failed to fetch channel data.');
    } finally {
      setLoading(false);
      setPhase('');
    }
  }, [channelInput, resolveId, ytPost]);

  /* ── Computed video analytics ── */
  const va = (() => {
    if (recentVideos.length === 0) return null;
    const vids = recentVideos;
    const n = vids.length;
    const totViews = vids.reduce((s, v) => s + v.views, 0);
    const avgViews = Math.round(totViews / n);
    const avgDur = Math.round(vids.reduce((s, v) => s + v.durationSec, 0) / n);

    return {
      totViews, avgViews, avgDurMin: Math.floor(avgDur / 60), avgDurSec: avgDur % 60, count: n,
    };
  })();

  const handleKey = (e) => { if (e.key === 'Enter') fetchChannel(); };

  /* ═══════════════════════════════════════════
     Render
     ═══════════════════════════════════════════ */
  return (
    <ToolPage title="YouTube Channel Stats" description="Analyze any YouTube channel — subscribers, views, growth, estimated income, top videos & engagement. No API key needed." icon="📺" color="#ff0000">

      {/* ── Top stats ── */}
      {channelData && (
        <div className="pro-stats-row" style={{ marginBottom: 14 }}>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">👥</span><div><span className="pro-stat-val">{channelData.hiddenSubs ? '🔒' : fmt(channelData.totalSubs)}</span><span className="pro-stat-key">Subscribers</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">🎬</span><div><span className="pro-stat-val">{fmt(channelData.totalVideos)}</span><span className="pro-stat-key">Videos</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">👁️</span><div><span className="pro-stat-val">{fmt(channelData.estTotalViews)}</span><span className="pro-stat-key">Est. Views</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">📊</span><div><span className="pro-stat-val">{fmt(channelData.avgViewsPerVideo)}</span><span className="pro-stat-key">Avg/Video</span></div></div>
          <div className="pro-stat-chip"><span className="pro-stat-emoji">💰</span><div><span className="pro-stat-val">{money(channelData.estIncomeMonthly.mid)}/mo</span><span className="pro-stat-key">Est. Income</span></div></div>
        </div>
      )}

      {/* ── Input panel ── */}
      <div className="pro-panel" style={{ marginBottom: 12 }}>
        <div className="pro-panel-header">
          <span>🔍 Channel Lookup</span>
        </div>
        <div style={{ padding: 14 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: '0.9rem', opacity: 0.5 }}>📺</span>
              <input ref={inputRef} type="text" value={channelInput} onChange={e => setChannelInput(e.target.value)} onKeyDown={handleKey}
                placeholder="@mkbhd, MrBeast, channel URL, or channel ID"
                style={{ width: '100%', padding: '11px 12px 11px 38px', borderRadius: 8, border: '2px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '0.88rem', fontFamily: 'inherit', outline: 'none', transition: 'border 0.2s' }}
                onFocus={e => e.target.style.borderColor = '#ff0000'}
                onBlur={e => e.target.style.borderColor = 'var(--border-color)'} />
            </div>
            <button className="btn btn-primary" onClick={fetchChannel} disabled={loading}
              style={{ padding: '0 28px', fontSize: '0.88rem', fontWeight: 700, background: '#ff0000', border: 'none', borderRadius: 8, whiteSpace: 'nowrap', minWidth: 130, opacity: loading ? 0.7 : 1 }}>
              {loading ? '⏳ ' + (phase || 'Loading...') : '🔍 Analyze'}
            </button>
          </div>

          {error && (
            <div style={{ marginTop: 10, padding: '10px 14px', background: '#ef444420', border: '1px solid #ef4444', borderRadius: 8, color: '#ef4444', fontSize: '0.82rem', fontWeight: 600 }}>
              ⚠️ {error}
            </div>
          )}

          {channelData && !error && (
            <div style={{ marginTop: 6, fontSize: '0.68rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
              Direct YouTube data — no API key, no third-party services
            </div>
          )}
        </div>
      </div>

      {/* ── History ── */}
      {!channelData && !loading && history.length > 0 && (
        <div className="pro-panel" style={{ marginBottom: 12 }}>
          <div className="pro-panel-header">
            <span>🕐 Recent Searches</span>
            <button className="btn-outline btn-sm" onClick={() => { setHistory([]); localStorage.removeItem(HISTORY_KEY); }} style={{ fontSize: '0.72rem' }}>Clear</button>
          </div>
          <div style={{ padding: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {history.map(h => (
              <button key={h.id} onClick={() => { setChannelInput(h.id); }}
                style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', background: 'var(--bg-secondary)', border: '2px solid var(--border-color)', borderRadius: 10, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', transition: 'border 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.borderColor = '#ff0000'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-color)'}>
                {h.thumbnail && <img src={h.thumbnail} alt="" style={{ width: 24, height: 24, borderRadius: '50%' }} />}
                {h.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ═══════ Channel Results ═══════ */}
      {channelData && (
        <>
          {/* Header card */}
          <div className="pro-panel" style={{ marginBottom: 12 }}>
            {channelData.banner && (
              <div style={{ width: '100%', height: 120, overflow: 'hidden', borderRadius: '10px 10px 0 0' }}>
                <img src={channelData.banner} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            )}
            <div style={{ padding: 16, display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
              {channelData.thumbnail && <img src={channelData.thumbnail} alt={channelData.title} style={{ width: 88, height: 88, borderRadius: '50%', border: '3px solid #ff0000', flexShrink: 0, marginTop: channelData.banner ? -44 : 0, background: 'var(--bg-primary)' }} />}
              <div style={{ flex: 1, minWidth: 200 }}>
                <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>{channelData.title}</h2>
                {channelData.vanityUrl && (
                  <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: 'var(--text-secondary)', fontFamily: "'JetBrains Mono', monospace" }}>{channelData.vanityUrl.replace('http://www.youtube.com/', '')}</p>
                )}
                <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {channelData.description?.slice(0, 200)}{channelData.description?.length > 200 ? '…' : ''}
                </p>
                <div style={{ display: 'flex', gap: 10, marginTop: 8, flexWrap: 'wrap', fontSize: '0.75rem' }}>
                  <span style={{ padding: '2px 8px', background: 'var(--bg-tertiary)', borderRadius: 6, fontWeight: 600 }}>👥 {channelData.subsText || fmt(channelData.totalSubs)}</span>
                  <span style={{ padding: '2px 8px', background: 'var(--bg-tertiary)', borderRadius: 6, fontWeight: 600 }}>🎬 {channelData.videoCountText || fmt(channelData.totalVideos) + ' videos'}</span>
                </div>
              </div>
              <a href={`https://www.youtube.com/channel/${channelData.id}`} target="_blank" rel="noopener noreferrer"
                className="btn btn-primary" style={{ background: '#ff0000', border: 'none', padding: '8px 18px', borderRadius: 8, fontSize: '0.82rem', fontWeight: 700, textDecoration: 'none', color: '#fff', whiteSpace: 'nowrap' }}>
                ▶️ Visit Channel
              </a>
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 4, marginBottom: 12, flexWrap: 'wrap' }}>
            {[
              { id: 'overview', icon: '📊', label: 'Overview' },
              { id: 'income', icon: '💰', label: 'Income Estimate' },
              { id: 'videos', icon: '🎬', label: `Videos (${recentVideos.length})` },
              { id: 'growth', icon: '📈', label: 'Growth & Engagement' },
              { id: 'raw', icon: '🔢', label: 'Raw Data' },
            ].map(t => (
              <button key={t.id} className={`pro-seg-btn ${activeTab === t.id ? 'active' : ''}`}
                onClick={() => setActiveTab(t.id)} style={{ fontSize: '0.82rem', padding: '6px 14px' }}>
                {t.icon} {t.label}
              </button>
            ))}
          </div>

          {/* ═══ Overview ═══ */}
          {activeTab === 'overview' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
              <StatCard icon="👥" title="Subscribers" color="#ff0000"
                value={channelData.hiddenSubs ? '🔒 Hidden' : fmt(channelData.totalSubs)}
                sub={channelData.subsText || ''}
                extra={channelData.totalVideos > 0 ? `~${fmt(Math.round(channelData.totalSubs / channelData.totalVideos))} subs/video` : ''} />

              <StatCard icon="🎬" title="Videos" color="#10b981"
                value={fmt(channelData.totalVideos)}
                sub={channelData.videoCountText || ''}
                extra={`${recentVideos.length} recent videos loaded`} />

              <StatCard icon="👁️" title="Avg Views/Video" color="#3b82f6"
                value={fmt(channelData.avgViewsPerVideo)}
                sub={`Based on ${recentVideos.length} recent videos`}
                extra={`Est. total: ~${fmt(channelData.estTotalViews)} views`} />

              <StatCard icon="💰" title="Est. Monthly Income" color="#10b981"
                value={`${money(channelData.estIncomeMonthly.low)} — ${money(channelData.estIncomeMonthly.high)}`}
                sub={`avg. ~${money(channelData.estIncomeMonthly.mid)}/mo`}
                extra={`Based on ~${fmt(channelData.estViewsPerDay)} est. views/day × RPM $${RPM.low}–$${RPM.high}`} />

              {va && (
                <StatCard icon="🔥" title="Recent Performance" color="#8b5cf6"
                  value={fmt(va.totViews) + ' views'}
                  sub={`Across ${va.count} recent videos`}
                  extra={`Avg: ${fmt(va.avgViews)} views · ${va.avgDurMin}m ${va.avgDurSec}s avg duration`} />
              )}
            </div>
          )}

          {/* ═══ Income ═══ */}
          {activeTab === 'income' && (
            <div className="pro-panel">
              <div className="pro-panel-header"><span>💰 Estimated Income (Ad Revenue)</span></div>
              <div style={{ padding: 16 }}>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 14, lineHeight: 1.5 }}>
                  ⚠️ Rough estimates based on typical YouTube RPM (Revenue Per 1000 views) of ${RPM.low}–${RPM.high}. Actual earnings vary by niche, country, sponsorships, merch, etc.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
                  {[
                    { period: 'Daily', views: channelData.estViewsPerDay },
                    { period: 'Weekly', views: channelData.estViewsPerDay * 7 },
                    { period: 'Monthly', views: channelData.estViewsPerDay * 30 },
                    { period: 'Yearly', views: channelData.estViewsPerDay * 365 },
                    { period: 'Est. Lifetime', views: channelData.estTotalViews },
                  ].map(row => (
                    <div key={row.period} style={{ padding: 14, background: 'var(--bg-secondary)', borderRadius: 10, textAlign: 'center' }}>
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.5px', marginBottom: 6 }}>{row.period}</div>
                      <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#10b981', lineHeight: 1 }}>
                        {money(row.views / 1000 * RPM.low)} — {money(row.views / 1000 * RPM.high)}
                      </div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, marginTop: 4 }}>avg. {money(row.views / 1000 * RPM.mid)}</div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', marginTop: 4 }}>~{fmt(row.views)} views</div>
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: 16, padding: 12, background: 'var(--bg-tertiary)', borderRadius: 8, fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  <strong>💡 About RPM:</strong><br />
                  • <strong>Low ($0.25):</strong> Entertainment, gaming, vlogs in developing regions<br />
                  • <strong>Mid ($1.00):</strong> Average across most channels worldwide<br />
                  • <strong>High ($5.00):</strong> Finance, tech, insurance, B2B in US/UK/AU<br />
                  • Does NOT include sponsorships, merch, affiliates, or Super Chats
                </div>
              </div>
            </div>
          )}

          {/* ═══ Videos ═══ */}
          {activeTab === 'videos' && (
            <div>
              {recentVideos.length === 0 ? (
                <div className="pro-panel" style={{ padding: 40, textAlign: 'center' }}>
                  <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: 8 }}>🎬</span>
                  <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>No video data available</span>
                </div>
              ) : (
                <>
                  <div className="pro-panel" style={{ marginBottom: 12 }}>
                    <div className="pro-panel-header"><span>🏆 Top {topVideos.length} Videos (by views)</span></div>
                    <div style={{ padding: 10 }}>
                      {topVideos.map((v, i) => <VideoRow key={v.id} v={v} i={i} showMedal />)}
                    </div>
                  </div>
                  <div className="pro-panel">
                    <div className="pro-panel-header"><span>🆕 Recent {recentVideos.length} Videos</span></div>
                    <div style={{ padding: 10 }}>
                      {recentVideos.map((v, i) => <VideoRow key={v.id} v={v} i={i} />)}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ═══ Growth & Engagement ═══ */}
          {activeTab === 'growth' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
              <div className="pro-panel">
                <div className="pro-panel-header"><span>📈 Channel Metrics</span></div>
                <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {[
                    { icon: '👥', label: 'Subscribers', value: channelData.subsText || fmt(channelData.totalSubs) },
                    { icon: '🎬', label: 'Total Videos', value: channelData.videoCountText || fmt(channelData.totalVideos) },
                    { icon: '👁️', label: 'Avg Views/Video', value: fmt(channelData.avgViewsPerVideo) },
                    { icon: '📊', label: 'Est. Views/Day', value: fmt(channelData.estViewsPerDay) },
                    { icon: '📈', label: 'Subs/Video Ratio', value: channelData.totalVideos > 0 ? fmt(Math.round(channelData.totalSubs / channelData.totalVideos)) : '—' },
                    { icon: '🎯', label: 'Est. Total Views', value: fmt(channelData.estTotalViews) },
                  ].map(r => <DataRow key={r.label} {...r} />)}
                </div>
              </div>

              {va && (
                <div className="pro-panel">
                  <div className="pro-panel-header"><span>🔥 Recent Performance ({va.count} videos)</span></div>
                  <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {[
                      { icon: '👁️', label: 'Avg Views/Video', value: va.avgViews.toLocaleString() },
                      { icon: '⏱️', label: 'Avg Duration', value: `${va.avgDurMin}m ${va.avgDurSec}s` },
                      { icon: '🎯', label: 'Total Views (recent)', value: va.totViews.toLocaleString() },
                    ].map(r => <DataRow key={r.label} {...r} />)}
                  </div>
                </div>
              )}

              {/* Milestones */}
              <div className="pro-panel">
                <div className="pro-panel-header"><span>🏆 Milestone Tracker</span></div>
                <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {[
                    { target: 1000, label: '1K — Monetization Eligible', icon: '💵' },
                    { target: 10000, label: '10K Subs', icon: '🎉' },
                    { target: 100000, label: '100K — Silver Play Button', icon: '🥈' },
                    { target: 1000000, label: '1M — Gold Play Button', icon: '🥇' },
                    { target: 10000000, label: '10M — Diamond Play Button', icon: '💎' },
                    { target: 50000000, label: '50M — Ruby Play Button', icon: '❤️‍🔥' },
                    { target: 100000000, label: '100M — Red Diamond', icon: '🔴' },
                  ].map(m => {
                    const pct = Math.min(100, (channelData.totalSubs / m.target) * 100);
                    const reached = channelData.totalSubs >= m.target;
                    return (
                      <div key={m.target} style={{ padding: '8px 10px', background: reached ? '#10b98118' : 'var(--bg-secondary)', borderRadius: 8, border: reached ? '1px solid #10b981' : '1px solid transparent' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 4 }}>
                          <span style={{ fontWeight: 700 }}>{m.icon} {m.label}</span>
                          <span style={{ fontWeight: 800, color: reached ? '#10b981' : 'var(--text-secondary)' }}>{reached ? '✅' : `${pct.toFixed(1)}%`}</span>
                        </div>
                        <div style={{ height: 4, background: 'var(--bg-tertiary)', borderRadius: 4, overflow: 'hidden' }}>
                          <div style={{ width: `${pct}%`, height: '100%', background: reached ? '#10b981' : '#ff0000', borderRadius: 4, transition: 'width 0.5s' }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ═══ Raw Data ═══ */}
          {activeTab === 'raw' && (
            <div className="pro-panel">
              <div className="pro-panel-header">
                <span>🔢 Raw Channel Data</span>
                <button className="btn btn-primary btn-sm" onClick={() => {
                  navigator.clipboard.writeText(JSON.stringify({ channel: channelData, recentVideos, videoAnalytics: va }, null, 2)).catch(() => {});
                }}>📋 Copy JSON</button>
              </div>
              <div style={{ padding: 14, maxHeight: 500, overflow: 'auto' }}>
                <pre style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.72rem', lineHeight: 1.5, whiteSpace: 'pre-wrap', wordBreak: 'break-all', margin: 0 }}>
                  {JSON.stringify({ channel: channelData, recentVideos, videoAnalytics: va }, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </>
      )}

      {/* ── Empty state ── */}
      {!channelData && !loading && (
        <div className="pro-panel" style={{ padding: 50, textAlign: 'center', marginTop: 16 }}>
          <span style={{ fontSize: '4rem', display: 'block', marginBottom: 12 }}>📺</span>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: '0 0 6px' }}>YouTube Channel Analyzer</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: 460, margin: '0 auto', lineHeight: 1.6 }}>
            Enter any YouTube channel URL, @handle, or name to see real subscriber count, total views, upload history, estimated income, engagement rate, milestone progress, and more — <strong>no API key required</strong>.
          </p>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: 8, opacity: 0.7 }}>
            Powered by YouTube InnerTube — direct data, no third-party services
          </p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 16, flexWrap: 'wrap' }}>
            {['@mkbhd', '@MrBeast', '@veritasium', '@fireship', '@pewdiepie'].map(ch => (
              <button key={ch} className="btn-outline btn-sm" onClick={() => { setChannelInput(ch); inputRef.current?.focus(); }}
                style={{ fontSize: '0.78rem' }}>{ch}</button>
            ))}
          </div>
        </div>
      )}
    </ToolPage>
  );
};

/* ── Shared sub-components ── */

const StatCard = ({ icon, title, color, value, sub, extra }) => (
  <div className="pro-panel">
    <div className="pro-panel-header"><span>{icon} {title}</span></div>
    <div style={{ padding: 18, textAlign: 'center' }}>
      <div style={{ fontSize: '2.2rem', fontWeight: 900, color, lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 6 }}>{sub}</div>}
      {extra && <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: 4, opacity: 0.8 }}>{extra}</div>}
    </div>
  </div>
);

const DataRow = ({ icon, label, value }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 10px', background: 'var(--bg-secondary)', borderRadius: 6, fontSize: '0.8rem' }}>
    <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{icon} {label}</span>
    <span style={{ fontWeight: 800, fontFamily: "'JetBrains Mono', monospace", fontSize: '0.82rem' }}>{value}</span>
  </div>
);

const VideoRow = ({ v, i, showMedal }) => (
  <a href={v.url} target="_blank" rel="noopener noreferrer"
    style={{ display: 'flex', gap: 12, padding: '8px', background: i % 2 === 0 ? 'var(--bg-secondary)' : 'transparent', borderRadius: 8, textDecoration: 'none', color: 'inherit', alignItems: 'center', transition: 'background 0.12s' }}
    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-tertiary)'}
    onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? 'var(--bg-secondary)' : 'transparent'}>
    {showMedal && (
      <span style={{ fontWeight: 800, fontSize: '1rem', color: i < 3 ? '#f59e0b' : 'var(--text-secondary)', minWidth: 24, textAlign: 'center' }}>
        {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
      </span>
    )}
    {v.thumbnail && <img src={v.thumbnail} alt="" style={{ width: 100, height: 56, objectFit: 'cover', borderRadius: 6, flexShrink: 0 }} loading="lazy" />}
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontSize: '0.84rem', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.title}</div>
      <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: 3, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <span>👁️ {fmt(v.views)}</span>
        <span>⏱️ {v.durationStr}</span>
        {v.publishedText && <span>📅 {v.publishedText}</span>}
      </div>
    </div>
  </a>
);

export default YouTubeStats;
