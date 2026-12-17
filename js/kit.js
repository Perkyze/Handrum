/* Backbeat — the drums, the binds and every way to hit them.
   A "bind" is what triggers a drum: a computer key and/or a MIDI note.
   Every input (Handpad over serial, any MIDI pad, the keyboard, a tap on screen) ends up in Input.emit(drumId). */
(function () {
  'use strict';

  // seeded random numbers (shared by the scenery and the lessons)
  window.makeRng = function (seed) {
    let a = seed >>> 0;
    const r = function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    r.int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.pick = (arr) => arr[Math.floor(r() * arr.length)];
    return r;
  };

  // The Handpad's eight pads. Notes follow General MIDI (channel 10), like the Handpad firmware.
  // ch: the one-letter code used in lesson patterns. pad: the button's number on the Handpad, read like the board:
  // the top row left to right (tom 1, tom 2, snare, then the cymbals 4 5 6), then floor tom 7 and kick 8, same as the
  // firmware. The snare sits in the top row and the floor tom on the big bottom-left pad (they used to be the other way).
  // Listed in keyboard order, left hand to right hand: 2 3 4 V | N 8 9 0.
  // That's the lane order in the game: top to bottom when the highway runs sideways, left to right when it runs down.
  // hand and finger: what plays it, on the board and on the keyboard alike. Each hand rests with its ring, middle and
  // index fingers on its three top pads (number row 2 3 4 / 8 9 0) and its thumb on the big pad below (V / N):
  // the left index plays the snare, the left thumb the floor tom.
  // The pinkies stay free. Mirror images: the left ring finger plays tom 1, the right ring finger the ride.
  // Colours follow the hands, like the board: everything the left hand plays is orange, the right hand blue.
  const L_C = '#ff9f43', L_D = '#c66e17', R_C = '#4cc9f0', R_D = '#2489b0';
  const DRUMS = [
    { id: 'tom1', finger: 'ring', ch: 't', pad: 1, hand: 'L', name: 'Tom 1', note: 48, color: L_C, dark: L_D },
    { id: 'tom2', finger: 'middle', ch: 'm', pad: 2, hand: 'L', name: 'Tom 2', note: 45, color: L_C, dark: L_D },
    { id: 'snare', finger: 'index', ch: 's', pad: 3, hand: 'L', name: 'Snare', note: 38, color: L_C, dark: L_D },
    { id: 'floor', finger: 'thumb', ch: 'f', pad: 7, hand: 'L', name: 'Floor tom', short: 'Floor', note: 43, color: L_C, dark: L_D },
    { id: 'kick', finger: 'thumb', ch: 'k', pad: 8, hand: 'R', name: 'Kick', note: 36, color: R_C, dark: R_D },
    { id: 'open', finger: 'index', ch: 'o', pad: 4, hand: 'R', name: 'Open hi-hat', short: 'Open hat', note: 46, color: R_C, dark: R_D, cym: true },
    { id: 'hat', finger: 'middle', ch: 'h', pad: 5, hand: 'R', name: 'Closed hi-hat', short: 'Hi-hat', note: 42, color: R_C, dark: R_D, cym: true },
    { id: 'ride', finger: 'ring', ch: 'r', pad: 6, hand: 'R', name: 'Ride', note: 51, color: R_C, dark: R_D, cym: true },
  ];
  const FINGERS = { thumb: 'Thumb', index: 'Index finger', middle: 'Middle finger', ring: 'Ring finger' };
  // "Left ring finger", "Right thumb"
  const fingerName = (d) => (d.hand === 'L' ? 'Left ' : 'Right ') + FINGERS[d.finger].toLowerCase();
  const byId = (id) => DRUMS.find((d) => d.id === id);
  const byCh = (c) => DRUMS.find((d) => d.ch === c);
  const byPad = () => DRUMS.slice().sort((a, b) => a.pad - b.pad);

  // The keyboard mirrors the pad: 2 3 4 for tom 1, tom 2 and the snare (top left), 8 9 0 for the cymbals (top right),
  // V and N for floor tom and kick (the two big pads at the bottom).
  const KEYS = { tom1: '2', tom2: '3', snare: '4', floor: 'v', kick: 'n', open: '8', hat: '9', ride: '0' };
  const HANDPAD = Object.fromEntries(DRUMS.map((d) => [d.id, { key: KEYS[d.id], note: d.note }]));

  // Bind sets: the pad's own map (keys follow the pad's layout, General MIDI notes on channel 10) or the player's
  // own (Settings → Learn). The setting is still saved as settings.daw; an old saved DAW preset reads as the pad's map.
  const DAWS = [
    { id: 'handpad', name: 'Handpad', short: 'Handpad', oct: -2 },
    { id: 'custom', name: 'Custom binds', short: 'Custom', oct: -2 },
  ];
  DAWS.forEach((d) => { d.binds = d.id === 'custom' ? null : HANDPAD; });
  const daw = (id) => DAWS.find((d) => d.id === id) || DAWS[0];

  const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  const noteName = (n, oct) => NAMES[n % 12] + (Math.floor(n / 12) + (oct === undefined ? -2 : oct));
  const keyLabel = (k) => !k ? '—' : k === ' ' ? 'Space' : k.length === 1 ? k.toUpperCase() : k.replace(/^Arrow/, '');

  // ---------- current binds ----------
  let settings = null;           // set by Kit.use(settings) from the store
  let map = {};                  // drumId -> { key, note }
  function use(s) {
    settings = s;
    const d = daw(s.daw);
    map = JSON.parse(JSON.stringify(d.id === 'custom' ? (s.custom || HANDPAD) : d.binds));
    DRUMS.forEach((dr) => { if (!map[dr.id]) map[dr.id] = { key: null, note: dr.note }; });
  }
  const bind = (id) => map[id] || { key: null, note: null };
  const keyFor = (id) => keyLabel(bind(id).key);
  const drumForKey = (k) => k ? DRUMS.find((d) => map[d.id] && map[d.id].key === k) : null;
  const drumForNote = (n) => DRUMS.find((d) => map[d.id] && map[d.id].note === n);
  // the key printed on a physical key, whatever the layout (AZERTY's 2 key types "é"): Digit2 → "2", KeyV → "v"
  const codeKey = (code) => /^Digit\d$/.test(code || '') ? code.slice(5) : /^Key[A-Z]$/.test(code || '') ? code.slice(3).toLowerCase() : null;

  // ---------- input ----------
  const listeners = new Set();
  let learner = null;            // a function waiting for the next raw key or note (Settings → Learn)
  const status = { midi: [], serial: false, last: null };
  const statusListeners = new Set();
  const changed = () => statusListeners.forEach((f) => f(status));

  function emit(id, vel, src) {
    status.last = { id, vel, src, at: performance.now() };
    listeners.forEach((f) => f(id, vel, src));
  }
  // keys the app itself uses, so they can't be bound
  const RESERVED = ['Enter', 'Escape', 'Tab', 'Backspace', 'Shift', 'Control', 'Alt', 'Meta', 'CapsLock'];
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target && e.target.closest && e.target.closest('input, select, textarea')) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (learner) {
      if (RESERVED.includes(k)) { if (k === 'Escape') { learner(null); learner = null; } return; }
      e.preventDefault(); e.stopImmediatePropagation();
      const f = learner; learner = null; f({ key: k });
      return;
    }
    const d = drumForKey(k) || drumForKey(codeKey(e.code));
    if (e.repeat) { if (d) e.preventDefault(); return; }
    if (d) { e.preventDefault(); e.stopImmediatePropagation(); emit(d.id, 100, 'key'); }
  }, true);

  function onNote(note, vel, src) {
    if (learner) { const f = learner; learner = null; f({ note }); return; }
    const d = drumForNote(note);
    if (d) emit(d.id, vel, src);
    else status.last = { id: null, note, vel, src, at: performance.now() };
  }
  function handleMidi(bytes, src) {
    const [st, d1, d2 = 0] = bytes;
    if ((st & 0xf0) === 0x90 && d2 > 0) onNote(d1, d2, src);
  }
  // byte-stream parser for serial (running status, skips realtime/system bytes) — same as the Handpad web app
  function midiParser(onMessage) {
    let st = 0, data = [];
    return (b) => {
      if (b >= 0xf8) return;
      if (b & 0x80) { st = b >= 0xf0 ? 0 : b; data = []; return; }
      if (!st) return;
      data.push(b);
      const need = (st & 0xf0) === 0xc0 || (st & 0xf0) === 0xd0 ? 1 : 2;
      if (data.length === need) { onMessage([st, ...data]); data = []; }
    };
  }

  let midiAccess = null;
  async function connectMidi() {
    if (!navigator.requestMIDIAccess) return 'MIDI needs Chrome or Edge.';
    try { midiAccess = await navigator.requestMIDIAccess(); } catch (e) { return 'MIDI permission was refused.'; }
    const refresh = () => {
      status.midi = [];
      for (const input of midiAccess.inputs.values()) {
        status.midi.push(input.name);
        input.onmidimessage = (e) => handleMidi(e.data, 'midi');
      }
      changed();
    };
    midiAccess.onstatechange = refresh;
    refresh();
    return status.midi.length ? null : 'No MIDI device found. Plug in the pad, or use serial for a board that sends MIDI over serial.';
  }
  async function connectSerial() {
    if (!('serial' in navigator)) return 'Serial needs Chrome or Edge.';
    let port;
    try { port = await navigator.serial.requestPort(); await port.open({ baudRate: 115200 }); } catch (e) { return 'Serial not connected.'; }
    status.serial = true; changed();
    (async () => {
      const parse = midiParser((m) => handleMidi(m, 'serial'));
      const reader = port.readable.getReader();
      try {
        for (;;) { const { value, done } = await reader.read(); if (done) break; for (const b of value) parse(b); }
      } catch (e) { /* unplugged */ } finally {
        reader.releaseLock(); await port.close().catch(() => {});
        status.serial = false; changed();
      }
    })();
    return null;
  }

  window.Kit = {
    DRUMS, DAWS, HANDPAD, FINGERS, fingerName, byId, byCh, byPad, daw, noteName, keyLabel, RESERVED,
    use, bind, keyFor, drumForKey, drumForNote,
    on: (f) => { listeners.add(f); return () => listeners.delete(f); },
    onStatus: (f) => { statusListeners.add(f); return () => statusListeners.delete(f); },
    emit, status, connectMidi, connectSerial, handleMidi,
    learn: (f) => { learner = f; },
    cancelLearn: () => { learner = null; },
    get settings() { return settings; },
  };
})();
