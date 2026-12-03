import { Outlet } from "react-router-dom";
import "./Mainlayout.css";
import Sidebar from "./Sidebar";

export default function MainLayout() {
  return (
    <div className="app-layout">
      <Sidebar />

      <div className="main-content">
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
