"use strict";
/* Publicidad parodia y memes del bingo.
   - Anuncios (vídeo con voces): salen en medio de la pantalla, crecen desde el centro y se van encogiendo. 2-3 por partida, sin repetirse.
   - Memes: cada uno tiene su momento (MEMEX en datos.js): pasa algo en la partida, uno de nosotros dice una frase y el meme le contesta.
     Los sueltos salen de vez en cuando, también con frase. Ninguno se repite en la misma partida. «El apagón» deja la pantalla a oscuras una vez por partida.
   Se activan/desactivan con el botón «📺 Publi» y se pueden probar desde Ajustes. Se guarda la elección en el navegador. */
(function () {
  const KEY = "bingo.publiOn";
  const ADS = [   // m = marca: nunca salen dos de la misma en una partida
    { id: "rueda", m: "r", f: "publi/anuncio_rueda.mp4?v=2", t: "Rueda: el coche chino" },
    { id: "pull", m: "p", f: "publi/anuncio_pull.mp4?v=3", t: "Pull&Bear: rebajas" },
    { id: "avomix", m: "a", f: "publi/anuncio_avomix.mp4?v=2", t: "Avomix: duro como una piedra" },
    { id: "cna", m: "c", f: "publi/anuncio_cna.mp4?v=2", t: "Club Natación: cuatro mil malabares" },
    // 22-dic: mezclados con anuncios famosos
    { id: "edu", m: "r", f: "publi/anuncio_rueda_edu.mp4", t: "Rueda: hola, soy Edu" },
    { id: "casa", m: "p", f: "publi/anuncio_pull_casa.mp4", t: "Pull&Bear: vuelve a casa" },
    { id: "villa", m: "a", f: "publi/anuncio_avomix_villa.mp4", t: "Avomix: Villarriba y Villabajo" },
    { id: "mano", m: "r", f: "publi/anuncio_rueda_mano.mp4", t: "Rueda: ¿te gusta conducir?" },
    { id: "todos", m: "p", f: "publi/anuncio_pull_todos.mp4", t: "Pull&Bear: para todos" },
    { id: "primo", m: "a", f: "publi/anuncio_avomix_primo.mp4", t: "Avomix: el primo de Zumosol" },
    { id: "phelps", m: "c", f: "publi/anuncio_cna_phelps.mp4", t: "Club Natación: Phelps y nosotros" },
    { id: "precio", m: "c", f: "publi/anuncio_cna_precio.mp4", t: "Club Natación: no tiene precio" }
  ];
  const MEMES = [
    { v: "publi/meme1_viva_espana.mp4", n: "Viva España" }, { v: "publi/meme2_mi_hijo.mp4", n: "Mi hijo" }, { v: "publi/meme3_enchufado.mp4", n: "El enchufe" },
    { v: "publi/meme4_paco.mp4", n: "Paco" }, { v: "publi/meme5_cabra.mp4", n: "La cabra" },
    { i: "publi/img1.jpg", a: ["to", "ad", "di", "ma", "bn"].map(v => "publi/img1_" + v + ".mp3") },
    { i: "publi/img2.jpg", a: ["ma", "di", "to", "ad", "bt"].map(v => "publi/img2_" + v + ".mp3") },
    { i: "publi/img3.jpg", a: ["ad", "to", "di", "ma", "bn"].map(v => "publi/img3_" + v + ".mp3") },
    // añadidos el 22-dic (recortes de YouTube; originales en memes/nuevos/)
    { v: "publi/meme6_messi_no_termino.mp4", n: "Messi: uh, no termino más" },
    { v: "publi/meme7_risitas.mp4", n: "El Risitas" },
    { v: "publi/meme9_maricarmen.mp4", n: "Hasta luego, Mari Carmen" },
    { v: "publi/meme10_homer.mp4", n: "Homer en el arbusto" },
    { v: "publi/meme11_ardilla.mp4", n: "Ardilla dramática" },
    { v: "publi/meme12_dirigido.mp4", n: "Directed by Robert B. Weide" },
    { v: "publi/meme13_rajoy.mp4", n: "Rajoy y el alcalde" },
    { v: "publi/meme14_belen.mp4", n: "Belén Esteban" },
    { v: "publi/meme15_perro.mp4", n: "Perro temblando" },
    { v: "publi/meme16_minions.mp4", n: "Minions muertos de risa" },
    { v: "publi/meme17_lucas.mp4", n: "Chiquito: ¡hasta luego, Lucas!" },
    { v: "publi/meme18_patricio.mp4", n: "Patricio: nunca lo sabremos" },
    { v: "publi/meme19_popcorn.mp4", n: "Michael Jackson y las palomitas" },
    { v: "publi/meme20_travolta.mp4", n: "Travolta perdido" },
    { v: "publi/meme21_gatobotas.mp4", n: "El Gato con Botas pone ojitos" },
    { v: "publi/meme22_gatsby.mp4", n: "Brindis de DiCaprio" },
    { v: "publi/meme23_cabra_grita.mp4", n: "La oveja que grita" },
    { v: "publi/meme24_marmota.mp4", n: "La marmota que grita" },
    { v: "publi/meme25_basta.mp4", n: "Ricardo Fort: basta, chicos" },
    { v: "publi/meme26_vino.mp4", n: "Rajoy: ¡viva el vino!" },
    { v: "publi/meme29_mrbean.mp4", n: "Mr. Bean esperando" },
    { v: "publi/meme30_fort_mama.mp4", n: "Ricardo Fort: mamá, cortaste toda la luz" },
    { v: "publi/meme31_thanos.mp4", n: "Thanos chasquea los dedos" },
    { v: "publi/meme32_quico.mp4", n: "Quico llorando" },
    { v: "publi/meme33_titanic.mp4", n: "Titanic con flauta" }
  ];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let on = true; try { const v = localStorage.getItem(KEY); on = v === null ? true : v === "1"; } catch (e) { }
  let plan = null, lastC = 0, lastMeme = -9, playing = false;
  let memesOn = true; try { memesOn = localStorage.getItem("bingo.memesOn") !== "0"; } catch (e) { }
  let usados = new Set(), hechos = {}, sueltos = 0, cantado = {}, fxEn = [], finales = "porfa";   // estado de la partida
  let act = null;                                                                             // rutina en marcha: { corte, cerrar }
  let tPausa = 0, tmPausa = null;

  const css = document.createElement("style");
  css.textContent = `
#publiAd{position:fixed;inset:0;z-index:9500;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,#000a,#000e);opacity:0;transition:opacity .45s;backdrop-filter:blur(4px)}
#publiAd.on{opacity:1}
#publiAd .tv{position:relative;width:min(94vw,calc(88vh*16/9));aspect-ratio:16/9;border-radius:22px;overflow:hidden;background:#000;box-shadow:0 0 0 6px #fff,0 0 0 12px #d4001f,0 30px 90px #000c,0 0 120px #ffd23f88;transform:scale(.04) rotate(-24deg);opacity:0}
#publiAd.on .tv{animation:pubIn .85s cubic-bezier(.2,1.25,.35,1) forwards}
#publiAd.out .tv{animation:pubOut .6s cubic-bezier(.6,0,.9,.4) forwards}
#publiAd.out{opacity:0;transition:opacity .6s .1s}
#publiAd video{width:100%;height:100%;display:block;object-fit:cover}
#publiAd .rays{position:absolute;left:50%;top:50%;width:260vmax;height:260vmax;margin:-130vmax 0 0 -130vmax;background:repeating-conic-gradient(#ffffff1a 0 7deg,#0000 7deg 18deg);animation:pubSpin 14s linear infinite;pointer-events:none}
@keyframes pubIn{0%{transform:scale(.04) rotate(-24deg);opacity:0}60%{opacity:1}100%{transform:scale(1) rotate(0);opacity:1}}
@keyframes pubOut{0%{transform:scale(1) rotate(0);opacity:1}100%{transform:scale(.03) rotate(28deg) translateY(30vh);opacity:0}}
@keyframes pubSpin{to{transform:rotate(360deg)}}
#publiMeme{position:fixed;z-index:9400;width:min(30vw,340px);border-radius:16px;overflow:hidden;background:#fff;box-shadow:0 0 0 5px #fff,0 14px 40px #000b;transition:transform .55s cubic-bezier(.2,1.3,.4,1),opacity .4s;opacity:0}
#publiMeme .lb{background:#d4001f;color:#fff;font:900 12px Arial;letter-spacing:2px;padding:4px 10px}
#publiMeme video,#publiMeme img{display:block;width:100%;max-height:60vh;object-fit:contain;background:#000}
#publiMeme.gr{inset:0!important;margin:auto;height:fit-content;width:min(64vw,900px,118vh)}
#publiMeme.gr video{max-height:74vh}
#publiMeme.gr .lb{font-size:clamp(13px,1.5vw,20px);padding:8px 14px}
#publiBtn.off{opacity:.55}
#apagon{position:fixed;inset:0;z-index:9300;background:#000;opacity:0;display:flex;align-items:flex-end;justify-content:center;padding-bottom:7vh;color:#ffe9a8;font:800 clamp(24px,4vw,54px) system-ui;text-align:center;animation:apOff 2s linear forwards}
#apagon.luz{animation:apOn .9s linear forwards}
@keyframes apOff{0%{opacity:0}18%{opacity:.75}38%{opacity:.1}58%{opacity:.85}76%{opacity:.25}100%{opacity:.985}}
@keyframes apOn{0%{opacity:.985}35%{opacity:.4}55%{opacity:.85}100%{opacity:0}}
`;
  document.head.appendChild(css);

  function duck(v) { window.PUBLI_ON = v; }
  function sinCara() { try { if (window.hablaOff) window.hablaOff(); const b = document.getElementById("hablaBox"); if (b) b.classList.remove("on"); } catch (e) { } }

  let adCierra = null;   // quita el anuncio que se está viendo (solo lo usa «Nuestros vídeos»)
  function playAd(ad) {
    ultimo = ad.id; if (window.REVER) REVER.apunta(ad.t || "Un anuncio", () => playAd(ad));
    return new Promise(async res => {
      playing = true; duck(true); sinCara();
      const o = document.createElement("div"); o.id = "publiAd";
      o.innerHTML = '<div class="rays"></div><div class="tv"><video playsinline></video></div>';
      document.body.appendChild(o);
      const v = o.querySelector("video"); v.volume = 1; if (!ad.pn) v.src = ad.f; else try { v.src = await PANAS.archivo(ad.f); } catch (e) { o.remove(); duck(false); playing = false; return res(false); }
      let done = false;
      const fin = async () => {
        if (done) return; done = true;
        o.classList.add("out"); await sleep(750); o.remove(); duck(false); playing = false; res(true);
      };
      v.onended = fin; v.onerror = () => { o.remove(); duck(false); playing = false; done = true; res(false); };
      setTimeout(fin, 50000); adCierra = () => { adCierra = null; try { v.pause(); } catch (e) { } fin(); };
      try { await v.play(); } catch (e) { /* sin permiso de sonido: se salta */ v.muted = true; try { await v.play(); } catch (e2) { v.onerror(); return; } }
      requestAnimationFrame(() => o.classList.add("on"));
    });
  }

  // o: { gr: grande en el centro, lb: rótulo, pos: 0-3 esquina, media: vídeo ya precargado }
  function playMeme(m, o = {}) {
    return new Promise(async res => {
      playing = true; sinCara();
      const pos = o.gr ? { from: "scale(.05)" } : [{ right: "2vw", bottom: "4vh", from: "translateX(120%)" }, { left: "2vw", bottom: "4vh", from: "translateX(-120%)" },
        { right: "2vw", top: "12vh", from: "translateY(-140%)" }, { left: "2vw", top: "12vh", from: "translateY(-140%)" }][o.pos === undefined ? rnd(0, 3) : o.pos];
      const el = document.createElement("div"); el.id = "publiMeme"; if (o.gr) el.className = "gr";
      Object.assign(el.style, { right: "auto", left: "auto", top: "auto", bottom: "auto" }); Object.assign(el.style, o.css ? { from: "", height: "fit-content", ...o.css } : pos); if (o.css) pos.from = "scale(.05)";
      el.style.transform = pos.from + " rotate(8deg)";
      el.innerHTML = '<div class="lb"></div>'; el.firstChild.textContent = o.lb ? "😂 " + o.lb : "😂 MEME DEL MOMENTO";
      const media = o.media || document.createElement(m.v ? "video" : "img"); if (m.v) media.playsInline = true;
      el.appendChild(media); document.body.appendChild(el);
      let done = false, au = null;
      const sale = ok => { playing = false; if (act) act.cerrar = null; duck(false); res(ok); };
      const fallo = () => { if (done) return; done = true; el.remove(); sale(false); };
      const fin = async () => {
        if (done) return; done = true;
        el.style.transform = pos.from + " rotate(-10deg)"; el.style.opacity = "0"; await sleep(650); el.remove(); sale(true);
      };
      // cierre inmediato: se ha pulsado algo (línea, bingo, seguir…)
      if (act) act.cerrar = () => { if (done) return; done = true; try { if (m.v) media.pause(); if (au) au.pause(); } catch (e) { } el.style.opacity = "0"; setTimeout(() => el.remove(), 400); sale(false); };
      const show = () => { el.style.opacity = "1"; el.style.transform = "none"; };
      if (m.v) {
        duck(true); media.onended = fin; media.onerror = fallo; if (!o.media) media.src = m.v; else if (media.error) return fallo();
        try { await media.play(); } catch (e) { if (done) return; media.muted = true; try { await media.play(); } catch (e2) { return fallo(); } }
        if (done) { media.pause(); return; }
        if (o.espera) setTimeout(show, o.espera); else requestAnimationFrame(show); setTimeout(fin, 14000);   // espera: se oye antes de verse
      } else {
        media.onerror = fallo;
        media.onload = () => {
          if (done) return; requestAnimationFrame(show);
          if (m.a) {   // locución del meme: se oye mientras se ve la foto, y se va 1,2 s después de acabar
            duck(true); au = new Audio(vozMeme(m.a)); au.volume = 1;
            au.onended = () => setTimeout(fin, 1200); au.onerror = () => setTimeout(fin, 4000);
            au.play().catch(() => setTimeout(fin, 4000));
          } else setTimeout(fin, 6500);
        };
        media.src = m.i; setTimeout(fin, 15000);
      }
    });
  }

  // Rota las voces de las locuciones: nunca repite la misma voz dos memes seguidos (ni la misma que el meme anterior)
  let ultimaVoz = "";
  function vozMeme(l) { const v = (l.filter(x => x.split("_").pop() !== ultimaVoz)); const u = (v.length ? v : l)[rnd(0, (v.length ? v : l).length - 1)]; ultimaVoz = u.split("_").pop(); return u; }
  /* ===== Memes con su momento ===== */
  const memeN = n => MEMES.find(m => m.v && m.v.startsWith("publi/meme" + n + "_"));
  const FOTOS = MEMES.filter(m => m.i);
  // Dónde sale cada uno: grande en el centro, o en una esquina concreta (0 abajo-dcha, 1 abajo-izda, 2 arriba-dcha, 3 arriba-izda)
  const DONDE = { inicio: { gr: 1 }, apagon: { gr: 1 }, mitad: { gr: 1 }, vuelta: { gr: 1 }, pausa: { gr: 1 }, canto: { pos: 1 }, noes: { gr: 1 }, linea: { pos: 1 }, bingo: { pos: 1 } };
  // corta la rutina en marcha (la llama stopVoice): se pulsó línea, bingo, seguir…
  function corta() { const a = act; if (!a) return; act = null; a.cortada = true; if (a.cerrar) a.cerrar(); if (a.limpia) a.limpia(); duck(false); a.corte(); }
  function rutina(f) {   // ejecuta f(a) hasta que acabe o se corte. true = salió (o se cortó a propósito); false = no había nada que poner
    corta(); const a = {}; const p = new Promise(r => a.corte = () => r(true)); act = a;
    return Promise.race([p, f(a).catch(e => { console.warn("meme", e); return false; })]).then(r => { if (act === a) act = null; return r; });
  }
  // frase: la dice alguien que esté jugando; va alternando entre las que hay (se recuerda de una partida a otra)
  let cual = null;   // el meme en marcha: { n: qué vídeo, f: qué frase }; al repetirlo (rever.js) sale igual
  function eligeFrase(c, x) { if (cual && cual.f) return cual.f; const f = otraFrase(c, x); if (cual) cual.f = f; return f; }
  function otraFrase(c, x) {
    const L = x.f.map(([q, t], i) => ({ q, t, i })).filter(f => typeof vOn === "function" && vOn(f.q)); if (!L.length) return null;
    let G = {}; try { G = JSON.parse(localStorage.getItem("bingo.mmFrase") || "{}"); } catch (e) { }
    const f = L.find(f => f.i > (G[c] === undefined ? -1 : G[c])) || L[0]; G[c] = f.i; try { localStorage.setItem("bingo.mmFrase", JSON.stringify(G)); } catch (e) { }
    return f;
  }
  const dice = async (c, f) => { if (f) { await say(f.t, "mm_" + c + f.i, f.q); await sleep(120); } };
  const precarga = m => { const v = document.createElement("video"); v.preload = "auto"; v.playsInline = true; v.src = m.v; return v; };

  // Memes con efecto especial (memesfx.js). El cartón que no era: la primera vez, final de película; las siguientes, los de siempre
  const FX = { nervios: "terremoto", peli: "pelicula", ardilla: "ardilla", travolta: "travolta", vuelta: "travolta", frio: "frio", bingo: "brindis", porfa: "ojitos", titanic: "titanic", homer: "homer", canto: "palomitas", quico: "quico", error: "error", comecocos: "comecocos", thanos: "thanos", s2: "cristal", s3: "avion", s4: "paco", s5: "cabra", mitad: "infinito", sinlinea: "misterio", pausa: "espera", anular: "adios", noes: "risa" };
  async function efecto(a, c, fx, m, nombre) {
    try { return await MemesFX[fx](a, { m, c, nombre, f: eligeFrase(c, MEMEX[c]), meme: playMeme, dice, precarga, duck, sinCara, sleep }); }
    finally { if (!a.cortada) { if (a.limpia) a.limpia(); a.limpia = null; duck(false); } }
  }
  async function momento(c, prueba, nombre) {
    if (c === "noes" && !prueba && !hechos.peli && on && memesOn && !playing) { hechos.peli = 1; usados.delete(12); if (await momento("peli", false, nombre)) return true; }
    if (!prueba && (!on || !memesOn)) return false;
    const x = MEMEX[c]; if (!x || playing) return false; if (!prueba && FIJOS.includes(c)) { if (!fresco(c)) return false; visto5(c); }
    const L = x.m.filter(n => prueba && prueba.n !== undefined ? prueba.n === n : prueba || !usados.has(n)).map(n => [n, memeN(n)]).filter(z => z[1]);
    if (!x.m.length) { if (!window.MemesFX || (usados.has(c) && !prueba)) return false; L.push([c, null]); }   // efectos sin vídeo
    if (!L.length) return false;
    const [n, m] = x.s ? L[0] : L[rnd(0, L.length - 1)]; if (!prueba) { ultimo = c; usados.add(n); lastMeme = lastC; }
    const este = cual = prueba && prueba.n !== undefined ? prueba : { n }; if (!prueba && window.REVER) REVER.apunta(x.t || (m && m.n) || "Un meme", () => momento(c, este, nombre));
    const fx = FX[c]; if (fx && window.MemesFX && (!m || !matchMedia("(prefers-reduced-motion: reduce)").matches)) return rutina(a => efecto(a, c, fx, m, nombre));
    if (c === "apagon") return rutina(a => apagon(a, m));
    return rutina(async a => {
      const f = eligeFrase(c, x), media = precarga(m);
      await dice(c, f); if (a.cortada) return true;
      return playMeme(m, { ...(DONDE[c] || {}), lb: f ? f.t : m.n, media });
    });
  }

  function ruidoLuz(sube) {
    if (typeof S !== "undefined" && !S.sfxOn) return;
    try {
      const c = new (window.AudioContext || window.webkitAudioContext)(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
      o.type = "sawtooth"; o.connect(g); g.connect(c.destination);
      o.frequency.setValueAtTime(sube ? 50 : 260, t); o.frequency.exponentialRampToValueAtTime(sube ? 420 : 28, t + (sube ? .7 : 1.7));
      g.gain.setValueAtTime(sube ? .09 : .045, t); g.gain.exponentialRampToValueAtTime(.0008, t + (sube ? .85 : 1.9)); o.start(t); o.stop(t + 2); setTimeout(() => c.close(), 2300);
    } catch (e) { }
  }
  // El apagón: la luz falla mientras se oye a Fort («Opa, opa, ¿qué hiciste?»), se va del todo y, ya a oscuras, sale él («Mamá, cortaste toda la luz»);
  // alguien de casa pide que vuelva y se enciende todo de golpe
  async function apagon(a, m) {
    const opa = new Audio("publi/apagon_opa.mp3"); opa.preload = "auto";
    await Promise.race([new Promise(r => { opa.oncanplaythrough = opa.onerror = r; }), sleep(1500)]); if (a.cortada) return true;   // cargado antes de empezar, para que vaya a la vez que los parpadeos
    const d = document.createElement("div"); d.id = "apagon"; document.body.appendChild(d);
    a.limpia = () => { opa.pause(); d.classList.add("luz"); setTimeout(() => d.remove(), 900); };
    const media = precarga(m), f = eligeFrase("apagon", MEMEX.apagon);
    duck(true); sinCara(); ruidoLuz(false); await sleep(350); if (a.cortada) return true;
    opa.play().catch(() => { }); await sleep(2050); if (a.cortada) return true;
    await playMeme(m, { gr: 1, lb: "MAMÁ, ¡CORTASTE TODA LA LUZ!", media }); if (a.cortada) return true;
    duck(true); await sleep(350); if (a.cortada) return true;
    if (f) d.textContent = f.t; await dice("apagon", f); if (a.cortada) return true;
    d.textContent = ""; a.limpia(); a.limpia = null; ruidoLuz(true); await sleep(700); duck(false);
    if (!a.cortada && typeof confetti === "function") confetti(90);
    return true;
  }

  const noPeques = k => typeof S !== "undefined" && S.peques && (k === "s3" || k === "s5");   // llevan tacos: fuera en modo peques
  // Memes sueltos: no se repiten hasta que han salido todos, tampoco al recargar (las fotos llevan su propia locución)
  function suelto() {
    const k = Reparto.elige([...Object.keys(MEMEX).filter(k => MEMEX[k].s), ...FOTOS].filter(k => !usados.has(k)), k => "meme/" + (typeof k === "string" ? k : k.i));
    if (!k) return Promise.resolve(false); usados.add(k); ultimo = "foto"; lastMeme = lastC;
    if (typeof k !== "string" && window.REVER) REVER.apunta("Foto con locución", () => rutina(() => playMeme(k)));
    return typeof k === "string" ? momento(k) : rutina(() => playMeme(k));
  }

  // Los efectos rotan: cada partida saca cinco de una lista barajada que se recuerda, y ninguno se repite hasta que han salido todos.
  const RONDA = ["apagon", "ardilla", "travolta", "frio", "titanic", "homer", "quico", "error", "comecocos", "thanos", "s2", "s3", "s4", "s5"];
  let colaFx = [], vistosFx = new Set();
  const guardaFx = () => { try { localStorage.setItem("bingo.fxCola", JSON.stringify(colaFx)); } catch (e) { } };
  function sorteoFx() {
    vistosFx = new Set();
    try { colaFx = JSON.parse(localStorage.getItem("bingo.fxCola") || "[]").filter(k => RONDA.includes(k)); } catch (e) { colaFx = []; }
    fxEn = [rnd(7, 10), rnd(17, 20), rnd(32, 36), rnd(45, 48), rnd(57, 60)];
    let n = 0; try { n = +localStorage.getItem("bingo.fxFinal") || 0; localStorage.setItem("bingo.fxFinal", n + 1); } catch (e) { } finales = n % 2 ? "nervios" : "porfa";   // ojitos y terremoto, una partida cada uno
  }
  async function siguienteFx() {
    for (let v = 0; v < 2; v++) {
      for (const k of colaFx.slice()) if (!noPeques(k) && await momento(k)) { colaFx = colaFx.filter(z => z !== k); vistosFx.add(k); guardaFx(); return true; }
      colaFx = colaFx.concat(shuffle(RONDA.filter(k => !colaFx.includes(k) && !vistosFx.has(k))));   // se ha acabado la lista: se baraja otra vez, sin los de esta partida
    }
    return false;
  }
  const LS2 = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } return null; };
  let numP = LS2("bingo.publiNum") || 0;
  // Los memes fijos (empezar, línea, bingo, «no es»…) salen una vez cada cinco partidas: en las demás, una voz nuestra
  const FIJOS = ["inicio", "linea", "bingo", "noes", "canto", "pausa", "vuelta", "anular", "mitad", "sinlinea", "porfa", "nervios"], fresco = k => { const J = LS2("bingo.memeJ") || {}; return !(k in J) || numP - J[k] >= 5; }, visto5 = k => { const J = LS2("bingo.memeJ") || {}; J[k] = numP; LS2("bingo.memeJ", J); };
  function nueva() { numP++; LS2("bingo.publiNum", numP); vistosAd = new Set(); marcaAd = ""; nAd = 0; sigAd = null; newPlan(); usados = new Set(); hechos = {}; sueltos = 0; cantado = {}; lastMeme = -9; lastC = 0; sorteoFx(); }
  function marca(k) { cantado[k] = true; }
  // Todos los memes en una sola lista (efectos, sueltos, fotos y los vídeos de momentos que casi nunca llegan): primero los que nunca han salido
  const EXTRA = [7, 12, 16, 17, 19, 24, 29];
  async function cualquiera() {
    const vid = k => { const m = typeof k === "string" ? MEMEX[k].m.length && memeN(MEMEX[k].m[0]) : k; return "memes/" + (m ? m.v || m.i : k); }, malos = new Set();
    for (let v = 0; v < 6; v++) {
      const k = Reparto.elige([...new Set([...RONDA, ...Object.keys(MEMEX).filter(k => MEMEX[k].s)]), ...FOTOS, ...EXTRA.map(memeN).filter(Boolean)].filter(k => !malos.has(k) && !usados.has(k) && !(typeof k === "string" && noPeques(k))), vid); if (!k) return false; malos.add(k);
      if (typeof k === "string") { if (await momento(k)) return true; continue; }
      usados.add(k); ultimo = "foto"; lastMeme = lastC; if (window.REVER) REVER.apunta(k.n || "Foto con locución", () => rutina(() => playMeme(k, k.v ? { lb: k.n } : undefined))); return rutina(() => playMeme(k, k.v ? { lb: k.n } : undefined));
    }
    return false;
  }

  // Pausa: si sigue en pausa unos segundos (y no hay nada abierto encima), sale el de la espera; al volver tras más de un minuto, Travolta
  const ocupado = () => (typeof busy !== "undefined" && busy) || (typeof running !== "undefined" && running) || document.querySelector("#cantoOv,.mc-ov,#invOv,#carasOv") || document.body.classList.contains("aj");
  const esperando = () => !!tPausa;   // en pausa con el botón: ahí el espacio reanuda la partida aunque esté saliendo el meme de la espera
  function pausa() {
    tPausa = Date.now(); clearTimeout(tmPausa); let n = 0;
    const mira = () => { if (!tPausa || running) return; if (!ocupado()) momento("pausa"); else if (++n < 12) tmPausa = setTimeout(mira, 1500); };
    tmPausa = setTimeout(mira, 5000);
  }
  function sigue() { clearTimeout(tmPausa); const larga = tPausa && Date.now() - tPausa > 60000; tPausa = 0; return !!larga; }

  function newPlan() {
    if (window.NOCHE && NOCHE.pieza && NOCHE.puede()) { plan = {}; return; }   // los anuncios los reparte el guion de la partida (noche.js)
    let order = []; try { order = JSON.parse(localStorage.getItem("bingo.publiOrden") || "[]"); } catch (e) { }
    order = order.filter(i => ADS.some(a => a.id === i));
    const propio = i => ADS.find(a => a.id === i).pn ? 1 : 0, take = [], marca = i => ADS.find(a => a.id === i).m;   // tres de marcas distintas; ninguno se repite hasta que han salido todos
    for (let v = 0; v < 2 && take.length < 3; v++) {
      for (const i of order.slice()) if (take.length < 3 && !take.some(k => marca(k) === marca(i))) { take.push(i); order.splice(order.indexOf(i), 1); }
      if (take.length < 3) order = order.concat(shuffle(ADS.map(a => a.id).filter(i => !order.includes(i) && !take.includes(i))).sort((a, b) => propio(b) - propio(a)));   // primero, los hechos para este grupo
    }
    try { localStorage.setItem("bingo.publiOrden", JSON.stringify(order)); } catch (e) { }
    const at = [rnd(7, 19), rnd(28, 41), rnd(48, 59)];
    plan = {}; take.forEach((id, i) => { plan[at[i]] = id; const a = ADS.find(z => z.id === id); if (a.pn) PANAS.archivo(a.f).catch(() => { }); });
  }

  // Momentos según cómo va la partida: [clave, a partir de qué bola, condición]. Tienen 12 bolas de margen por si coinciden con un anuncio, otro meme o un acto de la obra.
  const CUANDO = () => [...fxEn.map((b, i) => ["fx" + i, b]), ["sinlinea", 27, () => finales === "nervios" && !cantado.linea && !cantado.bingo], ["mitad", 40, () => finales === "porfa"], ["porfa", 52, () => finales === "porfa" && !cantado.bingo], ["nervios", 55, () => finales === "nervios" && !cantado.bingo]];
  let ultimo = null;   // qué ha salido en este turno (lo comenta la historia de la noche)
  // Entreactos de Nochevieja: un anuncio en la primera bola y un meme en la segunda. Ninguno se repite en la partida.
  let vistosAd = new Set(), marcaAd = "";
  function otroAd() {
    let id = Object.values(plan)[0]; const quedan = ADS.filter(a => !vistosAd.has(a.id));
    if (id) delete plan[Object.keys(plan)[0]];
    else {
      let L = []; try { L = JSON.parse(localStorage.getItem("bingo.publiOrden") || "[]"); } catch (e) { }
      const hay = i => quedan.some(a => a.id === i), m = i => ADS.find(a => a.id === i).m; let P = L.filter(hay); if (!P.length) { P = shuffle(quedan.map(a => a.id)); L = L.concat(P); }
      id = P.find(i => m(i) !== marcaAd) || P[0]; if (!id) return null; try { localStorage.setItem("bingo.publiOrden", JSON.stringify(L.filter(i => i !== id))); } catch (e) { }
    }
    const a = ADS.find(z => z.id === id); vistosAd.add(id); marcaAd = a.m; return a;
  }
  // Padres Panas: de 8 a 9 anuncios por partida, uno cada 8 o 9 bolas (el que toca espera a que acabe la historia)
  const enPanas = () => !!(window.PANAS && PANAS.on), tocaAd = c => nAd < 9 && c >= 5 + 8.4 * nAd; let nAd = 0, sigAd = null;
  function otroPn(c) { if (nAd < 9 && !sigAd && c >= 1 + 8.4 * nAd) { sigAd = otroAd(); if (sigAd && sigAd.pn) PANAS.archivo(sigAd.f).catch(() => { }); } if (!tocaAd(c) || !sigAd) return null; const a = sigAd; sigAd = null; nAd++; return a; }   // se elige y se descarga unas bolas antes: así sale sin espera
  // Lo que pide el guion de la partida: un anuncio o un meme. prep() lo elige y lo descarga unas bolas antes
  function prep() { if (on && !sigAd && window.NOCHE && NOCHE.viene && NOCHE.viene("ad")) { sigAd = otroAd(); if (sigAd && sigAd.pn) PANAS.archivo(sigAd.f).catch(() => { }); } }
  async function pon(x) {
    ultimo = null; if (!on || playing) return false; const c = lastC = S.called.length; await sleep(300);
    if (x === "ad") { const a = sigAd || otroAd(); sigAd = null; if (!a) return false; await playAd(a); return true; }
    if (!memesOn) return false;
    for (const [k, t, si] of CUANDO()) if (!k.startsWith("fx") && !hechos[k] && c >= t && c < t + 16 && (!si || si())) { hechos[k] = 1; if (await momento(k)) return true; }
    return cualquiera();
  }
  async function enEntreacto(c, j) {
    if (enPanas() || j % 2) { const a = enPanas() ? otroPn(c) : otroAd(); if (a) { await sleep(300); return playAd(a); } }
    if (!memesOn) return; await sleep(300);
    for (const [k, t, si] of CUANDO()) if (!k.startsWith("fx") && !hechos[k] && c >= t && c < t + 14 && (!si || si())) { hechos[k] = 1; if (await momento(k)) return; }
    return Math.random() < .35 ? await suelto() || siguienteFx() : await siguienteFx() || suelto();
  }
  async function tick(c, ent) {
    ultimo = null;
    if (!on || playing) return;
    if (!plan || (c <= 1 && lastC > 1)) nueva();
    lastC = c;
    if (ent) return enEntreacto(c, ent);
    if (enPanas()) { const a = otroPn(c); if (a) { await sleep(500); await playAd(a); return; } }
    else {
    const cp = Object.keys(plan).map(Number).filter(b => b <= c && b > c - 12)[0], id = plan[cp];   // en mitad de un acto de la obra no hay anuncios: el que tocaba espera al entreacto
    if (id) { delete plan[cp]; await sleep(500); await playAd(ADS.find(a => a.id === id)); return; }
    }
    if (!memesOn || c - lastMeme < 2) return;
    for (const [k, t, si] of CUANDO()) if (!hechos[k] && c >= t && c < t + 12 && (!si || si())) { hechos[k] = 1; await sleep(300); if (await (k.startsWith("fx") ? siguienteFx() : momento(k))) return; }
    if (c >= 4 && sueltos < 2 && c - lastMeme >= 6 && Math.random() < 0.25) { sueltos++; await sleep(300); await suelto(); }
  }

  function setOn(v) {
    on = v; if (!v) corta(); try { localStorage.setItem(KEY, v ? "1" : "0"); } catch (e) { }
    const b = document.getElementById("publiBtn"); if (b) { b.textContent = v ? "📺 Publi: SÍ" : "📺 Publi: NO"; b.classList.toggle("off", !v); }
  }

  function initUI() {
    const b = document.getElementById("publiBtn"); if (b) { b.onclick = () => setOn(!on); setOn(on); }
    const sel = document.getElementById("publiSel"), go = document.getElementById("btnPubliTest");
    if (sel) {
      sel.innerHTML = '<option value="ad">Un anuncio al azar</option>' + ADS.map(a => `<option value="ad:${a.id}">Anuncio: ${a.t}</option>`).join("") +
        '<optgroup label="Memes con su momento">' + Object.entries(MEMEX).map(([k, m]) => `<option value="mm:${k}">${m.t || "Suelto: " + memeN(m.m[0]).n}</option>`).join("") + "</optgroup>" +
        '<optgroup label="Solo el vídeo"><option value="meme">Un meme al azar</option>' + MEMES.map((m, i) => `<option value="meme:${i}">Meme ${i + 1}: ${m.n || "foto"}</option>`).join("") + "</optgroup>";
    }
    const mo = document.getElementById("memesOn"); if (mo) { mo.checked = memesOn; mo.onchange = () => { memesOn = mo.checked; if (!memesOn) corta(); try { localStorage.setItem("bingo.memesOn", memesOn ? "1" : "0"); } catch (e) { } }; }
    if (go) go.onclick = async () => {
      if (playing) return; const v = sel.value; let r; if (typeof stopVoice === "function") stopVoice();
      if (v.startsWith("mm:")) return momento(v.slice(3), true);
      if (v.startsWith("ad")) { const id = v.split(":")[1]; r = await playAd(id ? ADS.find(a => a.id === id) : ADS[rnd(0, ADS.length - 1)]); }
      else { const i = v.split(":")[1]; r = await playMeme(i !== undefined ? MEMES[+i] : MEMES[rnd(0, MEMES.length - 1)]); }
    };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initUI); else initUI();
  window.Publi = { pon, prep, esperando, ultimo: () => ultimo, momento, corta, marca, nueva, pausa, sigue, activo: () => !!act, tick, setOn, isOn: () => on, playAd, playMeme, ADS, MEMES, cierra: () => { if (adCierra) adCierra(); }, momentos: () => Object.entries(MEMEX).map(([k, x]) => ({ k, t: x.t || memeN(x.m[0]).n })), ver: m => rutina(() => playMeme(m, { gr: 1, lb: m.n })) };
})();
