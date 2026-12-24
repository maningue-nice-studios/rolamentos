// Every number worth tuning, and everything the team may still want to change, is in this file.
(function (root) {
  const CONFIG = {
    NAME: 'Rolamentos',
    FIRST_LANGUAGE: 'auto',              // 'auto' follows the browser; or 'pt' / 'en'

    // ---- The pavement, in metres ----
    HALF: 3.6,                           // half its width: wall on the left, kerb on the right
    SEG: 2,                              // it is built from pieces this long
    RUNOUT: 90,                          // flat street after the finish

    // ---- The cart ----
    WIDE: 0.42,                          // half its width
    PULL: 29, ROLL: 0.75, AIR: 0.0153,   // the hill pulls, the bearings and the air hold back
    TURN: 8, SIDE: 2.2, SIDE_FAST: 0.26, // rope steering: how quickly, and how far at speed
    GRIP: 4.6,                           // steel wheels slide a little before they bite
    BRAKE: 7.5, SOLE: 6.5,               // sandals: how hard they stop you, seconds until they are worn
    BAREFOOT: 0.28,                      // what is left of the brakes after that

    // ---- People: they hear you from HEAR * speed^2 metres away ----
    HEAR: 0.115, REACT: [0.12, 0.42], JUMP: 4.6,

    // ---- Stalls ----
    STRIKES: 3,                          // the third time, the mama keeps the cart
    HELP: 10, HELP_ALONE: 2.0,           // things to pick up; how many a second without tapping
    CLOSE: 0.42, CLOSE_SPEED: 8.5, CLOSE_CAPS: 2,

    // ---- The three descents ----
    LEVELS: [
      { id: 'morning', length: 700, gap: 18.5, seed: 11, crowd: 0.8, phones: 0.07, narrow: 0, rivals: [0.86, 0.90, 0.93] },
      { id: 'noon', length: 860, gap: 14.5, seed: 27, crowd: 1.15, phones: 0.13, narrow: 0.16, rivals: [0.93, 0.965, 0.99] },
      { id: 'late', length: 1020, gap: 13, seed: 63, crowd: 1.45, phones: 0.17, narrow: 0.26, rivals: [0.98, 1.02, 1.05] }
    ],
    PRIZE: [30, 20, 12, 6],              // bottle caps for 1st, 2nd, 3rd, 4th

    // ---- The workshop: prices in bottle caps ----
    PLANK: [0, 40, 90], BEARING: [0, 45, 100], SOLES: [0, 30, 70],
    PAINT: ['#D93A20', '#1E6673', '#F0B02E', '#5B2350', '#2F8757', '#E46A92'],

    // ---- Who is racing: all invented ----
    PLAYER: { skin: '#7A4A2E', shirt: '#F6C445', shorts: '#23456B', hair: 'short' },
    RIVALS: [
      { name: 'Kito', skin: '#5F3A25', shirt: '#2F8FA3', shorts: '#4A3B35', hair: 'cap', hat: '#D93A20', paint: '#2F8757' },
      { name: 'Nádia', skin: '#8A5636', shirt: '#E46A92', shorts: '#5B2350', hair: 'braids', paint: '#5B2350' },
      { name: 'Beto', skin: '#6B4129', shirt: '#F4EBDD', shorts: '#8C2F39', hair: 'high', paint: '#C98A3A' }
    ]
  };
  root.CONFIG = CONFIG;
  if (typeof module !== 'undefined') module.exports = CONFIG;
})(typeof window !== 'undefined' ? window : globalThis);
