/* Memes con efecto especial: la pantalla del bingo reacciona al vídeo. Los llama publi.js (momento) con
   a = rutina en marcha ({cortada, limpia}) y h = ayudas {m, f, c, meme, dice, precarga, duck, sinCara, sleep, nombre}.
   Todo lo que tocan se apunta en a.limpia, para que la pantalla vuelva a su sitio aunque se corte a medias. */
(function () {
  "use strict";
  const $q = s => document.querySelector(s), az = (a, b) => a + Math.random() * (b - a), ancha = () => innerWidth > 900;
  const celdas = () => [...document.querySelectorAll("#board .cell")];
  const st = document.createElement("style");
  st.textContent = `
.fxcapa{position:fixed;inset:0;z-index:9300;pointer-events:none}
#fxfoco{opacity:0;transition:opacity .5s}
#fxfoco.on{opacity:1}
#fxpeli{backdrop-filter:grayscale(1) contrast(1.15) brightness(.72);-webkit-backdrop-filter:grayscale(1) contrast(1.15) brightness(.72)}
#fxpeli::before,#fxpeli::after{content:"";position:absolute;left:0;right:0;height:9vh;background:#000;animation:fxBanda .5s ease-out both}
#fxpeli::before{top:0;transform-origin:top}#fxpeli::after{bottom:0;transform-origin:bottom}
@keyframes fxBanda{from{transform:scaleY(0)}}
#fxpeli .cr{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.6vh;text-align:center;padding:12vh 6vw;font-family:Windsor,"Cooper Black",Georgia,serif;color:#fff;text-shadow:0 3px 0 #000,0 0 30px #000,0 0 60px #000}
#fxpeli small{font-size:clamp(18px,3vw,46px);letter-spacing:.04em}
#fxpeli b{font-size:clamp(36px,8vw,124px);line-height:1.02;font-weight:700}
#fxtinte{background:radial-gradient(circle,#9fd8ff22 30%,#bfe6ff88);opacity:0;transition:opacity 1s}
#fxtinte.on{opacity:1}
#board.tirita .cell{animation:fxTirita .09s linear infinite alternate!important}
#board.tirita .cell:nth-child(3n){animation-duration:.07s!important}#board.tirita .cell:nth-child(3n+1){animation-duration:.11s!important}
#board.tirita .cell:not(.on){background:#bfe6ff33;color:#e6f6ff}
@keyframes fxTirita{from{transform:translate(-1.6px,.8px) rotate(-1.6deg)}to{transform:translate(1.6px,-.8px) rotate(1.6deg)}}
`;
  document.head.appendChild(st);

  // Recoge lo que hay que deshacer. fin() se puede llamar varias veces.
  function escena(a) {
    const L = []; let hecho = false;
    const e = {
      al: f => L.push(f),
      capa: (id, tag) => { const d = document.createElement(tag || "div"); d.id = id; d.className = "fxcapa"; document.body.appendChild(d); L.push(() => d.remove()); return d; },
      anima: (el, k, o) => { const x = el.animate(k, { fill: "forwards", ...o }); L.push(() => x.cancel()); return x; },
      estilo: (el, p) => { const v = {}; for (const k in p) { v[k] = el.style[k]; el.style[k] = p[k]; } L.push(() => Object.assign(el.style, v)); },
      fin: () => { if (hecho) return; hecho = true; L.reverse().forEach(f => { try { f(); } catch (x) { } }); }
    };
    a.limpia = e.fin; e.estilo(document.documentElement, { overflow: "hidden" }); return e;
  }
  const oye = () => !(typeof S !== "undefined" && !S.sfxOn);
  // Ruido filtrado: retumbar, crujir, burbujas, taponazo
  function ruido(e, { d = 1, f = 200, t = "lowpass", v = .3, sube = .05, q = 1, f2 }) {
    if (!oye()) return;
    try {
      const c = new (window.AudioContext || window.webkitAudioContext)(), n = c.sampleRate * d | 0, b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
      const s = c.createBufferSource(), g = c.createGain(), k = c.createBiquadFilter(), t0 = c.currentTime; s.buffer = b; k.type = t; k.Q.value = q; k.frequency.setValueAtTime(f, t0); if (f2) k.frequency.exponentialRampToValueAtTime(f2, t0 + d);
      g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + sube); g.gain.exponentialRampToValueAtTime(.0005, t0 + d); s.connect(k); k.connect(g); g.connect(c.destination); s.start();
      const cierra = () => { if (c.state !== "closed") c.close(); }; setTimeout(cierra, d * 1000 + 200); e.al(cierra);
    } catch (x) { }
  }
  const centro = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r }; };
  const izq = () => ancha() ? { css: { left: "3vw", top: "16vh", width: "min(41vw,76vh)" } } : { gr: 1 };
  // lanza el vídeo y avisa en cuanto empieza a sonar (o si falla), para ir a la vez que él
  function conVideo(h, o) { const v = h.precarga(h.m), suena = new Promise(r => { v.addEventListener("playing", r, { once: true }); v.addEventListener("error", r, { once: true }); }); return { v, lanza: () => { const p = h.meme(h.m, { ...o, media: v }); return { p, suena: Promise.race([suena, p]) }; } }; }

  /* 1. El terremoto: con el grito tiembla todo y los números se caen; luego vuelven de un salto */
  async function terremoto(a, h) {
    const V = conVideo(h, { ...izq(), lb: h.f ? h.f.t : "" }), grito = /marmota/.test(h.m.v) ? [250, 1200] : [600, 1750];
    await h.dice(h.c, h.f); if (a.cortada) return true;
    const e = escena(a), C = celdas(), main = $q("main"), card = $q("#cardTab"), { p, suena } = V.lanza(); await suena; await h.sleep(grito[0]); if (a.cortada) return true;
    if (card) e.estilo(card, { overflow: "visible", position: "relative", zIndex: 5 });
    const k = [{ transform: "none" }]; for (let i = 1; i < 34; i++) { const z = 15 * Math.sin(Math.PI * i / 34) + 3; k.push({ transform: `translate(${az(-z, z)}px,${az(-z, z)}px) rotate(${az(-z, z) / 14}deg)` }); } k.push({ transform: "none" });
    e.anima(main, k, { duration: grito[1] + 500 }); ruido(e, { d: 2.6, f: 95, v: .8, sube: .2 });
    const caidas = C.map(c => {
      const r = c.getBoundingClientRect(), suelo = innerHeight - r.bottom - az(0, r.height * 1.6), x = az(-60, 60), g = az(-200, 200), d = az(100, grito[1]);
      return { c, x, g, y: suelo, an: e.anima(c, [{ transform: "none", easing: "cubic-bezier(.55,0,1,.45)" }, { transform: `translate(${x * .6}px,${suelo}px) rotate(${g * .8}deg)`, offset: .55, easing: "ease-out" }, { transform: `translate(${x * .8}px,${suelo - Math.min(70, r.height * 1.2)}px) rotate(${g * .9}deg)`, offset: .76, easing: "ease-in" }, { transform: `translate(${x}px,${suelo}px) rotate(${g}deg)` }], { duration: 950, delay: d }) };
    });
    await p; if (a.cortada) return true; await h.sleep(250); if (a.cortada) return true;
    caidas.forEach((o, i) => { const de = getComputedStyle(o.c).transform; o.an.cancel(); e.anima(o.c, [{ transform: de }, { transform: `translate(0,-${az(20, 60)}px) rotate(0) scale(1.12)`, offset: .7, easing: "ease-in" }, { transform: "none" }], { duration: 620, delay: (i % 10) * 28 + (i / 10 | 0) * 22, fill: "both", easing: "cubic-bezier(.2,.8,.3,1)" }); });
    ruido(e, { d: .5, f: 300, f2: 2400, t: "bandpass", v: .25 }); await h.sleep(1150); e.fin(); return true;
  }

  /* 2. Final de película: el cartón no valía → blanco y negro, la imagen se acerca y salen los créditos con los nombres de casa */
  async function pelicula(a, h) {
    const mus = new Audio("publi/fx_creditos.mp3"); mus.preload = "auto"; const N = (typeof playerNames === "function" ? playerNames() : []).filter(n => n !== h.nombre).sort(() => Math.random() - .5);
    await Promise.race([new Promise(r => { mus.oncanplaythrough = mus.onerror = r; }), h.sleep(1500)]); if (a.cortada) return true;
    const e = escena(a), main = $q("main"), b = centro($q("#ball")), r = main.getBoundingClientRect(); e.al(() => mus.pause());
    h.duck(true); h.sinCara(); e.estilo(main, { transformOrigin: `${b.x - r.left}px ${b.y - r.top}px` });
    const d = e.capa("fxpeli"), cr = document.createElement("div"); cr.className = "cr"; d.appendChild(cr);
    const z = Math.min(1.9, 1 + innerWidth / 1700); e.anima(main, [{ transform: "none" }, { transform: `translate(${(innerWidth / 2 - b.x) * .55}px,${(innerHeight / 2 - b.y) * .55}px) scale(${z})` }], { duration: 6200, easing: "cubic-bezier(.2,.6,.3,1)" });
    mus.play().catch(() => { });
    const T = [["Dirigido por", N[0] || "La familia"], ["Cartón falso", h.nombre || N[1] || "Alguien de aquí"], ["Guion", N[2] || "El bombo"], ["", "Ningún número ha sufrido daños"]];
    await h.sleep(650);
    for (const [t, n] of T) {
      if (a.cortada) return true; cr.innerHTML = "<small></small><b></b>"; cr.firstChild.textContent = t; cr.lastChild.textContent = n; if (!t) { cr.firstChild.remove(); cr.lastChild.style.fontSize = "clamp(28px,5vw,80px)"; }
      await h.sleep(1430);
    }
    if (a.cortada) return true; cr.textContent = ""; mus.pause(); await h.dice(h.c, h.f); if (a.cortada) return true;
    e.fin(); return true;
  }

  /* 3. La ardilla: foco en la última bola, la imagen se acerca a golpes con la música… y aparece mirando */
  async function ardilla(a, h) {
    const V = conVideo(h, ancha() ? { css: { left: "auto", right: "5vw", top: "14vh", width: "min(56vw,84vh)" }, espera: 1050, lb: "¡CHAN, CHAN, CHAAAN!" } : { gr: 1, espera: 1050, lb: "¡CHAN, CHAN, CHAAAN!" });
    const e = escena(a), main = $q("main"), b = centro($q("#ball")), r = main.getBoundingClientRect(), R = b.r.width * .62, f = e.capa("fxfoco");
    const foco = z => f.style.background = `radial-gradient(circle at ${b.x}px ${b.y}px,#0000 ${R * z}px,#02010aee ${R * z + 70}px,#02010af7)`; foco(1);
    e.estilo(main, { transformOrigin: `${b.x - r.left}px ${b.y - r.top}px` }); h.duck(true); void f.offsetWidth; f.classList.add("on");
    await h.dice(h.c, h.f); if (a.cortada) return true;
    const { p, suena } = V.lanza(); await suena;
    const Z = [1.1, 1.22, 1.36]; for (let i = 0; i < 3; i++) { if (a.cortada) return true; foco(Z[i]); e.anima(main, [{ transform: `scale(${i ? Z[i - 1] : 1})` }, { transform: `scale(${Z[i] + .04})`, offset: .6 }, { transform: `scale(${Z[i]})` }], { duration: 170, easing: "ease-out" }); await h.sleep(350); }
    await p; if (a.cortada) return true; f.classList.remove("on"); e.anima(main, [{ transform: `scale(${Z[2]})` }, { transform: "none" }], { duration: 450, easing: "ease-in-out" }); await h.sleep(520); e.fin(); return true;
  }

  /* 4. Travolta: los números se esfuman, él los busca en el tablero vacío y vuelven de golpe */
  async function travolta(a, h) {
    const bd = $q("#board").getBoundingClientRect(), al = Math.min(bd.width * .5, bd.height), V = conVideo(h, ancha() && bd.width > 380 ? { css: { left: bd.left + "px", top: Math.max(10, bd.top + (bd.height - al) / 2 - 20) + "px", width: bd.width + "px" }, lb: h.f ? h.f.t : "" } : { gr: 1, lb: h.f ? h.f.t : "" });
    const e = escena(a), C = celdas(), orden = C.map((c, i) => [c, Math.abs(i % 10 - 4.5) + Math.abs((i / 10 | 0) - 4)]), M = Math.max(...orden.map(o => o[1])); h.duck(true);
    ruido(e, { d: 1.1, f: 2600, f2: 180, t: "bandpass", v: .3, q: 2 });
    orden.forEach(([c, k]) => e.anima(c, [{ transform: "none", opacity: 1 }, { transform: "scale(1.15)", opacity: 1, offset: .25 }, { transform: `translate(${az(-30, 30)}px,-24px) scale(0) rotate(${az(-240, 240)}deg)`, opacity: 0 }], { duration: 480, delay: (M - k) * 75, easing: "ease-in" }));
    await h.sleep(900); if (a.cortada) return true; await h.dice(h.c, h.f); if (a.cortada) return true;
    await V.lanza().p; if (a.cortada) return true;
    ruido(e, { d: .6, f: 250, f2: 2600, t: "bandpass", v: .3, q: 2 });
    orden.forEach(([c, k]) => e.anima(c, [{ transform: "scale(0)", opacity: 0 }, { transform: "scale(1.35)", opacity: 1, offset: .6 }, { transform: "none", opacity: 1 }], { duration: 420, delay: k * 32, fill: "both", easing: "ease-out" }));
    await h.sleep(800); e.fin(); return true;
  }

  /* lienzo a pantalla completa: pinta(ctx, ancho, alto, segundos) hasta que se quita la capa */
  function lienzo(e, id, pinta) {
    const c = e.capa(id, "canvas"), k = Math.min(1.5, devicePixelRatio || 1), W = innerWidth, H = innerHeight, x = c.getContext("2d"); c.width = W * k; c.height = H * k; c.style.width = "100%"; c.style.height = "100%";
    const t0 = performance.now(); let id2; const f = () => { x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H); pinta(x, W, H, (performance.now() - t0) / 1000); id2 = requestAnimationFrame(f); }; f(); e.al(() => cancelAnimationFrame(id2)); return c;
  }

  /* 5. El frío: la pantalla se escarcha y nieva, los números tiritan con el perro y luego se derrite */
  async function frio(a, h) {
    const V = conVideo(h, { ...izq(), lb: h.f ? h.f.t : "" }), e = escena(a), t = e.capa("fxtinte"), bd = $q("#board"); h.duck(true);
    // cristales de hielo que crecen desde los bordes, dibujados una vez en trazos ordenados
    const W = innerWidth, H = innerHeight, T = [], rama = (x, y, g, l, n, t0) => {
      const x2 = x + Math.cos(g) * l, y2 = y + Math.sin(g) * l; T.push([t0, x, y, x2, y2, n]); if (n < 1) return;
      for (let i = 1; i < 5; i++) { const q = i / 5, ll = l * (.62 - q * .5); for (const s of [-1, 1]) rama(x + (x2 - x) * q, y + (y2 - y) * q, g + s * 1.05, ll, n - 1, t0 + q * .5); }
    };
    const m = Math.min(W, H); for (let i = 0; i < 120; i++) { const u = (i + Math.random()) / 120 * 2 * (W + H); let x, y; if (u < W) [x, y] = [u, 0]; else if (u < W + H) [x, y] = [W, u - W]; else if (u < 2 * W + H) [x, y] = [u - W - H, H]; else [x, y] = [0, u - 2 * W - H]; rama(x, y, Math.atan2(H / 2 - y, W / 2 - x) + az(-.7, .7), m * az(.05, .17) * (Math.random() < .15 ? 1.5 : 1), 2, az(0, .9)); }
    T.sort((p, q) => p[0] - q[0]); const hielo = document.createElement("canvas"); hielo.width = W; hielo.height = H; const hx = hielo.getContext("2d"); hx.lineCap = "round"; let hechas = 0, deshielo = 0;
    const V0 = hx.createRadialGradient(W / 2, H / 2, m * .42, W / 2, H / 2, Math.hypot(W, H) / 2); V0.addColorStop(0, "#e8f7ff00"); V0.addColorStop(1, "#e8f7ffd0");
    const copos = [...Array(110)].map(() => ({ x: az(0, W), y: az(-H, H), r: az(1.5, 5), v: az(60, 190), f: az(0, 6) })), gotas = [...Array(46)].map(() => ({ x: az(0, W), y: az(-60, H * .3), v: az(300, 800), l: az(12, 40) }));
    lienzo(e, "fxhielo", (x, W, H, s) => {
      while (hechas < T.length && T[hechas][0] < s * .95) { const q = T[hechas++]; hx.strokeStyle = `rgba(240,250,255,${.34 + q[5] * .2})`; hx.lineWidth = .8 + q[5] * 1.1; hx.beginPath(); hx.moveTo(q[1], q[2]); hx.lineTo(q[3], q[4]); hx.stroke(); }
      const d = deshielo ? Math.min(1, (performance.now() - deshielo) / 1300) : 0;
      x.globalAlpha = Math.min(1, s / 1.3) * (1 - d); x.fillStyle = V0; x.fillRect(0, 0, W, H); x.drawImage(hielo, 0, d * d * 90, W, H);
      x.globalAlpha = (1 - d) * Math.min(1, s); x.fillStyle = "#fff"; for (const c of copos) { const y = (c.y + c.v * s + H) % (H + 20) - 10; x.beginPath(); x.arc(c.x + Math.sin(s * 1.6 + c.f) * 22, y, c.r, 0, 7); x.fill(); }
      if (d) { x.globalAlpha = Math.min(1, (1 - d) * 2); x.strokeStyle = "#cdeeff"; x.lineCap = "round"; const s2 = d * 1.3; for (const g of gotas) { x.lineWidth = 4; const y = g.y + g.v * s2; x.beginPath(); x.moveTo(g.x, y - g.l); x.lineTo(g.x, y); x.stroke(); } }
    });
    void t.offsetWidth; t.classList.add("on"); ruido(e, { d: 2.4, f: 700, f2: 1500, t: "bandpass", v: .22, sube: 1, q: 3 });
    await h.sleep(1100); if (a.cortada) return true; e.al(() => bd.classList.remove("tirita")); bd.classList.add("tirita");
    await h.dice(h.c, h.f); if (a.cortada) return true; await V.lanza().p; if (a.cortada) return true;
    bd.classList.remove("tirita"); deshielo = performance.now(); t.classList.remove("on"); await h.sleep(1350); e.fin(); return true;
  }

  /* 6. El brindis: la pantalla se llena de champán con burbujas mientras brinda DiCaprio, y al final salta el corcho */
  async function brindis(a, h) {
    const V = conVideo(h, { css: { left: "2vw", bottom: "4vh", width: ancha() ? "min(38vw,520px)" : "60vw" }, lb: h.f ? h.f.t : "" }); await h.dice(h.c, h.f); if (a.cortada) return true;
    const e = escena(a); let vacia = 0, corcho = null; const G = [];
    const B = [...Array(130)].map(() => ({ x: Math.random(), r: az(2, 9), v: az(90, 300), f: az(0, 9), p: Math.random() })), E = [...Array(70)].map((_, i) => ({ x: (i + Math.random()) / 70, r: az(9, 26), y: az(-8, 12) }));
    lienzo(e, "fxchampan", (x, W, H, s) => {
      const d = vacia ? (performance.now() - vacia) / 1000 : 0, sube = Math.min(1, s / 3.4), n = .8 * (1 - Math.pow(1 - sube, 2)), baja = Math.max(0, 1 - Math.pow(Math.max(0, d - .35) / 1.1, 2)), Y = H - H * n * baja;
      const ola = q => Y + Math.sin(q * 9 + s * 3) * 9 + Math.sin(q * 21 - s * 4.4) * 4;
      if (baja > 0) {
        const g = x.createLinearGradient(0, Y, 0, H); g.addColorStop(0, "#fff0b0d0"); g.addColorStop(.35, "#ffd75ed0"); g.addColorStop(1, "#ffb52ee0"); x.fillStyle = g; x.beginPath(); x.moveTo(0, H); for (let q = 0; q <= 1.001; q += .02) x.lineTo(q * W, ola(q)); x.lineTo(W, H); x.fill();
        const al = H - Y; if (al > 20) for (const b of B) { const y = H - ((b.v * s + b.p * 900) % al); x.beginPath(); x.arc(b.x * W + Math.sin(s * 3 + b.f) * 7, y, b.r, 0, 7); x.fillStyle = "#fffbe64d"; x.fill(); x.strokeStyle = "#ffffffa8"; x.lineWidth = 1.3; x.stroke(); }
        for (const k of E) { x.beginPath(); x.arc(k.x * W, ola(k.x) + k.y, k.r * (.85 + .15 * Math.sin(s * 5 + k.x * 40)), 0, 7); x.fillStyle = "#fffdf2d9"; x.fill(); }
      }
      if (corcho) { const t = d; for (const p of G) { const px = p.x + p.vx * t, py = p.y + p.vy * t + 750 * t * t; x.beginPath(); x.arc(px, py, p.r, 0, 7); x.fillStyle = p.c; x.fill(); }
        const px = corcho.x + corcho.vx * t, py = corcho.y + corcho.vy * t + 620 * t * t; x.save(); x.translate(px, py); x.rotate(t * 13); const q = Math.max(34, W * .042); x.fillStyle = "#c99a5e"; x.beginPath(); x.roundRect(-q * .55, -q * .2, q * 1.1, q * 1.3, q * .2); x.fill(); x.fillStyle = "#dfb67c"; x.beginPath(); x.roundRect(-q * .8, -q * .85, q * 1.6, q * .8, q * .38); x.fill(); x.restore(); }
    });
    ruido(e, { d: 5, f: 5200, t: "highpass", v: .05, sube: 1.2 });
    await h.sleep(500); if (a.cortada) return true; await V.lanza().p; if (a.cortada) return true;
    const W = innerWidth, H = innerHeight; corcho = { x: W * .5, y: H * .95, vx: W * .16, vy: -H * 1.3 }; for (let i = 0; i < 170; i++) G.push({ x: W * .5, y: H * .95, vx: az(-.42, .42) * W, vy: -az(.5, 1.6) * H, r: az(2, 9), c: Math.random() < .5 ? "#fff6cfe0" : "#ffd766d0" });
    vacia = performance.now(); ruido(e, { d: .16, f: 900, t: "bandpass", v: 1, sube: .004, q: .8 }); ruido(e, { d: 1.3, f: 4200, t: "highpass", v: .14, sube: .05 });
    if (typeof confetti === "function") confetti(120);
    await h.sleep(1900); e.fin(); return true;
  }
  window.MemesFX = { terremoto, pelicula, ardilla, travolta, frio, brindis };
})();
