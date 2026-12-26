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

    // ---- Potholes, for every cart: speed kept after a small one and a big one, and the kick sideways ----
    HOLE: [0.84, 0.52], KICK: 1.7,

    // ---- Stalls ----
    STRIKES: 3,                          // the third time, the mama keeps the cart
    HELP: 10, HELP_ALONE: 2.0,           // things to pick up; how many a second without tapping
    CLOSE: 0.42, CLOSE_SPEED: 8.5, CLOSE_CAPS: 2,

    // ---- The three descents ----
    LEVELS: [
      { id: 'morning', length: 700, gap: 18.5, seed: 14, crowd: 0.8, phones: 0.07, narrow: 0, holes: 3, rivals: [0.86, 0.88, 0.90, 0.93] },
      { id: 'noon', length: 860, gap: 14.5, seed: 27, crowd: 1.15, phones: 0.13, narrow: 0.16, holes: 3.6, rivals: [0.92, 0.94, 0.965, 0.99] },
      { id: 'late', length: 1020, gap: 13, seed: 63, crowd: 1.45, phones: 0.17, narrow: 0.26, holes: 4.2, rivals: [0.96, 0.98, 1.01, 1.03] }
    ],
    PRIZE: [30, 20, 14, 9, 5],           // bottle caps for 1st to 5th

    // ---- The workshop: prices in bottle caps ----
    PLANK: [0, 40, 90], BEARING: [0, 45, 100], SOLES: [0, 30, 70],
    PAINT: ['#D93A20', '#1E6673', '#F0B02E', '#5B2350', '#2F8757', '#E46A92'],

    // ---- Shop signs: well-known Mozambican names, in the game's own lettering, never their logos ----
    SHOPS: [
      ['CAPULANAS', 'Casa Elefante', '#D93A20'], ['LIVRARIA', 'Minerva Central', '#1E6673'], ['CAFÉ', 'Continental', '#5B2350'],
      ['CINE-TEATRO', 'Scala', '#2B4C8C'], ['MODAS', 'Casa Fabião', '#B83E6B'], ['PASTELARIA', 'Nautilus', '#2F8757'],
      ['RESTAURANTE', 'Piri Piri', '#B5481F'], ['RESTAURANTE', 'Costa do Sol', '#1E6673'], ['CINE', 'África', '#7A1F3D']
    ],

    // ---- Who is racing: Natu's names; the looks not described by Natu are placeholders ----
    KIDS: [
      { name: 'Tula Tula', skin: '#6B4129', shirt: '#F6C445', shorts: '#5B2350', hair: 'locks', hc: '#2563D9', hl: '#6BA0FF', paint: 5 },
      { name: 'Muna', wide: 1.36, bald: true, skin: '#7A4A2E', shirt: '#2F8FA3', shorts: '#23456B', hair: 'short', hc: '#1E1512', paint: 4 },
      { name: 'Tchova', skin: '#F3D0B5', shirt: '#D93A20', shorts: '#23456B', hair: 'cap', hat: '#F6C445', hc: null, paint: 1 },
      { name: 'Azri', skin: '#5F3A25', shirt: '#F4EBDD', shorts: '#8C2F39', hair: 'high', hc: '#1E1512', paint: 2 },
      { name: 'Bubo', skin: '#8A5636', shirt: '#6D9A3B', shorts: '#4A3B35', hair: 'cap', hat: '#F2762E', hc: null, paint: 3 }
    ]
  };
  root.CONFIG = CONFIG;
  if (typeof module !== 'undefined') module.exports = CONFIG;
})(typeof window !== 'undefined' ? window : globalThis);
