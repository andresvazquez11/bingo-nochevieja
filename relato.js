/* «La historia de la noche»: convierte la partida en un relato. Los textos están en relato-guion.js.
   - Cada partida cuenta una historia (rotan): presentación, capítulos cada pocas bolas, resumen, qué dicen al cantar línea y desenlace al cantar bingo.
   - Las películas son los sitios por los que pasa la historia: tras una película, los personajes siguen la trama allí o la comentan, y bolas después se acuerdan de ella.
   - Los memes, los anuncios y las propias bolas (seguidas, gemelas…) también tienen respuesta.
   Cuando habla el relato, no hay además comentario suelto: sustituye, no alarga. El estado se guarda (bingo.relato): al recargar, la historia sigue donde estaba. */
"use strict";
const Relato = (() => {
  const CAPS = [4, 9, 15, 21, 28, 36, 43, 51].map(x => Math.round(x * NB / 80)), RESUMEN = Math.round(25 * NB / 80);          // a partir de qué bola toca cada capítulo
  let st = null, fuera = false;
  const lee = () => st || (st = store.get("relato", null)), guarda = () => store.set("relato", st);
  const activo = () => S.relOn && S.invOn && S.marilo && persModo !== "normal";
  const T = () => { const s = lee(); return s && RL_TRAMAS[s.id]; };
  const puede = L => L.length > 0 && L.every(x => vOn(x.q));             // solo diálogos en los que juegan todos los que hablan
  const dial = (s, k) => { if (!s) return null; const L = rlDial(s, k); return puede(L) ? L : null; };
  const catDe = esc => Object.keys(RL_CAT).find(c => RL_CAT[c].includes(esc));
  const elige = L => Reparto.elige(L.filter(Boolean), x => x.map(l => l.q + "/" + l.k));
  const varios = (o, id, pre) => (o[id] || []).map((s, i) => dial(s, pre + id + i));
  async function dice(L) { for (const l of L) { await say(l.t, l.k, l.q); await wait2(180); } return true; }

  function cartel(txt, sub) {
    let d = document.getElementById("relCartel"); if (!d) { d = document.createElement("div"); d.id = "relCartel"; document.body.appendChild(d);
      d.style.cssText = "position:fixed;left:50%;top:14px;transform:translate(-50%,-160%);z-index:1150;background:#1c1030ee;color:#fff;border:2px solid #ffd24a;border-radius:16px;padding:10px 24px;text-align:center;font:800 clamp(17px,2vw,28px) system-ui;box-shadow:0 8px 30px #000a;transition:transform .5s;pointer-events:none;max-width:86vw"; }
    d.innerHTML = '<div style="font-size:.62em;font-weight:600;color:#ffd24a;letter-spacing:.04em"></div><div></div>'; d.firstChild.textContent = sub; d.lastChild.textContent = "📖 " + txt;
    requestAnimationFrame(() => d.style.transform = "translate(-50%,0)"); clearTimeout(cartel.t); cartel.t = setTimeout(() => d.style.transform = "translate(-50%,-160%)", 6500);
  }

  // Cuenta un trozo: dibujado sobre el tablero si se puede y, si no, con el cartel de arriba y las voces
  const VENTANA = ".mc-ov,.mc-win,.mc-pod,.mc-cam,#cantoOv", tapado = () => !!document.querySelector(VENTANA);
  async function cuenta(seg, L, sub) {
    const t = T(), premio = seg === "lin" || seg === "fin";
    for (let i = 0; premio && fuera && tapado() && i < 160; i++) await wait2(250);   // que no tape la ventana de los premios
    if (premio && !fuera) return true;                                               // ya siguen jugando
    if (window.NOCHE && NOCHE.misterio && !(premio && tapado()) && await NOCHE.misterio(st.id, seg, L, sub, t.n)) return true;
    if (sub) cartel(t.n, sub); return dice(L);
  }
  // Para «Vídeos»: una historia entera, sin tocar la de la partida
  async function muestra(id) {
    const t = RL_TRAMAS[id], P = [[t.inicio, "ini", "LA HISTORIA DE HOY"], ...t.caps.map((c, i) => [c, "c" + i, "CAPÍTULO " + (i + 1)]), [t.linea, "lin", "¡LÍNEA!"], [t.final, "fin", "DESENLACE"]];
    for (const [s, k, sub] of P) { const L = dial(s, id + "_" + k); if (L && await NOCHE.misterio(id, k, L, sub, t.n) !== true) return false; } return true;
  }

  function nueva() {
    const L = Object.keys(RL_TRAMAS).filter(id => { const t = RL_TRAMAS[id]; return dial(t.inicio, "x") && dial(t.final, "x") && t.caps.filter(c => dial(c, "x")).length >= 5; });
    st = { id: activo() ? Reparto.elige(L, k => "trama/" + k) : null, cap: 0, num: 0, pel: [], h: {}, ult: 0, bingo: false, fin: false }; guarda();
  }
  async function inicio() {
    nueva(); const t = T(); if (!t) return false;
    await cuenta("ini", dial(t.inicio, st.id + "_ini"), "LA HISTORIA DE HOY"); return true;
  }
  function marca(k, c) { st.h[k] = 1; st.ult = c; guarda(); }

  // Tras cantar la bola n (la número c); esc = película que acaba de salir. Devuelve true si ha hablado.
  async function bola(n, c, esc) {
    if (!activo()) return false; if (!lee()) nueva();
    if (esc) { st.pel.push([esc, c]); guarda(); }
    const k = RI().k, t = T(); if (!k || c < 2) return false;
    if (t && !st.bingo) {
      while (st.cap < t.caps.length && !dial(t.caps[st.cap], "x")) st.cap++;
      if (st.cap < t.caps.length && c >= CAPS[st.cap] && c - st.ult >= 2) {
        const i = st.cap++; st.num++; marca("c" + i, c); return cuenta("c" + i, dial(t.caps[i], st.id + "_c" + i), "CAPÍTULO " + st.num);
      }
      if (c >= RESUMEN && !st.h.res && st.pel.length > 6 && c - st.ult >= 2) {      // resumen: la trama y dos de las películas que han salido
        const r = dial(t.resumen, st.id + "_res"), vistas = st.pel.filter(p => c - p[1] > 3).map(p => recuerdo(p[0])).filter(Boolean);
        marca("res", c); if (r) { const a = vistas.length ? elige(vistas) : [], b = vistas.filter(v => v !== a && (!a[0] || v[0].q !== a[0].q)); return cuenta("res", [...r, ...a, ...(b.length ? elige(b) : [])], "RESUMEN DE LO QUE VA DE NOCHE"); }
      }
      const cat = catDe(esc), p = cat && !st.h["p" + cat] && dial(t.pasa[cat], st.id + "_p_" + cat);
      if (p && c - st.ult >= 2 && Math.random() < 0.6 * Math.min(1, k + .2)) { marca("p" + cat, c); return dice(p); }   // la historia pasa por esa película
    }
    if (Math.random() * 100 >= S.marP * k) return false;
    const r = Math.random(), b = r < 0.5 && situacion(n); if (b) return dice(b);
    if (esc && r < 0.55) { const L = varios(RL_PELIS, esc, "f_").slice(0, -1).filter(Boolean); if (L.length) return dice(elige(L)); }
    if (r > 0.86) { const L = st.pel.filter(p => c - p[1] >= 9 && !st.h["r" + p[0]]).map(p => [p[0], recuerdo(p[0])]).filter(x => x[1]);
      if (L.length) { const x = L[Math.floor(Math.random() * L.length)]; st.h["r" + x[0]] = 1; guarda(); return dice(x[1]); } }
    return false;
  }
  const recuerdo = esc => { const L = RL_PELIS[esc]; return L ? dial(L[L.length - 1], "f_" + esc + (L.length - 1)) : null; };
  function situacion(n) {        // algo que contar del propio número: cada tipo, como mucho dos veces por partida
    const A = S.called, a = A[A.length - 2], b = A[A.length - 3], d = x => Math.min(8, Math.floor(x / 10)), tipos = [];
    if (a !== undefined) { if (Math.abs(n - a) === 1) tipos.push("seguidos"); if (b !== undefined && d(n) === d(a) && d(a) === d(b)) tipos.push("decena"); if (n % 10 === a % 10) tipos.push("final"); }
    if (n % 11 === 0) tipos.push("doble"); if (n < 6) tipos.push("bajito"); if (n > NB - 4) tipos.push("mayor");
    const x = tipos.find(z => (st.h["b" + z] || 0) < 2); if (!x) return null;
    const L = varios(RL_BOLAS, x, "b_").filter(Boolean); if (!L.length) return null; st.h["b" + x] = (st.h["b" + x] || 0) + 1; guarda(); return elige(L);
  }
  // Tras un meme o un anuncio (k = cuál)
  async function tras(k) {
    if (!activo() || !k || !RI().k || Math.random() > 0.75) return false; if (!lee()) nueva();
    const t = T(), L = varios(RL_MEMES, k, "mm_").filter(Boolean);
    if (t && !st.bingo && (!L.length || Math.random() < 0.35)) for (let i = 0; i < t.meme.length; i++) { const d = !st.h["m" + i] && dial(t.meme[i], st.id + "_m" + i); if (d) { st.h["m" + i] = 1; guarda(); return dice(d); } }
    return L.length ? dice(elige(L)) : false;
  }
  // Tras cantar línea o bingo (o al acabarse las bolas)
  async function canto(k) {
    const t = activo() && T(); if (!t || st.fin) return false; fuera = true;
    if (k === "linea") { if (st.h.linea || st.bingo) { fuera = false; return false; } st.h.linea = 1; guarda(); const L = dial(t.linea, st.id + "_lin"); if (L) await cuenta("lin", L, "¡LÍNEA!"); }
    else { st.bingo = true; guarda(); await wait2(500); const R = dial(t.resumen, st.id + "_res"); if (R) await cuenta("res", R, "LO QUE HA PASADO"); if (fuera) await cuenta("fin", dial(t.final, st.id + "_fin"), "DESENLACE"); st.fin = true; guarda(); }
    fuera = false; return true;
  }
  // Se sigue jugando mientras aún se contaba algo de la línea o el bingo: se corta
  // Algo que se cuenta después del final (el fin de fiesta): espera a que se cierren los premios y se corta igual que la historia si se sigue jugando
  async function tras2(f) { fuera = true; try { for (let i = 0; fuera && tapado() && i < 160; i++) await wait2(250); if (fuera) await f(); } finally { fuera = false; } }
  function calla() { if (fuera) { fuera = false; stopVoice(); } }
  return { porResolver: () => !!(activo() && T() && !st.fin), inicio, bola, tras, tras2, contando: () => fuera, canto, calla, activo, nueva, muestra, titulo: () => (T() || {}).n || "", estado: () => st };
})();
