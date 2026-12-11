# DeerStudio

Lightweight desktop configurator for **DrunkDeer A75 Pro** (`VID 0x352d`, `PID 0x2383`), built with **Tauri v2 + Rust (`hidapi`) + React + TypeScript** and styled after **Material Design 3 Expressive (Android 16 / Pixel)**.

## Features

- **Native & Lightweight:** ~9 MB portable `.exe`, no Electron, fast startup, Windows System Tray support.
- **Material Design 3 Expressive UI:** Dynamic color palette synced directly from your Windows accent color and system Dark/Light theme, authentic M3E sliders/switches/connected groups, and spring-bounce animations.
- **Switches & Performance:**
  - Exact DrunkDeer A75 Pro 82-key ANSI + Knob layout
  - Per-key & multi-select (`Ctrl+click`, plus `Z + X`, `WASD`, `All` presets)
  - Actuation Point (`0.20–2.55 mm`)
  - Rapid Trigger Press & Release (`Off`, `0.05–2.00 mm` in clean `0.05 mm` steps)
  - Turbo Mode toggle
  - Real-time Switch Depth Live Test with automatic sensor baseline calibration
- **RGB Lighting:**
  - All 20 native firmware lighting modes (`0x00`, `0x01–0x12`, `0x13` Custom Per-Key)
  - Brightness (`0–9`), Speed (`1–9`), and Per-Key custom RGB coloring

## Development

Prerequisites: Node.js + pnpm, Rust (`rustup`), and MSVC C++ Build Tools (Windows).

```powershell
pnpm install
pnpm tauri dev
```

Build standalone portable executable (`src-tauri/target/release/deer-studio.exe`):

```powershell
pnpm tauri build --no-bundle
```
