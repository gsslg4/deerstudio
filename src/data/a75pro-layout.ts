export interface KeyDef {
  id: string;
  label: string;
  matrixIndex: number; // Exact index in 126-byte A75 Pro matrix
  hidCode: number; // Default USB HID usage ID
  x: number; // Horizontal position in 1u units
  y: number; // Vertical row in 1u units
  w?: number; // Width in 1u units (default 1)
  isModifier?: boolean;
  isKnob?: boolean;
  isAccent?: boolean;
}

// Exact physical geometry of DrunkDeer A75 Pro (82-key ANSI + Knob)
// Main block: 15.0u wide (0..15.0)
// Nav column (Home/PgUp/PgDn/End): 15.45u..16.45u (0.45u exploded gap)
// Arrow cluster: Left(13.35), Down(14.40), Right(15.45), Up(14.40)
export const A75_PRO_KEYS: KeyDef[] = [
  // Row 0: Esc + F1-F4 + F5-F8 + F9-F12 + Del + Knob
  { id: "esc", label: "ESC", matrixIndex: 0x00, hidCode: 0x29, x: 0, y: 0, isAccent: true },
  { id: "f1", label: "F1", matrixIndex: 0x02, hidCode: 0x3a, x: 1.5, y: 0 },
  { id: "f2", label: "F2", matrixIndex: 0x03, hidCode: 0x3b, x: 2.5, y: 0 },
  { id: "f3", label: "F3", matrixIndex: 0x04, hidCode: 0x3c, x: 3.5, y: 0 },
  { id: "f4", label: "F4", matrixIndex: 0x05, hidCode: 0x3d, x: 4.5, y: 0 },
  { id: "f5", label: "F5", matrixIndex: 0x06, hidCode: 0x3e, x: 5.75, y: 0 },
  { id: "f6", label: "F6", matrixIndex: 0x07, hidCode: 0x3f, x: 6.75, y: 0 },
  { id: "f7", label: "F7", matrixIndex: 0x08, hidCode: 0x40, x: 7.75, y: 0 },
  { id: "f8", label: "F8", matrixIndex: 0x09, hidCode: 0x41, x: 8.75, y: 0 },
  { id: "f9", label: "F9", matrixIndex: 0x0a, hidCode: 0x42, x: 10.0, y: 0 },
  { id: "f10", label: "F10", matrixIndex: 0x0b, hidCode: 0x43, x: 11.0, y: 0 },
  { id: "f11", label: "F11", matrixIndex: 0x0c, hidCode: 0x44, x: 12.0, y: 0 },
  { id: "f12", label: "F12", matrixIndex: 0x0d, hidCode: 0x45, x: 13.0, y: 0 },
  { id: "del", label: "DEL", matrixIndex: 0x0e, hidCode: 0x4c, x: 14.2, y: 0 },
  { id: "knob", label: "VOL", matrixIndex: 0x10, hidCode: 0x00, x: 15.45, y: 0, isKnob: true },

  // Row 1: Number row + Backspace + Home (with 0.2u vertical gap below F-row)
  { id: "grave", label: "` ~", matrixIndex: 0x15, hidCode: 0x35, x: 0, y: 1.2 },
  { id: "1", label: "1", matrixIndex: 0x16, hidCode: 0x1e, x: 1, y: 1.2 },
  { id: "2", label: "2", matrixIndex: 0x17, hidCode: 0x1f, x: 2, y: 1.2 },
  { id: "3", label: "3", matrixIndex: 0x18, hidCode: 0x20, x: 3, y: 1.2 },
  { id: "4", label: "4", matrixIndex: 0x19, hidCode: 0x21, x: 4, y: 1.2 },
  { id: "5", label: "5", matrixIndex: 0x1a, hidCode: 0x22, x: 5, y: 1.2 },
  { id: "6", label: "6", matrixIndex: 0x1b, hidCode: 0x23, x: 6, y: 1.2 },
  { id: "7", label: "7", matrixIndex: 0x1c, hidCode: 0x24, x: 7, y: 1.2 },
  { id: "8", label: "8", matrixIndex: 0x1d, hidCode: 0x25, x: 8, y: 1.2 },
  { id: "9", label: "9", matrixIndex: 0x1e, hidCode: 0x26, x: 9, y: 1.2 },
  { id: "0", label: "0", matrixIndex: 0x1f, hidCode: 0x27, x: 10, y: 1.2 },
  { id: "minus", label: "-", matrixIndex: 0x20, hidCode: 0x2d, x: 11, y: 1.2 },
  { id: "equal", label: "=", matrixIndex: 0x21, hidCode: 0x2e, x: 12, y: 1.2 },
  { id: "bspc", label: "BKSP", matrixIndex: 0x22, hidCode: 0x2a, x: 13, y: 1.2, w: 2.0 },
  { id: "home", label: "HOME", matrixIndex: 0x24, hidCode: 0x4a, x: 15.45, y: 1.2 },

  // Row 2: Tab + QWERTY + PgUp
  { id: "tab", label: "TAB", matrixIndex: 0x2a, hidCode: 0x2b, x: 0, y: 2.2, w: 1.5 },
  { id: "q", label: "Q", matrixIndex: 0x2b, hidCode: 0x14, x: 1.5, y: 2.2 },
  { id: "w", label: "W", matrixIndex: 0x2c, hidCode: 0x1a, x: 2.5, y: 2.2 },
  { id: "e", label: "E", matrixIndex: 0x2d, hidCode: 0x08, x: 3.5, y: 2.2 },
  { id: "r", label: "R", matrixIndex: 0x2e, hidCode: 0x15, x: 4.5, y: 2.2 },
  { id: "t", label: "T", matrixIndex: 0x2f, hidCode: 0x17, x: 5.5, y: 2.2 },
  { id: "y", label: "Y", matrixIndex: 0x30, hidCode: 0x1c, x: 6.5, y: 2.2 },
  { id: "u", label: "U", matrixIndex: 0x31, hidCode: 0x18, x: 7.5, y: 2.2 },
  { id: "i", label: "I", matrixIndex: 0x32, hidCode: 0x0c, x: 8.5, y: 2.2 },
  { id: "o", label: "O", matrixIndex: 0x33, hidCode: 0x12, x: 9.5, y: 2.2 },
  { id: "p", label: "P", matrixIndex: 0x34, hidCode: 0x13, x: 10.5, y: 2.2 },
  { id: "lbr", label: "[", matrixIndex: 0x35, hidCode: 0x2f, x: 11.5, y: 2.2 },
  { id: "rbr", label: "]", matrixIndex: 0x36, hidCode: 0x30, x: 12.5, y: 2.2 },
  { id: "bsls", label: "\\", matrixIndex: 0x37, hidCode: 0x31, x: 13.5, y: 2.2, w: 1.5 },
  { id: "pgup", label: "PGUP", matrixIndex: 0x39, hidCode: 0x4b, x: 15.45, y: 2.2 },

  // Row 3: Caps + ASDF + Enter + PgDn
  { id: "caps", label: "CAPS", matrixIndex: 0x3f, hidCode: 0x39, x: 0, y: 3.2, w: 1.75 },
  { id: "a", label: "A", matrixIndex: 0x40, hidCode: 0x04, x: 1.75, y: 3.2 },
  { id: "s", label: "S", matrixIndex: 0x41, hidCode: 0x16, x: 2.75, y: 3.2 },
  { id: "d", label: "D", matrixIndex: 0x42, hidCode: 0x07, x: 3.75, y: 3.2 },
  { id: "f", label: "F", matrixIndex: 0x43, hidCode: 0x09, x: 4.75, y: 3.2 },
  { id: "g", label: "G", matrixIndex: 0x44, hidCode: 0x0a, x: 5.75, y: 3.2 },
  { id: "h", label: "H", matrixIndex: 0x45, hidCode: 0x0b, x: 6.75, y: 3.2 },
  { id: "j", label: "J", matrixIndex: 0x46, hidCode: 0x0d, x: 7.75, y: 3.2 },
  { id: "k", label: "K", matrixIndex: 0x47, hidCode: 0x0e, x: 8.75, y: 3.2 },
  { id: "l", label: "L", matrixIndex: 0x48, hidCode: 0x0f, x: 9.75, y: 3.2 },
  { id: "semi", label: ";", matrixIndex: 0x49, hidCode: 0x33, x: 10.75, y: 3.2 },
  { id: "quot", label: "'", matrixIndex: 0x4a, hidCode: 0x34, x: 11.75, y: 3.2 },
  { id: "enter", label: "ENTER", matrixIndex: 0x4c, hidCode: 0x28, x: 12.75, y: 3.2, w: 2.25, isAccent: true },
  { id: "pgdn", label: "PGDN", matrixIndex: 0x4e, hidCode: 0x4e, x: 15.45, y: 3.2 },

  // Row 4: LShift + ZXCV + RShift(1.75u) + Up + End
  { id: "lshift", label: "SHIFT", matrixIndex: 0x54, hidCode: 0x02, x: 0, y: 4.2, w: 2.25, isModifier: true },
  { id: "z", label: "Z", matrixIndex: 0x56, hidCode: 0x1d, x: 2.25, y: 4.2 },
  { id: "x", label: "X", matrixIndex: 0x57, hidCode: 0x1b, x: 3.25, y: 4.2 },
  { id: "c", label: "C", matrixIndex: 0x58, hidCode: 0x06, x: 4.25, y: 4.2 },
  { id: "v", label: "V", matrixIndex: 0x59, hidCode: 0x19, x: 5.25, y: 4.2 },
  { id: "b", label: "B", matrixIndex: 0x5a, hidCode: 0x05, x: 6.25, y: 4.2 },
  { id: "n", label: "N", matrixIndex: 0x5b, hidCode: 0x11, x: 7.25, y: 4.2 },
  { id: "m", label: "M", matrixIndex: 0x5c, hidCode: 0x10, x: 8.25, y: 4.2 },
  { id: "comma", label: ",", matrixIndex: 0x5d, hidCode: 0x36, x: 9.25, y: 4.2 },
  { id: "dot", label: ".", matrixIndex: 0x5e, hidCode: 0x37, x: 10.25, y: 4.2 },
  { id: "slash", label: "/", matrixIndex: 0x5f, hidCode: 0x38, x: 11.25, y: 4.2 },
  { id: "rshift", label: "SHIFT", matrixIndex: 0x61, hidCode: 0x20, x: 12.25, y: 4.2, w: 1.75, isModifier: true },
  { id: "up", label: "▲", matrixIndex: 0x62, hidCode: 0x52, x: 14.35, y: 4.2 },
  { id: "end", label: "END", matrixIndex: 0x64, hidCode: 0x4d, x: 15.45, y: 4.2 },

  // Row 5: Bottom modifiers + Space + Alt/Fn/Menu + Exploded Arrows
  { id: "lctrl", label: "CTRL", matrixIndex: 0x69, hidCode: 0x01, x: 0, y: 5.2, w: 1.25, isModifier: true },
  { id: "lwin", label: "WIN", matrixIndex: 0x6a, hidCode: 0xe3, x: 1.25, y: 5.2, w: 1.25 },
  { id: "lalt", label: "ALT", matrixIndex: 0x6b, hidCode: 0x04, x: 2.5, y: 5.2, w: 1.25, isModifier: true },
  { id: "space", label: "SPACE", matrixIndex: 0x6f, hidCode: 0x2c, x: 3.75, y: 5.2, w: 6.25, isAccent: true },
  { id: "ralt", label: "ALT", matrixIndex: 0x73, hidCode: 0x40, x: 10.0, y: 5.2, w: 1.0, isModifier: true },
  { id: "fn", label: "FN", matrixIndex: 0x74, hidCode: 0x00, x: 11.0, y: 5.2, w: 1.0 },
  { id: "menu", label: "MENU", matrixIndex: 0x75, hidCode: 0x00, x: 12.0, y: 5.2, w: 1.0 },
  { id: "left", label: "◀", matrixIndex: 0x77, hidCode: 0x50, x: 13.35, y: 5.2 },
  { id: "down", label: "▼", matrixIndex: 0x78, hidCode: 0x51, x: 14.35, y: 5.2 },
  { id: "right", label: "▶", matrixIndex: 0x79, hidCode: 0x4f, x: 15.45, y: 5.2 },
];

export const ALL_KEYS: KeyDef[] = A75_PRO_KEYS.filter((k) => !k.isKnob);

export const WASD_IDS = ["w", "a", "s", "d"];
export const ZX_IDS = ["z", "x"];

export const RGB_EFFECTS = [
  { id: 0x00, name: "Выкл" },
  { id: 0x13, name: "Свой цвет (Per-Key)" },
  { id: 0x01, name: "Rotate Marquee" },
  { id: 0x02, name: "Статика (Always Light)" },
  { id: 0x03, name: "Спектр (Spectrum)" },
  { id: 0x04, name: "Дыхание (Breath)" },
  { id: 0x05, name: "По нажатию (Light by Press)" },
  { id: 0x06, name: "Звёзды (Stars)" },
  { id: 0x07, name: "Волна (Wave Spectrum)" },
  { id: 0x08, name: "Center Surfing" },
  { id: 0x09, name: "Surfing Down" },
  { id: 0x0a, name: "Рябь (Ripple)" },
  { id: 0x0b, name: "Glowing Fish" },
  { id: 0x0c, name: "Фонтан (Colorful Fountain)" },
  { id: 0x0d, name: "Трафик (Traffic)" },
  { id: 0x0e, name: "Змейка (Gluttonous Snake)" },
  { id: 0x0f, name: "Repeat Surfing" },
  { id: 0x10, name: "Surfing Cross" },
  { id: 0x11, name: "Лазер (Laser Key)" },
  { id: 0x12, name: "Random Fountain" },
];
