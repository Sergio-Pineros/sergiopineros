"use client";

import { useSyncExternalStore } from "react";
import type { RampMode, ThemeMode } from "./tokens";

export type BrandState = {
  name: string;
  hex: string;
  theme: ThemeMode;
  rampMode: RampMode;
};

const initial: BrandState = {
  name: "Cyan",
  hex: "#0099ff",
  theme: "light",
  rampMode: "oklch",
};

let state: BrandState = initial;
const listeners = new Set<() => void>();

export function getBrandState() {
  return state;
}

export function setBrandState(patch: Partial<BrandState>) {
  const next = { ...state, ...patch };
  if (
    next.name === state.name &&
    next.hex === state.hex &&
    next.theme === state.theme &&
    next.rampMode === state.rampMode
  ) {
    return;
  }
  state = next;
  listeners.forEach((listener) => listener());
}

export function subscribeBrand(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useBrandState() {
  return useSyncExternalStore(subscribeBrand, getBrandState, getBrandState);
}
