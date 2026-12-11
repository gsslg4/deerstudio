use serde::{Deserialize, Serialize};

pub const DRUNKDEER_VID: u16 = 0x352d;
pub const REPORT_ID: u8 = 0x04;
pub const PAYLOAD_LEN: usize = 63;
pub const MATRIX_LEN: usize = 126; // 59 + 59 + 8

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DeviceInfo {
    pub connected: bool,
    pub vid: u16,
    pub pid: u16,
    pub product_name: String,
    pub firmware_bytes: Vec<u8>,
    pub turbo_mode: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct KeymapEntry {
    pub matrix_index: u8,
    pub key_type: u8,
    pub modifier: u8,
    pub keycode: u8,
    pub extra1: u8,
    pub extra2: u8,
}

pub fn build_packet(data: &[u8]) -> [u8; 64] {
    let mut buf = [0u8; 64];
    buf[0] = REPORT_ID;
    let copy_len = data.len().min(PAYLOAD_LEN);
    buf[1..1 + copy_len].copy_from_slice(&data[..copy_len]);
    buf
}

/// Build `a0 02 00` status / handshake packet
pub fn cmd_status() -> [u8; 64] {
    build_packet(&[0xa0, 0x02, 0x00])
}

/// Build `b6 <subcmd> 00 <page>` packet for Actuation (0x01), RT Press (0x04), RT Release (0x05)
pub fn cmd_matrix_write(subcmd: u8, page: u8, values: &[u8]) -> [u8; 64] {
    let mut payload = [0u8; PAYLOAD_LEN];
    payload[0] = 0xb6;
    payload[1] = subcmd;
    payload[2] = 0x00;
    payload[3] = page;
    let count = if page < 2 { 59 } else { 8 };
    let copy_len = values.len().min(count);
    payload[4..4 + copy_len].copy_from_slice(&values[..copy_len]);
    build_packet(&payload)
}

/// Build `b6 03 <01|00> 00` for live key depth polling
pub fn cmd_live_depth(enable: bool) -> [u8; 64] {
    build_packet(&[0xb6, 0x03, if enable { 0x01 } else { 0x00 }, 0x00])
}

/// Build `b5 00 1e 01 00 00 01 <turbo> <led_on> 00 <flag10>` global mode packet
/// Confirmed from A75 Pro dump: byte 7 = Turbo Mode (0=Off, 1=On), byte 8 = LED enable (1)
pub fn cmd_global_mode(turbo: bool, led_on: bool, flag10: u8) -> [u8; 64] {
    build_packet(&[
        0xb5,
        0x00,
        0x1e,
        0x01,
        0x00,
        0x00,
        0x01,
        if turbo { 0x01 } else { 0x00 },
        if led_on { 0x01 } else { 0x00 },
        0x00,
        flag10,
        0x00,
    ])
}

/// Build `ae 01 00 00 <effect> <speed> <brightness>` RGB effect packet
pub fn cmd_rgb_effect(effect: u8, speed: u8, brightness: u8) -> [u8; 64] {
    build_packet(&[0xae, 0x01, 0x00, 0x00, effect, speed, brightness])
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct KeyRgb {
    pub matrix_index: u8,
    pub r: u8,
    pub g: u8,
    pub b: u8,
}

/// Build `ae 01 00 00 13 <speed> <brightness> ff [idx|0x80, R, G, B]... ff` per-key RGB packet
/// Up to 13 keys per 63-byte payload (8 header + 13*4 = 60 + 1 trailer 0xff = 61 bytes)
pub fn cmd_rgb_per_key_chunk(speed: u8, brightness: u8, keys: &[KeyRgb]) -> [u8; 64] {
    let mut payload = [0u8; PAYLOAD_LEN];
    payload[0] = 0xae;
    payload[1] = 0x01;
    payload[2] = 0x00;
    payload[3] = 0x00;
    payload[4] = 0x13;
    payload[5] = speed;
    payload[6] = brightness;
    payload[7] = 0xff;

    let mut pos = 8;
    for k in keys.iter().take(13) {
        payload[pos] = k.matrix_index | 0x80;
        payload[pos + 1] = k.r;
        payload[pos + 2] = k.g;
        payload[pos + 3] = k.b;
        pos += 4;
    }
    if pos < PAYLOAD_LEN {
        payload[pos] = 0xff;
    }

    build_packet(&payload)
}

/// Build `a0 02 04 <chunk 1..14> 0e <layer 1..3> <entries...> a5 00 00`
pub fn cmd_keymap_chunk(chunk: u8, layer: u8, entries: &[KeymapEntry]) -> [u8; 64] {
    let mut payload = [0u8; PAYLOAD_LEN];
    payload[0] = 0xa0;
    payload[1] = 0x02;
    payload[2] = 0x04;
    payload[3] = chunk;
    payload[4] = 0x0e;
    payload[5] = layer;

    for (i, entry) in entries.iter().take(9).enumerate() {
        let off = 6 + i * 6;
        payload[off] = entry.matrix_index;
        payload[off + 1] = entry.key_type;
        payload[off + 2] = entry.modifier;
        payload[off + 3] = entry.keycode;
        payload[off + 4] = entry.extra1;
        payload[off + 5] = entry.extra2;
    }

    payload[60] = 0xa5;
    payload[61] = 0x00;
    payload[62] = 0x00;
    build_packet(&payload)
}

/// Build `aa 00 01` commit packet
pub fn cmd_commit() -> [u8; 64] {
    build_packet(&[0xaa, 0x00, 0x01])
}
