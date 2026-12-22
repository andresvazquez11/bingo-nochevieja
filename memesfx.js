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
#fxazul{background:#0a6fd6;color:#fff;display:flex;align-items:center;font-family:"Helvetica Neue","Segoe UI",Arial,sans-serif;cursor:none;pointer-events:auto}
#fxazul .q{padding:0 11vw;max-width:1500px}#fxazul .t{font-size:clamp(80px,15vw,230px);line-height:1;margin-bottom:3vh}
#fxazul p{font-size:clamp(20px,2.7vw,44px);line-height:1.35;margin:0 0 3vh;font-weight:300}#fxazul small{font-size:clamp(13px,1.35vw,22px);line-height:1.6;opacity:.92}
#fxazul,#fxazul *{font-family:"Helvetica Neue","Segoe UI",Helvetica,Arial,sans-serif!important}#fxazul b{font-weight:600}
#fxazul.broma{background:radial-gradient(circle,#ffcf3f,#ff5e9c);justify-content:center;text-align:center}#fxazul.broma p{font-weight:900;font-size:clamp(28px,5vw,84px);text-shadow:0 4px 0 #0003}
#fxblanco{background:#fff;z-index:9450}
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
  /* ---------- segunda tanda ---------- */
  // Sonido dibujado muestra a muestra: f(t) devuelve -1…1
  function sonido(e, d, f, v = .3) {
    if (!oye()) return;
    try {
      const c = new (window.AudioContext || window.webkitAudioContext)(), n = 22050 * d | 0, b = c.createBuffer(1, n, 22050), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = f(i / 22050) * v;
      const s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(); const cierra = () => { if (c.state !== "closed") c.close(); }; setTimeout(cierra, d * 1000 + 200); e.al(cierra);
    } catch (x) { }
  }
  const cuad = (t, f) => Math.sin(6.2832 * f * t) > 0 ? .5 : -.5, sen = (t, f) => Math.sin(6.2832 * f * t);
  const suave = x => (x = Math.max(0, Math.min(1, x)), x * x * (3 - 2 * x)), lim = (x, a, b) => Math.max(a, Math.min(b, x));
  const color = c => (c.classList.contains("on") && getComputedStyle(c).getPropertyValue("--bc").trim()) || "#6f5bc0";
  function bola(x, px, py, r, col, n, g = 0) {   // una bola de bingo dibujada
    x.save(); x.translate(px, py); x.rotate(g); x.beginPath(); x.arc(0, 0, r, 0, 7); x.fillStyle = col; x.fill(); x.beginPath(); x.arc(-r * .3, -r * .35, r * .35, 0, 7); x.fillStyle = "#ffffff38"; x.fill();
    x.beginPath(); x.arc(0, 0, r * .62, 0, 7); x.fillStyle = "#fffdf6"; x.fill(); x.fillStyle = "#1a1208"; x.font = `900 ${r * .72}px Fredoka,Nunito,Arial`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(n, 0, r * .05); x.restore();
  }
  const cajaC = (w, t) => ({ css: { left: "0", right: "0", margin: "0 auto", top: t, width: w } });

  /* 7. Los ojitos: se apaga la luz y a cada número le salen ojos; con el gato ponen carita de pena */
  async function ojitos(a, h) {
    const V = conVideo(h, { ...izq(), lb: h.f ? h.f.t : "" }), e = escena(a), d = e.capa("fxfoco"); d.style.background = "#04020ff2"; h.duck(true); void d.offsetWidth; d.classList.add("on");
    const O = celdas().map(c => { const { x, y, r } = centro(c); return { x, y, s: Math.min(r.width, r.height), n: az(.35, 1.5), p: az(0, 5), on: c.classList.contains("on"), col: color(c) }; }), b = centro($q("#ball")); O.push({ x: b.x, y: b.y, s: b.r.width, n: .2, p: 1, on: 1, col: "#ffd23f" });
    let pena = 0, fin = 0; const T = () => performance.now() / 1000;
    lienzo(e, "fxojos", (x, W, H, s) => {
      const q = pena ? suave((T() - pena) / .8) : 0, sale = fin ? 1 - suave((T() - fin) / .35) : 1, mx = s < 1.6 ? 0 : s < 2.3 ? -1 : s < 3 ? 1 : Math.sin(s * 1.7);
      for (const o of O) {
        const ab = suave((s - o.n) / .2) * sale; if (ab <= 0) continue;
        const pp = (s + o.p) % 3.1, pest = pp < .13 ? Math.abs(pp - .065) / .065 : 1, R = o.s * .19 * (1 + q * .12), abr = Math.max(.04, ab * pest), ang = Math.atan2(H * .45 - o.y, W * .2 - o.x), dx = (1 - q) * mx * .42 + q * Math.cos(ang) * .22, dy = q * (Math.sin(ang) * .2 - .1);
        x.globalAlpha = .2 * ab; x.fillStyle = o.col; if (o.on) { x.beginPath(); x.arc(o.x, o.y, o.s * .56, 0, 7); x.fill(); } x.globalAlpha = 1;
        for (const l of [-1, 1]) {
          const cx = o.x + l * R * 1.04, cy = o.y; x.save(); x.translate(cx, cy); x.scale(1, abr); x.beginPath(); x.ellipse(0, 0, R, R * 1.18, 0, 0, 7); x.fillStyle = "#fff"; x.fill(); x.clip();
          const pr = R * (.5 + q * .32); x.beginPath(); x.arc(dx * R, dy * R, pr, 0, 7); x.fillStyle = "#120a20"; x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.arc(dx * R - pr * .32, dy * R - pr * .38, pr * (.24 + q * .1), 0, 7); x.fill(); x.beginPath(); x.arc(dx * R + pr * .34, dy * R + pr * .3, pr * .15, 0, 7); x.fill();
          if (q) { x.fillStyle = `rgba(150,215,255,${.6 * q})`; x.beginPath(); x.ellipse(0, R * 1.12, R, R * .4, 0, 0, 7); x.fill(); } x.restore();
          if (q > .02 && ab === 1) { x.strokeStyle = `rgba(255,255,255,${q * .85})`; x.lineWidth = Math.max(1.5, R * .17); x.lineCap = "round"; x.beginPath(); x.moveTo(cx - l * R * .75, cy - R * 1.95); x.lineTo(cx + l * R * .8, cy - R * 1.45); x.stroke(); }
        }
      }
    });
    sonido(e, 1.6, t => { const k = t * 14 | 0, u = t * 14 - k; return t > .35 ? sen(t, 700 + (k * 337 % 9) * 90) * Math.exp(-u * 9) : 0; }, .16);
    await h.sleep(3000); if (a.cortada) return true; const D = h.dice(h.c, h.f); pena = T(); await D; if (a.cortada) return true;
    await V.lanza().p; if (a.cortada) return true; fin = T(); await h.sleep(300); d.classList.remove("on"); await h.sleep(500); e.fin(); return true;
  }

  /* 8. El Titanic: con la flauta desafinada la pantalla se inclina y se hunde; las bolas cantadas se quedan flotando */
  async function titanic(a, h) {
    const V = conVideo(h, { ...(ancha() ? cajaC("min(50vw,96vh)", "7vh") : { gr: 1 }), lb: "MY HEART WILL GO ON" }), e = escena(a), main = $q("main"), T = () => performance.now() / 1000; h.duck(true);
    const L = celdas().filter(c => c.classList.contains("on")).slice(-15).map((c, i, A) => ({ n: c.textContent, col: color(c), x: (i + az(.36, .64)) / A.length, t: az(3.2, 6.4), f: az(0, 6), r: az(.8, 1.15) })), burb = [...Array(70)].map(() => ({ x: Math.random(), p: Math.random() * 9, v: az(60, 190), r: az(2, 8) })); let vuelve = 0, t0 = 0;
    await h.dice(h.c, h.f); if (a.cortada) return true;
    const { p, suena } = V.lanza(); await suena; if (a.cortada) return true; t0 = T(); const H0 = innerHeight;
    e.estilo(main, { transformOrigin: "78% 60%" });
    const hunde = e.anima(main, [{ transform: "none" }, { transform: "rotate(-3deg) translateY(1vh)", offset: .14 }, { transform: "rotate(1.5deg) translateY(3vh)", offset: .28 }, { transform: "rotate(7deg) translateY(14vh)", offset: .52 }, { transform: `rotate(15deg) translateY(${H0 * .55}px)`, offset: .78 }, { transform: `rotate(21deg) translateY(${H0 * 1.12}px)` }], { duration: 7800, easing: "ease-in-out" });
    lienzo(e, "fxmar", (x, W, H) => {
      const s = T() - t0, v = vuelve ? suave((T() - vuelve) / 1.1) : 0, alto = H * (.1 + .36 * suave(s / 7)) * Math.min(1, s / .9) * (1 - v), Y = H - alto, ola = (q, k) => Y + Math.sin(q * 7 + s * 1.7 + k) * 10 + Math.sin(q * 17 - s * 2.6 + k * 2) * 5;
      if (alto < 1) return;
      for (const [k, dy, c1, c2] of [[2.4, -14, "#0d4f8a99", "#06254fcc"], [0, 0, "#1c86c9b0", "#04173aee"]]) {
        const g = x.createLinearGradient(0, Y, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.beginPath(); x.moveTo(0, H); for (let q = 0; q <= 1.001; q += .02) x.lineTo(q * W, ola(q, k) + dy); x.lineTo(W, H); x.fill();
        if (!k) { x.strokeStyle = "#e6f8ffcc"; x.lineWidth = 3; x.beginPath(); for (let q = 0; q <= 1.001; q += .02) x.lineTo(q * W, ola(q, 0)); x.stroke(); }
        else for (const o of L) { const z = s - o.t; if (z < 0) continue; const R = Math.min(W, H * 1.6) * .03 * o.r, sy = ola(o.x, 0) + (z < .9 ? (1 - suave(z / .9)) * alto : 0) - R * .35 - Math.sin(Math.min(z, 1.6) * 3.4) * (z < .92 ? 22 : 0); bola(x, o.x * W + Math.sin(s * .8 + o.f) * 14, sy, R, o.col, o.n, Math.sin(s * 1.5 + o.f) * .35); }
      }
      for (const b of burb) { const y = H - (b.v * s + b.p * 100) % (alto + 1); x.beginPath(); x.arc(b.x * W + Math.sin(s * 2 + b.p) * 6, y, b.r, 0, 7); x.strokeStyle = "#d8f3ff88"; x.lineWidth = 1.4; x.stroke(); }
    });
    ruido(e, { d: 7.6, f: 420, v: .1, sube: 1.5 });
    await p; if (a.cortada) return true; await h.sleep(500); if (a.cortada) return true;
    vuelve = T(); hunde.cancel(); ruido(e, { d: 1.2, f: 300, f2: 3200, t: "bandpass", v: .4 });
    e.anima(main, [{ transform: `rotate(12deg) translateY(${H0 * 1.1}px)` }, { transform: "rotate(-2deg) translateY(-2.5vh)", offset: .72, easing: "ease-in-out" }, { transform: "none" }], { duration: 1150, easing: "cubic-bezier(.2,.8,.3,1)" });
    await h.sleep(1250); e.fin(); return true;
  }

  /* 9. Homer: el seto crece por los dos lados mientras él se esconde, tapa todo, asoman unos ojos y se abre */
  async function homer(a, h) {
    const V = conVideo(h, { ...cajaC(ancha() ? "min(46vw,88vh)" : "78vw", ancha() ? "12vh" : "22vh"), lb: h.f ? h.f.t : "" }), e = escena(a), W = innerWidth, H = innerHeight, T = () => performance.now() / 1000; h.duck(true);
    const lado = document.createElement("canvas"), M = 90, An = W / 2 + M * 1.6; lado.width = An; lado.height = H; const y = lado.getContext("2d");   // medio seto; el otro es el mismo en espejo
    y.strokeStyle = "#14521a"; y.lineWidth = 4; const lob = [...Array(Math.ceil(H / 34) + 2)].map((_, i) => ({ y: i * 34, r: az(24, 46), x: An - M + az(-14, 22) }));
    for (const l of lob) { y.beginPath(); y.arc(l.x, l.y, l.r, 0, 7); y.fillStyle = "#2f9130"; y.fill(); y.stroke(); } y.fillStyle = "#2f9130"; y.fillRect(0, 0, An - M, H); for (const l of lob) { y.beginPath(); y.arc(l.x, l.y, l.r - 2, 0, 7); y.fill(); }
    y.lineWidth = 3.2; y.lineCap = "round"; for (let i = 0; i < W * H / 15000; i++) { let px = az(0, An - M), py = az(0, H); y.beginPath(); y.moveTo(px, py); const k = Math.random() < .5 ? 1 : -1; for (let j = 0; j < 3; j++) { y.quadraticCurveTo(px + 5 * k, py - 13, px + 12 * k, py); px += 12 * k; py += az(-5, 7); } y.stroke(); }
    let t0 = 0, abre = 0, ojos = 0;
    lienzo(e, "fxseto", (x, W, H, s) => {
      const c = t0 ? T() - t0 : 0, cre = .1 * suave(s / 1.2) + (t0 ? .2 * suave(c / 2.8) + .74 * suave((c - 2.9) / 2.3) : 0), k = cre * (abre ? 1 - suave((T() - abre) / .8) : 1), X = Math.min(0, -An + k * (W / 2 + M * 1.55)), t = Math.sin(s * 9) * 2;
      x.drawImage(lado, X + t, 0); x.save(); x.translate(W, 0); x.scale(-1, 1); x.drawImage(lado, X - t, 0); x.restore();
      if (ojos && !abre) { const z = T() - ojos, ab = suave(z / .18) * ((z > .85 && z < 1) ? .08 : 1), R = Math.min(W, H) * .055, m = z < .5 ? -.45 : z < 1 ? .45 : 0; for (const l of [-1, 1]) { x.save(); x.translate(W / 2 + l * R * .98, H * .44); x.scale(1, ab); x.beginPath(); x.arc(0, 0, R, 0, 7); x.fillStyle = "#fff"; x.fill(); x.strokeStyle = "#111"; x.lineWidth = 4; x.stroke(); x.beginPath(); x.arc(m * R, 0, R * .17, 0, 7); x.fillStyle = "#111"; x.fill(); x.restore(); } }
    });
    e.al(() => { const m = $q("#publiMeme"); if (m) m.style.zIndex = ""; });
    await h.dice(h.c, h.f); if (a.cortada) return true;
    const { p, suena } = V.lanza(); await suena; t0 = T(); const tapa = setTimeout(() => { const m = $q("#publiMeme"); if (m && !a.cortada) m.style.zIndex = 9290; }, 5300); e.al(() => clearTimeout(tapa));   // al final el seto se lo come también a él
    ruido(e, { d: 5.6, f: 2600, t: "bandpass", v: .1, sube: 2.8, q: .7 });
    await p; if (a.cortada) return true; ojos = T(); sonido(e, .5, t => (t < .09 || (t > .2 && t < .29)) ? sen(t, t < .1 ? 620 : 830) * .8 : 0, .2); await h.sleep(1450); if (a.cortada) return true;
    abre = T(); ruido(e, { d: .8, f: 3000, t: "bandpass", v: .3, q: .6 }); await h.sleep(850); e.fin(); return true;
  }

  /* 10. Las palomitas: saltan desde abajo y se amontonan mientras se comprueba el cartón */
  async function palomitas(a, h) {
    const V = conVideo(h, { ...(ancha() ? { css: { left: "2vw", top: "12vh", width: "min(30vw,440px)" } } : { css: { left: "4vw", top: "4vh", width: "56vw" } }), lb: h.f ? h.f.t : "" }), e = escena(a), T = () => performance.now() / 1000, panel = $q("#cantoOv"); h.duck(true);
    const sp = [...Array(6)].map(() => { const c = document.createElement("canvas"); c.width = c.height = 96; const y = c.getContext("2d"); const N = 5 + (Math.random() * 3 | 0); for (const [col, k, dy] of [["#d9a441", 1.12, 3], ["#fff6dc", 1, 0]]) for (let i = 0; i < N; i++) { const g = i / N * 6.283 + .4; y.beginPath(); y.arc(48 + Math.cos(g) * 19, 48 + Math.sin(g) * 17 + dy, 17 * k, 0, 7); y.fillStyle = col; y.fill(); } for (let i = 0; i < 4; i++) { y.beginPath(); y.arc(az(30, 66), az(28, 62), az(5, 10), 0, 7); y.fillStyle = i % 2 ? "#ffffff" : "#ffe9ad"; y.fill(); } y.beginPath(); y.ellipse(48, 58, 8, 5, .4, 0, 7); y.fillStyle = "#c98a2b"; y.fill(); return c; });
    const W0 = innerWidth, H0 = innerHeight, tam = lim(W0 * .042, 30, 62), top = H0 * (panel ? .24 : .5), N = Math.min(850, Math.round(W0 * top / (tam * tam * .3))), dur = 4.6;
    const P = [...Array(N)].map((_, i) => { const q = i / N; return { t: .1 + q * dur + az(-.15, .15), x0: az(.1, .9) * W0, x: az(-.01, 1.01) * W0, y: H0 - q * top * az(.82, 1.05) + tam * .1, v: az(.55, 1.15), g: az(-7, 7), s: sp[i % 6], z: az(.8, 1.2) * tam, cae: az(0, .3) }; });
    let fuera = 0; const D = h.dice(h.c, h.f);
    sonido(e, dur + .6, (() => { let sig = .1, u = 9, f = 900; return t => { if (t > sig && t < dur + .2) { u = t; f = az(500, 1500); sig = t + az(.012, .13) * (t < 1 ? 1.7 : .8); } const z = t - u; return z < 0 || z > .03 ? 0 : (Math.random() - .5 + sen(z, f) * .6) * Math.exp(-z * 190); }; })(), .5);
    lienzo(e, "fxpalomas", (x, W, H, s) => {
      const f = fuera ? T() - fuera : 0;
      for (const p of P) {
        const z = s - p.t; if (z < 0) continue; const q = Math.min(1, z / p.v), alt = H * (.35 + p.v * .42); let px = p.x0 + (p.x - p.x0) * q, py = H + tam + (p.y - H - tam) * q - 4 * alt * q * (1 - q); const g = p.g * q;
        if (f > p.cae) { const k = f - p.cae; py += 1500 * k * k; } if (py > H + tam * 1.5) continue; x.save(); x.translate(px, py); x.rotate(g); x.drawImage(p.s, -p.z / 2, -p.z / 2, p.z, p.z); x.restore();
      }
    });
    await D; if (a.cortada) return true; await V.lanza().p; if (a.cortada) return true; await h.sleep(500); if (a.cortada) return true; fuera = T(); await h.sleep(1150); e.fin(); return true;
  }

  /* 11. Quico: la pantalla se llena de lágrimas y un limpiaparabrisas la seca */
  async function quico(a, h) {
    const V = conVideo(h, { ...cajaC(ancha() ? "min(42vw,72vh)" : "76vw", ancha() ? "9vh" : "14vh"), lb: h.f ? h.f.t : "" }), e = escena(a), T = () => performance.now() / 1000; h.duck(true);
    const W = innerWidth, H = innerHeight, cr = document.createElement("canvas"); cr.width = W; cr.height = H; const y = cr.getContext("2d"); let limpia = 0, ult = 0, lluvia = .4;   // cr: gotas pegadas al cristal
    const gota = (x, px, py, r) => { x.beginPath(); x.ellipse(px, py, r, r * 1.25, 0, 0, 7); x.fillStyle = "#a9dcff4d"; x.fill(); x.strokeStyle = "#ffffff80"; x.lineWidth = 1.2; x.stroke(); x.beginPath(); x.arc(px - r * .35, py - r * .45, r * .28, 0, 7); x.fillStyle = "#ffffffd9"; x.fill(); };
    const cho = [...Array(26)].map(() => ({ x: az(0, W), y: az(-H, 0), v: az(260, 620), r: az(7, 15), f: az(0, 6) }));
    lienzo(e, "fxlagrimas", (x, W, H, s) => {
      const dt = Math.min(.05, s - ult); ult = s; const z = limpia ? T() - limpia : 0;
      if (!limpia) { for (let i = 0; i < 46 * lluvia * dt * 6; i++) gota(y, az(0, W), az(0, H), az(3, 13)); }
      const niv = H * .52 * suave((s - .5) / 6.5), Y = H - niv, ola = q => Y + Math.sin(q * 8 + s * 2.6) * 11 + Math.sin(q * 19 - s * 3.7) * 5;
      x.fillStyle = `rgba(120,190,255,${.16 * suave(s / 2)})`; x.fillRect(0, 0, W, H); x.drawImage(cr, 0, 0);
      const g = x.createLinearGradient(0, Y, 0, H); g.addColorStop(0, "#9adcffb0"); g.addColorStop(1, "#2f86dcd9"); x.fillStyle = g; x.beginPath(); x.moveTo(0, H); for (let q = 0; q <= 1.001; q += .02) x.lineTo(q * W, ola(q)); x.lineTo(W, H); x.fill();
      for (const c of cho) { const py = (c.y + c.v * s + H * 3) % (H * 1.3) - 40; if (py > ola(c.x / W)) continue; const px = c.x + Math.sin(s * 2 + c.f) * 5; const l = x.createLinearGradient(0, py - 110, 0, py); l.addColorStop(0, "#c8ebff00"); l.addColorStop(1, "#c8ebff90"); x.strokeStyle = l; x.lineWidth = c.r; x.lineCap = "round"; x.beginPath(); x.moveTo(px, py - 110); x.lineTo(px, py); x.stroke(); gota(x, px, py, c.r); }
      if (limpia) {   // pasa de izquierda a derecha borrando, y vuelve
        const ida = suave(z / .85), vta = suave((z - .95) / .75), g1 = Math.PI * (1.04 - ida * 1.08), ang = Math.PI * (1.04 - (ida - vta) * 1.08), cx = W / 2, cy = H * 1.04, R = Math.hypot(W, H) * 1.1;
        x.save(); x.globalCompositeOperation = "destination-out"; x.fillStyle = "#000"; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, R, -Math.PI * 1.06, -g1); x.closePath(); x.fill(); x.fillRect(0, H * .96, z > .8 ? W : W * ida, H); x.restore();
        const ex = Math.cos(ang), ey = -Math.sin(ang), br = Math.min(H * .98, Math.hypot(W / 2, H)); x.lineCap = "round"; x.strokeStyle = "#15151c"; x.lineWidth = 16; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + ex * br * .62, cy + ey * br * .62); x.stroke(); x.lineWidth = 22; x.beginPath(); x.moveTo(cx + ex * br * .22, cy + ey * br * .22); x.lineTo(cx + ex * br, cy + ey * br); x.stroke(); x.strokeStyle = "#5b5b6b"; x.lineWidth = 6; x.stroke();
      }
    });
    await h.sleep(700); if (a.cortada) return true; await h.dice(h.c, h.f); if (a.cortada) return true; lluvia = 1; await V.lanza().p; if (a.cortada) return true;
    limpia = T(); sonido(e, 1.75, t => { const u = t < .85 ? t / .85 : t > .95 && t < 1.7 ? (t - .95) / .75 : -1; return u < 0 ? 0 : (sen(t, 620 + 260 * u + 18 * sen(t, 31)) * .45 + (Math.random() - .5) * .5) * Math.sin(Math.PI * u); }, .16);
    await h.sleep(1750); e.fin(); return true;
  }

  /* 12. El ordenador se rompe (es broma): temblor de imagen, pantalla azul y «Reiniciando el año…» */
  async function error(a, h) {
    const e = escena(a), main = $q("main"); h.duck(true); h.sinCara();
    e.anima(main, [...Array(12)].map((_, i) => ({ transform: i === 11 ? "none" : `translate(${az(-40, 40)}px,${az(-6, 6)}px) skewX(${az(-9, 9)}deg)`, filter: `hue-rotate(${az(-90, 160)}deg) saturate(${az(1, 4)})`, easing: "steps(1)" })), { duration: 620 });
    sonido(e, .75, t => cuad(t, t * 24 % 1 < .5 ? 95 : 71) * .7 + (Math.random() - .5) * .5, .22); await h.sleep(620); if (a.cortada) return true;
    const d = e.capa("fxazul"); d.innerHTML = '<div class="q"><div class="t">:(</div><p>El bingo ha encontrado un problema y tiene que reiniciar el año.</p><p class="k"><span>0</span> % completado</p><small>Si llamas al servicio técnico, dales este código:<br><b>ERROR 2026: DEMASIADAS_UVAS</b></small></div>';
    const n = d.querySelector(".k span"), k = d.querySelector(".k"); await h.sleep(1500); if (a.cortada) return true;
    const D = h.dice(h.c, h.f); for (const v of [3, 12, 12, 31, 48, 49, 50, 77, 99, 99, 99, 99]) { n.textContent = v; await h.sleep(290); if (a.cortada) return true; } await D; if (a.cortada) return true;
    k.textContent = "Reiniciando el año…"; await h.sleep(1100); if (a.cortada) return true;
    d.classList.add("broma"); d.innerHTML = '<div class="q"><div class="t">😜</div><p>¡Que no, que era broma!</p></div>'; sonido(e, .9, t => { const i = Math.min(3, t / .12 | 0), f = [523, 659, 784, 1047][i]; return (sen(t, f) + .4 * sen(t, f * 2)) * Math.exp(-(t - i * .12) * (i === 3 ? 5 : 9)); }, .28);
    if (typeof confetti === "function") confetti(110); await h.sleep(1700); e.fin(); return true;
  }

  /* 13. El comecocos: recorre el tablero comiéndose los números, perseguido por dos fantasmas, y al final los escupe */
  async function comecocos(a, h) {
    const e = escena(a), C = celdas(), P = C.map(c => centro(c)), s0 = Math.min(P[0].r.width, P[0].r.height), filas = 9, tf = .56, bd = $q("#board").getBoundingClientRect(), T = () => performance.now() / 1000; h.duck(true);
    if (C.length < 90) return false; const ini = T() + .35, dur = filas * tf; let bur = 0;
    const pos = t => { const u = lim(t, -1, dur + .5) / tf, f = lim(Math.floor(u), 0, 8), q = u - f, iz = P[f * 10].x, de = P[f * 10 + 9].x, m = s0 * .7, k = lim(q, -2, f === 8 ? 1 : 1), dir = f % 2 ? -1 : 1, x = dir > 0 ? iz - m + (de - iz + 2 * m) * k : de + m - (de - iz + 2 * m) * k; return { x, y: P[f * 10].y, dir }; };
    const com = C.map((c, i) => { const f = i / 10 | 0, k = f % 2 ? 9 - i % 10 : i % 10, iz = P[f * 10].x, de = P[f * 10 + 9].x, m = s0 * .7, q = (m + (de - iz) * k / 9) / (de - iz + 2 * m); return e.anima(c, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.2)" }], { duration: 90, delay: ((f + q) * tf + .35) * 1000 - 20 }); });
    sonido(e, dur + .3, t => { const u = t * 7 % 1; return cuad(t, 260 + 420 * Math.abs(u - .5) * 2) * (t > .3 ? 1 : 0); }, .13);
    const pac = (x, px, py, r, dir, b, ojo) => { x.save(); x.translate(px, py); x.scale(dir, 1); x.beginPath(); x.moveTo(-r * .1, 0); x.arc(0, 0, r, b, 6.2832 - b); x.closePath(); x.fillStyle = "#ffe11f"; x.shadowColor = "#ffb300"; x.shadowBlur = 22; x.fill(); x.shadowBlur = 0; x.beginPath(); x.arc(r * .12, -r * .52, r * .13, 0, 7); x.fillStyle = "#1a1208"; x.fill(); if (ojo) { x.beginPath(); x.arc(r * .1, r * .45, r * .2, 0, 7); x.fillStyle = "#ff9d5c88"; x.fill(); } x.restore(); };
    const fan = (x, px, py, r, col, dir, s) => { x.save(); x.translate(px, py); x.beginPath(); x.arc(0, -r * .1, r, Math.PI, 0); x.lineTo(r, r * .85); for (let i = 0; i < 6; i++) x.lineTo(r - (i + 1) * r / 3, r * (i % 2 ? .9 : .6) + Math.sin(s * 14 + i) * 2); x.closePath(); x.fillStyle = col; x.fill(); for (const l of [-.38, .38]) { x.beginPath(); x.ellipse(l * r, -r * .22, r * .26, r * .33, 0, 0, 7); x.fillStyle = "#fff"; x.fill(); x.beginPath(); x.arc(l * r + dir * r * .11, -r * .2, r * .14, 0, 7); x.fillStyle = "#1c35d8"; x.fill(); } x.restore(); };
    const cx = bd.left + bd.width / 2, cy = bd.top + bd.height / 2;
    lienzo(e, "fxcoco", (x, W, H, s) => {
      const t = T() - ini, r = s0 * .62;
      if (t < dur) { x.save(); x.beginPath(); x.rect(bd.left - s0 * 1.2, bd.top - s0, bd.width + s0 * 2.4, bd.height + s0 * 2); x.clip(); for (const [d, c] of [[.36, "#ff4b4b"], [.6, "#4fe3ff"]]) if (t > d) { const g = pos(t - d); fan(x, g.x, g.y, r * .86, c, g.dir, s); } const q = pos(t); pac(x, q.x, q.y, r, q.dir, .08 + .62 * Math.abs(Math.sin(t * 22))); x.restore(); }
      else { const u = t - dur, q = suave(u / .6), z = pos(dur - .001), g = bur ? T() - bur : 0, R = r * (1 + q * 2.1) * (bur ? 1 - .45 * suave(g / .5) : 1 + .05 * Math.sin(u * 22) * q), sal = bur ? suave((g - .75) / .3) : 0; if (sal < 1) pac(x, z.x + (cx - z.x) * q, z.y + (cy - z.y) * q, R * (1 - sal), 1, bur ? .75 * (1 - suave((g - .5) / .3)) : .06, 1); }
    });
    await h.sleep(900); if (a.cortada) return true; const D = h.dice(h.c, h.f); await h.sleep(Math.max(0, (dur + 1.25 - (T() - ini)) * 1000)); await D; if (a.cortada) return true;
    bur = T(); sonido(e, .7, t => (cuad(t, 95 - 45 * t + 9 * sen(t, 27)) + (Math.random() - .5) * .3) * Math.sin(Math.PI * Math.min(1, t / .7)), .4);
    C.forEach((c, i) => { com[i].cancel(); e.anima(c, [{ opacity: 1, transform: `translate(${cx + s0 - P[i].x}px,${cy - P[i].y}px) scale(.1) rotate(0)` }, { opacity: 1, transform: `translate(${az(-40, 40)}px,${az(-50, 10)}px) scale(1.25) rotate(${az(-60, 60)}deg)`, offset: .65 }, { opacity: 1, transform: "none" }], { duration: 760, delay: az(0, 380), fill: "both", easing: "cubic-bezier(.2,.7,.3,1)" }); });
    await h.sleep(1250); e.fin(); return true;
  }

  /* 14. Thanos: con el chasquido la pantalla se pone blanca y la mitad de los números se deshacen en polvo; luego vuelven */
  async function thanos(a, h) {
    const V = conVideo(h, { ...izq(), lb: "YO SOY INEVITABLE" }), e = escena(a), T = () => performance.now() / 1000, C = celdas(); h.duck(true);
    await h.dice(h.c, h.f); if (a.cortada) return true;
    const M = C.slice().sort(() => Math.random() - .5).slice(0, 45), G = []; let t0 = 0, t1 = 0; const chas = new Promise(r => V.v.addEventListener("ended", r, { once: true })); await Promise.race([V.lanza().p, chas]); if (a.cortada) return true;   // el fogonazo, justo al chasquear
    const f = e.capa("fxblanco"); e.anima(f, [{ opacity: 1 }, { opacity: 1, offset: .2 }, { opacity: 0 }], { duration: 900 }); ruido(e, { d: 1.6, f: 160, v: .8, sube: .01 });
    M.forEach((c, i) => { const { x, y, r } = centro(c), s = Math.min(r.width, r.height) * .5, d = .55 + i / 45 * 1.1 + az(0, .15), col = color(c), on = c.classList.contains("on"); for (let j = 0; j < 26; j++) { const g = az(0, 6.283), q = s * Math.sqrt(Math.random()); G.push({ x: x + Math.cos(g) * q, y: y + Math.sin(g) * q, d: d + (Math.cos(g) * q / s + 1) * .16, vx: az(40, 190), vy: az(-150, -10), o: az(0, 6), r: az(1.6, 4.4), c: on ? (j % 3 ? col : "#fff6e0") : (j % 2 ? "#8d79dc" : "#5a47a8") }); } c._d = d; e.anima(c, [{ opacity: 1 }, { opacity: 0 }], { duration: 380, delay: d * 1000 }); });
    t0 = T(); const vida = 1.7, dt = 1.05;
    lienzo(e, "fxpolvo", (x, W, H) => {
      const s = T() - t0; for (const p of G) { let k; if (t1) k = 1 - (T() - t1) / dt; else k = (s - p.d) / vida; if (k <= 0 || k >= 1) continue; const z = k * vida, py = p.y + p.vy * z + Math.sin(z * 4 + p.o) * 12 * k; x.globalAlpha = Math.min(1, (1 - k) * 1.6); x.fillStyle = p.c; x.fillRect(p.x + p.vx * z * (.4 + z * .7), py, p.r * 1.7, p.r * 1.7); }
      if (t1) { const k = (T() - t1) / dt; x.globalAlpha = .3 * Math.sin(Math.PI * lim(k, 0, 1)); const g = x.createRadialGradient(W * .7, H / 2, 10, W * .7, H / 2, W * .6); g.addColorStop(0, "#7dff9a"); g.addColorStop(1, "#7dff9a00"); x.fillStyle = g; x.fillRect(0, 0, W, H); } x.globalAlpha = 1;
    });
    await h.sleep(900); ruido(e, { d: 2.2, f: 3600, f2: 900, t: "bandpass", v: .14, sube: .5, q: .7 }); await h.sleep(2900); if (a.cortada) return true;
    t1 = T(); sonido(e, 1.3, t => sen(t, 220 + 520 * t * t) * .5 * Math.sin(Math.PI * t / 1.3) + sen(t, 440 + 1040 * t * t) * .25 * Math.sin(Math.PI * t / 1.3), .22);
    M.forEach(c => e.anima(c, [{ opacity: 0, transform: "scale(.7)" }, { opacity: 1, transform: "scale(1.15)", offset: .7 }, { opacity: 1, transform: "none" }], { duration: 480, delay: 780, fill: "both" }));
    await h.sleep(1400); e.fin(); return true;
  }
  window.MemesFX = { terremoto, pelicula, ardilla, travolta, frio, brindis, ojitos, titanic, homer, palomitas, quico, error, comecocos, thanos };
})();
