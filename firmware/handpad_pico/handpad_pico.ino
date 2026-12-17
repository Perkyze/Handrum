// Handpad buttons on a Raspberry Pi Pico: 8 tactile switches (Omron B3F-4055)
// -> a real USB keyboard.
//
// The Pico (RP2040) has native USB, so unlike the ESP32 DevKit it needs no
// serial bridge: plug it in and it types 2 3 4 V N 8 9 0, the Handpad keys of
// both web apps (Backbeat at the repo root, and Test/), in any program. A key stays held while its
// button is held; the apps ignore the OS key repeat.
//
// Arduino IDE setup (once):
//   1. File > Preferences > Additional boards manager URLs, add
//      https://github.com/earlephilhower/arduino-pico/releases/download/global/package_rp2040_index.json
//   2. Boards Manager: install "Raspberry Pi Pico/RP2040" (Earle Philhower).
//   3. Tools > Board > Raspberry Pi Pico (or Pico W). Keep Tools > USB Stack on
//      "Pico SDK". No extra libraries: Keyboard.h comes with the core.
// First upload: hold BOOTSEL while plugging in the USB cable (an RPI-RP2 drive
// appears), then click Upload. After that the IDE resets the board by itself.
//
// Wiring, no resistors needed (the RP2040's internal pull-ups are used):
//   each switch: one leg -> its GP pin, the diagonally opposite leg -> GND.
//   Diagonal legs are always on opposite sides of the contact, so this works
//   whichever way the switch is turned. Pressed = the pin reads LOW.
//
//     top view     A ●───────● B
//                    │  B3F  │      A -> GP pin
//                    │       │      D -> GND   (A and D are diagonal)
//                  C ●───────● D
//
// All 8 pins sit on the left header, USB port at the top (pin names are
// printed on the back of the board):
//
//    1 GP0  (unused)              8 GND
//    2 GP1  (unused)              9 GP6  button 5  closed hi-hat
//    3 GND                       10 GP7  button 6  ride
//    4 GP2  button 1  tom 1      11 GP8  button 7  floor tom
//    5 GP3  button 2  tom 2      12 GP9  button 8  kick
//    6 GP4  button 3  snare      13 GND
//    7 GP5  button 4  open hi-hat
//
// Button numbers follow the pad's layout, seen from the top:
//
//      (1)  [2]  [3]  [4]  [5]  (6)      1 tom 1   2 tom 2   3 snare
//                                        4 open hat  5 closed hat  6 ride
//              [  7  ]  [  8  ]          7 floor tom   8 kick
//
// All 8 switches can share one GND wire: run pin 3 (or 8, or 13) to the
// breadboard's blue rail and connect every switch's D leg to that rail.
// Never wire a GP pin to 3V3, VSYS or VBUS (right header, pins 36-40).
//
// The green LED lights while any button is held: a quick wiring check that
// works even before the keyboard part is tested.

#include <Keyboard.h>

const uint32_t DEBOUNCE_MS = 10;  // ignore contact bounce for this long after each change

struct Button {
  uint8_t pin;
  char    key;
};

// Button number (see the layout above) -> computer key in the apps. The keyboard sends
// key positions, not characters, so on an AZERTY PC the key under "2" is still
// what the apps see as tom 1.
Button buttons[] = {
  { 2, '2' },  // button 1  tom 1          (top row, far left, round)
  { 3, '3' },  // button 2  tom 2
  { 4, '4' },  // button 3  snare
  { 5, '8' },  // button 4  open hi-hat
  { 6, '9' },  // button 5  closed hi-hat
  { 7, '0' },  // button 6  ride           (top row, far right, round)
  { 8, 'v' },  // button 7  floor tom      (big pad, left)
  { 9, 'n' },  // button 8  kick           (big pad, right)
};
const uint8_t NUM_BUTTONS = sizeof(buttons) / sizeof(buttons[0]);

bool     isDown[NUM_BUTTONS];
uint32_t changedMs[NUM_BUTTONS];

void setup() {
  for (uint8_t i = 0; i < NUM_BUTTONS; i++) {
    pinMode(buttons[i].pin, INPUT_PULLUP);
    isDown[i] = false;
    changedMs[i] = 0;
  }
  pinMode(LED_BUILTIN, OUTPUT);
  Keyboard.begin();
}

void loop() {
  uint32_t now = millis();
  bool anyDown = false;

  for (uint8_t i = 0; i < NUM_BUTTONS; i++) {
    bool pressed = digitalRead(buttons[i].pin) == LOW;
    // React to the first edge right away (no added latency), then ignore the
    // bounces that follow it for DEBOUNCE_MS.
    if (pressed != isDown[i] && now - changedMs[i] >= DEBOUNCE_MS) {
      isDown[i] = pressed;
      changedMs[i] = now;
      if (pressed) Keyboard.press(buttons[i].key);
      else         Keyboard.release(buttons[i].key);
    }
    anyDown |= isDown[i];
  }

  digitalWrite(LED_BUILTIN, anyDown);
}
