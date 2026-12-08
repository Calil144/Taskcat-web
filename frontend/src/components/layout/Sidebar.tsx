
import { NavLink, useNavigate } from "react-router-dom";
import { BarChart3, BookOpen, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import logo from "../../assets/logo/logo.svg";
import UserAvatar from "../ui/UserAvatar";

export default function Sidebar() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem("taskcat-sidebar-collapsed") === "true");

  function toggleSidebar() {
    setCollapsed((current) => {
      localStorage.setItem("taskcat-sidebar-collapsed", String(!current));
      return !current;
    });
  }

  return (
    <aside className={`app-sidebar${collapsed ? " is-collapsed" : ""}`}>
      <div className="sidebar-brand">
        <img src={logo} alt="TaskCat" /><span className="sidebar-brand-name">TaskCat</span>
        <button type="button" className="sidebar-toggle" onClick={toggleSidebar} aria-expanded={!collapsed} aria-label={collapsed ? "Expandir menu" : "Recolher menu"} title={collapsed ? "Expandir menu" : "Recolher menu"}>
          {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
        </button>
      </div>
      <p className="sidebar-caption">SEU ESPAÇO DE TRABALHO</p>
      <nav className="sidebar-nav" aria-label="Navegação principal">
        <NavLink to="/dashboard" title={collapsed ? "Dashboard" : undefined} className={({ isActive }) => `sidebar-link${isActive ? " is-active" : ""}`}><BarChart3 size={21} strokeWidth={1.8} /><span>Dashboard</span></NavLink>
        <NavLink to="/projetos" title={collapsed ? "Projetos" : undefined} className={({ isActive }) => `sidebar-link${isActive ? " is-active" : ""}`}><BookOpen size={21} strokeWidth={1.8} /><span>Projetos</span></NavLink>
      </nav>
      <div className="sidebar-footer"><p className="sidebar-note">Um passo de cada vez.<br />Um projeto de cada vez.</p><button type="button" aria-label="Abrir meu perfil" className="sidebar-profile" title={session?.username ?? "Perfil"} onClick={() => navigate("/perfil")}>
        <UserAvatar username={session?.username ?? ""} className="sidebar-avatar" />
        <span className="sidebar-username"><strong>{session?.username ?? "Perfil"}</strong><small>Meu perfil</small></span>
      </button></div>
    </aside>
  );
}
