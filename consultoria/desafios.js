/* DESAFIOS da consultoria: catálogo e protocolos. Usado pela tela e pelo Apps Script (colar como Desafios.gs, depois de Banco e Nucleo).
   Cada desafio tem um teste de entrada; as doses saem do teste e são refeitas a cada novo teste.
   passo = { sem, t: título, gap: dias mínimos desde a última sessão, itens: [[exercício, dose]], n: orientação, teste, fim }
   A quantidade de passos não muda com o teste: só a dose muda. */
const DESAFIOS_STATUS = 'validado';       // protocolos aprovados pelo Pedro em 24/12/2026. Mudou um protocolo? Volte para 'proposta' até nova aprovação

/* Exercícios que só existem nos desafios (grupo "desafio": o motor das séries não usa) */
Object.assign(EX, {
  barranegativa: varia('barrafixa', 'Barra fixa, só a descida', { como: ['Suba com ajuda de um banco até o queixo passar a barra.', 'Tire os pés do banco e desça devagar, contando 5 segundos.', 'Pise no banco e suba de novo. Não puxe na subida.'], cuidado: 'Se a descida ficar mais rápida que 3 segundos, pare a série.',
    poses: EX.barrafixa.poses.slice().reverse(), seg: 5, g: 'desafio', eq2: 'barra', niv: 0, evita: ['ombro', 'punho', 'cotovelo'], sente: 'costas e bíceps' }),
  suspensao: varia('barrafixa', 'Suspensão na barra', { como: ['Segure a barra com as mãos um pouco mais abertas que os ombros.', 'Tire os pés do chão e afaste os ombros das orelhas, sem dobrar os cotovelos.', 'Fique firme, respirando normalmente.'], cuidado: 'Desça pisando num banco, sem saltar.',
    poses: [EX.barrafixa.poses[0]], g: 'desafio', eq2: 'barra', niv: 0, evita: ['ombro', 'punho', 'cotovelo'], sente: 'pegada e costas' })
});

const lim_ = (v, a, b) => Math.max(a, Math.min(b, v));
const seg_ = (v, a, b) => lim_(Math.round(v / 5) * 5, a, b);
const vezes_ = (total, reps, min, max) => lim_(Math.ceil(total / reps), min, max) + '×' + reps;

const DESAFIOS = {
  abdomen: {
    nome: 'Abdômen forte', dias: '30 dias', ritmo: '6 dias por semana, de 10 a 30 min', capa: 'prancha', evita: ['lombar', 'ombro', 'punho', 'cotovelo'], repete: 2,
    chama: 'Tronco firme e corpo em movimento por 30 dias.',
    sobre: 'Dias de força para o abdômen, metabólicos curtos e caminhada. A gordura da barriga não sai só com abdominal: o resultado vem do conjunto de treino, alimentação e sono. Se quiser acompanhar, meça a cintura com uma fita no primeiro e no último dia.',
    teste: { p: 'Quantos segundos você segura a prancha?', u: 'segundos', um: 'segundo', min: 5, max: 600, dica: 'Pare quando o quadril cair ou a lombar incomodar.', ex: 'prancha' }, alvo: 'Segurar a prancha por mais tempo do que no primeiro dia',
    passos(b) {
      const n = b < 30 ? 0 : b < 75 ? 1 : 2, P = seg_(b * .5, 10, 60), L = seg_(b * .35, 10, 40), R = [];
      const met = w => { const m = [[6, 6, 7, 8], [8, 9, 9, 10], [8, 10, 11, 12]][n][w], on = [30, 30, 40][n], off = [30, 20, 20][n]; return { t: 'Metabólico', itens: [[n ? 'agachlivre' : 'boxsquat', on + ' s'], ['skipping', on + ' s' + (n ? '' : ', em marcha')], ['escalador', on + ' s' + (n ? '' : ', mãos num banco')]], n: `Alterne os três exercícios por ${m} minutos: ${on} s de trabalho e ${off} s de pausa. Se hoje você fez o treino da sua série, o metabólico dele já vale por este.` }; };
      for (let w = 0; w < 4; w++) {
        const s = w < 2 ? 3 : 4, r = [8, 10, 10, 12][w];
        const c1 = { t: 'Força do abdômen', itens: [['prancha', `${s}×${P} s`], ['deadbug', `3×${r} de cada lado`], ['ponte', `3×${r + 4}`]], n: 'Descanse de 30 a 60 s entre as séries.' };
        R.push({ sem: w + 1, gap: 2, ...(w === 2 ? { t: 'Novo teste de prancha', teste: 1, itens: [['prancha', 'o máximo com boa técnica'], ['deadbug', `2×${r} de cada lado`], ['ponte', `2×${r + 4}`]], n: 'Aqueça antes. O tempo de hoje ajusta as próximas duas semanas.' } : c1) },
          { sem: w + 1, gap: 1, ...met(w) },
          { sem: w + 1, gap: 1, t: 'Força do abdômen, lados', itens: [['pranchalateral', `${w < 2 ? 2 : 3}×${L} s de cada lado`], ['birddog', `3×${r} de cada lado`], ['abducaosolo', `2×${r + 2} de cada lado`]], n: 'Na prancha lateral, pode apoiar o joelho de baixo.' },
          { sem: w + 1, gap: 1, t: 'Caminhada', itens: [['esteira', [20, 25, 30, 30][w] + ' min']], n: 'Na esteira ou na rua, num ritmo em que dá para conversar.' },
          { sem: w + 1, gap: 1, ...c1 }, { sem: w + 1, gap: 1, ...met(w) });
      }
      R.push({ sem: 5, gap: 2, t: 'Teste final', fim: 1, itens: [['prancha', 'o máximo com boa técnica']], n: 'Descansado e aquecido. Compare com o primeiro dia.' }); return R;
    }
  },
  flexoes: {
    nome: '100 flexões', dias: '6 semanas', ritmo: '6 dias por semana, de 5 a 15 min', capa: 'flexao', evita: ['ombro', 'punho', 'cotovelo', 'cervical'], repete: 2,
    chama: 'Flexão quase todo dia, até somar 100 no mesmo dia.',
    sobre: 'Dias fortes, médios e leves se alternam para o ombro e o cotovelo se recuperarem. No último dia você divide as 100 em quantas séries quiser, ao longo do dia.',
    varia: { p: 'Como você vai fazer as flexões?', L: [['flexao', 'No chão'], ['flexaoinclinada', 'Mãos num banco']], dica: 'Escolha a forma em que você faz pelo menos 5 seguidas com boa técnica. Quanto mais alto o apoio, mais fácil. Vale até a parede.' },
    teste: { p: 'Quantas flexões seguidas você faz?', u: 'flexões', um: 'flexão', min: 5, max: 150, dica: 'Pare quando o quadril cair ou o movimento encurtar.' }, alvo: '100 flexões somadas no mesmo dia',
    passos(b, v) {
      const T = [30, 40, 50, 60, 75], f = lim_(Math.round(b * .6), 3, 20), m = lim_(Math.round(b * .5), 3, 15), l = lim_(Math.round(b * .4), 2, 12), R = [];
      const ex = v || 'flexao', forte = w => ({ t: 'Dia forte', itens: [[ex, vezes_(T[w], f, 3, 10)], ['ybrucos', '2×10']], n: 'Descanse de 60 a 90 s. Termine cada série com 2 ou 3 repetições sobrando. Se hoje é dia de Bloco A, faça no lugar de uma variação de supino.' });
      const medio = w => ({ t: 'Dia médio', itens: [[ex, vezes_(T[w] * .6, m, 2, 8)], ['prancha', '2×20 s']], n: 'Descanse 60 s. Ritmo controlado, descendo em 2 segundos.' }), leve = () => ({ t: 'Dia leve', itens: [[ex, '2×' + l]], n: 'Só técnica: corpo em linha reta e movimento completo.' });
      for (let w = 0; w < 5; w++) {
        const te = w === 2 || w === 4;
        R.push({ sem: w + 1, gap: 2, ...(te ? { t: 'Novo teste', teste: 1, itens: [[ex, 'o máximo com boa técnica'], ['ybrucos', '2×10']], n: 'Uma série só, bem feita. O número de hoje ajusta as próximas semanas.' } : forte(w)) }, { sem: w + 1, gap: 1, ...leve() }, { sem: w + 1, gap: 1, ...medio(w) }, { sem: w + 1, gap: 1, ...leve() }, { sem: w + 1, gap: 1, ...forte(w) }, { sem: w + 1, gap: 1, ...leve() });
      }
      R.push({ sem: 6, gap: 2, ...medio(2) }, { sem: 6, gap: 1, ...leve() }, { sem: 6, gap: 1, ...leve() }, { sem: 6, gap: 2, t: 'Dia das 100', fim: 1, fp: 'Quantas flexões você somou hoje?', itens: [[ex, `100 no dia, em séries de ${m}`]], n: 'Divida ao longo do dia, com o descanso que precisar. Se a técnica cair ou algo doer, pare e registre quantas fez.' }); return R;
    }
  },
  barras: {
    nome: '10 barras', dias: '8 semanas', ritmo: '3 dias por semana, de 15 a 25 min', capa: 'barrafixa', evita: ['ombro', 'punho', 'cotovelo', 'cervical'], repete: 2,
    chama: 'Da primeira barra às 10 seguidas.',
    sobre: 'O plano muda conforme o que você faz hoje. Quem ainda não faz nenhuma trabalha para a primeira. Quem já faz algumas trabalha para chegar às 10. Dá para repetir o desafio e continuar de onde parou. Precisa de uma barra fixa e de um elástico ou da máquina de barra assistida.',
    teste: { p: 'Quantas barras seguidas você faz hoje?', u: 'barras', um: 'barra', min: 0, max: 40, dica: 'Do braço esticado até o queixo passar a barra, sem balanço. Se ainda não faz, coloque 0.', ex: 'barrafixa' }, limite: 10, alvo: '10 barras seguidas, ou a primeira para quem começa do zero',
    passos(b) {
      const n = b < 1 ? 0 : b < 4 ? 1 : 2, h = Math.max(1, Math.round(b * .6)), R = [];
      for (let w = 0; w < 8; w++) {
        const f = w >> 1;
        const D = n === 0 ? [
          { t: 'Barra com ajuda', itens: [['graviton', ['4×6', '4×6', '5×5', '5×5'][f]], ['remadauni', '3×10 de cada lado']], n: 'A cada duas semanas, use um pouco menos de ajuda. Descanse 90 s.' },
          { t: 'Descida lenta', itens: [['barranegativa', ['3×2', '4×2', '4×3', '5×3'][f] + ', descendo em 5 s'], ['suspensao', '3×' + [15, 20, 25, 30][f] + ' s']], n: 'Descanse 2 min entre as descidas.' },
          { t: 'Técnica e tronco', itens: [['graviton', '3×8, com mais ajuda'], ['suspensao', '2×' + [15, 20, 25, 30][f] + ' s'], ['deadbug', '3×8 de cada lado']], n: 'Dia mais leve. Capriche no movimento completo.' }
        ] : n === 1 ? [
          { t: 'Barra sem ajuda', itens: [['barrafixa', [6, 8, 8, 10][f] + '×' + Math.max(1, Math.min(h, 2))], ['remadauni', '3×10 de cada lado']], n: 'Poucas repetições e muitas séries. Descanse de 60 a 90 s e pare antes de falhar.' },
          { t: 'Descida lenta', itens: [['barranegativa', ['3×3', '4×3', '4×3', '5×3'][f] + ', descendo em 5 s'], ['suspensao', '2×30 s']], n: 'Descanse 2 min entre as séries.' },
          { t: 'Volume com ajuda', itens: [['barrafixa', '3×1'], ['graviton', ['3×6', '3×8', '4×8', '4×8'][f]], ['deadbug', '3×8 de cada lado']], n: 'Ajuda suficiente para completar todas as repetições.' }
        ] : [
          { t: 'Barra em séries', itens: [['barrafixa', [4, 5, 5, 6][f] + '×' + h], ['remadauni', '3×10 de cada lado']], n: 'Descanse 2 min. Termine cada série com 1 ou 2 repetições sobrando.' },
          { t: 'Volume com ajuda', itens: [['graviton', ['3×8', '3×10', '4×8', '4×10'][f]], ['barranegativa', '2×3, descendo em 5 s'], ['deadbug', '3×8 de cada lado']], n: 'Dia para somar repetições sem chegar ao limite.' },
          { t: 'Escada', itens: [['barrafixa', `${[2, 2, 3, 3][f]} voltas de 1 até ${h}`], ['suspensao', '2×30 s']], n: `Faça 1, descanse 20 s, faça 2, e siga até ${h}. Descanse 3 min entre as voltas.` }
        ];
        if (w === 4) D[0] = { t: 'Novo teste', teste: 1, itens: [['barrafixa', 'o máximo sem balanço'], ['remadauni', '3×10 de cada lado']], n: 'Aqueça os ombros antes. O número de hoje ajusta as próximas semanas.' };
        D.forEach((d, i) => R.push({ sem: w + 1, gap: i ? 2 : 3, ...d }));
      }
      R.push({ sem: 9, gap: 3, t: 'Teste final', fim: 1, itens: [['barrafixa', 'o máximo sem balanço']], n: 'Descansado e aquecido. Uma tentativa bem feita.' }); return R;
    }
  },
  agachamentos: {
    nome: '100 agachamentos', dias: '4 semanas', ritmo: '4 dias por semana, de 10 a 20 min', capa: 'agachlivre', evita: ['joelho', 'quadril', 'lombar', 'tornozelo'], repete: 2,
    chama: 'Pernas fortes para somar 100 no mesmo treino.',
    sobre: 'O agachamento é um dos exercícios base do Sistema Orla. O plano junta volume, controle da descida e trabalho de uma perna por vez.',
    varia: { p: 'Como você vai agachar?', L: [['agachlivre', 'Livre'], ['boxsquat', 'Até tocar num banco']], dica: 'Se ainda falta firmeza na descida, use o banco.' },
    teste: { p: 'Quantos agachamentos seguidos você faz?', u: 'agachamentos', um: 'agachamento', min: 5, max: 200, dica: 'Pare quando perder o controle da descida ou o calcanhar sair do chão.' }, alvo: '100 agachamentos somados no mesmo treino',
    passos(b, v) {
      const T = [40, 55, 70, 85], r = lim_(Math.round(b * .5), 5, 25), c = lim_(Math.round(b * .35), 5, 12), ex = v || 'agachlivre', R = [];
      for (let w = 0; w < 4; w++) {
        const u = [6, 8, 8, 10][w];
        R.push({ sem: w + 1, gap: 2, ...(w === 2 ? { t: 'Novo teste', teste: 1, itens: [[ex, 'o máximo com controle'], ['ponte', '3×15']], n: 'Aqueça antes. O número de hoje ajusta as próximas duas semanas.' } : { t: 'Volume', itens: [[ex, vezes_(T[w], r, 3, 10)], ['ponte', '3×12']], n: 'Descanse 60 s. Se hoje é dia de Bloco B ou de perna, passe para amanhã.' }) },
          { sem: w + 1, gap: 2, t: 'Controle', itens: [[ex, `4×${c}, descendo em 3 s`], ['prancha', '3×20 s']], n: 'Segure 1 segundo embaixo, sem relaxar. Descanse 60 s.' },
          { sem: w + 1, gap: 2, t: 'Volume', itens: [[ex, vezes_(T[w] * .8, r, 3, 8)], ['ponte', '3×15']], n: 'Descanse 60 s.' },
          { sem: w + 1, gap: 1, t: 'Uma perna por vez', itens: [['afundo', `3×${u} de cada lado`], ['abducaosolo', '2×12 de cada lado'], ['panturrilha', '3×12']], n: 'Pode apoiar a mão numa parede. Descanse 60 s.' });
      }
      R.push({ sem: 5, gap: 2, t: 'Dia dos 100', fim: 1, fp: 'Quantos agachamentos você somou?', itens: [[ex, `100 no treino, em séries de ${r}`]], n: 'Descanse o quanto precisar entre as séries. Se a técnica cair ou algo doer, pare e registre quantos fez.' }); return R;
    }
  },
  corrida5k: {
    nome: 'Meus primeiros 5 km', dias: '9 semanas', ritmo: '3 dias por semana, de 30 a 40 min', capa: 'corrida', evita: ['joelho', 'quadril', 'lombar', 'tornozelo'], repete: 2,
    chama: 'Da caminhada aos 5 km, no seu ritmo.',
    sobre: 'Trechos de corrida e caminhada que mudam aos poucos. O ritmo certo é aquele em que você consegue conversar. Se uma semana pesar, repita a sessão. Na rua ou na esteira.',
    teste: { p: 'Quantos minutos você corre hoje sem parar?', u: 'minutos', um: 'minuto', min: 0, max: 60, dica: 'Pode ser um trote leve. Se ainda não corre, coloque 0.', ex: 'corrida' }, alvo: 'Completar 5 km, com caminhada se precisar',
    comeco: b => b < 4 ? 0 : b < 8 ? 9 : 15, limite: 30,
    passos() {
      const C = [[8, 1, 2], [7, 1.5, 2], [6, 2, 2], [5, 4, 2], [4, 6, 2], [3, 8, 2], [2, 12, 2], [1, 22, 0], [1, 28, 0]], mn = x => x === 1.5 ? '1 min 30 s' : x + ' min', R = [];
      C.forEach(([k, c, a], w) => { for (let i = 0; i < 3; i++) R.push({ sem: w + 1, gap: i ? 2 : 3, t: k > 1 ? 'Corrida e caminhada' : 'Corrida contínua', itens: [['corrida', k > 1 ? `${k} vezes: corra ${mn(c)} e caminhe ${mn(a)}` : mn(c) + ' sem parar'], i === 1 ? ['ponte', '2×15'] : ['panturrilha', '2×15']], n: 'Comece e termine com 5 min de caminhada. Corra num ritmo em que dá para conversar.' }); });
      R[R.length - 1] = { sem: 9, gap: 3, t: 'Dia dos 5 km', fim: 1, fp: 'Em quantos minutos você fez os 5 km?', fu: 'minutos', fmin: 15, fmax: 120, itens: [['corrida', '5 km']], n: 'Saia devagar. Caminhar em alguns trechos vale. O objetivo é completar bem.' }; return R;
    }
  },
  mobilidade: {
    nome: 'Corpo solto', dias: '21 dias', ritmo: 'todo dia, cerca de 10 min', capa: 'avancorot', evita: ['ombro', 'quadril', 'joelho', 'punho'], repete: 1,
    chama: 'Dez minutos por dia para se mover melhor.',
    sobre: 'Três rotinas que se revezam: quadril, ombros e coluna, corpo todo. Serve para quem passa o dia sentado e para quem quer chegar mais solto ao treino.',
    teste: { p: 'De 0 a 10, quanto você se sente travado?', u: 'de rigidez', um: 'de rigidez', min: 0, max: 10, dica: '0 é solto e 10 é muito travado.', menor: 1 }, alvo: 'Terminar se sentindo mais solto do que no primeiro dia',
    passos() {
      const R = [];
      for (let d = 0; d < 21; d++) {
        const w = Math.floor(d / 7), s = [40, 45, 60][w], q = [6, 8, 8][w];
        const X = [
          { t: 'Quadril', itens: [['agachprofundo', `2×${q}`], ['avancorot', `2×${q} de cada lado`], ['alongquadril', `2×${s} s de cada lado`], ['alongposterior', `2×${s} s de cada lado`]] },
          { t: 'Ombros e coluna', itens: [['gatocamelo', `2×${q}`], ['wallslide', '2×10'], ['ombrotoalha', '2×10'], ['alongpeitoral', `2×${s} s de cada lado`], ['respiracao', '2 min']] },
          { t: 'Corpo todo', itens: [['gatocamelo', `1×${q}`], ['avancorot', `1×${q} de cada lado`], ['alongquadril', `1×${s} s de cada lado`], ['alongposterior', `1×${s} s de cada lado`], ['alongpeitoral', `1×${s} s de cada lado`], ['respiracao', '2 min']] }
        ][d % 3];
        R.push({ sem: w + 1, gap: 1, ...X, n: 'Devagar e respirando. Alongar pode dar tensão, nunca dor.' });
      }
      Object.assign(R[20], { fim: 1, fp: 'De 0 a 10, quanto você se sente travado hoje?' }); return R;
    }
  }
};
/* Quem precisa passar pelo professor antes: condição de saúde, 65 anos ou mais, dor na região que o desafio exige */
function motivoDesafio(id, a) {
  const D = DESAFIOS[id], r = (a.limites || []).filter(x => D.evita.indexOf(x) >= 0), L = [];
  if (cuidadoAlto(a)) L.push('Condição de saúde, dor forte ou idade na avaliação'); else if ((a.saude || []).length) L.push('Condição de saúde na avaliação'); else if (a.idade >= 65) L.push('65 anos ou mais');
  if (r.length) L.push('Dor ou limitação: ' + r.map(x => rotulo('limites', x).toLowerCase()).join(', '));
  return L.join('. ');
}
