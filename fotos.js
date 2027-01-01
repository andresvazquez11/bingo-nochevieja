"use strict";
/* Fotos del bingo: foto-puzzle en su propia columna (varias por partida), polaroids entre bolas, lluvia de fotos al cantar línea/bingo y collages en los hitos.
   Las fotos salen mezcladas y sin repetirse hasta que se han visto todas (las ráfagas casi idénticas cuentan como una sola),
   y la cuenta se guarda en el navegador para que siga entre partidas.
   Fuentes: window.FOTOS (fotos/lista.js, solo en el Mac) o las que se cargan con el botón «Cargar fotos» (se quedan en el navegador).
   Las fotos NUNCA se suben a ningún sitio. */
(function () {
  const KEY = "bingo.fotosUsadas";
  let fotos = [], lastK = "", pz = null;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const base = u => String(u).split("/").pop();

  const CAP = {
    ar: ["📸 ¡Mirá quién anda por acá!", "¡Qué lindos que salen!", "¡Qué recuerdo, che!", "¡Sonrían, muchachos!", "¿Se acuerdan de este día?", "¡Foto para el bolillero!", "¡Los más lindos del bingo!", "¡Qué bárbaros!"],
    an: ["📸 ¡Ozú, mirad quién está aquí!", "¡Ole esa foto, miarma!", "¡Qué guapos, por Dió!", "¡Qué recuerdo, quillo!", "¿Os acordáis de este día?", "¡Foto pa la colección!", "¡Los más arte del bingo!", "¡Mi arma, qué cosa más bonita!"]
  };

  function usados() { try { return new Set(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch (e) { return new Set(); } }
  function guardar(s) { try { localStorage.setItem(KEY, JSON.stringify([...s])); } catch (e) { /* sin almacenamiento: sigue funcionando */ } }

  function init() {
    if (Array.isArray(window.FOTOS)) fotos = window.FOTOS.map(f => Object.assign({}, f, { k: "g" + f.g }));
    return fotos.length;
  }
  function count() { return fotos.length; }
  function groups() { return new Set(fotos.map(f => f.k)).size; }

  // Siguiente foto: de un grupo que no se haya usado en esta vuelta; al agotarse todos los grupos, empieza otra vuelta.
  function next() {
    if (!fotos.length) return null;
    const used = usados();
    let cand = fotos.filter(f => !used.has(f.k));
    if (!cand.length) { used.clear(); cand = fotos.slice(); }
    const sin = cand.filter(f => f.k !== lastK); if (sin.length) cand = sin;
    const f = pick(cand); used.add(f.k); lastK = f.k; guardar(used); return f;
  }

  // Cargar fotos elegidas por la persona (se quedan en el navegador; no se suben). Si el nombre coincide con fotos/lista.js se reaprovechan sus datos de caras.
  async function add(fileList) {
    const meta = {}; (window.FOTOS || []).forEach(f => { meta[base(f.u)] = f; });
    let ok = 0, bad = 0;
    for (const f of Array.from(fileList)) {
      if (!/^image\//.test(f.type) && !/\.(jpe?g|png|webp|gif|avif)$/i.test(f.name)) { bad++; continue; }
      const u = URL.createObjectURL(f);
      const d = await new Promise(res => { const im = new Image(); im.onload = () => res([im.naturalWidth, im.naturalHeight]); im.onerror = () => res(null); im.src = u; });
      if (!d) { bad++; URL.revokeObjectURL(u); continue; }
      const m = meta[f.name];
      if (m && fotos.some(x => x.u === m.u)) { fotos = fotos.filter(x => x.u !== m.u); }
      fotos.push({ u, k: m ? "g" + m.g : "u" + f.name + f.size, g: m ? m.g : -1, fx: m ? m.fx : 0.5, fy: m ? m.fy : 0.38, w: d[0], h: d[1], n: m ? m.n : 0 });
      ok++;
    }
    return { ok, bad, total: fotos.length };
  }

  /* ---------- estilos ---------- */
  const CSS = `
.pol{position:fixed;z-index:1100;width:var(--an,30vmin);background:#fff;padding:1.3vmin 1.3vmin 0;box-shadow:0 1.2vmin 4vmin #000a;border-radius:.6vmin;pointer-events:none;
  --r:-6deg;transform:rotate(var(--r))}
.pol img{display:block;width:100%;aspect-ratio:var(--ar,4/5);object-fit:contain;background:#ddd}
.pol .cap{display:block;font-family:"Bradley Hand","Segoe Script","Comic Sans MS",cursive;font-size:2.9vmin;color:#2b2b2b;padding:1vmin .4vmin 1.3vmin;text-align:center;line-height:1.15;min-height:2.6em}
.pol .tape{position:absolute;top:-1.6vmin;left:50%;width:11vmin;height:3.2vmin;transform:translateX(-50%) rotate(-3deg);background:rgba(255,236,150,.8);box-shadow:0 .2vmin .6vmin #0004}
.pol.c-bl{left:3vmin;bottom:3vmin;--r:-7deg;--tx:-140%;--ty:80%} .pol.c-br{right:3vmin;bottom:3vmin;--r:6deg;--tx:140%;--ty:80%}
.pol.c-tl{left:3vmin;top:3vmin;--r:5deg;--tx:-140%;--ty:-80%} .pol.c-tr{right:3vmin;top:3vmin;--r:-5deg;--tx:140%;--ty:-80%}
.pol.in{animation:polIn .8s cubic-bezier(.2,1.35,.4,1) both} .pol.out{animation:polOut .55s ease-in forwards}
@keyframes polIn{from{transform:translate(var(--tx),var(--ty)) rotate(calc(var(--r)*5)) scale(.5);opacity:0}to{transform:translate(0,0) rotate(var(--r)) scale(1);opacity:1}}
@keyframes polOut{to{transform:translate(var(--tx),var(--ty)) rotate(calc(var(--r)*4)) scale(.6);opacity:0}}
body:has(>.cante,>.paseo)>.pol:not(.rain){z-index:9250}   /* con una animación en marcha, la foto va por delante de ella */
body:has(>.cante,>.paseo)>.pol.c-bl{bottom:11vmin;max-width:36vmin}   /* y por encima de los subtítulos */
body:has(>.cante.banda)>.pol.c-bl{bottom:25vh}
.pol.rain{z-index:900;top:-50vmin;padding:.8vmin .8vmin 3vmin;animation:rainFall var(--d) cubic-bezier(.3,.1,.6,1) forwards}
.pol.rain .cap,.pol.rain .tape{display:none}
@keyframes rainFall{from{transform:translateY(0) rotate(var(--r0))}to{transform:translateY(calc(100vh + 100vmin)) rotate(var(--r1))}}
.mz{display:flex;flex-direction:column;gap:10px;min-height:0}
.mz .mt{display:flex;justify-content:space-between;align-items:baseline;gap:10px;font-weight:800;font-size:clamp(14px,1.2vw,19px);line-height:1.1;color:var(--gold);white-space:nowrap}
.mz .mt span:last-child{color:var(--text);opacity:.85;font-size:.88em}
.mz .mf{position:relative;flex:1;min-height:0;border-radius:16px;overflow:hidden;background:#0004;display:grid;place-items:center}
.mz .mb{position:absolute;inset:-30px;background-size:cover;background-position:center;filter:blur(26px) brightness(.5) saturate(1.2)}
.mz .mp{position:relative;border-radius:10px;overflow:hidden;box-shadow:0 10px 34px #0009;cursor:zoom-in}
.mz .mp img{display:block;width:100%;height:100%;object-fit:contain}
.mz .mg{position:absolute;inset:0;display:grid}
.mz .mg i{display:grid;place-items:center;font-style:normal;font-weight:800;font-size:clamp(22px,2.6vw,42px);color:#ffffff3d;background:linear-gradient(135deg,color-mix(in srgb,var(--panel2) 62%,#a98cff),var(--panel2));box-shadow:inset 0 0 0 1.5px #ffffff24;backface-visibility:hidden;transition:transform .7s cubic-bezier(.5,0,.3,1),opacity .7s}
.mz .mg i.va{transform:perspective(500px) rotateY(100deg) scale(.8);opacity:0}
.mz .mp.lista{box-shadow:0 0 0 4px var(--gold),0 10px 40px #000a}
.mz.movil .mf{flex:none}
#fgran{position:fixed;inset:0;z-index:2500;display:grid;place-items:center;background:#08031ad9;opacity:0;transition:opacity .4s;cursor:pointer}
#fgran.on{opacity:1}
#fgran figure{margin:0;padding:min(1.6vmin,14px);padding-bottom:0;background:#fff;border-radius:8px;box-shadow:0 30px 90px #000,0 0 120px #ffd23f55;transform:scale(.3) rotate(-9deg);transition:transform .75s cubic-bezier(.2,1.25,.35,1)}
#fgran.on figure{transform:rotate(-1.2deg)}
#fgran img{display:block;max-width:88vw;max-height:80vh;border-radius:3px}
#fgran figcaption{font:600 clamp(20px,3.4vmin,36px)/1.2 "Bradley Hand","Segoe Script","Comic Sans MS",cursive;color:#2b2b2b;text-align:center;padding:1.4vmin}
@media(prefers-reduced-motion:reduce){.mz .mg i,#fgran figure{transition:opacity .3s}}`;
  let css = false;
  function estilos() { if (css) return; css = true; const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); }

  /* ---------- polaroids ---------- */
  // El marco se adapta a la foto (nunca al revés): entera sea horizontal, vertical o panorámica, con una superficie parecida para todas. lado = ancho en vmin de una foto 4:5
  function marcoDe(d, w, h, lado) {
    if (!w || !h) return; const ar = w / h, m = lado / 27.4; let an = Math.sqrt(1080 * ar) * m; an = Math.min(an, 48 * m, 38 * m * ar);
    d.style.setProperty("--ar", `${w}/${h}`); d.style.setProperty("--an", (an + (lado < 27 ? 1.6 : 2.6)).toFixed(1) + "vmin");
  }
  function mkPol(f, cap, cls, lado) {
    const d = document.createElement("div"); d.className = "pol " + cls;
    d.innerHTML = '<i class="tape"></i><img alt=""><span class="cap"></span>';
    const img = d.querySelector("img"); const mide = (w, h) => marcoDe(d, w, h, lado || 27.4); mide(f.w, f.h); img.onload = () => mide(img.naturalWidth, img.naturalHeight); img.src = f.u;
    d.querySelector(".cap").textContent = cap || "";
    document.body.appendChild(d); return d;
  }
  // Las polaroids tienen prioridad: las caras redondas de la animación se apartan del lado que ocupan.
  const lados = { l: 0, r: 0 };
  function ocupa(s, d) { lados[s] = Math.max(0, lados[s] + d); if (window.fxRoom) window.fxRoom(lados); }
  window.fxLados = lados;
  // Abajo a la derecha sale la cara de quien habla (#hablaBox) y arriba a la izquierda la de quien narra: ahí no se ponen.
  // Una polaroid que entra volando desde una esquina, se queda `ms` y se va.
  function pop(o) {
    o = o || {}; const f = o.foto || next(); if (!f) return null; estilos();
    const corner = o.corner || pick(["bl", "tr"]);
    const d = mkPol(f, o.caption !== undefined ? o.caption : pick(CAP[o.acc] || CAP.ar), "c-" + corner + " in");
    const ms = o.ms || 5000, side = corner[1];                 // l | r: lado de la pantalla que ocupa
    if (window.fotosHook) window.fotosHook({ k: "pop", u: f.u, fx: f.fx, fy: f.fy, corner, ms, cap: d.querySelector(".cap").textContent });
    ocupa(side, 1);
    setTimeout(() => { d.classList.remove("in"); d.classList.add("out"); ocupa(side, -1); setTimeout(() => d.remove(), 600); }, ms);
    return d;
  }
  // Varias polaroids a la vez (hitos de la partida).
  function collage(n, ms, acc) {
    const cs = ["bl", "tr", "tl"];
    for (let i = 0; i < Math.min(n || 3, 3); i++) setTimeout(() => pop({ corner: cs[i], ms: (ms || 5000) - i * 250, acc }), i * 280);
  }
  // Lluvia de fotos por toda la pantalla (línea / bingo).
  function rain(n, ms, list) {
    if (!fotos.length && !list) return; estilos(); n = n || 16; ms = ms || 7000;
    if (!list) { list = []; for (let i = 0; i < n; i++) { const f = next(); if (f) list.push(f); } if (window.fotosHook) window.fotosHook({ k: "rain", list: list.map(f => ({ u: f.u, fx: f.fx, fy: f.fy })), ms }); }
    n = list.length;
    for (let i = 0; i < n; i++) setTimeout(() => {
      const f = list[i]; if (!f) return;
      const d = mkPol(f, "", "rain", rnd(14, 22)), dur = rnd(3.8, 6.5);
      d.style.setProperty("--d", dur.toFixed(2) + "s");
      d.style.setProperty("--r0", rnd(-25, 25).toFixed(0) + "deg"); d.style.setProperty("--r1", rnd(-60, 60).toFixed(0) + "deg");
      d.style.left = rnd(2, 84).toFixed(0) + "%";
      setTimeout(() => d.remove(), dur * 1000 + 200);
    }, (i / n) * (ms * 0.55));
  }

  /* ---------- foto-puzzle en su columna: cada bola destapa una pieza; al completarse, la bola siguiente ya empieza otra ---------- */
  const PIEZAS = 12, PNS = !!(window.PANAS && PANAS.on), POR = PNS ? 2 : 1, CICLO = PIEZAS / POR, ENT = Math.floor(NB / CICLO), RESTO = NB - ENT * CICLO, TOTAL = ENT + (RESTO ? 1 : 0);      // Nochevieja: 1 pieza por bola, 7 fotos; Panas: 2 por bola, 14 fotos
  // A la bola c: qué foto toca (i) y cuántas piezas lleva (k). La última de Nochevieja solo tiene 6 bolas: va a 2 piezas por bola para acabar entera
  const vaPor = c => { if (!c) return { i: 0, k: 0 }; const i = Math.floor((c - 1) / CICLO), b = (c - 1) % CICLO + 1; return { i, k: Math.min(PIEZAS, i < ENT ? b * POR : Math.ceil(b * PIEZAS / RESTO)) }; };
  let mz = null, lista = [], destapada = false;
  const corta = f => f ? { u: f.u, fx: f.fx, fy: f.fy } : null;
  // orden en que se destapan: al azar pero fijo para cada foto, dejando la cara principal para el final
  function orden(f, cols, filas) {
    let s = 7; for (const ch of base(f.u)) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
    const o = [...Array(PIEZAS).keys()]; for (let i = PIEZAS - 1; i > 0; i--) { s = (s * 1103515245 + 12345) >>> 0; const j = (s >>> 8) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; }
    const cara = Math.min(filas - 1, Math.floor((f.fy || .4) * filas)) * cols + Math.min(cols - 1, Math.floor((f.fx || .5) * cols));
    o.splice(o.indexOf(cara), 1); o.splice(PIEZAS - 2, 0, cara); return o;
  }
  function mzMide() {
    if (!mz || !mz.iw) return; const F = mz.f, W = F.clientWidth; if (!W) return;
    let H = F.clientHeight; if (mz.movil) { H = Math.min(W * mz.ih / mz.iw, innerHeight * .55); F.style.height = H + "px"; }
    const w = mz.iw, k = Math.min(W / w, H / mz.ih);   // siempre entera, sea horizontal o vertical
    mz.p.style.width = Math.round(w * k) + "px"; mz.p.style.height = Math.round(mz.ih * k) + "px";
  }
  // Pinta el estado {u, fx, fy, k: piezas destapadas, num, de} en el elemento el. Lo usan la pantalla grande y los móviles.
  function marcoPinta(el, st, movil) {
    if (!el) return; estilos();
    if (!st) { if (mz) { mz.ro.disconnect(); mz = null; } el.innerHTML = ""; el.hidden = true; return; }
    el.hidden = false;
    if (!mz || mz.el !== el) {
      if (mz) mz.ro.disconnect();
      el.classList.add("mz"); el.classList.toggle("movil", !!movil);
      el.innerHTML = '<div class="mt"><span></span><span></span></div><div class="mf"><div class="mb"></div><div class="mp"><img alt="Foto que se va destapando"><div class="mg"></div></div></div>';
      mz = { el, movil, f: el.querySelector(".mf"), b: el.querySelector(".mb"), p: el.querySelector(".mp"), im: el.querySelector("img"), g: el.querySelector(".mg"), u: "" };
      mz.ro = new ResizeObserver(mzMide); mz.ro.observe(mz.f); mz.p.onclick = () => { if (mz && mz.lista) grande(mz.st, 8000); };
    }
    const m = mz, llena = st.k >= PIEZAS || !!st.todo; m.st = st; m.lista = llena;
    const tx = el.querySelectorAll(".mt span"); tx[0].textContent = `📸 Foto ${st.num} de ${st.de}`; const q = PIEZAS - st.k;
    tx[1].textContent = llena ? "¡Completa!" : q === 1 ? "Falta 1 pieza" : `Faltan ${q} piezas`;
    const tapas = () => { [...m.g.children].forEach((t, i) => t.classList.toggle("va", llena || m.o.indexOf(i) < st.k)); m.p.classList.toggle("lista", llena); };
    if (m.u !== st.u) {
      m.u = st.u; m.iw = 0; m.p.style.visibility = "hidden"; m.b.style.backgroundImage = "none";
      m.im.onload = () => { if (mz !== m) return; m.iw = m.im.naturalWidth; m.ih = m.im.naturalHeight;
        const ap = m.iw > m.ih, c = ap ? 4 : 3, f = ap ? 3 : 4; m.o = orden(st, c, f);
        m.g.style.gridTemplate = `repeat(${f},1fr)/repeat(${c},1fr)`; m.g.innerHTML = "<i>?</i>".repeat(PIEZAS);
        m.b.style.backgroundImage = `url("${m.im.currentSrc}")`; mzMide(); m.p.style.visibility = ""; m.pinta(); };
      m.im.src = st.u;
    }
    m.pinta = tapas; if (m.iw) tapas();
  }
  // Partida: lista de fotos ya elegidas; la que toca en cada bola la dice vaPor
  function marcoNueva(L) { lista = (L || []).map(u => fotos.find(x => x.u === u)).filter(Boolean); destapada = false; }
  function marcoEstado(c) {
    if (!fotos.length) return null;
    const { i, k } = vaPor(c); while (lista.length <= i) lista.push(next());
    return { ...corta(lista[i]), k, num: i + 1, de: TOTAL, todo: destapada };
  }
  function marcoCambia(c) { const { i } = vaPor(c); lista[i] = next(); }
  function marcoDestapa(v) { destapada = v; }
  const marcoLista = () => lista.map(f => f.u);
  const marcoRecien = c => c > 0 && vaPor(c).k === PIEZAS;
  // La foto entera a pantalla grande unos segundos (un toque la cierra). Se resuelve al cerrarse.
  let cierraG = null;
  function grande(f, ms) {
    if (cierraG) cierraG(); estilos();
    return new Promise(res => {
      const d = document.createElement("div"); d.id = "fgran"; d.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure>'; d.querySelector("figcaption").textContent = pick(CAP[window.ESTILO_CAP] || CAP.an.concat(CAP.ar));
      let fuera = false, tm = 0; const fin = () => { if (fuera) return; fuera = true; clearTimeout(tm); cierraG = null; d.classList.remove("on"); setTimeout(() => d.remove(), 420); res(); };
      cierraG = fin; d.onclick = fin; tm = setTimeout(fin, 9000);
      const im = d.querySelector("img"); im.onerror = fin; im.onload = () => { if (fuera) return; clearTimeout(tm); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add("on"))); tm = setTimeout(fin, ms || 5000); };
      document.body.appendChild(d); im.src = f.u;
    });
  }
  // Tira de película: n fotos enteras que cruzan la pantalla seguidas. Se resuelve al terminar (un toque la quita).
  let cierraT = null;
  async function tira(n, ms) {
    if (cierraT) cierraT(); if (!fotos.length) return; const L = []; for (let i = 0; i < Math.min(n || 8, fotos.length); i++) L.push(next());
    const d = document.createElement("div"); d.id = "ftira"; let fuera = false, ok; const P = new Promise(r => ok = r), fin = () => { if (fuera) return; fuera = true; cierraT = null; d.classList.remove("on"); setTimeout(() => d.remove(), 400); ok(); };
    cierraT = fin; d.onclick = fin;
    d.innerHTML = `<style>#ftira{position:fixed;inset:0;z-index:2400;background:#08031ac7;opacity:0;transition:opacity .35s;cursor:pointer;overflow:hidden;display:flex;align-items:center}#ftira.on{opacity:1}#ftira .t{display:flex;gap:1.6vmin;padding:7vmin 3vmin;background:repeating-linear-gradient(90deg,#0000 0 2vmin,#fff 2vmin 5vmin,#0000 5vmin 7vmin) 0 2vmin/auto 3vmin repeat-x,repeating-linear-gradient(90deg,#0000 0 2vmin,#fff 2vmin 5vmin,#0000 5vmin 7vmin) 0 calc(100% - 2vmin)/auto 3vmin repeat-x,#15121c;box-shadow:0 2vmin 8vmin #000;rotate:-2deg;width:max-content;will-change:transform;transform:translateX(100vw)}#ftira img{height:56vh;width:auto;display:block;border-radius:.8vmin}</style><div class="t"></div>`;
    const t = d.querySelector(".t"); await Promise.race([Promise.all(L.map(f => new Promise(r => { const im = new Image(); im.alt = ""; im.onload = () => im.decode().then(() => r(1), () => r(1)); im.onerror = () => { im.remove(); r(0); }; t.appendChild(im); im.src = f.u; }))), new Promise(r => setTimeout(r, 5000))]);
    if (fuera) return P; t.querySelectorAll("img").forEach(i => { if (!i.naturalWidth) i.remove(); }); if (!t.children.length) { fin(); return P; }
    document.body.appendChild(d); const w = t.offsetWidth; d.classList.add("on"); const a = t.animate([{ transform: "translateX(100vw)" }, { transform: `translateX(${-w - 40}px)` }], { duration: ms || 11000, easing: "linear", fill: "forwards" }); a.onfinish = fin; setTimeout(fin, (ms || 11000) + 1500);
    return P;
  }
  function tiraCierra() { if (cierraT) cierraT(); }
  function grandeCierra() { tiraCierra(); if (cierraG) cierraG(); }

  window.Fotos = { init, count, groups, next, add, pop, collage, rain, marcoPinta, marcoNueva, marcoEstado, marcoCambia, marcoDestapa, marcoLista, marcoRecien, grande, grandeCierra, tira, tiraCierra };
  init();
})();
