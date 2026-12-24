"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { PorterMode } from "@/lib/porter/theme";

type ThemeModeValue = {
  mode: PorterMode;
  setMode: (mode: PorterMode) => void;
};

const ThemeModeContext = createContext<ThemeModeValue | null>(null);

export function ThemeModeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<PorterMode>("light");
  const [message, setMessage] = useState("");

  const setMode = (next: PorterMode) => {
    setModeState(next);
    setMessage(next === "dark" ? "Dark theme" : "Light theme");
  };

  return (
    <ThemeModeContext.Provider value={{ mode, setMode }}>
      {children}
      <p className="pt-sr" aria-live="polite">
        {message}
      </p>
    </ThemeModeContext.Provider>
  );
}

export function useThemeMode(): ThemeModeValue {
  const value = useContext(ThemeModeContext);
  if (!value) {
    throw new Error("ThemeModeProvider missing");
  }
  return value;
}
