import { ChevronRight } from "lucide-react";
import { useLocation } from "react-router-dom";
import ThemeToggle from "../ui/ThemeToggle";
export default function Header() {
  const { pathname } = useLocation();
  const label = pathname === "/dashboard" ? "Dashboard" : pathname === "/perfil" ? "Meu perfil" : pathname === "/projetos" ? "Projetos" : "Quadro do projeto";
  return <header className="app-header"><div className="header-breadcrumb"><span>Meu espaço</span><ChevronRight size={14} aria-hidden="true" /><strong>{label}</strong></div><div className="header-actions"><span className="header-date">{new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", year: "numeric" }).format(new Date())}</span><ThemeToggle /></div></header>;
}
