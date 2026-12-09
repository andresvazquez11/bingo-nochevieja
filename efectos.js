"use strict";
/* Animación a pantalla completa cuando sale una bola.
   fxShow(n, acc, ms): número gigante con el bingo de fondo oscurecido y partículas según el número.
   Se cierra sola a los `ms` milisegundos o al tocar la pantalla. Necesita datos.js (nick, words, cap) cargado antes. */
(function () {
  const EMOJI = {
    1: ["☝️", "⭐"], 7: ["🍀", "⭐", "🪙"], 11: ["🦵", "✨"], 12: ["🥚", "🎉"], 13: ["🐈‍⬛", "⚡", "🪞"],
    15: ["👧", "🎀", "💃"], 18: ["🎂", "🎈"], 20: ["🍾", "🥂"], 21: ["🃏", "♠️"], 24: ["🕐", "⏰"],
    25: ["🥈", "💍"], 31: ["🎆", "🥂", "🎇"], 33: ["😇", "✨"], 42: ["🌌", "🐬"], 45: ["⚖️", "🎯"],
    50: ["🏅", "🎉"], 69: ["😏", "🔥"], 77: ["🪓", "🪓"], 88: ["⚪", "⚪"], 90: ["👴", "🎉", "🎆"]
  };
  const DEF = ["🎉", "🎊", "✨", "🥂", "🎆", "🍾", "⭐", "🎈", "🔔"];
  const COLORS = ["#ffd24a", "#ff9f1c", "#ff5c7a", "#6ee7ff", "#b388ff", "#3ddc97", "#ffffff"];
  const reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  let root, cv, cx, ball, ballTxt, nickEl, topEl, raf = null, parts = [], tHide = null, tFade = null;
  let t0 = 0, last = 0, style = "burst", emo = [DEF[0]], burst2 = false, nextFw = 0, shakeFlash = [0, 0, 0];

  function build() {
    if (root) return;
    const st = document.createElement("style");
    st.textContent = `
#fx{position:fixed;inset:0;z-index:1000;display:none;align-items:center;justify-content:center;cursor:pointer;opacity:0;transition:opacity .45s;
  background:radial-gradient(circle at 50% 45%,rgba(60,30,120,.55),rgba(8,4,24,.84));-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px)}
#fx.on{display:flex} #fx.vis{opacity:1}
#fx canvas{position:absolute;inset:0;width:100%;height:100%}
#fx .fx-in{position:relative;display:flex;flex-direction:column;align-items:center;gap:2vmin;text-align:center;pointer-events:none}
#fx .fx-top{font-size:4.2vmin;letter-spacing:.6vmin;color:#ffd24a;font-weight:800;text-transform:uppercase;text-shadow:0 0 2vmin #ff9f1c}
#fx .fx-ball{width:56vmin;height:56vmin;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:34vmin;color:#2b1a00;
  font-family:ui-rounded,"Segoe UI",system-ui,sans-serif;
  background:radial-gradient(circle at 32% 28%,#fff 0%,#ffe9a3 18%,#ffd24a 45%,#ff9f1c 100%);
  box-shadow:0 0 12vmin #ff9f1caa,inset -3vmin -4vmin 8vmin #0003;
  animation:fxIn .9s cubic-bezier(.2,1.5,.4,1) both,fxGlow 1.1s ease-in-out .9s infinite alternate}
#fx .fx-ball.shake{animation:fxIn .9s cubic-bezier(.2,1.5,.4,1) both,fxShake .45s .9s 4}
#fx .fx-nick{font-size:7vmin;font-weight:900;color:#fff;text-shadow:0 0 3vmin #ff9f1c;max-width:92vw;line-height:1.1;animation:fxUp .6s .5s both}
@keyframes fxIn{0%{transform:scale(0) rotate(-360deg);opacity:0}70%{transform:scale(1.18) rotate(8deg);opacity:1}100%{transform:scale(1) rotate(0);opacity:1}}
@keyframes fxGlow{to{transform:scale(1.05);box-shadow:0 0 18vmin #ffd24acc,inset -3vmin -4vmin 8vmin #0003}}
@keyframes fxUp{from{transform:translateY(4vmin);opacity:0}to{transform:none;opacity:1}}
@keyframes fxShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-3vmin) rotate(-4deg)}75%{transform:translateX(3vmin) rotate(4deg)}}
@media (prefers-reduced-motion:reduce){#fx .fx-ball,#fx .fx-ball.shake,#fx .fx-nick{animation:none}}`;
    document.head.appendChild(st);
    root = document.createElement("div"); root.id = "fx";
    root.innerHTML = '<canvas></canvas><div class="fx-in"><div class="fx-top"></div><div class="fx-ball"><span></span></div><div class="fx-nick"></div></div>';
    document.body.appendChild(root);
    cv = root.querySelector("canvas"); cx = cv.getContext("2d");
    ball = root.querySelector(".fx-ball"); ballTxt = ball.querySelector("span");
    nickEl = root.querySelector(".fx-nick"); topEl = root.querySelector(".fx-top");
    root.addEventListener("click", hide);
    addEventListener("keydown", e => { if (e.key === "Escape") hide(); });
    addEventListener("resize", size);
  }
  function size() { if (cv) { cv.width = innerWidth; cv.height = innerHeight; } }
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pickEmo = () => emo[Math.floor(Math.random() * emo.length)];

  function pickStyle(n) {
    if (n === 13) return "shake";
    if (n === 31 || n === 90) return "fireworks";
    if (n % 11 === 0) return "burst";
    if (n % 10 === 0) return "rise";
    if (n === 7 || n === 77) return "rain";
    return ["rain", "burst", "rise"][n % 3];
  }
  function emojisFor(n, acc) {
    if (n === 22) return [acc === "ar" ? "🦢" : "🦆", acc === "ar" ? "🦢" : "🦆", "✨"];
    if (EMOJI[n]) return EMOJI[n];
    const i = n % DEF.length; return [DEF[i], DEF[(i + 1) % DEF.length], DEF[(i + 2) % DEF.length]];
  }

  function add(p) { p.l = p.max = p.l || 120; p.rot = p.rot || 0; p.vr = p.vr || 0; parts.push(p); }
  function emojiP(x, y, vx, vy, g, s, life) { add({ x, y, vx, vy, g, s, ch: pickEmo(), l: life, vr: rnd(-0.05, 0.05) }); }
  function dotP(x, y, vx, vy, g, life, c) { add({ x, y, vx, vy, g, s: rnd(3, 7), c, l: life }); }
  function burst(n, cxp, cyp) {
    for (let i = 0; i < n; i++) { const a = rnd(0, Math.PI * 2), v = rnd(5, 17); emojiP(cxp, cyp, Math.cos(a) * v, Math.sin(a) * v, 0.14, rnd(32, 72), rnd(70, 110)); }
  }
  function firework(x, y) {
    const c = COLORS[Math.floor(Math.random() * COLORS.length)];
    for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, v = rnd(2.5, 8); dotP(x, y, Math.cos(a) * v, Math.sin(a) * v, 0.05, rnd(55, 85), c); }
    for (let i = 0; i < 3; i++) emojiP(x, y, rnd(-3, 3), rnd(-5, 0), 0.08, rnd(30, 50), 80);
  }

  function loop(ts) {
    const t = ts - t0, W = cv.width, H = cv.height;
    cx.clearRect(0, 0, W, H);
    if (style === "rain" && ts - last > 55) { last = ts; emojiP(rnd(0, W), -50, rnd(-1, 1), rnd(3, 7), 0.02, rnd(28, 64), 400); }
    if (style === "shake" && ts - last > 140) { last = ts; emojiP(rnd(0, W), -50, rnd(-1, 1), rnd(2, 5), 0.02, rnd(28, 60), 400); }
    if (style === "rise" && ts - last > 50) { last = ts; emojiP(rnd(0, W), H + 50, rnd(-1, 1), -rnd(3, 8), -0.01, rnd(26, 60), 400); }
    if (style === "burst" && t > 100 && !last) { last = 1; burst(55, W / 2, H / 2); }
    if (style === "burst" && t > 1500 && !burst2) { burst2 = true; burst(40, W / 2, H / 2); }
    if (style === "fireworks" && t > nextFw) { nextFw = t + rnd(250, 520); firework(rnd(W * 0.12, W * 0.88), rnd(H * 0.1, H * 0.55)); }
    if (style === "shake") {
      [0, 900, 1500].forEach((at, i) => { if (t > at && !shakeFlash[i]) shakeFlash[i] = ts; });
      shakeFlash.forEach(s => { if (s) { const a = 0.55 - (ts - s) / 350; if (a > 0) { cx.fillStyle = `rgba(255,255,255,${a})`; cx.fillRect(0, 0, W, H); } } });
    }
    parts = parts.filter(p => p.l-- > 0 && p.y < H + 120 && p.y > -160);
    for (const p of parts) {
      p.vx *= 0.995; p.vy += p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      cx.globalAlpha = Math.max(0, Math.min(1, p.l / 25));
      if (p.ch) { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.font = p.s + "px serif"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText(p.ch, 0, 0); cx.restore(); }
      else { cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, p.s, 0, 7); cx.fill(); }
    }
    cx.globalAlpha = 1;
    raf = requestAnimationFrame(loop);
  }

  function stop() { if (root) root.classList.remove("on"); if (raf) cancelAnimationFrame(raf); raf = null; parts = []; }
  function hide() { if (!root) return; clearTimeout(tHide); root.classList.remove("vis"); clearTimeout(tFade); tFade = setTimeout(stop, 480); }

  window.fxShow = function (n, acc, ms) {
    try {
      build(); clearTimeout(tHide); clearTimeout(tFade);
      acc = acc || "ar"; ms = ms || 4500;
      const nk = typeof nick === "function" ? nick(acc, n) : "";
      topEl.textContent = n === 31 ? "¡Nochevieja!" : "Bola número";
      ballTxt.textContent = n;
      nickEl.textContent = nk ? cap(nk) : (typeof words === "function" ? cap(words(n)) : "");
      style = pickStyle(n); emo = emojisFor(n, acc);
      ball.className = "fx-ball" + (n === 13 ? " shake" : ""); void ball.offsetWidth;
      nickEl.style.animation = "none"; void nickEl.offsetWidth; nickEl.style.animation = "";
      root.classList.add("on"); void root.offsetWidth; root.classList.add("vis");
      size(); parts = []; last = 0; burst2 = false; nextFw = 0; shakeFlash = [0, 0, 0]; t0 = performance.now();
      if (raf) cancelAnimationFrame(raf);
      raf = reduced() ? null : requestAnimationFrame(loop);
      tHide = setTimeout(hide, ms);
    } catch (e) { /* la animación nunca debe romper el bingo */ }
  };
  window.fxHide = hide;
})();
