/* Pantalla de control y tablero grande.
   - Al cantar línea o bingo: a la izquierda las caras para decir quién ha ganado; a la derecha, el tablero y el comprobador (escribiendo, tocando casillas o con la cámara).
   - Tras el bingo: fiesta del ganador con un collage de fotos de todos y un botón, «¿Resolvemos el misterio?». El final no empieza hasta que se pulsa.
   - Tablero en primer plano: con el botón (o la tecla T) se para todo y se ve; y tres veces por partida «repasemos juntos todos los números».
   - Selector de 80 o 90 bolas. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id), esp = t => new Promise(r => setTimeout(r, t)), esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  document.head.appendChild(Object.assign(document.createElement("style"), { textContent: `
.ct{position:fixed;inset:0;z-index:3000;background:#0b0618;color:#fff;display:grid;align-items:stretch;justify-content:stretch;overflow:hidden;grid-template-columns:minmax(0,1fr) minmax(0,1.12fr);grid-template-rows:auto minmax(0,1fr) auto;gap:1.6vh 2.4vh;padding:2vh 2.4vh;box-sizing:border-box;font-family:var(--f-display,system-ui)}
.ct h2{grid-column:1/-1;margin:0;text-align:center;font-size:clamp(22px,5vh,64px);line-height:1.05;color:#ffd23f}.ct h2 small{display:block;font:600 clamp(13px,2vh,24px)/1.3 system-ui;color:#fff;opacity:.85;margin-top:.6vh}
.ct-iz,.ct-de{background:#ffffff12;border-radius:2vh;padding:1.6vh;min-height:0;display:flex;flex-direction:column;gap:1.2vh}.ct-t{font-size:clamp(16px,2.8vh,34px);font-weight:800;margin:0}
.ct-ca{flex:1;min-height:0;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(clamp(84px,13.5vh,170px),1fr));gap:1.1vh;align-content:start}
.ct-ca button{margin:0;padding:1vh .4vh;min-width:0;background:#ffffff14;border:.4vh solid #ffffff22;border-radius:1.6vh;color:#fff;font:800 clamp(14px,2.1vh,26px)/1.1 system-ui;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:.7vh}.ct-ca button span:last-child{overflow-wrap:anywhere}
.ct-ca button:hover,.ct-ca button:focus-visible{border-color:#ffd23f}.ct-ca button.si{background:#ffd23f;color:#1a1030;border-color:#fff}.ct .ct-av{width:clamp(54px,9.4vh,120px);height:clamp(54px,9.4vh,120px);border-radius:50%;object-fit:cover;border:.4vh solid #ffd23f;background:#1a1530;display:flex;align-items:center;justify-content:center;font-size:4.4vh;font-weight:900;color:#ffd23f;box-sizing:border-box}
.ct-fi{display:flex;gap:1vh;align-items:stretch}.ct input{flex:1;min-width:0;font:700 clamp(15px,2.3vh,28px) system-ui;padding:1vh 1.6vh;border-radius:1.2vh;border:0;background:#fff;color:#1a1030}.ct-fi button,.ct-pie button{margin:0;min-width:0;font:800 clamp(14px,2.2vh,28px)/1.1 system-ui;padding:1.1vh 2vh;border-radius:1.2vh;border:0;background:#ffffff26;color:#fff;cursor:pointer}
.ct-tb{flex:1;min-height:0;display:grid;grid-template-columns:repeat(10,1fr);grid-auto-rows:minmax(0,1fr);gap:.6vh}.ct-tb>*{margin:0;padding:0;min-width:0;min-height:0;border:0;border-radius:1vh;background:#ffffff0e;color:#ffffff4d;font:800 clamp(14px,3.5vh,48px)/1 system-ui;display:flex;align-items:center;justify-content:center;cursor:pointer;box-sizing:border-box}
.ct-tb .on{background:var(--bc,#ffd23f);color:#150b26}.ct-tb .u{outline:.5vh solid #fff}.ct-tb .ok{background:#19b36b;color:#fff;outline:.5vh solid #fff}.ct-tb .no{background:#e0344a;color:#fff;outline:.5vh solid #fff}.ct-re{font:800 clamp(16px,2.7vh,34px)/1.2 system-ui;min-height:1.2em;text-align:center}.ct-re.ok{color:#6dffb0}.ct-re.no{color:#ff9aa8}
.ct-pie{grid-column:1/-1;display:flex;gap:2vh;justify-content:center;align-items:stretch}.ct-pie .gana{background:#ffb52e;color:#1a1030;font-size:clamp(18px,3.6vh,46px);padding:1.7vh 4vh}.ct-pie .gana:disabled{background:#ffffff1c;color:#ffffff80;cursor:default}
@media(max-aspect-ratio:1/1){.ct{display:flex;flex-direction:column;overflow:auto}.ct-iz,.ct-de{min-height:auto;flex:none}.ct-tb{height:46vh;flex:none}.ct-pie{flex-wrap:wrap}}
.tg{position:fixed;inset:0;z-index:2900;background:#0b0618f7;color:#fff;display:flex;flex-direction:column;gap:1.4vh;padding:2vh 2.6vh;box-sizing:border-box;opacity:0;transition:opacity .35s;font-family:var(--f-display,system-ui)}.tg.on{opacity:1}.tg-c{display:flex;align-items:center;justify-content:space-between;gap:2vh;font-size:clamp(20px,4.6vh,60px);line-height:1.05;font-weight:800;color:#ffd23f}.tg-c span+span{color:#fff;font-size:.72em;white-space:nowrap}
.tg .ct-tb{gap:1vh}.tg .ct-tb>*{font-size:clamp(18px,6.6vh,96px);border-radius:1.6vh;cursor:default;transition:transform .25s,background .25s}.tg .ct-tb .ve{transform:scale(1.1);outline:.6vh solid #fff;z-index:1}.tg-p{display:flex;justify-content:center;gap:2vh}.tg-p button{margin:0;padding:1.6vh 5vh;border-radius:99px;border:0;background:#ffb52e;color:#1a1030;font:800 clamp(18px,3.6vh,46px)/1 var(--f-display,system-ui);cursor:pointer}body:has(>.tg) .pz-bar,body:has(>.ct) .pz-bar{display:none}
.fg{display:flex;align-items:center;justify-content:center;gap:2.4vh;white-space:normal;text-align:left;max-width:100%}.fg>div:last-child{display:flex;flex-direction:column;gap:.8vh;min-width:0}.fg .c{position:relative}.fg .c::before{content:"👑";position:absolute;left:50%;top:-4.6vh;translate:-50% 0;font-size:5.6vh;line-height:1;z-index:1}.fg .ct-av,.fg img{flex:none;width:15vh;height:15vh;border-radius:50%;object-fit:cover;border:.7vh solid #ffd23f;box-sizing:border-box;box-shadow:0 0 5vh #ffd23f99;background:#1a1530;display:flex;align-items:center;justify-content:center;font-size:10vh;color:#ffd23f}
.fg b{font:900 clamp(24px,5.6vh,80px)/1 var(--f-display,system-ui);color:#ffd23f}.fg i{font:700 clamp(14px,2.3vh,32px)/1.2 system-ui;color:#fff}.ho-col.fiesta{background:radial-gradient(#6a2aa8,#170833)}.ho-col.fiesta .ho-cen{gap:1.8vh}.ho-col.fiesta .ho-cen button{font-size:clamp(17px,3.2vh,44px);padding:2vh 3.4vh}
.nbSel{display:inline-flex;gap:4px;align-items:center;margin-left:12px;font-size:15px}.nbSel button{margin:0;padding:4px 12px;min-width:0;border-radius:99px;font-size:15px;background:#ffffff1c;color:inherit;border:0;cursor:pointer}.nbSel button[aria-pressed=true]{background:#ffd23f;color:#1a1030;font-weight:800}@media(min-width:1000px) and (max-height:860px){#ritmoTxt{display:none}}body:has(>.ct) :is(#hablaBox,.pnCarta){visibility:hidden!important}.ct-ca:has(>:nth-child(16)){grid-template-columns:repeat(6,1fr)}#misterioHoy{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin:8px 0 6px;font-size:17px;font-weight:700;color:#ffe14d}#misterioHoy[hidden]{display:none}` }));
  const COL = ["#ffd23f", "#ff9f43", "#ff7eb6", "#b794ff", "#6cb8ff", "#4fe0d0", "#7ee06a", "#d8e25a", "#ffb199"];
  const tablero = (tag, marca) => Array.from({ length: NB }, (_, i) => { const n = i + 1, on = S.called.includes(n); return `<${tag} data-c="${n}" class="${on ? "on" : ""}${n === S.called.at(-1) ? " u" : ""}" style="--bc:${COL[Math.floor(i / 10)]}">${n}</${tag}>`; }).join("");

  /* ---------- quién ha ganado + comprobador ---------- */
  let abierto = null;
  const nombres = () => { const L = Marcador.jugadores(), k = s => slugAudio(s).replace("@", ""), ya = new Set(L.map(k)); for (const [q, n] of (typeof FAMILIA_V !== "undefined" ? FAMILIA_V : [])) { if (vOn(q) && !ya.has(k(n)) && !ya.has(HABLA_CANON[q])) { ya.add(k(n)); L.push(n); } } return L; };
  // Devuelve el nombre del ganador, o null si el canto no valía
  function pregunta(kind, suma) {
    if (abierto) abierto.cierra(null); const que = kind === "bingo" ? "BINGO" : "LÍNEA", d = document.createElement("div"); d.className = "ct mc-ov"; let quien = "", C = new Set();
    d.innerHTML = `<h2>¿Quién ha cantado ${que}?<small>${suma}</small></h2><section class="ct-iz"><p class="ct-t">1. Toca la cara de quien ha ganado</p><div class="ct-ca">${nombres().map(n => `<button type="button" data-n="${esc(n)}">${Marcador.avatar(n, "ct-av")}<span>${esc(n)}</span></button>`).join("")}</div><div class="ct-fi"><input data-otro placeholder="Otro nombre…" maxlength="24" aria-label="Otro nombre"></div></section>
<section class="ct-de"><p class="ct-t">2. Si queréis, comprobad el cartón <span style="opacity:.75;font-weight:600">· han salido ${S.called.length}</span></p><div class="ct-tb">${tablero("button")}</div><div class="ct-re" role="status">Toca sus números en el tablero o escríbelos</div><div class="ct-fi"><input data-num inputmode="numeric" placeholder="4 17 33 52 71…" aria-label="Números del cartón"><button type="button" data-a="cam">📷 Cámara</button><button type="button" data-a="lim">Borrar</button></div></section>
<div class="ct-pie"><button type="button" class="gana" data-a="gana" disabled>Elige quién ha ganado</button><button type="button" data-a="nadie">✖ No vale, seguimos jugando</button></div>`;
    document.body.appendChild(d); const q = s => d.querySelector(s), num = q("[data-num]"), otro = q("[data-otro]"), re = q(".ct-re"), bg = q(".gana");
    const pinta = () => { d.querySelectorAll("[data-c]").forEach(b => { const n = +b.dataset.c, m = C.has(n), on = S.called.includes(n); b.classList.toggle("ok", m && on); b.classList.toggle("no", m && !on); });
      const F = [...C].filter(n => !S.called.includes(n)).sort((a, b) => a - b); re.className = "ct-re" + (C.size ? F.length ? " no" : " ok" : ""); re.textContent = !C.size ? "Toca sus números en el tablero o escríbelos" : F.length ? `❌ No ${F.length > 1 ? "han" : "ha"} salido: ${F.join(", ")}` : `✅ ${C.size > 1 ? `Los ${C.size} números han` : "Ese número ha"} salido`; };
    const elige = n => { quien = n; d.querySelectorAll("[data-n]").forEach(b => { const s = b.dataset.n === n; b.classList.toggle("si", s); b.setAttribute("aria-pressed", s); }); bg.disabled = !n; bg.textContent = n ? `🏆 ¡${que} de ${n}!` : "Elige quién ha ganado"; };
    num.oninput = () => { C = new Set((num.value.match(/\d+/g) || []).map(Number).filter(n => n > 0 && n <= NB)); pinta(); }; otro.oninput = () => elige(otro.value.trim());
    d.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter" && e.target === otro && quien) bg.click(); });
    return new Promise(ok => {
      const cierra = v => { if (abierto !== yo) return; abierto = null; d.remove(); ok(v); }, yo = abierto = { cierra, numeros: L => { C = new Set(L.filter(n => n > 0 && n <= NB)); num.value = [...C].join(" "); pinta(); }, aviso: t => { re.className = "ct-re no"; re.textContent = t; }, espera: t => { re.className = "ct-re"; re.textContent = t; } };
      d.onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.n) { otro.value = ""; elige(b.dataset.n); } else if (b.dataset.c) { const n = +b.dataset.c; C.has(n) ? C.delete(n) : C.add(n); num.value = [...C].join(" "); pinta(); }
        else if (b.dataset.a === "gana") cierra(quien); else if (b.dataset.a === "nadie") cierra(null); else if (b.dataset.a === "lim") { C.clear(); num.value = ""; pinta(); } else if (b.dataset.a === "cam") Marcador.escanear(); };
    });
  }

  /* ---------- fiesta del ganador: collage de todos y el botón del misterio ---------- */
  let fotosP = null;
  const medir = u => new Promise(r => { const i = new Image(); i.onload = () => r([u, i.naturalWidth / i.naturalHeight]); i.onerror = () => r(null); i.src = u; });
  function preparaFiesta() { if (!window.Fotos || !Fotos.count()) return null; const L = []; for (let i = 0; i < 40; i++) { const f = Fotos.next(); if (f && !L.includes(f.u)) L.push(f.u); } return fotosP = Promise.race([Promise.all(L.map(medir)), esp(12000).then(() => [])]).then(R => R.filter(x => x && x[1] > .3 && x[1] < 3)); }
  async function fiesta(nombre, detalle, sinMisterio) {
    const F = window.HOMENAJE && HOMENAJE.crea ? await (fotosP || preparaFiesta()) : null; fotosP = null; if (!F || F.length < 20) return false;
    const html = `<div class="fg"><div class="c">${Marcador.avatar(nombre, "ct-av")}</div><div><b>¡${esc(nombre)}!</b><i>${esc(detalle)}</i></div></div>`, H = HOMENAJE.crea({ dir: "", ruta: f => f, fotos: F, F: {}, caras: () => ({}), K: "bingo.nada", html, clase: "fiesta", boton: sinMisterio ? "¿Seguimos?" : "🔍 ¿Resolvemos el misterio?", musica: "audio/fondo/fondo1.mp3" });
    const tira = () => { if (typeof confetti === "function") confetti(170); }, iv = setInterval(tira, 2600); tira(); if (S.sfxOn) for (const [x, t] of [["trompeta", 0], ["fuegos", 900], ["aplausos", 1500]]) setTimeout(() => { const a = new Audio(`audio/fx/${x}.mp3`); a.volume = .5; a.play().catch(() => { }); }, t);
    try { await H.ver("espera"); } finally { clearInterval(iv); } return true;
  }

  /* ---------- tablero en primer plano ---------- */
  let tg = null;
  function marco(titulo) { const d = document.createElement("div"); d.className = "tg mc-ov-t"; d.innerHTML = `<div class="tg-c"><span>${esc(titulo)}</span><span>${S.called.length} de ${NB}</span></div><div class="ct-tb">${tablero("div")}</div><div class="tg-p"><button type="button">▶ Seguimos</button></div>`; document.body.appendChild(d); void d.offsetWidth; d.classList.add("on"); return d; }
  // A mano: se congela todo lo que esté en marcha
  function ver() {
    if (tg) return tg(); if (!S.called.length || document.querySelector(".ct,.mc-ov,#otraOv,.ot-des,.ho-col,.vd-ov,#pnSel")) return; const mio = window.PAUSA && !PAUSA.quieto() && (running || busy); if (mio) PAUSA.congela(); const d = marco("🔎 Todos los números que han salido");
    tg = () => { tg = null; d.remove(); if (window.PAUSA && PAUSA.quieto()) PAUSA.sigue(); }; d.querySelector("button").onclick = e => { e.stopPropagation(); if (tg) tg(); };
  }
  // Solo, tres veces por partida: uno lo anuncia y se van iluminando fila por fila
  const PASOS = [.27, .52, .77].map(x => Math.round(x * NB)); let hecho = 0, ult = 0;
  async function repaso() {
    const P = window.PN && PANAS.on ? PN.REPASO : typeof REPASO !== "undefined" ? REPASO : [], L = (P || []).filter(s => vOn(s.slice(0, 2))), s = L.length ? Reparto.elige(L, x => "repaso/" + x) : null, d = marco("👀 Repasemos juntos todos los números"); let fuera = null; const F = new Promise(r => fuera = r), corte = corteP; d.querySelector("button").onclick = () => fuera("ya"); let fin = false; Promise.race([F, corte]).then(() => fin = true);
    try { if (s) { const q = s.slice(0, 2), t = s.slice(3); await Promise.race([say(t, window.PN && PANAS.on ? null : "rep_" + REPASO.indexOf(s), q), F, corte]); }
      for (let f = 0; f < FILAS && !fin; f++) { const C = [...d.querySelectorAll(".ct-tb .on")].filter(x => Math.floor((+x.dataset.c - 1) / 10) === f); if (!C.length) continue; C.forEach(x => x.classList.add("ve")); await Promise.race([esp(900 + C.length * 330), F, corte]); C.forEach(x => x.classList.remove("ve")); }
      if (!fin) await Promise.race([esp(2500), F, corte]); } finally { if (sayPend && fin) cortaSuave(); d.classList.remove("on"); setTimeout(() => d.remove(), 380); } return true;
  }
  async function toca(c) { if (c < ult) hecho = PASOS.filter(p => p < c - 9).length; ult = c; if (S.repasoOn === false || hecho >= PASOS.length || c < PASOS[hecho]) return false; hecho = PASOS.filter(p => p <= c).length; await repaso(); return true; }
  addEventListener("keydown", e => { if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement && document.activeElement.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (tg && (e.code === "Space" || e.key === "Escape" || e.key === "Enter" || /^t$/i.test(e.key))) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) tg(); } else if (/^t$/i.test(e.key) && !e.repeat && !document.body.classList.contains("aj")) { e.preventDefault(); ver(); } }, true);

  /* ---------- 80 o 90 bolas ---------- */
  function cambiaNB(n) { if (n === NB) return; if (S.called.length && !confirm(`¿Cambiar a ${n} bolas? Empieza una partida nueva.`)) return; try { localStorage.setItem("bingo.nb", n); } catch (e) { } store.set("called", []); location.reload(); }
  function monta() {
    const c = $("count"); if (c && !$("nbSel")) { const s = document.createElement("span"); s.id = "nbSel"; s.className = "nbSel"; s.setAttribute("role", "group"); s.setAttribute("aria-label", "Cuántas bolas tiene el bingo"); s.innerHTML = [80, 90].map(n => `<button type="button" aria-pressed="${n === NB}">${n} bolas</button>`).join("") + '<button type="button" id="btnTablero" title="Ver en grande todos los números que han salido (tecla T)">🔢 Ver en grande</button>'; [...s.children].slice(0, 2).forEach((b, i) => b.onclick = () => { b.blur(); cambiaNB([80, 90][i]); }); c.after(s); }
    // La historia principal, siempre a la vista: qué misterio hay hoy (se resuelve al cantar bingo)
    const mi = $("misterioHoy"), pinta = () => { let t = ""; try { if (typeof S !== "undefined" && S.called.length && typeof Relato !== "undefined" && Relato.activo()) { const n = Relato.titulo(); t = n && Relato.porResolver() ? "📖 Misterio: «" + n + "» · se resuelve con el bingo" : n ? "📖 Misterio resuelto: «" + n + "»" : ""; } } catch (e) { } if (mi.textContent !== t) { mi.textContent = t; mi.hidden = !t; } }; if (mi) setInterval(pinta, 1000);
    const b = $("btnTablero"); if (b) b.onclick = () => { b.blur(); ver(); };
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", monta) : monta();
  window.Control = { pregunta, abierto: () => abierto, preparaFiesta, fiesta, ver, repaso, toca, cambiaNB };
})();
