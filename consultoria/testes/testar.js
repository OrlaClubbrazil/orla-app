/* node consultoria/testes/testar.js · confere o motor em todas as combinações de anamnese e o fluxo completo */
const fs = require('fs'), path = require('path'), assert = require('assert');
const ler = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const M = new Function(ler('banco.js') + ler('nucleo.js') + ler('desafios.js') + ler('avisos.js') + ler('memoria.js') + ';return { planoNoTempo, duplasDe, duracaoReal, P256, avisoHost, EX, ANAM, SELECOES, METODOS, MODELOS_C, gerarSerie, emComum, treinoIgual, conferirPlano, evitaTxt, DOSE_CORE, PESO, listarBanco, abrirDoBanco, podeUsar, criarNucleo, memoria, nivelSeguro, volumeSemana, pixCodigo, chavePix, somaMeses, DESAFIOS, motivoDesafio, PEDE, FINAIS, finaisManual, rodizio };')();
Object.keys(M.EX).forEach(k => { const e = M.EX[k]; assert(e.nome && e.como && e.cuidado && e.poses && e.g && e.sente, 'ficha incompleta: ' + k); });
/* Banco grande (versão 28): toda ficha completa, dose para todo exercício de tronco, nível certo nas seleções, material pedido só quando a academia tem */
{ const K = Object.keys(M.EX), nomes = K.filter(k => M.EX[k].g !== 'desafio').map(k => M.EX[k].nome); assert(K.length >= 250, 'banco ' + K.length); assert.strictEqual(new Set(nomes).size, nomes.length, 'nome repetido');
  K.forEach(k => { const e = M.EX[k]; if (e.g === 'core') assert(M.DOSE_CORE[k], 'sem dose: ' + k); assert(e.como.length === 3 && !/undefined|\u2014/.test(e.como.join() + e.cuidado + e.nome), 'texto ' + k); }); Object.keys(M.PESO).forEach(k => assert(M.EX[k] && M.ANAM.pesos.some(x => x[0] === M.PESO[k]), 'material ' + k));
  Object.values(M.SELECOES).forEach(L => { assert.strictEqual(L.length, 20); L.forEach(q => q.princ.concat(q.comp).forEach(x => String(x).split('|').forEach((y, i, z) => assert(M.EX[y] && M.EX[y].niv <= (z.length > 1 ? i : 0), q.id + ' ' + y)))); });
  const c = { nivel: 2, local: 'completa', limites: [], pesos: ['nenhuma'] }; assert(!M.podeUsar('agachsmith', c) && M.podeUsar('agachsmith', { ...c, pesos: ['smith'] }) && !M.podeUsar('agachcalco', { ...c, motor: 2 }) && M.podeUsar('agachcalco', { ...c, motor: 3 }));
  const a = { freq: '4', minutos: '60', objetivo: 'forca', local: 'pequena', pesos: ['nenhuma'], limites: ['joelho'], divisao: 'separado', cardio: ['esteira'], evitar: M.ANAM.evitar.map(x => x[0]).filter(x => x !== 'nenhuma') }; for (let g = 0; g < 40; g++) for (const motor of [2, 3]) M.gerarSerie({ id: 'e' + g, anam: a, nivel: g % 3, num: 1, giro: g, volume: 0, motor }).sessoes.forEach(t => assert(t.princ.length && t.nome)); console.log('banco grande:', K.length, 'exercícios'); }
/* Ajuste de tempo (30/12/2026): mesmos exercícios, na mesma ordem; separa as duplas pedidas; pausa e séries nunca abaixo do mínimo */
if (process.env.PARTE ? process.env.PARTE === '0' : true) { let q = 0, coube = 0, sp = 0; for (const objetivo of ['forca', 'emagrecer']) for (const nivel of [0, 1, 2]) for (const minutos of ['45', '60', '75']) for (const freq of ['2', '3', '4']) for (let giro = 0; giro < 12; giro++) {
  const pl = M.gerarSerie({ id: 't' + giro, anam: { local: 'completa', minutos, objetivo, freq }, nivel, num: 1, giro }), foto = JSON.stringify(pl), separar = {}; pl.sessoes.forEach((s, i) => { separar[i] = M.duplasDe(s).map(x => x.n); sp += separar[i].length; });
  const si = pl.sessoes.findIndex(s => s.bloco !== 'C'), real = pl.sessoes[si].min + 20, r = M.planoNoTempo(pl, { meta: 60, real, sessao: si, separar }); assert.strictEqual(JSON.stringify(pl), foto, 'não mexe no original');
  r.sessoes.forEach((s, i) => { const o = pl.sessoes[i]; if (s.bloco === 'C') return assert.deepStrictEqual(s, o); assert.deepStrictEqual(s.princ.map(l => l.ex), o.princ.map(l => l.ex)); assert.deepStrictEqual([s.metab, s.mob, s.ativ, s.calma], [o.metab, o.mob, o.ativ, o.calma]); assert(!M.duplasDe(s).length, 'separou'); assert(!/undefined|NaN/.test(JSON.stringify(s)) && s.min > 0);
    s.princ.forEach((l, k) => { const p0 = o.princ[k]; assert(l.s <= p0.s && l.s >= Math.min(2, p0.s) && l.r === p0.r, 'séries'); const a = parseInt(l.d, 10), b = parseInt(p0.d, 10); assert(!b || a <= b && a >= Math.min(b, 45), 'pausa ' + p0.d + ' ' + l.d); assert(/[ABC]$/.test(l.g) || !/dupla|biset|triset/.test(l.d)); });
    const g = s.princ.map(l => parseInt(l.g, 10)); assert(g[0] === 1 && g.every((x, k) => !k || x === g[k - 1] || x === g[k - 1] + 1), 'numeração ' + s.princ.map(l => l.g)); q++; if (s.min <= 60) coube++; });
  if (pl.sessoes.length > 1) { const u = M.planoNoTempo(pl, { meta: 60, real, sessao: si, separar, so: true }); u.sessoes.forEach((s, i) => i === si ? assert.deepStrictEqual(s, r.sessoes[i]) : assert.deepStrictEqual(s, pl.sessoes[i])); }
  const r2 = M.planoNoTempo(r, { meta: 60 }); r2.sessoes.forEach((s, i) => { assert.deepStrictEqual(s.princ, r.sessoes[i].princ, 'repetir não corta de novo'); assert(Math.abs(s.min - r.sessoes[i].min) <= 1); }); }
  assert(sp > 100); console.log(`ajuste de tempo: ok, ${coube} de ${q} treinos que passavam 20 min couberam em 60`); }
let vt = 0, va = 0, pior = {}, n = 0, curtos = {}, maxMin = {}, soma = {}, qt = {};
const limites = [[], ...M.ANAM.limites.map(l => [l[0]]), ['joelho', 'lombar'], ['ombro', 'punho'], ['joelho', 'lombar', 'ombro', 'quadril', 'tornozelo', 'punho', 'cervical']];
/* As respostas novas (29/12/2026) entram em metade da varredura. PARTE=1/3 roda só um terço das combinações; PARTE=0 pula a varredura e testa só o fluxo. */
const PT = (process.env.PARTE || '').split('/').map(Number), fatia = process.env.PARTE ? (PT[0] ? i => i % PT[1] === PT[0] - 1 : () => false) : () => true; let combo = 0;
const NOVAS = q => ({ carga: [undefined, 'pesada', 'leve', 'media', 'naosei'][q % 5], impacto: ['sim', 'nao', 'pouco', undefined][(q >> 1) % 4], divisao: ['junto', 'separado', 'tanto'][q % 3], variar: ['varia', 'igual', 'tanto', 'varia'][q % 4], focos: [[], ['gluteos'], ['gluteos', 'pernas'], ['costas', 'bracos'], ['ombros']][q % 5], menos: [['bracos'], ['nenhuma'], ['ombros', 'peito'], ['pernas'], undefined, ['bracos', 'ombros', 'peito', 'pernas']][q % 6], estilo: [['livre'], ['maquina'], ['polia', 'livre'], ['corpo'], undefined, ['nenhuma']][(q >> 1) % 6], pesos: [['barra', 'kettlebell'], ['nenhuma'], ['barra', 'elastico', 'fita'], undefined][(q >> 2) % 4], evitar: [['afundo'], ['hipthrust', 'agachbarra'], undefined, ['supinobarra', 'flexao', 'prancha', 'barrafixa', 'burpee', 'corrida'], ['nenhuma']][q % 5] });
for (const nova of [0, 1]) for (const local of ['completa', 'pequena']) for (const nivel of [0, 1, 2]) for (const minutos of ['30', '45', '60', '75']) for (const objetivo of ['forca', 'emagrecer']) for (const lim of limites) for (const saude of [[], ['coracao']]) for (let giro = 0; giro < 10; giro++) {
  if (!fatia(combo++)) continue; const nv = saude.length ? 0 : nivel, anam = { local, minutos, objetivo, limites: lim, saude, freq: ['2', '3', '4', '5'][giro % 4], objecoes: [], foco: ['geral', 'gluteos', 'peito', 'costas', 'ombros', 'bracos', 'pernas'][giro % 7], perna: giro % 3 ? 'junto' : 'dia', gosto: ['medio', 'curto', 'longo'][(giro >> 1) % 3], dorTipo: ['antiga', 'semaval', 'forte'][giro % 3], ombroDor: ['0', '1', '2', '3'][giro % 4], ombroMov: giro % 5 ? ['acima'] : ['empurrar'], cardio: [undefined, ['nenhuma'], ['remo'], ['esteira', 'corda'], ['eliptico', 'escada', 'cordanaval'], M.ANAM.cardio.map(x => x[0])][(giro * 5 + nivel) % 6] }, so2 = nova && Object.assign(anam, { idade: [20, 65, 45, 78][(giro + nivel) % 4], espera: ['calma', 'tanto', 'direto'][(giro + lim.length) % 3], objecoes: [[], ['tempo'], ['machuquei'], ['repetitivo'], ['inseguranca']][(giro + combo) % 5], evitarTxt: giro % 4 ? '' : 'cadeira extensora e búlgaro', ...(giro % 5 === 2 ? { objetivo: 'retomar' } : {}) }, NOVAS(giro * 7 + nivel * 5 + lim.length + combo % 11)), forte = lim.length && (anam.dorTipo === 'forte' || (lim.includes('ombro') && anam.ombroDor === '3'));
  const s = M.gerarSerie({ id: 'x' + giro, anam, nivel: nv, num: 1, giro, volume: [-1, 0, 1][giro % 3] }), c = { nivel: nv, local, limites: lim, cardio: anam.cardio, pesos: anam.pesos, evitar: anam.evitar, evitaTxt: M.evitaTxt(anam), idoso: anam.idade >= 60 && (!nv || saude.length > 0 || !!forte || anam.carga === 'leve' || anam.objetivo === 'retomar' || (anam.objecoes || []).includes('machuquei') || (lim.length > 0 && !forte && (anam.dorTipo === 'semaval' || (lim.includes('ombro') && anam.ombroDor === '2')))) }; c.semImpacto = c.idoso || anam.impacto === 'nao'; c.poucoImpacto = anam.impacto === 'pouco'; if (anam.idade >= 65) assert(s.sessoes.every(t => t.ativ.concat(t.prev).some(q => q[0] === 'equilibrio')), 'equilíbrio 65+'); if (c.idoso) { s.sessoes.forEach(t => { assert(t.ativ.concat(t.prev).some(q => q[0] === 'equilibrio'), 'equilíbrio ' + t.cod); assert(t.bloco === 'C' || t.princ.every(l => l.s <= 4 && !/^(agachsalto|saltocaixa)/.test(l.ex)), 'séries 60+ ' + JSON.stringify(t.princ)); assert(!/Tabata|Por tempo/.test(t.metab.tipo + t.metodo)); }); } assert(!/romeno/.test(JSON.stringify(s)), 'romeno voltou'); { const cf = M.conferirPlano(s, anam, []); s.porque.forEach(q => assert(q[0] && q[1] && !/undefined|NaN|Infinity/.test(q.join(' ')), JSON.stringify(q))); assert(!cf.length, 'conferência: ' + JSON.stringify([cf, anam])); }
  // regra de 28/12/2026: superior e inferior alternados, inclusive quando o rodízio recomeça; swing nunca entra sozinho
  const lado = t => t.bloco === 'C' ? 'C' : !t.rot ? 'tudo' : t.rot.split(' ')[0], or = s.sessoes.map(lado); or.forEach((x, i) => { const y = or[(i + 1) % or.length]; if (x === 'Superior') assert.strictEqual(y, 'Inferior', or.join()); if (x === 'Inferior') assert.notStrictEqual(y, 'Inferior', or.join()); });
  if (anam.divisao === 'junto') assert(or.every(x => x === 'tudo' || x === 'C') && s.sessoes.every((x, i) => x.bloco === 'C' || x.bloco !== s.sessoes[(i + 1) % s.sessoes.length].bloco), 'juntos: empurrada e puxada alternadas'); else if ((anam.divisao === 'separado' && !(anam.freq === '2' && lim.includes('ombro') && !forte)) || +anam.freq >= 4 || (!anam.divisao && anam.freq === '3' && anam.perna === 'dia')) assert(!or.includes('tudo'), 'blocos inteiros em dias seguidos'); else assert(!or.includes('Superior'));
  assert(!/kbswing/.test(JSON.stringify(s.sessoes)), 'swing no automático');
  assert(s.sessoes.length >= 2);
  if (!anam.divisao && anam.perna !== 'dia') assert.strictEqual(s.sessoes.some(x => x.bloco === 'C'), objetivo !== 'forca' && +anam.freq >= 3, 'bloco C ' + objetivo + anam.freq);
  M.volumeSemana(s, anam).forEach(v => { vt++; if (v.feito > v.teto) { va++; const k = v.m + ' ' + ['ini', 'int', 'ava'][nv] + ' ' + anam.freq + 'x'; pior[k] = Math.max(pior[k] || 0, v.feito - v.teto); } });
  s.sessoes.forEach(t => assert(!('base_' in t) && (t.bloco === 'C' || t.princ.every(l => l.s >= 2)), 'séries ' + t.cod));
  if (lim.join() === 'ombro' && !forte) { const om = s.sessoes.filter(t => t.ombro); assert(om.length && om.length / s.sessoes.length * anam.freq >= (+anam.freq === 2 || (+anam.freq === 3 && !or.includes('Superior')) ? 2 : 4 / 3), 'ombro 2x ' + anam.freq); om.forEach(t => assert(t.princ.filter(l => /Série do ombro/.test(l.n)).length >= 2, 'série do ombro ' + minutos + t.cod + JSON.stringify(t.princ.map(l => l.ex)))); }
  s.sessoes.forEach(t => {
    const ids = [...t.princ.map(l => l.ex), ...t.metab.itens.map(i => i[0]), ...[...t.mob, ...t.ativ, ...t.calma].map(i => i[0])];
    ids.forEach(id => assert(M.podeUsar(id, c), `${t.cod} ${id} lim=${lim} local=${local} nv=${nv}`));
    const p = t.princ.map(l => l.ex); assert.strictEqual(new Set(p).size, p.length, 'repetido ' + t.cod + p);
    t.princ.forEach(l => assert(l.r && l.r.indexOf('undefined') < 0 && (t.bloco === 'C' || l.s > 0), t.cod + JSON.stringify(l)));
    assert(t.metab.itens.length && t.calma.length && t.mob.length);
    if (t.princ.length < 2 && t.bloco !== 'C') curtos[t.cod] = lim.join();
    const real = anam.gosto === 'curto' ? { 75: '60', 60: '45' }[minutos] || '30' : minutos, so = /^(AP|BP|AS)/.test(t.cod), sup = /^AS/.test(t.cod), casa = /^BI/.test(t.cod), inf = /^Inferior/.test(t.rot || ''), hx = /^AQ/.test(t.cod);
    if (forte) assert(!t.prev.length, 'preventivo com dor forte'); else if (lim.length) assert(t.prev.length || t.ombro, 'sem preventivo ' + lim);
    t.prev.forEach(x => { assert(M.EX[x[0]] && !p.includes(x[0]), 'preventivo repetido ' + t.cod + x); });
    if (t.bloco !== 'C') { const q = g => p.filter(i => g.includes(M.EX[i].g)).length; soma[real] = (soma[real] || 0) + p.length; qt[real] = (qt[real] || 0) + 1;
      if (real !== '30' && !lim.length && !(anam.menos || []).some(m => m !== 'nenhuma') && !sup) {
        if (t.bloco === 'A' && !inf) assert(q(['supino', 'peito']) >= 2 && q(['ombro']) >= 2, 'cota A ' + t.cod + p);
        if (t.bloco === 'A' && !so) assert(q(['terra', 'hip', 'gluteo']) >= 2, 'cota A quadril ' + t.cod + p);
        if (t.bloco === 'B' && !inf) assert(q(['remada', 'vert']) >= 3 && (so || q(['agach', 'uni']) >= 3), 'cota B ' + real + t.cod + p);
        if (inf) assert(hx ? q(['hip', 'terra', 'gluteo']) >= 3 && q(['agach', 'uni']) >= 1 : q(['agach', 'uni']) >= (casa ? 2 : 3) && q(['gluteo', 'terra', 'hip']) >= 1, 'cota inferior ' + t.cod + p);
        assert(p.length >= (nova ? 5 : 6), real + t.cod + p); } }
    if (sup) assert(p.some(i => /supino|peito/.test(M.EX[i].g)) && p.some(i => /remada|vert/.test(M.EX[i].g)), 'superior completo ' + p); if (casa) assert(p.some(i => M.EX[i].g === 'agach') && p.some(i => /hip|terra/.test(M.EX[i].g)), 'inferior completo ' + p);
    if (t.bloco === 'A' && !so) assert(p.some(i => M.EX[i].g === 'hip'), 'A sem quadril ' + t.cod + lim + p);
    if (t.bloco === 'B') assert((so || p.some(i => M.EX[i].g === 'agach')) && (inf || p.some(i => M.EX[i].g === 'remada')), 'B sem base ' + t.cod);
    if (t.bloco !== 'C') { maxMin[real] = Math.max(maxMin[real] || 0, t.min); assert(t.min <= +real + 10, t.cod + ' ' + t.min + ' min para ' + minutos); }
    n++;
  });
}
console.log(n, 'sessões geradas, todas dentro das regras. Curtas demais:', Object.keys(curtos).length, 'duração máxima:', JSON.stringify(maxMin), 'exercícios em média:', Object.keys(qt).map(m => m + 'min ' + (soma[m] / qt[m]).toFixed(1)).join(', '));
console.log('acima do teto semanal:', va, 'de', vt, JSON.stringify(pior));
if (process.env.PARTE && PT[0]) process.exit(0);
const b = M.listarBanco(); b.forEach(x => { const t = M.abrirDoBanco(x.cod); assert.strictEqual(t.cod, x.cod); assert(t.princ.length); });
console.log('banco:', b.length, 'treinos', JSON.stringify(b.reduce((o, x) => (o[x.bloco + x.nivel] = (o[x.bloco + x.nivel] || 0) + 1, o), {})));

/* meses seguidos nunca repetem a seleção nem o método */
for (const nivel of [0, 1, 2]) for (let q = 0; q < 12; q++) { let ant = null; for (let giro = 0; giro < 12; giro++) { const s = M.gerarSerie({ id: 'z' + q, anam: { local: 'completa', minutos: '60', objetivo: 'forca', freq: '3' }, nivel, num: giro + 1, giro }); if (ant) { assert.notStrictEqual(s.metodo, ant.metodo); s.sessoes.forEach((t, i) => assert.notStrictEqual(t.nome, ant.sessoes[i].nome)); } ant = s; } }

/* fluxo */
const io = M.memoria(null), N = M.criarNucleo(io), falha = (f, re) => assert.throws(f, re);
const an = { nome: 'Ana Teste', tel: '(27) 90000-0009', idade: 38, pin: '4321', aceite: true, objetivo: 'forca', nivel: '1', tempo: 'ate2', local: 'completa', freq: '3', minutos: '60', limites: [], saude: [], objecoes: ['tempo'] };
const { token } = N.enviarAnamnese(an); falha(() => N.enviarAnamnese(an), /já tem cadastro/); falha(() => N.enviarAnamnese({ ...an, tel: '27900000008', aceite: false }), /autorizar/);
assert.strictEqual(N.painel(token).situacao, 'analise'); assert(/^Ei, [^ {]+! Recebi sua anamnese\. Em até 2 dias/.test(N.painel(token).recados[0].texto) && N.painel(token).recados.length === 1, 'recado com o nome na espera'); assert(!N.painel(token).serie);
falha(() => N.dirCarregar(token), /SESSAO/); falha(() => N.painel(token + 'x'), /SESSAO/);
const D = N.entrarDirecao('0000').token; assert.equal(N.dirCarregar(D).conf.renovacao, 'ok', 'toda troca passa pelo Pedro por padrão'); N.dirConfig(D, 'auto'); falha(() => N.painel(D), /SESSAO/); falha(() => N.entrarDirecao('1111'), /não confere/);
const id = N.dirCarregar(D).alunos[0].id; N.dirLiberar(D, id);
const treinar = (tk, dias, todos = true, cargas) => { io.avancar(dias); const p = N.painel(tk), t = p.serie.plano.sessoes[p.prox], q = t.princ.length + t.metab.itens.length; return N.concluirTreino(tk, { serie: p.serie.id, sessao: p.prox, feitos: [...Array(todos ? q : 1).keys()], cargas: cargas || {}, esforco: 'certo' }); };
assert(treinar(token, 0).completo); falha(() => treinar(token, 0), /já está registrado/); N.desfazerHoje(token); treinar(token, 0);
assert(!treinar(token, 1, false).completo);
for (let i = 0; i < 10; i++) treinar(token, 2);
falha(() => N.fecharSerie(token, { evoluiu: 'sim', sentiu: 'certo', dor: [] }), /Ainda não/); treinar(token, 2);
assert.strictEqual(N.painel(token).prog.feitos, 12); assert(!N.painel(token).prog.pode, 'menos de 28 dias'); io.avancar(14); assert(N.painel(token).prog.pode);
const s1 = N.painel(token).serie; assert(N.fecharSerie(token, { evoluiu: 'sim', sentiu: 'certo', dor: [] }).liberada);
const s2 = N.painel(token).serie; assert(s2.num === 2 && s2.plano.metodo !== s1.plano.metodo && s2.plano.sessoes[0].cod !== s1.plano.sessoes[0].cod);
for (let i = 0; i < 12; i++) treinar(token, 4);
assert(!N.fecharSerie(token, { evoluiu: 'nao', sentiu: 'certo', dor: ['joelho'] }).liberada, 'dor segura'); assert(N.painel(token).novaEmAnalise && N.painel(token).serie.num === 2);
let f = N.dirAluno(D, id); assert(f.proposta && /joelho/.test(f.proposta.motivo)); N.dirRefazer(D, id, 0); f = N.dirAluno(D, id); assert(f.proposta.nivel === 0 && f.proposta.num === 3);
N.dirLiberar(D, id); assert.strictEqual(N.painel(token).serie.num, 3);
N.dirRecado(D, '*', 'Oi'); N.dirRecado(D, id, 'Só para você'); assert.strictEqual(N.painel(token).recados.length, 3); assert(/^Bem-vindo/.test(N.painel(token).recados[2].texto)); N.dirBoasVindas(D, 'x', 'recebida'); N.dirBoasVindas(D, 'Olá!'); assert.strictEqual(N.painel(token).recados[2].texto, 'Olá!'); N.dirBoasVindas(D, ''); assert.strictEqual(N.painel(token).recados.length, 2);
N.dirSituacao(D, id, true); assert(!N.painel(token).serie); falha(() => N.fecharSerie(token, {}), /pausado/); N.dirSituacao(D, id, false); assert(N.painel(token).serie);
const np = N.dirNovoPin(D, id); falha(() => N.painel(token), /SESSAO/); const t2 = N.entrar('27900000009', np).token;
N.dirConfig(D, 'ok'); for (let i = 0; i < 12; i++) treinar(t2, 4); assert(!N.fecharSerie(t2, { evoluiu: 'sim', sentiu: 'certo', dor: [] }).liberada);
const g = N.enviarAnamnese({ ...an, tel: '27900000007', saude: ['gestante'] }).token, gid = N.dirCarregar(D).alunos.find(a => a.vermelho).id; falha(() => N.dirLiberar(D, gid), /condição de saúde/); N.dirLiberar(D, gid, true);
N.painel(g).serie.plano.sessoes.forEach(s => assert(['Contínuo', 'Circuito leve'].includes(s.metab.tipo)));
for (let i = 0; i < 6; i++) falha(() => N.entrar('27900000009', '9999'), /não conferem/); falha(() => N.entrar('27900000009', np), /Muitas tentativas/);
N.dirExcluir(D, id); assert(!io.ler('Treinos').length); falha(() => N.painel(t2), /SESSAO/);
console.log('fluxo completo: ok');

for (const [freq, meta] of [['2', 8], ['3', 12], ['4', 16], ['5', 20]]) { const t = N.enviarAnamnese({ ...an, tel: '2790000010' + freq, freq }).token, i = N.dirCarregar(D).alunos.find(a => a.situacao === 'analise').id; N.dirLiberar(D, i); assert.strictEqual(N.painel(t).prog.meta, meta); for (let k = 1; k <= meta; k++) { treinar(t, k === 1 ? 0 : 7 / +freq); } io.avancar(8); assert(N.painel(t).prog.pode); }
console.log('troca por dias da semana: ok');

/* fotos, meta do mês e indicação */
{
  const io2 = M.memoria(null), N2 = M.criarNucleo(io2), D2 = N2.entrarDirecao('0000').token, img = 'data:image/jpeg;base64,AAAA', cad = (tel, nome, x) => N2.enviarAnamnese({ ...an, tel, nome, ...x }).token, idDe = n => N2.dirCarregar(D2).alunos.find(a => a.nome === n).id;
  const a = cad('27900000021', 'Ana Um'); falha(() => N2.enviarFoto(a, { img }), /pausado/); N2.dirLiberar(D2, idDe('Ana Um')); const cod = N2.painel(a).indica.cod;
  falha(() => N2.enviarFoto(a, { img: 'data:image/svg+xml;base64,AAAA' }), /Não consegui/); for (let i = 0; i < 3; i++) N2.enviarFoto(a, { img, legenda: 'Foto ' + i }); falha(() => N2.enviarFoto(a, { img }), /3 fotos/);
  const b = cad('27900000022', 'Bia Dois', { indicado: cod }); N2.dirLiberar(D2, idDe('Bia Dois')); const f = N2.painel(a).fotos[0];
  assert.strictEqual(f.legenda, 'Foto 2'); assert.strictEqual(N2.painel(b).fotos.length, 0); assert.strictEqual(N2.foto(a, f.id), img); assert.strictEqual(N2.foto(D2, f.id), img);
  falha(() => N2.foto(b, f.id), /não encontrada/); falha(() => N2.comentarFoto(b, f.id, 'oi'), /não encontrada/); falha(() => N2.apagarFoto(b, f.id), /não encontrada/); falha(() => N2.foto('', f.id), /SESSAO/); falha(() => N2.foto('D.dir.9999999999999.x', f.id), /SESSAO/); falha(() => N2.dirCurtir(a, f.id, true), /SESSAO/);
  N2.dirCurtir(D2, f.id, true); N2.comentarFoto(D2, f.id, 'Boa!'); N2.comentarFoto(a, f.id, 'Valeu'); const v = N2.painel(a).fotos[0]; assert(v.curtida && !v.visto && v.com.map(c => c.de).join() === 'direcao,aluno'); assert.strictEqual(N2.dirCarregar(D2).fotos[0].nome, 'Ana Um');
  N2.apagarFoto(a, f.id); assert.strictEqual(io2.ler('Comentarios').length, 0); assert.strictEqual(io2.lerFoto(f.id), '');
  assert.strictEqual(N2.painel(a).indica.lista[0].situacao, 'respondeu'); assert.strictEqual(N2.painel(a).indica.ok, 0);
  cad('27900000023', 'Cai Tres', { indicado: cod }); cad('27900000024', 'Duda Quatro', { indicado: 'inexistente' }); assert(!N2.dirAluno(D2, idDe('Duda Quatro')).indicou);
  falha(() => N2.dirQuemIndicou(D2, idDe('Ana Um'), idDe('Ana Um')), /outro aluno/); N2.dirQuemIndicou(D2, idDe('Duda Quatro'), idDe('Ana Um'));
  N2.dirAssinou(D2, idDe('Bia Dois'), true); N2.dirAssinou(D2, idDe('Cai Tres'), true); assert.strictEqual(N2.painel(a).indica.ok, 2); falha(() => N2.dirMesGratis(D2, idDe('Ana Um')), /não completou/);
  N2.dirAssinou(D2, idDe('Duda Quatro'), true); assert.strictEqual(N2.painel(a).indica.meses, 1); assert.strictEqual(N2.dirCarregar(D2).alunos.find(x => x.nome === 'Ana Um').gratis, 1); N2.dirMesGratis(D2, idDe('Ana Um')); const q = N2.painel(a).indica; assert(q.meses === 0 && q.ok === 0 && q.usadas === 3); falha(() => N2.dirAssinou(D2, idDe('Bia Dois'), false), /já virou/);
  const p = N2.painel(a), t = p.serie.plano.sessoes[0], r = N2.concluirTreino(a, { serie: p.serie.id, sessao: 0, feitos: [...Array(t.princ.length + t.metab.itens.length).keys()], esforco: 'certo' }); assert(r.mes.feitos === 1 && r.mes.meta === 8);
  N2.dirMetas(D2, 1, 5); assert.strictEqual(N2.painel(a).mes.batidos, 1); assert.strictEqual(N2.painel(a).indica.meta, 5); falha(() => N2.dirMetas(D2, 0, 3), /1 a 31/); falha(() => N2.dirMetas(a, 8, 3), /SESSAO/);
  N2.dirExcluir(D2, idDe('Ana Um')); assert(!io2.ler('Fotos').length && !io2.ler('Indicacoes').length); console.log('fotos, meta do mês e indicação: ok');
}

/* planos e Pix */
{
  // exemplo do Manual de Padrões do Pix (Banco Central): o CRC precisa dar 1D3D
  const crc = s => { let k = 0xFFFF; for (const c of s) { k ^= c.charCodeAt(0) << 8; for (let j = 0; j < 8; j++) k = k & 0x8000 ? (k << 1 ^ 0x1021) & 0xFFFF : k << 1 & 0xFFFF; } return k.toString(16).toUpperCase().padStart(4, '0'); };
  assert.strictEqual(crc('00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***6304'), '1D3D');
  const x = M.pixCodigo({ chave: 'teste@exemplo.com', nome: 'José da Conceição', cidade: 'Vitória', valor: '179.7', ref: 'ORLAi1' }); assert(x.includes('5406179.70') && x.includes('5917Jose da Conceicao') && x.includes('6007Vitoria') && x.slice(-4) === crc(x.slice(0, -4)), x);
  let r = x; while (r.length) { const n = +r.slice(2, 4); assert(n > 0 && r.length >= 4 + n, 'campo Pix'); r = r.slice(4 + n); }
  assert.strictEqual(M.chavePix('celular', '(27) 90000-0009'), '+5527900000009'); assert.strictEqual(M.chavePix('cpf', '529.982.247-25'), '52998224725'); assert.strictEqual(M.chavePix('cpf', '27900000009'), ''); assert.strictEqual(M.chavePix('email', 'x'), '');
  assert.strictEqual(M.somaMeses('2027-01-31', 1), '2027-02-28'); assert.strictEqual(M.somaMeses('2026-12-23', 6), '2027-06-23');
  const N2 = M.criarNucleo(M.memoria(null)), D2 = N2.entrarDirecao('0000').token, a = N2.enviarAnamnese({ ...an, tel: '27900000031', nome: 'Ana Um' }).token, i = N2.dirCarregar(D2).alunos[0].id; N2.dirLiberar(D2, i);
  assert(!N2.painel(a).plano.ligado); falha(() => N2.avisarPagamento(a, 'mensal'), /Escolha um plano/); falha(() => N2.dirPix(D2, { tipo: 'cpf', chave: '123', nome: 'Teste', mensal: '59,90', trimestral: '149,70', semestral: '179,70' }), /não combina/); falha(() => N2.dirPix(D2, { mensal: '0', trimestral: '1', semestral: '1' }), /preços/); falha(() => N2.dirPix(a, {}), /SESSAO/);
  N2.dirPix(D2, { tipo: 'email', chave: 'teste@exemplo.com', nome: 'Titular Teste', cidade: 'Vitória', mensal: '59,90', trimestral: '149,70', semestral: '1.179,70' }); assert.strictEqual(N2.painel(a).plano.opcoes[2].valor, 1179.7);
  const b = N2.enviarAnamnese({ ...an, tel: '27900000032', nome: 'Bia Dois', indicado: N2.painel(a).indica.cod }).token, ib = N2.dirCarregar(D2).alunos[1].id; N2.avisarPagamento(b, 'mensal'); N2.avisarPagamento(b, 'semestral');
  assert.strictEqual(N2.dirAluno(D2, ib).pagamentos.length, 1); falha(() => N2.dirPagamento(b, ib, 'semestral'), /SESSAO/); assert.strictEqual(N2.painel(a).indica.ok, 0); const h = N2.dirCarregar(D2), fim = N2.dirPagamento(D2, ib, 'semestral'); assert(h.alunos[1].plano.aviso);
  assert.strictEqual(N2.painel(a).indica.ok, 1, 'pagamento conta a indicação'); assert.strictEqual(N2.painel(b).plano.fim, fim); assert.strictEqual(N2.dirPagamento(D2, ib, 'mensal'), M.somaMeses(fim, 1), 'renovação soma no fim');
  N2.dirPagamento(D2, i, 'cortesia1'); N2.dirMetas(D2, 8, 1); const f0 = N2.painel(a).plano.fim; N2.dirMesGratis(D2, i); assert.strictEqual(N2.painel(a).plano.fim, M.somaMeses(f0, 1), 'mês grátis entra no fim');
  console.log('planos e Pix: ok');
}

/* desafios */
{
  const K = Object.keys(M.DESAFIOS); assert(K.length >= 6);
  K.forEach(k => { const D = M.DESAFIOS[k], vs = D.varia ? D.varia.L.map(o => o[0]) : ['']; let tam = null;
    vs.forEach(v => { for (let b = D.teste.min; b <= D.teste.max; b++) { const P = D.passos(b, v); if (tam == null) tam = P.length; assert.strictEqual(P.length, tam, 'passos ' + k); assert(P[tam - 1].fim && P.filter(s => s.fim).length === 1);
      P.forEach((s, i) => { assert(s.t && s.n && s.gap >= 1 && s.itens.length, k + i); s.itens.forEach(([e, d]) => { assert(M.EX[e], k + ' ' + e); assert(d && !/undefined|NaN|\b0×|×0\b/.test(d), k + i + d); }); assert(!/undefined|NaN/.test(s.n)); }); } }); });
  const io3 = M.memoria(null), N3 = M.criarNucleo(io3), D3 = N3.entrarDirecao('0000').token, novo = (tel, nome, x) => { const t = N3.enviarAnamnese({ ...an, tel, nome, ...x }).token, i = N3.dirCarregar(D3).alunos.find(a => a.nome === nome).id; N3.dirLiberar(D3, i, true); return [t, i]; };
  // percurso inteiro de cada desafio, respeitando o descanso
  K.forEach((k, q) => { const D = M.DESAFIOS[k], [t] = novo('2790000020' + q, 'Aluno ' + k), v = D.varia ? D.varia.L[0][0] : '', b = Math.max(D.teste.min, 5);
    falha(() => N3.desafioComecar(t, { des: k, teste: '', variacao: v }), /Confira/); assert(!N3.desafioComecar(t, { des: k, teste: b, variacao: v }).espera); falha(() => N3.desafioComecar(t, { des: k, teste: b, variacao: v }), /já tem/);
    let dias = 0, n = 0; for (;;) { const x = N3.painel(t).desafio; if (!x) break; const s = D.passos(x.base, x.variacao)[x.passo]; while (N3.painel(t).desafio.abre > io3.hoje()) { falha(() => N3.desafioRegistrar(t, { id: x.id, passo: x.passo, res: 'certo', valor: 20 }), /descanso/); io3.avancar(1); dias++; } N3.desafioRegistrar(t, { id: x.id, passo: x.passo, res: 'certo', valor: s.teste || s.fim ? (k === 'mobilidade' ? 3 : 20) : undefined }); assert(++n < 99); }
    const c = N3.painel(t).desafiosFeitos; assert(c.length === 1 && c[0].final != null); console.log('desafio', k, n, 'sessões em', dias + 1, 'dias'); });
  const [t, i] = novo('27900000301', 'Ombro Teste', { limites: ['ombro'], dorTipo: 'antiga', ombroLado: 'dir', ombroTempo: 'm12', ombroDor: '1' });
  assert(N3.desafioComecar(t, { des: 'flexoes', teste: 10, variacao: 'flexao' }).espera, 'ombro espera'); let x = N3.painel(t).desafio; falha(() => N3.desafioRegistrar(t, { id: x.id, passo: 0, res: 'certo' }), /mudou/); falha(() => N3.dirDesafio(t, x.id, true), /SESSAO/);
  N3.dirDesafio(D3, x.id, true); assert(N3.desafioRegistrar(t, { id: x.id, passo: 0, res: 'nao' }).repete); x = N3.painel(t).desafio; assert(x.passo === 0 && x.repete); falha(() => N3.desafioRegistrar(t, { id: x.id, passo: 0, res: 'certo' }), /descanso/);
  io3.avancar(2); assert(N3.desafioRegistrar(t, { id: x.id, passo: 0, res: 'certo', dor: 'ombro' }).espera); assert(/ombro/.test(N3.dirCarregar(D3).alunos.find(a => a.id === i).desafio.motivo)); N3.dirDesafio(D3, x.id, false); assert(!N3.painel(t).desafio);
  falha(() => N3.desafioComecar(t, { des: 'constructor', teste: 5 }), /não encontrado/); falha(() => N3.desafioComecar(t, { des: 'barras', teste: 12 }), /passou da meta/); N3.desafioComecar(t, { des: 'corrida5k', teste: 5 }); assert.strictEqual(N3.painel(t).desafio.passo, 9); N3.desafioSair(t); assert(!N3.painel(t).desafio);
  N3.dirExcluir(D3, i); assert(!io3.ler('Desafios').some(z => z.aluno === i)); const [, j] = novo('27900000302', 'Idoso Teste', { idade: 67 }); assert(M.motivoDesafio('mobilidade', N3.dirAluno(D3, j).anam)); console.log('desafios: ok');
}

/* perguntas novas (29/12/2026): só quando a direção pede, sem mexer no treino atual */
{
  const io4 = M.memoria(null), W = M.criarNucleo(io4), D4 = W.entrarDirecao('0000').token, t = W.enviarAnamnese({ ...an, tel: '27900000401' }).token, i = io4.ler('Alunos')[0].id, anam = () => JSON.parse(io4.ler('Alunos')[0].anamnese); W.dirLiberar(D4, i);
  assert(!anam().divisao && !W.painel(t).pedir, 'app antigo continua valendo'); falha(() => W.dirPerguntar(t, i, true), /SESSAO/); falha(() => W.dirPrefsVistas(t, i), /SESSAO/); falha(() => W.salvarPreferencias(D4, {}), /SESSAO/);
  W.dirPerguntar(D4, i, true); assert(W.painel(t).pedir); falha(() => W.salvarPreferencias(t, { divisao: 'x' }), /Falta/); const antes = JSON.stringify(W.painel(t).serie);
  W.salvarPreferencias(t, { carga: 'pesada', impacto: 'sim', divisao: 'junto', focos: ['gluteos', 'costas', 'peito'], menos: ['bracos', 'invalido'], estilo: ['livre'], pesos: ['barra'], variar: 'varia', evitar: ['afundo'], evitarTxt: 'extensora', nivel: '2' });
  const a = anam(); assert(a.focos.length === 2 && a.menos.join() === 'bracos' && a.prefNova && !a.pedir && a.nivel === '1'); assert.strictEqual(JSON.stringify(W.painel(t).serie), antes, 'o treino atual não muda'); assert(W.dirCarregar(D4).alunos[0].prefs && !W.painel(t).pedir);
  W.dirRefazer(D4, i, 1); const f4 = W.dirAluno(D4, i); assert(!f4.anam.prefNova && f4.proposta.plano.porque.length > 3 && !/"(afundo|passada|bulgaro)/.test(JSON.stringify(f4.proposta.plano.sessoes.map(x => x.princ)))); assert.strictEqual(JSON.stringify(W.painel(t).serie), antes);
  // a direção preenche pelo aluno e ajusta o treino atual exercício por exercício
  falha(() => W.dirPreferencias(t, i, {}), /SESSAO/); W.dirPreferencias(D4, i, { carga: 'leve', impacto: 'nao', divisao: 'separado', focos: [], menos: [], evitar: ['prancha'], variar: '', evitarTxt: '' }); { const b = anam(); assert(b.carga === 'leve' && b.impacto === 'nao' && b.divisao === 'separado' && !b.menos && !b.focos.length && b.variar === 'varia' && b.evitar.join() === 'prancha' && !b.prefNova); assert.strictEqual(JSON.stringify(W.painel(t).serie), antes); }
  { const at = W.dirAluno(D4, i).ativa, ex = at.plano.sessoes[0].princ[0].ex, novo = ex === 'legpress' ? 'hack' : 'legpress'; falha(() => W.dirTrocar(D4, at.id, 0, 0, novo, 'outro'), /mudou/); W.dirTrocar(D4, at.id, 0, 0, novo, ex); const q = W.painel(t).serie; assert(q.id === at.id && q.plano.sessoes[0].princ[0].ex === novo); }
  { const F = W.dirAluno(D4, i).ativa, e = JSON.stringify(F.plano.sessoes.map(x => x.princ)), d = { meta: 40, real: F.plano.sessoes[0].min + 15, sessao: 0, separar: {} }; falha(() => W.dirTempo(t, i, F.id, d, e), /SESSAO/); falha(() => W.dirTempo(D4, i, F.id, d, 'outro'), /mudou/); falha(() => W.dirTempo(D4, i, F.id, { meta: 5 }, e), /minutos/); falha(() => W.dirTempo(D4, i, F.id, 'desfazer', e), /desfazer/);
    W.dirTempo(D4, i, F.id, d, e); const g = W.dirAluno(D4, i).ativa.plano, e2 = JSON.stringify(g.sessoes.map(x => x.princ)); assert(e2 !== e && g.sessoes[0].min < F.plano.sessoes[0].min + 15 && g.antesTempo); W.dirTempo(D4, i, F.id, 'desfazer', e2); const h = W.dirAluno(D4, i).ativa.plano; assert.strictEqual(JSON.stringify(h.sessoes.map(x => [x.princ, x.min, x.como])), JSON.stringify(F.plano.sessoes.map(x => [x.princ, x.min, x.como]))); assert(!h.antesTempo); }
  // alunos do mesmo perfil não recebem o mesmo treino
  const G4 = [...Array(8)].map((_, q) => JSON.stringify(M.gerarSerie({ id: 'al' + q, anam: { local: 'completa', minutos: '60', objetivo: 'emagrecer', freq: '3' }, nivel: 0, num: 1, giro: 0 }).sessoes.map(x => x.princ))); assert(new Set(G4).size >= 7, 'iniciantes com treinos iguais'); console.log('perguntas novas: ok');
  // 60+ condicionada treina pesado; 60+ iniciante recebe cuidados; impacto segue a resposta
  { const b7 = { ...an, objetivo: 'forca', idade: 65, objecoes: [], divisao: 'junto', espera: 'tanto', gosto: 'medio', pesos: ['barra'] }, g7 = (o, nivel, id) => M.gerarSerie({ id: id || 'k', anam: { ...b7, ...o }, nivel, num: 1, giro: 0 }), p7 = x => [].concat(...x.sessoes.map(s => s.princ)), jovem = { idade: 35, carga: 'pesada', impacto: 'sim' };
    let salto = 0, quatro = 0, barra = 0; for (let q = 0; q < 24; q++) { const f = g7({ carga: 'pesada', impacto: 'sim' }, 2, 'k' + q), j = g7(jovem, 2, 'k' + q); assert.deepStrictEqual(f.sessoes.map(s => s.princ), j.sessoes.map(s => s.princ), 'condicionada: parte principal igual à de um adulto do mesmo nível');
      salto += /saltocaixa|agachsalto|burpee/.test(JSON.stringify(f.sessoes)); quatro += p7(f).some(l => l.s >= 4); barra += p7(f).some(l => M.EX[l.ex].eq2 === 'barra');
      const n = g7({ carga: 'pesada', impacto: 'nao' }, 2, 'k' + q); assert(!/saltocaixa|agachsalto|burpee|"corrida|"corda"/.test(JSON.stringify(n.sessoes)), 'sem impacto quando a pessoa pede');
      const i = g7({ carga: 'naosei', impacto: 'sim', nivel: '0', tempo: 'parado' }, 0, 'k' + q); assert(!/saltocaixa|agachsalto|burpee|"corrida|"corda"/.test(JSON.stringify(i.sessoes)) && i.sessoes.every(s => s.ativ.some(e => e[0] === 'equilibrio')), 'iniciante com cuidados'); }
    assert(salto && quatro > 12 && barra > 12, [salto, quatro, barra].join()); console.log('60+ pelo condicionamento: ok', salto, quatro, barra); }
  // conferência automática: acusa treino repetido, idade ignorada e exercício que não combina
  { const io6 = M.memoria(null), V = M.criarNucleo(io6); V.enviarAnamnese({ ...an, nome: 'Lia Teste', tel: '27900000601', idade: 20 }); V.enviarAnamnese({ ...an, nome: 'Nair Teste', tel: '27900000602', idade: 65 }); const D6 = V.entrarDirecao('0000').token, [x, y] = io6.ler('Alunos'), S6 = () => io6.ler('Series'), da = i => V.dirAluno(D6, i);
    [x, y].forEach(q => assert.strictEqual(da(q.id).confere.proposta.length, 0)); assert(V.dirCarregar(D6).alunos.every(q => !q.conferir));
    const velho = M.gerarSerie({ id: 'v', anam: JSON.parse(x.anamnese), nivel: 0, num: 1, giro: 0, motor: 1 }); S6().forEach(s => io6.mudar('Series', s.id, { plano: JSON.stringify(velho) })); [x, y].forEach(q => V.dirLiberar(D6, q.id));
    const T6 = da(y.id).confere.ativa.map(q => q.t).join('; '); assert(/Mesmos exercícios do treino de Lia Teste/.test(T6), T6); assert(V.dirCarregar(D6).alunos.every(q => q.conferir > 0));
    V.dirRefazer(D6, y.id, 0); assert(da(y.id).confere.proposta.every(q => q.n !== 'alto'), 'refazer resolve'); const pq = da(y.id).proposta.plano.porque; assert(pq.length >= 7 && pq.every(q => q.length === 2 && q[0] && q[1] && !/undefined|NaN/.test(q.join())), JSON.stringify(pq)); console.log('conferência automática: ok'); }
  // mesmo cadastro, 20 e 65 anos, mais uma turma inteira de respostas iguais: ninguém recebe o treino do outro
  [['0', 'parado'], ['1', 'ate2']].forEach(([nivel, tempo]) => { const io5 = M.memoria(null), V = M.criarNucleo(io5); [20, 65, 20, 65, 31, 44, 70, 22, 38, 61].forEach((idade, q) => V.enviarAnamnese({ ...an, nome: 'Maria ' + q, tel: '2790000050' + q, idade, objetivo: 'saude', nivel, tempo }));
    const P = io5.ler('Series').map(x => JSON.parse(x.plano)); let pior = 0, dia = 0; P.forEach((x, q) => P.forEach((y, w) => { if (w > q) { pior = Math.max(pior, M.emComum(x, y)); dia = Math.max(dia, M.treinoIgual(x, y)); } })); assert(pior < .8, 'treinos parecidos demais: ' + pior); assert(dia <= .85, 'dia igual ' + dia); if (nivel === '0') assert(!P[0].sessoes[0].ativ.some(x => x[0] === 'equilibrio') && P[1].sessoes.every(x => x.ativ.some(e => e[0] === 'equilibrio')));
    const b5 = { ...JSON.parse(io5.ler('Alunos')[0].anamnese) }, g5 = idade => JSON.stringify(M.gerarSerie({ id: 'igual', anam: { ...b5, idade }, nivel: +nivel, num: 1, giro: 0 }).sessoes); assert.notStrictEqual(g5(20), g5(65), 'a idade muda o treino'); console.log('idade e treinos diferentes: ok, nível', nivel, 'máximo em comum', Math.round(pior * 100) + '%, no mesmo dia', Math.round(dia * 100) + '%'); });
}

/* Apps Script com planilha simulada */
const abas = {}, props = {}, cch = {}, cr = require('crypto');
const Sheet = () => { const L = []; return { L, getMaxRows: () => 1000, getLastRow: () => L.length, setFrozenRows() { }, deleteRow: n => L.splice(n - 1, 1), getRange: (r, c, h = 1, w = 1) => { const g = { setNumberFormat: () => g, setFontWeight: () => g, setValue: v => g.setValues([[v]]), setValues: V => { V.forEach((l, i) => { L[r - 1 + i] = L[r - 1 + i] || []; l.forEach((v, j) => { L[r - 1 + i][c - 1 + j] = String(v).replace(/^'/, ''); }); }); return g; }, getDisplayValues: () => [...Array(h)].map((_, i) => [...Array(w)].map((_, j) => (L[r - 1 + i] || [])[c - 1 + j] || '')) }; return g; } }; };
const arq = {}, pasta = { getId: () => 'pasta', createFile: b => { arq['f' + b.n] = b.b; return { getId: () => 'f' + b.n }; } };
const sinal = b => [...new Int8Array(b)], enviados = [], morto = { cod: 410 };   // o Apps Script devolve bytes com sinal
const amb = { UrlFetchApp: { fetchAll: L => L.map(q => { enviados.push(q); return { getResponseCode: () => /morto/.test(q.url) ? morto.cod : 201 }; }) }, SpreadsheetApp: { flush() { }, getActiveSpreadsheet: () => ({ getSheetByName: n => abas[n], insertSheet: n => (abas[n] = Sheet()) }) }, PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] || null, setProperty: (k, v) => { props[k] = v; } }) }, CacheService: { getScriptCache: () => ({ get: k => cch[k] || null, put: (k, v) => { cch[k] = v; }, remove: k => { delete cch[k]; } }) }, LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() { } }) }, Logger: { log() { } },
  DriveApp: { createFolder: () => pasta, getFolderById: () => pasta, getFileById: i => ({ getBlob: () => ({ getBytes: () => arq[i] }), setTrashed: () => { delete arq[i]; } }) },
  ContentService: { MimeType: {}, createTextOutput: t => ({ t, setMimeType() { return this; } }) }, Utilities: { base64Decode: t => Buffer.from(t, 'base64'), base64Encode: b => Buffer.from(b).toString('base64'), newBlob: (b, t, n) => ({ b, n }), getUuid: () => cr.randomUUID(), base64EncodeWebSafe: b => Buffer.from(b).toString('base64url'), DigestAlgorithm: { SHA_256: 1 }, computeDigest: (a, b) => sinal(cr.createHash('sha256').update(Buffer.from(b)).digest()), computeHmacSha256Signature: (t, k) => { const by = x => typeof x === 'string' ? x : Buffer.from(x); return sinal(cr.createHmac('sha256', by(k)).update(by(t)).digest()); }, formatDate: (d, f, p) => d.toISOString().slice(0, 10) } };
/* aparelhos da academia, metabólico à mão e correção das séries antigas */
{
  const io2 = M.memoria(null), Q = M.criarNucleo(io2), D2 = Q.entrarDirecao('0000').token, base = { nome: 'Teste Um', idade: 30, objetivo: 'forca', nivel: '2', tempo: 'mais2', local: 'completa', freq: '5', minutos: '60', perna: 'dia', limites: [], saude: [], objecoes: [], pin: '1234', aceite: true };
  const t1 = Q.enviarAnamnese({ ...base, tel: '27911110001' }).token, id1 = io2.ler('Alunos')[0].id; assert(Q.painel(t1).pergunta, 'pergunta na espera'); Q.dirLiberar(D2, id1);
  const metab = () => Q.painel(t1).serie.plano.sessoes.map(s => s.metab.itens.map(x => x[0])).flat(), princ = () => JSON.stringify(Q.painel(t1).serie.plano.sessoes.map(s => s.princ)), antes = princ(), m0 = JSON.stringify(metab());
  falha(() => Q.salvarAparelhos(t1, []), /Marque/); Q.salvarAparelhos(t1, ['remo'], 'Tem uma bike velha', 'tanto', 'medio'); assert.strictEqual(JSON.parse(io2.ler('Alunos')[0].anamnese).espera, 'tanto'); assert(!Q.painel(t1).pergunta); assert.strictEqual(JSON.stringify(metab()), m0, 'nada muda antes da revisão'); assert(!Q.dirCarregar(D2).alunos[0].falta && Q.dirCarregar(D2).alunos[0].revisar && Q.dirAluno(D2, id1).ajuste.length, 'vai para a revisão'); falha(() => Q.dirAjuste(t1, id1, true), /SESSAO/); Q.dirAjuste(D2, id1, true); assert(!Q.dirAluno(D2, id1).ajuste); falha(() => Q.dirAjuste(D2, id1, true), /já foi revisada/); assert(!metab().some(x => ['esteira', 'corrida', 'bike', 'eliptico', 'escada', 'slam'].includes(x)), 'só o que tem: ' + metab()); assert.strictEqual(princ(), antes, 'o resto do treino não muda');
  const se = Q.painel(t1).serie.id; Q.dirTrocar(D2, se, 1, 'metab', 'F6'); assert(metab().includes('kbswing'), 'swing à mão no avançado'); falha(() => Q.dirTrocar(D2, se, 1, 'metab', 'F2'), /não serve/); Q.salvarAparelhos(t1, ['nenhuma']); Q.dirAjuste(D2, id1, true); assert(metab().includes('kbswing') && !metab().includes('remoergo'), 'o que foi posto à mão fica'); falha(() => Q.dirTrocar(t1, se, 1, 'metab', 'F6'), /SESSAO/);
  const t2 = Q.enviarAnamnese({ ...base, nome: 'Teste Dois', tel: '27911110002', nivel: '1' }).token, id2 = io2.ler('Alunos')[1].id; Q.dirLiberar(D2, id2); falha(() => Q.dirTrocar(D2, Q.painel(t2).serie.id, 0, 'metab', 'F6'), /não serve/);
  // aprovar a resposta muda descanso e duração sem perder a ordem, os treinos feitos e as trocas à mão
  ['0', '1', '2'].forEach((nivel, z) => [['direto', 'curto'], ['calma', 'longo'], ['tanto', 'medio']].forEach(([esp, gos], w) => [0, 1, 2, 3].forEach(giro0 => {
    const io3 = M.memoria(null), W = M.criarNucleo(io3), D3 = W.entrarDirecao('0000').token, t = W.enviarAnamnese({ ...base, nivel, freq: '5', tempo: nivel === '0' ? 'parado' : 'mais2', tel: '2792222' + z + w + giro0 + '0' }).token, id = io3.ler('Alunos')[0].id; W.dirLiberar(D3, id); const sid = W.painel(t).serie.id;
    // gira a ordem, como na correção de 28/12, e troca um exercício à mão
    const p0 = JSON.parse(io3.ler('Series')[0].plano), n = p0.sessoes.length; p0.sessoes = p0.sessoes.map((_, i) => p0.sessoes[(i + giro0) % n]); io3.mudar('Series', sid, { plano: JSON.stringify(p0) });
    const k = p0.sessoes.findIndex(x => x.rot && /puxada/.test(x.rot)), usados = p0.sessoes[k].princ.map(l => l.ex), novoEx = ['kbswing', 'remadauni', 'remadabaixa', 'cavalinho', 'remadamaq'].slice(1).find(e => !usados.includes(e)), tirado = usados[0]; W.dirTrocar(D3, sid, k, 0, novoEx);
    io3.inserir('Treinos', { id: 'x1', aluno: id, serie: sid, data: io3.hoje(), sessao: 0, nome: 'x', bloco: 'A', completo: 'Sim', cargas: '{"supino":20}' });
    const a0 = W.painel(t); W.salvarAparelhos(t, ['esteira', 'bike'], '', esp, gos); assert.strictEqual(JSON.stringify(W.painel(t).serie), JSON.stringify(a0.serie), 'nada muda antes do ok');
    const aj = W.dirAluno(D3, id).ajuste; W.dirAjuste(D3, id, true); const a1 = W.painel(t), S1 = a1.serie.plano.sessoes; assert.strictEqual(a1.serie.id, sid); assert.strictEqual(a1.prox, a0.prox); assert.deepStrictEqual(a1.prog, a0.prog); assert.deepStrictEqual(a1.cargas, a0.cargas);
    assert.strictEqual(S1.map(x => x.rot || x.bloco).join(), a0.serie.plano.sessoes.map(x => x.rot || x.bloco).join(), 'mesma ordem');
    if (esp === 'tanto') assert.strictEqual(JSON.stringify(a1.serie.plano.sessoes.map(x => x.princ)), JSON.stringify(a0.serie.plano.sessoes.map(x => x.princ)), 'sem mudança de preferência, o treino fica igual'); else if (nivel !== '0' || esp === 'calma') assert(aj.some(x => x.forca), 'mostra a mudança');
    assert(!S1[k].princ.some(l => l.ex === tirado) , 'a troca à mão continua: ' + [nivel, esp, giro0, tirado, novoEx, S1[k].princ.map(l => l.ex)]);
    const seg = Math.max(...S1.filter(x => x.bloco !== 'C').map(x => Math.max(...x.princ.map(l => Math.max(...l.d.match(/\d+/g).map(Number)))))); if (esp === 'calma') assert(seg >= 90); if (esp === 'direto') assert(seg <= 75, 'curto: ' + seg);
  })));
  // série no formato antigo: empurrada, puxada, perna
  for (const [feitos, lado] of [[0, 'Superior'], [1, 'Inferior'], [2, 'Inferior'], [3, 'Superior'], [4, 'Inferior'], [6, 'Superior']]) {
    const s = io2.ler('Series').find(x => x.aluno === id2 && x.situacao === 'ativa'), p = JSON.parse(s.plano), rots = ['Empurrada', 'Puxada', 'Perna completa'], B = ['A', 'B', 'P'];
    p.sessoes = [0, 1, 2, 3, 4, 5].map(i => ({ ...p.sessoes[i % 4], rot: rots[i % 3], bloco: B[i % 3] })); io2.mudar('Series', s.id, { plano: JSON.stringify(p) }); io2.apagar('Treinos', 'aluno', id2);
    for (let i = 0; i < feitos; i++) io2.inserir('Treinos', { id: 't' + i, aluno: id2, serie: s.id, data: '2026-12-2' + i, sessao: i, nome: 'x', bloco: B[i % 3], completo: 'Sim', cargas: '{}' });
    const r = Q.corrigirSeries(); assert(/refeita/.test(r[1]) && /sem mudança/.test(r[0]), r.join()); const z = Q.painel(t2), o = z.serie.plano.sessoes.map(x => x.rot.split(' ')[0]); assert.strictEqual(o[z.prox], lado, feitos + ' feitos: ' + o + z.prox); o.forEach((x, i) => assert.notStrictEqual(x, o[(i + 1) % o.length])); assert(Q.corrigirSeries().every(x => /sem mudança/.test(x)), 'rodar de novo não muda nada');
  }
  { const g = (o, n, giro) => M.gerarSerie({ id: 'dsc', num: 1, nivel: n, giro: giro || 0, anam: { objetivo: 'forca', local: 'completa', minutos: '60', gosto: 'medio', limites: [], saude: [], objecoes: [], foco: 'geral', freq: '4', perna: 'junto', ...o } }), seg = l => Math.max(...l.d.match(/\d+/g).map(Number));
    [1, 2].forEach(n => { const s = g({ espera: 'calma', objecoes: ['repetitivo'] }, n).sessoes[0]; s.princ.filter(l => M.EX[l.ex].g !== 'core').forEach(l => assert(seg(l) >= 90, 'hipertrofia descansa pelo menos 90 s: ' + l.d)); assert(!/Biset/.test(s.metodo));
      { const din = /Biset|Triset|Circuito|Drop|Rest|meia/; assert(din.test(g({ espera: 'direto' }, n).metodoNome) && din.test(g({ objecoes: ['repetitivo'] }, n).metodoNome), 'quem não gosta de esperar recebe método denso'); }
      ['30', '45'].forEach(minutos => [0, 1, 2, 3].forEach(giro => g({ minutos, espera: 'calma', gosto: 'longo' }, n, giro).sessoes.forEach(s => s.princ.forEach(l => assert(seg(l) <= 75, 'pouco tempo, pausa curta: ' + l.d)))));
      g({ espera: 'direto' }, n).sessoes.forEach(s => s.princ.forEach((l, i) => { const y = s.princ[i + 1]; if (/A$/.test(l.g)) assert(y && y.g === l.g.replace('A', 'B') && y.s === l.s, 'dupla completa'); })); }); }
  console.log('aparelhos, metabólico à mão e correção das séries: ok');
}
const G = new Function(...Object.keys(amb), ler('banco.js') + ler('nucleo.js') + ler('desafios.js') + ler('avisos.js') + ler('apps-script/Codigo.gs') + ';return { doPost, instalar };')(...Object.values(amb));
const senha = G.instalar().match(/\d{6}/)[0], ch = (fn, ...args) => { const r = JSON.parse(G.doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).t); if (!r.ok) throw new Error(r.erro); return r.r; };
const gt = ch('enviarAnamnese', { ...an, nome: '=HYPERLINK("x")', pin: '0904' }).token; assert.strictEqual(ch('painel', gt).nome, '=HYPERLINK("x")'); ch('entrar', an.tel, '0904');
const gd = ch('entrarDirecao', senha).token, ga = ch('dirCarregar', gd).alunos[0]; ch('dirLiberar', gd, ga.id); const gp = ch('painel', gt); ch('concluirTreino', gt, { serie: gp.serie.id, sessao: 0, feitos: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], cargas: { [gp.serie.plano.sessoes[0].princ[0].ex]: '22,5' }, esforco: 'certo' });
assert.strictEqual(ch('painel', gt).prog.feitos, 1); assert(!JSON.stringify(abas.Alunos.L).includes('0904'), 'PIN não fica legível'); falha(() => ch('segredo_'), /inválido/); falha(() => ch('constructor'), /inválido/);
ch('enviarFoto', gt, { img: 'data:image/jpeg;base64,/9j/4AAQ', legenda: '=1+1' }); const gf = ch('painel', gt).fotos[0]; assert(gf.legenda === '=1+1' && ch('foto', gd, gf.id) === 'data:image/jpeg;base64,/9j/4AAQ'); ch('comentarFoto', gd, gf.id, 'Boa!'); assert.strictEqual(ch('painel', gt).fotos[0].com.length, 1);
ch('desafioComecar', gt, { des: 'barras', teste: 0 }); const gx = ch('painel', gt).desafio; ch('desafioRegistrar', gt, { id: gx.id, passo: 0, res: 'certo' }); assert.strictEqual(ch('painel', gt).desafio.passo, 1);
{ // aviso no celular: assinatura conferida com a criptografia do Node, sem nome nem texto do recado
  const u = 'https://fcm.googleapis.com/fcm/send/abc', m = 'https://web.push.apple.com/morto', gp2 = ch('painel', gt); assert(/^[\w-]{87}$/.test(gp2.aviso)); assert(!JSON.stringify(ch('dirCarregar', gd)).includes(JSON.parse(props.AVISO_CHAVE).join()));
  ['http://fcm.googleapis.com/x', 'https://evil.com/x', 'https://fcm.googleapis.com.evil.com/x', 'https://evil.com/fcm.googleapis.com/x', 'https://fcm.googleapis.com@evil.com/x', 'https://fcm.googleapis.com:444/x', 'https://xpush.apple.com/a', ''].forEach(x => falha(() => ch('ligarAviso', gt, x), /não recebe/)); falha(() => ch('ligarAviso', gd, u), /SESSAO/);
  ch('ligarAviso', gt, u); ch('ligarAviso', gt, u); ch('ligarAviso', gt, m); assert.strictEqual(abas.Avisos.L.length, 3); assert(ch('dirCarregar', gd).alunos[0].avisos);
  assert.strictEqual(ch('dirRecado', gd, '*', 'Segredo do recado').avisados, 1); assert.strictEqual(abas.Avisos.L.length, 2, 'endereço morto sai'); assert.strictEqual(enviados.length, 2); assert(!JSON.stringify(enviados).includes('Segredo') && enviados.every(q => q.payload === ''));
  enviados.forEach(q => { const [, t, k] = q.headers.Authorization.match(/^vapid t=([\w.-]+), k=([\w-]+)$/), [a, b, c] = t.split('.'), pub = Buffer.from(k, 'base64url'), jwk = { kty: 'EC', crv: 'P-256', x: pub.subarray(1, 33).toString('base64url'), y: pub.subarray(33).toString('base64url') };
    assert(cr.verify('sha256', Buffer.from(a + '.' + b), { key: cr.createPublicKey({ key: jwk, format: 'jwk' }), dsaEncoding: 'ieee-p1363' }, Buffer.from(c, 'base64url')), 'assinatura'); const z = JSON.parse(Buffer.from(b, 'base64url')); assert(q.url.indexOf(z.aud + '/') === 0 && z.exp - Date.now() / 1000 < 86400 && /^https:/.test(z.sub)); });
  const ks = JSON.parse(props.AVISO_CHAVE).join(); G.instalar(); assert.strictEqual(JSON.parse(props.AVISO_CHAVE).join(), ks, 'chave não muda');
  for (let j = 0; j < 7; j++) ch('ligarAviso', gt, u + j); assert.strictEqual(abas.Avisos.L.length, 6, 'até 5 aparelhos'); ch('desligarAviso', gt, u + 6); assert.strictEqual(abas.Avisos.L.length, 5);
  amb.UrlFetchApp.fetchAll = () => { throw new Error('fora do ar'); }; assert.strictEqual(ch('dirRecado', gd, '*', 'Vale mesmo sem aviso').avisados, 0); assert.strictEqual(ch('painel', gt).recados[0].texto, 'Vale mesmo sem aviso');
  // vetor público da RFC 6979 (P-256, SHA-256, "sample")
  const cn = { sha: b => [...cr.createHash('sha256').update(Buffer.from(b)).digest()], hmac: (k, b) => [...cr.createHmac('sha256', Buffer.from(k)).update(Buffer.from(b)).digest()] };
  assert.strictEqual(Buffer.from(M.P256.assinar([...Buffer.from('sample')], [...Buffer.from('c9afa9d845ba75166b5c215767b1d6934e50c3db36e89b127b8a622b120f6721', 'hex')], cn)).toString('hex'), 'efd48b2aacb6a8fd1140dd9cd45e81d69d2c877b56aaf991c34d0ea84eaf3716f7cb1c942d657c41d436c7a1b6e29f65f3e900dbb9aff4064dc4ab2f843acda8');
  console.log('aviso no celular: ok');
}
ch('dirExcluir', gd, ga.id); assert.strictEqual(Object.keys(arq).length, 0); assert.strictEqual(abas.Alunos.L.length, 1); assert.strictEqual(abas.Avisos.L.length, 1); console.log('Apps Script simulado: ok');
