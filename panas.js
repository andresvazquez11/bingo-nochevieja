/* Dos bingos en la misma página: «Nochevieja» y «Padres Panas».
   - Cada uno guarda aparte su partida, sus jugadores y sus ajustes: al cambiar, lo del otro se aparta entero («guardado.<bingo>») y vuelve igual.
   - Lo de los Panas (guion, voces nuevas, fotos) NO está aquí. En el Mac sale de panas-guion.js y panas-audios.js; en la web, de panas/*.bin, cifrado:
     sin la clave no se puede leer (AES-GCM, la clave sale de la contraseña con PBKDF2). Lo prepara cifrar-panas.mjs.
   - Las frases nuevas usan de nombre de audio pn_<huella de quién+texto>: si cambia el texto, cambia el audio. Las que aún no están grabadas salen escritas, sin voz robótica. */
"use strict";
(function (raiz) {
  const huella = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (b >>> 0).toString(16).padStart(8, "0") + (a >>> 0).toString(16).padStart(8, "0"); };
  const trozos = s => s.split("|").map(l => ({ q: l.slice(0, 2), t: l.slice(3) }));

  // Cómo canta un número cada uno: una forma fija o varias (una lista), repartidas por número para que no diga siempre lo mismo
  const canto = (C, q, n) => { const t = C[q] || ""; return Array.isArray(t) ? t[(n * 7 + Math.floor(n / 10)) % t.length] : t; };
  // Mezcla el guion de los Panas con el de siempre. D = datos.js, R = relato-guion.js (se modifican). Devuelve las frases nuevas y cómo encontrar cada audio.
  function construye(PN, D, R, sin = new Set()) {      // sin = los que aún no tienen voz: no cantan números ni hacen comentarios sueltos
    const con = s => trozos(s).every(l => !sin.has(l.q)), limpia = O => Object.fromEntries(Object.entries(O).map(([k, L]) => [k, L.filter(con)]));
    const V = new Set(PN.ROSTER.map(r => r[0])), veto = new RegExp(PN.FUERA.texto, "i"), vale = s => trozos(s).every(l => V.has(l.q) && !veto.test(l.t));
    const viejas = new Map(), nuevas = new Map();
    R.catalogoRelato(D.MARILO.nombresAudio).forEach(x => viejas.set(x.acc + "|" + x.text, x.key));
    const mete = s => trozos(s).forEach(l => { const k = l.q + "|" + l.t; if (!viejas.has(k)) nuevas.set(k, "pn_" + huella(k)); });
    const pon = (L, N) => { L.length = 0; L.push(...N); N.forEach(mete); };
    const cambia = (O, N) => { Object.keys(O).forEach(k => delete O[k]); Object.assign(O, N); };
    const T = {}; for (const [id, t] of Object.entries(PN.TRAMAS)) { T["pn" + id] = sin.size ? { ...t, pasa: Object.fromEntries(Object.entries(t.pasa).filter(x => con(x[1]))), meme: t.meme.filter(con) } : t; [t.inicio, ...t.caps, t.linea, t.resumen, t.final, ...Object.values(t.pasa), ...t.meme].forEach(mete); } cambia(R.RL_TRAMAS, T);
    const pel = {}; for (const [id, L] of Object.entries(R.RL_PELIS)) { if (PN.FUERA.pelis.includes(id)) continue; const [c, r] = (PN.PELIS[id] || []).map(s => con(s) ? s : ""), u = L[L.length - 1];
      pel[id] = [...L.slice(0, -1).filter(vale), ...(c ? [c] : []), ...(r ? [r] : vale(u) ? [u] : [])]; pel[id].forEach(mete); if (!pel[id].length) delete pel[id]; } cambia(R.RL_PELIS, pel);
    const junta = (O, N) => { const X = {}; for (const k of new Set([...Object.keys(O), ...Object.keys(N)])) { const L = [...(O[k] || []).filter(vale), ...(N[k] || [])]; if (L.length) X[k] = L; L.forEach(mete); } cambia(O, X); };
    junta(R.RL_BOLAS, limpia(PN.BOLAS)); junta(R.RL_MEMES, limpia(PN.MEMES));
    pon(R.RL_CHISTES, [...R.RL_CHISTES.filter(vale), ...[...PN.CHISTES, ...Object.values(PN.MOTES)].filter(con)]);
    pon(R.RL_SUELTAS, [...R.RL_SUELTAS.filter(vale), ...Object.entries(PN.LINEAS).flatMap(([q, L]) => sin.has(q) ? [] : L.map(t => q + ":" + t)), ...(PN.RECORTES || [])]);
    [...(PN.SONIDOS || []), ...(PN.PASEOS || []), ...(PN.CANTES || [])].forEach(x => x.f.forEach(s => s.split("|").filter(l => l[3] !== "@").forEach(mete)));      // «ma:@clave@texto» = un audio suyo de verdad, que ya existe
    // La obra: historias por actos, narradores, presentación, remate y el vídeo de una familia («ma#robado» = un audio suyo de verdad)
    for (const a of PN.OBRA || []) for (const e of a.e) e[1].split("|").filter(l => l[2] === ":" && l[3] !== "@").forEach(mete); for (const N of Object.values(PN.NARRA || {})) [N.ini, ...N.g, N.fin].filter(Boolean).forEach(mete);
    [...(PN.INTRO || []).map(x => x[1]), ...((PN.FIESTA || {}).otra || []), ...Object.values((PN.HISTORIA || {}).F || {}).map(f => f.join(":")), ...(PN.REPASO || [])].forEach(mete);
    if (D.words) for (const q in PN.CANTA || {}) for (let n = 1; n <= 90; n++) mete(q + ":" + canto(PN.CANTA, q, n).replace("{w}", D.words(n)));
    const par = s => { mete(s); const l = trozos(s)[0]; return [l.q, l.t]; };
    for (const [g, L] of Object.entries(PN.FIJAS)) D.MIXP[g].push(...L.filter(con).map(par));
    for (const [c, s] of Object.entries(PN.HITOS)) D.MIXP.milestone[c] = par(s);
    for (const x of Object.values(D.MEMEX)) x.f.forEach(f => { if (veto.test(f[1])) f[0] = "pe"; });      // «pe» no juega aquí: esa frase no sale
    for (const [c, s] of Object.entries(PN.MEMEX)) if (con(s)) D.MEMEX[c].f.push(par(s));
    for (const [q, n, slug, g] of PN.ROSTER) { R.RL_QUIEN[q] = slug; if (!D.MARILO.nombresAudio[slug]) { D.MARILO.nombresAudio[slug] = n;
      if (!D.GENERO.f.includes(slug) && !D.GENERO.m.includes(slug)) D.GENERO[/f/.test(g || "") ? "f" : "m"].push(slug);
      D.MARILO.nombres.forEach(t => mete("ma:" + t.replace("{n}", n))); R.RL_NOMBRES.filter(x => V.has(x[0])).forEach(([v, t]) => mete(v + ":" + t.replace("{n}", n))); } }
    return { V, veto, viejas, nuevas, clave: (q, t, k) => nuevas.get(q + "|" + t) || viejas.get(q + "|" + t) || k };
  }
  if (typeof module !== "undefined") { module.exports = { construye, huella, canto }; return; }

  /* ---------- a partir de aquí, solo en el navegador ---------- */
  const LS = localStorage, lee = k => { try { return JSON.parse(LS.getItem(k)); } catch (e) { return null; } };
  const NOMBRE = { nochevieja: "Nochevieja", panas: "Padres Panas" };
  let modo = LS.getItem("modo.bingo") === "panas" ? "panas" : "nochevieja", audios = new Set(raiz.PANAS_AUDIOS || []), paq = null, X = null, sinVoz = new Set();
  const b64 = { a: u => btoa(String.fromCharCode(...new Uint8Array(u))), de: s => Uint8Array.from(atob(s), c => c.charCodeAt(0)) };

  // En la web: lo descifrado se queda en este navegador para arrancar sin esperar
  if (!raiz.PN) { paq = lee("panas.paquete"); if (paq) try { (0, eval)(paq.guion); audios = new Set(paq.audios); } catch (e) { paq = null; } }
  if (modo === "panas" && !raiz.PN) modo = "falta";                    // está elegido, pero aquí no hay clave: se pide más abajo

  // Aparta todo lo del bingo actual y trae lo del otro. Si algo falla (sin sitio), no se toca nada.
  const COMUN = ["bingo.tele"], NO_COPIAR = ["called", "relato", "reparto", "plan", "fotosUsadas", "cineCola", "cineHist", "players", "grupos", "grupoAct", "marcador", "mmFrase", "liveId", "fxCola", "publiOrden", "nombresGen", "favSel", "favTxt", "obra", "obraVista", "remate", "introVista", "homenajeVisto", "homenajePartida", "tomasVisto"].map(k => "bingo." + k);
  const propias = () => Object.keys(LS).filter(k => k.startsWith("bingo.") && !COMUN.includes(k));
  function cambia(a) {
    const de = LS.getItem("modo.bingo") === "panas" ? "panas" : "nochevieja"; if (a === de) return location.reload();
    const foto = {}; propias().forEach(k => foto[k] = LS.getItem(k)); let otra = lee("guardado." + a);
    if (!otra) { otra = {}; if (a === "panas") { for (const k in foto) if (!NO_COPIAR.includes(k)) otra[k] = foto[k];          // la primera vez, con los mismos ajustes de sonido, ritmo…
      Object.assign(otra, { "bingo.acc": '"mix"', "bingo.persModo": '"eleccion"', "bingo.marilo": "true", "bingo.invOn": "true", "bingo.relOn": "true", "bingo.bromasOn": "true", "bingo.players": JSON.stringify(raiz.PN.ROSTER.map(r => r[1]).join(", ")) }); } }
    const J = JSON.stringify(foto);
    try { LS.setItem("guardado." + de, J); if (LS.getItem("guardado." + de) !== J) throw 0; } catch (e) { alert("No hay sitio en el navegador para guardar el otro bingo. No he cambiado nada."); return; }
    try { propias().forEach(k => LS.removeItem(k)); for (const k in otra) LS.setItem(k, otra[k]); LS.setItem("modo.bingo", a); LS.removeItem("guardado." + a); }
    catch (e) { propias().forEach(k => LS.removeItem(k)); for (const k in foto) LS.setItem(k, foto[k]); LS.setItem("modo.bingo", de); alert("No se ha podido cambiar de bingo. Todo sigue como estaba."); return; }
    Storage.prototype.setItem = () => { };                              // nada de lo que quede en marcha escribe ya en el bingo nuevo
    location.reload();
  }

  const on = modo === "panas";

  /* ---- cifrado (web) ---- */
  let llave = null; const sal = async () => (await fetch("panas/sal.json?t=" + Date.now(), { cache: "no-store" })).json();
  const abre = async (k, buf) => { const u = new Uint8Array(buf); return crypto.subtle.decrypt({ name: "AES-GCM", iv: u.slice(0, 12) }, k, u.slice(12)); };
  const llaveDe = async (clave, s) => { const m = await crypto.subtle.importKey("raw", new TextEncoder().encode(clave.normalize("NFC").trim().toLowerCase().replace(/\s+/g, " ")), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", salt: b64.de(s.sal), iterations: s.vueltas, hash: "SHA-256" }, m, { name: "AES-GCM", length: 256 }, true, ["decrypt"]); };
  const guardada = async () => llave || (LS.getItem("panas.k") ? llave = await crypto.subtle.importKey("raw", b64.de(LS.getItem("panas.k")), "AES-GCM", true, ["decrypt"]) : null);
  async function trae(k, s) { const r = await fetch("panas/paquete.bin?v=" + s.v); if (!r.ok) throw new Error("red"); const t = new TextDecoder().decode(await abre(k, await r.arrayBuffer())); const p = JSON.parse(t); p.v = s.v; LS.setItem("panas.paquete", JSON.stringify(p)); return p; }
  async function entra(clave) {      // «mal» = clave equivocada; «red» = no hay conexión o no está publicado
    let s, k; try { s = await sal(); } catch (e) { return "red"; }
    k = await llaveDe(clave, s); let p; try { p = await trae(k, s); } catch (e) { return e.message === "red" || e instanceof TypeError ? "red" : "mal"; }
    LS.setItem("panas.k", b64.a(await crypto.subtle.exportKey("raw", k))); llave = k; (0, eval)(p.guion); paq = p; return "ok";
  }
  const cache = new Map(), hechas = new Map();
  function archivo(ruta) {           // ruta → dirección que se puede poner en un <audio> o <img>
    if (!paq) return Promise.resolve(ruta); if (cache.has(ruta)) return cache.get(ruta);
    const P = (async () => { const f = paq.archivos[ruta], k = await guardada(); const r = await fetch("panas/" + f + ".bin"); if (!r.ok) throw new Error("red");
      return URL.createObjectURL(new Blob([await abre(k, await r.arrayBuffer())], { type: /mp3$/.test(ruta) ? "audio/mpeg" : /mp4$/.test(ruta) ? "video/mp4" : /webp$/.test(ruta) ? "image/webp" : "image/jpeg" })); })();
    cache.set(ruta, P); P.then(u => hechas.set(ruta, u)).catch(() => { }); P.catch(() => cache.delete(ruta)); return P;
  }

  /* ---- la foto de quien se nombra, encima de la cara del que habla ---- */
  let caja = null, cajaT = 0; const vez = {};
  async function menciona(t) {
    const c = on && (raiz.PN.CARTAS || []).map(c => [t.search(new RegExp(c.re)), c]).filter(x => x[0] >= 0).sort((a, b) => a[0] - b[0]).map(x => x[1])[0]; if (!c || (caja && caja.dataset.n === c.n)) return;
    const i = vez[c.n] = (vez[c.n] === undefined ? -1 : vez[c.n]) + 1; let u; try { u = await archivo(c.f[i % c.f.length]); } catch (e) { return; }
    if (caja) caja.remove(); clearTimeout(cajaT); const d = caja = document.createElement("div"); d.dataset.n = c.n; d.className = "pnCarta";
    d.innerHTML = `<style>.pnCarta{position:fixed;right:2.2vmin;bottom:27vmin;z-index:99989;width:24vmin;min-width:120px;background:#fff;color:#1c1030;padding:1vmin 1vmin 1.2vmin;border-radius:1.2vmin;box-shadow:0 1.4vmin 4vmin #000b;text-align:center;pointer-events:none;rotate:3deg;opacity:0;translate:0 3vmin;transition:opacity .3s,translate .35s cubic-bezier(.2,.8,.2,1)}.pnCarta.on{opacity:1;translate:none}.pnCarta img{width:100%;display:block;border-radius:.6vmin}.pnCarta b{display:block;font:800 max(3vmin,18px)/1.2 var(--f-display,system-ui);margin-top:.6vmin}.pnCarta span{display:block;font:600 max(1.9vmin,13px)/1.25 system-ui}@media(prefers-reduced-motion:reduce){.pnCarta{transition:opacity .3s;translate:none}}</style><img alt=""><b></b><span></span>`;
    const im = d.querySelector("img"); d.querySelector("b").textContent = c.n; d.querySelector("span").textContent = c.s[i % c.s.length]; im.onerror = () => { d.remove(); if (caja === d) caja = null; };
    im.onload = () => { document.body.appendChild(d); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add("on"))); cajaT = setTimeout(() => { d.classList.remove("on"); setTimeout(() => { d.remove(); if (caja === d) caja = null; }, 400); }, 5500); }; im.src = u;
  }

  /* ---- sonidos y personajes que cruzan la pantalla: cada uno, una vez por partida ---- */
  // Caras de un paseo, en orden. «*» = alguien que juegue y no salga ya, por turnos. Si falta quien da nombre al paseo, no hay paseo.
  async function elenco(Q) {
    const usa = new Set(Q.filter(q => q !== "*")), R = []; if ([...usa].some(q => !vOn(q))) return null;
    for (let q of Q) { if (q === "*") { q = Reparto.elige(raiz.PN.ROSTER.map(r => r[0]).filter(z => vOn(z) && !usa.has(z)), z => "paseo/" + z); usa.add(q); } const c = q && hablaCara(q); let u = c ? c.u : ""; if (/^fotos\/panas\//.test(u)) try { u = await archivo(u); } catch (e) { u = ""; } R.push(u); }
    return R;
  }
  /* ---- aquí hay muchas más fotos: más polaroids, más fotos-puzzle y una tira de cine dos veces por partida ---- */
  const TIRAS = [25, 60].map(x => Math.round(x * NB / 80)); let tHecha = 0, tUlt = 99;   // si toca en mitad de un acto, espera al entreacto
  async function tira(c) { if (c < tUlt) tHecha = TIRAS.filter(t => t < c - 9).at(-1) || 0; tUlt = c; const toca = TIRAS.filter(t => t <= c && t > tHecha).at(-1); if (toca) tHecha = toca; if (!on || !toca || !raiz.Fotos || !Fotos.tira) return false; await Promise.race([Fotos.tira(8, 11000), corteP]); Fotos.tiraCierra(); return true; }
  let cortes = 0; const corta = () => { cortes++; if (raiz.Paseos) raiz.Paseos.corta(); if (raiz.Cantes) raiz.Cantes.corta(); };      // pausa, línea o bingo: se quita lo que esté cruzando
  let sHechos = new Set(), sEn = null, sUlt = 99;
  // El que pide el guion de la partida: el que lleve más tiempo sin salir
  async function paseo() { const L = [...(raiz.PN.SONIDOS || []), ...(raiz.PN.PASEOS || [])]; for (let v = 0; v < 4; v++) { const x = Reparto.elige(L, z => "paseoid/" + z.id); if (!x) return false; if (await sonido(99, x.id)) { if (raiz.REVER) REVER.apunta(x.n, () => sonido(99, x.id)); return true; } } return false; }
  async function sonido(c, prueba, fija, ent) {
    const L = [...(raiz.PN.SONIDOS || []), ...(raiz.PN.PASEOS || [])]; if (!on || !L.length) return false;
    if (!prueba) { if (!sEn || c < sUlt) { sHechos = new Set(); sEn = L.map(x => x.b[0] + Math.floor(Math.random() * (x.b[1] - x.b[0] + 1))); } sUlt = c; }
    const i = prueba ? L.findIndex(x => x.id === prueba) : L.findIndex((x, i) => !sHechos.has(i) && c >= sEn[i] && (ent || c < sEn[i] + 9)); if (i < 0) return false; if (!prueba) sHechos.add(i);
    const x = L[i], F = x.f.filter(f => trozos(f).every(l => vOn(l.q))); if (!F.length) return false; const fr = fija || Reparto.elige(F, z => "sonido/" + z), f = trozos(fr); if (!prueba && raiz.REVER) REVER.apunta(x.n, () => sonido(99, x.id, fr));
    const nc = cortes; if (x.p && raiz.Paseos) { const C = (x.con || []).every(q => vOn(q)) && await elenco(x.q); if (!C) return false; let I = [], M = null, nl = -1, ya = false; const FX = {}; try { I = await Promise.all((x.img || []).map(archivo)); M = x.mus ? await archivo(x.mus) : null; for (const k in x.fx || {}) FX[k] = await archivo(x.fx[k]); } catch (e) { return false; }               // cruza la pantalla mientras hablan
      await Promise.race([Promise.all([raiz.Paseos.corre(x.p, C, { img: I, son: S.sfxOn, t: x.t, h: x.h, mus: M, pos: x.pos, au: x.au, linea: () => nl, fin: () => ya, fx: FX }), (async () => { await new Promise(r => setTimeout(r, x.d || 900)); for (const l of f) { if (cortes !== nc) return; nl++; if (nl === 1 && x.pa) await new Promise(r => setTimeout(r, x.pa)); if (cortes !== nc) return; await Promise.race([say(l.t, null, l.q), corteP]); } ya = true; })()]), corteP]); if (cortes === nc) raiz.Paseos.corta(); return true; }
    const d = document.createElement("div"); d.className = "pnSon"; d.setAttribute("aria-hidden", "true"); const car = hablaCara("te");
    d.innerHTML = `<style>.pnSon{position:fixed;inset:0;z-index:9200;pointer-events:none;overflow:hidden;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,#0a6f8fcc,#0b0618b0);opacity:0;transition:opacity .25s;font-family:var(--f-display,system-ui)}.pnSon.on{opacity:1}.pnSon .c{position:relative;width:38vmin;height:38vmin}.pnSon img,.pnSon .s{position:absolute;inset:0;width:100%;height:100%;border-radius:50%;object-fit:cover;border:1.2vmin solid #fff;box-sizing:border-box;box-shadow:0 2vmin 6vmin #000a}.pnSon .s{display:flex;align-items:center;justify-content:center;font-size:20vmin;background:#0a6f8f}.pnSon i{position:absolute;left:50%;top:50%;font:normal 13vmin/1 system-ui;margin:-6.5vmin;rotate:var(--g);translate:calc(cos(var(--a))*40vmin) calc(sin(var(--a))*36vmin);animation:pnT .5s cubic-bezier(.2,.9,.2,1.2) backwards}.pnSon b{position:absolute;bottom:9vh;font-size:clamp(28px,7vmin,84px);color:#ffd24a;text-shadow:0 .4vmin 0 #1c1030,0 1vmin 3vmin #000}@keyframes pnT{from{translate:0 0;scale:.2;opacity:0}}@keyframes pnV{50%{scale:1.07;rotate:3deg}}.pnSon .c{animation:pnV .32s ease-in-out 5}@media(prefers-reduced-motion:reduce){.pnSon i,.pnSon .c{animation:none}}</style><div class="c">${car ? '<img alt="">' : '<div class="s">🦚</div>'}</div><b></b>`;
    const im = d.querySelector("img"); if (im) im.src = car.u; d.querySelector("b").textContent = x.n; const ic = [...x.ic.matchAll(/\p{Extended_Pictographic}/gu)].map(m => m[0]), n = 9;
    for (let k = 0; k < n; k++) { const e = document.createElement("i"); e.textContent = ic[k % ic.length]; e.style.setProperty("--a", 180 + k * 180 / (n - 1) + "deg"); e.style.setProperty("--g", (k - (n - 1) / 2) * 11 + "deg"); e.style.animationDelay = k * .035 + "s"; d.querySelector(".c").after(e); }
    document.body.appendChild(d); void d.offsetWidth; d.classList.add("on"); const fuera = () => { d.classList.remove("on"); setTimeout(() => d.remove(), 300); }, tope = setTimeout(fuera, 6000);
    try { await Promise.race([say(f[0].t, null, f[0].q), corteP]); await new Promise(r => setTimeout(r, 350)); } finally { clearTimeout(tope); fuera(); }
    for (const l of f.slice(1)) { if (cortes !== nc) break; await Promise.race([say(l.t, null, l.q), corteP]); } return true;
  }

  /* ---- bolas que saca y canta uno del grupo (cantes.js): más o menos dos de cada tres; no se repite escena hasta que han salido todas ---- */
  let cProx = 1, cUlt = 99, cVoz = ""; const textoN = (q, n) => canto(raiz.PN.CANTA, q, n).replace("{w}", words(n)), grabado = (q, t) => audios.has(q + "/" + X.clave(q, t));
  function tocaCante(c) { if (!on || !raiz.Cantes || !raiz.PN.CANTES || matchMedia("(prefers-reduced-motion: reduce)").matches) return false; if (c < cUlt) cProx = 0; cUlt = c; if (c < cProx && raiz.fxCineLista && raiz.fxCineLista()) return false; cProx = c + 1 + (Math.random() < .45 ? 1 : 0); return true; }
  // empieza() = justo antes de decir el número; llega() = la bola cae en su casilla. Devuelve true, "corte" (la han parado) o false (no se ha podido)
  async function cante(n, id, empieza, llega, fija) {
    if (!on || !raiz.Cantes) return false; const L = (raiz.PN.CANTES || []).filter(x => (!id || x.id === id) && [x.c, ...x.q, ...(x.con || [])].every(q => q === "*" || vOn(q)) && grabado(x.c, textoN(x.c, n))); if (!L.length) return false;
    const O = L.filter(z => z.c !== cVoz), x = Reparto.elige(O.length ? O : L, z => "cante/" + z.id), fr = fija || Reparto.elige(x.f, z => "cante/" + z), f = trozos(fr), nc = cortes; cVoz = x.c; Reparto.usa(f.map(t => { const m = /^@(\w+)@/.exec(t.t); return t.q + "/" + (m ? m[1] : X.clave(t.q, t.t)); })); const FX = {}, suena = []; let caras, vid;
    try { caras = await elenco(x.q); if (!caras) return false; await Promise.all((x.fx || []).map(async k => FX[k] = await archivo(`fotos/panas/fx_${k}.mp3`))); if (x.vid) vid = await archivo(x.vid); } catch (e) { return false; } if (cortes !== nc) return "corte";
    const son = (k, v) => { if (!S.sfxOn || !FX[k]) return; const a = new Audio(FX[k]); a.volume = v; suena.push(a); a.play().catch(() => { }); };
    let r = false; try { r = await raiz.Cantes.corre(x.p, { n, caras, t: x.t, vid, ritmo: x.ritmo, son, llega, dice: i => { if (!f[i]) return 0; const m = /^@(\w+)@(.*)$/.exec(f[i].t); return m ? say(m[2], m[1], f[i].q) : say(f[i].t, null, f[i].q); }, canta: () => { if (empieza) { empieza(); if (raiz.REVER) REVER.apunta(x.n, () => cante(n, x.id, null, null, fr)); } return say(textoN(x.c, n), null, x.c); } }); }
    finally { suena.forEach(a => { let v = a.volume; const q = setInterval(() => { v -= .12; if (v <= 0) { a.pause(); clearInterval(q); } else a.volume = v; }, 40); }); }
    return cortes !== nc ? "corte" : r;
  }
  const muestra = id => { const L = [...Array(NB).keys()].map(i => i + 1).filter(n => { const x = raiz.PN.CANTES.find(z => z.id === id); return !S.called.includes(n) && grabado(x.c, textoN(x.c, n)); }); return cante(L.length ? L[Math.floor(Math.random() * L.length)] : 47, id).then(r => r === true); };

  /* ---- elegir bingo ---- */
  function elegir(falta) {
    if (document.getElementById("pnSel")) return; const d = document.createElement("div"); d.id = "pnSel"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "¿Qué bingo jugamos?");
    d.innerHTML = `<style>#pnSel{position:fixed;inset:0;z-index:99997;background:#0b0618f2;display:flex;align-items:center;justify-content:center;font-family:var(--f-display,system-ui,sans-serif);color:#fff;padding:20px}#pnSel>div{width:min(860px,94vw);text-align:center}#pnSel h2{font-size:clamp(26px,4vw,46px);margin:0 0 24px}
#pnSel .op{display:grid;grid-template-columns:1fr 1fr;gap:20px}#pnSel .op button{padding:34px 16px;font-size:clamp(20px,2.6vw,32px);border-radius:22px;border:3px solid transparent;color:#fff;cursor:pointer;line-height:1.25}#pnSel .op button b{display:block;font-size:2.1em;line-height:1.2}#pnSel .n{background:#4b2a9c}#pnSel .p{background:#0a6f8f}#pnSel .op button.ya{border-color:#ffd24a}
#pnSel form{margin-top:24px}#pnSel input{font:600 22px system-ui;padding:12px 16px;border-radius:12px;border:0;width:min(420px,80vw)}#pnSel form button,#pnSel .x{font:700 20px system-ui;padding:12px 22px;border-radius:12px;border:0;margin:10px;cursor:pointer;background:#ffd24a;color:#1c1030}#pnSel .x{background:#ffffff22;color:#fff;margin-top:26px}#pnSel p{font:500 19px/1.4 system-ui;min-height:1.4em;margin:12px 0 0}@media(max-width:560px){#pnSel .op{grid-template-columns:1fr}}</style>
<div><h2>¿Qué bingo jugamos?</h2><div class="op"><button type="button" class="n"><b>🎆</b>Nochevieja</button><button type="button" class="p"><b>🏊</b>Padres Panas</button></div><form hidden><label for="pnClave" style="display:block;font:600 20px system-ui;margin-bottom:8px">Clave del grupo</label><input id="pnClave" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"><button>Entrar</button></form><p role="status"></p><button type="button" class="x">Seguir como estaba</button></div>`;
    document.body.appendChild(d); const q = s => d.querySelector(s), f = q("form"), msg = q("p"), pide = () => { f.hidden = false; q("input").focus(); };
    q(modo === "nochevieja" ? ".n" : ".p").classList.add("ya");
    q(".n").onclick = () => modo === "nochevieja" ? d.remove() : cambia("nochevieja");
    q(".p").onclick = () => modo === "panas" ? d.remove() : raiz.PN ? cambia("panas") : pide();
    f.onsubmit = async e => { e.preventDefault(); const b = f.querySelector("button"); b.disabled = true; msg.textContent = "Abriendo…"; const r = await entra(q("input").value).catch(() => "red"); b.disabled = false;
      if (r === "ok") return cambia("panas"); msg.textContent = r === "mal" ? "Esa clave no es. Prueba otra vez." : "No se puede abrir ahora. Revisa la conexión a internet."; q("input").select(); };
    const x = q(".x"); if (falta) { x.hidden = true; pide(); } else x.onclick = () => d.remove(); d.addEventListener("keydown", e => { if (e.key === "Escape" && !falta) d.remove(); e.stopPropagation(); }); if (!falta) q(".ya").focus();
  }

  // Para la obra (noche.js): caras y efectos ya descifrados
  const PROPIOS = new Set("brindis cinta coro cortinilla disco gallina jabali motor pajaro plumero reloj risas torno tren".split(" ")); let car = null;
  const listas = () => paq ? car = car || Promise.race([Promise.all((raiz.PN.CARAS || []).filter(c => /^fotos\/panas\//.test(c.u)).map(c => archivo(c.u).catch(() => 0))), new Promise(r => setTimeout(r, 9000))]) : 0;
  const abierta = u => paq && /^fotos\/panas\//.test(u || "") ? hechas.get(u) || (archivo(u).catch(() => 0), "") : u, fx = k => paq && PROPIOS.has(k) ? archivo(`fotos/panas/fx_${k}.mp3`) : null;

  const api = raiz.PANAS = { on, canto, get sinVoz() { return sinVoz; }, elegir, cambia, archivo, listas, abierta, fx, tiene: k => audios.has(k),
    clave: (q, t, k) => X ? X.clave(q, t, k) : k,
    // null = como siempre · "" = aún sin grabar (solo texto) · promesa = audio cifrado
    audio: (q, k) => !X || !/^pn_/.test(k || "") ? null : !audios.has(q + "/" + k) ? "" : paq ? archivo(`audio/${q}/${k}.mp3`) : null,
    menciona, sonido, paseo, tira, corta, cante, tocaCante, muestra, cerrada: t => !!paq && /fotos\/panas\/|blob:/.test(t),      // no se manda a los móviles: no tienen la clave
    lectura: t => 900 + t.length * 58 };
  if (on) {
    X = construye(raiz.PN, { MARILO, MIXP, MEMEX, GENERO, words }, { RL_TRAMAS, RL_PELIS, RL_BOLAS, RL_MEMES, RL_CHISTES, RL_SUELTAS, RL_NOMBRES, RL_QUIEN, catalogoRelato }, sinVoz = new Set(raiz.PN.ROSTER.map(r => r[0]).filter(q => ![...audios].some(a => a.startsWith(q + "/")))));
    raiz.PN.ROSTER.forEach(r => { if (/m/.test(r[3] || "") && !MENORES.includes(r[2])) MENORES.push(r[2]); }); raiz.PANAS_SIN = raiz.PN.FUERA.pelis; document.title = raiz.PN.titulo;
    if (paq) sal().then(async s => { if (s.v !== paq.v) { await trae(await guardada(), s); if (!running) return location.reload(); const t = setInterval(() => { if (!running && !S.called.length) { clearInterval(t); location.reload(); } }, 1500); } }).catch(() => { });      // hay algo nuevo publicado
  }
  // Tras invitados.js y las fotos, antes de la página: quién juega, qué caras y qué fotos
  api.antes = () => { if (!on) return; const L = raiz.PN.ROSTER, fuera = new Set(raiz.PN.FUERA.voces);
    FAMILIA_V.length = 0; FAMILIA_V.push(...L.map(r => [r[0], r[1]]));
    const g0 = () => store.get("grupos", {}); Grupos.act = () => "familia"; Grupos.todos = () => { const o = Object.assign({ v: {} }, g0().familia, { n: "Padres Panas", ic: "🏊" }); o.v = Object.assign({}, o.v); fuera.forEach(q => o.v[q] = false); return { familia: o }; };
    INVX.length = 0; raiz.FOTOS = (raiz.PN.FOTOS || []).filter(f => !paq || !f.mac);
    { const A = raiz.Publi.ADS, F = raiz.PN.FUERA.anuncios || []; for (let i = A.length - 1; i >= 0; i--) if (F.includes(A[i].id)) A.splice(i, 1); }      // los que llevan caras del otro bingo
    raiz.Publi.ADS.unshift(...raiz.PN.ANUNCIOS.map(a => ({ id: a.id, m: a.m || a.id, f: `publi/pn_${a.id}.mp4`, t: a.t, pn: 1 })).filter(a => !paq || paq.archivos[a.f]));
    if (!LS.getItem("bingo.fotosPn")) { LS.setItem("bingo.fotosPn", "1"); LS.setItem("bingo.fotoBud", "50"); LS.removeItem("bingo.plan"); }      // una vez; después manda la barra de Ajustes
    if (!LS.getItem("bingo.publiPn")) { LS.setItem("bingo.publiPn", "1"); LS.removeItem("bingo.publiOrden"); }
    if (raiz.PN.CARAS) { raiz.CARAS_ALL.push(...raiz.PN.CARAS.filter(c => !raiz.CARAS_ALL.some(z => z.u === c.u)).map(c => ({ u: c.u, g: c.g }))); const nom = lee("bingo.carasNom") || {}; let n = 0; raiz.PN.CARAS.forEach(c => { if (!nom[c.u]) { nom[c.u] = c.n; n = 1; } }); if (n) LS.setItem("bingo.carasNom", JSON.stringify(nom)); }
    if (paq) { const d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");      // las imágenes cifradas se abren solas al ponerlas
      Object.defineProperty(HTMLImageElement.prototype, "src", { configurable: true, enumerable: true, get() { return d.get.call(this); }, set(v) { const s = String(v); this._pn = s; if (!/^fotos\/panas\//.test(s)) return d.set.call(this, v);
        archivo(s).then(u => { if (this._pn === s) d.set.call(this, u); }).catch(() => { if (this._pn === s) this.dispatchEvent(new Event("error")); }); } });
      // y también las que llegan ya escritas dentro de un trozo de página (caras de la pantalla de control, marcador…)
      new MutationObserver(M => { for (const m of M) for (const n of m.addedNodes) if (n.nodeType === 1) for (const i of [...(n.matches("img") ? [n] : []), ...n.querySelectorAll("img")]) { const v = i.getAttribute("src"); if (v && /^fotos\/panas\//.test(v) && i._pn !== v) i.src = v; } }).observe(document.documentElement, { childList: true, subtree: true }); }
    carasFuera = () => { const nom = store.get("carasNom", {}), si = new Set(L.filter(r => vOn(r[0])).map(r => r[2])); return new Set((raiz.CARAS_ALL || []).filter(c => { const s = nom[c.u] ? slugAudio(nom[c.u]).replace("@", "") : ""; return !si.has(s); }).map(c => c.u)); }; };
  // Después de la página
  api.listo = () => {
    const h = document.querySelector("header h1"); if (h) { const t = [...h.childNodes].find(n => n.nodeType === 3); if (on && t) t.textContent = raiz.PN.titulo; h.style.cursor = "pointer"; h.tabIndex = 0; h.setAttribute("role", "button"); h.title = "Cambiar de bingo: Nochevieja o Padres Panas"; h.onclick = () => elegir(); h.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); elegir(); } }; }
    const b = document.getElementById("btnCambiaBingo"); if (b) { b.textContent = "🎲 Cambiar de bingo (ahora: " + (on ? NOMBRE.panas : NOMBRE.nochevieja) + ")"; b.onclick = () => { document.getElementById("ajX").click(); elegir(); }; }
    if (modo === "falta") { elegir(true); return; } if (!on) return;
    raiz.PN.ROSTER.forEach(([q, n, s]) => { if (!HABLA[q]) HABLA[q] = { n, k: [] }; HABLA_CANON[q] = s; NOM_VOZ[q] = n; if (!NOMBRES_AUDIO.includes(s)) NOMBRES_AUDIO.push(s); });
    document.getElementById("accSel").style.display = "none";           // aquí siempre hablamos nosotros
    const E = Reparto.elige, txt = x => x == null ? [] : x.ls ? x.ls.map(l => l.t) : Array.isArray(x) && x[0] && x[0].t ? x.map(l => l.t) : x.p4 ? [x.p4[1], x.p4[3]] : [x.t || x.rn || ""];
    Reparto.elige = (L, c, p) => { const F = (L || []).filter(x => !txt(x).some(t => X.veto.test(String(t)))); return E(F.length ? F : L, c, p); };
    syncCaras(); pintaRoster();
  };
})(typeof window !== "undefined" ? window : globalThis);
