/* Tela da consultoria: aluno (avaliação, treino, progresso, recados) e direção (alunos, banco, recados, ajustes). */
const API_URL = 'https://script.google.com/macros/s/AKfycbxqtFi9Za9Wcm9aRm1NChd9LNWIGMOYM42EWoHezyKLGUHkNiU_z-3LTGKkDSeFbIwK/exec';   // Apps Script da planilha Orla Consultoria. Vazio = demonstração com dados fictícios
const WHATS = '5527999886423';         // WhatsApp que recebe as dúvidas
const PROF = 'Pedro', PROF_NOME = 'Pedro Muniz';
const FOTO = 'pedro.jpg';                       // foto do professor, quadrada (ex.: 'pedro.jpg'). Vazio = telas sem foto
const LINK = location.origin.indexOf('http') === 0 ? location.origin + location.pathname : '';
const DEMO = !API_URL;

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const br = iso => iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) : '';
const prim = n => String(n || '').trim().split(/\s+/)[0];
const kg = v => String(v).replace('.', ',') + ' kg';
const reais = v => 'R$ ' + Number(v).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+,)/g, '.');
const brA = iso => br(iso) + '/' + iso.slice(2, 4);
const plural = (n, s, p) => n + ' ' + (n === 1 ? s : p);
const tel = t => t.length === 11 ? `(${t.slice(0, 2)}) ${t.slice(2, 7)}-${t.slice(7)}` : t;
const guarda = { get(k) { try { return localStorage.getItem('orlacons_' + k) || ''; } catch (e) { return ''; } }, set(k, v) { try { v ? localStorage.setItem('orlacons_' + k, v) : localStorage.removeItem('orlacons_' + k); } catch (e) { } } };
const waLink = (n, t) => `https://wa.me/${n}?text=${encodeURIComponent(t)}`;
const waBt = (n, t, r, cls = 'wa hot') => `<a class="${cls}" href="${esc(waLink(n, t))}" target="_blank" rel="noopener">${WA_ICON}${esc(r)}</a>`;
const retrato = (cls = '') => FOTO ? `<img class="prof ${cls}" src="${FOTO}" alt="${cls === 'mini' ? '' : PROF_NOME}">` : '';
const falaBt = (t, cls = 'wa hot') => `<a class="${cls}${FOTO ? ' cf' : ''}" href="${esc(waLink(WHATS, t))}" target="_blank" rel="noopener">${retrato('mini') || WA_ICON}Falar com ${PROF}</a>`;
const comFoto = (html, cls) => FOTO ? `<div class="cfoto">${retrato(cls)}<div>${html}</div></div>` : html;
const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'], mesNome = m => MESES[Number(m.slice(5, 7)) - 1];
const barraMes = m => `<div class="mesb"><div><b>${mesNome(m.mes)}</b><span>${m.feitos >= m.meta ? `Meta batida: ${plural(m.feitos, 'check-in', 'check-ins')}` : `${m.feitos} de ${plural(m.meta, 'check-in', 'check-ins')}`}</span></div><i><u style="width:${Math.min(100, 100 * m.feitos / m.meta)}%"></u></i></div>`;
let toastT; function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600); }
function folha(html, montar) { const d = document.createElement('div'); d.className = 'sheet'; d.innerHTML = `<div class="pn" role="dialog" aria-modal="true">${html}</div>`; d.onclick = e => { if (e.target === d) d.remove(); }; document.body.appendChild(d); montar(d, () => d.remove()); }

/* ---------- quem chega por indicação: o código do link fica guardado até enviar a avaliação ---------- */
{ const c = new URLSearchParams(location.search).get('i'); if (c && /^\w{4,12}$/.test(c)) guarda.set('ind', c); }
/* Link de venda (?novo=1) e de indicação (?i=código): quem ainda não tem acesso cai direto na avaliação, uma vez só; Voltar leva à entrada */
let convidado = ['novo', 'i'].some(k => new URLSearchParams(location.search).has(k));
const LINK_VENDA = LINK && LINK + '?novo=1';

/* ---------- comunicação ---------- */
let nucleoDemo = null;
async function api(fn, ...args) {
  if (DEMO) return JSON.parse(JSON.stringify(nucleoDemo[fn](...args)));
  const r = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn, args }) }).then(x => x.json()).catch(() => { throw new Error('Sem conexão. Tente de novo.'); });
  if (!r.ok) throw new Error(r.erro); return r.r;
}
async function com(botao, f, msg) {        // roda com o botão travado e mostra o erro no lugar certo
  if (botao) botao.disabled = true;
  try { return await f(); } catch (e) {
    if (e.message === 'SESSAO') { sair(); return; }
    if (msg) msg.textContent = e.message; else toast(e.message);
  } finally { if (botao) botao.disabled = false; }
}
const S = { modo: guarda.get('modo') || 'aluno', tk: guarda.get('tk'), aba: '', p: null, d: null };
function entrarCom(modo, tk) { S.modo = modo; S.tk = tk; S.aba = ''; guarda.set('modo', modo); guarda.set('tk', tk); inicio(); }
function sair() { S.tk = ''; S.p = S.d = null; guarda.set('tk', ''); guarda.set('modo', ''); document.querySelectorAll('.sheet').forEach(x => x.remove()); inicio(); }
function topo(direita) { return `<header><span class="mc"><img src="${LOGO}" alt="Orla Club Brazil"><small>Consultoria</small></span>${direita || ''}</header>`; }
function nav(itens) { return `<nav><div class="in">${itens.map(([k, t]) => `<button data-aba="${k}" ${S.aba === k ? 'aria-current="page"' : ''}><i></i>${t}</button>`).join('')}</div></nav>`; }
function ligarNav(f) { $$('nav [data-aba]').forEach(b => b.onclick = () => { S.aba = b.dataset.aba; window.scrollTo(0, 0); f(); }); }
const figs = r => $$('[data-fx]', r).forEach((e, i) => { if (!e.firstChild && EX[e.dataset.fx]) vfFigura(e, EX[e.dataset.fx], (i % 4) * .25); });
const fig = id => `<span class="vfig" data-fx="${esc(id)}"></span>`;
const opcoes = (L, sel, multi) => L.map(([v, t, s]) => `<button type="button" class="op" data-v="${v}" aria-pressed="${multi ? sel.indexOf(v) >= 0 : sel === v}"><i></i><span>${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</span></button>`).join('');

/* Decisão do Pedro (24/12/2026): toda troca de série passa por ele. O servidor no ar ainda nasce em "auto"; grava "ok" uma vez, quando a direção entra.
   Depois disso vale o que estiver em Ajustes. Pode sair quando o Apps Script tiver o padrão novo do nucleo.js. */
async function trocaComOk() {
  if (guarda.get('trocaok') || !S.d) return;
  try { if (S.d.conf.renovacao === 'auto') { await api('dirConfig', S.tk, 'ok'); S.d.conf.renovacao = 'ok'; toast('Toda troca de série agora espera o seu OK'); } guarda.set('trocaok', '1'); } catch (e) { }
}
async function inicio() {
  barraDemo(); const m = $('#app');
  if (!S.tk) { if (convidado) { convidado = false; return anamnese(); } return telaEntrada(); }
  m.innerHTML = topo() + '<p class="empty">Carregando…</p>';
  try { if (S.modo === 'direcao') { S.d = await api('dirCarregar', S.tk); await trocaComOk(); S.aba = S.aba || 'alunos'; telaDirecao(); } else { S.p = await api('painel', S.tk); if (AV.abrir) { AV.abrir = false; if (S.p.serie) S.aba = 'recados'; } S.aba = S.aba || 'treino'; telaAluno(); } }
  catch (e) { if (e.message === 'SESSAO') return sair(); m.innerHTML = topo() + `<p class="empty">${esc(e.message)}</p><button class="btn" id="tn">Tentar de novo</button>`; $('#tn').onclick = inicio; }
}

/* ---------- entrada ---------- */
function telaEntrada(entrar) {     // o login fica fechado: quem chega pela primeira vez não pode achar que precisa de PIN
  $('#app').innerHTML = `<div class="login"><img src="${LOGO}" alt="Orla Club Brazil"><div class="art" aria-hidden="true"><span class="c"></span><span></span><span class="q"></span><span class="h"></span></div>
    <h1 class="tt">Seu treino de academia, montado para você.</h1>
    <p class="sub">Responda uma avaliação de 5 minutos. O professor ${PROF_NOME} analisa suas respostas antes de liberar seu treino, com o Sistema Orla.</p>
    <b style="display:block;margin-bottom:12px">Primeira vez aqui?</b><button class="btn full" id="nv">Fazer minha avaliação</button><hr class="sep">
    <b style="display:block;margin-bottom:12px">Já fez a avaliação?</b><button class="btn out full" id="ja"${entrar ? ' hidden' : ''}>Entrar com meu PIN</button>
    <form id="fe"${entrar ? '' : ' hidden'}>
    <label class="field"><span>WhatsApp com DDD</span><input id="et" type="tel" inputmode="tel" autocomplete="tel" placeholder="(27) 99999-9999"></label>
    <label class="field"><span>PIN</span><input id="ep" type="password" inputmode="numeric" autocomplete="current-password" maxlength="6"></label>
    <div class="msg" id="em"></div><button class="btn out full" id="eb">Entrar</button></form>
    <p style="margin-top:26px;text-align:center"><button class="link" id="eq">Sou da equipe</button></p></div>`;
  $('#nv').onclick = () => anamnese(); $('#ja').onclick = () => { $('#ja').hidden = true; $('#fe').hidden = false; $('#et').focus(); };
  $('#fe').onsubmit = e => { e.preventDefault(); com($('#eb'), async () => entrarCom('aluno', (await api('entrar', $('#et').value, $('#ep').value)).token), $('#em')).then(() => { const m = $('#em'); if (m && /não conferem/.test(m.textContent)) { m.innerHTML = `${esc(m.textContent)}<br>Primeira vez aqui? O PIN é criado no fim da avaliação. <button type="button" class="link" id="en">Fazer minha avaliação</button>`; $('#en').onclick = () => anamnese(); } }); };
  $('#eq').onclick = () => folha(`<h3>Área da equipe</h3><form id="fd"><label class="field"><span>Senha</span><input type="password" id="sd" autocomplete="current-password"></label>${DEMO ? '<p class="sub">Na demonstração, a senha é 0000.</p>' : ''}<div class="msg" id="sm"></div><button class="btn full" id="sb">Entrar</button></form>`, (d, f) => {
    $('#sd', d).focus(); $('#fd', d).onsubmit = e => { e.preventDefault(); com($('#sb', d), async () => { const r = await api('entrarDirecao', $('#sd', d).value); f(); entrarCom('direcao', r.token); }, $('#sm', d)); };
  });
}

/* Perguntas que deixam o treino com a cara da pessoa. A mesma lista serve para a avaliação e para quem já é aluno.
   [campo, pergunta, explicação, várias respostas?, máximo] */
const PREFS = [
  ['carga', 'Que carga você usa hoje no treino?', 'Isso mostra seu condicionamento. Pense nas últimas semanas.'],
  ['impacto', 'Como seu corpo lida com saltos e corrida?', 'Vale para corda, saltos, burpee e corrida.'],
  ['divisao', 'Você gosta de treinar superior e inferior juntos ou separados?', 'Superior é peito, costas, ombros e braços. Inferior é perna e glúteo.'],
  ['focos', 'Quer dar mais atenção a alguma região?', 'Escolha até duas. O corpo todo é treinado de qualquer forma.', 1, 2],
  ['menos', 'Tem alguma região que você prefere treinar menos?', 'Ela continua no treino, só que na medida.', 1],
  ['estilo', 'O que você mais gosta de usar no treino?', 'Marque quantos quiser.', 1],
  ['pesos', 'Além de halteres, o que você tem para usar?', 'Marque tudo o que a sua academia tem.', 1],
  ['variar', 'Você prefere repetir ou variar os treinos?', 'Repetir ajuda a ver a carga subir. Variar deixa a semana menos repetitiva.'],
  ['evitar', 'Tem exercício que você não gosta ou não se sente bem fazendo?', 'Se não tiver, marque a última opção.', 1]
];
const opPrefs = k => k === 'focos' ? ANAM.foco.map(o => o[0] === 'geral' ? ['geral', 'Não, o corpo todo por igual'] : o) : ANAM[k], neutra = v => v === 'nenhuma' || v === 'geral';
function ligarOpcoes(raiz, R, k, multi, max, depois) {
  const B = $$('.op', raiz); B.forEach(b => b.onclick = () => { const v = b.dataset.v;
    if (!multi) R[k] = v; else { const L = R[k] || [], on = L.indexOf(v) < 0; R[k] = !on ? L.filter(x => x !== v) : neutra(v) ? [v] : L.filter(x => !neutra(x)).concat(v).slice(-(max || 99)); }
    B.forEach(x => x.setAttribute('aria-pressed', multi ? R[k].indexOf(x.dataset.v) >= 0 : x.dataset.v === R[k])); if (depois) depois(); });
}

/* ---------- anamnese: uma pergunta por tela ---------- */
function anamnese() {
  const R = { limites: [], saude: [], objecoes: [], cardio: [] }; let i = 0;
  const uma = (k, t, s) => ({ t, s, h: () => opcoes(ANAM[k], R[k]), l: () => $$('#q .op').forEach(b => b.onclick = () => { R[k] = b.dataset.v; $$('#q .op').forEach(x => x.setAttribute('aria-pressed', x === b)); setTimeout(ir, 180, 1); }), ok: () => R[k] ? 1 : 'Escolha uma opção.' });
  const varias = (k, t, s, rot, dica) => ({ t, s, pular: 1, h: () => opcoes(ANAM[k], R[k], true) + `<label class="field" style="margin-top:14px"><span>${rot}</span><textarea id="tx" maxlength="400" placeholder="${dica}">${esc(R[k + 'Txt'])}</textarea></label>`,
    l: () => $$('#q .op').forEach(b => b.onclick = () => { const v = b.dataset.v, on = R[k].indexOf(v) < 0; R[k] = v === 'nenhuma' ? (on ? [v] : []) : R[k].filter(x => x !== v && x !== 'nenhuma').concat(on ? [v] : []); $$('#q .op').forEach(x => x.setAttribute('aria-pressed', R[k].indexOf(x.dataset.v) >= 0)); }), ler: () => { R[k + 'Txt'] = $('#tx').value; }, ok: () => 1 });
  const pref = k => { const [, t, sub, multi, max] = PREFS.find(x => x[0] === k); return { t, s: sub, h: () => opcoes(opPrefs(k), multi ? R[k] || [] : R[k], !!multi) + (k === 'evitar' ? `<label class="field" style="margin-top:14px"><span>Algum outro? Conte aqui</span><textarea id="tx" maxlength="300" placeholder="Ex.: não me sinto bem na cadeira extensora">${esc(R.evitarTxt)}</textarea></label>` : ''), l: () => ligarOpcoes($('#q'), R, k, multi, max, multi ? null : () => setTimeout(ir, 180, 1)), ler: () => { if (k === 'evitar') R.evitarTxt = $('#tx').value; }, ok: () => (multi ? (R[k] || []).length : R[k]) ? 1 : 'Escolha uma opção.' }; };
  const Q = [
    { t: 'Vamos nos conhecer', s: 'Seu WhatsApp será também o seu login.', h: () => `<label class="field"><span>Nome completo</span><input id="qn" type="text" autocomplete="name" value="${esc(R.nome)}"></label><label class="field"><span>WhatsApp com DDD</span><input id="qt" type="tel" inputmode="tel" autocomplete="tel" placeholder="(27) 99999-9999" value="${esc(R.tel)}"></label><label class="field"><span>Idade</span><input id="qi" type="tel" inputmode="numeric" maxlength="3" value="${esc(R.idade)}"></label><input id="qs" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px">`, l: () => { }, ler: () => { R.nome = $('#qn').value.trim(); R.tel = $('#qt').value; R.idade = $('#qi').value.trim(); R.site = $('#qs').value; },
      ok: () => R.nome.length < 3 ? 'Escreva seu nome.' : !/^(55)?\d{10,11}$/.test(R.tel.replace(/\D/g, '')) ? 'Confira o WhatsApp com DDD.' : !(R.idade >= 12 && R.idade <= 100) ? 'Confira a idade.' : 1 },
    uma('objetivo', 'Qual é o seu principal objetivo?', 'Escolha o que mais importa agora.'), pref('focos'), pref('menos'),
    uma('nivel', 'Como você se vê na academia?', ''), uma('tempo', 'E como está sua rotina de treino?', ''), uma('local', 'Onde você vai treinar?', ''),
    { ...varias('cardio', 'Quais destes a sua academia tem?', 'Marque todos. Isso ajuda o Pedro a planejar o final de cada treino com o que existe aí.', 'Tem outro aparelho?', 'Ex.: esteira curva'), ok: () => R.cardio.length ? 1 : 'Marque pelo menos uma opção. Se não tiver nada disso, escolha a última.' },
    pref('carga'), pref('impacto'), pref('pesos'), pref('estilo'),
    uma('freq', 'Quantas vezes por semana dá para treinar?', 'Pense na sua semana real, não na ideal.'), pref('divisao'), uma('minutos', 'Quanto tempo você tem por treino?', 'Conte só o tempo de treino, sem o deslocamento.'), uma('espera', 'Entre uma série e outra, o que você prefere?', 'Isso define os descansos e se o treino junta exercícios em sequência.'), uma('gosto', 'E quanto você gosta de treinar?', 'Pode ser sincero(a). Quem prefere treino rápido recebe um treino mais curto e mais denso.'), pref('variar'), pref('evitar'),
    varias('limites', 'Tem dor ou limitação em alguma região?', 'Marque as que tiver. Se não tiver, é só continuar.', 'Conte mais, se quiser', 'Ex.: dói ao agachar fundo'),
    { t: 'Conte mais sobre o ombro', s: 'Isso define a mobilidade, a ativação e a força do seu treino.', se: () => R.limites.indexOf('ombro') >= 0,
      h: () => [['ombroLado', 'Qual ombro?'], ['ombroTempo', 'Há quanto tempo incomoda?'], ['ombroMov', 'O que dói ou trava? Marque todos.'], ['ombroDor', 'No pior momento, quanto dói?']].map(([k, t]) => `<p style="margin:18px 0 8px;font-weight:600">${t}</p><div class="chips" style="flex-wrap:wrap">${ANAM[k].map(([v, r]) => `<button type="button" class="chip" data-o="${k}" data-v="${v}" aria-pressed="${k === 'ombroMov' ? (R[k] || []).indexOf(v) >= 0 : R[k] === v}">${r}</button>`).join('')}</div>`).join(''),
      l: () => $$('#q [data-o]').forEach(b => b.onclick = () => { const k = b.dataset.o, v = b.dataset.v; if (k === 'ombroMov') { const a = R[k] || []; R[k] = a.indexOf(v) >= 0 ? a.filter(x => x !== v) : a.concat(v); } else R[k] = v; $$(`#q [data-o="${k}"]`).forEach(x => x.setAttribute('aria-pressed', k === 'ombroMov' ? R[k].indexOf(x.dataset.v) >= 0 : R[k] === x.dataset.v)); }),
      ok: () => R.ombroLado && R.ombroTempo && R.ombroDor ? 1 : 'Responda qual ombro, há quanto tempo e quanto dói.' },
    { ...uma('dorTipo', 'Como é essa dor ou limitação?', 'Se for forte ou recente, procure um médico ou fisioterapeuta. O ' + PROF + ' também fala com você antes de liberar o treino.'), se: () => R.limites.length > 0 },
    varias('saude', 'Alguma destas situações vale para você?', 'Se marcar alguma, seu treino começa mais leve e o ' + PROF + ' fala com você antes de liberar.', 'Conte mais, se quiser', 'Ex.: tomo remédio para pressão'),
    varias('objecoes', 'O que costuma atrapalhar seu treino?', 'Isso ajuda a montar algo que caiba na sua vida.', 'Algo mais que a gente deva saber?', 'Ex.: não gosto de esteira'),
    { t: 'Crie seu PIN', s: 'De 4 a 6 números, para entrar no app.', h: () => `<label class="field"><span>PIN</span><input id="qp" type="tel" inputmode="numeric" maxlength="6" autocomplete="new-password"></label><button type="button" class="op" id="qa" aria-pressed="${!!R.aceite}"><i></i><span style="font-weight:400;font-size:15px">Autorizo o uso destas respostas, inclusive as de saúde, só para montar e acompanhar meu treino. Elas ficam restritas à equipe e posso pedir a exclusão quando quiser.</span></button>`, l: () => { $('#qa').onclick = () => { R.aceite = !R.aceite; $('#qa').setAttribute('aria-pressed', R.aceite); }; }, ler: () => { R.pin = $('#qp').value.trim(); }, ok: () => !/^\d{4,6}$/.test(R.pin) ? 'O PIN precisa ter de 4 a 6 números.' : !R.aceite ? 'Marque a autorização para continuar.' : 1 }
  ];
  function ir(n) {
    const q = Q[i]; if (q.ler) q.ler();
    if (n > 0) { const o = q.ok(); if (o !== 1) { $('#qm').textContent = o; return; } }
    while (Q[i + n] && Q[i + n].se && !Q[i + n].se()) n += Math.sign(n);
    if (i + n < 0) return telaEntrada();
    if (i + n >= Q.length) return com($('#qv'), async () => { const r = await api('enviarAnamnese', { ...R, indicado: guarda.get('ind') }); guarda.set('ind', ''); entrarCom('aluno', r.token); }, $('#qm'));
    i += n; ver();
  }
  function ver() {
    const q = Q[i], V = Q.filter(x => !x.se || x.se()), v = V.indexOf(q); window.scrollTo(0, 0);
    $('#app').innerHTML = topo(`<span class="who">${v + 1} de ${V.length}</span>`) + `<div class="pg"><i style="width:${100 * (v + 1) / V.length}%"></i></div><h1 style="margin-top:0;text-wrap:balance">${q.t}</h1><p class="sub">${q.s || ''}</p><form id="q">${q.h()}</form><div class="msg" id="qm" role="alert"></div>${i ? '' : '<p style="margin:0 0 14px"><button type="button" class="link" id="qe" style="min-height:44px">Já fiz a avaliação, quero entrar</button></p>'}<div class="pe"><button class="btn out" id="qb">Voltar</button><button class="btn" id="qv">${i === Q.length - 1 ? 'Enviar avaliação' : 'Continuar'}</button></div>`;
    if ($('#qe')) $('#qe').onclick = () => telaEntrada(true);
    q.l(); $('#qb').onclick = () => ir(-1); $('#qv').onclick = () => ir(1); $('#q').onsubmit = e => { e.preventDefault(); ir(1); };
  }
  ver();
}

/* ---------- aluno ---------- */
const PARTES_NOME = [['mob', 'Mobilidade', 'c', 5], ['ativ', 'Ativação', '', 4]];
const doseTxt = l => l.s ? `${l.s}×${l.r}` : l.r;
function telaAluno() {
  const p = S.p, m = $('#app'), fala = falaBt(`Oi, ${PROF}! Aqui é ${prim(p.nome)}, da consultoria. `);
  if (p.situacao !== 'ativo' || !p.serie) {
    const an = p.situacao === 'analise' || p.situacao === 'ativo';
    p.recados.forEach(r => { if (r.id === 'bv') r.texto = comNome(RECEBIDA, p.nome); });      // servidor antigo ainda manda a boas-vindas geral aqui
    m.innerHTML = topo(fala) + `<div class="art" aria-hidden="true" style="margin:34px 0 26px"><span class="c"></span><span class="s"></span><span class="q"></span><span class="h"></span></div><h1>${an ? `Recebido, ${esc(prim(p.nome))}` : 'Seu acesso está pausado'}</h1><p class="sub">${an ? `O ${PROF} vai receber sua avaliação e analisar com cuidado, para individualizar o treino dentro das suas limitações e dos seus objetivos.</p><p class="sub">${p.recados.length ? '' : '<b style="color:var(--ink)">Aguarde o retorno dele em até 2 dias.</b> '}Ele chama você no WhatsApp, e o treino aparece aqui.` : `Para voltar, fale com o ${PROF}. Seu histórico continua guardado.`}</p>${an ? p.recados.map(r => `<div class="rec" style="margin-bottom:16px">${comFoto(`<small>Recado do ${PROF}</small>${esc(r.texto)}`, 'gr')}</div>`).join('') : ''}${an ? cartaoPlano(p.plano) : ''}<button class="btn out full" id="at">Atualizar</button><p style="text-align:center;margin-top:22px"><button class="link" id="sa">Sair</button></p>`;
    ligarPlanos(m); $('#at').onclick = inicio; $('#sa').onclick = sairDoApp; if (an) folhaAparelhos(); return;
  }
  m.innerHTML = topo(fala) + '<main id="main"></main>' + nav([['treino', 'Treino'], ['progresso', 'Progresso'], ['fotos', 'Fotos'], ['indicar', 'Indicar'], ['recados', 'Recados']]);
  ligarNav(telaAluno); ({ treino: abaTreino, progresso: abaProgresso, fotos: abaFotos, indicar: abaIndicar, recados: abaRecados })[S.aba](); figs(m); recadoEmDestaque();
}
/* Quem se cadastrou antes de a avaliação perguntar os aparelhos responde uma vez aqui. Nada muda no treino até o Pedro revisar */
let aparelhosDepois = false;
function folhaAparelhos() {
  if (!S.p.pergunta || aparelhosDepois || $('.sheet')) return folhaPrefs(); let L = []; const um = {};
  const q = (k, t) => `<h3 style="margin:22px 0 10px">${t}</h3><div data-um="${k}">${opcoes(ANAM[k], '')}</div>`;
  folha(`<div class="cfoto quem">${retrato('gr')}<div><b>Mensagem do ${PROF}</b><small>${PROF_NOME}</small></div></div><div class="dtx">Fala, ${esc(prim(S.p.nome))}! Para melhorar nossa consultoria, me responde rapidinho: você prefere treinos mais curtos ou mais longos? Gosta de descansar mais entre as séries? E quais aparelhos tem na sua academia, para eu ser mais assertivo no seu cardio? São só ajustes no seu treino para a gente avançar melhor. Tamo junto, hein! Bora pra cima!</div>
    ${q('gosto', 'Treino mais curto ou mais longo?')}${q('espera', 'E o descanso entre as séries?')}<h3 style="margin:22px 0 4px">Quais aparelhos tem na sua academia?</h3><p class="sub" style="margin:0 0 10px">Marque todos.</p><div id="ap">${opcoes(ANAM.cardio, L, true)}</div><label class="field" style="margin-top:14px"><span>Tem outro aparelho? (opcional)</span><input id="apt" type="text" maxlength="200"></label><div class="msg" id="apm"></div><div class="pe" style="margin-top:10px"><button class="btn out" id="apd">Depois</button><button class="btn" id="aps">Enviar</button></div>`, (d, f) => {
    d.onclick = null; d.firstChild.style.paddingBottom = 0;
    $$('[data-um]', d).forEach(g => $$('.op', g).forEach(b => b.onclick = () => { um[g.dataset.um] = b.dataset.v; $$('.op', g).forEach(x => x.setAttribute('aria-pressed', x === b)); }));
    $$('#ap .op', d).forEach(b => b.onclick = () => { const v = b.dataset.v, on = L.indexOf(v) < 0; L = v === 'nenhuma' ? (on ? [v] : []) : L.filter(x => x !== v && x !== 'nenhuma').concat(on ? [v] : []); $$('#ap .op', d).forEach(x => x.setAttribute('aria-pressed', L.indexOf(x.dataset.v) >= 0)); });
    $('#apd', d).onclick = () => { aparelhosDepois = true; f(); };
    $('#aps', d).onclick = () => !um.gosto || !um.espera || !L.length ? ($('#apm', d).textContent = 'Falta responder: ' + [!um.gosto && 'tamanho do treino', !um.espera && 'descanso', !L.length && 'aparelhos'].filter(Boolean).join(', ') + '.') : com($('#aps', d), async () => { await api('salvarAparelhos', S.tk, L, $('#apt', d).value, um.espera, um.gosto); f(); await inicio();
      folha(`<div class="fun"><h3>Recebi sua resposta</h3><p class="sub">Vou analisar com calma o que muda no seu planejamento. Em até 2 dias te dou um retorno por aqui.${S.p.serie ? ' Até lá, siga seu treino normalmente.' : ''}</p><button class="btn full" id="apk">Combinado</button></div>`, (e, g) => { $('#apk', e).onclick = g; }); }, $('#apm', d));
  });
}
/* Perguntas novas para quem já treina com a gente. Só aparecem quando o Pedro pede, e o treino atual não muda */
let prefsDepois = false;
function folhaPrefs() {
  if (!S.p.pedir || prefsDepois || $('.sheet')) return; const R = {};
  folha(`<div class="cfoto quem">${retrato('gr')}<div><b>Mensagem do ${PROF}</b><small>${PROF_NOME}</small></div></div><div class="dtx">Oi, ${esc(prim(S.p.nome))}! Quero deixar seu próximo planejamento ainda mais com a sua cara. Me responde estas perguntas? Seu treino atual continua igual, e eu analiso tudo com calma antes de mudar qualquer coisa.</div>
    ${PREFS.map(([k, t, sub, multi]) => `<h3 style="margin:22px 0 4px">${t}</h3><p class="sub" style="margin:0 0 10px">${sub}</p><div data-pf="${k}">${opcoes(opPrefs(k), multi ? [] : '', !!multi)}</div>`).join('')}<label class="field" style="margin-top:14px"><span>Algum outro exercício? (opcional)</span><input id="pft" type="text" maxlength="300"></label><div class="msg" id="pfm"></div><div class="pe" style="margin-top:10px"><button class="btn out" id="pfd">Depois</button><button class="btn" id="pfs">Enviar</button></div>`, (d, f) => {
    d.onclick = null; d.firstChild.style.paddingBottom = 0;
    PREFS.forEach(([k, , , multi, max]) => ligarOpcoes($(`[data-pf="${k}"]`, d), R, k, multi, max));
    $('#pfd', d).onclick = () => { prefsDepois = true; f(); };
    $('#pfs', d).onclick = () => { const n = PREFS.filter(([k, , , multi]) => !(multi ? (R[k] || []).length : R[k])).length; if (n) { $('#pfm', d).textContent = n === 1 ? 'Falta responder 1 pergunta.' : `Faltam ${n} perguntas.`; return; }
      com($('#pfs', d), async () => { await api('salvarPreferencias', S.tk, { ...R, evitarTxt: $('#pft', d).value }); f(); await inicio(); folha(`<div class="fun"><h3>Recebi suas respostas</h3><p class="sub">Vou usar isso para planejar sua próxima série. Até lá, siga seu treino normalmente.</p><button class="btn full" id="apk">Combinado</button></div>`, (e, g) => { $('#apk', e).onclick = g; }); }, $('#pfm', d)); };
  });
}
/* Recado que o aluno ainda não confirmou abre grande e só fecha no "Ok, vi". Celular novo mostra só o mais recente */
function recadoEmDestaque() {
  const L = S.p.recados, i = L.findIndex(r => r.id === guarda.get('rec')), novos = i < 0 ? L.slice(0, 1) : L.slice(0, i);
  if ($('.sheet')) return; if (!novos.length) return folhaAparelhos();
  folha(`<div class="cfoto quem">${retrato('gr')}<div><b>${novos.length > 1 ? 'Recados' : 'Recado'} do ${PROF}</b><small>${PROF_NOME}</small></div></div>${novos.map(r => `<div class="dtx"><small>${br(r.data)}${r.meu ? ' · só para você' : ''}</small>${esc(r.texto)}</div>`).join('')}<div class="pe"><button class="btn" id="okv">Ok, vi</button></div>`, (d, f) => {
    d.classList.add('dest'); d.onclick = null; $('#okv', d).onclick = () => { guarda.set('rec', novos[0].id); f(); folhaAparelhos(); };
  });
}
function abaTreino() {
  const p = S.p, g = p.prog, L = p.serie.plano.sessoes, s = L[p.prox], f = Math.min(g.feitos, g.meta), reagiu = reacoes(p.fotos) > Number(guarda.get('fot') || 0);
  const status = p.novaEmAnalise ? `O ${PROF} vai analisar suas respostas com cuidado para planejar a próxima série. O retorno vem em até 2 dias. Enquanto isso, continue nesta.` : g.pode ? '' : g.feitos >= g.meta ? `Treinos completos. A nova série abre em ${plural(g.faltamDias, 'dia', 'dias')}. Continue nesta e busque subir as cargas.` : `${f} de ${g.meta} treinos para a próxima série.`;
  $('#main').innerHTML = `<h1>Oi, ${esc(prim(p.nome))}</h1><p class="sub" style="margin:0">Série ${p.serie.num} · ${esc(p.serie.plano.metodoNome)}</p>
    <div class="dots" style="grid-template-columns:repeat(${g.meta > 8 ? g.meta / 2 : 8},minmax(0,34px))" role="img" aria-label="${f} de ${g.meta} treinos">${[...Array(g.meta)].map((_, i) => `<i class="${i < f ? 'on' : ''}"></i>`).join('')}</div><p class="sub" style="margin:0;font-size:14px">${status}</p>
    ${g.pode && !p.novaEmAnalise ? `<div class="nova"><b>Hora da nova série</b><p>Conte como foram as cargas e o corpo. São três perguntas, e o ${PROF} usa suas respostas na próxima série.</p><button class="btn full" id="nova">Responder agora</button></div>` : ''}
    ${espacoAvisos('treino')}
    ${reagiu ? `<div class="comoe" style="margin-top:14px"><b>O ${PROF} respondeu à sua foto</b><button class="link" id="vf">Ver em Fotos</button></div>` : ''}
    <div class="hoje"><div class="tp">${fig(s.princ[0].ex)}<div><span class="bl ${s.bloco}">${s.bloco}</span><h3 style="margin-top:8px">${esc(s.nome)}</h3><p>${s.rot || BLOCOS[s.bloco]}<br>cerca de ${s.min} min</p></div></div>
    <button class="btn full" id="vai">${p.hojeFeito ? 'Ver o próximo treino' : 'Começar treino'}</button>${p.hojeFeito ? '<p style="margin-top:10px;text-align:center">O treino de hoje já está registrado.</p>' : ''}</div>
    ${barraMes(p.mes)}${cartaoDesafio(p)}${cartaoPlano(p.plano)}
    <h2><span class="sq"></span>Todos os treinos desta série</h2>${L.map((x, i) => `<button class="vx" data-s="${i}"><span class="bl ${x.bloco}">${x.bloco}</span><span class="nm">${esc(x.nome)}<small>${x.rot || BLOCOS[x.bloco]} · ${x.min} min${i === p.prox ? ' · próximo' : ''}</small></span><span class="vgo"></span></button>`).join('')}
    <h2><span class="ci"></span>Como evoluir no mês</h2>${SEMANAS.map(([a, b], i) => `<div class="item"><span class="nm">${a}${Math.min(3, Math.floor(g.dias / 7)) === i ? ' <span class="tag y">agora</span>' : ''}<small>${b}</small></span></div>`).join('')}`;
  ligarAvisos($('#main')); ligarDesafio($('#main')); ligarPlanos($('#main')); $('#vai').onclick = () => telaSessao(p.prox); if ($('#vf')) $('#vf').onclick = () => { S.aba = 'fotos'; window.scrollTo(0, 0); telaAluno(); }; $$('[data-s]').forEach(b => b.onclick = () => telaSessao(+b.dataset.s)); if ($('#nova')) $('#nova').onclick = folhaFechar;
}
function telaSessao(i) {
  const p = S.p, s = p.serie.plano.sessoes[i], chave = 'and_' + p.serie.id + '_' + i, linhas = s.princ.map(l => l.ex).concat(s.metab.itens.map(x => x[0]));
  let A; try { A = JSON.parse(guarda.get(chave) || '{}'); } catch (e) { A = {}; } if (!A.dia || Date.now() - A.dia > 12 * 36e5) A = { dia: Date.now(), f: [], c: {} };
  const salva = () => guarda.set(chave, JSON.stringify(A));
  const simples = L => `<ul class="vlist">${L.map(([id, d]) => `<li><button class="vx" data-x="${id}" data-d="${esc(d)}">${fig(id)}<span class="nm">${esc(EX[id].nome)}<small>${esc(d)}</small></span><span class="vgo"></span></button></li>`).join('')}</ul>`;
  const ln = (k, id, g, t, sub, desc = '') => `<div class="ln${A.f.indexOf(k) >= 0 ? ' on' : ''}" data-l="${k}"><button class="ck" data-k="${k}" aria-pressed="${A.f.indexOf(k) >= 0}" aria-label="Marcar ${esc(EX[id].nome)} como feito"><span class="mk" style="display:block"></span></button><button class="vx" data-x="${id}" data-d="${esc(t)}" data-n="${esc(sub)}" data-carga="${EX[id].eq2 !== 'livre' && EX[id].eq2 !== 'cardio' ? 1 : ''}">${fig(id)}<span class="nm">${g ? `<b>${esc(g)}</b> ` : ''}${esc(EX[id].nome)}<small>${esc(t)}${sub ? `<em>${esc(sub)}</em>` : ''}<span data-cg="${id}">${A.c[id] ? 'hoje: ' + kg(A.c[id]) : p.cargas[id] ? 'última: ' + kg(p.cargas[id]) : ''}</span></small></span></button>${desc}</div>`;
  const grupoDe = l => /[ABC]$/.test(l.g) ? parseInt(l.g, 10) : l.g + '_', grupos = []; s.princ.forEach((l, k) => { const n = grupoDe(l), prox = s.princ[k + 1], bt = descBotao(l.d, !prox || (/volta/.test(l.d) ? !/volta/.test(prox.d) : grupoDe(prox) !== n)), u = grupos[grupos.length - 1]; const h = ln(k, l.ex, l.g, doseTxt(l), [l.d && !bt ? 'descanso ' + l.d : '', l.n].filter(Boolean).join(' · '), bt); u && u.n === n ? u.h.push(h) : grupos.push({ n, h: [h] }); });
  $('#main').innerHTML = `<button class="link vback" id="vt">← Voltar</button><h1>${esc(s.nome)}</h1><p class="sub">Bloco ${s.bloco} · ${s.rot || BLOCOS[s.bloco]} · cerca de ${s.min} min</p>
    ${PARTES_NOME.map(([k, t, c, min], j) => `<h2><span class="vi ${c}"></span>${j + 1}. ${t}<span class="vtm">${min} min</span></h2>${simples(s[k])}`).join('')}
    ${(s.prev || []).length ? `<h2><span class="vi q"></span>Preventivos: ${esc(s.prevDe)}<span class="vtm">3 a 5 min</span></h2><p class="vfmt">Carga leve e sem dor. Complementam o treino e não substituem avaliação médica ou fisioterapia.</p>${simples(s.prev)}` : ''}
    <h2><span class="vi q"></span>3. Parte principal${s.tempo ? `<span class="vtm">${s.tempo}</span>` : ''}</h2><div class="comoe"><b>${esc(s.metodo)}</b>${esc(s.como)}</div>${grupos.map(g => g.h.length > 1 ? `<div class="dup">${g.h.join('')}</div>` : g.h.join('')).join('')}
    <div class="vmet"><h2><span class="vi y"></span>4. Metabólico final<span class="vtm">${s.metab.tempo}</span></h2><p class="vfmt"><b>${esc(s.metab.tipo)}.</b> ${esc(s.metab.formato)}</p>${s.metab.itens.map(([id, d], k) => ln(s.princ.length + k, id, '', d, '')).join('')}</div>
    <h2><span class="vi h"></span>5. Volta à calma<span class="vtm">3 min</span></h2>${simples(s.calma)}
    <p class="foot">Sentiu dor no peito, tontura ou falta de ar fora do normal? Pare o treino e procure atendimento. Outras dores: pare o exercício e fale com o ${PROF}.</p>
    <div class="pe" style="bottom:calc(66px + env(safe-area-inset-bottom,0px))"><div id="desc" class="desc" hidden></div><button class="btn" id="fim"></button></div>`;
  window.scrollTo(0, 0); figs($('#main'));
  ligarDescanso($('#main'), $('#desc'));
  const cont = () => { $('#fim').textContent = p.hojeFeito ? 'Treino de hoje já registrado' : `Concluir treino (${A.f.length} de ${linhas.length})`; $('#fim').disabled = p.hojeFeito || !A.f.length; }; cont();
  $('#vt').onclick = () => { descParar(); telaAluno(); window.scrollTo(0, 0); };
  const marca = (k, on) => { A.f = A.f.filter(x => x !== k).concat(on ? [k] : []); salva(); const e = $(`[data-l="${k}"]`); e.classList.toggle('on', on); $('.ck', e).setAttribute('aria-pressed', on); cont(); };
  $$('.ck').forEach(b => b.onclick = () => { const k = +b.dataset.k; marca(k, A.f.indexOf(k) < 0); });
  $$('#main [data-x]').forEach(b => b.onclick = () => { const id = b.dataset.x, l = b.closest('.ln'); folhaEx(id, b.dataset.d, b.dataset.n, b.dataset.carga ? { v: A.c[id], u: p.cargas[id], salvar: v => { if (v) A.c[id] = v; else delete A.c[id]; salva(); $$(`[data-cg="${id}"]`).forEach(x => x.textContent = v ? 'hoje: ' + kg(v) : ''); marca(+l.dataset.l, true); } } : l ? { feito: () => marca(+l.dataset.l, true) } : null); });
  $('#fim').onclick = () => folhaConcluir(i, A, linhas.length, () => guarda.set(chave, ''));
}
function videoEx(v) { const y = String(v || '').match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/); return y ? `<div class="vvid on"><iframe src="https://www.youtube-nocookie.com/embed/${y[1]}?rel=0" title="Vídeo do exercício" allowfullscreen></iframe></div>` : ''; }
function folhaEx(id, dose, nota, carga) {
  const e = EX[id];
  folha(`<h3 style="margin-bottom:4px">${esc(e.nome)}</h3><p class="sub" style="margin:0 0 12px">${e.base && e.nome.indexOf(e.base) !== 0 ? `Adaptação do exercício base ${esc(e.base.toLowerCase())}. ` : ''}Você deve sentir: ${esc(e.sente)}.</p><div class="vbig" id="vb"></div><p class="vdose">${esc(dose)}</p>${nota ? `<p class="sub" style="margin:0">${esc(nota)}</p>` : ''}
    ${carga && carga.salvar ? `<label class="field" style="margin-top:12px"><span>Carga de hoje em kg (opcional)${carga.u ? `. Última: ${kg(carga.u)}` : ''}</span><input id="cg" type="text" inputmode="decimal" value="${carga.v ? String(carga.v).replace('.', ',') : ''}"></label>` : ''}
    <ol class="vcomo">${e.como.map(c => `<li>${esc(c)}</li>`).join('')}</ol><p class="vcui"><b>Cuidado:</b> ${esc(e.cuidado)}</p>${videoEx(e.video)}
    <div class="row" style="margin-top:14px"><button class="btn out" id="xf">Fechar</button>${carga ? '<button class="btn" id="xs">Feito</button>' : ''}</div>`, (d, f) => {
    vfFigura($('#vb', d), e); $('#xf', d).onclick = f;
    if (carga) $('#xs', d).onclick = () => { if (carga.feito) carga.feito(); else { const v = Number($('#cg', d).value.replace(',', '.')); carga.salvar(v > 0 && v < 1000 ? v : 0); } f(); };
  });
}
function escolha(d, sel, multi, aoMudar) { const st = multi ? [] : { v: '' }; $$(sel + ' .chip', d).forEach(b => b.onclick = () => { if (multi) { const i = st.indexOf(b.dataset.v); i < 0 ? st.push(b.dataset.v) : st.splice(i, 1); b.setAttribute('aria-pressed', i < 0); } else { st.v = b.dataset.v; $$(sel + ' .chip', d).forEach(x => x.setAttribute('aria-pressed', x === b)); } if (aoMudar) aoMudar(st); }); return st; }
const chips = (id, L) => `<div class="chips" id="${id}" style="flex-wrap:wrap;overflow:visible">${L.map(([v, t]) => `<button type="button" class="chip" data-v="${v}" aria-pressed="false">${esc(t)}</button>`).join('')}</div>`;
function folhaConcluir(i, A, total, limpar) {
  const parcial = A.f.length / total < REGRAS.PCT_COMPLETO;
  folha(`<h3>Como foi o treino?</h3>${parcial ? `<p class="comoe">Você marcou ${A.f.length} de ${total} exercícios. Fica no histórico como parcial e não conta para a próxima série. Se fez tudo, volte e marque.</p>` : ''}
    <p style="margin:0 0 6px;font-weight:600">Esforço</p>${chips('ce', [['leve', 'Leve'], ['certo', 'Na medida'], ['pesado', 'Pesado demais']])}
    <p style="margin:14px 0 6px;font-weight:600">Sentiu alguma dor?</p>${chips('cd', [['nao', 'Não'], ...ANAM.limites, ['outra', 'Outra']])}<div id="cdm"></div>
    <label class="field" style="margin-top:14px"><span>Comentário (opcional)</span><textarea id="cc" maxlength="300"></textarea></label><div class="msg" id="cm"></div><div class="row"><button class="btn out" id="cv">Voltar</button><button class="btn" id="cs">Registrar treino</button></div>`, (d, f) => {
    const e = escolha(d, '#ce'), o = escolha(d, '#cd', false, st => { $('#cdm', d).innerHTML = st.v !== 'nao' ? `<p class="vcui">Não insista no exercício que causou dor. O ${PROF} vai ver este registro, e você pode falar com ele agora: ${waBt(WHATS, `Oi, ${PROF}! Senti uma dor no treino de hoje. `, 'Chamar', 'wa')}</p>` : ''; });
    $('#cv', d).onclick = f;
    $('#cs', d).onclick = () => { if (!e.v || !o.v) { $('#cm', d).textContent = 'Responda as duas perguntas.'; return; } com($('#cs', d), async () => { const r = await api('concluirTreino', S.tk, { serie: S.p.serie.id, sessao: i, feitos: A.f, cargas: A.c, esforco: e.v, dor: o.v === 'nao' ? '' : o.v, comentario: $('#cc', d).value }); limpar(); f(); S.aba = 'treino'; window.scrollTo(0, 0); if (r.completo) folhaFeito(r.mes); else toast('Treino parcial registrado'); inicio(); }, $('#cm', d)); };
  });
}
function folhaFeito(m) {
  const bateu = m.feitos === m.meta;
  folha(`<div class="fun"><h3>${bateu ? 'Meta do mês batida' : 'Treino registrado'}</h3><p class="sub">${bateu ? `${plural(m.meta, 'check-in', 'check-ins')} em ${mesNome(m.mes).toLowerCase()}. Constância é o que faz o treino funcionar.` : 'Que tal mandar uma foto do treino? Só você e o ' + PROF + ' veem.'}</p>${barraMes(m)}<div style="margin-top:16px">${botaoFoto('Enviar foto do treino')}</div><button class="btn out full" id="ok" style="margin-top:10px">Fechar</button></div>`, (d, f) => { $('#ok', d).onclick = f; ligarFoto(d, f); });
}
function folhaFechar() {
  folha(`<h3>Fechamento da série ${S.p.serie.num}</h3><p style="margin:0 0 6px;font-weight:600">Você conseguiu subir a carga?</p>${chips('f1', [['sim', 'Sim, na maioria'], ['parte', 'Em alguns'], ['nao', 'Ainda não']])}
    <p style="margin:14px 0 6px;font-weight:600">Como o corpo respondeu?</p>${chips('f2', [['sobrou', 'Sobrou energia'], ['certo', 'Na medida'], ['passou', 'Passou do ponto']])}
    <p style="margin:14px 0 6px;font-weight:600">Alguma dor que se repetiu?</p>${chips('f3', [['nao', 'Nenhuma'], ...ANAM.limites])}
    <button type="button" class="op" id="f4" aria-pressed="false" style="margin-top:14px"><i></i><span style="font-weight:400;font-size:15px">Algo mudou na minha saúde neste mês</span></button>
    <label class="field"><span>Comentário (opcional)</span><textarea id="f5" maxlength="400" placeholder="Ex.: gostei do leg press, não gostei da corda"></textarea></label><div class="msg" id="fm"></div><button class="btn full" id="fs">Enviar respostas</button>`, (d, f) => {
    const a = escolha(d, '#f1'), b = escolha(d, '#f2'); let dor = null, saude = false;
    $$('#f3 .chip', d).forEach(x => x.onclick = () => { const v = x.dataset.v; dor = v === 'nao' ? [] : (dor || []).indexOf(v) >= 0 ? dor.filter(y => y !== v) : (dor || []).concat(v); if (v !== 'nao' && !dor.length) dor = null; $$('#f3 .chip', d).forEach(y => y.setAttribute('aria-pressed', y.dataset.v === 'nao' ? !!dor && !dor.length : !!dor && dor.indexOf(y.dataset.v) >= 0)); });
    $('#f4', d).onclick = () => { saude = !saude; $('#f4', d).setAttribute('aria-pressed', saude); };
    $('#fs', d).onclick = () => { if (!a.v || !b.v || !dor) { $('#fm', d).textContent = 'Responda as três perguntas.'; return; } com($('#fs', d), async () => { const r = await api('fecharSerie', S.tk, { evoluiu: a.v, sentiu: b.v, dor, saude, comentario: $('#f5', d).value }); f(); window.scrollTo(0, 0); toast(r.liberada ? 'Sua nova série está pronta' : `Enviado. O ${PROF} vai analisar suas respostas`); inicio(); }, $('#fm', d)); };
  });
}
function abaProgresso() {
  const p = S.p, ev = Object.keys(p.evolucao).filter(k => EX[k]), sub = ev.filter(k => p.evolucao[k].fim > p.evolucao[k].ini).length;
  $('#main').innerHTML = `<h1>Progresso</h1><div class="tiles"><div class="tile"><b>${p.total}</b><span>treinos completos</span></div><div class="tile"><b>${p.serie.num}ª</b><span>série desde ${br(p.serie.inicio)}</span></div><div class="tile y"><b>${sub}</b><span>${sub === 1 ? 'exercício' : 'exercícios'} com carga maior</span></div></div>${barraMes(p.mes)}<p class="sub" style="font-size:14px;margin:6px 0 0">${p.mes.batidos ? `Você já bateu a meta em ${plural(p.mes.batidos, 'mês', 'meses')}. ` : ''}Cada treino completo é um check-in.</p>
    <h2><span class="sq"></span>Suas cargas</h2>${ev.length ? ev.map(k => { const e = p.evolucao[k], u = e.fim - e.ini; return `<div class="item">${fig(k)}<span class="nm">${esc(EX[k].nome)}<small>${e.vezes > 1 ? 'começou com ' + kg(e.ini) : 'primeiro registro'}</small></span><span style="text-align:right"><b>${kg(e.fim)}</b>${u > 0 ? `<small style="display:block;color:var(--g)">+${kg(Math.round(u * 10) / 10)}</small>` : ''}</span></div>`; }).join('') : '<p class="empty">Anote a carga ao abrir um exercício no treino. É opcional e ajuda a ver sua evolução.</p>'}
    <h2><span class="ci"></span>Histórico</h2>${p.historico.length ? p.historico.map((h, i) => `<div class="item"><span class="bl ${h.bloco}">${h.bloco}</span><span class="nm">${esc(h.nome)}<small>${br(h.data)} · ${{ leve: 'leve', certo: 'na medida', pesado: 'pesado demais' }[h.esforco] || ''}${h.completo ? '' : ' · parcial'}</small></span>${i === 0 && p.hojeFeito ? '<button class="link" id="df">Desfazer</button>' : ''}</div>`).join('') : '<p class="empty">Seu primeiro treino vai aparecer aqui.</p>'}${p.plano.fim ? `<h2><span class="sq"></span>Seu plano</h2><p style="margin:0">${PLANO_TXT(p.plano.nome)[0].toUpperCase() + PLANO_TXT(p.plano.nome).slice(1)}, válido até ${brA(p.plano.fim)}.</p>` : ''}<p style="margin-top:26px"><button class="link" id="sa">Sair do app</button></p>`;
  $('#sa').onclick = sairDoApp; if ($('#df')) $('#df').onclick = () => com($('#df'), async () => { await api('desfazerHoje', S.tk); toast('Registro de hoje removido'); inicio(); });
}

/* ---------- fotos do treino: conversa entre o aluno e a direção ---------- */
const FOTOS = {};      // imagens já baixadas nesta visita
const reacoes = L => (L || []).reduce((n, f) => n + (f.curtida ? 1 : 0) + f.com.filter(c => c.de === 'direcao').length, 0);
const botaoFoto = t => `<label class="btn full">${esc(t)}<input type="file" accept="image/*" data-foto hidden></label>`;
const ehHeic = async f => /hei[cf]/i.test(f.type || '') || /\.hei[cf]$/i.test(f.name || '') || /^ftyp(hei[cfmsx]|hev[cmsx]|mif1|msf1)/.test(await f.slice(4, 12).text().catch(() => ''));
const decodificar = b => new Promise((ok, fail) => { const u = URL.createObjectURL(b), im = new Image(); im.onload = () => { ok(im); setTimeout(() => URL.revokeObjectURL(u), 5000); }; im.onerror = () => { URL.revokeObjectURL(u); fail(new Error('foto')); }; im.src = u; });
const carregarHeic = () => window.heic2any ? Promise.resolve() : new Promise((ok, fail) => { const e = document.createElement('script'); e.src = '../lib/heic2any.min.js'; e.onload = ok; e.onerror = fail; document.head.appendChild(e); });
async function fotoLeve(f) {   // reduz no celular (lado maior 1080 px) e converte HEIC quando o aparelho não abre
  let im = null; try { im = await decodificar(f); } catch (e) { if (await ehHeic(f)) try { toast('Convertendo a foto…'); await carregarHeic(); const c = await window.heic2any({ blob: f, toType: 'image/jpeg', quality: .9 }); im = await decodificar(Array.isArray(c) ? c[0] : c); } catch (x) { } }
  if (!im) throw new Error('Não consegui abrir essa foto. Escolha outra ou envie um print dela.');
  const k = Math.min(1, 1080 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .78);
}
function ligarFoto(r, antes) {
  $$('[data-foto]', r).forEach(e => e.onchange = () => { const arq = e.files[0]; e.value = ''; if (arq) com(null, async () => { const img = await fotoLeve(arq); if (antes) antes();
    folha(`<h3>Enviar foto</h3><img class="fprev" src="${img}" alt="Foto escolhida"><label class="field" style="margin-top:12px"><span>Legenda (opcional)</span><input id="fl" type="text" maxlength="300"></label><p class="sub" style="font-size:14px">Só você e o ${PROF} veem. Se aparecer outra pessoa na foto, peça a autorização dela.</p><div class="msg" id="fm"></div><div class="row"><button class="btn out" id="fc">Cancelar</button><button class="btn" id="fe">Enviar</button></div>`, (d, f) => { $('#fc', d).onclick = f; $('#fe', d).onclick = () => com($('#fe', d), async () => { $('#fe', d).textContent = 'Enviando…'; try { await api('enviarFoto', S.tk, { img, legenda: $('#fl', d).value }); } catch (x) { $('#fe', d).textContent = 'Enviar'; throw x; } f(); toast('Foto enviada'); S.aba = 'fotos'; S.p = await api('painel', S.tk); telaAluno(); window.scrollTo(0, 0); }, $('#fm', d)); }); }); });
}
function cartaoFoto(f, dir) {
  return `<article class="fc" data-f="${f.id}"><div class="fi" data-img="${f.id}"></div>${dir ? `<div class="fn"><button class="link" data-al="${f.aluno}">${esc(f.nome)}</button>${f.visto ? '' : ' <span class="tag y">nova</span>'}</div>` : ''}<p><small>${br(f.data)}</small>${esc(f.legenda)}</p>
    ${f.com.map(c => `<p class="cm ${c.de === (dir ? 'direcao' : 'aluno') ? 'eu' : ''}"><b>${c.de === 'direcao' ? PROF : dir ? esc(prim(f.nome)) : 'Você'}</b> ${esc(c.texto)}</p>`).join('')}
    <div class="fa">${dir ? `<button class="chip" data-cur aria-pressed="${f.curtida}">${f.curtida ? 'Curtida' : 'Curtir'}</button>` : f.curtida ? `<span class="tag y">${PROF} curtiu</span>` : ''}${dir ? '' : '<button class="chip" data-cmp>Compartilhar</button>'}<button class="link" data-com>Comentar</button><button class="link" data-del>Apagar</button></div></article>`;
}
function ligarFotos(L, recarrega) {
  const ver = new IntersectionObserver(E => E.forEach(async e => { if (!e.isIntersecting) return; ver.unobserve(e.target); const el = e.target, id = el.dataset.img; try { FOTOS[id] = FOTOS[id] || await api('foto', S.tk, id); el.innerHTML = `<img src="${FOTOS[id]}" alt="Foto do treino">`; } catch (x) { el.textContent = 'Não consegui carregar a foto.'; } }), { rootMargin: '300px' });
  $$('.fc').forEach(c => { const f = L.find(x => x.id === c.dataset.f), volta = async () => { const y = scrollY; await recarrega(); scrollTo(0, y); }; ver.observe($('.fi', c));
    if ($('[data-cur]', c)) $('[data-cur]', c).onclick = () => com($('[data-cur]', c), async () => { await api('dirCurtir', S.tk, f.id, !f.curtida); await volta(); });
    if ($('[data-cmp]', c)) $('[data-cmp]', c).onclick = () => com($('[data-cmp]', c), async () => { FOTOS[f.id] = FOTOS[f.id] || await api('foto', S.tk, f.id); await folhaCompartilhar(FOTOS[f.id]); });
    $('[data-com]', c).onclick = () => folha(`<h3>Comentar</h3><label class="field"><span>Só ${S.modo === 'direcao' ? esc(prim(f.nome)) + ' e você veem' : 'você e o ' + PROF + ' veem'}</span><textarea id="ct" maxlength="400"></textarea></label><div class="msg" id="cx"></div><div class="row"><button class="btn out" id="cf">Cancelar</button><button class="btn" id="cs">Enviar</button></div>`, (d, z) => { $('#ct', d).focus(); $('#cf', d).onclick = z; $('#cs', d).onclick = () => com($('#cs', d), async () => { await api('comentarFoto', S.tk, f.id, $('#ct', d).value); z(); await volta(); }, $('#cx', d)); });
    $('[data-del]', c).onclick = () => folha(`<h3>Apagar esta foto?</h3><p class="sub">Os comentários dela também saem.</p><div class="row"><button class="btn out" id="df">Cancelar</button><button class="btn" id="ds">Apagar</button></div>`, (d, z) => { $('#df', d).onclick = z; $('#ds', d).onclick = () => com($('#ds', d), async () => { await api('apagarFoto', S.tk, f.id); z(); await volta(); toast('Foto apagada'); }); }); });
}
function abaFotos() {
  const L = S.p.fotos; guarda.set('fot', String(reacoes(L)));
  $('#main').innerHTML = `<h1>Fotos</h1><p class="sub">Registre seus treinos. Só você e o ${PROF} veem.</p>${botaoFoto('Enviar foto do treino')}<div style="margin-top:18px">${L.map(f => cartaoFoto(f)).join('') || '<p class="empty">Sua primeira foto vai aparecer aqui.</p>'}</div>`;
  ligarFoto($('#main')); ligarFotos(L, async () => { S.p = await api('painel', S.tk); telaAluno(); });
}

/* ---------- planos e Pix ---------- */
const PLANO_TXT = p => ({ mensal: 'mensal', trimestral: 'trimestral', semestral: 'semestral', cortesia: 'cortesia', indicacao: 'mês grátis por indicação' })[p] || p;
function htmlPlanos(o) {
  const m = o.find(x => x.id === 'mensal'), maior = Math.max(...o.map(x => x.meses));
  return o.slice().sort((a, b) => b.meses - a.meses).map(x => { const cheio = m.valor * x.meses, eco = cheio - x.valor; return `<button type="button" class="plano${x.meses === maior ? ' top' : ''}" data-pl="${x.id}"><span class="pt"><b>${x.nome}</b>${x.meses > 1 && eco > 0 ? `<em>economize ${Math.round(100 * eco / cheio)}%</em>` : ''}</span><span class="pv"><b>${reais(x.valor)}</b> ${x.meses > 1 ? 'à vista' : 'por mês'}</span><small>${x.meses > 1 ? `${x.meses} meses no Pix. Equivale a ${reais(x.valor / x.meses)} por mês.${eco > 0 ? ` No mensal, os mesmos ${x.meses} meses custam ${reais(cheio)}.` : ''}` : 'Pago todo mês no Pix, sem fidelidade.'}</small></button>`; }).join('');
}
function cartaoPlano(pl) {
  if (!pl || !pl.ligado) return '';
  if (pl.aviso) return `<div class="comoe" style="margin:16px 0"><b>Pagamento em conferência</b>Plano ${PLANO_TXT(pl.aviso.plano)}, ${reais(pl.aviso.valor)}. O ${PROF} confirma assim que vir no extrato. <button class="link" data-verpix="${pl.aviso.plano}">Ver o código de novo</button></div>`;
  if (pl.fim && pl.dias > 7) return '';
  return `<div class="planos"><h2><span class="ci"></span>${!pl.fim ? 'Escolha seu plano' : pl.dias < 0 ? 'Seu plano venceu' : pl.dias === 0 ? 'Seu plano vence hoje' : `Seu plano vence em ${plural(pl.dias, 'dia', 'dias')}`}</h2>${htmlPlanos(pl.opcoes)}</div>`;
}
function ligarPlanos(r) { $$('[data-pl]', r).forEach(b => b.onclick = () => folhaPix(b.dataset.pl)); $$('[data-verpix]', r).forEach(b => b.onclick = () => folhaPix(b.dataset.verpix)); }
async function copiar(t) { try { await navigator.clipboard.writeText(t); return true; } catch (e) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.appendChild(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; } }
function folhaPix(id) {
  const o = S.p.plano.opcoes.find(x => x.id === id), q = qrcode(0, 'M'); q.addData(o.pix); q.make();
  folha(`<h3>Plano ${o.nome.toLowerCase()}: ${reais(o.valor)}</h3><ol class="vcomo" style="margin-top:0"><li>Copie o código Pix.</li><li>No app do seu banco, escolha Pix copia e cola.</li><li>Confira o valor e o nome, pague e volte aqui.</li></ol>
    <button class="btn full" id="pc">Copiar código Pix</button><details class="qr"><summary>Pagar com outro celular (QR Code)</summary>${q.createSvgTag({ cellSize: 4, margin: 16, scalable: true })}</details>
    <button class="btn out full" id="pp" style="margin-top:10px">Já paguei</button><div class="msg" id="pm"></div><p class="sub" style="font-size:14px;margin-top:12px">Você tem 7 dias, a partir da contratação, para desistir e receber todo o valor de volta.</p><p style="text-align:center"><button class="link" id="pf">Fechar</button></p>`, (d, f) => {
    $('#pf', d).onclick = f; $('#pc', d).onclick = async () => { if (await copiar(o.pix)) { $('#pc', d).textContent = 'Código copiado'; setTimeout(() => { if ($('#pc', d)) $('#pc', d).textContent = 'Copiar código Pix'; }, 2500); } else $('#pm', d).textContent = 'Não consegui copiar. Use o QR Code.'; };
    $('#pp', d).onclick = () => com($('#pp', d), async () => { await api('avisarPagamento', S.tk, id); f(); await inicio(); window.scrollTo(0, 0);
      folha(`<div class="fun"><h3>Obrigado!</h3><p class="sub">O ${PROF} vai conferir no extrato. Para agilizar, mande o comprovante.</p>${waBt(WHATS, `Oi, ${PROF}! Aqui é ${S.p.nome}. Paguei o plano ${o.nome.toLowerCase()} da consultoria (${reais(o.valor)}). Segue o comprovante.`, 'Enviar comprovante', 'btn full')}<button class="btn out full" id="ff" style="margin-top:10px">Fechar</button></div>`, (g, z) => { $('#ff', g).onclick = z; }); }, $('#pm', d)); });
}

/* ---------- indique um amigo ---------- */
function abaIndicar() {
  const x = S.p.indica, link = LINK ? LINK + '?i=' + x.cod : '(link do app)', falta = x.meta - x.ok, SIT = { respondeu: 'respondeu a avaliação', assinou: 'assinou', usada: 'assinou' };
  const msg = `Oi! Tenho treinado na consultoria do Orla Club Brazil e pensei em você. O treino é montado para o seu objetivo, o seu tempo e a sua academia, e o professor ${PROF_NOME} acompanha de perto. Faça parte você também! É só responder esta avaliação de 5 minutos: ${link}`;
  $('#main').innerHTML = `<h1>Indique um amigo</h1><p class="sub">A cada ${plural(x.meta, 'amigo que assinar', 'amigos que assinarem')}, você ganha um mês grátis.</p>
    ${x.meses ? `<div class="nova"><b>${x.meses > 1 ? `Você ganhou ${x.meses} meses grátis` : 'Você ganhou um mês grátis'}</b><p>O ${PROF} combina com você quando ele começa.</p>${falaBt(`Oi, ${PROF}! Aqui é ${prim(S.p.nome)}. Completei as indicações e ganhei um mês grátis. `, 'btn full')}</div>` : ''}
    <div class="dots" style="grid-template-columns:repeat(${Math.min(x.meta, 10)},minmax(0,46px))" role="img" aria-label="${x.ok} de ${x.meta} amigos">${[...Array(x.meta)].map((_, i) => `<i class="${i < x.ok ? 'on' : ''}"></i>`).join('')}</div><p class="sub" style="font-size:14px">${falta === 1 ? 'Falta 1 amigo' : `Faltam ${falta} amigos`} para o ${x.meses || x.usadas ? 'próximo ' : ''}mês grátis.</p>
    ${waBt('', msg, 'Convidar pelo WhatsApp', 'btn full')}
    <h2><span class="ci"></span>Como funciona</h2><ol class="vcomo"><li>Você envia o convite. O texto já vai pronto, com o seu link.</li><li>Seu amigo responde a avaliação por esse link.</li><li>Quando ele assina e paga o primeiro mês, conta para você.</li></ol>
    <h2><span class="sq"></span>Seus indicados</h2>${x.lista.map(i => `<div class="item"><span class="nm">${esc(i.nome)}<small>${br(i.data)} · ${SIT[i.situacao]}</small></span>${i.situacao === 'respondeu' ? '' : '<span class="tag y">conta</span>'}</div>`).join('') || '<p class="empty">Quem responder pelo seu link aparece aqui.</p>'}`;
}
function abaRecados() {
  const p = S.p;
  $('#main').innerHTML = `<h1>Recados</h1>${FOTO ? `<div class="cfoto quem">${retrato('gr')}<div><b>${PROF_NOME}</b><small>Seu professor</small></div></div>` : `<p class="sub">Mensagens do ${PROF} para você.</p>`}${p.recados.length ? p.recados.map(r => `<div class="rec"><small>${br(r.data)}${r.meu ? ' · só para você' : ''}</small>${esc(r.texto)}</div>`).join('') : '<p class="empty">Nenhum recado por enquanto.</p>'}${espacoAvisos('recados')}<div class="vfale"><span>Dúvida no treino?</span>${falaBt(`Oi, ${PROF}! Tenho uma dúvida sobre meu treino: `)}</div>`;
  ligarAvisos($('#main'));
}

/* ---------- direção ---------- */
function telaDirecao() {
  $('#app').innerHTML = topo('<span class="who"><b>Direção</b></span>') + '<main id="main"></main>' + nav([['alunos', 'Alunos'], ['dfotos', 'Fotos' + ((n => n ? ` (${n})` : '')(S.d.fotos.filter(f => !f.visto).length))], ['banco', 'Banco'], ['drecados', 'Recados'], ['ajustes', 'Ajustes']]);
  ligarNav(telaDirecao); ({ alunos: dAlunos, dfotos: dFotos, banco: dBanco, drecados: dRecados, ajustes: dAjustes })[S.aba]();
}
const recarregarDir = async () => { S.d = await api('dirCarregar', S.tk); };
/* Novidades: quem treinou ou mandou foto hoje e ontem, mais as fotos ainda sem resposta. "Já falei" fica guardado neste aparelho */
const diaBR = (menos = 0) => new Date(Date.now() - menos * 864e5).toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
const falei = { ler() { try { return JSON.parse(guarda.get('falei')) || {}; } catch (e) { return {}; } }, marcar(id, dia) { const o = falei.ler(); o[id] = dia; guarda.set('falei', JSON.stringify(o)); } };
function novidades() {
  const hj = diaBR(), on = diaBR(1), ja = falei.ler();
  return S.d.alunos.filter(a => a.situacao === 'ativo').map(a => {
    const F = S.d.fotos.filter(f => f.aluno === a.id), nova = F.filter(f => !f.visto), treino = a.ultimo === hj || a.ultimo === on ? a.ultimo : '';
    const recente = F.filter(f => f.data === hj || f.data === on).map(f => f.data), dia = [treino, ...recente, ...nova.map(f => f.data)].sort().pop();
    return { a, treino, foto: recente.length > 0, nova: nova.length, dor: treino && a.dor, dia, ok: !nova.length && (!treino || (ja[a.id] || '') >= treino || (!a.dor && F.some(f => f.visto && f.data >= treino))) };
  }).filter(x => x.dia).sort((x, y) => x.ok - y.ok || (x.dia < y.dia ? 1 : x.dia > y.dia ? -1 : 0));
}
function htmlNovidades() {
  const L = novidades(), hj = diaBR(), on = diaBR(1), falta = L.filter(x => !x.ok).length, q = d => d === hj ? 'hoje' : d === on ? 'ontem' : 'em ' + br(d);
  const n = L.filter(x => x.treino === hj).length;
  return `<section class="novi"><h2>${falta ? `<span class="ci"></span>${plural(falta, 'aluno para você responder', 'alunos para você responder')}` : '<span class="sq"></span>Novidades do dia'}</h2><p class="sub">${n ? plural(n, 'aluno treinou hoje', 'alunos treinaram hoje') : 'Ninguém treinou hoje ainda'}.${L.length && !falta ? ' Você já respondeu a todos.' : ''}</p>
    ${L.map(({ a, treino, foto, nova, dor, dia, ok }) => { const p = esc(prim(a.nome)), oq = [treino ? 'treinou ' + q(treino) : '', nova ? `${foto ? 'mandou foto' : 'foto ou comentário'} sem resposta${treino ? '' : ' ' + q(dia)}` : foto ? 'mandou foto' : '', dor ? 'relatou dor' : ''].filter(Boolean).join(' · ');
      const msg = dor ? `Oi, ${prim(a.nome)}! Vi que você sentiu dor no treino de ${q(treino)}. Como está agora?` : treino ? `Oi, ${prim(a.nome)}! Vi que você treinou ${q(treino)}. Como foi?` : `Oi, ${prim(a.nome)}! Vi sua foto no app. `;
      return `<div class="nv${ok ? ' ok' : ''}"><button class="nvn" data-a="${a.id}"><span class="av${dor ? ' eq' : ''}">${p[0]}</span><span class="nm">${p}<small>${esc(oq[0].toUpperCase() + oq.slice(1))}</small></span>${ok ? '<span class="tag">respondido</span>' : ''}</button>${ok ? '' : `<div class="row">${nova ? `<button class="wa hot" data-nf="${a.id}">Ver foto</button>` : ''}${waBt('55' + a.tel, msg, 'WhatsApp', 'wa nvw')}${treino && !nova ? `<button class="link" data-ja="${a.id}">Já falei</button>` : ''}</div>`}</div>`; }).join('')}</section>`;
}
function ligarNovidades() {
  const feito = id => { const x = novidades().find(n => n.a.id === id); if (x && x.treino) falei.marcar(id, x.treino); };
  $$('.novi [data-ja]').forEach(b => b.onclick = () => { feito(b.dataset.ja); dAlunos(); });
  $$('.novi .nvw').forEach(b => b.addEventListener('click', () => { feito($('[data-a]', b.closest('.nv')).dataset.a); setTimeout(() => { if ($('.novi')) dAlunos(); }, 600); }));
  $$('.novi [data-nf]').forEach(b => b.onclick = () => { S.aba = 'dfotos'; telaDirecao(); const f = S.d.fotos.find(x => x.aluno === b.dataset.nf && !x.visto), c = f && $(`#main .fc[data-f="${f.id}"]`); if (c) c.scrollIntoView({ block: 'center' }); });
}
function dAlunos() {
  const L = S.d.alunos, pend = L.filter(a => (a.pendente || a.revisar || a.prefs || a.conferir) && a.situacao !== 'pausado'), olho = L.filter(a => a.situacao === 'ativo' && !a.pendente && !a.revisar && !a.prefs && !a.conferir && (a.parado >= 5 || a.dor)), at = L.filter(a => a.situacao === 'ativo' && pend.indexOf(a) < 0 && olho.indexOf(a) < 0), pa = L.filter(a => a.situacao === 'pausado');
  const li = (a, s, t) => `<button class="vx" data-a="${a.id}"><span class="av${a.vermelho ? ' eq' : ''}">${esc(prim(a.nome)[0])}</span><span class="nm">${esc(a.nome)}<small>${esc(s)}</small></span>${t ? `<span class="tag${t[1] ? ' y' : ''}">${t[0]}</span>` : ''}<span class="vgo"></span></button>`;
  const bloco = (t, X, f, c) => X.length ? `<h2><span class="${c}"></span>${t} (${X.length})</h2>${X.map(f).join('')}` : '';
  $('#main').innerHTML = `<h1>Alunos</h1><p class="sub">${plural(L.filter(a => a.situacao === 'ativo').length, 'aluno ativo', 'alunos ativos')} na consultoria.</p>${htmlNovidades()}
    ${bloco('Esperando você', pend, a => li(a, a.situacao === 'analise' ? 'Avaliação nova · ' + a.objetivo : a.pendente ? 'Nova série para conferir' : a.revisar || a.prefs ? 'Respondeu suas perguntas' : 'Treino atual precisa de revisão', a.vermelho ? ['saúde', 1] : null), 'ci')}
    ${(F => F.length ? `<p class="sub" style="margin:14px 0 0">Ainda não responderam suas perguntas (${F.length}): ${esc(F.map(a => prim(a.nome)).join(', '))}.</p>` : '')(L.filter(a => a.situacao === 'ativo' && a.falta))}
    ${bloco('Desafio para conferir', L.filter(a => a.situacao === 'ativo' && a.desafio && a.desafio.situacao === 'espera'), a => li(a, `${DESAFIOS[a.desafio.des].nome}: ${a.desafio.motivo}`, ['desafio', 1]), 'ci')}
    ${bloco('Pagamento para conferir', L.filter(a => a.plano.aviso), a => li(a, `Diz que pagou o ${PLANO_TXT(a.plano.aviso.plano)}: ${reais(a.plano.aviso.valor)}`, ['Pix', 1]), 'ci')}
    ${bloco('Plano vencendo', L.filter(a => a.situacao === 'ativo' && a.plano.fim && a.plano.dias <= 7 && !a.plano.aviso), a => li(a, a.plano.dias < 0 ? `Venceu há ${plural(-a.plano.dias, 'dia', 'dias')}` : a.plano.dias === 0 ? 'Vence hoje' : `Vence em ${plural(a.plano.dias, 'dia', 'dias')}`), 'sq')}
    ${bloco('Mês grátis para dar', L.filter(a => a.gratis), a => li(a, 'Completou as indicações', ['indicação', 1]), 'ci')}
    ${bloco('De olho', olho, a => li(a, a.dor ? 'Relatou dor no último treino' : `${a.parado} dias sem treinar`), 'sq')}
    ${bloco('Em dia', at, a => li(a, `Série ${a.serie} · ${NIVEIS[a.nivel].toLowerCase()} · ${a.prog ? a.prog.feitos + ' de ' + a.prog.meta + ' treinos' : ''} · ${a.mes.feitos} no mês`, a.mes.feitos >= a.mes.meta ? ['meta do mês', 1] : null), 'sq')}${bloco('Pausados', pa, a => li(a, 'Acesso pausado'), 'sq')}
    <div style="margin-top:24px">${convite('Convidar aluno novo', 'btn out full')}</div>`;
  $$('[data-a]').forEach(b => b.onclick = () => dAluno(b.dataset.a)); ligarNovidades();
}
function dFotos() {
  const L = S.d.fotos;
  $('#main').innerHTML = `<h1>Fotos</h1><p class="sub">Cada aluno vê só as próprias fotos e o que você responde nelas.</p>${L.map(f => cartaoFoto(f, true)).join('') || '<p class="empty">Nenhuma foto enviada ainda.</p>'}`;
  ligarFotos(L, async () => { await recarregarDir(); telaDirecao(); }); $$('[data-al]').forEach(b => b.onclick = () => { S.aba = 'alunos'; telaDirecao(); dAluno(b.dataset.al); });
}
const convite = (rot, cls) => waBt('', `Oi! Aqui é o ${PROF_NOME}, professor do Orla. Para eu montar seu treino de academia, responda esta avaliação de 5 minutos: ${LINK_VENDA || '(link do app)'}`, rot, cls);
function volumeTxt(plano, an) {
  const L = volumeSemana(plano, an), max = Math.max(...L.map(x => Math.max(x.feito, x.meta))), falta = L.filter(x => x.feito < x.meta), acima = L.filter(x => x.feito > x.teto);
  return `<div class="vol"><b>Séries por músculo na semana</b>${L.map(x => `<div class="vl"><span>${x.nome}</span><i><u class="${x.feito < x.meta ? 'f' : ''}" style="width:${100 * x.feito / max}%"></u><s style="left:${100 * x.meta / max}%"></s></i><em>${String(x.feito).replace('.', ',')}</em></div>`).join('')}<small>O traço é o mínimo para este objetivo e nível.${falta.length ? ` Abaixo dele: ${falta.map(x => x.nome.toLowerCase()).join(', ')}. Mais dias ou mais tempo por treino resolvem.` : ''}${acima.length ? ` Acima do teto proposto: ${acima.map(x => `${x.nome.toLowerCase()} (teto ${x.teto})`).join(', ')}.` : ''}</small></div>`;
}
function sessaoTxt(s, i, serie, mt, fechado) {
  const it = L => L.map(([id, d]) => `${EX[id].nome} (${d})`).join(' · ');
  return `<details class="ses"${i === 0 && !fechado ? ' open' : ''}><summary><span class="bl ${s.bloco}">${s.bloco}</span><span class="nm">${esc(s.nome)}<small>${esc(s.metodo)} · ${s.min} min · ${s.cod}</small></span><span class="vgo" style="transform:rotate(135deg)"></span></summary>
    <div class="lbl">Mobilidade e ativação</div><p>${esc(it(s.mob.concat(s.ativ)))}</p>${(s.prev || []).length ? `<div class="lbl">Preventivos · ${esc(s.prevDe)}</div><p>${esc(it(s.prev))}</p>` : ''}<div class="lbl">Parte principal${s.tempo ? ' · ' + s.tempo : ''}</div>
    ${s.princ.map((l, k) => `<div class="tr">${fig(l.ex)}<span><b>${esc(l.g)}</b> ${esc(EX[l.ex].nome)}<small>${esc(doseTxt(l))}${l.d ? ' · descanso ' + esc(l.d) : ''}${l.n ? ' · ' + esc(l.n) : ''}</small></span>${serie ? `<button class="link" data-tr="${serie}|${i}|${k}|${l.ex}">Trocar</button>` : ''}</div>`).join('')}
    <div class="lbl">Metabólico final · ${esc(s.metab.tipo)} · ${s.metab.tempo}</div><p>${esc(s.metab.formato)} ${esc(it(s.metab.itens))}</p>${mt ? `<button class="link" data-mt="${mt}" style="min-height:36px">Trocar metabólico</button>` : ''}<div class="lbl">Volta à calma</div><p>${esc(it(s.calma))}</p></details>`;
}
/* Encaixar o treino atual no tempo da pessoa, sem trocar exercícios. Nada é gravado antes de "Aplicar" */
function folhaTempo(a, depois) {
  const S0 = a.ativa.plano.sessoes, F = S0.map((s, i) => ({ s, i })).filter(x => x.s.bloco !== 'C'), D = F.map(x => ({ ...x, L: duplasDe(x.s) })).filter(x => x.L.length), sep = {}, era = JSON.stringify(S0.map(s => s.princ)), quem = esc(prim(a.nome));
  const dias = {}; a.treinos.forEach(t => { const x = F.find(y => y.s.nome === t.nome); if (x && !dias.u) dias.u = x.i + 1; }); const ini = dias.u ? dias.u - 1 : F[0].i;
  folha(`<h3>Ajustar o tempo</h3><p class="sub">Os exercícios continuam os mesmos. Primeiro diminui o descanso; só se precisar, tira séries.</p>
    <label class="field"><span>O treino deve ter (minutos)</span><input id="tm" type="tel" inputmode="numeric" maxlength="3" value="${{ 30: 30, 45: 45, 60: 60, 75: 75 }[a.anam.minutos] || 60}"></label>
    <label class="field"><span>Quanto ${quem} levou de verdade (minutos, se souber)</span><input id="tr" type="tel" inputmode="numeric" maxlength="3" placeholder="Ex.: 80"></label>
    <label class="field"><span>Em qual treino</span><select id="ts">${F.map(x => `<option value="${x.i}"${x.i === ini ? ' selected' : ''}>${esc((x.s.rot ? x.s.rot + ': ' : '') + x.s.nome)}</option>`).join('')}</select></label>
    <button type="button" class="op" id="tu" aria-pressed="false"><i></i><span style="font-weight:400;font-size:15px">Ajustar só este treino<small style="display:block;color:var(--g)">Sem marcar, o ajuste vale para todos os treinos da série</small></span></button>
    ${D.length ? `<p style="margin:14px 0 6px"><b>Fazer separado</b><br>Marque as duplas de aparelhos que ficam longe um do outro.</p>${D.map(x => x.L.map(q => `<button type="button" class="op" data-sp="${x.i}|${q.n}" aria-pressed="false"><i></i><span style="font-weight:400;font-size:15px">${q.ex.map(e => esc(EX[e].nome)).join(' + ')}<small style="display:block;color:var(--g)">${esc(x.s.nome)}</small></span></button>`).join('')).join('')}` : ''}
    <div class="msg" id="tz"></div><button class="btn full" id="tv" style="margin-top:14px">Ver como fica</button><div id="tp"></div><button class="btn out full" id="tf" style="margin-top:10px">Cancelar</button>`, (d, f) => {
    const pede = () => ({ meta: Number($('#tm', d).value), real: Number($('#tr', d).value) || 0, sessao: Number($('#ts', d).value), separar: sep, so }), limpa = () => { $('#tp', d).innerHTML = ''; $('#tz', d).textContent = ''; };
    let so = false; $('#tu', d).onclick = () => { so = !so; $('#tu', d).setAttribute('aria-pressed', so); limpa(); };
    $('#tf', d).onclick = f; ['tm', 'tr', 'ts'].forEach(k => { $('#' + k, d).oninput = limpa; });
    $$('[data-sp]', d).forEach(b => b.onclick = () => { const [i, n] = b.dataset.sp.split('|').map(Number), L = sep[i] = sep[i] || [], j = L.indexOf(n); if (j < 0) L.push(n); else L.splice(j, 1); b.setAttribute('aria-pressed', j < 0); limpa(); });
    $('#tv', d).onclick = () => {
      const q = pede(); limpa(); if (!(q.meta >= 20 && q.meta <= 120)) { $('#tz', d).textContent = 'Diga quantos minutos o treino deve ter, de 20 a 120.'; return; } if (q.real && !(q.real >= 15 && q.real <= 240)) { $('#tz', d).textContent = 'Confira quanto tempo levou.'; return; }
      const R = mudancasTempo(a.ativa.plano, q), muda = R.some(x => x.linhas.length);
      $('#tp', d).innerHTML = `<div class="nova" style="margin-top:16px"><b>Como fica</b>${R.map(x => `<p><span style="font-weight:600">${esc(x.nome)}</span><br>Cerca de ${x.min} min${x.passa ? `, ainda acima de ${q.meta}. Para baixar mais, só com um metabólico mais curto ou menos exercícios.` : ''}${x.linhas.map(l => `<br>${esc(EX[l.ex].nome)}: ${[l.sep ? 'sozinho' : '', l.s[0] !== l.s[1] ? `${l.s[0]} → ${l.s[1]} séries` : '', l.d[0] !== l.d[1] ? `descanso ${esc(l.d[0])} → ${esc(l.d[1])}` : ''].filter(Boolean).join(', ')}`).join('')}${x.linhas.length ? '' : '<br>Não muda nada.'}</p>`).join('')}<p>É uma estimativa. Os treinos já feitos e as cargas continuam registrados.</p>${muda ? '<button class="btn full" id="ta">Aplicar no treino atual</button>' : ''}</div>`;
      if ($('#ta', d)) $('#ta', d).onclick = () => com($('#ta', d), async () => { await api('dirTempo', S.tk, a.id, a.ativa.id, q, era); f(); toast('Tempo ajustado'); await depois(); }, $('#tz', d));
      $('#tp', d).scrollIntoView({ block: 'nearest' });
    };
  });
}
/* A direção preenche com o que já sabe, sem incomodar o aluno. Nada é obrigatório: o que ficar em branco segue como estava */
const PREFS_DIR = { carga: 'Carga que usa hoje', impacto: 'Saltos e corrida', divisao: 'Superior e inferior', focos: 'Dar mais atenção (até duas)', menos: 'Treinar menos', estilo: 'O que gosta de usar', pesos: 'Além de halteres, a academia tem', variar: 'Repetir ou variar', evitar: 'Exercícios a evitar' };
function folhaPorVoce(a, depois) {
  const an = a.anam, R = {}; PREFS.forEach(([k, , , multi]) => { R[k] = k === 'focos' ? (an.focos || (an.foco && an.foco !== 'geral' ? [an.foco] : [])).slice() : multi ? (an[k] || []).slice() : an[k] || ''; });
  folha(`<h3>O que você sabe de ${esc(prim(a.nome))}</h3><p class="sub">Marque só o que souber. O aluno não recebe nenhuma pergunta.</p>${PREFS.map(([k, , , multi]) => `<h3 style="margin:22px 0 10px">${PREFS_DIR[k]}</h3><div data-pf="${k}">${opcoes(opPrefs(k), R[k], !!multi)}</div>`).join('')}<label class="field" style="margin-top:14px"><span>Outro exercício a evitar (opcional)</span><input id="pft" type="text" maxlength="300" value="${esc(an.evitarTxt || '')}"></label><div class="msg" id="pfm"></div><button class="btn full" id="pfm1">Salvar e montar nova série</button><button class="btn out full" id="pfs" style="margin-top:10px">Só salvar</button><p style="text-align:center;margin:10px 0 0"><button class="link" id="pfx">Cancelar</button></p>`, (d, f) => {
    d.onclick = null; PREFS.forEach(([k, , , multi, max]) => ligarOpcoes($(`[data-pf="${k}"]`, d), R, k, multi, max)); $('#pfx', d).onclick = f;
    const salva = (b, monta) => com(b, async () => { await api('dirPreferencias', S.tk, a.id, { ...R, evitarTxt: $('#pft', d).value }); if (monta) await api('dirRefazer', S.tk, a.id, a.proposta ? a.proposta.nivel : a.nivel); f(); toast(monta ? 'Série montada. Confira antes de liberar' : 'Respostas salvas'); await depois(); }, $('#pfm', d));
    $('#pfm1', d).onclick = () => salva($('#pfm1', d), true); $('#pfs', d).onclick = () => salva($('#pfs', d), false);
  });
}
/* Conferência automática do servidor: null = servidor antigo, sem conferência */
const confereTxt = (L, atual) => !L ? '' : L.length ? `<h3 style="margin:18px 0 6px">Conferência automática</h3>${L.map(x => `<div class="al2 ${x.n}"><i></i><span>${esc(x.t)}</span></div>`).join('')}${atual ? '<p class="sub" style="font-size:14px">Este treino só muda se você montar e liberar uma nova série.</p>' : ''}` : atual ? '' : '<div class="comoe"><b>Conferência automática</b>Combina com as respostas da avaliação e não repete o treino de outro aluno.</div>';
async function dAluno(id) {
  const m = $('#main'); let a = await com(null, () => api('dirAluno', S.tk, id)); if (!a) return;
  const an = a.anam, p = a.proposta, vermelho = cuidadoAlto(an), ab = async () => { await recarregarDir(); dAluno(id); }, ult = a.fechamentos[0];
  const lt = (k) => (an[k] || []).map(v => rotulo(k, v)).join(', ') || 'nada marcado', tx = v => v ? ` <span style="color:var(--g)">"${esc(v)}"</span>` : '';
  // treino atual com terra romeno: sugere o terra tradicional ou o educativo, um por treino, sem repetir o que já está na sessão
  const cx = a.ativa ? { ...contexto(an, a.ativa.plano.nivel), manual: true } : null, romeno = []; if (a.ativa) a.ativa.plano.sessoes.forEach((x, i) => { const us = x.princ.map(l => l.ex); x.princ.forEach((l, k) => { if (!EX[l.ex].fora) return; const q = nivelDe('terraalto|terra|terra', a.ativa.plano.nivel), novo = [q, 'terraalto', 'terrahalter', ...equivalentes(l.ex, cx)].find(e => podeUsar(e, cx) && us.indexOf(e) < 0); if (novo) { us.push(novo); romeno.push({ s: x, i, k, l, novo }); } }); });
  const msg = a.ativa ? `Oi, ${prim(a.nome)}! Aqui é o ${PROF}. Sua nova série já está no app: ${LINK}` : `Oi, ${prim(a.nome)}! Aqui é o ${PROF}. Seu treino está pronto. Entre com seu WhatsApp e o PIN que você criou: ${LINK}`;
  m.innerHTML = `<button class="link vback" id="vt">← Alunos</button><h1>${esc(a.nome)}</h1><p class="sub">${an.idade} anos · ${NIVEIS[a.nivel].toLowerCase()} · ${{ analise: 'esperando liberação', ativo: 'ativo', pausado: 'pausado' }[a.situacao]}</p>
    <div class="row">${waBt('55' + a.tel, `Oi, ${prim(a.nome)}! Aqui é o ${PROF}, do Orla. `, 'WhatsApp', 'wa')}<button class="wa" id="rc">Mandar recado</button></div>
    ${p ? `<div class="nova" style="margin-top:20px"><b>${a.ativa ? 'Nova série para conferir' : 'Treino sugerido para conferir'}</b><p>${esc(p.motivo)}. Nível ${NIVEIS[p.nivel].toLowerCase()}, método ${esc(p.plano.metodoNome.toLowerCase())}.</p></div>` : ''}
    ${a.alertas.length || a.dicas.length ? `<h2><span class="ci"></span>Atenção</h2>${a.alertas.map(x => `<div class="al2 ${x.n}"><i></i><span>${esc(x.t)}</span></div>`).join('')}${a.dicas.map(x => `<div class="al2 dica"><i></i><span>${esc(x)}</span></div>`).join('')}` : ''}
    ${a.ajuste ? `<div class="nova" style="margin-top:20px"><b>Resposta para revisar</b><p>${esc((an.cardio || []).map(v => rotulo('cardio', v)).join(', '))}${tx(an.cardioTxt)}<br>Treino: ${esc(rotulo('gosto', an.gosto).toLowerCase())}<br>Descanso: ${esc(rotulo('espera', an.espera).toLowerCase())}</p>
      ${a.ajuste.length ? `<p>O que muda se você aprovar:</p>${a.ajuste.map(x => { const q = x.forca, m = (t, v, u) => v[0] === v[1] ? '' : `<br>${t}: ${esc(v[0])}${u || ''} → ${esc(v[1])}${u || ''}`; return `<p><span style="font-weight:600">${esc(x.nome)}</span>${q ? m('Duração', q.min, ' min') + m('Descanso', q.pausa) + m('Método', q.metodo) + (q.sai.length ? '<br>Sai: ' + esc(q.sai.join(', ')) : '') + (q.entra.length ? '<br>Entra: ' + esc(q.entra.join(', ')) : '') : ''}${x.para ? `<br>Metabólico: ${esc(x.de)} → ${esc(x.para)}` : ''}</p>`; }).join('')}<p>Os treinos já feitos e as cargas continuam registrados.</p><button class="btn full" id="aj1">Aprovar mudança</button><p style="text-align:center;margin:10px 0 0"><button class="link" id="aj0" style="color:#111">Manter como está</button></p>` : '<p>O treino atual já serve. Nada precisa mudar.</p><button class="btn full" id="aj0">Ok, revisei</button>'}</div>` : ''}
    ${an.prefNova ? `<div class="nova" style="margin-top:20px"><b>Respondeu as perguntas novas</b><p>As respostas estão na avaliação, logo abaixo. O treino atual não mudou. Se quiser usar já, toque em "${p ? 'Gerar outra opção' : 'Montar nova série agora'}", confira e libere. Se não, elas entram na próxima troca.</p><button class="btn out full" id="pv">Ok, vi</button></div>` : ''}
    ${romeno.length ? `<div class="nova" style="margin-top:20px"><b>O treino atual ainda tem terra romeno</b><p>${romeno.map(x => `${esc(x.s.nome)}: sai ${esc(EX[x.l.ex].nome)}, entra ${esc(EX[x.novo].nome)}`).join('<br>')}</p><button class="btn full" id="rr">Trocar agora</button></div>` : ''}
    <h2><span class="sq"></span>Avaliação</h2><dl class="kv"><dt>Objetivo</dt><dd>${esc(rotulo('objetivo', an.objetivo))}</dd>${!an.divisao && an.foco && an.foco !== 'geral' ? `<dt>Foco</dt><dd>${esc(rotulo('foco', an.foco))}</dd>` : ''}<dt>Rotina</dt><dd>${esc(rotulo('tempo', an.tempo))}</dd><dt>Local</dt><dd>${esc(rotulo('local', an.local))}</dd><dt>Aparelhos</dt><dd>${an.cardio ? esc(an.cardio.map(v => rotulo('cardio', v)).join(', ')) + tx(an.cardioTxt) : 'ainda não respondeu (o app usa só esteira e bicicleta)'}</dd><dt>Tempo</dt><dd>${esc(an.freq)}x por semana, ${esc(rotulo('minutos', an.minutos).toLowerCase())}</dd>${an.gosto ? `<dt>Gosto</dt><dd>${esc(rotulo('gosto', an.gosto))}</dd>` : ''}${an.espera ? `<dt>Descanso</dt><dd>${esc(rotulo('espera', an.espera))}</dd>` : ''}${an.divisao ? PREFS.filter(([k]) => an[k] && an[k].length).map(([k, , , m]) => `<dt>${{ carga: 'Carga hoje', impacto: 'Impacto', divisao: 'Divisão', focos: 'Mais atenção', menos: 'Treinar menos', estilo: 'Gosta de usar', pesos: 'Pesos livres', variar: 'Variedade', evitar: 'Evitar' }[k]}</dt><dd>${esc(m ? an[k].map(v => rotulo(k === 'focos' ? 'foco' : k, v)).join(', ') : rotulo(k, an[k]))}${k === 'evitar' ? tx(an.evitarTxt) : ''}</dd>`).join('') : ''}${!an.divisao && an.perna && String(an.freq) === '3' ? `<dt>Divisão</dt><dd>${esc(rotulo('perna', an.perna))}</dd>` : ''}<dt>Dor</dt><dd>${esc(lt('limites'))}${an.dorTipo ? '. ' + esc(rotulo('dorTipo', an.dorTipo)) : ''}${tx(an.limitesTxt)}</dd>${an.ombroLado ? `<dt>Ombro</dt><dd>${esc([rotulo('ombroLado', an.ombroLado), rotulo('ombroTempo', an.ombroTempo), 'dor: ' + rotulo('ombroDor', an.ombroDor)].join('. '))}${(an.ombroMov || []).length ? '. Dói ou trava ao: ' + esc(lt('ombroMov').toLowerCase()) : ''}</dd>` : ''}<dt>Saúde</dt><dd>${esc(lt('saude'))}${tx(an.saudeTxt)}</dd><dt>Atrapalha</dt><dd>${esc(lt('objecoes'))}${tx(an.objecoesTxt)}</dd></dl>
    ${ult ? `<h2><span class="sq"></span>Último fechamento</h2><p style="margin:0">Carga: ${{ sim: 'subiu na maioria', parte: 'subiu em alguns', nao: 'ainda não subiu' }[ult.evoluiu]}. Corpo: ${{ sobrou: 'sobrou energia', certo: 'na medida', passou: 'passou do ponto' }[ult.sentiu]}.${ult.dor.length ? ' Dor: ' + ult.dor.map(x => rotulo('limites', x).toLowerCase()).join(', ') + '.' : ''}${ult.saude ? ' Algo mudou na saúde.' : ''}${tx(ult.comentario)}</p>` : ''}
    ${p ? `<h2><span class="sq"></span>Série sugerida</h2><p class="sub" style="font-size:14px">Rodízio de ${p.plano.sessoes.length} treinos, na ordem. Você pode trocar qualquer exercício.</p>${confereTxt(a.confere && a.confere.proposta)}${p.plano.porque ? `<details class="ses" id="pqe" open><summary><span class="nm">Por que este treino<small>o que cada resposta mudou</small></span><span class="vgo" style="transform:rotate(135deg)"></span></summary><dl class="pq">${p.plano.porque.map(x => `<dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd>`).join('')}</dl></details>` : ''}${volumeTxt(p.plano, an)}${p.plano.sessoes.map((s, i) => sessaoTxt(s, i, p.id, p.id + '|' + i)).join('')}
      <label class="field" style="margin-top:16px"><span>Nível</span><select id="nv">${NIVEIS.map((n, i) => `<option value="${i}"${i === p.nivel ? ' selected' : ''}>${n}</option>`).join('')}</select></label><button class="btn out full" id="ot">Gerar outra opção</button>
      ${vermelho ? '<button type="button" class="op" id="cf" aria-pressed="false" style="margin-top:14px"><i></i><span style="font-weight:400;font-size:15px">Conversei com o aluno sobre a condição de saúde e conferi a liberação médica quando necessária.</span></button>' : ''}
      <div class="msg" id="lm"></div><button class="btn full" id="lb">${a.ativa ? 'Liberar nova série' : 'Liberar acesso'}</button>` : ''}
    ${a.ativa ? `<h2><span class="sq"></span>Série atual (${a.ativa.num}ª)</h2><p class="sub">${esc(a.ativa.plano.metodoNome)} · desde ${br(a.ativa.inicio)} · ${plural(a.prog.feitos, 'treino completo', 'treinos completos')}</p><p class="sub" style="font-size:14px">Abra um treino e toque em Trocar para ajustar um exercício sem montar outra série.</p>${a.ativa.plano.sessoes.some(s => s.bloco !== 'C') ? `<button class="btn out full" id="at">Ajustar o tempo do treino</button>${a.ativa.plano.antesTempo ? '<p style="text-align:center;margin:10px 0 0"><button class="link" id="ad">Desfazer o último ajuste de tempo</button></p>' : ''}` : ''}${p ? '' : confereTxt(a.confere && a.confere.ativa, true)}${volumeTxt(a.ativa.plano, an)}${a.ativa.plano.sessoes.map((s, i) => sessaoTxt(s, i, s.bloco === 'C' ? null : a.ativa.id, a.ativa.id + '|' + i, true)).join('')}${p ? '' : '<button class="btn out full" id="ot" style="margin-top:14px">Montar nova série agora</button>'}
      <h2><span class="sq"></span>Treinos</h2>${a.treinos.length ? a.treinos.slice(0, 12).map(t => `<div class="item"><span class="bl ${t.bloco}">${t.bloco}</span><span class="nm">${esc(t.nome)}<small>${br(t.data)} · ${t.feitos} feitos · ${{ leve: 'leve', certo: 'na medida', pesado: 'pesado demais' }[t.esforco] || ''}${t.dor ? ' · dor: ' + esc(rotulo('limites', t.dor).toLowerCase()) : ''}${t.comentario ? '<br>"' + esc(t.comentario) + '"' : ''}${Object.keys(t.cargas).length ? '<br>' + esc(Object.keys(t.cargas).filter(k => EX[k]).map(k => EX[k].nome + ' ' + kg(t.cargas[k])).join(', ')) : ''}</small></span></div>`).join('') : '<p class="empty">Nenhum treino registrado ainda.</p>'}` : ''}
    ${htmlDesafios(a)}
    ${htmlPagto(a)}
    ${htmlIndica(a)}
    ${a.situacao !== 'pausado' ? `<h2><span class="sq"></span>Preferências e condicionamento</h2><p class="sub">Marque o que você já sabe de ${esc(prim(a.nome))}: carga, impacto, superior e inferior, regiões e o que evitar. O treino atual não muda até você liberar outro.</p><button class="btn out full" id="eu">${an.divisao || an.carga ? 'Corrigir as respostas' : 'Eu mesmo preencho'}</button>${a.situacao === 'ativo' && (!an.divisao || an.pedir) ? `<p style="text-align:center;margin:10px 0 0">${an.pedir ? 'Pedido feito. Aparece quando o aluno abrir o app.<br>' : ''}<button class="link" id="pq">${an.pedir ? 'Cancelar o pedido' : 'Pedir ao aluno'}</button></p>` : ''}` : ''}
    <h2><span class="sq"></span>Suas anotações</h2><textarea id="ob" maxlength="1000" placeholder="Só a direção vê">${esc(a.obs)}</textarea><button class="btn out sm" id="os" style="margin-top:8px">Salvar anotação</button>
    <h2><span class="sq"></span>Acesso</h2><div class="row" style="flex-wrap:wrap"><button class="btn out sm" id="np">Gerar novo PIN</button>${a.situacao === 'analise' ? '' : `<button class="btn out sm" id="ps">${a.situacao === 'pausado' ? 'Reativar acesso' : 'Pausar acesso'}</button>`}<button class="btn out sm" id="xx" style="color:#b00020;border-color:#b00020">Excluir aluno</button></div>`;
  window.scrollTo(0, 0); figs(m); $('#vt').onclick = telaDirecao; ligarIndica(a, ab); ligarPagto(a, ab); ligarDesafiosDir(a, ab);
  const rev = (b, sim) => com(b, async () => { await api('dirAjuste', S.tk, id, sim); await ab(); folhaRecado(id, a.nome, sim ? `Oi, ${prim(a.nome)}! Revisei seu treino com base no que você me contou e fiz os ajustes no seu planejamento. Já está no app.` : `Oi, ${prim(a.nome)}! Analisei o que você me contou e seu treino atual continua certo para você. Seguimos assim.`); });
  if ($('#pv')) $('#pv').onclick = () => com($('#pv'), async () => { await api('dirPrefsVistas', S.tk, id); await ab(); });
  if ($('#rr')) $('#rr').onclick = () => com($('#rr'), async () => { for (const x of romeno) await api('dirTrocar', S.tk, a.ativa.id, x.i, x.k, x.novo); toast('Terra romeno trocado'); await ab(); });
  if ($('#at')) $('#at').onclick = () => folhaTempo(a, ab);
  if ($('#ad')) $('#ad').onclick = () => com($('#ad'), async () => { await api('dirTempo', S.tk, id, a.ativa.id, 'desfazer', JSON.stringify(a.ativa.plano.sessoes.map(s => s.princ))); toast('Ajuste desfeito'); await ab(); });
  if ($('#eu')) $('#eu').onclick = () => folhaPorVoce(a, ab);
  if ($('#pq')) $('#pq').onclick = () => com($('#pq'), async () => { await api('dirPerguntar', S.tk, id, !an.pedir); toast(an.pedir ? 'Pedido cancelado' : 'As perguntas aparecem quando o aluno abrir o app'); await ab(); });
  if ($('#aj1')) $('#aj1').onclick = () => rev($('#aj1'), true); if ($('#aj0')) $('#aj0').onclick = () => rev($('#aj0'), false);
  const c = { nivel: p ? p.nivel : a.nivel, local: an.local, cardio: an.cardio, limites: an.limites || [], pesos: an.pesos && an.pesos.length ? an.pesos : undefined };
  $$('[data-mt]', m).forEach(b => b.onclick = () => { const [s, i] = b.dataset.mt.split('|'), pl = p && p.id === s ? p.plano : a.ativa.plano, L = finaisManual({ ...c, nivel: pl.nivel }).filter(f => f.id !== pl.sessoes[i].metab.cod);
    folha(`<h3>Trocar o metabólico</h3><p class="sub">Só aparece o que a academia do aluno tem e o que respeita as limitações. O swing nunca entra sozinho: aparece aqui, só para avançados.</p>${L.map(f => `<button class="vx" data-n="${f.id}">${fig(nivelDe(f.itens[0][0], pl.nivel))}<span class="nm">${esc(f.nome)}<small>${esc(f.tipo)} · ${f.itens.map(x => esc(EX[nivelDe(x[0], pl.nivel)].nome)).join(', ')}</small></span></button>`).join('') || '<p class="empty">Não há outra opção segura para este caso.</p>'}<button class="btn out full" id="tf" style="margin-top:14px">Fechar</button>`, (d, f) => { figs(d); $('#tf', d).onclick = f; $$('[data-n]', d).forEach(x => x.onclick = () => com(x, async () => { await api('dirTrocar', S.tk, s, +i, 'metab', x.dataset.n); f(); toast('Metabólico trocado'); const y = scrollY; await dAluno(id); scrollTo(0, y); })); }); });
  $$('[data-tr]', m).forEach(b => b.onclick = () => { const [s, i, k, ex] = b.dataset.tr.split('|'), at = a.ativa && s === a.ativa.id, pl = at ? a.ativa.plano : p.plano, us = pl.sessoes[i].princ.map(l => l.ex), L = equivalentes(ex, contexto(an, pl.nivel)).filter(x => us.indexOf(x) < 0);
    folha(`<h3>Trocar ${esc(EX[ex].nome.toLowerCase())}</h3><p class="sub">Opções do mesmo padrão que respeitam o nível, o local e as limitações.${at ? ' A troca vale na hora no treino atual. Os treinos já feitos continuam contando.' : ''}</p>${L.map(x => `<button class="vx" data-n="${x}">${fig(x)}<span class="nm">${esc(EX[x].nome)}<small>${esc(EX[x].sente)}</small></span></button>`).join('') || '<p class="empty">Não há outra opção segura para este caso.</p>'}<button class="btn out full" id="tf" style="margin-top:14px">Fechar</button>`, (d, f) => { figs(d); $('#tf', d).onclick = f; $$('[data-n]', d).forEach(x => x.onclick = () => com(x, async () => { await api('dirTrocar', S.tk, s, +i, +k, x.dataset.n, ex); f(); toast('Exercício trocado'); const y = scrollY; await dAluno(id); scrollTo(0, y); })); }); });
  if ($('#ot')) $('#ot').onclick = () => com($('#ot'), async () => { await api('dirRefazer', S.tk, id, $('#nv') ? $('#nv').value : a.nivel); toast('Nova opção montada'); await ab(); });
  if ($('#nv')) $('#nv').onchange = () => com(null, async () => { await api('dirRefazer', S.tk, id, $('#nv').value); toast('Treino refeito no novo nível'); await ab(); });
  let ok = false; if ($('#cf')) $('#cf').onclick = () => { ok = !ok; $('#cf').setAttribute('aria-pressed', ok); };
  if ($('#lb')) $('#lb').onclick = () => com($('#lb'), async () => { await api('dirLiberar', S.tk, id, ok); await ab(); folha(`<div class="fun"><h3>Liberado</h3><p class="sub">Avise ${esc(prim(a.nome))} pelo WhatsApp. A mensagem já está pronta.</p>${waBt('55' + a.tel, msg, 'Avisar agora', 'btn full')}<button class="btn out full" id="ff" style="margin-top:10px">Depois</button></div>`, (d, f) => { $('#ff', d).onclick = f; }); }, $('#lm'));
  $('#rc').onclick = () => folhaRecado(id, a.nome); $('#os').onclick = () => com($('#os'), async () => { await api('dirObs', S.tk, id, $('#ob').value); toast('Anotação salva'); });
  $('#np').onclick = () => folha(`<h3>Gerar novo PIN?</h3><p class="sub">O PIN atual de ${esc(prim(a.nome))} deixa de funcionar.</p><div id="pr"></div><div class="row"><button class="btn out" id="pf">Fechar</button><button class="btn" id="pg">Gerar</button></div>`, (d, f) => { $('#pf', d).onclick = f; $('#pg', d).onclick = () => com($('#pg', d), async () => { const n = await api('dirNovoPin', S.tk, id); $('#pg', d).remove(); $('#pr', d).innerHTML = `<div class="count"><b>${n}</b><span>novo PIN</span></div>${waBt('55' + a.tel, `Oi, ${prim(a.nome)}! Seu novo PIN do app é ${n}. ${LINK}`, 'Enviar pelo WhatsApp', 'btn full')}<br><br>`; }); });
  if ($('#ps')) $('#ps').onclick = () => com($('#ps'), async () => { await api('dirSituacao', S.tk, id, a.situacao !== 'pausado'); await ab(); });
  $('#xx').onclick = () => folha(`<h3>Excluir ${esc(prim(a.nome))}?</h3><p class="sub">Apaga a avaliação, as séries e o histórico, as fotos e as indicações. Não dá para desfazer. Para só interromper, use Pausar acesso.</p><div class="row"><button class="btn out" id="ef">Cancelar</button><button class="btn" id="es" style="background:#b00020;border-color:#b00020">Excluir tudo</button></div>`, (d, f) => { $('#ef', d).onclick = f; $('#es', d).onclick = () => com($('#es', d), async () => { await api('dirExcluir', S.tk, id); f(); await recarregarDir(); telaDirecao(); toast('Aluno excluído'); }); });
}
function htmlPagto(a) {
  const p = a.plano, L = a.pagamentos.filter(x => x.situacao === 'pago');
  return `<h2><span class="sq"></span>Plano e pagamento</h2>${p.aviso ? `<div class="nova" style="margin-top:0"><b>Diz que pagou ${reais(p.aviso.valor)}</b><p>Plano ${PLANO_TXT(p.aviso.plano)}, avisado em ${br(p.aviso.data)}. Confira no seu extrato antes de confirmar.</p><button class="btn full" id="pgc">Recebi, confirmar</button><p style="text-align:center;margin:10px 0 0"><button class="link" id="pgn" style="color:#111">Não recebi</button></p></div>` : ''}
    <p style="margin:0 0 8px">${p.fim ? `${p.dias < 0 ? 'Venceu em' : 'Válido até'} <b>${brA(p.fim)}</b>.` : 'Nenhum plano registrado. Os preços aparecem na tela do aluno.'}</p>${p.fim || p.aviso ? '' : '<button class="btn full" id="pgz">Não cobrar: cortesia de 6 meses</button>'}${L.map(x => `<div class="item"><span class="nm">${esc(PLANO_TXT(x.plano)[0].toUpperCase() + PLANO_TXT(x.plano).slice(1))}<small>${Number(x.valor) ? reais(x.valor) + ' · ' : ''}${brA(x.inicio)} a ${brA(x.fim)}</small></span><button class="link" data-pgx="${x.id}">Desfazer</button></div>`).join('')}
    <label class="field" style="margin-top:12px"><span>Registrar sem passar pelo app</span><select id="pgr"><option value="">Escolha</option><option value="mensal">Pagou o mensal</option><option value="trimestral">Pagou o trimestral</option><option value="semestral">Pagou o semestral</option><option value="cortesia1">Cortesia de 1 mês</option><option value="cortesia6">Cortesia de 6 meses</option></select></label>`;
}
function ligarPagto(a, ab) {
  const reg = (b, pl) => com(b, async () => { const fim = await api('dirPagamento', S.tk, a.id, pl); await ab(); toast('Plano válido até ' + brA(fim)); });
  if ($('#pgc')) $('#pgc').onclick = () => reg($('#pgc'), a.plano.aviso.plano); if ($('#pgn')) $('#pgn').onclick = () => com($('#pgn'), async () => { await api('dirApagarPagamento', S.tk, a.plano.aviso.id); await ab(); toast('Aviso removido'); });
  if ($('#pgz')) $('#pgz').onclick = () => reg($('#pgz'), 'cortesia6');
  $('#pgr').onchange = () => { const v = $('#pgr').value; if (v) reg($('#pgr'), v); }; $$('[data-pgx]').forEach(b => b.onclick = () => com(b, async () => { await api('dirApagarPagamento', S.tk, b.dataset.pgx); await ab(); toast('Registro desfeito'); }));
}
function htmlIndica(a) {
  const x = a.indica, q = a.indicou, de = q && S.d.alunos.find(y => y.id === q.de), outros = S.d.alunos.filter(y => y.id !== a.id);
  return `<h2><span class="sq"></span>Indicação</h2>${q ? `<p style="margin:0 0 8px">Veio por indicação de <b>${esc(de ? de.nome : 'aluno excluído')}</b>.</p>${q.situacao === 'usada' ? '<p class="sub">Já contou para um mês grátis.</p>' : `<button type="button" class="op" id="ias" aria-pressed="${q.situacao === 'assinou'}"><i></i><span>Assinou e pagou o 1º mês<small>Marque para contar na indicação de quem convidou</small></span></button>`}` : outros.length ? `<label class="field"><span>Quem indicou ${esc(prim(a.nome))}?</span><select id="iqi"><option value="">Ninguém</option>${outros.map(y => `<option value="${y.id}">${esc(y.nome)}</option>`).join('')}</select></label>` : ''}
    <p style="margin:12px 0 0">Indicou ${plural(x.lista.length, 'pessoa', 'pessoas')}. ${x.ok} de ${x.meta} para o próximo mês grátis.${x.lista.length ? `<br><span style="color:var(--g)">${esc(x.lista.map(i => i.nome + (i.situacao === 'respondeu' ? ' (ainda não assinou)' : ' (assinou)')).join(', '))}</span>` : ''}</p>${x.meses ? `<div class="nova"><b>${plural(x.meses, 'mês grátis', 'meses grátis')} para dar</b><p>Marque depois de combinar com ${esc(prim(a.nome))}.</p><button class="btn full" id="img">Registrar que dei um mês</button></div>` : ''}`;
}
function ligarIndica(a, ab) {
  if ($('#ias')) $('#ias').onclick = () => com($('#ias'), async () => { const s = a.indicou.situacao !== 'assinou'; await api('dirAssinou', S.tk, a.id, s); const y = scrollY; await ab(); setTimeout(() => scrollTo(0, y), 60); toast(s ? 'Indicação confirmada' : 'Confirmação desfeita'); });
  if ($('#iqi')) $('#iqi').onchange = () => com($('#iqi'), async () => { await api('dirQuemIndicou', S.tk, a.id, $('#iqi').value); toast('Indicação registrada'); await ab(); });
  if ($('#img')) $('#img').onclick = () => com($('#img'), async () => { await api('dirMesGratis', S.tk, a.id); await ab(); folha(`<div class="fun"><h3>Mês grátis registrado</h3><p class="sub">Avise ${esc(prim(a.nome))} pelo WhatsApp. A mensagem já está pronta.</p>${waBt('55' + a.tel, `Oi, ${prim(a.nome)}! Aqui é o ${PROF}. Suas indicações completaram e seu próximo mês na consultoria é por minha conta. Obrigado por trazer gente boa!`, 'Avisar agora', 'btn full')}<button class="btn out full" id="ff" style="margin-top:10px">Depois</button></div>`, (d, f) => { $('#ff', d).onclick = f; }); });
}
function folhaRecado(para, nome, texto) {
  folha(`<h3>${para === '*' ? 'Recado para todos' : 'Recado para ' + esc(prim(nome))}</h3><label class="field"><span>Abre em destaque quando o aluno entra no app</span><textarea id="rt" maxlength="600">${esc(texto || '')}</textarea></label><div class="msg" id="rm"></div><div class="row"><button class="btn out" id="rf">Cancelar</button><button class="btn" id="rs">Publicar</button></div>`, (d, f) => { $('#rt', d).focus(); $('#rf', d).onclick = f; $('#rs', d).onclick = () => com($('#rs', d), async () => { const r = await api('dirRecado', S.tk, para, $('#rt', d).value); f(); toast('Recado publicado' + (r && r.avisados ? `. ${plural(r.avisados, 'aluno avisado', 'alunos avisados')} no celular` : '')); await recarregarDir(); if (S.aba === 'drecados') telaDirecao(); }, $('#rm', d)); });
}
/* Opcional, pelo link "avisar" em Recados (o Pedro não quer ser cobrado a cada recado): WhatsApp com o texto pronto, sem repetir o recado */
const quemAvisar = para => S.d.alunos.filter(a => a.situacao === 'ativo' && (para === '*' || a.id === para));
const avisoTxt = a => `Oi${a ? ', ' + prim(a.nome) : ''}! Aqui é o ${PROF}. Tem recado novo para você no app: ${LINK}`;
/* A fila fica guardada no aparelho: se o app recarregar enquanto o professor está no WhatsApp, ele continua de onde parou */
const fila = { ler() { try { const f = JSON.parse(guarda.get('fila')); return f && Date.now() - f.t < 864e5 ? f : null; } catch (e) { return null; } }, gravar(f) { guarda.set('fila', f ? JSON.stringify(f) : ''); }, falta: f => f ? f.ids.filter(id => f.ja.indexOf(id) < 0 && S.d.alunos.some(a => a.id === id)) : [] };
async function copiar(t) {
  try { await navigator.clipboard.writeText(t); } catch (e) { const x = document.createElement('textarea'); x.value = t; document.body.appendChild(x); x.select(); document.execCommand('copy'); x.remove(); }
  toast('Texto copiado');
}
function folhaAvisar(para) {
  const L = quemAvisar(para); if (!L.length) return;
  if (L.length === 1) return folha(`<h3>Avisar pelo WhatsApp</h3><p class="sub">${esc(prim(L[0].nome))} só vê o recado quando abre o app. Avise pelo WhatsApp, com a mensagem pronta.</p>${waBt('55' + L[0].tel, avisoTxt(L[0]), 'Avisar ' + prim(L[0].nome), 'btn full')}<button class="btn out full" id="af" style="margin-top:14px">Fechar</button>`, (d, f) => { $('#af', d).onclick = f; $('a.btn', d).addEventListener('click', () => setTimeout(f, 400)); });
  folha(`<h3>Avisar pelo WhatsApp</h3><p class="sub">Quem você quer avisar pelo WhatsApp? O app abre uma conversa por vez, com o texto pronto. Você só toca em enviar.</p><button type="button" class="link" id="at" style="min-height:38px"></button><div class="quem2">${L.map(a => `<button type="button" class="op" data-q="${a.id}" aria-pressed="true"><i></i><span>${esc(a.nome)}</span></button>`).join('')}</div>
    <button class="btn full" id="ai" style="margin-top:14px"></button><button class="btn out full" id="af" style="margin-top:10px">Fechar</button><p class="sub" style="margin:16px 0 0;font-size:14px">Prefere uma lista de transmissão? <button class="link" id="ac">Copiar o texto</button> e cole nela. Só recebe quem tem o seu número salvo.</p>`, (d, f) => {
    const M = () => $$('[data-q][aria-pressed=true]', d).map(b => b.dataset.q), ver = () => { const n = M().length; $('#at', d).textContent = n === L.length ? 'Desmarcar todos' : 'Marcar todos'; $('#ai', d).textContent = n ? `Avisar ${plural(n, 'aluno', 'alunos')}` : 'Marque quem avisar'; $('#ai', d).disabled = !n; };
    $$('[data-q]', d).forEach(b => b.onclick = () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); ver(); });
    $('#at', d).onclick = () => { const v = M().length !== L.length; $$('[data-q]', d).forEach(b => b.setAttribute('aria-pressed', v)); ver(); };
    $('#af', d).onclick = f; $('#ac', d).onclick = () => copiar(avisoTxt()); $('#ai', d).onclick = () => { fila.gravar({ t: Date.now(), ids: M(), ja: [] }); f(); folhaFila(); }; ver();
  });
}
function folhaFila() {
  folha('<div id="fq"></div>', (d, f) => {
    const fim = () => { f(); if (S.aba === 'drecados' && $('#nr')) dRecados(); };
    d.onclick = e => { if (e.target === d) fim(); };
    const passo = () => {
      const q = fila.ler(), R = fila.falta(q), a = R.length && S.d.alunos.find(x => x.id === R[0]), c = $('#fq', d);
      if (!a) { fila.gravar(null); c.innerHTML = '<div class="fun"><h3>Fila concluída</h3><p class="sub">O app abriu a conversa de cada aluno que você marcou.</p><button class="btn full" id="fz">Fechar</button></div>'; $('#fz', d).onclick = fim; return; }
      const n = q.ids.length - R.length + 1, seg = () => { q.ja.push(a.id); fila.gravar(q); };
      c.innerHTML = `<p class="sub" style="margin:0">${n} de ${q.ids.length}</p><h3>${esc(a.nome)}</h3><div class="pg"><i style="width:${100 * (n - 1) / q.ids.length}%"></i></div><p class="sub">Toque para abrir a conversa, envie e volte aqui. O próximo já vai estar pronto.</p>${waBt('55' + a.tel, avisoTxt(a), 'Avisar ' + prim(a.nome), 'btn full')}<div class="row" style="margin-top:10px"><button class="btn out" id="fp" style="flex:1">Pular</button><button class="btn out" id="fz" style="flex:1">Parar</button></div>`;
      $('a.btn', c).addEventListener('click', () => { seg(); setTimeout(passo, 400); }); $('#fp', c).onclick = () => { seg(); passo(); }; $('#fz', c).onclick = fim;
    };
    passo();
  });
}
const FB = { bloco: 'A', nivel: '0', met: '' };
function dBanco() {
  const todos = listarBanco(), L = listarBanco({ bloco: FB.bloco, nivel: FB.nivel }), mets = [...new Set(L.map(x => x.metodo))]; if (mets.indexOf(FB.met) < 0) FB.met = '';
  const V = L.filter(x => !FB.met || x.metodo === FB.met);
  $('#main').innerHTML = `<h1>Banco de treinos</h1><p class="sub">${todos.length} treinos e ${Object.keys(EX).length} exercícios.</p>${BANCO_STATUS === 'proposta' ? '<p class="vaviso"><i></i>Proposta, em validação técnica</p>' : ''}${listaDesafiosDir()}
    <div class="chips" style="margin-top:12px">${['A', 'B', 'C'].map(b => `<button class="chip" data-b="${b}" aria-pressed="${FB.bloco === b}">${b} · ${BLOCOS[b]}</button>`).join('')}</div><div class="chips">${NIVEIS.map((n, i) => `<button class="chip" data-n="${i}" aria-pressed="${FB.nivel === String(i)}">${n}</button>`).join('')}</div>
    <label class="field" style="margin-top:8px"><span>${FB.bloco === 'C' ? 'Modelo' : 'Método'}</span><select id="mt"><option value="">Todos (${L.length})</option>${mets.map(x => `<option${x === FB.met ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
    ${V.map(x => `<button class="vx" data-c="${x.cod}"><span class="bl ${x.bloco}">${x.bloco}</span><span class="nm">${esc(x.nome)}<small>${esc(x.metodo)} · ${x.cod}</small></span><span class="vgo"></span></button>`).join('')}`;
  figs($('#main')); $$('[data-dk]').forEach(b => b.onclick = () => folhaProtocolo(b.dataset.dk));
  $$('[data-b]').forEach(b => b.onclick = () => { FB.bloco = b.dataset.b; dBanco(); }); $$('#main [data-n]').forEach(b => b.onclick = () => { FB.nivel = b.dataset.n; dBanco(); }); $('#mt').onchange = () => { FB.met = $('#mt').value; dBanco(); };
  $$('[data-c]').forEach(b => b.onclick = () => { const s = abrirDoBanco(b.dataset.c); folha(`<h3>${esc(s.nome)}</h3><div class="comoe"><b>${esc(s.metodo)}</b>${esc(s.como)}</div>${sessaoTxt(s, 0)}<button class="btn full" id="bf" style="margin-top:14px">Fechar</button>`, (d, f) => { figs(d); $('#bf', d).onclick = f; }); });
}
function dRecados() {
  const nome = id => id === '*' ? 'todos' : prim((S.d.alunos.find(a => a.id === id) || {}).nome);
  $('#main').innerHTML = `<h1>Recados</h1><p class="sub">Aparecem no app dos alunos. Para falar só com um, abra a ficha dele.${(L => L.some(a => a.avisos) ? ` ${L.filter(a => a.avisos).length} de ${plural(L.length, 'aluno recebe', 'alunos recebem')} aviso no celular.` : '')(quemAvisar('*'))}</p><button class="btn full" id="nr">Novo recado para todos</button><div style="margin-top:14px">${(n => n ? `<button class="link" id="fc" style="min-height:38px">Continuar os avisos (${plural(n, 'aluno', 'alunos')})</button>` : '')(fila.falta(fila.ler()).length)}${S.d.recados.map(r => `<div class="rec"><small>${br(r.data)} · para ${esc(nome(r.para))} · ${quemAvisar(r.para).length ? `<button class="link" data-av="${r.para}">avisar</button> · ` : ''}<button class="link" data-ap="${r.id}">apagar</button></small>${esc(r.texto)}</div>`).join('') || '<p class="empty">Nenhum recado publicado.</p>'}</div>`;
  $('#nr').onclick = () => folhaRecado('*'); if ($('#fc')) $('#fc').onclick = folhaFila; $$('[data-av]').forEach(b => b.onclick = () => folhaAvisar(b.dataset.av)); $$('[data-ap]').forEach(b => b.onclick = () => com(b, async () => { await api('dirApagarRecado', S.tk, b.dataset.ap); await recarregarDir(); telaDirecao(); }));
}
function dAjustes() {
  $('#main').innerHTML = `<h1>Ajustes</h1><h2><span class="sq"></span>Troca mensal de série</h2><p class="sub">Abre depois de 4 semanas e conforme os dias de treino do aluno: 2 por semana = 8 treinos, 3 = 12, 4 = 16 e 5 = 20. A primeira série sempre passa por você.</p>
    ${opcoes([['ok', 'Sempre com meu OK', 'Toda série nova espera sua conferência.'], ['auto', 'Automática, com trava', 'Libera na hora. Vem para você quando há dor, mudança na saúde, condição de saúde marcada ou subida de nível.']], S.d.conf.renovacao)}
    <h2><span class="ci"></span>Meta do mês e indicação</h2><div class="row"><label class="field" style="flex:1"><span>Check-ins no mês</span><input id="mm" type="tel" inputmode="numeric" maxlength="2" value="${esc(S.d.conf.metames)}"></label><label class="field" style="flex:1"><span>Amigos por mês grátis</span><input id="mi" type="tel" inputmode="numeric" maxlength="2" value="${esc(S.d.conf.indicacoes)}"></label></div><div class="msg" id="mx"></div><button class="btn out sm" id="ms">Salvar metas</button>
    <h2><span class="ci"></span>Planos e Pix</h2><p class="sub">${S.d.conf.pixchave ? 'Ligado. O aluno escolhe o plano e paga pelo código Pix. Você confirma depois de ver no extrato.' : 'Desligado. Preencha a chave para o aluno poder pagar pelo app.'}</p><label class="field"><span>Tipo da chave</span><select id="xt">${[['celular', 'Celular'], ['cpf', 'CPF'], ['cnpj', 'CNPJ'], ['email', 'E-mail'], ['aleatoria', 'Chave aleatória']].map(([v, t]) => `<option value="${v}"${S.d.conf.pixtipo === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
    <label class="field"><span>Chave Pix (vazio desliga)</span><input id="xk" type="text" autocomplete="off" value="${esc(S.d.conf.pixchave)}"></label><label class="field"><span>Nome do titular da conta</span><input id="xn" type="text" maxlength="25" value="${esc(S.d.conf.pixnome)}"></label><div class="row"><label class="field" style="flex:1"><span>Mensal (R$)</span><input id="xm" type="text" inputmode="decimal" value="${esc(S.d.conf.precomensal.replace('.', ','))}"></label><label class="field" style="flex:1"><span>Trimestral (R$)</span><input id="x3" type="text" inputmode="decimal" value="${esc(S.d.conf.precotrimestral.replace('.', ','))}"></label><label class="field" style="flex:1"><span>Semestral (R$)</span><input id="xs" type="text" inputmode="decimal" value="${esc(S.d.conf.precosemestral.replace('.', ','))}"></label></div><div class="msg" id="xe"></div><button class="btn out sm" id="xo">Salvar planos</button>
    ${S.d.conf.recebida == null ? '' : `<h2><span class="ci"></span>Avaliação recebida</h2><p class="sub">Recado automático que a pessoa vê assim que envia a avaliação. Onde estiver {nome}, entra o nome dela. Vazio desliga.</p><textarea id="rv" maxlength="600">${esc(S.d.conf.recebida)}</textarea><button class="btn out sm" id="rb" style="margin-top:8px">Salvar recado</button>`}
    <h2><span class="ci"></span>Boas-vindas</h2><p class="sub">Recado automático que a pessoa vê quando o treino é liberado. Vazio desliga.</p><textarea id="bv" maxlength="600">${esc(S.d.conf.boasvindas)}</textarea><button class="btn out sm" id="bs" style="margin-top:8px">Salvar boas-vindas</button>
    <h2><span class="ci"></span>Link para vender</h2><p class="sub">Envie este link a quem quer a consultoria. A pessoa responde a avaliação e aparece em Alunos.</p>${convite('Enviar pelo WhatsApp', 'btn full')}<p style="margin-top:30px"><button class="link" id="sa">Sair</button></p>`;
  $$('#main .op').forEach(b => b.onclick = () => com(b, async () => { await api('dirConfig', S.tk, b.dataset.v); S.d.conf.renovacao = b.dataset.v; dAjustes(); toast('Ajuste salvo'); })); $('#sa').onclick = sairDoApp;
  $('#xo').onclick = () => com($('#xo'), async () => { await api('dirPix', S.tk, { tipo: $('#xt').value, chave: $('#xk').value, nome: $('#xn').value, cidade: S.d.conf.pixcidade, mensal: $('#xm').value, trimestral: $('#x3').value, semestral: $('#xs').value }); await recarregarDir(); const y = scrollY; dAjustes(); scrollTo(0, y); toast('Planos salvos'); }, $('#xe'));
  $('#ms').onclick = () => com($('#ms'), async () => { const a = $('#mm').value, b = $('#mi').value; await api('dirMetas', S.tk, a, b); await recarregarDir(); $('#mx').textContent = ''; toast('Metas salvas'); }, $('#mx'));
  if ($('#rb')) $('#rb').onclick = () => com($('#rb'), async () => { const v = $('#rv').value.trim(); await api('dirBoasVindas', S.tk, v, 'recebida'); S.d.conf.recebida = v; toast('Recado salvo'); });
  $('#bs').onclick = () => com($('#bs'), async () => { const v = $('#bv').value.trim(); await api('dirBoasVindas', S.tk, v); S.d.conf.boasvindas = v; toast('Boas-vindas salvas'); });
}

/* ---------- demonstração (dados fictícios, só na memória do navegador) ---------- */
function criarDemo() {
  const io = memoria(null), N = criarNucleo(io), D = () => N.entrarDirecao('0000').token, base = { pin: '1234', aceite: true, local: 'completa', saude: [], limites: [], objecoes: [] };
  const novo = o => N.enviarAnamnese({ ...base, ...o }).token, idDe = n => N.dirCarregar(D()).alunos.find(a => a.nome === n).id;
  const treina = (tk, d, dor) => { io.avancar(d); const p = N.painel(tk), s = p.serie.plano.sessoes[p.prox], c = {}; s.princ.forEach(l => { if (['barra', 'halter', 'maq', 'polia'].indexOf(EX[l.ex].eq2) >= 0 && EX[l.ex].g !== 'core') c[l.ex] = p.cargas[l.ex] ? p.cargas[l.ex] + 2 : 8 + (l.ex.length % 5) * 2; }); N.concluirTreino(tk, { serie: p.serie.id, sessao: p.prox, feitos: [...Array(s.princ.length + s.metab.itens.length).keys()], cargas: c, esforco: 'certo', dor: dor || '' }); };
  io.avancar(-32);
  const ana = novo({ nome: 'Ana Exemplo', tel: '27900000001', idade: 41, objetivo: 'emagrecer', nivel: '0', tempo: 'parado', freq: '3', minutos: '45', objecoes: ['inseguranca', 'tempo'] }); N.dirLiberar(D(), idDe('Ana Exemplo'));
  const rui = novo({ nome: 'Rui Exemplo', tel: '27900000002', idade: 36, objetivo: 'forca', nivel: '1', tempo: 'ate2', freq: '4', minutos: '60' }); N.dirLiberar(D(), idDe('Rui Exemplo')); treina(rui, 2); treina(rui, 2); treina(rui, 1);
  for (let i = 0; i < 12; i++) treina(ana, 2); io.avancar(-(io.B.dia));
  N.dirRecado(D(), idDe('Ana Exemplo'), 'Ana, vi que você completou os treinos da série. Capricha na resposta da troca, que é ela que define o próximo estímulo.');
  novo({ nome: 'Bia Exemplo', tel: '27900000003', idade: 34, objetivo: 'forca', nivel: '1', tempo: 'menos6', freq: '3', minutos: '60', limites: ['joelho'], dorTipo: 'antiga', limitesTxt: 'Incomoda ao descer escada', objecoes: ['aparelhos', 'machuquei'] });
  novo({ nome: 'Caio Exemplo', tel: '27900000004', idade: 58, objetivo: 'saude', nivel: '0', tempo: 'parado', freq: '2', minutos: '45', saude: ['coracao'], saudeTxt: 'Pressão alta controlada com remédio', objecoes: ['animo'] });
  novo({ nome: 'Lara Exemplo', tel: '27900000005', idade: 39, objetivo: 'forca', nivel: '1', tempo: 'ate2', freq: '3', minutos: '60', limites: ['ombro'], dorTipo: 'semaval', ombroLado: 'dir', ombroTempo: 'm12', ombroMov: ['acima', 'dormir'], ombroDor: '2' });
  const cod = N.painel(ana).indica.cod, desenho = (a, b) => { const c = document.createElement('canvas'); c.width = 600; c.height = 450; const g = c.getContext('2d'); g.fillStyle = a; g.fillRect(0, 0, 600, 450); g.fillStyle = b; g.beginPath(); g.arc(300, 225, 130, 0, 7); g.fill(); g.fillStyle = '#111'; g.font = '600 22px sans-serif'; g.fillText('foto ilustrativa', 24, 424); return c.toDataURL('image/jpeg', .8); };
  N.enviarFoto(ana, { img: desenho('#e2e2e2', '#f2c300'), legenda: 'Fechei a série de hoje!' }); const f1 = N.painel(ana).fotos[0].id; N.dirCurtir(D(), f1, true); N.comentarFoto(D(), f1, 'Boa, Ana! Semana que vem dá para subir a carga do supino.'); N.enviarFoto(rui, { img: desenho('#f3f3f1', '#9a9a9a'), legenda: 'Dia de puxada' });
  novo({ nome: 'Leo Exemplo', tel: '27900000006', idade: 33, objetivo: 'saude', nivel: '0', tempo: 'parado', freq: '2', minutos: '45', indicado: cod }); N.dirQuemIndicou(D(), idDe('Rui Exemplo'), idDe('Ana Exemplo')); N.dirAssinou(D(), idDe('Rui Exemplo'), true);
  N.dirPix(D(), { tipo: 'email', chave: 'demonstracao@exemplo.com', nome: 'Conta de demonstracao', mensal: '59,90', trimestral: '149,90', semestral: '239,90' }); N.dirPagamento(D(), idDe('Ana Exemplo'), 'cortesia1'); const bia = N.entrar('27900000003', '1234').token; N.avisarPagamento(bia, 'semestral');
  N.desafioComecar(ana, { des: 'flexoes', teste: 8, variacao: 'flexaoinclinada' }); N.dirLiberar(D(), idDe('Lara Exemplo')); N.desafioComecar(N.entrar('27900000005', '1234').token, { des: 'barras', teste: 0 });
  return { N, ana, D, io, hoje: io.hoje };
}
let demo = null;
function barraDemo() {
  if (!DEMO) return; const el = $('#demo'); el.className = 'demo';
  const ativo = !S.tk ? 'nova' : S.modo === 'direcao' ? 'dir' : 'aluna';
  document.body.classList.add('com-demo');
  el.innerHTML = `<b>Demonstração: escolha a tela</b>${[['aluna', 'Aluno'], ['dir', 'Administrador'], ['nova', 'Cadastro novo']].map(([k, t]) => `<button data-dm="${k}" aria-pressed="${k === ativo}">${t}</button>`).join('')}`;
  $$('[data-dm]', el).forEach(b => b.onclick = () => { const k = b.dataset.dm; if (k === 'nova') sair(); else entrarCom(k === 'dir' ? 'direcao' : 'aluno', k === 'dir' ? demo.D() : demo.ana); window.scrollTo(0, 0); });
}
if (DEMO) { demo = criarDemo(); nucleoDemo = demo.N; S.tk = demo.ana; S.modo = 'aluno'; guarda.set('rec', ''); guarda.set('fot', ''); }
inicio();

/* Atualização automática: versão nova publicada recarrega o app ao abrir ou voltar, sem perder o login */
const VERSAO = '29';
async function conferirVersao() { try { const v = (await (await fetch('version.json?t=' + Date.now(), { cache: 'no-store' })).json()).versao; if (v && v !== VERSAO && sessionStorage.getItem('orlacons_v') !== v) { sessionStorage.setItem('orlacons_v', v); const q = new URLSearchParams(location.search); q.set('v', v); location.replace(location.pathname + '?' + q); } } catch (e) { } }
/* Voltou para o app: busca o que mudou (treino liberado, cortesia, recado), sem mexer em treino em andamento, folha aberta ou texto sendo escrito */
let vistoEm = Date.now();
const podeAtualizar = () => S.tk && !$('.sheet') && !$('#fim') && !$('#vt') && (S.modo === 'direcao' ? S.d && ['alunos', 'dfotos'].indexOf(S.aba) >= 0 : S.p);
async function atualizarAoVoltar() {
  if (Date.now() - vistoEm < 5000 || !podeAtualizar()) return; vistoEm = Date.now();
  try {
    const dir = S.modo === 'direcao', aba = S.aba, tk = S.tk, n = await api(dir ? 'dirCarregar' : 'painel', tk);
    if (tk !== S.tk || aba !== S.aba || !podeAtualizar() || JSON.stringify(n) === JSON.stringify(dir ? S.d : S.p)) return;
    const y = scrollY; if (dir) { S.d = n; telaDirecao(); } else { S.p = n; telaAluno(); } scrollTo(0, y);
  } catch (e) { }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) atualizarAoVoltar(); });
if (!DEMO) { conferirVersao(); document.addEventListener('visibilitychange', () => { if (!document.hidden) conferirVersao(); }); }
