/* =========================================================
   よりみちタウン — shunpedesu.github.io
   データは works.json。新作は works の先頭に1件足すだけ。
   ========================================================= */
(() => {
  'use strict';

  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* noop */ } },
  };
  const sess = {
    get(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch { /* noop */ } },
  };

  /* ---------------- pixel sprites ---------------- */
  const PAL = {
    K: '#1d1d24', S: '#f4c79d', H: '#3b2a1e', R: '#ff8a3a', r: '#c9601f', B: '#34507a', G: '#222',
    W: '#fff', g: '#9aa3ab', d: '#6b7379', p: '#f39ab1', w: '#e9eef2',
  };
  function pix(rows, flip = false) {
    const h = rows.length, w = rows[0].length;
    let out = '';
    rows.forEach((row, y) => {
      let x = 0;
      while (x < w) {
        const c = row[x];
        if (c === '.') { x++; continue; }
        let n = 1;
        while (x + n < w && row[x + n] === c) n++;
        out += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${PAL[c]}"/>`;
        x += n;
      }
    });
    return `<svg viewBox="-2 -1 ${w + 4} ${h + 2}" xmlns="http://www.w3.org/2000/svg"${flip ? ' style="transform:scaleX(-1)"' : ''}>${out}</svg>`;
  }
  const HEAD_D = ['....HHHH....', '...HHHHHH...', '..HHHHHHHH..', '..HSSSSSSH..', '..SKSSSSKS..', '..SSSSSSSS..', '...SSppSS...'];
  const HEAD_U = ['....HHHH....', '...HHHHHH...', '..HHHHHHHH..', '..HHHHHHHH..', '..HHHHHHHH..', '..SHHHHHHS..', '...SSSSSS...'];
  const HEAD_S = ['....HHHH....', '...HHHHHH...', '..HHHHHHHH..', '..HHHSSSSS..', '..HHHSSSKS..', '..HHSSSSSS..', '...SSSSSS...'];
  const BODY_F = ['..RRRRRRRR..', '.SRRRRRRRRS.', '.SRRRrrRRRS.', '..BBBBBBBB..'];
  const BODY_S = ['...RRRRRR...', '...RRRRSR...', '...RRRRSR...', '...BBBBBB...'];
  const LEG_F = [['..BBB..BBB..', '...BB..BB...', '...GG..GG...'], ['..BBB..BBB..', '..BB....BB..', '..GG.....GG.']];
  const LEG_S = [['...BB..BB...', '...BB..BB...', '...GG..GG...'], ['..BB....BB..', '.BB......BB.', '.GG......GG.']];
  const HERO = {
    down: [0, 1].map((f) => pix([...HEAD_D, ...BODY_F, ...LEG_F[f]])),
    up: [0, 1].map((f) => pix([...HEAD_U, ...BODY_F, ...LEG_F[f]])),
    right: [0, 1].map((f) => pix([...HEAD_S, ...BODY_S, ...LEG_S[f]])),
  };
  HERO.left = [0, 1].map((f) => pix([...HEAD_S, ...BODY_S, ...LEG_S[f]], true));
  const SEKIBO = pix(['...ww...', '..gggg..', '..gggg..', '..gggg..', '..gKgK..', '..gggg..', '..gppg..', '..gggg..', '..gggg..', '..gggg..', '.gggggg.', '.dddddd.', '..dddd..']);

  /* ---------------- building art (SVG, 16px/tile) ---------------- */
  function house(W, H, c, extra = '') {
    const roofH = 14;
    const wallY = roofH;
    const wallH = H - roofH - 2;
    let s = `<rect x="2" y="${H - 3}" width="${W - 4}" height="3" fill="rgba(0,0,0,.25)"/>`;
    s += `<rect x="3" y="${wallY}" width="${W - 6}" height="${wallH}" fill="${c.wall}"/>`;
    s += `<rect x="3" y="${H - 5}" width="${W - 6}" height="3" fill="${c.wallD}"/>`;
    // roof
    s += `<rect x="0" y="4" width="${W}" height="${roofH - 3}" fill="${c.roof}"/>`;
    s += `<rect x="2" y="2" width="${W - 4}" height="3" fill="${c.roof2}"/>`;
    for (let y = 7; y < roofH; y += 3) s += `<rect x="0" y="${y}" width="${W}" height="1" fill="${c.roofD}"/>`;
    s += `<rect x="0" y="${roofH}" width="${W}" height="1" fill="#000" opacity=".25"/>`;
    // windows
    const wy = wallY + 4;
    [6, W - 15].forEach((x) => {
      s += `<rect x="${x - 1}" y="${wy - 1}" width="11" height="9" fill="${c.frame}"/>`;
      s += `<rect class="winlight" x="${x}" y="${wy}" width="9" height="7" fill="#9fd3ff"/>`;
      s += `<rect x="${x + 4}" y="${wy}" width="1" height="7" fill="${c.frame}"/>`;
    });
    // door
    const dx = W / 2 - 5;
    s += `<rect x="${dx - 1}" y="${H - 17}" width="12" height="15" fill="${c.frame}"/>`;
    s += `<rect x="${dx}" y="${H - 16}" width="10" height="14" fill="${c.door}"/>`;
    s += `<rect x="${dx + 7}" y="${H - 9}" width="2" height="2" fill="#ffd76a"/>`;
    return s + extra;
  }
  const C = {
    game: { wall: '#3b2f6b', wallD: '#2a2150', roof: '#e8508a', roof2: '#ff7fae', roofD: '#b8336a', frame: '#111', door: '#222' },
    soudan: { wall: '#f1e3c4', wallD: '#d8c49c', roof: '#2f4f8a', roof2: '#4a6fb5', roofD: '#1f3766', frame: '#6b4a2a', door: '#3a2a1a' },
    lab: { wall: '#e9eef2', wallD: '#c7d0d6', roof: '#3fa68a', roof2: '#5fcfae', roofD: '#2a7a64', frame: '#456', door: '#2a7a64' },
    book: { wall: '#f6d8a8', wallD: '#d9b27a', roof: '#a5432f', roof2: '#cf6a50', roofD: '#7a2e1f', frame: '#5a3a1a', door: '#5a3a1a' },
    studio: { wall: '#cfd6e6', wallD: '#a8b2c8', roof: '#555d78', roof2: '#7a84a3', roofD: '#3a4058', frame: '#223', door: '#334' },
    yakuba: { wall: '#efe9dc', wallD: '#cfc6b0', roof: '#6b6b6b', roof2: '#8c8c8c', roofD: '#4a4a4a', frame: '#4a3a2a', door: '#6b3f1f' },
  };
  const ART = {
    game(W, H) {
      return house(W, H, C.game,
        `<rect x="${W / 2 - 14}" y="-4" width="28" height="9" fill="#111"/>` +
        `<rect class="neon" x="${W / 2 - 12}" y="-2" width="5" height="5" fill="#ff4fd8"/>` +
        `<rect class="neon2" x="${W / 2 - 5}" y="-2" width="5" height="5" fill="#4ff0ff"/>` +
        `<rect class="neon" x="${W / 2 + 2}" y="-2" width="5" height="5" fill="#ffe04f"/>` +
        `<rect class="neon2" x="${W / 2 + 9}" y="-2" width="3" height="5" fill="#7dff6a"/>`);
    },
    soudan(W, H) {
      const dx = W / 2 - 5;
      return house(W, H, C.soudan,
        `<rect x="${dx - 3}" y="${H - 17}" width="16" height="6" fill="#2f4f8a"/>` +
        `<rect x="${dx + 1}" y="${H - 17}" width="1" height="6" fill="#f1e3c4"/><rect x="${dx + 6}" y="${H - 17}" width="1" height="6" fill="#f1e3c4"/>` +
        `<g class="lantern"><rect x="${dx - 9}" y="${H - 20}" width="5" height="7" fill="#e83a3a"/><rect x="${dx - 8}" y="${H - 21}" width="3" height="1" fill="#222"/></g>` +
        `<g class="lantern"><rect x="${dx + 14}" y="${H - 20}" width="5" height="7" fill="#e83a3a"/><rect x="${dx + 15}" y="${H - 21}" width="3" height="1" fill="#222"/></g>`);
    },
    lab(W, H) {
      return house(W, H, C.lab,
        `<rect x="${W - 12}" y="-4" width="6" height="10" fill="#8a8a8a"/><rect x="${W - 13}" y="-5" width="8" height="2" fill="#666"/>` +
        `<circle class="smoke" cx="${W - 9}" cy="-8" r="3" fill="#fff"/><circle class="smoke s2" cx="${W - 8}" cy="-8" r="2.5" fill="#fff"/><circle class="smoke s3" cx="${W - 10}" cy="-8" r="2" fill="#fff"/>` +
        `<rect x="6" y="-1" width="9" height="5" fill="#fff"/><rect x="7" y="0" width="7" height="3" fill="#3fa68a"/>`);
    },
    book(W, H) {
      let aw = '';
      for (let x = 2; x < W - 2; x += 4) aw += `<rect x="${x}" y="15" width="2" height="4" fill="${(x / 4) % 2 ? '#fff' : '#e8508a'}"/>`;
      return house(W, H, C.book,
        `<rect x="2" y="15" width="${W - 4}" height="4" fill="#e8508a"/>${aw}` +
        `<rect x="7" y="25" width="2" height="4" fill="#e83a3a"/><rect x="9" y="24" width="2" height="5" fill="#3a7ae8"/><rect x="11" y="26" width="2" height="3" fill="#3ae87a"/>`);
    },
    studio(W, H) {
      return house(W, H, C.studio,
        `<rect x="${W / 2 - 1}" y="-10" width="2" height="14" fill="#888"/>` +
        `<rect x="${W / 2 - 5}" y="-6" width="10" height="1" fill="#888"/>` +
        `<rect class="blinkdot" x="${W / 2 - 2}" y="-13" width="4" height="4" fill="#ff3b3b"/>` +
        `<path class="wave" d="M${W / 2 + 5} -14 q5 4 0 8" stroke="#fff" fill="none" stroke-width="1.5"/>` +
        `<path class="wave w2" d="M${W / 2 + 8} -17 q8 7 0 14" stroke="#fff" fill="none" stroke-width="1.5"/>` +
        `<path class="wave" d="M${W / 2 - 5} -14 q-5 4 0 8" stroke="#fff" fill="none" stroke-width="1.5"/>`);
    },
    yakuba(W, H) {
      return house(W, H, C.yakuba,
        `<rect x="${W / 2 - 6}" y="-2" width="12" height="10" fill="#efe9dc"/><circle cx="${W / 2}" cy="3" r="4" fill="#fff" stroke="#333"/>` +
        `<rect x="${W / 2}" y="0" width="1" height="3" fill="#333"/><rect x="${W / 2}" y="3" width="3" height="1" fill="#333"/>` +
        `<rect x="${W - 6}" y="-14" width="1.5" height="20" fill="#ddd"/><rect class="flag" x="${W - 4.5}" y="-14" width="9" height="6" fill="#ff9a3c"/>`);
    },
    board(W, H) {
      const notes = [['#fff8df', 8, 14, -6], ['#ffe08a', 19, 12, 5], ['#fff', 30, 15, -3], ['#cdeeff', 10, 26, 4], ['#fff8df', 23, 25, -4], ['#ffd1dc', 34, 27, 6]];
      let s = `<rect x="2" y="${H - 3}" width="${W - 4}" height="3" fill="rgba(0,0,0,.25)"/>`;
      s += `<rect x="6" y="20" width="3" height="${H - 22}" fill="#6b4a2a"/><rect x="${W - 9}" y="20" width="3" height="${H - 22}" fill="#6b4a2a"/>`;
      s += `<rect x="1" y="4" width="${W - 2}" height="4" fill="#a5432f"/>`;
      s += `<rect x="3" y="8" width="${W - 6}" height="${H - 18}" fill="#8a5a32"/><rect x="5" y="10" width="${W - 10}" height="${H - 22}" fill="#b07a48"/>`;
      notes.forEach(([c, x, y, r]) => { if (x < W - 12) s += `<rect class="paper" x="${x}" y="${y}" width="9" height="9" fill="${c}" transform="rotate(${r} ${x + 4} ${y + 4})"/><rect x="${x + 4}" y="${y}" width="1.5" height="1.5" fill="#e83a3a"/>`; });
      s += `<rect class="blinkdot" x="${W - 15}" y="1" width="12" height="6" fill="#e83a3a"/>`;
      return s;
    },
    gacha(W, H) {
      return gachaSVGInner(W, H, true);
    },
  };
  function gachaSVGInner(W, H, small) {
    const cx = W / 2;
    const caps = ['#ff5a5a', '#4fb0ff', '#ffe04f', '#7dff6a', '#ff8ad8', '#ff9a3c', '#b38aff'];
    let s = `<g class="${small ? 'gacha-shake' : 'g-body'}">`;
    s += `<rect x="3" y="${H - 3}" width="${W - 6}" height="3" fill="rgba(0,0,0,.25)"/>`;
    s += `<rect x="${cx - 12}" y="2" width="24" height="3" fill="#c22"/>`;
    s += `<rect x="${cx - 13}" y="5" width="26" height="15" fill="#bfe6ff"/>`;
    for (let i = 0; i < 10; i++) {
      const x = cx - 10 + (i % 5) * 4.5 + ((i / 5) | 0) * 2;
      const y = 10 + ((i / 5) | 0) * 5 + (i % 2);
      s += `<circle cx="${x}" cy="${y}" r="2.1" fill="${caps[i % caps.length]}"/>`;
    }
    s += `<rect x="${cx - 9}" y="6" width="3" height="3" fill="#fff" opacity=".8"/>`;
    s += `<rect x="${cx - 13}" y="20" width="26" height="${H - 23}" fill="#e83a3a"/>`;
    s += `<rect x="${cx - 13}" y="20" width="26" height="2" fill="#ff7a7a"/>`;
    s += `<rect x="${cx - 9}" y="24" width="10" height="4" fill="#111"/><rect x="${cx - 8}" y="25" width="8" height="2" fill="#ffe04f"/>`;
    s += `<g class="g-handle"><circle cx="${cx - 4}" cy="${H - 10}" r="4.5" fill="#fff" stroke="#111" stroke-width="1"/><rect x="${cx - 8.5}" y="${H - 11}" width="9" height="2" fill="#111"/></g>`;
    s += `<rect x="${cx + 4}" y="${H - 14}" width="7" height="7" fill="#111"/>`;
    s += '</g>';
    return s;
  }
  const TREE = '<svg viewBox="0 0 16 16"><rect x="3" y="14" width="10" height="2" fill="rgba(0,0,0,.2)"/><rect x="7" y="11" width="2" height="4" fill="#6b4a2a"/><rect x="3" y="4" width="10" height="8" fill="#2f7d32"/><rect x="5" y="1" width="6" height="4" fill="#3a9a3e"/><rect x="2" y="6" width="12" height="4" fill="#2f7d32"/><rect x="5" y="5" width="3" height="2" fill="#5fc25f"/></svg>';
  const FLOWERS = ['#ff6b8a', '#ffe04f', '#fff', '#b38aff'].map((c) => `<svg viewBox="0 0 16 16"><rect x="4" y="9" width="1" height="3" fill="#2f7d32"/><rect x="3" y="7" width="3" height="3" fill="${c}"/><rect x="4" y="8" width="1" height="1" fill="#ffb000"/><rect x="11" y="10" width="1" height="3" fill="#2f7d32"/><rect x="10" y="8" width="3" height="3" fill="${c}"/><rect x="11" y="9" width="1" height="1" fill="#ffb000"/></svg>`);

  /* ---------------- spots & layouts ---------------- */
  const SPOTS = {
    game: { name: 'ゲーム', title: 'ゲームセンター', icon: '🎮', kind: 'works', types: ['game'], def: 'おすすめ' },
    soudan: { name: 'そうだん', title: 'よろずそうだん所', icon: '🏮', kind: 'soudan' },
    lab: { name: 'アプリ', title: 'アプリこうぼう', icon: '🧪', kind: 'works', types: ['app'] },
    book: { name: 'ほんや', title: 'ほんや', icon: '📚', kind: 'works', types: ['book'] },
    studio: { name: 'ほうそう', title: 'ほうそうきょく', icon: '📡', kind: 'works', types: ['video', 'audio'] },
    yakuba: { name: 'やくば', title: 'やくば', icon: '🏛', kind: 'yakuba' },
    board: { name: 'けいじばん', title: 'けいじばん', icon: '📌', kind: 'board' },
    gacha: { name: 'ガチャ', title: 'よりみちガチャ', icon: '🎰', kind: 'gacha' },
  };
  const LAYOUTS = {
    wide: {
      cols: 17, rows: 9, start: [8, 7],
      spots: { game: [1, 1, 3, 2], soudan: [5, 1, 3, 2], lab: [9, 1, 3, 2], book: [13, 1, 3, 2], studio: [1, 4, 3, 2], yakuba: [5, 4, 3, 2], board: [9, 4, 3, 2], gacha: [13, 4, 2, 2] },
      roads: [['row', 3, 0, 16], ['row', 6, 0, 16], ['col', 4, 3, 6], ['col', 8, 3, 7], ['col', 12, 3, 6], ['row', 7, 6, 10]],
    },
    tall: {
      cols: 9, rows: 14, start: [4, 12],
      spots: { game: [1, 1, 3, 2], soudan: [5, 1, 3, 2], lab: [1, 4, 3, 2], book: [5, 4, 3, 2], studio: [1, 7, 3, 2], yakuba: [5, 7, 3, 2], board: [1, 10, 3, 2], gacha: [5, 10, 2, 2] },
      roads: [['row', 3, 0, 8], ['row', 6, 0, 8], ['row', 9, 0, 8], ['row', 12, 0, 8], ['col', 4, 3, 12]],
    },
  };

  /* ---------------- state ---------------- */
  let DATA = { works: [], media: [], rpgCovers: [] };
  let L = null, layoutName = '', T = 48;
  let walk = new Set();
  const hero = { x: 0, y: 0, dir: 'down', frame: 0, path: [], moving: false, goal: null, el: null };
  const npc = { x: 0, y: 0, el: null };
  let doors = {};
  let dialogOpen = null;
  let lastFocus = null;
  let sound = store.get('yr_sound', false);
  let seen = new Set(store.get('yr_seen', []));

  /* ---------------- sound ---------------- */
  let actx = null;
  function beep(freqs = [880], dur = 0.06, type = 'square', vol = 0.05) {
    if (!sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      let t = actx.currentTime;
      freqs.forEach((f) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = type; o.frequency.value = f; g.gain.value = vol;
        g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur);
        t += dur * 0.9;
      });
    } catch { /* noop */ }
  }
  const SFX = {
    cursor: () => beep([1320], 0.03),
    ok: () => beep([880, 1320], 0.05),
    open: () => beep([523, 659, 784], 0.06),
    close: () => beep([784, 523], 0.05),
    step: () => beep([220], 0.02, 'triangle', 0.02),
    gacha: () => beep([392, 440, 494, 523, 587, 659, 784, 1046], 0.07),
    talk: () => beep([660], 0.015, 'square', 0.02),
  };

  /* ---------------- message window ---------------- */
  let typing = null;
  function say(text, choices = []) {
    const el = $('#msg-text'), ch = $('#msg-choices');
    ch.innerHTML = '';
    if (typing) { clearInterval(typing.id); typing = null; }
    const showChoices = () => {
      choices.forEach((c) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'choice'; b.textContent = c.label;
        b.addEventListener('click', (e) => { e.stopPropagation(); SFX.ok(); c.go(); });
        ch.appendChild(b);
      });
    };
    if (REDUCED) { el.textContent = text; showChoices(); return; }
    el.textContent = '';
    let i = 0;
    const chars = [...text];
    typing = {
      finish() { clearInterval(this.id); el.textContent = text; typing = null; showChoices(); },
      id: setInterval(() => {
        el.textContent += chars[i++];
        if (i % 3 === 0) SFX.talk();
        if (i >= chars.length) typing.finish();
      }, 34),
    };
  }
  $('#msg').addEventListener('click', () => { if (typing) typing.finish(); });

  /* ---------------- town build ---------------- */
  function chooseLayout() {
    const st = $('#stage');
    const w = st.clientWidth, h = st.clientHeight;
    const name = (w / h > 1.15) ? 'wide' : 'tall';
    const lay = LAYOUTS[name];
    const t = Math.max(24, Math.floor(Math.min(w / lay.cols, h / lay.rows, 96)));
    return { name, lay, t };
  }
  function key(x, y) { return x + ',' + y; }

  function buildTown(force = false) {
    const { name, lay, t } = chooseLayout();
    if (!force && name === layoutName && t === T) return;
    const changedLayout = name !== layoutName;
    layoutName = name; L = lay; T = t;
    document.documentElement.style.setProperty('--t', T + 'px');
    const town = $('#town');
    town.style.width = L.cols * T + 'px';
    town.style.height = L.rows * T + 'px';
    town.innerHTML = '';
    walk = new Set();
    L.roads.forEach(([k, a, from, to]) => {
      for (let i = from; i <= to; i++) walk.add(k === 'row' ? key(i, a) : key(a, i));
    });
    // roads
    walk.forEach((k) => {
      const [x, y] = k.split(',').map(Number);
      const d = document.createElement('div');
      d.className = 'road' + (walk.has(key(x, y - 1)) ? '' : ' e-t') + (walk.has(key(x, y + 1)) ? '' : ' e-b');
      d.style.left = x * T + 'px'; d.style.top = y * T + 'px';
      town.appendChild(d);
    });
    // occupied
    const occ = new Set(walk);
    doors = {};
    Object.entries(L.spots).forEach(([id, [x, y, w, h]]) => {
      for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) occ.add(key(i, j));
      doors[id] = [x + Math.floor(w / 2), y + h];
    });
    // decorations (seeded)
    let seed = 7;
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    for (let y = 0; y < L.rows; y++) {
      for (let x = 0; x < L.cols; x++) {
        if (occ.has(key(x, y))) continue;
        const edge = x === 0 || y === 0 || x === L.cols - 1 || y === L.rows - 1;
        const r = rnd();
        let html = '';
        let cls = '';
        if (edge && r < 0.75) { html = TREE; cls = 'tree'; } else if (!edge && r < 0.35) { html = FLOWERS[(r * 100 | 0) % FLOWERS.length]; cls = 'flower'; } else if (edge && r < 0.85) { html = FLOWERS[(r * 100 | 0) % FLOWERS.length]; cls = 'flower'; }
        if (!html) continue;
        const d = document.createElement('div');
        d.className = 'deco ' + cls;
        d.style.left = x * T + 'px'; d.style.top = y * T + 'px';
        d.innerHTML = html;
        town.appendChild(d);
      }
    }
    // buildings
    Object.entries(L.spots).forEach(([id, [x, y, w, h]]) => {
      const sp = SPOTS[id];
      const W = w * 16, H = h * 16;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'bld' + (id === 'game' && DATA.works.some((wk) => wk.new) ? ' is-new' : '');
      b.dataset.spot = id;
      b.setAttribute('aria-label', sp.title + 'に入る');
      b.style.left = x * T + 'px'; b.style.top = y * T + 'px';
      b.style.width = w * T + 'px'; b.style.height = h * T + 'px';
      b.innerHTML = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${ART[id](W, H)}</svg><span class="bld__plate"><i aria-hidden="true">${sp.icon}</i>${sp.name}</span>`;
      b.addEventListener('click', () => goTo(id));
      town.appendChild(b);
    });
    // clouds
    for (let i = 0; i < 2; i++) {
      const c = document.createElement('div');
      c.className = 'cloud';
      c.style.top = (i ? L.rows * 0.55 : L.rows * 0.15) * T + 'px';
      c.style.animationDelay = (-i * 19) + 's';
      town.appendChild(c);
    }
    // night
    const hr = new Date().getHours();
    town.classList.toggle('is-night', hr >= 18 || hr < 5);
    // hero
    if (changedLayout || !walk.has(key(Math.round(hero.x), Math.round(hero.y)))) {
      [hero.x, hero.y] = L.start;
      hero.path = []; hero.moving = false;
    }
    hero.el = document.createElement('div');
    hero.el.className = 'sprite hero';
    town.appendChild(hero.el);
    drawHero();
    // npc
    if (changedLayout || !walk.has(key(npc.x, npc.y))) { [npc.x, npc.y] = [L.start[0] + 2, L.start[1]]; if (!walk.has(key(npc.x, npc.y))) [npc.x, npc.y] = [L.start[0] - 1, L.start[1]]; }
    npc.el = document.createElement('button');
    npc.el.type = 'button';
    npc.el.className = 'sprite npc';
    npc.el.setAttribute('aria-label', 'たびの せきぼう に話しかける');
    npc.el.innerHTML = SEKIBO;
    npc.el.addEventListener('click', talkNpc);
    town.appendChild(npc.el);
    drawNpc();
  }

  function drawHero() {
    if (!hero.el) return;
    hero.el.style.transform = `translate(${hero.x * T}px, ${hero.y * T - T * 0.18}px)`;
    hero.el.innerHTML = HERO[hero.dir][hero.frame];
    hero.el.style.zIndex = 5 + Math.round(hero.y);
  }
  function drawNpc() {
    if (!npc.el) return;
    npc.el.style.transform = `translate(${npc.x * T}px, ${npc.y * T - T * 0.12}px)`;
    npc.el.style.zIndex = 5 + npc.y;
  }

  /* ---------------- movement ---------------- */
  function bfs(from, to) {
    const s = key(...from), g = key(...to);
    if (s === g) return [];
    const prev = new Map([[s, null]]);
    const q = [from];
    while (q.length) {
      const [x, y] = q.shift();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, k = key(nx, ny);
        if (!walk.has(k) || prev.has(k)) continue;
        prev.set(k, key(x, y));
        if (k === g) {
          const path = [];
          let c = k;
          while (c !== s) { path.unshift(c.split(',').map(Number)); c = prev.get(c); }
          return path;
        }
        q.push([nx, ny]);
      }
    }
    return null;
  }
  function goTo(id) {
    if (dialogOpen) closeDialog(true);
    SFX.cursor();
    $$('.bld').forEach((b) => b.classList.toggle('is-target', b.dataset.spot === id));
    const door = doors[id];
    if (!door) { openSpot(id); return; }
    const cur = [Math.round(hero.x), Math.round(hero.y)];
    const path = bfs(cur, door);
    if (REDUCED || !path) { [hero.x, hero.y] = door; hero.dir = 'up'; drawHero(); openSpot(id); return; }
    if (!path.length) { hero.dir = 'up'; drawHero(); openSpot(id); return; }
    hero.path = path; hero.goal = id;
    if (!hero.moving) stepLoop();
  }
  function stepLoop() {
    hero.moving = true;
    const next = hero.path.shift();
    if (!next) {
      hero.moving = false;
      hero.dir = 'up'; hero.frame = 0; drawHero();
      if (hero.goal) { const g = hero.goal; hero.goal = null; setTimeout(() => openSpot(g), 120); } else checkDoor();
      return;
    }
    const sx = hero.x, sy = hero.y, [tx, ty] = next;
    hero.dir = tx > sx ? 'right' : tx < sx ? 'left' : ty > sy ? 'down' : 'up';
    const dur = 115;
    const t0 = performance.now();
    SFX.step();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      hero.x = sx + (tx - sx) * p; hero.y = sy + (ty - sy) * p;
      hero.frame = p < 0.5 ? 1 : 0;
      drawHero();
      if (p < 1) requestAnimationFrame(tick); else { hero.x = tx; hero.y = ty; stepLoop(); }
    };
    requestAnimationFrame(tick);
  }
  function spotAtDoor(x, y) { return Object.keys(doors).find((id) => doors[id][0] === x && doors[id][1] === y); }
  function checkDoor() {
    const id = spotAtDoor(Math.round(hero.x), Math.round(hero.y));
    if (id) say(`【${SPOTS[id].title}】に入る？`, [{ label: '入る', go: () => openSpot(id) }]);
  }
  // keyboard walking
  const KEYS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
  document.addEventListener('keydown', (e) => {
    if (!$('#title').classList.contains('is-out')) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); start(); }
      return;
    }
    if (dialogOpen) {
      if (e.key === 'Escape') closeDialog();
      return;
    }
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    const mv = KEYS[e.key];
    if (mv && tag !== 'INPUT') {
      e.preventDefault();
      if (hero.moving) return;
      const nx = Math.round(hero.x) + mv[0], ny = Math.round(hero.y) + mv[1];
      hero.dir = mv[0] > 0 ? 'right' : mv[0] < 0 ? 'left' : mv[1] > 0 ? 'down' : 'up';
      if (walk.has(key(nx, ny))) { hero.goal = null; hero.path = [[nx, ny]]; stepLoop(); } else drawHero();
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && (tag === 'BODY' || tag === 'MAIN')) {
      const id = spotAtDoor(Math.round(hero.x), Math.round(hero.y));
      if (id) { e.preventDefault(); openSpot(id); }
    }
  });

  /* ---------------- NPC ---------------- */
  const NPC_LINES = [
    'せきぼうは ぜんぶで 1074ほん あるらしい…',
    'ガチャを まわすと、まだ見ぬ さくひんに 出会えるかも。',
    'あたらしい さくひんは、いつも いちばん先に ならぶよ。',
    'よるに くると、まどに あかりが ともるんだ。',
    'ぜんぶ ブラウザで あそべる。アプリは いらないよ。',
    'しゅんぺは 1〜3日で ゲームを つくるらしい。はやい。',
    '「たのむ」から、あなたの大切な人を RPGに できるんだって。',
  ];
  let npcLine = 0;
  function talkNpc() {
    SFX.ok();
    const line = NPC_LINES[npcLine++ % NPC_LINES.length];
    say('たびの せきぼう「' + line + '」');
  }
  setInterval(() => {
    if (!npc.el || dialogOpen || document.hidden) return;
    const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [npc.x + dx, npc.y + dy])
      .filter(([x, y]) => walk.has(key(x, y)) && !spotAtDoor(x, y) && !(x === Math.round(hero.x) && y === Math.round(hero.y)));
    if (!opts.length || Math.random() < 0.35) return;
    const [x, y] = opts[(Math.random() * opts.length) | 0];
    npc.el.classList.toggle('is-flip', x < npc.x);
    npc.x = x; npc.y = y;
    npc.el.style.transition = REDUCED ? 'none' : 'transform .5s steps(4)';
    drawNpc();
  }, 1600);

  /* ---------------- dialog ---------------- */
  function openSpot(id) {
    const sp = SPOTS[id];
    if (!sp) return;
    lastFocus = document.activeElement;
    dialogOpen = id;
    SFX.open();
    $('#dlg-title').innerHTML = `<i aria-hidden="true">${sp.icon}</i>${esc(sp.title)}`;
    const body = $('#dlg-body');
    body.innerHTML = '';
    ({ works: renderWorks, soudan: renderSoudan, board: renderBoard, yakuba: renderYakuba, gacha: renderGacha })[sp.kind](body, sp);
    const dlg = $('#dlg');
    dlg.hidden = false;
    const win = $('.dlg__win', dlg);
    win.style.animation = 'none'; void win.offsetWidth; win.style.animation = '';
    $('#dlg-close').focus({ preventScroll: true });
    try { history.replaceState(null, '', '#' + id); } catch { /* noop */ }
    say(`【${sp.title}】に入った。`);
  }
  function closeDialog(silent) {
    if (!dialogOpen) return;
    const was = dialogOpen;
    dialogOpen = null;
    $('#dlg').hidden = true;
    $('#dlg-body').innerHTML = '';
    if (!silent) SFX.close();
    $$('.bld').forEach((b) => b.classList.remove('is-target'));
    try { history.replaceState(null, '', location.pathname + location.search); } catch { /* noop */ }
    if (!silent) {
      const b = $(`.bld[data-spot="${was}"]`);
      (b || lastFocus || document.body).focus?.({ preventScroll: true });
      say(idleLine());
    }
  }
  $('#dlg-close').addEventListener('click', () => closeDialog());
  $('#dlg').addEventListener('click', (e) => { if (e.target.id === 'dlg') closeDialog(); });
  $('#dlg').addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const f = $$('button, a[href], iframe, [tabindex]:not([tabindex="-1"])', $('.dlg__win')).filter((el) => el.offsetParent !== null);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });
  function idleLine() {
    const l = ['つぎは どこへ？', 'まだ入っていない建物があるよ。', 'まよったら、ガチャ。'];
    return l[(Math.random() * l.length) | 0];
  }

  /* ---------------- cards ---------------- */
  const TYPE_LABEL = { game: 'ゲーム', app: 'アプリ', book: '本', video: '映像', audio: 'ラジオ' };
  function cardHTML(w) {
    const badges = [];
    if (w.new) badges.push('<span class="badge badge--new">NEW</span>');
    if (w.featured) badges.push('<span class="badge badge--pick">おすすめ</span>');
    if (w.status === 'wip') badges.push('<span class="badge badge--wip">開発中</span>');
    let thumb;
    if (w.spotify) thumb = `<iframe title="${esc(w.title)}（Spotify）" src="${esc(w.spotify)}" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>`;
    else if (w.img) thumb = `<img src="${esc(w.img)}" alt="${esc(w.title)}" loading="lazy" decoding="async"${w.hover ? ` data-hover="${esc(w.hover)}"` : ''}/>`;
    else thumb = `<canvas data-gen="${esc(w.id)}" width="160" height="84" aria-label="${esc(w.title)}"></canvas>`;
    if (w.clip) thumb += `<video data-clip src="${esc(w.clip)}" muted loop playsinline preload="none" style="opacity:0"></video>`;
    const ext = (u) => (/^https?:/.test(u) ? ' target="_blank" rel="noopener noreferrer"' : '');
    const [main, ...subs] = w.links || [];
    const subHTML = subs.map((l) => `<a class="wcard__sub" href="${esc(l.url)}"${ext(l.url)}>${esc(l.label.replace(/でひらく$/, ''))}</a>`).join('');
    const title = w.title.replace(/\s*[～―].*$/, '');
    return `<article class="wcard" data-id="${esc(w.id)}">
      <div class="wcard__thumb${w.cover ? ' is-cover' : ''}"><div class="wcard__badges">${badges.join('')}</div>${subHTML ? `<div class="wcard__subs">${subHTML}</div>` : ''}${thumb}</div>
      <div class="wcard__body">
        <h3 class="wcard__title">${esc(title)}</h3>
        <p class="wcard__catch">${esc(w.catch || w.desc)}</p>
        <div class="wcard__foot">
          ${main ? `<a class="btn" href="${esc(main.url)}"${ext(main.url)}>${esc(main.label)} →</a>` : ''}
          ${w.price ? `<span class="wcard__price">${esc(w.price)}</span>` : ''}
          ${w.catch && w.desc ? `<details class="wcard__more"><summary>くわしく</summary><p>${esc(w.desc)}</p></details>` : ''}
        </div>
      </div></article>`;
  }
  const GEN_COLORS = [['#2a1f5c', '#ff9a3c'], ['#123a2a', '#7dff6a'], ['#3a1212', '#ffe04f'], ['#10284a', '#4ff0ff'], ['#3a1238', '#ff8ad8']];
  function paintThumbs(root) {
    $$('canvas[data-gen]', root).forEach((cv) => {
      const id = cv.dataset.gen;
      const w = DATA.works.find((x) => x.id === id);
      if (!w) return;
      let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
      const [bg, fg] = GEN_COLORS[h % GEN_COLORS.length];
      const c = cv.getContext('2d');
      c.imageSmoothingEnabled = false;
      c.fillStyle = bg; c.fillRect(0, 0, 160, 84);
      for (let i = 0; i < 26; i++) { c.fillStyle = i % 3 ? 'rgba(255,255,255,.35)' : fg; c.fillRect((h * (i + 3) * 7) % 160, (h * (i + 5) * 13) % 84, 1, 1); }
      c.fillStyle = '#000'; c.fillRect(6, 18, 148, 48);
      c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(7, 19, 146, 46);
      c.fillStyle = fg; c.font = '12px "DotGothic16", monospace'; c.textBaseline = 'top'; c.textAlign = 'center';
      const t = [...w.title.replace(/[ ～].*$/, '')];
      const lines = [];
      for (let i = 0; i < t.length && lines.length < 2; i += 11) lines.push(t.slice(i, i + 11).join(''));
      lines.forEach((ln, i) => c.fillText(ln, 80, (lines.length === 1 ? 35 : 27) + i * 15));
      c.fillStyle = '#fff'; c.font = '8px "DotGothic16", monospace';
      c.fillText('寄り道クリエイティブ', 80, 70);
    });
    $$('img[data-hover]', root).forEach((img) => {
      const a = img.getAttribute('src'), b = img.dataset.hover;
      const card = img.closest('.wcard');
      card.addEventListener('mouseenter', () => { img.src = b; });
      card.addEventListener('mouseleave', () => { img.src = a; });
    });
    $$('video[data-clip]', root).forEach((v) => {
      const card = v.closest('.wcard');
      card.addEventListener('mouseenter', () => { v.style.opacity = 1; v.play().catch(() => {}); });
      card.addEventListener('mouseleave', () => { v.style.opacity = 0; v.pause(); });
    });
  }

  /* ---------------- pager ---------------- */
  function perPage() { const w = window.innerWidth; return w >= 1000 ? 3 : w >= 640 ? 2 : 1; }
  function makePager(container, itemsHTML, opts = {}) {
    const per = opts.per || perPage();
    container.innerHTML = `<div class="pager"><div class="pager__view"><div class="pager__track" style="--per:${per}">${itemsHTML.join('')}</div></div>
      <div class="pager__nav"><button class="pager__btn" type="button" data-d="-1" aria-label="前へ">◀</button><span class="pager__dots" aria-hidden="true"></span><span class="pager__count"></span><button class="pager__btn" type="button" data-d="1" aria-label="次へ">▶</button></div></div>`;
    const track = $('.pager__track', container);
    $$('.wcard', track).forEach((c) => c.style.setProperty('--per', per));
    const n = itemsHTML.length;
    const pages = Math.max(1, Math.ceil(n / per));
    let page = 0;
    const dots = $('.pager__dots', container);
    dots.innerHTML = pages <= 12 ? Array.from({ length: pages }, () => '<span></span>').join('') : '';
    const update = () => {
      const view = $('.pager__view', container);
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const itemW = (view.clientWidth - gap * (per - 1)) / per;
      const first = Math.min(page * per, Math.max(0, n - per));
      track.style.transform = `translateX(${-first * (itemW + gap)}px)`;
      $$('span', dots).forEach((d, i) => d.classList.toggle('on', i === page));
      $('.pager__count', container).textContent = `${page + 1} / ${pages}`;
      const [prev, next] = $$('.pager__btn', container);
      prev.disabled = page === 0; next.disabled = page >= pages - 1;
    };
    const go = (d) => { const p = Math.max(0, Math.min(pages - 1, page + d)); if (p !== page) { page = p; SFX.cursor(); update(); } };
    $$('.pager__btn', container).forEach((b) => b.addEventListener('click', () => go(+b.dataset.d)));
    // swipe
    let sx = null, sy = null;
    const view = $('.pager__view', container);
    view.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
    view.addEventListener('pointerup', (e) => {
      if (sx === null) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
      sx = null;
    });
    container.pagerKey = (e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
    requestAnimationFrame(update);
    container.pagerUpdate = update;
    return { go, update };
  }
  document.addEventListener('keydown', (e) => {
    if (!dialogOpen) return;
    if (e.target.closest && e.target.closest('iframe')) return;
    const p = $('#dlg-body [data-pager]');
    if (p && p.pagerKey) p.pagerKey(e);
  });

  /* ---------------- renderers ---------------- */
  const TAG_ORDER = ['おすすめ', 'すべて', '歴史', '石棒', '群馬埼玉', '1ミリ', 'AI', 'ホラー', 'アクション', 'くらし'];
  function renderWorks(body, sp) {
    const list = DATA.works.filter((w) => sp.types.includes(w.type));
    const tagSet = new Set(list.flatMap((w) => w.tags || []));
    const tags = TAG_ORDER.filter((t) => t === 'すべて' || (t === 'おすすめ' ? list.some((w) => w.featured) : tagSet.has(t)));
    let current = sp.def && tags.includes(sp.def) ? sp.def : 'すべて';
    const hub = sp.types.some((t) => t === 'game' || t === 'app') ? `<a class="hub-link" href="https://yorimichi-creative.vercel.app/?from=shunpe-town">▶ いま遊べる作品（iPhoneアプリ・ブラウザ）の一覧へ</a>` : '';
    body.innerHTML = `${hub}${tags.length > 2 ? `<div class="chips" role="group" aria-label="しぼりこみ">${tags.map((t) => `<button class="chip" type="button" data-tag="${esc(t)}">${t === 'おすすめ' ? '★' : t === 'すべて' ? '' : '#'}${esc(t)}</button>`).join('')}<span class="chips__count">${list.length}件</span></div>` : ''}
      <div data-pager></div>`;
    const pagerEl = $('[data-pager]', body);
    const draw = () => {
      $$('.chip', body).forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.tag === current)));
      const items = list.filter((w) => current === 'すべて' || (current === 'おすすめ' ? w.featured : (w.tags || []).includes(current)));
      makePager(pagerEl, items.map(cardHTML), { per: Math.min(perPage(), Math.max(1, items.length)) });
      paintThumbs(pagerEl);
    };
    $$('.chip', body).forEach((c) => c.addEventListener('click', () => { current = c.dataset.tag; SFX.cursor(); draw(); }));
    draw();
  }

  function renderBoard(body) {
    const per = window.innerWidth >= 1000 ? 6 : window.innerWidth >= 640 ? 4 : 2;
    const cols = window.innerWidth >= 1000 ? 3 : window.innerWidth >= 640 ? 2 : 1;
    const pages = [];
    DATA.media.forEach((m, i) => { (pages[(i / per) | 0] ||= []).push(m); });
    const rot = [-2, 1.5, -1, 2, -1.5, 1];
    const html = pages.map((pg) => `<div class="notes__page" style="--cols:${cols}">${pg.map((m, i) => `
      <a class="note" style="--r:${rot[i % rot.length]}deg" href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">
        <div class="note__meta">${esc(m.date)}・${esc(m.kind)}</div>
        <div class="note__title">${esc(m.title)}</div>
        <div class="note__work">関連：${esc(m.work)}</div>
      </a>`).join('')}</div>`);
    body.innerHTML = `<div data-pager></div>`;
    const el = $('[data-pager]', body);
    makePager(el, html, { per: 1 });
    $('.pager__track', el).style.gap = '0px';
  }

  function renderSoudan(body) {
    const covers = DATA.rpgCovers.concat(DATA.rpgCovers);
    body.innerHTML = `
      <p class="soudan__lead">あなたの大切な人・地域の偉人を、<br>ファミコン風RPGに。</p>
      <div class="marquee" aria-label="制作したRPGの例"><div class="marquee__track">${covers.map((c) => `<figure><img src="${esc(c.img)}" alt="${esc(c.title)}" loading="lazy"/><figcaption>${esc(c.title)}</figcaption></figure>`).join('')}</div></div>
      <ol class="steps">
        <li><span aria-hidden="true">💬</span>相談</li>
        <li><span aria-hidden="true">📜</span>シナリオ</li>
        <li><span aria-hidden="true">🛠</span>制作</li>
        <li><span aria-hidden="true">🎮</span>公開</li>
      </ol>
      <div class="soudan__cta">
        <a class="btn btn--big" href="mailto:shunuehara888@gmail.com?subject=%E5%88%B6%E4%BD%9C%E3%81%AE%E3%81%94%E7%9B%B8%E8%AB%87">✉ メールで相談</a>
        <a class="soudan__link" href="https://x.com/shunpedesu" target="_blank" rel="noopener noreferrer">XのDM</a>
        <a class="soudan__link" href="works/">制作目録</a>
      </div>`;
  }

  function renderYakuba(body) {
    body.innerHTML = `<div class="yakuba">
      <p>ゲーム・アプリ・本を、<b>Apple App Store・Google Play・Web</b> にお届けする発行元ブランドです。人生の寄り道から生まれた作品を、ひとつの屋号のもとで、まっすぐみなさんの手元に届けます。</p>
      <dl>
        <dt>屋号</dt><dd>寄り道クリエイティブ（Yorimichi Creative）</dd>
        <dt>運営責任者</dt><dd>上原 惇（クリエイターしゅんぺ）</dd>
        <dt>所在地</dt><dd>群馬県吾妻郡東吾妻町</dd>
        <dt>お問い合わせ</dt><dd><a href="mailto:shunuehara888@gmail.com">shunuehara888@gmail.com</a> ／ X: <a href="https://x.com/shunpedesu" target="_blank" rel="noopener noreferrer">@shunpedesu</a></dd>
      </dl>
      <div class="soudan__cta">
        <a class="btn" href="privacy.html">プライバシーポリシー →</a>
        <a class="btn btn--ghost" href="works/">制作目録 →</a>
        <a class="btn btn--ghost" href="https://note.com/shunpedesu" target="_blank" rel="noopener noreferrer">note →</a>
      </div></div>`;
  }

  function renderGacha(body) {
    const pool = DATA.works.filter((w) => w.status !== 'wip');
    body.innerHTML = `<div class="gacha">
      <div class="gacha__machine" id="gm">
        <svg viewBox="0 0 64 72" aria-hidden="true">${gachaSVGInner(64, 72, false)}</svg>
        <div class="capsule" id="cap"><svg viewBox="0 0 20 20"><g class="cap-top"><path d="M2 10a8 8 0 0 1 16 0z" fill="#ff5a5a"/></g><g class="cap-bot"><path d="M2 10a8 8 0 0 0 16 0z" fill="#fff"/></g></svg></div>
      </div>
      <div class="gacha__side" id="gside">
        <p class="gacha__msg">1かい 0円。なにが出るかな？</p>
        <div class="gacha__btns"><button class="btn btn--big" type="button" id="gspin">🎰 まわす</button></div>
      </div></div>`;
    const spin = () => {
      const btn = $('#gspin');
      if (btn) btn.disabled = true;
      SFX.gacha();
      const unseen = pool.filter((w) => !seen.has(w.id));
      const src = unseen.length && Math.random() < 0.8 ? unseen : pool;
      const w = src[(Math.random() * src.length) | 0];
      const gm = $('#gm'), cap = $('#cap');
      gm.classList.remove('is-spin'); cap.className = 'capsule'; void gm.offsetWidth;
      gm.classList.add('is-spin');
      const capColors = ['#ff5a5a', '#4fb0ff', '#ffe04f', '#7dff6a', '#ff8ad8'];
      $('.cap-top path', cap).setAttribute('fill', capColors[(Math.random() * capColors.length) | 0]);
      const wait = REDUCED ? 0 : 1;
      setTimeout(() => { cap.classList.add('is-drop'); }, 900 * wait);
      setTimeout(() => {
        cap.classList.add('is-open');
        if (!REDUCED) { const f = document.createElement('div'); f.className = 'flash'; document.body.appendChild(f); setTimeout(() => f.remove(), 400); }
        const isNew = !seen.has(w.id);
        seen.add(w.id); store.set('yr_seen', [...seen]); updateZukan();
        $('#gside').innerHTML = `<p class="gacha__msg">${isNew ? '<b>はじめて</b> 出会った！' : 'また 出会った！'}　ずかん ${seenCount()}/${pool.length}</p>
          ${cardHTML(w)}
          <div class="gacha__btns"><button class="btn btn--big" type="button" id="gspin">🎰 もういちど</button></div>`;
        $('#gside .wcard').style.setProperty('--per', 1);
        paintThumbs($('#gside'));
        $('#gspin').addEventListener('click', spin);
        $('#gspin').focus({ preventScroll: true });
        say(`ガチャから「${w.title}」が 出てきた！`);
      }, 1550 * wait);
    };
    $('#gspin').addEventListener('click', spin);
  }

  /* ---------------- status ---------------- */
  function seenCount() { const ids = new Set(DATA.works.filter((w) => w.status !== 'wip').map((w) => w.id)); return [...seen].filter((id) => ids.has(id)).length; }
  function updateZukan() {
    $('#zukan').textContent = seenCount();
    $('#zukan-total').textContent = DATA.works.filter((w) => w.status !== 'wip').length;
  }
  function countUp() {
    const live = DATA.works.filter((w) => w.status !== 'wip');
    const vals = {
      works: live.filter((w) => w.type !== 'book').reduce((a, w) => a + (w.count || 1), 0),
      books: live.filter((w) => w.type === 'book').length,
      media: DATA.media.length,
    };
    $$('[data-count]').forEach((el) => {
      const target = vals[el.dataset.count] || 0;
      if (REDUCED) { el.textContent = target; return; }
      const t0 = performance.now(), dur = 1100;
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        el.textContent = Math.round(target * p);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    updateZukan();
  }

  /* ---------------- boot ---------------- */
  function greet() {
    say('やあ、しゅんぺです。どこに寄り道する？', [
      { label: 'まず あそぶ', go: () => goTo('game') },
      { label: '相談する', go: () => goTo('soudan') },
      { label: '実績を見る', go: () => goTo('board') },
    ]);
  }
  const ready = fetch('works.json', { cache: 'no-cache' })
    .then((r) => r.json())
    .then((d) => { DATA = { works: d.works || [], media: d.media || [], rpgCovers: d.rpgCovers || [] }; })
    .catch(() => { /* keep empty */ })
    .then(() => (document.fonts && document.fonts.ready) || null);
  let started = false;
  function start(skipGreet) {
    if (started) return ready;
    started = true;
    sess.set('yr_started', '1');
    SFX.ok();
    $('#title').classList.add('is-out');
    $('#app').removeAttribute('aria-hidden');
    setTimeout(() => { $('#title').style.display = 'none'; }, 600);
    return ready.then(() => {
      buildTown(true);
      countUp();
      if (!skipGreet) greet();
    });
  }

  // title hero animation
  (() => {
    const el = $('#title-hero');
    let f = 0;
    el.innerHTML = HERO.down[0];
    if (!REDUCED) setInterval(() => { if (!started) { f ^= 1; el.innerHTML = HERO.down[f]; } }, 300);
  })();

  $('#btn-start').addEventListener('click', () => start());
  $('#title').addEventListener('click', (e) => { if (!e.target.closest('a')) start(); });
  $('#btn-home').addEventListener('click', () => { closeDialog(); greet(); });
  $$('#cmd button').forEach((b) => b.addEventListener('click', () => goTo(b.dataset.go)));
  const mbtn = $('#btn-menu'), mpanel = $('#menu');
  mbtn.addEventListener('click', (e) => { e.stopPropagation(); const open = mpanel.hidden; mpanel.hidden = !open; mbtn.setAttribute('aria-expanded', String(open)); });
  document.addEventListener('click', (e) => { if (!mpanel.hidden && !e.target.closest('#menu')) { mpanel.hidden = true; mbtn.setAttribute('aria-expanded', 'false'); } });
  const sbtn = $('#btn-sound');
  const syncSound = () => { sbtn.setAttribute('aria-pressed', String(sound)); sbtn.textContent = sound ? '♪ON' : '♪OFF'; };
  syncSound();
  sbtn.addEventListener('click', () => { sound = !sound; store.set('yr_sound', sound); syncSound(); SFX.ok(); });

  let rz;
  const onResize = () => {
    clearTimeout(rz);
    rz = setTimeout(() => {
      if (!started) return;
      buildTown();
      const p = $('#dlg-body [data-pager]');
      if (dialogOpen && p && p.pagerUpdate) p.pagerUpdate();
    }, 120);
  };
  window.addEventListener('resize', onResize);
  if ('ResizeObserver' in window) new ResizeObserver(onResize).observe($('#stage'));

  window.addEventListener('hashchange', () => {
    const h = decodeURIComponent(location.hash.slice(1));
    if (SPOTS[h] && h !== dialogOpen) start(true).then(() => { if (dialogOpen) closeDialog(true); openSpot(h); });
  });
  const hash = decodeURIComponent(location.hash.slice(1));
  if (SPOTS[hash]) start(true).then(() => openSpot(hash));
  else if (sess.get('yr_started')) start();
})();
