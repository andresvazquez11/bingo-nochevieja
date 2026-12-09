"use strict";
/* Fotos del bingo: foto-puzzle en el tablero, polaroids entre bolas, lluvia de fotos al cantar línea/bingo y collages en los hitos.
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
.pol{position:fixed;z-index:1100;width:30vmin;background:#fff;padding:1.3vmin 1.3vmin 0;box-shadow:0 1.2vmin 4vmin #000a;border-radius:.6vmin;pointer-events:none;
  --r:-6deg;transform:rotate(var(--r))}
.pol img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;background:#ddd}
.pol .cap{display:block;font-family:"Bradley Hand","Segoe Script","Comic Sans MS",cursive;font-size:2.9vmin;color:#2b2b2b;padding:1vmin .4vmin 1.3vmin;text-align:center;line-height:1.15;min-height:2.6em}
.pol .tape{position:absolute;top:-1.6vmin;left:50%;width:11vmin;height:3.2vmin;transform:translateX(-50%) rotate(-3deg);background:rgba(255,236,150,.8);box-shadow:0 .2vmin .6vmin #0004}
.pol.c-bl{left:3vmin;bottom:3vmin;--r:-7deg;--tx:-140%;--ty:80%} .pol.c-br{right:3vmin;bottom:3vmin;--r:6deg;--tx:140%;--ty:80%}
.pol.c-tl{left:3vmin;top:3vmin;--r:5deg;--tx:-140%;--ty:-80%} .pol.c-tr{right:3vmin;top:3vmin;--r:-5deg;--tx:140%;--ty:-80%}
.pol.in{animation:polIn .8s cubic-bezier(.2,1.35,.4,1) both} .pol.out{animation:polOut .55s ease-in forwards}
@keyframes polIn{from{transform:translate(var(--tx),var(--ty)) rotate(calc(var(--r)*5)) scale(.5);opacity:0}to{transform:translate(0,0) rotate(var(--r)) scale(1);opacity:1}}
@keyframes polOut{to{transform:translate(var(--tx),var(--ty)) rotate(calc(var(--r)*4)) scale(.6);opacity:0}}
.pol.rain{z-index:900;top:-40vmin;width:var(--w);padding:.8vmin .8vmin 3vmin;animation:rainFall var(--d) cubic-bezier(.3,.1,.6,1) forwards}
.pol.rain .cap,.pol.rain .tape{display:none}
@keyframes rainFall{from{transform:translateY(0) rotate(var(--r0))}to{transform:translateY(160vh) rotate(var(--r1))}}
.board.puzzle{gap:3px}
.board.puzzle .cell{border-radius:4px}
.board.puzzle .cell.on,.board.puzzle.reveal .cell{background-color:transparent;background-image:var(--pz);background-size:var(--bs);background-position:var(--bp);background-repeat:no-repeat;
  color:#fff;text-shadow:0 0 3px #000,0 0 6px #000;box-shadow:none;align-items:flex-start;justify-content:flex-start;padding:1px 4px;font-size:clamp(9px,1.2vw,15px)}
.board.puzzle .cell.on.flip{animation:cellFlip .7s ease-out}
@keyframes cellFlip{0%{transform:rotateY(90deg) scale(.6);filter:brightness(2.2)}60%{transform:rotateY(-12deg) scale(1.12)}100%{transform:none;filter:none}}
.board.puzzle .cell.now{outline:3px solid #fff}`;
  let css = false;
  function estilos() { if (css) return; css = true; const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); }

  /* ---------- polaroids ---------- */
  function mkPol(f, cap, cls) {
    const d = document.createElement("div"); d.className = "pol " + cls;
    d.innerHTML = '<i class="tape"></i><img alt=""><span class="cap"></span>';
    const img = d.querySelector("img"); img.src = f.u; img.style.objectPosition = `${(f.fx * 100).toFixed(0)}% ${(f.fy * 100).toFixed(0)}%`;
    d.querySelector(".cap").textContent = cap || "";
    document.body.appendChild(d); return d;
  }
  // Las polaroids tienen prioridad: las caras redondas de la animación se apartan del lado que ocupan.
  const lados = { l: 0, r: 0 };
  function ocupa(s, d) { lados[s] = Math.max(0, lados[s] + d); if (window.fxRoom) window.fxRoom(lados); }
  window.fxLados = lados;
  // Una polaroid que entra volando desde una esquina, se queda `ms` y se va.
  function pop(o) {
    o = o || {}; const f = o.foto || next(); if (!f) return null; estilos();
    const corner = o.corner || pick(["bl", "br", "tl", "tr"]);
    const d = mkPol(f, o.caption !== undefined ? o.caption : pick(CAP[o.acc] || CAP.ar), "c-" + corner + " in");
    const ms = o.ms || 5000, side = corner[1];                 // l | r: lado de la pantalla que ocupa
    if (window.fotosHook) window.fotosHook({ k: "pop", u: f.u, fx: f.fx, fy: f.fy, corner, ms, cap: d.querySelector(".cap").textContent });
    ocupa(side, 1);
    setTimeout(() => { d.classList.remove("in"); d.classList.add("out"); ocupa(side, -1); setTimeout(() => d.remove(), 600); }, ms);
    return d;
  }
  // Varias polaroids a la vez (hitos de la partida).
  function collage(n, ms, acc) {
    const cs = ["bl", "br", "tl", "tr"].sort(() => Math.random() - 0.5);
    for (let i = 0; i < Math.min(n || 3, 4); i++) setTimeout(() => pop({ corner: cs[i], ms: (ms || 5000) - i * 250, acc }), i * 280);
  }
  // Lluvia de fotos por toda la pantalla (línea / bingo).
  function rain(n, ms, list) {
    if (!fotos.length && !list) return; estilos(); n = n || 16; ms = ms || 7000;
    if (!list) { list = []; for (let i = 0; i < n; i++) { const f = next(); if (f) list.push(f); } if (window.fotosHook) window.fotosHook({ k: "rain", list: list.map(f => ({ u: f.u, fx: f.fx, fy: f.fy })), ms }); }
    n = list.length;
    for (let i = 0; i < n; i++) setTimeout(() => {
      const f = list[i]; if (!f) return;
      const d = mkPol(f, "", "rain"), dur = rnd(3.8, 6.5);
      d.style.setProperty("--w", rnd(15, 24).toFixed(1) + "vmin"); d.style.setProperty("--d", dur.toFixed(2) + "s");
      d.style.setProperty("--r0", rnd(-25, 25).toFixed(0) + "deg"); d.style.setProperty("--r1", rnd(-60, 60).toFixed(0) + "deg");
      d.style.left = rnd(2, 84).toFixed(0) + "%";
      setTimeout(() => d.remove(), dur * 1000 + 200);
    }, (i / n) * (ms * 0.55));
  }

  /* ---------- foto-puzzle en el tablero (sin canvas: vale también abriendo el archivo directamente) ---------- */
  function layout() {
    if (!pz || !pz.iw) return;
    const b = pz.board, B = b.clientWidth, Hh = b.clientHeight; if (!B || !Hh) return;
    const k = Math.max(B / pz.iw, Hh / pz.ih), dw = pz.iw * k, dh = pz.ih * k;
    const ox = clamp(pz.foto.fx * dw - B / 2, 0, dw - B), oy = clamp(pz.foto.fy * dh - Hh * 0.42, 0, dh - Hh);
    b.querySelectorAll(".cell").forEach(c => {
      c.style.setProperty("--bs", `${dw}px ${dh}px`);
      c.style.setProperty("--bp", `${-(c.offsetLeft - b.offsetLeft + ox)}px ${-(c.offsetTop - b.offsetTop + oy)}px`);
    });
  }
  function puzzleStart(board, foto) {
    foto = foto || next(); if (!foto || !board) return null; estilos();
    pz = { foto, board };
    board.classList.add("puzzle"); board.classList.remove("reveal"); board.style.setProperty("--pz", `url("${foto.u}")`);
    const im = new Image(); im.onload = () => { if (pz && pz.foto === foto) { pz.iw = im.naturalWidth; pz.ih = im.naturalHeight; layout(); } }; im.src = foto.u;
    return foto;
  }
  function puzzleClear() { if (pz) { pz.board.classList.remove("puzzle", "reveal"); pz = null; } }
  function puzzleReveal(ms) { if (!pz) return; if (window.fotosHook) window.fotosHook({ k: "reveal", ms }); pz.board.classList.add("reveal"); setTimeout(() => { if (pz) pz.board.classList.remove("reveal"); }, ms || 9000); }
  function puzzleFoto() { return pz ? pz.foto : null; }
  function puzzleRestore(board, u) { const f = fotos.find(x => x.u === u); return f ? puzzleStart(board, f) : null; }
  addEventListener("resize", layout);

  window.Fotos = { init, count, groups, next, add, pop, collage, rain, puzzleStart, puzzleClear, puzzleReveal, puzzleFoto, puzzleRestore, layout };
  init();
})();
