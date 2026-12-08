import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../hooks/useTheme";
export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label={`Ativar tema ${theme === "light" ? "escuro" : "claro"}`} title={`Ativar tema ${theme === "light" ? "escuro" : "claro"}`}>
    {theme === "light" ? <Moon size={17} aria-hidden="true" /> : <Sun size={17} aria-hidden="true" />}<span>Tema {theme === "light" ? "claro" : "escuro"}</span>
  </button>;
}
