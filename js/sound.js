// All sound is made by code: four steel bearings on concrete, the street, and a small guitar tune.
(function () {
  let ac, out, music, noise, on = true, ready = false, bar = 0, nextAt = 0, ride = null; const strings = {};
  function start() {
    if (ready) { if (ac.state === 'suspended') ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { ac = new A(); } catch { return; } ready = true;
    const lim = ac.createDynamicsCompressor(); lim.threshold.value = -12; lim.ratio.value = 8; lim.connect(ac.destination); out = ac.createGain(); out.gain.value = on ? 0.8 : 0; out.connect(lim); music = ac.createGain(); music.gain.value = 0.2; music.connect(out);
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // the bearings: a low rumble, a steel hiss and a ringing note that climbs with speed
    const band = (type, freq, q) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = noise; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; v.gain.value = 0; s.connect(f).connect(v).connect(out); s.start(0, Math.random()); return { f, v }; };
    ride = { low: band('lowpass', 160, 1), hiss: band('bandpass', 2400, 1.1), ring: band('bandpass', 900, 14), ring2: band('bandpass', 1370, 18), foot: band('bandpass', 700, 0.8) };
    const s = band('lowpass', 420, 0.4); s.v.gain.value = 0.02; nextAt = ac.currentTime + 0.2; setInterval(tune, 120);
  }
  function pluck(m) {
    if (strings[m]) return strings[m]; const sr = ac.sampleRate, n = Math.round(sr / (440 * 2 ** ((m - 69) / 12))), b = ac.createBuffer(1, Math.floor(sr * 0.8), sr), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; for (let i = n; i < d.length; i++) d[i] = (d[i - n] + d[i - n + (i > n ? -1 : 0)]) * 0.4965; for (let i = 0; i < d.length; i++) d[i] *= Math.min(1, (d.length - i) / 3000); return strings[m] = b;
  }
  const play = (buf, at, vol, to) => { const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = buf; v.gain.value = vol; s.connect(v).connect(to); s.start(at); };
  // quick guitars on three chords, in the spirit of marrabenta
  const CH = [[57, 61, 64, 69], [62, 66, 69, 74], [64, 68, 71, 76], [57, 61, 64, 69]], LEAD = [[76, 0, 73, 76, 78, 76, 73, 0], [74, 0, 78, 81, 0, 78, 74, 0], [80, 0, 78, 76, 0, 74, 71, 0], [73, 71, 69, 0, 73, 0, 76, 0]];
  function tune() {
    if (!on || ac.state !== 'running') { nextAt = Math.max(nextAt, ac.currentTime + 0.1); return; }
    while (nextAt < ac.currentTime + 0.4) {
      const e = 60 / 152 / 2, c = CH[bar % 4]; [0, 2, 1, 3, 2, 3, 1, 2].forEach((k, i) => play(pluck(c[k]), nextAt + i * e, i % 3 ? 0.3 : 0.48, music)); play(pluck(c[0] - 12), nextAt, 0.8, music); play(pluck(c[2] - 24), nextAt + e * 3, 0.7, music); play(pluck(c[0] - 12), nextAt + e * 6, 0.55, music);
      if (Math.floor(bar / 8) % 3 !== 1) LEAD[bar % 4].forEach((m, i) => m && play(pluck(m), nextAt + i * e, 0.4, music)); for (let i = 0; i < 8; i++) hiss(nextAt + i * e, 0.04, 6500, i % 2 ? 0.1 : 0.05, music); nextAt += e * 8; bar++;
    }
  }
  function hiss(at, len, freq, vol, to = out, q = 1) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; v.gain.setValueAtTime(vol, at); v.gain.exponentialRampToValueAtTime(0.0008, at + len); s.connect(f).connect(v).connect(to); s.start(at, Math.random() * 1.5, len + 0.02); }
  function tone(at, f0, f1, len, vol, type = 'triangle') { const o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + len); v.gain.setValueAtTime(0.0008, at); v.gain.exponentialRampToValueAtTime(vol, at + 0.008); v.gain.exponentialRampToValueAtTime(0.0008, at + len); o.connect(v).connect(out); o.start(at); o.stop(at + len + 0.03); }
  // a shout without words: a buzzing voice through two mouth shapes
  function voice(at, p, len, vol, up) { const o = ac.createOscillator(), v = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(p, at); o.frequency.linearRampToValueAtTime(p * up, at + len); v.gain.setValueAtTime(0.0008, at); v.gain.exponentialRampToValueAtTime(vol, at + 0.03); v.gain.exponentialRampToValueAtTime(0.0008, at + len); for (const [f, q] of [[760, 6], [1250, 8]]) { const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.setValueAtTime(f, at); b.frequency.linearRampToValueAtTime(f * (up > 1 ? 0.7 : 1.2), at + len); b.Q.value = q; o.connect(b).connect(v); } v.connect(out); o.start(at); o.stop(at + len + 0.03); }
  const N = () => ac.currentTime, up = (l, gap = 0.08, vol = 0.55) => l.forEach((m, i) => play(pluck(m), N() + i * gap, vol, out));
  const FX = {
    clack: v => { hiss(N(), 0.035, 1900, 0.05 + v * 0.012, out, 3); hiss(N() + 0.03, 0.03, 1500, 0.03 + v * 0.008, out, 3); }, cap: () => { tone(N(), 1500, 2250, 0.07, 0.14); tone(N() + 0.04, 2250, 2400, 0.08, 0.08); },
    jump: () => voice(N(), 260 + Math.random() * 160, 0.2, 0.32, 1.35), bump: () => { tone(N(), 170, 80, 0.14, 0.5); voice(N() + 0.05, 230, 0.26, 0.4, 0.75); }, crash: () => { for (let i = 0; i < 7; i++) hiss(N() + i * 0.045, 0.09, 500 + Math.random() * 1500, 0.45); tone(N(), 130, 60, 0.25, 0.6); voice(N() + 0.2, 340, 0.4, 0.42, 0.7); },
    pick: () => tone(N(), 520 + Math.random() * 200, 760, 0.06, 0.25), helped: () => up([69, 73, 76]), close: () => up([76, 81], 0.06), fly: () => tone(N(), 300, 900, 0.35, 0.12), land: () => { hiss(N(), 0.14, 700, 0.6); tone(N(), 140, 70, 0.12, 0.5); }, hole: () => { tone(N(), 120, 55, 0.16, 0.6); hiss(N(), 0.1, 1200, 0.4); }, splash: () => hiss(N(), 0.32, 1300, 0.5),
    scrape: () => hiss(N(), 0.2, 3000, 0.4), worn: () => voice(N(), 300, 0.45, 0.35, 1.3), count: () => tone(N(), 440, 440, 0.14, 0.3), go: () => up([69, 76, 81], 0.02, 0.7), finish: () => up([69, 73, 76, 81, 85, 88], 0.09, 0.65), lost: () => up([64, 61, 57], 0.22, 0.7), buy: () => up([73, 78, 81], 0.06), touch: () => hiss(N(), 0.08, 900, 0.45)
  };
  function roll(v, skid, brake, ground) {
    if (!ready) return; const t = ac.currentTime, set = (p, x) => p.setTargetAtTime(x, t, 0.05), k = ground ? Math.min(1, v / 15) : 0;
    set(ride.low.v.gain, k * 0.42); set(ride.low.f.frequency, 110 + v * 13); set(ride.hiss.v.gain, k * k * 0.10 + (ground ? Math.min(1, skid / 3) * 0.16 : 0)); set(ride.hiss.f.frequency, 1500 + v * 130); set(ride.ring.v.gain, k * 0.5); set(ride.ring.f.frequency, 420 + v * 62); set(ride.ring2.v.gain, k * 0.34); set(ride.ring2.f.frequency, 700 + v * 88); set(ride.foot.v.gain, brake && ground ? 0.24 : 0);
  }
  window.SOUND = { start, roll, fx: (n, e) => { if (ready && on && ac.state === 'running' && FX[n]) FX[n](e); }, set: v => { on = v; if (ready) out.gain.setTargetAtTime(on ? 0.8 : 0, ac.currentTime, 0.03); }, isOn: () => on, sleep: v => { if (ready) v ? ac.suspend() : ac.resume(); } };
})();
