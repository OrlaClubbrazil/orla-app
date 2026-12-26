/* Aviso no celular, na tela do aluno: ligar, desligar e o passo a passo do iPhone.
   No iPhone só funciona com o app aberto pela Tela de Início (iOS 16.4 ou mais novo) e com permissão pedida por um toque. */
const AV = {
  ios: /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
  instalado: () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches,
  da: () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window,
  reg: null,
  async pronto() { if (!AV.reg) { await navigator.serviceWorker.register('sw.js'); AV.reg = await navigator.serviceWorker.ready; } return AV.reg; },
  async inscricao() { if (!AV.da() || Notification.permission !== 'granted') return null; return (await AV.pronto()).pushManager.getSubscription(); }
};
const avBytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const avMesma = (sub, chave) => { const k = sub.options && sub.options.applicationServerKey; return !k || String(new Uint8Array(k)) === String(avBytes(chave)); };

/* lugar: 'treino' mostra só enquanto o aluno não decidiu; 'recados' mostra sempre */
const espacoAvisos = lugar => S.p && S.p.aviso ? `<div data-avisos="${lugar}"></div>` : '';
async function ligarAvisos(raiz) {
  const el = $('[data-avisos]', raiz); if (!el) return;
  const fixo = el.dataset.avisos === 'recados', chave = S.p.aviso, tk = S.tk; let sub = null;
  if (AV.da()) { AV.pronto().catch(() => { }); try { sub = await AV.inscricao(); if (sub && !avMesma(sub, chave)) { await sub.unsubscribe(); sub = null; } } catch (e) { } }
  if (!el.isConnected || tk !== S.tk) return;
  if (sub) {
    // o endereço do aparelho pode mudar, ou o login: confirma uma vez por abertura
    if (AV.dono !== tk + sub.endpoint) { AV.dono = tk + sub.endpoint; api('ligarAviso', tk, sub.endpoint).catch(() => { AV.dono = ''; }); }
    if (fixo) { el.innerHTML = '<p class="sub" style="margin:18px 0 0">Avisos ligados neste celular. <button class="link" data-avn>Desligar</button></p>'; $('[data-avn]', el).onclick = () => com($('[data-avn]', el), async () => { await api('desligarAviso', tk, sub.endpoint); await sub.unsubscribe(); AV.dono = ''; toast('Avisos desligados'); ligarAvisos(raiz); }); }
    return;
  }
  if (!fixo && guarda.get('avnao')) return;
  const guia = AV.ios && !AV.instalado(), negado = AV.da() && Notification.permission === 'denied';
  if (!guia && !AV.da()) { if (fixo) el.innerHTML = `<p class="sub" style="margin:18px 0 0">${AV.ios ? 'Para receber avisos de recado, atualize o iPhone (iOS 16.4 ou mais novo).' : 'Este navegador não recebe avisos de recado.'}</p>`; return; }
  if (negado && !guia) { if (fixo) el.innerHTML = `<p class="sub" style="margin:18px 0 0">Os avisos estão bloqueados neste celular. Para receber, libere as notificações ${AV.ios ? 'em Ajustes, Notificações, Orla Consultoria' : 'deste site nas configurações do navegador'}.</p>`; return; }
  el.innerHTML = `<div class="comoe" style="margin-top:14px"><b>Receba um aviso quando o ${PROF} mandar recado</b>${guia ? 'No iPhone, o app precisa estar na Tela de Início.' : 'O celular avisa mesmo com o app fechado.'}<div class="row" style="margin-top:10px"><button class="btn sm" data-avl>${guia ? 'Ver como fazer' : 'Ligar avisos'}</button>${fixo ? '' : '<button class="link" data-avx style="min-height:38px;padding:0 8px">Agora não</button>'}</div></div>`;
  if ($('[data-avx]', el)) $('[data-avx]', el).onclick = () => { guarda.set('avnao', '1'); el.innerHTML = ''; toast('Você pode ligar depois, em Recados'); };
  $('[data-avl]', el).onclick = guia ? folhaIphone : () => com($('[data-avl]', el), async () => {
    if (await Notification.requestPermission() !== 'granted') { toast('O celular não permitiu os avisos'); ligarAvisos(raiz); return; }
    const s = await (await AV.pronto()).pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: avBytes(chave) }).catch(() => { throw new Error('Não consegui ligar os avisos neste celular.'); });
    try { await api('ligarAviso', tk, s.endpoint); } catch (e) { await s.unsubscribe(); throw e; }
    AV.dono = tk + s.endpoint; toast('Avisos ligados'); ligarAvisos(raiz);
  });
}
function folhaIphone() {
  folha(`<h3>Avisos no iPhone</h3><ol class="passos"><li>No Safari, toque em <b>Compartilhar</b> (o quadrado com a seta para cima).</li><li>Escolha <b>Adicionar à Tela de Início</b> e confirme.</li><li>Abra o app pelo novo ícone e entre com seu WhatsApp e PIN.</li><li>Toque em <b>Ligar avisos</b> e depois em <b>Permitir</b>.</li></ol><button class="btn full" id="ifz">Entendi</button>`, (d, f) => { $('#ifz', d).onclick = f; });
}
/* Quem toca em Sair não quer mais avisos deste login. Sessão vencida não desliga nada */
async function sairDoApp() {
  const tk = S.tk, aluno = S.modo !== 'direcao'; let sub = null;
  if (aluno) try { sub = await AV.inscricao(); } catch (e) { }
  if (sub) { api('desligarAviso', tk, sub.endpoint).catch(() => { }); sub.unsubscribe().catch(() => { }); AV.dono = ''; }
  sair();
}
/* Tocou no aviso: abre direto em Recados, sem atrapalhar treino em andamento */
if (new URLSearchParams(location.search).get('aba') === 'recados') AV.abrir = true;
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { if (e.data === 'recados' && S.tk && S.modo !== 'direcao' && S.p && !$('.sheet') && !$('#fim') && !$('#vt')) { S.aba = 'recados'; inicio(); } });
