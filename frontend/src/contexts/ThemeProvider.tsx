import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ThemeContext, type Theme } from "./ThemeContext";
import { motionDuration } from "../utils/motion";

const STORAGE_KEY = "taskcat-theme";
function storedTheme(): Theme | null {
  try { const value = localStorage.getItem(STORAGE_KEY); return value === "light" || value === "dark" ? value : null; } catch { return null; }
}
export default function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  const manual = useRef(storedTheme());
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const apply = useCallback((next: Theme) => {
    const root = document.documentElement;
    root.dataset.themeTransition = "true";
    root.dataset.theme = next;
    setTheme(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { delete root.dataset.themeTransition; }, motionDuration("--motion-normal"));
  }, []);
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const followSystem = () => { if (!manual.current) apply(media.matches ? "dark" : "light"); };
    const syncStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      manual.current = storedTheme();
      apply(manual.current ?? (media.matches ? "dark" : "light"));
    };
    media.addEventListener("change", followSystem);
    window.addEventListener("storage", syncStorage);
    return () => { media.removeEventListener("change", followSystem); window.removeEventListener("storage", syncStorage); clearTimeout(timer.current); };
  }, [apply]);
  const toggleTheme = useCallback(() => {
    const next = theme === "light" ? "dark" : "light";
    manual.current = next;
    try { localStorage.setItem(STORAGE_KEY, next); } catch { /* Still usable when storage is unavailable. */ }
    apply(next);
  }, [theme, apply]);
  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
