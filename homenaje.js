/* Homenaje a Pepe y Lola: se apaga la sala, Tomy pide silencio, se ve el vídeo y Tomy, llorando, devuelve las risas; Andrés le acerca los pañuelos. Todo se congela con la barra espaciadora y se puede saltar.
   HOMENAJE.ver() entero; ver("entra") o ver("sale"), solo esa parte. Otros homenajes (homenaje-tomas.js) usan la misma sala con HOMENAJE.crea({…}). */
(function () {
  "use strict";
  if (!window.Cantes || !Cantes.h || !Cantes.h.actor || !Cantes.h.rotulo) return;
  const { E, h } = Cantes, { li, mez, az, sale, rebote, T, PIEL, actor, tr, chispas } = h, sen = Math.sin, nada = () => { }, DIR = "homenaje/";
  const F = { e1: ["to", "¡Shhh! Silencio… silencio, por favor."], e2: ["to", "Nos vamos a tomar un momento, entre todas estas risas… para homenajear a dos personas a las que quiero mucho."], e3: ["to", "Pepe… Lola… esto es para vosotros."],
    s1: ["to", "Ay… ay, qué bonito, por favor…"], s2: ["ad", "Tomá, Tomy… tomá los pañuelos."], s3: ["to", "Bueno… ahora sí. Después de tanta emoción… ¡continuamos con las risas!"] };
  const PAN = `<path d="M-34 -22Q-10 -40 4 -24Q26 -38 36 -14Q26 0 38 20Q14 34 0 24Q-20 38 -36 18Q-26 0 -34 -22Z" fill="#fff" stroke="${T}" stroke-width="5" stroke-linejoin="round"/><path d="M-12 -8Q2 4 -6 16M12 -12Q6 2 16 12" fill="none" stroke="#c8d6e8" stroke-width="4" stroke-linecap="round"/>`;
  const CAJA = `<path d="M-20 -34Q-34 -66 -8 -62Q4 -84 18 -62Q38 -66 22 -34Z" fill="#fff" stroke="${T}" stroke-width="5" stroke-linejoin="round"/><rect x="-54" y="-36" width="108" height="62" rx="9" fill="#5cb8e6" stroke="${T}" stroke-width="6"/><ellipse cy="-34" rx="28" ry="6" fill="${T}"/><circle cx="-26" cy="-4" r="9" fill="#fff" opacity=".8"/><circle cx="4" cy="4" r="9" fill="#fff" opacity=".8"/><circle cx="32" cy="-6" r="9" fill="#fff" opacity=".8"/>`;
  const GOTA = `<path d="M0 -13Q11 4 0 11Q-11 4 0 -13Z" fill="#6cc8ff" stroke="#1d5f9a" stroke-width="2.5"/>`;

  E.homenaje = async function (k) {
    const { parte, voz, cara, C } = k.o.guion, F = C.F, W = k.W, cx = W / 2, S = 1.5, SU = 830;
    // La sala: un velo negro sobre el bingo. Encima, el foco
    const velo = document.createElement("div"); velo.style.cssText = "position:absolute;inset:0;background:#05030b;opacity:0"; k.d.insertBefore(velo, k.svg); k.d.style.background = "none"; let D = 0; const luz = (v, ms) => { const d0 = D; return k.anima(ms, q => velo.style.opacity = D = mez(d0, v, q)); };
    const foco = k.z(`<defs><linearGradient id="hoF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3cf" stop-opacity=".5"/><stop offset="1" stop-color="#ffe2a0" stop-opacity=".1"/></linearGradient><radialGradient id="hoS"><stop offset="0" stop-color="#fff0c4" stop-opacity=".62"/><stop offset=".7" stop-color="#ffdf9a" stop-opacity=".3"/><stop offset="1" stop-color="#ffdf9a" stop-opacity="0"/></radialGradient></defs><path class="co" fill="url(#hoF)"/><ellipse class="su" fill="url(#hoS)"/>`); let fx = cx, fa = 300, fo = 0;
    const co = foco.querySelector(".co"), su = foco.querySelector(".su"); k.cada(() => { foco.style.opacity = fo; co.setAttribute("d", `M${cx - 40} -40H${cx + 40}L${fx + fa} ${SU}H${fx - fa}Z`); su.setAttribute("cx", fx); su.setAttribute("cy", SU); su.setAttribute("rx", fa * 1.12); su.setAttribute("ry", 58); });
    const enciende = async v => { k.son("clic", .9); for (const x of [.8, .2, 1]) { fo = x * v; await k.esp(70); } }, apaga = async () => { k.son("clic", .8); await k.anima(220, q => fo = 1 - q); };
    const dice = async i => { h.rotulo(k, NOM_VOZ[F[i][0]], F[i][1]); await k.si(voz(i)); h.rotulo(k); };
    const tomy = x => actor(k, cara.to, { c: "#2f4a7a", p: "#23262e" }, x, SU, S);
    // Brazo doblado (el de los muñecos es recto): dedo en los labios o mano en el pecho. Devuelve cómo volver al normal
    const dobla = (a, c, cod, m, extra) => { const b2 = a.g.querySelector(".b2"), g = document.createElementNS("http://www.w3.org/2000/svg", "g"), d = `M34 -224L${cod}L${m}`, [x, y] = m.split(" "); g.innerHTML = `<path d="${d}" fill="none" stroke="${T}" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="25" stroke-linecap="round" stroke-linejoin="round"/>${extra || ""}<circle cx="${x}" cy="${y}" r="17" fill="${PIEL}" stroke="${T}" stroke-width="5"/>`; b2.style.display = "none"; a.g.querySelector(".cu").appendChild(g); return () => { g.remove(); b2.style.display = ""; }; };
    const pon = (a, u) => { const i = a.g.querySelector("image"); if (i && u) i.setAttribute("href", u); };

    const R = { k, W, cx, S, SU, cara, luz, enciende, apaga, dice, dobla, pon, GOTA, haz: (x, a, o) => { if (x != null) fx = x; if (a != null) fa = a; if (o != null) fo = o; }, donde: () => [fx, fa, fo] };

    if (C.entra && (!parte || parte === "entra")) { await C.entra(R); velo.style.opacity = D = 1; }
    else if (!parte || parte === "entra") {
      await luz(.93, 2200); await k.esp(250); const a = tomy(cx); a.g.style.opacity = 0; enciende(1).catch(nada); await k.esp(80); a.g.style.opacity = 1; await k.esp(450);
      // Dedo en la boca, y el «shhh» que recorre la sala
      const baja = dobla(a, "#2f4a7a", "84 -196", "4 -252", `<path d="M2 -258V-296" stroke="${T}" stroke-width="19" stroke-linecap="round"/><path d="M2 -258V-296" stroke="${PIEL}" stroke-width="11" stroke-linecap="round"/>`); k.anima(380, q => a.r = 5 * sen(Math.PI * q)).catch(nada); await k.esp(120);
      const sh = [0, 1, 2].map(i => k.z(`<text font-size="${[92, 76, 60][i]}" font-weight="900" fill="#fff" stroke="${T}" stroke-width="12" paint-order="stroke" stroke-linejoin="round" text-anchor="middle" font-family="var(--f-display,system-ui)">${["Shhh…", "shhh…", "shh…"][i]}</text>`)); sh.forEach((g, i) => { const l = i % 2 ? -1 : 1; g.style.opacity = 0; k.esp(i * 330).then(() => k.anima(2300, q => { k.pon(g, cx + l * (150 + 330 * q), 330 - 90 * q + i * 60, l * 8, .6 + .6 * q); g.style.opacity = q < .15 ? q / .15 : li(1.25 - q * 1.25); if (q === 1) g.remove(); }, sale)).catch(nada); });
      await dice("e1"); await k.esp(350);
      baja(); const t0 = k.t; a.br = t => [14 + sen((t - t0) * 2.2) * 9, -30 - sen((t - t0) * 1.9) * 16]; await dice("e2"); await k.esp(300);
      // La mano al corazón
      const pecho = dobla(a, "#2f4a7a", "78 -158", "4 -186"), c = k.z(`<path d="M0 26C-52 -10 -34 -52 0 -26C34 -52 52 -10 0 26Z" fill="#ff4d6d" ${tr(6)}/>`); k.cada(() => k.pon(c, a.x - 14, a.y - 214 * S, 0, .8 + Math.max(0, sen(k.t * 6)) * .16)); c.style.opacity = 0; k.anima(500, q => c.style.opacity = q).catch(nada); await dice("e3"); await k.esp(500);
      k.anima(900, q => { a.g.style.opacity = c.style.opacity = 1 - q; }).catch(nada); k.anima(1000, q => fo = 1 - q).catch(nada); await luz(1, 1100); a.g.remove(); c.remove();
    } else velo.style.opacity = D = 1;

    if (!parte) {
      const v = C.prepara(true); v.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000"; k.d.appendChild(v); k.al(() => v.pause());
      if (v.trae) await k.si(v.trae); if (!v.mal) await k.si(new Promise(ok => { v.onended = v.onerror = ok; v.play().catch(ok); })); v.remove();
    }
    if (!parte || parte === "espera") await espera(k, C);

    if (C.sale && (!parte || parte === "sale")) await C.sale(R);
    else if (!parte || parte === "sale") {
      await k.esp(500); const MX = cx - 60, m = actor(k, cara.llora, { c: "#2f4a7a", p: "#23262e" }, MX, SU, S); fx = MX; fa = 310; m.g.style.opacity = 0; enciende(1).catch(nada); await k.esp(80); m.g.style.opacity = 1;
      // Lágrimas de dibujos: salen por los lados de la cara y caen
      let llora = 1, crece = 0; k.cada(dt => { crece += dt * llora * 13; while (crece > 1) { crece--; const l = Math.random() < .5 ? -1 : 1, g = k.z(GOTA), x = m.x + l * 34, y = m.y - 318 * S + 8, vx = l * az(60, 170), vy = az(-260, -120), e = az(.8, 1.35); k.anima(900, q => { const s = q * .9; k.pon(g, x + vx * s, y + vy * s + 780 * s * s, -l * 20, e); g.style.opacity = q > .85 ? (1 - q) / .15 : 1; if (q === 1) g.remove(); }, u => u).catch(nada); } });
      const solloza = k.cada(() => { m.r = sen(k.t * 9) * 1.6 * llora; }); m.br = t => [14, 142 + sen(t * 11) * 9]; await dice("s1");   // se restriega los ojos
      // Andrés, con la caja de pañuelos
      const a = actor(k, cara.ad, { c: "#3a8f5c", p: "#2b2b33" }, W + 160, SU, S); a.d = -1; const caja = k.z(CAJA); let ca = 1; k.cada(() => { const g = (typeof a.br === "function" ? a.br(k.t) : a.br)[1] * Math.PI / 180; k.pon(caja, a.x - 34 * S + sen(g) * 92 * S, a.y - 224 * S + Math.cos(g) * 92 * S - 14, sen(k.t * 4) * 2, 1.15 * ca || .001); }); const p = k.z(PAN), P = { x: 0, y: 0, s: 1.25, r: 0 }; let suyo = 1; k.cada(() => { if (suyo) { P.x = a.x - 34 * S - 92 * S * .98; P.y = a.y - 224 * S - 50; P.s = .001; } k.pon(p, P.x, P.y, P.r + sen(k.t * 5) * 5, P.s); }); a.br = [12, -78];
      k.anima(900, q => { fx = mez(MX, cx + 60, q); fa = mez(310, 430, q); }).catch(nada); await a.va(cx + 270, 950, sale); await dice("s2");
      const x0 = P.x, y0 = P.y; suyo = 0; k.son("papel", .35); m.br = [14, 100]; await k.anima(420, q => { P.x = mez(x0, m.x + 6, q); P.y = mez(y0, m.y - 318 * S + 44, q) - 70 * sen(Math.PI * q); P.s = mez(.5, 1.25, q); }, sale); a.br = [12, -58]; m.br = [14, 146];
      // Se suena, y suelta el aire
      const fin3 = dice("s3"); fin3.catch(nada); const suena = k.cada(() => { P.s = 1.25 + Math.abs(sen(k.t * 22)) * .22; P.r = sen(k.t * 30) * 7; }); await k.esp(1250); suena(); P.s = 1.25; llora = .35; k.anima(500, q => { m.br = [14, mez(146, -16, q)]; P.x = mez(m.x + 6, m.x + 34 * S + 24, q); P.y = mez(m.y - 318 * S + 44, m.y - 132 * S, q); }).catch(nada); m.r = 0;
      await k.esp(1700); llora = 0; const t1 = k.t; m.br = t => [14 + sen((t - t1) * 3) * 10, -18]; await k.esp(3150); pon(m, cara.to2); k.son("pop", .4); m.salta = 10; await k.esp(950);
      // ¡Luces!
      k.son("trompeta", .45); luz(0, 700).catch(nada); k.anima(500, q => fo = 1 - q).catch(nada); m.salta = a.salta = 34; m.br = [160, -160]; a.br = [160, -160]; p.remove(); k.anima(200, q => ca = 1 - q).catch(nada); for (let i = 0; i < 9; i++) h.vuela(k, PAN, a.x - 130, a.y - 300, az(-520, 420), az(-900, -480), az(1500, 2300), 700); if (typeof confetti === "function") confetti(220); for (let i = 0; i < 5; i++) { chispas(k, az(220, W - 220), az(180, 420), ["#ff3f8e", "#ffb52e", "#2fa8e0", "#3fae5a", "#9a5bff"][i], 18, 240); await k.esp(260); }
      await fin3; k.son("aplausos", .5); solloza(); await k.esp(900); m.salta = a.salta = 0; await Promise.all([m.va(-260, 900, u => u * u), a.va(W + 260, 900, u => u * u)]);
    }
  };
  /* ---------- la espera: collage con la música de fondo hasta que alguien pulse «¿Continuamos?» ---------- */
  const FOTOS = [["00",0.761],["01",0.555],["02",1.333],["03",0.750],["04",0.750],["05",0.978],["06",0.768],["07",1.333],["08",1.361],["09",0.729],["10",0.708],["11",1.456],["12",1.481],["13",0.666],["14",0.684],["15",1.536],["16",0.724],["17",0.750],["18",1.342],["19",1.464],["20",1.389],["21",0.562],["22",0.750],["23",1.333],["26",0.701],["27",1.377],["28",1.333],["29",1.372],["30",1.553],["31",1.459],["32",1.333],["33",1.446],["34",0.705],["35",0.750],["36",1.333],["37",0.666],["38",0.746],["39",1.333],["40",1.339],["41",1.247],["42",1.395],["43",1.342],["44",1.495],["45",0.794],["46",0.750],["47",0.750],["48",1.333]];   // [archivo, ancho/alto]
  document.head.appendChild(Object.assign(document.createElement("style"), { textContent: `.ho-col{position:absolute;inset:0;background:radial-gradient(#3a2b22,#120c0a);opacity:0;transition:opacity 1.2s;pointer-events:auto;overflow:hidden}.ho-col.on{opacity:1}.ho-pag{position:absolute;inset:0;opacity:0;transition:opacity 1.4s}.ho-pag.on{opacity:1}.ho-pag img{position:absolute;box-sizing:border-box;border:.45vh solid #fffaf0;border-radius:.5vh;box-shadow:0 .6vh 2vh #0009;background:#fffaf0}
.ho-cen{position:absolute;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2.2vh;z-index:2;color:#ffe9c4;font:700 clamp(18px,4.4vh,60px)/1 Baskerville,Georgia,serif;white-space:nowrap}.ho-cen button{margin:0;padding:2.6vh 4.4vh;min-width:0;font:800 clamp(20px,4.6vh,60px)/1 var(--f-display,system-ui);border-radius:99px;background:#ffb52e;color:#1a1030;cursor:pointer;animation:hoLat 2.4s ease-in-out infinite}@keyframes hoLat{50%{transform:scale(1.05)}}body.ho-esp .it-salta,body.ho-esp .vd-bar{display:none!important}` }));
  // Tres filas de fotos enteras, sin recortar, con un hueco en medio para el botón: no se tapa ninguna
  function reparte(cola, W, H) {
    const g = H * .014, hw = Math.max(H * .56, W * .27); let mejor = null;
    for (let v = 0; v < 5000; v++) {
      const n = 11 + v % 7, L = (v % 3 ? cola.slice(0, 20) : cola.slice(0, n)).sort(() => Math.random() - .5).slice(0, n), a = Math.round(n * .37), l = Math.max(1, Math.round((n - 2 * a) / 2)), F = [L.slice(0, a), L.slice(a, a + l), L.slice(a + l, n - a), L.slice(n - a)]; if (!F[2].length) continue;
      const s = x => x.reduce((t, f) => t + f[1], 0), h1 = (W - g * (F[0].length + 1)) / s(F[0]), h3 = (W - g * (F[3].length + 1)) / s(F[3]), h2 = (W - hw - g * (F[1].length + F[2].length + 2)) / (s(F[1]) + s(F[2])), e = Math.abs(h1 + h2 + h3 + 4 * g - H) / H + Math.max(0, Math.max(h1, h2, h3) / Math.min(h1, h2, h3) - 1.35) + Math.abs(s(F[1]) - s(F[2])) * .12;
      if (!mejor || e < mejor.e) mejor = { e, F, h: [h1, h2, h3] };
    }
    const { F, h } = mejor, t = h[0] + h[1] + h[2] + 4 * g, z = Math.min(1, H / t), ox = (W - W * z) / 2, oy = Math.max(0, (H - t * z) / 2), P = []; let y = g, cen = null;
    const fila = (L, x, y, h) => { for (const f of L) { P.push({ f: f[0], x: ox + x * z, y: oy + y * z, w: f[1] * h * z, h: h * z }); x += f[1] * h + g; } return x; };
    fila(F[0], g, y, h[0]); y += h[0] + g; const x1 = fila(F[1], g, y, h[1]); fila(F[2], x1 + hw, y, h[1]); cen = { x: ox + x1 * z, y: oy + y * z, w: (hw - g) * z, h: h[1] * z }; y += h[1] + g; fila(F[3], g, y, h[2]); return { P, cen, usadas: F.flat() };
  }
  async function espera(k, C) {
    const DIR = C.dir, FOTOS = C.fotos, url = C.url || (r => r);
    const d = document.createElement("div"); d.className = "ho-col " + (C.clase || ""); d.innerHTML = `<div class="ho-cen">${C.html || `<span>${C.nom} ❤️</span>`}<button type="button">${C.boton || "¿Continuamos?"}</button></div>`; k.d.appendChild(d); document.body.classList.add("ho-esp"); const cen = d.firstChild, b = cen.querySelector("button");
    const m = new Audio(C.musica || DIR + "marco/musica.mp3"); m.loop = true; m.volume = 0; m.play().catch(nada); let vol = .5; const q = setInterval(() => { m.volume = li(m.volume + Math.max(-.03, Math.min(.012, vol - m.volume))); if (!vol && m.volume < .02) { m.pause(); clearInterval(q); } }, 60);
    k.al(() => { vol = 0; document.body.classList.remove("ho-esp"); });
    let on = true, cola = FOTOS.slice().sort(() => Math.random() - .5), ant = null, tm = 0; const pagina = async () => {
      const r = reparte(cola, innerWidth, innerHeight), p = document.createElement("div"); p.className = "ho-pag"; cola = cola.filter(f => !r.usadas.includes(f)); if (cola.length < 20) cola = cola.concat(FOTOS.filter(f => !cola.includes(f)).sort(() => Math.random() - .5));
      const I = r.P.map(o => { const i = new Image(), u = C.ruta ? C.ruta(o.f) : DIR + "fotos/" + o.f + ".jpg"; i.ya = Promise.resolve(url(u)).then(z => { i.src = z; return i.decode(); }).catch(nada); i.alt = ""; i.style.cssText = `left:${o.x}px;top:${o.y}px;width:${o.w}px;height:${o.h}px`; p.appendChild(i); return i; }); await Promise.race([Promise.all(I.map(i => i.ya)), new Promise(z => setTimeout(z, 5000))]); if (!on) return;
      d.insertBefore(p, cen); void p.offsetWidth; p.classList.add("on"); if (ant) { const v = ant; v.classList.remove("on"); setTimeout(() => v.remove(), 1500); } ant = p; Object.assign(cen.style, { left: r.cen.x + "px", top: r.cen.y + "px", width: r.cen.w + "px", height: r.cen.h + "px" }); tm = setTimeout(pagina, 15000);
    };
    k.al(() => { on = false; clearTimeout(tm); }); await k.si(pagina()); d.classList.add("on");
    await k.si(new Promise(ok => { b.onclick = e => { e.stopPropagation(); ok(); }; })); vol = 0; on = false; clearTimeout(tm); document.body.classList.remove("ho-esp"); d.classList.remove("on"); await k.esp(1300); d.remove();
  }
  Cantes.ids = Object.keys(E);

  const existe = u => (window.CARAS_ALL || []).some(x => x.u === u), foto = (q, f) => { const u = "fotos/caras/" + f + ".jpg"; return existe(u) ? u : (hablaCara(q) || { u: "" }).u; };   // si falta la elegida, la que tenga puesta en «Caras»
  const firma = () => S.called.slice(0, 6).join(), lee = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, pon = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  /* C: { dir, nom, titulo, F: frases, fotos, caras(), K: clave de «ya salió», on: casilla de Ajustes, puede(), entra(R), sale(R) } */
  function crea(C) {
    async function ver(parte) {
      if (C.antes) await C.antes(); const suena = new Set(), A = {}; for (const i in C.F) { const a = A[i] = new Audio(), p = C.voz ? C.voz(i) : C.dir + "marco/" + i + ".mp3"; a.preload = "auto"; try { a.src = await p || `audio/${C.F[i][0]}/${PANAS.clave(...C.F[i])}.mp3`; } catch (e) { } }
      const cara = C.caras(foto); await Promise.all(Object.values(cara).filter(Boolean).map(u => { const i = new Image(); i.src = u; return i.decode().catch(nada); }));
      const toca = a => new Promise(ok => { suena.add(a); const f = () => { suena.delete(a); ok(); }; a.onended = a.onerror = f; a.play().catch(f); });
      window.HOMENAJE_ON = true;   // la música de fondo se calla
      try { return await Cantes.corre("homenaje", { n: 1, tope: 108e5, guion: { parte, cara, C, voz: i => { A[i].volume = 1; return toca(A[i]); } }, son: (x, v) => { if (!S.sfxOn) return; const a = new Audio(`audio/fx/${x}.mp3`); a.volume = v; toca(a); } }); }
      finally { window.HOMENAJE_ON = false; suena.forEach(a => a.pause()); }
    }
    // El vídeo se va cargando unas bolas antes, para que no se corte
    let listo = null; C.prepara = usa => { if (!listo) { listo = document.createElement("video"); listo.preload = "auto"; listo.playsInline = true; const u = C.dir + (C.video || "homenaje.mp4"), v = listo; if (C.url) { v.trae = Promise.resolve(C.url(u)).then(z => { v.src = z; }).catch(() => { v.mal = 1; }); } else v.src = u; } const v = listo; if (usa) listo = null; return v; };
    // En la partida: una sola vez en la noche (12 horas), a partir de la bola 40
    const BOLA = 40, visto = () => { const v = +lee(C.K) || 0; return Date.now() - v < 432e5 ? v : 0; }, olvida = () => { try { localStorage.removeItem(C.K); } catch (e) { } };
    async function auto() {
      const n = S.called.length; if (S[C.on] === false || !window.NOCHE || !NOCHE.puede() || !!(window.PANAS && PANAS.on) !== !!C.panas || n < BOLA - 12 || visto() || (C.puede && !C.puede())) return false;
      if (n < BOLA || (NOCHE.sigue() && n < NB - 20)) { C.prepara(); return false; } pon(C.K, Date.now()); pon("bingo.homenajePartida", firma()); const todo = () => ver(); if (window.REVER) REVER.apunta(C.titulo, todo); await INTRO.conSalto(todo); return true;
    }
    return { ver, auto, visto, olvida };
  }
  window.HOMENAJE = Object.assign(crea({ dir: DIR, nom: "Pepe y Lola", titulo: "El homenaje a Pepe y Lola", F, fotos: FOTOS, K: "bingo.homenajeVisto", on: "homenajeOn", caras: c => ({ to: c("to", "c03fac1d0"), to2: c("to", "c3a3e6771"), llora: c("to", "c7d4cce86"), ad: DIR + "marco/andres.jpg" }) }), { crea, CAJA, PAN, otraPartida: () => lee("bingo.homenajePartida") !== firma() });
})();
