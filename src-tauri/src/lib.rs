mod hid;
mod protocol;

use hid::HidState;
use protocol::{DeviceInfo, KeyRgb, KeymapEntry};
use serde::Serialize;
use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    Manager, State, WindowEvent,
};

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct WindowsThemeInfo {
    accent_hex: String,
    is_dark: bool,
}

#[tauri::command]
fn get_windows_theme() -> WindowsThemeInfo {
    #[cfg(windows)]
    {
        use winreg::enums::HKEY_CURRENT_USER;
        use winreg::RegKey;

        let hkcu = RegKey::predef(HKEY_CURRENT_USER);
        let mut accent_hex = "#6750a4".to_string();
        if let Ok(dwm) = hkcu.open_subkey("Software\\Microsoft\\Windows\\DWM") {
            if let Ok(abgr) = dwm.get_value::<u32, _>("AccentColor") {
                let r = abgr & 0xff;
                let g = (abgr >> 8) & 0xff;
                let b = (abgr >> 16) & 0xff;
                accent_hex = format!("#{r:02x}{g:02x}{b:02x}");
            } else if let Ok(argb) = dwm.get_value::<u32, _>("ColorizationColor") {
                let r = (argb >> 16) & 0xff;
                let g = (argb >> 8) & 0xff;
                let b = argb & 0xff;
                accent_hex = format!("#{r:02x}{g:02x}{b:02x}");
            }
        }

        let mut is_dark = true;
        if let Ok(pers) = hkcu.open_subkey(
            "Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize",
        ) {
            if let Ok(light) = pers.get_value::<u32, _>("AppsUseLightTheme") {
                is_dark = light == 0;
            }
        }

        return WindowsThemeInfo {
            accent_hex,
            is_dark,
        };
    }

    #[cfg(not(windows))]
    WindowsThemeInfo {
        accent_hex: "#6750a4".to_string(),
        is_dark: true,
    }
}

#[tauri::command]
fn hid_connect(state: State<'_, HidState>) -> Result<DeviceInfo, String> {
    hid::connect_device(&state)
}

#[tauri::command]
fn hid_disconnect(state: State<'_, HidState>) -> Result<(), String> {
    hid::disconnect_device(&state)
}

#[tauri::command]
fn hid_status(state: State<'_, HidState>) -> Result<Option<DeviceInfo>, String> {
    let guard = state.info.lock().map_err(|e| e.to_string())?;
    Ok(guard.clone())
}

#[tauri::command]
fn hid_set_actuation(state: State<'_, HidState>, values: Vec<u8>) -> Result<(), String> {
    hid::write_matrix_setting(&state, 0x01, values)
}

#[tauri::command]
fn hid_set_rt_press(state: State<'_, HidState>, values: Vec<u8>) -> Result<(), String> {
    hid::write_matrix_setting(&state, 0x04, values)
}

#[tauri::command]
fn hid_set_rt_release(state: State<'_, HidState>, values: Vec<u8>) -> Result<(), String> {
    hid::write_matrix_setting(&state, 0x05, values)
}

#[tauri::command]
fn hid_set_global_mode(
    state: State<'_, HidState>,
    turbo: bool,
    led_on: bool,
    flag10: u8,
) -> Result<(), String> {
    hid::set_global_mode(&state, turbo, led_on, flag10)
}

#[tauri::command]
fn hid_set_rgb(
    state: State<'_, HidState>,
    effect: u8,
    speed: u8,
    brightness: u8,
) -> Result<(), String> {
    hid::set_rgb_effect(&state, effect, speed, brightness)
}

#[tauri::command]
fn hid_set_rgb_per_key(
    state: State<'_, HidState>,
    speed: u8,
    brightness: u8,
    keys: Vec<KeyRgb>,
) -> Result<(), String> {
    hid::set_rgb_per_key(&state, speed, brightness, keys)
}

#[tauri::command]
fn hid_write_keymap(
    state: State<'_, HidState>,
    layer: u8,
    entries: Vec<KeymapEntry>,
) -> Result<(), String> {
    hid::write_keymap_layer(&state, layer, entries)
}

#[tauri::command]
fn hid_poll_depths(state: State<'_, HidState>) -> Result<Vec<u8>, String> {
    hid::poll_live_depths(&state)
}

#[tauri::command]
fn hid_stop_depths(state: State<'_, HidState>) -> Result<(), String> {
    hid::stop_live_depths(&state)
}

#[tauri::command]
fn hid_send_raw(state: State<'_, HidState>, payload: Vec<u8>) -> Result<Vec<u8>, String> {
    hid::send_raw_report(&state, payload)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(HidState::new())
        .setup(|app| {
            let show_item = MenuItem::with_id(app, "show", "Открыть DeerStudio", true, None::<&str>)?;
            let quit_item = MenuItem::with_id(app, "quit", "Выход", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show_item, &quit_item])?;

            let mut tray_builder = TrayIconBuilder::new()
                .menu(&menu)
                .tooltip("DeerStudio — DrunkDeer A75 Pro")
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "show" => {
                        if let Some(w) = app.get_webview_window("main") {
                            let _ = w.show();
                            let _ = w.set_focus();
                        }
                    }
                    "quit" => {
                        app.exit(0);
                    }
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        let app = tray.app_handle();
                        if let Some(w) = app.get_webview_window("main") {
                            let _ = w.show();
                            let _ = w.set_focus();
                        }
                    }
                });

            if let Some(icon) = app.default_window_icon() {
                tray_builder = tray_builder.icon(icon.clone());
            }
            let _ = tray_builder.build(app);

            Ok(())
        })
        .on_window_event(|window, event| {
            if let WindowEvent::CloseRequested { api, .. } = event {
                let _ = window.hide();
                api.prevent_close();
            }
        })
        .invoke_handler(tauri::generate_handler![
            hid_connect,
            hid_disconnect,
            hid_status,
            hid_set_actuation,
            hid_set_rt_press,
            hid_set_rt_release,
            hid_set_global_mode,
            hid_set_rgb,
            hid_set_rgb_per_key,
            hid_write_keymap,
            hid_poll_depths,
            hid_stop_depths,
            hid_send_raw,
            get_windows_theme,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
