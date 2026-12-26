// The rules: the hill, the carts, the people and the stalls. Runs without a browser, so tests can play it.
(function (root) {
  const C = root.CONFIG || require('./config.js');
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function random(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ---------- the hill ----------
  function makeTrack(level) {
    const L = C.LEVELS[level], r = random(L.seed), pre = 20, n = pre + Math.ceil((L.length + C.RUNOUT + 180) / C.SEG);
    const slope = [], bend = [];
    let left = 0, s = 0.1, k = 0;
    for (let i = 0; i < n; i++) {
      const z = (i - pre) * C.SEG;
      if (left-- <= 0) { left = 14 + r() * 16; s = z < 30 ? 0.13 : 0.075 + r() * 0.105; k = z < 40 ? 0 : (r() - 0.5) * 0.0085; if (Math.abs(k) < 0.0015) k = 0; }
      const end = z > L.length;
      slope.push(end ? (z > L.length + 24 ? 0.012 : 0.05) : s); bend.push(end ? 0 : k);
    }
    for (const a of [slope, bend]) for (let pass = 0; pass < 5; pass++) for (let i = 1; i < n - 1; i++) a[i] = (a[i - 1] + a[i] * 2 + a[i + 1]) / 4;
    const y = [0], x = [0], h = [0];
    for (let i = 1; i < n; i++) { y[i] = y[i - 1] - slope[i - 1] * C.SEG; h[i] = h[i - 1] + bend[i - 1] * C.SEG; x[i] = x[i - 1] + (h[i - 1] + h[i]) / 2 * C.SEG; }
    const at = a => z => { const f = clamp(z / C.SEG + pre, 0, n - 1.001), i = Math.floor(f); return a[i] + (a[i + 1] - a[i]) * (f - i); };
    return { level, length: L.length, slope: at(slope), bend: at(bend), y: at(y), x: at(x), head: at(h), ...fill(L, r) };
  }
  const KINDS = ['tomato', 'fruit', 'credit', 'shoes', 'badjia', 'clothes'];
  const TALL = { credit: 1, clothes: 1, fruit: 1 };
  function fill(L, r) {
    const stalls = [], people = [], ground = [], caps = []; let id = 0, last = 0, ramp = 120 + r() * 40, kind = 0;
    const stall = (x, z) => stalls.push({ id: id++, x, z, hw: 0.8, kind: KINDS[(kind += 1 + Math.floor(r() * 3)) % KINDS.length], down: 0, look: r() });
    const walker = (x, z, phones) => { const t = r(); people.push({ id: id++, x, z, home: x, dir: r() < 0.5 ? 1 : -1, pace: 0.6 + r() * 0.7, kind: phones ? 'phones' : t < 0.3 ? 'mama' : t < 0.62 ? 'student' : t < 0.82 ? 'man' : 'woman', look: r(), wait: C.REACT[0] + r() * (C.REACT[1] - C.REACT[0]), state: 'walk', t: r() * 6, y: 0 }); };
    // potholes, big and small, but never across the whole pavement, on a line of bottle caps or right at a ramp
    const later = [], holes = (...a) => later.push(a), dig = (from, to, count) => {
      for (let i = 0; i < count; i++) {
        const o = { kind: 'hole', x: (r() - 0.5) * 6, z: from + r() * (to - from), r: 0.28 + r() * r() * 0.5, look: Math.floor(r() * 12), wet: r() < 0.22 }, room = [];
        if (caps.some(c => Math.abs(c.z - o.z) < 1.2 && Math.abs(c.x - o.x) < o.r + 0.75) || ground.some(q => q.kind !== 'hole' && Math.abs(q.z - o.z) < 9 && Math.abs(q.x - o.x) < 1.8) || ground.some(q => Math.hypot(q.x - o.x, (q.z - o.z) / 1.6) < q.r + o.r + 0.15)) continue;
        for (const q of [o, ...ground.filter(q => q.kind === 'hole' && Math.abs(q.z - o.z) < 2.6)]) room.push([q.x - q.r - 0.2, q.x + q.r + 0.2]); for (const q of stalls) if (Math.abs(q.z - o.z) < 2.6) room.push([q.x - q.hw, q.x + q.hw]);
        room.sort((a, b) => a[0] - b[0]); let at = -C.HALF, best = 0; for (const [a, b] of [...room, [C.HALF, C.HALF]]) { best = Math.max(best, a - at); at = Math.max(at, b); } if (best >= 1.35) ground.push(o);
      }
    };
    const row = (x, z, n = 5, y = 0.35) => { for (let i = 0; i < n; i++) caps.push({ x, z: z + i * 1.5, y }); };
    holes(24, 42, Math.ceil(L.holes)); for (let z = 46; z < L.length - 22; z += L.gap * (0.88 + r() * 0.3)) {
      if (z > ramp) {                                              // a plank on a step: fly, with nothing to land on
        const x = (r() - 0.5) * 3; ground.push({ kind: 'ramp', x, z, r: 0.75 }); for (let i = 0; i < 5; i++) caps.push({ x, z: z + 3 + i * 1.7, y: 0.9 + Math.sin((i + 1) / 6 * Math.PI) * 0.75 });
        walker(x > 0 ? -2.9 : 2.9, z + 3, false); holes(z - 5, z + 8, 2); z += 7; ramp = z + 110 + r() * 60; continue;
      }
      const t = r(); let gap;
      if (t < L.narrow) { const m = r() < 0.5 ? 1 : -1; stall(-2.7 * m, z); stall(1.15 * m, z + r()); gap = -0.75 * m; }
      else if (t < 0.36) { stall(-2.65, z); stall(2.65, z + r() * 2); gap = (r() - 0.5) * 1.2; }
      else if (t < 0.82) { const m = r() < 0.8 ? -last || 1 : last; stall(m * (2 + r() * 0.6), z); if (r() < 0.45) stall(m * 2.6, z + 2.3); gap = -m * (0.9 + r() * 1.3); last = m; }
      else { stall((r() - 0.5) * 0.8, z); gap = (r() < 0.5 ? -1 : 1) * 2.3; }
      const nWalk = Math.floor(L.crowd * (0.6 + r() * 1.5));
      for (let i = 0; i < nWalk; i++) walker(clamp(gap + (r() - 0.5) * 3, -3, 3), z + 4 + r() * (L.gap - 7), false);
      if (r() < L.phones) walker(clamp(gap + (r() - 0.5) * 1.6, -2.8, 2.8), z + L.gap * 0.55, true);
      const u = r();
      if (u < 0.5) row(gap, z - 3);
      else if (u < 0.62) ground.push({ kind: 'puddle', x: gap, z: z + L.gap * 0.45, r: 0.95 });
      holes(z + 2.5, z + L.gap - 1, Math.floor(L.holes + r()));
    }
    for (const a of later) dig(...a);                              // last, once every stall and ramp has its place
    return { stalls, people, ground, caps };
  }

  // ---------- one run ----------
  const plain = { plank: 0, bearing: 0, soles: 0 };
  function cart(i, x, gear, power = 1) { return { i, x, z: 0, y: 0, v: 0, vx: 0, vy: 0, yaw: 0, sole: 1, strikes: 0, caps: 0, close: 0, state: 'wait', help: 0, safe: 0, slip: 0, wob: 0, gear, power, in: { steer: 0, brake: false, tap: 0 }, done: 0, think: 0, aim: x, spent: 0 }; }
  function newRun(level, gear = plain, rider = 0) {
    const L = C.LEVELS[level];
    return { level, track: makeTrack(level), t: -3, events: [], over: null, carts: [{ ...cart(0, 0, { ...plain, ...gear }), kid: rider }, ...L.rivals.map((p, i) => ({ ...cart(i + 1, [-2.8, -1.4, 1.4, 2.8][i], plain, p), kid: (rider + 1 + i) % C.KIDS.length }))], order: [] };
  }
  const say = (s, k, o) => s.events.push({ k, ...o });

  function step(s, dt) {
    if (s.over === 'lost') { s.t += dt; return; }
    const was = s.t; s.t += dt;
    if (was < 0) { for (const n of [-2, -1]) if (was < n && s.t >= n) say(s, 'count', { n: -n }); if (s.t >= 0) { say(s, 'go'); for (const c of s.carts) { c.state = 'ride'; c.v = 2.6; } } else return; }
    for (const c of s.carts) { if (c.i) drive(s, c, 0.9, dt); move(s, c, dt); }
    for (let a = 0; a < s.carts.length; a++) for (let b = a + 1; b < s.carts.length; b++) knock(s, s.carts[a], s.carts[b]);
    walk(s, dt);
  }

  function move(s, c, dt) {
    const T = s.track, L = T.length;
    c.safe = Math.max(0, c.safe - dt); c.slip = Math.max(0, c.slip - dt); c.wob = Math.max(0, c.wob - dt);
    if (c.state === 'help') {
      c.help += dt * (c.i ? 3.6 : C.HELP_ALONE) + c.in.tap; c.in.tap = 0; c.spent += dt;
      if (c.help >= C.HELP) { c.state = 'ride'; c.safe = 1.6; c.v = 2.4; c.vx = 0; say(s, 'helped', { c }); }
      return;
    }
    c.in.tap = 0;
    if (c.state !== 'ride' && c.state !== 'done') return;
    const slope = T.slope(c.z), g = c.gear, finished = c.state === 'done', air = c.y > 0.01;
    // the hill
    let a = slope * C.PULL * (1 + 0) - C.ROLL * (1 - g.bearing * 0.15) - C.AIR * (1 - g.bearing * 0.085) * c.v * c.v / (c.power * c.power);
    if (c.v < 3 && slope > 0.03) a += 2.2;                          // a push with the hands to get going
    const brake = finished || c.in.brake; c.braking = false;
    if (!air) {
      c.v += a * dt;
      if (brake && c.v > 0.4) {
        const bare = c.sole <= 0 && !finished; c.braking = true;
        c.v -= C.BRAKE * (bare ? C.BAREFOOT : finished ? 0.8 : 1) * dt;
        if (!finished) { const b = c.sole; c.sole = Math.max(0, c.sole - dt / (C.SOLE * (1 + g.soles * 0.6))); if (b > 0 && c.sole === 0) say(s, 'worn', { c }); }
      }
      c.v = Math.max(finished ? 0 : 1.2, c.v);
    }
    // the rope
    const want = finished ? clamp((c.i - 2) * 1.35 - c.x, -1, 1) * 0.4 : clamp(c.in.steer, -1, 1);
    c.yaw += (want - c.yaw) * Math.min(1, dt * C.TURN * (1 + g.plank * 0.14));
    const side = c.yaw * (C.SIDE + c.v * C.SIDE_FAST) * Math.min(1, c.v / 2.5), grip = air ? 0.4 : c.slip > 0 ? 1.1 : C.GRIP * (1 + g.plank * 0.24) * (c.braking ? 1.25 : 1);
    c.skid = air ? 0 : Math.abs(side - c.vx);
    c.vx += (side - c.vx) * Math.min(1, dt * grip) - (air ? 0 : T.bend(c.z) * c.v * c.v * 0.55 * dt);
    c.x += c.vx * dt; const z0 = c.z; c.z += c.v * dt;
    const edge = C.HALF - C.WIDE;
    if (Math.abs(c.x) > edge) { c.x = clamp(c.x, -edge, edge); if (Math.abs(c.vx) > 1.2) say(s, 'scrape', { c, side: Math.sign(c.x) }); c.vx *= -0.25; c.v *= 1 - 1.5 * dt; }
    // up and down
    if (air || c.vy > 0) { c.vy -= 9.8 * dt; c.y += c.vy * dt; if (c.y <= 0) { c.y = 0; if (c.vy < -1.5) say(s, 'land', { c }); c.vy = 0; } }
    if (finished) return;
    // what is on the ground
    for (const o of T.ground) {
      if (o.z < z0 - 0.4 || o.z > c.z + 0.4 || c.y > 0.05 || Math.abs(o.x - c.x) > o.r + 0.25) continue;
      if (o.kind === 'ramp') { if (c.vy <= 0 && c.v > 4) { c.vy = 2.3 + c.v * 0.14; c.y = 0.3; say(s, 'fly', { c }); } }
      else if (c.wob <= 0 && o.kind === 'hole' && Math.abs(o.x - c.x) < o.r + 0.2) { const big = clamp((o.r - 0.26) / 0.34, 0, 1); c.v *= C.HOLE[0] + (C.HOLE[1] - C.HOLE[0]) * big; c.vx += (c.x >= o.x ? 1 : -1) * C.KICK * (0.4 + big * 0.6); c.wob = 0.45 + big * 0.3; say(s, 'hole', { c, o, big }); }
      else if (o.kind === 'puddle' && c.slip <= 0) { c.slip = 0.75; say(s, 'splash', { c, x: o.x, z: o.z }); }
    }
    if (!c.i) for (const o of T.caps) if (!o.got && Math.abs(o.z - c.z) < 0.75 && Math.abs(o.x - c.x) < 0.75 && Math.abs(o.y - c.y - 0.3) < 0.8) { o.got = true; c.caps++; say(s, 'cap', { o }); }
    for (const o of T.stalls) {
      if (o.z < z0 - 0.45 || o.z > c.z + 0.45) { if (!c.i && !o.passed && o.z < c.z - 0.45) { o.passed = true; const room = Math.abs(o.x - c.x) - o.hw - C.WIDE; if (!o.down && room > 0 && room < C.CLOSE && c.v > C.CLOSE_SPEED && c.y < 0.5) { c.caps += C.CLOSE_CAPS; c.close++; say(s, 'close', { o }); } } continue; }
      if (o.down || c.safe > 0 || Math.abs(o.x - c.x) > o.hw + C.WIDE - 0.05 || (c.y > 0.75 && !TALL[o.kind])) continue;
      o.down = s.t + 0.001; o.v = c.v; c.strikes++; c.z = o.z - 0.75; c.v = 0; c.vx = 0; c.vy = 0; c.y = 0; c.help = 0; c.in.tap = 0;
      if (!c.i && c.strikes >= C.STRIKES) { c.state = 'lost'; s.over = 'lost'; say(s, 'lost', { c, o }); return; }
      c.state = 'help'; const side = o.x > 0 ? -1 : 1; c.x = clamp(o.x + side * (o.hw + C.WIDE + 0.12), -edge, edge); say(s, 'crash', { c, o }); return;
    }
    if (c.z >= L) { c.state = 'done'; c.done = s.t - (c.z - L) / Math.max(1, c.v); s.order.push(c.i); say(s, 'finish', { c, place: s.order.length }); if (!c.i) s.over = 'done'; }
  }
  function knock(s, a, b) {
    if (a.state === 'help' || b.state === 'help' || Math.abs(a.z - b.z) > 1.25 || Math.abs(a.x - b.x) > C.WIDE * 2 || Math.abs(a.y - b.y) > 0.5) return;
    const d = (a.x <= b.x ? 1 : -1), over = C.WIDE * 2 - Math.abs(a.x - b.x), hit = Math.abs(a.vx - b.vx) > 1;
    a.x -= d * over / 2; b.x += d * over / 2; a.vx -= d * 0.8; b.vx += d * 0.8;
    if (hit && !a.i) say(s, 'touch', { b });
  }

  function walk(s, dt) {
    const T = s.track, me = s.carts[0];
    for (const p of T.people) {
      if (p.z < me.z - 25 || p.z > me.z + 130) continue;
      p.t += dt;
      if (p.state === 'walk') {
        const nz = p.z + p.dir * p.pace * dt, block = T.stalls.some(o => Math.abs(o.z - nz) < 0.9 && Math.abs(o.x - p.x) < o.hw + 0.3) || T.ground.some(o => Math.abs(o.z - nz) < 1.3 && Math.abs(o.x - p.x) < o.r + 0.3);
        if (block) p.dir *= -1; else p.z = nz;
        if (p.kind !== 'phones') for (const c of s.carts) {
          const d = p.z - c.z; if (c.state !== 'ride' || d < 0 || d > C.HEAR * c.v * c.v * (1 + c.gear.bearing * 0.1) || Math.abs(p.x - c.x) > 1.7) continue;
          p.wait -= dt; if (p.wait > 0) break;
          let side = p.x >= c.x + c.vx * 0.25 ? 1 : -1, to = p.x + side * 1.5;
          const bad = x => Math.abs(x) > C.HALF - 0.25 || T.stalls.some(o => Math.abs(o.z - p.z) < 0.9 && Math.abs(o.x - x) < o.hw + 0.25);
          if (bad(to)) { const near = side * (C.HALF - 0.25); if (Math.abs(near - p.x) > 0.5 && !bad(near)) to = near; else to = p.x - side * 1.7; }
          p.to = clamp(to, -C.HALF + 0.2, C.HALF - 0.2); p.state = 'jump'; p.t = 0; if (!c.i) say(s, 'jump', { p }); break;
        }
      } else if (p.state === 'jump') {
        const d = p.to - p.x, m = C.JUMP * dt; p.x += clamp(d, -m, m); p.y = Math.max(0, Math.sin(Math.min(1, p.t / 0.42) * Math.PI) * 0.38);
        if (Math.abs(d) < 0.02 && p.t > 0.42) { p.state = 'look'; p.t = 0; p.y = 0; }
      } else if (p.state === 'look' && p.t > 2.2) p.state = 'calm';
      for (const c of s.carts) {
        if (c.state !== 'ride' || c.safe > 0 || c.y > 0.9 || Math.abs(p.z - c.z) > 0.55 || Math.abs(p.x - c.x) > C.WIDE + 0.2) continue;
        c.v = Math.min(c.v, Math.max(1.6, c.v * 0.25)); c.safe = 1; c.wob = 0.5; p.to = clamp(p.x + (p.x >= c.x ? 1 : -1) * 1.2, -C.HALF + 0.2, C.HALF - 0.2); p.state = 'jump'; p.t = 0;
        if (!c.i) say(s, 'bump', { p });
      }
    }
  }

  // ---------- a pretend player: drives the rivals, the title screen and the tests ----------
  function drive(s, c, skill, dt) {
    if (c.state === 'help') { if (!c.i) c.in.tap += dt * 5 * skill; return; }
    c.think -= dt;
    if (c.think <= 0) {
      c.think = 0.10 + (1 - skill) * 0.5;
      const T = s.track, see = 5 + c.v * (0.9 + skill), edge = C.HALF - C.WIDE - 0.1; let best = 1e9;
      const things = [];
      for (const o of T.stalls) if (!o.down && o.z > c.z - 0.6 && o.z < c.z + see) things.push([o.x, o.z - c.z, o.hw + C.WIDE + 0.16, 90]);
      for (const o of T.ground) if (o.kind !== 'ramp' && o.z > c.z && o.z < c.z + see) things.push([o.x, o.z - c.z, o.r + 0.38, o.kind === 'hole' ? 10 + o.r * 26 : 8]);
      for (const p of T.people) if (p.z > c.z && p.z < c.z + see * 0.7) things.push([p.state === 'jump' ? p.to : p.x, p.z - c.z, 0.85, p.kind === 'phones' ? 40 : 14]);
      if (c.i) for (const o of s.carts) if (o !== c && o.z > c.z && o.z < c.z + 5) things.push([o.x, o.z - c.z, 1, 10]);
      c.danger = false;
      for (let x = -edge; x <= edge + 0.01; x += edge / 9) {
        let cost = Math.abs(x - c.x) * 1.5 + Math.abs(x) * 0.25;
        for (const [ox, d, w, k] of things) { const m = Math.abs(ox - x); if (m < w) cost += k * (1.3 - d / see); if (d < 6 && (ox - c.x) * (ox - x) < 0 && d < Math.abs(x - c.x) * 2.4) cost += k * 0.8; }
        if (cost < best) { best = cost; c.aim = x; }
      }
      c.aim += Math.sin(s.t * 3.1 + c.i * 2) * (1 - skill) * 1.1;
      c.danger = best > 45 || things.some(([ox, d, w, k]) => k > 30 && Math.abs(ox - c.x) < w && d / Math.max(1, c.v) < Math.abs(c.aim - c.x) / 4 + 0.15);
    }
    c.in.steer = clamp((c.aim - c.x) * 1.5 - c.vx * 0.22, -1, 1);
    c.in.brake = c.danger && c.v > 5 && c.sole > 0;
  }

  const place = s => { const me = s.carts[0]; return 1 + s.carts.filter(c => c.i && (c.state === 'done' ? me.state !== 'done' || c.done < me.done : c.z > me.z)).length; };
  const SIM = { newRun, step, drive, place, makeTrack, random, clamp };
  root.SIM = SIM; if (typeof module !== 'undefined') module.exports = SIM;
})(typeof window !== 'undefined' ? window : globalThis);
