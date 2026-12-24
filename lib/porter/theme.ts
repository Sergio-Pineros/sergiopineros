import type { CSSProperties } from "react";

export type PorterMode = "light" | "dark";

export const palette = {
  ink: "#000000",
  inkSoft: "rgba(0,0,0,.72)",
  paper: "#ffffff",
  paper2: "#fffbe1",
  line: "#cacaca",
  muted: "#767676",
  yellow: "#ffea4b",
  blue: "#007bd3",
  blueDeep: "#31688f",
  sky: "#cdeaff",
  teal: "#00d3bb",
  mint: "#bff9f3",
  violet: "#5B63B2",
  violetSoft: "#AAB6FF",
  violetDeep: "#3C4189",
  good: "#0f7a43",
  bad: "#c10007",
  goodDark: "#7bf1a7",
  badDark: "#ff6467",
  darkBg: "#121212",
  darkRaised: "#1f1f1f",
  darkLine: "#303030",
  darkText: "#f5f5f5",
  darkSoft: "#c8c8c8",
  darkSelected: "#2c305f",
} as const;

export const pageVars = {
  "--pt-ink": palette.ink,
  "--pt-ink-soft": palette.inkSoft,
  "--pt-paper": palette.paper,
  "--pt-paper-2": palette.paper2,
  "--pt-line": palette.line,
  "--pt-muted": palette.muted,
  "--pt-yellow": palette.yellow,
  "--pt-blue": palette.blue,
  "--pt-blue-deep": palette.blueDeep,
  "--pt-sky": palette.sky,
  "--pt-teal": palette.teal,
  "--pt-mint": palette.mint,
  "--pt-violet": palette.violet,
  "--pt-violet-soft": palette.violetSoft,
  "--pt-violet-deep": palette.violetDeep,
  "--pt-good": palette.good,
  "--pt-bad": palette.bad,
} as CSSProperties;

export interface PorterTheme {
  mode: PorterMode;
  color: {
    bg: string;
    raised: string;
    text: string;
    textSoft: string;
    line: string;
    yellow: string;
    blue: string;
    sky: string;
    mint: string;
    violet: string;
    violetSoft: string;
    good: string;
    bad: string;
    primary: string;
    primaryText: string;
    focus: string;
    selected: string;
    hover: string;
    dangerHover: string;
    chip: string;
    chipText: string;
  };
  space: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    xxl: string;
  };
  font: {
    sans: string;
    mono: string;
  };
  radius: {
    sm: string;
    md: string;
    lg: string;
  };
  shadow: {
    frame: string;
  };
}

const space = {
  xs: "4px",
  sm: "8px",
  md: "16px",
  lg: "24px",
  xl: "32px",
  xxl: "48px",
} as const;

const font = {
  sans: "var(--font-pt-sans), 'IBM Plex Sans', system-ui, sans-serif",
  mono: "var(--font-pt-mono), 'IBM Plex Mono', ui-monospace, monospace",
} as const;

const radius = {
  sm: "8px",
  md: "12px",
  lg: "16px",
} as const;

export function createTheme(mode: PorterMode): PorterTheme {
  if (mode === "dark") {
    return {
      mode,
      color: {
        bg: palette.darkBg,
        raised: palette.darkRaised,
        text: palette.darkText,
        textSoft: palette.darkSoft,
        line: palette.darkLine,
        yellow: palette.yellow,
        blue: palette.violetSoft,
        sky: palette.darkSelected,
        mint: "#163028",
        violet: palette.violet,
        violetSoft: palette.violetSoft,
        good: palette.goodDark,
        bad: palette.badDark,
        primary: palette.violet,
        primaryText: "#ffffff",
        focus: palette.violetSoft,
        selected: palette.darkSelected,
        hover: "#303030",
        dangerHover: "#3a1214",
        chip: palette.violetSoft,
        chipText: "#000000",
      },
      space,
      font,
      radius,
      shadow: { frame: "0 16px 40px rgba(0, 0, 0, 0.45)" },
    };
  }

  return {
    mode,
    color: {
      bg: palette.paper,
      raised: palette.paper,
      text: palette.ink,
      textSoft: palette.inkSoft,
      line: palette.line,
      yellow: palette.yellow,
      blue: palette.blueDeep,
      sky: palette.sky,
      mint: palette.mint,
      violet: palette.violet,
      violetSoft: palette.violetSoft,
      good: palette.good,
      bad: palette.bad,
      primary: palette.ink,
      primaryText: palette.paper,
      focus: palette.yellow,
      selected: palette.sky,
      hover: palette.sky,
      dangerHover: "#fff0f0",
      chip: palette.sky,
      chipText: palette.ink,
    },
    space,
    font,
    radius,
    shadow: { frame: "0 16px 40px rgba(0, 0, 0, 0.08)" },
  };
}

declare module "styled-components" {
  export interface DefaultTheme {
    mode: PorterTheme["mode"];
    color: PorterTheme["color"];
    space: PorterTheme["space"];
    font: PorterTheme["font"];
    radius: PorterTheme["radius"];
    shadow: PorterTheme["shadow"];
  }
}
