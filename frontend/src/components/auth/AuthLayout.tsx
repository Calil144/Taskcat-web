import type { ReactNode } from "react";
import logo from "../../assets/logo/logo.svg";
import loginCat from "../../assets/cats/login-cat.svg";
import registerCat from "../../assets/cats/register-cat.svg";

type AuthLayoutProps = {
  variant: "login" | "register";
  title: string;
  children: ReactNode;
};

export default function AuthLayout({ variant, title, children }: AuthLayoutProps) {
  const isLogin = variant === "login";

  return (
    <main className={`auth-container auth-container--${variant}`}>
      <img
        className={`auth-illustration auth-illustration--${variant}`}
        src={isLogin ? loginCat : registerCat}
        alt=""
        aria-hidden="true"
      />
      <section className="auth-card" aria-labelledby="auth-title">
        <img className="auth-logo" src={logo} alt="Taskcat" />
        <h1 id="auth-title">{title}</h1>
        {children}
      </section>
    </main>
  );
}
