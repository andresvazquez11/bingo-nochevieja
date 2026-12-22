"use strict";
/* Publicidad parodia y memes del bingo.
   - Anuncios (vídeo con voces): salen en medio de la pantalla, crecen desde el centro y se van encogiendo. 2-3 por partida, sin repetirse.
   - Memes (vídeo o foto): ventanita que entra desde una esquina cuando sale alguna bola, de vez en cuando.
   Se activan/desactivan con el botón «📺 Publi» y se pueden probar desde Ajustes. Se guarda la elección en el navegador. */
(function () {
  const KEY = "bingo.publiOn";
  const ADS = [
    { id: "rueda", f: "publi/anuncio_rueda.mp4", t: "Automóviles Rueda" },
    { id: "pull", f: "publi/anuncio_pull.mp4", t: "Pull&Bear" },
    { id: "avomix", f: "publi/anuncio_avomix.mp4", t: "Avomix" },
    { id: "cna", f: "publi/anuncio_cna.mp4", t: "Club Natación Axarquía" }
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
    { v: "publi/meme28_comorl.mp4", n: "Chiquito: ¿te comor?" },
    { v: "publi/meme29_mrbean.mp4", n: "Mr. Bean esperando" }
  ];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let on = true; try { const v = localStorage.getItem(KEY); on = v === null ? true : v === "1"; } catch (e) { }
  let plan = null, lastC = 0, lastMeme = -9, memeQ = [], playing = false;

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
#publiBtn.off{opacity:.55}
`;
  document.head.appendChild(css);

  function duck(v) { window.PUBLI_ON = v; }
  function sinCara() { try { if (window.hablaOff) window.hablaOff(); const b = document.getElementById("hablaBox"); if (b) b.classList.remove("on"); } catch (e) { } }

  function playAd(ad) {
    return new Promise(async res => {
      playing = true; duck(true); sinCara();
      const o = document.createElement("div"); o.id = "publiAd";
      o.innerHTML = '<div class="rays"></div><div class="tv"><video playsinline></video></div>';
      document.body.appendChild(o);
      const v = o.querySelector("video"); v.src = ad.f; v.volume = 1;
      let done = false;
      const fin = async () => {
        if (done) return; done = true;
        o.classList.add("out"); await sleep(750); o.remove(); duck(false); playing = false; res(true);
      };
      v.onended = fin; v.onerror = () => { o.remove(); duck(false); playing = false; done = true; res(false); };
      setTimeout(fin, 32000);
      try { await v.play(); } catch (e) { /* sin permiso de sonido: se salta */ v.muted = true; try { await v.play(); } catch (e2) { v.onerror(); return; } }
      requestAnimationFrame(() => o.classList.add("on"));
    });
  }

  function playMeme(m) {
    return new Promise(async res => {
      playing = true; sinCara();
      const pos = [{ right: "2vw", bottom: "4vh", from: "translateX(120%)" }, { left: "2vw", bottom: "4vh", from: "translateX(-120%)" },
        { right: "2vw", top: "12vh", from: "translateY(-140%)" }, { left: "2vw", top: "12vh", from: "translateY(-140%)" }][rnd(0, 3)];
      const el = document.createElement("div"); el.id = "publiMeme";
      Object.assign(el.style, { right: "auto", left: "auto", top: "auto", bottom: "auto" }); Object.assign(el.style, pos);
      el.style.transform = pos.from + " rotate(8deg)";
      el.innerHTML = '<div class="lb">😂 MEME DEL MOMENTO</div>' + (m.v ? "<video playsinline></video>" : '<img alt="">');
      document.body.appendChild(el);
      let media = el.querySelector(m.v ? "video" : "img"); media.src = m.v || m.i;
      let done = false;
      const fin = async () => {
        if (done) return; done = true; duck(false);
        el.style.transform = pos.from + " rotate(-10deg)"; el.style.opacity = "0"; await sleep(650); el.remove(); playing = false; res(true);
      };
      const show = () => { el.style.opacity = "1"; el.style.transform = "none"; };
      if (m.v) {
        duck(true); media.onended = fin; media.onerror = () => { duck(false); el.remove(); playing = false; done = true; res(false); };
        try { await media.play(); } catch (e) { media.muted = true; try { await media.play(); } catch (e2) { media.onerror(); return; } }
        requestAnimationFrame(show); setTimeout(fin, 14000);
      } else {
        media.onerror = () => { el.remove(); playing = false; done = true; res(false); };
        media.onload = () => {
          requestAnimationFrame(show);
          if (m.a) {   // locución del meme: se oye mientras se ve la foto, y se va 1,2 s después de acabar
            duck(true); const au = new Audio(vozMeme(m.a)); au.volume = 1;
            au.onended = () => setTimeout(fin, 1200); au.onerror = () => setTimeout(fin, 4000);
            au.play().catch(() => setTimeout(fin, 4000));
          } else setTimeout(fin, 6500);
        };
        setTimeout(fin, 15000);
      }
    });
  }

  // Rota las voces de las locuciones: nunca repite la misma voz dos memes seguidos (ni la misma que el meme anterior)
  let ultimaVoz = "";
  function vozMeme(l) { const v = (l.filter(x => x.split("_").pop() !== ultimaVoz)); const u = (v.length ? v : l)[rnd(0, (v.length ? v : l).length - 1)]; ultimaVoz = u.split("_").pop(); return u; }
  function nextMeme() { if (!memeQ.length) memeQ = shuffle(MEMES); return memeQ.pop(); }

  function newPlan() {
    let order = []; try { order = JSON.parse(localStorage.getItem("bingo.publiOrden") || "[]"); } catch (e) { }
    if (order.length < 3) order = order.concat(shuffle(ADS.map(a => a.id).filter(i => !order.includes(i))));
    const take = order.splice(0, 3); try { localStorage.setItem("bingo.publiOrden", JSON.stringify(order)); } catch (e) { }
    const at = [rnd(8, 22), rnd(34, 50), rnd(60, 80)];
    plan = {}; take.forEach((id, i) => plan[at[i]] = id);
  }

  async function tick(c) {
    if (!on || playing) return;
    if (!plan || (c <= 1 && lastC > 1)) { newPlan(); lastMeme = -9; }
    lastC = c;
    const id = plan[c];
    if (id) { delete plan[c]; await sleep(500); await playAd(ADS.find(a => a.id === id)); return; }
    if (c >= 3 && c - lastMeme >= 4 && Math.random() < 0.2) { lastMeme = c; await sleep(400); await playMeme(nextMeme()); }
  }

  function setOn(v) {
    on = v; try { localStorage.setItem(KEY, v ? "1" : "0"); } catch (e) { }
    const b = document.getElementById("publiBtn"); if (b) { b.textContent = v ? "📺 Publi: SÍ" : "📺 Publi: NO"; b.classList.toggle("off", !v); }
  }

  function initUI() {
    const b = document.getElementById("publiBtn"); if (b) { b.onclick = () => setOn(!on); setOn(on); }
    const sel = document.getElementById("publiSel"), go = document.getElementById("btnPubliTest");
    if (sel) {
      sel.innerHTML = '<option value="ad">Un anuncio al azar</option>' + ADS.map(a => `<option value="ad:${a.id}">Anuncio: ${a.t}</option>`).join("") +
        '<option value="meme">Un meme al azar</option>' + MEMES.map((m, i) => `<option value="meme:${i}">Meme ${i + 1}: ${m.n || "foto"}</option>`).join("");
    }
    if (go) go.onclick = async () => {
      if (playing) return; const v = sel.value; let r;
      if (v.startsWith("ad")) { const id = v.split(":")[1]; r = await playAd(id ? ADS.find(a => a.id === id) : ADS[rnd(0, ADS.length - 1)]); }
      else { const i = v.split(":")[1]; r = await playMeme(i !== undefined ? MEMES[+i] : nextMeme()); }
    };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initUI); else initUI();
  window.Publi = { tick, setOn, isOn: () => on, playAd, playMeme, ADS, MEMES };
})();
