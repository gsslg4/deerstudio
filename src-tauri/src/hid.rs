use std::sync::Mutex;

use hidapi::{HidApi, HidDevice};

use crate::protocol::{
    build_packet, cmd_commit, cmd_global_mode, cmd_keymap_chunk, cmd_live_depth, cmd_matrix_write,
    cmd_rgb_effect, cmd_rgb_per_key_chunk, cmd_status, DeviceInfo, KeyRgb, KeymapEntry,
    DRUNKDEER_VID, MATRIX_LEN, PAYLOAD_LEN,
};

pub struct HidState {
    pub device: Mutex<Option<HidDevice>>,
    pub info: Mutex<Option<DeviceInfo>>,
}

impl HidState {
    pub fn new() -> Self {
        Self {
            device: Mutex::new(None),
            info: Mutex::new(None),
        }
    }
}

fn read_response(dev: &HidDevice, timeout_ms: i32) -> Result<Vec<u8>, String> {
    let mut buf = [0u8; 64];
    let n = dev
        .read_timeout(&mut buf, timeout_ms)
        .map_err(|e| format!("HID read error: {e}"))?;
    if n == 0 {
        return Err("HID read timeout".into());
    }
    if buf[0] == 0x04 && n > 1 {
        Ok(buf[1..n].to_vec())
    } else {
        Ok(buf[..n].to_vec())
    }
}

fn drain_input(dev: &HidDevice) {
    let mut buf = [0u8; 64];
    while let Ok(n) = dev.read_timeout(&mut buf, 0) {
        if n == 0 {
            break;
        }
    }
}

fn send_and_read(dev: &HidDevice, packet: &[u8; 64]) -> Result<Vec<u8>, String> {
    drain_input(dev);
    dev.write(packet)
        .map_err(|e| format!("HID write error: {e}"))?;
    for _ in 0..5 {
        let resp = read_response(dev, 300)?;
        if resp.first().copied() != Some(0xb7) {
            return Ok(resp);
        }
    }
    Err("HID read timeout waiting for command response".into())
}

pub fn connect_device(state: &HidState) -> Result<DeviceInfo, String> {
    let api = HidApi::new().map_err(|e| format!("HidApi init error: {e}"))?;

    // Prefer vendor-defined usage page 0xff00 on DrunkDeer VID 0x352d
    let target = api
        .device_list()
        .find(|d| d.vendor_id() == DRUNKDEER_VID && d.usage_page() == 0xff00)
        .or_else(|| api.device_list().find(|d| d.vendor_id() == DRUNKDEER_VID))
        .ok_or_else(|| "DrunkDeer A75 Pro не найдена (проверьте USB-подключение)".to_string())?;

    let vid = target.vendor_id();
    let pid = target.product_id();
    let product_name = target
        .product_string()
        .unwrap_or("DrunkDeer A75 Pro")
        .to_string();

    let dev = target
        .open_device(&api)
        .map_err(|e| format!("Не удалось открыть HID-устройство: {e}"))?;

    let resp = send_and_read(&dev, &cmd_status()).unwrap_or_default();
    let turbo_mode = resp.get(15).copied().unwrap_or(0) == 1;

    let info = DeviceInfo {
        connected: true,
        vid,
        pid,
        product_name,
        firmware_bytes: resp.into_iter().take(20).collect(),
        turbo_mode,
    };

    *state.device.lock().map_err(|e| e.to_string())? = Some(dev);
    *state.info.lock().map_err(|e| e.to_string())? = Some(info.clone());

    Ok(info)
}

pub fn disconnect_device(state: &HidState) -> Result<(), String> {
    *state.device.lock().map_err(|e| e.to_string())? = None;
    *state.info.lock().map_err(|e| e.to_string())? = None;
    Ok(())
}

pub fn write_matrix_setting(
    state: &HidState,
    subcmd: u8,
    values: Vec<u8>,
) -> Result<(), String> {
    let guard = state.device.lock().map_err(|e| e.to_string())?;
    let dev = guard
        .as_ref()
        .ok_or_else(|| "Клавиатура не подключена".to_string())?;

    let mut padded = vec![0u8; MATRIX_LEN];
    let copy_len = values.len().min(MATRIX_LEN);
    padded[..copy_len].copy_from_slice(&values[..copy_len]);

    let p0 = cmd_matrix_write(subcmd, 0, &padded[0..59]);
    let p1 = cmd_matrix_write(subcmd, 1, &padded[59..118]);
    let p2 = cmd_matrix_write(subcmd, 2, &padded[118..126]);

    send_and_read(dev, &p0)?;
    send_and_read(dev, &p1)?;
    send_and_read(dev, &p2)?;

    Ok(())
}

pub fn set_global_mode(
    state: &HidState,
    turbo: bool,
    led_on: bool,
    flag10: u8,
) -> Result<(), String> {
    let guard = state.device.lock().map_err(|e| e.to_string())?;
    let dev = guard
        .as_ref()
        .ok_or_else(|| "Клавиатура не подключена".to_string())?;
    send_and_read(dev, &cmd_global_mode(turbo, led_on, flag10))?;
    Ok(())
}

pub fn set_rgb_effect(
    state: &HidState,
    effect: u8,
    speed: u8,
    brightness: u8,
) -> Result<(), String> {
    let guard = state.device.lock().map_err(|e| e.to_string())?;
    let dev = guard
        .as_ref()
        .ok_or_else(|| "Клавиатура не подключена".to_string())?;
    send_and_read(dev, &cmd_rgb_effect(effect, speed, brightness))?;
    Ok(())
}

pub fn set_rgb_per_key(
    state: &HidState,
    speed: u8,
    brightness: u8,
    keys: Vec<KeyRgb>,
) -> Result<(), String> {
    let guard = state.device.lock().map_err(|e| e.to_string())?;
    let dev = guard
        .as_ref()
        .ok_or_else(|| "Клавиатура не подключена".to_string())?;
    for chunk in keys.chunks(13) {
        let pkt = cmd_rgb_per_key_chunk(speed, brightness, chunk);
        send_and_read(dev, &pkt)?;
    }
    Ok(())
}

pub fn write_keymap_layer(
    state: &HidState,
    layer: u8,
    entries: Vec<KeymapEntry>,
) -> Result<(), String> {
    let guard = state.device.lock().map_err(|e| e.to_string())?;
    let dev = guard
        .as_ref()
        .ok_or_else(|| "Клавиатура не подключена".to_string())?;

    for (idx, chunk_entries) in entries.chunks(9).enumerate() {
        let pkt = cmd_keymap_chunk((idx + 1) as u8, layer, chunk_entries);
        send_and_read(dev, &pkt)?;
    }
    send_and_read(dev, &cmd_commit())?;
    Ok(())
}

pub fn poll_live_depths(state: &HidState) -> Result<Vec<u8>, String> {
    let guard = state.device.lock().map_err(|e| e.to_string())?;
    let dev = guard
        .as_ref()
        .ok_or_else(|| "Клавиатура не подключена".to_string())?;

    drain_input(dev);
    dev.write(&cmd_live_depth(true))
        .map_err(|e| format!("HID write error: {e}"))?;

    let mut depths = vec![0u8; MATRIX_LEN];
    let mut seen_mask: u8 = 0;

    for _ in 0..8 {
        let Ok(resp) = read_response(dev, 60) else {
            break;
        };
        if resp.len() >= 4 && resp[0] == 0xb7 {
            let p = resp[3];
            if p < 3 {
                seen_mask |= 1 << p;
                let offset = (p as usize) * 59;
                let avail = resp.len().saturating_sub(4);
                let max_copy = (MATRIX_LEN - offset).min(avail);
                depths[offset..offset + max_copy].copy_from_slice(&resp[4..4 + max_copy]);
                if seen_mask == 0b111 {
                    return Ok(depths);
                }
            }
        }
    }

    Err("Incomplete b7 frame".into())
}

pub fn stop_live_depths(state: &HidState) -> Result<(), String> {
    let guard = state.device.lock().map_err(|e| e.to_string())?;
    if let Some(dev) = guard.as_ref() {
        let _ = dev.write(&cmd_live_depth(false));
        drain_input(dev);
    }
    Ok(())
}

pub fn send_raw_report(state: &HidState, payload: Vec<u8>) -> Result<Vec<u8>, String> {
    let guard = state.device.lock().map_err(|e| e.to_string())?;
    let dev = guard
        .as_ref()
        .ok_or_else(|| "Клавиатура не подключена".to_string())?;
    if payload.len() > PAYLOAD_LEN {
        return Err(format!("Payload too long: {} > {}", payload.len(), PAYLOAD_LEN));
    }
    let pkt = build_packet(&payload);
    send_and_read(dev, &pkt)
}
