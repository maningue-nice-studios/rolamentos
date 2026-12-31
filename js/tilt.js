// Steering by tilting the phone. The sums run without a browser, so tests can check them.
(function (root) {
  const C = root.CONFIG || require('./config.js'), RAD = Math.PI / 180, T = C.TILT;
  const deg = v => Math.asin(Math.max(-1, Math.min(1, v))) / RAD;
  // How far the right side of the picture hangs below the left, in degrees. x and y say which way is up, measured
  // along the phone's own right and top edges; angle is how far the picture is turned on the phone.
  const lean = (x, y, angle) => deg(y * Math.sin(angle * RAD) - x * Math.cos(angle * RAD));
  const fromAngles = (beta, gamma, angle) => lean(-Math.cos(beta * RAD) * Math.sin(gamma * RAD), Math.sin(beta * RAD), angle);
  const fromPull = (a, angle) => { const n = Math.hypot(a.x, a.y, a.z); return n > 1 ? lean(a.x / n, a.y / n, angle) : null; };
  // degrees to steering, -1 to 1: still in the middle, full lock at T.FULL
  const steer = d => { const k = Math.min(1, Math.max(0, Math.abs(d) - T.DEAD) / (T.FULL - T.DEAD)); return Math.sign(d) * k ** T.CURVE; };

  // ---------- the sensor ----------
  let aim = null, now = 0, zero = 0, seen = 0, turned = 0, exact = false, timer = 0, change = () => {}, state = 'off'; // off, wait, on or none
  const set = s => { if (s !== state) { state = s; change(s); } };
  const angle = () => (root.screen && screen.orientation ? screen.orientation.angle : root.orientation) || 0;
  function take(d) {
    if (d === null || !Number.isFinite(d)) return; const a = angle(); if (aim === null || a !== turned) { turned = a; now = d; zero = 0; }
    aim = d; clearTimeout(timer); set('on');
  }
  // browsers may say nothing while the phone is held still, so the smoothing runs on the clock and not on the events
  function held() { const t = performance.now(); if (aim !== null) now += (aim - now) * (1 - Math.exp(-(t - seen) / T.SMOOTH)); seen = t; return now; }
  const onAngles = e => { if (e.beta === null || e.gamma === null) return; exact = true; take(fromAngles(e.beta, e.gamma, angle())); };
  // phones without a gyroscope may only have the accelerometer
  const onPull = e => { const a = e.accelerationIncludingGravity; if (!exact && a && a.x !== null) take(fromPull(a, angle())); };
  function deaf() { root.removeEventListener('deviceorientation', onAngles); root.removeEventListener('devicemotion', onPull); clearTimeout(timer); aim = null; exact = false; }
  // some browsers stay silent until the player has been asked, so silence before that says nothing
  function listen(asked) { deaf(); set('wait'); root.addEventListener('deviceorientation', onAngles); root.addEventListener('devicemotion', onPull); if (asked || !(root.DeviceOrientationEvent || {}).requestPermission) timer = setTimeout(() => set('none'), T.WAIT); }
  const TILT = {
    lean, fromAngles, fromPull, steer, listen,
    get state() { return state; },
    onchange(f) { change = f; },
    off() { deaf(); set('off'); },
    // call from a tap: iPhones, and browsers set to ask, only answer then
    ask() { const E = root.DeviceOrientationEvent; if (state === 'on') return; if (!E || !E.requestPermission) { listen(true); return; } E.requestPermission().then(r => { if (state === 'on') return; if (r === 'granted') listen(true); else { deaf(); set('none'); } }, () => { if (state !== 'on') { deaf(); set('none'); } }); },
    // the way the phone is held at the start counts as straight, within reason
    settle(dt) { if (aim !== null) zero += (Math.max(-T.ZERO, Math.min(T.ZERO, held())) - zero) * (1 - Math.exp(-dt / 0.4)); },
    value: () => state === 'on' && aim !== null ? steer(held() - zero) : 0
  };
  root.TILT = TILT; if (typeof module !== 'undefined') module.exports = TILT;
})(typeof window !== 'undefined' ? window : globalThis);
