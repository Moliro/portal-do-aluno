import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header.jsx";
import RedacaoCard from "../components/RedacaoCard.jsx";
import Resumo from "../components/Resumo.jsx";
import GraficoNotas from "../components/GraficoNotas.jsx";
import { lerSessao, sair } from "../auth.js";
import { API } from "../api.js";
import "../estilo.css";

export default function Portal() {
  const navegar = useNavigate();
  const sessao = lerSessao();

  const [redacoes, setRedacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState("todas");
  const [novoTema, setNovoTema] = useState("");

  useEffect(() => {
  fetch(API + "/redacoes", {
    headers: {
      Authorization: `Bearer ${sessao?.token}`,
    },
  })
    .then((r) => {
      if (!r.ok) throw new Error();
      return r.json();
    })
    .then((dados) => setRedacoes(dados))
    .catch(() => setErro("Não foi possível carregar as redações."))
    .finally(() => setCarregando(false));
}, []);

 async function adicionar(e) {
  e.preventDefault();

  if (!novoTema.trim()) return;

  try {
    const resp = await fetch(API + "/redacoes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${sessao?.token}`,
      },
      body: JSON.stringify({ tema: novoTema }),
    });

    if (!resp.ok) {
      throw new Error();
    }

    const salva = await resp.json();

    setRedacoes([...redacoes, salva]);
    setNovoTema("");
  } catch (erro) {
    setErro("Não foi possível adicionar a redação.");
  }
}

  function logout() {
    sair();
    navegar("/login");
  }

  const visiveis = redacoes
    .filter((r) => filtro === "todas" || r.status === filtro)
    .filter((r) => r.tema.toLowerCase().includes(busca.toLowerCase()));

  return (
    <div className="pagina">
      <div className="barra-topo">
        <span className="ola">Olá, {sessao ? sessao.nome : ""}</span>
        <button className="btn-sair" onClick={logout}>Sair</button>
      </div>



      {!carregando && !erro && <Resumo redacoes={redacoes} />}
      {!carregando && !erro && <GraficoNotas redacoes={redacoes} />}

      <form className="form-nova" onSubmit={adicionar}>
        <input className="busca" value={novoTema}
          onChange={(e) => setNovoTema(e.target.value)}
          placeholder="Novo tema de redação…" />
        <button className="btn" type="submit">Adicionar</button>
      </form>

      <input className="busca" value={busca}
        onChange={(e) => setBusca(e.target.value)}
        placeholder="Buscar por tema…" />

      <div className="filtros">
        <button className={filtro === "todas" ? "chip ativo" : "chip"} onClick={() => setFiltro("todas")}>Todas</button>
        <button className={filtro === "corrigida" ? "chip ativo" : "chip"} onClick={() => setFiltro("corrigida")}>Corrigidas</button>
        <button className={filtro === "em_correcao" ? "chip ativo" : "chip"} onClick={() => setFiltro("em_correcao")}>Em correção</button>
      </div>

      {carregando && <p className="carregando">Carregando…</p>}
      {erro && <p className="erro">{erro}</p>}
      {!carregando && !erro && (
        visiveis.length === 0
          ? <p className="vazio">Nenhuma redação encontrada.</p>
          : visiveis.map((r) => <RedacaoCard key={r.id} redacao={r} />)
      )}
    </div>
  );
}