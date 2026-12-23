/* Figuras animadas de execução (mesmo motor do app do Orla, com ampliações para aparelhos). */
/* --- Figuras de execução: boneco de perfil (olhando para a direita), animado entre 2 posições.
   Ângulos em graus: 0 = para baixo, 90 = para a frente, 180 = para cima, -90 = para trás.
   Pose: { p:[x,y] quadril (ou anc:['F1',x,y] para prender uma junta), t: tronco, cv: curva da coluna, hd: inclinação da cabeça,
           l1/l2: perna perto/longe [coxa, canela] ou {alvo:[x,y], dob:1|-1}, a1/a2: braço [braço, antebraço] ou {alvo, dob}, pe1/pe2: ângulo do pé } */
const VF = { L: { t: 26, n: 9, c: 19, s: 19, b: 14, a: 13, pe: 6 }, CHAO: 92 };
function vfP(o, ang, len) { const r = ang * Math.PI / 180; return [o[0] + Math.sin(r) * len, o[1] + Math.cos(r) * len]; }
function vfAng(v) { return Math.atan2(v[0], v[1]) * 180 / Math.PI; }
function vfIK(R, T, a, b, dob) {
  const v = [T[0] - R[0], T[1] - R[1]], d = Math.min(Math.hypot(v[0], v[1]), a + b - .01), base = vfAng(v);
  const al = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)))) * 180 / Math.PI;
  const s1 = base + al * dob, J = vfP(R, s1, a), E = vfP(J, vfAng([T[0] - J[0], T[1] - J[1]]), b);
  return [J, E];
}
function vfJuntas(q) {
  const L = VF.L, J = {};
  J.P = [0, 0]; J.N = vfP(J.P, q.t, L.t); J.H = vfP(J.N, q.t + (q.hd || 0), L.n);
  const membro = (raiz, m, a, b, k1, k2) => { if (!m || m.alvo) return; J[k1] = vfP(J[raiz], m[0], a); J[k2] = vfP(J[k1], m[1], b); };
  const a1 = q.a1 || [0, 0], l2 = q.l2 || q.l1, a2 = q.a2 || a1;
  membro('P', q.l1, L.c, L.s, 'K1', 'F1'); membro('P', l2, L.c, L.s, 'K2', 'F2');
  membro('N', a1, L.b, L.a, 'E1', 'W1'); membro('N', a2, L.b, L.a, 'E2', 'W2');
  let dx, dy;
  if (q.p) { dx = q.p[0]; dy = q.p[1]; } else { const [k, x, y] = q.anc || ['F1', 60, VF.CHAO]; dx = x - J[k][0]; dy = y - J[k][1]; }
  Object.keys(J).forEach(k => { J[k] = [J[k][0] + dx, J[k][1] + dy]; });
  const ik = (raiz, m, a, b, k1, k2, dobPad) => { if (m && m.alvo) { const r = vfIK(J[raiz], m.alvo, a, b, m.dob || dobPad); J[k1] = r[0]; J[k2] = r[1]; } };
  ik('P', q.l1, L.c, L.s, 'K1', 'F1', 1); ik('P', l2, L.c, L.s, 'K2', 'F2', 1);
  ik('N', a1, L.b, L.a, 'E1', 'W1', -1); ik('N', a2, L.b, L.a, 'E2', 'W2', -1);
  J.T1 = vfP(J.F1, q.pe1 == null ? 90 : q.pe1, L.pe); J.T2 = vfP(J.F2, q.pe2 == null ? (q.pe1 == null ? 90 : q.pe1) : q.pe2, L.pe);
  const m = [(J.P[0] + J.N[0]) / 2, (J.P[1] + J.N[1]) / 2], n = [Math.cos(q.t * Math.PI / 180), -Math.sin(q.t * Math.PI / 180)];
  J.C = [m[0] + n[0] * (q.cv || 0), m[1] + n[1] * (q.cv || 0)];
  return J;
}
function vfMistura(A, B, f) {
  const o = {};
  Object.keys(A).forEach(k => {
    const a = A[k], b = B[k];
    if (typeof a === 'number') o[k] = a + ((b == null ? a : b) - a) * f;
    else if (Array.isArray(a)) o[k] = a.map((v, i) => typeof v === 'number' && b && typeof b[i] === 'number' ? v + (b[i] - v) * f : v);
    else if (a && a.alvo) o[k] = { alvo: a.alvo.map((v, i) => v + ((b && b.alvo ? b.alvo[i] : v) - v) * f), dob: a.dob };
    else o[k] = a;
  });
  return o;
}
const VF_NS = 'http://www.w3.org/2000/svg';
function vfEl(svg, tag, at) { const e = document.createElementNS(VF_NS, tag); Object.keys(at).forEach(k => e.setAttribute(k, at[k])); svg.appendChild(e); return e; }
function vfMontar(box, ex) {
  const svg = document.createElementNS(VF_NS, 'svg');
  svg.setAttribute('viewBox', '0 -12 120 112'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Figura: ' + ex.nome);
  box.innerHTML = ''; box.appendChild(svg);
  vfEl(svg, 'line', { x1: 4, x2: 116, y1: VF.CHAO + 2.5, y2: VF.CHAO + 2.5, stroke: '#d6d6d6', 'stroke-width': 1.5 });
  (ex.cena || []).forEach(c => {
    if (c.t === 'banco') { vfEl(svg, 'rect', { x: c.x, y: c.y, width: c.w, height: 4, fill: '#9a9a9a', rx: 1 }); vfEl(svg, 'line', { x1: c.x + 3, x2: c.x + 3, y1: c.y + 4, y2: VF.CHAO + 2.5, stroke: '#9a9a9a', 'stroke-width': 2 }); vfEl(svg, 'line', { x1: c.x + c.w - 3, x2: c.x + c.w - 3, y1: c.y + 4, y2: VF.CHAO + 2.5, stroke: '#9a9a9a', 'stroke-width': 2 }); }
    if (c.t === 'caixa') vfEl(svg, 'rect', { x: c.x, y: c.y, width: c.w, height: VF.CHAO + 2.5 - c.y, fill: '#e2e2e2', stroke: '#9a9a9a', 'stroke-width': 1.2 });
    if (c.t === 'barra') { vfEl(svg, 'line', { x1: c.x1, x2: c.x2, y1: c.y, y2: c.y, stroke: '#111', 'stroke-width': 2.5, 'stroke-linecap': 'round' }); if (c.postes !== false) [c.x1, c.x2].forEach(x => vfEl(svg, 'line', { x1: x, x2: x, y1: c.y, y2: VF.CHAO + 2.5, stroke: '#9a9a9a', 'stroke-width': 1.5 })); }
    if (c.t === 'parede') vfEl(svg, 'rect', { x: c.x, y: 6, width: 5, height: VF.CHAO - 3.5, fill: '#e2e2e2' });
    if (c.t === 'linha') vfEl(svg, 'line', { x1: c.x1, y1: c.y1, x2: c.x2, y2: c.y2, stroke: c.cor || '#9a9a9a', 'stroke-width': c.g || 4, 'stroke-linecap': 'round' });
    if (c.t === 'polia') { vfEl(svg, 'rect', { x: c.x, y: 6, width: 4, height: VF.CHAO - 3.5, fill: '#e2e2e2' }); }
  });
  const preto = '#111', cinza = ex.frente ? preto : '#a8a8a8', sw = 4.6;   // frente: boneco visto de frente, os dois lados em preto
  const seg = (cor, w = sw) => vfEl(svg, 'line', { stroke: cor, 'stroke-width': w, 'stroke-linecap': 'round' });
  const els = {
    cabo: ex.cabo ? vfEl(svg, 'line', { stroke: '#6e6e6e', 'stroke-width': 1, 'stroke-dasharray': '2 1.5' }) : null,
    l2: [seg(cinza), seg(cinza), seg(cinza, 3.2)], a2: [seg(cinza), seg(cinza)],
    tr: vfEl(svg, 'path', { stroke: preto, 'stroke-width': sw + .8, fill: 'none', 'stroke-linecap': 'round' }),
    l1: [seg(preto), seg(preto), seg(preto, 3.2)], hd: vfEl(svg, 'circle', { r: 5.6, fill: preto }),
    a1: [seg(preto), seg(preto)], eq: []
  };
  (ex.eq ? [].concat(ex.eq) : []).forEach(e => {
    const r = { halter: 3.6, anilha: 7.5, kb: 4.6, bola: 6.4, bastao: 2.4, placa: 0 }[e.t];
    els.eq.push({ e, el: e.t === 'placa' ? vfEl(svg, 'line', { stroke: '#f2c300', 'stroke-width': 4, 'stroke-linecap': 'round' }) : vfEl(svg, 'circle', { r, fill: '#f2c300', stroke: preto, 'stroke-width': 1.3 }) });
  });
  return els;
}
function vfDesenhar(els, ex, J) {
  const ln = (el, a, b) => { el.setAttribute('x1', a[0].toFixed(1)); el.setAttribute('y1', a[1].toFixed(1)); el.setAttribute('x2', b[0].toFixed(1)); el.setAttribute('y2', b[1].toFixed(1)); };
  ln(els.l2[0], J.P, J.K2); ln(els.l2[1], J.K2, J.F2); ln(els.l2[2], J.F2, J.T2);
  ln(els.a2[0], J.N, J.E2); ln(els.a2[1], J.E2, J.W2);
  ln(els.l1[0], J.P, J.K1); ln(els.l1[1], J.K1, J.F1); ln(els.l1[2], J.F1, J.T1);
  ln(els.a1[0], J.N, J.E1); ln(els.a1[1], J.E1, J.W1);
  els.tr.setAttribute('d', `M${J.P[0].toFixed(1)} ${J.P[1].toFixed(1)}Q${J.C[0].toFixed(1)} ${J.C[1].toFixed(1)} ${J.N[0].toFixed(1)} ${J.N[1].toFixed(1)}`);
  els.hd.setAttribute('cx', J.H[0].toFixed(1)); els.hd.setAttribute('cy', J.H[1].toFixed(1));
  if (els.cabo) ln(els.cabo, ex.cabo, J[ex.caboJ || 'W1']);
  els.eq.forEach(({ e, el }) => {
    const j = J[e.j || 'W1'], o = e.d || [0, 0], x = j[0] + o[0], y = j[1] + o[1];
    if (e.t === 'placa') { const c = e.l / 2; ln(el, vfP([x, y], e.ang, -c), vfP([x, y], e.ang, c)); }
    else { el.setAttribute('cx', x.toFixed(1)); el.setAttribute('cy', y.toFixed(1)); }
  });
}
// Anima todas as figuras presentes na tela com um único laço; sem animação para quem pediu menos movimento.
const VFA = { lista: [], rodando: false, calmo: matchMedia('(prefers-reduced-motion: reduce)').matches };
function vfFigura(box, ex, fase = 0) {
  const els = vfMontar(box, ex), poses = ex.poses, item = { box, ex, els, fase };
  vfDesenhar(els, ex, vfJuntas(poses[VFA.calmo && poses[1] ? 1 : 0]));
  if (poses.length > 1 && !VFA.calmo) { VFA.lista.push(item); if (!VFA.rodando) { VFA.rodando = true; requestAnimationFrame(vfLaco); } }
}
function vfLaco(ts) {
  VFA.lista = VFA.lista.filter(it => it.box.isConnected);
  if (!VFA.lista.length) { VFA.rodando = false; return; }
  VFA.lista.forEach(it => {
    const T = (it.ex.seg || 2.8) * 1000, x = ((ts / T) + it.fase) % 1;
    const f = x < .1 ? 0 : x < .45 ? (1 - Math.cos(Math.PI * (x - .1) / .35)) / 2 : x < .55 ? 1 : x < .9 ? (1 + Math.cos(Math.PI * (x - .55) / .35)) / 2 : 0;
    vfDesenhar(it.els, it.ex, vfJuntas(vfMistura(it.ex.poses[0], it.ex.poses[1], f)));
  });
  requestAnimationFrame(vfLaco);
}

