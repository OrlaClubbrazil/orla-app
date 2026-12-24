/* Compartilhar a foto do treino (Instagram, WhatsApp): marca discreta, sem cortar a foto. Usado pelo app.js. */
const MARCAS = [['nome', 'Assinatura'], ['simbolo', 'Só o símbolo'], ['moldura', 'Moldura fina']];
const MARCA_TXT = 'Consultoria Pedro Muniz';
const carregaImg = u => new Promise((ok, fail) => {
  const i = new Image();
  i.onload = () => ok(i);
  i.onerror = () => fail(new Error('Não consegui abrir a foto.'));
  i.src = u;
});

async function fotoMarcada(src, estilo) {
  try { await document.fonts.load('500 30px Outfit'); } catch (e) { }
  const [foto, esp] = await Promise.all([carregaImg(src), carregaImg('espiral.png')]);
  const k = 1080 / Math.min(foto.width, foto.height), W = Math.round(foto.width * k), H = Math.round(foto.height * k);
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  g.drawImage(foto, 0, 0, W, H);

  // Preto sobre área clara, branco sobre área escura: mede a luz só onde a marca vai ficar
  const areaClara = (x, y, w, h) => {
    const d = g.getImageData(Math.round(x), Math.round(y), Math.round(w), Math.round(h)).data;
    let t = 0, n = 0;
    for (let i = 0; i < d.length; i += 64) { t += .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; n++; }
    return t / n > 160;
  };
  const tinta = clara => {
    g.fillStyle = g.strokeStyle = clara ? '#111' : '#fff';
    g.shadowColor = clara ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.4)';
    g.shadowBlur = 16;
  };
  const espiral = (x, y, t, clara) => {
    const e = document.createElement('canvas');
    e.width = e.height = 240;
    const q = e.getContext('2d');
    q.drawImage(esp, 0, 0, 240, 240);
    q.globalCompositeOperation = 'source-in';
    q.fillStyle = clara ? '#111' : '#fff';
    q.fillRect(0, 0, 240, 240);
    g.drawImage(e, x, y, t, t);
  };

  const M = 52;
  g.textBaseline = 'middle';
  if (estilo === 'nome') {
    g.font = '500 30px Outfit, sans-serif';
    const clara = areaClara(M, H - M - 60, 78 + g.measureText(MARCA_TXT).width, 60);
    tinta(clara);
    espiral(M, H - M - 60, 60, clara);
    g.fillText(MARCA_TXT, M + 76, H - M - 29);
  } else if (estilo === 'simbolo') {
    const clara = areaClara(W - M - 84, H - M - 84, 84, 84);
    tinta(clara);
    espiral(W - M - 84, H - M - 84, 84, clara);
  } else {
    const m = 40, y = H - m;
    g.font = '500 25px Outfit, sans-serif';
    const larg = 58 + g.measureText(MARCA_TXT).width, x = (W - larg) / 2, clara = areaClara(m, H - 90, W - 2 * m, 60);
    tinta(clara);
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(x - 24, y); g.lineTo(m, y); g.lineTo(m, m); g.lineTo(W - m, m); g.lineTo(W - m, y); g.lineTo(x + larg + 24, y);
    g.stroke();
    espiral(x, y - 22, 44, clara);
    g.fillText(MARCA_TXT, x + 56, y + 1);
  }
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', .93));
}

async function enviarImagem(blob) {
  const arq = new File([blob], 'treino.jpg', { type: 'image/jpeg' });
  if (navigator.canShare && navigator.canShare({ files: [arq] })) {
    try { await navigator.share({ files: [arq] }); } catch (e) { if (e.name !== 'AbortError') throw new Error('Não consegui abrir o compartilhamento. Tente de novo.'); }
    return;
  }
  const l = document.createElement('a');
  l.href = URL.createObjectURL(blob);
  l.download = 'treino.jpg';
  l.click();
  setTimeout(() => URL.revokeObjectURL(l.href), 4000);
  toast('Imagem salva. Agora é só postar.');
}

async function folhaCompartilhar(src) {
  const prontas = {}, faz = e => prontas[e] = prontas[e] || fotoMarcada(src, e);
  let est = MARCAS.some(m => m[0] === guarda.get('marca')) ? guarda.get('marca') : 'nome';
  let atual = await faz(est), feita = est;      // pronta antes do toque: o iPhone só abre o compartilhar logo após o toque
  folha(`<h3>Compartilhar foto</h3><img class="fprev" id="sp" alt="Prévia da foto">
    <div class="estilo">${MARCAS.map(([v, t]) => `<button type="button" class="chip" data-m="${v}" aria-pressed="${v === est}">${t}</button>`).join('')}</div>
    <div class="msg" id="sx"></div><button class="btn full" id="se">Compartilhar</button>
    <button class="btn out full" id="sf" style="margin-top:10px">Fechar</button>`, (d, fecha) => {
    const mostra = () => { URL.revokeObjectURL($('#sp', d).src); $('#sp', d).src = URL.createObjectURL(atual); };
    mostra();
    $('#sf', d).onclick = fecha;
    $$('[data-m]', d).forEach(b => b.onclick = () => {
      est = b.dataset.m; guarda.set('marca', est);
      $$('[data-m]', d).forEach(x => x.setAttribute('aria-pressed', x === b));
      com($('#se', d), async () => { const e = est, z = await faz(e); if (e === est) { atual = z; feita = e; mostra(); } }, $('#sx', d));
    });
    $('#se', d).onclick = () => { if (feita === est) com(null, () => enviarImagem(atual), $('#sx', d)); };
    MARCAS.forEach(([v]) => faz(v).catch(() => { }));      // adianta as outras opções
  });
}
