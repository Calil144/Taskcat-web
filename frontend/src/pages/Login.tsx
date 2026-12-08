import { useState } from "react";
import  "../styles/Auth.css";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { authenticateUser } from "../services/authService";
import { useToast } from "../hooks/useToast";
import AuthLayout from "../components/auth/AuthLayout";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const toast = useToast();
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Preencha todos os campos.");
      return;
    }

    if (!email.includes("@")) {
      setError("Digite um e-mail válido.");
      return;
    }

    try {
      setLoading(true);
      login(await authenticateUser(email.trim(), password));
      navigate("/dashboard", { replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível entrar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout variant="login" title="Bem-vindo de volta">
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-field">
          <label htmlFor="email">E-mail</label>
          <input id="email" type="email" autoComplete="email" placeholder="E-mail" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </div>
        <div className="auth-field">
          <label htmlFor="password">Senha</label>
          <input id="password" type="password" autoComplete="current-password" placeholder="Senha" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </div>
        {error && <p className="auth-message" role="alert">{error}</p>}
        <button className="auth-submit" type="submit" disabled={loading}>{loading ? "Entrando..." : "Entrar"}</button>
        <p className="auth-switch">Não tem conta? <Link to="/cadastro">Cadastrar-se</Link></p>
      </form>
    </AuthLayout>
  );
}
