import { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/Auth.css";
import { createUser } from "../services/userService";
import { useToast } from "../hooks/useToast";
import AuthLayout from "../components/auth/AuthLayout";

export default function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [createdUserId, setCreatedUserId] = useState("");
  const toast = useToast();
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setError("");

    if (
      !username.trim() ||
      !email.trim() ||
      !password ||
      !confirmPassword
    ) {
      setError("Preencha todos os campos.");
      return;
    }

    if (!email.includes("@")) {
      setError("Digite um e-mail válido.");
      return;
    }

    if (password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }


    try {
      setLoading(true);
      const createdUser = await createUser({
        username,
        email,
        password,
      });

      setCreatedUserId(createdUser?.id ?? "");
      toast.success("Usuário cadastrado com sucesso!");
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : "Não foi possível cadastrar o usuário.");
    } finally { setLoading(false); }

  }

  return (
    <AuthLayout variant="register" title="Crie sua conta">
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-field">
          <label htmlFor="username">Nome de usuário</label>
          <input id="username" type="text" placeholder="Seu nome de usuário" autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} required />
        </div>
        <div className="auth-field">
          <label htmlFor="register-email">E-mail</label>
          <input id="register-email" type="email" autoComplete="email" placeholder="E-mail" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </div>
        <div className="auth-field">
          <label htmlFor="register-password">Senha</label>
          <input id="register-password" type="password" autoComplete="new-password" placeholder="Senha" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </div>
        <div className="auth-field">
          <label htmlFor="confirm-password">Confirmar senha</label>
          <input id="confirm-password" type="password" autoComplete="new-password" placeholder="Confirmar senha" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
        </div>
        {error && <p className="auth-message" role="alert">{error}</p>}
        {createdUserId && <p className="auth-message" role="status">Seu UUID é <code>{createdUserId}</code>. Compartilhe esse código para que possam adicionar você a um projeto.</p>}
        <button className="auth-submit" type="submit" disabled={loading}>{loading ? "Criando conta..." : "Criar conta"}</button>
        <p className="auth-switch">Já tem uma conta? <Link to="/login">Entrar</Link></p>
      </form>
    </AuthLayout>
  );
}
