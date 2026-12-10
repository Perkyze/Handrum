/* Backbeat — the three kinds of exercise.
   Each returns { el, start(), stop() } and calls hooks.done({ acc, ... }) when finished.
   hooks.target(ids) tells the screen which kit pads to light up, hooks.next(ids) which drums come next (the board
   lights the finger that plays each). Hits arrive through Kit.on(). */
(function () {
  'use strict';
  const { h, clamp } = window.Dom;
  const K = window.Kit, A = window.Sound, L = window.Lessons;
  const PERFECT = 0.05, GOOD = 0.12;   // seconds either side of the beat

  // the highway's direction, saved in settings: 'horizontal' or 'vertical'
  const viewOf = () => (window.Store && window.Store.load().settings.view === 'vertical' ? 'vertical' : 'horizontal');
  const VIEW_ICONS = {
    horizontal: '<svg viewBox="0 0 20 20"><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M6 2.5v15" stroke="currentColor" stroke-width="1.6" opacity=".55"/></svg>',
    all: '<svg viewBox="0 0 20 20"><g fill="currentColor"><rect x="2" y="4" width="3.4" height="4.6" rx="1"/><rect x="6.2" y="4" width="3.4" height="4.6" rx="1"/><rect x="10.4" y="4" width="3.4" height="4.6" rx="1"/><rect x="14.6" y="4" width="3.4" height="4.6" rx="1"/><rect x="2" y="11.4" width="3.4" height="4.6" rx="1"/><rect x="6.2" y="11.4" width="3.4" height="4.6" rx="1"/><rect x="10.4" y="11.4" width="3.4" height="4.6" rx="1"/><rect x="14.6" y="11.4" width="3.4" height="4.6" rx="1"/></g></svg>',
    vertical: '<svg viewBox="0 0 20 20"><path d="M5 3v14M10 3v14M15 3v14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M2.5 14h15" stroke="currentColor" stroke-width="1.6" opacity=".55"/></svg>',
  };

  // =====================================================================
  // Note highway: hit each gem as it crosses the line.
  // Horizontal: gems slide right to left, one lane per row. Vertical: gems fall, one lane per column,
  // in keyboard order with the left hand's lanes (2 3 4 V) apart from the right hand's (N 8 9 0).
  // =====================================================================
  function highway(ex, hooks) {
    const div = ex.div || 4;
    const P = L.parse(ex.pat, div);
    const perBar = div * 4;
    const patSteps = Math.ceil(P.steps / perBar) * perBar;
    // one lane per drum the pattern uses, or (the "every pad" option, saved for every highway) all eight
    const used = K.DRUMS.filter((d) => P.notes.some((n) => n.id === d.id));
    const allLanes = () => window.Store.load().settings.lanes !== 'used';
    let lanes = used, laneOf = {};
    function setLanes() {
      lanes = allLanes() ? K.DRUMS.slice() : used;
      laneOf = Object.fromEntries(lanes.map((d, i) => [d.id, i]));
    }
    setLanes();
    const loops = ex.loops || 2;
    const spb = 60 / ex.bpm, step = spb / div;
    const countIn = 4;

    const canvas = h('canvas', { class: 'hw-canvas', 'aria-hidden': 'true' });
    // switch direction any time, even mid-run; the choice is saved for every highway
    const viewBtns = ['horizontal', 'vertical'].map((v) => h('button', {
      type: 'button', 'data-view': v, title: v === 'vertical' ? 'Vertical: gems fall, lanes laid out like your hands' : 'Horizontal: gems slide right to left',
      'aria-label': v === 'vertical' ? 'Vertical lanes' : 'Horizontal lanes',
      onclick: (e) => {
        window.Store.update((s) => { s.settings.view = v; });
        e.currentTarget.blur();   // so Enter starts the exercise instead of pressing this again
        size();
      },
      html: VIEW_ICONS[v] }));
    // show every pad's lane, even the ones this groove doesn't play; also any time, even mid-run
    const allBtn = h('button', {
      type: 'button', class: 'hw-all', title: 'Every pad: show all eight lanes, even the ones this groove doesn’t play',
      'aria-label': 'Show every pad', 'aria-pressed': String(allLanes()),
      onclick: (e) => {
        window.Store.update((s) => { s.settings.lanes = s.settings.lanes === 'used' ? 'all' : 'used'; });
        e.currentTarget.blur();
        setLanes();
        if (mode !== 'idle' && hooks.target) hooks.target(lanes.map((d) => d.id));
        size();
      },
      html: VIEW_ICONS.all });
    const live = h('div', { class: 'hw-live' },
      h('span', { class: 'hw-pts' }, h('b', null, '0'), ' pts'),
      h('span', { class: 'hw-combo' }, ''),
      h('span', { class: 'hw-acc' }, ''),
      h('span', { class: 'hw-opts' },
        h('span', { class: 'hw-view', role: 'group', 'aria-label': 'Lanes' }, allBtn),
        h('span', { class: 'hw-view', role: 'group', 'aria-label': 'Highway direction' }, viewBtns)));
    const sr = h('p', { class: 'sr', 'aria-live': 'polite' });
    const el = h('div', { class: 'hw' }, canvas, live, sr);
    const ctx = canvas.getContext('2d');

    let notes = [], beats = [], T0 = 0, end = 0, lat = 0, mode = 'idle', raf = 0, off = null;
    let st = null;            // running score
    const pops = [];          // floating judgement labels
    const flashes = {};       // lane -> time of last hit
    const glows = {};         // lane -> { t, c }: the last judgement, a glow rising from the hit edge in its colour

    function build(preview) {
      notes = []; beats = [];
      const firstBeat = T0;                       // count-in starts here
      const t1 = T0 + countIn * spb;               // bar 1 starts here
      const block = ex.echo ? patSteps * 2 : patSteps;
      for (let l = 0; l < loops; l++) {
        const base = l * block;
        P.notes.forEach((n) => {
          if (ex.echo) {
            notes.push({ t: t1 + (base + n.step) * step, id: n.id, demo: true, acc: n.acc });
            notes.push({ t: t1 + (base + patSteps + n.step) * step, id: n.id, demo: preview, acc: n.acc });
          } else notes.push({ t: t1 + (base + n.step) * step, id: n.id, demo: preview, acc: n.acc });
        });
      }
      notes.sort((a, b) => a.t - b.t);
      const totalBeats = countIn + (loops * block) / div;
      for (let b = 0; b <= totalBeats; b++) beats.push({ t: firstBeat + b * spb, n: b - countIn, bar: (b - countIn) % 4 === 0 });
      end = t1 + (loops * block) * step;
    }

    function begin(preview) {
      stop(true);
      A.unlock();
      const s = K.settings;
      lat = A.latency() + (s ? s.offset : 0) / 1000;
      T0 = A.now() + 0.35;
      build(preview);
      // clicks on every beat (count-in accented), demo notes play themselves
      const ev = beats.slice(0, -1).map((b) => ({ click: true, accent: b.n < 0 ? b.n === -countIn : b.bar, t: b.t }));
      notes.forEach((n) => { if (n.demo) ev.push({ id: n.id, t: n.t, vel: n.acc ? 120 : 95 }); });
      A.schedule(ev);
      st = { perfect: 0, good: 0, miss: 0, extra: 0, pts: 0, combo: 0, best: 0, early: 0, late: 0 };
      mode = preview ? 'preview' : 'run';
      el.classList.toggle('preview', !!preview);
      updateLive();
      off = K.on(onHit);
      if (hooks.target) hooks.target(lanes.map((d) => d.id));
      loop();
    }

    function onHit(id) {
      flashes[id] = A.now();
      if (mode !== 'run') return;
      const t = A.now() - lat;
      if (t < T0 + (countIn - 0.5) * spb) return;   // warming up during the count-in is fine
      let best = null, bd = 1e9;
      for (const n of notes) {
        if (n.demo || n.j || n.id !== id) continue;
        const d = Math.abs(n.t - t);
        if (d < bd) { bd = d; best = n; }
        if (n.t - t > GOOD) break;
      }
      if (best && bd <= GOOD) {
        const dt = t - best.t;
        best.j = bd <= PERFECT ? 'perfect' : 'good';
        best.jt = A.now();
        st[best.j]++;
        if (best.j === 'good') st[dt < 0 ? 'early' : 'late']++;
        st.combo++; st.best = Math.max(st.best, st.combo);
        const mult = 1 + Math.min(3, Math.floor(st.combo / 8));
        st.pts += (best.j === 'perfect' ? 100 : 50) * mult;
        pops.push({ text: best.j === 'perfect' ? 'Perfect!' : dt < 0 ? 'Early' : 'Late', lane: laneOf[id], t: A.now(), c: best.j === 'perfect' ? '#3ddc97' : '#ffd23f' });
        glows[id] = { t: A.now(), c: best.j === 'perfect' ? '#3ddc97' : '#ffd23f' };
      } else {
        st.extra++;
        pops.push({ text: 'Extra', lane: laneOf[id] !== undefined ? laneOf[id] : null, t: A.now(), c: '#9a9ca2' });
      }
      updateLive();
    }

    function updateLive() {
      if (!st) return;
      live.querySelector('.hw-pts b').textContent = st.pts.toLocaleString('en-US');
      const mult = 1 + Math.min(3, Math.floor(st.combo / 8));
      live.querySelector('.hw-combo').textContent = st.combo >= 4 ? `🔥 ${st.combo} combo${mult > 1 ? ' · ×' + mult : ''}` : '';
      const judged = st.perfect + st.good + st.miss;
      live.querySelector('.hw-acc').textContent = judged ? `${score()}%` : '';
    }
    function total() { return notes.filter((n) => !n.demo).length; }
    function score() {
      const judged = st.perfect + st.good + st.miss;
      if (!judged) return 0;
      return Math.round(clamp((st.perfect + st.good * 0.6 - st.extra * 0.25) / judged, 0, 1) * 100);
    }

    function loop() {
      raf = requestAnimationFrame(loop);
      const now = A.now();
      if (mode === 'run') {
        for (const n of notes) {
          if (!n.demo && !n.j && now - lat > n.t + GOOD) {
            n.j = 'miss'; n.jt = now; st.miss++; st.combo = 0;
            pops.push({ text: 'Miss', lane: laneOf[n.id], t: now, c: '#ff6b6b' });
            glows[n.id] = { t: now, c: '#ff6b6b' };
            updateLive();
          }
        }
      }
      cue(now);
      draw(now);
      if (now > end + 0.5) finish();
    }

    // the next drum(s) to hit, for the board to light the finger that plays each: the earliest notes not played yet
    // (while a bar plays itself, the earliest still to sound)
    function cue(now) {
      if (!hooks.next) return;
      let t = Infinity;
      const ids = [];
      for (const n of notes) {
        if (n.j || (n.demo ? n.t + lat < now : mode !== 'run')) continue;
        if (n.t > t + 0.01) break;
        t = n.t; ids.push(n.id);
      }
      hooks.next(ids);
    }

    function finish() {
      const was = mode;
      stop(true);
      if (was === 'run') {
        const res = Object.assign({ acc: Math.round(clamp((st.perfect + st.good * 0.6 - st.extra * 0.25) / Math.max(1, total()), 0, 1) * 100), total: total() }, st);
        sr.textContent = `Finished: ${res.acc} percent.`;
        hooks.done(res);
      } else if (hooks.previewed) hooks.previewed();
      draw(A.now());
    }

    function stop(quiet) {
      cancelAnimationFrame(raf);
      if (hooks.next) hooks.next([]);
      if (off) { off(); off = null; }
      if (mode !== 'idle') A.stop();
      mode = 'idle';
      el.classList.remove('preview');
      if (!quiet) draw(A.now());
    }

    // ---------- drawing ----------
    // Both directions share one drawing. "Along" is the time axis, "across" the lane axis:
    // horizontal: along = x (the future is to the right), across = y, drum names in a column on the left.
    // vertical: along = y (the future is up), across = x, drum names and keys in a strip under the hit line.
    let Wd = 0, Ht = 0, dpr = 1, G = null;
    const TOP = 24, FOOT = 96, HAND_GAP = 14;
    const FINGER = { thumb: 'Thumb', index: 'Index', middle: 'Middle', ring: 'Ring' };
    let LABEL = 64;
    // canvas text isn't on the page, so it is translated here
    const T = (str) => (window.I18n ? window.I18n.t(str) : str);
    function layout() {
      const n = lanes.length;
      LABEL = window.I18n && window.I18n.lang === 'fr' ? 118 : 96;   // name and finger, then the hand; French names are longer
      if (viewOf() !== 'vertical') {
        const lh = Wd < 420 ? 38 : 44;
        Ht = TOP + n * lh + 8;
        return { v: false, size: lh, c: lanes.map((_, i) => TOP + i * lh + lh / 2), c0: TOP, c1: TOP + n * lh,
          a0: LABEL, a1: Wd, hit: LABEL + 26, dir: 1, pps: clamp(Wd * 0.26, 96, 160) / spb };
      }
      Ht = Math.round(clamp(window.innerHeight * 0.5, 320, 460));
      // a gap between the hands when both play
      const gap = lanes.some((d) => d.hand === 'L') && lanes.some((d) => d.hand === 'R') ? HAND_GAP : 0;
      // 28px on the left for the beat counts, at least 8 on the right
      const lw = Math.floor(clamp((Wd - 36 - gap) / n, 26, 72));
      const c0 = Math.max(28, Math.round((Wd - n * lw - gap) / 2));
      const c = [];
      let x = c0;
      lanes.forEach((d, i) => { if (i && d.hand !== lanes[i - 1].hand) x += gap; c.push(x + lw / 2); x += lw; });
      const a1 = Ht - FOOT;
      return { v: true, size: lw, c, c0, c1: x, a0: 0, a1, hit: a1 - 38, dir: -1, pps: clamp(a1 * 0.27, 80, 124) / spb };
    }
    function size() {
      dpr = window.devicePixelRatio || 1;
      Wd = el.clientWidth || 320;
      G = layout();
      canvas.width = Math.round(Wd * dpr); canvas.height = Math.round(Ht * dpr);
      canvas.style.height = Ht + 'px';
      el.classList.toggle('vert', G.v);
      viewBtns.forEach((b) => { const on = b.dataset.view === (G.v ? 'vertical' : 'horizontal'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
      allBtn.classList.toggle('on', allLanes()); allBtn.setAttribute('aria-pressed', String(allLanes()));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(A.now());
    }
    const ro = window.ResizeObserver ? new ResizeObserver(size) : null;

    // a rectangle from along a..b and across c..d, and a point (along, across), in screen coordinates
    function box(a, b, c, d) {
      const lo = Math.min(a, b), len = Math.abs(b - a);
      if (G.v) ctx.fillRect(c, lo, d - c, len); else ctx.fillRect(lo, c, len, d - c);
    }
    const xy = (a, c) => (G.v ? [c, a] : [a, c]);
    // a path in the shape of drum id's pad on the Handpad, centred on x,y and fitting a circle of radius rad
    const padBase = {};
    function padAt(id, x, y, rad) {
      const p = new Path2D(), R = window.Render;
      if (!R || !R.padShape || !window.DOMMatrix) { p.arc(x, y, rad, 0, 7); return p; }
      const sh = R.padShape(id), k = rad / sh.half;
      if (!padBase[id]) padBase[id] = new Path2D(sh.d);
      p.addPath(padBase[id], new DOMMatrix([k, 0, 0, k, x, y]));
      return p;
    }
    const rgba = (hex, a) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a.toFixed(3)})`;
    const font = (weight, px, display) => { ctx.font = weight + ' ' + px + 'px ' + (display ? '"Bricolage Grotesque"' : '"DM Sans"') + ', sans-serif'; };

    function draw(now) {
      if (!Wd || !G) return;
      const { v, size: sz, c, c0, c1, a0, a1, hit, dir, pps } = G;
      const r = Math.min(sz, 50) * 0.38;
      const view = (mode === 'idle' && !T0) ? null : now;
      const at = (t) => hit + dir * (t + lat - (view === null ? T0 : view)) * pps;
      const inField = (p) => p >= a0 && p <= a1;
      ctx.clearRect(0, 0, Wd, Ht);
      // lanes
      lanes.forEach((d, i) => {
        ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.03)' : 'rgba(255,255,255,.06)';
        box(v ? a0 : 0, a1, c[i] - sz / 2, c[i] + sz / 2);
      });
      // echo: shade the bars that play by themselves; each label sits just inside the start of its stretch
      if (ex.echo && notes.length) {
        const block = patSteps * 2 * step, t1 = T0 + countIn * spb;
        const tag = (edge, text, color) => {
          const p = edge + dir * 6;
          if (!inField(p)) return;
          ctx.fillStyle = color; font('700', 11); ctx.textAlign = 'left';
          if (v) ctx.fillText(T(text), c0 + 6, p); else ctx.fillText(T(text), p, TOP + 12);
        };
        for (let l = 0; l < loops; l++) {
          const s = at(t1 + l * block), e = at(t1 + l * block + patSteps * step);
          const lo = clamp(Math.min(s, e), a0, a1), hi = clamp(Math.max(s, e), a0, a1);
          if (hi <= lo) continue;
          ctx.fillStyle = 'rgba(76,201,240,.11)';
          box(lo, hi, c0, c1);
          tag(s, 'LISTEN', '#9fe3f7');
          tag(e, 'YOUR TURN', '#ffd23f');
        }
      }
      // judgement glows: a soft gradient rising from the hit edge up the lane (green perfect, yellow early/late, red miss)
      lanes.forEach((d, i) => {
        const g = glows[d.id];
        if (!g) return;
        const k = (now - g.t) / 0.6;
        if (k < 0 || k > 1) { if (k > 1) delete glows[d.id]; return; }
        const rise = 1 - Math.pow(1 - Math.min(1, k * 3.5), 2);    // shoots up in ~0.17 s
        const alpha = 0.34 * Math.pow(1 - k, 1.6);                   // then fades
        const edge = v ? a1 : a0, len = (v ? (a1 - a0) * 0.55 : Math.min(280, (a1 - a0) * 0.4)) * (0.45 + 0.55 * rise);
        const tip = v ? edge - len : edge + len;
        const grad = v ? ctx.createLinearGradient(0, edge, 0, tip) : ctx.createLinearGradient(edge, 0, tip, 0);
        grad.addColorStop(0, rgba(g.c, alpha));
        grad.addColorStop(0.35, rgba(g.c, alpha * 0.45));
        grad.addColorStop(1, rgba(g.c, 0));
        ctx.fillStyle = grad;
        box(edge, tip, c[i] - sz / 2 + 1, c[i] + sz / 2 - 1);
      });
      // beat lines and counts (counts along the top, or down the left side)
      ctx.textAlign = 'center';
      beats.forEach((b) => {
        const p = at(b.t);
        if (v ? (p < -10 || p > a1) : (p < a0 || p > Wd + 10)) return;
        const w = b.bar ? 2 : 1;
        ctx.fillStyle = b.n < 0 ? 'rgba(255,210,63,.25)' : b.bar ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.12)';
        box(p - w / 2, p + w / 2, c0, c1);
        ctx.fillStyle = b.n < 0 ? '#ffd23f' : b.bar ? '#f2f0eb' : '#9a9ca2';
        font(b.bar || b.n < 0 ? '800' : '600', 12);
        const label = b.n < 0 ? String(b.n + countIn + 1) : String(((b.n % 4) + 4) % 4 + 1);
        if (v) ctx.fillText(label, c0 - 14, p + 4); else ctx.fillText(label, p, 15);
      });
      // hit line
      ctx.fillStyle = 'rgba(255,210,63,.18)'; box(hit - 10, hit + 10, c0, c1);
      ctx.fillStyle = '#ffd23f'; box(hit - 1.5, hit + 1.5, c0, c1);
      // lane targets
      lanes.forEach((d, i) => {
        const [x, y] = xy(hit, c[i]);
        const fl = flashes[d.id] !== undefined ? Math.max(0, 1 - (now - flashes[d.id]) / 0.18) : 0;
        const tp = padAt(d.id, x, y, r + 3 + fl * 5);
        ctx.strokeStyle = fl ? d.color : 'rgba(255,255,255,.35)'; ctx.lineWidth = 2.5; ctx.stroke(tp);
        if (fl) { ctx.globalAlpha = fl * 0.5; ctx.fillStyle = d.color; ctx.fill(tp); ctx.globalAlpha = 1; }
      });
      // notes
      notes.forEach((n) => {
        const p = at(n.t);
        if (v ? (p < -30 || p > a1 + 20) : (p < a0 - 20 || p > Wd + 30)) return;
        const i = laneOf[n.id], d = K.byId(n.id);
        if (n.j === 'perfect' || n.j === 'good') {
          const k = (now - n.jt) / 0.25;
          if (k > 1) return;
          const [hx, hy] = xy(hit, c[i]);
          ctx.strokeStyle = d.color; ctx.globalAlpha = 1 - k; ctx.lineWidth = 3; ctx.stroke(padAt(n.id, hx, hy, r + k * 14)); ctx.globalAlpha = 1;
          return;
        }
        const [x, y] = xy(p, c[i]);
        if (n.demo && mode !== 'preview' && ex.echo) {
          ctx.strokeStyle = d.color; ctx.lineWidth = 2.5; ctx.globalAlpha = 0.7; ctx.stroke(padAt(n.id, x, y, r)); ctx.globalAlpha = 1;
          return;
        }
        // the pad's shape with its darker side underneath, like the pads on screen
        const miss = n.j === 'miss';
        ctx.fillStyle = miss ? '#2e3034' : d.dark; ctx.fill(padAt(n.id, x, y + 3, r));
        ctx.fillStyle = miss ? '#4a4c51' : d.color; ctx.fill(padAt(n.id, x, y, r));
        // no letter: the shape says which pad
        ctx.fillStyle = 'rgba(255,255,255,.26)'; ctx.fill(padAt(n.id, x, y, r * 0.62));
      });
      // labels drawn last so gems slide under them
      ctx.fillStyle = '#18191b';
      if (!v) {
        ctx.fillRect(0, c0, LABEL, c1 - c0);
        lanes.forEach((d, i) => {
          const y = c[i];
          ctx.fillStyle = d.color; ctx.fillRect(0, y - sz / 2 + 4, 4, sz - 8);
          ctx.textAlign = 'left'; font('700', 12); ctx.fillStyle = '#f2f0eb';
          ctx.fillText(T(d.short || d.name), 10, y - 3, LABEL - 40);
          font('700', 9); ctx.fillStyle = d.color;
          ctx.fillText(T(FINGER[d.finger]), 10, y + 11, LABEL - 40);
          // the hand that plays it, with the finger lit, at the right of the label
          if (window.Render.drawHand) window.Render.drawHand(ctx, LABEL - 16, y, Math.min(sz - 6, 34), d);
        });
      } else {
        // under each lane: the drum, then a little hand with the finger that plays it lit and that finger's name;
        // under each hand's lanes, which hand
        ctx.fillRect(0, a1, Wd, Ht - a1);
        ctx.textAlign = 'center';
        lanes.forEach((d, i) => {
          const x = c[i];
          ctx.fillStyle = d.color; ctx.fillRect(x - sz / 2 + 4, a1, sz - 8, 4);
          font('700', sz < 50 ? 10 : 11); ctx.fillStyle = '#f2f0eb';
          ctx.fillText(T(d.short || d.name), x, a1 + 19, sz - 4);
          if (window.Render.drawHand) window.Render.drawHand(ctx, x, a1 + 44, 36, d);
          font('700', 9); ctx.fillStyle = d.color;
          ctx.fillText(T(FINGER[d.finger]), x, a1 + 75, sz - 4);
        });
        font('700', 10); ctx.fillStyle = '#9a9ca2';
        ['L', 'R'].forEach((hand) => {
          const ix = lanes.map((d, i) => (d.hand === hand ? i : -1)).filter((i) => i >= 0);
          if (ix.length) ctx.fillText(T(hand === 'L' ? 'LEFT HAND' : 'RIGHT HAND'), (c[ix[0]] + c[ix[ix.length - 1]]) / 2, Ht - 9);
        });
      }
      // floating judgements
      for (let k = pops.length - 1; k >= 0; k--) {
        const p = pops[k], a = (now - p.t) / 0.6;
        if (a > 1) { pops.splice(k, 1); continue; }
        ctx.globalAlpha = 1 - a; ctx.fillStyle = p.c; font('800', 14, true);
        if (v) {
          ctx.textAlign = 'center';
          ctx.fillText(T(p.text), p.lane === null ? (c0 + c1) / 2 : c[p.lane], hit - r - 12 - a * 16, sz + 10);
        } else {
          ctx.textAlign = 'left';
          ctx.fillText(T(p.text), hit + 22, p.lane === null ? TOP + 14 : c[p.lane] - a * 16 - 4);
        }
        ctx.globalAlpha = 1;
      }
      // count-in numbers
      if (mode !== 'idle' && now < T0 + countIn * spb && now >= T0 - 0.05) {
        const b = Math.floor((now - T0) / spb), k = ((now - T0) % spb) / spb;
        ctx.globalAlpha = 1 - k * 0.7; ctx.fillStyle = '#ffd23f';
        font('800', Math.round(Math.min(64, v ? 64 : (c1 - c0) * 0.8)), true); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const [x, y] = v ? [(c0 + c1) / 2, a1 * 0.4] : [(LABEL + Wd) / 2 + 30, (c0 + c1) / 2];
        ctx.fillText(String(Math.max(1, b + 1)), x, y);
        ctx.textBaseline = 'alphabetic'; ctx.globalAlpha = 1;
      }
      if (mode === 'idle' && !st) {
        ctx.fillStyle = 'rgba(8,9,10,.55)'; box(a0, a1, c0, c1);
      }
    }

    // initial frame: the first notes waiting just ahead of the line
    T0 = 0; build(false);
    const t1 = countIn * spb;
    notes.forEach((n) => { n.t -= t1 - 0.6 * spb; });
    beats.forEach((b) => { b.t -= t1 - 0.6 * spb; });
    requestAnimationFrame(() => { size(); if (ro) ro.observe(el); });
    return {
      el,
      start: () => { if (ro) ro.observe(el); begin(false); },   // observe again: stop() lets go of resizes
      preview: () => begin(true),
      stop: () => { stop(); if (ro) ro.disconnect(); },
      get running() { return mode !== 'idle'; },
    };
  }

  // =====================================================================
  // Find the drum: hit the drums in the row, in order. No timer.
  // =====================================================================
  function find(ex, hooks) {
    let i = 0, right = 0, wrong = 0, off = null;
    const chips = ex.seq.map((id) => {
      const d = K.byId(id);
      return h('span', { class: 'fchip', style: { '--c': d.color }, onanimationend: (e) => e.currentTarget.classList.remove('shake') }, h('b', null, d.short || d.name), h('kbd', null, K.keyFor(id)));
    });
    const msg = h('p', { class: 'fmsg', 'aria-live': 'polite' }, '');
    const el = h('div', { class: 'find' }, h('div', { class: 'frow' }, chips), msg);
    function mark() {
      chips.forEach((c, k) => { c.classList.toggle('cur', k === i); c.classList.toggle('ok', k < i); });
      if (i < ex.seq.length) {
        const d = K.byId(ex.seq[i]);
        msg.textContent = `Hit the ${d.name.toLowerCase()} (${K.keyFor(d.id)})`;
        if (hooks.target) hooks.target([d.id]);
      }
    }
    function onHit(id) {
      if (i >= ex.seq.length) return;
      if (id === ex.seq[i]) {
        right++; i++;
        mark();
        if (i >= ex.seq.length) {
          msg.textContent = 'Nice!';
          A.sfx('good');
          if (off) { off(); off = null; }
          setTimeout(() => hooks.done({ acc: Math.round(right / (right + wrong) * 100), right, wrong }), 450);
        }
      } else {
        wrong++;
        const c = chips[i];
        c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake');
        msg.textContent = `That was the ${K.byId(id).name.toLowerCase()}. Look for ${K.byId(ex.seq[i]).name.toLowerCase()} (${K.keyFor(ex.seq[i])}).`;
      }
    }
    return {
      el,
      start: () => { A.unlock(); i = 0; right = 0; wrong = 0; mark(); if (off) off(); off = K.on(onHit); },
      stop: () => { if (off) { off(); off = null; } },
    };
  }

  // =====================================================================
  // Ear: a drum plays; hit the one you heard.
  // =====================================================================
  function ear(ex, hooks) {
    const r = window.makeRng(Date.now() >>> 0);
    const rounds = [];
    for (let k = 0; k < ex.n; k++) {
      let id;
      do { id = r.pick(ex.pool); } while (k > 1 && id === rounds[k - 1] && id === rounds[k - 2]);
      rounds.push(id);
    }
    // make sure every drum in the pool comes up at least once
    ex.pool.forEach((id, k) => { if (!rounds.includes(id) && k < rounds.length) rounds[rounds.length - 1 - k] = id; });
    let i = 0, first = true, score = 0, off = null, lock = false, timer = 0;
    const dots = rounds.map(() => h('i'));
    const msg = h('p', { class: 'fmsg', 'aria-live': 'polite' }, '');
    const replay = h('button', { class: 'ghost hear big-hear', onclick: () => play() }, '🔊 Play it again');
    const el = h('div', { class: 'ear' }, h('div', { class: 'edots' }, dots), msg, replay);
    const play = () => { if (i >= rounds.length) return; A.unlock(); A.hit(rounds[i], 105); };   // nothing left to hear after the last answer
    function round() {
      first = true; lock = false;
      dots.forEach((d, k) => d.classList.toggle('cur', k === i));
      msg.textContent = 'Listen… which drum is it? Hit it.';
      if (hooks.target) hooks.target(ex.pool);
      timer = setTimeout(play, 450);
    }
    function onHit(id) {
      if (lock || i >= rounds.length) return;
      const want = rounds[i];
      clearTimeout(timer);   // a replay still waiting from a wrong answer
      if (id === want) {
        lock = true;
        if (first) score++;
        dots[i].className = first ? 'ok' : 'meh';
        msg.textContent = `Yes! That was the ${K.byId(want).name.toLowerCase()}.`;
        A.sfx('good');
        i++;
        timer = setTimeout(() => {
          if (i >= rounds.length) { if (off) { off(); off = null; } hooks.done({ acc: Math.round(score / rounds.length * 100), score, n: rounds.length }); }
          else round();
        }, 900);
      } else {
        first = false;
        msg.textContent = `Not quite, that’s the ${K.byId(id).name.toLowerCase()}. Listen again…`;
        timer = setTimeout(play, 700);
      }
    }
    return {
      el,
      start: () => { i = 0; score = 0; dots.forEach((d) => { d.className = ''; }); if (off) off(); off = K.on(onHit); round(); },
      stop: () => { clearTimeout(timer); if (off) { off(); off = null; } },
    };
  }

  window.Play = { highway, find, ear };
})();
