// The street in perspective, drawn piece by piece from the bottom of the hill up to you. No pictures are loaded.
(function () {
  const C = CONFIG, { get, cart, hash, oval, rr, pick } = SPRITES, INK = '#2A1630', SEG = C.SEG, FAR = 68, NEAR = 0.8;
  const WALL = -3.95, KERB = 3.6, ROAD0 = 3.95, ROAD1 = 12.2, FAR1 = 14.6;
  const LOOK = [
    { top: '#4FB3BF', low: '#FFE3AE', haze: '#F3D9B4', sea: '#4FA3A5', sun: 0.74, sunY: 0.12, slab: ['#D9C4B4', '#D2BBAC'], tint: null, shade: 'rgba(76,40,96,.30)' },
    { top: '#2F9FC4', low: '#CBEBDD', haze: '#DCE6D2', sea: '#2F93A8', sun: 0.5, sunY: -0.2, slab: ['#E3D3C0', '#DBC9B6'], tint: null, shade: 'rgba(70,40,100,.36)' },
    { top: '#D9705A', low: '#FFD07A', haze: '#F2B07C', sea: '#B0787C', sun: 0.36, sunY: 0.21, slab: ['#D2A592', '#C99A89'], tint: 'rgba(255,130,60,.13)', shade: 'rgba(80,30,90,.36)' }
  ];
  let cv, g, W = 0, H = 0, dpr = 1, f = 600, hy = 200, portrait = false, look = LOOK[0];
  let T, cx = 0, cy = 0, cz = 0, ch = 0, x0 = 0, decor = null;

  function resize(canvas) {
    cv = canvas; g = cv.getContext('2d'); dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2.6e6 / (cv.clientWidth * cv.clientHeight || 1)));
    W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); portrait = H > W * 1.1;
  }

  // ---------- colours fade into the haze with distance ----------
  const mixed = new Map();
  function fog(c, d) {
    const n = Math.max(0, Math.min(9, Math.floor((d - 28) / 11))); if (!n || c[0] !== '#') return c;
    const key = c + n + look.haze; let m = mixed.get(key); if (m) return m;
    const a = parseInt(c.slice(1), 16), b = parseInt(look.haze.slice(1), 16), k = n / 11, ch = s => Math.round((a >> s & 255) * (1 - k) + (b >> s & 255) * k);
    m = `rgb(${ch(16)},${ch(8)},${ch(0)})`; mixed.set(key, m); return m;
  }

  // ---------- the camera ----------
  const px = (x, z) => W / 2 + (T.x(z) - x0 - ch * (z - cz) + x - cx) * f / (z - cz);
  const py = (y, z) => hy - (y - cy) * f / (z - cz);                // y: absolute height
  const gy = z => T.y(z);
  function quad(xa, ya, za, xb, yb, zb, xc, yc, zc, xd, yd, zd, c) { g.beginPath(); g.moveTo(px(xa, za), py(ya, za)); g.lineTo(px(xb, zb), py(yb, zb)); g.lineTo(px(xc, zc), py(yc, zc)); g.lineTo(px(xd, zd), py(yd, zd)); g.closePath(); g.fillStyle = c; g.fill(); }

  // a ragged shape lying on the ground
  function patch(x, z, r, rz, n, c, up = 0, k = 1) { g.beginPath(); for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2, q = (0.74 + hash(n * 7 + i) * 0.4) * k, zz = Math.max(cz + NEAR, z + Math.sin(a) * rz * q), X = px(x + Math.cos(a) * r * q, zz), Y = py(gy(zz) + up, zz); i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.closePath(); g.fillStyle = c; g.fill(); }
  function hole(x, z, r, n, d, up, road, wet) {
    const rz = r * 1.25 + 0.12; patch(x, z, r + 0.13, rz + 0.13, n, fog(road ? '#9C8A8C' : '#A67A68', d), up); patch(x, z, r + 0.02, rz, n, fog('#41293A', d), up); patch(x + r * 0.07, z - rz * 0.2, r * 0.82, rz * 0.68, n + 2, fog(wet ? '#5F9AA3' : road ? '#6B5358' : '#9A5D45', d), up); if (wet && d < 40) patch(x - r * 0.15, z - rz * 0.1, r * 0.4, rz * 0.2, n + 4, '#B9DAD6', up);
    if (d < 45) for (let i = 0; i < 5; i++) { const a = hash(n + i * 3) * 6.28, q = 1.15 + hash(n * 2 + i) * 0.5; patch(x + Math.cos(a) * r * q, z + Math.sin(a) * rz * q, 0.05 + hash(i + n) * 0.05, 0.06, n + i, fog(road ? '#5D4C56' : '#A98476', d), up + 0.02); }
  }

  // ---------- the street's houses, invented, worked out once for each hill ----------
  const PAINT = ['#E9B08A', '#C9776A', '#F0CE8E', '#8FB8AE', '#D98E9A', '#E8DCC4', '#A9859F', '#7FA6B8', '#D9A05F'];
  function lots(side, n0, n1, seed) {
    const out = []; let z = n0, i = 0;
    while (z < n1) {
      const r = k => hash(seed + i * 17.3 + k), t = r(0), len = 9 + r(1) * 8, l = { z0: z, z1: z + len, col: pick(PAINT, r(2)), parts: [], type: t < 0.42 ? 'shop' : t < 0.72 ? 'flats' : 'garden', i };
      const add = (a, b, y0, y1, c, o = 0) => l.parts.push({ a: z + a, b: z + b, y0, y1, c, o });
      if (l.type === 'shop') {
        l.h = 4.2 + r(3) * 1.2; l.sign = side < 0; add(0, len, 0, 0.7, '#8C5A5E'); l.awn = [z + 1, z + len - 1, pick(['#D93A20', '#1E6673', '#F0B02E', '#2F8757', '#B83E6B'], r(4))];
        for (let a = 1.4; a < len - 2.2; a += 3) { add(a, a + 1.7, 0, 2.5, '#4B2A42'); add(a + 0.2, a + 1.5, 0.7, 2.1, pick(['#F0B02E', '#E46A92', '#7FC1B8', '#F4EBDD'], r(a))); add(a + 0.2, a + 1.5, 1.35, 1.45, '#4B2A42'); }
        add(0, len, l.h - 0.35, l.h, '#FFF1D6');
      } else if (l.type === 'flats') {
        const fl = 3 + Math.floor(r(3) * 4); l.h = 3.6 + fl * 3; l.floors = fl; add(0, len, 0, 3.2, pick(['#8C5A5E', '#6E8C8A', '#A98A6B'], r(5))); add(len * 0.4, len * 0.4 + 1.5, 0, 2.6, '#3B2438'); add(1, 2.4, 1.2, 2.5, '#4B2A42'); add(len - 2.6, len - 1.2, 1.2, 2.5, '#4B2A42');
        for (let k = 0; k < fl; k++) for (let a = 0.8; a < len - 1.4; a += 2.6) { add(a, a + 1.5, 4.1 + k * 3, 6 + k * 3, r(k * 7 + a) > 0.8 ? '#FFD98A' : '#5B3A55'); }
        l.bal = side < 0 || r(6) > 0.4; add(0, len, l.h - 0.4, l.h, '#FFF1D6');
        if (l.bal) l.wash = r(7);
      } else { l.h = 2.4; l.green = true; add(0, len, 2.2, 2.4, '#FFF1D6'); add(len * 0.55, len * 0.55 + 1.6, 0, 2.2, pick(['#1E6673', '#2F8757', '#8C2F39'], r(8))); if (r(9) > 0.35) for (let k = 0; k < 7; k++) add(0.6 + k * 0.62, 1.05 + k * 0.62, 0.75 + (k % 2) * 0.2, 1.5 + (k % 3) * 0.12, ['#D93A20', '#F6C445', '#1E6673'][k % 3]); }
      out.push(l); z += len; i++;
    }
    return out;
  }
  function build(track) {
    T = track; const seed = 5 + track.level * 31, end = track.length + C.RUNOUT + 170, by = new Map(), put = (z, o) => { const k = Math.floor(z / SEG); if (!by.has(k)) by.set(k, []); by.get(k).push({ z, ...o }); };
    decor = { track, L: lots(-1, -30, end, seed), R: lots(1, -30, end, seed + 400), by, shade: [] };
    for (let z = -18, i = 0; z < end; z += 17 + hash(seed + i) * 9, i++) {
      const v = hash(seed + i * 3.7); if (v < 0.68) { const l = Math.round(hash(i * 5 + seed) * 6) / 6; put(z, { k: 'tree', x: 4.15, l }); decor.shade.push({ x: 1.9, z: z + 1.2, rx: 3, rz: 3.3 }); } else if (v < 0.84) { put(z, { k: 'palm', x: 4.15, l: i % 3 }); decor.shade.push({ x: 2.6, z: z + 1, rx: 1.7, rz: 1.6 }); } else put(z, { k: 'lamp', x: 4.1 });
      put(z + 8, { k: 'tree', x: 12.6, sc: 0.62, l: Math.round(hash(i * 9 + seed) * 6) / 6 });
      const p = hash(seed + i * 8.1); if (p < 0.72) put(z + 5, { k: 'car', x: 5.05, type: p < 0.2 ? 'chapa' : 'car', c: pick(['#F4EBDD', '#B0413A', '#5C7E94', '#D8B36A', '#3E5F5A', '#C9C2BC'], hash(i + seed)) });
    }
    let shop = track.level * 3; for (const l of decor.L) { if (l.sign) put(l.z0 + 2, { k: 'sign', x: WALL + 0.86, n: shop++ }); if (l.green) for (let a = 1; a < l.z1 - l.z0; a += 1.3) put(l.z0 + a, { k: 'bush', x: WALL - 0.15, y: 2.45, c: hash(l.i * 3) > 0.45 ? '#C2306B' : '#E07A2F', r: hash(a * 7 + l.i) }); if (l.green) put(l.z0 + 6, { k: 'palm', x: -7.5, l: l.i % 3 }); }
    for (const [o, r] of track.stalls.map(o => [o, 1.2])) decor.shade.push({ x: o.x + 0.25, z: o.z + 0.3, rx: r, rz: 0.75 });
    put(track.length, { k: 'banner', x: 0 });
    for (let z = 13, i = 0; z < track.length; z += 150, i++) put(z, { k: 'avenue', x: 3.72 });
    decor.road = []; for (let z = -14, i = 0; z < end; z += 3.4 + hash(seed + i * 2.3) * 6, i++) { const o = { x: ROAD0 + 1.9 + hash(seed + i * 6.1) * 5.7, z, r: 0.3 + hash(seed + i * 4.7) * 0.55, n: i, wet: hash(i * 11 + seed) < 0.25 }; decor.road.push(o); put(z, { k: 'pit', ...o }); }
    for (let i = 0; i < 16; i++) put(track.length + 3 + i * 1.3, { k: 'fan', x: (i % 2 ? 1 : -1) * (2.9 + hash(i) * 0.5), kind: ['student', 'woman', 'man', 'student', 'mama'][i % 5], l: Math.round(hash(i * 4) * 12) / 12 });
    for (let i = 0; i < 9; i++) put(6 + i * 2.2, { k: 'fan', x: (i % 2 ? 1 : -1) * 3.25, kind: ['student', 'student', 'man', 'woman'][i % 4], l: Math.round(hash(i * 6 + 2) * 12) / 12 });
  }

  function walls(l, side, wx, za, zb, d) {
    const base = gy((l.z0 + l.z1) / 2), e = 0.06, top = base + l.h; let c = fog(l.col, d);
    quad(wx, gy(za) - 0.1, za, wx, gy(zb) - 0.1, zb + e, wx, top, zb + e, wx, top, za, c);
    for (const p of l.parts) {
      const a = Math.max(za, p.a), b = Math.min(zb, p.b); if (b <= a) continue; const low = p.y0 === 0;
      quad(wx, low ? gy(a) : base + p.y0, a, wx, low ? gy(b) : base + p.y0, b === p.b ? b : b + e, wx, base + p.y1, b === p.b ? b : b + e, wx, base + p.y1, a, fog(p.c, d));
    }
    if (side > 0) return;
    if (l.bal) for (let k = 0; k < l.floors; k++) {                 // balconies: the underside is in shade
      const y = base + 3.75 + k * 3, a = Math.max(za, l.z0 + 0.5), b = Math.min(zb, l.z1 - 0.5), ox = wx + 0.75; if (b <= a) continue;
      quad(wx, y, a, wx, y, b, ox, y, b, ox, y, a, fog('#6B4560', d)); quad(ox, y, a, ox, y, b + e, ox, y + 0.95, b + e, ox, y + 0.95, a, fog('#FBE6C6', d));
      if (a === l.z0 + 0.5) quad(wx, y, a, ox, y, a, ox, y + 0.95, a, wx, y + 0.95, a, fog('#D9B79A', d));
      if (hash(l.i * 5 + k + Math.floor(za / 2)) > 0.72) quad(ox + 0.02, y + 0.1, a, ox + 0.02, y + 0.1, a + (b - a) * 0.6, ox + 0.02, y + 1, a + (b - a) * 0.6, ox + 0.02, y + 1, a, fog(pick(['#D93A20', '#1E6673', '#F6C445', '#FFFFFF', '#E46A92'], hash(za + k)), d));
    }
    if (l.awn) { const [s, t, col] = l.awn, a = Math.max(za, s), b = Math.min(zb, t), y = base + 2.75; for (let q = a; q < b - 0.01; q = Math.floor(q + 1.001)) { const q2 = Math.min(b, Math.floor(q + 1.001)); const cc = fog(Math.floor(q) % 2 ? col : '#FFF1D6', d); quad(wx, y + 0.55, q, wx, y + 0.55, q2 + 0.02, wx + 0.95, y, q2 + 0.02, wx + 0.95, y, q, cc); quad(wx + 0.95, y, q, wx + 0.95, y, q2 + 0.02, wx + 0.95, y - 0.22, q2 + 0.02, wx + 0.95, y - 0.22, q, cc); } if (a === s) { const y1 = y; g.beginPath(); g.moveTo(px(wx, a), py(y1 + 0.55, a)); g.lineTo(px(wx + 0.95, a), py(y1, a)); g.lineTo(px(wx + 0.95, a), py(y1 - 0.22, a)); g.lineTo(px(wx, a), py(y1 - 0.22, a)); g.fillStyle = fog('#6B3A50', d); g.fill(); } }
  }
  function lotAt(a, z) { let i = 0, j = a.length - 1; while (i < j) { const m = i + j + 1 >> 1; if (a[m].z0 <= z) i = m; else j = m - 1; } return i; }
  function side(list, s, wx, za, zb, d) {
    let i = lotAt(list, za), j = lotAt(list, zb - 0.001);
    for (let k = j; k >= i; k--) {
      const l = list[k], a = Math.max(za, l.z0), b = Math.min(zb, l.z1); if (b <= a) continue; walls(l, s, wx, a, b, d);
      if (a === l.z0) { const base = gy((l.z0 + l.z1) / 2), out = wx + s * 12; quad(wx, gy(a) - 0.1, a, out, gy(a) - 0.1, a, out, base + l.h, a, wx, base + l.h, a, fog(l.type === 'garden' ? '#B98D86' : '#A8707A', d)); if (l.floors && d < 70) for (let q = 0; q < l.floors; q++) for (const w of [1.4, 4.6, 7.8]) { const u = wx + s * w, v = u + s * 1.4, y = base + 4.1 + q * 3; quad(u, y, a, v, y, a, v, y + 1.8, a, u, y + 1.8, a, hash(l.i + q * 3 + w) > 0.8 ? '#FFD98A' : fog('#6B3F5C', d)); } }   // the end of the house, in shade
    }
  }

  function piece(k, d) {
    const za = Math.max(k * SEG, cz + NEAR), zb = (k + 1) * SEG, e = 0.05; if (zb <= za) return;
    const A = gy(za), B = gy(zb), strip = (xa, xb, c, up = 0) => quad(xa, A + up, za, xb, A + up, za, xb, B + up, zb + e, xa, B + up, zb + e, fog(c, d));
    strip(ROAD0, ROAD1, '#77666F', -0.16); strip(ROAD1, FAR1, look.slab[0]);
    { const q = hash(k * 2.7 + 40), x = ROAD0 + 0.6 + hash(k * 4.1) * 5.6; if (q < 0.34) strip(x, x + 0.9 + q * 4, q < 0.17 ? '#66555F' : '#87767C', -0.155); }   // old tar, patched and patched again
    if (k % 4 < 2 && hash(k * 5.3) > 0.3) strip(7.95, 8.1, '#DCCBAE', -0.15);
    strip(WALL, KERB, look.slab[(k & 1)]);
    if (hash(k * 9.1) > 0.4) strip(WALL, WALL + 0.25 + hash(k * 2.9) * 0.5, '#B9917C'); if (hash(k * 7.3) > 0.6) strip(KERB - 0.2 - hash(k * 1.3) * 0.6, KERB, '#BF9680');   // red sand gathers along the edges
    if (d < 60) {                                                   // joints, cracks, patches of red sand
      const jw = Math.max(0.03, d * 0.0016); quad(WALL, A, za, KERB, A, za, KERB, gy(za + jw), za + jw, WALL, gy(za + jw), za + jw, fog('#A98C86', d));
      for (const x of [-1.3, 1.3]) strip(x - 0.018, x + 0.018, '#B39690');
      const r = hash(k * 1.9 + T.level); if (hash(k * 6.7) > 0.55) { const c = Math.floor(hash(k * 3.1) * 3); strip([WALL, -1.3, 1.3][c], [-1.3, 1.3, KERB][c], ['#BBA193', '#C9B09E', '#B0937F'][((k % 3) + 3) % 3]); } if (r > 0.5 && zb - za > 1.9) { const x = -3 + hash(k) * 5.6, m = (za + zb) / 2; patch(x, m, 0.5 + hash(k * 4) * 0.7, 0.75, k, fog(r > 0.8 ? '#CE8C62' : '#B99C8C', d), 0.004); if (r > 0.9) for (let i = 0; i < 3; i++) patch(x + (i - 1) * 0.35, m + (hash(i + k) - 0.5), 0.1, 0.12, i + k, fog('#7E8F4E', d), 0.02); } if (r < 0.5 && za < zb - 1.5) { const x = -2.6 + hash(k * 3) * 5; g.beginPath(); g.moveTo(px(x, za + 0.1), py(A, za)); g.lineTo(px(x + 0.3, za + 0.7), py(gy(za + 0.7), za + 0.7)); g.lineTo(px(x + 0.1, za + 1.2), py(gy(za + 1.2), za + 1.2)); g.lineTo(px(x + 0.5, zb), py(B, zb)); g.lineWidth = Math.max(0.6, f / d * 0.025); g.strokeStyle = 'rgba(90,50,80,.4)'; g.stroke(); }
    }
    if (hash(k * 8.3) > 0.16) strip(KERB, ROAD0, ['#E9D6B8', '#D8C2A6', '#E2CCAE', '#CDB59C'][Math.floor(hash(k * 2.2) * 4)], 0.02); else strip(KERB, ROAD0, '#B08872', -0.06);
    // shade of trees and stalls, cut to this piece
    for (const o of decor.shade) { if (o.z + o.rz < za || o.z - o.rz > zb) continue; const m = 2, c = look.shade; for (let q = 0; q < m; q++) { const z1 = Math.max(o.z - o.rz, za + (zb - za) * q / m), z2 = Math.min(o.z + o.rz, za + (zb - za) * (q + 1) / m); if (z2 <= z1) continue; const w = z => o.rx * Math.sqrt(Math.max(0, 1 - ((z - o.z) / o.rz) ** 2)), l = x => Math.max(WALL, x), n = x => Math.min(KERB, x); quad(l(o.x - w(z1)), gy(z1), z1, n(o.x + w(z1)), gy(z1), z1, n(o.x + w(z2)), gy(z2), z2, l(o.x - w(z2)), gy(z2), z2, c); } }
    side(decor.R, 1, FAR1, za, zb, d); side(decor.L, -1, WALL, za, zb, d);
  }

  // ---------- things standing in the street ----------
  function stand(s, x, y, z, flip = 1, sc = 1) { const k = f / (z - cz) / 100 * sc, X = px(x, z), Y = py(gy(z) + y, z); if (X + s.w * k < 0 || X - s.w * k > W) return; if (flip < 0) { g.save(); g.translate(X, 0); g.scale(-1, 1); g.drawImage(s.c, -s.ox * k, Y - s.oy * k, s.w * k, s.h * k); g.restore(); } else g.drawImage(s.c, X - s.ox * k, Y - s.oy * k, s.w * k, s.h * k); }
  function flat(x, z, rx, rz, c) { const Y = py(gy(z), z), top = py(gy(z + rz), z + rz), k = f / (z - cz); g.beginPath(); g.ellipse(px(x, z), Y, rx * k, Math.max(1, Math.abs(Y - top)), 0, 0, 7); g.fillStyle = c; g.fill(); }
  function car(o, z, face) {
    const chapa = o.type === 'chapa', L = chapa ? 4.7 : 4, w = chapa ? 0.92 : 0.84, h = chapa ? 2.05 : 1.42, bz = z - cz < NEAR + 0.3 ? cz + NEAR + 0.3 : z, ez = z + L; if (ez - bz < 0.4) return; const d = bz - cz, y = zz => gy(zz) - 0.16 + (o.dip || 0), sx = o.x > cx ? o.x - w : o.x + w, col = fog(o.c, d), glass = fog('#3F3450', d);
    quad(o.x - w - 0.1, y(bz), bz, o.x + w + 0.5, y(bz), bz, o.x + w + 0.5, y(ez), ez, o.x - w - 0.1, y(ez), ez, look.shade);
    const Z = a => Math.max(bz, face > 0 ? z + a : ez - a), S = (a, ya, b, yb, c2, yc, e, ye, c) => { const [za, zb2, zc, zd] = [Z(a), Z(b), Z(c2), Z(e)]; quad(sx, y(za) + ya, za, sx, y(zb2) + yb, zb2, sx, y(zc) + yc, zc, sx, y(zd) + ye, zd, c); };
    // the side of the car that you see
    const mid = chapa ? 1.05 : 0.86; S(0, 0.28, L, 0.28, L, mid - (chapa ? 0 : 0.08), 0, mid, col);
    if (chapa) { S(0.05, mid, L - 0.25, mid, L - 0.75, h, 0.1, h, col); S(0.3, 1.18, L - 0.6, 1.18, L - 0.95, 1.8, 0.3, 1.8, glass); S(0, 0.72, L, 0.72, L, 0.95, 0, 0.95, fog('#2C6DA3', d)); } else { S(0.25, mid, L - 1.05, mid, L - 1.65, h, 0.75, h, col); S(0.5, mid + 0.03, L - 1.2, mid + 0.03, L - 1.68, h - 0.07, 0.85, h - 0.07, glass); }
    for (const a of [0.75, L - 0.8]) { const zz = face > 0 ? z + a : ez - a; if (zz - cz < NEAR + 0.4) continue; const k = f / (zz - cz); g.beginPath(); g.ellipse(px(sx, zz), py(y(zz) + 0.3, zz), Math.max(1, Math.abs(px(sx, zz + 0.3) - px(sx, zz))), 0.3 * k, 0, 0, 7); g.fillStyle = INK; g.fill(); }
    const ra = face > 0 ? (chapa ? 0.1 : 0.75) : (chapa ? 0.75 : 1.65), rb = face > 0 ? (chapa ? L - 0.75 : L - 1.65) : (chapa ? L - 0.1 : L - 0.75); const r1 = Math.max(bz, z + ra), r2 = Math.max(bz, z + rb); quad(o.x - w * 0.9, y(r1) + h, r1, o.x + w * 0.9, y(r1) + h, r1, o.x + w * 0.9, y(r2) + h, r2, o.x - w * 0.9, y(r2) + h, r2, fog('#FFF1D6', d));
    if (bz !== z) return;
    // and the end that faces you
    const k = f / d, X = px(o.x, z), Y = py(y(z), z), R = (x, yy, ww, hh, r, c) => rr(g, X + x * k, Y - (yy + hh) * k, ww * k, hh * k, r * k, fog(c, d)); R(-w, 0.22, w * 2, (chapa ? h : mid) - 0.22, 0.1, o.c);
    if (!chapa) { const zt = z + ra, kt = f / (zt - cz), Xt = px(o.x, zt), Yt = py(y(zt) + h, zt); g.beginPath(); g.moveTo(X - w * 0.92 * k, Y - mid * k); g.lineTo(X + w * 0.92 * k, Y - mid * k); g.lineTo(Xt + w * 0.86 * kt, Yt); g.lineTo(Xt - w * 0.86 * kt, Yt); g.fillStyle = glass; g.fill(); } else { R(-w * 0.84, 1.18, w * 1.68, 0.62, 0.08, '#3F3450'); R(-w, 0.72, w * 2, 0.23, 0, '#2C6DA3'); }
    for (const m of [-1, 1]) { R(m * w * 0.8 - 0.13, 0.58, 0.26, 0.16, 0.04, face > 0 ? '#D93A20' : '#FFF0C0'); R(m * w * 0.72 - 0.13, 0, 0.26, 0.26, 0.05, INK); } R(-0.27, 0.36, 0.54, 0.13, 0.02, '#FFF4DC'); R(-w, 0.22, w * 2, 0.1, 0.03, '#4B3A44');
  }
  const BIN = z => Math.floor(z / SEG);
  function thing(o, s, t) {
    const d = o.z - cz; if (d < NEAR + 0.25) return;
    if (o.k === 'tree') { if (d > 3) stand(get('tree', o.l), o.x, 0, o.z, 1, o.sc); } else if (o.k === 'palm') { if (d > 2) stand(get('palm', o.l), o.x, 0, o.z); } else if (o.k === 'lamp') stand(get('lamp'), o.x, 0, o.z); else if (o.k === 'sign') stand(get('sign', o.n), o.x, 2.85, o.z);
    else if (o.k === 'bush') { const k = f / d, X = px(o.x, o.z), Y = py(gy(o.z) + o.y, o.z); for (let i = 0; i < 4; i++) oval(g, X + (hash(i + o.r) - 0.4) * k * 0.9, Y + (hash(i * 3 + o.r) - 0.35) * k * 0.8, k * 0.42, k * 0.34, fog(i % 2 ? o.c : '#5E7B45', d)); }
    else if (o.k === 'car') car(o, o.z, o.face || 1);
    else if (o.k === 'fan') { const near = s.carts.some(c => Math.abs(c.z - o.z) < 22), up = near && Math.sin(t * 9 + o.l * 40) > 0; stand(get('person', o.kind === 'mama' ? 'woman' : o.kind, o.l, near ? (up ? 'jump' : 'wave') : 'walk0', false), o.x, up ? 0.12 : 0, o.z, 1, 1.05); }
    else if (o.k === 'pit') hole(o.x, o.z, o.r, o.n, d, -0.15, true, o.wet); else if (o.k === 'avenue') stand(get('avenue'), o.x, 0, o.z);
    else if (o.k === 'banner') stand(get('banner', 'CHEGADA'), 0, 0, o.z);
    else if (o.k === 'stall') { flat(o.o.x, o.z, 1.05, 0.35, look.shade); stand(get('stall', o.o.kind, Math.round(o.o.look * 10) / 10, !!o.o.down), o.o.x, 0, o.z, 1, 1.02); }
    else if (o.k === 'person') { const p = o.p, l = Math.round(p.look * 14) / 14, pose = p.state === 'jump' ? 'jump' : p.state === 'walk' ? (Math.sin(p.t * 7) > 0 ? 'walk0' : 'walk1') : p.t % 0.5 < 0.25 && p.state === 'look' ? 'wave' : 'stand'; flat(p.x, p.z, 0.34, 0.16, look.shade); stand(get('person', p.kind, l, pose, p.state === 'walk' && p.dir > 0), p.x, p.y, p.z, 1, 1.05); }
    else if (o.k === 'cap') { const k = f / d, X = px(o.o.x, o.z), Y = py(gy(o.z) + o.o.y + Math.sin(t * 4 + o.z) * 0.05, o.z), q = Math.abs(Math.cos(t * 3 + o.z)); oval(g, px(o.o.x, o.z), py(gy(o.z), o.z), 0.13 * k, 0.05 * k, look.shade); oval(g, X, Y, 0.17 * k * (0.35 + q * 0.65), 0.17 * k, '#B07A12'); oval(g, X, Y, 0.145 * k * (0.35 + q * 0.65), 0.145 * k, '#FFCF4A'); oval(g, X, Y, 0.075 * k * (0.35 + q * 0.65), 0.075 * k, '#D93A20'); }
    else if (o.k === 'ground') {
      const e = o.o, z = o.z, k = f / d;
      if (e.kind === 'hole') hole(e.x, z, e.r, e.look, d, 0.005, false, e.wet);
      else if (e.kind === 'puddle') { flat(e.x, z, 1.05, 0.75, '#B89C90'); flat(e.x, z, 0.98, 0.68, '#6FA9B0'); flat(e.x - 0.2, z + 0.15, 0.45, 0.2, '#BFE0DA'); }
      else { const a = z - 0.9, b = z + 0.7; if (a - cz < NEAR) return; const w = 0.72; quad(e.x - w, gy(a), a, e.x + w, gy(a), a, e.x + w, gy(b), b, e.x - w, gy(b), b, look.shade); quad(e.x - w, gy(b) , b, e.x - w, gy(b) + 0.42, b, e.x - w, gy(a), a, e.x - w, gy(a), a, '#7F5430'); quad(e.x - w, gy(a) + 0.02, a, e.x + w, gy(a) + 0.02, a, e.x + w, gy(b) + 0.45, b, e.x - w, gy(b) + 0.45, b, '#D3A066'); for (let i = 1; i < 4; i++) { const x = e.x - w + i * w / 2; quad(x - 0.015, gy(a) + 0.03, a, x + 0.015, gy(a) + 0.03, a, x + 0.015, gy(b) + 0.46, b, x - 0.015, gy(b) + 0.46, b, '#8A5B36'); } for (const q of [0.3, 0.6]) { const m = a + (b - a) * q, u = 0.45 * q; quad(e.x - 0.3, gy(m) + u, m, e.x, gy(m + 0.35) + u + 0.1, m + 0.35, e.x + 0.3, gy(m) + u, m, e.x, gy(m + 0.15) + u + 0.04, m + 0.15, '#D93A20'); } }
    }
    else if (o.k === 'bit') { const b = o.o, k = f / d; g.globalAlpha = Math.min(1, (b.life - b.t) * 3); oval(g, px(b.x, b.z), py(gy(b.z) + b.y, b.z), b.r * k * (b.grow ? 1 + b.t * b.grow : 1), b.r * k * (b.grow ? 1 + b.t * b.grow : 1), b.c); g.globalAlpha = 1; }
    else if (o.k === 'cart') rider(o.c, s, t, o.style);
  }
  function rider(c, s, t, st) {
    const d = c.z - cz, k = f / d / 100 * 1.16, who = C.KIDS[c.kid]; if (d < 1) return;
    flat(c.x + 0.08, c.z + 0.2, 0.62 - Math.min(0.2, c.y * 0.15), 0.42, look.shade);
    g.save(); g.translate(px(c.x, c.z), py(gy(c.z) + c.y, c.z)); g.scale(k, k); if (c.wob > 0) g.rotate(Math.sin(t * 40) * 0.07 * c.wob); if (c.y > 0.05) g.rotate(c.vx * 0.02);
    if (c.state === 'ride' && c.y < 0.02) g.translate(0, -Math.abs(Math.sin(c.z * Math.PI / 1.3)) * Math.min(2.2, c.v * 0.14));
    if (c.state === 'lost') { cart(g, who, { ...st, noRider: 1 }); g.restore(); return; }
    cart(g, who, { steer: c.yaw, brake: c.braking && c.state === 'ride', spin: c.z * 3, lean: c.yaw * 0.16 + c.vx * 0.012, cheer: c.state === 'done' || c.y > 0.45, ...st }); g.restore();
  }

  // ---------- bay, bridge and city at the bottom of the hill ----------
  function backdrop(t) {
    const s = g.createLinearGradient(0, 0, 0, hy); s.addColorStop(0, look.top); s.addColorStop(1, look.low); g.fillStyle = s; g.fillRect(0, 0, W, hy + 2);
    const pan = -ch * f * 0.9, sx = W * look.sun + pan * 0.6, sy = hy * (0.45 + look.sunY), u = Math.min(W, H) / 700; const q = g.createRadialGradient(sx, sy, 4, sx, sy, 230 * u); q.addColorStop(0, 'rgba(255,253,232,1)'); q.addColorStop(0.14, 'rgba(255,250,214,.95)'); q.addColorStop(0.18, 'rgba(255,240,180,.45)'); q.addColorStop(1, 'rgba(255,232,160,0)'); g.fillStyle = q; g.fillRect(0, 0, W, hy);
    for (let i = 0; i < 6; i++) { const x = ((hash(i * 4) * 1.6 - 0.3) * W + pan * 0.5 + t * 3 * (1 + i % 3)) % (W * 1.5) - W * 0.2, y = hy * (0.18 + hash(i) * 0.45), w = (60 + hash(i * 2) * 90) * u; g.fillStyle = 'rgba(255,248,230,.72)'; for (let j = 0; j < 4; j++) { g.beginPath(); g.ellipse(x + j * w * 0.42, y - Math.sin(j / 3 * Math.PI) * w * 0.12, w * 0.34, w * 0.13, 0, 0, 7); g.fill(); } }
    const deep = hy + f * 0.3; const m = g.createLinearGradient(0, hy, 0, hy + f * 0.08); m.addColorStop(0, look.low); m.addColorStop(0.25, look.sea); m.addColorStop(1, look.sea); g.fillStyle = m; g.fillRect(0, hy, W, deep - hy);
    g.fillStyle = fog('#7F8F78', 90); g.beginPath(); g.moveTo(0, hy + 2); for (let x = 0; x <= W; x += 20) g.lineTo(x, hy - (3 + Math.sin((x - pan) / 130) * 2 + Math.sin((x - pan) / 47)) * u * 1.4); g.lineTo(W, hy + 2); g.fill();
    // the suspension bridge to Katembe
    const bx = W * 0.5 + pan + 40 * u, a = 150 * u, th = 74 * u, dk = hy - 12 * u; g.strokeStyle = 'rgba(120,70,90,.75)'; g.lineWidth = 2.6 * u; g.beginPath(); g.moveTo(bx - a * 2.1, hy - 2 * u); g.quadraticCurveTo(bx, dk - 10 * u, bx + a * 2.1, hy - 2 * u); g.stroke(); g.lineWidth = 1.2 * u; for (const x of [-a, a]) { g.fillStyle = 'rgba(150,86,92,.95)'; g.fillRect(bx + x - 4 * u, hy - th, 3 * u, th); g.fillRect(bx + x + 2 * u, hy - th, 3 * u, th); g.fillRect(bx + x - 4 * u, hy - th * 0.78, 9 * u, 3 * u); g.fillRect(bx + x - 4 * u, hy - th * 0.42, 9 * u, 3 * u); }
    g.beginPath(); g.moveTo(bx - a * 2, dk + 6 * u); g.quadraticCurveTo(bx - a * 1.4, dk - 4 * u, bx - a, hy - th); g.quadraticCurveTo(bx, dk + 14 * u, bx + a, hy - th); g.quadraticCurveTo(bx + a * 1.4, dk - 4 * u, bx + a * 2, dk + 6 * u); g.stroke(); g.lineWidth = 0.7 * u; g.beginPath(); for (let i = -9; i < 10; i++) { const x = i / 10, y = hy - th + (1 - x * x) * (th - 24 * u); g.moveTo(bx + x * a, y); g.lineTo(bx + x * a, dk - 3 * u); } g.stroke();
    for (let l = 0; l < 2; l++) { g.fillStyle = fog(['#B98A86', '#A9716F'][l], 80 - l * 25); for (let i = -14; i < 46; i++) { const w = (30 + l * 14) * u, x = i * w * 0.98 + pan * (1 + l * 0.15), h = (hash(i * 3 + l * 50) ** 2 * (54 - l * 8) + 8) * u; if (x < -w || x > W) continue; g.fillRect(x, hy + (28 + l * 34) * u - h, w * 0.86, f); } }
  }

  // ---------- flying tomatoes, dust, sparks and splashes ----------
  let bits = [], talk = [];
  function spray(kind, x, y, z, n, v = 0, side = 0) {
    const R = Math.random;
    for (let i = 0; i < n; i++) {
      const b = { x: x + (R() - 0.5) * 0.4, y, z, t: 0, vx: (R() - 0.5) * 3, vy: 1 + R() * 3, vz: v, life: 0.5, r: 0.03, c: '#FFE08A', grav: 9 };
      if (kind === 'goods') Object.assign(b, { x: x + (R() - 0.5) * 1.5, y: 0.5 + R() * 0.4, vx: (R() - 0.5) * 6, vy: 2 + R() * 3.4, vz: v * 0.4 + R() * 4, life: 2.6, r: 0.075, c: side, roll: true });
      else if (kind === 'dust') Object.assign(b, { vx: (R() - 0.5) * 0.8, vy: 0.3 + R() * 0.5, vz: v * 0.55, life: 0.55, r: 0.07, c: 'rgba(238,214,190,.6)', grow: 4, grav: 0 });
      else if (kind === 'spark') Object.assign(b, { vx: side * (1 + R() * 2.4), vy: 0.6 + R() * 1.6, vz: v * 0.75, life: 0.28, r: 0.018, c: i % 2 ? '#FFE9A0' : '#FF9E3D' });
      else if (kind === 'splash') Object.assign(b, { vx: (R() - 0.5) * 5, vy: 1.4 + R() * 2.4, vz: v * 0.8, life: 0.7, r: 0.05, c: '#A9D6D6' });
      else if (kind === 'petal') Object.assign(b, { x: (R() - 0.4) * 9, y: 3.5 + R() * 2.5, z: z + R() * 30, vx: (R() - 0.5) * 0.8, vy: -0.7, vz: 0, life: 5, r: 0.035, c: R() < 0.5 ? '#E4573A' : '#9C78C6', grav: 0 });
      else if (kind === 'party') Object.assign(b, { x: (R() - 0.5) * 7, y: 2 + R() * 2, z: z + (R() - 0.5) * 7, vx: (R() - 0.5) * 2, vy: 1.6 + R() * 2, vz: 0, life: 2.2, r: 0.05, c: ['#D93A20', '#F6C445', '#2F8FA3', '#E46A92', '#FFF4DC'][i % 5], grav: 3 });
      bits.push(b);
    }
    if (bits.length > 260) bits.splice(0, bits.length - 260);
  }
  function shout(words, at, secs = 1.7) { talk = talk.filter(b => b.at !== at); talk.push({ words, at, t: 0, secs }); if (talk.length > 3) talk.shift(); }
  function bubbles(dt) {
    const boxes = [];
    for (const b of talk) {
      b.t += dt; const z = Math.max(b.at.z, cz + 3.4), hgt = (b.at.high || 1.95) * 1.04; if (b.at.z < cz - 6) b.t = 99; let X = px(b.at.x, z), Y = py(gy(z) + hgt, z);
      g.font = '18px Bowlby, "Arial Black", sans-serif'; const w1 = g.measureText(b.words[0]).width; g.font = '600 15px Barlow, sans-serif'; const w2 = b.words[1] ? g.measureText(b.words[1]).width : 0, w = Math.max(w1, w2) + 26, h = b.words[1] ? 50 : 34;
      X = Math.max(w / 2 + 8, Math.min(W - w / 2 - 8, X)); Y = Math.max(portrait ? 190 : 150, Y - 10) - h; for (const o of boxes) if (Math.abs(o[0] - X) < (o[2] + w) / 2 && Math.abs(o[1] - Y) < 54) Y = o[1] - 58; boxes.push([X, Y, w]);
      const p = Math.min(1, b.t * 9); g.save(); g.translate(X, Y + h); g.scale(p, p); g.translate(0, -h); rr(g, -w / 2, 0, w, h, 12, INK); g.beginPath(); g.moveTo(-9, h - 1); g.lineTo(9, h - 1); g.lineTo(0, h + 11); g.fill(); rr(g, -w / 2 + 2.5, 2.5, w - 5, h - 5, 10, '#FFF4DC'); g.beginPath(); g.moveTo(-6, h - 3); g.lineTo(6, h - 3); g.lineTo(0, h + 6); g.fill();
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.font = '18px Bowlby, "Arial Black", sans-serif'; g.fillText(b.words[0], 0, b.words[1] ? 18 : h / 2 + 1); if (b.words[1]) { g.font = '600 15px Barlow, sans-serif'; g.fillStyle = '#7A3A4E'; g.fillText(b.words[1], 0, 37); } g.restore();
    }
    talk = talk.filter(b => b.t < b.secs);
  }

  // ---------- one frame ----------
  let camX = 0, zoom = 0;
  function frame(s, t, dt, o = {}) {
    if (!decor || decor.track !== s.track) { build(s.track); bits = []; talk = []; camX = s.carts[0].x; }
    look = LOOK[s.level]; const me = s.carts[o.follow || 0]; T = s.track;
    const fast = Math.min(1, me.v / 17); zoom += (fast - zoom) * Math.min(1, dt * 2.5); camX += (me.x * (portrait ? 0.9 : 0.72) - camX) * Math.min(1, dt * 7);
    f = (portrait ? W * 1.22 : Math.min(H * 1.02, W * 0.8)) * (1 - zoom * 0.13) * (o.zoom || 1); hy = H * (o.horizon || (portrait ? 0.4 : 0.31)) + (o.shake || 0) * (Math.random() - 0.5) * 9;
    const back = (portrait ? 5.7 : 4.9) - zoom * 0.35; cz = me.z - back; cx = camX + (o.shake || 0) * (Math.random() - 0.5) * 0.05 + (o.side || 0); cy = T.y(cz) * 0.35 + (T.y(me.z) + back * T.slope(me.z)) * 0.65 + 1.95 + Math.min(1, me.y) * 0.35; x0 = T.x(cz); ch = T.head(cz + 5) * 0.75 + T.head(cz) * 0.25;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); backdrop(t);

    // sort what moves into the pieces of the street
    const now = new Map(), put = o2 => { const k = BIN(o2.z); if (!now.has(k)) now.set(k, []); now.get(k).push(o2); }, vis = z => z > cz + NEAR && z < cz + FAR * SEG;
    for (const x of T.stalls) if (vis(x.z)) put({ k: 'stall', z: x.z, o: x }); for (const x of T.people) if (vis(x.z)) put({ k: 'person', z: x.z, p: x }); for (const x of T.caps) if (!x.got && vis(x.z) && x.z < cz + 60) put({ k: 'cap', z: x.z, o: x }); for (const x of T.ground) if (vis(x.z)) put({ k: 'ground', z: x.z, o: x });
    for (const c of s.carts) if (vis(c.z)) put({ k: 'cart', z: c.z, c, style: c.i ? { paint: C.PAINT[C.KIDS[c.kid].paint], name: C.KIDS[c.kid].name.toUpperCase() } : { ...(o.style || {}), gear: c.gear } });
    for (const [v, x, face, gap, k] of [[7.5, 7.05, 1, 47, 0], [-9, 10.1, -1, 38, 9]]) { const n0 = Math.floor((cz - v * t) / gap) - 1; for (let n = n0; n < n0 + 6; n++) { const r = hash(n * 3.3 + k), z = n * gap + v * t + r * 18; let dodge = 0, dip = 0; for (const h of decor.road) { const e = h.z - z - 1.4; if (Math.abs(e) > 11 || Math.abs(h.x - x) > 1.5) continue; dodge += (h.x >= x ? -1 : 1) * 0.55 * Math.exp(-e * e / 22); if (Math.abs(e) < 1.6) dip += Math.sin(e * 4) * 0.035; } if (z > cz - 3.4 && z < cz + 125) put({ k: 'car', dip, z: Math.max(z, cz + NEAR + 0.27), real: z, x: x + Math.max(-0.8, Math.min(0.8, dodge)), face, type: r < 0.42 ? 'chapa' : 'car', c: r < 0.42 ? '#F7EEDD' : pick(['#D8D2CC', '#B0413A', '#5C7E94', '#E0B24C'], hash(n + k)) }); } }
    for (const b of bits) { b.t += dt; b.vy -= b.grav * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < b.r && b.grav) { b.y = b.r; b.vy *= -0.42; b.vx *= 0.7; b.vz = b.roll ? Math.max(b.vz * 0.9, 1.6) : b.vz * 0.6; } if (vis(b.z)) put({ k: 'bit', z: b.z, o: b }); }
    bits = bits.filter(b => b.t < b.life && b.z > cz);

    const k0 = BIN(cz + NEAR);
    for (let k = k0 + FAR; k >= k0; k--) {
      piece(k, Math.max(0.1, k * SEG - cz)); const list = [...(decor.by.get(k) || []), ...(now.get(k) || [])]; if (!list.length) continue;
      const rank = q => q.k === 'ground' || q.k === 'pit' ? 1000 : 0; list.sort((a, b) => b.z + rank(b) - a.z - rank(a)); for (const q of list) if (q.real !== undefined) car(q, q.real, q.face); else thing(q, s, t);
    }
    if (look.tint) { g.fillStyle = look.tint; g.fillRect(0, 0, W, H); }
    if (zoom > 0.72 && me.state === 'ride' && !o.calm) { g.strokeStyle = `rgba(255,248,228,${(zoom - 0.72) * 1.3})`; g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i < 16; i++) { const a = hash(i + Math.floor(t * 20) * 7) * 6.28, r1 = Math.max(W, H) * (0.42 + hash(i * 3 + Math.floor(t * 20)) * 0.12); const X = W / 2, Y = H * 0.5; g.moveTo(X + Math.cos(a) * r1, Y + Math.sin(a) * r1); g.lineTo(X + Math.cos(a) * r1 * 1.25, Y + Math.sin(a) * r1 * 1.25); } g.stroke(); }
    if (!o.quiet) bubbles(dt);
  }
  // the cart on the workshop table
  function portraitOfCart(c, style, t) {
    const w = c.clientWidth, h = c.clientHeight, r = Math.min(2, devicePixelRatio || 1); if (!w) return; c.width = w * r; c.height = h * r; const q = c.getContext('2d'); q.setTransform(r, 0, 0, r, 0, 0); q.fillStyle = '#1E6673'; q.fillRect(0, 0, w, h); q.fillStyle = '#2F7F88'; for (let i = 0; i < 9; i++) q.fillRect(i * w / 9, 0, 1.5, h * 0.66); q.fillStyle = '#D9C4B4'; q.fillRect(0, h * 0.66, w, h); q.fillStyle = '#B39690'; q.fillRect(0, h * 0.66, w, 3);
    const k = Math.min(w / 118, h / 88); q.translate(w / 2, h * 0.9); q.scale(k, k); oval(q, 4, 1, 58, 7, 'rgba(76,40,96,.3)'); cart(q, C.KIDS[0], { ...style, noRider: 1, steer: Math.sin(t * 1.3) * 0.5 });
  }
  window.DRAW = { resize, frame, spray, shout, portraitOfCart, clear: () => { bits = []; talk = []; } };
})();
