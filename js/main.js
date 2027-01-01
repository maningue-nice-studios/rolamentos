// Screens, controls and the game loop.
(function () {
  const C = CONFIG, $ = id => document.getElementById(id), KEY = 'mns-rolamentos', STEP = 1 / 120;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let touch = matchMedia('(pointer: coarse)').matches;
  let store = {}; try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* no saved game */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* play without saving */ } };
  store = { caps: 0, open: 1, best: {}, seen: {}, paint: null, rider: 0, player: null, ...store, gear: { plank: 0, bearing: 0, soles: 0, ...store.gear } };
  let lang = store.lang || (C.FIRST_LANGUAGE !== 'auto' ? C.FIRST_LANGUAGE : /^pt/i.test(navigator.language) ? 'pt' : 'en');
  const T = (k, n) => { const s = TEXT[lang][k]; return n === undefined ? s : s.replace('{n}', n); };
  if (!C.KIDS[store.rider]) store.rider = 0;
  delete store.name; delete store.names; // cart names from older saves; now the player gives one name, store.player (null: not asked yet)
  const kid = () => C.KIDS[store.rider], paint = () => store.paint ?? kid().paint;
  const cartName = () => (store.player || kid().name).toUpperCase(), style = () => ({ paint: C.PAINT[paint()], name: cartName(), gear: store.gear });
  const secs = t => { const n = t.toFixed(1); return (lang === 'pt' ? n.replace('.', ',') : n) + ' s'; };
  let screen = 'title', level = Math.min(store.open, 3) - 1, run, demo, result = null, clock = 0, acc = 0, last = 0, shake = 0, hintT = 0, endT = 0, told = {}, top = 0, clack = 0, spoke = 0, petals = 0, from = 'title';

  // Counted by /visits.js on the studio's page, when it is there. Only these fixed words, never the player's name.
  const tellVisits = what => { (window.VISITS = window.VISITS || []).push(what); };

  // ---------- words ----------
  function words() {
    document.documentElement.lang = lang === 'pt' ? 'pt-MZ' : 'en';
    document.querySelectorAll('[data-t]').forEach(e => { e.textContent = T(e.dataset.t); }); document.querySelector('h1').textContent = C.NAME;
    document.querySelectorAll('.lang').forEach(b => { b.textContent = T('other'); b.setAttribute('aria-label', T('otherLabel')); b.lang = lang === 'pt' ? 'en' : 'pt'; });
    $('pauseBtn').setAttribute('aria-label', T('pause')); for (const k of ['soles', 'strikes', 'caps']) $(k).setAttribute('aria-label', T(k)); soundLabel(); tiltLabel(); levels(); riders(); shop(); if (result) showResult(); for (const k in seen) delete seen[k];
  }
  function soundLabel() { document.querySelectorAll('.sound').forEach(b => { b.setAttribute('aria-label', T(SOUND.isOn() ? 'soundOff' : 'soundOn')); b.classList.toggle('off', !SOUND.isOn()); }); }
  // Tilt steering is on from the start on Android; iPhones ask the player first, so there it waits for the button.
  const phone = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (touch && /Mac/.test(navigator.platform)), tilting = () => phone && !!window.DeviceOrientationEvent && (store.tilt ?? /Android/i.test(navigator.userAgent));
  function tiltLabel() { document.querySelectorAll('.tilt').forEach(b => { b.hidden = !phone || !window.DeviceOrientationEvent; b.textContent = T(tilting() && TILT.state !== 'none' ? 'tiltOn' : 'tiltOff'); b.setAttribute('aria-pressed', tilting() && TILT.state !== 'none'); }); document.querySelectorAll('.tiltNote').forEach(p => { p.hidden = !(tilting() && TILT.state === 'none'); }); }
  function toggleTilt() { if (tilting() && TILT.state !== 'none') { store.tilt = false; TILT.off(); } else { store.tilt = true; TILT.ask(); } save(); tiltLabel(); }
  // keep the screen lit while steering without touching it
  let awake = null; function stayAwake(on) { if (!on) { if (awake) awake.then(l => l && l.release()).catch(() => {}); awake = null; } else if (!awake && navigator.wakeLock) awake = navigator.wakeLock.request('screen').catch(() => null); }
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
  function levels() {
    $('levels').replaceChildren(...C.LEVELS.map((l, i) => { const b = el('button'); b.type = 'button'; b.disabled = i >= store.open; b.append(el('b', T('levels')[i]), el('span', b.disabled ? T('locked') : T('levelNote')[i]), el('small', b.disabled ? '' : store.best[i] ? T('best', secs(store.best[i])) : T('play'))); b.onclick = () => ride(i); return b; }));
  }
  function riders() {
    $('riders').replaceChildren(...C.KIDS.map((k, i) => { const b = el('button'), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 144; g.scale(2.4, 2.4); SPRITES.face(g, k); b.type = 'button'; b.setAttribute('aria-pressed', i === store.rider); b.append(c, el('span', k.name)); b.onclick = () => { store.rider = i; save(); riders(); newDemo(); $('riders').children[i].focus({ preventScroll: true }); }; return b; }));
  }
  function shop() {
    $('have').lastElementChild.textContent = T('wHave', store.caps); $('cartName').value = store.player || ''; $('cartName').placeholder = kid().name;
    $('shop').replaceChildren(...[['plank', 'wPlank', C.PLANK], ['bearing', 'wBearing', C.BEARING], ['soles', 'wSoles', C.SOLES]].map(([k, t, price]) => {
      const d = el('div'), dots = el('span', undefined, 'dots'), now = store.gear[k], cost = price[now + 1], b = el('button', cost ? T('buy', cost) : T('wMax')); for (let i = 1; i < 3; i++) dots.append(el('i', undefined, i <= now ? 'on' : '')); b.type = 'button'; b.disabled = !cost || store.caps < cost;
      b.onclick = () => { store.caps -= cost; store.gear[k]++; save(); SOUND.start(); SOUND.fx('buy'); shop(); }; d.append(el('b', T(t)), dots, el('p', T(t + 'B')), b); return d;
    }));
    $('paint').replaceChildren(...C.PAINT.map((c, i) => { const b = el('button'); b.type = 'button'; b.style.setProperty('--c', c); b.setAttribute('aria-label', T('wPaint') + ' ' + (i + 1)); b.setAttribute('aria-pressed', i === paint()); b.onclick = () => { store.paint = i; save(); shop(); }; return b; }));
  }

  // ---------- screens ----------
  function show(name) {
    screen = name; document.body.dataset.screen = name; stayAwake(name === 'run' && TILT.state === 'on'); for (const id of ['title', 'how', 'work', 'ask', 'pause', 'result']) $(id).hidden = id !== name;
    const b = document.querySelector(`#${name} .main`) || document.querySelector(`#${name} button:not(:disabled)`); if (b && !touch) b.focus({ preventScroll: true });
    if (name !== 'run') { drag.on = false; $('rope').classList.remove('on'); hint(''); SOUND.roll(0, 0, false, false); } if (name === 'work') shop(); if (name === 'title') { levels(); newDemo(); }
  }
  function newDemo() { demo = SIM.newRun(Math.min(store.open, 3) - 1, undefined, store.rider); demo.t = -0.02; DRAW.clear(); for (let i = 0; i < 240; i++) { SIM.drive(demo, demo.carts[0], 0.95, 1 / 60); SIM.step(demo, 1 / 60); } demo.events.length = 0; }
  // the first race waits for the player's name; an empty name means the kid's own
  function ride(i) { if (store.player !== null) { startRun(i); return; } level = i; show('ask'); $('playerName').value = ''; $('playerName').placeholder = kid().name; $('playerName').focus({ preventScroll: true }); }
  function startRun(i) {
    tellVisits('play');
    if (tilting() && TILT.state !== 'on') TILT.ask();
    level = i; SOUND.start(); SOUND.sleep(false); run = SIM.newRun(level, store.gear, store.rider); result = null; told = {}; acc = 0; shake = 0; endT = 0; top = 0; drag.on = false; held = false; for (const k in keys) delete keys[k]; DRAW.clear(); $('help').hidden = true; show('run'); if (document.activeElement) document.activeElement.blur();
    if (TILT.state === 'on') tiltHint(); else if ((store.seen.steer || 0) < 3) { store.seen.steer = (store.seen.steer || 0) + 1; hint(T(touch ? 'hSteerTouch' : 'hSteer'), 6); }
  }
  function tiltHint() { if ((store.seen.tilt || 0) < 3) { store.seen.tilt = (store.seen.tilt || 0) + 1; hint(T('hSteerTilt'), 6); } }
  function finish() {
    tellVisits('finish');
    const me = run.carts[0], lost = run.over === 'lost', place = run.order.indexOf(0), won = me.caps + (lost ? 0 : C.PRIZE[place]); store.caps += won; let best = false, opened = 0;
    if (!lost) { if (!store.best[level] || me.done < store.best[level]) { best = true; store.best[level] = me.done; } if (level + 2 > store.open && level < 2) { store.open = level + 2; opened = level + 1; } }
    result = { lost, place, won, time: me.done, best, opened, top }; save(); show('result'); showResult();
  }
  function showResult() {
    const r = result, cell = (l, v, n) => { const d = el('div'); d.append(el('b', v), el('span', l)); if (n) d.append(el('small', n)); return d; };
    $('result').className = 'panel ' + (r.lost ? 'lost' : r.place === 0 ? 'won' : ''); $('rTitle').textContent = r.lost ? T('lostTitle') : T('wonTitle')[r.place]; $('rSub').textContent = r.lost ? T('lostSub') : T('wonSub')[r.place];
    $('rStats').replaceChildren(...(r.lost ? [] : [cell(T('rTime'), secs(r.time), r.best ? T('rBest') : '')]), cell(T('rTop'), Math.round(r.top * 3.6) + ' km/h'), cell(T('rCaps'), '+' + r.won));
    $('rNew').textContent = r.opened ? T('opened', T('levels')[r.opened]) : ''; $('nextBtn').textContent = r.lost || level === 2 ? T('again') : T('next'); document.querySelector('#result .againBtn').hidden = r.lost || level === 2;
  }
  function hint(text, s = 3) { $('hint').textContent = text; $('hint').classList.toggle('on', !!text); hintT = s; }
  const once = (k, text, s = 3) => { if (told[k] || (store.seen[k] || 0) >= 2) return; told[k] = 1; store.seen[k] = (store.seen[k] || 0) + 1; hint(text, s); };
  function big(text, small) { const b = $('big'); b.textContent = text; b.className = small ? 'small' : ''; void b.offsetWidth; b.classList.add('on'); }
  const say = k => { const w = SPRITES.pick(SHOUTS[k], Math.random()); return lang === 'pt' ? [w[0]] : [w[0], w[1]]; };

  // ---------- what happens in the street ----------
  const GOODS = { tomato: '#D93A20', fruit: '#F2A33C', credit: '#F6C445', shoes: '#5B3B2E', badjia: '#C9792F', clothes: '#E46A92' };
  function tell(s, quiet) {
    for (const e of s.events) {
      const mine = !e.c || e.c.i === 0, at = e.c, near = !at || Math.abs(at.z - s.carts[0].z) < 40;
      if (e.k === 'crash' && near) DRAW.spray('goods', e.o.x, 0.5, e.o.z, 22, e.o.v, GOODS[e.o.kind]); if (e.k === 'lost') DRAW.spray('goods', e.o.x, 0.5, e.o.z, 22, e.o.v, GOODS[e.o.kind]); if (e.k === 'splash' && near) DRAW.spray('splash', at.x, 0.1, at.z, 18, at.v); if (e.k === 'land' && near) DRAW.spray('dust', at.x, 0.05, at.z, 8, at.v); if (e.k === 'hole' && near) DRAW.spray('dust', at.x, 0.05, at.z, 6, at.v);
      if (e.k === 'finish' && near) DRAW.spray('party', 0, 2, s.track.length, 60);
      if (quiet || !mine) continue;
      if (e.k === 'count') { big(String(e.n)); SOUND.fx('count'); } else if (e.k === 'go') { big(T('go')); SOUND.fx('go'); }
      else if (e.k === 'jump') { SOUND.fx('jump'); if (clock - spoke > 1.3) { spoke = clock; DRAW.shout(say('jump'), e.p, 1.4); } once('hear', T('hHear'), 3.5); }
      else if (e.k === 'bump') { SOUND.fx('bump'); shake = 0.5; DRAW.shout(say('bump'), e.p); }
      else if (e.k === 'crash') { SOUND.fx('crash'); shake = 1; const n = e.c.strikes, w = SHOUTS.crash[n === 2 ? 2 : Math.random() < 0.5 ? 0 : 1]; DRAW.shout(lang === 'pt' ? [w[0]] : [w[0], w[1]], e.o, 2.6); hint(T(touch ? 'hHelpTouch' : 'hHelp'), 9); taps = 0; }
      else if (e.k === 'helped') { SOUND.fx('helped'); hint(''); const o = s.track.stalls.filter(q => q.down).sort((a, b) => Math.abs(a.z - e.c.z) - Math.abs(b.z - e.c.z))[0]; if (o) DRAW.shout(say('helped'), o, 2); if (e.c.strikes === C.STRIKES - 1) hint(T('hTwo'), 3.5); }
      else if (e.k === 'lost') { SOUND.fx('crash'); setTimeout(() => SOUND.fx('lost'), 500); shake = 1; const w = SHOUTS.lost[0]; DRAW.shout(lang === 'pt' ? [w[0]] : [w[0], w[1]], e.o, 4); }
      else if (e.k === 'close') { SOUND.fx('close'); big(T('fClose', C.CLOSE_CAPS), true); } else if (e.k === 'fly') { SOUND.fx('fly'); big(T('fFly'), true); } else if (e.k === 'cap') SOUND.fx('cap');
      else if (e.k === 'worn') { SOUND.fx('worn'); hint(T('hWorn'), 3.5); } else if (e.k === 'finish') { SOUND.fx('finish'); const w = SHOUTS.finish[0]; DRAW.shout(lang === 'pt' ? [w[0]] : [w[0], w[1]], { x: 2.6, z: s.track.length + 5 }, 3); }
      else { SOUND.fx(e.k); if (e.k === 'land') shake = 0.6; if (e.k === 'hole') { shake = 0.3 + e.big * 0.5; once('hole', T('hHole'), 3); if (e.big > 0.5 && clock - spoke > 1.5) { spoke = clock; DRAW.shout(say('hole'), e.c, 1.2); } } if (e.k === 'scrape') { shake = 0.4; DRAW.spray('spark', e.c.x + e.side * 0.4, 0.1, e.c.z, 8, e.c.v, -e.side); } }
    }
    s.events.length = 0;
  }
  function trail(s, dt) {                                          // sparks off the bearings, dust off the sandals
    for (const c of s.carts) { if (c.state !== 'ride' || c.y > 0.02 || Math.abs(c.z - s.carts[0].z) > 25) continue; if (c.braking && c.v > 3 && Math.random() < dt * 34) DRAW.spray('dust', c.x + (Math.random() < 0.5 ? -0.55 : 0.55), 0.05, c.z - 0.1, 1, c.v); if (c.skid > 1.5 && c.v > 7 && Math.random() < dt * 40) DRAW.spray('spark', c.x - Math.sign(c.yaw) * 0.4, 0.06, c.z, 1, c.v, -Math.sign(c.yaw)); }
    petals -= dt; if (petals < 0) { petals = 0.5; DRAW.spray('petal', 0, 0, s.carts[0].z + 4, 3); }
  }

  // ---------- the numbers on the screen ----------
  const seen = {}; const put = (k, v, f) => { if (seen[k] !== v) { seen[k] = v; f(v); } };
  function hud() {
    const me = run.carts[0]; put('place', SIM.place(run), v => { $('place').replaceChildren(String(v), el('sup', lang === 'pt' ? 'o' : ['st', 'nd', 'rd', 'th', 'th'][v - 1])); }); put('time', secs(Math.max(0, me.done || run.t)), v => { $('time').textContent = v; }); put('speed', Math.round(me.v * 3.6) + ' km/h', v => { $('speed').textContent = v; });
    put('caps', me.caps, v => { $('caps').lastElementChild.textContent = v; }); put('strikes', me.strikes, v => [...$('strikes').children].forEach((e, i) => e.classList.toggle('on', i < v))); put('sole', Math.ceil(me.sole * 50) / 50, v => { $('soles').querySelector('.bar i').style.transform = `scaleX(${v})`; $('soles').classList.toggle('low', v < 0.25); });
    const h = me.state === 'help'; put('help', h ? Math.floor(me.help) : -1, v => { $('help').hidden = v < 0; if (v >= 0) $('help').querySelector('i').style.transform = `scaleX(${Math.min(1, me.help / C.HELP)})`; $('act').classList.toggle('pick', v >= 0); $('act').textContent = T(v >= 0 ? 'helpBtn' : 'brake'); });
    const c = $('strip'), r = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, H = c.clientHeight; if (!w) return; if (c.width !== Math.round(w * r)) { c.width = Math.round(w * r); c.height = Math.round(H * r); } const g = c.getContext('2d'), X = z => 10 + SIM.clamp(z / run.track.length, 0, 1) * (w - 24), Y = z => 7 + SIM.clamp(z / run.track.length, 0, 1) * (H - 14);
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, H); g.lineCap = 'round'; g.lineWidth = 5; g.strokeStyle = '#D2BBAC'; g.beginPath(); g.moveTo(X(0), Y(0)); g.lineTo(X(1e6), Y(1e6)); g.stroke(); g.fillStyle = '#D93A20'; g.fillRect(w - 13, H - 19, 9, 7); g.fillStyle = '#2A1630'; g.fillRect(w - 14.5, H - 19, 2, 16);
    for (const q of [...run.carts].reverse()) { g.fillStyle = C.PAINT[q.i ? C.KIDS[q.kid].paint : paint()]; g.strokeStyle = q.i ? '#FFF4DC' : '#2A1630'; g.lineWidth = 2; g.beginPath(); g.arc(X(q.z), Y(q.z), q.i ? 4 : 6, 0, 7); g.fill(); g.stroke(); }
  }

  // ---------- controls ----------
  const keys = {}, drag = { on: false, moved: false, id: 0, x0: 0, v: 0 }; let held = false, taps = 0;
  const DIR = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }, STOP = { Space: 1, ArrowDown: 1, KeyS: 1 };
  const tapHelp = () => { if (run && run.carts[0].state === 'help') { run.carts[0].in.tap += 1; SOUND.fx('pick'); return true; } return false; };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'INPUT') return; if (e.code === 'KeyM' && !e.repeat) toggleSound();
    if (screen === 'run') { if (DIR[e.code] || STOP[e.code] || e.code === 'ArrowUp') { e.preventDefault(); if (touch) { touch = false; document.body.classList.remove('touch'); } if (!e.repeat && STOP[e.code] && tapHelp()) return; if (!e.repeat || keys[e.code]) keys[e.code] = true; } if ((e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) pause(); }
    else if (screen === 'pause' && (e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) resume(); else if ((screen === 'how' || screen === 'work') && e.code === 'Escape') show(from);
  });
  $('ask').addEventListener('keydown', e => { if (e.key === 'Escape') show('title'); });
  addEventListener('keyup', e => { delete keys[e.code]; });
  const pad = $('pad'), rope = $('rope'), R = 52;
  pad.addEventListener('pointerdown', e => { e.preventDefault(); touch = e.pointerType !== 'mouse'; if (touch) document.body.classList.add('touch'); if (tapHelp()) return; if (drag.on) return; Object.assign(drag, { on: true, moved: false, id: e.pointerId, x0: e.clientX, v: 0 }); try { pad.setPointerCapture(e.pointerId); } catch { /* gone */ } rope.style.left = e.clientX + 'px'; rope.style.top = e.clientY + 'px'; rope.firstElementChild.style.transform = ''; rope.classList.add('on'); });
  pad.addEventListener('pointermove', e => { if (!drag.on || e.pointerId !== drag.id) return; let d = e.clientX - drag.x0; if (Math.abs(d) > 8) drag.moved = true; if (Math.abs(d) > R * 1.25) { drag.x0 = e.clientX - Math.sign(d) * R * 1.25; d = Math.sign(d) * R * 1.25; rope.style.left = drag.x0 + 'px'; } const k = SIM.clamp(d / R, -1, 1); drag.v = Math.sign(k) * Math.abs(k) ** 1.25; rope.firstElementChild.style.transform = `translateX(${k * R}px) rotate(${k * 30}deg)`; });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(n, e => { if (e.pointerId === drag.id) { drag.on = false; drag.v = 0; rope.classList.remove('on'); } });
  $('act').addEventListener('pointerdown', e => { e.preventDefault(); if (tapHelp()) return; held = true; $('act').classList.add('held'); try { $('act').setPointerCapture(e.pointerId); } catch { /* gone */ } });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) $('act').addEventListener(n, () => { held = false; $('act').classList.remove('held'); });
  addEventListener('contextmenu', e => { if (screen === 'run') e.preventDefault(); });
  function steer(c) { let k = 0; for (const n in DIR) if (keys[n]) k += DIR[n]; c.in.steer = k ? SIM.clamp(k, -1, 1) : drag.on && (drag.moved || TILT.state !== 'on') ? drag.v : TILT.value(); c.in.brake = held || Object.keys(STOP).some(n => keys[n]); }

  function pause() { if (screen === 'run' && !run.over) { show('pause'); SOUND.sleep(true); } } function resume() { SOUND.sleep(false); show('run'); last = 0; for (const k in keys) delete keys[k]; held = false; }
  function toggleSound() { SOUND.set(!SOUND.isOn()); store.mute = !SOUND.isOn(); save(); soundLabel(); }
  document.querySelectorAll('.tilt').forEach(b => { b.onclick = toggleTilt; }); TILT.onchange(s => { tiltLabel(); if (screen === 'run') { stayAwake(s === 'on'); if (s === 'on' && run.t < 2) tiltHint(); if (s === 'none') once('noTilt', T('hTiltNone'), 5); } }); if (tilting()) TILT.listen();
  $('pauseBtn').onclick = pause; $('resumeBtn').onclick = resume; document.querySelectorAll('.sound').forEach(b => { b.onclick = toggleSound; }); document.querySelectorAll('.lang').forEach(b => { b.onclick = () => { lang = store.lang = lang === 'pt' ? 'en' : 'pt'; save(); words(); }; });
  document.querySelectorAll('.howBtn').forEach(b => { b.onclick = () => { from = screen; show('how'); }; }); $('howClose').onclick = () => show(from); document.querySelectorAll('.quit').forEach(b => { b.onclick = () => { SOUND.sleep(false); show('title'); }; }); document.querySelectorAll('.againBtn').forEach(b => { b.onclick = () => startRun(level); });
  $('nextBtn').onclick = () => startRun(result.lost || level === 2 ? level : level + 1); $('workBtn').onclick = $('rWork').onclick = () => { from = screen; show('work'); }; $('workClose').onclick = () => show('title'); $('workPlay').onclick = () => ride(result && !result.lost ? Math.min(level + 1, 2, store.open - 1) : Math.min(level, store.open - 1));
  const typed = e => { const name = e.value.replace(/[^\p{L}\p{N} !.'-]/gu, '').slice(0, 12); if (e.value !== name) e.value = name; return name.trim(); };
  $('playerName').addEventListener('input', e => typed(e.target)); $('ask').firstElementChild.onsubmit = e => { e.preventDefault(); store.player = typed($('playerName')); save(); startRun(level); };
  $('cartName').addEventListener('input', e => { store.player = typed(e.target); save(); }); $('cartName').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (screen === 'run' && !run.over) pause(); else SOUND.sleep(true); } else if (screen !== 'pause') SOUND.sleep(false); });
  addEventListener('blur', () => { for (const k in keys) delete keys[k]; });
  const canvas = $('street'); const fit = () => DRAW.resize(canvas); addEventListener('resize', fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(canvas);

  // ---------- the loop ----------
  function advance(dt) {
    clock += dt; shake = Math.max(0, shake - dt * 2.4); if (hintT > 0 && (hintT -= dt) <= 0) hint('');
    if (screen === 'run') {
      const me = run.carts[0]; if (run.t < 0) TILT.settle(dt); acc += dt; while (acc >= STEP) { acc -= STEP; steer(me); SIM.step(run, STEP); }
      tell(run); trail(run, dt); top = Math.max(top, me.v); const ride = me.state === 'ride' && me.y < 0.02; SOUND.roll(me.state === 'ride' || me.state === 'done' ? me.v : 0, me.skid || 0, me.braking, ride || me.state === 'done');
      const n = Math.floor(me.z / 1.3); if (n !== clack) { clack = n; if (ride) SOUND.fx('clack', me.v); }
      if (me.state === 'ride' && !told.phones) { const p = run.track.people.find(q => q.kind === 'phones' && q.z > me.z + 8 && q.z < me.z + 24); if (p) once('phones', T('hPhones'), 3); }
      hud(); if (run.over && (endT += dt) > (run.over === 'lost' ? 3 : 2.8)) finish();
      DRAW.frame(run, clock, dt, { shake: calm ? 0 : shake + Math.max(0, me.v - 12) * 0.018 * (ride ? 1 : 0), style: style(), calm });
    } else if (screen === 'title' || screen === 'how' || screen === 'ask' || (screen === 'work' && from === 'title')) {
      acc += dt; while (acc >= 1 / 60) { acc -= 1 / 60; SIM.drive(demo, demo.carts[0], 0.95, 1 / 60); SIM.step(demo, 1 / 60); } tell(demo, true); trail(demo, dt); if (demo.over && (endT += dt) > 5) { endT = 0; newDemo(); }
      DRAW.frame(demo, clock, dt, { quiet: true, style: style(), calm: true, side: innerWidth > 900 ? -1.5 : 0, horizon: innerHeight > innerWidth * 1.1 ? 0.33 : 0.31 });
    } else if (screen === 'result') { acc += dt; while (acc >= 1 / 60) { acc -= 1 / 60; SIM.step(run, 1 / 60); } run.events.length = 0; DRAW.frame(run, clock, dt, { style: style(), calm: true }); }
    if (screen === 'work') DRAW.portraitOfCart($('bench'), style(), clock);
  }
  function loop(now) { const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60; last = now; if (!hold) advance(dt); requestAnimationFrame(loop); }
  let hold = false;
  if (store.mute) SOUND.set(false); if (touch) document.body.classList.add('touch'); fit(); words(); show('title');
  (document.fonts ? Promise.all(['16px Bowlby', '16px Barlow', '600 16px Barlow'].map(f => document.fonts.load(f))).catch(() => {}) : Promise.resolve()).then(() => { SPRITES.clear(); requestAnimationFrame(loop); });
  // for testing by script: stop the clock and move it by hand
  window.ROLAMENTOS = { get run() { return run; }, get screen() { return screen; }, get store() { return store; }, hold: v => { hold = v; }, advance, startRun, keys };
})();
