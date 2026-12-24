/* Tela dos desafios. Aluno: cartão na aba Treino, lista, detalhe, sessão do dia e resultado. Direção: ficha do aluno e aba Banco.
   Só aparece quando o servidor já conhece os desafios (p.desafiosConferir). */
const DS_ = { ver: null };       // desafio aberto na tela
const nDes = (D, v) => v + ' ' + (v === 1 ? D.teste.um : D.teste.u);
const valorFinal = (D, k, v) => k === 'corrida5k' ? `5 km em ${v} min` : k === 'mobilidade' ? `rigidez ${v} de 10` : nDes(D, v);
const resumoDes = x => { const D = DESAFIOS[x.des]; return x.des === 'corrida5k' ? valorFinal(D, x.des, x.final) : x.des === 'mobilidade' ? `Rigidez: de ${x.teste} para ${x.final}` : ['flexoes', 'agachamentos'].indexOf(x.des) >= 0 ? `${nDes(D, x.final)} no dia final` : `De ${x.teste} para ${nDes(D, x.final)}`; };
const barraDes = x => `<div class="mesb" style="border:0;padding:0;margin:10px 0 14px"><i style="margin:0"><u style="width:${100 * x.passo / x.total}%"></u></i></div>`;
const quandoAbre = iso => { const d = Math.round((Date.parse(iso) - Date.parse(hojeISO())) / 864e5); return d <= 0 ? '' : d === 1 ? 'amanhã' : 'dia ' + br(iso); };
const hojeISO = () => DEMO && demo ? demo.hoje() : new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const itensDes = L => `<ul class="vlist">${L.map(([id, d]) => `<li><button class="vx" data-x="${id}" data-d="${esc(d)}">${fig(id)}<span class="nm">${esc(EX[id].nome)}<small>${esc(d)}</small></span><span class="vgo"></span></button></li>`).join('')}</ul>`;
const ligarItens = r => $$('[data-x]', r).forEach(b => b.onclick = () => folhaEx(b.dataset.x, b.dataset.d, ''));
const voltarTreino = () => { S.aba = 'treino'; telaAluno(); window.scrollTo(0, 0); };

/* cartão na aba Treino */
function cartaoDesafio(p) {
  if (!p.desafiosConferir) return ''; const x = p.desafio;
  if (!x) return `<h2><span class="ci"></span>Desafios</h2><button class="vx" data-des="lista" style="border-top:1px solid var(--line)">${fig('flexao')}<span class="nm">Escolha um desafio<small>${Object.keys(DESAFIOS).length} opções para somar ao seu treino</small></span><span class="vgo"></span></button>`;
  const D = DESAFIOS[x.des], P = D.passos(x.base, x.variacao), s = P[x.passo], q = quandoAbre(x.abre);
  return `<h2><span class="ci"></span>Seu desafio</h2><button class="vx" data-des="atual" style="border-top:1px solid var(--line)">${fig(D.capa)}<span class="nm">${esc(D.nome)}<small>${x.situacao === 'espera' ? `Esperando o ${PROF} conferir` : q ? `Feito. Próxima sessão ${q}` : `Hoje: ${esc(s.t.toLowerCase())}`}</small></span>${x.situacao === 'ativo' && !q ? '<span class="tag y">hoje</span>' : ''}<span class="vgo"></span></button>`;
}
function ligarDesafio(r) { $$('[data-des]', r).forEach(b => b.onclick = () => b.dataset.des === 'lista' ? telaDesafios() : telaDesafio()); }

function telaDesafios() {
  const p = S.p, feitos = p.desafiosFeitos;
  $('#main').innerHTML = `<button class="link vback" id="vt">← Treino</button><h1>Desafios</h1><p class="sub">Escolha um por vez. Ele soma ao seu treino, não substitui.</p>
    ${Object.keys(DESAFIOS).map(k => { const D = DESAFIOS[k]; return `<button class="vx" data-k="${k}">${fig(D.capa)}<span class="nm">${esc(D.nome)}<small>${esc(D.dias)} · ${esc(D.ritmo.split(',')[0])}</small></span>${p.desafiosConferir.indexOf(k) >= 0 ? `<span class="tag">${PROF} confere</span>` : ''}<span class="vgo"></span></button>`; }).join('')}
    ${feitos.length ? `<h2><span class="sq"></span>Concluídos</h2>${feitos.map(x => `<div class="item"><span class="nm">${esc(DESAFIOS[x.des].nome)}<small>${esc(resumoDes(x))} · ${br(x.fim)}</small></span></div>`).join('')}` : ''}`;
  window.scrollTo(0, 0); figs($('#main')); $('#vt').onclick = voltarTreino; $$('[data-k]').forEach(b => b.onclick = () => telaEscolha(b.dataset.k));
}
/* detalhe e teste de entrada */
function telaEscolha(k) {
  const D = DESAFIOS[k], conf = S.p.desafiosConferir.indexOf(k) >= 0, t = D.teste;
  $('#main').innerHTML = `<button class="link vback" id="vt">← Desafios</button><h1>${esc(D.nome)}</h1><p class="sub">${esc(D.chama)}</p><div class="vbig" id="dv"></div>
    <dl class="kv" style="margin:16px 0"><dt>Duração</dt><dd>${esc(D.dias)}</dd><dt>Ritmo</dt><dd>${esc(D.ritmo)}</dd><dt>Meta</dt><dd>${esc(D.alvo)}</dd></dl><p>${esc(D.sobre)}</p>
    <h2><span class="ci"></span>Seu ponto de partida</h2><form id="df">${D.varia ? `<p style="margin:0 0 8px;font-weight:600">${esc(D.varia.p)}</p>${chips('dva', D.varia.L)}<p class="sub" style="font-size:14px;margin:4px 0 16px">${esc(D.varia.dica)}</p>` : ''}
    <label class="field"><span style="color:var(--ink);font-weight:600;font-size:16px">${esc(t.p)}</span><input id="dt" type="tel" inputmode="numeric" maxlength="3" autocomplete="off"></label><p class="sub" style="font-size:14px;margin-top:-6px">${esc(t.dica)}${t.ex ? ` <button type="button" class="link" id="dx">Ver o movimento</button>` : ''}</p>
    ${conf ? `<div class="comoe"><b>O ${PROF} confere antes</b>Pela sua avaliação, este desafio pede um cuidado a mais. Você escolhe agora e ele libera ou sugere outro.</div>` : ''}
    <div class="msg" id="dm" role="alert"></div><button class="btn full" id="dc">${conf ? 'Pedir este desafio' : 'Começar desafio'}</button></form><p class="foot">Dor no peito, tontura ou falta de ar fora do normal: pare e procure atendimento.</p>`;
  window.scrollTo(0, 0); vfFigura($('#dv'), EX[D.capa]); $('#vt').onclick = telaDesafios; if ($('#dx')) $('#dx').onclick = () => folhaEx(t.ex, 'Teste: o máximo com boa técnica', '');
  const v = D.varia ? escolha($('#main'), '#dva') : { v: '' };
  $('#df').onsubmit = e => { e.preventDefault(); if (D.varia && !v.v) { $('#dm').textContent = 'Escolha como você vai fazer.'; return; } com($('#dc'), async () => { const r = await api('desafioComecar', S.tk, { des: k, teste: $('#dt').value, variacao: v.v }); S.p = await api('painel', S.tk); toast(r.espera ? `O ${PROF} vai conferir` : 'Desafio começado'); telaDesafio(); }, $('#dm')); };
}
/* sessão do dia */
function telaDesafio() {
  const x = S.p.desafio; if (!x) return telaDesafios();
  if (!$('#main')) telaAluno();
  const D = DESAFIOS[x.des], P = D.passos(x.base, x.variacao), s = P[x.passo], q = quandoAbre(x.abre), espera = x.situacao === 'espera', dor = espera && x.feitos;
  const semanas = [...new Set(P.map(y => y.sem))];
  $('#main').innerHTML = `<button class="link vback" id="vt">← Treino</button><h1>${esc(D.nome)}</h1><p class="sub" style="margin:0">Sessão ${x.passo + 1} de ${x.total}</p>${barraDes(x)}
    ${espera ? `<div class="comoe"><b>${dor ? 'Desafio em pausa' : `Esperando o ${PROF}`}</b>${dor ? `Você relatou dor. O ${PROF} vai falar com você antes de seguir.` : 'Ele confere sua avaliação e libera, ou sugere outro.'}</div>${waBt(WHATS, `Oi, ${PROF}! Aqui é ${prim(S.p.nome)}. ${dor ? 'Senti dor no' : 'Pedi o'} desafio ${D.nome}. `, 'Falar com ' + PROF, 'btn full')}` : `
    <h2><span class="ci"></span>${q ? 'Próxima sessão, ' + q : 'Hoje'}: ${esc(s.t.toLowerCase())}</h2>${x.repete ? '<p class="vfmt">A mesma sessão de novo, até você completar.</p>' : ''}${itensDes(s.itens)}<div class="comoe" style="margin-top:12px">${esc(s.n)}</div>
    ${q ? '<p class="sub">O descanso faz parte do plano.</p>' : `<button class="btn full" id="dr">${s.fim || s.teste ? 'Registrar resultado' : 'Registrar sessão'}</button>`}`}
    <h2><span class="sq"></span>O plano inteiro</h2>${semanas.map(w => `<details class="ses"><summary><span class="nm">${P[P.length - 1].sem === w && P.filter(y => y.sem === w).length === 1 ? 'Final' : 'Semana ' + w}<small>${plural(P.filter(y => y.sem === w).length, 'sessão', 'sessões')}${s.sem === w ? ' · você está aqui' : ''}</small></span><span class="vgo" style="transform:rotate(135deg)"></span></summary>${P.map((y, i) => [y, i]).filter(([y]) => y.sem === w).map(([y, i]) => passoTxt(y, i, i < x.passo)).join('')}</details>`).join('')}
    <p class="foot">Sentiu dor? Pare e registre. Dor no peito, tontura ou falta de ar fora do normal: procure atendimento.</p><p style="text-align:center;margin-top:18px"><button class="link" id="dq">${espera && !dor ? 'Cancelar pedido' : 'Sair deste desafio'}</button></p>`;
  window.scrollTo(0, 0); figs($('#main')); ligarItens($('#main')); $('#vt').onclick = voltarTreino; if ($('#dr')) $('#dr').onclick = () => folhaDesafio(x, D, s);
  $('#dq').onclick = () => folha(`<h3>Sair do desafio?</h3><p class="sub">Você pode começar outro depois. Este volta para o início.</p><div class="msg" id="qm"></div><div class="row"><button class="btn out" id="qn">Continuar nele</button><button class="btn" id="qs">Sair</button></div>`, (d, f) => { $('#qn', d).onclick = f; $('#qs', d).onclick = () => com($('#qs', d), async () => { await api('desafioSair', S.tk); S.p = await api('painel', S.tk); f(); telaDesafios(); }, $('#qm', d)); });
}
const passoTxt = (y, i, ok) => `<div class="item"><span class="num" style="${ok ? 'color:var(--g2)' : ''}">${i + 1}</span><span class="nm">${esc(y.t)}${ok ? ' <span class="tag">feita</span>' : ''}<small>${esc(y.itens.map(([e, d]) => EX[e].nome + ' ' + d).join(' · '))}</small></span></div>`;
function folhaDesafio(x, D, s) {
  const num = s.teste || s.fim, perg = s.fim && s.fp || (num ? D.teste.p.replace('você faz hoje', 'você fez').replace('você faz', 'você fez').replace('você segura', 'você segurou') : '');
  folha(`<h3>${num ? 'Seu resultado' : 'Como foi a sessão?'}</h3>${num ? `<label class="field"><span>${esc(perg)}</span><input id="rv" type="tel" inputmode="numeric" maxlength="4" autocomplete="off"></label>` : chips('rr', [['sobrou', 'Completei com folga'], ['certo', 'Completei'], ['nao', 'Não completei']])}
    <p style="margin:14px 0 6px;font-weight:600">Sentiu alguma dor?</p>${chips('rd', [['nao', 'Não, ou só cansaço muscular'], ...ANAM.limites, ['outra', 'Outra']])}<div id="rdm"></div><div class="msg" id="rm" role="alert"></div><div class="row"><button class="btn out" id="rf">Voltar</button><button class="btn" id="rs">Registrar</button></div>`, (d, f) => {
    const r = num ? { v: 'certo' } : escolha(d, '#rr'), o = escolha(d, '#rd', false, st => { $('#rdm', d).innerHTML = st.v !== 'nao' ? `<p class="vcui">O desafio fica em pausa até o ${PROF} falar com você.</p>` : ''; });
    $('#rf', d).onclick = f;
    $('#rs', d).onclick = () => { if (!r.v || !o.v) { $('#rm', d).textContent = num ? 'Responda sobre a dor.' : 'Responda as duas perguntas.'; return; } com($('#rs', d), async () => {
      const z = await api('desafioRegistrar', S.tk, { id: x.id, passo: x.passo, res: r.v, valor: num ? $('#rv', d).value : '', dor: o.v === 'nao' ? '' : o.v }); S.p = await api('painel', S.tk); f();
      if (z.fim) { voltarTreino(); folhaFim(S.p.desafiosFeitos[0]); } else { telaDesafio(); toast(z.espera ? `O ${PROF} vai ver seu registro` : z.repete ? 'Registrado. A sessão se repete' : 'Sessão registrada'); }
    }, $('#rm', d)); };
  });
}
function folhaFim(x) {
  const D = DESAFIOS[x.des];
  folha(`<div class="fun"><h3>Desafio concluído</h3><p class="sub">${esc(D.nome)}</p><div class="nova"><b style="font-size:24px;margin:0">${esc(resumoDes(x))}</b></div><p class="sub">${plural(x.feitos, 'sessão registrada', 'sessões registradas')} desde ${br(x.inicio)}.</p>${botaoFoto('Enviar foto ao ' + PROF)}<button class="btn out full" id="ok" style="margin-top:10px">Escolher outro desafio</button><p style="margin:14px 0 0"><button class="link" id="ff">Fechar</button></p></div>`, (d, f) => { $('#ff', d).onclick = f; $('#ok', d).onclick = () => { f(); telaDesafios(); }; ligarFoto(d, f); });
}

/* ---------- direção ---------- */
function htmlDesafios(a) {
  if (!a.desafios) return ''; const x = a.desafios.find(y => y.situacao === 'ativo' || y.situacao === 'espera'), H = a.desafios.filter(y => y !== x); if (!x && !H.length) return '';
  const ini = y => { const D = DESAFIOS[y.des]; return `começou com ${valorFinal(D, y.des === 'corrida5k' ? '' : y.des, y.teste)}${y.variacao ? ', ' + EX[y.variacao].nome.toLowerCase() : ''}`; };
  return `<h2><span class="ci"></span>Desafio</h2>${x ? `${x.situacao === 'espera' ? `<div class="nova" style="margin-top:0"><b>${esc(DESAFIOS[x.des].nome)}</b><p>${esc(x.motivo)}. ${esc(ini(x)[0].toUpperCase() + ini(x).slice(1))}.</p><button class="btn full" id="dl">${x.feitos ? 'Conversei, pode continuar' : 'Liberar desafio'}</button><p style="text-align:center;margin:10px 0 0"><button class="link" id="de" style="color:#111">Encerrar este desafio</button></p></div>` : `<div class="item"><span class="nm">${esc(DESAFIOS[x.des].nome)}<small>Sessão ${x.passo + 1} de ${x.total} · ${esc(ini(x))}</small></span><button class="link" id="de">Encerrar</button></div>`}` : ''}${H.map(y => `<div class="item"><span class="nm">${esc(DESAFIOS[y.des].nome)}<small>${y.situacao === 'concluido' ? esc(resumoDes(y)) : `Saiu na sessão ${y.passo + 1} de ${y.total}`} · ${br(y.fim)}</small></span></div>`).join('')}`;
}
function ligarDesafiosDir(a, ab) {
  const x = (a.desafios || []).find(y => y.situacao === 'ativo' || y.situacao === 'espera'); if (!x) return;
  if ($('#dl')) $('#dl').onclick = () => com($('#dl'), async () => { await api('dirDesafio', S.tk, x.id, true); await ab(); toast('Desafio liberado'); }); if ($('#de')) $('#de').onclick = () => com($('#de'), async () => { await api('dirDesafio', S.tk, x.id, false); await ab(); toast('Desafio encerrado'); });
}
/* protocolos para conferir, na aba Banco */
const listaDesafiosDir = () => `<h2><span class="ci"></span>Desafios${DESAFIOS_STATUS === 'proposta' ? ' <span class="tag y">em validação</span>' : ''}</h2>${Object.keys(DESAFIOS).map(k => `<button class="vx" data-dk="${k}">${fig(DESAFIOS[k].capa)}<span class="nm">${esc(DESAFIOS[k].nome)}<small>${esc(DESAFIOS[k].dias)} · ${esc(DESAFIOS[k].ritmo)}</small></span><span class="vgo"></span></button>`).join('')}<h2><span class="sq"></span>Treinos</h2>`;
const EXEMPLOS = { abdomen: [20, 45, 90], flexoes: [6, 15, 30], barras: [0, 2, 6], agachamentos: [12, 25, 45], corrida5k: [0, 5, 10], mobilidade: [5] };
function folhaProtocolo(k) {
  const D = DESAFIOS[k], E = EXEMPLOS[k]; let b = E[0];
  folha(`<h3>${esc(D.nome)}</h3><p class="sub">${esc(D.sobre)}</p><p style="margin:0 0 6px;font-weight:600">Plano para quem começa com</p>${chips('pe', E.map(v => [v, nDes(D, v)]))}<div id="pl"></div><button class="btn full" id="pf" style="margin-top:14px">Fechar</button>`, (d, f) => {
    const ver = () => { const P = D.passos(b, ''), i0 = D.comeco ? D.comeco(b) : 0; $('#pl', d).innerHTML = `<p class="sub" style="font-size:14px;margin-top:10px">Espera o seu OK quando há condição de saúde, 65 anos ou mais, ou dor em: ${D.evita.map(z => rotulo('limites', z).toLowerCase()).join(', ')}.</p>` + P.map((y, i) => i < i0 ? '' : (i === i0 || P[i - 1].sem !== y.sem ? `<div class="lbl" style="font-weight:600;margin:14px 0 0">Semana ${y.sem}</div>` : '') + passoTxt(y, i) + `<p class="sub" style="font-size:13px;margin:4px 0 8px 32px">${esc(y.n)}</p>`).join(''); };
    $$('#pe .chip', d).forEach((c, i) => { c.setAttribute('aria-pressed', !i); c.onclick = () => { b = +c.dataset.v; $$('#pe .chip', d).forEach(z => z.setAttribute('aria-pressed', z === c)); ver(); }; }); ver(); $('#pf', d).onclick = f;
  });
}
