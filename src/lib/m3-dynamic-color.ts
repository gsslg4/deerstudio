function hexToHsl(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const r = (parseInt(clean.slice(0, 2), 16) || 0) / 255;
  const g = (parseInt(clean.slice(2, 4), 16) || 0) / 255;
  const b = (parseInt(clean.slice(4, 6), 16) || 0) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }

  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
}

function hsl(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, Math.round(s)));
  const lig = Math.max(0, Math.min(100, Math.round(l)));
  return `hsl(${hue} ${sat}% ${lig}%)`;
}

/**
 * Generates an authentic Material Design 3 Expressive tonal palette
 * directly from the Windows system accent color.
 */
export function applyM3DynamicTheme(accentHex: string, mode: "dark" | "light"): void {
  const [h, rawS] = hexToHsl(accentHex);
  const s = Math.max(38, Math.min(82, rawS));
  const secS = Math.max(14, Math.min(28, rawS * 0.35));
  const tertH = (h + 52) % 360;
  const tertS = Math.max(32, Math.min(68, rawS * 0.78));
  const neutralS = Math.max(8, Math.min(16, rawS * 0.18));

  const root = document.documentElement.style;

  if (mode === "dark") {
    root.setProperty("--md-primary", hsl(h, Math.min(92, s + 12), 82));
    root.setProperty("--md-on-primary", hsl(h, s, 20));
    root.setProperty("--md-primary-container", hsl(h, Math.min(72, s), 30));
    root.setProperty("--md-on-primary-container", hsl(h, Math.min(95, s + 15), 92));

    root.setProperty("--md-secondary", hsl(h, secS + 6, 80));
    root.setProperty("--md-on-secondary", hsl(h, secS + 6, 22));
    root.setProperty("--md-secondary-container", hsl(h, secS + 4, 29));
    root.setProperty("--md-on-secondary-container", hsl(h, secS + 14, 91));

    root.setProperty("--md-tertiary", hsl(tertH, tertS + 10, 81));
    root.setProperty("--md-on-tertiary", hsl(tertH, tertS, 21));
    root.setProperty("--md-tertiary-container", hsl(tertH, tertS, 30));
    root.setProperty("--md-on-tertiary-container", hsl(tertH, tertS + 14, 92));

    root.setProperty("--md-surface", hsl(h, neutralS, 8));
    root.setProperty("--md-surface-container-lowest", hsl(h, neutralS, 6));
    root.setProperty("--md-surface-container-low", hsl(h, neutralS, 11));
    root.setProperty("--md-surface-container", hsl(h, neutralS + 1, 14));
    root.setProperty("--md-surface-container-high", hsl(h, neutralS + 2, 18));
    root.setProperty("--md-surface-container-highest", hsl(h, neutralS + 3, 23));

    root.setProperty("--md-on-surface", hsl(h, 12, 91));
    root.setProperty("--md-on-surface-variant", hsl(h, 10, 77));
    root.setProperty("--md-outline", hsl(h, 8, 58));
    root.setProperty("--md-outline-variant", hsl(h, 8, 30));

    root.setProperty("--md-inverse-surface", hsl(h, 12, 91));
    root.setProperty("--md-inverse-on-surface", hsl(h, 10, 18));

    root.setProperty("--md-key-bg", hsl(h, neutralS + 2, 16));
    root.setProperty("--md-key-hover", hsl(h, neutralS + 4, 22));
    root.setProperty("--md-key-chassis", hsl(h, neutralS + 1, 10));
  } else {
    root.setProperty("--md-primary", hsl(h, s, 40));
    root.setProperty("--md-on-primary", "#ffffff");
    root.setProperty("--md-primary-container", hsl(h, Math.min(92, s + 12), 90));
    root.setProperty("--md-on-primary-container", hsl(h, s, 14));

    root.setProperty("--md-secondary", hsl(h, secS + 6, 40));
    root.setProperty("--md-on-secondary", "#ffffff");
    root.setProperty("--md-secondary-container", hsl(h, secS + 12, 90));
    root.setProperty("--md-on-secondary-container", hsl(h, secS + 8, 15));

    root.setProperty("--md-tertiary", hsl(tertH, tertS, 38));
    root.setProperty("--md-on-tertiary", "#ffffff");
    root.setProperty("--md-tertiary-container", hsl(tertH, tertS + 12, 90));
    root.setProperty("--md-on-tertiary-container", hsl(tertH, tertS, 14));

    root.setProperty("--md-surface", hsl(h, neutralS + 10, 98));
    root.setProperty("--md-surface-container-lowest", "#ffffff");
    root.setProperty("--md-surface-container-low", hsl(h, neutralS + 8, 96));
    root.setProperty("--md-surface-container", hsl(h, neutralS + 8, 93));
    root.setProperty("--md-surface-container-high", hsl(h, neutralS + 7, 90));
    root.setProperty("--md-surface-container-highest", hsl(h, neutralS + 7, 87));

    root.setProperty("--md-on-surface", hsl(h, 14, 12));
    root.setProperty("--md-on-surface-variant", hsl(h, 10, 32));
    root.setProperty("--md-outline", hsl(h, 8, 48));
    root.setProperty("--md-outline-variant", hsl(h, 10, 78));

    root.setProperty("--md-inverse-surface", hsl(h, 10, 20));
    root.setProperty("--md-inverse-on-surface", hsl(h, 14, 95));

    root.setProperty("--md-key-bg", hsl(h, neutralS + 10, 98));
    root.setProperty("--md-key-hover", hsl(h, neutralS + 8, 92));
    root.setProperty("--md-key-chassis", hsl(h, neutralS + 6, 86));
  }
}
