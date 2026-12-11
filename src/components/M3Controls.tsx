import React, { useState } from "react";
import { Check, X } from "lucide-react";

/** Iconic Material 3 Expressive 8-scallop "Cookie" badge shape */
export const M3CookieBadge: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = "",
}) => (
  <div className={`m3-cookie-wrap ${className}`}>
    <svg viewBox="0 0 48 48" className="m3-cookie-svg" aria-hidden="true">
      <path d="M24 2C27.4 2 29.8 5.2 33 6.2C36.2 7.2 39.8 5.8 41.8 8.6C43.8 11.4 42 14.8 43 18C44 21.2 46 23.6 46 27C46 30.4 42.8 32.8 41.8 36C40.8 39.2 42.2 42.8 39.4 44.8C36.6 46.8 33.2 45 30 46C26.8 47 24.4 46 21 46C17.6 46 15.2 46.8 12 45.8C8.8 44.8 5.2 43.2 4.2 40C3.2 36.8 5 33.4 4 30.2C3 27 2 24.6 2 21.2C2 17.8 5.2 15.4 6.2 12.2C7.2 9 5.8 5.4 8.6 3.4C11.4 1.4 14.8 3.2 18 2.2C20.6 1.4 22.2 2 24 2Z" />
    </svg>
    <div className="m3-cookie-content">{children}</div>
  </div>
);

interface M3SliderProps {
  label: string;
  subtitle?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  displayValue: string;
  unit?: string;
  tone?: "primary" | "tertiary";
  onChange: (val: number) => void;
}

/** Authentic Material 3 Expressive Slider with active/inactive split track, handle gap & end stop dot */
export const M3Slider: React.FC<M3SliderProps> = ({
  label,
  subtitle,
  value,
  min,
  max,
  step = 1,
  displayValue,
  unit,
  tone = "primary",
  onChange,
}) => {
  const [dragging, setDragging] = useState(false);
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  return (
    <div className={`m3-expressive-slider-card tone-${tone}`}>
      <div className="m3-slider-top">
        <div className="m3-slider-titles">
          <span className="m3-title-md">{label}</span>
          {subtitle && <span className="m3-body-sm">{subtitle}</span>}
        </div>
        <div className="m3-metric-readout">
          <span className="m3-metric-num">{displayValue}</span>
          {unit && <span className="m3-metric-unit">{unit}</span>}
        </div>
      </div>

      <div className={`m3-track-container ${dragging ? "dragging" : ""}`}>
        {/* Active left track with inner gap before handle */}
        <div
          className="m3-track-active"
          style={{ width: `calc(${pct}% - 7px)` }}
        />

        {/* Tall vertical pill handle */}
        <div
          className="m3-handle"
          style={{ left: `${pct}%` }}
        >
          <div className="m3-value-bubble">
            {displayValue}
            {unit ? ` ${unit}` : ""}
          </div>
        </div>

        {/* Inactive right track with inner gap after handle + end stop dot */}
        <div
          className="m3-track-inactive"
          style={{
            left: `calc(${pct}% + 7px)`,
            width: `calc(${100 - pct}% - 7px)`,
          }}
        >
          {pct < 96 && <span className="m3-stop-dot" />}
        </div>

        {/* Accessible native input overlay */}
        <input
          type="range"
          className="m3-native-range"
          min={min}
          max={max}
          step={step}
          value={value}
          onPointerDown={() => setDragging(true)}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          onBlur={() => setDragging(false)}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      </div>
    </div>
  );
};

interface M3SwitchProps {
  checked: boolean;
  onChange: () => void;
  ariaLabel?: string;
}

/** Authentic Material 3 Expressive Switch (52x32 track with Check/X icon inside thumb) */
export const M3Switch: React.FC<M3SwitchProps> = ({ checked, onChange, ariaLabel }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    className={`m3-switch ${checked ? "checked" : ""}`}
    onClick={onChange}
  >
    <span className="m3-switch-thumb">
      {checked ? <Check size={14} strokeWidth={3} /> : <X size={12} strokeWidth={2.5} />}
    </span>
  </button>
);

export interface ConnectedOption<T extends string | number> {
  value: T;
  label: string;
  icon?: React.ReactNode;
}

interface M3ConnectedGroupProps<T extends string | number> {
  options: ConnectedOption<T>[];
  value: T;
  onChange: (val: T) => void;
}

/** Authentic Material 3 Expressive Connected Button Group with shape morphing */
export function M3ConnectedGroup<T extends string | number>({
  options,
  value,
  onChange,
}: M3ConnectedGroupProps<T>) {
  return (
    <div className="m3-connected-group" role="group">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            className={`m3-connected-btn ${active ? "active" : ""}`}
            onClick={() => onChange(opt.value)}
          >
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
