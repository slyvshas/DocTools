import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import emojibaseData from 'emojibase-data/en/data.json';
import groupsMeta from 'emojibase-data/meta/groups.json';
import shortcodesData from 'emojibase-data/en/shortcodes/emojibase.json';
import ToolPage from '../components/ToolPage';

/* ─── Constants ─── */
const SKIN_TONES = [
  { label: 'Default', tone: 0, preview: '👋' },
  { label: 'Light', tone: 1, preview: '👋🏻' },
  { label: 'Medium-Light', tone: 2, preview: '👋🏼' },
  { label: 'Medium', tone: 3, preview: '👋🏽' },
  { label: 'Medium-Dark', tone: 4, preview: '👋🏾' },
  { label: 'Dark', tone: 5, preview: '👋🏿' },
];

const GROUP_ICONS = {
  'smileys-emotion': '😀',
  'people-body': '👋',
  'animals-nature': '🐾',
  'food-drink': '🍕',
  'travel-places': '✈️',
  'activities': '⚽',
  'objects': '💡',
  'symbols': '💜',
  'flags': '🏁',
};

const GROUP_LABELS = {
  'smileys-emotion': 'Smileys & Emotion',
  'people-body': 'People & Body',
  'animals-nature': 'Animals & Nature',
  'food-drink': 'Food & Drink',
  'travel-places': 'Travel & Places',
  'activities': 'Activities',
  'objects': 'Objects',
  'symbols': 'Symbols',
  'flags': 'Flags',
};

const POPULAR_EMOJIS = ['😀','😂','🥹','❤️','🔥','👍','😭','🥰','😍','🤣','✨','🙏','😊','🥺','😎','💀','👀','😈','🤝','💪','🎉','🫶','😤','🤔','😅','💯','🫡','🤩','😘','🥲','💕','😩','🙄','😤','🤗','🫠','💅','🤷','🎶','🤞','😏','🫣','❤️‍🔥','🤯','😜','🫰','🤌','💖','🥳','😇'];

const COMBO_PACKS = [
  { name: '❤️ Love & Hearts', emojis: '❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❣️ 💕 💞 💓 💗 💖 💘 💝 ❤️‍🔥 ❤️‍🩹 💟 🫶 😍 🥰 😘 💋 💑 👩‍❤️‍👨' },
  { name: '😂 Reactions', emojis: '👍 👎 ❤️ 😂 😮 😢 😡 🤣 😍 🥳 🤔 🙏 🔥 💯 👏 🫡 😭 🤯 🥺 😱' },
  { name: '👋 Hands & Gestures', emojis: '👋 👏 🙌 🤝 ✌️ 🤞 👊 ✊ 🤟 🤙 👌 🤌 🫰 🫵 🫱 🫲 🫳 🫴 👆 👇 👈 👉 🖕 🖐️ ✋ 🤚 💪 🫶 🙏' },
  { name: '⭐ Stars & Sparkles', emojis: '⭐ 🌟 ✨ 💫 🔥 ❤️‍🔥 🌠 💥 ⚡ ☀️ 🌈 🎇 🎆 💎 👑 🏆 🥇' },
  { name: '➡️ Arrows', emojis: '⬆️ ↗️ ➡️ ↘️ ⬇️ ↙️ ⬅️ ↖️ ↕️ ↔️ ↩️ ↪️ ⤴️ ⤵️ 🔃 🔄 🔀 🔁 🔂' },
  { name: '🔢 Numbers', emojis: '0️⃣ 1️⃣ 2️⃣ 3️⃣ 4️⃣ 5️⃣ 6️⃣ 7️⃣ 8️⃣ 9️⃣ 🔟 💯 🔢 #️⃣ *️⃣' },
  { name: '☀️ Weather', emojis: '☀️ 🌤️ ⛅ 🌥️ ☁️ 🌦️ 🌧️ ⛈️ 🌩️ 🌨️ ❄️ 🌪️ 🌫️ 🌈 💨 💧 💦 ☔ ⛄ 🌡️' },
  { name: '✅ Status & Marks', emojis: '✅ ❌ ⭕ ❓ ❗ ⚠️ ℹ️ 🔴 🟢 🟡 🔵 🟠 🟣 ⚫ ⚪ 🟤 ♻️ ✳️ ❇️ 🚫' },
  { name: '🐱 Animals', emojis: '🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐻‍❄️ 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🙈 🙉 🙊 🐔 🐧 🐦 🦅 🦆 🦉 🐺 🦄 🐝 🐛 🦋' },
  { name: '🍔 Food', emojis: '🍕 🍔 🌮 🌯 🍟 🍗 🥓 🥩 🌭 🍿 🧀 🥚 🍳 🥞 🧇 🥐 🍞 🥖 🥨 🍩 🍪 🎂 🍰 🧁 🍫 🍬 🍭 🍮 🍦 🍧' },
  { name: '⚽ Sports', emojis: '⚽ 🏀 🏈 ⚾ 🥎 🎾 🏐 🏉 🥏 🎱 🪀 🏓 🏸 🏒 🥅 ⛳ 🏹 🎣 🤿 🥊 🥋 🎿 ⛷️ 🏂 🏋️ 🤸 🤼 🤽 🤾 🧗' },
  { name: '🚗 Transport', emojis: '🚗 🚕 🚙 🚌 🚎 🏎️ 🚓 🚑 🚒 🚐 🛻 🚚 🚛 🚜 🛵 🏍️ 🚲 🛴 🚆 🚇 🚈 🚉 ✈️ 🛩️ 🚀 🛸 🚁 ⛵ 🚢 🛥️' },
  { name: '🏳️ Popular Flags', emojis: '🇺🇸 🇬🇧 🇨🇦 🇦🇺 🇫🇷 🇩🇪 🇮🇹 🇪🇸 🇯🇵 🇰🇷 🇨🇳 🇮🇳 🇧🇷 🇲🇽 🇷🇺 🇿🇦 🇳🇬 🇦🇪 🇸🇬 🇳🇿 🇵🇹 🇳🇱 🇸🇪 🇳🇴 🇩🇰 🇫🇮 🇨🇭 🇦🇹 🇧🇪 🇮🇪' },
  { name: '💼 Office & Work', emojis: '💼 📁 📂 📊 📈 📉 🗂️ 📋 📌 📍 📎 🖇️ ✏️ ✒️ 🖊️ 🖋️ 📝 💻 🖥️ ⌨️ 🖱️ 🖨️ 📱 📞 📧 📮 🗃️ 🗄️ 📅 📆' },
  { name: '🎵 Music', emojis: '🎵 🎶 🎼 🎤 🎧 📻 🎷 🎺 🎸 🪕 🎻 🪗 🥁 🪘 🎹 🎙️ 🔊 🔉 🔈 🔇' },
];

const SEARCH_ALIASES = {
  'lol': ['😂','🤣','😆'],
  'sad': ['😢','😭','😞','😔','🥺','😿'],
  'angry': ['😡','😤','🤬','💢'],
  'love': ['❤️','😍','🥰','💕','💗','💖','💘','😘','💋'],
  'cool': ['😎','🆒','🧊','❄️','🕶️'],
  'money': ['💰','💵','💸','🤑','💲','🏦','💳','🪙'],
  'party': ['🎉','🎊','🥳','🎈','🪅','🎆','🎇','🍾'],
  'ok': ['👌','✅','🆗','👍','💯'],
  'no': ['❌','🚫','⛔','🙅','👎','❎'],
  'yes': ['✅','👍','☑️','✔️','💯','🆗'],
  'think': ['🤔','💭','🧠','💡'],
  'cry': ['😭','😢','🥲','😿','💧'],
  'laugh': ['😂','🤣','😆','😹','😅'],
  'sleep': ['😴','💤','🛏️','😪','🥱'],
  'sick': ['🤢','🤮','🤒','🤕','😷','🤧'],
  'hot': ['🔥','🥵','☀️','🌡️','🌶️','❤️‍🔥'],
  'cold': ['🥶','❄️','⛄','🧊','🌨️'],
  'scared': ['😱','😨','😰','😥','🫣','👻'],
  'devil': ['😈','👹','👺','💀','☠️'],
  'music': ['🎵','🎶','🎤','🎧','🎸','🎹','🎼','🎷'],
  'food': ['🍕','🍔','🌮','🍟','🍗','🍣','🍜','🍩'],
  'drink': ['🍺','🍻','🥂','🍷','🍸','🍹','☕','🧋','🥤'],
  'sport': ['⚽','🏀','🏈','⚾','🎾','🏐','🏓','🏸'],
  'animal': ['🐶','🐱','🐻','🦊','🐼','🦁','🐯','🐸'],
  'flower': ['🌸','🌹','🌺','🌻','🌼','🌷','💐','🌿'],
  'fruit': ['🍎','🍊','🍋','🍇','🍉','🍓','🍒','🍑','🫐','🥝'],
  'heart': ['❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔','💕','💖','💗','💘','💝'],
  'star': ['⭐','🌟','✨','💫','🔥','🌠'],
  'hand': ['👋','👏','🙌','🤝','✌️','🤞','👊','✊','🤟','🤙','👌','🤌'],
  'face': ['😀','😃','😄','😁','😆','😅','😂','🤣','😊','😇'],
  'check': ['✅','☑️','✔️','✓'],
  'cross': ['❌','❎','✖️','✕'],
  'warning': ['⚠️','🚨','🔴','❗','❓'],
  'ghost': ['👻','💀','☠️','🎃'],
  'robot': ['🤖','👾','🛸'],
  'magic': ['✨','🪄','🔮','🧙','🌟','💫'],
  'fire': ['🔥','❤️‍🔥','🧯','🚒'],
  'rain': ['🌧️','☔','💧','💦','🌦️'],
  'sun': ['☀️','🌤️','🌞','🌅','🌄','🌻'],
  'moon': ['🌙','🌕','🌖','🌗','🌘','🌑','🌒','🌓','🌔','🌛','🌜'],
  'flag': ['🏳️','🏴','🚩','🏁','🎌'],
  '100': ['💯','🔥','✅','🏆','👑'],
  'poop': ['💩'],
  'clown': ['🤡'],
  'skull': ['💀','☠️','🏴‍☠️'],
  'alien': ['👽','👾','🛸','🌌'],
  'cat': ['🐱','😺','😸','😻','😽','😼','🙀','😿','😹','🐈'],
  'dog': ['🐶','🐕','🐩','🦮','🐕‍🦺','🐾'],
  'christmas': ['🎄','🎅','🤶','🎁','⛄','❄️','🌟','🔔'],
  'halloween': ['🎃','👻','💀','🧟','🧛','🕷️','🕸️','🦇','🍬'],
  'birthday': ['🎂','🎈','🎉','🎊','🥳','🎁','🕯️','🍰'],
  'new year': ['🎆','🎇','🥂','🍾','🎊','🎉','✨','🕛'],
  'work': ['💼','💻','📊','📈','📝','✏️','📋','🏢'],
  'home': ['🏠','🏡','🛋️','🛏️','🪴','🏘️'],
  'car': ['🚗','🚕','🚙','🏎️','🚓','🚐'],
  'pray': ['🙏','📿','⛪','🕌','🕍','🛕'],
};

const STORAGE_KEY = 'doctoolkit-emoji-recent';
const FAV_KEY = 'doctoolkit-emoji-favs';

const EmojiPicker = () => {
  const [search, setSearch] = useState('');
  const [activeGroup, setActiveGroup] = useState('popular');
  const [skinTone, setSkinTone] = useState(0);
  const [selectedEmoji, setSelectedEmoji] = useState(null);
  const [copied, setCopied] = useState('');
  const [recentEmojis, setRecentEmojis] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch { return []; }
  });
  const [favEmojis, setFavEmojis] = useState(() => {
    try { return JSON.parse(localStorage.getItem(FAV_KEY)) || []; } catch { return []; }
  });
  const [showSkinPicker, setShowSkinPicker] = useState(false);
  const [collectMode, setCollectMode] = useState(false);
  const [collection, setCollection] = useState([]);
  const [emojiSize, setEmojiSize] = useState(34);
  const [viewMode, setViewMode] = useState('grid'); // grid | list
  const [copyFormat, setCopyFormat] = useState('emoji'); // emoji | shortcode | unicode | html
  const searchRef = useRef(null);
  const gridRef = useRef(null);

  /* ─── Build indexed emoji list ─── */
  const allEmojis = useMemo(() => {
    return emojibaseData
      .filter(e => e.group !== undefined && e.group !== 2 && e.order !== undefined)
      .sort((a, b) => a.order - b.order)
      .map(e => {
        const groupKey = groupsMeta.groups[e.group] || 'other';
        const subgroupKey = groupsMeta.subgroups[e.subgroup] || '';
        const hexcode = e.hexcode;
        const sc = shortcodesData[hexcode];
        const shortcodeList = Array.isArray(sc) ? sc : sc ? [sc] : [];
        return {
          emoji: e.emoji,
          label: e.label,
          hexcode,
          group: e.group,
          groupKey,
          subgroup: e.subgroup,
          subgroupKey,
          tags: e.tags || [],
          shortcodes: shortcodeList,
          version: e.version,
          skins: e.skins || null,
          order: e.order,
          searchText: [
            e.label,
            ...shortcodeList,
            ...(e.tags || []),
            subgroupKey.replace(/-/g, ' '),
          ].join(' ').toLowerCase(),
        };
      });
  }, []);

  /* ─── Groups in correct order ─── */
  const groups = useMemo(() => {
    const order = [0, 1, 3, 4, 5, 6, 7, 8, 9];
    return order
      .map(id => ({ id, key: groupsMeta.groups[id], label: GROUP_LABELS[groupsMeta.groups[id]] || groupsMeta.groups[id], icon: GROUP_ICONS[groupsMeta.groups[id]] || '📦' }))
      .filter(g => g.key);
  }, []);

  /* ─── Subgroup labels ─── */
  const subgroupLabels = useMemo(() => {
    const map = {};
    Object.entries(groupsMeta.subgroups).forEach(([id, key]) => {
      map[Number(id)] = key.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    });
    return map;
  }, []);

  /* ─── Filter emojis ─── */
  const filtered = useMemo(() => {
    let list = allEmojis;

    if (search.trim()) {
      const q = search.toLowerCase().trim();
      // Check aliases first
      const aliasHits = SEARCH_ALIASES[q];
      if (aliasHits) {
        const aliasSet = new Set(aliasHits);
        const fromAliases = list.filter(e => aliasSet.has(e.emoji));
        const fromSearch = list.filter(e => !aliasSet.has(e.emoji) && e.searchText.includes(q));
        list = [...fromAliases, ...fromSearch];
      } else {
        // Multi-word search
        const words = q.split(/\s+/);
        list = list.filter(e => words.every(w => e.searchText.includes(w)));
      }
      return list;
    }

    if (activeGroup === 'popular') return [];
    if (activeGroup === 'recent') return [];
    if (activeGroup === 'favorites') return [];
    if (activeGroup === 'combos') return [];

    if (activeGroup !== 'all') {
      const gid = Number(activeGroup);
      list = list.filter(e => e.group === gid);
    }

    return list;
  }, [allEmojis, activeGroup, search]);

  /* ─── Grouped for display ─── */
  const groupedDisplay = useMemo(() => {
    if (search.trim()) return [{ groupLabel: `Search Results (${filtered.length})`, emojis: filtered }];
    if (activeGroup === 'popular') return [{ groupLabel: 'Popular Emojis', emojis: POPULAR_EMOJIS.map(e => allEmojis.find(a => a.emoji === e)).filter(Boolean) }];
    if (activeGroup === 'recent') return [{ groupLabel: 'Recently Used', emojis: recentEmojis.map(e => allEmojis.find(a => a.emoji === e)).filter(Boolean) }];
    if (activeGroup === 'favorites') return [{ groupLabel: 'Favorites', emojis: favEmojis.map(e => allEmojis.find(a => a.emoji === e)).filter(Boolean) }];
    if (activeGroup === 'combos') return [];

    if (activeGroup === 'all') {
      const map = new Map();
      filtered.forEach(e => {
        const key = e.subgroup;
        if (!map.has(key)) map.set(key, { groupLabel: subgroupLabels[key] || 'Other', emojis: [] });
        map.get(key).emojis.push(e);
      });
      return [...map.values()];
    }

    // Single group — show by subgroup
    const map = new Map();
    filtered.forEach(e => {
      const key = e.subgroup;
      if (!map.has(key)) map.set(key, { groupLabel: subgroupLabels[key] || 'Other', emojis: [] });
      map.get(key).emojis.push(e);
    });
    return [...map.values()];
  }, [filtered, activeGroup, search, allEmojis, recentEmojis, favEmojis, subgroupLabels]);

  /* ─── Get display emoji (with skin tone) ─── */
  const getDisplay = useCallback((emojiObj) => {
    if (!emojiObj) return '';
    if (skinTone === 0 || !emojiObj.skins) return emojiObj.emoji;
    const skin = emojiObj.skins.find(s => s.tone === skinTone);
    return skin ? skin.emoji : emojiObj.emoji;
  }, [skinTone]);

  /* ─── Get copy text based on format ─── */
  const getCopyText = useCallback((emojiObj) => {
    const display = getDisplay(emojiObj);
    switch (copyFormat) {
      case 'shortcode': return emojiObj.shortcodes.length > 0 ? `:${emojiObj.shortcodes[0]}:` : display;
      case 'unicode': return [...display].map(c => `U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`).join(' ');
      case 'html': return [...display].map(c => `&#x${c.codePointAt(0).toString(16).toUpperCase()};`).join('');
      default: return display;
    }
  }, [getDisplay, copyFormat]);

  /* ─── Copy handler ─── */
  const handleCopy = useCallback(async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      setTimeout(() => setCopied(''), 1500);
    } catch {}
  }, []);

  /* ─── Emoji click ─── */
  const handleEmojiClick = useCallback((emojiObj) => {
    const text = getCopyText(emojiObj);
    if (collectMode) {
      setCollection(prev => [...prev, getDisplay(emojiObj)]);
    } else {
      handleCopy(text);
    }
    setSelectedEmoji(emojiObj);
    // Recent
    setRecentEmojis(prev => {
      const next = [emojiObj.emoji, ...prev.filter(e => e !== emojiObj.emoji)].slice(0, 50);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, [collectMode, getCopyText, getDisplay, handleCopy]);

  /* ─── Toggle favorite ─── */
  const toggleFav = useCallback((emoji) => {
    setFavEmojis(prev => {
      const next = prev.includes(emoji) ? prev.filter(e => e !== emoji) : [...prev, emoji];
      localStorage.setItem(FAV_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  /* ─── Keyboard shortcut ─── */
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const totalWithSkins = useMemo(() => {
    let count = 0;
    allEmojis.forEach(e => { count++; if (e.skins) count += e.skins.length; });
    return count;
  }, [allEmojis]);

  return (
    <ToolPage title="Emoji Picker" description="Browse, search & copy 5000+ emojis with skin tones, shortcodes, combos, and collections." icon="😎" color="#f59e0b">
      {/* Stats */}
      <div className="pro-stats-row" style={{ marginBottom: 14 }}>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">🎯</span><div><span className="pro-stat-val">{allEmojis.length.toLocaleString()}</span><span className="pro-stat-key">Base Emojis</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">🎨</span><div><span className="pro-stat-val">{totalWithSkins.toLocaleString()}</span><span className="pro-stat-key">w/ Skin Tones</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">📂</span><div><span className="pro-stat-val">{groups.length}</span><span className="pro-stat-key">Categories</span></div></div>
        <div className="pro-stat-chip"><span className="pro-stat-emoji">⭐</span><div><span className="pro-stat-val">{favEmojis.length}</span><span className="pro-stat-key">Favorites</span></div></div>
        {collectMode && <div className="pro-stat-chip"><span className="pro-stat-emoji">🧺</span><div><span className="pro-stat-val">{collection.length}</span><span className="pro-stat-key">Collected</span></div></div>}
      </div>

      {/* Toolbar: Search */}
      <div className="pro-toolbar" style={{ marginBottom: 10 }}>
        <div className="pro-toolbar-left" style={{ flex: 1 }}>
          <div style={{ position: 'relative', flex: 1, maxWidth: 480 }}>
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: '1rem', opacity: 0.6 }}>🔍</span>
            <input ref={searchRef} type="text" value={search} onChange={e => { setSearch(e.target.value); if (e.target.value) setActiveGroup('all'); }}
              placeholder="Search emojis... try: smile, heart, flag, lol, party, christmas ⌘K"
              style={{ width: '100%', padding: '10px 80px 10px 38px', borderRadius: 10, border: '2px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '0.88rem', fontFamily: 'inherit', outline: 'none', transition: 'border 0.2s' }}
              onFocus={e => e.target.style.borderColor = 'var(--accent-primary)'}
              onBlur={e => e.target.style.borderColor = 'var(--border-color)'}
            />
            {search && <button onClick={() => setSearch('')} style={{ position: 'absolute', right: 50, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>✕</button>}
            <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', fontSize: '0.68rem', color: 'var(--text-secondary)', background: 'var(--bg-tertiary)', padding: '2px 6px', borderRadius: 4, fontWeight: 600 }}>⌘K</span>
          </div>
        </div>
        <div className="pro-toolbar-right" style={{ gap: 6 }}>
          {/* Copy format */}
          <div className="pro-btn-group">
            {[{v:'emoji',l:'😀'},{v:'shortcode',l:':code:'},{v:'unicode',l:'U+'},{v:'html',l:'&#x'}].map(f => (
              <button key={f.v} className={`pro-seg-btn ${copyFormat === f.v ? 'active' : ''}`} onClick={() => setCopyFormat(f.v)} title={`Copy as ${f.v}`} style={{ fontSize: '0.72rem', padding: '4px 8px' }}>{f.l}</button>
            ))}
          </div>
          {/* Size */}
          <div className="pro-btn-group">
            {[{v:24,l:'S'},{v:34,l:'M'},{v:48,l:'L'},{v:64,l:'XL'}].map(s => (
              <button key={s.v} className={`pro-seg-btn ${emojiSize === s.v ? 'active' : ''}`} onClick={() => setEmojiSize(s.v)} style={{ fontSize: '0.72rem', padding: '4px 7px' }}>{s.l}</button>
            ))}
          </div>
          {/* Skin tone */}
          <div style={{ position: 'relative' }}>
            <button className={`pro-seg-btn ${showSkinPicker ? 'active' : ''}`} onClick={() => setShowSkinPicker(!showSkinPicker)} style={{ fontSize: '1.15rem', padding: '2px 6px', lineHeight: 1 }}>
              {SKIN_TONES[skinTone].preview}
            </button>
            {showSkinPicker && (
              <>
                <div style={{ position: 'fixed', inset: 0, zIndex: 99 }} onClick={() => setShowSkinPicker(false)} />
                <div style={{ position: 'absolute', right: 0, top: '110%', background: 'var(--bg-primary)', border: '2px solid var(--border-color)', borderRadius: 12, padding: 8, display: 'flex', gap: 4, zIndex: 100, boxShadow: '0 12px 32px rgba(0,0,0,0.2)' }}>
                  {SKIN_TONES.map((t, i) => (
                    <button key={i} onClick={() => { setSkinTone(i); setShowSkinPicker(false); }}
                      style={{ fontSize: '1.5rem', background: skinTone === i ? 'var(--accent-primary)22' : 'none', border: skinTone === i ? '2px solid var(--accent-primary)' : '2px solid transparent', borderRadius: 8, padding: 5, cursor: 'pointer', lineHeight: 1, transition: 'transform 0.1s' }}
                      title={t.label} onMouseEnter={e => e.currentTarget.style.transform='scale(1.15)'} onMouseLeave={e => e.currentTarget.style.transform='scale(1)'}>{t.preview}</button>
                  ))}
                </div>
              </>
            )}
          </div>
          {/* Collect */}
          <button className={`pro-seg-btn ${collectMode ? 'active' : ''}`} onClick={() => { setCollectMode(!collectMode); if (collectMode) setCollection([]); }}
            style={{ fontSize: '0.78rem', gap: 4 }}>🧺 {collectMode ? 'On' : 'Off'}</button>
        </div>
      </div>

      {/* Collection Bar */}
      {collectMode && (
        <div className="pro-panel" style={{ marginBottom: 10 }}>
          <div className="pro-panel-header">
            <span>🧺 Collection — click emojis to add</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn-outline btn-sm" onClick={() => setCollection([])}>Clear</button>
              <button className="btn-outline btn-sm" onClick={() => setCollection(p => p.slice(0, -1))} disabled={!collection.length}>⌫</button>
              <button className="btn btn-primary btn-sm" onClick={() => handleCopy(collection.join(''))} disabled={!collection.length}>📋 Copy All</button>
            </div>
          </div>
          <div style={{ padding: '10px 16px', minHeight: 44, display: 'flex', flexWrap: 'wrap', alignItems: 'center' }}>
            {collection.length === 0 ? (
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', fontStyle: 'italic' }}>Click emojis to build your collection...</span>
            ) : (
              <span style={{ fontSize: Math.min(emojiSize, 38), letterSpacing: 2, lineHeight: 1.5, wordBreak: 'break-all' }}>{collection.join('')}</span>
            )}
          </div>
        </div>
      )}

      {/* Copied toast */}
      {copied && (
        <div style={{ position: 'fixed', bottom: 32, left: '50%', transform: 'translateX(-50%)', background: '#10b981', color: '#fff', padding: '10px 28px', borderRadius: 12, fontWeight: 700, fontSize: '0.9rem', zIndex: 9999, boxShadow: '0 8px 28px rgba(16,185,129,0.35)', display: 'flex', alignItems: 'center', gap: 8, animation: 'fadeIn 0.15s ease-out' }}>
          ✅ Copied: <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.85rem' }}>{copied.length > 30 ? copied.slice(0, 30) + '…' : copied}</span>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 290px', gap: 12 }}>
        {/* Main panel */}
        <div>
          {/* Category tabs */}
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 12 }}>
            {[
              { id: 'popular', icon: '🔥', label: 'Popular' },
              { id: 'recent', icon: '🕐', label: 'Recent' },
              { id: 'favorites', icon: '⭐', label: `Favs${favEmojis.length ? ` (${favEmojis.length})` : ''}` },
              { id: 'combos', icon: '🎁', label: 'Combos' },
              { id: 'all', icon: '🌐', label: 'All' },
              ...groups.map(g => ({ id: String(g.id), icon: g.icon, label: g.label.split(' ')[0] === 'Smileys' ? 'Smileys' : g.label.split(' & ')[0].split(' ')[0] })),
            ].map(tab => (
              <button key={tab.id}
                className={`pro-seg-btn ${activeGroup === tab.id ? 'active' : ''}`}
                onClick={() => { setActiveGroup(tab.id); setSearch(''); if (gridRef.current) gridRef.current.scrollTop = 0; }}
                style={{ fontSize: '0.78rem', padding: '5px 10px', whiteSpace: 'nowrap' }}>
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>

          {/* Combo packs view */}
          {activeGroup === 'combos' && !search && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {COMBO_PACKS.map((combo, i) => (
                <div key={i} className="pro-panel">
                  <div className="pro-panel-header">
                    <span style={{ fontSize: '0.88rem' }}>{combo.name}</span>
                    <button className="btn btn-primary btn-sm" onClick={() => handleCopy(combo.emojis.replace(/ /g, ''))}>📋 Copy All</button>
                  </div>
                  <div style={{ padding: 10, display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                    {combo.emojis.split(' ').filter(Boolean).map((em, j) => (
                      <button key={j} onClick={() => handleCopy(em)}
                        style={{ fontSize: emojiSize * 0.85, padding: 3, background: 'none', border: '2px solid transparent', borderRadius: 8, cursor: 'pointer', lineHeight: 1, transition: 'all 0.12s' }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-tertiary)'; e.currentTarget.style.transform = 'scale(1.2)'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.transform = 'scale(1)'; }}
                        title="Click to copy">{em}</button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Emoji grid */}
          {(activeGroup !== 'combos' || search) && (
            <div ref={gridRef} style={{ maxHeight: 'calc(100vh - 360px)', overflowY: 'auto', paddingRight: 4 }}>
              {groupedDisplay.length === 0 && !search ? (
                <div className="pro-panel" style={{ padding: 40, textAlign: 'center' }}>
                  <span style={{ fontSize: '3rem', display: 'block', marginBottom: 8 }}>
                    {activeGroup === 'recent' ? '🕐' : activeGroup === 'favorites' ? '⭐' : '😶'}
                  </span>
                  <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>
                    {activeGroup === 'recent' ? 'No recently used emojis yet' : activeGroup === 'favorites' ? 'No favorites yet — click ⭐ on any emoji to add it' : 'No emojis to show'}
                  </span>
                </div>
              ) : groupedDisplay.length === 0 && search ? (
                <div className="pro-panel" style={{ padding: 40, textAlign: 'center' }}>
                  <span style={{ fontSize: '3rem', display: 'block', marginBottom: 8 }}>🤷</span>
                  <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>No emojis found for "{search}"</span>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: 6 }}>Try: smile, heart, lol, cat, party, fire, flag, christmas</p>
                </div>
              ) : (
                groupedDisplay.map(({ groupLabel, emojis }) => (
                  <div key={groupLabel} style={{ marginBottom: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, padding: '5px 12px', background: 'var(--bg-secondary)', borderRadius: 8, position: 'sticky', top: 0, zIndex: 10 }}>
                      <span style={{ fontWeight: 700, fontSize: '0.82rem' }}>{groupLabel}</span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginLeft: 'auto', fontWeight: 600, background: 'var(--bg-tertiary)', padding: '1px 8px', borderRadius: 10 }}>{emojis.length}</span>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {emojis.map((eo, idx) => {
                        const display = getDisplay(eo);
                        return (
                          <button key={eo.emoji + idx}
                            onClick={() => handleEmojiClick(eo)}
                            onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-tertiary)'; e.currentTarget.style.transform = 'scale(1.3)'; e.currentTarget.style.zIndex = '5'; setSelectedEmoji(eo); }}
                            onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.zIndex = '1'; }}
                            title={`${eo.label}${eo.skins ? ' 🎨' : ''}`}
                            style={{ fontSize: emojiSize, lineHeight: 1, padding: 3, background: 'none', border: '2px solid transparent', borderRadius: 8, cursor: 'pointer', transition: 'all 0.1s ease-out', position: 'relative' }}>
                            {display}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Detail panel */}
          <div className="pro-panel" style={{ position: 'sticky', top: 12 }}>
            <div className="pro-panel-header"><span>🔎 Details</span></div>
            {selectedEmoji ? (() => {
              const display = getDisplay(selectedEmoji);
              const isFav = favEmojis.includes(selectedEmoji.emoji);
              return (
                <div style={{ padding: 14 }}>
                  <div style={{ textAlign: 'center', marginBottom: 10 }}>
                    <div style={{ fontSize: 72, lineHeight: 1, background: 'var(--bg-secondary)', borderRadius: 16, padding: 16, display: 'inline-block', position: 'relative' }}>
                      {display}
                      <button onClick={() => toggleFav(selectedEmoji.emoji)}
                        style={{ position: 'absolute', top: 4, right: 4, background: 'none', border: 'none', fontSize: '1.1rem', cursor: 'pointer', opacity: isFav ? 1 : 0.4, transition: 'opacity 0.15s' }}
                        title={isFav ? 'Remove from favorites' : 'Add to favorites'}>⭐</button>
                    </div>
                    <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '8px 0 2px', textTransform: 'capitalize' }}>{selectedEmoji.label}</h3>
                    {selectedEmoji.tags.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3, justifyContent: 'center', marginTop: 6 }}>
                        {selectedEmoji.tags.slice(0, 8).map(tag => (
                          <span key={tag} onClick={() => setSearch(tag)}
                            style={{ fontSize: '0.65rem', padding: '2px 6px', borderRadius: 4, background: 'var(--accent-primary)15', color: 'var(--accent-primary)', fontWeight: 600, cursor: 'pointer' }}>{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.78rem' }}>
                    {[
                      { icon: '📂', label: 'Category', value: GROUP_LABELS[selectedEmoji.groupKey] || selectedEmoji.groupKey },
                      { icon: '📁', label: 'Subgroup', value: subgroupLabels[selectedEmoji.subgroup] || '' },
                      { icon: '💬', label: 'Shortcode', value: selectedEmoji.shortcodes.length > 0 ? `:${selectedEmoji.shortcodes[0]}:` : '—', mono: true },
                      { icon: '🔤', label: 'Unicode', value: [...display].map(c => 'U+' + c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')).join(' '), mono: true },
                      { icon: '🌐', label: 'HTML', value: [...display].map(c => `&#x${c.codePointAt(0).toString(16).toUpperCase()};`).join(''), mono: true },
                      { icon: '📋', label: 'Hexcode', value: selectedEmoji.hexcode, mono: true },
                      { icon: '🔢', label: 'Version', value: `Emoji ${selectedEmoji.version}` },
                      { icon: '🎨', label: 'Skin Tones', value: selectedEmoji.skins ? `✅ ${selectedEmoji.skins.length} variants` : '❌ None' },
                    ].map(row => (
                      <div key={row.label}
                        onClick={() => handleCopy(row.value)}
                        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 8px', background: 'var(--bg-secondary)', borderRadius: 6, cursor: 'pointer', gap: 8, transition: 'background 0.1s' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-tertiary)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-secondary)'}
                        title="Click to copy">
                        <span style={{ color: 'var(--text-secondary)', fontWeight: 600, whiteSpace: 'nowrap' }}>{row.icon} {row.label}</span>
                        <span style={{ fontWeight: 500, fontFamily: row.mono ? "'JetBrains Mono', monospace" : 'inherit', fontSize: row.mono ? '0.68rem' : undefined, textAlign: 'right', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row.value}</span>
                      </div>
                    ))}
                  </div>

                  {/* Skin tone variants */}
                  {selectedEmoji.skins && (
                    <div style={{ marginTop: 10, padding: 8, background: 'var(--bg-secondary)', borderRadius: 8 }}>
                      <span style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: 6 }}>Skin Tone Variants</span>
                      <div style={{ display: 'flex', gap: 3, justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button onClick={() => handleCopy(selectedEmoji.emoji)} title="Default"
                          style={{ fontSize: 28, background: skinTone === 0 ? 'var(--accent-primary)18' : 'none', border: skinTone === 0 ? '2px solid var(--accent-primary)' : '2px solid transparent', borderRadius: 8, padding: 4, cursor: 'pointer', lineHeight: 1, transition: 'transform 0.12s' }}
                          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.15)'} onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>{selectedEmoji.emoji}</button>
                        {selectedEmoji.skins.map((s, i) => (
                          <button key={i} onClick={() => handleCopy(s.emoji)} title={s.label}
                            style={{ fontSize: 28, background: skinTone === s.tone ? 'var(--accent-primary)18' : 'none', border: skinTone === s.tone ? '2px solid var(--accent-primary)' : '2px solid transparent', borderRadius: 8, padding: 4, cursor: 'pointer', lineHeight: 1, transition: 'transform 0.12s' }}
                            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.15)'} onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>{s.emoji}</button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Action buttons */}
                  <div style={{ display: 'flex', gap: 5, marginTop: 10 }}>
                    <button className="btn btn-primary btn-sm" style={{ flex: 1, fontSize: '0.75rem' }} onClick={() => handleCopy(getDisplay(selectedEmoji))}>📋 Copy</button>
                    <button className="btn-outline btn-sm" style={{ flex: 1, fontSize: '0.75rem' }} onClick={() => toggleFav(selectedEmoji.emoji)}>{isFav ? '💛 Unfav' : '⭐ Fav'}</button>
                    {selectedEmoji.shortcodes[0] && <button className="btn-outline btn-sm" style={{ fontSize: '0.75rem' }} onClick={() => handleCopy(`:${selectedEmoji.shortcodes[0]}:`)}>:code:</button>}
                  </div>
                </div>
              );
            })() : (
              <div style={{ padding: 36, textAlign: 'center', color: 'var(--text-secondary)' }}>
                <span style={{ fontSize: '2.8rem', display: 'block', marginBottom: 8 }}>👆</span>
                <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>Hover or click an emoji</span>
                <p style={{ fontSize: '0.75rem', marginTop: 4, opacity: 0.7 }}>to see details, tags, codes, and variants</p>
              </div>
            )}
          </div>

          {/* Quick combos in sidebar */}
          {activeGroup !== 'combos' && (
            <div className="pro-panel">
              <div className="pro-panel-header"><span>⚡ Quick Copy</span></div>
              <div style={{ padding: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
                {COMBO_PACKS.slice(0, 7).map((qs, i) => (
                  <div key={i}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 8px', background: 'var(--bg-secondary)', borderRadius: 6, cursor: 'pointer', transition: 'background 0.12s', gap: 8 }}
                    onClick={() => handleCopy(qs.emojis.replace(/ /g, ''))}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-tertiary)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-secondary)'}>
                    <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{qs.name.split(' ').slice(1).join(' ')}</span>
                    <span style={{ fontSize: '0.85rem', letterSpacing: 1 }}>{qs.emojis.split(' ').slice(0, 5).join('')}…</span>
                  </div>
                ))}
                <button className="btn-outline btn-sm" style={{ marginTop: 2, fontSize: '0.72rem' }} onClick={() => { setActiveGroup('combos'); setSearch(''); }}>
                  View all {COMBO_PACKS.length} combo packs →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </ToolPage>
  );
};

export default EmojiPicker;
