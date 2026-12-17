# Backbeat — learn drums with your Handpad

A browser game that teaches drums to complete beginners. Built on the same idea and look as
Tonic's Learn tab: a trail through illustrated places, short lessons, stars and trophies.
Plain HTML/JS, no build step, no dependencies.

## Play it

```
powershell -ExecutionPolicy Bypass -File serve.ps1
```

then open http://localhost:8140 in Chrome or Edge (Web MIDI and Web Serial need them, and need `localhost` or https).
Double-clicking `index.html` also works for keyboard play, with the recorded kit: browsers block `fetch()` on
local files, so it reads the samples from `sounds/kit.js`. After changing a sample in `sounds/`, rebuild that file
with `node tools/embed-sounds.js`.

## How it works

Three tabs in a floating glass dock at the bottom: **Learn** (the trail), **Jam** (free play with a metronome
and a hit monitor) and **Settings**. Built desktop-first, still responsive:

- **Learn on a PC** uses the "Studio rails" layout picked in `design/style-picker.html`: the 8-stop tour and
  your pad status on the left, the scenic trail in the middle (chunky coins with name chips), and Up next,
  streak and today's goal on the right. Clicking a coin drops a card under it (start, replay, practice, hear it).
- **Under 1024 px** the rails fold away and "Up next" floats above the dock.
- Buttons are glass pills.

- **Learn**: a drum tour through eight places (garage, backyard party, street corner, beach bonfire,
  jungle camp, desert highway, mountain lodge, festival stage). Each chapter holds three lessons and a trophy;
  finishing all three opens the next place. 24 lessons go from kick and snare to the rock beat (lesson 3),
  open hats, the ride, four-on-the-floor, half-time, toms and fills, boom bap, sixteenths, funk, shuffle,
  reggae and full song sections.
- **A lesson** is 1–2 cards (read, look at the pad or the drum grid, listen, try it on the pad), then
  **three steps**, each doing a different job (no "same pattern, a bit faster" repeats):
  - 🎯 **Find it**: hit the drums shown, in order, no timer.
  - 👂 **Ear**: hear a drum, hit the one you heard.
  - 🎮 **Play along**: a note highway. After a 4-click count-in, gems slide to the line; hit each one on time.
    Perfect (±50 ms) / Good (±120 ms) / Miss, combos multiply points.
    Each judgement lights its lane with a soft glow rising from the hit line: green Perfect, yellow Early/Late, red Miss.
    **↻ Restart** starts the step over from the count-in. The highway shows all eight pads' lanes by default; the lanes
    button under it narrows them to the drums the groove plays (saved as a setting); the arrows pick the highway's direction.
  - **Echo**: the first bar plays by itself (hollow gems), you copy it in the next bar.
- **Practice** is for anything not dialed in yet. It loops a groove round after round (count-in each time):
  90 %+ makes the next round 5 BPM faster, under 60 % makes it 5 BPM slower. Reaching 90 % at the groove's own
  tempo "dials it in" (+15 XP once). Open it from a play step's result ("Practice slower" is highlighted under
  75 %), from the lesson results, from the 🔁 button on a finished lesson's trail card, or from Jam → Practice a groove.
- **Quick play** (dock tab, or "Just try it" on the first screen) is for demos and first-timers: all 24 grooves,
  unlocked, sorted Easy / Medium / Hard. One click opens Practice on that groove, ✕ comes back. "Surprise me"
  picks one at random. `index.html#play` (e.g. http://localhost:8140/#play) opens it directly, skipping onboarding.
- Each step keeps your best score. Lesson stars: 3 at 90 %+, 2 at 70 %+, otherwise 1. XP, levels, a day streak.
  Progress lives in localStorage (per browser). Saves from the old 7-drum curriculum are migrated: lessons that
  were merged carry their stars over, and old custom binds are reset.

## The Handpad works the app

The two round buttons at the top corners drive the screens: **Ride** (top right) presses the screen's blue button
(Next, Start, Back to the trail, Start lesson…) and **Tom 1** (top left) goes back. Every button they press carries a
tiny Handpad with that pad lit. While the game itself listens to the pads (a round running, a "try it" card that
lights those pads) they don't navigate, and the tiny boards dim. On the keyboard that's 0 and 2.

## Look

`css/handpad.css` (loaded last) gives the app the board's look: a charcoal desk, flat blocks and buttons drawn with
a thin border (no raised edges; a click presses a button in place), one outlined cut corner like the pads, the black
board with its pads in colour (on-screen pad and logo), orange for the left hand and blue for the right, the Archivo
typeface, no glass and no violet. The mini pads on buttons keep only the pad to hit lit, so the hint stays clear. Remove its <link> in index.html to get the old look back.

## English and French

The EN / FR switch sits in the header (on phones: on the first screen and in Settings → Language). The choice is
remembered; `?lang=fr` or `?lang=en` in the address forces one, and a French browser starts in French.
The app is written in English and `js/i18n.js` translates text as it lands on the page, from the list in
`js/i18n-fr.js` (exact sentences, plus patterns for text with numbers in it). To change a French line, edit it there;
a new English line with no French entry simply shows in English. `I18n.missing` in the console lists what had none.

## Inputs and binds

Every input ends up in the same place, so they all play the game:

- **The Handpad** (8 buttons on a Raspberry Pi Pico, `firmware/handpad_pico`): it's a USB keyboard, so just play, nothing to connect.
- **Computer keyboard**, or **tapping the pad** on screen.
- **Any MIDI pad** (USB or Bluetooth MIDI): Settings → Connect MIDI.
- **A board that writes MIDI bytes over a serial port** (115200 baud): Settings → Connect serial.

The on-screen pad is the Handpad's real board, drawn from its printed top plate: round tom 1 and ride, square tom 2 and
closed hat, tall snare and open hat, two big floor tom and kick pads with a corner cut (the snare and floor tom swapped
places on the board). Everything the left hand plays
is orange, the right hand blue (pads, notes on the highway, the drum grid).

One finger per pad, mirrored: ring, middle and index fingers on the three top pads of their side, thumbs on floor
tom (left) and kick (right), pinkies free: the left index plays the snare. Every highway lane shows a small hand with the finger that plays it in colour,
and while a beat plays the pad for the next note glows on the board. The keyboard uses the same fingers. The keys mirror the board too:

| # | Pad | Key | Note |
|---|---|---|---|
| 1 | Tom 1 | 2 | 48 |
| 2 | Tom 2 | 3 | 45 |
| 3 | Snare | 4 | 38 |
| 4 | Open hi-hat | 8 | 46 |
| 5 | Closed hi-hat | 9 | 42 |
| 6 | Ride | 0 | 51 |
| 7 | Floor tom | V | 43 |
| 8 | Kick | N | 36 |

Keys are matched by what they type, then by where they are, so the same physical keys work on AZERTY and
with Shift held. There's no crash on the Handpad: lessons use kick + open hi-hat together as the big accent.

The Handpad (on a Raspberry Pi Pico) types the keys above. A MIDI pad plays the General MIDI notes above, which is
what most DAWs' default drum kits expect. Note names are shown with 36 as C1.

**Custom binds**: in **Settings → Drum binds**, press **Learn** next to any drum, then press a key or hit a
pad. It switches to Custom binds (copied from the pad's map); a key or note already in use swaps with the
other drum. **Reset custom binds** goes back to the pad's map.

**Timing**: Settings → Calibrate plays 16 clicks; hit along and it measures your average offset
(useful over Bluetooth MIDI).

## Where things are

| File | What it does |
| --- | --- |
| `js/kit.js` | The Handpad's eight pads, keys, current binds, keyboard / MIDI / serial input |
| `js/audio.js` | The synthesised Handpad kit (recorded samples in `sounds/`, synth fallback; same as `Test/`), metronome click, scheduling on the audio clock |
| `js/lessons.js` | Lesson cards, exercises, patterns, grooves and chapters |
| `js/play.js` | The three exercise engines: note highway, find it, ear |
| `js/scenery.js` | Tiny SVG scenery kit (from Tonic) |
| `js/trail.js` | The eight places on the trail, drum-tour props, the drum mascot |
| `js/render.js` | The on-screen Handpad, the drum grid and the beat counter |
| `js/store.js` | Saved progress, practice records, chapters, streak, XP, the v1 → v2 save migration |
| `js/app.js` | Screens and game flow, including Practice |

To add a lesson, add an entry to `LESSONS` in `js/lessons.js` and put its id in a chapter. Patterns are
one string per drum, one character per step (`x` hit, `.` rest, 16 steps per bar). Drum letters:
`k` kick, `s` snare, `h` closed hi-hat, `o` open hi-hat, `r` ride, `t` tom 1, `m` tom 2, `f` floor tom.

```js
{ h: 'x.x. x.x. x.x. x.x.', s: '.... x... .... x...', k: 'x... .... x... ....' }  // the rock beat
```

From the browser console: `Backbeat.lesson('rock')`, `Backbeat.ex('rock', 2)`, `Backbeat.practice('rock')`,
and `await Sound.render('ride')` to measure a drum voice offline.
