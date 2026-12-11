import { invoke } from "@tauri-apps/api/core";

export interface DeviceInfo {
  connected: boolean;
  vid: number;
  pid: number;
  productName: string;
  firmwareBytes: number[];
  turboMode: boolean;
}

export interface KeymapEntry {
  matrixIndex: number;
  keyType: number;
  modifier: number;
  keycode: number;
  extra1: number;
  extra2: number;
}

export interface WindowsThemeInfo {
  accentHex: string;
  isDark: boolean;
}

const isTauri = () => typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

export async function getWindowsTheme(): Promise<WindowsThemeInfo> {
  if (!isTauri()) {
    return { accentHex: "#6750a4", isDark: true };
  }
  return invoke<WindowsThemeInfo>("get_windows_theme");
}

export async function hidConnect(): Promise<DeviceInfo> {
  if (!isTauri()) {
    return {
      connected: true,
      vid: 0x352d,
      pid: 0x2383,
      productName: "DrunkDeer A75 Pro (Demo)",
      firmwareBytes: [0xa0, 0x02, 0x00, 0x01, 0x0b, 0x04],
      turboMode: false,
    };
  }
  return invoke<DeviceInfo>("hid_connect");
}

export async function hidDisconnect(): Promise<void> {
  if (!isTauri()) return;
  return invoke("hid_disconnect");
}

export async function hidSetActuation(values: number[]): Promise<void> {
  if (!isTauri()) return;
  return invoke("hid_set_actuation", { values });
}

export async function hidSetRtPress(values: number[]): Promise<void> {
  if (!isTauri()) return;
  return invoke("hid_set_rt_press", { values });
}

export async function hidSetRtRelease(values: number[]): Promise<void> {
  if (!isTauri()) return;
  return invoke("hid_set_rt_release", { values });
}

export interface KeyRgb {
  matrixIndex: number;
  r: number;
  g: number;
  b: number;
}

export async function hidSetGlobalMode(
  turbo: boolean,
  ledOn: boolean,
  flag10 = 0
): Promise<void> {
  if (!isTauri()) return;
  return invoke("hid_set_global_mode", { turbo, ledOn, flag10 });
}

export async function hidSetRgb(
  effect: number,
  speed: number,
  brightness: number
): Promise<void> {
  if (!isTauri()) return;
  return invoke("hid_set_rgb", { effect, speed, brightness });
}

export async function hidSetRgbPerKey(
  speed: number,
  brightness: number,
  keys: KeyRgb[]
): Promise<void> {
  if (!isTauri()) return;
  return invoke("hid_set_rgb_per_key", { speed, brightness, keys });
}

export async function hidWriteKeymap(layer: number, entries: KeymapEntry[]): Promise<void> {
  if (!isTauri()) return;
  return invoke("hid_write_keymap", { layer, entries });
}

export async function hidPollDepths(): Promise<number[]> {
  if (!isTauri()) return new Array(126).fill(0);
  return invoke<number[]>("hid_poll_depths");
}

export async function hidStopDepths(): Promise<void> {
  if (!isTauri()) return;
  return invoke("hid_stop_depths");
}

export async function hidSendRaw(payload: number[]): Promise<number[]> {
  if (!isTauri()) return [];
  return invoke<number[]>("hid_send_raw", { payload });
}
