/* Cronômetro de descanso entre as séries, dentro do treino.
   Conta pelo horário de término: continua certo se a tela apagar ou o aluno trocar de app. O som só toca com o app aberto. */
const DESC = { ctx: null, trava: null, id: 0 };
const descSeg = d => Number((/(\d+)(?: a \d+)? s/.exec(d || '') || [])[1]) || 0;   // "60 a 90 s" começa em 60; quem precisar soma 15 s
const descRel = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
/* Em duplas, trisets e circuitos o descanso é só ao fim: o botão fica no último exercício do grupo */
const descBotao = (d, ultimo) => !descSeg(d) || (/ao fim/.test(d) && !ultimo) ? '' : `<button class="dbt" data-desc="${descSeg(d)}"><i></i>Descanso ${esc(d)}</button>`;
function descSom() {
  if (navigator.vibrate) navigator.vibrate([300, 150, 300]);
  const c = DESC.ctx; if (!c) return;
  try { [0, .25, .5].forEach(t => { const o = c.createOscillator(), g = c.createGain(), i = c.currentTime + t; o.frequency.value = 880; g.gain.setValueAtTime(.4, i); g.gain.exponentialRampToValueAtTime(.001, i + .2); o.connect(g).connect(c.destination); o.start(i); o.stop(i + .2); }); } catch (e) { }
}
async function descTela(on) { try { if (on) { const w = await navigator.wakeLock.request('screen'); if (DESC.id && !DESC.trava) DESC.trava = w; else w.release(); } else if (DESC.trava) { DESC.trava.release(); DESC.trava = null; } } catch (e) { } }
function descParar() { clearInterval(DESC.id); DESC.id = 0; descTela(false); }
function ligarDescanso(raiz, el) {
  let total = 0, fim = 0, resto = 0, parado = false;
  const falta = () => parado ? resto : Math.max(0, Math.ceil((fim - Date.now()) / 1000));
  const some = () => { descParar(); el.hidden = true; el.innerHTML = ''; };
  const pinta = () => { $('b', el).textContent = descRel(falta()); $('u', el).style.width = 100 * falta() / total + '%'; };
  const acabou = () => {
    descParar(); if (Date.now() - fim < 5000) descSom();
    el.classList.add('ok'); el.innerHTML = '<div class="dsl"><b>Hora da próxima série</b><button class="btn sm" data-dx>Ok</button></div>'; $('[data-dx]', el).onclick = some;
  };
  const roda = () => { clearInterval(DESC.id); DESC.id = setInterval(() => { if (!el.isConnected) return descParar(); if (!falta()) return acabou(); pinta(); }, 250); descTela(true); };
  const comeca = s => {
    // o som precisa nascer de um toque; "ambient" não interrompe a música do aluno
    try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; DESC.ctx = DESC.ctx || new (window.AudioContext || window.webkitAudioContext)(); DESC.ctx.resume(); } catch (e) { }
    total = s; fim = Date.now() + s * 1000; parado = false; el.hidden = false; el.classList.remove('ok');
    el.innerHTML = '<div class="dsl"><span>Descanso<b role="timer"></b></span><button class="btn out sm" data-dp>Pausar</button><button class="btn out sm" data-dm15>+15 s</button><button class="btn out sm" data-dx>Parar</button></div><i class="db"><u></u></i>';
    $('[data-dx]', el).onclick = some;
    $('[data-dm15]', el).onclick = () => { total += 15; if (parado) resto += 15; else fim += 15000; pinta(); };
    $('[data-dp]', el).onclick = e => { if (parado) { fim = Date.now() + resto * 1000; parado = false; roda(); } else { resto = falta(); parado = true; descParar(); } e.target.textContent = parado ? 'Seguir' : 'Pausar'; pinta(); };
    pinta(); roda();
  };
  $$('[data-desc]', raiz).forEach(b => b.onclick = () => comeca(+b.dataset.desc));
}
