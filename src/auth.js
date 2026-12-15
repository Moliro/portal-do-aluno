const CHAVE = "portal_sessao";

export function salvarSessao(sessao) {
  localStorage.setItem(CHAVE, JSON.stringify(sessao));
}
export function lerSessao() {
  const texto = localStorage.getItem(CHAVE);
  return texto ? JSON.parse(texto) : null;
}
export function sair() {
  localStorage.removeItem(CHAVE);
}
