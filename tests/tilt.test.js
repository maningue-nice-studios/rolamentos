const test = require('node:test'), assert = require('node:assert'), TILT = require('../js/tilt.js'), C = require('../js/config.js');
const near = (a, b, m) => assert.ok(Math.abs(a - b) < 0.01, `${m}: ${a}, not ${b}`), g = 9.81, r = Math.PI / 180;
test('lowering the right side steers right, however the phone is held', () => {
  near(TILT.fromAngles(0, 15, 0), 15, 'flat on its back, right side down');
  near(TILT.fromAngles(0, -15, 0), -15, 'flat, left side down');
  near(TILT.fromAngles(45, 0, 0), 0, 'leaning back towards the player');
  assert.ok(TILT.fromAngles(50, 20, 0) > 10); assert.ok(TILT.fromAngles(50, -20, 0) < -10);
  // on its side with the top to the left (90), the right of the picture is the phone's bottom edge
  near(TILT.fromAngles(15, 0, 90), 15, 'on its side, bottom edge low');
  near(TILT.fromAngles(-15, 0, 270), 15, 'on its other side, top edge low');
  near(TILT.fromAngles(0, -40, 90), 0, 'on its side, leaning back');
});
test('the accelerometer alone gives the same answer', () => {
  for (const [b, c] of [[0, 15], [40, -20], [60, 10], [10, -50]]) for (const a of [0, 90, 180, 270]) near(TILT.fromPull({ x: -Math.cos(b * r) * Math.sin(c * r) * g, y: Math.sin(b * r) * g, z: Math.cos(b * r) * Math.cos(c * r) * g }, a), TILT.fromAngles(b, c, a), [b, c, a].join());
  assert.equal(TILT.fromPull({ x: 0, y: 0, z: 0 }, 0), null);
});
test('a small wobble does nothing and a full tilt gives full lock', () => { const T = C.TILT; assert.equal(Math.abs(TILT.steer(T.DEAD)), 0); assert.equal(TILT.steer(T.FULL), 1); assert.equal(TILT.steer(-60), -1); assert.ok(TILT.steer(10) > 0.2 && TILT.steer(10) < 0.6); });
