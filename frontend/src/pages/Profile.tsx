import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { updateUser } from "../services/userService";
import { useToast } from "../hooks/useToast";
import { useNavigate } from "react-router-dom";
import { Check, LogOut, Mail, UserRound } from "lucide-react";
import UserAvatar from "../components/ui/UserAvatar";
import loginCat from "../assets/cats/login-cat.svg";
import profileCat from "../assets/cats/profile-cat.svg";
import "../styles/Profile.css";

export default function Profile() {
  const { session, updateSession, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [username, setUsername] = useState(session?.username ?? "");
  const [email, setEmail] = useState(session?.email ?? "");
  const [loading, setLoading] = useState(false);
  const [validationError, setValidationError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError("");
    if (!session) {
      setValidationError("Não foi possível identificar o usuário.");
      return;
    }

    if (!username.trim() || !email.trim()) {
      setValidationError("Preencha todos os campos.");
      return;
    }

    try {
      setLoading(true);

      await updateUser(
        session.id,
        {
          username: username.trim(),
          email: email.trim(),
        },
        session.accessToken,
      );

      updateSession({
        username: username.trim(),
        email: email.trim(),
      });

      toast.success("Perfil atualizado com sucesso!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível atualizar o perfil.");
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  if (!session) {
    return <p>Você precisa estar autenticado para visualizar seu perfil.</p>;
  }

  return (
    <div className="profile">
      <img className="profile-cat profile-cat--left" src={loginCat} alt="" aria-hidden="true" />
      <img className="profile-cat profile-cat--right" src={profileCat} alt="" aria-hidden="true" />
      <div className="profile-content">
      <h1>Meu Perfil</h1>
      <p className="profile-subtitle">
        Visualize e atualize suas informações pessoais
      </p>

      <section className="profile-card">
        <div className="profile-header">
          <UserAvatar username={username} className="profile-avatar" />

          <div>
            <h2>{username}</h2>
            <p>{email}</p>
          </div>
        </div>

        <div className="profile-divider" />

        <h3>Informações pessoais</h3>

        <form onSubmit={handleSubmit} className="profile-form">
          <div className="profile-field">
            <label htmlFor="username">Nome de usuário</label>
            <div className="profile-input-wrap"><UserRound size={18} aria-hidden="true" /><input id="username" type="text" value={username} onChange={(event) => setUsername(event.target.value)} required /></div>
          </div>

          {validationError && <p className="profile-error" role="alert">{validationError}</p>}

          <div className="profile-field">
            <label htmlFor="email">E-mail</label>
            <div className="profile-input-wrap"><Mail size={18} aria-hidden="true" /><input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></div>
          </div>

          <button className="profile-save" type="submit" disabled={loading}>
            {!loading && <Check size={17} aria-hidden="true" />}
            {loading ? "Salvando..." : "Salvar alterações"}
          </button>
        </form>
      </section>
      <button type="button" className="profile-logout" onClick={handleLogout}><LogOut size={17} aria-hidden="true" />Sair</button>
      </div>
    </div>
  );
}
