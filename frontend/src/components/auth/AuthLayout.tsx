import type { ReactNode } from "react";
import logo from "../../assets/logo/logo.svg";
import loginCat from "../../assets/cats/login-cat.svg";
import registerCat from "../../assets/cats/register-cat.svg";
import ThemeToggle from "../ui/ThemeToggle";

type AuthLayoutProps = { variant: "login" | "register"; title: string; children: ReactNode };
export default function AuthLayout({ variant, title, children }: AuthLayoutProps) {
  const isLogin = variant === "login";
  return <main className={`auth-container auth-container--${variant}`}>
    <aside className="auth-story" aria-label="TaskCat">
      <div className="auth-brand"><img src={logo} alt="" /><span>TaskCat</span></div>
      <div className="auth-story-copy"><span className="auth-eyebrow">Um espaço para suas ideias</span><h2>Grandes projetos.<br />Um passo de cada vez.</h2><p>Organize suas tarefas, conecte sua equipe e dê espaço para o que importa.</p></div>
      <div className="auth-art"><img className="auth-illustration" src={isLogin ? loginCat : registerCat} alt="" aria-hidden="true" /></div>
      <div className="auth-story-footer">Mais organização. Menos abas abertas.</div>
    </aside>
    <div className="auth-main"><ThemeToggle /><section className="auth-card" aria-labelledby="auth-title">
      <img className="auth-logo" src={logo} alt="TaskCat" /><h1 id="auth-title">{title}</h1>
      <p className="auth-description">{isLogin ? "Entre na sua conta e continue de onde parou." : "Seu próximo projeto começa aqui."}</p>
      {children}
    </section></div>
  </main>;
}
