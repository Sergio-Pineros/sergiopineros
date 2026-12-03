import {
  bestText,
  formatOklch,
  gamutMapOklch,
  hexToHsl,
  hexToOklch,
  hslToRgb,
  oklchToHex,
  oklchToLabTriple,
  PAGE_INK,
  rgbToHex,
  wcagContrast,
  type Lch,
} from "./color";

export const RAMP_STOPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export const RAMP_L = [0.975, 0.945, 0.895, 0.825, 0.745, 0.665, 0.585, 0.5, 0.42, 0.335, 0.25];

export const BRANDS = [
  { name: "Cyan", hex: "#0099ff" },
  { name: "Coral", hex: "#ff6b57" },
  { name: "Violet", hex: "#7a4dff" },
  { name: "Forest", hex: "#1f7a4d" },
  { name: "Amber", hex: "#f5a524" },
  { name: "Ink", hex: "#1b2430" },
] as const;

export type RampMode = "oklch" | "hsl";
export type ThemeMode = "light" | "dark";

export type RampStep = {
  stop: number;
  hex: string;
  lch: Lch;
  text: string;
  ratio: number;
};

const SUCCESS_H = 150;
const SUCCESS_C = 0.13;
const DANGER_H = 25;
const DANGER_C = 0.16;

function chromaAt(C0: number, L: number) {
  const g = Math.exp(-(((L - 0.68) / 0.32) ** 2));
  return C0 * (0.25 + 0.75 * g);
}

export function oklchRamp(hex: string): RampStep[] {
  const src = hexToOklch(hex);
  return RAMP_L.map((L, i) => {
    const C = chromaAt(src.C, L);
    const mapped = gamutMapOklch(L, C, src.h);
    const out = oklchToHex(mapped.L, mapped.C, mapped.h);
    const text = bestText(out);
    return { stop: RAMP_STOPS[i], hex: out, lch: mapped, text: text.hex, ratio: text.ratio };
  });
}

export function hslRamp(hex: string): RampStep[] {
  const { h, s } = hexToHsl(hex);
  return RAMP_L.map((_, i) => {
    const l = 0.96 + (0.07 - 0.96) * (i / 10);
    const rgb = hslToRgb(h, s, l);
    const out = rgbToHex(rgb.r, rgb.g, rgb.b);
    const lch = hexToOklch(out);
    const text = bestText(out);
    return { stop: RAMP_STOPS[i], hex: out, lch, text: text.hex, ratio: text.ratio };
  });
}

export function buildRamp(hex: string, mode: RampMode) {
  return mode === "hsl" ? hslRamp(hex) : oklchRamp(hex);
}

function stepByStop(ramp: RampStep[], stop: number) {
  return ramp.find((s) => s.stop === stop) ?? ramp[0];
}

/** Move L until ink or white clears 4.5:1. Keeps hue. Returns the hex and whether it moved. */
export function contrastSafeBrand(hex: string) {
  const ink = wcagContrast(hex, PAGE_INK);
  const white = wcagContrast(hex, "#ffffff");
  if (Math.max(ink, white) >= 4.5) {
    const text = bestText(hex);
    return { hex, on: text.hex, ratio: text.ratio, adjusted: false };
  }
  const src = hexToOklch(hex);
  let bestHex = hex;
  let bestRatio = Math.max(ink, white);
  let bestOn = ink >= white ? PAGE_INK : "#ffffff";
  let bestDist = Infinity;
  for (let i = 0; i <= 80; i++) {
    const L = 0.2 + (0.78 - 0.2) * (i / 80);
    const candidate = oklchToHex(L, src.C, src.h);
    const text = bestText(candidate);
    if (text.ratio >= 4.5 && Math.abs(L - src.L) < bestDist) {
      bestDist = Math.abs(L - src.L);
      bestHex = candidate;
      bestRatio = text.ratio;
      bestOn = text.hex;
    }
  }
  if (bestRatio < 4.5) {
    const text = bestText(hex);
    return { hex, on: text.hex, ratio: text.ratio, adjusted: false };
  }
  return { hex: bestHex, on: bestOn, ratio: bestRatio, adjusted: bestHex.toLowerCase() !== hex.toLowerCase() };
}

function ensureContrast(hex: string, against: string, min: number, toward: "dark" | "light") {
  if (wcagContrast(hex, against) >= min) return hex;
  const src = hexToOklch(hex);
  const dir = toward === "dark" ? -1 : 1;
  let L = src.L;
  let current = hex;
  for (let i = 0; i < 28; i++) {
    L = Math.min(0.97, Math.max(0.12, L + dir * 0.02));
    current = oklchToHex(L, src.C, src.h);
    if (wcagContrast(current, against) >= min) return current;
  }
  return current;
}

export type Tokens = {
  adjusted: boolean;
  brandHex: string;
  onBrand: string;
  ramp: RampStep[];
  color: Record<string, string>;
  space: Record<string, string>;
  radius: Record<string, string>;
  font: Record<string, string>;
};

export function createTokens(hex: string, theme: ThemeMode, mode: RampMode): Tokens {
  const ramp = buildRamp(hex, mode);
  const safe = contrastSafeBrand(hex);
  const pick = (stop: number) => stepByStop(ramp, stop);
  const surface = theme === "light" ? pick(50).hex : pick(950).hex;
  const textMutedBase = theme === "light" ? pick(700).hex : pick(300).hex;
  const textMuted = ensureContrast(textMutedBase, surface, 4.5, theme === "light" ? "dark" : "light");
  const focusBase = theme === "light" ? pick(500).hex : pick(400).hex;
  const focus = ensureContrast(focusBase, surface, 3, theme === "light" ? "dark" : "light");
  const success = oklchToHex(0.55, SUCCESS_C, SUCCESS_H);
  const danger = oklchToHex(0.55, DANGER_C, DANGER_H);
  const onSuccess = bestText(success).hex;
  const onDanger = bestText(danger).hex;
  const linkBase = theme === "light" ? pick(700).hex : pick(300).hex;
  const link = ensureContrast(linkBase, surface, 4.5, theme === "light" ? "dark" : "light");

  const color: Record<string, string> = {
    "color.brand": safe.hex,
    "color.brand.on": safe.on,
    "color.brand.on500": pick(500).text,
  };
  for (const step of ramp) {
    color[`color.brand.${step.stop}`] = formatOklch(step.lch.L, step.lch.C, step.lch.h);
    color[`color.brand.${step.stop}.hex`] = step.hex;
  }
  color["color.surface"] = surface;
  color["color.surfaceRaised"] = theme === "light" ? "#ffffff" : pick(900).hex;
  color["color.border"] = theme === "light" ? pick(200).hex : pick(800).hex;
  color["color.text"] = theme === "light" ? pick(950).hex : pick(50).hex;
  color["color.textMuted"] = textMuted;
  color["color.focus"] = focus;
  color["color.selectedTint"] = theme === "light" ? pick(100).hex : pick(800).hex;
  color["color.success"] = success;
  color["color.onSuccess"] = onSuccess;
  color["color.danger"] = danger;
  color["color.onDanger"] = onDanger;
  color["color.link"] = link;

  return {
    adjusted: safe.adjusted,
    brandHex: safe.hex,
    onBrand: safe.on,
    ramp,
    color,
    space: {
      "space.4": "4px",
      "space.8": "8px",
      "space.12": "12px",
      "space.16": "16px",
      "space.24": "24px",
      "space.32": "32px",
      "space.48": "48px",
      "space.64": "64px",
    },
    radius: {
      "radius.8": "8px",
      "radius.12": "12px",
      "radius.20": "20px",
      "radius.pill": "999px",
    },
    font: {
      "font.body": "clamp(16px, 1.05vw, 17px)",
      "font.h1": "clamp(44px, 7vw, 84px)",
      "font.h2": "clamp(32px, 4.4vw, 56px)",
      "font.label": "12px",
    },
  };
}

export function tokensToCssVars(tokens: Tokens): Record<string, string> {
  return {
    "--tk-brand": tokens.brandHex,
    "--tk-on-brand": tokens.onBrand,
    "--tk-surface": tokens.color["color.surface"],
    "--tk-raised": tokens.color["color.surfaceRaised"],
    "--tk-border": tokens.color["color.border"],
    "--tk-text": tokens.color["color.text"],
    "--tk-muted": tokens.color["color.textMuted"],
    "--tk-focus": tokens.color["color.focus"],
    "--tk-tint": tokens.color["color.selectedTint"],
    "--tk-success": tokens.color["color.success"],
    "--tk-on-success": tokens.color["color.onSuccess"],
    "--tk-danger": tokens.color["color.danger"],
    "--tk-on-danger": tokens.color["color.onDanger"],
    "--tk-link": tokens.color["color.link"],
    "--tk-50": tokens.ramp[0].hex,
    "--tk-100": tokens.ramp[1].hex,
    "--tk-200": tokens.ramp[2].hex,
    "--tk-300": tokens.ramp[3].hex,
    "--tk-400": tokens.ramp[4].hex,
    "--tk-500": tokens.ramp[5].hex,
    "--tk-700": tokens.ramp[7].hex,
    "--tk-900": tokens.ramp[9].hex,
    "--tk-950": tokens.ramp[10].hex,
    "--tk-radius": tokens.radius["radius.12"],
    "--tk-pill": tokens.radius["radius.pill"],
  };
}

export function tokensJson(tokens: Tokens) {
  const css = tokensToCssVars(tokens);
  const flat: Record<string, string> = {
    "color.brand.500": tokens.color["color.brand.500"],
    "color.brand.on500": tokens.color["color.brand.on500"],
    "color.surface": tokens.color["color.surface"],
    "color.text": tokens.color["color.text"],
    "color.textMuted": tokens.color["color.textMuted"],
    "color.focus": tokens.color["color.focus"],
    "color.selectedTint": tokens.color["color.selectedTint"],
    "color.success": tokens.color["color.success"],
    "color.danger": tokens.color["color.danger"],
    "color.brand": tokens.brandHex,
    "color.brand.on": tokens.onBrand,
  };
  for (const [k, v] of Object.entries(tokens.space)) flat[k] = v;
  for (const [k, v] of Object.entries(tokens.radius)) flat[k] = v;
  for (const [k, v] of Object.entries(tokens.font)) flat[k] = v;
  return { ...flat, css };
}

/** Writes 15 OKLab floats: bg, c1, c2, c3, hot. No allocations when `out` is provided. */
const scratchLch = { L: 0, C: 0, h: 0 };

export function writeHeroLab(hex: string, out: Float32Array) {
  const src = hexToOklch(hex);
  scratchLch.L = src.L;
  scratchLch.C = src.C;
  scratchLch.h = src.h;
  const write = (L: number, C: number, h: number, offset: number) => {
    const [l, a, b] = oklchToLabTriple(L, C, h);
    out[offset] = l;
    out[offset + 1] = a;
    out[offset + 2] = b;
  };
  write(0.16, 0.05, src.h, 0);
  write(0.67, src.C, src.h, 3);
  write(0.88, src.C, src.h + 38, 6);
  write(0.64, src.C, src.h - 52, 9);
  write(0.92, 0.12, src.h, 12);
}

export function stepLightness(hex: string, mode: RampMode, stop = 500) {
  const ramp = buildRamp(hex, mode);
  return stepByStop(ramp, stop).lch.L;
}
