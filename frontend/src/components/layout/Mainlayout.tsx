import { Outlet, useLocation } from "react-router-dom";
import "./Mainlayout.css";
import Sidebar from "./Sidebar";
import Header from "./Header";
export default function MainLayout() {
  const { pathname } = useLocation();
  return <div className="app-layout"><a className="skip-link" href="#main-content">Pular para o conteúdo</a><Sidebar /><div className="main-content"><Header /><main id="main-content" className="page-content" key={pathname} tabIndex={-1}><Outlet /></main></div></div>;
}
