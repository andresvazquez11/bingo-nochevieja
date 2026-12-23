"use strict";
/* Historias de la bola grande: cada vez que sale una bola le pasa algo distinto (se esconde del gato, sale de una chistera,
   la pescan, cae un casco, se despierta con un despertador…). Todo con la Web Animations API y emojis, sin imágenes.
   BolaHistorias.play(ballEl, numero[, idEscena])  -> arranca una historia (devuelve el nombre)
   BolaHistorias.lista                            -> [{id, nombre}] para el botón de probar */
(function () {
  const E = (css) => { const e = document.createElement("div"); Object.assign(e.style, css); return e; };

  function play(ball, n, forzada) {
    const wrap = ball.parentElement, S = ball.offsetWidth || 260;
    wrap.style.position = "relative";
    let st = wrap.querySelector(".bhStage");
    if (!st) { st = E({ position: "absolute", pointerEvents: "none", zIndex: 6 }); st.className = "bhStage"; wrap.appendChild(st); }
    if (st._t) { clearTimeout(st._t); } st.innerHTML = "";
    Object.assign(st.style, { left: ball.offsetLeft + "px", top: ball.offsetTop + "px", width: S + "px", height: S + "px" });
    ball.getAnimations().forEach(a => a.cancel());

    const prop = (txt, size, css) => {
      const e = E(Object.assign({ position: "absolute", left: "50%", top: "50%", width: size + "px", height: size + "px", margin: `${-size / 2}px 0 0 ${-size / 2}px`,
        fontSize: size * 0.8 + "px", lineHeight: size + "px", textAlign: "center", willChange: "transform,opacity", opacity: 0 }, css || {}));
      e.textContent = txt; st.appendChild(e); return e;
    };
    const bubble = (txt, x, y, delay, dur) => {
      const e = E({ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", background: "#fff", color: "#1a1208", fontWeight: 800,
        fontSize: Math.max(13, S * 0.075) + "px", padding: "4px 12px", borderRadius: "14px", whiteSpace: "nowrap", boxShadow: "0 3px 10px #0006", opacity: 0, zIndex: 9 });
      e.textContent = txt; st.appendChild(e);
      e.animate([{ opacity: 0, transform: `translate(calc(-50% + ${x}px),calc(-50% + ${y + 10}px)) scale(.5)` }, { opacity: 1, offset: .2, transform: `translate(calc(-50% + ${x}px),calc(-50% + ${y}px)) scale(1)` },
        { opacity: 1, offset: .8, transform: `translate(calc(-50% + ${x}px),calc(-50% + ${y}px)) scale(1)` }, { opacity: 0, transform: `translate(calc(-50% + ${x}px),calc(-50% + ${y - 8}px)) scale(.9)` }],
        { duration: dur || 900, delay: delay || 0, fill: "both" });
    };
    const an = (e, kf, o) => e.animate(kf, Object.assign({ fill: "both", easing: "linear" }, o));
    const bola = (kf, o) => ball.animate(kf, Object.assign({ fill: "backwards", easing: "ease-out" }, o));
    const T = (x, y, extra) => `translate(${x}px,${y}px)${extra ? " " + extra : ""}`;
    const sparks = (delay, emoji, k) => { for (let i = 0; i < (k || 6); i++) { const a = (i / (k || 6)) * 6.283, r = S * 0.75;
      const e = prop(emoji || "✨", S * 0.18); an(e, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, offset: .3, transform: T(Math.cos(a) * r * .5, Math.sin(a) * r * .5, "scale(1.2)") }, { opacity: 0, transform: T(Math.cos(a) * r, Math.sin(a) * r, "scale(.6)") }], { duration: 700, delay: delay + i * 20 }); } };

    const ESC = {
      caer: { nombre: "Cae y rebota", d: 1100, run() {
        bola([{ transform: T(0, -S * .9, "scale(.6) rotate(-300deg)"), opacity: 0 }, { offset: .38, transform: "scale(1.1,.9)", opacity: 1 }, { offset: .55, transform: T(0, -S * .15, "scale(.96,1.05)") },
          { offset: .72, transform: "scale(1.05,.95)" }, { offset: .86, transform: T(0, -S * .04) }, { transform: "none" }], { duration: 1050, easing: "cubic-bezier(.3,.7,.4,1)" });
        const p = prop("💨", S * .3); an(p, [{ opacity: 0, transform: T(-S * .45, S * .5) }, { opacity: .8, offset: .3, transform: T(-S * .5, S * .45) }, { opacity: 0, transform: T(-S * .6, S * .35) }], { duration: 500, delay: 400 }); } },
      derrape: { nombre: "Llega derrapando", d: 1500, run() {
        bola([{ transform: T(-S * 2, 0, "rotate(0)") }, { offset: .55, transform: T(S * .1, 0, "rotate(900deg)") }, { offset: .7, transform: T(-S * .06, 0, "rotate(960deg) scale(1.15,.88)") }, { offset: .85, transform: T(S * .02, 0, "rotate(1000deg) scale(.97,1.03)") }, { transform: T(0, 0, "rotate(1080deg)") }], { duration: 1300, easing: "cubic-bezier(.2,.8,.3,1)" });
        const p = prop("💨", S * .35); an(p, [{ opacity: 0, transform: T(-S * .9, S * .3) }, { opacity: .9, offset: .4, transform: T(-S * .55, S * .3) }, { opacity: 0, transform: T(-S * .4, S * .2) }], { duration: 700, delay: 600 });
        bubble("¡Frenooo!", 0, -S * .62, 450, 900); } },
      chistera: { nombre: "Sale de una chistera", d: 1900, run() {
        const h = prop("🎩", S * .85); an(h, [{ opacity: 0, transform: T(0, S * .55, "scale(.4)") }, { opacity: 1, offset: .15, transform: T(0, S * .55, "scale(1)") }, { opacity: 1, offset: .85, transform: T(0, S * .55) }, { opacity: 0, transform: T(0, S * .65) }], { duration: 1800 });
        bola([{ transform: T(0, S * .55, "scale(.15) rotate(0)"), opacity: 0 }, { offset: .5, transform: T(0, -S * .25, "scale(1.15) rotate(300deg)"), opacity: 1 }, { transform: "none" }], { duration: 1000, delay: 450, easing: "cubic-bezier(.3,1.4,.5,1)" });
        sparks(650); bubble("¡Tachán!", 0, -S * .7, 800, 900); } },
      huevo: { nombre: "Rompe un huevo", d: 2000, run() {
        const h = prop("🥚", S * .85); an(h, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, offset: .1, transform: "scale(1)" }, { transform: "rotate(-10deg)", offset: .2 }, { transform: "rotate(10deg)", offset: .3 }, { transform: "rotate(-14deg) scale(1.05)", offset: .42 }, { transform: "rotate(14deg) scale(1.05)", offset: .54 }, { transform: "rotate(0) scale(1.15)", offset: .62 }, { opacity: 1, offset: .62 }, { opacity: 0, transform: "scale(1.5)" }], { duration: 1200 });
        bola([{ transform: "scale(.1)", opacity: 0 }, { offset: .5, transform: "scale(1.2)", opacity: 1 }, { transform: "none" }], { duration: 800, delay: 1000, easing: "cubic-bezier(.3,1.5,.5,1)" });
        const b = prop("💥", S * .7); an(b, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, offset: .3, transform: "scale(1.2)" }, { opacity: 0, transform: "scale(1.5)" }], { duration: 600, delay: 1000 });
        bubble("¡Pío!", S * .1, -S * .7, 1100, 800); } },
      pesca: { nombre: "La pescan con una caña", d: 2200, run() {
        const rod = prop("🎣", S * .6); an(rod, [{ opacity: 0, transform: T(S * .55, -S * .85) }, { opacity: 1, offset: .1, transform: T(S * .55, -S * .85) }, { opacity: 1, offset: .85, transform: T(S * .5, -S * .88, "rotate(-8deg)") }, { opacity: 0, transform: T(S * .5, -S * 1.1) }], { duration: 2100 });
        const ln = E({ position: "absolute", left: "50%", top: -S * 1.0 + "px", width: "3px", marginLeft: "-1px", background: "#e8e8e8", transformOrigin: "top", height: S * 1.9 + "px", opacity: 0 }); st.appendChild(ln);
        an(ln, [{ opacity: 1, height: S * 1.9 + "px" }, { opacity: 1, offset: .65, height: S * .5 + "px" }, { opacity: 1, offset: .8, height: S * .5 + "px", transform: "translateY(0)" }, { opacity: 0, transform: T(0, S * .5) }], { duration: 1900, easing: "ease-in-out" });
        bola([{ transform: T(0, S * 1.4), opacity: 1 }, { offset: .65, transform: T(0, 0, "rotate(8deg)") }, { offset: .75, transform: T(0, -S * .06, "rotate(-6deg)") }, { offset: .9, transform: "rotate(3deg)" }, { transform: "none" }], { duration: 1500, easing: "ease-in-out" });
        bubble("¡Picó!", -S * .55, -S * .4, 900, 900); } },
      cohete: { nombre: "Sale disparada y baja en paracaídas", d: 2400, run() {
        bola([{ transform: T(0, S * 1.3, "scale(.6)"), opacity: 1 }, { offset: .2, transform: T(0, -S * 1.5, "scale(.5)"), opacity: 1 }, { offset: .21, opacity: 0, transform: T(0, -S * 1.6, "scale(.5)") }, { offset: .3, opacity: 1, transform: T(0, -S * 1.2) },
          { offset: .62, transform: T(S * .1, -S * .4, "rotate(6deg)") }, { offset: .8, transform: T(-S * .08, -S * .1, "rotate(-5deg)") }, { transform: "none" }], { duration: 2200, easing: "ease-in-out" });
        const f = prop("🔥", S * .35); an(f, [{ opacity: 0, transform: T(0, S * 1.6) }, { opacity: 1, offset: .2, transform: T(0, S * .6) }, { opacity: 0, transform: T(0, -S * 1.7) }], { duration: 450 });
        const p = prop("🪂", S * .75); an(p, [{ opacity: 0, transform: T(0, -S * 1.9) }, { opacity: 0, offset: .28 }, { opacity: 1, offset: .3, transform: T(0, -S * 1.8) }, { opacity: 1, offset: .62, transform: T(S * .1, -S * .95, "rotate(6deg)") }, { opacity: 1, offset: .8, transform: T(-S * .08, -S * .65, "rotate(-5deg)") }, { opacity: 0, transform: T(0, -S * .6) }], { duration: 2200, easing: "ease-in-out" });
        bubble("¡Weeee!", S * .55, S * .3, 100, 700); } },
      gato: { nombre: "Se esconde de un gato", d: 2400, run() {
        bola([{ transform: T(S * 1.15, 0), opacity: 1 }, { offset: .1, transform: T(S * 1.15, 0, "scale(.9)") }, { offset: .15, transform: T(S * 1.15 + 3, 0) }, { offset: .2, transform: T(S * 1.15 - 3, 0) }, { offset: .25, transform: T(S * 1.15 + 3, 0) }, { offset: .3, transform: T(S * 1.15 - 3, 0) }, { offset: .35, transform: T(S * 1.15 + 3, 0) },
          { offset: .5, transform: T(S * 1.15, 0) }, { offset: .78, transform: T(0, -S * .12, "scale(1.05)") }, { transform: "none" }], { duration: 2200, easing: "ease-in-out" });
        const c = prop("🐱", S * .6); an(c, [{ opacity: 0, transform: T(-S * 1.3, S * .35) }, { opacity: 1, offset: .08, transform: T(-S * 1.2, S * .35) }, { opacity: 1, offset: .5, transform: T(S * .6, S * .3) }, { opacity: 1, offset: .75, transform: T(S * 1.5, S * .35) }, { opacity: 0, transform: T(S * 1.8, S * .35) }], { duration: 1500, delay: 150, easing: "linear" });
        bubble("¡Shhh!", S * .55, -S * .65, 100, 800); bubble("¡Uf!", 0, -S * .65, 1500, 700); } },
      puchero: { nombre: "Sale del puchero", d: 2000, run() {
        const o = prop("🍲", S * .95); an(o, [{ opacity: 0, transform: T(0, S * .55, "scale(.5)") }, { opacity: 1, offset: .12, transform: T(0, S * .55) }, { opacity: 1, offset: .85, transform: T(0, S * .55) }, { opacity: 0, transform: T(0, S * .6) }], { duration: 1900 });
        for (let i = 0; i < 4; i++) { const v = prop("♨️", S * .3); an(v, [{ opacity: 0, transform: T((i - 1.5) * S * .22, S * .2) }, { opacity: .85, offset: .3 }, { opacity: 0, transform: T((i - 1.5) * S * .3, -S * .5) }], { duration: 900, delay: 100 + i * 220 }); }
        bola([{ transform: T(0, S * .5, "scale(.4)"), opacity: 0 }, { offset: .5, transform: T(0, -S * .4, "scale(1.1) rotate(200deg)"), opacity: 1 }, { offset: .75, transform: T(0, 0, "scale(1.05,.95) rotate(340deg)") }, { transform: "none" }], { duration: 1100, delay: 500, easing: "cubic-bezier(.3,1.2,.5,1)" });
        bubble("¡Cuidao que quema!", 0, -S * .7, 800, 1000); } },
      burbuja: { nombre: "Sube en una burbuja", d: 2300, run() {
        const b = E({ position: "absolute", left: "50%", top: "50%", width: S * 1.2 + "px", height: S * 1.2 + "px", margin: -S * .6 + "px 0 0 " + -S * .6 + "px", borderRadius: "50%",
          background: "radial-gradient(circle at 30% 28%,rgba(255,255,255,.55),rgba(255,255,255,.08) 55%,rgba(150,220,255,.25))", border: "2px solid rgba(255,255,255,.55)", opacity: 0 }); st.appendChild(b);
        const path = [{ transform: T(0, S * 1.5, "scale(.4)") }, { offset: .3, transform: T(S * .12, S * .7, "scale(.9)") }, { offset: .55, transform: T(-S * .1, S * .25) }, { offset: .75, transform: T(S * .06, 0) }];
        an(b, path.map(k => Object.assign({ opacity: .95 }, k)).concat([{ opacity: 0, offset: 1, transform: T(0, 0, "scale(1.4)") }]), { duration: 1700, easing: "ease-in-out" });
        bola(path.map(k => Object.assign({}, k, { transform: k.transform.replace(/scale\([^)]*\)/, "") + " scale(.78)" })).concat([{ offset: 1, transform: "none" }]), { duration: 1700, easing: "ease-in-out" });
        const sp = prop("💦", S * .5); an(sp, [{ opacity: 0, transform: "scale(.5)" }, { opacity: 1, offset: .4, transform: "scale(1.2)" }, { opacity: 0, transform: "scale(1.6)" }], { duration: 600, delay: 1650 });
        bubble("¡Pop!", 0, -S * .7, 1650, 700); } },
      obrero: { nombre: "Se pone el casco y trabaja", d: 2500, run() {
        bola([{ transform: "scale(.2)", opacity: 0 }, { offset: .5, transform: "scale(1.1)", opacity: 1 }, { transform: "none" }], { duration: 400, easing: "cubic-bezier(.3,1.5,.5,1)" });
        const h = prop("⛑️", S * .55); an(h, [{ opacity: 0, transform: T(0, -S * 1.5) }, { opacity: 1, offset: .08, transform: T(0, -S * 1.4) }, { opacity: 1, offset: .22, transform: T(0, -S * .5) }, { offset: .27, transform: T(0, -S * .62) }, { offset: .31, transform: T(0, -S * .52) }, { opacity: 1, offset: .88, transform: T(0, -S * .52) }, { opacity: 0, transform: T(0, -S * .6) }], { duration: 2300, delay: 300 });
        const m = prop("🔨", S * .6); an(m, [{ opacity: 0, transform: T(S * .9, -S * .6, "rotate(0)") }, { opacity: 1, offset: .1 }, { offset: .2, transform: T(S * .55, -S * .7, "rotate(-60deg)") }, { offset: .24, transform: T(S * .3, -S * .45, "rotate(10deg)") }, { offset: .4, transform: T(S * .55, -S * .7, "rotate(-60deg)") }, { offset: .44, transform: T(S * .3, -S * .45, "rotate(10deg)") }, { opacity: 1, offset: .8 }, { opacity: 0, transform: T(S * .9, -S * .6) }], { duration: 2000, delay: 1000 });
        [1210, 1620].forEach(d => { ball.animate([{ transform: "none" }, { transform: "scale(1.06,.92)" }, { transform: "none" }], { duration: 160, delay: d }); });
        bubble("¡Toc!", S * .45, -S * .15, 1200, 450); bubble("¡Toc!", S * .5, -S * .3, 1600, 450); } },
      portal: { nombre: "Sale de un portal", d: 1900, run() {
        const r = prop("", S * 1.15, { borderRadius: "50%", background: "conic-gradient(from 0deg,#7c3aed,#22d3ee,#f472b6,#fde047,#7c3aed)", WebkitMask: "radial-gradient(circle,transparent 56%,#000 58%,#000 72%,transparent 74%)", mask: "radial-gradient(circle,transparent 56%,#000 58%,#000 72%,transparent 74%)" });
        an(r, [{ opacity: 0, transform: "scale(0) rotate(0)" }, { opacity: 1, offset: .25, transform: "scale(1) rotate(260deg)" }, { opacity: 1, offset: .7, transform: "scale(1) rotate(560deg)" }, { opacity: 0, transform: "scale(.1) rotate(900deg)" }], { duration: 1800, easing: "ease-in-out" });
        bola([{ transform: "scale(.05) rotate(540deg)", opacity: 0 }, { offset: .6, transform: "scale(1.18) rotate(-20deg)", opacity: 1 }, { transform: "none" }], { duration: 900, delay: 500, easing: "cubic-bezier(.3,1.3,.5,1)" });
        bubble("¡Zzzap!", 0, -S * .75, 600, 900); } },
      piscina: { nombre: "Salta de la piscina", d: 2100, run() {
        for (let i = -1; i <= 1; i++) { const w = prop("🌊", S * .6); an(w, [{ opacity: 0, transform: T(i * S * .5, S * .95) }, { opacity: 1, offset: .1, transform: T(i * S * .5, S * .75) }, { opacity: 1, offset: .86, transform: T(i * S * .5 + S * .06, S * .75) }, { opacity: 0, transform: T(i * S * .5, S * .95) }], { duration: 1900, delay: i * 40 }); }
        bola([{ transform: T(0, S * 1.0, "scale(.7)"), opacity: 0 }, { offset: .12, transform: T(0, S * .8, "scale(.8)"), opacity: 1 }, { offset: .45, transform: T(0, -S * .55, "rotate(300deg)") }, { offset: .75, transform: T(0, 0, "rotate(360deg) scale(1.1,.9)") }, { offset: .88, transform: T(0, -S * .08, "rotate(360deg)") }, { transform: "none" }], { duration: 1500, easing: "cubic-bezier(.3,.6,.4,1)" });
        const s1 = prop("💦", S * .55); an(s1, [{ opacity: 0, transform: T(0, S * .6, "scale(.4)") }, { opacity: 1, offset: .3, transform: T(0, S * .3, "scale(1.2)") }, { opacity: 0, transform: T(0, S * .1, "scale(1.4)") }], { duration: 600, delay: 100 });
        const s2 = prop("💦", S * .55); an(s2, [{ opacity: 0, transform: T(0, S * .3, "scale(.4)") }, { opacity: 1, offset: .3, transform: T(0, S * .15, "scale(1.2)") }, { opacity: 0, transform: T(0, 0, "scale(1.4)") }], { duration: 600, delay: 1050 });
        bubble("¡Chof!", S * .5, -S * .55, 1100, 700); } },
      baile: { nombre: "Baila con música", d: 2200, run() {
        const a = prop("💃", S * .65), b = prop("🕺", S * .65);
        an(a, [{ opacity: 0, transform: T(-S * 1.02, S * .15, "rotate(-12deg)") }, { opacity: 1, offset: .1 }, { transform: T(-S * 1.02, S * .15, "rotate(12deg)"), offset: .3 }, { transform: T(-S * 1.02, S * .15, "rotate(-12deg)"), offset: .5 }, { transform: T(-S * 1.02, S * .15, "rotate(12deg)"), offset: .7 }, { opacity: 1, offset: .88 }, { opacity: 0 }], { duration: 2000 });
        an(b, [{ opacity: 0, transform: T(S * 1.02, S * .15, "rotate(12deg)") }, { opacity: 1, offset: .1 }, { transform: T(S * 1.02, S * .15, "rotate(-12deg)"), offset: .3 }, { transform: T(S * 1.02, S * .15, "rotate(12deg)"), offset: .5 }, { transform: T(S * 1.02, S * .15, "rotate(-12deg)"), offset: .7 }, { opacity: 1, offset: .88 }, { opacity: 0 }], { duration: 2000 });
        for (let i = 0; i < 3; i++) { const m = prop(i % 2 ? "🎶" : "🎵", S * .3); an(m, [{ opacity: 0, transform: T((i - 1) * S * .5, S * .2) }, { opacity: 1, offset: .3 }, { opacity: 0, transform: T((i - 1) * S * .6, -S * .8) }], { duration: 1000, delay: 200 + i * 450 }); }
        bola([{ transform: "scale(.2)", opacity: 0 }, { offset: .12, transform: "scale(1)", opacity: 1 }, { offset: .25, transform: T(0, -S * .12, "rotate(-14deg)") }, { offset: .4, transform: T(0, 0, "rotate(14deg)") }, { offset: .55, transform: T(0, -S * .12, "rotate(-14deg)") }, { offset: .7, transform: T(0, 0, "rotate(14deg)") }, { offset: .85, transform: T(0, -S * .1, "rotate(360deg) scale(1.08)") }, { transform: "none" }], { duration: 2000, easing: "ease-in-out" });
        bubble("¡Olé!", 0, -S * .7, 1500, 700); } },
      pintor: { nombre: "La pinta un artista", d: 1900, run() {
        ball.style.willChange = "clip-path";
        bola([{ clipPath: "circle(0% at 0% 50%)" }, { clipPath: "circle(150% at 0% 50%)" }], { duration: 1200, easing: "ease-in-out", fill: "both" });
        const p = prop("🖌️", S * .6); an(p, [{ opacity: 0, transform: T(-S * .6, -S * .1, "rotate(-20deg)") }, { opacity: 1, offset: .1 }, { transform: T(-S * .2, S * .1, "rotate(10deg)"), offset: .35 }, { transform: T(S * .2, -S * .1, "rotate(-15deg)"), offset: .65 }, { opacity: 1, offset: .75, transform: T(S * .6, S * .1, "rotate(10deg)") }, { opacity: 0, transform: T(S * .7, S * .2) }], { duration: 1500, easing: "ease-in-out" });
        const c = prop("🎨", S * .5); an(c, [{ opacity: 0, transform: T(S * .7, S * .55) }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1700 });
        bubble("¡Una obra de arte!", 0, -S * .72, 1000, 900); } },
      despertador: { nombre: "Se duerme y la despierta el despertador", d: 2600, run() {
        bola([{ transform: T(0, S * .12, "rotate(-22deg) scale(.94)"), opacity: .55 }, { offset: .5, transform: T(0, S * .14, "rotate(-20deg) scale(.95)"), opacity: .55 }, { offset: .55, transform: T(0, S * .12, "rotate(-22deg) scale(.94)"), opacity: .6 },
          { offset: .62, transform: T(0, -S * .55, "rotate(10deg) scale(1.08,.96)"), opacity: 1 }, { offset: .78, transform: T(0, 0, "rotate(0) scale(1.05,.95)") }, { offset: .9, transform: T(0, -S * .06) }, { transform: "none" }], { duration: 2300, easing: "ease-in-out" });
        for (let i = 0; i < 3; i++) { const z = prop("💤", S * .32); an(z, [{ opacity: 0, transform: T(S * .35 + i * S * .08, -S * .1) }, { opacity: 1, offset: .3 }, { opacity: 0, transform: T(S * .5 + i * S * .1, -S * .75) }], { duration: 700, delay: i * 400 }); }
        const r = prop("⏰", S * .55); an(r, [{ opacity: 0, transform: T(-S * .75, -S * .55) }, { opacity: 1, offset: .08 }, { transform: T(-S * .75, -S * .55, "rotate(-18deg)"), offset: .2 }, { transform: T(-S * .75, -S * .55, "rotate(18deg)"), offset: .3 }, { transform: T(-S * .75, -S * .55, "rotate(-18deg)"), offset: .4 }, { transform: T(-S * .75, -S * .55, "rotate(18deg)"), offset: .5 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1200, delay: 1200 });
        bubble("¡RIIING!", -S * .55, -S * .85, 1300, 700); bubble("¡Ya voy!", S * .4, -S * .75, 1750, 700); } }
    };

    let id = forzada && ESC[forzada] ? forzada : pick();
    ESC[id].run();
    st._t = setTimeout(() => { st.innerHTML = ""; ball.style.willChange = ""; }, ESC[id].d + 400);
    return ESC[id].nombre;
  }

  const DUR = { caer: 1100, derrape: 1500, chistera: 1900, huevo: 2000, pesca: 2200, cohete: 2400, gato: 2400, puchero: 2000, burbuja: 2300, obrero: 2500, portal: 1900, piscina: 2100, baile: 2200, pintor: 1900, despertador: 2600 };
  const IDS = Object.keys(DUR);
  function pick() { if (window.Reparto) return Reparto.elige(IDS, k => "hist/" + k); const rec = (play._rec = play._rec || []); const L = IDS.filter(k => !rec.includes(k)); const id = L[Math.floor(Math.random() * L.length)]; rec.push(id); if (rec.length > 6) rec.shift(); return id; }
  if (!window.setBC) window.setBC = function (el, n) { const h = ["#e53935", "#fb8c00", "#fdd835", "#43a047", "#00acc1", "#1e88e5", "#5e35b1", "#d81b60", "#6d4c41"][Math.min(8, Math.floor((n - 1) / 10))], v = parseInt(h.slice(1), 16), r = v >> 16, g = (v >> 8) & 255, b = v & 255, mix = (k, t) => Math.round(k + (t - k) * 0.55);
    el.style.setProperty("--bc", h); el.style.setProperty("--bl", `rgb(${mix(r, 255)},${mix(g, 255)},${mix(b, 255)})`); el.style.setProperty("--bd", `rgb(${Math.round(r * .45)},${Math.round(g * .45)},${Math.round(b * .45)})`);
    el.style.setProperty("--b5", `rgba(${r},${g},${b},.55)`); el.style.setProperty("--b8", `rgba(${r},${g},${b},.8)`); el.style.setProperty("--b0", `rgba(${r},${g},${b},0)`); };
  window.BolaHistorias = { play, pick, dur: id => DUR[id] || 1500, ids: ["caer", "derrape", "chistera", "huevo", "pesca", "cohete", "gato", "puchero", "burbuja", "obrero", "portal", "piscina", "baile", "pintor", "despertador"] };
})();
