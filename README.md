# Journal de bord Handrum

Félix Côté · Prototypage pour le design UX, ÉTS, automne 2026

Un drum qu'on joue avec les doigts, et une app qui t'apprend la batterie. Les photos viennent du [board FigJam](https://www.figma.com/board/XoeFfn3lVGreoGQkht6cA0/Documentation-Handrum), en ordre.

## Contexte

- [Contexte : un drum qu'on joue avec les doigts](journal/00-contexte.md)

## Diagrammes

- [Diagrammes : du plan ESP32 au Pico](journal/01-diagrammes.md)

## Fabrication

- [Entrée 1 : premier test avec le Raspberry Pi](journal/02-premier-test.md)
- [Entrée 2 : première version soudée](journal/03-premiere-soudure.md)
- [Entrée 3 : première impression](journal/04-premiere-impression.md)
- [Entrée 4 : deuxième soudure](journal/05-deuxieme-soudure.md)
- [Entrée 5 : assemblage des pièces](journal/06-assemblage.md)
- [Entrée 6 : peinture du Handrum](journal/07-peinture.md)
- [Entrée 7 : les grosses touches](journal/08-stabilisateurs.md)
- [Entrée 8 : flasher le Pico](journal/09-flasher.md)
- [Entrée 9 : rouvrir le Handrum](journal/10-rouvrir.md)

## Résultat

- [L'app Handrum](journal/11-app.md)
- [Prototype final et exposition](journal/12-expo.md)

<p>
  <img src="journal/images/08-handrum.jpg" width="240">
  <img src="journal/images/08-expo.jpg" width="240">
</p>

---

# Documentation technique

**Handpad** is a drum pad you play with your fingers, and **Backbeat** is the browser app that teaches drums with it.

Two parts:

1. **Hardware**: 8 tactile buttons on a **Raspberry Pi Pico**. The Pico shows up as a plain USB keyboard and types one key per button.
2. **Web app**: Backbeat, in Chrome or Edge. It reads those keys (or any MIDI pad), plays a recorded drum kit and runs the lessons.

Live at https://perkyze.github.io/Handrum/ (the older pad tester is at https://perkyze.github.io/Handrum/Test/).

## The Handpad

Eight pads: tom 1, tom 2 and the snare top left, three cymbals top right, and two big pads at the bottom for floor tom and kick.

```
  (1)  [2]  [3]  [4]  [5]  (6)
           [  7  ]  [  8  ]
```

| # | Pad | Key | MIDI note |
|---|---|---|---|
| 1 | Tom 1 | 2 | 48 |
| 2 | Tom 2 | 3 | 45 |
| 3 | Snare | 4 | 38 |
| 4 | Open hi-hat | 8 | 46 |
| 5 | Closed hi-hat | 9 | 42 |
| 6 | Ride | 0 | 51 |
| 7 | Floor tom | V | 43 |
| 8 | Kick | N | 36 |

- Left hand plays pads 1, 2, 3 and 7 (orange in the app), right hand plays 4, 5, 6 and 8 (blue).
- There's no crash: lessons use kick + open hi-hat together as the big accent.
- The notes are the General MIDI drum notes, used when the app takes input from a MIDI pad.

### How it's built

- **Board:** Raspberry Pi Pico (RP2040). It has native USB, so it acts as a USB keyboard. No drivers, no bridge program, no Connect button.
- **Buttons:** 8 Omron B3F-4055 tactile switches. Each one has one leg on its GP pin and the diagonally opposite leg on GND. No resistors: the Pico's internal pull-ups are used.
- **Pins:** GP2 to GP9, all on the left header, in pad order (GP2 = pad 1 … GP9 = pad 8). The full pin table is in the header of `firmware/handpad_pico/handpad_pico.ino`.
- **Behaviour:** a key is held down while its button is held (10 ms debounce, no added latency on the first edge). The green LED lights while any button is held, which is a quick wiring check.
- **Velocity:** buttons are on/off, so every hit plays at the same volume.
- **Layouts:** the Pico sends key positions, so it works on AZERTY too (the key under "2" is still tom 1).

### Flashing the Pico

1. Arduino IDE → File → Preferences → Additional boards manager URLs, add
   `https://github.com/earlephilhower/arduino-pico/releases/download/global/package_rp2040_index.json`
2. Boards Manager: install **Raspberry Pi Pico/RP2040** (Earle Philhower).
3. Tools → Board → **Raspberry Pi Pico**. Keep Tools → USB Stack on **Pico SDK**. No extra libraries (`Keyboard.h` comes with the core).
4. Open `firmware/handpad_pico/handpad_pico.ino`. For the first upload, hold **BOOTSEL** while plugging in the USB cable, then click Upload.

## Backbeat, the app

A game that teaches drums to complete beginners: a trail of 8 chapters and 24 lessons, from kick and snare to funk, shuffle and reggae. Each lesson has three steps (find the drums, ear training, play along on a note highway). There's also Practice (the tempo follows how well you play), Quick play (all 24 lesson grooves plus 10 grooves with breaks, unlocked, for demos), a Jam tab with a metronome, and English and French.

The Handpad also drives the screens: **Ride** (0) presses the screen's main button, **Tom 1** (2) goes back.

Full details (lessons, scoring, binds, file map): [BACKBEAT.md](BACKBEAT.md).

### Inputs

- **The Handpad** (Pico) or the **computer keyboard**: just play, nothing to connect.
- **Any MIDI pad** (USB or Bluetooth MIDI): Settings → Connect MIDI. Note On messages on any channel; velocity sets the volume.
- **A board that writes MIDI bytes over a serial port** (115200 baud): Settings → Connect serial.
- **Tapping the on-screen pad.**

Every drum can be rebound in Settings → Drum binds (Learn, then press a key or hit a pad). Settings → Calibrate measures your timing offset, useful over Bluetooth MIDI.

### Running it

Web MIDI and Web Serial need Chrome or Edge, on `localhost` or https. Locally, on Windows:

```
powershell -ExecutionPolicy Bypass -File serve.ps1
```

Then open http://localhost:8140 (or http://localhost:8140/Test/ for the pad tester). `http://localhost:8140/#play` opens Quick play directly.

Double-clicking `index.html` also works for keyboard play (and so for the Handpad). Browsers block `fetch()` on local files, so in that case the app reads the samples from `sounds/kit.js`. After changing a sample in `sounds/`, rebuild that file with:

```
node tools/embed-sounds.js
```

Every push to `main` publishes the site to GitHub Pages (`.github/workflows/pages.yml`): `index.html`, `css/`, `js/`, `sounds/`, `design/` and `Test/`.

## Folder layout

```
index.html              Backbeat, the Handpad app (plain HTML/JS, no build step)
css/  js/               its styles and scripts (see BACKBEAT.md for what each file does)
sounds/                 the recorded drum kit (8 .wav files) and kit.js, the same samples embedded for file://
design/                 style and typeface pickers used to choose Backbeat's look
Test/                   the older single-page pad tester: Connect MIDI/serial, Learn per pad, velocity curve,
                        drop an audio file on a pad to replace its sound, input monitor, latency readout
inspiration.html        drum pad inspiration page
serve.ps1               tiny local server for Windows, no installs
firmware/handpad_pico/  the Handpad: 8 buttons on a Raspberry Pi Pico -> USB keyboard (2 3 4 8 9 0 V N)
firmware/drum_pads/     earlier sketch, not used in the build: piezo pads on an ESP32 -> MIDI
firmware/handpad_buttons/  earlier sketch, not used in the build: 8 buttons on an ESP32 DevKit -> MIDI over serial
tools/embed-sounds.js   packs sounds/*.wav into sounds/kit.js
tools/serial-keys.ps1   turns serial MIDI into key presses (only for the ESP32 handpad_buttons sketch)
PROJECT_INFO.md         product research, directions and early hardware notes
journal/                the course logbook (in French): one page per step, photos in journal/images/
```

## Possible next steps

- **Velocity:** piezo or FSR sensors under the pads, so hits can be soft or loud. `firmware/drum_pads` has a starting point for piezo hit detection (threshold, peak scan, mask time).
- **USB MIDI:** the Pico could send MIDI instead of keys, so the pad also works in any DAW without remapping. The app already accepts MIDI.
- **Offline:** make Backbeat an installable PWA.
- **Browsers:** Safari and Firefox (desktop) don't support Web MIDI or Web Serial. The Handpad still works there as a keyboard.
