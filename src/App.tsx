import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Keyboard,
  Moon,
  Palette,
  Plug,
  Sparkles,
  Sun,
  Zap,
} from "lucide-react";
import { KeyboardView } from "./components/KeyboardView";
import {
  M3ConnectedGroup,
  M3CookieBadge,
  M3Slider,
  M3Switch,
} from "./components/M3Controls";
import { ALL_KEYS, KeyDef, RGB_EFFECTS, WASD_IDS, ZX_IDS } from "./data/a75pro-layout";
import { applyM3DynamicTheme } from "./lib/m3-dynamic-color";
import {
  DeviceInfo,
  KeyRgb,
  getWindowsTheme,
  hidConnect,
  hidDisconnect,
  hidPollDepths,
  hidSetActuation,
  hidSetGlobalMode,
  hidSetRgb,
  hidSetRgbPerKey,
  hidSetRtPress,
  hidSetRtRelease,
  hidStopDepths,
} from "./lib/tauri-hid";

type TabId = "switches" | "rgb";
type ThemeMode = "dark" | "light";

const MATRIX_LEN = 126;

const TAB_TITLES: Record<TabId, { title: string; sub: string }> = {
  switches: {
    title: "Свитчи и отклик",
    sub: "Точка срабатывания, Rapid Trigger и тест хода магнитных свитчей",
  },
  rgb: {
    title: "Подсветка RGB",
    sub: "Все 20 эффектов DrunkDeer A75 Pro и поклавишная покраска",
  },
};

export function App() {
  const [tab, setTab] = useState<TabId>("switches");
  const [winAccent, setWinAccent] = useState<string>("#6750a4");
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [device, setDevice] = useState<DeviceInfo | null>(null);
  const [statusMsg, setStatusMsg] = useState<string>("Поиск A75 Pro...");

  // 126-byte matrix states (unit = 0.01mm; RT 0 = Off)
  const [actuation, setActuation] = useState<number[]>(() => new Array(MATRIX_LEN).fill(200));
  const [rtPress, setRtPress] = useState<number[]>(() => new Array(MATRIX_LEN).fill(0));
  const [rtRelease, setRtRelease] = useState<number[]>(() => new Array(MATRIX_LEN).fill(0));
  const [liveDepths, setLiveDepths] = useState<number[]>(() => new Array(MATRIX_LEN).fill(0));

  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set(ZX_IDS));
  const [selectionPreset, setSelectionPreset] = useState<string>("zx");
  const [turboMode, setTurboMode] = useState(false);
  const [liveTest, setLiveTest] = useState(false);

  // RGB state (0x13 = Custom Per-Key)
  const [rgbEffect, setRgbEffect] = useState(0x13);
  const [rgbBrightness, setRgbBrightness] = useState(9);
  const [rgbSpeed, setRgbSpeed] = useState(6);
  const [rgbColor, setRgbColor] = useState("#ff0000");
  const [keyColors, setKeyColors] = useState<Record<number, string>>(() => {
    const map: Record<number, string> = {};
    ALL_KEYS.forEach((k) => {
      map[k.matrixIndex] = "#ffffff";
    });
    return map;
  });

  // Sync Windows accent color & theme + Auto-connect on startup
  useEffect(() => {
    getWindowsTheme()
      .then((info) => {
        setWinAccent(info.accentHex);
        setTheme(info.isDark ? "dark" : "light");
      })
      .catch(() => {});

    hidConnect()
      .then((info) => {
        setDevice(info);
        setTurboMode(info.turboMode);
        setStatusMsg(info.productName);
      })
      .catch(() => {
        setStatusMsg("Не подключена");
      });
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    applyM3DynamicTheme(winAccent, theme);
  }, [winAccent, theme]);

  // Sequential live depth polling loop with baseline calibration
  useEffect(() => {
    if (!liveTest || !device?.connected) {
      hidStopDepths().catch(() => {});
      setLiveDepths(new Array(MATRIX_LEN).fill(0));
      return;
    }

    let cancelled = false;
    let baseline: number[] | null = null;
    const loopPoll = async () => {
      while (!cancelled) {
        try {
          const raw = await hidPollDepths();
          if (cancelled) break;
          if (!baseline) {
            baseline = raw;
          }
          const calibrated = raw.map((v, i) => {
            const delta = v - (baseline![i] ?? 0);
            return delta > 2 ? delta : 0;
          });
          setLiveDepths(calibrated);
        } catch {
          // ignore incomplete frames and keep previous valid state
        }
        await new Promise((r) => setTimeout(r, 20));
      }
    };
    loopPoll();

    return () => {
      cancelled = true;
      hidStopDepths().catch(() => {});
    };
  }, [liveTest, device]);

  const selectedKeys = useMemo(
    () => ALL_KEYS.filter((k) => selectedIds.has(k.id)),
    [selectedIds]
  );

  const primaryKey = selectedKeys[0] ?? ALL_KEYS[0];
  const currentActVal = actuation[primaryKey.matrixIndex] ?? 200;
  const currentRtPressVal = rtPress[primaryKey.matrixIndex] ?? 0;
  const currentRtRelVal = rtRelease[primaryKey.matrixIndex] ?? 0;

  const handleSelectKey = (key: KeyDef, multi: boolean) => {
    if (key.isKnob) {
      setStatusMsg("Энкодер: громкость / Mute");
      return;
    }
    setSelectionPreset("custom");
    setSelectedIds((prev) => {
      const next = new Set(multi ? prev : []);
      if (multi && next.has(key.id)) {
        next.delete(key.id);
      } else {
        next.add(key.id);
      }
      if (next.size === 0) next.add(key.id);
      return next;
    });
  };

  const handleSelectPreset = (preset: string) => {
    setSelectionPreset(preset);
    if (preset === "zx") {
      setSelectedIds(new Set(ZX_IDS));
    } else if (preset === "wasd") {
      setSelectedIds(new Set(WASD_IDS));
    } else if (preset === "all") {
      setSelectedIds(new Set(ALL_KEYS.map((k) => k.id)));
    }
  };

  const handleToggleConnect = async () => {
    if (device?.connected) {
      setLiveTest(false);
      await hidDisconnect();
      setDevice(null);
      setStatusMsg("Не подключена");
      return;
    }
    try {
      const info = await hidConnect();
      setDevice(info);
      setTurboMode(info.turboMode);
      setStatusMsg(info.productName);
    } catch (err) {
      setStatusMsg(String(err));
    }
  };

  const applyActuation = async (val: number) => {
    const next = [...actuation];
    selectedKeys.forEach((k) => {
      next[k.matrixIndex] = val;
    });
    setActuation(next);
    if (device?.connected) {
      await hidSetActuation(next).catch((e) => setStatusMsg(String(e)));
    }
  };

  const applyRtPress = async (val: number) => {
    const next = [...rtPress];
    selectedKeys.forEach((k) => {
      next[k.matrixIndex] = val;
    });
    setRtPress(next);
    if (device?.connected) {
      await hidSetRtPress(next).catch((e) => setStatusMsg(String(e)));
    }
  };

  const applyRtRelease = async (val: number) => {
    const next = [...rtRelease];
    selectedKeys.forEach((k) => {
      next[k.matrixIndex] = val;
    });
    setRtRelease(next);
    if (device?.connected) {
      await hidSetRtRelease(next).catch((e) => setStatusMsg(String(e)));
    }
  };

  const handleToggleTurbo = async () => {
    const next = !turboMode;
    setTurboMode(next);
    if (device?.connected) {
      await hidSetGlobalMode(next, true, 0).catch((e) => setStatusMsg(String(e)));
    }
  };

  const parseHexRgb = (hex: string): [number, number, number] => {
    const clean = hex.replace("#", "");
    return [
      parseInt(clean.slice(0, 2), 16) || 0,
      parseInt(clean.slice(2, 4), 16) || 0,
      parseInt(clean.slice(4, 6), 16) || 0,
    ];
  };

  const pushPerKeyColors = async (
    colorsMap: Record<number, string>,
    spd = rgbSpeed,
    brt = rgbBrightness
  ) => {
    if (!device?.connected) return;
    const payload: KeyRgb[] = ALL_KEYS.map((k) => {
      const [r, g, b] = parseHexRgb(colorsMap[k.matrixIndex] ?? rgbColor);
      return { matrixIndex: k.matrixIndex, r, g, b };
    });
    await hidSetRgbPerKey(spd, brt, payload).catch((e) => setStatusMsg(String(e)));
  };

  const applyRgb = async (eff = rgbEffect, spd = rgbSpeed, brt = rgbBrightness) => {
    if (!device?.connected) return;
    if (eff === 0x13) {
      await pushPerKeyColors(keyColors, spd, brt);
    } else {
      await hidSetRgb(eff, spd, brt).catch((e) => setStatusMsg(String(e)));
    }
  };

  const applyColorToKeys = async (hex: string, allKeys: boolean) => {
    setRgbColor(hex);
    setRgbEffect(0x13);
    const next = { ...keyColors };
    const targets = allKeys ? ALL_KEYS : selectedKeys;
    targets.forEach((k) => {
      next[k.matrixIndex] = hex;
    });
    setKeyColors(next);
    await pushPerKeyColors(next, rgbSpeed, rgbBrightness);
  };

  return (
    <div className="app-shell">
      {/* Android 16 / MD3E Navigation Rail */}
      <aside className="nav-rail">
        <M3CookieBadge>D</M3CookieBadge>

        <button
          type="button"
          className={`rail-fab ${device?.connected ? "connected" : ""}`}
          title={device?.connected ? "Отключить A75 Pro" : "Подключить A75 Pro"}
          onClick={handleToggleConnect}
        >
          <Plug size={22} />
        </button>

        <nav className="nav-items">
          <button
            type="button"
            className={`nav-item ${tab === "switches" ? "active" : ""}`}
            onClick={() => setTab("switches")}
          >
            <div className="nav-pill">
              <Zap size={20} />
            </div>
            <span>Свитчи</span>
          </button>

          <button
            type="button"
            className={`nav-item ${tab === "rgb" ? "active" : ""}`}
            onClick={() => setTab("rgb")}
          >
            <div className="nav-pill">
              <Palette size={20} />
            </div>
            <span>Свет</span>
          </button>
        </nav>
      </aside>

      {/* Main Fluid Column */}
      <div className="main-column">
        <header className="top-bar">
          <div className="page-heading">
            <div className="display-title">{TAB_TITLES[tab].title}</div>
            <div className="display-sub">{TAB_TITLES[tab].sub}</div>
          </div>

          <div className="top-toolbar">
            <button
              type="button"
              className="icon-tonal-btn"
              title={`Акцент Windows (${winAccent.toUpperCase()}) • Переключить тему`}
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <button
              type="button"
              className={`status-chip ${device?.connected ? "connected" : ""}`}
              onClick={handleToggleConnect}
            >
              <span className="status-dot" />
              <span>{statusMsg}</span>
            </button>
          </div>
        </header>

        <main className="workspace">
          <KeyboardView
            selectedIds={selectedIds}
            actuation={actuation}
            rtPress={rtPress}
            liveDepths={liveDepths}
            onSelectKey={handleSelectKey}
          />

          {tab === "switches" && (
            <div className="tab-panel" key="switches">
              {/* Android 16 Quick Settings Strip */}
              <div className="qs-strip">
                <div className="qs-tile">
                  <div className="qs-tile-left">
                    <div className="qs-icon-circle">
                      <Keyboard size={20} />
                    </div>
                    <div>
                      <div className="m3-title-md">
                        Выбрано: {selectedKeys.length} (
                        {selectedKeys
                          .slice(0, 4)
                          .map((k) => k.label)
                          .join(", ")}
                        {selectedKeys.length > 4 ? "…" : ""})
                      </div>
                      <div className="m3-body-sm">Ctrl+клик — мультивыбор клавиш</div>
                    </div>
                  </div>

                  <M3ConnectedGroup
                    value={selectionPreset}
                    onChange={handleSelectPreset}
                    options={[
                      { value: "zx", label: "Z + X" },
                      { value: "wasd", label: "WASD" },
                      { value: "all", label: "Все" },
                    ]}
                  />
                </div>

                <div className={`qs-tile ${turboMode ? "active-primary" : ""}`}>
                  <div className="qs-tile-left">
                    <div className="qs-icon-circle">
                      <Sparkles size={20} />
                    </div>
                    <div>
                      <div className="m3-title-md">Turbo Mode</div>
                      <div className="m3-body-sm">{turboMode ? "Включён" : "Выключен"}</div>
                    </div>
                  </div>
                  <M3Switch
                    checked={turboMode}
                    onChange={handleToggleTurbo}
                    ariaLabel="Turbo Mode"
                  />
                </div>

                <div className={`qs-tile ${liveTest ? "active-tertiary" : ""}`}>
                  <div className="qs-tile-left">
                    <div className="qs-icon-circle">
                      <Activity size={20} />
                    </div>
                    <div>
                      <div className="m3-title-md">Live-тест хода</div>
                      <div className="m3-body-sm">{liveTest ? "Активен" : "Остановлен"}</div>
                    </div>
                  </div>
                  <M3Switch
                    checked={liveTest}
                    onChange={() => setLiveTest((v) => !v)}
                    ariaLabel="Live-тест хода"
                  />
                </div>
              </div>

              {/* Expressive M3 Sliders Grid */}
              <div className="sliders-grid">
                <M3Slider
                  label="Actuation Point"
                  subtitle="Точка срабатывания свитча"
                  min={20}
                  max={255}
                  step={5}
                  value={currentActVal}
                  displayValue={(currentActVal / 100).toFixed(2)}
                  unit="мм"
                  tone="primary"
                  onChange={applyActuation}
                />

                <M3Slider
                  label="Rapid Trigger • Press"
                  subtitle="Чувствительность нажатия"
                  min={0}
                  max={200}
                  step={5}
                  value={currentRtPressVal}
                  displayValue={
                    currentRtPressVal <= 0 ? "Выкл" : (currentRtPressVal / 100).toFixed(2)
                  }
                  unit={currentRtPressVal <= 0 ? undefined : "мм"}
                  tone="tertiary"
                  onChange={applyRtPress}
                />

                <M3Slider
                  label="Rapid Trigger • Release"
                  subtitle="Чувствительность отпускания"
                  min={0}
                  max={200}
                  step={5}
                  value={currentRtRelVal}
                  displayValue={
                    currentRtRelVal <= 0 ? "Выкл" : (currentRtRelVal / 100).toFixed(2)
                  }
                  unit={currentRtRelVal <= 0 ? undefined : "мм"}
                  tone="tertiary"
                  onChange={applyRtRelease}
                />
              </div>
            </div>
          )}

          {tab === "rgb" && (
            <div className="tab-panel" key="rgb">
              <section className="m3-section-card">
                <div className="m3-title-md">Режим подсветки</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {RGB_EFFECTS.map((eff) => (
                    <button
                      key={eff.id}
                      type="button"
                      className={`m3-tonal-chip ${rgbEffect === eff.id ? "active" : ""}`}
                      onClick={() => {
                        setRgbEffect(eff.id);
                        applyRgb(eff.id, rgbSpeed, rgbBrightness);
                      }}
                    >
                      {eff.name}
                    </button>
                  ))}
                </div>
              </section>

              <div className="sliders-grid">
                <M3Slider
                  label="Яркость"
                  subtitle="Уровень свечения диодов"
                  min={0}
                  max={9}
                  step={1}
                  value={rgbBrightness}
                  displayValue={String(rgbBrightness)}
                  unit="/ 9"
                  tone="primary"
                  onChange={(v) => {
                    setRgbBrightness(v);
                    applyRgb(rgbEffect, rgbSpeed, v);
                  }}
                />

                <M3Slider
                  label="Скорость"
                  subtitle="Темп анимации эффекта"
                  min={1}
                  max={9}
                  step={1}
                  value={rgbSpeed}
                  displayValue={String(rgbSpeed)}
                  unit="/ 9"
                  tone="tertiary"
                  onChange={(v) => {
                    setRgbSpeed(v);
                    applyRgb(rgbEffect, v, rgbBrightness);
                  }}
                />

                <div className="m3-expressive-slider-card" style={{ gap: 12 }}>
                  <div className="m3-slider-top">
                    <div className="m3-slider-titles">
                      <span className="m3-title-md">Цвет подсветки</span>
                      <span className="m3-body-sm mono">{rgbColor.toUpperCase()}</span>
                    </div>
                    <input
                      type="color"
                      value={rgbColor}
                      onChange={(e) => applyColorToKeys(e.target.value, true)}
                      style={{
                        width: 48,
                        height: 36,
                        border: "none",
                        borderRadius: 12,
                        background: "transparent",
                        cursor: "pointer",
                      }}
                    />
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                    {[
                      "#ff0000",
                      "#00ff00",
                      "#0000ff",
                      "#ffff00",
                      "#ff00ff",
                      "#00ffff",
                      "#ffffff",
                    ].map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        className="palette-swatch"
                        style={{ background: hex }}
                        title={hex}
                        onClick={() => applyColorToKeys(hex, true)}
                      />
                    ))}
                    <button
                      type="button"
                      className="m3-tonal-chip"
                      style={{ height: 28, padding: "0 10px", fontSize: 11 }}
                      onClick={() => applyColorToKeys(rgbColor, false)}
                    >
                      Только выбранным
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
