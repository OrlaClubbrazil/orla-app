/**
 * CHAMADA ORLA · Orla Club Brazil
 * App de chamada dos professores: alunos, turmas, presença,
 * WhatsApp para faltantes e relatórios por período.
 * Os dados ficam nesta planilha, na conta orla.funcional.
 *
 * Só altere o bloco CONFIG abaixo.
 */
const CONFIG = {
  FUSO: 'America/Sao_Paulo',
  FALTAS_ALERTA: 3,          // (turmas especiais) faltas seguidas que acendem o alerta
  DIAS_ALERTA: 7,
  META_SEMANA: 2,            // treinos por semana esperados no resumo semanal; DIAS_ALERTA = dias sem treinar que acendem o alerta
  HORAS_SESSAO: 24 * 30,     // professor fica logado por 30 dias no celular
  // Mensagem para quem faltou. {nome} = primeiro nome do aluno, {prof} = professor, {dia} = 'de hoje', 'de ontem', 'de segunda (07/12)'...
  MSG_FALTA: 'Oi, {nome}! Aqui é {prof}, do Orla. Sentimos sua falta no treino {dia}. Está tudo bem por aí? Quando quiser, te esperamos na praia.',
  // Quando o professor adiciona o aluno ao seu bloco
  MSG_BLOCO: 'Oi, {nome}! Aqui é {prof}, do Orla. A partir de agora eu acompanho seu treino no clube. Qualquer dúvida, é só me chamar por aqui.',
  // Mensagem para quem está com várias faltas seguidas
  // Pontuação anual (ranking feminino e masculino). Bioimpedância conta só a participação, nunca os valores.
  PONTOS: {
    TREINO: 10,            // cada dia de treino: presença na chamada, corrida lançada ou foto do aluno no mural (1 por dia)
    META_MES: 8,           // treinos no mês para ganhar o bônus de constância
    BONUS_MES: 30,
    AVALIACAO: 20,         // cada avaliação de força feita
    BIO: 10,               // cada bioimpedância feita
    RECORDE_POR_PCT: 2,    // por exercício: 2 pontos por 1% acima do melhor resultado anterior
    RECORDE_MAX: 20,       // teto por exercício em cada avaliação
    POST: 5,               // foto no mural: 1 por dia pontuada (qualquer dia, inclusive fora da aula)
    INDICACAO: 5,          // Chame um amigo: cada convite enviado pelo app (até INDICACAO_MES por mês; não dá para conferir o envio)
    INDICACAO_MES: 3,
    EXPERIMENTAL: 50,      // amigo indicado fez aula experimental (a equipe confirma)
    MATRICULA: 100,        // amigo indicado fechou matrícula (a equipe confirma)
    DESAFIO: 10,           // topar o desafio do ano: uma vez por ano (valor proposto, aguardando o Pedro)
    INICIO: '2027-01-01',  // início da temporada (Pedro, 11/12: lançamento em janeiro/2027; antes disso é teste e não pontua)
    TESTE_3K: 0            // corrida: pontos só por fazer o teste de 3 km (Pedro, 10/12: só presença e evolução pontuam)
  },
  SORTEIO_HORA: 8,         // sorteio automático no dia 1º de cada mês, por volta desta hora (Pedro, 11/12)
  SORTEIO_ALUNOS_VEEM: true, // vencedor aparece para os alunos no app (nome curto)
  SORTEIO_RECADO_DIAS: 10,  // anúncio do sorteado fica no mural de recados até este dia do mês
  SABADO_FECHA: 20,        // check-in da aula de sábado fecha na sexta a partir desta hora (Pedro, 11/12: 20h, sem limite de vagas)
  CORRIDAS_DIA: 3,         // limite de corridas lançadas por aluno por dia
  POSTS_DIA: 5,            // limite de fotos por pessoa por dia (antispam)
  MSG_ALERTA: 'Oi, {nome}! Aqui é {prof}, do Orla. Faz alguns treinos que a gente não se vê e queria saber como você está. Se a rotina apertou, me conta que a gente ajusta horário ou treino com você.'
};

const ABAS = {
  Professores: ['Nome', 'PIN', 'Perfil', 'Ativo'],
  Turmas: ['ID', 'Turma', 'Professor', 'Dias', 'Horário', 'Ativa', 'Tipo'],
  Alunos: ['ID', 'Nome', 'Telefone', 'Turma', 'Ativo', 'Desde', 'Cadastrado por', 'PIN aluno', 'Sexo', 'Nível', 'Modalidade', 'Professor', 'Nascimento'],
  // Períodos: id:M (manhã, antes das 12h), id:T (tarde, 12h-17h59) ou id:N (noite), pela hora em que o professor marcou
  Chamadas: ['Data', 'Turma', 'IDs presentes', 'Presentes', 'Professor', 'Atualizado em', 'Km do grupo', 'Períodos'],
  // Carga (kg) para 4 a 6 repetições nos 5 exercícios base
  Avaliacoes: ['ID', 'Data', 'Aluno', 'Terra', 'Remada curvada', 'Agachamento', 'Supino', 'Hip thrust', 'Observação', 'Professor'],
  // Mural de fotos. Autor = A:<id do aluno> ou P:<professor>. Curtidas = autores separados por vírgula.
  Mural: ['ID', 'Data', 'Hora', 'Autor', 'Legenda', 'Arquivo', 'Situação', 'Curtidas'],
  Comentarios: ['ID', 'Post', 'Data', 'Hora', 'Autor', 'Texto', 'Situação'],
  // Orla Running Club: corridas lançadas pelo aluno (km + tempo; pace calculado) e teste de 3 km registrado pela equipe
  Corridas: ['ID', 'Data', 'Aluno', 'Km', 'Tempo', 'Pace (min/km)', 'Origem', 'Situação', 'Registrado em'],
  Testes3km: ['ID', 'Data', 'Aluno', 'Tempo', 'Observação', 'Professor'],
  // Check-in da aula de sábado: uma linha por aluno e sábado. Resposta = Vou / Não vou. Por = aluno ou nome do professor.
  Recados: ['ID', 'Publicado em', 'Por', 'Recado', 'Fixado até', 'Apagado'],
  Indicacoes: ['ID', 'Data', 'Aluno', 'Tipo', 'Amigo', 'Registrado por'],
  Desafios: ['Aluno', 'Ano', 'Treinos por semana', 'Entrou em', 'Atualizado em'],
  Avatares: ['Chave', 'Foto', 'Atualizado em'],
  Sorteios: ['Mês', 'Sorteado em', 'Vencedor (ID)', 'Vencedor', 'Treinos no mês', 'Participantes', 'Lista de participantes'],
  Sabado: ['Data do sábado', 'Aluno', 'Nome', 'Resposta', 'Atualizado em', 'Por'],
  Bio: ['ID', 'Data', 'Aluno', 'Peso (kg)', 'Gordura (%)', 'Massa gorda (kg)', 'Massa muscular (kg)', 'Músculo esquelético (kg)', 'Água (%)', 'Gordura visceral', 'Taxa metabólica (kcal)', 'Arquivo', 'Professor']
};
const EXERCICIOS = [['terra', 'Terra'], ['remada', 'Remada curvada'], ['agachamento', 'Agachamento'], ['supino', 'Supino'], ['hip', 'Hip thrust']];
const MEDIDAS_BIO = [['peso', 'Peso', 'kg'], ['gordura', 'Gordura', '%'], ['massaGorda', 'Massa gorda', 'kg'], ['massaMuscular', 'Massa muscular', 'kg'], ['musculoEsq', 'Músculo esquelético', 'kg'], ['agua', 'Água', '%'], ['visceral', 'Gordura visceral', ''], ['tmb', 'Taxa metabólica', 'kcal']];
const PASTA_MURAL = 'Chamada Orla · Fotos do mural';
const PASTA_BIO = 'Chamada Orla · Relatórios de bioimpedância (confidencial)';

/* ---------- entrada ---------- */

function doGet() {
  return HtmlService.createHtmlOutputFromFile('App')
    .setTitle('Orla Club Brazil')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .addMetaTag('mobile-web-app-capable', 'yes')
    .addMetaTag('apple-mobile-web-app-capable', 'yes')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
}

/* API para a tela hospedada fora do Google (fetch POST com texto JSON) */
const API = ['entrar', 'carregar', 'abrirChamada', 'salvarChamada', 'salvarAluno', 'salvarTurma', 'salvarProfessor', 'relatorio',
  'historicoAluno', 'salvarAvaliacao', 'salvarBio', 'acessoAluno', 'entrarAluno', 'meuPainel', 'verArquivo', 'ranking', 'mural', 'fotoMural', 'postar', 'curtir', 'moderarPost', 'comentarios', 'comentar', 'apagarComentario',
  'minhaCorrida', 'registrarCorrida', 'apagarCorrida', 'salvarTeste3k', 'turmasCadastro', 'cadastrarAluno', 'salvarCodigo',
  'sabadoAluno', 'responderSabado', 'listaSabado', 'marcarSabado', 'assumirAluno', 'lerBio', 'moverBloco', 'recados', 'publicarRecado', 'apagarRecado', 'salvarNascimento', 'registrarConvite', 'registrarIndicacao', 'indicacoesAluno', 'salvarAvatar', 'fotosAlunos', 'soltarAluno', 'meuAno', 'entrarDesafio'];
function doPost(e) {
  let out;
  try {
    const req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (API.indexOf(req.fn) < 0) throw new Error('Função inválida.');
    out = { ok: true, r: globalThis[req.fn].apply(null, req.args || []) };
  } catch (err) {
    out = { ok: false, erro: String(err && err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/** Rode UMA vez (e de novo depois de cada atualização): cria ou completa as abas. */
function instalar() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(ABAS).forEach(nome => {
    let aba = ss.getSheetByName(nome);
    if (!aba) aba = ss.insertSheet(nome);
    aba.getRange(1, 1, 1, ABAS[nome].length).setValues([ABAS[nome]])
      .setFontWeight('bold').setBackground('#111111').setFontColor('#ffffff');
    aba.setFrozenRows(1);
    aba.getRange('A:Z').setNumberFormat('@'); // tudo como texto: datas e telefones não se deformam
  });
  const prof = ss.getSheetByName('Professores');
  if (prof.getLastRow() < 2) {
    // PINs provisórios aleatórios: veja na aba Professores e troque no primeiro acesso (aba Equipe do app)
    [['Pedro', 'direção'], ['Nicolas', 'direção'], ['Douglas', 'professor'], ['Estagiário', 'professor']]
      .forEach(r => prof.appendRow([r[0], String(Math.floor(1000 + Math.random() * 9000)), r[1], 'Sim']));
  }
  const tur = ss.getSheetByName('Turmas');
  if (tur.getLastRow() < 2) {
    // Turmas iniciais de exemplo: ajuste nomes, dias e professores na aba Equipe
    [['T6', 'Manhã 6h', 'Douglas', 'seg,ter,qua,qui,sex', '06:00'], ['T7', 'Manhã 7h', 'Estagiário', 'seg,ter,qua,qui,sex', '07:00'], ['T19', 'Noite 19h', 'Douglas', 'seg,ter,qua,qui,sex', '19:00']]
      .forEach(r => tur.appendRow(r.concat('Sim')));
  }
  // Bloco do professor: aluno sem professor fica em "Sem professor" até um professor adicioná-lo (sem herdar da turma antiga).
  // Aula de sábado (aberta a todos, por lista de check-in): cria a turma se ainda não existir. A direção define o professor na aba Equipe.
  if (!turmas_().some(t => t.tipo === 'Sábado')) tur.appendRow(['TSAB', 'Sábado 7h', '', 'sáb', '07:00', 'Sim', 'Sábado']);
  const padrao = ss.getSheetByName('Sheet1') || ss.getSheetByName('Página1') || ss.getSheetByName('Folha1');
  if (padrao && ss.getSheets().length > 1 && padrao.getLastRow() === 0) ss.deleteSheet(padrao);
  segredo_();
  ligarSorteioAutomatico();
  return 'Pronto. Os PINs provisórios estão na aba Professores: troque todos no primeiro acesso (aba Equipe do app).';
}

/* ---------- acesso ---------- */

function entrar(nome, pin) {
  nome = String(nome || '').trim();
  const cache = CacheService.getScriptCache();
  const chave = 'tent_' + nome.toLowerCase();
  const tent = Number(cache.get(chave) || 0);
  if (tent >= 5) throw new Error('Muitas tentativas. Espere 10 minutos.');
  const p = professores_().find(x => x.nome.toLowerCase() === nome.toLowerCase() && x.ativo);
  if (!p || !p.pin || p.pin !== pinN_(pin)) {
    cache.put(chave, String(tent + 1), 600);
    throw new Error('Nome ou PIN não conferem.');
  }
  cache.remove(chave);
  const exp = Date.now() + CONFIG.HORAS_SESSAO * 3600e3;
  const base = p.nome + '|' + exp;
  return { token: Utilities.base64EncodeWebSafe(base) + '.' + assinar_(base), nome: p.nome, direcao: p.direcao };
}

function sessao_(token) {
  const [b, sig] = String(token || '').split('.');
  if (!b || !sig) throw new Error('SESSAO');
  const base = Utilities.newBlob(Utilities.base64DecodeWebSafe(b)).getDataAsString();
  if (assinar_(base) !== sig) throw new Error('SESSAO');
  if (base.indexOf('ALUNO:') === 0) throw new Error('SESSAO');
  const [nome, exp] = base.split('|');
  if (Date.now() > Number(exp)) throw new Error('SESSAO');
  const p = professores_().find(x => x.nome === nome && x.ativo);
  if (!p) throw new Error('SESSAO');
  return p;
}

function assinar_(s) {
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(s, segredo_()));
}

function segredo_() {
  const pr = PropertiesService.getScriptProperties();
  let s = pr.getProperty('SEGREDO');
  if (!s) { s = Utilities.getUuid() + Utilities.getUuid(); pr.setProperty('SEGREDO', s); }
  return s;
}

/* ---------- leitura ---------- */

function aba_(n) { return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(n); }
function linhas_(n) {
  const a = aba_(n);
  if (!a || a.getLastRow() < 2) return [];
  return a.getRange(2, 1, a.getLastRow() - 1, ABAS[n].length).getDisplayValues();
}
const sim_ = v => !/^(n|não|nao|0|false)$/i.test(String(v).trim());

function professores_() {
  return linhas_('Professores').filter(r => r[0]).map(r => ({
    nome: String(r[0]).trim(), pin: pinN_(r[1]),
    direcao: /dire/i.test(r[2]), ativo: sim_(r[3])
  }));
}
function turmas_() {
  return linhas_('Turmas').filter(r => r[0]).map(r => ({ id: r[0], nome: r[1], prof: String(r[2]).trim(), dias: r[3], horario: r[4], ativa: sim_(r[5]), tipo: tipo_(r[6]) }));
}
function alunos_() {
  return linhas_('Alunos').filter(r => r[0]).map(r => ({ id: r[0], nome: r[1], tel: r[2], turma: r[3], ativo: sim_(r[4]), desde: r[5], por: r[6], pin: pinN_(r[7]), sexo: r[8], nivel: r[9], modalidade: modalidade_(r[10]), professor: String(r[11] || '').trim(), nasc: nasc_(r[12]) }));
}
// Período pela hora (fuso de São Paulo): M manhã (<12h), T tarde (12h-17h59), N noite
function periodoHora_(h) { h = Number(h); return h < 12 ? 'M' : h < 18 ? 'T' : 'N'; }
function lerPer_(txt) { const m = {}; String(txt || '').split(/[;,]/).forEach(x => { const [i, v] = x.split(':'); if (i && v) m[i.trim()] = v.trim(); }); return m; }
function chamadas_() {
  const hor = {};
  turmas_().forEach(t => { const h = String(t.horario || '').match(/^(\d{1,2})/); if (h) hor[t.id] = periodoHora_(h[1]); });
  return linhas_('Chamadas').filter(r => r[0]).map(r => {
    const per = lerPer_(r[7]), ids = String(r[2]).split(',').filter(Boolean);
    ids.forEach(i => { if (!per[i] && hor[r[1]]) per[i] = hor[r[1]]; });   // chamadas antigas: período da turma
    return { data: r[0], turma: r[1], ids, prof: r[4], km: lerNum_(r[6]) || 0, per };
  });
}
// Funcional (padrão), Corrida ou Ambos
function modalidade_(v) { v = String(v || '').trim(); return /^amb/i.test(v) ? 'Ambos' : /^corr/i.test(v) ? 'Corrida' : 'Funcional'; }
function tipo_(v) { v = String(v || '').trim(); return /^corr/i.test(v) ? 'Corrida' : /^s[aá]b/i.test(v) ? 'Sábado' : 'Funcional'; }
const corre_ = a => a.modalidade === 'Corrida' || a.modalidade === 'Ambos';
// Turma de corrida reúne quem é da corrida ou de ambos, mesmo que a turma de cadastro seja outra
// Aula de sábado é aberta a todos os alunos ativos
function alunoNaTurma_(a, t) { return a.turma === t.id || (t.tipo === 'Corrida' && corre_(a)) || t.tipo === 'Sábado'; }

// Horário é livre e todos os professores dão aula juntos: todos veem as turmas (só as especiais, sábado e corrida, são usadas).
// O vínculo é aluno -> professor (o "bloco"). A chamada do dia a dia é a lista do bloco, na "turma" GERAL.
const GERAL = 'GERAL';
function turmasVisiveis_(p) { return turmas_(); }
const doBloco_ = (p, a) => !!a.professor && a.professor.toLowerCase() === p.nome.toLowerCase();
// Direção vê todos; professor vê o seu bloco e os novos ainda sem professor
const vejo_ = (p, a) => p.direcao || doBloco_(p, a) || !a.professor;

/** Tudo o que o app precisa ao abrir. */
function carregar(token) {
  const p = sessao_(token);
  const turmas = turmasVisiveis_(p), todos = alunos_();
  const alunos = todos.filter(a => vejo_(p, a)).map(a => Object.assign({}, a, { pin: undefined, temAcesso: !!a.pin }));
  // Dos outros blocos só o necessário para marcar presença (aluno pode treinar com qualquer professor)
  const outros = todos.filter(a => !vejo_(p, a)).map(a => ({ id: a.id, nome: a.nome, professor: a.professor, modalidade: a.modalidade, ativo: a.ativo, turma: a.turma }));
  const out = { eu: { nome: p.nome, direcao: p.direcao }, turmas, alunos, outros, msg: { falta: CONFIG.MSG_FALTA, alerta: CONFIG.MSG_ALERTA, bloco: CONFIG.MSG_BLOCO }, alertaFaltas: CONFIG.FALTAS_ALERTA, alertaDias: CONFIG.DIAS_ALERTA, metaSemana: CONFIG.META_SEMANA };
  try { out.sorteio = vencedor_(mesAnteriorPts(hojePts_().slice(0, 7)), false); } catch (e) { }   // aviso do último sorteio para a equipe
  out.professores = professores_().filter(x => x.ativo).map(x => x.nome);
  if (p.direcao) { out.equipe = professores_().map(x => ({ nome: x.nome, direcao: x.direcao, ativo: x.ativo })); out.codigo = codigoClube_(); }
  return out;
}

/** Presentes já marcados numa data/turma. */
function abrirChamada(token, data, turmaId) {
  sessao_(token);
  const c = chamadas_().filter(x => x.data === data);
  const daTurma = c.find(x => x.turma === turmaId);
  const outras = new Set();
  c.filter(x => x.turma !== turmaId).forEach(x => x.ids.forEach(i => outras.add(i)));
  return { presentes: daTurma ? daTurma.ids : [], feita: !!daTurma, por: daTurma ? daTurma.prof : '', emOutraTurma: [...outras], km: daTurma ? daTurma.km : 0 };
}

/* ---------- escrita ---------- */

function comTrava_(fn) {
  const l = LockService.getScriptLock();
  l.waitLock(20000);
  try { return fn(); } finally { l.releaseLock(); }
}
function limpo_(v) {
  let s = String(v == null ? '' : v).trim().slice(0, 120);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

// lista = ids que este professor estava vendo na tela: só eles podem ser desmarcados; marcações de outros professores no mesmo dia ficam.
function salvarChamada(token, data, turmaId, ids, km, lista) {
  const p = sessao_(token);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) throw new Error('Data inválida.');
  if (turmaId !== GERAL && !turmas_().some(t => t.id === turmaId)) throw new Error('Turma não encontrada.');
  const nomes = {};
  alunos_().forEach(a => nomes[a.id] = a.nome);
  ids = [...new Set((ids || []).map(String).filter(i => nomes[i]))];
  const agora = Utilities.formatDate(new Date(), CONFIG.FUSO, 'dd/MM/yyyy HH:mm');
  const kmG = km == null || km === '' ? '' : num_(km);
  if (kmG !== '' && Number(kmG) > 60) throw new Error('Percurso do grupo acima de 60 km?');
  const hoje = Utilities.formatDate(new Date(), CONFIG.FUSO, 'yyyy-MM-dd');
  const perAgora = data === hoje ? periodoHora_(Utilities.formatDate(new Date(), CONFIG.FUSO, 'H')) : '';
  const perTxt = (lista_, antes) => lista_.map(i => i + ':' + (antes[i] || perAgora)).filter(x => !/:$/.test(x)).join(';');
  const linha = [data, turmaId, ids.join(','), ids.map(i => nomes[i]).join(', '), p.nome, agora, kmG, perTxt(ids, {})];
  return comTrava_(() => {
    const a = aba_('Chamadas');
    const n = a.getLastRow() - 1;
    if (n > 0) {
      const chaves = a.getRange(2, 1, n, 8).getDisplayValues();
      for (let i = chaves.length - 1; i >= 0; i--) {
        if (chaves[i][0] === data && chaves[i][1] === turmaId) {
          if (Array.isArray(lista)) {
            const vi = new Set(lista.map(String));
            const final = [...new Set(String(chaves[i][2]).split(',').filter(x => x && nomes[x] && !vi.has(x)).concat(ids))];
            const profs = [...new Set(String(chaves[i][4]).split(',').map(x => x.trim()).filter(Boolean).concat(p.nome))].join(', ');
            linha.splice(2, 3, final.join(','), final.map(x => nomes[x]).join(', '), profs);
            ids = final;
          }
          linha[7] = perTxt(ids, lerPer_(chaves[i][7]));
          a.getRange(i + 2, 1, 1, linha.length).setValues([linha]);
          return { ok: true, total: ids.length, hora: agora };
        }
      }
    }
    a.appendRow(linha);
    return { ok: true, total: ids.length, hora: agora };
  });
}

// Data de nascimento: guarda 'AAAA-MM-DD' (aceita também DD/MM/AAAA). Vazio ou inválido = ''.
function nasc_(v) {
  v = String(v == null ? '' : v).trim(); let m;
  if ((m = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) v = [m[1], m[2], m[3]];
  else if ((m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))) v = [m[3], m[2], m[1]];
  else return '';
  const [y, mo, d] = v.map(Number), ano = +Utilities.formatDate(new Date(), CONFIG.FUSO, 'yyyy');
  if (y < ano - 100 || y > ano - 5 || mo < 1 || mo > 12 || d < 1 || d > 31) return '';
  return y + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0');
}
function salvarAluno(token, al) {
  const p = sessao_(token);
  const nome = limpo_(al.nome);
  if (!nome) throw new Error('Informe o nome.');
  const tel = String(al.tel || '').replace(/\D/g, '');
  if (tel && (tel.length < 10 || tel.length > 13)) throw new Error('Telefone com DDD, ex.: 27 99999-9999.');
  if (al.turma && !turmas_().some(t => t.id === al.turma)) al.turma = '';
  const profs = professores_().map(x => x.nome);
  // Direção escolhe qualquer professor; o professor só coloca no próprio bloco (ou mantém o que já está)
  const pedido = String(al.professor || '').trim();
  return comTrava_(() => {
    const a = aba_('Alunos');
    if (al.id) {
      const ex = alunos_().find(x => x.id === al.id);
      if (!ex) throw new Error('Aluno não encontrado.');
      if (!vejo_(p, ex)) throw new Error('Este aluno é de outro bloco.');
      const prof = p.direcao ? (profs.indexOf(pedido) >= 0 ? pedido : '') : (pedido.toLowerCase() === p.nome.toLowerCase() ? p.nome : ex.professor);
      const ids = a.getRange(2, 1, a.getLastRow() - 1, 1).getDisplayValues().map(r => r[0]);
      const i = ids.indexOf(al.id);
      a.getRange(i + 2, 2, 1, 4).setValues([[nome, tel, al.turma || '', al.ativo === false ? 'Não' : 'Sim']]);
      a.getRange(i + 2, 9, 1, 5).setValues([[limpo_(al.sexo), limpo_(al.nivel), modalidade_(al.modalidade), prof, nasc_(al.nasc) || ex.nasc || '']]);
      return al.id;
    }
    const prof = p.direcao ? (profs.indexOf(pedido) >= 0 ? pedido : '') : p.nome;
    const id = 'A' + Utilities.getUuid().slice(0, 6).toUpperCase();
    a.appendRow([id, nome, tel, al.turma || '', 'Sim', Utilities.formatDate(new Date(), CONFIG.FUSO, 'yyyy-MM-dd'), p.nome, '', limpo_(al.sexo), limpo_(al.nivel), modalidade_(al.modalidade), prof, nasc_(al.nasc)]);
    return id;
  });
}

/** Professor coloca um aluno novo (sem professor) no seu bloco. */
function assumirAluno(token, alunoId) {
  const p = sessao_(token);
  return comTrava_(() => {
    const ex = alunos_().find(x => x.id === alunoId);
    if (!ex) throw new Error('Aluno não encontrado.');
    if (ex.professor && !doBloco_(p, ex) && !p.direcao) throw new Error('Este aluno já está no bloco de ' + ex.professor + '.');
    const a = aba_('Alunos');
    const ids = a.getRange(2, 1, a.getLastRow() - 1, 1).getDisplayValues().map(r => r[0]);
    a.getRange(ids.indexOf(alunoId) + 2, 12).setValue(p.nome);
    return { ok: true, professor: p.nome };
  });
}

/** Tira o aluno do bloco (volta para "Sem professor"). Professor só tira do próprio bloco; direção tira de qualquer um. */
function soltarAluno(token, alunoId) {
  const p = sessao_(token);
  return comTrava_(() => {
    const ex = alunos_().find(x => x.id === alunoId);
    if (!ex) throw new Error('Aluno não encontrado.');
    if (!p.direcao && !doBloco_(p, ex)) throw new Error('Este aluno não está no seu bloco.');
    const a = aba_('Alunos');
    const ids = a.getRange(2, 1, a.getLastRow() - 1, 1).getDisplayValues().map(r => r[0]);
    a.getRange(ids.indexOf(alunoId) + 2, 12).setValue('');
    return { ok: true };
  });
}

/** Direção passa alunos de um bloco para outro professor (rodízio). ids = só esses alunos; vazio = todos do bloco. */
function moverBloco(token, de, para, ids) {
  const p = sessao_(token);
  if (!p.direcao) throw new Error('Só a direção troca blocos.');
  const prof = professores_().find(x => x.ativo && x.nome.toLowerCase() === String(para || '').toLowerCase());
  if (!prof) throw new Error('Escolha o professor que vai receber.');
  de = String(de || '').toLowerCase();
  const so = Array.isArray(ids) && ids.length ? new Set(ids.map(String)) : null;
  return comTrava_(() => {
    const a = aba_('Alunos');
    if (a.getLastRow() < 2) return { movidos: 0 };
    const rg = a.getRange(2, 1, a.getLastRow() - 1, 12), v = rg.getDisplayValues();
    let n = 0;
    const col = v.map(r => {
      const mover = r[0] && String(r[11]).trim().toLowerCase() === de && (!so || so.has(r[0]));
      if (mover) n++;
      return [mover ? prof.nome : r[11]];
    });
    if (n) a.getRange(2, 12, v.length, 1).setValues(col);
    return { movidos: n, para: prof.nome };
  });
}

function salvarTurma(token, t) {
  const p = sessao_(token);
  if (!p.direcao) throw new Error('Só a direção cria turmas.');
  const nome = limpo_(t.nome);
  if (!nome) throw new Error('Informe o nome da turma.');
  return comTrava_(() => {
    const a = aba_('Turmas');
    const vals = [nome, limpo_(t.prof), limpo_(t.dias), limpo_(t.horario), t.ativa === false ? 'Não' : 'Sim', tipo_(t.tipo)];
    if (t.id) {
      const ids = a.getRange(2, 1, Math.max(a.getLastRow() - 1, 1), 1).getDisplayValues().map(r => r[0]);
      const i = ids.indexOf(t.id);
      if (i < 0) throw new Error('Turma não encontrada.');
      a.getRange(i + 2, 2, 1, 6).setValues([vals]);
      return t.id;
    }
    const id = 'T' + Utilities.getUuid().slice(0, 4).toUpperCase();
    a.appendRow([id].concat(vals));
    return id;
  });
}

function salvarProfessor(token, x) {
  const p = sessao_(token);
  if (!p.direcao) throw new Error('Só a direção gerencia a equipe.');
  const nome = limpo_(x.nome);
  if (!nome) throw new Error('Informe o nome.');
  if (x.pin && !/^\d{4,8}$/.test(String(x.pin))) throw new Error('PIN de 4 a 8 números.');
  return comTrava_(() => {
    const a = aba_('Professores');
    const nomes = a.getRange(2, 1, Math.max(a.getLastRow() - 1, 1), 1).getDisplayValues().map(r => String(r[0]).toLowerCase());
    const i = nomes.indexOf(nome.toLowerCase());
    if (i >= 0) {
      const r = i + 2;
      if (x.pin) a.getRange(r, 2).setValue(String(x.pin));
      a.getRange(r, 3, 1, 2).setValues([[x.direcao ? 'direção' : 'professor', x.ativo === false ? 'Não' : 'Sim']]);
    } else {
      if (!x.pin) throw new Error('Defina um PIN para o novo professor.');
      a.appendRow([nome, String(x.pin), x.direcao ? 'direção' : 'professor', 'Sim']);
    }
    return true;
  });
}

/* ---------- relatório ---------- */

/**
 * Relatório do bloco (horário livre): para cada aluno do bloco (direção: todos), treinos no período,
 * atividades extras, último treino e dias sem treinar. Dia a dia: quem treinou em cada dia com chamada.
 * Aula de sábado (lista): quem confirmou e não foi.
 */
function relatorio(token, ini, fim) {
  const p = sessao_(token);
  const todos = alunos_(), porId = {};
  todos.forEach(a => porId[a.id] = a);
  const alunos = todos.filter(a => a.ativo && (p.direcao || doBloco_(p, a)));
  const ch = chamadas_();
  const tipoT = {};
  turmas_().forEach(t => tipoT[t.id] = t.tipo);
  const extra = {};
  atividadesPts(corridas_(), postsVisiveis_().filter(r => r[3].indexOf('A:') === 0).map(r => ({ aluno: r[3].slice(2), data: r[1] })))
    .forEach(x => (extra[x.ids[0]] = extra[x.ids[0]] || []).push(x.data));
  const hoje = Utilities.formatDate(new Date(), CONFIG.FUSO, 'yyyy-MM-dd');
  const diasEntre = (a, b) => Math.round((new Date(b + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / 864e5);
  const linhas = alunos.map(a => {
    const meus = new Set(), perDia = {};
    let ultima = '';
    ch.forEach(c => {
      if (c.ids.indexOf(a.id) < 0) return;
      if (c.data >= ini && c.data <= fim) { meus.add(c.data); if (c.per[a.id] && !perDia[c.data]) perDia[c.data] = c.per[a.id]; }
      if (c.data > ultima && c.data <= hoje) ultima = c.data;
    });
    const ex = (extra[a.id] || []);
    const extras = [...new Set(ex.filter(d => d >= ini && d <= fim && !meus.has(d)))].length;
    ex.forEach(d => { if (d > ultima && d <= hoje) ultima = d; });
    const desde = ultima || (dataOk2_(a.desde) ? a.desde : '');
    return { id: a.id, nome: a.nome, tel: a.tel, professor: a.professor, treinos: meus.size, extras, ultima, semTreino: desde ? diasEntre(desde, hoje) : null,
      dias: [...meus].sort().map(d => ({ data: d, per: perDia[d] || '' })) };
  });
  // Dia a dia: une as listas do dia (bloco, sábado, corrida); quem é do relatório fica marcado
  const dia = {};
  ch.filter(c => c.data >= ini && c.data <= fim).forEach(c => {
    const d = dia[c.data] = dia[c.data] || { data: c.data, ids: new Set(), per: {}, profs: new Set(), naoVieram: [] };
    c.ids.forEach(i => { d.ids.add(i); if (c.per[i] && !d.per[i]) d.per[i] = c.per[i]; });
    String(c.prof).split(',').map(x => x.trim()).filter(Boolean).forEach(x => d.profs.add(x));
    if (tipoT[c.turma] === 'Sábado') confirmados_(c.data).forEach(i => { if (c.ids.indexOf(i) < 0 && porId[i] && porId[i].ativo) d.naoVieram.push({ id: i, nome: porId[i].nome, tel: porId[i].tel, professor: porId[i].professor }); });
  });
  const dias = Object.keys(dia).sort().map(k => {
    const d = dia[k];
    return { data: k, profs: [...d.profs], foram: [...d.ids].filter(i => porId[i]).map(i => ({ id: i, nome: porId[i].nome, professor: porId[i].professor, per: d.per[i] || '' })).sort((x, y) => x.nome.localeCompare(y.nome, 'pt')), naoVieram: d.naoVieram };
  });
  return { ini, fim, linhas, dias, chamadas: dias.length };
}
function dataOk2_(d) { return /^\d{4}-\d{2}-\d{2}$/.test(String(d || '')); }

/* ---------- avaliações e bioimpedância (professor) ---------- */

function alunoVisivel_(p, alunoId) {
  const a = alunos_().find(x => x.id === alunoId);
  if (!a) throw new Error('Aluno não encontrado.');
  if (!vejo_(p, a)) throw new Error('Aluno de outro bloco.');
  return a;
}
function num_(v) {
  if (v === '' || v == null) return '';
  const n = Number(String(v).replace(',', '.'));
  if (!isFinite(n) || n < 0 || n > 5000) throw new Error('Número inválido: ' + v);
  return String(Math.round(n * 10) / 10);
}
function dataOk_(d) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d))) throw new Error('Data inválida.');
  return String(d);
}
function lerNum_(v) {
  if (v === '' || v == null) return null;
  const n = Number(String(v).replace(',', '.'));
  return isFinite(n) ? n : null;
}
function avaliacoes_(alunoId) {
  return linhas_('Avaliacoes').filter(r => r[0] && r[2] === alunoId).map(r => {
    const o = { id: r[0], data: r[1], obs: r[8], prof: r[9] };
    EXERCICIOS.forEach(([k], i) => o[k] = lerNum_(r[3 + i]));
    return o;
  }).sort((a, b) => a.data < b.data ? -1 : 1);
}
function bios_(alunoId) {
  return linhas_('Bio').filter(r => r[0] && r[2] === alunoId).map(r => {
    const o = { id: r[0], data: r[1], arquivo: !!r[11], prof: r[12] };
    MEDIDAS_BIO.forEach(([k], i) => o[k] = lerNum_(r[3 + i]));
    return o;
  }).sort((a, b) => a.data < b.data ? -1 : 1);
}

function historicoAluno(token, alunoId) {
  const p = sessao_(token);
  alunoVisivel_(p, alunoId);
  const a = alunos_().find(x => x.id === alunoId);
  return { avaliacoes: avaliacoes_(alunoId), bios: bios_(alunoId), modalidade: a.modalidade, corrida: resumoCorrida(alunoId, dadosCorrida_(), hojePts_()) };
}

function salvarAvaliacao(token, av) {
  const p = sessao_(token);
  alunoVisivel_(p, av.alunoId);
  const vals = EXERCICIOS.map(([k]) => num_(av[k]));
  if (vals.every(v => v === '')) throw new Error('Preencha ao menos um exercício.');
  return comTrava_(() => {
    const id = 'V' + Utilities.getUuid().slice(0, 6).toUpperCase();
    aba_('Avaliacoes').appendRow([id, dataOk_(av.data), av.alunoId].concat(vals, [limpo_(av.obs), p.nome]));
    return id;
  });
}

function pastaBio_() {
  const it = DriveApp.getFoldersByName(PASTA_BIO);
  return it.hasNext() ? it.next() : DriveApp.createFolder(PASTA_BIO);
}

function salvarBio(token, b) {
  const p = sessao_(token);
  const al = alunoVisivel_(p, b.alunoId);
  const vals = MEDIDAS_BIO.map(([k]) => num_(b[k]));
  if (vals.every(v => v === '')) throw new Error('Preencha ao menos uma medida.');
  let arquivo = '';
  if (b.arquivo && b.arquivo.base64) {
    if (b.arquivo.base64.length > 6e6) throw new Error('Arquivo muito grande (máx. 4 MB).');
    const mime = /^(image\/(jpeg|png|webp)|application\/pdf)$/.test(b.arquivo.mime) ? b.arquivo.mime : 'image/jpeg';
    const blob = Utilities.newBlob(Utilities.base64Decode(b.arquivo.base64), mime, 'bio_' + al.id + '_' + b.data);
    arquivo = pastaBio_().createFile(blob).getId();   // arquivo privado, só a conta orla.funcional vê
  }
  return comTrava_(() => {
    const id = 'B' + Utilities.getUuid().slice(0, 6).toUpperCase();
    aba_('Bio').appendRow([id, dataOk_(b.data), b.alunoId].concat(vals, [arquivo, p.nome]));
    return id;
  });
}

/**
 * Lê a imagem do relatório do Fitdays com o OCR gratuito do Google Drive e devolve as 8 medidas para o professor conferir.
 * A imagem vira um Google Doc temporário (só para extrair o texto) que é apagado em seguida. Nada é salvo aqui.
 */
function lerBio(token, arq) {
  sessao_(token);
  if (!arq || !arq.base64) throw new Error('Envie a imagem do relatório.');
  if (!/^image\/(jpeg|png|webp)$/.test(arq.mime)) throw new Error('A leitura automática funciona com imagem (print ou foto).');
  if (arq.base64.length > 2.6e6) throw new Error('Imagem muito grande para a leitura automática.');
  const texto = ocrDrive_(Utilities.newBlob(Utilities.base64Decode(arq.base64), arq.mime, 'fitdays'));
  return lerFitdays(texto);
}
function ocrDrive_(blob) {
  const tk = ScriptApp.getOAuthToken(), H = { Authorization: 'Bearer ' + tk }, b = 'orla' + Date.now();
  const meta = JSON.stringify({ name: 'ocr_temporario_bio', mimeType: 'application/vnd.google-apps.document' });
  const corpo = Utilities.newBlob('--' + b + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + meta + '\r\n--' + b + '\r\nContent-Type: ' + blob.getContentType() + '\r\n\r\n').getBytes()
    .concat(blob.getBytes()).concat(Utilities.newBlob('\r\n--' + b + '--').getBytes());
  const up = UrlFetchApp.fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&ocrLanguage=pt&fields=id',
    { method: 'post', contentType: 'multipart/related; boundary=' + b, payload: corpo, headers: H, muteHttpExceptions: true });
  if (up.getResponseCode() >= 300) throw new Error('Leitura automática indisponível agora. Digite os números.');
  const id = JSON.parse(up.getContentText()).id;
  try {
    return UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + id + '/export?mimeType=text/plain', { headers: H }).getContentText();
  } finally {
    UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + id, { method: 'delete', headers: H, muteHttpExceptions: true });
  }
}
/* === LEITURA DO RELATÓRIO FITDAYS (texto do OCR -> 8 medidas + conferência) ===
   O relatório do Fitdays repete cada número de outro jeito (kg e % do peso, peso livre de gordura, IMC x altura,
   taxa metabólica pela massa magra). Um campo só fica "confirmado" quando duas fontes batem; os outros vão para conferência. */
function lerFitdays(txt) {
  const t = String(txt || '').replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/(\d),(\d)/g, '$1.$2');
  const n = v => v == null ? null : parseFloat(String(v).replace(/[^\d.]/g, ''));
  // OCR às vezes perde o ponto decimal (28.1 vira 281): divide por 10 até caber na faixa plausível
  const faixa = (v, min, max) => { if (v == null || isNaN(v)) return null; for (let k = 0; k < 3; k++) { if (v >= min && v <= max) return Math.round(v * 10) / 10; v /= 10; } return null; };
  const NUM = '(\\d{1,4}(?:\\.\\d)?)';
  // linha da tabela: rótulo, medição (kg), faixa (a-b) e proporção do peso (%)
  const linha = rot => t.match(new RegExp(rot + '\\s*:?\\s*' + NUM + '\\s*\\(?[^)\\n]{0,14}\\)?\\s*' + NUM + '?', 'i')) || [];
  const achar = (re, min, max) => { const m = t.match(re); return m ? faixa(n(m[1]), min, max) : null; };
  const lp = linha('(?:^|\\n|\\s)Peso(?![\\s(]*(?:kg|-|alvo|corporal|atual))'), lg = linha('Massa\\s+gorda(?!\\s*\\()'), la = linha('[ÁA]gua\\s+corporal'),
    lm = linha('Massa\\s+muscular(?!\\s*\\()'), le = linha('M[úu]sculo\\s+esquel[ée]tico(?!\\s*\\()');
  const v = {
    peso: faixa(n(lp[1]), 25, 250), massaGorda: faixa(n(lg[1]), 1, 150), gordura: faixa(n(lg[2]), 3, 70),
    massaMuscular: faixa(n(lm[1]), 10, 150), musculoEsq: faixa(n(le[1]), 5, 90), agua: faixa(n(la[2]), 25, 80),
    visceral: achar(/gordura\s+visceral\s*:?\s*(\d{1,2}(?:\.\d)?)/i, 1, 40), tmb: achar(/metab[óo]lica\s+basal\s*:?\s*(\d{3,4})/i, 700, 4000)
  };
  const x = {   // segundas fontes
    aguaKg: faixa(n(la[1]), 10, 120), pMusc: faixa(n(lm[2]), 20, 95), pEsq: faixa(n(le[2]), 10, 70),
    livre: achar(/livre\s+de\s+gordura\s*:?\s*(\d{2,3}(?:\.\d)?)/i, 15, 200),
    altura: achar(/Altura\s*:?\s*(\d{3}(?:\.\d)?)\s*cm/i, 120, 220), imc: achar(/IMC\s*(?:\(kg\/m.?\))?\s*:?\s*(\d{2}\.\d)\b/i, 12, 60)
  };
  const perto = (a, b, tol) => a != null && b != null && Math.abs(a - b) <= tol;
  const pct = (kg, p) => kg != null && p ? kg / p * 100 : null;
  const ok = {};
  // peso: IMC x altura², ou massa gorda + peso livre de gordura
  ok.peso = perto(v.peso, x.imc && x.altura ? x.imc * Math.pow(x.altura / 100, 2) : null, 0.7) || perto(v.peso, v.massaGorda != null && x.livre ? v.massaGorda + x.livre : null, 0.3)
    || perto(pct(v.massaGorda, v.peso), v.gordura, 0.3) || perto(pct(v.massaMuscular, v.peso), x.pMusc, 0.3);
  ok.massaGorda = perto(pct(v.massaGorda, v.peso), v.gordura, 0.3) || perto(v.massaGorda, v.peso != null && x.livre ? v.peso - x.livre : null, 0.3);
  ok.gordura = perto(pct(v.massaGorda, v.peso), v.gordura, 0.3);
  ok.massaMuscular = perto(pct(v.massaMuscular, v.peso), x.pMusc, 0.3);
  ok.musculoEsq = perto(pct(v.musculoEsq, v.peso), x.pEsq, 0.3);
  ok.agua = perto(pct(x.aguaKg, v.peso), v.agua, 0.3);
  // Taxa metabólica do Fitdays segue a massa magra (Katch-McArdle: 370 + 21,6 x massa livre de gordura)
  const magra = x.livre || (v.peso != null && v.massaGorda != null ? v.peso - v.massaGorda : null);
  ok.tmb = perto(v.tmb, magra ? 370 + 21.6 * magra : null, 15);
  ok.visceral = false;   // não aparece em outro lugar do relatório: sempre conferir
  // Leitura falhou num campo mas as outras fontes permitem calcular
  if (v.gordura == null && v.massaGorda != null && v.peso) v.gordura = Math.round(pct(v.massaGorda, v.peso) * 10) / 10;
  if (v.agua == null && x.aguaKg && v.peso) v.agua = Math.round(pct(x.aguaKg, v.peso) * 10) / 10;
  if (v.massaGorda == null && v.peso != null && x.livre) { v.massaGorda = Math.round((v.peso - x.livre) * 10) / 10; }
  if (v.musculoEsq != null && v.massaMuscular != null && v.musculoEsq >= v.massaMuscular) { ok.musculoEsq = false; ok.massaMuscular = false; }
  const d = t.match(/teste\s*:?\s*(\d{2})\/(\d{2})\/(\d{4})/i);
  const lidos = Object.keys(v).filter(k => v[k] != null).length, confirmados = Object.keys(ok).filter(k => ok[k] && v[k] != null).length;
  return { valores: v, ok, data: d ? `${d[3]}-${d[2]}-${d[1]}` : '', lidos, confirmados };
}
/* === fim da leitura Fitdays === */

/** Gera (ou recria) o PIN de acesso do aluno. */
function acessoAluno(token, alunoId, novo) {
  const p = sessao_(token);
  const al = alunoVisivel_(p, alunoId);
  if (!al.tel) throw new Error('Cadastre o WhatsApp do aluno antes.');
  let pin = al.pin;
  if (!pin || novo) {
    pin = String(Math.floor(1000 + Math.random() * 9000));
    comTrava_(() => {
      const a = aba_('Alunos');
      const ids = a.getRange(2, 1, a.getLastRow() - 1, 1).getDisplayValues().map(r => r[0]);
      a.getRange(ids.indexOf(alunoId) + 2, 8).setValue(pin);
    });
  }
  return { pin: pin, tel: al.tel, nome: al.nome };
}

/* ---------- área do aluno ---------- */

function soDigitos_(t) { return String(t || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''); }

// A planilha às vezes guarda o PIN como número e some o zero da frente (0904 vira 904). Compara sempre com 4 dígitos.
function pinN_(v) { const s = String(v == null ? '' : v).trim().replace(/\.0+$/, ''); return /^\d{1,3}$/.test(s) ? s.padStart(4, '0') : s; }
function entrarAluno(tel, pin) {
  const t = soDigitos_(tel);
  const cache = CacheService.getScriptCache();
  const chave = 'tentA_' + t;
  const tent = Number(cache.get(chave) || 0);
  if (tent >= 5) throw new Error('Muitas tentativas. Espere 10 minutos.');
  const a = alunos_().find(x => x.ativo && x.pin && soDigitos_(x.tel) === t);
  if (!t || !a || a.pin !== pinN_(pin)) {
    cache.put(chave, String(tent + 1), 600);
    throw new Error('WhatsApp ou PIN não conferem. Peça seu PIN ao professor.');
  }
  cache.remove(chave);
  const base = 'ALUNO:' + a.id + '|' + (Date.now() + 24 * 90 * 3600e3);
  return { token: Utilities.base64EncodeWebSafe(base) + '.' + assinar_(base), nome: a.nome, modalidade: a.modalidade };
}

function sessaoAluno_(token) {
  const [b, sig] = String(token || '').split('.');
  if (!b || !sig) throw new Error('SESSAO');
  const base = Utilities.newBlob(Utilities.base64DecodeWebSafe(b)).getDataAsString();
  if (assinar_(base) !== sig || base.indexOf('ALUNO:') !== 0) throw new Error('SESSAO');
  const [id, exp] = base.slice(6).split('|');
  if (Date.now() > Number(exp)) throw new Error('SESSAO');
  const a = alunos_().find(x => x.id === id && x.ativo && x.pin);
  if (!a) throw new Error('SESSAO');
  return a;
}

// Datas em que o aluno treinou: chamada, corrida lançada ou foto no mural (1 por dia)
function diasTreino_(a) {
  const dias = {};
  chamadas_().concat(atividadesPts(corridas_().filter(x => x.aluno === a.id), postsVisiveis_().filter(r => r[3] === 'A:' + a.id).map(r => ({ aluno: a.id, data: r[1] })))).forEach(c => { if (c.ids.indexOf(a.id) >= 0) dias[c.data] = 1; });
  return dias;
}
function desafios_() {
  return aba_('Desafios') ? linhas_('Desafios').filter(r => r[0]).map(r => ({ aluno: r[0], ano: String(r[1]), freq: +r[2] || 0, data: String(r[3]).slice(0, 10) })) : [];
}
function anoAluno_(a, dias) {
  const hoje = hojePts_(), ano = hoje.slice(0, 4), ini = CONFIG.PONTOS.INICIO, L = Object.keys(dias).filter(d => d.slice(0, 4) === ano && d <= hoje && (!ini || d >= ini));
  const x = desafios_().find(y => y.aluno === a.id && y.ano === ano);
  return { total: L.length, bonus: CONFIG.PONTOS.DESAFIO || 0, desafio: x ? { freq: x.freq, entrada: x.data, feitos: L.filter(d => d >= inicioDesafio(x.data)).length } : null };
}
/** Contagem do ano e desafio escolhido (barrinha do Mural). */
function meuAno(token) { const a = sessaoAluno_(token); return anoAluno_(a, diasTreino_(a)); }
/** Entra no desafio do ano ou troca a frequência. A data de entrada (e o ponto extra) valem só na primeira vez. */
function entrarDesafio(token, freq) {
  const a = sessaoAluno_(token); freq = Number(freq);
  if (DESAFIOS_ANO.indexOf(freq) < 0) throw new Error('Escolha um dos três desafios.');
  return comTrava_(() => {
    const aba = abaMural_('Desafios'), hoje = hojePts_(), ano = hoje.slice(0, 4), agora = Utilities.formatDate(new Date(), CONFIG.FUSO, 'yyyy-MM-dd HH:mm');
    const i = linhas_('Desafios').findIndex(r => r[0] === a.id && String(r[1]) === ano);
    if (i >= 0) { aba.getRange(i + 2, 3).setValue(String(freq)); aba.getRange(i + 2, 5).setValue(agora); }
    else aba.appendRow([a.id, ano, String(freq), hoje, agora]);
    SpreadsheetApp.flush();
    return anoAluno_(a, diasTreino_(a));
  });
}

function meuPainel(token) {
  const a = sessaoAluno_(token), dias = diasTreino_(a);
  const treinosMes = {};                 // 'yyyy-MM' -> nº de treinos
  Object.keys(dias).forEach(d => { const m = d.slice(0, 7); treinosMes[m] = (treinosMes[m] || 0) + 1; });
  const t = turmas_().find(x => x.id === a.turma);
  return {
    nome: a.nome, foto: avatares_()['A:' + a.id] || '', turma: t ? t.nome : '', professor: a.professor, desde: a.desde, modalidade: a.modalidade,
    treinosMes: treinosMes, ano: anoAluno_(a, dias),
    avaliacoes: avaliacoes_(a.id).map(x => { delete x.prof; return x; }),
    bios: bios_(a.id).map(x => { delete x.prof; return x; }),
    pontos: pontosAluno_(a)
  };
}

/* ---------- pontuação e ranking ---------- */

/* === PONTOS E RANKING: bloco idêntico no Codigo.gs e no App.html (demonstração) === */
function periodoPts(cod, hoje) {          // 'AAAA' = ano, 'AAAA-T1'..'T4' = trimestre
  const p2 = n => String(n).padStart(2, '0');
  cod = String(cod || hoje.slice(0, 4));
  const m = cod.match(/^(\d{4})-T([1-4])$/);
  if (m) {
    const mi = (m[2] - 1) * 3 + 1, mf = mi + 2, df = new Date(Date.UTC(+m[1], mf, 0)).getUTCDate();
    return { cod, tipo: 'tri', ini: `${m[1]}-${p2(mi)}-01`, fim: `${m[1]}-${p2(mf)}-${p2(df)}`, rotulo: `${m[2]}º trimestre de ${m[1]}` };
  }
  if (!/^\d{4}$/.test(cod)) cod = hoje.slice(0, 4);
  return { cod, tipo: 'ano', ini: cod + '-01-01', fim: cod + '-12-31', rotulo: 'Ano ' + cod };
}
// Temporada: nada antes de P.INICIO conta (lançamento oficial jan/2027; dez/2026 é teste).
// Antes do início, ranking, trimestre e sorteio já mostram a temporada que vai começar.
function temporadaPts(hoje, P) { return P && P.INICIO && hoje < P.INICIO ? P.INICIO : hoje; }
function triAtualPts(hoje) { return hoje.slice(0, 4) + '-T' + (Math.floor((+hoje.slice(5, 7) - 1) / 3) + 1); }
function triAnteriorPts(hoje) { let y = +hoje.slice(0, 4), t = Math.floor((+hoje.slice(5, 7) - 1) / 3); if (!t) { t = 4; y--; } return y + '-T' + t; }
function mesAnteriorPts(m) { let [y, n] = m.split('-').map(Number); n--; if (!n) { n = 12; y--; } return y + '-' + String(n).padStart(2, '0'); }
function sexoPts(s) { s = String(s || '').trim(); return /^f/i.test(s) ? 'F' : /^m/i.test(s) ? 'M' : ''; }
function nomeCurtoPts(n) { const p = String(n).trim().split(/\s+/); return p[0] + (p.length > 1 ? ' ' + p[p.length - 1][0] + '.' : ''); }

// Pontos de cada aluno entre ini e fim (datas 'AAAA-MM-DD'). Bioimpedância conta só a participação.
// indic = [{ aluno, data, tipo: 'convite' | 'experimental' | 'matricula' }] (Chame um amigo; convites com limite por mês)
function pontuar(alunos, chamadas, avaliacoes, bios, ini, fim, P, posts, testes, indic, desafios) {
  const R = {}, ini0 = P.INICIO && P.INICIO > ini ? P.INICIO : ini, dentro = d => d >= ini0 && d <= fim;
  alunos.forEach(a => R[a.id] = { id: a.id, treinos: 0, mesesMeta: 0, avaliacoes: 0, bios: 0, recordes: 0, posts: 0, testes: 0, rec3k: 0, convites: 0, experimentais: 0, matriculas: 0, desafios: 0, pDesafio: 0, pIndic: 0, pTreinos: 0, pConst: 0, pAval: 0, pBio: 0, pRec: 0, pPost: 0, pTeste: 0, total: 0 });
  const dias = {};
  chamadas.forEach(c => { if (!dentro(c.data)) return; c.ids.forEach(i => { if (R[i]) (dias[i] = dias[i] || {})[c.data] = 1; }); });
  Object.keys(dias).forEach(i => {
    const r = R[i], porMes = {};
    Object.keys(dias[i]).forEach(d => { r.treinos++; porMes[d.slice(0, 7)] = (porMes[d.slice(0, 7)] || 0) + 1; });
    r.mesesMeta = Object.keys(porMes).filter(m => porMes[m] >= P.META_MES).length;
  });
  const porAluno = {};
  avaliacoes.forEach(v => { if (R[v.aluno]) (porAluno[v.aluno] = porAluno[v.aluno] || []).push(v); });
  Object.keys(porAluno).forEach(i => {
    const r = R[i], melhor = {};
    porAluno[i].sort((a, b) => a.data < b.data ? -1 : 1).forEach(v => {
      const conta = dentro(v.data);
      if (conta) r.avaliacoes++;
      ['terra', 'remada', 'agachamento', 'supino', 'hip'].forEach(k => {
        const x = v[k];
        if (x == null || !(x > 0)) return;
        if (melhor[k] && x > melhor[k] && conta) {
          r.recordes++;
          r.pRec += Math.max(1, Math.min(P.RECORDE_MAX, Math.round((x - melhor[k]) / melhor[k] * 100 * P.RECORDE_POR_PCT)));
        }
        if (!melhor[k] || x > melhor[k]) melhor[k] = x;
      });
    });
  });
  bios.forEach(b => { if (R[b.aluno] && dentro(b.data)) R[b.aluno].bios++; });
  const fotoDia = {};                       // 1 foto pontuada por dia (qualquer dia, com ou sem aula)
  (posts || []).forEach(f => { if (R[f.aluno] && dentro(f.data)) fotoDia[f.aluno + '|' + f.data] = 1; });
  Object.keys(fotoDia).forEach(k => R[k.split('|')[0]].posts++);
  // Teste de 3 km (corrida): recorde = tempo menor que o melhor anterior, 2 pts por 1% mais rápido, mesmo teto da força
  const porT = {};
  (testes || []).forEach(t => { if (R[t.aluno] && t.seg > 0) (porT[t.aluno] = porT[t.aluno] || []).push(t); });
  Object.keys(porT).forEach(i => {
    const r = R[i]; let melhor = 0;
    porT[i].sort((a, b) => a.data < b.data ? -1 : 1).forEach(t => {
      const conta = dentro(t.data);
      if (conta) r.testes++;
      if (melhor && t.seg < melhor && conta) {
        r.rec3k++;
        r.pTeste += Math.max(1, Math.min(P.RECORDE_MAX, Math.round((melhor - t.seg) / melhor * 100 * P.RECORDE_POR_PCT)));
      }
      if (!melhor || t.seg < melhor) melhor = t.seg;
    });
  });
  const convMes = {};
  (indic || []).forEach(x => {
    const r = R[x.aluno]; if (!r || !dentro(x.data)) return;
    if (x.tipo === 'experimental') r.experimentais++;
    else if (x.tipo === 'matricula') r.matriculas++;
    else if (x.tipo === 'convite') { const k = x.aluno + '|' + x.data.slice(0, 7); convMes[k] = (convMes[k] || 0) + 1; if (convMes[k] <= (P.INDICACAO_MES || 0)) r.convites++; }
  });
  const topou = {};                         // topar o desafio do ano pontua uma vez por ano, mesmo trocando de desafio
  (desafios || []).forEach(x => { if (R[x.aluno] && dentro(x.data)) topou[x.aluno + '|' + x.data.slice(0, 4)] = 1; });
  Object.keys(topou).forEach(k => R[k.split('|')[0]].desafios++);
  Object.keys(R).forEach(i => {
    const r = R[i];
    r.pDesafio = r.desafios * (P.DESAFIO || 0);
    r.pIndic = r.convites * (P.INDICACAO || 0) + r.experimentais * (P.EXPERIMENTAL || 0) + r.matriculas * (P.MATRICULA || 0);
    r.pTreinos = r.treinos * P.TREINO; r.pConst = r.mesesMeta * P.BONUS_MES; r.pAval = r.avaliacoes * P.AVALIACAO; r.pBio = r.bios * P.BIO;
    r.pPost = r.posts * (P.POST || 0);
    r.pTeste += r.testes * (P.TESTE_3K || 0);
    r.total = r.pTreinos + r.pConst + r.pAval + r.pBio + r.pRec + r.pPost + r.pTeste + r.pIndic + r.pDesafio;
  });
  return R;
}
// Lista com posição separada por sexo (empate divide a posição). dados = { alunos (ativos), turmas, chamadas, avaliacoes, bios }
function rankear(dados, per, P) {
  const R = pontuar(dados.alunos, dados.chamadas, dados.avaliacoes, dados.bios, per.ini, per.fim, P, dados.posts, dados.testes, dados.indicacoes, dados.desafios);
  const ts = {}; dados.turmas.forEach(t => ts[t.id] = t.nome);
  const lista = dados.alunos.map(a => Object.assign(R[a.id], { nome: a.nome, sexo: sexoPts(a.sexo), nivel: a.nivel || '', turma: ts[a.turma] || '' }));
  ['F', 'M'].forEach(sx => {
    let pos = 0, ant = null;
    lista.filter(x => x.sexo === sx).sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome))
      .forEach((x, i) => { if (x.total !== ant) { pos = i + 1; ant = x.total; } x.pos = pos; });
  });
  return lista;
}
// Sorteio do mês: quem fez a meta de treinos no mês ('AAAA-MM')
function sorteioMes(dados, mes, P) {
  if (P.INICIO && mes < P.INICIO.slice(0, 7)) return [];
  const n = {};
  dados.chamadas.forEach(c => { if (c.data.slice(0, 7) !== mes) return; c.ids.forEach(i => (n[i] = n[i] || {})[c.data] = 1); });
  return dados.alunos.map(a => ({ id: a.id, nome: a.nome, treinos: Object.keys(n[a.id] || {}).length }))
    .filter(x => x.treinos >= P.META_MES).sort((a, b) => b.treinos - a.treinos || a.nome.localeCompare(b.nome));
}
// O que o aluno vê: os pontos dele (ano e trimestre), o ranking do mesmo sexo com nome curto e o sorteio do mês.
function visaoAluno(a, dados, hoje, P) {
  const preTemporada = hoje < temporadaPts(hoje, P); hoje = temporadaPts(hoje, P);
  const sx = sexoPts(a.sexo);
  const bloco = per => {
    const L = rankear(dados, per, P);
    const g = sx ? L.filter(x => x.sexo === sx).sort((x, y) => x.pos - y.pos || x.nome.localeCompare(y.nome)) : [];
    return { per, eu: L.find(x => x.id === a.id), de: g.length, lista: g.map(x => ({ pos: x.pos, nome: nomeCurtoPts(x.nome), total: x.total, eu: x.id === a.id })) };
  };
  const mes = hoje.slice(0, 7), s = sorteioMes(dados, mes, P);
  const meus = {}; dados.chamadas.forEach(c => { if (c.data.slice(0, 7) === mes && c.ids.indexOf(a.id) >= 0) meus[c.data] = 1; });
  const t = Object.keys(meus).length;
  return {
    regras: P, sexo: sx, preTemporada,
    ano: bloco(periodoPts(hoje.slice(0, 4), hoje)),
    tri: bloco(periodoPts(triAtualPts(hoje), hoje)),
    mes: { mes, treinos: t, meta: P.META_MES, falta: Math.max(0, P.META_MES - t), participantes: s.length }
  };
}

/* corrida: tempos em segundos; '45:30', '1:02:10' ou '45' (minutos) */
function segPts(t) {
  const p = String(t == null ? '' : t).trim().split(':').filter(x => x !== '').map(x => Number(String(x).replace(',', '.')));
  if (!p.length || p.length > 3 || p.some(x => !isFinite(x) || x < 0)) return 0;
  return Math.round(p.length === 1 ? p[0] * 60 : p.length === 2 ? p[0] * 60 + p[1] : p[0] * 3600 + p[1] * 60 + p[2]);
}
function tempoPts(s) {
  s = Math.round(s || 0); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60, p2 = n => String(n).padStart(2, '0');
  return h ? h + ':' + p2(m) + ':' + p2(x) : m + ':' + p2(x);
}
// Área de corrida do aluno. dados = { corridas: [{ id, aluno, data, km, seg, origem }], chamadas, turmas, testes: [{ aluno, data, seg }] }
function resumoCorrida(id, dados, hoje) {
  const d0 = new Date(Date.UTC(+hoje.slice(0, 4), +hoje.slice(5, 7) - 1, +hoje.slice(8, 10) - 7)), lim = d0.toISOString().slice(0, 10);
  const mes = hoje.slice(0, 7), r1 = v => Math.round(v * 10) / 10;
  const minhas = dados.corridas.filter(c => c.aluno === id).sort((a, b) => a.data === b.data ? (a.id < b.id ? 1 : -1) : (a.data < b.data ? 1 : -1));
  const porMes = {};
  minhas.forEach(c => { const o = porMes[c.data.slice(0, 7)] = porMes[c.data.slice(0, 7)] || { km: 0, seg: 0, n: 0 }; o.km = r1(o.km + c.km); o.seg += c.seg; o.n++; });
  const feitos = {}; minhas.forEach(c => { if (c.origem === 'grupo') feitos[c.data] = 1; });
  const tur = {}; dados.turmas.forEach(t => tur[t.id] = t);
  const grupo = dados.chamadas.filter(c => c.km > 0 && tur[c.turma] && tur[c.turma].tipo === 'Corrida' && c.data >= lim && c.data <= hoje && c.ids.indexOf(id) >= 0 && !feitos[c.data])
    .map(c => ({ data: c.data, km: c.km, turma: tur[c.turma].nome })).sort((a, b) => a.data < b.data ? 1 : -1);
  return {
    corridas: minhas.slice(0, 30).map(c => ({ id: c.id, data: c.data, km: c.km, seg: c.seg, origem: c.origem })), porMes, grupo,
    testes: dados.testes.filter(t => t.aluno === id).sort((a, b) => a.data < b.data ? -1 : 1).map(t => ({ data: t.data, seg: t.seg, obs: t.obs || '' }))
  };
}
// Atividade fora da aula conta como dia de treino (Pedro, 10/12): corrida lançada ou foto do aluno no mural.
// Vira uma "chamada" de um aluno só; o mesmo dia nunca conta duas vezes. O relatório de chamadas dos professores não usa isso.
function atividadesPts(corridas, posts) {
  const vistos = {}, out = [];
  (corridas || []).concat(posts || []).forEach(x => {
    const k = x.aluno + '|' + x.data;
    if (!x.aluno || !x.data || vistos[k]) return;
    vistos[k] = 1; out.push({ data: x.data, turma: '_atividade', ids: [x.aluno] });
  });
  return out;
}
// Desafio do ano (Pedro, 01/01/2027): o aluno escolhe 2, 3 ou 5 treinos por semana e acompanha a meta.
// Meta cheia = 52 semanas. Quem entra até 31/01 conta desde 1º/01; depois disso, conta da entrada e a meta é proporcional.
// Cor: verde no ritmo (folga de 1 treino), amarelo até 2 semanas atrás, vermelho acima disso.
const DESAFIOS_ANO = [2, 3, 5];
function inicioDesafio(entrada) { return entrada.slice(5, 7) === '01' ? entrada.slice(0, 4) + '-01-01' : entrada; }
function contaDesafio(freq, entrada, feitos, hoje) {
  const dia = x => Date.UTC(+x.slice(0, 4), +x.slice(5, 7) - 1, +x.slice(8, 10)) / 864e5;
  const ini = inicioDesafio(entrada), total = dia(entrada.slice(0, 4) + '-12-31') - dia(ini) + 1;
  const meta = ini.slice(5) === '01-01' ? freq * 52 : Math.max(1, Math.round(freq * total / 7));
  const passou = Math.max(0, Math.min(total, dia(hoje) - dia(ini)));      // hoje ainda não é cobrado
  const esperado = Math.floor(meta * passou / total), dif = feitos - esperado;
  return { freq, ini, meta, feitos, esperado, dif, cor: feitos >= meta ? 'feito' : dif >= -1 ? 'verde' : dif >= -2 * freq ? 'amarelo' : 'vermelho' };
}
/* === fim do bloco de pontos === */

function dadosPts_() {
  const avs = linhas_('Avaliacoes').filter(r => r[0]).map(r => { const o = { aluno: r[2], data: r[1] }; EXERCICIOS.forEach(([k], i) => o[k] = lerNum_(r[3 + i])); return o; });
  const posts = postsVisiveis_().filter(r => r[3].indexOf('A:') === 0).map(r => ({ aluno: r[3].slice(2), data: r[1] }));
  return { alunos: alunos_().filter(a => a.ativo), turmas: turmas_(), chamadas: chamadas_().concat(atividadesPts(corridas_(), posts)), avaliacoes: avs, bios: linhas_('Bio').filter(r => r[0]).map(r => ({ aluno: r[2], data: r[1] })),
    posts, desafios: desafios_(), indicacoes: indicacoes_().map(x => ({ aluno: x.aluno, data: x.data, tipo: x.tipo })),
    testes: testes3k_().map(t => ({ aluno: t.aluno, data: t.data, seg: t.seg })) };
}
function hojePts_() { return Utilities.formatDate(new Date(), CONFIG.FUSO, 'yyyy-MM-dd'); }
function pontosAluno_(a) {
  const v = visaoAluno(a, dadosPts_(), hojePts_(), CONFIG.PONTOS), ant = mesAnteriorPts(v.mes.mes);
  if (CONFIG.SORTEIO_ALUNOS_VEEM) { const w = vencedor_(ant, true); if (w && w.nome) v.ganhador = { mes: ant, nome: w.nome, eu: w.id === a.id }; }
  return v;
}

/** Ranking para a equipe (todos os professores veem; só nomes e pontos). cod = 'AAAA' ou 'AAAA-T1'..'T4'. */
function ranking(token, cod) {
  sessao_(token);
  const P = CONFIG.PONTOS, d = dadosPts_(), hoje = temporadaPts(hojePts_(), P), per = periodoPts(cod, hoje), mes = hoje.slice(0, 7), ant = mesAnteriorPts(mes);
  return {
    per, regras: P, lista: rankear(d, per, P), preTemporada: hojePts_() < hoje,
    sorteio: { atual: { mes, lista: sorteioMes(d, mes, P) }, anterior: P.INICIO && ant < P.INICIO.slice(0, 7) ? null : { mes: ant, lista: sorteioMes(d, ant, P), vencedor: vencedor_(ant, false) } },
    sorteados: sorteios_().filter(s => s.nome).reverse().slice(0, 12)
  };
}

/* ---------- sorteio automático do mês ---------- */
// Todo dia 1º, por volta de CONFIG.SORTEIO_HORA: sorteia entre quem fez META_MES+ treinos no mês anterior,
// grava na aba Sorteios (com a lista de participantes, para conferência). Pedro (11/12): aviso dentro do app, sem e-mail;
// a equipe vê o resultado ao abrir o app e o vencedor recebe parabéns na tela dele.
// Meses antes do início da temporada (teste) não têm sorteio. Cada mês é sorteado uma vez só.
function ligarSorteioAutomatico() {
  if (ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'sorteioAutomatico')) return 'Sorteio automático já estava ligado.';
  ScriptApp.newTrigger('sorteioAutomatico').timeBased().onMonthDay(1).atHour(CONFIG.SORTEIO_HORA).inTimezone(CONFIG.FUSO).create();
  return 'Sorteio automático ligado: todo dia 1º.';
}
function sorteioAutomatico() { return sortearMes_(mesAnteriorPts(hojePts_().slice(0, 7))); }
function sorteios_() {
  return aba_('Sorteios') ? linhas_('Sorteios').filter(r => r[0]).map(r => ({ mes: String(r[0]), em: r[1], id: r[2], nome: r[3], treinos: +r[4] || 0, participantes: +r[5] || 0 })) : [];
}
function sortearMes_(mes) {
  const P = CONFIG.PONTOS;
  if (P.INICIO && mes < P.INICIO.slice(0, 7)) return 'Mês de teste (antes da temporada): sem sorteio.';
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const ja = sorteios_().find(s => s.mes === mes);
    if (ja) return 'Sorteio de ' + mes + ' já feito: ' + (ja.nome || 'sem participantes');
    const lista = sorteioMes(dadosPts_(), mes, P);
    const v = lista.length ? lista[Math.floor(Math.random() * lista.length)] : null;
    const agora = Utilities.formatDate(new Date(), CONFIG.FUSO, 'yyyy-MM-dd HH:mm');
    abaMural_('Sorteios').appendRow([mes, agora, v ? v.id : '', v ? v.nome : '', v ? v.treinos : '', lista.length, lista.map(x => x.nome + ' (' + x.treinos + ')').join(', ')]);
    return v ? 'Sorteio de ' + nomeMesTxt_(mes) + ': ' + v.nome + ' (' + lista.length + ' participantes).' : 'Sorteio de ' + nomeMesTxt_(mes) + ': sem participantes.';
  } finally { lock.releaseLock(); }
}
function nomeMesTxt_(mes) { return ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'][+mes.slice(5, 7) - 1] + ' de ' + mes.slice(0, 4); }
function vencedor_(mes, curto) {
  const s = sorteios_().find(x => x.mes === mes);
  if (!s) return null;
  const o = { mes, id: s.id, nome: s.nome ? (curto ? nomeCurtoPts(s.nome) : s.nome) : '', treinos: s.treinos, participantes: s.participantes, em: s.em };
  if (!curto && s.id) { const a = alunos_().find(x => x.id === s.id); o.tel = a ? a.tel : ''; }
  return o;
}

/* ---------- Chame um amigo (Pedro, 11/12) ---------- */
// O aluno envia o convite pelo WhatsApp (pontua até INDICACAO_MES por mês). Aula experimental e matrícula do amigo
// são confirmadas pela equipe em 1 toque na aba Alunos e pontuam mais.
const ORLA_WHATS = '5527999886423';
function indicacoes_() {
  return aba_('Indicacoes') ? linhas_('Indicacoes').filter(r => r[0]).map(r => ({ id: r[0], data: String(r[1]).slice(0, 10), aluno: r[2], tipo: r[3], amigo: r[4], por: r[5] })) : [];
}
function registrarConvite(token) {
  const a = sessaoAluno_(token), hoje = hojePts_();
  return comTrava_(() => {
    const n = indicacoes_().filter(x => x.aluno === a.id && x.tipo === 'convite' && x.data === hoje).length;
    if (n < 5) abaMural_('Indicacoes').appendRow(['I' + Date.now(), hoje, a.id, 'convite', '', 'aluno']);
    return { whats: ORLA_WHATS };
  });
}
function registrarIndicacao(token, alunoId, tipo, amigo) {
  const p = sessao_(token);
  if (tipo !== 'experimental' && tipo !== 'matricula') throw new Error('Tipo inválido.');
  const a = alunos_().find(x => x.id === alunoId); if (!a) throw new Error('Aluno não encontrado.');
  abaMural_('Indicacoes').appendRow(['I' + Date.now(), hojePts_(), a.id, tipo, limpo_(amigo).slice(0, 80), p.nome]);
  return indicacoesAluno(token, alunoId);
}
function indicacoesAluno(token, alunoId) {
  sessao_(token);
  return indicacoes_().filter(x => x.aluno === alunoId && x.tipo !== 'convite').reverse();
}

/* ---------- mural de recados (Pedro, 11/12) ---------- */
// Recados fixados no topo do Mural para alunos e equipe, por um prazo; somem sozinhos depois. Só a direção publica.
// O sorteado do mês entra sozinho como recado nos primeiros dias do mês (o vencedor vê um parabéns pessoal).
function recados(token) {
  const q = quem_(token), hoje = hojePts_(), out = [];
  const ant = mesAnteriorPts(hoje.slice(0, 7)), w = +hoje.slice(8, 10) <= CONFIG.SORTEIO_RECADO_DIAS && CONFIG.SORTEIO_ALUNOS_VEEM ? vencedor_(ant, q.aluno ? true : false) : null;
  if (w && w.nome) out.push({ id: '_sorteio', tipo: 'sorteio', mes: ant, nome: w.nome, participantes: w.participantes, eu: !!(q.aluno && q.aluno.id === w.id) });
  // Aniversariantes do dia (Pedro, 11/12): parabéns automático para o aluno; os outros veem só o primeiro nome; a equipe tem o WhatsApp.
  const md = hoje.slice(5), bis = md === '02-28' && !/^\d{2}(?:[02468][048]|[13579][26])/.test(hoje.slice(0, 4));
  const niver = alunos_().filter(x => x.ativo && x.nasc && (x.nasc.slice(5) === md || (bis && x.nasc.slice(5) === '02-29')));
  if (q.aluno && niver.some(x => x.id === q.aluno.id)) out.push({ id: '_niver', tipo: 'niver', eu: true });
  const outros = niver.filter(x => !q.aluno || x.id !== q.aluno.id);
  if (outros.length) out.push({ id: '_nivers', tipo: 'aniversarios', lista: outros.map(x => q.equipe ? { nome: x.nome, tel: x.tel, professor: x.professor } : { nome: nomeCurto_(x.nome), tel: x.tel }) });
  if (aba_('Recados')) linhas_('Recados').filter(r => r[0] && !r[5] && String(r[4]) >= hoje).reverse()
    .forEach(r => out.push({ id: r[0], tipo: 'recado', em: String(r[1]).slice(0, 10), por: r[2], texto: r[3], ate: String(r[4]) }));
  return { recados: out, podePublicar: !!q.direcao, pedirNasc: !!(q.aluno && !q.aluno.nasc) };
}
/** Aluno informa a data de nascimento (quem se cadastrou antes de existir o campo). */
function salvarNascimento(token, data) {
  const a = sessaoAluno_(token), n = nasc_(data);
  if (!n) throw new Error('Data inválida.');
  return comTrava_(() => {
    const ab = aba_('Alunos'), ids = ab.getRange(2, 1, ab.getLastRow() - 1, 1).getDisplayValues().map(r => r[0]), i = ids.indexOf(a.id);
    if (i >= 0) ab.getRange(i + 2, 13).setValue(n);
    return true;
  });
}
function publicarRecado(token, texto, dias) {
  const p = sessao_(token); if (!p.direcao) throw new Error('Só a direção publica recados.');
  texto = String(texto || '').trim().slice(0, 600); if (!texto) throw new Error('Escreva o recado.');
  dias = Math.max(1, Math.min(60, Math.round(+dias || 7)));
  const ate = Utilities.formatDate(new Date(Date.now() + (dias - 1) * 864e5), CONFIG.FUSO, 'yyyy-MM-dd');
  abaMural_('Recados').appendRow(['R' + Date.now(), Utilities.formatDate(new Date(), CONFIG.FUSO, 'yyyy-MM-dd HH:mm'), p.nome, texto, ate, '']);
  return recados(token);
}
function apagarRecado(token, id) {
  const p = sessao_(token); if (!p.direcao) throw new Error('Só a direção apaga recados.');
  const a = aba_('Recados'), L = a ? linhas_('Recados') : [], i = L.findIndex(r => r[0] === id);
  if (i >= 0) a.getRange(i + 2, 6).setValue('Sim');
  return recados(token);
}

/* ---------- foto de perfil (Pedro, 15/12) ---------- */
// Miniatura quadrada (160 px, JPEG) feita no celular, guardada como texto na aba Avatares. Chave = 'A:id' do aluno ou 'P:nome' da equipe.
function avatares_() {
  const m = {};
  if (aba_('Avatares')) linhas_('Avatares').forEach(r => { if (r[0] && r[1]) m[r[0]] = r[1]; });
  return m;
}
/** Equipe: fotos de perfil dos alunos ativos (id -> miniatura), para reconhecer a turma na lista e na chamada. */
// "Maria Souza Lima" -> "Maria L." (aniversariantes para os alunos)
function nomeCurto_(n) { const p = String(n || '').trim().split(/\s+/); return p.length > 1 ? p[0] + ' ' + p[p.length - 1][0].toUpperCase() + '.' : p[0]; }
function fotosAlunos(token) {
  sessao_(token);
  const av = avatares_(), out = {};
  alunos_().forEach(a => { if (a.ativo && av['A:' + a.id]) out[a.id] = av['A:' + a.id]; });
  return out;
}
function salvarAvatar(token, foto) {
  const q = quem_(token);
  foto = String(foto || '');
  if (foto && (!/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(foto) || foto.length > 45000)) throw new Error('Foto inválida. Tente outra imagem.');
  return comTrava_(() => {
    const a = abaMural_('Avatares'), L = a.getLastRow() > 1 ? a.getRange(2, 1, a.getLastRow() - 1, 1).getDisplayValues().map(r => r[0]) : [];
    const i = L.indexOf(q.chave), agora = Utilities.formatDate(new Date(), CONFIG.FUSO, 'yyyy-MM-dd HH:mm');
    if (i >= 0) a.getRange(i + 2, 2, 1, 2).setValues([[foto, agora]]);
    else if (foto) a.appendRow([q.chave, foto, agora]);
    return true;
  });
}

/* ---------- mural de fotos (alunos e equipe) ---------- */

// Quem está usando: aluno (token ALUNO:) ou alguém da equipe
function quem_(token) {
  try { const a = sessaoAluno_(token); return { chave: 'A:' + a.id, nome: a.nome, aluno: a, equipe: false }; } catch (e) { }
  const p = sessao_(token);
  return { chave: 'P:' + p.nome, nome: p.nome, equipe: true, direcao: p.direcao };
}
function abaMural_(n) {
  n = n || 'Mural';
  let a = aba_(n);
  if (!a) {
    a = SpreadsheetApp.getActiveSpreadsheet().insertSheet(n);
    a.getRange(1, 1, 1, ABAS[n].length).setValues([ABAS[n]]).setFontWeight('bold').setBackground('#111111').setFontColor('#ffffff');
    a.setFrozenRows(1); a.getRange('A:Z').setNumberFormat('@');
  }
  return a;
}
function postsVisiveis_() { return aba_('Mural') ? linhas_('Mural').filter(r => r[0] && !r[6]) : []; }
function pastaMural_() {
  const it = DriveApp.getFoldersByName(PASTA_MURAL);
  return it.hasNext() ? it.next() : DriveApp.createFolder(PASTA_MURAL);
}
function nomeAutor_(chave, alunos) {
  if (chave.indexOf('P:') === 0) return { nome: chave.slice(2), equipe: true };
  const a = alunos.find(x => x.id === chave.slice(2));
  return { nome: a ? nomeCurtoPts(a.nome) : 'Aluno', equipe: false };
}

/** Página do mural (mais recentes primeiro). antesDe = ID do último post já carregado. */
function mural(token, antesDe) {
  const q = quem_(token), alunos = alunos_();
  let L = postsVisiveis_().sort((a, b) => (b[1] + b[2]) < (a[1] + a[2]) ? -1 : 1);
  if (antesDe) { const i = L.findIndex(r => r[0] === antesDe); if (i >= 0) L = L.slice(i + 1); }
  const pg = L.slice(0, 12);
  const nCom = {}; comentariosVisiveis_().forEach(r => nCom[r[1]] = (nCom[r[1]] || 0) + 1);
  const avs = avatares_(), av = {}, avk = {};       // cada foto de perfil vai uma vez só por página
  pg.forEach(r => { if (avs[r[3]] && !(r[3] in avk)) { avk[r[3]] = 'k' + Object.keys(avk).length; av[avk[r[3]]] = avs[r[3]]; } });
  return {
    eu: q.chave, equipe: q.equipe, fim: L.length <= 12, av, meuAv: avs[q.chave] || '',
    posts: pg.map(r => {
      const c = String(r[7] || '').split(',').filter(Boolean), au = nomeAutor_(r[3], alunos);
      return { id: r[0], data: r[1], hora: r[2], autor: au.nome, ak: avk[r[3]] || '', equipe: au.equipe, meu: r[3] === q.chave, legenda: r[4], curtidas: c.length, curti: c.indexOf(q.chave) >= 0, comentarios: nCom[r[0]] || 0 };
    })
  };
}

/** Foto de um post (só para quem está logado). */
function fotoMural(token, id) {
  quem_(token);
  const r = postsVisiveis_().find(x => x[0] === id);
  if (!r || !r[5]) throw new Error('Foto não encontrada.');
  const blob = DriveApp.getFileById(r[5]).getBlob();
  return 'data:' + blob.getContentType() + ';base64,' + Utilities.base64Encode(blob.getBytes());
}

/** Publica uma foto. f = { base64, legenda } (JPEG já comprimido no celular). */
function postar(token, f) {
  const q = quem_(token);
  if (!f || !f.base64) throw new Error('Escolha uma foto.');
  if (f.base64.length > 1.5e6) throw new Error('Foto muito grande.');
  const hoje = Utilities.formatDate(new Date(), CONFIG.FUSO, 'yyyy-MM-dd');
  const doDia = postsVisiveis_().filter(r => r[3] === q.chave && r[1] === hoje).length;
  if (doDia >= CONFIG.POSTS_DIA) throw new Error('Limite de ' + CONFIG.POSTS_DIA + ' fotos por dia.');
  const leg = limpo_(String(f.legenda || '').slice(0, 280));
  const blob = Utilities.newBlob(Utilities.base64Decode(f.base64), 'image/jpeg', 'mural_' + hoje + '_' + q.chave.replace(/\W/g, ''));
  const arq = pastaMural_().createFile(blob).getId();
  const hora = Utilities.formatDate(new Date(), CONFIG.FUSO, 'HH:mm:ss');
  return comTrava_(() => {
    const id = 'M' + Utilities.getUuid().slice(0, 8).toUpperCase();
    abaMural_().appendRow([id, hoje, hora, q.chave, leg, arq, '', '']);
    return { id, pontua: !q.equipe };
  });
}

/** Curte ou descurte. */
function curtir(token, id) {
  const q = quem_(token);
  return comTrava_(() => {
    const a = abaMural_(), v = a.getRange(2, 1, Math.max(1, a.getLastRow() - 1), ABAS.Mural.length).getDisplayValues();
    const i = v.findIndex(r => r[0] === id && !r[6]);
    if (i < 0) throw new Error('Post não encontrado.');
    const c = String(v[i][7] || '').split(',').filter(Boolean), k = c.indexOf(q.chave);
    if (k >= 0) c.splice(k, 1); else c.push(q.chave);
    a.getRange(i + 2, 8).setValue(c.join(','));
    return { curtidas: c.length, curti: k < 0 };
  });
}

/** Autor apaga o próprio post; equipe pode ocultar qualquer post (some do mural e não pontua). */
function moderarPost(token, id) {
  const q = quem_(token);
  return comTrava_(() => {
    const a = abaMural_(), v = a.getRange(2, 1, Math.max(1, a.getLastRow() - 1), ABAS.Mural.length).getDisplayValues();
    const i = v.findIndex(r => r[0] === id);
    if (i < 0) throw new Error('Post não encontrado.');
    const meu = v[i][3] === q.chave;
    if (!meu && !q.equipe) throw new Error('Sem permissão.');
    a.getRange(i + 2, 7).setValue(meu ? 'apagado' : 'oculto por ' + q.nome);
    if (meu && v[i][5]) try { DriveApp.getFileById(v[i][5]).setTrashed(true); } catch (e) { }
    return true;
  });
}

/* comentários: sem pontos; autor apaga o seu, equipe oculta qualquer um */
function comentariosVisiveis_() { return aba_('Comentarios') ? linhas_('Comentarios').filter(r => r[0] && !r[6]) : []; }
function comentarios(token, postId) {
  const q = quem_(token), alunos = alunos_(), avs = avatares_();
  return comentariosVisiveis_().filter(r => r[1] === postId).sort((a, b) => (a[2] + a[3]) < (b[2] + b[3]) ? -1 : 1).map(r => {
    const au = nomeAutor_(r[4], alunos);
    return { id: r[0], data: r[2], hora: r[3], autor: au.nome, av: avs[r[4]] || '', equipe: au.equipe, texto: r[5], meu: r[4] === q.chave, pode: r[4] === q.chave || q.equipe };
  });
}
function comentar(token, postId, texto) {
  const q = quem_(token);
  let t = String(texto || '').replace(/\s+/g, ' ').trim().slice(0, 300);
  if (!t) throw new Error('Escreva o comentário.');
  if (/^[=+\-@]/.test(t)) t = "'" + t;
  if (!postsVisiveis_().some(r => r[0] === postId)) throw new Error('Post não encontrado.');
  const agora = new Date();
  return comTrava_(() => {
    const id = 'C' + Utilities.getUuid().slice(0, 8).toUpperCase();
    abaMural_('Comentarios').appendRow([id, postId, Utilities.formatDate(agora, CONFIG.FUSO, 'yyyy-MM-dd'), Utilities.formatDate(agora, CONFIG.FUSO, 'HH:mm:ss'), q.chave, t, '']);
    return comentarios(token, postId);
  });
}
function apagarComentario(token, id) {
  const q = quem_(token);
  return comTrava_(() => {
    const a = abaMural_('Comentarios'), v = a.getRange(2, 1, Math.max(1, a.getLastRow() - 1), ABAS.Comentarios.length).getDisplayValues();
    const i = v.findIndex(r => r[0] === id);
    if (i < 0) throw new Error('Comentário não encontrado.');
    const meu = v[i][4] === q.chave;
    if (!meu && !q.equipe) throw new Error('Sem permissão.');
    a.getRange(i + 2, 7).setValue(meu ? 'apagado' : 'oculto por ' + q.nome);
    return comentarios(token, v[i][1]);
  });
}

/** Imagem/PDF do relatório: professor da turma ou o próprio aluno. */
function verArquivo(token, bioId) {
  const r = linhas_('Bio').find(x => x[0] === bioId);
  if (!r || !r[11]) throw new Error('Arquivo não encontrado.');
  let ok = false;
  try { ok = sessaoAluno_(token).id === r[2]; } catch (e) { }
  if (!ok) alunoVisivel_(sessao_(token), r[2]);
  const blob = DriveApp.getFileById(r[11]).getBlob();
  return 'data:' + blob.getContentType() + ';base64,' + Utilities.base64Encode(blob.getBytes());
}

/* ---------- Orla Running Club (corrida) ---------- */

function corridas_() {
  return aba_('Corridas') ? linhas_('Corridas').filter(r => r[0] && !r[7]).map(r => ({ id: r[0], data: r[1], aluno: r[2], km: lerNum_(r[3]) || 0, seg: segPts(r[4]), origem: r[6] })) : [];
}
function testes3k_() {
  return aba_('Testes3km') ? linhas_('Testes3km').filter(r => r[0]).map(r => ({ id: r[0], data: r[1], aluno: r[2], seg: segPts(r[3]), obs: r[4], prof: r[5] })) : [];
}
function dadosCorrida_() { return { corridas: corridas_(), chamadas: chamadas_(), turmas: turmas_(), testes: testes3k_() }; }

/** Tela Corrida do aluno: corridas, km por mês, treinos do grupo para confirmar, e teste de 3 km. */
function minhaCorrida(token) {
  const a = sessaoAluno_(token);
  return Object.assign(resumoCorrida(a.id, dadosCorrida_(), hojePts_()), { modalidade: a.modalidade });
}

/** Aluno lança uma corrida: c = { data, km, tempo ('45:30'), origem ('aluno' ou 'grupo') }. Km não pontua. */
function registrarCorrida(token, c) {
  const a = sessaoAluno_(token);
  const hoje = hojePts_(), d = dataOk_(c && c.data);
  const lim = Utilities.formatDate(new Date(Date.now() - 30 * 864e5), CONFIG.FUSO, 'yyyy-MM-dd');
  if (d > hoje) throw new Error('A data não pode ser no futuro.');
  if (d < lim) throw new Error('Dá para lançar corridas dos últimos 30 dias.');
  const km = lerNum_(c.km);
  if (!(km >= 0.5 && km <= 100)) throw new Error('Distância entre 0,5 e 100 km.');
  const seg = segPts(c.tempo);
  if (!seg) throw new Error('Informe o tempo da corrida.');
  const pace = seg / km;
  if (pace < 150 || pace > 1200) throw new Error('Confira os números: o pace ficou ' + tempoPts(pace) + ' por km.');
  const origem = c.origem === 'grupo' ? 'grupo' : 'aluno';
  return comTrava_(() => {
    if (corridas_().filter(x => x.aluno === a.id && x.data === d).length >= CONFIG.CORRIDAS_DIA) throw new Error('Limite de ' + CONFIG.CORRIDAS_DIA + ' corridas por dia.');
    const id = 'R' + Utilities.getUuid().slice(0, 8).toUpperCase();
    abaMural_('Corridas').appendRow([id, d, a.id, String(Math.round(km * 100) / 100), tempoPts(seg), tempoPts(pace), origem, '', Utilities.formatDate(new Date(), CONFIG.FUSO, 'dd/MM/yyyy HH:mm')]);
    return { id, pace: tempoPts(pace) };
  });
}

/** Aluno apaga uma corrida que lançou. */
function apagarCorrida(token, id) {
  const a = sessaoAluno_(token);
  return comTrava_(() => {
    const ab = abaMural_('Corridas'), v = ab.getRange(2, 1, Math.max(1, ab.getLastRow() - 1), ABAS.Corridas.length).getDisplayValues();
    const i = v.findIndex(r => r[0] === id && r[2] === a.id);
    if (i < 0) throw new Error('Corrida não encontrada.');
    ab.getRange(i + 2, 8).setValue('apagada');
    return true;
  });
}

/** Equipe registra o teste de 3 km (trimestral). t = { alunoId, data, tempo, obs } */
function salvarTeste3k(token, t) {
  const p = sessao_(token);
  alunoVisivel_(p, t.alunoId);
  const seg = segPts(t.tempo);
  if (seg < 360 || seg > 2700) throw new Error('Tempo do teste entre 6 e 45 minutos.');
  return comTrava_(() => {
    const id = 'K' + Utilities.getUuid().slice(0, 6).toUpperCase();
    abaMural_('Testes3km').appendRow([id, dataOk_(t.data), t.alunoId, tempoPts(seg), limpo_(t.obs), p.nome]);
    return id;
  });
}

/* ---------- autocadastro do aluno (link + código do clube, sem aprovação) ---------- */

function codigoClube_() { return PropertiesService.getScriptProperties().getProperty('CODIGO_CLUBE') || ''; }

/** Direção define o código que vai na mensagem de convite. Vazio = autocadastro desligado. */
function salvarCodigo(token, codigo) {
  const p = sessao_(token);
  if (!p.direcao) throw new Error('Só a direção muda o código.');
  const c = String(codigo || '').trim().toUpperCase().replace(/\s+/g, '');
  if (c && !/^[A-Z0-9]{4,20}$/.test(c)) throw new Error('Código de 4 a 20 letras ou números, sem espaço.');
  PropertiesService.getScriptProperties().setProperty('CODIGO_CLUBE', c);
  return c;
}

/** Turmas ativas para o aluno escolher no cadastro (só nome, horário e tipo). */
function turmasCadastro() {
  if (!codigoClube_()) return { aberto: false, turmas: [] };
  return { aberto: true, turmas: turmas_().filter(t => t.ativa && t.tipo !== 'Sábado').map(t => ({ id: t.id, nome: t.nome, horario: t.horario, dias: t.dias, tipo: t.tipo })) };
}

/** d = { codigo, nome, tel, modalidade, sexo, turma, pin }. Cria o aluno (ou ativa o acesso de quem o professor já cadastrou) e já entra. */
function cadastrarAluno(d) {
  d = d || {};
  const t = soDigitos_(d.tel);
  const cache = CacheService.getScriptCache(), chave = 'cad_' + t;
  const tent = Number(cache.get(chave) || 0);
  if (tent >= 5) throw new Error('Muitas tentativas. Espere 10 minutos.');
  const cod = codigoClube_();
  if (!cod) throw new Error('O cadastro pelo app ainda não foi liberado. Fale com a equipe.');
  if (String(d.codigo || '').trim().toUpperCase().replace(/\s+/g, '') !== cod) {
    cache.put(chave, String(tent + 1), 600);
    throw new Error('Código do clube não confere. Ele está na mensagem que a equipe te enviou.');
  }
  const nome = limpo_(d.nome);
  if (nome.split(/\s+/).length < 2) throw new Error('Escreva nome e sobrenome.');
  if (t.length < 10 || t.length > 11) throw new Error('WhatsApp com DDD, ex.: 27 99999-9999.');
  const pin = String(d.pin || '').trim();
  if (!/^\d{4}$/.test(pin)) throw new Error('Crie um PIN de 4 números.');
  if (/^(\d)\1{3}$/.test(pin) || pin === '1234') throw new Error('Esse PIN é fácil de adivinhar. Escolha outro.');
  const mod = modalidade_(d.modalidade), sexo = /^f/i.test(d.sexo) ? 'Feminino' : /^m/i.test(d.sexo) ? 'Masculino' : '';
  const nasc = nasc_(d.nasc);
  if (!nasc) throw new Error('Informe sua data de nascimento.');
  // Horário é livre: o aluno não escolhe turma. Entra em "Novos, sem professor" até um professor colocá-lo no seu bloco.
  const tur = { id: '' };
  return comTrava_(() => {
    const a = aba_('Alunos');
    const ex = alunos_().find(x => soDigitos_(x.tel) === t);
    let id;
    if (ex) {
      if (ex.pin) throw new Error('Este WhatsApp já tem acesso. Use "Já tenho cadastro" ou peça um novo PIN ao professor.');
      const ids = a.getRange(2, 1, a.getLastRow() - 1, 1).getDisplayValues().map(r => r[0]);
      const r = ids.indexOf(ex.id) + 2;
      a.getRange(r, 5).setValue('Sim');
      a.getRange(r, 8, 1, 4).setValues([[pin, ex.sexo || sexo, ex.nivel || '', mod]]);
      a.getRange(r, 13).setValue(nasc);
      id = ex.id;
    } else {
      id = 'A' + Utilities.getUuid().slice(0, 6).toUpperCase();
      a.appendRow([id, nome, t, tur.id, 'Sim', Utilities.formatDate(new Date(), CONFIG.FUSO, 'yyyy-MM-dd'), 'autocadastro', pin, sexo, '', mod, '', nasc]);
    }
    cache.remove(chave);
    const base = 'ALUNO:' + id + '|' + (Date.now() + 24 * 90 * 3600e3);
    return { token: Utilities.base64EncodeWebSafe(base) + '.' + assinar_(base), nome: ex ? ex.nome : nome, modalidade: mod };
  });
}


/* ---------- aula de sábado: check-in pelo app ---------- */
// Lista vale para o próximo sábado; no próprio sábado o aluno já responde para o seguinte.
// Fecha na sexta a partir de CONFIG.SABADO_FECHA (hora de Brasília). Sem limite de vagas.
function agoraSab_() {
  const d = new Date();
  return { hoje: Utilities.formatDate(d, CONFIG.FUSO, 'yyyy-MM-dd'), hora: +Utilities.formatDate(d, CONFIG.FUSO, 'H'), dow: +Utilities.formatDate(d, CONFIG.FUSO, 'u') % 7 };
}
function somaDiasSab_(iso, n) { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
function sabadoAlvo_() {
  const t = agoraSab_();
  const data = somaDiasSab_(t.hoje, t.dow === 6 ? 7 : 6 - t.dow);
  return { data, aberto: !(t.dow === 5 && t.hora >= CONFIG.SABADO_FECHA) };
}
// Sábado que a equipe acompanha: hoje, se for sábado; senão o próximo
function sabadoEquipe_() { const t = agoraSab_(); return t.dow === 6 ? t.hoje : somaDiasSab_(t.hoje, 6 - t.dow); }
function turmaSabado_() { return turmas_().find(t => t.tipo === 'Sábado' && t.ativa); }
function respostasSab_(data) {
  const r = {};
  if (!aba_('Sabado')) return r;
  linhas_('Sabado').forEach(x => { if (x[0] === data) r[x[1]] = { resposta: x[3], quando: x[4], por: x[5] }; });
  return r;
}
function confirmados_(data) { const r = respostasSab_(data); return Object.keys(r).filter(i => r[i].resposta === 'Vou'); }
function gravarSab_(data, aluno, resposta, por) {
  return comTrava_(() => {
    const a = abaMural_('Sabado');
    const agora = Utilities.formatDate(new Date(), CONFIG.FUSO, 'dd/MM/yyyy HH:mm');
    const linha = [data, aluno.id, aluno.nome, resposta, agora, por];
    const n = a.getLastRow() - 1;
    if (n > 0) {
      const ch = a.getRange(2, 1, n, 2).getDisplayValues();
      for (let i = ch.length - 1; i >= 0; i--) if (ch[i][0] === data && ch[i][1] === aluno.id) { a.getRange(i + 2, 1, 1, 6).setValues([linha]); return true; }
    }
    a.appendRow(linha);
    return true;
  });
}
/** Aluno: cartão do check-in */
function sabadoAluno(token) {
  const a = sessaoAluno_(token);
  const t = turmaSabado_();
  if (!t) return { ativo: false };
  const alvo = sabadoAlvo_(), r = respostasSab_(alvo.data);
  return { ativo: true, data: alvo.data, horario: t.horario, aberto: alvo.aberto, resposta: (r[a.id] || {}).resposta || '', total: Object.keys(r).filter(i => r[i].resposta === 'Vou').length };
}
function responderSabado(token, vai) {
  const a = sessaoAluno_(token);
  if (!turmaSabado_()) throw new Error('Não há aula de sábado no momento.');
  const alvo = sabadoAlvo_();
  if (!alvo.aberto) throw new Error('A lista deste sábado já fechou. Fale com o professor pelo WhatsApp.');
  gravarSab_(alvo.data, a, vai ? 'Vou' : 'Não vou', 'aluno');
  return sabadoAluno(token);
}
/** Equipe: quem confirmou para o sábado (data opcional; padrão = hoje se sábado, senão o próximo) */
function listaSabado(token, data) {
  sessao_(token);
  data = /^\d{4}-\d{2}-\d{2}$/.test(String(data || '')) ? data : sabadoEquipe_();
  const t = turmaSabado_(), r = respostasSab_(data), al = {};
  alunos_().forEach(a => al[a.id] = a);
  const item = id => ({ id, nome: al[id] ? al[id].nome : id, tel: al[id] ? al[id].tel : '', por: r[id].por, quando: r[id].quando });
  const ord = (x, y) => x.nome.localeCompare(y.nome, 'pt');
  const ids = Object.keys(r).filter(id => !al[id] || al[id].ativo);
  const alvo = sabadoAlvo_();
  return { data, horario: t ? t.horario : '', turma: t ? t.id : '', aberto: data === alvo.data && alvo.aberto,
    vao: ids.filter(i => r[i].resposta === 'Vou').map(item).sort(ord), naoVao: ids.filter(i => r[i].resposta === 'Não vou').map(item).sort(ord) };
}
/** Equipe inclui ou tira alguém da lista (ex.: confirmou pelo WhatsApp). resposta = 'Vou' | 'Não vou' */
function marcarSabado(token, data, alunoId, resposta) {
  const p = sessao_(token);
  dataOk_(data);
  const a = alunos_().find(x => x.id === alunoId && x.ativo);
  if (!a) throw new Error('Aluno não encontrado.');
  gravarSab_(data, a, resposta === 'Vou' ? 'Vou' : 'Não vou', p.nome);
  return listaSabado(token, data);
}
