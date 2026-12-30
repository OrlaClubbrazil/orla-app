/**
 * ORLA CONSULTORIA · dados na planilha
 * Projeto Apps Script com 5 arquivos, nesta ordem: Codigo.gs (este), Banco.gs (= banco.js), Nucleo.gs (= nucleo.js), Desafios.gs (= desafios.js) e Avisos.gs (= avisos.js).
 * 1ª vez: rode instalar(). A senha da direção aparece no registro de execução. Depois publique como App da Web
 * (executar como: eu; acesso: qualquer pessoa) e coloque o endereço /exec em API_URL, no app.js.
 */
const FUSO = 'America/Sao_Paulo';
const PUBLICAS = ['enviarAnamnese', 'entrar', 'entrarDirecao', 'painel', 'concluirTreino', 'desfazerHoje', 'fecharSerie',
  'dirCarregar', 'dirAluno', 'dirRefazer', 'dirTrocar', 'dirLiberar', 'dirSituacao', 'dirObs', 'dirNovoPin', 'dirExcluir', 'dirRecado', 'dirApagarRecado', 'dirConfig', 'dirBoasVindas',
  'enviarFoto', 'foto', 'comentarFoto', 'apagarFoto', 'dirMetas', 'dirCurtir', 'dirQuemIndicou', 'dirAssinou', 'dirMesGratis',
  'avisarPagamento', 'dirPagamento', 'dirApagarPagamento', 'dirPix',
  'desafioComecar', 'desafioRegistrar', 'desafioSair', 'dirDesafio',
  'ligarAviso', 'desligarAviso', 'salvarAparelhos', 'dirAjuste', 'dirTempo', 'dirPerguntar', 'dirPrefsVistas', 'dirPreferencias', 'salvarPreferencias'];
const SITE = 'https://orlaclubbrazil.github.io/orla-app/consultoria/';
const PASTA_FOTOS = 'Orla Consultoria · Fotos dos alunos';   // pasta privada no Drive desta conta

function doGet() { return ContentService.createTextOutput('Orla Consultoria: servidor no ar.'); }
function doPost(e) {
  let r;
  try {
    const q = JSON.parse(e.postData.contents);
    if (PUBLICAS.indexOf(q.fn) < 0) throw new Error('Pedido inválido.');
    r = { ok: true, r: criarNucleo(io_())[q.fn].apply(null, q.args || []) };
  } catch (err) { r = { ok: false, erro: String(err.message || err) }; }
  return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
}

function instalar() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(ABAS_DADOS).forEach(n => {
    const a = ss.getSheetByName(n) || ss.insertSheet(n), c = ABAS_DADOS[n];
    a.getRange(1, 1, a.getMaxRows(), c.length).setNumberFormat('@');      // tudo como texto: a planilha não muda números nem datas
    a.getRange(1, 1, 1, c.length).setValues([c]).setFontWeight('bold'); a.setFrozenRows(1);
  });
  segredo_(); pastaFotos_(); chaveAviso_();
  return PropertiesService.getScriptProperties().getProperty('SENHA_DIRECAO') ? 'Pronto. A senha da direção continua a mesma.' : novaSenhaDirecao();
}
/** Rode para trocar a senha da direção. Derruba quem estiver logado como direção. */
function novaSenhaDirecao() {
  const s = String(parseInt(Utilities.getUuid().replace(/-/g, '').slice(0, 10), 16) % 900000 + 100000);
  PropertiesService.getScriptProperties().setProperty('SENHA_DIRECAO', hmac_('dir:' + s));
  Logger.log('Senha da direção: ' + s); return 'Senha da direção: ' + s;
}
function pastaFotos_() {
  const p = PropertiesService.getScriptProperties(), id = p.getProperty('PASTA_FOTOS');
  if (id) try { return DriveApp.getFolderById(id); } catch (e) { }
  const f = DriveApp.createFolder(PASTA_FOTOS); p.setProperty('PASTA_FOTOS', f.getId()); return f;
}
function segredo_() {
  const p = PropertiesService.getScriptProperties(); let s = p.getProperty('SEGREDO');
  if (!s) { s = Utilities.getUuid() + Utilities.getUuid(); p.setProperty('SEGREDO', s); } return s;
}
/** Aviso no celular: a chave nasce aqui, na 1ª vez, e nunca sai das propriedades do script. Trocar a chave desliga os avisos de todos. */
const ub_ = b => b.map(x => x > 127 ? x - 256 : x);
const cripto_ = { sha: b => Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, ub_(b)), hmac: (k, b) => Utilities.computeHmacSha256Signature(ub_(b), ub_(k)) };
const b64_ = b => Utilities.base64EncodeWebSafe(ub_(b)).replace(/=+$/, '');
function chaveAviso_() {
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty('AVISO_CHAVE')) {
    const k = P256.chave(Array.from(cripto_.sha((Utilities.getUuid() + Utilities.getUuid() + Utilities.getUuid()).split('').map(c => c.charCodeAt(0)))));
    p.setProperty('AVISO_PUBLICA', b64_(P256.publica(k))); p.setProperty('AVISO_CHAVE', JSON.stringify(k));
  }
  return p.getProperty('AVISO_PUBLICA');
}
function enviarAvisos_(L) {
  const p = PropertiesService.getScriptProperties(), chave = JSON.parse(p.getProperty('AVISO_CHAVE')), pub = p.getProperty('AVISO_PUBLICA'), cache = CacheService.getScriptCache();
  const cab = h => { let c = cache.get('av_' + h); if (!c) { c = avisoCabecalho(h, SITE, Date.now(), chave, pub, cripto_, b64_); cache.put('av_' + h, c, 6 * 3600); } return c; };
  return UrlFetchApp.fetchAll(L.map(u => ({ url: u, method: 'post', payload: '', headers: { Authorization: cab(avisoHost(u)), TTL: '259200', Urgency: 'high' }, muteHttpExceptions: true, followRedirects: false }))).map(r => r.getResponseCode());
}
/** Rode uma vez depois de colar: confere se a assinatura é aceita. Usa um endereço que não existe; nenhum celular recebe nada. */
function testarAviso() {
  chaveAviso_(); const r = ['https://fcm.googleapis.com/fcm/send/teste', 'https://web.push.apple.com/teste'].map(u => { const x = UrlFetchApp.fetch(u, { method: 'post', payload: '', headers: { Authorization: avisoCabecalho(avisoHost(u), SITE, Date.now(), JSON.parse(PropertiesService.getScriptProperties().getProperty('AVISO_CHAVE')), chaveAviso_(), cripto_, b64_), TTL: '60' }, muteHttpExceptions: true }); return x.getResponseCode() + ' ' + x.getContentText().slice(0, 200); });
  Logger.log(r.join('\n')); return r;
}
/** Rodada única de 28/12/2026: guarda uma cópia da aba Series e aplica as regras novas às séries já montadas. O registro mostra o que mudou. */
function corrigirSeries() {
  const ss = SpreadsheetApp.getActiveSpreadsheet(), nome = 'Series antes de 28-12';
  if (!ss.getSheetByName(nome)) ss.getSheetByName('Series').copyTo(ss).setName(nome).hideSheet();
  const r = criarNucleo(io_()).corrigirSeries(); Logger.log(r.join('\n')); return r;
}
function hmac_(t) { return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(t, segredo_())).replace(/=+$/, ''); }

function io_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet(), cache = CacheService.getScriptCache(), memo = {};
  const aba = n => ss.getSheetByName(n), ler = n => {
    if (memo[n]) return memo[n].map(r => Object.assign({}, r));
    const a = aba(n), c = ABAS_DADOS[n], u = a ? a.getLastRow() : 0;
    memo[n] = u < 2 ? [] : a.getRange(2, 1, u - 1, c.length).getDisplayValues().map(l => { const o = {}; c.forEach((k, i) => { o[k] = l[i]; }); return o; }).filter(o => o.id);
    return memo[n].map(r => Object.assign({}, r));
  };
  const linhasOnde = (n, campo, v) => { const a = aba(n), u = a ? a.getLastRow() : 0; if (u < 2) return []; const L = []; a.getRange(2, ABAS_DADOS[n].indexOf(campo) + 1, u - 1, 1).getDisplayValues().forEach((l, i) => { if (l[0] === String(v)) L.push(i + 2); }); return L; };
  // texto que começa com = + - @ ganha apóstrofo, para nunca virar fórmula
  const seguro = v => { const s = String(v == null ? '' : v); return /^[=+\-@]/.test(s) ? "'" + s : s; };
  return {
    ler,
    inserir: (n, o) => { const a = aba(n), c = ABAS_DADOS[n]; a.getRange(a.getLastRow() + 1, 1, 1, c.length).setNumberFormat('@').setValues([c.map(k => seguro(o[k]))]); delete memo[n]; },
    mudar: (n, id, p) => { const l = linhasOnde(n, 'id', id)[0]; if (!l) return; Object.keys(p).forEach(k => aba(n).getRange(l, ABAS_DADOS[n].indexOf(k) + 1).setNumberFormat('@').setValue(seguro(p[k]))); delete memo[n]; },
    apagar: (n, campo, v) => { linhasOnde(n, campo, v).reverse().forEach(l => aba(n).deleteRow(l)); delete memo[n]; },
    hoje: () => Utilities.formatDate(new Date(), FUSO, 'yyyy-MM-dd'), agora: () => Utilities.formatDate(new Date(), FUSO, 'yyyy-MM-dd HH:mm'), ms: () => Date.now(),
    id: () => 'i' + Utilities.getUuid().replace(/-/g, '').slice(0, 14), assinar: hmac_, hash: hmac_, sorte: n => parseInt(Utilities.getUuid().replace(/-/g, '').slice(0, 8), 16) % n,
    trava: f => { const l = LockService.getScriptLock(); if (!l.tryLock(15000)) throw new Error('Muita gente usando agora. Tente de novo.'); try { Object.keys(memo).forEach(k => delete memo[k]); const r = f(); SpreadsheetApp.flush(); return r; } finally { l.releaseLock(); } },
    tentativas: k => Number(cache.get('t_' + k) || 0), erroTentativa: k => cache.put('t_' + k, String(Number(cache.get('t_' + k) || 0) + 1), 900), zerarTentativas: k => cache.remove('t_' + k),
    guardarFoto: (id, d) => pastaFotos_().createFile(Utilities.newBlob(Utilities.base64Decode(d.split(',')[1]), 'image/jpeg', id + '.jpg')).getId(),
    lerFoto: a => 'data:image/jpeg;base64,' + Utilities.base64Encode(DriveApp.getFileById(a).getBlob().getBytes()),
    apagarFoto: a => { try { DriveApp.getFileById(a).setTrashed(true); } catch (e) { } },
    chaveAviso: () => PropertiesService.getScriptProperties().getProperty('AVISO_PUBLICA') || '', enviarAvisos: enviarAvisos_,
    pinDirecaoHash: () => PropertiesService.getScriptProperties().getProperty('SENHA_DIRECAO') || ''
  };
}
