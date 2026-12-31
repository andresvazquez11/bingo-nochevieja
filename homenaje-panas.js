/* El vídeo de la historia de una familia, solo en «Padres Panas»: uno pide silencio y lo presenta, se ve el vídeo, la espera con fotos, y los tres protagonistas, emocionados, reciben los pañuelos y el abrazo del grupo.
   HOMENAJE_PANAS.ver() entero; ver("entra") o ver("sale"), solo esa parte. La sala es la de homenaje.js; las frases, las fotos y el vídeo vienen del guion privado (PN.HISTORIA). Aquí no hay nombres. */
(function () {
  "use strict";
  if (!window.HOMENAJE || !HOMENAJE.crea || !window.PANAS || !PANAS.on || !window.PN || !PN.HISTORIA || !window.NOCHE || !NOCHE.panas) return;
  const { h } = Cantes, { mez, az, sale, T, actor, tr, chispas } = h, { CAJA, PAN } = HOMENAJE, sen = Math.sin, nada = () => { }, H = PN.HISTORIA, F = H.F;
  const COR = (c = "#ff4d6d") => `<path d="M0 26C-52 -10 -34 -52 0 -26C34 -52 52 -10 0 26Z" fill="${c}" ${tr(6)}/>`;
  const flota = (k, x, y, n, c) => { for (let i = 0; i < n; i++) k.esp(i * 170).then(() => { const g = k.z(COR(c || ["#ff4d6d", "#ff8fb0", "#ffb52e"][i % 3])), x0 = x + az(-60, 60), l = az(-90, 90), e = az(.5, 1.05), f = az(0, 6); return k.anima(2400, q => { k.pon(g, x0 + l * q + sen(q * 7 + f) * 22, y - 330 * q, sen(q * 6 + f) * 14, e * Math.min(1, q * 6)); g.style.opacity = q > .65 ? (1 - q) / .35 : 1; if (q === 1) g.remove(); }, sale); }).catch(nada); };
  const llora = (k, a, GOTA, v) => { const o = { v }; let n = 0; k.cada(dt => { n += dt * o.v * 11; while (n > 1) { n--; const l = Math.random() < .5 ? -1 : 1, s = a.s, g = k.z(GOTA), x = a.x + l * 34 * s / 1.5, y = a.y - 318 * s + 8, vx = l * az(50, 150), vy = az(-240, -110), e = az(.7, 1.2) * s / 1.5; k.anima(900, q => { const u = q * .9; k.pon(g, x + vx * u, y + vy * u + 780 * u * u, -l * 20, e); g.style.opacity = q > .85 ? (1 - q) / .15 : 1; if (q === 1) g.remove(); }, u => u).catch(nada); } }); return o; };
  const gesto = (a, k, i = 14, b = -26) => { const t0 = k.t; a.br = t => [i + sen((t - t0) * 2.2) * 9, b - sen((t - t0) * 1.9) * 16]; };
  const [NAR, MA, PA, HI, AY, AB] = H.quien;   // presenta, madre, padre, hijo, trae los pañuelos, pide el abrazo

  async function entra(R) {
    const { k, cx, S, SU, cara, W } = R; await R.luz(.93, 2000); await k.esp(200);
    const p = actor(k, cara[NAR], { c: "#7a4b2f", p: "#2b2b33" }, cx, SU, S); p.g.style.opacity = 0; R.enciende(1).catch(nada); await k.esp(80); p.g.style.opacity = 1; await k.esp(450);
    // Dedo en los labios
    const baja = R.dobla(p, "#7a4b2f", "84 -196", "4 -252", `<path d="M2 -258V-296" stroke="${T}" stroke-width="19" stroke-linecap="round"/><path d="M2 -258V-296" stroke="#f2c9a5" stroke-width="11" stroke-linecap="round"/>`); await R.dice("e1"); baja(); await k.esp(200);
    // Cuenta de quién es la historia, y los tres salen de la oscuridad
    gesto(p, k); const e2 = R.dice("e2"); e2.catch(nada); await k.esp(1500); const x0 = p.x; k.anima(900, q => { p.x = mez(x0, cx - 470, q); R.haz(cx, mez(300, 640, q)); }, sale).catch(nada); await k.esp(600);
    const tres = [[MA, "#c2466e", cx - 80, S * .96], [HI, "#2f6fe8", cx + 130, S * .78], [PA, "#3a8f5c", cx + 340, S]].map(([q, c, x, s], i) => { const a = actor(k, cara[q], { c, p: "#2b3a67" }, x, SU, s); a.g.style.opacity = 0; k.esp(i * 420).then(() => { k.son("pop", .3); return k.anima(500, z => a.g.style.opacity = z); }).catch(nada); a.br = [10, -10]; return a; });
    await e2; await k.esp(250); R.dobla(p, "#7a4b2f", "78 -158", "4 -186"); p.br = [14, -12]; tres[0].br = [14, -60]; tres[2].br = [60, -14]; flota(k, cx + 130, SU - 520, 7); await R.dice("e3"); await k.esp(900);
    k.anima(900, q => { for (const a of [p, ...tres]) a.g.style.opacity = 1 - q; R.haz(null, null, 1 - q); }).catch(nada); await R.luz(1, 1050); for (const a of [p, ...tres]) a.g.remove();
  }

  async function salir(R) {
    const { k, cx, S, SU, W, cara, GOTA } = R; await k.esp(400); R.haz(cx, 470);
    const m = actor(k, cara[MA], { c: "#c2466e", p: "#2b3a67" }, cx - 215, SU, S * .96), n = actor(k, cara[HI], { c: "#2f6fe8", p: "#2b2b33" }, cx, SU, S * .78), p = actor(k, cara[PA], { c: "#3a8f5c", p: "#2b2b33" }, cx + 215, SU, S), A = [m, n, p];
    const lm = llora(k, m, GOTA, .9), lp = llora(k, p, GOTA, .1); A.forEach(a => a.g.style.opacity = 0); R.enciende(1).catch(nada); await k.esp(80); A.forEach(a => a.g.style.opacity = 1);
    let hipo = 1; k.cada(() => { if (hipo) m.r = sen(k.t * 9) * 1.5; }); m.br = t => [14, 142 + sen(t * 11) * 9]; n.br = p.br = [12, -12]; await k.esp(500); await R.dice("s1");
    lm.v = .35; lp.v = 1; p.br = t => [-142 - sen(t * 11) * 9, 142 + sen(t * 11) * 9]; const tp = k.cada(() => { p.r = sen(k.t * 10) * 1.8; }); await R.dice("s2"); await k.esp(250);
    k.anima(300, q => n.r = 6 * q).catch(nada); n.br = [14, -96]; await R.dice("s3"); n.r = 0; n.br = [12, -12]; tp(); p.r = 0; lp.v = .3;
    // Los pañuelos, y sin mojar el suelo
    const y = actor(k, cara[AY], { c: "#0a8f8f", p: "#2b3a67" }, W + 160, SU, S * .96); y.d = -1; y.br = [12, -78]; const caja = k.z(CAJA); let ca = 1; k.cada(() => { const g = (typeof y.br === "function" ? y.br(k.t) : y.br)[1] * Math.PI / 180, s = y.s; k.pon(caja, y.x - 34 * s + sen(g) * 92 * s, y.y - 224 * s + Math.cos(g) * 92 * s - 14, sen(k.t * 4) * 2, 1.1 * ca || .001); });
    k.anima(900, q => R.haz(mez(cx, cx + 110, q), mez(470, 620, q))).catch(nada); await y.va(cx + 500, 900, sale); const s4 = R.dice("s4"); s4.catch(nada); await k.esp(500); k.son("papel", .35); for (const [i, a] of [p, n, m].entries()) h.vuela(k, PAN, y.x - 150, SU - 340, a.x - y.x + 150, -40 - i * 30, 700, 200); await s4; lm.v = lp.v = .1; hipo = 0; m.r = 0;
    // El abrazo del grupo: llegan por los dos lados
    const s5 = R.dice("s5"); s5.catch(nada); const G = H.grupo.map((q, i) => { const l = i % 2 ? 1 : -1, a = actor(k, cara[q], { c: ["#ff8a3d", "#8a4bd0", "#0a6f8f", "#d8262f", "#ffb52e", "#2f9e57"][i % 6], p: "#2b3a67" }, l < 0 ? -180 - i * 90 : W + 180 + i * 90, SU - 12, S * .86); a.d = -l; k.svg.insertBefore(a.g, m.g); a.br = l < 0 ? [14, -96] : [96, -14]; a.va(cx + (l < 0 ? -(330 + Math.floor(i / 2) * 140) : 455 + Math.floor(i / 2) * 115), 1100 + i * 120, sale).catch(nada); return a; });
    k.anima(200, q => ca = 1 - q).catch(nada); m.br = [74, -74]; p.br = [74, -74]; n.br = [130, -130]; const xm = m.x, xp = p.x, xy = y.x; await k.esp(1100); lm.v = lp.v = 0; for (const [a, q] of [[m, MA], [p, PA]]) R.pon(a, cara[q + "2"]);
    k.son("pop", .4); k.anima(600, q => { m.x = mez(xm, cx - 175, q); p.x = mez(xp, cx + 175, q); y.x = mez(xy, cx + 325, q); m.r = 4 * q; p.r = -4 * q; R.haz(cx, mez(620, 800, q)); G.forEach((a, i) => a.r = (i % 2 ? -5 : 5) * q); }, sale).catch(nada); flota(k, cx, SU - 480, 14); const todos = [...A, y, ...G], mece = k.cada(() => { const g = sen(k.t * 3.2) * 2.2; todos.forEach(a => a.g && (a.r += 0)); n.r = g; }); await s5; await k.esp(1500); mece(); n.r = 0;
    // Y vuelve la fiesta
    const s6 = R.dice("s6"); s6.catch(nada); gesto(m, k, 20, -30); await k.esp(1700); k.son("trompeta", .45); R.luz(0, 700).catch(nada); k.anima(500, q => R.haz(null, null, 1 - q)).catch(nada); todos.forEach((a, i) => { a.r = 0; a.salta = 26 + i * 5 % 16; a.br = [160, -160]; }); if (typeof confetti === "function") confetti(220);
    for (let i = 0; i < 5; i++) { chispas(k, az(220, W - 220), az(180, 420), ["#ff3f8e", "#ffb52e", "#2fa8e0", "#3fae5a", "#9a5bff"][i], 18, 240); await k.esp(260); }
    await s6; k.son("aplausos", .5); await k.esp(900); todos.forEach(a => a.salta = 0); await Promise.all(todos.map((a, i) => a.va(a.x < cx ? -300 : W + 300, 950, u => u * u)));
  }
  window.HOMENAJE_PANAS = HOMENAJE.crea({ panas: true, dir: H.dir, video: H.video, nom: H.nom, titulo: H.titulo, F, fotos: H.fotos, K: "bingo.homenajeVisto", on: "homenajeOn", entra, sale: salir, url: r => PANAS.archivo(r), musica: "homenaje/marco/musica.mp3",
    voz: i => PANAS.audio(F[i][0], PANAS.clave(F[i][0], F[i][1])), antes: () => NOCHE.caras(), caras: () => { const o = {}; for (const q of new Set([...H.quien, ...H.grupo])) o[q] = o[q + "2"] = (NOCHE.cara(q) || { u: "" }).u; for (const q in H.llora || {}) o[q] = PANAS.abierta(H.llora[q]) || o[q]; return o; } });
})();
