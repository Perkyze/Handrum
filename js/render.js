/* Backbeat — drawings: the on-screen kit (tap it, or watch it light up), the drum grid and the beat counter.
   Everything returns an HTML string; app.js wires up the taps and the highlights. */
(function () {
  'use strict';
  const K = window.Kit;
  // The Handpad's real buttons, traced from the printed top plate (viewBox 860 × 500). Top row, left to right: a round
  // tom 1, a square tom 2, a tall floor tom cut at its bottom-left corner, then the mirror image for the cymbals (open hat
  // cut bottom-right, square closed hat, round ride). Snare and kick are the two big pads at the bottom, each with its
  // outer top corner cut. Shape: x, y, width, height, plus 'round' or the corner that is cut and how far (dx, dy).
  const PADS = {
    tom1: { x: 34, y: 61, w: 122, h: 122, round: true },
    tom2: { x: 168, y: 40, w: 128, h: 123 },
    floor: { x: 319, y: 70, w: 99, h: 139, cut: 'bl', dx: 26, dy: 53 },
    open: { x: 442, y: 70, w: 99, h: 139, cut: 'br', dx: 26, dy: 53 },
    hat: { x: 564, y: 40, w: 128, h: 123 },
    ride: { x: 704, y: 61, w: 122, h: 122, round: true },
    snare: { x: 210, y: 260, w: 184, h: 207, cut: 'tl', dx: 106, dy: 82, big: true },
    kick: { x: 466, y: 260, w: 184, h: 207, cut: 'tr', dx: 106, dy: 82, big: true },
  };
  const n1 = (v) => Math.round(v * 10) / 10;
  // a polygon with rounded corners (radius r), as an SVG path
  function roundedPoly(pts, r) {
    let d = '';
    pts.forEach((p, i) => {
      const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length];
      const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
      const ra = Math.min(r, la / 2), rb = Math.min(r, lb / 2);
      const p1 = [p[0] + (a[0] - p[0]) * ra / la, p[1] + (a[1] - p[1]) * ra / la];
      const p2 = [p[0] + (b[0] - p[0]) * rb / lb, p[1] + (b[1] - p[1]) * rb / lb];
      d += (i ? 'L' : 'M') + n1(p1[0]) + ' ' + n1(p1[1]) + 'Q' + n1(p[0]) + ' ' + n1(p[1]) + ' ' + n1(p2[0]) + ' ' + n1(p2[1]);
    });
    return d + 'Z';
  }
  // the outline of a pad, grown by g on every side (g < 0 shrinks it), moved down by dy
  function padPath(P, g, down) {
    const x = P.x - g, y = P.y - g + (down || 0), w = P.w + 2 * g, ht = P.h + 2 * g;
    if (P.round) { const r = w / 2; return 'M' + n1(x) + ' ' + n1(y + r) + 'a' + n1(r) + ' ' + n1(r) + ' 0 1 0 ' + n1(w) + ' 0a' + n1(r) + ' ' + n1(r) + ' 0 1 0 ' + n1(-w) + ' 0Z'; }
    const c = P.cut, dx = P.dx || 0, dy = P.dy || 0, k = g * 0.41;   // a chamfer moves along by g·tan(22.5°) when grown
    const tl = c === 'tl' ? [[x, y + dy + k], [x + dx + k, y]] : [[x, y]];
    const tr = c === 'tr' ? [[x + w - dx - k, y], [x + w, y + dy + k]] : [[x + w, y]];
    const br = c === 'br' ? [[x + w, y + ht - dy - k], [x + w - dx - k, y + ht]] : [[x + w, y + ht]];
    const bl = c === 'bl' ? [[x + dx + k, y + ht], [x, y + ht - dy - k]] : [[x, y + ht]];
    return roundedPoly([...tl, ...tr, ...br, ...bl], Math.max(4, (P.big ? 18 : 13) + g));
  }

  // A tiny Handpad with one pad lit: put on a button that this pad presses, so you know which button to hit.
  // padGlyph('all') lights every pad in its colour (the logo).
  function padGlyph(id) {
    let s = '<svg class="padglyph" viewBox="-14 -14 888 528" aria-hidden="true"><rect x="-10" y="-10" width="880" height="520" rx="70" class="pg-body"/>';
    Object.keys(PADS).forEach((k) => {
      const on = id === 'all' || k === id;
      s += '<path d="' + padPath(PADS[k], 0) + '"' + (on ? ' fill="' + K.byId(k).color + '" class="pg-on"' : ' class="pg-off"') + '/>';
    });
    return s + '</svg>';
  }

  // A pad's outline centred on 0,0, for drawing it at any size elsewhere (the note highway): an SVG path and the
  // half-size of its longer side, so scaling by r / half fits it in a circle-sized box of radius r.
  const shapes = {};
  function padShape(id) {
    if (!shapes[id]) {
      const P = PADS[id];
      shapes[id] = { d: padPath(Object.assign({}, P, { x: -P.w / 2, y: -P.h / 2 }), 0), half: Math.max(P.w, P.h) / 2 };
    }
    return shapes[id];
  }

  // Two hands resting on the board, palm down, coming in from the bottom edge: each palm sits in the empty bottom
  // corner, its ring, middle and index fingertips on the three top pads of its side and its thumb on the big pad below.
  // The pinky has nothing to play. Fingers are thick round-capped lines (base → tip); the right hand is the mirror image.
  // The tips stop just under each pad's name so the name stays readable.
  const HAND = {
    palm: { cx: 180, cy: 350, rx: 56, ry: 64 },
    wrist: { a: [176, 404], b: [150, 540], w: 86 },
    fingers: {
      pinky: { a: [132, 302], b: [102, 250], w: 24 },
      ring: { a: [156, 292], b: [98, 160], w: 28 },
      middle: { a: [183, 286], b: [226, 142], w: 30 },
      index: { a: [210, 294], b: [356, 182], w: 28 },
      thumb: { a: [222, 374], b: [268, 404], w: 32 },
    },
  };
  const mx = (p, side) => [side === 'R' ? 860 - p[0] : p[0], p[1]];
  const line = (f, side, w, cls) => { const a = mx(f.a, side), b = mx(f.b, side);
    return '<line' + (cls ? ' class="' + cls + '"' : '') + ' x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke-width="' + w + '"/>'; };
  let clipN = 0;
  function hands() {
    const id = 'kitclip' + (++clipN);
    let s = '<defs><clipPath id="' + id + '"><rect x="1" y="1" width="858" height="498" rx="36"/></clipPath></defs>' +
      '<g class="hands" clip-path="url(#' + id + ')" aria-hidden="true">';
    ['L', 'R'].forEach((side) => {
      const p = HAND.palm, c = mx([p.cx, p.cy], side), parts = [HAND.wrist, ...Object.values(HAND.fingers)];
      // the outline first, every part a little wider, then the fill on top: the parts merge into one silhouette
      s += '<g class="hand">' +
        '<g class="h-out">' + parts.map((f) => line(f, side, f.w + 8)).join('') + '<ellipse cx="' + c[0] + '" cy="' + c[1] + '" rx="' + (p.rx + 4) + '" ry="' + (p.ry + 4) + '"/></g>' +
        '<g class="h-in">' + parts.map((f) => line(f, side, f.w)).join('') + '<ellipse cx="' + c[0] + '" cy="' + c[1] + '" rx="' + p.rx + '" ry="' + p.ry + '"/></g></g>';
    });
    // one finger per drum, hidden until that drum is next: then it lights up over the ghost hand, with a ring at its tip
    K.DRUMS.forEach((d) => {
      const f = HAND.fingers[d.finger], b = mx(f.b, d.hand);
      s += '<g class="fg" data-id="' + d.id + '" style="--c:' + d.color + '">' + line(f, d.hand, f.w + 10, 'fg-out') + line(f, d.hand, f.w, 'fg-in') +
        '<circle class="fg-tip" cx="' + b[0] + '" cy="' + b[1] + '" r="' + (f.w / 2 + 9) + '"/></g>';
    });
    return s + '</g>';
  }

  // A small hand for labels (the note highway draws it under each lane): grey, with the finger that plays drum d in d's
  // colour. Same pose as the hands on the board, in its own units (about 100 tall), centred on x,y and ht pixels tall.
  const MINI = {
    palm: { cx: 0, cy: 14, rx: 23, ry: 26 },
    fingers: {
      pinky: { a: [-17, -4], b: [-28, -24], w: 9 },
      ring: { a: [-8, -10], b: [-14, -42], w: 10 },
      middle: { a: [3, -12], b: [6, -49], w: 11 },
      index: { a: [14, -8], b: [24, -38], w: 10 },
      thumb: { a: [20, 16], b: [38, 4], w: 11 },
    },
  };
  function drawHand(ctx, x, y, ht, d, grey) {
    const k = ht / 96, sx = d.hand === 'R' ? -k : k;
    ctx.save();
    ctx.translate(x - 5 * sx, y + 8 * k); ctx.scale(sx, k);
    ctx.lineCap = 'round';
    ctx.fillStyle = ctx.strokeStyle = grey || '#5d6066';
    ctx.beginPath(); ctx.ellipse(MINI.palm.cx, MINI.palm.cy, MINI.palm.rx, MINI.palm.ry, 0, 0, 7); ctx.fill();
    const seg = (f) => { ctx.lineWidth = f.w; ctx.beginPath(); ctx.moveTo(f.a[0], f.a[1]); ctx.lineTo(f.b[0], f.b[1]); ctx.stroke(); };
    Object.keys(MINI.fingers).forEach((n) => { if (n !== d.finger) seg(MINI.fingers[n]); });
    // the finger that plays: in the drum's colour, with a dark edge so it stands off the palm
    const f = MINI.fingers[d.finger];
    ctx.strokeStyle = '#18191b'; ctx.lineWidth = f.w + 5; ctx.beginPath(); ctx.moveTo(f.a[0], f.a[1]); ctx.lineTo(f.b[0], f.b[1]); ctx.stroke();
    ctx.strokeStyle = d.color; seg(f);
    ctx.restore();
  }

  function kit(on) {
    const lit = on && on.length ? new Set(on) : null;
    let s = '<svg class="kitsvg" viewBox="0 0 860 500" role="group" aria-label="Handpad: tap a pad to play it">' +
      '<rect class="kit-body" x="1" y="1" width="858" height="498" rx="36"/>' +
      '<text class="kit-mark" x="430" y="244" text-anchor="middle">HANDPAD</text>';
    K.DRUMS.forEach((d) => {
      const P = PADS[d.id], { x, y, w } = P, ht = P.h, big = !!P.big;
      // keep the labels clear of a cut corner on the big pads
      const cx = x + w / 2 + (P.cut === 'tl' ? 14 : P.cut === 'tr' ? -14 : 0), cy = y + ht / 2;
      const key = K.keyFor(d.id);
      const mark = P.round ? [x + w / 2 + w * 0.3, y + ht / 2 - ht * 0.3] : P.cut === 'tr' ? [x + 22, y + 22] : [x + w - 17, y + 17];
      s += '<g class="pad' + (big ? ' big' : '') + (lit && !lit.has(d.id) ? ' dim' : '') + (lit && lit.has(d.id) ? ' lit' : '') + '" data-id="' + d.id + '" role="button" tabindex="-1" aria-label="Pad ' + d.pad + ', ' + d.name + ', ' + K.fingerName(d).toLowerCase() + ', key ' + key + '" style="--c:' + d.color + ';--cd:' + d.dark + '">' +
        '<path class="glow" d="' + padPath(P, 9) + '"/>' +
        '<path d="' + padPath(P, 0, 7) + '" fill="' + d.dark + '"/>' +
        '<g class="face"><path class="head" d="' + padPath(P, 0) + '" fill="' + d.color + '"/>' +
        // every pad gets the same lighter face (so each hand reads as one colour); cymbals add a little cymbal near the edge
        '<path d="' + padPath(P, -7) + '" fill="#fff" opacity=".26"/>' +
        (d.cym ? '<circle cx="' + n1(mark[0]) + '" cy="' + n1(mark[1]) + '" r="8" fill="none" stroke="rgba(21,18,43,.35)" stroke-width="2.5"/><circle cx="' + n1(mark[0]) + '" cy="' + n1(mark[1]) + '" r="2.6" fill="rgba(21,18,43,.4)"/>' : '') +
        // no key letter or number on the pad, just its shape and the drum's name in the middle
        '<text class="n" x="' + n1(cx) + '" y="' + n1(cy + 6) + '" text-anchor="middle">' + esc(d.short || d.name) + '</text></g></g>';
    });
    return s + hands() + '</svg>';
  }
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const COUNTS = { 4: ['1', 'e', '&', 'a'], 3: ['1', 'tri', 'let'], 2: ['1', '&'] };
  // A drum grid: one row per drum, one column per step, one block per bar (bars wrap).
  function grid(pat, div) {
    div = div || 4;
    const P = window.Lessons.parse(pat, div);
    const perBar = div * 4;
    const bars = Math.ceil(P.steps / perBar);
    const used = K.DRUMS.filter((d) => P.notes.some((n) => n.id === d.id));
    const has = new Set(P.notes.map((n) => n.id + ':' + n.step));
    let s = '<div class="grid" style="--n:' + perBar + '">';
    for (let b = 0; b < bars; b++) {
      s += '<div class="gbar">' + (bars > 1 ? '<span class="gbar-n">Bar ' + (b + 1) + '</span>' : '') + '<div class="grow head"><span></span>';
      for (let i = 0; i < perBar; i++) {
        const c = COUNTS[div][i % div];
        s += '<b data-s="' + (b * perBar + i) + '" class="' + (i % div === 0 ? 'beat' : '') + '">' + (i % div === 0 ? Math.floor(i / div) + 1 : c) + '</b>';
      }
      s += '</div>';
      used.forEach((d) => {
        s += '<div class="grow"><span style="color:' + d.color + '">' + esc(d.short || d.name) + '</span>';
        for (let i = 0; i < perBar; i++) {
          const st = b * perBar + i;
          s += '<i data-s="' + st + '" class="' + (has.has(d.id + ':' + st) ? 'on' : '') + (i % div === 0 ? ' beat' : '') + '" style="--c:' + d.color + '"></i>';
        }
        s += '</div>';
      });
      s += '</div>';
    }
    return s + '</div>';
  }

  function beats() {
    return '<div class="beats">' + [1, 2, 3, 4].map((n) => '<i data-b="' + (n - 1) + '">' + n + '</i>').join('') + '</div>';
  }

  // A little picture of each highway direction, in the drum colors: lanes stacked with the hit line on the left,
  // or side by side (left hand, gap, right hand) with the hit line near the bottom.
  function viewPic(view) {
    let s = '<svg class="viewpic" viewBox="0 0 72 48" aria-hidden="true">';
    K.DRUMS.forEach((d, i) => {
      s += view === 'vertical'
        ? '<rect x="' + (2 + i * 8 + (d.hand === 'R' ? 4 : 0)) + '" y="3" width="6" height="42" rx="2" fill="' + d.color + '"/>'
        : '<rect x="3" y="' + (4 + i * 5) + '" width="66" height="3.4" rx="1.5" fill="' + d.color + '"/>';
    });
    s += view === 'vertical' ? '<rect x="0" y="35" width="72" height="2.5" rx="1" fill="#fff"/>' : '<rect x="13" y="1" width="2.5" height="46" rx="1" fill="#fff"/>';
    return s + '</svg>';
  }

  // A small picture of a groove as it looks in play: the same lanes (the drums it uses, in keyboard order), the
  // pad-shaped gems in each drum's colour and the hit line on the left. Up to maxBars bars; a longer groove fades
  // out on the right. Always the same height, so the tiles in a row line up.
  function groovePic(pat, div, maxBars) {
    const P = window.Lessons.parse(pat, div || 4);
    const perBar = P.div * 4, bars = Math.max(1, Math.ceil(P.steps / perBar)), shown = Math.min(bars, maxBars || 2);
    const lanes = K.DRUMS.filter((d) => P.notes.some((n) => n.id === d.id));
    const W = 320, H = 72, x0 = 16, x1 = W - 8, n = Math.max(lanes.length, 1);
    const lh = Math.min(16, (H - 8) / n), top = (H - n * lh) / 2, sw = (x1 - x0) / (shown * perBar);
    const r = Math.min(lh * 0.42, Math.max(sw * 0.5, 3.4));
    const id = 'gp' + Math.random().toString(36).slice(2, 8);
    let s = '<svg class="groovepic" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">';
    lanes.forEach((d, i) => { if (i % 2 === 0) s += '<rect x="0" y="' + n1(top + i * lh) + '" width="' + W + '" height="' + n1(lh) + '" fill="rgba(255,255,255,.035)"/>'; });
    for (let k = 0; k <= shown * 4; k++) {
      const x = x0 + k * P.div * sw;
      s += '<rect x="' + n1(x - 0.5) + '" y="' + n1(top) + '" width="1" height="' + n1(n * lh) + '" fill="rgba(255,255,255,' + (k % 4 === 0 ? '.16' : '.06') + ')"/>';
    }
    s += '<rect x="' + (x0 - 6) + '" y="' + n1(top - 3) + '" width="2.5" height="' + n1(n * lh + 6) + '" rx="1" fill="#ffd23f"/>';
    P.notes.forEach((nt) => {
      if (nt.step >= shown * perBar) return;
      const sh = padShape(nt.id), k = (nt.acc ? r * 1.12 : r) / sh.half;
      const x = x0 + (nt.step + 0.5) * sw, y = top + lanes.findIndex((d) => d.id === nt.id) * lh + lh / 2;
      s += '<path d="' + sh.d + '" fill="' + K.byId(nt.id).color + '" transform="translate(' + n1(x) + ' ' + n1(y) + ') scale(' + k.toFixed(4) + ')"/>';
    });
    if (bars > shown) {
      s += '<defs><linearGradient id="' + id + '"><stop offset="0" style="stop-color:var(--bg-2, #18191b);stop-opacity:0"/><stop offset="1" style="stop-color:var(--bg-2, #18191b)"/></linearGradient></defs>' +
        '<rect x="' + (W - 56) + '" y="0" width="56" height="' + H + '" fill="url(#' + id + ')"/>';
    }
    return s + '</svg>';
  }

  window.Render = { kit, drawHand, grid, beats, viewPic, esc, PADS, padShape, padGlyph, groovePic };
})();
