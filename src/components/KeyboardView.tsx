import React from "react";
import { A75_PRO_KEYS, KeyDef } from "../data/a75pro-layout";

interface KeyboardViewProps {
  selectedIds: Set<string>;
  actuation: number[]; // 126 bytes (0.01mm units, e.g. 200 = 2.00mm)
  rtPress: number[]; // 126 bytes
  liveDepths: number[]; // 126 bytes
  onSelectKey: (key: KeyDef, multi: boolean) => void;
}

const UNIT_PX = 50;
const GAP_PX = 4;

export const KeyboardView: React.FC<KeyboardViewProps> = ({
  selectedIds,
  actuation,
  rtPress,
  liveDepths,
  onSelectKey,
}) => {
  const totalWidth = Math.round(16.45 * UNIT_PX);
  const totalHeight = Math.round(6.2 * UNIT_PX);

  return (
    <div className="keyboard-stage">
      <div className="keyboard-chassis">
        <div
          className="kb-grid"
          style={{
            position: "relative",
            width: `${totalWidth}px`,
            height: `${totalHeight}px`,
          }}
        >
          {A75_PRO_KEYS.map((key) => {
            const left = Math.round(key.x * UNIT_PX);
            const top = Math.round(key.y * UNIT_PX);
            const unitW = key.w ?? 1;
            const width = Math.round(unitW * UNIT_PX - GAP_PX);
            const height = UNIT_PX - GAP_PX;

            if (key.isKnob) {
              return (
                <div
                  key={key.id}
                  className="kb-knob"
                  style={{
                    position: "absolute",
                    left: `${left}px`,
                    top: `${top}px`,
                    width: `${width}px`,
                    height: `${height}px`,
                  }}
                  title="Энкодер (Громкость / Mute)"
                  onClick={(e) => onSelectKey(key, e.ctrlKey || e.metaKey)}
                >
                  {key.label}
                </div>
              );
            }

            const isSelected = selectedIds.has(key.id);
            const actMm = ((actuation[key.matrixIndex] ?? 200) / 100).toFixed(2);
            const hasRt = (rtPress[key.matrixIndex] ?? 0) > 0;
            const depthRaw = liveDepths[key.matrixIndex] ?? 0;
            const depthPct = depthRaw <= 0 ? 0 : Math.min(100, Math.round((depthRaw / 38) * 100));

            return (
              <button
                key={key.id}
                type="button"
                style={{
                  position: "absolute",
                  left: `${left}px`,
                  top: `${top}px`,
                  width: `${width}px`,
                  height: `${height}px`,
                }}
                className={`kb-key ${isSelected ? "selected" : ""} ${
                  hasRt ? "rt-enabled" : ""
                } ${key.isAccent ? "accent-key" : ""}`}
                onClick={(e) => onSelectKey(key, e.ctrlKey || e.metaKey || e.shiftKey)}
              >
                {depthPct > 0 && (
                  <div className="kb-depth-fill" style={{ height: `${depthPct}%` }} />
                )}
                <span className="kb-key-label">{key.label}</span>
                <span className="kb-key-meta">{actMm}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
