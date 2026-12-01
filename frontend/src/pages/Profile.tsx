import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { updateUser } from "../services/userService";
import { useToast } from "../hooks/useToast";
import "../styles/Profile.css";

export default function Profile() {
  const { session, updateSession } = useAuth();
  const toast = useToast();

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

  if (!session) {
    return <p>Você precisa estar autenticado para visualizar seu perfil.</p>;
  }

  return (
    <main className="profile">
      <h1>Meu Perfil</h1>
      <p className="profile-subtitle">
        Visualize e atualize suas informações pessoais.
      </p>

      <section className="profile-card">
        <div className="profile-header">
          <div className="profile-avatar">
            {username.charAt(0).toUpperCase()}
          </div>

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
            <input
              id="username"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
            />
          </div>

          {validationError && <p className="profile-error" role="alert">{validationError}</p>}

          <div className="profile-field">
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? "Salvando..." : "Salvar alterações"}
          </button>
        </form>
      </section>
    </main>
  );
}
