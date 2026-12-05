// Akada Kids: screens, games, rewards, parent zone.
'use strict';

const app = document.getElementById('app');
const KEY = 'akada-kids-v1';
const todayStr = () => new Date().toISOString().slice(0, 10);

/* ---------- State ---------- */
const DEFAULT = {
  profile: null, // {name, avatar, age: 'little'|'middle'|'big'}
  stars: 0, stickers: [], progress: {},
  settings: { lang: 'yo', sound: true, rate: 0.9, limit: 0 },
  time: { date: todayStr(), secs: 0, override: false },
  streak: { last: '', count: 0 },
};
let S = load();
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s) return { ...DEFAULT, ...s, settings: { ...DEFAULT.settings, ...s.settings } };
  } catch (e) { /* fresh start */ }
  return JSON.parse(JSON.stringify(DEFAULT));
}
function save() { localStorage.setItem(KEY, JSON.stringify(S)); }

const ageCfg = () => ({
  little: { opts: 3, rounds: 5, pairs: 3, priceIdx: 0, notesMax: 100 },
  middle: { opts: 4, rounds: 7, pairs: 4, priceIdx: 1, notesMax: 500 },
  big:    { opts: 6, rounds: 10, pairs: 6, priceIdx: 2, notesMax: 1000 },
}[(S.profile && S.profile.age) || 'middle']);

/* ---------- Helpers ---------- */
const h = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const topicById = (id) => TOPICS.find((t) => t.id === id);
const local = (item) => (S.settings.lang !== 'none' && item[S.settings.lang]) || '';
const naira = (v) => '₦' + v.toLocaleString('en-NG');

/* ---------- Sound + speech ---------- */
let actx;
function tone(freqs, dur = 0.12, type = 'sine', gap = 0.09) {
  if (!S.settings.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    freqs.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.value = f;
      const t = actx.currentTime + i * gap;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + 0.02);
    });
  } catch (e) { /* audio not available */ }
}
const sfx = {
  good: () => tone([523, 659, 784], 0.18),
  bad: () => tone([220, 180], 0.18, 'triangle', 0.12),
  tap: () => tone([660], 0.06),
  win: () => tone([523, 659, 784, 1047, 784, 1047], 0.2, 'sine', 0.11),
  drum: () => tone([110, 90, 140], 0.15, 'triangle', 0.13),
};

let voices = [];
function loadVoices() { voices = (window.speechSynthesis && speechSynthesis.getVoices()) || []; }
if (window.speechSynthesis) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function voiceFor(lang) {
  const pref = { en: ['en-NG', 'en-GB', 'en-ZA', 'en-US', 'en'], yo: ['yo'], ig: ['ig'], ha: ['ha'] }[lang] || ['en'];
  for (const p of pref) { const v = voices.find((x) => x.lang && x.lang.toLowerCase().startsWith(p.toLowerCase())); if (v) return v; }
  return null;
}
// For Yoruba/Igbo/Hausa words on phones with no such voice: read the letters plainly.
function plain(t) { return t.replace(/ṣ/g, 'sh').replace(/Ṣ/g, 'Sh').replace(/ɗ/g, 'd').replace(/Ɗ/g, 'D').replace(/ƙ/g, 'k').replace(/Ƙ/g, 'K').normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function say(text, lang = 'en') {
  if (!S.settings.sound || !window.speechSynthesis || !text) return;
  speechSynthesis.cancel();
  let v = voiceFor(lang), t = text;
  if (!v && lang !== 'en') { v = voiceFor('en'); t = plain(text); }
  const u = new SpeechSynthesisUtterance(t);
  if (v) { u.voice = v; u.lang = v.lang; }
  u.rate = S.settings.rate; u.pitch = 1.1;
  speechSynthesis.speak(u);
}
function sayBoth(item) {
  say(item.en);
  const l = local(item);
  if (l) setTimeout(() => say(l, S.settings.lang), 1300);
}

/* ---------- Visuals ---------- */
const SHAPES = {
  circle: '<circle cx="50" cy="50" r="40"/>',
  square: '<rect x="12" y="12" width="76" height="76" rx="6"/>',
  triangle: '<polygon points="50,8 92,88 8,88"/>',
  rectangle: '<rect x="4" y="25" width="92" height="50" rx="6"/>',
  star: '<polygon points="50,5 61,38 96,38 68,58 78,92 50,72 22,92 32,58 4,38 39,38"/>',
  heart: '<path d="M50 88 C10 60 4 34 22 20 C36 10 48 18 50 28 C52 18 64 10 78 20 C96 34 90 60 50 88Z"/>',
  oval: '<ellipse cx="50" cy="50" rx="30" ry="42"/>',
  diamond: '<polygon points="50,4 88,50 50,96 12,50"/>',
};
const SHAPE_COLORS = { circle: '#f59e0b', square: '#3b82f6', triangle: '#ef4444', rectangle: '#0e9f6e', star: '#facc15', heart: '#ec4899', oval: '#a855f7', diamond: '#14b8a6' };
function visual(item, topic, big) {
  const cls = big ? 'vis big' : 'vis';
  if (item.hex) return `<span class="${cls} swatch" style="background:${item.hex}"></span>`;
  if (item.shape) return `<svg class="${cls} shape" viewBox="0 0 100 100" fill="${SHAPE_COLORS[item.shape]}">${SHAPES[item.shape]}</svg>`;
  if (topic && topic.id === 'num') return `<span class="${cls} numeral">${item.n}</span>`;
  if (topic && topic.id === 'abc') return `<span class="${cls}">${item.e}</span>`;
  return `<span class="${cls}">${item.e}</span>`;
}
/* Parent photos of real notes: kept only on this phone, never uploaded. */
const PHOTO_KEY = 'akada-kids-note-photos';
let notePhotos = {};
try { notePhotos = JSON.parse(localStorage.getItem(PHOTO_KEY)) || {}; } catch (e) { notePhotos = {}; }
function saveNotePhotos() { try { localStorage.setItem(PHOTO_KEY, JSON.stringify(notePhotos)); return true; } catch (e) { return false; } }
const HEAD = (x, s) => `<g transform="translate(${x} 0) scale(${s})"><circle cx="0" cy="-14" r="9"/><path d="M-16 12 Q-16 -4 0 -4 Q16 -4 16 12 Z"/></g>`;
function portraitSVG(n) {
  const k = n.heads || 1;
  const xs = k === 1 ? [0] : k === 2 ? [-11, 11] : [-24, -8, 8, 24];
  return `<svg class="nport" viewBox="-36 -26 72 40" aria-hidden="true">${xs.map((x) => HEAD(x, k > 2 ? 0.6 : k === 2 ? 0.8 : 1)).join('')}</svg>`;
}
// opts.hideValue: hide the printed value (used when the child must recognise the note itself).
// opts.name: show who is on the note (drawn notes only).
function noteHTML(n, extra = '', opts = {}) {
  const ph = notePhotos[n.v];
  if (ph) return `<button class="note photo ${extra}" data-v="${n.v}" style="background-image:url(${ph})" aria-label="${naira(n.v)} note">${opts.hideValue ? '' : `<span class="nbadge">${naira(n.v)}</span>`}</button>`;
  return `<button class="note ${extra}" data-v="${n.v}" style="--nc:${n.c}" aria-label="${naira(n.v)} note"><span class="nv">${naira(n.v)}</span>${portraitSVG(n)}${opts.name ? `<span class="nwho">${h(n.who)}</span>` : ''}<span class="nn">${n.v}</span><span class="nplay">PLAY NOTE</span></button>`;
}
const MASCOT = `<svg class="mascot" viewBox="0 0 120 100" aria-hidden="true">
  <ellipse cx="60" cy="88" rx="44" ry="6" fill="#0002"/>
  <ellipse cx="30" cy="78" rx="10" ry="8" fill="#7cc26b"/><ellipse cx="86" cy="78" rx="10" ry="8" fill="#7cc26b"/>
  <circle cx="100" cy="52" r="16" fill="#8fd17c"/><circle cx="105" cy="47" r="4.5" fill="#fff"/><circle cx="106" cy="47" r="2.4" fill="#222"/>
  <path d="M98 58 q6 5 12 0" stroke="#2d5a27" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <path d="M14 70 Q16 22 58 20 Q98 22 98 70 Z" fill="#0e9f6e"/>
  <path d="M14 70 Q16 22 58 20 Q98 22 98 70" fill="none" stroke="#085f42" stroke-width="3"/>
  <polygon points="56,30 68,38 64,52 48,52 44,38" fill="#facc15"/><circle cx="32" cy="52" r="7" fill="#ff7a45"/><circle cx="82" cy="52" r="7" fill="#ff7a45"/>
  <circle cx="40" cy="36" r="4" fill="#fff"/><circle cx="76" cy="36" r="4" fill="#fff"/><rect x="12" y="66" width="88" height="7" rx="3.5" fill="#ffffff"/>
  <path d="M18 69.5 h80" stroke="#0e9f6e" stroke-width="2" stroke-dasharray="5 4"/>
</svg>`;

/* ---------- Layout ---------- */
let cleanup = null;
function screen(html, opts = {}) {
  if (cleanup) { cleanup(); cleanup = null; }
  if (window.speechSynthesis) speechSynthesis.cancel();
  const back = opts.back ? `<button class="iconbtn" id="backBtn" aria-label="Back">⬅️</button>` : '';
  const top = opts.bar === false ? '' : `<header class="bar">${back}<div class="bar-title">${opts.title || ''}</div><div class="pill">⭐ ${S.stars}</div></header>`;
  app.innerHTML = top + `<main class="screen ${opts.cls || ''}">${html}</main>`;
  if (opts.back) document.getElementById('backBtn').onclick = () => { sfx.tap(); opts.back(); };
  app.scrollTop = 0; window.scrollTo(0, 0);
}
function progressDots(i, n) {
  return `<div class="dots">${Array.from({ length: n }, (_, k) => `<i class="${k < i ? 'done' : k === i ? 'now' : ''}"></i>`).join('')}</div>`;
}
function toast(msg, good = true) {
  const t = document.createElement('div');
  t.className = 'toast ' + (good ? 'good' : 'bad'); t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 1200);
}

/* ---------- Onboarding ---------- */
function renderOnboard() {
  let avatar = AVATARS[0], age = 'middle', lang = 'yo';
  screen(`
    <div class="hero">${MASCOT}<h1>Akada Kids</h1><p class="tag">Learn &amp; play the Naija way!</p></div>
    <div class="card form">
      <label>What is your name?</label>
      <input id="nm" maxlength="16" placeholder="e.g. Tolu" autocomplete="off">
      <label>Choose your animal friend</label>
      <div class="choices" id="av">${AVATARS.map((a, i) => `<button class="chip big ${i === 0 ? 'on' : ''}" data-v="${a}">${a}</button>`).join('')}</div>
      <label>How old are you?</label>
      <div class="choices" id="ag">
        <button class="chip" data-v="little">2–4</button><button class="chip on" data-v="middle">5–6</button><button class="chip" data-v="big">7–8</button></div>
      <label>Learn words in</label>
      <div class="choices" id="lg">${Object.entries(LANGS).map(([k, v]) => `<button class="chip ${k === 'yo' ? 'on' : ''}" data-v="${k}">${v}</button>`).join('')}<button class="chip" data-v="none">English only</button></div>
      <button class="btn primary" id="go">Let's play! 🎉</button>
    </div>`, { bar: false, cls: 'onboard' });
  const group = (id, cb) => document.getElementById(id).addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; sfx.tap();
    document.querySelectorAll('#' + id + ' button').forEach((x) => x.classList.toggle('on', x === b)); cb(b.dataset.v);
  });
  group('av', (v) => (avatar = v)); group('ag', (v) => (age = v)); group('lg', (v) => (lang = v));
  document.getElementById('go').onclick = () => {
    const name = document.getElementById('nm').value.trim() || 'Champion';
    S.profile = { name, avatar, age }; S.settings.lang = lang; save();
    sfx.win(); say(`Welcome ${name}! Let's learn and play!`); renderHome();
  };
}

/* ---------- Home ---------- */
let deferredInstall = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstall = e; const b = document.getElementById('installBtn'); if (b) b.hidden = false; });
const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);

function topicDone(t) {
  const p = S.progress[t.id] || {};
  const n = t.acts.filter((a) => p[a]).length;
  return n / t.acts.length;
}
function suggestion() {
  // Today's adventure: the least-played topic.
  const ts = TOPICS.slice().sort((a, b) => topicDone(a) - topicDone(b));
  return ts[0];
}
function renderHome() {
  if (!S.profile) return renderOnboard();
  if (limitReached()) return renderRest();
  const sug = suggestion();
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  screen(`
    <section class="welcome">
      <div class="avatar">${S.profile.avatar}</div>
      <div><div class="hi">${greet}, ${h(S.profile.name)}!</div>
      <div class="sub">🔥 ${S.streak.count || 0} day streak · 🏅 ${S.stickers.length} stickers</div></div>
    </section>
    <button class="adventure" id="adv" style="--c:${sug.color}">
      <span class="adv-e">${sug.emoji}</span><span><b>Today's adventure</b><br>Play ${h(sug.title)}</span><span class="go">▶</span>
    </button>
    <div class="grid">${TOPICS.map((t) => {
      const d = topicDone(t);
      return `<button class="tile" data-id="${t.id}" style="--c:${t.color}"><span class="te">${t.emoji}</span><span class="tt">${h(t.title)}</span>
        <span class="tp"><i style="width:${Math.round(d * 100)}%"></i></span></button>`;
    }).join('')}</div>
    <nav class="dock">
      <button class="dockbtn" id="stk">🏅<span>Stickers</span></button>
      <button class="dockbtn" id="installBtn" ${deferredInstall || (isIOS() && !isStandalone()) ? '' : 'hidden'}>📲<span>Install</span></button>
      <button class="dockbtn" id="par">🔒<span>Grown-ups</span></button>
    </nav>`, { title: `<span class="logo">Akada<b>Kids</b></span>` });
  document.querySelectorAll('.tile').forEach((b) => (b.onclick = () => { sfx.tap(); renderTopic(b.dataset.id); }));
  document.getElementById('adv').onclick = () => { sfx.tap(); renderTopic(sug.id); };
  document.getElementById('stk').onclick = () => { sfx.tap(); renderStickers(); };
  document.getElementById('par').onclick = () => { sfx.tap(); renderGate(); };
  document.getElementById('installBtn').onclick = async () => {
    if (deferredInstall) { deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; renderHome(); }
    else modal(`<h2>Install on iPhone</h2><ol class="steps"><li>Tap the <b>Share</b> button <span class="kbd">⬆️</span> in Safari</li><li>Choose <b>Add to Home Screen</b></li><li>Tap <b>Add</b>. Akada Kids is now on your home screen!</li></ol>`);
  };
}

/* ---------- Topic ---------- */
const ACTS = {
  learn: { e: '🃏', t: 'Learn' }, quiz: { e: '👆', t: 'Tap & Find' }, memory: { e: '🧠', t: 'Memory' },
  trace: { e: '✍️', t: 'Trace' }, count: { e: '🧮', t: 'Count' }, notes: { e: '💵', t: 'Know your Naira' },
  market: { e: '🛒', t: 'Market Shopping' }, story: { e: '📖', t: 'Stories' },
  challenge: { e: '🔥', t: 'Brain Challenge' }, notecards: { e: '🪪', t: 'Meet the Notes' }, who: { e: '🧑🏾‍💼', t: 'Who is on the note?' },
};
function renderTopic(id) {
  const t = topicById(id);
  if (t.id === 'story') return renderStories();
  const p = S.progress[t.id] || {};
  screen(`
    <div class="topic-hero" style="--c:${t.color}"><span>${t.emoji}</span><h2>${h(t.title)}</h2></div>
    <div class="acts">${t.acts.filter((a) => !['challenge', 'who'].includes(a) || S.profile.age !== 'little').map((a) => `<button class="act" data-a="${a}" style="--c:${t.color}">
      <span class="ae">${ACTS[a].e}</span><span class="at">${ACTS[a].t}</span>
      <span class="as">${[1, 2, 3].map((k) => (p[a] >= k ? '⭐' : '☆')).join('')}</span></button>`).join('')}</div>`,
  { title: t.title, back: renderHome });
  say(t.title);
  document.querySelectorAll('.act').forEach((b) => (b.onclick = () => { sfx.tap(); startAct(t, b.dataset.a); }));
}
function startAct(t, a) {
  if (limitReached()) return renderRest();
  ({ learn: runLearn, quiz: runQuiz, memory: runMemory, trace: runTrace, count: runCount, notes: runNotes, market: runMarket, challenge: runChallenge, notecards: runNoteCards, who: runWho }[a])(t, a);
}

/* ---------- Learn (flash cards) ---------- */
function runLearn(t) {
  let i = 0;
  const items = t.items;
  const show = () => {
    const it = items[i], l = local(it);
    const head = t.id === 'abc' ? `<div class="bigletter">${it.letter}<small>${it.letter.toLowerCase()}</small></div>` : '';
    const line = t.id === 'abc' ? `${it.letter} is for ${it.en}` : t.id === 'num' ? `${it.n} · ${it.en}` : it.en;
    const dots = t.id === 'num' ? `<div class="countrow">${Array(it.n).fill(`<span>${it.e}</span>`).join('')}</div>` : '';
    screen(`
      <div class="flash" style="--c:${t.color}">
        ${head}${t.id === 'abc' ? `<span class="vis big">${it.e}</span>` : visual(it, t, true)}${dots}
        <div class="word">${h(line)}</div>
        ${l ? `<div class="localword"><span class="lang">${LANGS[S.settings.lang]}</span>${h(l)}</div>` : ''}
        ${it.when ? `<div class="fact">💡 ${h(it.when)}</div>` : ''}
        ${it.fact ? `<div class="fact">${h(it.fact)}</div>` : ''}
        <button class="btn sound" id="hear">🔊 Hear it</button>
      </div>
      <div class="navrow"><button class="btn" id="prev" ${i === 0 ? 'disabled' : ''}>◀</button>
        <span class="count">${i + 1} / ${items.length}</span>
        <button class="btn primary" id="next">${i === items.length - 1 ? 'Finish ✔' : '▶'}</button></div>`,
    { title: `${t.title} · Learn`, back: () => renderTopic(t.id) });
    const speak = () => {
      if (t.id === 'abc') { say(`${it.letter}. ${it.letter} is for ${it.en}`); return; }
      if (t.id === 'num') { say(`${it.n}`); if (l) setTimeout(() => say(l, S.settings.lang), 900); return; }
      sayBoth(it);
      if (it.fact) setTimeout(() => say(it.fact), l ? 2800 : 1500);
    };
    document.getElementById('hear').onclick = speak;
    document.getElementById('prev').onclick = () => { i--; sfx.tap(); show(); };
    document.getElementById('next').onclick = () => { sfx.tap(); if (i < items.length - 1) { i++; show(); } else finish(t, 'learn', 3); };
    speak();
  };
  show();
}

/* ---------- Quiz (tap & find) ---------- */
function quizPrompt(t, it, useLocal) {
  if (t.id === 'abc') return { text: `Which one starts with ${it.letter}?`, speak: `Which one starts with ${it.letter}?`, big: it.letter };
  if (t.id === 'num') return { text: useLocal ? `Find ${local(it)}` : `Find number ${it.en.toLowerCase()}`, speak: useLocal ? null : `Find number ${it.n}`, local: useLocal ? local(it) : null };
  if (t.id === 'greet') return { text: `${it.when}, what do we say?`, speak: `${it.when}, what do we say?` };
  if (useLocal) return { text: `Find “${local(it)}”`, local: local(it) };
  return { text: `Find the ${it.en.toLowerCase()}`, speak: `Find the ${it.en}` };
}
function runQuiz(t) {
  const cfg = ageCfg();
  const rounds = Math.min(cfg.rounds, t.items.length + 3);
  let r = 0, mistakes = 0;
  const order = shuffle(t.items);
  const round = () => {
    const it = order[r % order.length];
    const others = shuffle(t.items.filter((x) => x !== it)).slice(0, Math.min(cfg.opts, t.items.length) - 1);
    const opts = shuffle([it, ...others]);
    const useLocal = S.profile.age !== 'little' && local(it) && t.id !== 'greet' && t.id !== 'abc' && Math.random() < 0.5;
    const pr = quizPrompt(t, it, useLocal);
    const label = t.id === 'greet';
    screen(`${progressDots(r, rounds)}
      <div class="prompt">${pr.big ? `<div class="bigletter sm">${pr.big}</div>` : ''}<div>${h(pr.text)}</div><button class="iconbtn" id="rep" aria-label="Hear again">🔊</button></div>
      <div class="opts n${opts.length}">${opts.map((o, k) => `<button class="opt" data-k="${k}">${visual(o, t)}${label ? `<span class="ol">${h(o.en)}</span>` : ''}</button>`).join('')}</div>`,
    { title: `${t.title} · Tap & Find`, back: () => renderTopic(t.id) });
    const speak = () => { if (pr.speak) say(pr.speak); if (pr.local) setTimeout(() => say(pr.local, S.settings.lang), pr.speak ? 1500 : 0); if (!pr.speak && pr.local) say('Find', 'en'); };
    document.getElementById('rep').onclick = speak; speak();
    let locked = false;
    document.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
      if (locked) return;
      const o = opts[+b.dataset.k];
      if (o === it) {
        locked = true; b.classList.add('right'); sfx.good(); toast(pick(CHEERS));
        say(t.id === 'abc' ? `${it.letter} is for ${it.en}` : t.id === 'num' ? `${it.n}` : it.en);
        setTimeout(() => { r++; r < rounds ? round() : finish(t, 'quiz', mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1); }, 1300);
      } else { mistakes++; b.classList.add('wrong'); sfx.bad(); toast(pick(TRYAGAIN), false); setTimeout(() => b.classList.remove('wrong'), 600); }
    }));
  };
  round();
}

/* ---------- Count ---------- */
function runCount(t) {
  const cfg = ageCfg();
  const max = S.profile.age === 'little' ? 5 : 10;
  const rounds = cfg.rounds; let r = 0, mistakes = 0;
  const round = () => {
    const n = 1 + Math.floor(Math.random() * max);
    const it = t.items[n - 1];
    const e = pick(t.items).e;
    const choices = shuffle([n, ...shuffle(Array.from({ length: max }, (_, k) => k + 1).filter((x) => x !== n)).slice(0, cfg.opts - 1)]);
    screen(`${progressDots(r, rounds)}
      <div class="prompt"><div>How many can you count?</div><button class="iconbtn" id="rep">🔊</button></div>
      <div class="countbox">${Array(n).fill(0).map((_, k) => `<button class="cobj" data-k="${k}">${e}</button>`).join('')}</div>
      <div class="opts n${choices.length} numopts">${choices.map((c) => `<button class="opt" data-v="${c}"><span class="vis numeral">${c}</span></button>`).join('')}</div>`,
    { title: '123 · Count', back: () => renderTopic(t.id) });
    say('How many can you count? Tap each one.');
    document.getElementById('rep').onclick = () => say('How many can you count?');
    let tapped = 0;
    document.querySelectorAll('.cobj').forEach((b) => (b.onclick = () => {
      if (b.classList.contains('counted')) return;
      b.classList.add('counted'); tapped++; b.dataset.n = tapped; sfx.tap(); say(String(tapped));
    }));
    let locked = false;
    document.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
      if (locked) return;
      if (+b.dataset.v === n) {
        locked = true; b.classList.add('right'); sfx.good(); toast(pick(CHEERS));
        const l = local(it); say(`${n}!`); if (l) setTimeout(() => say(l, S.settings.lang), 800);
        setTimeout(() => { r++; r < rounds ? round() : finish(t, 'count', mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1); }, 1500);
      } else { mistakes++; b.classList.add('wrong'); sfx.bad(); toast('Count again!', false); setTimeout(() => b.classList.remove('wrong'), 600); }
    }));
  };
  round();
}

/* ---------- Memory match ---------- */
function runMemory(t) {
  const cfg = ageCfg();
  const chosen = shuffle(t.items).slice(0, cfg.pairs);
  const wordMode = S.profile.age !== 'little';
  const cards = shuffle(chosen.flatMap((it, k) => {
    const a = { k, html: t.id === 'abc' ? `<span class="vis">${it.e}</span>` : visual(it, t) };
    let bHtml = a.html;
    if (wordMode) {
      const w = t.id === 'abc' ? it.letter : t.id === 'num' ? (local(it) || it.en) : (local(it) || it.en);
      bHtml = `<span class="cw">${h(w)}</span>`;
    }
    return [a, { k, html: bHtml }];
  }));
  let open = [], matched = 0, moves = 0, locked = false;
  screen(`<div class="prompt"><div>Find the pairs!</div></div>
    <div class="mem m${cards.length}">${cards.map((c, i) => `<button class="mcard" data-i="${i}"><span class="back">?</span><span class="front">${c.html}</span></button>`).join('')}</div>
    <div class="count" id="mv">Moves: 0</div>`, { title: `${t.title} · Memory`, back: () => renderTopic(t.id) });
  say(wordMode ? 'Match each picture with its word!' : 'Find the matching pairs!');
  document.querySelectorAll('.mcard').forEach((b) => (b.onclick = () => {
    if (locked || b.classList.contains('flip')) return;
    b.classList.add('flip'); sfx.tap(); open.push(b);
    if (open.length === 2) {
      moves++; document.getElementById('mv').textContent = 'Moves: ' + moves;
      const [x, y] = open; open = [];
      if (cards[x.dataset.i].k === cards[y.dataset.i].k) {
        matched++; x.classList.add('matched'); y.classList.add('matched'); sfx.good();
        const it = chosen[cards[x.dataset.i].k]; say(t.id === 'num' ? String(it.n) : it.en);
        if (matched === chosen.length) setTimeout(() => finish(t, 'memory', moves <= chosen.length + 2 ? 3 : moves <= chosen.length * 2 ? 2 : 1), 900);
      } else { locked = true; setTimeout(() => { x.classList.remove('flip'); y.classList.remove('flip'); locked = false; }, 900); }
    }
  }));
}

/* ---------- Trace letters ---------- */
function runTrace(t) {
  const letters = shuffle(t.items).slice(0, 3);
  let i = 0;
  const show = () => {
    const it = letters[i];
    screen(`${progressDots(i, letters.length)}
      <div class="prompt"><div>Trace the letter <b>${it.letter}</b> with your finger</div><button class="iconbtn" id="rep">🔊</button></div>
      <div class="tracewrap"><canvas id="cv"></canvas></div>
      <div class="navrow"><button class="btn" id="clr">🧽 Clear</button><span class="count">${it.e} ${h(it.en)}</span><button class="btn primary" id="chk">Done ✔</button></div>`,
    { title: 'ABC · Trace', back: () => renderTopic(t.id) });
    say(`Trace the letter ${it.letter}. ${it.letter} is for ${it.en}`);
    document.getElementById('rep').onclick = () => say(`${it.letter}. ${it.letter} is for ${it.en}`);
    const cv = document.getElementById('cv'), wrap = cv.parentElement;
    const size = Math.min(wrap.clientWidth, 360), dpr = window.devicePixelRatio || 1;
    cv.style.width = cv.style.height = size + 'px'; cv.width = cv.height = size * dpr;
    const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
    const font = `900 ${size * 0.8}px "Baloo 2", "Arial Rounded MT Bold", Arial, sans-serif`;
    // Target mask
    const mk = document.createElement('canvas'); mk.width = mk.height = size;
    const mctx = mk.getContext('2d'); mctx.font = font; mctx.textAlign = 'center'; mctx.textBaseline = 'middle';
    mctx.fillText(it.letter, size / 2, size * 0.54);
    const target = mctx.getImageData(0, 0, size, size).data;
    // User strokes
    const us = document.createElement('canvas'); us.width = us.height = size;
    const uctx = us.getContext('2d'); uctx.lineCap = uctx.lineJoin = 'round'; uctx.lineWidth = size * 0.11; uctx.strokeStyle = '#000';
    const draw = () => {
      ctx.clearRect(0, 0, size, size);
      ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffe9c7'; ctx.fillText(it.letter, size / 2, size * 0.54);
      ctx.setLineDash([8, 8]); ctx.lineWidth = 3; ctx.strokeStyle = '#f59e0b'; ctx.strokeText(it.letter, size / 2, size * 0.54); ctx.setLineDash([]);
      ctx.globalAlpha = 0.85; ctx.drawImage(us, 0, 0, size, size); ctx.globalAlpha = 1;
    };
    uctx.strokeStyle = t.color; // user strokes in the topic colour
    draw();
    let drawing = false, last = null;
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.onpointerdown = (e) => { drawing = true; last = pos(e); cv.setPointerCapture(e.pointerId); uctx.beginPath(); uctx.arc(last[0], last[1], uctx.lineWidth / 2, 0, Math.PI * 2); uctx.fillStyle = t.color; uctx.fill(); draw(); };
    cv.onpointermove = (e) => { if (!drawing) return; const p = pos(e); uctx.beginPath(); uctx.moveTo(last[0], last[1]); uctx.lineTo(p[0], p[1]); uctx.stroke(); last = p; draw(); };
    cv.onpointerup = cv.onpointercancel = () => { drawing = false; };
    document.getElementById('clr').onclick = () => { uctx.clearRect(0, 0, size, size); draw(); };
    document.getElementById('chk').onclick = () => {
      const u = uctx.getImageData(0, 0, size, size).data;
      let tot = 0, cov = 0, ink = 0, off = 0;
      for (let p = 3; p < u.length; p += 16) {
        const inT = target[p] > 0, inU = u[p] > 0;
        if (inT) { tot++; if (inU) cov++; }
        if (inU) { ink++; if (!inT) off++; }
      }
      const coverage = tot ? cov / tot : 0, outside = ink ? off / ink : 1;
      if (coverage > 0.5 && outside < 0.6) {
        sfx.good(); toast(pick(CHEERS)); say(`Great tracing! ${it.letter}!`);
        setTimeout(() => { i++; i < letters.length ? show() : finish(t, 'trace', 3); }, 1200);
      } else { sfx.bad(); toast(coverage <= 0.5 ? 'Trace more of the letter!' : 'Stay on the letter!', false); say(coverage <= 0.5 ? 'Keep going! Trace more of the letter.' : 'Try to stay on the letter.'); }
    };
  };
  show();
}

/* ---------- Naira: know your notes ---------- */
function runNotes(t) {
  const cfg = ageCfg();
  const pool = NOTES.filter((n) => n.v <= cfg.notesMax);
  const rounds = cfg.rounds; let r = 0, mistakes = 0;
  const round = () => {
    const n = pick(pool);
    const opts = shuffle([n, ...shuffle(pool.filter((x) => x !== n)).slice(0, Math.min(cfg.opts, pool.length) - 1)]);
    screen(`${progressDots(r, rounds)}
      <div class="prompt"><div>Find the <b>${naira(n.v)}</b> note</div><button class="iconbtn" id="rep">🔊</button></div>
      <div class="notes">${opts.map((o) => noteHTML(o, '', { hideValue: true })).join('')}</div>`, { title: 'Know your Naira', back: () => renderTopic(t.id) });
    const sp = () => say(`Find the ${n.v} naira note`); sp(); document.getElementById('rep').onclick = sp;
    let locked = false;
    document.querySelectorAll('.note').forEach((b) => (b.onclick = () => {
      if (locked) return;
      if (+b.dataset.v === n.v) { locked = true; b.classList.add('right'); sfx.good(); toast(pick(CHEERS)); say(`${n.v} naira!`);
        setTimeout(() => { r++; r < rounds ? round() : finish(t, 'notes', mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1); }, 1200);
      } else { mistakes++; b.classList.add('wrong'); sfx.bad(); toast(pick(TRYAGAIN), false); setTimeout(() => b.classList.remove('wrong'), 600); }
    }));
  };
  round();
}

/* ---------- Naira: meet the notes (learn cards) ---------- */
function runNoteCards(t) {
  let i = 0;
  const show = () => {
    const n = NOTES[i];
    const many = 1000 / n.v;
    screen(`
      <div class="flash" style="--c:${t.color}">
        <div class="notes">${noteHTML(n, 'huge', { name: true })}</div>
        <div class="word">${naira(n.v)}</div>
        <div class="localword"><span class="lang">Say it</span>${h(n.words)}</div>
        <div class="fact"><b>On this note:</b> ${h(n.who)}</div>
        <div class="fact">${h(n.fact)}</div>
        <div class="fact">💡 ${Number.isInteger(many) ? `${many} of these make ${naira(1000)}.` : ''}</div>
        <button class="btn sound" id="hear">🔊 Hear it</button>
      </div>
      ${notePhotos[n.v] ? '' : '<p class="center sub">Grown-ups can add a photo of a real note in 🔒 Grown-ups → Naira photos.</p>'}
      <div class="navrow"><button class="btn" id="prev" ${i === 0 ? 'disabled' : ''}>◀</button>
        <span class="count">${i + 1} / ${NOTES.length}</span>
        <button class="btn primary" id="next">${i === NOTES.length - 1 ? 'Finish ✔' : '▶'}</button></div>`,
    { title: 'Meet the Notes', back: () => renderTopic(t.id) });
    const speak = () => say(`${n.words}. On this note: ${n.who}. ${n.fact}`);
    document.getElementById('hear').onclick = speak;
    document.getElementById('prev').onclick = () => { i--; sfx.tap(); show(); };
    document.getElementById('next').onclick = () => { sfx.tap(); if (i < NOTES.length - 1) { i++; show(); } else finish(t, 'notecards', 3); };
    speak();
  };
  show();
}

/* ---------- Naira: who is on the note? ---------- */
function runWho(t) {
  const cfg = ageCfg();
  const rounds = Math.min(cfg.rounds, 8); let r = 0, mistakes = 0;
  const order = shuffle(NOTES);
  const round = () => {
    const n = order[r % order.length];
    const others = shuffle(NOTES.filter((x) => x !== n)).slice(0, 3);
    const byName = Math.random() < 0.5; // A: show note, pick the name.  B: show name, pick the note.
    const opts = shuffle([n, ...others]);
    const prompt = byName ? `Who is on this note?` : `Which note has ${n.who} on it?`;
    screen(`${progressDots(r, rounds)}
      <div class="prompt"><div>${h(prompt)}</div><button class="iconbtn" id="rep">🔊</button></div>
      ${byName ? `<div class="notes">${noteHTML(n, 'huge')}</div><div class="answers">${opts.map((o) => `<button class="btn answer" data-v="${o.v}">${h(o.who)}</button>`).join('')}</div>`
               : `<div class="notes">${opts.map((o) => noteHTML(o)).join('')}</div>`}
      <div id="why"></div>`, { title: 'Who is on the note?', back: () => renderTopic(t.id) });
    const sp = () => say(byName ? `Who is on the ${n.v} naira note?` : prompt); sp(); document.getElementById('rep').onclick = sp;
    let over = false;
    const pickEls = byName ? document.querySelectorAll('.answer') : document.querySelectorAll('.notes .note');
    pickEls.forEach((b) => (b.onclick = () => {
      if (over || b.classList.contains('wrong')) return;
      if (+b.dataset.v === n.v) {
        over = true; b.classList.add('right'); sfx.good();
        document.getElementById('why').innerHTML = `<div class="whybox good"><b>${pick(CHEERS)}</b> ${h(n.who)} is on the ${naira(n.v)} note. ${h(n.fact)}</div>
          <button class="btn primary wide" id="nextq">${r === rounds - 1 ? 'See my stars ⭐' : 'Next ▶'}</button>`;
        say(`${n.who} is on the ${n.v} naira note. ${n.fact}`);
        document.getElementById('nextq').onclick = () => { r++; sfx.tap(); r < rounds ? round() : finish(t, 'who', mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1); };
      } else { mistakes++; b.classList.add('wrong'); sfx.bad(); toast(pick(TRYAGAIN), false); }
    }));
  };
  round();
}

/* ---------- Naira: market shopping ---------- */
function runMarket(t) {
  const cfg = ageCfg();
  const rounds = Math.min(cfg.rounds, 6); let r = 0, mistakes = 0;
  const wallet = NOTES.filter((n) => n.v <= Math.max(cfg.notesMax, 100));
  const items = shuffle(MARKET);
  const round = () => {
    // Pick an item whose price can be made with the wallet notes.
    const it = items[r % items.length];
    let price = it.p[cfg.priceIdx];
    if (price % 10) price = Math.round(price / 10) * 10;
    let paid = [];
    const render = () => {
      const sum = paid.reduce((a, b) => a + b, 0);
      screen(`${progressDots(r, rounds)}
        <div class="stall"><span class="se">${it.e}</span><div><div class="sn">${h(it.en)}</div><div class="sp">${naira(price)}</div></div><span class="seller">👩🏾‍🦱</span></div>
        <div class="prompt sm"><div>Pay exactly <b>${naira(price)}</b>. Tap your notes!</div><button class="iconbtn" id="rep">🔊</button></div>
        <div class="tray"><div class="trayl">You are paying: <b>${naira(sum)}</b></div><div class="notes small" id="tray">${paid.map((v, k) => noteHTML(NOTES.find((n) => n.v === v), 'tiny').replace('class="note', `data-k="${k}" class="note`)).join('') || '<span class="hint">Your notes go here</span>'}</div></div>
        <div class="trayl">Your purse 👛 (tap to pay)</div>
        <div class="notes" id="wal">${wallet.map((n) => noteHTML(n)).join('')}</div>
        <button class="btn primary wide" id="pay" ${sum ? '' : 'disabled'}>Pay ✔</button>`,
      { title: 'Market Shopping', back: () => renderTopic(t.id), cls: paid.length ? 'still' : '' });
      const sp = () => say(`${it.en} costs ${price} naira. Pay exactly ${price} naira.`);
      document.getElementById('rep').onclick = sp;
      if (!paid.length) sp();
      document.querySelectorAll('#wal .note').forEach((b) => (b.onclick = () => { sfx.tap(); paid.push(+b.dataset.v); say(`${paid.reduce((a, c) => a + c, 0)}`); render(); }));
      document.querySelectorAll('#tray .note').forEach((b) => (b.onclick = () => { sfx.tap(); paid.splice(+b.dataset.k, 1); render(); }));
      document.getElementById('pay').onclick = () => {
        if (sum === price) {
          sfx.win(); toast('Thank you, customer! 😄'); say(`Correct! You paid ${price} naira. Thank you!`);
          setTimeout(() => { r++; r < rounds ? round() : finish(t, 'market', mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1); }, 1700);
        } else {
          mistakes++; sfx.bad();
          const msg = sum > price ? `That is too much! Take back ${sum - price} naira.` : `Not enough. Add ${price - sum} naira more.`;
          toast(sum > price ? 'Too much!' : 'Not enough!', false); say(msg);
        }
      };
    };
    render();
  };
  round();
}

/* ---------- Stories ---------- */
function renderStories() {
  const p = S.progress.story || {};
  screen(`<div class="topic-hero" style="--c:#8b5cf6"><span>📖</span><h2>Story Time</h2></div>
    <div class="acts">${STORIES.map((s, i) => `<button class="act" data-i="${i}" style="--c:#8b5cf6"><span class="ae">${s.cover}</span><span class="at">${h(s.title)}</span><span class="ameta">📍 ${h(s.place)} · ${s.pages.length} pages · ${s.qs.length} questions</span><span class="as">${p['s' + i] ? '⭐'.repeat(p['s' + i]) : '☆☆☆'}</span></button>`).join('')}</div>`,
  { title: 'Story Time', back: renderHome });
  say('Story time! Pick a story.');
  document.querySelectorAll('.act').forEach((b) => (b.onclick = () => { sfx.tap(); runStory(+b.dataset.i); }));
}
function runStory(si) {
  const st = STORIES[si]; let i = 0;
  const t = topicById('story');
  const page = () => {
    if (i === st.pages.length) return question();
    const pg = st.pages[i];
    screen(`${progressDots(i, st.pages.length + 1)}
      <div class="storypage"><div class="scene">${pg.s}</div><p>${h(pg.t)}</p><button class="btn sound" id="read">🔊 Read to me</button></div>
      <div class="navrow"><button class="btn" id="prev" ${i === 0 ? 'disabled' : ''}>◀</button><span class="count">${i + 1} / ${st.pages.length}</span><button class="btn primary" id="next">▶</button></div>`,
    { title: st.title, back: renderStories });
    say(pg.t);
    document.getElementById('read').onclick = () => say(pg.t);
    document.getElementById('prev').onclick = () => { i--; page(); };
    document.getElementById('next').onclick = () => { i++; sfx.tap(); page(); };
  };
  // Questions: warm-up first, then harder. Little ones get fewer, easier questions.
  const age = S.profile.age;
  const pool = st.qs.filter((q) => age !== 'little' || q.lv <= 2);
  const count = { little: 4, middle: 6, big: 8 }[age] || 6;
  const hard = pool.filter((q) => q.lv === 3), easy = pool.filter((q) => q.lv < 3);
  const chosen = (age === 'middle' ? [...shuffle(easy).slice(0, Math.max(0, count - hard.length)), ...hard] : pool.slice(0, count))
    .slice(0, count).sort((a, b) => a.lv - b.lv);
  const lookBack = () => modal(`<h2>📖 ${h(st.title)}</h2><div class="lookback">${st.pages.map((p, k) => `<p><b>${k + 1}.</b> ${h(p.t)}</p>`).join('')}</div>`);
  const question = () => runQuestions({ title: st.title, qs: chosen, nOpts: age === 'little' ? 3 : 4, back: renderStories, lookBack,
    done: (stars, note) => finish(t, 's' + si, stars, renderStories, note) });
  page();
}

/* ---------- Shared multiple-choice quiz (stories + Brain Challenge) ---------- */
function runQuestions({ title, qs, nOpts = 4, back, lookBack, done }) {
  let qi = 0, firstTry = 0;
  const question = () => {
    if (qi === qs.length) {
      const ratio = firstTry / qs.length;
      return done(ratio >= 0.85 ? 3 : ratio >= 0.6 ? 2 : 1, `You got ${firstTry} of ${qs.length} questions right the first time!`);
    }
    const q = qs[qi];
    const opts = shuffle([{ o: q.o[0], ok: true }, ...shuffle(q.o.slice(1)).slice(0, nOpts - 1).map((o) => ({ o, ok: false }))]);
    let tries = 0, over = false;
    const tag = q.lv ? ['', '🧠 Remember', '🔎 Understand', '🔥 Think hard'][q.lv] : '';
    screen(`${progressDots(qi, qs.length)}
      <div class="qhead">${tag ? `<span class="lvtag lv${q.lv}">${tag}</span>` : '<span></span>'}<span class="count">Question ${qi + 1} of ${qs.length}</span></div>
      <div class="prompt qprompt"><div>${h(q.q)}</div><button class="iconbtn" id="rep" aria-label="Hear again">🔊</button></div>
      <div class="answers">${opts.map((x, k) => `<button class="btn answer" data-k="${k}">${h(x.o)}</button>`).join('')}</div>
      <div id="why"></div>
      ${lookBack ? '<button class="btn wide" id="look">📖 Look back at the story</button>' : ''}`,
    { title, back });
    say(q.q); document.getElementById('rep').onclick = () => say(q.q);
    if (lookBack) document.getElementById('look').onclick = lookBack;
    const reveal = (good) => {
      over = true;
      document.querySelectorAll('.answer').forEach((b) => { b.disabled = !opts[+b.dataset.k].ok; if (opts[+b.dataset.k].ok) b.classList.add('right'); });
      document.getElementById('why').innerHTML = `<div class="whybox ${good ? 'good' : ''}"><b>${good ? pick(CHEERS) : 'Here is the answer:'}</b> ${h(q.why)}</div>
        <button class="btn primary wide" id="nextq">${qi === qs.length - 1 ? 'See my stars ⭐' : 'Next question ▶'}</button>`;
      say((good ? pick(CHEERS) + ' ' : 'The answer is: ' + q.o[0] + '. ') + q.why);
      document.getElementById('nextq').onclick = () => { qi++; sfx.tap(); question(); };
    };
    document.querySelectorAll('.answer').forEach((b) => (b.onclick = () => {
      if (over || b.classList.contains('wrong')) return;
      if (opts[+b.dataset.k].ok) { if (tries === 0) firstTry++; sfx.good(); reveal(true); }
      else {
        tries++; b.classList.add('wrong'); sfx.bad();
        if (tries >= 2) reveal(false); else { say('Not quite. Think again!'); toast('Think again!', false); }
      }
    }));
  };
  question();
}

/* ---------- Brain Challenge (ages 5–8) ---------- */
function runChallenge(t) {
  const big = S.profile.age === 'big';
  const qs = CHALLENGE.make(t.id, big ? 3 : 2, big ? 10 : 8);
  if (!qs.length) { toast('No questions yet', false); return renderTopic(t.id); }
  runQuestions({ title: `${t.title} · Brain Challenge`, qs, back: () => renderTopic(t.id), done: (stars, note) => finish(t, 'challenge', stars, null, note) });
}

/* ---------- Rewards ---------- */
function updateStreak() {
  const d = todayStr();
  if (S.streak.last === d) return;
  const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  S.streak.count = S.streak.last === y ? S.streak.count + 1 : 1;
  S.streak.last = d;
}
function finish(t, act, stars, backFn, note) {
  S.progress[t.id] = S.progress[t.id] || {};
  const prev = S.progress[t.id][act] || 0;
  S.progress[t.id][act] = Math.max(prev, stars);
  const before = Math.floor(S.stars / 5);
  S.stars += stars;
  updateStreak();
  let newSticker = null;
  if (Math.floor(S.stars / 5) > before) {
    const left = STICKERS.filter((x) => !S.stickers.includes(x));
    if (left.length) { newSticker = left[0]; S.stickers.push(newSticker); }
  }
  save();
  const back = backFn || (() => renderTopic(t.id));
  screen(`<div class="reward">
      ${MASCOT}
      <h2>${pick(['Well done', 'Brilliant', 'Super', 'Fantastic'])}, ${h(S.profile.name)}!</h2>
      <div class="stars">${[1, 2, 3].map((k) => `<span class="${k <= stars ? 'on' : ''}" style="animation-delay:${k * 0.25}s">⭐</span>`).join('')}</div>
      ${note ? `<p class="scoreline">${h(note)}</p>` : ''}<p class="sub">+${stars} stars · ${S.stars} in total</p>
      ${newSticker ? `<div class="newsticker"><span>${newSticker}</span>New sticker unlocked!</div>` : `<p class="sub">${5 - (S.stars % 5)} more ⭐ to your next sticker</p>`}
      <div class="navrow"><button class="btn" id="again">🔁 Again</button><button class="btn primary" id="done">Continue ▶</button></div>
    </div>`, { title: t.title, back });
  confetti(); sfx.win(); say(`Well done ${S.profile.name}! You got ${stars} stars!${newSticker ? ' You unlocked a new sticker!' : ''}`);
  document.getElementById('done').onclick = back;
  document.getElementById('again').onclick = () => (act.startsWith('s') && t.id === 'story' ? runStory(+act.slice(1)) : startAct(t, act));
}
function confetti() {
  const colors = ['#0e9f6e', '#facc15', '#ff7a45', '#3b82f6', '#ec4899', '#a855f7'];
  const box = document.createElement('div'); box.className = 'confetti';
  for (let i = 0; i < 60; i++) {
    const s = document.createElement('i');
    s.style.left = Math.random() * 100 + '%'; s.style.background = colors[i % colors.length];
    s.style.animationDelay = Math.random() * 0.6 + 's'; s.style.animationDuration = 1.6 + Math.random() * 1.4 + 's';
    s.style.transform = `rotate(${Math.random() * 360}deg)`; box.appendChild(s);
  }
  document.body.appendChild(box); setTimeout(() => box.remove(), 3500);
}
function renderStickers() {
  screen(`<div class="topic-hero" style="--c:#f59e0b"><span>🏅</span><h2>My Sticker Book</h2></div>
    <p class="center sub">Every 5 ⭐ unlocks a new sticker. You have ${S.stickers.length} of ${STICKERS.length}.</p>
    <div class="stickers">${STICKERS.map((s) => `<div class="sticker ${S.stickers.includes(s) ? 'got' : ''}">${S.stickers.includes(s) ? s : '❔'}</div>`).join('')}</div>`,
  { title: 'Stickers', back: renderHome });
  document.querySelectorAll('.sticker.got').forEach((b) => (b.onclick = () => { sfx.drum(); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }));
}

/* ---------- Modal ---------- */
function modal(html) {
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="modal-box">${html}<button class="btn primary wide" id="mclose">OK</button></div>`;
  document.body.appendChild(m);
  m.querySelector('#mclose').onclick = () => m.remove();
  m.onclick = (e) => { if (e.target === m) m.remove(); };
}

/* ---------- Grown-ups ---------- */
function renderGate(next = renderParent) {
  const a = 3 + Math.floor(Math.random() * 7), b = 3 + Math.floor(Math.random() * 7);
  screen(`<div class="card form center"><h2>🔒 For grown-ups</h2><p>What is <b>${a} × ${b}</b>?</p>
    <input id="ans" type="number" inputmode="numeric" class="center" autocomplete="off"><button class="btn primary" id="ok">Enter</button></div>`,
  { title: 'Grown-ups', back: renderHome });
  const ok = () => { if (+document.getElementById('ans').value === a * b) next(); else { sfx.bad(); toast('Not quite', false); renderGate(next); } };
  document.getElementById('ok').onclick = ok;
  document.getElementById('ans').onkeydown = (e) => { if (e.key === 'Enter') ok(); };
}
function renderParent() {
  const mins = Math.round(S.time.secs / 60);
  const rows = TOPICS.map((t) => {
    const p = S.progress[t.id] || {};
    const acts = t.id === 'story' ? STORIES.map((_, i) => 's' + i) : t.acts;
    const done = acts.filter((a) => p[a]).length;
    return `<div class="prow"><span>${t.emoji} ${h(t.title)}</span><span class="tp"><i style="width:${Math.round((done / acts.length) * 100)}%;background:${t.color}"></i></span><span>${done}/${acts.length}</span></div>`;
  }).join('');
  const sel = (id, opts, val) => `<select id="${id}">${opts.map(([v, l]) => `<option value="${v}" ${String(v) === String(val) ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  screen(`
    <div class="card"><h3>👤 ${h(S.profile.name)} ${S.profile.avatar}</h3>
      <div class="statrow"><div><b>${S.stars}</b>stars</div><div><b>${S.streak.count || 0}</b>day streak</div><div><b>${mins}</b>min today</div><div><b>${S.stickers.length}</b>stickers</div></div></div>
    <div class="card"><h3>📊 Progress</h3>${rows}</div>
    <div class="card form"><h3>⚙️ Settings</h3>
      <label>Child's name</label><input id="pname" maxlength="16" value="${h(S.profile.name)}">
      <label>Age group</label>${sel('page', [['little', '2–4 years'], ['middle', '5–6 years'], ['big', '7–8 years']], S.profile.age)}
      <label>Second language</label>${sel('plang', [...Object.entries(LANGS), ['none', 'English only']], S.settings.lang)}
      <label>Voice speed</label>${sel('prate', [[0.75, 'Slow'], [0.9, 'Normal'], [1.05, 'Fast']], S.settings.rate)}
      <label>Sound &amp; voice</label>${sel('psound', [[1, 'On'], [0, 'Off']], S.settings.sound ? 1 : 0)}
      <label>Daily play limit</label>${sel('plimit', [[0, 'No limit'], [15, '15 minutes'], [30, '30 minutes'], [45, '45 minutes'], [60, '1 hour']], S.settings.limit)}
      <button class="btn primary" id="psave">Save settings</button>
    </div>
    <div class="card"><h3>📸 Naira photos</h3>
      <p class="sub">Take a photo of the FRONT of each real note you have at home: lay it flat and fill the screen. The games will then use your real notes. Photos stay on this phone only and are never uploaded.</p>
      <div class="photogrid">${NOTES.map((n) => `<div class="photocell">
        ${notePhotos[n.v] ? `<img src="${notePhotos[n.v]}" alt="${naira(n.v)} photo">` : `<div class="nophoto">${naira(n.v)}</div>`}
        <label class="btn small">${notePhotos[n.v] ? 'Change' : '📸 Add'}<input type="file" accept="image/*" capture="environment" data-v="${n.v}" hidden></label>
        ${notePhotos[n.v] ? `<button class="btn small danger" data-del="${n.v}">Remove</button>` : ''}</div>`).join('')}</div>
    </div>
    <div class="card"><h3>🔐 Privacy</h3><p class="sub">Akada Kids has no ads, no accounts and no tracking. Progress is saved only on this device.</p>
      <button class="btn danger" id="preset">Reset all progress</button></div>`,
  { title: 'Grown-ups', back: renderHome });
  document.getElementById('psave').onclick = () => {
    S.profile.name = document.getElementById('pname').value.trim() || S.profile.name;
    S.profile.age = document.getElementById('page').value;
    S.settings.lang = document.getElementById('plang').value;
    S.settings.rate = +document.getElementById('prate').value;
    S.settings.sound = document.getElementById('psound').value === '1';
    S.settings.limit = +document.getElementById('plimit').value;
    S.time.override = false; save(); toast('Saved ✔'); renderParent();
  };
  document.querySelectorAll('.photocell input[type=file]').forEach((inp) => (inp.onchange = async () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    try {
      notePhotos[inp.dataset.v] = await shrinkPhoto(f);
      if (!saveNotePhotos()) { delete notePhotos[inp.dataset.v]; toast('Phone storage is full', false); } else toast('Photo saved ✔');
    } catch (e) { toast('Could not read that photo', false); }
    renderParent();
  }));
  document.querySelectorAll('[data-del]').forEach((b) => (b.onclick = () => { delete notePhotos[b.dataset.del]; saveNotePhotos(); renderParent(); }));
  document.getElementById('preset').onclick = () => {
    if (confirm('Erase all stars, stickers, progress and naira photos on this device?')) { localStorage.removeItem(KEY); localStorage.removeItem(PHOTO_KEY); notePhotos = {}; S = load(); renderOnboard(); }
  };
}

// Make the photo small (and landscape) so it fits in the phone's storage.
function shrinkPhoto(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const rotate = img.height > img.width;
      const W = rotate ? img.height : img.width, H = rotate ? img.width : img.height;
      const scale = Math.min(1, 560 / W);
      const c = document.createElement('canvas'); c.width = Math.round(W * scale); c.height = Math.round(H * scale);
      const ctx = c.getContext('2d');
      if (rotate) { ctx.translate(c.width, 0); ctx.rotate(Math.PI / 2); ctx.drawImage(img, 0, 0, c.height, c.width); }
      else ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src); resolve(c.toDataURL('image/jpeg', 0.72));
    };
    img.onerror = reject; img.src = URL.createObjectURL(file);
  });
}

/* ---------- Screen time ---------- */
function rollDay() { if (S.time.date !== todayStr()) S.time = { date: todayStr(), secs: 0, override: false }; }
function limitReached() { rollDay(); return S.settings.limit > 0 && !S.time.override && S.time.secs >= S.settings.limit * 60; }
setInterval(() => {
  if (document.hidden || !S.profile) return;
  rollDay(); S.time.secs += 10; save();
  if (limitReached() && !document.querySelector('.rest') && !document.querySelector('.bar-title')?.textContent.includes('Grown-ups')) renderRest();
}, 10000);
function renderRest() {
  screen(`<div class="reward rest">${MASCOT}<h2>Time to rest, ${h(S.profile.name)}! 😴</h2>
    <p class="sub">You played so well today. Go and play outside, drink water, and come back tomorrow!</p>
    <button class="btn" id="more">🔒 Grown-up: allow more time</button></div>`, { title: 'Rest time' });
  say(`Time to rest, ${S.profile.name}! See you tomorrow.`);
  document.getElementById('more').onclick = () => renderGate(() => { S.time.override = true; save(); renderHome(); });
}

/* ---------- Boot ---------- */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
renderHome();
