/* «Ver otra vez»: repite lo último que ha salido en la partida (escenas, anuncios, memes, películas) y luego se vuelve a donde se estaba.
   No toca los números cantados ni el orden de la obra. Cada pieza se apunta sola al salir: REVER.apunta(título, función que la repite igual). */
(function () {
  "use strict";
  const $ = id => document.getElementById(id), esp = t => new Promise(r => setTimeout(r, t)), TOPE = 80;
  const VENTANA = "#cantoOv,.mc-ov,.mc-win,.mc-pod,.mc-cam,#pnSel,.vd-ov,#carasOv", ENCIMA = "#publiAd,#publiMeme,.cante,.paseo,.pnSon";
  let L = [], pos = 0, modo = false, seguia = false, tok = 0, barra = null, antes = "", acabada = false;
  const css = document.createElement("style"); css.textContent = `.btns .tres{display:grid;grid-template-columns:54px 1fr 54px;gap:8px;width:100%}.btns .tres button{margin:0;min-width:0}.btns .tres #btnStart{padding-left:6px;padding-right:6px;white-space:nowrap}
.btns .tres .mini{padding:2px 0;font-size:19px;line-height:1.05;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}.btns .tres .mini small{font-size:11.5px;font-weight:700}
.rv-bar{position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:9700;display:flex;gap:10px;align-items:center;background:#0b0618f0;border:2px solid var(--gold,#f0d58a);border-radius:99px;padding:6px 8px 6px 20px;color:#fff;font:700 clamp(15px,1.35vw,22px) system-ui;box-shadow:0 8px 30px #000a;max-width:96vw}
.rv-bar span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:46vw}.rv-bar button{margin:0;padding:8px 16px;font-size:.95em;min-width:0;white-space:nowrap}.rv-bar.fin [data-c]{animation:rvP 1s ease-in-out infinite alternate}@keyframes rvP{to{box-shadow:0 0 0 5px #f0d58a77}}@media(prefers-reduced-motion:reduce){.rv-bar.fin [data-c]{animation:none}}`;
  document.head.appendChild(css);

  function pinta() {
    const a = $("btnAtras"), v = $("btnVuelve"); if (a) a.disabled = modo ? pos === 0 : !L.length; if (v) v.disabled = !modo;
    if (!modo) { if (barra) { barra.remove(); barra = null; } return; }
    if (!barra) { barra = document.createElement("div"); barra.className = "rv-bar"; barra.setAttribute("role", "status"); barra.innerHTML = '<span></span><button class="sec" data-a>⏪ Más atrás</button><button data-c></button>'; document.body.appendChild(barra);
      barra.onclick = e => { const b = e.target.closest("button"); if (b) "a" in b.dataset ? atras() : continuar(); }; }
    const x = L[pos]; barra.classList.toggle("fin", acabada); barra.querySelector("span").textContent = (acabada ? "" : "Ya salió · ") + x.t + (x.n ? ` · bola ${x.n}` : "") + (acabada === "mal" ? " · ahora no se puede ver" : "");
    barra.querySelector("[data-a]").disabled = pos === 0; barra.querySelector("[data-c]").textContent = seguia ? "▶ Continuar la partida" : "✔ Volver a la partida";
  }
  // Corta lo que haya en pantalla. Una bola que aún no se había cantado vuelve al bombo
  function corta() { ++turno; const f = corteFn; if (window.Publi) Publi.cierra(); stopVoice(); if (f === corteFn) { corteP = new Promise(r => corteFn = r); f(); } if (window.fxVisible && fxVisible()) fxHide(); enAnim = false; busy = false; }
  async function ve() {
    const yo = ++tok; acabada = false; corta(); pinta();
    for (let i = 0; i < 25 && (i < 5 || document.querySelector(ENCIMA)); i++) await esp(80); if (yo !== tok) return;   // que acabe de irse lo anterior
    const G = window.FX_MUSLOW; let r = false; try { r = await L[pos].f(); } catch (e) { console.warn("[ver otra vez]", e); }
    if (yo !== tok) return; window.FX_MUSLOW = G; acabada = r === false ? "mal" : true; vozN = 0; window.FX_VOZ = false; hablaOff(); pinta();
  }
  function atras() {
    if (document.querySelector(VENTANA) || granoOn) return;
    if (!modo) { if (!L.length) return; seguia = running; antes = lastSay; if (running) pauseLoop(); if (window.Publi) Publi.sigue(); if (typeof Relato !== "undefined") Relato.calla(); modo = true; pos = L.length; }
    if (pos === 0) return; pos--; ve();
  }
  // Se sale: con seguir = true la partida continúa sola si estaba en marcha
  function fuera(seguir) { if (!modo) return; modo = false; tok++; corta(); lastSay = antes; const s = $("say"); if (s) s.textContent = antes; render(); pinta(); if (seguir && seguia && S.called.length < 90) esp(500).then(() => { if (!modo && !running && !busy) startLoop(); }); }
  const continuar = () => fuera(true);

  window.REVER = { atras, continuar, fuera, viendo: () => modo, lista: () => L,
    apunta(t, f) { if (modo || document.querySelector(".vd-ov")) return; L.push({ t, f, n: S.called.length }); if (L.length > TOPE) L.shift(); pinta(); } };
  $("btnAtras").onclick = () => { $("btnAtras").blur(); atras(); }; $("btnVuelve").onclick = () => { $("btnVuelve").blur(); continuar(); };
  // Cualquier otro botón del bingo saca de aquí y hace lo suyo (¡LÍNEA!, ¡BINGO!, Siguiente…)
  window.addEventListener("click", e => { const b = modo && e.target.closest && e.target.closest("button,input,select,summary,a"); if (b && !b.closest(".rv-bar") && b.id !== "btnAtras" && b.id !== "btnVuelve") fuera(false); }, true);
  // Teclas: flecha izquierda = atrás, flecha derecha o espacio = continuar
  window.addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) || document.body.classList.contains("aj")) return;
    if (e.key === "ArrowLeft" && !e.repeat && !document.querySelector(VENTANA)) { e.preventDefault(); atras(); }
    else if (modo && (e.key === "ArrowRight" || (e.code === "Space" && !(document.activeElement.closest && document.activeElement.closest(".rv-bar"))))) { e.preventDefault(); e.stopPropagation(); continuar(); }
    else if (modo && /^s$/i.test(e.key)) e.stopPropagation();
  }, true);
  pinta();
})();
