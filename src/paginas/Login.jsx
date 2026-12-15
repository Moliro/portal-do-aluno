import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { salvarSessao } from "../auth.js";
import { API } from "../api.js";
import "../estilo.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState(null);
  const [carregando, setCarregando] = useState(false);

  const navegar = useNavigate();

  async function entrar(e) {
    e.preventDefault();
    setErro(null);
    setCarregando(true);

    try {
      const resp = await fetch(API + "/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, senha }),
      });

      const dados = await resp.json();

      if (!resp.ok) {
        setErro(dados.erro || "Não foi possível entrar.");
        return;
      }

      salvarSessao({
        token: dados.token,
        nome: dados.nome,
      });

      navegar("/");
    } catch (erro) {
      setErro("Erro de conexão com o servidor.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="login">
      <h1>Portal do Aluno</h1>

      <p className="login-sub">
        Entre para ver suas redações
      </p>

      <form onSubmit={entrar}>
        <input
          className="busca"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="E-mail"
          required
        />

        <input
          className="busca"
          type="password"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          placeholder="Senha"
          required
        />

        <button
          className="btn btn-bloco"
          type="submit"
          disabled={carregando}
        >
          {carregando ? "Entrando..." : "Entrar"}
        </button>
      </form>

      {erro && <p className="erro">{erro}</p>}

      <p className="login-dica">
        Teste: aluno@portal.com / 1234
      </p>
    </div>
  );
}