/* Homenaje a Tomás: Pepe lo presenta con ayuda de Lola, se ve el vídeo, la espera con fotos, y Bea, David y Oli, emocionados, devuelven el bingo.
   HOMENAJE_TOMAS.ver() entero; ver("entra") o ver("sale"), solo esa parte. La sala, el foco y la espera son los de homenaje.js */
(function () {
  "use strict";
  if (!window.HOMENAJE || !HOMENAJE.crea) return;
  const { h } = Cantes, { li, mez, az, sale, T, actor, tr, chispas } = h, sen = Math.sin, nada = () => { }, DIR = "homenaje-tomas/";
  const F = { e1: ["pe", "Un momentito, familia… que ahora quiero hablar yo."], e2: ["pe", "Hay personas que llegan a tu vida justo cuando más falta hacen. Tomás llegó… cuando mi hija más lo necesitaba."], e3: ["lo", "Y mira qué familia tan bonita, Pepe."], e4: ["pe", "Tomás… hijo… esto es para ti."],
    s1: ["ol", "Mamá… ¿estás llorando?"], s2: ["be", "¡Qué va! Es que se me ha metido algo en un ojo."], s3: ["da", "Pues a mí… en los dos."], s4: ["be", "Qué suerte tenemos. La familia es esto: estar… y quererse."], s5: ["ol", "¡Abrazo de familia!"], s6: ["da", "Venga, secarse esas lágrimas… ¡que seguimos con el bingo!"] };
  const FOTOS = [["00",0.562],["01",0.562],["02",1.495],["03",0.75],["04",0.75],["05",1.333],["06",0.783],["07",0.783],["08",0.783],["09",0.783],["10",0.783],["11",0.822],["12",0.822],["13",0.631],["14",0.819],["15",0.821],["16",0.847],["17",0.838],["18",0.605],["19",0.771],["20",0.823],["21",0.883],["22",0.748],["23",0.732]];
  const COR = (c = "#ff4d6d") => `<path d="M0 26C-52 -10 -34 -52 0 -26C34 -52 52 -10 0 26Z" fill="${c}" ${tr(6)}/>`;
  const falda = c => `<path d="M-50 -150L-80 -58Q0 -38 80 -58L50 -150Z" fill="${c}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/><path d="M-46 -150H46" stroke="${c}" stroke-width="12"/>`;
  // Corazones que suben flotando
  const flota = (k, x, y, n, c) => { for (let i = 0; i < n; i++) k.esp(i * 170).then(() => { const g = k.z(COR(c || ["#ff4d6d", "#ff8fb0", "#ffb52e"][i % 3])), x0 = x + az(-50, 50), l = az(-90, 90), e = az(.5, 1.05), f = az(0, 6); return k.anima(2400, q => { k.pon(g, x0 + l * q + sen(q * 7 + f) * 22, y - 330 * q, sen(q * 6 + f) * 14, e * Math.min(1, q * 6)); g.style.opacity = q > .65 ? (1 - q) / .35 : 1; if (q === 1) g.remove(); }, sale); }).catch(nada); };
  // Lágrimas: o.v es cuántas (1 = a mares, 0 = ninguna)
  const llora = (k, a, S, GOTA, v) => { const o = { v }; let n = 0; k.cada(dt => { n += dt * o.v * 11; while (n > 1) { n--; const l = Math.random() < .5 ? -1 : 1, s = a.s, g = k.z(GOTA), x = a.x + l * 34 * s / 1.5, y = a.y - 318 * s + 8, vx = l * az(50, 150), vy = az(-240, -110), e = az(.7, 1.2) * s / 1.5; k.anima(900, q => { const u = q * .9; k.pon(g, x + vx * u, y + vy * u + 780 * u * u, -l * 20, e); g.style.opacity = q > .85 ? (1 - q) / .15 : 1; if (q === 1) g.remove(); }, u => u).catch(nada); } }); return o; };
  const gesto = (a, k, i = 14, b = -26) => { const t0 = k.t; a.br = t => [i + sen((t - t0) * 2.2) * 9, b - sen((t - t0) * 1.9) * 16]; };

  async function entra(R) {
    const { k, cx, S, SU, W, cara } = R;
    await R.luz(.93, 2000); await k.esp(200); const p = actor(k, cara.pe, { c: "#35506e", p: "#2b2b33" }, cx, SU, S); p.g.style.opacity = 0; R.enciende(1).catch(nada); await k.esp(80); p.g.style.opacity = 1; await k.esp(500);
    // Pide la palabra con la mano en alto
    k.anima(420, q => { p.br = [14, mez(-12, -150, q)]; p.r = 3 * sen(Math.PI * q); }, sale).catch(nada); await k.esp(200); p.br = [14, -150]; await R.dice("e1"); await k.esp(300);
    gesto(p, k); const e2 = R.dice("e2"); e2.catch(nada); await k.esp(4500);
    // Al hablar de su hija, la mano al corazón
    R.dobla(p, "#35506e", "78 -158", "4 -186"); const c = k.z(COR()); let co = 0; k.cada(() => { k.pon(c, p.x - 14, p.y - 214 * S, p.r, .8 + Math.max(0, sen(k.t * 6)) * .16); c.style.opacity = co; }); k.anima(500, q => co = q).catch(nada); p.br = [14, -12]; await e2; await k.esp(150);
    // Entra Lola y se pone a su lado
    const l = actor(k, cara.lo, { c: "#5fbf9b", p: "#d9a588", pecho: falda("#5fbf9b") }, W + 160, SU, S * .94); l.d = -1; const x0 = p.x; k.anima(1100, q => { R.haz(cx, mez(300, 440, q)); p.x = mez(x0, cx - 145, q); }, sale).catch(nada); await l.va(cx + 140, 1250, sale);
    l.br = [14, -62]; k.anima(700, q => p.r = 3 * q).catch(nada); k.anima(700, q => l.r = -4 * q).catch(nada); flota(k, cx - 10, SU - 540, 5); await R.dice("e3"); await k.esp(350);
    await R.dice("e4"); await k.esp(150);
    // Lola le tira un beso
    k.son("pop", .35); l.br = [14, -128]; await k.esp(260); l.br = [14, -70]; flota(k, l.x - 90, SU - 420, 7, "#ff4d6d"); await k.esp(1300);
    k.anima(900, q => { p.g.style.opacity = l.g.style.opacity = 1 - q; co = 1 - q; R.haz(null, null, 1 - q); }).catch(nada); await R.luz(1, 1050); p.g.remove(); l.g.remove(); c.remove();
  }

  async function salir(R) {
    const { k, cx, S, SU, W, cara, GOTA } = R, SO = S * .74; await k.esp(400); R.haz(cx, 510);
    const d = actor(k, cara.daLl, { c: "#3b6ea5", p: "#2b2b33" }, cx + 280, SU, S), b = actor(k, cara.beLl, { c: "#c2466e", p: "#e8bfa4", pecho: falda("#c2466e") }, cx, SU, S * .96), o = actor(k, cara.ol, { c: "#f29ac0", p: "#e8bfa4", pecho: falda("#f29ac0") }, cx - 245, SU, SO), A = [d, b, o];
    const lb = llora(k, b, S, GOTA, .75), ld = llora(k, d, S, GOTA, .12); A.forEach(a => a.g.style.opacity = 0); R.enciende(1).catch(nada); await k.esp(80); A.forEach(a => a.g.style.opacity = 1);
    let hipo = 1; k.cada(() => { if (hipo) b.r = sen(k.t * 9) * 1.5 * hipo; }); b.br = t => [14, 142 + sen(t * 11) * 9]; d.br = [12, -12]; o.br = [12, -14]; await k.esp(900);
    // Oli le tira de la falda
    k.anima(300, q => o.r = 5 * q).catch(nada); o.br = t => [14, -96 + sen(t * 14) * 12]; await R.dice("s1"); o.br = [12, -20]; k.anima(300, q => o.r = 5 * (1 - q)).catch(nada);
    lb.v = 1; const s2 = R.dice("s2"); s2.catch(nada); await k.esp(1400); lb.v = .35; k.anima(500, q => b.br = [14, mez(142, 14, q)]).catch(nada); await k.esp(600); gesto(b, k, 12, -30); await s2;
    // David aguantaba… hasta ahora
    ld.v = 1; d.br = t => [-142 - sen(t * 11) * 9, 142 + sen(t * 11) * 9]; const t2 = k.cada(() => { d.r = sen(k.t * 10) * 1.8; }); await R.dice("s3"); await k.esp(450); ld.v = .25; t2(); d.r = 0; d.br = [12, -12];
    // Bea, con la mano en el corazón
    lb.v = .15; hipo = 0; b.r = 0; const baja = R.dobla(b, "#c2466e", "78 -158", "4 -186"), c = k.z(COR()); let co = 0, ce = 1, cy = 0; k.cada(() => { k.pon(c, b.x - 8, b.y - 212 * S * .96 - cy, 0, (.8 + Math.max(0, sen(k.t * 6)) * .16) * ce); c.style.opacity = co; }); k.anima(500, q => co = q).catch(nada);
    const s4 = R.dice("s4"); s4.catch(nada); await k.esp(1900); k.anima(700, q => { d.r = -4 * q; o.r = 4 * q; }).catch(nada); await s4; await k.esp(250);
    // ¡Abrazo!
    lb.v = ld.v = 0; R.pon(b, cara.be); R.pon(d, cara.da); k.son("pop", .4); o.salta = 26; o.br = [150, -150]; await R.dice("s5"); o.salta = 0; baja(); const xd = d.x, xo = o.x; b.br = [74, -74]; d.br = [84, -14]; o.br = [14, -104];
    k.anima(520, q => { d.x = mez(xd, cx + 262, q); o.x = mez(xo, cx - 222, q); d.r = -6 * q; o.r = 5 * q; ce = 1 + 1.5 * q; cy = 400 * q; R.haz(cx, mez(510, 460, q)); }, sale).catch(nada); await k.esp(420); k.son("pop", .35); flota(k, cx, SU - 540, 9); const mece = k.cada(() => { const g = sen(k.t * 3.2) * 2.4; b.r = g; d.r = -6 + g; o.r = 5 + g; }); await k.esp(1900); mece();
    // Y vuelve la fiesta
    const s6 = R.dice("s6"); s6.catch(nada); k.anima(450, q => { d.x = mez(cx + 262, xd, q); o.x = mez(cx - 222, xo, q); d.r = -6 * (1 - q); o.r = 5 * (1 - q); b.r = 0; co = 1 - q; }).catch(nada); b.br = [14, -14]; o.br = [14, -14]; gesto(d, k, 20, -30); await k.esp(2500);
    k.son("trompeta", .45); R.luz(0, 700).catch(nada); k.anima(500, q => R.haz(null, null, 1 - q)).catch(nada); A.forEach((a, i) => { a.salta = [32, 28, 40][i]; a.br = [160, -160]; }); if (typeof confetti === "function") confetti(220);
    for (let i = 0; i < 5; i++) { chispas(k, az(220, W - 220), az(180, 420), ["#ff3f8e", "#ffb52e", "#2fa8e0", "#3fae5a", "#9a5bff"][i], 18, 240); await k.esp(260); }
    await s6; k.son("aplausos", .5); await k.esp(900); A.forEach(a => a.salta = 0); await Promise.all([o.va(-300, 950, u => u * u), b.va(-160, 950, u => u * u), d.va(W + 260, 950, u => u * u)]);
  }

  // En la noche: después del de Pepe y Lola (en Padres Panas, del vídeo de la familia) y nunca en la misma partida, para que cada uno tenga su momento
  const P = !!(window.PANAS && PANAS.on), otro = () => P ? window.HOMENAJE_PANAS : HOMENAJE;
  window.HOMENAJE_TOMAS = HOMENAJE.crea({ dir: DIR, video: "tomas.mp4", nom: "Tomás", titulo: "El homenaje a Tomás", F, fotos: FOTOS, K: "bingo.tomasVisto", panas: P, on: "tomasOn", entra, sale: salir, puede: () => (S.homenajeOn === false || !otro() || !!otro().visto()) && HOMENAJE.otraPartida(),
    caras: c => ({ pe: c("pe", "cf99313cf"), lo: c("lo", "ce2f7a86e"), beLl: c("be", "c4777a8eb"), be: c("be", "c0fa3c69e"), daLl: c("da", "cbfc93c4c"), da: c("da", "cc2e19d19"), ol: c("ol", "ccb292481") }) });
})();
