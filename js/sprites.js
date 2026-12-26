// People, stalls, signs and trees, drawn by code in centimetres. Each is painted once and then reused at every distance.
(function () {
  const TAU = Math.PI * 2, INK = '#2A1630', K = 1.5;               // K: pixels for each centimetre on the painted copy
  const oval = (g, x, y, rx, ry, f, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fillStyle = f; g.fill(); };
  const rr = (g, x, y, w, h, r, f) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = f; g.fill(); };
  const poly = (g, p, f) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = f; g.fill(); };
  const line = (g, p, w, c) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.lineWidth = w; g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const pick = (a, r) => a[Math.floor(r * a.length) % a.length];

  const SKIN = ['#5B3622', '#6E4229', '#7F4E31', '#92603D', '#4C2C1C'];
  const CLOTH = [['#D93A20', '#F6C445'], ['#1E6673', '#F2A33C'], ['#5B2350', '#F4B9A0'], ['#E0A21F', '#7A1F3D'], ['#2F7D54', '#F6E0A0'], ['#2B4C8C', '#F27F4B']];
  // a capulana: a wrapped cloth with a border and a repeated flower
  function capulana(g, pts, c, seed) {
    g.save(); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.clip();
    g.fillStyle = c[0]; g.fillRect(-60, -110, 120, 112);
    for (let y = -84; y < 0; y += 13) for (let x = -44; x < 48; x += 14) { const o = (Math.round(y / 13) % 2) * 7; oval(g, x + o, y, 4.4, 4.4, c[1]); oval(g, x + o, y, 1.8, 1.8, seed > 0.5 ? '#FFF4DC' : INK); }
    const low = Math.max(...pts.map(p => p[1])); g.fillStyle = c[1]; g.fillRect(-60, low - 8, 120, 3.4); g.fillStyle = 'rgba(42,22,48,.18)'; g.fillRect(6, -110, 60, 112); g.restore();
  }

  function person(g, kind, look, pose, back) {
    const r = k => hash(look * 91 + k), skin = pick(SKIN, r(1)), c = pick(CLOTH, r(2)), jump = pose === 'jump', wave = pose === 'wave', w = pose === 'walk1' ? 1 : pose === 'walk0' ? -1 : 0;
    const woman = kind === 'mama' || kind === 'woman', student = kind === 'student', phones = kind === 'phones', girl = student && r(3) > 0.5, s = student ? 0.8 : woman ? 0.97 : 1.04;
    g.save(); g.scale(s, s); const dark = 'rgba(42,22,48,.2)';
    const legC = student ? (girl ? skin : '#2B3F66') : woman ? skin : pick(['#4A5670', '#6B5647', '#37414F', '#7C6A54'], r(4)), shoe = woman ? '#C98A3A' : student ? '#2A1A1E' : '#F4EBDD';
    const up = [w < 0 ? 9 : 0, w > 0 ? 9 : 0];
    if (jump) { line(g, [[-7, -72], [-25, -46], [-23, -14]], 13, legC); line(g, [[7, -72], [27, -52], [34, -24]], 13, legC); oval(g, -26, -8, 10, 5.5, shoe); oval(g, 38, -19, 10, 5.5, shoe, -0.5); }
    else for (const i of [0, 1]) { const x = i ? 8 : -8; line(g, [[x, -74], [x * 1.1, -40 - up[i] * 0.4], [x * 1.1, -8 - up[i]]], 13.5, legC); oval(g, x * 1.25, -4 - up[i], 8.5, 5, shoe); }
    // arms behind the body
    const sleeve = student ? '#DCEBF2' : woman ? c[1] : phones ? '#F0B02E' : pick(['#C94F3A', '#4F8F8B', '#E9DCC3', '#7F5B87', '#6D8C4A'], r(5));
    const arm = (d, a) => { const p = a === 'up' ? [[d * 18, -132], [d * 34, -152], [d * 40, -176]] : a === 'load' ? [[d * 18, -132], [d * 32, -150], [d * 20, -182]] : [[d * 18, -131], [d * 25, -108], [d * (24 + w * d * 3), -84]]; line(g, p, 9.5, skin); line(g, [p[0], [(p[0][0] * 0.45 + p[1][0] * 0.55), (p[0][1] * 0.45 + p[1][1] * 0.55)]], 12.5, sleeve); };
    arm(-1, jump || wave ? 'up' : 0); arm(1, jump ? 'up' : kind === 'mama' ? 'load' : 0);
    // body
    if (woman) { const j = jump ? 6 : 0; capulana(g, [[-16, -92], [16, -92], [21 + j, -52], [20 + j, -20 - j], [-20 - j, -20 - j], [-21 - j, -52]], c, r(6)); }
    else if (girl) poly(g, [[-15, -88], [15, -88], [22, -50], [-22, -50]], '#2B3F66');
    else rr(g, -15.5, -92, 31, 26, 6, legC);
    g.beginPath(); g.moveTo(-19, -136); g.quadraticCurveTo(0, -145, 19, -136); g.lineTo(16.5, -86); g.lineTo(-16.5, -86); g.closePath(); g.fillStyle = sleeve; g.fill();
    if (woman) { g.fillStyle = c[0]; g.fillRect(-16.6, -94, 33.2, 7); }
    if (kind === 'man' && r(7) > 0.5) for (let y = -130; y < -90; y += 11) { g.fillStyle = 'rgba(255,244,220,.5)'; g.fillRect(-17.5, y, 35, 3.6); }
    poly(g, [[7, -140], [19, -136], [16.5, -86], [9, -86]], dark);
    if (student && back) { rr(g, -14, -133, 28, 38, 8, pick(['#D93A20', '#2F8757', '#5B2350', '#E46A92'], r(8))); rr(g, -10, -114, 20, 14, 4, 'rgba(42,22,48,.25)'); }
    if (student && !back) { line(g, [[-11, -139], [-12, -104]], 4, '#8C2F39'); line(g, [[11, -139], [12, -104]], 4, '#8C2F39'); poly(g, [[-3, -139], [3, -139], [4, -116], [0, -111], [-4, -116]], '#2B3F66'); }
    if (kind === 'mama' && back) { g.save(); g.translate(0, -112); capulana(g, [[-17, -12], [17, -12], [19, 16], [0, 22], [-19, 16]], pick(CLOTH, r(9)), 0.7); g.restore(); oval(g, 3, -129, 9, 9, pick(SKIN, r(1))); oval(g, 3, -133, 9.4, 7, '#1E1512'); }
    // head
    rr(g, -5, -148, 10, 14, 4, skin); oval(g, 0, -158, 13, 14.5, skin); oval(g, -13, -157, 3, 4, skin); oval(g, 13, -157, 3, 4, skin);
    if (!back) {
      oval(g, -5, -159, 2, jump ? 3.4 : 2.3, INK); oval(g, 5, -159, 2, jump ? 3.4 : 2.3, INK);
      if (jump) oval(g, 0, -150.5, 3.8, 4.4, '#4A1520'); else { g.beginPath(); g.arc(0, -153.5, 4.6, 0.25, Math.PI - 0.25); g.lineWidth = 2.2; g.strokeStyle = '#4A1520'; g.stroke(); }
    }
    const hair = '#1E1512', cap = (f, h = 12) => { g.beginPath(); g.ellipse(0, -161, 14, h, 0, Math.PI, TAU); g.fillStyle = f; g.fill(); if (back) { g.beginPath(); g.ellipse(0, -160, 13.6, 13.4, 0, 0, TAU); g.fill(); } };
    if (woman && (kind === 'mama' || r(10) > 0.45)) { const h = pick(CLOTH, r(11)); cap(h[0], 14); g.beginPath(); g.ellipse(0, -162, 14.6, 5, 0, Math.PI, TAU); g.fillStyle = h[1]; g.fill(); if (back) oval(g, 0, -154, 6, 5, h[1]); else if (kind !== 'mama') oval(g, 6, -174, 7, 5.4, h[1], 0.4); }
    else if (woman || girl) { cap(hair, 13); for (let i = -2; i < 3; i++) line(g, [[i * 6, -168], [i * 7.6, back ? -138 : i ? (Math.abs(i) > 1 ? -142 : -165) : -168]], 4, hair); }
    else if (!phones && !student && r(12) > 0.6) { cap(pick(['#D93A20', '#1E6673', '#F4EBDD'], r(13)), 13); if (!back) rr(g, -13, -164, 26, 5, 2.5, '#2A1630'); }
    else cap(hair, 12.5);
    if (phones) { g.beginPath(); g.arc(0, -160, 17, Math.PI * 1.03, Math.PI * 1.97); g.lineWidth = 6; g.strokeStyle = '#D93A20'; g.stroke(); rr(g, -22, -167, 9.5, 20, 4.5, '#D93A20'); rr(g, 12.5, -167, 9.5, 20, 4.5, '#D93A20'); rr(g, -20, -163, 3, 11, 1.5, '#FFF4DC'); rr(g, 17, -163, 3, 11, 1.5, '#FFF4DC'); }
    if (kind === 'mama') { const lift = jump ? -20 : 0; g.save(); g.translate(0, lift); const f = pick(['#E0A21F', '#6D9A3B', '#D2452B'], r(14)); for (let i = 0; i < 7; i++) oval(g, -21 + i * 7, -190 - (i % 2) * 5, 7, 6.6, f); poly(g, [[-33, -190], [33, -190], [23, -172], [-23, -172]], pick(['#3C7FA8', '#E9DCC3', '#C2476B'], r(15))); poly(g, [[8, -190], [33, -190], [23, -172], [8, -172]], dark); rr(g, -35, -193, 70, 5, 2.5, '#FFF4DC'); g.restore(); }
    if (kind === 'man' && !jump && r(16) > 0.55) { rr(g, 17, -86, 22, 27, 3, '#5B3B2E'); line(g, [[23, -86], [28, -92], [33, -86]], 2.6, '#3B2520'); }
    if (kind === 'woman' && !jump && r(16) > 0.4) { rr(g, -40, -84, 24, 28, 3, '#E9DCC3'); g.fillStyle = '#D93A20'; g.fillRect(-40, -74, 24, 5); }
    g.restore();
  }
  // somebody sitting behind the stall
  function seller(g, x, look, mama, y = 0) {
    const r = k => hash(look * 57 + k), skin = pick(SKIN, r(1)), c = pick(CLOTH, r(2)); g.save(); g.translate(x, y);
    if (mama) { capulana(g, [[-22, -54], [22, -54], [36, -22], [30, 0], [-30, 0], [-36, -22]], c, r(3)); } else { rr(g, -20, -52, 40, 28, 9, '#4A5670'); line(g, [[-14, -34], [-18, -4]], 12, '#4A5670'); line(g, [[14, -34], [18, -4]], 12, '#4A5670'); }
    const top = mama ? c[1] : '#F0B02E'; g.beginPath(); g.moveTo(-20, -96); g.quadraticCurveTo(0, -106, 20, -96); g.lineTo(20, -48); g.lineTo(-20, -48); g.closePath(); g.fillStyle = top; g.fill();
    line(g, [[-19, -92], [-29, -70], [-12, -58]], 9.5, skin); line(g, [[19, -92], [29, -70], [14, -60]], 9.5, skin); if (!mama) { g.fillStyle = INK; g.fillRect(-3, -99, 6, 50); }
    rr(g, -5, -108, 10, 14, 4, skin); oval(g, 0, -118, 13, 14, skin); oval(g, -5, -119, 2, 2.3, INK); oval(g, 5, -119, 2, 2.3, INK); g.beginPath(); g.arc(0, -113.5, 4.6, 0.25, 2.9); g.lineWidth = 2.2; g.strokeStyle = '#4A1520'; g.stroke();
    const h = mama ? pick(CLOTH, r(5)) : ['#1E1512', '#1E1512']; g.beginPath(); g.ellipse(0, -121, 14.4, 14, 0, Math.PI, TAU); g.fillStyle = h[0]; g.fill(); if (mama) { g.beginPath(); g.ellipse(0, -122, 14.8, 5, 0, Math.PI, TAU); g.fillStyle = h[1]; g.fill(); oval(g, 9, -133, 7, 5.5, h[1], 0.4); }
    g.restore();
  }
  function umbrella(g, x, y, w, a, b) {
    line(g, [[x, 0], [x, y]], 4.5, '#7A6A66');
    for (let i = 0; i < 8; i++) { const x0 = x - w + i * w / 4, x1 = x0 + w / 4; g.beginPath(); g.moveTo(x, y - 42); g.quadraticCurveTo(x + (x0 - x) * 0.72, y - 34, x0, y); g.quadraticCurveTo((x0 + x1) / 2, y + 10, x1, y); g.quadraticCurveTo(x + (x1 - x) * 0.72, y - 34, x, y - 42); g.fillStyle = i % 2 ? a : b; g.fill(); }
    g.beginPath(); g.moveTo(x, y - 42); g.quadraticCurveTo(x + w * 0.72, y - 34, x + w, y); g.lineTo(x + w * 0.4, y + 3); g.closePath(); g.fillStyle = 'rgba(42,22,48,.16)'; g.fill(); oval(g, x, y - 43, 4, 4, INK);
  }
  const pile = (g, x, y, n, r, c, hi) => { for (let k = 0; k < n; k++) for (let i = 0; i < n - k; i++) { const px = x + (i - (n - k - 1) / 2) * r * 1.9, py = y - k * r * 1.62; oval(g, px, py, r, r, c); oval(g, px - r * 0.3, py - r * 0.35, r * 0.3, r * 0.25, hi); } };
  const word = (g, s, x, y, size, c, max) => { g.font = `${size}px Bowlby, "Arial Black", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y, max); };

  function stall(g, kind, look, down) {
    if (down) {
      const c = { tomato: '#D93A20', fruit: '#F2A33C', credit: '#F6C445', shoes: '#5B3B2E', badjia: '#C9792F', clothes: '#E46A92' }[kind];
      if (kind !== 'shoes') seller(g, 34, look, kind !== 'credit' && kind !== 'clothes');
      g.save(); g.rotate(-0.12); rr(g, -76, -20, 88, 11, 3, '#A9743F'); line(g, [[-60, -12], [-66, 2]], 6, '#7F5430'); line(g, [[-6, -14], [6, 0]], 6, '#7F5430'); g.restore();
      for (let i = 0; i < 9; i++) oval(g, -74 + hash(i + look) * 130, -5 - hash(i * 3 + look) * 9, 6.5, 6, c); return;
    }
    const table = (y, col, cloth) => { line(g, [[-68, y], [-70, 0]], 7, '#7F5430'); line(g, [[68, y], [70, 0]], 7, '#7F5430'); rr(g, -80, y - 6, 160, 12, 3, col); if (cloth) { capulana0(g, y + 5, cloth); } };
    const capulana0 = (g, y, c) => { g.save(); g.beginPath(); g.moveTo(-78, y - 3); g.lineTo(78, y - 3); g.lineTo(76, y + 30); for (let i = 0; i < 8; i++) g.quadraticCurveTo(76 - i * 19 - 9.5, y + 38, 76 - (i + 1) * 19, y + 30); g.closePath(); g.clip(); g.fillStyle = c[0]; g.fillRect(-80, y - 4, 160, 50); for (let i = 0; i < 12; i++) { oval(g, -72 + i * 13, y + 11 + (i % 2) * 8, 5, 5, c[1]); oval(g, -72 + i * 13, y + 11 + (i % 2) * 8, 2, 2, '#FFF4DC'); } g.fillStyle = 'rgba(42,22,48,.16)'; g.fillRect(28, y - 4, 60, 50); g.restore(); };
    const c = pick(CLOTH, hash(look * 13));
    if (kind === 'tomato') { seller(g, 0, look, true, -18); table(-46, '#A9743F', c); for (const x of [-56, -19, 19, 56]) pile(g, x, -58, 3, 7.6, '#D93A20', '#FF9A7A'); rr(g, 34, -22, 44, 19, 3, '#FFF4DC'); word(g, '50 MT', 56, -12, 11, INK, 40); }
    else if (kind === 'fruit') { umbrella(g, 0, -190, 92, '#2F8757', '#FFF4DC'); seller(g, -8, look, true, -18); table(-46, '#A9743F', c); pile(g, -54, -58, 3, 8, '#F2A33C', '#FFD98A'); pile(g, 56, -58, 3, 8, '#8DB04A', '#D8E59A'); for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(-12 + i * 6, -60, 5, 17, -0.5 + i * 0.22, 0, TAU); g.fillStyle = i % 2 ? '#F6C445' : '#E8B02F'; g.fill(); } }
    else if (kind === 'credit') { umbrella(g, 0, -186, 88, '#F0B02E', '#D93A20'); seller(g, 0, look, false, -16); rr(g, -48, -62, 96, 60, 5, '#D93A20'); rr(g, -48, -62, 96, 8, 4, '#FFF4DC'); poly(g, [[22, -54], [48, -54], [48, -2], [22, -2]], 'rgba(42,22,48,.16)'); word(g, 'CRÉDITO', 0, -33, 17, '#FFF4DC', 86); word(g, '20 · 50 · 100', 0, -15, 9, '#FFD98A', 80); }
    else if (kind === 'shoes') { rr(g, 22, -64, 44, 8, 3, '#A9743F'); rr(g, 58, -112, 8, 56, 3, '#A9743F'); line(g, [[26, -58], [24, 0]], 6, '#7F5430'); line(g, [[62, -58], [64, 0]], 6, '#7F5430'); g.save(); g.translate(42, -18); g.scale(0.98, 0.98); seller(g, 0, look, false); g.restore(); rr(g, -8, -26, 34, 24, 3, '#5B3B2E'); poly(g, [[-2, -34], [20, -34], [24, -26], [-6, -26]], '#7F5430'); seller(g, -46, look + 3, false, 0); for (let i = 0; i < 3; i++) { oval(g, -72 + i * 13, -5, 8, 5, ['#2A1A1E', '#8C4A2B', '#D93A20'][i]); } }
    else if (kind === 'badjia') { seller(g, 14, look, true, -18); table(-46, '#C98A3A', c); rr(g, -74, -82, 60, 30, 4, 'rgba(214,236,236,.85)'); g.lineWidth = 3; g.strokeStyle = '#A9743F'; g.strokeRect(-74, -82, 60, 30); pile(g, -44, -60, 4, 6, '#C9792F', '#F0B865'); for (let i = 0; i < 4; i++) oval(g, 26 + i * 14, -57, 9, 5.6, '#E3AE62'); rr(g, -32, -30, 78, 22, 3, '#FFF4DC'); word(g, 'BADJIAS', 7, -18, 14, '#8C2F39', 72); }
    else { line(g, [[-72, 0], [-66, -158]], 6, '#7A6A66'); line(g, [[72, 0], [66, -158]], 6, '#7A6A66'); line(g, [[-70, -156], [70, -156]], 6, '#7A6A66'); seller(g, 40, look, false); const cs = ['#D93A20', '#F4EBDD', '#2B4C8C', '#F0B02E', '#E46A92', '#2F8757']; for (let i = 0; i < 6; i++) { const x = -58 + i * 23, f = cs[(i + Math.floor(look * 6)) % 6]; poly(g, [[x - 5, -152], [x + 5, -152], [x + 15, -142], [x + 10, -128], [x + 9, -88 - (i % 2) * 8], [x - 9, -88 - (i % 2) * 8], [x - 10, -128], [x - 15, -142]], f); poly(g, [[x + 3, -152], [x + 5, -152], [x + 15, -142], [x + 10, -128], [x + 9, -92], [x + 3, -92]], 'rgba(42,22,48,.16)'); } }
  }

  function tree(g, look) {                                        // an acacia in flower (red) or a jacaranda (violet)
    const f = look < 0.5 ? ['#A8321F', '#D9472B', '#F07048', '#5E7B3A'] : ['#6A4B94', '#8C69B8', '#B397D6', '#6B8A45'];
    g.beginPath(); g.moveTo(-17, 0); g.quadraticCurveTo(-10, -160, -14, -300); g.lineTo(-90, -430); g.lineTo(-76, -436); g.lineTo(0, -330); g.lineTo(64, -450); g.lineTo(80, -442); g.lineTo(15, -290); g.quadraticCurveTo(10, -140, 19, 0); g.closePath(); g.fillStyle = '#6B4A42'; g.fill();
    g.save(); g.beginPath(); g.rect(-30, -115, 60, 115); g.clip(); g.beginPath(); g.moveTo(-17, 0); g.quadraticCurveTo(-13, -60, -12.5, -115); g.lineTo(12, -115); g.quadraticCurveTo(13, -60, 19, 0); g.closePath(); g.fillStyle = '#F4EBDD'; g.fill(); g.fillStyle = 'rgba(42,22,48,.18)'; g.fillRect(3, -115, 20, 115); g.restore();
    for (const [k, n, dy, sz] of [[0, 34, 16, 58], [3, 16, 4, 46], [1, 34, -10, 48], [2, 26, -34, 32]]) for (let i = 0; i < n; i++) { const a = hash(i * 3 + k * 40 + look * 9) * TAU, d = Math.sqrt(hash(i * 7 + k * 13 + look)); oval(g, Math.cos(a) * d * 255, -500 + dy + Math.sin(a) * d * 95, sz * (0.6 + hash(i + k) * 0.6), sz * 0.6 * (0.6 + hash(i * 2 + k) * 0.6), f[k]); }
  }
  function palm(g, look) {
    g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(8, -260, 0, -560); g.lineTo(14, -560); g.quadraticCurveTo(26, -260, 14, 0); g.closePath(); g.fillStyle = '#8A5E55'; g.fill();
    for (let l = 0; l < 2; l++) for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * 0.5 + (hash(look * 9 + k) - 0.5) * 0.3 + l * 0.22, L = 190, ex = Math.cos(a) * L + 7, ey = Math.sin(a) * L * 0.5 - 480 + Math.abs(Math.cos(a)) * 40, mx = Math.cos(a) * L * 0.55 + 7, my = Math.sin(a) * L * 0.62 - 580; const col = l ? (k < 4 ? '#8C9A4B' : '#5F7F48') : '#3F5A44'; g.beginPath(); g.moveTo(7, -560); g.quadraticCurveTo(mx, my - 14, ex, ey); g.quadraticCurveTo(mx, my + 30, 7, -548); g.fillStyle = col; g.fill(); for (let j = 2; j < 9; j++) { const t = j / 9, u = 1 - t, qx = u * u * 7 + 2 * u * t * mx + t * t * ex, qy = u * u * -560 + 2 * u * t * my + t * t * ey; line(g, [[qx, qy], [qx + Math.cos(a) * 12, qy + 36 - t * 14]], 6, col); } }
  }
  const SIGNS = [['BARBEARIA', 'Mano Zé', '#1E6673'], ['MERCEARIA', 'Boa Hora', '#D93A20'], ['PADARIA', 'Sol da Rua', '#C9792F'], ['SALÃO', 'Tia Elisa', '#B83E6B'], ['TAKE AWAY', 'da Esquina', '#2F8757'], ['ALFAIATE', 'Bom Corte', '#5B2350'], ['OFICINA', 'Tudo Anda', '#2B4C8C']];
  function sign(g, n) { const s = SIGNS[n % SIGNS.length]; rr(g, -64, -78, 128, 78, 8, INK); rr(g, -61, -75, 122, 72, 6, s[2]); word(g, s[0], 0, -49, 20, '#FFF4DC', 110); g.font = '600 19px Barlow, sans-serif'; g.fillStyle = '#FFD98A'; g.fillText(s[1], 0, -23, 108); }
  function lamp(g) { line(g, [[0, 0], [0, -620]], 11, '#6B5A62'); line(g, [[0, -615], [70, -650]], 8, '#6B5A62'); rr(g, 60, -660, 50, 12, 6, '#FFF0C0'); }
  function avenue(g) { line(g, [[0, 0], [0, -262]], 7, '#6B5A62'); rr(g, -88, -262, 176, 48, 6, '#FFF4DC'); rr(g, -84, -258, 168, 40, 4, '#1F4E9C'); word(g, 'AV. ALBERT LUTHULI', 0, -237, 15, '#FFF4DC', 154); }
  function banner(g, text) { for (const x of [-395, 395]) { line(g, [[x, 0], [x, -400]], 14, '#A9743F'); } g.save(); g.beginPath(); g.moveTo(-392, -392); g.quadraticCurveTo(0, -362, 392, -392); g.lineTo(392, -288); g.quadraticCurveTo(0, -250, -392, -288); g.closePath(); g.clip(); g.fillStyle = '#D93A20'; g.fillRect(-400, -400, 800, 160); for (let i = 0; i < 30; i++) { const x = -385 + i * 27, y = (x / 392) ** 2; oval(g, x, -366 - y * 24 + 4, 9, 9, '#F6C445'); oval(g, x, -366 - y * 24 + 4, 4, 4, '#5B2350'); oval(g, x, -266 - y * 28, 9, 9, '#F6C445'); oval(g, x, -266 - y * 28, 4, 4, '#5B2350'); } word(g, text, 0, -314, 58, '#FFF4DC', 640); g.restore(); }

  const BOX = { person: [62, 215, 8], stall: [104, 242, 10], tree: [330, 660, 10], palm: [230, 760, 10], sign: [68, 82, 4], lamp: [120, 670, 10], banner: [405, 410, 8], avenue: [92, 268, 6] };
  const store = new Map();
  // get('person', 'mama', look, pose, back) gives { c, w, h, ox, oy } in centimetres
  function get(type, ...a) {
    const key = type + a.join('|'); let s = store.get(key); if (s) return s;
    const [hw, up, dn] = BOX[type], k = type === 'tree' || type === 'palm' || type === 'lamp' ? 0.8 : type === 'banner' ? 1 : K, c = document.createElement('canvas'); c.width = Math.ceil(hw * 2 * k); c.height = Math.ceil((up + dn) * k);
    const g = c.getContext('2d'); g.scale(k, k); g.translate(hw, up); ({ person, stall, tree, palm, sign, lamp, banner, avenue })[type](g, ...a);
    s = { c, w: hw * 2, h: up + dn, ox: hw, oy: up }; store.set(key, s); return s;
  }

  // long locks from behind: a fan of thick strands that swing with the rider
  function locks(g, who, sh, lean, under) {
    const n = under ? 8 : 7, sw = -lean * 26; if (under) poly(g, [[-11, sh - 30], [11, sh - 30], [15 + sw * 0.5, sh], [-15 + sw * 0.5, sh]], '#17357E');
    for (let i = 0; i < n; i++) { const p = i / (n - 1) * 2 - 1, wild = hash(i * 3.7 + (under ? 1 : 5)), x = p * (under ? 14 : 10), len = (under ? 15 : 2) - Math.abs(p) * 4 + wild * 8, end = [x * 1.45 + sw + (wild - 0.5) * 5, sh + len], pts = [[x * 0.6, sh - 32 + Math.abs(p) * 6], [x * 1.12, sh - 16], [x * 1.36 + sw * 0.5, sh + len * 0.3], end]; line(g, pts, 5, '#17357E'); line(g, pts, 3.6, i % 2 ? who.hl : who.hc); if (i % 3 === 1) oval(g, end[0], end[1] - 3, 2.6, 2.2, '#F6C445'); }
  }
  // the same rider's face, for choosing who goes down. Fits a 60 x 60 square.
  function face(g, who) {
    rr(g, 0, 0, 60, 60, 8, '#9CCBBF');
    const S = who.skin; const B = who.wide || 1; rr(g, 30 - 22 * B, 50, 44 * B, 20, 10, who.shirt); rr(g, 30 - 5 * B, 42, 10 * B, 13, 4, S);
    if (who.hair === 'locks') for (let i = 0; i < 9; i++) { const p = i / 4 - 1; line(g, [[30 + p * 10, 14], [30 + p * 20, 24], [30 + p * 22, 48 - Math.abs(Math.abs(p) - 0.7) * 8]], 5.6, i % 2 ? who.hl : who.hc); }
    oval(g, 14.5, 31, 3.4, 4.4, S); oval(g, 45.5, 31, 3.4, 4.4, S); oval(g, 30, 30, 15, 16.5, S); if (B > 1) oval(g, 30, 36, 17.5, 12, S);
    const top = (c, h) => { g.beginPath(); g.ellipse(30, 25, 15.8, h, 0, Math.PI, TAU); g.quadraticCurveTo(30, 17, 14.2, 25); g.fillStyle = c; g.fill(); };
    if (who.hair === 'high') rr(g, 15.5, 2, 29, 21, 8, who.hc); if (who.hair === 'cap') { for (const d of [-1, 1]) for (let i = 0; i < 3; i++) oval(g, 30 + d * (15.6 - i * 0.5), 24 + i * 4, 3.5, 3.4, who.hc); top(who.hat, 15); rr(g, 12, 21, 36, 5.4, 2.7, who.hat); g.fillStyle = 'rgba(42,22,48,.25)'; g.fillRect(14, 24.6, 32, 1.8); } else { top(who.hc, 13.5); if (who.hair === 'short') for (let i = 0; i < 6; i++) oval(g, 17.5 + i * 5, 17 - Math.sin((i + 0.5) / 6 * Math.PI) * 6, 4, 4, who.hc); } if (who.hair === 'locks') for (let i = 0; i < 5; i++) line(g, [[20 + i * 5, 12.5], [18.5 + i * 5.8, 19]], 4, i % 2 ? who.hl : who.hc);
    oval(g, 24, 31, 2.1, 2.7, INK); oval(g, 36, 31, 2.1, 2.7, INK); if (who.hl && who.hair !== 'locks') { line(g, [[21, 26.4], [26, 25.8]], 1.7, who.hl); line(g, [[34, 25.8], [39, 26.4]], 1.7, who.hl); } g.beginPath(); g.arc(30, 36, 5, 0.2, Math.PI - 0.2); g.closePath(); g.fillStyle = '#FFFDF6'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#4A1520'; g.stroke();
  }

  // ---------- a cart and its rider, from behind. Origin on the ground, in centimetres. ----------
  function cart(g, who, st) {
    const { steer = 0, brake = 0, spin = 0, lean = 0, paint = '#D93A20', name = '', gear = {}, help = 0, noRider = 0, cheer = 0 } = st, big = 1 + (gear.bearing || 0) * 0.13, wood = ['#B98359', '#C9935A', '#D9A866'][gear.plank || 0];
    const wheel = (x, y, k) => { const r = 10.5 * k * big; rr(g, x - 5 * k, y - r * 2, 10 * k, r * 2, 4.4 * k, '#5E6672'); rr(g, x - 5 * k, y - r * 2, 4 * k, r * 2, 3 * k, '#C9D2D8'); for (let i = 0; i < 4; i++) { const p = ((i / 4 + spin) % 1 + 1) % 1; g.fillStyle = 'rgba(42,22,48,.4)'; g.fillRect(x - 4.4 * k, y - r * 2 + p * r * 2, 8.8 * k, 1.6 * k); } };
    // front axle, turned by the rope
    g.save(); g.translate(0, -47); const fy = steer * 10; wheel(-33 - steer * 2, 3 - fy, 0.78); wheel(33 - steer * 2, 3 + fy, 0.78); line(g, [[-32 - steer * 2, -9 - fy], [32 - steer * 2, -9 + fy]], 8, '#8A5B36'); g.restore();
    // plank
    poly(g, [[-27, -20], [27, -20], [19 + steer * 2, -57], [-19 + steer * 2, -57]], wood); for (const x of [-9, 9]) line(g, [[x, -21], [x * 0.72 + steer * 2, -56]], 1.4, 'rgba(90,50,30,.45)');
    rr(g, -42, -21, 84, 8, 3, '#8A5B36'); wheel(-42, 0, 1); wheel(42, 0, 1);
    const f1 = [-32 - steer * 2, -58 - steer * 10], f2 = [32 - steer * 2, -58 + steer * 10], S = who.skin, B = who.wide || 1, L = 1 + (B - 1) * 0.8;   // B: how broad the rider is
    if (!noRider) {
      // legs reach for the axle, or for the ground when braking
      for (const d of [-1, 1]) { const foot = brake ? [d * 56, -5] : [d * 25 - steer * 2, -61 + d * steer * 9], knee = brake ? [d * 38, -34] : [d * 27, -47]; line(g, [[d * 9 * B, -32], knee, foot], 11 * L, S); line(g, [[d * 9 * B, -32], [(d * 9 + knee[0] * 2) / 3, (-32 + knee[1] * 2) / 3]], 14 * L, who.shorts); if (brake) { rr(g, foot[0] - 7, foot[1] - 3, 15, 7, 3, '#C98A3A'); rr(g, foot[0] - 7, foot[1] + 1.5, 15, 3.5, 1.5, '#3B2520'); } else oval(g, foot[0], foot[1], 6, 7.5, '#C98A3A'); }
      g.save(); g.translate(0, -26); g.rotate(lean); const sh = -52;
      const hand = d => cheer ? [d * 30, sh - 42] : [d * 15 - steer * 7, sh + 22 - d * steer * 5];
      for (const d of [-1, 1]) { const h = hand(d); line(g, [[d * 15 * B, sh + 6], cheer ? [d * 28 * B, sh - 12] : [d * 27 * B, sh + 17], h], 8.5 * L, S); line(g, [[d * 15 * B, sh + 6], cheer ? [d * 23 * B, sh - 5] : [d * 23 * B, sh + 13]], 12 * L, who.shirt); }
      rr(g, -15 * B, -14, 30 * B, 17, 6, who.shorts); const belly = (B - 1) * 26, body = () => { g.beginPath(); g.moveTo(-18 * B, sh + 5); g.quadraticCurveTo(0, sh - 7, 18 * B, sh + 5); g.quadraticCurveTo(16.5 * B + belly, sh + 30, 15 * B, -8); g.lineTo(-15 * B, -8); g.quadraticCurveTo(-16.5 * B - belly, sh + 30, -18 * B, sh + 5); g.closePath(); };
      body(); g.fillStyle = who.shirt; g.fill(); g.save(); body(); g.clip(); g.fillStyle = 'rgba(42,22,48,.18)'; g.fillRect(7.5 * B, sh - 4, 40, 56); g.restore();
      if (who.num) word(g, who.num, 0, sh + 24, 17, 'rgba(42,22,48,.75)', 26);
      rr(g, -4.5 * B, sh - 9, 9 * B, 12, 4, S); oval(g, -13, sh - 19, 3, 4, S); oval(g, 13, sh - 19, 3, 4, S); oval(g, 0, sh - 20, 13, 14, S); if (B > 1) oval(g, 0, sh - 14, 14, 9.5, S);
      if (who.hair === 'cap') { oval(g, 0, sh - 18, 13.4, 12, who.hc); for (let i = 0; i < 6; i++) oval(g, -10 + i * 4, sh - 10 + Math.sin((i + 0.5) / 6 * Math.PI) * 3, 3.2, 3.2, who.hc); if (who.hl) line(g, [[-6, sh - 13], [-5, sh - 8]], 1.3, who.hl), line(g, [[5, sh - 13], [4, sh - 8]], 1.3, who.hl); g.beginPath(); g.ellipse(0, sh - 24, 13.8, 13, 0, Math.PI * 0.94, Math.PI * 2.06); g.closePath(); g.fillStyle = who.hat; g.fill(); oval(g, 0, sh - 35, 2.2, 2, '#FFF4DC'); rr(g, -8, sh - 23, 16, 4, 2, 'rgba(42,22,48,.4)'); }
      else { const hc = who.hc, tall = who.hair === 'locks'; if (tall) locks(g, who, sh, lean, true); oval(g, 0, sh - 22, 13.6, 13, hc); if (who.hl && !tall) { g.save(); g.beginPath(); g.ellipse(0, sh - 22, 13.6, 13, 0, 0, TAU); g.clip(); g.fillStyle = who.hl; g.fillRect(5, sh - 40, 12, 34); g.restore(); } if (tall) locks(g, who, sh, lean, false); if (who.hair === 'high') rr(g, -12, sh - 43, 24, 20, 8, hc); if (who.hair === 'braids') for (const d of [-1, 1]) { line(g, [[d * 9, sh - 24], [d * 17, sh - 10], [d * 16, sh + 4]], 6, '#1E1512'); oval(g, d * 16, sh + 6, 3.6, 3.6, '#F6C445'); } }
      g.restore();
      if (!cheer) { const c = Math.cos(lean), s = Math.sin(lean), at = d => { const h = hand(d); return [h[0] * c - h[1] * s, -26 + h[0] * s + h[1] * c]; }; line(g, [f1, at(-1)], 2, '#F4EBDD'); line(g, [f2, at(1)], 2, '#F4EBDD'); }
    } else line(g, [f1, [0, -40], f2], 2, '#F4EBDD');
    // back board with the name
    rr(g, -29, -37, 58, 19, 3, paint); rr(g, -29, -37, 58, 4, 2, 'rgba(255,255,255,.28)'); for (const x of [-25.5, 25.5]) oval(g, x, -28, 1.5, 1.5, '#FFF4DC'); if (name) word(g, name, 0, -26.5, 11.5, '#FFF4DC', 46);
  }
  window.SPRITES = { get, cart, face, hash, oval, rr, poly, line, pick, word, clear: () => store.clear() };
})();
