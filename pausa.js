/* Pausa «de película»: la barra espaciadora congela el bingo en el instante en que se pulsa, esté donde esté: escenas, anuncios, memes, películas, voces y música.
   Va el primero de todos los scripts: pone un reloj propio debajo de setTimeout, setInterval, requestAnimationFrame y performance.now, que se para y sigue donde estaba. */
(function () {
  "use strict";
  const W = window, st = W.setTimeout.bind(W), ct = W.clearTimeout.bind(W), si = W.setInterval.bind(W), ci = W.clearInterval.bind(W), raf = W.requestAnimationFrame.bind(W), caf = W.cancelAnimationFrame.bind(W), ahora = performance.now.bind(performance);
  let quieto = false, libre = false, t0 = 0, hueco = 0, serie = 1e6;   // hueco = tiempo que se ha estado en pausa. libre = en plena pausa se ha tocado algo que sí debe funcionar (ajustes, comprobar cartón, marcador)
  const V = () => (quieto ? t0 : ahora()) - hueco, R = new Map();
  performance.now = V;
  const arma = (id, x) => { x.fin = V() + x.falta; x.r = st(() => { R.delete(id); x.f(...x.a); }, x.falta); };
  W.setTimeout = (f, ms, ...a) => { const id = ++serie; if (typeof f !== "function") return st(f, ms, ...a); const x = { k: "t", f, a, falta: Math.max(0, +ms || 0) }; R.set(id, x); if (quieto && !libre) x.fin = t0 - hueco + x.falta; else { x.vivo = quieto; arma(id, x); } return id; };
  W.setInterval = (f, ms, ...a) => { const id = ++serie; if (typeof f !== "function") return si(f, ms, ...a); const x = { k: "i", f, a, ms }; R.set(id, x); if (!quieto || libre) { x.vivo = quieto; x.r = si(() => f(...a), ms); } return id; };
  W.clearTimeout = W.clearInterval = id => { const x = R.get(id); if (x) { R.delete(id); x.k === "t" ? ct(x.r) : x.k === "i" ? ci(x.r) : 0; } else if (id) { ct(id); ci(id); } };
  W.requestAnimationFrame = f => { const id = ++serie, x = { k: "r", f }; R.set(id, x); if (!quieto || libre) { x.vivo = quieto; cuadro(id, x); } return id; };
  const cuadro = (id, x) => { x.r = raf(t => { if (quieto && !x.vivo) { x.r = 0; return; } R.delete(id); x.f(x.vivo && quieto ? V() : t - hueco); }); };
  W.cancelAnimationFrame = id => { const x = R.get(id); if (x) { R.delete(id); if (x.r) caf(x.r); } else caf(id); };

  /* sonidos y vídeos */
  const P = HTMLMediaElement.prototype, play = P.play, suenan = new Set(); let cola = [], parados = new Map(), esperan = [];
  P.play = function () {
    const e = this; if (!e.__pz) { e.__pz = 1; e.addEventListener("ended", () => suenan.delete(e)); e.addEventListener("pause", () => { if (e.paused && !parados.has(e)) suenan.delete(e); }); }
    if (quieto && !libre) return new Promise((ok, no) => cola.push(() => { suenan.add(e); play.call(e).then(ok, no); }));
    suenan.add(e); return play.call(e).catch(x => { if (quieto && parados.has(e)) return new Promise((ok, no) => esperan.push([e, ok, no])); throw x; });   // aún se estaba cargando al pausar: no es un fallo, espera
  };
  const pause = P.pause; P.pause = function () { parados.delete(this); suenan.delete(this); return pause.call(this); };
  const ctx = new Set(); for (const n of ["AudioContext", "webkitAudioContext"]) if (W[n]) { const A = W[n]; W[n] = class extends A { constructor(...a) { super(...a); ctx.add(this); } close() { ctx.delete(this); return super.close(); } }; }
  let anim = [], ctxP = [];

  function congela() {
    if (quieto) return; t0 = ahora(); quieto = true; libre = false; const v = V();
    for (const [, x] of R) { if (x.k === "t") { ct(x.r); x.falta = Math.max(0, x.fin - v); } else if (x.k === "i") ci(x.r); }
    parados = new Map(); for (const e of new Set([...suenan, ...document.querySelectorAll("audio,video")])) if (!e.paused && !e.ended) { parados.set(e, 1); pause.call(e); }
    anim = document.getAnimations().filter(a => a.playState === "running"); anim.forEach(a => { try { a.pause(); } catch (e) { } });
    ctxP = [...ctx].filter(c => c.state === "running"); ctxP.forEach(c => c.suspend().catch(() => { })); try { if (speechSynthesis.speaking) speechSynthesis.pause(); } catch (e) { }
    pinta();
  }
  function sigue() {
    if (!quieto) return; hueco += ahora() - t0; quieto = libre = false;
    for (const [id, x] of [...R]) { if (x.vivo) { x.vivo = false; continue; } if (x.k === "t") arma(id, x); else if (x.k === "i") x.r = si(() => x.f(...x.a), x.ms); else if (!x.r) cuadro(id, x); }
    anim.forEach(a => { try { if (a.playState === "paused") a.play(); } catch (e) { } }); anim = []; ctxP.forEach(c => c.resume().catch(() => { })); try { speechSynthesis.resume(); } catch (e) { }
    const L = parados; parados = new Map(); for (const [e] of L) { const p = play.call(e); suenan.add(e); L.set(e, p); p.catch(() => { }); } esperan.forEach(([e, ok, no]) => (L.get(e) || Promise.resolve()).then(ok, no)); esperan = [];
    const c = cola; cola = []; c.forEach(f => f()); pinta();
  }

  /* ---------- mandos ---------- */
  const $ = id => document.getElementById(id); let barra = null, rotulo = "";
  document.head.appendChild(Object.assign(document.createElement("style"), { textContent: `.pz-bar{position:fixed;left:50%;top:1.6vh;transform:translateX(-50%);z-index:2147483000;display:flex;gap:1.4vh;align-items:center;background:#0b0618f2;border:.3vh solid #ffd23f;border-radius:99px;padding:.9vh 1.2vh .9vh 2.6vh;color:#fff;font:800 clamp(16px,2.6vh,32px) var(--f-display,system-ui);box-shadow:0 1vh 4vh #000a;white-space:nowrap}.pz-bar button{margin:0;padding:1vh 2.2vh;min-width:0;font-size:.9em;white-space:nowrap}` }));
  function pinta() {
    const b = $("btnStart"); if (!quieto) { if (barra) { barra.remove(); barra = null; } if (b && rotulo) b.textContent = rotulo; rotulo = ""; return; }
    if (b) { rotulo = b.textContent; b.textContent = "▶ Seguir"; }
    barra = document.createElement("div"); barra.className = "pz-bar"; barra.setAttribute("role", "status"); barra.innerHTML = '<span>⏸ En pausa</span><button class="sec" data-a>⏪ Atrás</button><button data-c>▶ Seguir</button>'; const at = $("btnAtras"); barra.querySelector("[data-a]").disabled = !at || at.disabled || !!document.querySelector(".vd-ov"); document.body.appendChild(barra);
  }
  // ¿Hay algo en marcha que se pueda parar?
  const VIVO = "#publiAd,#publiMeme,.cante,.paseo,.pnSon,.mc-win,.it-salta,#fgran,#ftira,#fx.vis", algo = () => { try { if (Publi.esperando() && !running && !busy && !Relato.contando() && !REVER.viendo() && !document.querySelector(".cante,.vd-ov,#publiAd")) return false; return running || busy || !!sayPend || Relato.contando() || !!document.querySelector(VIVO); } catch (e) { return !!document.querySelector(VIVO); } };
  const NADA = "#otraOv,.ot-des,.mc-ov,.mc-cam,.mc-pod,#cantoOv,#pnSel,#carasOv,#invOv";   // ventanas que esperan una respuesta: ahí el espacio no pausa
  // Con el bingo en pausa, esto se puede tocar sin que siga
  const SIGUE_QUIETO = "#ajustes,#ajVelo,#cardTab,#btnAjustes,#btnMarcador,#btnFS,.mc-ov,.mc-pod,.mc-cam,input,select,textarea,summary,label";
  W.addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(document.activeElement && document.activeElement.tagName) || document.body.classList.contains("aj")) return;
    if (e.code === "Space") {
      if (quieto) { if (document.querySelector(".mc-ov,.mc-pod,.mc-cam")) return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) sigue(); return; }
      if (e.repeat) { if (algo()) { e.preventDefault(); e.stopImmediatePropagation(); } return; } if (document.querySelector(NADA) || !algo()) return; e.preventDefault(); e.stopImmediatePropagation(); congela();
    } else if (quieto && /^(ArrowLeft|ArrowRight|s|Escape)$/i.test(e.key)) { if (e.key === "ArrowRight") { e.preventDefault(); e.stopImmediatePropagation(); } sigue(); }
  }, true);
  W.addEventListener("keyup", e => { if (e.code === "Space" && document.activeElement && document.activeElement.tagName === "BUTTON" && !document.querySelector(NADA)) e.preventDefault(); }, true);
  W.addEventListener("click", e => {
    const q = s => e.target.closest && e.target.closest(s);
    if (!quieto) return;   // el botón Pausa es la pausa de siempre: acaba lo que esté saliendo y, a los pocos segundos, puede salir el meme de la espera
    if (q(".pz-bar")) { e.stopImmediatePropagation(); const b = q("button"); if (!b || b.disabled) return; const at = "a" in b.dataset; sigue(); if (at && W.REVER) REVER.atras(); return; }
    if (q("#btnStart")) { e.preventDefault(); e.stopImmediatePropagation(); q("#btnStart").blur(); sigue(); return; }
    if (q(SIGUE_QUIETO)) { libre = true; return; } if (q("button,a,.it-salta,#publiAd,#publiMeme,#fgran,#ftira,.mc-win")) sigue();
  }, true);
  W.PAUSA = { congela, sigue, quieto: () => quieto };
})();
