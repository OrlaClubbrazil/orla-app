/* NÚCLEO da consultoria: monta a série a partir da anamnese, controla check-in, troca de série e acesso.
   Roda igual no Apps Script (planilha) e na demonstração do navegador; só muda o objeto "io" (onde os dados ficam).
   No Apps Script, colar como Nucleo.gs. */

const REGRAS = {
  SEMANAS_SERIE: 4,    // treinos para trocar = dias por semana × 4 (2x = 8, 3x = 12, 4x = 16, 5x = 20)
  MIN_DIAS: 28,        // e pelo menos 4 semanas na mesma série
  PCT_COMPLETO: 0.7,   // o treino conta quando 70% dos exercícios foram marcados
  SERIES_POR_NIVEL: [3, 6, 99],   // séries com evolução antes de sugerir subir de nível
  HORAS_SESSAO: 24 * 60,
  META_MES: 8,         // check-ins (treinos completos) no mês: reconhecimento no app. Editável em Ajustes
  INDICACOES: 3,       // amigos que assinaram e pagaram o 1º mês = um mês grátis para quem indicou. Editável em Ajustes
  FOTOS_DIA: 3         // fotos por dia, por aluno
};

/* ---------- Anamnese: opções (a tela e o motor usam a mesma lista) ---------- */
const ANAM = {
  objetivo: [['forca', 'Ganhar força e massa muscular'], ['emagrecer', 'Emagrecer'], ['condic', 'Melhorar o fôlego e o condicionamento'], ['saude', 'Saúde, disposição e autonomia'], ['retomar', 'Voltar a treinar depois de um tempo parado']],
  nivel: [['0', 'Iniciante', 'Nunca treinei ou ainda não conheço bem os exercícios'], ['1', 'Intermediário', 'Já treino e conheço agachamento, supino e terra'], ['2', 'Avançado', 'Treino há anos, com carga e boa técnica']],
  tempo: [['parado', 'Estou parado(a) há mais de 3 meses'], ['menos6', 'Treino há menos de 6 meses'], ['ate2', 'Treino entre 6 meses e 2 anos'], ['mais2', 'Treino há mais de 2 anos']],
  local: [['completa', 'Academia completa', 'Barras, máquinas, polias e aparelhos de cardio'], ['pequena', 'Academia pequena ou de condomínio', 'Halteres, banco e esteira ou bike']],
  foco: [['geral', 'Corpo todo, em equilíbrio'], ['gluteos', 'Glúteos'], ['pernas', 'Pernas'], ['peito', 'Peito'], ['costas', 'Costas'], ['ombros', 'Ombros'], ['bracos', 'Braços']],
  ombroLado: [['dir', 'Direito'], ['esq', 'Esquerdo'], ['ambos', 'Os dois']],
  ombroTempo: [['m3', 'Menos de 3 meses'], ['m12', 'De 3 meses a 1 ano'], ['mais', 'Mais de 1 ano']],
  ombroMov: [['acima', 'Levantar o braço acima da cabeça'], ['costas', 'Levar a mão às costas'], ['girar', 'Girar o braço para fora'], ['empurrar', 'Empurrar ou apoiar'], ['puxar', 'Puxar ou carregar peso'], ['dormir', 'Dormir sobre o ombro ou à noite']],
  ombroDor: [['0', 'Não dói, só trava'], ['1', 'Leve (1 a 3)'], ['2', 'Média (4 a 6)'], ['3', 'Forte (7 a 10)']],
  freq: [['2', '2 vezes'], ['3', '3 vezes'], ['4', '4 vezes'], ['5', '5 vezes']],
  minutos: [['30', '30 minutos'], ['45', '45 minutos'], ['60', '1 hora'], ['75', 'Mais de 1 hora']],
  gosto: [['curto', 'Quanto mais rápido, melhor'], ['medio', 'Gosto na medida'], ['longo', 'Gosto de treinar bastante']],
  espera: [['calma', 'Descansar com calma e render mais na próxima'], ['tanto', 'Tanto faz'], ['direto', 'Não ficar parado(a), treino mais dinâmico']],
  /* Perguntas de 29/12/2026 (Pedro): quanto melhor a anamnese, mais o treino é da pessoa */
  divisao: [['junto', 'Superior e inferior sempre juntos', 'Todo treino tem um pouco dos dois'], ['separado', 'Um dia só superior, outro só inferior'], ['tanto', 'Tanto faz', 'O Pedro escolhe o melhor para você']],
  menos: [['bracos', 'Braços'], ['ombros', 'Ombros'], ['peito', 'Peito'], ['pernas', 'Pernas'], ['nenhuma', 'Nenhuma, pode treinar tudo']],
  estilo: [['livre', 'Pesos livres', 'Barra, halteres e kettlebell'], ['maquina', 'Máquinas'], ['polia', 'Polias e cabos'], ['corpo', 'Peso do corpo'], ['nenhuma', 'Um pouco de tudo']],
  pesos: [['barra', 'Barra com anilhas'], ['kettlebell', 'Kettlebell'], ['elastico', 'Elástico ou miniband'], ['fita', 'Fita de suspensão (TRX)'], ['smith', 'Smith (barra guiada)'], ['bola', 'Bola de pilates'], ['bancolombar', 'Banco de extensão lombar'], ['nenhuma', 'Só halteres']],
  variar: [['igual', 'Repetir e ver a carga subir'], ['tanto', 'Um pouco de cada'], ['varia', 'Variar bastante na semana']],
  carga: [['leve', 'Carga leve', 'Termino sobrando bastante'], ['media', 'Carga moderada', 'Canso no fim, mas ainda faria algumas'], ['pesada', 'Carga pesada', 'Faço exercícios como agachamento, terra ou hip thrust com bastante peso'], ['naosei', 'Ainda não treino ou não sei dizer']],
  impacto: [['sim', 'Faço bem, estou acostumado(a)'], ['pouco', 'Só um pouco', 'Corrida leve tudo bem, saltos não'], ['nao', 'Prefiro sem impacto', 'Não faço, incomoda ou tenho medo de cair']],
  evitar: [['agachbarra', 'Agachamento com barra nas costas'], ['afundo', 'Afundo, passada e búlgaro'], ['supinobarra', 'Supino com barra'], ['hipthrust', 'Hip thrust no banco'], ['flexao', 'Flexão de braço'], ['prancha', 'Prancha'], ['barrafixa', 'Barra fixa'], ['burpee', 'Burpee e saltos'], ['corrida', 'Corrida'], ['nenhuma', 'Nenhum, topo tudo']],
  perna: [['junto', 'Superior e inferior no mesmo treino'], ['dia', 'Em dias separados, um de cada vez']],
  cardio: [['esteira', 'Esteira'], ['bike', 'Bicicleta'], ['spin', 'Bike de spin'], ['eliptico', 'Elíptico'], ['remo', 'Remo'], ['escada', 'Simulador de escada', 'A escada com degraus que não param'], ['corda', 'Corda de pular'], ['cordanaval', 'Corda naval', 'As cordas grossas, presas em um ponto fixo'], ['bola', 'Bola de peso', 'Para arremessar no chão ou na parede'], ['caixa', 'Caixa de salto'], ['nenhuma', 'Nenhum destes']],
  dorTipo: [['antiga', 'É antiga ou leve e já foi avaliada'], ['semaval', 'Nunca foi avaliada por um profissional'], ['forte', 'É forte, começou há pouco ou está piorando']],
  limites: [['joelho', 'Joelho'], ['lombar', 'Lombar'], ['ombro', 'Ombro'], ['quadril', 'Quadril'], ['tornozelo', 'Tornozelo ou pé'], ['cotovelo', 'Cotovelo (epicondilite)'], ['punho', 'Punho'], ['cervical', 'Pescoço']],
  saude: [['peito', 'Dor no peito durante esforço'], ['tontura', 'Tontura ou desmaio recente'], ['coracao', 'Problema no coração ou pressão alta'], ['cirurgia', 'Cirurgia nos últimos 6 meses'], ['gestante', 'Gestação ou parto nos últimos 6 meses'], ['medico', 'Orientação médica para evitar esforço'], ['outra', 'Outra condição de saúde ou remédio contínuo']],
  objecoes: [['tempo', 'Falta de tempo'], ['inseguranca', 'Insegurança ou vergonha na academia'], ['aparelhos', 'Não sei usar os aparelhos'], ['animo', 'Começo animado(a) e paro'], ['machuquei', 'Já me machuquei treinando'], ['repetitivo', 'Acho treino repetitivo'], ['nenhuma', 'Nada disso']]
};
const DICAS_OBJECAO = {
  tempo: 'Falta de tempo: a sessão foi montada para caber no tempo informado. Combine dias fixos.',
  inseguranca: 'Insegurança na academia: a primeira série começa por máquinas e halteres. Uma mensagem sua no 1º treino ajuda muito.',
  aparelhos: 'Não conhece os aparelhos: peça que veja os bonequinhos antes de ir e que mande vídeo do movimento.',
  animo: 'Costuma parar: chame no WhatsApp se passar 5 dias sem check-in.',
  machuquei: 'Já se machucou treinando: pergunte como foi antes de liberar.',
  repetitivo: 'Enjoa fácil: a seleção de exercícios muda por completo a cada série.'
};
/* Primeiro recado, automático, assim que a pessoa entra. Editável em Ajustes; vazio desliga. */
/* Recados automáticos do aluno novo. {nome} vira o primeiro nome. RECEBIDA aparece assim que ele envia a avaliação; BOAS_VINDAS entra no lugar quando o treino é liberado. */
const RECEBIDA = 'Ei, {nome}! Recebi sua anamnese. Em até 2 dias, seu treino estará pronto e disponível. Boas-vindas à consultoria. Vamos juntos!';
const comNome = (t, nome) => t.replace(/\{nome\}/gi, String(nome || '').trim().split(/\s+/)[0]);
const BOAS_VINDAS = 'Bem-vindo(a) à assessoria! Estou à disposição para tudo aquilo que você precisar, à distância de um WhatsApp. É só me mandar uma mensagem. Vamos junto!';
const rotulo = (campo, v) => { const o = (ANAM[campo] || []).find(x => x[0] === String(v)); return o ? o[1] : String(v || ''); };

/* ---------- Motor ---------- */
function alertasAnamnese(a) {
  const L = [];
  (a.saude || []).forEach(s => L.push({ n: s === 'outra' ? 'medio' : 'alto', t: rotulo('saude', s) }));
  (a.limites || []).forEach(s => L.push({ n: 'medio', t: 'Dor ou limitação: ' + rotulo('limites', s).toLowerCase() }));
  const mv = a.ombroMov || [];
  if ((a.limites || []).indexOf('ombro') >= 0 && ['acima', 'costas', 'girar'].every(x => mv.indexOf(x) >= 0)) L.push({ n: 'medio', t: 'Ombro travado em várias direções: pode ser mais que falta de mobilidade. Peça avaliação médica ou de fisioterapia' });
  if (mv.indexOf('dormir') >= 0) L.push({ n: 'medio', t: 'Dor no ombro à noite: pergunte há quanto tempo e se já investigou' });
  if (dorForte(a)) L.push({ n: 'alto', t: 'Dor forte, recente ou piorando: oriente avaliação médica ou de fisioterapia antes de liberar' });
  if ((a.limites || []).length && a.dorTipo === 'semaval') L.push({ n: 'medio', t: 'Dor nunca avaliada: os preventivos entram leves; sugira uma avaliação' });
  if (a.idade && a.idade < 18) L.push({ n: 'alto', t: 'Menor de 18 anos: precisa do responsável' });
  if (a.idade >= 60 && !a.carga) L.push({ n: 'medio', t: a.idade + ' anos: ainda não contou que carga usa nem se faz impacto. Marque em "Preferências e condicionamento"' });
  if (a.carga === 'leve' && nivelSeguro(a) > 0) L.push({ n: 'medio', t: 'Marcou ' + NIVEIS[a.nivel].toLowerCase() + ', mas treina com carga leve' });
  if (a.evitarTxt) L.push({ n: 'medio', t: 'Pediu para evitar: ' + a.evitarTxt + (evitaTxt(a).length ? '. O app reconheceu e tirou das séries novas' : '. O app não reconheceu esse exercício; confira você') });
  if (nivelSeguro(a) < Number(a.nivel)) L.push({ n: 'medio', t: 'Marcou ' + NIVEIS[a.nivel].toLowerCase() + ', mas o histórico indica ' + NIVEIS[nivelSeguro(a)].toLowerCase() });
  return L;
}
// dor forte: quem disse que é forte ou recente, ou deu 7 ou mais para o ombro
const dorForte = a => (a.limites || []).length > 0 && (a.dorTipo === 'forte' || (a.limites.indexOf('ombro') >= 0 && a.ombroDor === '3'));
const cuidadoAlto = a => (a.saude || []).some(s => s !== 'outra') || dorForte(a) || (a.idade && a.idade < 18);
/* O nível é o menor entre o que a pessoa marcou e o que o histórico sustenta */
function nivelSeguro(a) {
  const teto = { parado: 0, menos6: 0, ate2: 1, mais2: 2 }[a.tempo];
  let n = Math.min(Number(a.nivel) || 0, teto == null ? 0 : teto);
  if (cuidadoAlto(a)) n = 0;
  return n;
}
/* Exercícios citados no campo aberto "algum outro?" */
const evitaTxt = a => { const t = String(a.evitarTxt || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); return t ? EVITA_TXT.filter(x => x[0].test(t)).map(x => x[1]) : []; };
function semente_(s) { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }

const EQ_LOCAL = { completa: null, pequena: ['livre', 'halter', 'cardio'] };   // null = tudo
const TROCA_GRUPO = { supino: ['peito'], peito: ['supino'], pant: [], ombro: ['triceps'], vert: ['remada', 'post'], uni: ['gluteo'], post: ['remada'], gluteo: ['hip'], triceps: ['supino'], biceps: ['remada'], omb: ['post'], terra: ['gluteo'], adut: ['gluteo'], agach: ['gluteo'], pot: [], core: [], mob: [], ativ: ['core'], calma: [], cardio: [] };
const CARDIO_SUAVE = ['bike', 'eliptico', 'esteira', 'remoergo', 'escada'];

const SEM_BARRA = /^barrafixa|^elevpernas/;      // usam a barra de pendurar, não a barra com anilhas
function podeUsar(id, c) {
  const e = EX[id]; if (!e) return false;
  if (id === 'kbswing' && !c.manual) return false;
  const v1 = c.motor === 1; if (e.novo > (c.motor || 3) || (v1 ? e.novo : e.fora)) return false;      // motor 1 = séries montadas antes de 29/12/2026; motor 2 = versão 27; motor 3 = banco grande
  if (!v1 && PESO[id] && (c.pesos || []).indexOf(PESO[id]) < 0) return false;
  if (!v1 && !c.manual && (c.evitar || []).some(x => EVITAR[x] && EVITAR[x].test(id))) return false;
  if (!v1 && !c.manual && (c.evitaTxt || []).some(x => x.test(id))) return false;
  if (c.manso && !c.manual && /^burpee|^agachsalto|^saltocaixa/.test(id)) return false;      // sem impacto para quem volta, já se machucou ou tem dor sem avaliação
  if (!c.manual && (c.semImpacto && IDADE_60.fora.test(id) || c.poucoImpacto && IMPACTO_ALTO.test(id))) return false;
  if (c.idoso && !c.manual && ((c.nivel < 2 && IDADE_60.foraBase.test(id)) || (!c.nivel && /^afundo/.test(id)))) return false;
  if (!v1 && e.eq2 === 'barra' && c.pesos && c.pesos.indexOf('barra') < 0 && !SEM_BARRA.test(id)) return false;
  if (!v1 && c.local === 'pequena' && e.eq2 === 'barra' && !SEM_BARRA.test(id) && (c.pesos || []).indexOf('barra') >= 0) return e.niv <= c.nivel && !e.evita.some(r => c.limites.indexOf(r) >= 0);
  const eqs = EQ_LOCAL[c.local], pede = PEDE[id];
  if (pede ? !pede.some(x => (c.cardio || CARDIO_PADRAO).indexOf(x) >= 0) : eqs && eqs.indexOf(e.eq2) < 0) return false;
  return e.niv <= c.nivel && !e.evita.some(r => c.limites.indexOf(r) >= 0);
}
/* Opções equivalentes, da mais parecida para a menos */
function equivalentes(id, c) {
  const e = EX[id]; if (!e) return [];
  const doGrupo = g => Object.keys(EX).filter(k => k !== id && EX[k].g === g && podeUsar(k, c))
    .sort((x, y) => (Math.abs(EX[x].niv - e.niv) - Math.abs(EX[y].niv - e.niv)) || ((EX[y].eq2 === e.eq2) - (EX[x].eq2 === e.eq2)));
  return doGrupo(e.g).concat(...(TROCA_GRUPO[e.g] || []).map(doGrupo));
}
function escolher(id, c, usados) {
  if (podeUsar(id, c) && usados.indexOf(id) < 0) return id;
  return equivalentes(id, c).find(k => usados.indexOf(k) < 0) || null;
}
function doseItens(itens, c) {
  const us = [], out = [];
  itens.forEach(([bruto, dose]) => {
    const id = nivelDe(bruto, c.nivel); let d = nivelDe(dose, c.nivel), n = podeUsar(id, c) ? id : null;
    if (!n) {
      n = CARDIO_SUAVE.find(k => podeUsar(k, c) && us.indexOf(k) < 0);
      if (EX[id].g !== 'cardio' && EX[id].g !== 'pot') n = equivalentes(id, c).find(k => us.indexOf(k) < 0) || n;
      if (n && EX[n].eq2 === 'cardio' && EX[id].eq2 !== 'cardio' && !/\d ?(s|min)\b/.test(d)) d = '40 s';
      if (n && EX[n].eq2 === 'cardio' && /\d ?m\b/.test(d)) d = '1 min 30 s';
    }
    if (n && us.indexOf(n) < 0) { us.push(n); out.push([n, d]); }
  });
  return out;
}
const filtraPartes = (L, c) => L.map(([id, d]) => [id, nivelDe(d, c.nivel)]).filter(([id]) => podeUsar(id, c));

/* Minutos estimados da parte principal: cerca de 40 s por série mais o descanso (em duplas e trisets, só ao fim) */
function duracao(P) {
  return P.reduce((t, l, i) => { const nx = P[i + 1], junto = /[ABC]$/.test(l.g) && nx && parseInt(nx.g, 10) === parseInt(l.g, 10) && /[ABC]$/.test(nx.g); return t + l.s * ((/cada/.test(l.r) ? 60 : 40) + (junto ? 10 : parseInt(l.d, 10) || 60)); }, 0) / 60;
}
/* Finais possíveis: quem precisa de cuidado fica só no leve; do intermediário em diante, o leve sai */
const serveTodo = (itens, c) => itens.every(x => podeUsar(nivelDe(x[0], c.nivel), c));     // o aluno tem o aparelho e pode fazer todos os exercícios
const finaisDe = c => { const L = FINAIS.filter(f => f.niv <= c.nivel && !(c.idoso && IDADE_60.semMetab.test(f.tipo)) && (c.suave ? f.leve : (c.nivel === 0 || !f.leve))), ok = L.filter(f => serveTodo(f.itens, c)), leve = FINAIS.filter(f => f.leve && serveTodo(f.itens, c)); return ok.length ? ok : leve.length ? leve : L; };
/* Para a direção trocar à mão: aqui o swing aparece, só para avançado */
const finaisManual = c => { const m = { ...c, manual: c.nivel === 2 }; return FINAIS.filter(f => f.niv <= c.nivel && serveTodo(f.itens, m)); };
const montarFinal = (f, c) => {
  let itens = doseItens(f.itens, c);
  if (!itens.length) { f = FINAIS.find(x => x.id === 'F16'); itens = ['ponte', 'birddog', 'deadbug', 'wallslide', 'serratil', 'gatocamelo'].filter(id => podeUsar(id, c)).slice(0, 3).map(id => [id, '40 s']); }   // sem aparelho e com várias limitações
  return { cod: f.id, tipo: f.tipo, nome: f.nome, tempo: nivelDe(c.gasto ? TEMPO_FINAL_GASTO : TEMPO_FINAL, c.nivel), formato: f.formato, itens };
};

/* Complementares por cota: primeiro o que a seleção já indica, depois o banco inteiro daquela vaga, variando o material */
// com o bloco 2x ou mais na semana o volume já dobra: o foco entra só pela meta de séries, sem exercício extra
const focosDe = a => a.focos ? a.focos : a.foco && a.foco !== 'geral' ? [a.foco] : [];
const musculosFoco = a => [].concat(...focosDe(a).map(f => (FOCO[f] || {}).m || []));
const menosDe = a => (a.menos || []).filter(m => MENOS[m] && focosDe(a).indexOf(m) < 0);        // foco vence, se marcar os dois
const focoDe = (tipo, c) => c.motor === 1 ? (c.vezes >= 2 ? [] : [(FOCO[c.foco] || {})[tipo]].filter(Boolean)) : c.focos.map(f => (FOCO[f] || {})[tipo]).filter(Boolean);
/* Do que é feito o exercício, para combinar com o que o aluno gosta de usar */
const estiloDe = id => ({ barra: 'livre', halter: 'livre', maq: 'maquina', polia: 'polia', livre: 'corpo' })[EX[id].eq2] || '';
/* Base no material preferido, sempre no mesmo padrão de movimento, e sem repetir na semana quando o aluno gosta de variar */
function adaptarBase(id, c, us, k) {
  if (c.motor === 1 || !id) return id; const quer = c.estiloAuto && (!c.idoso || c.desvio % 2) ? ['maquina', 'polia', 'halter'] : c.estilo, serve = x => quer.indexOf(EX[x].eq2 === 'halter' ? 'halter' : estiloDe(x)) >= 0 || quer.indexOf(estiloDe(x)) >= 0, fora = quer.length && !serve(id), rep = c.varia && c.semana.indexOf(id) >= 0, outro = c.longe.indexOf(id) >= 0 || (c.desvio > 2 && (k + c.desvio) % 2 === 0); if (!fora && !rep && !outro) return id;
  const L = Object.keys(EX).filter(x => x !== id && EX[x].g === EX[id].g && !/^lateral|^frontal|^extensora|^pulldown|^pullover/.test(x) && !EX[x].acess && podeUsar(x, c) && us.indexOf(x) < 0 && (!quer.length || serve(x)) && EX[x].niv >= Math.min(c.nivel, 1) - 1), M = L.filter(x => c.semana.indexOf(x) < 0 && c.longe.indexOf(x) < 0), F = M.length ? M : fora ? L : [];
  return F.length ? F[(k + (c.desvio || 0)) % F.length] : id;
}
const UNICAS = ['desenv', 'lateral', 'frontal', 'afundo', 'subida'];      // se a base já tem, não repete
function complementares(tipo, sel, c, k, base, us) {
  const so = serieOmbro(tipo, c); let fila = (so ? SERIE_OMBRO[tipo] || SERIE_OMBRO.AP : (c.motor === 1 ? COTA : c.motor === 2 ? COTA2 : COTA3)[tipo]).slice(); const v1 = c.motor === 1, f = focoDe(tipo, c), out = [], max = (MAX_EX[c.minutos] || MAX_EX[60])[c.nivel] + (c.gostaMuito ? 1 : 0);
  const bate = (p, id) => p instanceof RegExp ? p.test(id) : EX[id].g === p.slice(1), tem = g => base.some(b => EX[b].g === g), V = c.motor > 2 ? VAGAS3 : VAGAS;
  if (so && c.ombroMov.indexOf('empurrar') >= 0) fila = fila.filter(v => v !== 'landmine');
  if (k % 2 && !so) fila = fila.map(v => tipo === 'B' ? ({ biceps: 'post', post: 'biceps' }[v] || v) : v);   // braço e ombro posterior se alternam entre as séries
  if (!so && c.minutos === '30' && tipo === 'A') fila = ['desenv', 'mesa', 'press', 'lateral'];
  if (so && c.minutos === '30') fila = ['scaption', 'rotpolia', 'facepull', 'mesa']; else if (f.length) fila.splice(c.minutos === '30' ? 1 : v1 || tipo[0] === 'B' ? 4 : 3, 0, ...f);
  if (c.idoso && c.minutos !== '30') fila.splice(3, 0, tipo[0] === 'B' && tipo !== 'BP' || tipo === 'AQ' ? 'senta' : 'carrega');      // sentar e levantar, e carregar peso: o que mais se parece com o dia a dia
  if (!v1 && c.menos.length) { const tira = [].concat(...c.menos.map(m => MENOS[m])); fila = fila.filter(v => tira.indexOf(v) < 0).concat(tipo[1] === 'Q' || tipo[1] === 'J' || tipo === 'BI' ? ['core', 'mesa', 'pant', 'core'] : tipo[0] === 'A' ? ['core', 'press', 'facepull', 'core'] : ['core', 'vert', 'facepull', 'core']); }
  fila = fila.filter(v => UNICAS.indexOf(v) < 0 || !base.some(b => bate(V[v][0], b)));
  if ((tipo === 'A' || tipo === 'AP' || tipo === 'AS') && !so && !tem('supino')) fila.unshift('press');
  if ((tipo === 'B' || tipo === 'BJ' || tipo === 'BI') && !tem('agach')) fila.unshift('agach');
  const pref = sel.comp.map(x => nivelDe(x, c.nivel));
  for (const v of fila) {
    if (base.length + out.length >= max) break;
    const tenta = v === 'leg' && us.some(i => /^legpress|^hack/.test(i)) ? ['@agach'] : V[v];
    for (const p of tenta) {
      let L = Object.keys(EX).filter(id => podeUsar(id, c) && us.indexOf(id) < 0 && bate(p, id)); if (!L.length) continue;
      const q = (k + (c.desvio || 0)) % L.length; L = L.slice(q).concat(L.slice(0, q));
      const nota = id => (pref.indexOf(id) >= 0 ? 0 : v1 ? 2 : c.desvio % 2 ? 0 : 1) + (us.some(u => EX[u].g === EX[id].g && EX[u].eq2 === EX[id].eq2) && ['supino', 'remada', 'vert', 'agach', 'terra'].indexOf(EX[id].g) >= 0 ? 3 : 0) + (c.nivel && EX[id].eq2 === 'livre' && EX[id].g !== 'core' ? 1 : 0)
        + (v1 ? 0 : (c.semana.indexOf(id) >= 0 ? 2.5 : 0) + (c.longe.indexOf(id) >= 0 ? 2.2 : 0) - (c.estilo.indexOf(estiloDe(id)) >= 0 ? (c.estiloAuto && !c.idoso ? .5 : c.estiloAuto && c.desvio % 3 === 2 ? 1 : 2) : 0) - (PESO[id] ? .5 : 0));
      L.sort((x, y) => nota(x) - nota(y)); us.push(L[0]); out.push(L[0]); break;
    }
  }
  return out;
}
/* Preventivos das regiões marcadas: um de cada queixa por vez, até o limite do tempo */
// entra em A; entra também em B quando A aparece menos de 2 vezes na semana, para o ombro ter estímulo em 2 dias
const serieOmbro = (tipo, c) => !!c.ombro && (!!SERIE_OMBRO[tipo] || tipo === 'AS') && (tipo[0] === 'A' || !(c.vezes >= 2));
function preventivos(c, fora) {
  if (c.dorTipo === 'forte') return [];
  const L = c.limites.filter(r => PREVENTIVOS[r]), max = c.minutos === '30' ? 2 : 4, out = [];
  for (let i = 0; i < 3; i++) L.forEach(r => { const x = PREVENTIVOS[r][i]; if (!x || out.length >= max || (fora || []).indexOf(x[0]) >= 0 || out.some(o => o[0] === x[0])) return;
    const outros = { ...c, limites: c.limites.filter(q => q !== r) }; if (podeUsar(x[0], outros) && (x[0] === 'panturrilha' || podeUsar(x[0], c))) out.push(x); });
  return out;
}
/* Em duplas e trisets, vizinhos trabalham regiões diferentes sempre que dá */
const REGIAO = { omb: 1, supino: 1, peito: 1, ombro: 1, triceps: 1, remada: 2, vert: 2, post: 2, biceps: 2 };
function intercalar(L) {
  const r = L.slice(), out = []; let u = null;
  while (r.length) { let i = r.findIndex(id => (REGIAO[EX[id].g] || 3) !== u); if (i < 0) i = 0; const id = r.splice(i, 1)[0]; u = REGIAO[EX[id].g] || 3; out.push(id); }
  return out;
}
/* Duplas do dia só de superior ou só de inferior: a combinação que menos repete músculo no mesmo par. Exercícios base não ficam juntos. */
const repete = (x, y) => { const p = contaDe(x), q = contaDe(y); return Object.keys(p).reduce((t, m) => t + Math.min(p[m], q[m] || 0), 0); };
function casar(L, base) {
  const B = base || [], custo = (x, y) => Math.pow(repete(x, y), 2) + (B.indexOf(x) >= 0 && B.indexOf(y) >= 0 ? 9 : 0);
  const f = r => {
    if (r.length < 2) return { c: 0, p: r.map(x => [x]) };
    let m = null; const a = r[0], resto = r.slice(1);
    resto.forEach(y => { const q = f(resto.filter(z => z !== y)), c = q.c + custo(a, y); if (!m || c < m.c - 1e-9) m = { c, p: [[a, y]].concat(q.p) }; });
    if (r.length % 2 && B.indexOf(a) < 0) { const q = f(resto); if (q.c < m.c - 1e-9) m = { c: q.c, p: q.p.concat([[a]]) }; }
    return m;
  };
  return f(L).p.sort((x, y) => y.length - x.length);
}
/* Séries por músculo de uma parte principal */
function volumeDe(P) { const v = {}; P.forEach(l => { const q = EX[l.ex].g === 'pot' ? {} : contaDe(l.ex); Object.keys(q).forEach(m => { v[m] = (v[m] || 0) + l.s * q[m]; }); }); return v; }
/* Metas da semana e volume entregue pela série inteira (rodízio dividido pelos dias de treino) */
function metasSemana(a, nivel, suave) {
  const t = META_SEMANA[a.objetivo === 'forca' && !suave ? 'forca' : 'geral'][nivel], f = musculosFoco(a), pouco = [].concat(...menosDe(a).map(m => MENOS_M[m])), o = {};
  Object.keys(MUSCULOS).forEach(m => { o[m] = Math.round((pouco.indexOf(m) >= 0 ? .5 : 1) * t * (m === 'triceps' || m === 'biceps' ? META_SEMANA.bracos : 1)) + (f.indexOf(m) >= 0 ? META_SEMANA.foco : 0); }); return o;
}
function somaSemana(sessoes, freq) {
  const v = {}, p = freq / sessoes.length;
  sessoes.filter(s => s.bloco !== 'C').forEach(s => { const q = volumeDe(s.princ); Object.keys(q).forEach(m => { v[m] = (v[m] || 0) + q[m] * p; }); }); return v;
}
function tetosSemana(a, nivel) { const f = musculosFoco(a), o = {}; Object.keys(MUSCULOS).forEach(m => { o[m] = TETO_SEMANA.n[nivel] + (f.indexOf(m) >= 0 ? TETO_SEMANA.foco : 0); }); return o; }
/* Passou do teto da semana? Tira séries, sem tirar exercícios: complementares até 2 séries, depois os base até 3 (2 no iniciante). Duplas, trisets e circuitos perdem série juntos.
   Não reduz se isso derrubar outro músculo abaixo da meta. */
function aplicarTeto(sessoes, freq, a, nivel) {
  const teto = tetosSemana(a, nivel), meta = metasSemana(a, nivel, cuidadoAlto(a)), num = g => parseInt(g, 10), par = g => /[ABC]$/.test(g);
  for (let volta = 0; volta < 80; volta++) {
    const v = somaSemana(sessoes, freq), acima = Object.keys(teto).filter(m => v[m] > teto[m]).sort((x, y) => (v[y] - teto[y]) - (v[x] - teto[x]));
    let melhor = null;
    acima.forEach(m => { if (melhor) return; sessoes.forEach(s => { if (s.bloco === 'C') return; s.princ.forEach((l, i) => {
      const peso = contaDe(l.ex)[m]; if (!peso) return;
      const g = s.metodo === METODOS.CIR.nome || s.metodo === METODOS.CI2.nome ? s.princ : par(l.g) ? s.princ.filter(x => par(x.g) && num(x.g) === num(l.g)) : [l];
      if (g.some(x => EX[x.ex].g === 'pot' || /,/.test(x.r) || x.s <= (s.base_.indexOf(x.ex) >= 0 && nivel ? 3 : 2))) return;
      const w = g.map(x => x.s); g.forEach(x => { x.s--; }); const depois = somaSemana(sessoes, freq); g.forEach((x, j) => { x.s = w[j]; });
      if (Object.keys(meta).some(q => (depois[q] || 0) < meta[q] && (v[q] || 0) >= meta[q])) return;
      const nota = (peso === 1 ? 200 : 0) + (s.base_.indexOf(l.ex) >= 0 ? 0 : 100) + l.s * 10 + i / 10; if (!melhor || nota > melhor.nota) melhor = { nota, g };
    }); }); });
    if (!melhor) break; melhor.g.forEach(x => { x.s--; });
  }
  // Ainda acima? Sai um complementar por vez, sempre deixando o treino completo (pelo menos 6 exercícios e o mínimo de cada padrão).
  const PADRAO = [[/^(supino|peito)$/, 2], [/^(ombro|omb|post)$/, 2], [/^(terra|hip|gluteo)$/, 2], [/^(remada|vert)$/, 3], [/^(agach|uni)$/, 3]];
  for (let volta = 0; volta < 20; volta++) {
    const v = somaSemana(sessoes, freq), acima = Object.keys(teto).filter(m => v[m] > teto[m]).sort((x, y) => (v[y] - teto[y]) - (v[x] - teto[x])); let alvo = null;
    for (const m of acima) {
      sessoes.filter(s => s.bloco !== 'C' && s.princ.length > (a.divisao && v[m] > teto[m] + 3 ? 5 : 6)).forEach(s => s.princ.forEach((l, i) => {
        const g = EX[l.ex].g, pd = PADRAO.find(p => p[0].test(g)); if (contaDe(l.ex)[m] !== 1 || g === 'pot' || s.base_.indexOf(l.ex) >= 0 || (/Série do ombro/.test(l.n) && l.ex !== 'landmine')) return;
        if (pd && s.princ.filter(x => pd[0].test(EX[x.ex].g)).length <= pd[1]) return;
        const d = { ...v }; Object.keys(contaDe(l.ex)).forEach(q => { d[q] -= l.s * contaDe(l.ex)[q] * freq / sessoes.length; });
        if (Object.keys(meta).some(q => (d[q] || 0) < meta[q] && (v[q] || 0) >= meta[q])) return;
        const nota = s.princ.length * 100 + i; if (!alvo || nota > alvo.nota) alvo = { nota, s, l };
      }));
      if (alvo) break;
    }
    if (!alvo) break;
    const { s, l } = alvo, n = num(l.g); s.princ.splice(s.princ.indexOf(l), 1);
    if (par(l.g)) { const resto = s.princ.filter(x => par(x.g) && num(x.g) === n); resto.forEach((x, i) => { x.g = resto.length > 1 ? n + 'ABC'[i] : String(n); if (resto.length === 1) x.d = x.d.replace(/ ao fim.*/, ''); }); }
    let ant = null, k = 0; s.princ.forEach(x => { const q = num(x.g); if (q !== ant) { k++; ant = q; } x.g = k + x.g.replace(/\d+/, ''); });
  }
  sessoes.forEach(s => { if (s.base_) s.min = 5 * Math.round((Math.round(duracao(s.princ)) + s.extra_) / 5); });
}
function volumeSemana(plano, a) {
  const v = somaSemana(plano.sessoes, plano.freq), meta = metasSemana(a, plano.nivel, cuidadoAlto(a)), teto = tetosSemana(a, plano.nivel);
  return Object.keys(MUSCULOS).map(m => ({ m, nome: MUSCULOS[m], feito: Math.round((v[m] || 0) * 2) / 2, meta: meta[m], teto: teto[m] }));
}

/* Mobilidade, ativação e, para quem marcou dor ou limitação, os preventivos (que tomam o lugar de parte da ativação) */
function partesInicio(bloco, c, prev) {
  const curto = c.minutos === '30', tem = prev.map(x => x[0]), ativ = filtraPartes(PARTES['ativ' + bloco], c).filter(x => tem.indexOf(x[0]) < 0);
  if (c.equil && podeUsar('equilibrio', c) && tem.indexOf('equilibrio') < 0) ativ.unshift(['equilibrio', '2×20 a 30 s cada lado']);      // equilíbrio em todo treino, sempre perto de um apoio
  return { mob: filtraPartes(PARTES['mob' + bloco], c).slice(0, curto || prev.length ? 2 : 3), ativ: ativ.slice(0, c.equil ? 2 : curto || prev.length ? 1 : 2), prev, prevDe: prev.length ? c.limites.map(r => rotulo('limites', r).toLowerCase()).join(', ') : '' };
}
/* O nome precisa bater com o treino: quando os exercícios base foram adaptados às respostas, o nome sai deles */
function nomeSessao(sel, base, n) {
  if (!base.length || base.slice(0, 2).every(id => sel.princ.some(b => nivelDe(b, n) === id))) return sel.nome;
  const curto = id => EX[id].nome.replace(/ \(.*\)/, '').replace(/ (com|na|no|ao|até|sentada|sentado) .*/, ''), a = curto(base[0]), b = base.slice(1).map(curto).find(x => x !== a); return a + (b ? ' e ' + b.replace(/^./, x => x.toLowerCase()) : '');
}
/* Sessão de força (blocos A e B, inteiros ou divididos em superior e inferior) */
function montarForca(tipo, sel, codMet, c, k) {
  const bloco = tipo[0], parte = /^(AQ|BJ|BI)$/.test(tipo) ? 'P' : bloco, so = serieOmbro(tipo, c), prev = preventivos(so ? { ...c, limites: c.limites.filter(x => x !== 'ombro') } : c), m = METODOS[codMet], n = c.nivel, us = prev.map(x => x[0]).concat(so ? ['wallslide', 'serratil'] : []), pega = b => { const id = escolher(nivelDe(b, n), c, us); if (id) us.push(id); return id; };
  const pos = Math.max(0, m.niv.indexOf(n)), nv = s => { const p = String(s).split('|'); return p[Math.min(p.length === m.niv.length ? pos : n, p.length - 1)]; };
  const base = sel.princ.map(b => (c.motor === 1 ? b : TROCA_ROMENO[nivelDe(b, n)] || b)).map((b, i) => { const id = pega(b), x = adaptarBase(id, c, us, k + i); if (x !== id) us[us.indexOf(id)] = x; return x; }).filter(Boolean);
  if (so && tipo === 'AP' || so && tipo === 'AS') for (let i = base.length - 1; i >= 0; i--) if (EX[base[i]].g !== 'supino' && EX[base[i]].g !== 'remada') base.splice(i, 1);      // o desenvolvimento comum sai; a série do ombro cobre
  if (so && c.minutos === '30' && base.length > 2) { const i = base.findIndex(b => EX[b].g === 'terra'); if (i >= 0) base.splice(i, 1); }   // em 30 min a série do ombro toma o lugar do terra
  const comp = complementares(tipo, sel, c, k, base, us); if (c.motor !== 1 && !base.length && comp.length) base.push(comp.shift());      // nenhum exercício base serve para a pessoa: o primeiro complementar assume o lugar
  let org = m.org, pot = null, nota = '';
  if (org === 'contraste') {
    pot = (POTENCIA[EX[base[0]].g] || []).find(p => podeUsar(p, c)) || null;
    if (!pot) {   // procura outro exercício base que tenha par rápido possível e o coloca em primeiro
      const i = base.findIndex(b => (POTENCIA[EX[b].g] || []).some(p => podeUsar(p, c)));
      if (i > 0) { base.unshift(base.splice(i, 1)[0]); pot = POTENCIA[EX[base[0]].g].find(p => podeUsar(p, c)); }
      else { org = 'retas'; nota = 'Aqui, sem movimento de potência adequado ao caso, a base fica em séries retas.'; }
    }
  }
  let sb = Number(nv(m.base[0])), sc = Number(nv(m.comp[0]));
  const repsFixas = /,/.test(nv(m.base[1]));
  if (!repsFixas) sb = Math.max(2, sb + (c.volume || 0)); if (c.idoso) sb = Math.min(sb, c.muitoIdoso && !n ? 2 : 3); if (c.muitoIdoso && !n) sc = 2;
  if (c.minutos === '30') { if (!repsFixas) sb = Math.min(sb, 3); sc = Math.min(sc, 2); }
  const extra = {}; let duplas = false;
  const linha = (g, id, tipo) => {
    const core = EX[id].g === 'core', L = tipo === 'base' ? [sb, nv(m.base[1]), nv(m.base[2]), m.notaBase] : [sc, nv(m.comp[1]), nv(m.comp[2]), m.notaComp];
    const nb = enxuto ? 1 : m.nBase;
    if (tipo === 'base' && nb && org !== 'circuito' && org !== 'pares' && base.indexOf(id) >= nb) { L[0] = enxuto ? 2 : 3; L[1] = enxuto ? '8 a 10' : '6 a 8'; L[2] = enxuto ? '60 s' : '90 s'; L[3] = ''; }
    if (c.longo && org !== 'circuito' && !core && !/ao fim|antes/.test(L[2])) { const q = Math.max(...L[2].match(/\d+/g).map(Number)); L[2] = Math.max(q, tipo === 'base' ? (n ? 120 : 90) : (n ? 90 : 75)) + ' s'; }
    let r = L[1], nt = L[3] || '';
    if (org === 'circuito') L[0] = sb;
    if (tipo === 'comp' && org !== 'circuito') L[0] += extra[id] || 0;
    if (core) { r = DOSE_CORE[id]; r = nivelDe(r, n); nt = ''; }
    else if (so && tipo === 'comp' && SERIE_OMBRO.dose[id]) { r = SERIE_OMBRO.dose[id]; nt = 'Série do ombro: devagar e sem dor'; }
    else if (DOSE_FIXA[id]) { r = DOSE_FIXA[id]; nt = ''; }
    else if (/uni$|^terraunihalter|^afundo|^passada|^bulgaro|^stepup|^coice|^abducao|^lateralpolia|^roscaalternada|^passoelastico/.test(id) || EX[id].lado) r += ' cada lado';
    const dor = c.limites.find(x => ({ joelho: ['agach', 'uni'], lombar: ['terra', 'hip', 'remada'], ombro: ['supino', 'vert', 'triceps', 'remada'], cotovelo: ['remada', 'vert', 'biceps', 'triceps', 'supino'], quadril: ['agach', 'hip', 'terra'], cervical: ['supino', 'vert'] }[x] || []).indexOf(EX[id].g) >= 0);
    if (dor && !/Série do ombro/.test(nt)) nt += (nt ? '. ' : '') + (c.dorLeve ? 'Carga leve, só' : 'Só') + ' na amplitude sem dor (' + rotulo('limites', dor).toLowerCase() + ')';
    return { g, ex: id, s: L[0], r, d: L[2], n: nt };
  };
  const montar = () => {
  const P = [], comps = duplas || org === 'pares' || org === 'triset' ? (/^(AP|AQ|BP|BJ|AS|BI)$/.test(tipo) && org !== 'triset' ? [].concat(...casar(comp)) : intercalar(comp)) : comp;
  // complementares em duplas economizam tempo sem perder séries
  const emDuplas = ini => comps.forEach((id, i) => { const so = comps.length % 2 && i === comps.length - 1, l = linha((ini + Math.floor(i / 2)) + (so ? '' : 'AB'[i % 2]), id, 'comp'); if (!so) l.d = parseInt(l.d, 10) + ' s ao fim da dupla'; P.push(l); });
  if (org === 'pares' && /^(AP|AQ|BP|BJ|AS|BI)$/.test(tipo)) {      // treino só de superior ou só de inferior: cada base faz dupla com o complementar que menos repete o músculo dela
    casar(base.concat(comp), base).forEach((par, i) => {
      const L = par.map((id, j) => linha((i + 1) + (par.length > 1 ? 'AB'[j] : ''), id, base.indexOf(id) >= 0 ? 'base' : 'comp')), mais = L.reduce((x, y) => y.s > x.s ? y : x);
      L.forEach(l => { l.s = mais.s; if (base.indexOf(par[0]) >= 0) l.d = L[0].d; P.push(l); });
    });
    P.forEach(l => { if (!/[AB]$/.test(l.g)) l.d = '60 a 90 s'; });
  } else if (org === 'pares') {
    const pares = (L, tipo, ini) => L.forEach((id, i) => P.push(linha((ini + Math.floor(i / 2)) + (L.length % 2 && i === L.length - 1 ? '' : 'AB'[i % 2]), id, tipo)));
    pares(base, 'base', 1); pares(comps, 'comp', 1 + Math.ceil(base.length / 2));
    P.forEach(l => { if (!/[AB]$/.test(l.g)) l.d = '60 a 90 s'; });
  } else if (org === 'triset') {
    base.forEach((id, i) => P.push(linha(String(i + 1), id, 'base')));
    comps.forEach((id, i) => P.push(linha(comp.length > 1 ? (base.length + 1 + Math.floor(i / 3)) + 'ABC'[i % 3] : String(base.length + 1), id, 'comp')));
  } else if (org === 'circuito') {
    base.concat(comp).forEach((id, i) => P.push(linha(String(i + 1), id, i < base.length ? 'base' : 'comp')));
  } else if (org === 'contraste') {
    base.forEach((id, i) => {
      if (i === 0) { P.push(linha('1A', id, 'base')); P.push({ g: '1B', ex: pot, s: Number(m.pot[0]), r: m.pot[1], d: '120 s', n: 'Rápido e com qualidade' }); P[0].d = '20 s antes do 1B'; }
      else { const l = linha(String(i + 1), id, 'base'); l.s = enxuto ? 2 : 3; l.r = n === 2 ? '6 a 8' : '8'; if ((EX[id].lado || /uni$|halter$|^bulgaro|^stepup/.test(id)) && /cada lado$/.test(linha('', id, 'base').r)) l.r += ' cada lado'; l.d = '90 s'; P.push(l); }
    });
    if (duplas) emDuplas(base.length + 1); else comp.forEach((id, i) => P.push(linha(String(base.length + 1 + i), id, 'comp')));
  } else if (duplas) { base.forEach((id, i) => P.push(linha(String(i + 1), id, 'base'))); emDuplas(base.length + 1); }
  else base.concat(comp).forEach((id, i) => P.push(linha(String(i + 1), id, i < base.length ? 'base' : 'comp')));

  if (c.breve) P.forEach(l => { if (!/antes/.test(l.d) && Math.max(...l.d.match(/\d+/g).map(Number)) > 75) l.d = '75 s' + (l.d.match(/ ao fim.*/) || [''])[0]; });
  return P;
  };
  // Cabe no tempo do aluno? Primeiro os complementares viram duplas; depois saem os de menor prioridade, sem furar a cota mínima; por fim, menos séries.
  let enxuto = false, P = montar(); const alvo = (ALVO_MIN[c.minutos] || 43) - (prev.length > 2 ? 3 : 0) - (c.gasto ? 3 : 0) + (c.gostaMuito ? 3 : 0), passa = f => duracao(P) > alvo + (f || 0), min = Math.max(0, (MIN_EX[c.minutos] || MIN_EX[60])[n] - base.length);
  if (passa() && (org === 'retas' || org === 'contraste') && codMet !== 'RPC' && codMet !== 'DRP') { duplas = true; P = montar(); }
  while (passa() && comp.length > min) { comp.pop(); P = montar(); }
  while (passa() && !repsFixas && sb > 3) { sb--; P = montar(); }
  if (passa(2) && org !== 'pares' && org !== 'circuito') { enxuto = true; P = montar(); }   // método só no 1º exercício base; os outros ficam em 2 séries simples
  if (passa(2) && sc > 2) { sc = 2; P = montar(); }
  if (passa(2) && !repsFixas && sb > 2) { sb = 2; P = montar(); }
  while (passa(9) && comp.length) { comp.pop(); P = montar(); }
  // Sobrou tempo e faltam séries para a meta do músculo? Soma séries nos complementares dele (até 4 por exercício).
  if (org !== 'circuito' && c.metas) for (let volta = 0; volta < 6; volta++) {
    const v = volumeDe(P), falta = Object.keys(c.metas[tipo] || {}).filter(q => (v[q] || 0) < c.metas[tipo][q]).sort((x, y) => (c.metas[tipo][y] - (v[y] || 0)) - (c.metas[tipo][x] - (v[x] || 0)));
    let fez = false;
    for (const q of falta) {
      const l = P.find(x => comp.indexOf(x.ex) >= 0 && x.s < 4 && contaDe(x.ex)[q] === 1); if (!l) continue;
      const junto = /[ABC]$/.test(l.g) ? P.filter(x => /[ABC]$/.test(x.g) && parseInt(x.g, 10) === parseInt(l.g, 10)) : [l], ids = junto.map(x => x.ex);
      ids.forEach(i => { extra[i] = (extra[i] || 0) + 1; }); const nova = montar();
      if (duracao(nova) <= alvo) { P = nova; fez = true; break; }
      ids.forEach(i => { extra[i]--; });
    }
    if (!fez) break;
  }
  if (duplas && P.some(l => /B$/.test(l.g) && l.ex !== pot)) nota += (nota ? ' ' : '') + 'Nos complementares com o mesmo número (A e B), faça os dois seguidos e descanse ao final.';

  const fins = finaisDe(c);
  let metab = null;
  for (let i = 0; i < fins.length && !metab; i++) {
    const x = fins[(k + i) % fins.length]; if (doseItens(x.itens, c).length) metab = montarFinal(x, c);
  }
  metab = metab || montarFinal(fins[0], c);
  return { cod: sel.id + '-' + NIV_COD[n] + '-' + codMet, bloco, base_: base.slice(), extra_: (c.minutos === '30' ? 12 : 20) + (prev.length > 2 ? 3 : 0) + (c.gasto ? 3 : 0), nome: c.motor === 1 || c.manual ? sel.nome : nomeSessao(sel, base, n), metodo: m.nome, como: m.como + (nota ? ' ' + nota : ''), min: 5 * Math.round((Math.round(duracao(P)) + (c.minutos === '30' ? 12 : 20) + (prev.length > 2 ? 3 : 0) + (c.gasto ? 3 : 0)) / 5), ...(ROTULOS[tipo] ? { rot: ROTULOS[tipo] } : {}),
    ...partesInicio(parte, so ? { ...c, limites: c.limites.filter(x => x !== 'ombro') } : c, prev), ...(so ? { mob: filtraPartes(SERIE_OMBRO.mob, c), ativ: (c.equil ? [['equilibrio', '2×20 a 30 s cada lado']] : []).concat(filtraPartes(SERIE_OMBRO.ativ, c)), ombro: true } : {}), princ: P, metab, calma: filtraPartes(PARTES['calma' + parte], c) };
}
/* Sessão metabólica (bloco C): modelo principal + metabólico final em outro formato */
function montarC(mod, c, k) {
  const n = c.nivel, itens = doseItens(mod.itens, c);
  const fins = finaisDe(c).filter(f => f.tipo !== mod.tipo);
  const f = fins.length ? fins[k % fins.length] : finaisDe(c)[0];
  return { cod: mod.id + '-' + NIV_COD[n], bloco: 'C', nome: mod.nome, metodo: mod.tipo, como: mod.formato, min: 5 * Math.round((Number(nivelDe(mod.dur, n)) + (c.minutos === '30' ? 14 : 20)) / 5),
    ...partesInicio('C', c, preventivos(c, itens.map(q => q[0]))),
    princ: itens.map(([ex, r], i) => ({ g: String(i + 1), ex, s: 0, r, d: '', n: '' })), tempo: nivelDe(mod.dur, n) + ' min',
    metab: montarFinal(f, c), calma: filtraPartes(PARTES.calmaC, c) };
}
/* x: { id, anam, nivel, num (número que o aluno vê), giro (posição no rodízio do banco), volume (-1, 0, +1) } */
/* Quem não gosta de esperar, ou acha o treino repetitivo, recebe mais biset e triset. Quem escolheu descansar com calma, não. */
const dinamico = a => a.espera === 'direto' || (a.espera !== 'calma' && (a.objecoes || []).indexOf('repetitivo') >= 0);
function contexto(a, nivel, volume, motor, num, desvio, longe) {
  const lim = a.objecoes || [], sem = L => (L || []).filter(x => x !== 'nenhuma');
  const c = { nivel, local: a.local || 'completa', cardio: a.cardio, limites: a.limites || [], minutos: String(a.minutos || '60'), suave: cuidadoAlto(a), volume: volume || 0, foco: a.foco || 'geral', dorTipo: dorForte(a) ? 'forte' : a.dorTipo,
    motor: motor || 3, focos: focosDe(a), menos: menosDe(a), estilo: sem(a.estilo), pesos: a.pesos && a.pesos.length ? a.pesos : undefined, evitar: sem(a.evitar), varia: a.variar === 'varia', semana: [], seguro: lim.some(o => o === 'inseguranca' || o === 'aparelhos') };
  c.ombro = c.limites.indexOf('ombro') >= 0 && !dorForte(a); c.ombroMov = a.ombroMov || [];
  if (a.gosto === 'curto') c.minutos = { 75: '60', 60: '45' }[c.minutos] || '30';      // não gosta de treinar: sessão um degrau mais curta e mais densa
  // Descansos (regra do Pedro, 28/12/2026): pouco tempo pesa mais que o objetivo, então a pausa é curta. Pausa longa só para quem busca hipertrofia, tem tempo e disse que prefere assim.
  const v2 = motor !== 1, primeira = !(num > 1), tem = o => lim.indexOf(o) >= 0;
  c.breve = Number(c.minutos) <= 45 || (v2 && tem('tempo') && a.espera !== 'calma');      // falta de tempo é a dificuldade: pausas curtas (Iversen e col., Sports Med 2021)
  c.longo = !c.breve && a.objetivo === 'forca' && !dinamico(a) && (a.espera === 'calma' || a.gosto === 'longo') && !c.suave;
  // Respostas que antes só apareciam para a direção e agora mudam a montagem (Pedro, 30/12/2026: "montar a partir das respostas da anamnese")
  if (v2) {
    c.desvio = desvio || 0; c.longe = longe || []; c.evitaTxt = evitaTxt(a);
    c.calmo = a.espera === 'calma' && !c.breve;                                        // descansar com calma, em qualquer objetivo: sem duplas nem circuitos
    c.gasto = (a.objetivo === 'emagrecer' || a.objetivo === 'condic') && !c.breve;      // mais minutos no metabólico final
    c.dorLeve = !!c.limites.length && !dorForte(a) && (a.dorTipo === 'semaval' || (c.ombro && a.ombroDor === '2'));
    c.volta = primeira && a.objetivo === 'retomar'; c.manso = c.volta || (primeira && (tem('machuquei') || (nivel > 0 && a.carga === 'leve'))) || c.dorLeve; c.primeira = primeira;
    if (c.volta) c.volume = -1;                                                        // primeira série depois da pausa com menos volume: consenso CSCCa e NSCA, Caterisano e col., 2019
    // 60 anos sozinho não define nada (Pedro, 30/12/2026): decide o condicionamento. Quem treina de verdade recebe treino igual ao de qualquer adulto do mesmo nível, pesado inclusive.
    const i60 = Number(a.idade) >= 60; c.idoso = i60 && (!nivel || c.suave || c.manso || a.carga === 'leve'); c.forte60 = i60 && !c.idoso;
    c.equil = c.idoso || Number(a.idade) >= 65;                                        // equilíbrio na ativação para todos com 65 ou mais (OMS, 2020)
    c.semImpacto = c.idoso || a.impacto === 'nao'; c.poucoImpacto = a.impacto === 'pouco';      // impacto: o que a pessoa conta, em qualquer idade
    c.muitoIdoso = c.idoso && Number(a.idade) >= 75; if (c.idoso && !nivel) c.seguro = true;      // iniciante com 60+: máquinas primeiro (Fragala e col., 2019)
    c.gostaMuito = a.gosto === 'longo' && !c.breve && !c.suave && !c.idoso;             // gosta de treinar bastante: um exercício a mais, se couber no tempo
  }
  return c;
}
function modeloC(c, i) {
  const teto = { 30: 18, 45: 24 }[c.minutos] || 99, T = MODELOS_C.filter(m => !(c.idoso && (IDADE_60.semMetab.test(m.tipo) || m.id === 'C20')) && m.niv <= c.nivel && m.niv >= c.nivel - 1 && Number(nivelDe(m.dur, c.nivel)) <= teto && (!c.suave || m.leve)), ok = T.filter(m => serveTodo(m.itens, c)), L = ok.length > 1 ? ok : T.filter(m => doseItens(m.itens, c).length >= Math.min(2, m.itens.length));
  return (L.length ? L : MODELOS_C)[i % (L.length || 1)];
}
/* Rodízio de blocos. Com 4 ou 5 treinos na semana há dias seguidos: superior e inferior se alternam sempre (regra do Pedro, 28/12/2026).
   Com 3, vale a preferência do aluno. Com 2, os blocos ficam inteiros, para cada músculo aparecer toda semana. */
// Hipertrofia: sem bloco C, para cada músculo ter mais séries na semana (decisão do Pedro, 23/12/2026). O metabólico continua no fim de todo treino.
/* Preferência do aluno (pergunta do Pedro, 29/12/2026). Juntos: todo treino tem superior e inferior, e nos dias seguidos o superior alterna empurrada e puxada.
   Separados: nunca dois dias seguidos de superior. Com o volume igualado, dividir ou não dá resultado parecido, e vale a preferência: Ramos-Campo e col., J Strength Cond Res 2024. */
function rodizio(a, motor) {
  const f = Number(a.freq) || 3, dv = motor === 1 ? '' : a.divisao;
  if (dv === 'junto') { const L = a.objetivo === 'forca' || f === 2 ? ['A', 'B'] : ['A', 'B', 'C']; return a.variar === 'varia' && f >= 3 ? ['A', 'B'].concat(L) : L; }
  if (dv === 'separado' && f === 2 && !((a.limites || []).indexOf('ombro') >= 0 && !dorForte(a))) return ['AS', 'BI'];      // com queixa no ombro, o ombro precisa de 2 dias na semana
  const separa = f >= 4 || (f === 3 && (dv === 'separado' || (!dv && a.perna === 'dia'))), forca = a.objetivo === 'forca', gasto = a.objetivo === 'emagrecer' || a.objetivo === 'condic';
  if (!separa && motor !== 1 && a.variar === 'varia' && f === 3) return ['A', 'B', 'A', 'B'].concat(forca ? [] : ['C']);
  return separa ? ['AP', 'AQ', 'BP', 'BJ'].concat(f >= 4 && (gasto || (f === 5 && !forca)) ? ['C'] : []) : f === 2 || forca ? ['A', 'B'] : ['A', 'B', 'C'];
}
/* Série montada antes da regra: superior em dois treinos seguidos, ou blocos inteiros em dias seguidos */
const ordemErrada = (p, a) => rodizio(a, p.motor || 1)[1] === 'AQ' && !p.sessoes.some(s => s.rot === ROTULOS.AQ);
/* Depois de refazer, o próximo treino do aluno não pode repetir a parte do corpo que ele acabou de treinar */
function seguirDe(p, ultimo, pos) {
  const n = p.sessoes.length, u = ultimo || {}, alvo = u.rot === 'Empurrada' ? 1 : u.rot === 'Puxada' ? 3 : u.bloco === 'A' ? 2 : 0;
  p.sessoes = p.sessoes.map((_, i) => p.sessoes[(((i + alvo - pos) % n) + n) % n]);
}
/* Troca só o metabólico (ou a sessão C) que pede aparelho que a academia não tem, ou o swing. O que a direção escolheu à mão fica. */
function ajustarMetabolicos(p, a, id) {
  const c = contexto(a, p.nivel, 0, p.motor || 1), k = semente_(id), usa = L => L.every(x => podeUsar(x, c)); let mudou = false;
  p.sessoes.forEach((s, i) => {
    if (s.bloco === 'C' && !usa(s.princ.map(l => l.ex))) { p.sessoes[i] = montarC(modeloC(c, k + i), c, k + i); mudou = true; return; }
    if (s.metab.manual || usa(s.metab.itens.map(x => x[0]))) return;
    const L = finaisDe(c).filter(f => s.bloco !== 'C' || f.tipo !== s.metodo), F = L.length ? L : finaisDe(c); s.metab = montarFinal(F[(k + i) % F.length], c); mudou = true;
  });
  return mudou;
}
/* Treino atual revisto com a resposta do aluno (aparelhos, descanso e duração). A mesma conta serve para mostrar à direção e para aplicar.
   Mantém a série, a ordem e a posição de cada treino, para o aluno não perder o que já fez, e mantém o que a direção trocou à mão. */
function planoRevisado(plano, a, s, ultimo) {
  const copia = x => JSON.parse(JSON.stringify(x)), gera = o => gerarSerie({ id: s.aluno, anam: Object.assign({}, a, o), nivel: Number(s.nivel), num: Number(s.num), giro: Number(s.giro), volume: Number(s.volume), motor: plano.motor || 1, desvio: plano.desvio, longe: plano.longe });
  const forca = p => JSON.stringify(p.sessoes.filter(x => x.bloco !== 'C').map(x => [x.princ, x.min])), novo = gera({}), n = plano.sessoes.length;
  const deslocado = v => { if (v.sessoes.length !== n) return -1; for (let r = 0; r < n; r++) if (plano.sessoes.every((x, i) => { const y = v.sessoes[(i + r) % n]; return x.bloco === 'C' ? y.bloco === 'C' : x.cod === y.cod; })) return r; return -1; };
  // como a série foi montada: com as preferências de antes da resposta
  const antes = (a.revisar && a.revisar.antes ? [a.revisar.antes] : ANAM.gosto.map(g => ({ gosto: g[0], espera: '' }))).map(o => { const v = gera(o), r = deslocado(v); return { v, r, dif: r < 0 ? 1e6 : plano.sessoes.reduce((t, x, i) => t + x.princ.filter((l, k) => JSON.stringify(l) !== JSON.stringify(v.sessoes[(i + r) % n].princ[k])).length, 0) }; }).sort((x, y) => x.dif - y.dif)[0];
  let p = copia(plano);
  if (forca(antes.v) !== forca(novo)) {
    p = copia(novo);
    if (antes.r >= 0 && p.sessoes.length === n) {
      p.sessoes = p.sessoes.map((_, i) => novo.sessoes[(i + antes.r) % n]).map(copia);
      p.sessoes.forEach((x, i) => {
        const eu = plano.sessoes[i], era = antes.v.sessoes[(i + antes.r) % n]; if (x.bloco === 'C' && eu.bloco === 'C') { p.sessoes[i] = copia(eu); return; }
        x.metab = copia(eu.metab);
        if (era.princ.length === eu.princ.length) era.princ.forEach((l, k) => { const meu = eu.princ[k].ex; if (l.ex === meu) return; const q = x.princ.find(z => z.ex === l.ex); if (q && !x.princ.some(z => z.ex === meu)) q.ex = meu; });
      });
    } else if (ultimo) seguirDe(p, plano.sessoes[Number(ultimo.sessao)], Number(ultimo.sessao) + 1);
  }
  ajustarMetabolicos(p, a, s.aluno); return p;
}
/* O que muda, treino por treino, para a direção revisar antes */
function ajusteSugerido(plano, a, s, ultimo) {
  const p = planoRevisado(plano, a, s, ultimo), nome = e => EX[e].nome, met = x => x.bloco === 'C' ? x.princ.map(l => nome(l.ex)).join(', ') : x.metab.itens.map(y => nome(y[0])).join(', ');
  const pausa = x => { const L = [].concat(...x.princ.map(l => (String(l.d).match(/\d+/g) || []).map(Number))).filter(v => v >= 30); return L.length ? [Math.min(...L), Math.max(...L)].filter((v, i, q) => q.indexOf(v) === i).join(' a ') + ' s' : ''; };
  return plano.sessoes.map((x, i) => {
    const y = p.sessoes[i] || x, ex = z => z.princ.map(l => l.ex), forca = x.bloco !== 'C' && JSON.stringify(x.princ) !== JSON.stringify(y.princ), m = JSON.stringify([x.metab, x.bloco === 'C' && x.princ]) !== JSON.stringify([y.metab, y.bloco === 'C' && y.princ]);
    return forca || m ? { nome: x.rot || x.nome, de: m ? met(x) : '', para: m ? met(y) : '', forca: forca ? { min: [x.min, y.min], pausa: [pausa(x), pausa(y)], metodo: [x.metodo, y.metodo], sai: ex(x).filter(e => ex(y).indexOf(e) < 0).map(nome), entra: ex(y).filter(e => ex(x).indexOf(e) < 0).map(nome) } : null } : null;
  }).filter(Boolean);
}
/* Quanto dois planos têm em comum, de 0 a 1, contando os exercícios da parte principal */
const exerciciosDe = p => [...new Set([].concat(...(p.sessoes || []).filter(s => s.bloco !== 'C').map(s => s.princ.map(l => l.ex))))];
function emComum(p, q) { const a = exerciciosDe(p), b = exerciciosDe(q); return a.length && b.length ? a.filter(e => b.indexOf(e) >= 0).length / Math.max(a.length, b.length) : 0; }
/* Também compara treino com treino: a semana pode ser diferente e um dia sair igual ao de outra pessoa */
function treinoIgual(p, q) {
  const f = x => (x.sessoes || []).filter(s => s.bloco !== 'C').map(s => s.princ.map(l => l.ex)), B = f(q); let m = 0;
  f(p).forEach(a => B.forEach(b => { m = Math.max(m, a.filter(e => b.indexOf(e) >= 0).length / Math.max(a.length, b.length, 1)); })); return m;
}
/* Entre até 24 montagens possíveis para a mesma pessoa, fica com a que menos repete o treino dos outros alunos e a série anterior dela (Pedro, 30/12/2026: dois alunos não podem ter treino igual).
   Se as 12 primeiras ainda forem parecidas demais, as outras deixam por último os exercícios de quem ficou mais parecido. */
function gerarUnica(x, outros, antes) {
  const todos = outros.concat(antes || []); let m = null, longe;
  for (let d = 0; d < 24 && !(m && m.pior < .4); d++) {
    if (d >= 12 && m.igual) longe = exerciciosDe(m.igual);
    const p = gerarSerie({ ...x, desvio: d, longe }), r = todos.reduce((t, o) => { const v = (emComum(p, o) + treinoIgual(p, o)) / 2; return v > t.v ? { v, o } : t; }, { v: 0, o: null }), pior = r.v + (antes && antes.metodo === p.metodo ? .3 : 0);
    if (!m || pior < m.pior) m = { p, pior, igual: r.o };
  }
  return m.p;
}
/* Conferência automática: o plano combina com as respostas e é diferente do treino dos outros? Vale para a série sugerida e para a atual, mesmo depois de trocas à mão.
   outros: [{ nome, plano }] */
const LIMITE_IGUAL = .8;
function conferirPlano(p, a, outros) {
  const L = [], c = contexto(a, p.nivel, 0, 3, p.num), nm = id => EX[id].nome, junta = o => [...new Set(o)].map(nm).join(', '), S = p.sessoes || [], ids = [].concat(...S.map(s => s.princ.map(l => l.ex).concat(s.metab.itens.map(x => x[0])))).filter(id => EX[id]), acha = f => ids.filter(f);
  outros.map(o => ({ o, v: emComum(p, o.plano) })).filter(x => x.v >= LIMITE_IGUAL).sort((x, y) => y.v - x.v).slice(0, 2).forEach(x => L.push({ n: 'alto', t: (x.v > .99 ? 'Mesmos exercícios do treino de ' : 'Quase igual ao treino de ') + x.o.nome + ': ' + Math.round(x.v * 100) + '% dos exercícios em comum' }));
  if (!L.length) { const o = outros.find(x => treinoIgual(p, x.plano) > .85); if (o) L.push({ n: 'alto', t: 'Um dos treinos é quase igual a um treino de ' + o.nome }); }
  if (c.idoso && !(p.motor > 1)) L.push({ n: 'alto', t: a.idade + ' anos e ainda sem condicionamento: este treino foi montado antes de o app considerar isso' });
  const por = (f, n, t) => { const q = acha(f); if (q.length) L.push({ n, t: t + ': ' + junta(q) }); };
  if (c.semImpacto || c.poucoImpacto) por(id => (c.semImpacto ? IDADE_60.fora : IMPACTO_ALTO).test(id), 'alto', a.impacto && a.impacto !== 'sim' ? 'Impacto, e a pessoa prefere evitar' : 'Impacto para ' + a.idade + ' anos, ainda sem condicionamento');
  c.limites.forEach(r => por(id => EX[id].evita.indexOf(r) >= 0, 'alto', 'Não combina com a queixa em ' + rotulo('limites', r).toLowerCase()));
  por(id => c.evitar.some(x => EVITAR[x] && EVITAR[x].test(id)) || c.evitaTxt.some(x => x.test(id)), 'medio', 'A pessoa pediu para evitar');
  if (a.cardio) por(id => PEDE[id] && !PEDE[id].some(x => a.cardio.indexOf(x) >= 0), 'medio', 'A academia não tem o aparelho');
  if (a.freq && Number(a.freq) !== Number(p.freq)) L.push({ n: 'medio', t: 'Montado para ' + p.freq + 'x por semana, mas a pessoa treina ' + a.freq + 'x' });
  const sep = S.some(s => /^(Superior|Inferior)/.test(s.rot || '')); if (a.divisao === 'junto' && sep) L.push({ n: 'medio', t: 'Prefere superior e inferior juntos, e este treino separa' });
  if (a.divisao === 'separado' && !sep && c.limites.indexOf('ombro') < 0) L.push({ n: 'medio', t: 'Prefere superior e inferior em dias separados, e este treino junta' });
  const mais = S.filter(s => s.bloco !== 'C' && s.min > Number(a.minutos) + 10); if (mais.length) L.push({ n: 'medio', t: 'Passa do tempo que a pessoa tem: cerca de ' + Math.max(...mais.map(s => s.min)) + ' min para ' + a.minutos });
  return L;
}
/* Resposta por resposta: o que a pessoa disse e o que isso mudou nesta série (Pedro, 30/12/2026). Lista de [resposta, efeito]; a direção vê na ficha */
function porQue(a, c, rod, sess, met) {
  const L = [], sem = v => (v || []).filter(x => x !== 'nenhuma'), nomes = (k, X) => X.map(v => rotulo(k, v).toLowerCase()).join(', '), p = (r, e) => L.push([r, e]), f = Number(a.freq) || 3, sep = rod[0] === 'AS' || rod[0] === 'AP', forca = a.objetivo === 'forca';
  if (a.idade) p(a.idade + ' anos', c.idoso ? 'Equilíbrio em todo treino, sentar e levantar, carregar peso, no máximo ' + (c.muitoIdoso && !c.nivel ? 2 : 3) + ' séries nos exercícios base, sem impacto' + (c.nivel ? '' : ', de preferência em máquinas') + '. Motivo: ' + (!c.nivel ? 'ainda sem condicionamento' : a.carga === 'leve' ? 'treina com carga leve' : 'volta de pausa, lesão ou dor') + ', não só a idade' : c.forte60 ? 'Condicionamento em dia: treino do nível ' + NIVEIS[c.nivel].toLowerCase() + ', sem limite por idade' + (c.equil ? '. Só entra um exercício de equilíbrio na ativação' : '') : a.idade < 18 ? 'Séries simples e metabólico leve; precisa do responsável' : 'Sem restrição por idade; o nível e as outras respostas decidem');
  if (a.objetivo) p(rotulo('objetivo', a.objetivo), forca ? 'Mais séries por músculo na semana, sem dia só de cardio' : c.gasto ? 'Métodos mais densos e mais minutos de cardio no final' : a.objetivo === 'emagrecer' || a.objetivo === 'condic' ? 'Métodos mais densos, dentro do tempo que a pessoa tem' : c.volta ? 'Primeira série com menos volume, métodos simples e sem impacto' : 'Força para o corpo todo, com volume moderado' + (rod.indexOf('C') >= 0 ? ' e um dia de cardio' : ''));
  if (a.nivel != null && a.tempo) p(rotulo('nivel', a.nivel) + ', ' + rotulo('tempo', a.tempo).toLowerCase(), 'Montado no nível ' + NIVEIS[c.nivel].toLowerCase() + ', com o método ' + METODOS[met].nome.toLowerCase());
  if (a.carga) p('Hoje treina com: ' + rotulo('carga', a.carga).toLowerCase(), a.carga === 'leve' ? c.nivel ? c.primeira ? 'Primeira série com métodos controlados, para subir a carga aos poucos' : 'Carga sobe aos poucos' : 'Começa com carga leve e técnica' : a.carga === 'pesada' ? c.nivel ? 'Exercícios base pesados liberados' : 'Mesmo assim começa como iniciante, pela pausa, pelo tempo de treino ou pela saúde' : a.carga === 'media' ? 'Carga conforme o nível' : 'Primeira semana para achar as cargas');
  if (a.impacto) p('Saltos e corrida: ' + rotulo('impacto', a.impacto).toLowerCase(), c.semImpacto ? 'Sem corrida, corda, saltos e burpee' : c.poucoImpacto ? 'Sem saltos e burpee; corrida pode entrar' : c.manso ? 'Sem saltos nesta série, por segurança' : 'Podem entrar, conforme o nível');
  p(rotulo('local', a.local || 'completa'), a.local === 'pequena' ? 'Só halteres, peso do corpo e o que a pessoa disse que tem' : 'Pode usar barras, halteres, máquinas e polias');
  if (a.cardio) p('Tem ' + (sem(a.cardio).length ? nomes('cardio', sem(a.cardio)) : 'nenhum aparelho de cardio'), 'Metabólico só com o que a academia tem');
  if (a.pesos) p(sem(a.pesos).length ? 'Tem ' + nomes('pesos', sem(a.pesos)) : 'Só halteres', a.pesos.indexOf('barra') >= 0 ? 'Pode usar exercícios com barra' : 'Nenhum exercício com barra');
  p(f + ' vezes por semana', rod.length + ' treinos diferentes em rodízio, ' + (sep ? 'superior e inferior alternados' : 'superior e inferior no mesmo treino') + (a.divisao === 'junto' || a.divisao === 'separado' ? ', como a pessoa prefere' : ''));
  if (a.divisao === 'separado' && !sep) p('Prefere dias separados', 'Ficou junto por causa do ombro, que precisa de dois estímulos na semana');
  p(rotulo('minutos', a.minutos || '60'), 'Treinos de força de cerca de ' + (L2 => Math.min(...L2) === Math.max(...L2) ? L2[0] : Math.min(...L2) + ' a ' + Math.max(...L2))(sess.filter(s => s.bloco !== 'C').map(s => s.min)) + ' min');
  if (a.gosto && a.gosto !== 'medio') p(rotulo('gosto', a.gosto), a.gosto === 'curto' ? 'Sessão um degrau mais curta e mais densa' : c.gostaMuito ? 'Um exercício a mais, quando cabe no tempo' : 'Não aumentou o treino: ' + (c.idoso || c.suave ? 'a segurança pesa mais' : 'o tempo disponível pesa mais'));
  if (a.espera && a.espera !== 'tanto') p(rotulo('espera', a.espera), a.espera === 'direto' ? 'Mais exercícios em sequência, com menos tempo parado' : c.breve ? 'Pausas curtas mesmo assim, porque o tempo é pouco' : 'Sem duplas nem circuitos' + (c.longo ? ' e com pausas longas' : ''));
  if (c.focos.length) p('Quer mais ' + nomes('foco', c.focos), 'Exercício a mais e meta maior de séries para essa região');
  if (c.menos.length) p('Quer treinar menos ' + nomes('menos', c.menos), 'Só o que já vem nos exercícios base');
  if (sem(a.estilo).length) p('Gosta de ' + nomes('estilo', sem(a.estilo)), 'Preferência por esse material nos exercícios');
  if (a.variar && a.variar !== 'tanto') p(rotulo('variar', a.variar), a.variar === 'varia' ? 'Exercícios e métodos diferentes ao longo da semana' : 'Métodos simples, em que dá para comparar a carga');
  if (c.evitar.length || a.evitarTxt) p('Pediu para evitar ' + [nomes('evitar', c.evitar), a.evitarTxt && '"' + a.evitarTxt + '"'].filter(Boolean).join(' e '), a.evitarTxt && !(c.evitaTxt || []).length ? 'O que foi escrito o app não reconheceu: confira você' : 'Fora do treino');
  if (c.limites.length) p('Dor ou limitação: ' + nomes('limites', c.limites), (c.dorTipo === 'forte' ? 'Dor forte: treino leve, sem preventivos, e aviso para você' : 'Saem os exercícios que sobrecarregam a região e entram preventivos') + (c.dorLeve ? '. Carga leve e métodos controlados' : ''));
  const sd = (a.saude || []).filter(x => x !== 'outra'); if (sd.length) p(nomes('saude', sd).replace(/^./, x => x.toUpperCase()), 'Séries simples, metabólico leve e só libera depois da sua conferência'); if ((a.saude || []).indexOf('outra') >= 0) p('Outra condição de saúde ou remédio', 'O app não decide sozinho: leia o que a pessoa escreveu');
  const ob1 = c.estiloAuto ? c.idoso ? 'Primeira série com mais máquinas e polias' : 'Primeira série com máquinas, polias e halteres, sem barra nos exercícios base' : 'O material que a pessoa disse preferir pesou mais';
  const ob = { tempo: c.breve ? 'Pausas curtas' : 'A pessoa prefere descansar com calma, então as pausas ficaram normais', inseguranca: ob1, aparelhos: ob1, animo: 'Não muda exercícios: chame se passar 5 dias sem treinar', machuquei: 'Primeira série com métodos controlados e sem impacto', repetitivo: a.espera === 'calma' ? 'Exercícios trocam a cada série' : 'Mais combinações de exercícios em sequência' };
  sem(a.objecoes).forEach(o => p(rotulo('objecoes', o), ob[o])); return L;
}
/* Ajuste de tempo do treino atual, pedido pela direção (Pedro, 30/12/2026): nenhum exercício sai nem entra.
   1) duplas de aparelhos longe um do outro viram exercícios separados; 2) a pausa encurta aos poucos; 3) só se ainda faltar, saem séries, primeiro dos complementares.
   Pausas mínimas: 60 s nos exercícios grandes (90 s quando a carga é bem pesada) e 45 s nos demais. Base: Singer e col., Front Sports Act Living 2024 (vantagem pequena das pausas acima de 60 s para massa muscular). Iversen e col., Sports Med 2021, sugerem 1 a 2 min para iniciantes e 2 min ou mais para treinados: por isso a pausa só encurta até caber no tempo, não além. */
const ehDupla = g => /[ABC]$/.test(g), numG = g => parseInt(g, 10), GRANDES = ['agach', 'terra', 'hip', 'supino', 'remada', 'vert', 'uni'];
const parteFixa = s => s.fixa != null ? s.fixa : s.min - duracao(s.princ);      // aquecimento, metabólico e volta à calma; fica guardada no primeiro ajuste
/* Como duracao, mas no circuito a pausa conta só no fim da volta */
function duracaoReal(P) {
  const volta = l => /fim da volta/.test(l.d); return P.reduce((t, l, i) => { const nx = P[i + 1], junto = nx && (volta(l) ? volta(nx) : ehDupla(l.g) && ehDupla(nx.g) && numG(nx.g) === numG(l.g)); return t + l.s * ((/cada/.test(l.r) ? 60 : 40) + (junto ? 10 : parseInt(l.d, 10) || 60)); }, 0) / 60;
}
/* Duplas e trisets que dá para separar. O par força e potência (contraste) fica junto, porque é o próprio método */
function duplasDe(s) {
  const o = {}; if (s.bloco === 'C') return []; s.princ.forEach(l => { if (ehDupla(l.g)) (o[numG(l.g)] = o[numG(l.g)] || []).push(l); });
  return Object.keys(o).map(n => ({ n: Number(n), ex: o[n].map(l => l.ex), contraste: o[n].some(l => /antes/.test(l.d)) })).filter(x => x.ex.length > 1 && !x.contraste);
}
function separarDuplas(s, quais) {
  let soma = 0, fez = false; const P = s.princ, n0 = P.map(l => numG(l.g)), sai = n => quais.indexOf(n) >= 0;
  P.forEach((l, i) => { const n = n0[i], g = l.g; if (sai(n) && ehDupla(g)) { if (i && n0[i - 1] === n) soma++; l.g = String(n + soma); l.d = l.d.replace(/ ao fim.*/, ''); fez = true; } else l.g = (n + soma) + (ehDupla(g) ? g.slice(-1) : ''); });
  if (!fez) return;
  if (/^(Biset|Duplas alternadas|Triset)/.test(s.metodo)) { if (!duplasDe(s).length) { s.metodo = 'Um exercício por vez'; s.como = 'Termine todas as séries de um exercício, com a pausa indicada, e só então vá para o próximo.'; } else s.como = s.como.replace(/ Exercício só com número.*/, '') + ' Exercício só com número, sem letra, é feito sozinho.'; }
  else if (!duplasDe(s).length) s.como = s.como.replace(/ ?Nos complementares com o mesmo número \(A e B\).*?final\./, '');
}
/* d = { meta, real, sessao, separar: { '0': [3] }, so }. so = mexe apenas no treino `sessao`. real = minutos que a pessoa levou no treino `sessao`, já com as duplas separadas. O tempo que passou da conta (andar, esperar aparelho) é repartido por série e vale para os outros treinos. */
function planoNoTempo(plano, d) {
  const p = JSON.parse(JSON.stringify(plano)), sep = d.separar || {}, meta = Number(d.meta), nS = s => s.princ.reduce((t, l) => t + l.s, 0), fixas = p.sessoes.map(parteFixa);
  p.sessoes.forEach((s, i) => { if (s.bloco !== 'C' && (!d.so || i === Number(d.sessao)) && (sep[i] || []).length) separarDuplas(s, sep[i].map(Number)); });
  const m = p.sessoes[Number(d.sessao)]; let folga = Number(p.folga) || 0;      // minutos a mais por série
  if (Number(d.real) && m && m.bloco !== 'C') folga = Math.max(0, (Number(d.real) - fixas[Number(d.sessao)] - duracaoReal(m.princ)) / nS(m));
  p.sessoes.forEach((s, i) => {
    if (s.bloco === 'C' || (d.so && i !== Number(d.sessao))) return; const fixa = fixas[i], total = () => fixa + duracaoReal(s.princ) + folga * nS(s), P = s.princ, num = l => (String(l.d).match(/\d+/g) || []).map(Number), grande = l => GRANDES.indexOf(EX[l.ex].g) >= 0;
    const piso = l => { const r = String(l.r).match(/\d+/g) || []; return grande(l) ? (r.length && Math.min(...r.map(Number)) <= 5 && !/\+/.test(l.r) || /\+ 2/.test(l.r) ? 90 : 60) : 45; };
    const passa = () => total() > meta + .5;
    if (passa()) P.forEach(l => { if (/ a \d+ s/.test(l.d)) l.d = l.d.replace(/(\d+) a \d+ s/, '$1 s'); });                      // "60 a 90 s" vira "60 s"
    for (let volta = 0; volta < 8 && passa(); volta++) { let fez = false; for (let k = P.length - 1; k >= 0 && passa(); k--) {   // 15 s por vez, começando pelo fim do treino
      const l = P[k], v = num(l)[0]; if (!v || /antes/.test(l.d) || P.some(x => x !== l && ehDupla(l.g) && ehDupla(x.g) && numG(x.g) === numG(l.g) && /antes/.test(x.d))) continue;
      const jun = /fim da volta/.test(l.d) ? P : ehDupla(l.g) ? P.filter(x => ehDupla(x.g) && numG(x.g) === numG(l.g)) : [l], min = Math.max(...jun.map(piso)); if (v <= min) continue;
      const q = Math.max(min, v - 15); jun.forEach(x => { x.d = x.d.replace(/^\d+/, q); }); fez = true; } if (!fez) break; }
    const tira = (serve, min) => { for (let volta = 0; volta < 4 && passa(); volta++) { let fez = false; for (let k = P.length - 1; k >= 0 && passa(); k--) {
      const l = P[k], jun = /fim da volta/.test(l.d) ? P : ehDupla(l.g) ? P.filter(x => ehDupla(x.g) && numG(x.g) === numG(l.g)) : [l]; if (jun[jun.length - 1] !== l || !jun.every(serve) || jun.some(x => x.s <= min || /,/.test(x.r) || /antes/.test(x.d))) continue;
      jun.forEach(x => { x.s--; }); fez = true; } if (!fez) break; } };
    tira(l => !grande(l), 2); tira(() => true, 3); tira(() => true, 2);
    s.fixa = fixa; s.min = Math.round(total());
  });
  p.folga = folga; return p;
}
/* O que muda, linha por linha, para a direção conferir antes. antes = tempo do treino hoje, já contando a folga */
function mudancasTempo(plano, d) {
  const p = planoNoTempo(plano, d), t = l => `${l.s}×${l.r}, descanso ${l.d}`;
  return p.sessoes.map((s, i) => { const v = plano.sessoes[i]; return s.bloco === 'C' || (d.so && i !== Number(d.sessao)) ? null : { i, nome: s.nome, antes: v.min, min: s.min, passa: s.min > Number(d.meta) + 2, linhas: s.princ.map((l, k) => { const o = v.princ[k]; return t(o) === t(l) && ehDupla(o.g) === ehDupla(l.g) ? null : { ex: l.ex, sep: ehDupla(o.g) && !ehDupla(l.g), s: [o.s, l.s], d: [o.d, l.d] }; }).filter(Boolean) }; }).filter(Boolean);
}
function gerarSerie(x) {
  const a = x.anam, motor = x.motor || 3, v1 = motor === 1, c = contexto(a, x.nivel, x.volume, motor, x.num, x.desvio, x.longe);
  const curto = c.breve || a.gosto === 'curto' || dinamico(a);
  const gasto = a.objetivo === 'emagrecer' || a.objetivo === 'condic', seed = semente_(x.id) + (v1 ? 0 : (x.desvio || 0) * 7), k = x.giro || 0;
  const todos = curto ? (v1 ? ORDEM_CURTO : ORDEM_CURTO2)[c.nivel] : (v1 ? ORDEM_METODOS : ORDEM_METODOS2)[c.nivel][gasto ? 'gasto' : 'padrao'];   // ondas e cluster pedem descanso longo: só com 1 hora ou mais
  let ordem = c.idoso ? IDADE_60.metodos[c.nivel].concat(curto && !c.nivel ? ['PAR'] : []) : todos; const so = f => { const q = ordem.filter(f); if (q.length > 1) ordem = q; };
  if (!v1) {
    if (c.longo || c.calmo) so(m => ['PAR', 'CIR', 'BIS', 'TRI', 'CI2'].indexOf(m) < 0);      // quem descansa com calma não recebe duplas, trisets nem circuitos
    if (a.variar === 'igual') so(m => ['PAR', 'CIR', 'BIS', 'TRI', 'CI2', 'MEI', 'RPC', 'DRP', 'CLU', 'OND', 'CTR'].indexOf(m) < 0);      // quer ver a carga subir: métodos fáceis de comparar de um treino para o outro
    if (c.manso) ordem = c.idoso ? ordem.filter(m => m !== 'VEL') : MANSOS[c.nivel];
  }
  const ini = v1 ? 0 : c.idoso ? seed % 2 : c.nivel ? seed % ordem.length : seed % 3;      // antes, todo aluno do mesmo nível começava pelo mesmo método
  const met = c.suave ? 'BAS' : ordem[(ini + k) % ordem.length], met2 = c.varia && !c.suave ? ordem[(ini + k + 1 + Math.floor(ordem.length / 2)) % ordem.length] : met;
  // Primeira série de iniciante ou de quem tem insegurança: máquinas primeiro
  const maquinas = c.local === 'completa' && (c.nivel === 0 || (a.objecoes || []).some(o => o === 'inseguranca' || o === 'aparelhos'));
  if (!v1 && !c.estilo.length && c.local === 'completa' && c.primeira && c.seguro) { c.estilo = ['maquina', 'polia']; c.estiloAuto = true; }      // insegurança: só a primeira série puxa para máquinas e polias
  const sel = (b, d) => { if (motor > 2) return SELECOES[b][(seed + k * 7 + d) % SELECOES[b].length]; if (!v1) return SELECOES[b][(seed + k * 5 + d) % 12]; const L = SELECOES[b].slice(0, 8); return L[((maquinas ? 1 : seed) + k * 3 + d) % L.length]   /* passo 3 em 8: não repete seleção em meses seguidos */; };
  const modC = d => modeloC(c, seed + k * 5 + d);
  const f = Number(a.freq) || 3, rod = rodizio(a);
  // meta por sessão = meta da semana dividida pelas vezes que o bloco aparece nela
  const ms = metasSemana(a, c.nivel, c.suave), vezes = f * rod.filter(b => b === rod[0]).length / rod.length;
  const porSessao = L => L.reduce((o, m) => { o[m] = Math.min(9, Math.ceil(ms[m] / vezes)); return o; }, {});
  c.vezes = vezes; c.metas = { A: porSessao(['peito', 'ombros', 'triceps', 'gluteos', 'posterior']), B: porSessao(['costas', 'quadriceps', 'biceps', 'gluteos']), AP: porSessao(['peito', 'ombros', 'triceps']), BP: porSessao(['costas', 'biceps']), AQ: porSessao(['posterior', 'gluteos']), BJ: porSessao(['quadriceps', 'gluteos']), AS: porSessao(['peito', 'costas', 'ombros', 'biceps', 'triceps']), BI: porSessao(['quadriceps', 'posterior', 'gluteos']) };
  const visto = {}, sess = rod.map((b, i) => {
    const d = (visto[b] = visto[b] == null ? 0 : visto[b] + 4), pos = { AQ: 4, BJ: 6, BI: 5 }[b] || { A: 0, B: 2 }[b[0]];
    if (b === 'C') return montarC(modC(d), c, seed + k + d);
    const t = montarForca(b, sel(b, d), i % 4 > 1 ? met2 : met, c, seed + k * 3 + d + pos); if (!v1) c.semana = c.semana.concat(t.princ.map(l => l.ex)); return t;
  });
  aplicarTeto(sess, f, a, c.nivel); sess.forEach(s => { delete s.base_; delete s.extra_; });
  return { num: x.num, nivel: c.nivel, metodo: met, metodoNome: METODOS[met].nome + (met2 !== met && rod.filter(b => b !== 'C').length > 2 ? ' e ' + METODOS[met2].nome.toLowerCase() : ''), como: METODOS[met].como, freq: f, sessoes: sess, ...(v1 ? {} : { motor, desvio: x.desvio || 0, ...(x.longe ? { longe: x.longe } : {}), porque: porQue(a, c, rod, sess, met) }) };
}
/* Lista completa do banco (para a direção consultar) */
function listarBanco(filtro) {
  const L = [], f = filtro || {};
  [0, 1, 2].forEach(n => {
    if (f.nivel != null && f.nivel !== '' && Number(f.nivel) !== n) return;
    ['A', 'B', 'AP', 'AQ', 'BP', 'BJ', 'AS', 'BI'].forEach(b => { if (!f.bloco || f.bloco === b[0]) SELECOES[b].forEach(s => Object.keys(METODOS).forEach(m => { if (METODOS[m].niv.indexOf(n) >= 0) L.push({ cod: s.id + '-' + NIV_COD[n] + '-' + m, bloco: b[0], nivel: n, nome: s.nome + (b[1] ? ' · ' + ROTULOS[b].toLowerCase() : ''), metodo: METODOS[m].nome }); })); });
    if (!f.bloco || f.bloco === 'C') MODELOS_C.forEach(m => { if (m.niv <= n) L.push({ cod: m.id + '-' + NIV_COD[n], bloco: 'C', nivel: n, nome: m.nome, metodo: m.tipo }); });
  });
  return L;
}
function abrirDoBanco(cod) {
  const [s, nv, m] = cod.split('-'), c = { nivel: NIV_COD.indexOf(nv), local: 'completa', limites: [], minutos: '60', suave: false, foco: 'geral', cardio: ANAM.cardio.map(x => x[0]), manual: true, motor: 3, longe: [], desvio: 0, focos: [], menos: [], estilo: [], evitar: [], semana: [], pesos: ANAM.pesos.map(x => x[0]) };
  if (s[0] === 'C') return montarC(MODELOS_C.find(x => x.id === s), c, Number(s.slice(1)));
  const t = s.replace(/\d+/, '');
  const r = montarForca(t, SELECOES[t].find(x => x.id === s), m, c, Number(s.slice(t.length)) + (METODOS[m] ? Object.keys(METODOS).indexOf(m) : 0));
  delete r.base_; delete r.extra_; return r;
}

/* ---------- Planos e Pix ----------
   O código é o Pix estático do Banco Central (copia e cola e QR Code), já com o valor. O dinheiro cai direto na conta da chave;
   o app não recebe nem confere pagamento: a direção confirma depois de ver no extrato. */
const PLANOS = { mensal: ['Mensal', 1], trimestral: ['Trimestral', 3], semestral: ['Semestral', 6] };
const CONF_PIX = { pixtipo: '', pixchave: '', pixnome: 'Pedro Muniz', pixcidade: 'Vitoria', precomensal: '59.90', precotrimestral: '149.90', precosemestral: '239.90' };
const cpfOk = c => { if (!/^\d{11}$/.test(c) || /^(\d)\1+$/.test(c)) return false; const d = n => { let t = 0; for (let i = 0; i < n; i++) t += c[i] * (n + 1 - i); return t * 10 % 11 % 10; }; return d(9) === +c[9] && d(10) === +c[10]; };
function chavePix(tipo, v) {              // devolve a chave no formato oficial, ou '' se não for válida
  v = String(v || '').trim(); const n = v.replace(/\D/g, '');
  if (tipo === 'cpf') return cpfOk(n) ? n : ''; if (tipo === 'cnpj') return n.length === 14 ? n : '';
  if (tipo === 'celular') { const t = n.replace(/^55(?=\d{11}$)/, ''); return /^[1-9]\d9\d{8}$/.test(t) ? '+55' + t : ''; }
  if (tipo === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && v.length <= 77 ? v.toLowerCase() : '';
  if (tipo === 'aleatoria') return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v) ? v.toLowerCase() : ''; return '';
}
const semAcento = (t, n) => String(t || '').normalize('NFD').replace(/[^A-Za-z0-9 ]/g, '').replace(/\s+/g, ' ').trim().slice(0, n).trim();
function pixCodigo(x) {
  const c = (id, v) => id + String(v.length).padStart(2, '0') + v;
  const b = c('00', '01') + c('26', c('00', 'br.gov.bcb.pix') + c('01', x.chave)) + c('52', '0000') + c('53', '986') + c('54', Number(x.valor).toFixed(2)) + c('58', 'BR') + c('59', semAcento(x.nome, 25)) + c('60', semAcento(x.cidade, 15)) + c('62', c('05', String(x.ref || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 25) || '***')) + '6304';
  let k = 0xFFFF; for (let i = 0; i < b.length; i++) { k ^= b.charCodeAt(i) << 8; for (let j = 0; j < 8; j++) k = k & 0x8000 ? (k << 1 ^ 0x1021) & 0xFFFF : k << 1 & 0xFFFF; }
  return b + k.toString(16).toUpperCase().padStart(4, '0');
}
function somaMeses(iso, n) { const [a, m, d] = iso.split('-').map(Number), t = new Date(Date.UTC(a, m - 1 + n, 1)), u = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate(); t.setUTCDate(Math.min(d, u)); return t.toISOString().slice(0, 10); }

/* ---------- Regras de acesso e fluxo ----------
   io: { ler(aba), inserir(aba, obj), mudar(aba, id, patch), apagar(aba, campo, valor), hoje(), agora(), ms(), id(), assinar(txt), hash(txt), trava(fn), tentativas(chave), erroTentativa(chave), zerarTentativas(chave), pinDirecaoHash() } */
function criarNucleo(io) {
  const erro = t => { throw new Error(t); };
  const digitos = t => String(t || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
  const txt = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
  const J = s => { try { return JSON.parse(s || '{}'); } catch (e) { return {}; } };
  const lista = (v, campo) => (Array.isArray(v) ? v : []).filter(x => ANAM[campo].some(o => o[0] === x));
  const opc = (v, campo, pad) => ANAM[campo].some(o => o[0] === v) ? v : pad;
  const um = (v, campo) => ANAM[campo].some(o => o[0] === String(v)) ? String(v) : erro('Falta responder: ' + { objetivo: 'objetivo', nivel: 'nível', tempo: 'tempo de treino', local: 'onde treina', freq: 'vezes por semana', minutos: 'tempo por treino' }[campo] + '.');
  const dif = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);
  const conf = () => { const o = { renovacao: 'ok', boasvindas: BOAS_VINDAS, recebida: RECEBIDA, metames: String(REGRAS.META_MES), indicacoes: String(REGRAS.INDICACOES), ...CONF_PIX }; io.ler('Config').forEach(r => { o[r.id] = r.valor; }); return o; };

  const token = (tipo, id, chave) => { const b = tipo + '.' + id + '.' + (io.ms() + REGRAS.HORAS_SESSAO * 36e5); return b + '.' + io.assinar(b + '|' + chave); };
  const abrir = (t, tipo, chaveDe) => {
    const p = String(t || '').split('.'); if (p.length < 4 || p[0] !== tipo || Number(p[2]) < io.ms()) erro('SESSAO');
    const chave = chaveDe(p[1]); if (!chave || io.assinar(p.slice(0, 3).join('.') + '|' + chave) !== p.slice(3).join('.')) erro('SESSAO');
    return p[1];
  };
  const alunoPor = id => io.ler('Alunos').find(a => a.id === id);
  const doAluno = t => { const id = abrir(t, 'A', i => (alunoPor(i) || {}).pin); return alunoPor(id); };
  const direcao = t => { abrir(t, 'D', () => io.pinDirecaoHash()); };
  const series = id => io.ler('Series').filter(s => s.aluno === id);
  const ativa = id => series(id).filter(s => s.situacao === 'ativa').pop();
  const proposta = id => series(id).filter(s => s.situacao === 'proposta').pop();
  const treinosDe = id => io.ler('Treinos').filter(r => r.aluno === id);
  const pinOk = p => /^\d{4,6}$/.test(String(p)) || erro('O PIN precisa ter de 4 a 6 números.');

  /* Perguntas de 29/12/2026. Só entra o que veio respondido, para o app antigo continuar funcionando */
  const prefs = d => { const o = {}; ['divisao', 'variar', 'carga', 'impacto'].forEach(k => { if (opc(d[k], k, '')) o[k] = d[k]; }); ['menos', 'estilo', 'pesos', 'evitar'].forEach(k => { const L = lista(d[k], k); if (L.length) o[k] = L; }); if (Array.isArray(d.focos)) { o.focos = lista(d.focos, 'foco').filter(x => x !== 'geral').slice(0, 2); o.foco = o.focos[0] || 'geral'; } return o; };

  function progresso(s, treinos) {
    const L = treinos.filter(t => t.serie === s.id), ok = L.filter(t => t.completo === 'Sim').length, dias = dif(s.inicio, io.hoje());
    const meta = (Number(J(s.plano).freq) || 3) * REGRAS.SEMANAS_SERIE;
    return { feitos: ok, meta, dias, minDias: REGRAS.MIN_DIAS, pode: ok >= meta && dias >= REGRAS.MIN_DIAS, faltamDias: Math.max(0, REGRAS.MIN_DIAS - dias) };
  }
  // próxima sessão = a que vem depois da última feita nesta série
  function proxima(s, plano, treinos) { const L = treinos.filter(t => t.serie === s.id); return L.length ? (Number(L[L.length - 1].sessao) + 1) % plano.sessoes.length : 0; }
  function ultimasCargas(treinos) { const o = {}; treinos.forEach(t => { const c = J(t.cargas); Object.keys(c).forEach(k => { o[k] = c[k]; }); }); return o; }
  function evolucao(treinos) { const o = {}; treinos.forEach(t => { const c = J(t.cargas); Object.keys(c).forEach(k => { (o[k] = o[k] || { ini: c[k], max: 0, vezes: 0 }).fim = c[k]; o[k].max = Math.max(o[k].max, c[k]); o[k].vezes++; }); }); return o; }
  /* O recado já está salvo: se o aviso falhar, o recado continua valendo. Endereço que não existe mais sai da lista */
  function avisar(para) {
    try {
      const at = io.ler('Alunos').filter(a => a.situacao === 'ativo' && (para === '*' || a.id === para)).map(a => a.id), L = io.ler('Avisos').filter(x => at.indexOf(x.aluno) >= 0); if (!L.length) return 0;
      const r = io.enviarAvisos(L.map(x => x.endereco)), mortos = L.filter((x, i) => r[i] === 404 || r[i] === 410); if (mortos.length) io.trava(() => mortos.forEach(x => io.apagar('Avisos', 'id', x.id)));
      return new Set(L.filter((x, i) => r[i] >= 200 && r[i] < 300).map(x => x.aluno)).size;
    } catch (e) { return 0; }
  }
  const auto = (a, id, chave) => { const t = conf()[chave]; return t ? [{ id, data: a.criado, texto: comNome(t, a.nome), meu: true }] : []; }, boas = a => auto(a, 'bv', 'boasvindas');
  const recadosDe = (a) => io.ler('Recados').filter(r => r.para === '*' ? r.data >= a.criado : r.para === a.id).map(r => ({ id: r.id, data: r.data, texto: r.texto, meu: r.para !== '*' })).reverse().slice(0, 30).concat(boas(a));

  const gravarConf = (id, valor) => io.trava(() => { if (io.ler('Config').some(r => r.id === id)) io.mudar('Config', id, { valor }); else io.inserir('Config', { id, valor }); return true; });

  /* Check-ins do mês: só treino completo conta */
  function mesDe(treinos) {
    const m = io.hoje().slice(0, 7), n = {}, meta = Number(conf().metames); treinos.forEach(t => { if (t.completo === 'Sim') { const k = t.data.slice(0, 7); n[k] = (n[k] || 0) + 1; } });
    return { mes: m, feitos: n[m] || 0, meta, batidos: Object.keys(n).filter(k => n[k] >= meta).length };
  }
  /* Fotos: só o próprio aluno e a direção veem. A imagem fica guardada à parte (pasta privada); a aba guarda só a referência. */
  const comentariosDe = f => io.ler('Comentarios').filter(c => c.foto === f).map(c => ({ id: c.id, data: c.data, de: c.de, texto: c.texto }));
  const fotoTela = f => ({ id: f.id, data: f.data, legenda: f.legenda, curtida: f.curtida === 'Sim', visto: f.visto === 'Sim', com: comentariosDe(f.id) });
  const quem = t => String(t || '').split('.')[0] === 'D' ? (direcao(t), null) : doAluno(t);      // null = direção
  const fotoDe = (t, id) => { const al = quem(t), f = io.ler('Fotos').find(x => x.id === id && (!al || x.aluno === al.id)); return { al, f: f || erro('Foto não encontrada.') }; };
  const apagarFotos = L => L.forEach(f => { io.apagarFoto(f.arquivo); io.apagar('Comentarios', 'foto', f.id); io.apagar('Fotos', 'id', f.id); });
  /* Indicação: o link leva um código de quem indicou; o amigo entra como "respondeu" e só conta quando a direção confirma a assinatura */
  const codigoDe = id => io.hash('indica:' + id).replace(/[^A-Za-z0-9]/g, '').slice(0, 10);
  function indicacoesDe(id) {
    const L = io.ler('Indicacoes').filter(x => x.aluno === id), meta = Number(conf().indicacoes), ok = L.filter(x => x.situacao === 'assinou').length;
    return { meta, ok: ok % meta, meses: Math.floor(ok / meta), usadas: L.filter(x => x.situacao === 'usada').length, lista: L.map(x => ({ nome: x.nome, data: x.data, situacao: x.situacao })).reverse() };
  }
  const indicar = (de, al) => io.inserir('Indicacoes', { id: io.id(), data: io.hoje(), aluno: de, amigo: al.id, nome: al.nome.split(/\s+/)[0], situacao: 'respondeu' });

  /* Plano do aluno: vale até a maior data já paga ou dada de cortesia. Vencido só avisa; quem pausa o acesso é a direção. */
  function planoDe(al, comPix) {
    const c = conf(), L = io.ler('Pagamentos').filter(p => p.aluno === al.id), ok = L.filter(p => p.situacao === 'pago'), fim = ok.reduce((m, p) => p.fim > m ? p.fim : m, ''), av = L.filter(p => p.situacao === 'avisado').pop(), ult = ok[ok.length - 1];
    const o = { ligado: !!(c.pixchave && c.pixnome), fim, dias: fim ? dif(io.hoje(), fim) : null, nome: ult ? ult.plano : '', aviso: av ? { id: av.id, plano: av.plano, valor: Number(av.valor), data: av.data } : null };
    if (comPix && o.ligado) o.opcoes = Object.keys(PLANOS).map(k => ({ id: k, nome: PLANOS[k][0], meses: PLANOS[k][1], valor: Number(c['preco' + k]), pix: pixCodigo({ chave: c.pixchave, nome: c.pixnome, cidade: c.pixcidade, valor: c['preco' + k], ref: 'ORLA' + al.id }) }));
    return o;
  }
  // soma o tempo a partir de hoje ou do fim do plano atual, o que for maior
  function periodo(id, meses) { const f = planoDe({ id }).fim, inicio = f > io.hoje() ? f : io.hoje(); return { inicio, fim: somaMeses(inicio, meses) }; }
  const contaIndicacao = id => { const x = io.ler('Indicacoes').find(q => q.amigo === id); if (x && x.situacao === 'respondeu') io.mudar('Indicacoes', x.id, { situacao: 'assinou' }); };

  /* Desafios: um por vez. registros = [{ d: data, p: passo, r: resultado, dor, v: valor do teste }] */
  const desafiosDe = id => io.ler('Desafios').filter(x => x.aluno === id);
  const aberto = id => desafiosDe(id).find(x => x.situacao === 'ativo' || x.situacao === 'espera');
  const maisDias = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  const passosDe = x => DESAFIOS[x.desafio].passos(Number(x.base), x.variacao);
  function desafioTela(x) {
    const P = passosDe(x), i = Number(x.passo), R = J(x.registros).L || [], u = R[R.length - 1], gap = P[i] ? (u && u.p === i ? DESAFIOS[x.desafio].repete : P[i].gap) : 0;
    return { id: x.id, des: x.desafio, situacao: x.situacao, motivo: x.motivo, passo: i, total: P.length, base: Number(x.base), variacao: x.variacao, teste: Number(x.teste), final: x.final === '' ? null : Number(x.final), inicio: x.inicio, fim: x.fim, abre: u ? maisDias(u.d, gap) : io.hoje(), repete: !!u && u.p === i, feitos: R.length, ultimo: u || null };
  }
  const valorTeste = (v, a, b) => { const n = Number(String(v == null ? '' : v).replace(',', '.')); return String(v == null ? '' : v).trim() !== '' && n >= a && n <= b ? Math.floor(n) : erro('Confira o número: de ' + a + ' a ' + b + '.'); };

  function criarSerie(al, situacao, extra) {
    const x = Object.assign({ num: 1, giro: 0, nivel: Number(al.nivel), volume: 0, motivo: 'Primeira série' }, extra);
    const outros = io.ler('Series').filter(s => s.aluno !== al.id && (s.situacao === 'ativa' || s.situacao === 'proposta')).map(s => J(s.plano));
    const minha = ativa(al.id), plano = gerarUnica({ id: al.id, anam: J(al.anamnese), nivel: x.nivel, num: x.num, giro: x.giro, volume: x.volume }, outros, minha && J(minha.plano));
    const s = { id: io.id(), aluno: al.id, num: x.num, situacao, inicio: situacao === 'ativa' ? io.hoje() : '', criada: io.hoje(), nivel: x.nivel, passo: x.passo || 0, giro: x.giro, volume: x.volume, motivo: x.motivo, plano: JSON.stringify(plano), fechamento: '' };
    io.inserir('Series', s); return s;
  }
  function trocarAtiva(al, nova) {
    const at = ativa(al.id); if (at && at.id !== nova.id) io.mudar('Series', at.id, { situacao: 'encerrada' });
    io.mudar('Series', nova.id, { situacao: 'ativa', inicio: io.hoje() });
    io.mudar('Alunos', al.id, { situacao: 'ativo', nivel: nova.nivel });
  }

  /* Conferência automática de uma série contra as respostas do aluno e contra as séries dos outros */
  const conferir = (al, s, S, AL) => s ? conferirPlano(J(s.plano), J(al.anamnese), S.filter(x => x.aluno !== al.id && (x.situacao === 'ativa' || x.situacao === 'proposta')).map(x => ({ nome: (AL.find(q => q.id === x.aluno) || {}).nome || 'outro aluno', plano: J(x.plano) }))) : null;

  return {
    /* público */
    enviarAnamnese(d) {
      d = d || {}; if (d.site) erro('Não foi possível enviar.');         // campo invisível contra robôs
      const nome = txt(d.nome, 80), tel = digitos(d.tel), idade = Math.floor(Number(d.idade));
      if (nome.length < 3) erro('Escreva seu nome.');
      if (tel.length < 10 || tel.length > 11) erro('Confira o WhatsApp com DDD.');
      if (!(idade >= 12 && idade <= 100)) erro('Confira a idade.');
      pinOk(d.pin); if (!d.aceite) erro('É preciso autorizar o uso das respostas para montar o treino.');
      const a = { idade, objetivo: um(d.objetivo, 'objetivo'), nivel: um(d.nivel, 'nivel'), tempo: um(d.tempo, 'tempo'), local: um(d.local, 'local'), freq: um(d.freq, 'freq'), minutos: um(d.minutos, 'minutos'),
        foco: d.objetivo === 'forca' && ANAM.foco.some(o => o[0] === d.foco) ? d.foco : 'geral',
        gosto: opc(d.gosto, 'gosto', 'medio'), espera: opc(d.espera, 'espera', 'tanto'), perna: opc(d.perna, 'perna', 'junto'), dorTipo: lista(d.limites, 'limites').length ? opc(d.dorTipo, 'dorTipo', 'semaval') : '',
        ...(lista(d.limites, 'limites').indexOf('ombro') >= 0 ? { ombroLado: opc(d.ombroLado, 'ombroLado', ''), ombroTempo: opc(d.ombroTempo, 'ombroTempo', ''), ombroDor: opc(d.ombroDor, 'ombroDor', ''), ombroMov: lista(d.ombroMov, 'ombroMov') } : {}),
        ...(lista(d.cardio, 'cardio').length ? { cardio: lista(d.cardio, 'cardio'), cardioTxt: txt(d.cardioTxt, 200) } : {}), limites: lista(d.limites, 'limites'), limitesTxt: txt(d.limitesTxt, 400), saude: lista(d.saude, 'saude'), saudeTxt: txt(d.saudeTxt, 400), objecoes: lista(d.objecoes, 'objecoes'), objecoesTxt: txt(d.objecoesTxt, 400), detalhe: txt(d.detalhe, 400), evitarTxt: txt(d.evitarTxt, 300), ...prefs(d) };
      return io.trava(() => {
        if (io.ler('Alunos').some(x => digitos(x.tel) === tel)) erro('Este WhatsApp já tem cadastro. Entre com seu PIN ou fale com a equipe.');
        const id = io.id(), al = { id, nome, tel, pin: io.hash(id + ':' + d.pin), situacao: 'analise', criado: io.hoje(), nivel: nivelSeguro(a), anamnese: JSON.stringify(a), aceite: io.agora(), obs: '' };
        const cod = txt(d.indicado, 12), de = cod && io.ler('Alunos').find(x => codigoDe(x.id) === cod);
        io.inserir('Alunos', al); criarSerie(al, 'proposta'); if (de) indicar(de.id, al);
        return { token: token('A', id, al.pin) };
      });
    },
    entrar(tel, pin) {
      tel = digitos(tel); if (io.tentativas('a' + tel) >= 6) erro('Muitas tentativas. Espere 15 minutos.');
      const al = io.ler('Alunos').find(a => digitos(a.tel) === tel);
      if (!al || io.hash(al.id + ':' + pin) !== al.pin) { io.erroTentativa('a' + tel); erro('WhatsApp ou PIN não conferem.'); }
      io.zerarTentativas('a' + tel); return { token: token('A', al.id, al.pin) };
    },
    entrarDirecao(pin) {
      if (io.tentativas('dir') >= 6) erro('Muitas tentativas. Espere 15 minutos.');
      const h = io.pinDirecaoHash(); if (!h || io.hash('dir:' + pin) !== h) { io.erroTentativa('dir'); erro('Senha não confere.'); }
      io.zerarTentativas('dir'); return { token: token('D', 'dir', h) };
    },

    /* aluno */
    painel(t) {
      const al = doAluno(t), a = { nome: al.nome, situacao: al.situacao, recados: al.situacao === 'analise' ? auto(al, 'rc', 'recebida') : recadosDe(al), plano: planoDe(al, true) };
      a.pergunta = al.situacao !== 'pausado' && !J(al.anamnese).cardio;
      if (al.situacao !== 'ativo') return a; a.pedir = !!J(al.anamnese).pedir;
      a.aviso = io.chaveAviso(); const s = ativa(al.id); if (!s) return a;
      const tr = treinosDe(al.id), plano = J(s.plano);
      a.serie = { id: s.id, num: Number(s.num), inicio: s.inicio, plano }; a.prog = progresso(s, tr); a.prox = proxima(s, plano, tr); a.cargas = ultimasCargas(tr); a.evolucao = evolucao(tr);
      a.novaEmAnalise = !!proposta(al.id); a.hojeFeito = tr.some(x => x.data === io.hoje());
      a.historico = tr.slice(-40).reverse().map(x => ({ id: x.id, data: x.data, nome: x.nome, bloco: x.bloco, completo: x.completo === 'Sim', esforco: x.esforco, dor: x.dor }));
      a.total = tr.filter(x => x.completo === 'Sim').length; a.lim = J(al.anamnese).limites || [];
      a.mes = mesDe(tr); a.fotos = io.ler('Fotos').filter(f => f.aluno === al.id).reverse().slice(0, 60).map(fotoTela); a.indica = Object.assign({ cod: codigoDe(al.id) }, indicacoesDe(al.id));
      const an = J(al.anamnese), ab = aberto(al.id); a.desafio = ab ? desafioTela(ab) : null; a.desafiosFeitos = desafiosDe(al.id).filter(x => x.situacao === 'concluido').map(desafioTela).reverse(); a.desafiosConferir = Object.keys(DESAFIOS).filter(k => motivoDesafio(k, an)); return a;
    },
    concluirTreino(t, d) {
      const al = doAluno(t); if (al.situacao !== 'ativo') erro('Seu acesso está pausado. Fale com o Pedro.');
      return io.trava(() => {
        const s = ativa(al.id); if (!s || s.id !== d.serie) erro('Sua série mudou. Abra o app de novo.');
        if (treinosDe(al.id).some(x => x.data === io.hoje())) erro('O treino de hoje já está registrado.');
        const p = J(s.plano), i = Number(d.sessao), se = p.sessoes[i]; if (!se) erro('Treino não encontrado.');
        const ids = se.princ.map(l => l.ex).concat(se.metab.itens.map(x => x[0]));
        const feitos = new Set((d.feitos || []).filter(k => Number(k) >= 0 && Number(k) < ids.length).map(Number)).size, cargas = {};
        Object.keys(d.cargas || {}).forEach(k => { const v = Number(String(d.cargas[k]).replace(',', '.')); if (ids.indexOf(k) >= 0 && v > 0 && v < 1000) cargas[k] = v; });
        const completo = feitos / ids.length >= REGRAS.PCT_COMPLETO;
        io.inserir('Treinos', { id: io.id(), aluno: al.id, serie: s.id, data: io.hoje(), sessao: i, nome: se.nome, bloco: se.bloco, completo: completo ? 'Sim' : 'Parcial', feitos: feitos + '/' + ids.length,
          esforco: ['leve', 'certo', 'pesado'].indexOf(d.esforco) >= 0 ? d.esforco : '', dor: ANAM.limites.some(o => o[0] === d.dor) || d.dor === 'outra' ? d.dor : '', comentario: txt(d.comentario, 300), cargas: JSON.stringify(cargas) });
        return { completo, mes: mesDe(treinosDe(al.id)) };
      });
    },
    /* Desafios: o aluno escolhe e começa na hora. Com condição de saúde ou dor na região, espera a direção liberar. */
    desafioComecar(t, d) {
      const al = doAluno(t); d = d || {}; if (al.situacao !== 'ativo') erro('Seu acesso está pausado. Fale com o Pedro.');
      const D = Object.prototype.hasOwnProperty.call(DESAFIOS, d.des) ? DESAFIOS[d.des] : erro('Desafio não encontrado.'), v = valorTeste(d.teste, D.teste.min, D.teste.max);
      const variacao = D.varia ? (D.varia.L.some(o => o[0] === d.variacao) ? d.variacao : erro('Escolha como você vai fazer.')) : '';
      if (D.limite && v >= D.limite) erro('Você já passou da meta deste desafio. Escolha outro ou combine uma meta nova com o Pedro.');
      return io.trava(() => {
        if (aberto(al.id)) erro('Você já tem um desafio em andamento.');
        const motivo = motivoDesafio(d.des, J(al.anamnese));
        io.inserir('Desafios', { id: io.id(), aluno: al.id, desafio: d.des, situacao: motivo ? 'espera' : 'ativo', motivo, criado: io.hoje(), inicio: motivo ? '' : io.hoje(), fim: '', variacao, teste: String(v), base: String(v), passo: String(D.comeco ? D.comeco(v) : 0), final: '', registros: '{}' });
        return { espera: !!motivo };
      });
    },
    desafioRegistrar(t, d) {
      const al = doAluno(t); d = d || {}; if (al.situacao !== 'ativo') erro('Seu acesso está pausado. Fale com o Pedro.');
      return io.trava(() => {
        const x = aberto(al.id); if (!x || x.id !== d.id || x.situacao !== 'ativo') erro('Seu desafio mudou. Abra o app de novo.');
        const i = Number(x.passo), T = desafioTela(x), P = passosDe(x), s = P[i], D = DESAFIOS[x.desafio], R = J(x.registros).L || [];
        if (Number(d.passo) !== i) erro('Seu desafio mudou. Abra o app de novo.'); if (T.abre > io.hoje()) erro('A próxima sessão abre em ' + T.abre.slice(8, 10) + '/' + T.abre.slice(5, 7) + '. O descanso faz parte.');
        const dor = ANAM.limites.some(o => o[0] === d.dor) || d.dor === 'outra' ? d.dor : '', r = ['sobrou', 'certo', 'nao'].indexOf(d.res) >= 0 ? d.res : (s.teste || s.fim ? 'certo' : erro('Conte como foi a sessão.')), m = {};
        const reg = { d: io.hoje(), p: i, r, dor }; 
        if (dor) { m.situacao = 'espera'; m.motivo = 'Relatou dor no desafio: ' + (dor === 'outra' ? 'outra região' : rotulo('limites', dor).toLowerCase()); }
        else {
          if (s.teste || s.fim) reg.v = valorTeste(d.valor, s.fim && s.fmin ? s.fmin : s.fim && s.fp && !D.teste.menor ? 1 : D.teste.min, s.fim && s.fmax ? s.fmax : s.fim && s.fp && !D.teste.menor ? 1000 : D.teste.max);
          if (s.teste) m.base = String(reg.v);
          if (s.fim) { m.final = String(reg.v); m.situacao = 'concluido'; m.fim = io.hoje(); }
          if (s.fim || s.teste || r !== 'nao') m.passo = String(i + 1);
        }
        m.registros = JSON.stringify({ L: R.concat(reg) }); io.mudar('Desafios', x.id, m);
        return { fim: !!m.fim, espera: m.situacao === 'espera', repete: !dor && m.passo == null };
      });
    },
    desafioSair(t) { const al = doAluno(t); return io.trava(() => { const x = aberto(al.id) || erro('Nenhum desafio em andamento.'); io.mudar('Desafios', x.id, { situacao: 'encerrado', fim: io.hoje() }); return true; }); },
    enviarFoto(t, d) {
      const al = doAluno(t); if (al.situacao !== 'ativo') erro('Seu acesso está pausado. Fale com o Pedro.');
      const img = String((d || {}).img || ''); if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(img) || img.length > 2e6) erro('Não consegui receber essa foto. Tente outra.');
      return io.trava(() => {
        if (io.ler('Fotos').filter(f => f.aluno === al.id && f.data === io.hoje()).length >= REGRAS.FOTOS_DIA) erro('Você já enviou ' + REGRAS.FOTOS_DIA + ' fotos hoje. Amanhã tem mais.');
        const id = io.id(); io.inserir('Fotos', { id, aluno: al.id, data: io.hoje(), legenda: txt(d.legenda, 300), curtida: '', visto: '', arquivo: io.guardarFoto(id, img) }); return true;
      });
    },
    foto(t, id) { return io.lerFoto(fotoDe(t, id).f.arquivo); },
    comentarFoto(t, id, texto) {
      const { al, f } = fotoDe(t, id); texto = txt(texto, 400); if (!texto) erro('Escreva o comentário.');
      return io.trava(() => { io.inserir('Comentarios', { id: io.id(), foto: f.id, data: io.hoje(), de: al ? 'aluno' : 'direcao', texto }); io.mudar('Fotos', f.id, { visto: al ? '' : 'Sim' }); return true; });
    },
    avisarPagamento(t, plano) {
      const al = doAluno(t), o = (planoDe(al, true).opcoes || []).find(x => x.id === plano) || erro('Escolha um plano.');
      return io.trava(() => {
        io.ler('Pagamentos').filter(p => p.aluno === al.id && p.situacao === 'avisado').forEach(p => io.apagar('Pagamentos', 'id', p.id));
        io.inserir('Pagamentos', { id: io.id(), aluno: al.id, data: io.hoje(), plano, valor: o.valor.toFixed(2), situacao: 'avisado', inicio: '', fim: '' }); return true;
      });
    },
    apagarFoto(t, id) { const { f } = fotoDe(t, id); return io.trava(() => { apagarFotos([f]); return true; }); },
    desfazerHoje(t) {
      const al = doAluno(t);
      return io.trava(() => { const r = treinosDe(al.id).find(x => x.data === io.hoje()); if (!r) erro('Não há treino registrado hoje.'); io.apagar('Treinos', 'id', r.id); return true; });
    },
    /* Fechamento da série: é aqui que a evolução decide o próximo estímulo */
    fecharSerie(t, d) {
      const al = doAluno(t); if (al.situacao !== 'ativo') erro('Seu acesso está pausado. Fale com o Pedro.');
      return io.trava(() => {
        const s = ativa(al.id), pr = s && progresso(s, treinosDe(al.id)); if (!s || !pr.pode) erro('Ainda não é hora de trocar a série.');
        if (proposta(al.id)) erro('Sua nova série já está em análise.');
        const ev = ['sim', 'parte', 'nao'].indexOf(d.evoluiu) >= 0 ? d.evoluiu : erro('Conte se as cargas evoluíram.'), sent = ['sobrou', 'certo', 'passou'].indexOf(d.sentiu) >= 0 ? d.sentiu : erro('Conte como o corpo respondeu.');
        const dor = lista(d.dor, 'limites'), saude = !!d.saude, a = J(al.anamnese), n = Number(s.nivel);
        if (d.dor == null) erro('Conte se sentiu alguma dor.');
        io.mudar('Series', s.id, { fechamento: JSON.stringify({ evoluiu: ev, sentiu: sent, dor, saude, comentario: txt(d.comentario, 400), data: io.hoje() }) });
        const novos = dor.filter(x => (a.limites || []).indexOf(x) < 0);
        if (novos.length) { a.limites = (a.limites || []).concat(novos); al.anamnese = JSON.stringify(a); io.mudar('Alunos', al.id, { anamnese: al.anamnese }); }
        // evoluiu: sobe um passo (mais volume). Não evoluiu: muda o estímulo na mesma exigência. Passou do ponto: volume menor.
        let passo = Number(s.passo) + (ev === 'sim' && sent !== 'passou' ? 1 : 0), volume = sent === 'passou' ? -1 : (ev === 'sim' ? 1 : 0), nivel = n, motivo = ev === 'sim' ? 'Evoluiu a carga: novo estímulo com mais volume' : 'Carga ainda estável: novo estímulo na mesma exigência';
        if (sent === 'passou') motivo = 'Sentiu que passou do ponto: novo estímulo com menos volume';
        let sobe = false; if (n < 2 && passo >= REGRAS.SERIES_POR_NIVEL[n] && !cuidadoAlto(a)) { sobe = true; nivel = n + 1; passo = 0; volume = 0; motivo = 'Pronto para o nível ' + NIVEIS[nivel].toLowerCase() + ', se você concordar'; }
        const dorTreino = [...new Set(treinosDe(al.id).filter(x => x.serie === s.id && x.dor).map(x => rotulo('limites', x.dor).toLowerCase()))];
        const segura = dorTreino.length > 0 || conf().renovacao !== 'auto' || dor.length > 0 || saude || cuidadoAlto(a) || sobe;
        if (dor.length) motivo += '. Relatou dor: ' + dor.map(x => rotulo('limites', x).toLowerCase()).join(', '); if (dorTreino.length) motivo += '. Dor registrada nos treinos: ' + dorTreino.join(', '); if (saude) motivo += '. Avisou mudança na saúde';
        const nova = criarSerie(al, 'proposta', { num: Number(s.num) + 1, giro: Number(s.giro) + 1, nivel, passo, volume, motivo });
        if (!segura) trocarAtiva(al, nova);
        return { liberada: !segura };
      });
    },

    /* direção */
    dirCarregar(t) {
      direcao(t); const AV = io.ler('Avisos'), S = io.ler('Series'), T = io.ler('Treinos'), DS = io.ler('Desafios'), hoje = io.hoje();
      const AL = io.ler('Alunos'), nomeDe = i => (AL.find(x => x.id === i) || {}).nome || '';
      return { conf: conf(), recados: io.ler('Recados').slice().reverse().slice(0, 40), fotos: io.ler('Fotos').reverse().slice(0, 80).map(f => Object.assign(fotoTela(f), { aluno: f.aluno, nome: nomeDe(f.aluno) })), alunos: AL.map(al => {
        const a = J(al.anamnese), tr = T.filter(x => x.aluno === al.id), s = S.filter(x => x.aluno === al.id && x.situacao === 'ativa').pop(), pend = S.some(x => x.aluno === al.id && x.situacao === 'proposta'), u = tr[tr.length - 1];
        const parado = al.situacao === 'ativo' && s ? dif(u && u.data > s.inicio ? u.data : s.inicio, hoje) : 0;
        return { id: al.id, nome: al.nome, tel: al.tel, situacao: al.situacao, criado: al.criado, nivel: Number(al.nivel), pendente: pend, conferir: al.situacao === 'pausado' ? 0 : (conferir(al, S.filter(x => x.aluno === al.id && x.situacao === 'proposta').pop() || s, S, AL) || []).filter(x => x.n === 'alto').length, revisar: !!a.revisar, prefs: !!a.prefNova, falta: !a.cardio, avisos: AV.some(x => x.aluno === al.id), vermelho: cuidadoAlto(a) || false, objetivo: rotulo('objetivo', a.objetivo), prog: s ? progresso(s, tr) : null, serie: s ? Number(s.num) : 0, mes: mesDe(tr), gratis: indicacoesDe(al.id).meses, plano: planoDe(al), ultimo: u ? u.data : '', parado, dor: u && u.dor ? u.dor : '', desafio: (x => x ? desafioTela(x) : null)(DS.find(x => x.aluno === al.id && (x.situacao === 'ativo' || x.situacao === 'espera'))) };
      }) };
    },
    dirAluno(t, id) {
      direcao(t); const al = alunoPor(id) || erro('Aluno não encontrado.'), a = J(al.anamnese), f = s => s && ({ id: s.id, num: Number(s.num), nivel: Number(s.nivel), motivo: s.motivo, inicio: s.inicio, plano: J(s.plano) }), s = ativa(id), tr = treinosDe(id);
      return { id, nome: al.nome, tel: al.tel, situacao: al.situacao, criado: al.criado, nivel: Number(al.nivel), obs: al.obs, anam: a, alertas: alertasAnamnese(a), plano: planoDe(al), pagamentos: io.ler('Pagamentos').filter(p => p.aluno === id).reverse().slice(0, 12), indica: indicacoesDe(id), mes: mesDe(tr), indicou: (x => x && ({ de: x.aluno, situacao: x.situacao }))(io.ler('Indicacoes').find(x => x.amigo === id)),
        dicas: (a.objecoes || []).map(o => DICAS_OBJECAO[o]).filter(Boolean), ativa: f(s), proposta: f(proposta(id)), confere: (S => ({ ativa: conferir(al, s, S, io.ler('Alunos')), proposta: conferir(al, proposta(id), S, io.ler('Alunos')) }))(io.ler('Series')), ajuste: a.revisar && s ? ajusteSugerido(J(s.plano), a, s, tr.filter(x => x.serie === s.id).pop()) : null, prog: s ? progresso(s, tr) : null,
        treinos: tr.slice(-30).reverse().map(x => ({ data: x.data, nome: x.nome, bloco: x.bloco, completo: x.completo, feitos: x.feitos, esforco: x.esforco, dor: x.dor, comentario: x.comentario, cargas: J(x.cargas) })), desafios: desafiosDe(id).map(desafioTela).reverse(), fechamentos: series(id).filter(x => x.fechamento).map(x => Object.assign({ num: Number(x.num) }, J(x.fechamento))).reverse() };
    },
    dirRefazer(t, id, nivel) {            // monta outra proposta, no nível escolhido
      direcao(t); return io.trava(() => {
        const al = alunoPor(id) || erro('Aluno não encontrado.'), p = proposta(id), at = ativa(id), n = Math.max(0, Math.min(2, Number(nivel)));
        const base = p || at || {}, igual = p && Number(p.nivel) === n;
        if (p) io.apagar('Series', 'id', p.id);
        // mesmo nível = quer outra opção: avança no rodízio; nível diferente = mantém o número
        criarSerie(al, 'proposta', { num: Number(base.num || 0) + (p ? 0 : 1), giro: Number(base.giro || 0) + (!p || igual ? 1 : 0), nivel: n, passo: 0, motivo: p ? 'Refeita por você' : 'Nova série pedida por você' });
        const an = J(al.anamnese); if (an.prefNova) { delete an.prefNova; io.mudar('Alunos', id, { anamnese: JSON.stringify(an) }); }
        return true;
      });
    },
    /* O aluno diz que aparelhos a academia tem. O treino que ele já faz não muda aqui: a resposta espera a revisão da direção (regra do Pedro, 28/12/2026). */
    salvarAparelhos(t, L, outro, espera, gosto) {
      const al = doAluno(t), cardio = lista(L, 'cardio'); if (!cardio.length) erro('Marque pelo menos uma opção.');
      return io.trava(() => {
        const era = J(al.anamnese), a = Object.assign({}, era, { cardio, cardioTxt: txt(outro, 200) }, espera ? { espera: opc(espera, 'espera', 'tanto') } : {}, gosto ? { gosto: opc(gosto, 'gosto', 'medio') } : {}, ativa(al.id) ? { revisar: era.revisar || { antes: { gosto: era.gosto || 'medio', espera: era.espera || '' } } } : {}); io.mudar('Alunos', al.id, { anamnese: JSON.stringify(a) });
        const s = proposta(al.id), p = s && J(s.plano); if (s && ajustarMetabolicos(p, a, al.id)) io.mudar('Series', s.id, { plano: JSON.stringify(p) });      // a série sugerida só a direção vê
        return true;
      });
    },
    /* Perguntas novas para quem já é aluno: só aparecem quando a direção pede. A resposta fica guardada e não muda o treino atual; vale para a próxima série que a direção montar. */
    dirPerguntar(t, id, sim) { direcao(t); return io.trava(() => { const al = alunoPor(id) || erro('Aluno não encontrado.'), a = J(al.anamnese); if (sim) a.pedir = true; else delete a.pedir; io.mudar('Alunos', id, { anamnese: JSON.stringify(a) }); return true; }); },
    dirPrefsVistas(t, id) { direcao(t); return io.trava(() => { const al = alunoPor(id) || erro('Aluno não encontrado.'), a = J(al.anamnese); delete a.prefNova; io.mudar('Alunos', id, { anamnese: JSON.stringify(a) }); return true; }); },
    /* A direção preenche pelo aluno (Pedro, 30/12/2026). Lista vazia apaga a resposta; o treino atual não muda */
    dirPreferencias(t, id, d) {
      direcao(t); d = d || {}; return io.trava(() => {
        const al = alunoPor(id) || erro('Aluno não encontrado.'), a = J(al.anamnese); ['menos', 'estilo', 'pesos', 'evitar'].forEach(k => { if (Array.isArray(d[k]) && !d[k].length) delete a[k]; });
        Object.assign(a, prefs(d), { evitarTxt: txt(d.evitarTxt, 300) }); delete a.pedir; delete a.prefNova; io.mudar('Alunos', id, { anamnese: JSON.stringify(a) }); return true;
      });
    },
    salvarPreferencias(t, d) {
      const al = doAluno(t), p = prefs(d || {}); if (!p.divisao) erro('Falta responder como você prefere dividir o treino.');
      return io.trava(() => { const a = Object.assign(J(alunoPor(al.id).anamnese), p, { evitarTxt: txt((d || {}).evitarTxt, 300), prefNova: true }); delete a.pedir; io.mudar('Alunos', al.id, { anamnese: JSON.stringify(a) }); return true; });
    },
    /* A direção revisa a resposta: aplica metabólico, descanso e duração na série atual ou deixa o treino como está */
    dirAjuste(t, id, aplicar) {
      direcao(t); return io.trava(() => {
        const al = alunoPor(id) || erro('Aluno não encontrado.'), a = J(al.anamnese), s = ativa(id), p = s && J(s.plano); if (!a.revisar) erro('Esta resposta já foi revisada.');
        if (aplicar && s) io.mudar('Series', s.id, { plano: JSON.stringify(planoRevisado(p, a, s, treinosDe(id).filter(x => x.serie === s.id).pop())) });
        delete a.revisar; io.mudar('Alunos', id, { anamnese: JSON.stringify(a) }); return true;
      });
    },
    /* Só pelo editor do Apps Script (fora de PUBLICAS): passa as regras de 28/12/2026 para as séries já montadas */
    corrigirSeries() {
      return io.trava(() => { const R = []; io.ler('Alunos').forEach(al => { const a = J(al.anamnese); [ativa(al.id), proposta(al.id)].filter(Boolean).forEach(s => {
        const velho = J(s.plano), ordem = p => p.sessoes.map(x => x.rot || x.bloco).join(' > '); let p = velho, fez = '';
        if (ordemErrada(velho, a)) {
          p = gerarSerie({ id: al.id, anam: a, nivel: Number(s.nivel), num: Number(s.num), giro: Number(s.giro), volume: Number(s.volume), motor: velho.motor || 1, desvio: velho.desvio, longe: velho.longe }); fez = 'refeita';
          const tr = treinosDe(al.id).filter(x => x.serie === s.id), u = tr[tr.length - 1]; if (u) seguirDe(p, velho.sessoes[Number(u.sessao)], (Number(u.sessao) + 1));
        } else if (ajustarMetabolicos(p, a, al.id)) fez = 'metabólico';
        if (fez) io.mudar('Series', s.id, { plano: JSON.stringify(p) });
        R.push([al.nome.split(' ')[0], a.freq + 'x', s.situacao, fez || 'sem mudança', ordem(p)].join(' | '));
      }); }); return R; });
    },
    /* Encaixa a série atual no tempo da pessoa sem trocar exercício. Só a direção aplica, depois de ver a prévia; guarda o que havia para poder desfazer */
    dirTempo(t, id, serieId, d, era) {
      direcao(t); return io.trava(() => {
        const s = ativa(id); if (!s || s.id !== serieId) erro('O treino mudou. Abra a ficha de novo.'); const p = J(s.plano), so = q => q.sessoes.map(x => ({ princ: x.princ, min: x.min, metodo: x.metodo, como: x.como, fixa: x.fixa }));
        if (JSON.stringify(p.sessoes.map(x => x.princ)) !== era) erro('O treino mudou. Abra a ficha de novo.'); let q;
        if (d === 'desfazer') { if (!p.antesTempo) erro('Não há ajuste para desfazer.'); q = p; q.antesTempo.s.forEach((x, i) => { delete q.sessoes[i].fixa; Object.assign(q.sessoes[i], x); }); q.folga = q.antesTempo.folga; delete q.antesTempo; }
        else {
          const meta = Number(d && d.meta), real = Number(d && d.real) || 0; if (!(meta >= 20 && meta <= 120)) erro('Diga quantos minutos o treino deve ter.'); if (real && !(real >= 15 && real <= 240)) erro('Confira quanto tempo levou.');
          if (real && !(p.sessoes[Number(d.sessao)] && p.sessoes[Number(d.sessao)].bloco !== 'C')) erro('Diga em qual treino a pessoa levou esse tempo.');
          q = planoNoTempo(p, { ...d, meta, real }); q.antesTempo = { s: so(p), folga: p.folga || 0 };
        }
        io.mudar('Series', s.id, { plano: JSON.stringify(q) }); return true;
      });
    },
    dirTrocar(t, serieId, i, k, novo, era) {   // troca um exercício da parte principal ou, com k = 'metab', o metabólico final
      direcao(t); return io.trava(() => {
        const s = io.ler('Series').find(x => x.id === serieId) || erro('Série não encontrada.'), p = J(s.plano);
        if (k === 'metab') {
          const c = contexto(J((alunoPor(s.aluno) || {}).anamnese), Number(s.nivel)), f = finaisManual(c).find(x => x.id === novo); if (!f || !p.sessoes[i]) erro('Este metabólico não serve para o aluno.');
          p.sessoes[i].metab = Object.assign(montarFinal(f, { ...c, manual: true }), { manual: true }); io.mudar('Series', s.id, { plano: JSON.stringify(p) }); return true;
        }
        const l = p.sessoes[i] && p.sessoes[i].princ[k];
        if (!l || !EX[novo]) erro('Exercício não encontrado.'); if (era && l.ex !== era) erro('O treino mudou. Abra a ficha de novo e repita a troca.'); l.ex = novo; delete p.antesTempo; io.mudar('Series', s.id, { plano: JSON.stringify(p) }); return true;
      });
    },
    dirLiberar(t, id, conferi) {
      direcao(t); return io.trava(() => {
        const al = alunoPor(id) || erro('Aluno não encontrado.'), p = proposta(id) || erro('Não há série para liberar.');
        if (cuidadoAlto(J(al.anamnese)) && !conferi) erro('Confirme que você conferiu a condição de saúde.');
        trocarAtiva(al, p); return true;
      });
    },
    dirDesafio(t, id, liberar) {          // libera o desafio que esperava conferência, ou encerra
      direcao(t); return io.trava(() => {
        const x = io.ler('Desafios').find(q => q.id === id && (q.situacao === 'ativo' || q.situacao === 'espera')) || erro('Desafio não encontrado.');
        io.mudar('Desafios', id, liberar ? { situacao: 'ativo', motivo: '', inicio: x.inicio || io.hoje() } : { situacao: 'encerrado', fim: io.hoje() }); return true;
      });
    },
    dirSituacao(t, id, pausar) { direcao(t); return io.trava(() => { io.mudar('Alunos', id, { situacao: pausar ? 'pausado' : (ativa(id) ? 'ativo' : 'analise') }); return true; }); },
    dirObs(t, id, obs) { direcao(t); return io.trava(() => { io.mudar('Alunos', id, { obs: txt(obs, 1000) }); return true; }); },
    dirNovoPin(t, id) { direcao(t); return io.trava(() => { const p = String(1000 + io.sorte(9000)); io.mudar('Alunos', id, { pin: io.hash(id + ':' + p) }); return p; }); },
    dirExcluir(t, id) { direcao(t); return io.trava(() => { apagarFotos(io.ler('Fotos').filter(f => f.aluno === id)); ['Treinos', 'Series', 'Indicacoes', 'Pagamentos', 'Desafios', 'Avisos'].forEach(n => io.apagar(n, 'aluno', id)); io.ler('Indicacoes').filter(x => x.amigo === id && x.situacao === 'respondeu').forEach(x => io.apagar('Indicacoes', 'id', x.id)); io.apagar('Recados', 'para', id); io.apagar('Alunos', 'id', id); return true; }); },
    dirRecado(t, para, texto) { direcao(t); texto = txt(texto, 600); if (!texto) erro('Escreva o recado.'); if (para !== '*' && !alunoPor(para)) erro('Aluno não encontrado.'); io.trava(() => io.inserir('Recados', { id: io.id(), data: io.hoje(), para, texto })); return { avisados: avisar(para) }; },
    ligarAviso(t, endereco) {             // um aparelho pertence a um aluno só: o último que entrou nele
      const al = doAluno(t); if (al.situacao !== 'ativo') erro('Seu acesso está pausado. Fale com o Pedro.'); if (!avisoHost(endereco)) erro('Este navegador não recebe avisos.');
      return io.trava(() => {
        const L = io.ler('Avisos'), ja = L.filter(x => x.endereco === endereco); if (ja.length === 1 && ja[0].aluno === al.id) return true;
        if (ja.length) io.apagar('Avisos', 'endereco', endereco);
        L.filter(x => x.aluno === al.id && x.endereco !== endereco).slice(0, -(AVISO_MAX - 1)).forEach(x => io.apagar('Avisos', 'id', x.id));
        io.inserir('Avisos', { id: io.id(), aluno: al.id, endereco, criado: io.hoje() }); return true;
      });
    },
    desligarAviso(t, endereco) { const al = doAluno(t); return io.trava(() => { io.ler('Avisos').filter(x => x.aluno === al.id && x.endereco === endereco).forEach(x => io.apagar('Avisos', 'id', x.id)); return true; }); },
    dirApagarRecado(t, id) { direcao(t); return io.trava(() => { io.apagar('Recados', 'id', id); return true; }); },
    dirBoasVindas(t, texto, qual) { direcao(t); return gravarConf(qual === 'recebida' ? 'recebida' : 'boasvindas', txt(texto, 600)); },
    dirConfig(t, valor) { direcao(t); if (['auto', 'ok'].indexOf(valor) < 0) erro('Opção inválida.'); return gravarConf('renovacao', valor); },
    dirMetas(t, mes, indic) { direcao(t); mes = Math.floor(Number(mes)); indic = Math.floor(Number(indic)); if (!(mes >= 1 && mes <= 31)) erro('A meta de check-ins vai de 1 a 31.'); if (!(indic >= 1 && indic <= 20)) erro('O número de amigos vai de 1 a 20.'); gravarConf('metames', String(mes)); return gravarConf('indicacoes', String(indic)); },
    dirCurtir(t, id, sim) { direcao(t); return io.trava(() => { io.mudar('Fotos', id, { curtida: sim ? 'Sim' : '', visto: 'Sim' }); return true; }); },
    dirQuemIndicou(t, id, de) {           // para quem chegou por indicação sem usar o link
      direcao(t); return io.trava(() => {
        const al = alunoPor(id) || erro('Aluno não encontrado.'), x = io.ler('Indicacoes').find(q => q.amigo === id); if (x && x.situacao === 'usada') erro('Essa indicação já virou mês grátis.');
        if (de && (de === id || !alunoPor(de))) erro('Escolha outro aluno.'); if (x) io.apagar('Indicacoes', 'id', x.id); if (de) indicar(de, al); return true;
      });
    },
    dirAssinou(t, id, sim) {              // só conta o amigo que assinou e pagou o 1º mês
      direcao(t); return io.trava(() => { const x = io.ler('Indicacoes').find(q => q.amigo === id) || erro('Indicação não encontrada.'); if (x.situacao === 'usada') erro('Essa indicação já virou mês grátis.'); io.mudar('Indicacoes', x.id, { situacao: sim ? 'assinou' : 'respondeu' }); return true; });
    },
    dirMesGratis(t, id) {                 // registra que o mês grátis foi dado e usa as indicações mais antigas
      direcao(t); return io.trava(() => { const n = Number(conf().indicacoes), L = io.ler('Indicacoes').filter(x => x.aluno === id && x.situacao === 'assinou'); if (L.length < n) erro('Ainda não completou as indicações.'); L.slice(0, n).forEach(x => io.mudar('Indicacoes', x.id, { situacao: 'usada' }));
        io.inserir('Pagamentos', Object.assign({ id: io.id(), aluno: id, data: io.hoje(), plano: 'indicacao', valor: '0', situacao: 'pago' }, periodo(id, 1))); return true; });
    },
    dirPagamento(t, id, plano) {          // confirma o aviso do aluno ou registra direto (plano: mensal, trimestral, semestral, cortesia1, cortesia6)
      direcao(t); return io.trava(() => {
        alunoPor(id) || erro('Aluno não encontrado.'); const cort = /^cortesia([16])$/.exec(plano), av = io.ler('Pagamentos').find(p => p.aluno === id && p.situacao === 'avisado'); if (!cort && !PLANOS[plano]) erro('Escolha um plano.');
        const valor = cort ? '0' : av && av.plano === plano ? av.valor : Number(conf()['preco' + plano]).toFixed(2), per = periodo(id, cort ? Number(cort[1]) : PLANOS[plano][1]);
        if (av) io.apagar('Pagamentos', 'id', av.id);
        io.inserir('Pagamentos', Object.assign({ id: io.id(), aluno: id, data: io.hoje(), plano: cort ? 'cortesia' : plano, valor, situacao: 'pago' }, per)); if (!cort) contaIndicacao(id); return per.fim;
      });
    },
    dirApagarPagamento(t, id) { direcao(t); return io.trava(() => { io.apagar('Pagamentos', 'id', id); return true; }); },
    dirPix(t, d) {
      direcao(t); d = d || {}; const preco = v => { const n = Number(String(v || '').replace(/[R$\s]/g, '').replace(/\.(?=\d{3})/g, '').replace(',', '.')); return n >= 1 && n <= 9999 ? n.toFixed(2) : erro('Confira os preços.'); };
      const o = { pixtipo: '', pixchave: '', pixnome: semAcento(d.nome, 25), pixcidade: semAcento(d.cidade, 15) || 'Vitoria', precomensal: preco(d.mensal), precotrimestral: preco(d.trimestral), precosemestral: preco(d.semestral) };
      if (String(d.chave || '').trim()) { o.pixtipo = String(d.tipo || ''); o.pixchave = chavePix(o.pixtipo, d.chave) || erro('Essa chave não combina com o tipo escolhido.'); if (o.pixnome.length < 3) erro('Escreva o nome do titular da conta.'); }
      Object.keys(o).forEach(k => gravarConf(k, o[k])); return true;
    }
  };
}
const ABAS_DADOS = {
  Alunos: ['id', 'nome', 'tel', 'situacao', 'nivel', 'criado', 'obs', 'anamnese', 'aceite', 'pin'],
  Series: ['id', 'aluno', 'num', 'situacao', 'inicio', 'criada', 'nivel', 'passo', 'giro', 'volume', 'motivo', 'fechamento', 'plano'],
  Treinos: ['id', 'aluno', 'serie', 'data', 'sessao', 'nome', 'bloco', 'completo', 'feitos', 'esforco', 'dor', 'comentario', 'cargas'],
  Recados: ['id', 'data', 'para', 'texto'],
  Config: ['id', 'valor'],
  Fotos: ['id', 'aluno', 'data', 'legenda', 'curtida', 'visto', 'arquivo'],
  Comentarios: ['id', 'foto', 'data', 'de', 'texto'],
  Pagamentos: ['id', 'aluno', 'data', 'plano', 'valor', 'situacao', 'inicio', 'fim'],
  Indicacoes: ['id', 'data', 'aluno', 'amigo', 'nome', 'situacao'],
  Desafios: ['id', 'aluno', 'desafio', 'situacao', 'motivo', 'criado', 'inicio', 'fim', 'variacao', 'teste', 'base', 'passo', 'final', 'registros'],
  Avisos: ['id', 'aluno', 'endereco', 'criado']
};
