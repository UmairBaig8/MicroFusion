import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { getStoredTheme, applyTheme } from "./theme";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(() => getStoredTheme());

  useEffect(() => { applyTheme(mode); }, [mode]);

  const cycle = ["light", "dark", "starwars"];
  const toggle = useCallback(() => {
    setMode((prev) => cycle[(cycle.indexOf(prev) + 1) % cycle.length]);
  }, []);

  const set = useCallback((m) => {
    if (m === "system") {
      const prefers = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      setMode(prefers);
    } else {
      setMode(m);
    }
  }, []);

  return <ThemeContext.Provider value={{ mode, set, toggle }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
