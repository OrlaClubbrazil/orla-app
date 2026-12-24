/* Guarda os dados na memória do navegador: só para a demonstração e os testes. Não vai para o Apps Script. */
function memoria(estado) {
  const B = estado || { Alunos: [], Series: [], Treinos: [], Recados: [], Config: [], Fotos: [], Comentarios: [], Indicacoes: [], Pagamentos: [], Desafios: [], Avisos: [], dia: 0 }, img = {}, tent = {};
  const data = () => new Date(Date.now() + B.dia * 864e5), h = s => { let a = 5381, b = 52711; for (const c of String(s)) { a = (a * 33) ^ c.charCodeAt(0); b = (b * 31) ^ c.charCodeAt(0); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
  let q = 0;
  return {
    B, ler: n => B[n].map(r => ({ ...r })), inserir: (n, o) => { B[n].push({ ...o }); }, mudar: (n, id, p) => { Object.assign(B[n].find(r => r.id === id) || {}, p); }, apagar: (n, campo, v) => { B[n] = B[n].filter(r => r[campo] !== v); },
    hoje: () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(data()), agora: () => data().toISOString(), ms: () => Date.now(),
    id: () => 'i' + (++q).toString(36) + Math.random().toString(36).slice(2, 8), assinar: s => h('demo' + s), hash: h, trava: f => f(), sorte: n => Math.floor(Math.random() * n),
    tentativas: k => tent[k] || 0, erroTentativa: k => { tent[k] = (tent[k] || 0) + 1; }, zerarTentativas: k => { delete tent[k]; }, guardarFoto: (id, d) => { img[id] = d; return id; }, lerFoto: a => img[a] || '', apagarFoto: a => { delete img[a]; }, chaveAviso: () => '', enviarAvisos: L => L.map(() => 201), pinDirecaoHash: () => h('dir:0000'), avancar: d => { B.dia += d; }
  };
}
