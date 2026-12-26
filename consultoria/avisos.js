/* Aviso no celular (Web Push), do lado do servidor. No Apps Script vira o arquivo Avisos.gs.
   O aviso sai VAZIO: nem nome nem texto do recado passam pela Apple ou pelo Google. Quem mostra a frase é o sw.js, no celular.
   Aqui fica só a assinatura exigida pelo padrão (VAPID, ES256), porque o Apps Script não tem essa conta pronta. */
const AVISO_HOSTS = [/^fcm\.googleapis\.com$/, /^([\w-]+\.)*push\.apple\.com$/, /^([\w-]+\.)*push\.services\.mozilla\.com$/, /^([\w-]+\.)*notify\.windows\.com$/];
const AVISO_MAX = 5;      // aparelhos por aluno
/* Só aceita endereço dos serviços de aviso conhecidos: o servidor nunca chama um endereço qualquer enviado pela tela */
function avisoHost(url) {
  const m = /^https:\/\/([a-z0-9.-]+)\/[\x21-\x7e]+$/.exec(String(url || '')); return m && String(url).length <= 1000 && AVISO_HOSTS.some(r => r.test(m[1])) ? m[1] : '';
}

const P256 = (() => {
  const H = s => BigInt('0x' + s), O = BigInt(0), I = BigInt(1), II = BigInt(2), III = BigInt(3);
  const p = H('ffffffff00000001000000000000000000000000ffffffffffffffffffffffff'), n = H('ffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551');
  const G = [H('6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'), H('4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5'), I];
  const mod = (a, m) => { const r = a % m; return r < O ? r + m : r; };
  const inv = (a, m) => { let [r0, r1, s0, s1] = [mod(a, m), m, I, O]; while (r1 > O) { const q = r0 / r1;[r0, r1] = [r1, r0 - q * r1];[s0, s1] = [s1, s0 - q * s1]; } return mod(s0, m); };
  const dobro = ([x, y, z]) => {
    if (z === O || y === O) return [O, I, O];
    const zz = mod(z * z, p), yy = mod(y * y, p), s = mod(BigInt(4) * x * yy, p), m = mod(III * (x - zz) * (x + zz), p), x3 = mod(m * m - II * s, p);
    return [x3, mod(m * (s - x3) - BigInt(8) * yy * yy, p), mod(II * y * z, p)];
  };
  const soma = (a, b) => {
    if (a[2] === O) return b; if (b[2] === O) return a;
    const za = mod(a[2] * a[2], p), zb = mod(b[2] * b[2], p), u1 = mod(a[0] * zb, p), u2 = mod(b[0] * za, p), s1 = mod(a[1] * zb * b[2], p), s2 = mod(b[1] * za * a[2], p);
    if (u1 === u2) return s1 === s2 ? dobro(a) : [O, I, O];
    const h = mod(u2 - u1, p), r = mod(s2 - s1, p), hh = mod(h * h, p), hhh = mod(h * hh, p), v = mod(u1 * hh, p), x = mod(r * r - hhh - II * v, p);
    return [x, mod(r * (v - x) - s1 * hhh, p), mod(h * a[2] * b[2], p)];
  };
  const vezes = k => { let r = [O, I, O], q = G; while (k > O) { if (k & I) r = soma(r, q); q = dobro(q); k >>= I; } const z = inv(r[2], p), zz = mod(z * z, p); return [mod(r[0] * zz, p), mod(r[1] * zz * z, p)]; };
  const deBytes = b => H(b.map(x => (x & 255).toString(16).padStart(2, '0')).join('') || '0');
  const bytes = v => { const s = v.toString(16).padStart(64, '0'), o = []; for (let i = 0; i < 64; i += 2) o.push(parseInt(s.substr(i, 2), 16)); return o; };
  /* cr = { sha(bytes) => bytes, hmac(chave, bytes) => bytes }. O número único de cada assinatura segue a RFC 6979: sai da chave e da mensagem, sem sorteio */
  const assinar = (msg, chave, cr) => {
    const h1 = cr.sha(msg).map(x => x & 255), d = deBytes(chave), z = deBytes(h1), hz = bytes(mod(z, n));
    let V = Array(32).fill(1), K = Array(32).fill(0); const hm = b => cr.hmac(K, b).map(x => x & 255);
    K = hm([...V, 0, ...chave, ...hz]); V = hm(V); K = hm([...V, 1, ...chave, ...hz]); V = hm(V);
    for (; ;) {
      V = hm(V); const k = deBytes(V);
      if (k > O && k < n) { const r = mod(vezes(k)[0], n), s = mod(inv(k, n) * (z + r * d), n); if (r > O && s > O) return bytes(r).concat(bytes(s)); }
      K = hm([...V, 0]); V = hm(V);
    }
  };
  return { chave: semente => bytes(mod(deBytes(semente), n - I) + I), publica: chave => { const [x, y] = vezes(deBytes(chave)); return [4, ...bytes(x), ...bytes(y)]; }, assinar };
})();

/* Cabeçalho de identificação do nosso servidor para um serviço de aviso. b64 = base64 de URL, sem "=" */
function avisoCabecalho(host, site, agora, chave, publica, cr, b64) {
  const by = s => s.split('').map(c => c.charCodeAt(0)), corpo = b64(by(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))) + '.' + b64(by(JSON.stringify({ aud: 'https://' + host, exp: Math.floor(agora / 1000) + 12 * 3600, sub: site })));
  return 'vapid t=' + corpo + '.' + b64(P256.assinar(by(corpo), chave, cr)) + ', k=' + publica;
}
