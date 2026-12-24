const test = require('node:test'), assert = require('node:assert'), SIM = require('../js/sim.js'), C = require('../js/config.js');
const DT = 1 / 60;
function play(level, skill, gear, each) { const s = SIM.newRun(level, gear), me = s.carts[0]; while (!s.over && s.t < 300) { if (skill) SIM.drive(s, me, skill, DT); if (each) each(s, me); SIM.step(s, DT); } return s; }
const empty = s => { s.track.stalls = []; s.track.people = []; s.track.ground = []; s.carts.length = 1; return s; };
const ride = (s, secs, input = {}) => { for (let t = 0; t < secs; t += DT) { Object.assign(s.carts[0].in, input); SIM.step(s, DT); } return s.carts[0]; };

test('a careful player reaches the bottom of every descent', () => { for (let l = 0; l < 3; l++) assert.equal(play(l, 0.95).over, 'done', 'descent ' + (l + 1)); });
test('nobody gets down without steering', () => { for (let l = 0; l < 3; l++) assert.equal(play(l, 0).over, 'lost'); });
test('the third stall costs the cart, not the first or second', () => { const s = play(0, 0), n = s.events.filter(e => e.k === 'crash' && e.c.i === 0).length; assert.equal(n, C.STRIKES - 1); assert.equal(s.carts[0].strikes, C.STRIKES); });
test('sandals stop the cart, wear out, and then hardly brake', () => { const s = empty(SIM.newRun(0)), me = ride(s, 9), v = me.v; assert.ok(v > 9); ride(s, 1.2, { brake: true }); assert.ok(me.v < v * 0.55); assert.ok(me.sole < 1); me.sole = 0; ride(s, 5, { brake: false }); const w = me.v; ride(s, 1.2, { brake: true }); assert.ok(me.v > w * 0.7); });
test('people hear a fast cart and not a slow one', () => {
  const jumped = v => { const s = empty(SIM.newRun(0)); ride(s, 4); const me = s.carts[0]; s.track.people = [{ id: 1, x: me.x, z: me.z + 14, dir: 1, pace: 0, kind: 'man', wait: 0.1, state: 'walk', t: 0, y: 0 }]; for (let i = 0; i < 20; i++) { me.v = v; SIM.step(s, DT); } return s.track.people[0].state !== 'walk'; };
  assert.ok(jumped(13)); assert.ok(!jumped(5));
});
test('headphones hear nothing', () => { const s = empty(SIM.newRun(0)); ride(s, 5); const me = s.carts[0]; s.track.people = [{ id: 1, x: me.x, z: me.z + 12, dir: 1, pace: 0, kind: 'phones', wait: 0.1, state: 'walk', t: 0, y: 0 }]; for (let i = 0; i < 20; i++) { me.v = 14; SIM.step(s, DT); } assert.equal(s.track.people[0].state, 'walk'); });
test('steering goes the right way and stays on the pavement', () => { const s = empty(SIM.newRun(0)), me = ride(s, 5); const x = me.x; ride(s, 0.7, { steer: 1 }); assert.ok(me.x > x + 1); ride(s, 4, { steer: 1 }); assert.ok(me.x <= C.HALF - C.WIDE + 1e-9); });
test('each better part helps', () => { const time = g => { const s = empty(SIM.newRun(0, g)); while (!s.over && s.t < 200) SIM.step(s, DT); return s.carts[0].done; }; assert.ok(time({ bearing: 1 }) < time({}) && time({ bearing: 2 }) < time({ bearing: 1 })); });
test('there is always a way through: a gap wider than the cart at every stall', () => { for (let l = 0; l < 3; l++) { const T = SIM.makeTrack(l); for (const o of T.stalls) { let free = 0, best = 0; const near = T.stalls.filter(q => Math.abs(q.z - o.z) < 1.5); for (let x = -C.HALF; x <= C.HALF; x += 0.05) { free = near.some(q => Math.abs(q.x - x) < q.hw) ? 0 : free + 0.05; best = Math.max(best, free); } assert.ok(best > 1.3, `descent ${l + 1} at ${o.z.toFixed(0)}: ${best.toFixed(2)}`); } } });
