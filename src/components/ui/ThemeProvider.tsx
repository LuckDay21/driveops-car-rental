"use client";

import { createContext, useContext, useSyncExternalStore, ReactNode, useCallback } from "react";
import { Toaster } from "sonner";

type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === "driveops-theme") listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getClientTheme(): Theme {
  if (typeof document === "undefined") return "light";
  const stored = window.localStorage.getItem("driveops-theme");
  if (stored === "dark" || stored === "light") return stored;
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerTheme(): Theme {
  return "light";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(subscribe, getClientTheme, getServerTheme);

  const setTheme = useCallback((next: Theme) => {
    window.localStorage.setItem("driveops-theme", next);
    document.documentElement.classList.toggle("dark", next === "dark");
    emitChange();
  }, []);

  const toggleTheme = useCallback(() => {
    const current = getClientTheme();
    setTheme(current === "dark" ? "light" : "dark");
  }, [setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
      <Toaster
        position="top-right"
        richColors
        theme={theme}
        toastOptions={{
          className: "font-sans",
        }}
      />
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return ctx;
}
