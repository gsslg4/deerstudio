# deerstudio

lightweight desktop configurator for **drunkdeer a75 pro** (`vid 0x352d`, `pid 0x2383`), built with **tauri v2 + rust (`hidapi`) + react + typescript** and styled after **material design 3 expressive (android 16 / pixel)**.

## features

- **native & lightweight:** ~9 mb portable `.exe`, zero electron, fast startup, windows system tray support & auto-connect on launch.
- **material design 3 expressive ui:** dynamic color palette synced directly from your windows accent color and system dark/light theme, authentic m3e sliders/switches/connected groups, and spring-bounce animations.
- **switches & performance:**
  - exact drunkdeer a75 pro 82-key ansi + knob layout
  - per-key & multi-select (`ctrl+click`, plus `z + x`, `wasd`, `all` presets)
  - actuation point (`0.20–2.55 mm`)
  - rapid trigger press & release (`off`, `0.05–2.00 mm` in clean `0.05 mm` steps)
  - turbo mode toggle
  - real-time switch depth live test with automatic sensor baseline calibration
- **rgb lighting:**
  - all 20 native firmware lighting modes (`0x00`, `0x01–0x12`, `0x13` custom per-key)
  - brightness (`0–9`), speed (`1–9`), and per-key custom rgb coloring

## download

grab the latest portable `deer-studio.exe` from [releases](https://github.com/gsslg4/DrunkDeerA75Pro-MD3E/releases) — no installation required.

## development

prerequisites: node.js + pnpm, rust (`rustup`), and msvc c++ build tools (windows).

```powershell
pnpm install
pnpm tauri dev
```

build standalone portable executable (`src-tauri/target/release/deer-studio.exe`):

```powershell
pnpm tauri build --no-bundle
```
