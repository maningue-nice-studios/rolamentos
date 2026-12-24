// Pretend players of different skill ride every descent: node tests/players.js
const SIM = require('../js/sim.js'), C = require('../js/config.js');
for (let level = 0; level < 3; level++) for (const [name, skill, gear] of [['straight', -1], ['beginner', 0.35], ['average', 0.7], ['good', 0.95], ['good, best cart', 0.95, { plank: 2, bearing: 2, soles: 2 }]]) {
  const s = SIM.newRun(level, gear), me = s.carts[0], count = {}; let top = 0;
  while (!s.over && s.t < 300) { if (skill >= 0) SIM.drive(s, me, skill, 1 / 60); SIM.step(s, 1 / 60); top = Math.max(top, me.v); for (const e of s.events) if (!e.c || e.c === me) count[e.k] = (count[e.k] || 0) + 1; s.events.length = 0; }
  const over = s.over; const t = me.done || s.t; for (let i = 0; i < 60 * 60 && s.order.length < 4 && over === 'done'; i++) SIM.step(s, 1 / 60);
  console.log(level + 1, name.padEnd(16), String(over).padEnd(5), t.toFixed(1) + 's', 'place', over === 'done' ? s.order.indexOf(0) + 1 : '-', 'top', (top * 3.6).toFixed(0) + 'km/h', 'soles', me.sole.toFixed(2), 'caps', me.caps, 'rivals', s.carts.slice(1).map(c => c.done.toFixed(0) + '/' + c.strikes).join(' '), JSON.stringify(count));
}
