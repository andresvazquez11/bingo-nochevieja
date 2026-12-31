/* «Nuestros vídeos»: lista para ver cuando se quiera las escenas, los anuncios y los memes, sueltos o seguidos.
   Al abrirla se pausa la partida; lo que se ve aquí no cuenta como «ya salido» en el juego. Los títulos vienen de cada bingo (aquí no hay nombres). */
(function () {
  "use strict";
  const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]), esp = t => new Promise(r => setTimeout(r, t));
  let ov = null, barra = null, tanda = 0, salta = null, antes = null;
  const css = document.createElement("style"); css.textContent = `.vd-ov{position:fixed;inset:0;z-index:3000;background:#000d;display:flex;align-items:center;justify-content:center;padding:16px}
.vd-box{background:#2a1450;border:3px solid var(--gold,#f0d58a);border-radius:20px;padding:20px 24px;width:min(1100px,100%);max-height:94vh;overflow:auto;box-sizing:border-box;color:#fff;box-shadow:0 0 60px #f0d58a66}
.vd-cab{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between}.vd-cab h2{margin:0;font-size:clamp(24px,3.6vw,38px);color:var(--gold,#f0d58a)}.vd-cab div{display:flex;gap:10px;flex-wrap:wrap}
.vd-sec{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:18px 0 8px}.vd-sec h3{margin:0;font-size:22px}
.vd-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px}.vd-l button{text-align:left;justify-content:flex-start;white-space:normal;line-height:1.25;font-size:16px;padding:10px 14px;min-height:48px;margin:0;width:100%}.vd-l button.visto{opacity:.72}.vd-l button.visto::after{content:" ✓"}
.vd-hom{margin:24px 0 4px;border-top:2px solid #ffffff2e;padding-top:14px}.vd-hom summary{cursor:pointer;font-size:22px;font-weight:700;padding:8px 4px;width:max-content;border-radius:10px}.vd-hom summary:focus-visible{outline:3px solid var(--gold,#f0d58a)}
.vd-ho{align-self:center;color:#cbb8f0;font-size:15px;padding:0 6px}
.vd-msg{min-height:22px;margin:8px 0 0;color:#ffd27a;font-weight:700}
.vd-bar{position:fixed;right:14px;top:14px;z-index:9700;display:flex;gap:8px;align-items:center;background:#0b0618d9;border-radius:99px;padding:6px 8px;opacity:.9}.vd-bar button{margin:0;padding:8px 16px;font-size:15px;min-width:0}`;
  document.head.appendChild(css);

  function secciones() {
    const L = [], P = window.PANAS && PANAS.on && window.PN;
    if (P && window.Cantes && !(window.NOCHE && NOCHE.panas)) L.push({ t: "🎱 Cantan la bola", v: (PN.CANTES || []).map(x => ({ t: x.n, f: () => PANAS.muestra(x.id) })) });
    if ((!P || NOCHE.panas) && window.NOCHE && window.Cantes) L.push({ t: "🎱 Cantan la bola", v: NOCHE.CANTES.map(x => ({ t: x.n, f: () => NOCHE.muestra(x.id) })) });
    if ((!P || NOCHE.panas) && window.NOCHE && window.Cantes) L.unshift({ t: "🎭 La obra, acto por acto", v: NOCHE.OBRA.map(a => ({ t: a.n, f: () => NOCHE.acto(a.id) })) });
    if ((!P || NOCHE.panas) && window.NOCHE && window.Cantes && Cantes.misterios && typeof Relato !== "undefined") L.splice(1, 0, { t: "🕵️ Los misterios de la noche, enteros", v: Object.keys(RL_TRAMAS).filter(k => !P || k.startsWith("pn")).map(k => ({ t: RL_TRAMAS[k].n, f: () => Relato.muestra(k) })) });
    if ((!P || NOCHE.panas) && window.INTRO) L.unshift({ t: "🎬 Presentación", v: [{ t: "La presentación del bingo", f: () => INTRO.ver() }] });
    if (window.HOMENAJE_PANAS) L.splice(1, 0, { t: "❤️ " + PN.HISTORIA.titulo, ho: HOMENAJE_PANAS, cu: "saldrá en la partida a partir de la bola 40", v: [{ t: "El vídeo, con su entrada y su final", f: () => HOMENAJE_PANAS.ver() }] });
    if (!P && window.HOMENAJE) L.splice(1, 0, { t: "❤️ Homenaje a Pepe y Lola", ho: HOMENAJE, cu: "saldrá en la partida a partir de la bola 40", v: [{ t: "El homenaje, entero", f: () => HOMENAJE.ver() }] }); if (window.HOMENAJE_TOMAS && (!P || window.HOMENAJE_PANAS)) L.splice(2, 0, { t: "❤️ Homenaje a Tomás", ho: HOMENAJE_TOMAS, cu: P ? "saldrá en la partida siguiente a la del vídeo de la familia, a partir de la bola 40" : "saldrá en la siguiente partida a la de Pepe y Lola, a partir de la bola 40", v: [{ t: "El homenaje, entero", f: () => HOMENAJE_TOMAS.ver() }] });
    if (P) L.push({ t: "🎭 Escenas", v: [...(PN.PASEOS || []), ...(PN.SONIDOS || [])].map(x => ({ t: x.n, f: () => PANAS.sonido(99, x.id) })) });
    if (window.Publi) { L.push({ t: "📺 Anuncios", v: Publi.ADS.map(a => ({ t: a.t, f: () => Publi.playAd(a) })) }); L.push({ t: "😂 Memes", v: Publi.momentos().map(m => ({ t: m.t, f: () => Publi.momento(m.k, true) })).concat(Publi.MEMES.filter(m => m.i).map((m, i) => ({ t: "Foto con locución " + (i + 1), f: () => Publi.ver(m) }))) });   /* como en la partida: frase de uno de nosotros y efecto sobre el tablero */ }
    return L.filter(s => s.v.length);
  }
  const para = () => { if (window.Publi) Publi.cierra(); stopVoice(); };
  const msg = t => { const m = ov && ov.querySelector(".vd-msg"); if (m) m.textContent = t; };

  async function ve(L) {   // pone uno detrás de otro; L: [{v, b}]
    const yo = ++tanda; let mal = 0; msg("");
    if (ocupado()) msg("Un segundo, que acaba la bola…"); await calma; if (yo !== tanda || !ov) return; msg("");
    barra = document.createElement("div"); barra.className = "vd-bar"; barra.innerHTML = (L.length > 1 ? '<button class="sec" data-s>⏭ Siguiente</button>' : "") + '<button class="sec" data-p>✖ Parar</button>'; document.body.appendChild(barra); ov.style.visibility = "hidden";
    for (const { v, b } of L) {
      if (yo !== tanda) return;
      const corte = new Promise(r => salta = () => r("salta")); let r = false;
      try { r = await Promise.race([v.f(), corte]); } catch (e) { console.warn("[vídeos]", v.t, e); }
      if (yo !== tanda) return;
      if (r === "salta") { para(); await esp(850); } else if (r) await esp(350);
      if (r) b.classList.add("visto"); else { mal++; if (L.length === 1) msg(`«${v.t}» no se puede ver ahora: falta alguien en «¿Quién está hoy?» o no hay conexión.`); }
    }
    if (yo === tanda) { fuera(); if (mal && L.length > 1) msg(mal === 1 ? "Uno no se ha podido ver ahora." : `${mal} no se han podido ver ahora.`); }
  }
  function fuera() { if (barra) { barra.remove(); barra = null; } salta = null; if (ov) ov.style.visibility = ""; }
  function parar() { tanda++; para(); fuera(); }
  function cerrar() { if (barra) parar(); tanda++; if (ov) { ov.remove(); ov = null; } if (antes && antes.focus) antes.focus({ preventScroll: true }); }

  // Si el bingo estaba hablando o con una bola a medias, se corta lo que quede por decir (la animación de la bola se deja acabar)
  const ocupado = () => enAnim || busy || !!sayPend; let calma = Promise.resolve();
  async function silencio() { for (let i = 0, q = 0; i < 160 && q < 5 && ov; i++) { if (ocupado()) { q = 0; if (!enAnim) para(); } else q++; await esp(100); } }
  // Si el homenaje ya salió en la partida, desde aquí se puede poner otra vez como no visto
  let hoy = []; function estadoHo() { if (ov) ov.querySelectorAll("[data-no]").forEach(b => { const s = hoy[b.dataset.no], v = s.ho.visto(); b.disabled = !v; b.nextElementSibling.textContent = v ? "Ya salió en la partida a las " + new Date(v).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }) + "." : "No visto: " + s.cu + "."; }); }
  async function abrir() {
    if (ov) return; antes = document.activeElement; if (running) { pauseLoop(); if (window.Publi) Publi.pausa(); } para();
    const S2 = hoy = secciones(); ov = document.createElement("div"); ov.className = "vd-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Nuestros vídeos");
    ov.innerHTML = `<div class="vd-box"><div class="vd-cab"><h2>🎬 Nuestros vídeos</h2><div><button data-todo>▶ Ver todos seguidos</button><button class="sec" data-x>✖ Cerrar</button></div></div><p class="vd-msg" aria-live="polite"></p>` + (pinta => pinta(s => !s.ho) + (S2.some(s => s.ho) ? `<details class="vd-hom"><summary>❤️ Homenajes</summary>${pinta(s => s.ho)}</details>` : ""))(cual => S2.map((s, i) => !cual(s) ? "" : `<div class="vd-sec"><h3>${s.t} (${s.v.length})</h3></div><div class="vd-l">${s.v.map((v, j) => `<button class="sec" data-v="${i},${j}">${esc(v.t)}</button>`).join("")}${s.ho ? `<button class="sec" data-no="${i}">↺ Poner como no visto</button><span class="vd-ho" role="status"></span>` : ""}</div>`).join("")) + "</div>";   // los homenajes, al final y plegados: son sorpresa
    document.body.appendChild(ov); estadoHo(); calma = silencio(); const b = (i, j) => ov.querySelector(`[data-v="${i},${j}"]`), sec = i => S2[i].v.map((v, j) => ({ v, b: b(i, j) }));
    ov.onclick = e => { const q = e.target.closest("button"); if (!q) { if (e.target === ov) cerrar(); return; } const d = q.dataset; if ("x" in d) cerrar(); else if ("todo" in d) ve(S2.flatMap((s, i) => s.ho ? [] : sec(i))); else if ("no" in d) { S2[d.no].ho.olvida(); estadoHo(); } else if (d.v) { const [i, j] = d.v.split(",").map(Number); ve([sec(i)[j]]); } };
    ov.querySelector("[data-todo]").focus({ preventScroll: true });
  }
  // Mientras se ve algo, los toques no llegan al bingo que hay debajo; las teclas tampoco (la barra espaciadora es «Empezar»)
  for (const ev of ["pointerdown", "mousedown", "touchstart", "click"]) window.addEventListener(ev, e => { if (!barra || (tocaOv && tocaOv.contains(e.target)) || (e.target.closest && e.target.closest(".ho-col"))) return; const q = e.target.closest && e.target.closest(".vd-bar button"); e.stopPropagation(); if (ev !== "click") return; e.preventDefault(); if (q) "p" in q.dataset ? parar() : salta && salta(); }, { capture: true, passive: false });
  window.addEventListener("keydown", e => { if (!ov) return; e.stopPropagation(); if (e.key === "Escape") { e.preventDefault(); barra ? parar() : cerrar(); } else if (barra && e.key === "ArrowRight" && salta) salta(); }, true);
  const boton = $("btnVideos"); if (boton) boton.onclick = abrir;
  window.Videos = { abrir, cerrar, secciones };
})();
