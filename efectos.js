"use strict";
/* Reparto: memoria única de lo que ya ha salido (frases, recortes, chistes, caras…). Se guarda en el navegador, así que dura entre partidas y al recargar.
   elige(lista, claves, peso): primero lo que no ha salido nunca (al azar); después, al azar entre el cuarto que más tiempo lleva sin salir.
   claves(x) = audio o audios que usa: si dos frases comparten un audio, cuentan como la misma. peso 2 = vuelve el doble de pronto (⭐). */
window.Reparto = (function () {
  const K = "bingo.reparto"; let M = null;
  const lee = () => { if (M) return M; try { M = JSON.parse(localStorage.getItem(K)); } catch (e) { } if (!M || !M.u) M = { t: 0, u: {} }; return M; };
  const guarda = () => { try { localStorage.setItem(K, JSON.stringify(M)); } catch (e) { } };
  function usa(ks) { const m = lee(); m.t++; ks.forEach(k => m.u[k] = m.t); guarda(); }
  function elige(L, claves, peso) {
    if (!L || !L.length) return null; const m = lee(), C = x => [].concat(claves(x));
    const E = L.map(x => ({ x, v: Math.min(...C(x).map(k => m.u[k] === undefined ? Infinity : m.t - m.u[k])) * (peso ? peso(x) : 1) }));
    let P = E.filter(e => e.v === Infinity); if (!P.length) P = E.sort((a, b) => b.v - a.v).slice(0, Math.max(1, Math.ceil(E.length / 4)));
    const x = P[Math.floor(Math.random() * P.length)].x; usa(C(x)); return x;
  }
  return { elige, usa, foto: u => "f/" + String(u).slice(-40) };
})();
/* Animación a pantalla completa cuando sale una bola.
   fxShow(n, acc, ms, {quick}) -> Promise que se resuelve cuando la bola ya se ve (para cantar justo entonces).
   Secuencia: 1) el bombo gira con bolas dentro  2) sale la bola y estalla  3) los dígitos cobran vida (ojos, brazos,
   piernas, sombreros) y bailan según el número  4) se cierra sola o al tocar.  quick = sin bombo (participantes).
   Necesita datos.js (nick, words, cap) cargado antes. */
(function () {
  const COLORS = ["#ffd24a", "#ff9f1c", "#ff5c7a", "#6ee7ff", "#b388ff", "#3ddc97", "#ffffff"];
  const DEF_EM = ["🎉", "🎊", "✨", "🥂", "🎆", "🍾", "⭐", "🎈", "🔔"];
  const reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Personalidad de cada número: anim (baile), acc (sombreros), eyes (emoji sobre los ojos), mouth, legs, em (partículas),
     style (efecto de fondo), cross (emoji que cruza la pantalla), sweat (gotas de sudor). */
  const T = {
    1: { anim: "hop", acc: ["🥇", ""], em: ["☝️", "⭐", "🥇"], style: "rain" },
    7: { anim: "cool", eyes: "🕶️", acc: ["", ""], em: ["🪙", "🍀", "⭐"], style: "rain", mouth: "smile" },
    11: { anim: "walk", legs: "big", acc: ["", ""], em: ["🦵", "✨", "👠"], style: "burst", mouth: "big" },
    13: { anim: "shiver", mouth: "o", acc: ["", ""], em: ["⚡", "🪞", "🌩️"], style: "shake", cross: "🐈‍⬛", sweat: true },
    15: { anim: "twirl", acc: ["👑", "🎀"], em: ["💗", "🎀", "💃"], style: "rise", mouth: "big" },
    18: { anim: "bounce", acc: ["🥳", "🎉"], em: ["🎂", "🎈", "🎉"], style: "rise", mouth: "big" },
    20: { anim: "party", acc: ["🥂", "🍾"], em: ["🍾", "🥂", "🫧"], style: "rise", mouth: "big" },
    21: { anim: "flip", acc: ["", ""], em: ["🃏", "♠️", "♥️", "♣️"], style: "rain" },
    22: { anim: "swim", acc: ["", ""], em: ["swan", "💦", "✨"], style: "waves", cross: "swan", mouth: "smile" },
    24: { anim: "tick", acc: ["⏰", ""], em: ["🕐", "⏰", "🕛"], style: "rain" },
    25: { anim: "hop", acc: ["🥈", "💍"], em: ["💍", "🥈", "✨"], style: "rain" },
    31: { anim: "party", acc: ["🎩", "🥳"], em: ["🎆", "🥂", "🎇"], style: "fireworks", cross: "🍾", mouth: "big" },
    33: { anim: "float", acc: ["😇", "😇"], em: ["✨", "😇", "🕊️"], style: "rise" },
    42: { anim: "float", acc: ["", ""], em: ["🌌", "🐬", "⭐"], style: "rise", cross: "🐬" },
    45: { anim: "seesaw", acc: ["", ""], em: ["⚖️", "🎯"], style: "rain" },
    50: { anim: "party", acc: ["🏅", "🎉"], em: ["🏅", "🎉", "⭐"], style: "burst", mouth: "big" },
    69: { anim: "sway", acc: ["", ""], em: ["😏", "🔥", "💋"], style: "rise", mouth: "wink" },
    77: { anim: "swing", acc: ["", ""], em: ["🪓", "🪓", "✨"], style: "burst" },
    88: { anim: "ball", acc: ["", ""], em: ["⚪", "🎱", "✨"], style: "burst", mouth: "big", legs: "none" },
    90: { anim: "sway", acc: ["👓", "🎩"], em: ["👴", "🎉", "🎆"], style: "fireworks", mouth: "big" }
  };
  const ANIMS = ["bounce", "spin", "sway", "hop", "party"], HATS = ["🎩", "👑", "🎀", "🧢", "🎓", "🥳"];
  function theme(n, acc) {
    const i = n % DEF_EM.length;
    const base = {
      anim: ANIMS[n % 5], acc: n % 4 === 0 ? ["", ""] : [HATS[n % 6], HATS[(n + 3) % 6]], mouth: n % 2 ? "smile" : "big",
      em: [DEF_EM[i], DEF_EM[(i + 1) % 9], DEF_EM[(i + 2) % 9]], style: n % 10 === 0 ? "rise" : ["rain", "burst", "rise"][n % 3], legs: "", eyes: "", sweat: false, cross: ""
    };
    const th = Object.assign(base, T[n] || {});
    const swan = acc === "ar" ? "🦢" : "🦆";
    th.em = th.em.map(e => e === "swan" ? swan : e); if (th.cross === "swan") th.cross = swan;
    return th;
  }

  let root, cv, cx, inEl, ball, charsEl, nickEl, topEl, raf = null, parts = [], timers = [], resolveReveal = null;
  let t0 = 0, last = 0, style = "burst", emo = ["🎉"], burst2 = false, nextFw = 0, flashes = [0, 0, 0], th = null, quick = false;
  let drum = [], cross = null, W = 0, H = 0;
  let musA = null, capEl, capKey = "", cineFacesKey = null, cineHist = (() => { try { return JSON.parse(localStorage.getItem("bingo.cineHist") || "[]"); } catch (e) { return []; } })(), cineAcc = 0, cineN = 0, cineLast = 0, cineI = null, cineP = null, cineCv = null, cineOn = false, cineSlow = false, cineLento = 0, cineDescanso = 0;

  const CSS = `
#fx{position:fixed;inset:0;z-index:1000;display:none;align-items:center;justify-content:center;cursor:pointer;opacity:0;transition:opacity .45s;overflow:hidden;
  background:radial-gradient(circle at 50% 45%,rgba(60,30,120,.55),rgba(8,4,24,.86));-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px)}
#fx.on{display:flex} #fx.vis{opacity:1}
#fx canvas{position:absolute;inset:0;width:100%;height:100%}
#fx .fx-in{position:relative;display:flex;flex-direction:column;align-items:center;gap:1.5vmin;text-align:center;pointer-events:none}
#fx .fx-top{font-family:var(--f-display,Georgia,serif);font-size:4vmin;letter-spacing:.6vmin;color:var(--gold,#f0d58a);font-weight:800;text-transform:uppercase;text-shadow:0 0 2vmin #ff9f1c;opacity:0;transition:opacity .4s}
#fx .fx-in.shown .fx-top{opacity:1}
#fx.cine{background:#05040a;-webkit-backdrop-filter:none;backdrop-filter:none}
#fx.cine .fx-in{position:absolute;inset:0;justify-content:space-between;padding:5vmin 0 6vmin;gap:0}
#fx.cine .fx-ball{display:none}
#fx.cine .fx-top{font-size:3.2vmin;text-shadow:0 .3vmin 1.2vmin #000}
#fx.cine .fx-nick{font-size:8vmin;margin:0;text-shadow:0 .5vmin 2.4vmin #000,0 0 1vmin #000}
#fx canvas.cinecv{z-index:0}
#fx .fx-cap{display:none}
#fx.cine .fx-cap{font-family:var(--f-body,system-ui,sans-serif);display:block;position:absolute;top:12vmin;left:5vw;right:5vw;text-align:center;font-size:5.2vmin;font-weight:800;color:#fff;line-height:1.15;opacity:0;transition:opacity .35s;text-shadow:0 .4vmin 1.6vmin #000,0 0 .8vmin #000;font-style:italic}
#fx.cine .fx-cap.on{opacity:1}
#fx.cine .fx-cap.tit{font-family:var(--f-display,Georgia,serif);font-size:8vmin;font-style:normal;font-weight:900;letter-spacing:.5vmin;color:var(--gold,#f0d58a);text-transform:uppercase;text-shadow:0 .5vmin 2vmin #000,0 0 3vmin #b45f06}
#fx.cine .fx-in.shown .nl{opacity:0;transform:translateY(3vmin)}
#fx.cine .fx-in.alive .nl{opacity:1;transform:none}
#fx .fx-ball{position:relative;width:56vmin;height:56vmin;display:flex;align-items:center;justify-content:center;opacity:0;transform:scale(0)}
#fx .fx-ball.enter{animation:fxIn .75s cubic-bezier(.2,1.5,.4,1) both}
#fx .sphere{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 32% 28%,var(--bl,#fff) 0%,var(--bl,#ffe9a3) 12%,var(--bc,var(--gold,#f0d58a)) 48%,var(--bd,#ff9f1c) 100%);
  box-shadow:0 0 12vmin var(--b8,#ff9f1caa),inset -3vmin -4vmin 8vmin #0003}
#fx .fx-ball.st{opacity:1;transform:none}
#fx .fx-ball.st:not(.alive) .chars{visibility:hidden}
#fx .fx-ball.st .sphere::before{content:"";position:absolute;inset:17%;border-radius:50%;background:radial-gradient(circle at 40% 36%,#fff,#e9e4d6);box-shadow:inset -1vmin -1.4vmin 3vmin #0002}
#fx .fx-ball.st .sphere::after{content:attr(data-n);position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:var(--nfs,19vmin);color:#1a1208;font-family:ui-rounded,system-ui,sans-serif}
#fx .fx-ball.alive .sphere{animation:sphereBurst .45s ease-out forwards}
#fx .chars{position:relative;display:flex;align-items:flex-end;justify-content:center;gap:.04em;font-size:var(--fs,34vmin);
  font-family:var(--f-display,"Cinzel",Georgia,serif);font-weight:900;line-height:1}
#fx .ch{position:relative;display:block;width:.62em;height:.8em}
#fx .ch .g{display:block;text-align:center;line-height:.8em;color:#2b1a00;transition:color .35s,text-shadow .35s}
#fx .fx-ball.alive .ch .g{color:var(--gold,#f0d58a);text-shadow:0 .035em 0 #b45f06,0 .07em 0 #7a3f00,0 0 .22em #ff9f1c}
#fx .eye{position:absolute;top:.17em;width:.12em;height:.15em;background:#fff;border:.012em solid #2b1a00;border-radius:50%;opacity:0;transform:scale(0);transition:opacity .25s,transform .35s cubic-bezier(.3,1.8,.5,1);overflow:hidden}
#fx .eye.l{left:.14em} #fx .eye.r{left:.36em}
#fx .eye b{position:absolute;left:.03em;top:.05em;width:.055em;height:.07em;background:#1a0f00;border-radius:50%;animation:look 2.6s infinite}
#fx .ball .eye{}
#fx .fx-ball.alive .eye{opacity:1;transform:scale(1);animation:blink 3s infinite}
#fx .mouth{position:absolute;left:.22em;top:.38em;width:.18em;height:.07em;border-bottom:.028em solid #2b1a00;border-radius:0 0 .12em .12em;opacity:0;transition:opacity .3s}
#fx .fx-ball.alive .mouth{opacity:1}
#fx .m-big .mouth{height:.12em;width:.2em;left:.21em;background:#7a1f00;border:.015em solid #2b1a00;border-radius:0 0 .2em .2em}
#fx .m-o .mouth{width:.08em;height:.1em;left:.27em;border:.025em solid #2b1a00;background:#5a1a00;border-radius:50%}
#fx .m-wink .mouth{height:.1em;background:#7a1f00;border:.015em solid #2b1a00;border-radius:0 0 .2em .2em}
#fx .m-wink .eye.r{height:.03em;top:.24em;border-radius:.02em}
#fx .arm,#fx .leg{position:absolute;opacity:0;background:var(--gold,#f0d58a);border-radius:.03em;transition:opacity .3s .15s;box-shadow:0 .01em 0 #b45f06}
#fx .fx-ball.alive .arm,#fx .fx-ball.alive .leg{opacity:1}
#fx .arm{top:.3em;width:.2em;height:.045em;transform-origin:50% 50%}
#fx .arm.l{left:-.17em;transform-origin:100% 50%;animation:armL .55s ease-in-out infinite alternate}
#fx .arm.r{right:-.17em;transform-origin:0 50%;animation:armR .55s ease-in-out infinite alternate .1s}
#fx .arm::after{content:"";position:absolute;top:-.012em;width:.07em;height:.07em;background:#fff;border-radius:50%;box-shadow:0 0 .02em #0006}
#fx .arm.l::after{left:-.04em} #fx .arm.r::after{right:-.04em}
#fx .leg{bottom:-.17em;width:.05em;height:.18em}
#fx .leg.l{left:.17em} #fx .leg.r{left:.4em}
#fx .leg::after{content:"";position:absolute;bottom:-.03em;left:-.03em;width:.12em;height:.055em;background:#ff5c7a;border-radius:.06em .06em .02em .02em}
#fx .legs-big .leg{height:.34em;bottom:-.33em;width:.06em}
#fx .legs-none .leg{display:none}
#fx .hat,#fx .shades,#fx .drop{position:absolute;font-style:normal;opacity:0;transition:opacity .3s .2s}
#fx .fx-ball.alive .hat,#fx .fx-ball.alive .shades,#fx .fx-ball.alive .drop{opacity:1}
#fx .hat{top:-.2em;left:50%;font-size:.3em;transform:translateX(-50%) rotate(-10deg);animation:hatBob .6s ease-in-out infinite alternate}
#fx .shades{top:.13em;left:50%;font-size:.34em;transform:translateX(-50%)}
#fx .drop{top:.08em;left:.55em;font-size:.16em;animation:dropFall 1s infinite}
#fx .fx-nick{font-family:var(--f-display,Georgia,serif);font-size:7vmin;font-weight:900;color:#fff;max-width:94vw;line-height:1.15;min-height:1.2em;text-shadow:0 0 3vmin #ff9f1c;margin-top:2.5vmin}
#fx .nl{display:inline-block;opacity:0;transform:translateY(3vmin);transition:opacity .35s,transform .35s}
#fx .fx-in.shown .nl{opacity:1;transform:none}
#fx .fx-in.alive .nl{animation:nlWave 1.3s ease-in-out infinite}
#fx .sp{display:inline-block;width:.3em}
/* bailes */
#fx .fx-ball.alive .ch{animation:var(--dance,chBounce) .65s ease-in-out infinite alternate;transform-origin:50% 90%}
#fx .fx-ball.alive .ch:nth-child(2){animation-delay:.18s}
#fx .a-bounce{--dance:chBounce} #fx .a-spin{--dance:chSpin} #fx .a-sway{--dance:chSway} #fx .a-hop{--dance:chHop}
#fx .a-party{--dance:chParty} #fx .a-cool{--dance:chCool} #fx .a-shiver{--dance:chShiver} #fx .a-twirl{--dance:chTwirl}
#fx .a-flip{--dance:chFlip} #fx .a-swim{--dance:chSwim} #fx .a-tick{--dance:chTick} #fx .a-walk{--dance:chWalk}
#fx .a-swing{--dance:chSwing} #fx .a-seesaw{--dance:chSeesaw} #fx .a-float{--dance:chFloat} #fx .a-ball{--dance:chBall}
#fx .a-shiver .fx-ball.alive .ch{animation-duration:.09s}
#fx .a-spin .fx-ball.alive .ch,#fx .a-twirl .fx-ball.alive .ch,#fx .a-flip .fx-ball.alive .ch{animation-duration:1.3s;animation-direction:normal;animation-timing-function:ease-in-out}
#fx .a-walk .leg.l{animation:legL .3s linear infinite alternate} #fx .a-walk .leg.r{animation:legR .3s linear infinite alternate}
#fx .a-walk .fx-ball.alive .ch{animation-duration:.3s}
@keyframes fxIn{0%{transform:scale(0) rotate(-300deg);opacity:0}70%{transform:scale(1.14) rotate(6deg);opacity:1}100%{transform:scale(1) rotate(0);opacity:1}}
@keyframes sphereBurst{0%{transform:scale(1);opacity:1}35%{transform:scale(1.15);opacity:1;filter:brightness(1.7)}100%{transform:scale(1.7);opacity:0}}
@keyframes look{0%,40%{transform:translate(0,0)}50%,70%{transform:translate(.03em,.01em)}80%,100%{transform:translate(-.02em,0)}}
@keyframes blink{0%,92%,100%{transform:scale(1)}95%{transform:scale(1,.1)}}
@keyframes armL{from{transform:rotate(-65deg)}to{transform:rotate(15deg)}}
@keyframes armR{from{transform:rotate(65deg)}to{transform:rotate(-15deg)}}
@keyframes legL{from{transform:rotate(-30deg)}to{transform:rotate(30deg)}}
@keyframes legR{from{transform:rotate(30deg)}to{transform:rotate(-30deg)}}
@keyframes hatBob{from{transform:translateX(-50%) rotate(-14deg)}to{transform:translateX(-50%) translateY(-.02em) rotate(10deg)}}
@keyframes dropFall{0%{transform:translateY(0);opacity:1}100%{transform:translateY(.4em);opacity:0}}
@keyframes nlWave{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.6vmin)}}
@keyframes chBounce{from{transform:translateY(0) scale(1.05,.92)}to{transform:translateY(-5vmin) scale(.95,1.06)}}
@keyframes chSpin{0%{transform:rotate(0)}60%,100%{transform:rotate(360deg)}}
@keyframes chSway{from{transform:rotate(-9deg)}to{transform:rotate(9deg)}}
@keyframes chHop{from{transform:translateY(0)}to{transform:translateY(-7vmin) rotate(6deg)}}
@keyframes chParty{0%{transform:translateY(0) rotate(-8deg)}50%{transform:translateY(-6vmin) rotate(8deg) scale(1.08)}100%{transform:translateY(0) rotate(-8deg)}}
@keyframes chCool{from{transform:translateY(0) rotate(-3deg)}to{transform:translateY(-2vmin) rotate(3deg)}}
@keyframes chShiver{from{transform:translate(-.8vmin,0) rotate(-2deg)}to{transform:translate(.8vmin,.4vmin) rotate(2deg)}}
@keyframes chTwirl{0%{transform:rotate(0) scale(1)}50%{transform:rotate(180deg) scale(1.12)}100%{transform:rotate(360deg) scale(1)}}
@keyframes chFlip{0%{transform:rotateY(0)}60%,100%{transform:rotateY(360deg)}}
@keyframes chSwim{from{transform:translateY(0) rotate(-5deg)}to{transform:translateY(-3vmin) rotate(5deg)}}
@keyframes chTick{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
@keyframes chWalk{from{transform:translateY(0)}to{transform:translateY(-1.8vmin)}}
@keyframes chSwing{from{transform:rotate(-24deg)}to{transform:rotate(24deg)}}
@keyframes chSeesaw{from{transform:rotate(-10deg) translateY(1vmin)}to{transform:rotate(10deg) translateY(-1vmin)}}
@keyframes chFloat{from{transform:translateY(0) rotate(-3deg)}to{transform:translateY(-4vmin) rotate(3deg)}}
@keyframes chBall{0%{transform:translateY(0) scale(1.15,.8)}50%{transform:translateY(-9vmin) scale(.92,1.1)}100%{transform:translateY(0) scale(1.15,.8)}}
#fx .peek{position:absolute;z-index:6;width:26vmin;height:26vmin;opacity:0;pointer-events:none;top:50%;margin-top:-13vmin}
#fx .favbg{position:absolute;inset:0;overflow:hidden;opacity:0;transition:opacity .9s;box-shadow:inset 0 0 25vmin 8vmin #000}
#fx .favbg::before{content:"";position:absolute;inset:-6vmin;background:var(--u) center/cover;filter:blur(3vmin) brightness(.55)}
#fx .favbg::after{content:"";position:absolute;inset:0;background:var(--u) center/contain no-repeat;transform:scale(.9);animation:favZoom 9s ease-out forwards}
#fx .favbg.in{opacity:.72}
@keyframes favZoom{to{transform:scale(1)}}
#fx .favcap{position:absolute;left:0;right:0;bottom:5vmin;z-index:7;text-align:center;color:#fff;font:800 6vmin "Bradley Hand","Segoe Script","Comic Sans MS",cursive;text-shadow:0 .4vmin 1.6vmin #000,0 0 3vmin #000;opacity:0;transition:opacity .6s .6s;padding:0 4vmin}
#fx .favcap.in{opacity:1}
#fx .favbig{position:absolute;z-index:6;width:var(--an,46vmin);background:#fff;padding:1.6vmin 1.6vmin 0;border-radius:.8vmin;box-shadow:0 2vmin 7vmin #000b,0 0 8vmin var(--gold,#f0d58a)77;top:50%;pointer-events:none;opacity:0}
#fx .favbig img{display:block;width:100%;aspect-ratio:var(--ar,4/5);object-fit:contain}
#fx .favbig span{display:block;font:700 4vmin "Bradley Hand","Segoe Script","Comic Sans MS",cursive;color:#222;text-align:center;padding:1.2vmin .5vmin 1.6vmin;min-height:2.4em;line-height:1.1}
#fx .favbig .tape{position:absolute;top:-2.2vmin;left:50%;width:14vmin;height:4vmin;margin-left:-7vmin;background:rgba(255,236,150,.85);transform:rotate(-3deg)}
#fx .favbig.l{left:4vmin;transform:translate(-130%,-50%) rotate(-18deg) scale(.5)} #fx .favbig.r{right:4vmin;transform:translate(130%,-50%) rotate(18deg) scale(.5)}
#fx .favbig.l.in{opacity:1;animation:favL .9s cubic-bezier(.2,1.3,.4,1) forwards,favWob 1.8s ease-in-out .9s infinite alternate}
#fx .favbig.r.in{opacity:1;animation:favR .9s cubic-bezier(.2,1.3,.4,1) forwards,favWob 1.6s ease-in-out .9s infinite alternate-reverse}
@keyframes favL{to{transform:translate(0,-50%) rotate(-7deg) scale(1)}} @keyframes favR{to{transform:translate(0,-50%) rotate(7deg) scale(1)}}
@keyframes favWob{from{margin-top:-1.5vmin}to{margin-top:1.5vmin}}
#fx .peek img{width:100%;height:100%;object-fit:cover;display:block;border-radius:50%;border:1vmin solid #fff;box-shadow:0 1.5vmin 5vmin #000a,0 0 6vmin var(--gold,#f0d58a)88;box-sizing:border-box}
#fx .peek .pn{position:absolute;top:100%;margin-top:-2vmin;white-space:nowrap;background:var(--gold,#f0d58a);color:#2a1a00;padding:.7vmin 2.6vmin;border-radius:99px;font:800 4.6vmin system-ui,sans-serif;box-shadow:0 .8vmin 2.4vmin #0008;z-index:2}
#fx .peek.l .pn{left:0} #fx .peek.r .pn{right:0}
#fx .peek.l{left:2vmin;transform:translateX(-120%) rotate(-25deg) scale(.4)} #fx .peek.r{right:2vmin;transform:translateX(120%) rotate(25deg) scale(.4)}
#fx .peek.l.in{opacity:1;animation:peekL .9s cubic-bezier(.2,1.4,.4,1) forwards,peekWob 1.6s ease-in-out .9s infinite alternate}
#fx .peek.r.in{opacity:1;animation:peekR .9s cubic-bezier(.2,1.4,.4,1) forwards,peekWob 1.4s ease-in-out .9s infinite alternate-reverse}
}
#fx .peek.gone{animation:none!important;opacity:0!important;transition:opacity .35s,transform .45s}
#fx .peek.l.gone{transform:translateX(-130%) rotate(-25deg) scale(.4)!important} #fx .peek.r.gone{transform:translateX(130%) rotate(25deg) scale(.4)!important}
#fx .peek.big{width:40vmin;height:40vmin;margin-top:-20vmin}
#fx .peek.big img{border-color:var(--gold,#f0d58a);box-shadow:0 2vmin 7vmin #000b,0 0 10vmin var(--gold,#f0d58a)}
#fx .peek.big .pn{font-size:6.4vmin}
#fx .peek.big.in{animation-name:peekL,peekWobB} #fx .peek.r.big.in{animation-name:peekR,peekWobB}
@keyframes peekWobB{from{margin-top:-22vmin}to{margin-top:-17.5vmin}}
@keyframes peekL{to{transform:translateX(0) rotate(-8deg) scale(1)}} @keyframes peekR{to{transform:translateX(0) rotate(8deg) scale(1)}}
@keyframes peekLP{to{transform:translateY(0) rotate(-8deg) scale(1)}} @keyframes peekRP{to{transform:translateY(0) rotate(8deg) scale(1)}} @keyframes peekWobP{from{margin-top:0}to{margin-top:2vmin}} @keyframes favLP{to{transform:translateY(0) rotate(-6deg) scale(1)}} @keyframes favRP{to{transform:translateY(0) rotate(6deg) scale(1)}}
@keyframes peekWob{from{margin-top:-14.5vmin}to{margin-top:-11.5vmin}}
@media (max-aspect-ratio:1/1){   /* pantalla vertical (móvil): caras y fotos grandes arriba y abajo, nunca encima del número del centro */
  #fx .peek,#fx .peek.big{top:auto;margin-top:0;width:24vmin;height:24vmin}
  #fx .peek.l{top:6vh;left:50%;right:auto;margin-left:-12vmin;transform:translateY(-160%) rotate(-12deg) scale(.4)}
  #fx .peek.r{bottom:12vh;right:auto;left:50%;margin-left:-12vmin;transform:translateY(160%) rotate(12deg) scale(.4)}
  #fx .peek.l.in,#fx .peek.l.big.in{animation:peekLP .9s cubic-bezier(.2,1.4,.4,1) forwards,peekWobP 1.6s ease-in-out .9s infinite alternate}
  #fx .peek.r.in,#fx .peek.r.big.in{animation:peekRP .9s cubic-bezier(.2,1.4,.4,1) forwards,peekWobP 1.4s ease-in-out .9s infinite alternate-reverse}
  #fx .peek.l.gone{transform:translateY(-160%) rotate(-12deg) scale(.4)!important} #fx .peek.r.gone{transform:translateY(160%) rotate(12deg) scale(.4)!important}
  #fx .favbig{width:calc(var(--an,46vmin)*.58);top:auto}
  #fx .favbig.l{top:3vh;left:50%;right:auto;margin-left:calc(var(--an,46vmin)*-.29);transform:translateY(-140%) rotate(-10deg) scale(.5)}
  #fx .favbig.r{bottom:3vh;right:auto;left:50%;margin-left:calc(var(--an,46vmin)*-.29);transform:translateY(140%) rotate(10deg) scale(.5)}
  #fx .favbig.l.in{animation:favLP .9s cubic-bezier(.2,1.3,.4,1) forwards,peekWobP 1.8s ease-in-out .9s infinite alternate}
  #fx .favbig.r.in{animation:favRP .9s cubic-bezier(.2,1.3,.4,1) forwards,peekWobP 1.6s ease-in-out .9s infinite alternate-reverse}
}
@media (prefers-reduced-motion:reduce){#fx .fx-ball.alive .ch,#fx .arm,#fx .hat{animation:none}}`;

  function build() {
    if (root) return;
    const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    root = document.createElement("div"); root.id = "fx";
    root.innerHTML = '<canvas></canvas><div class="fx-in"><div class="fx-top"></div><div class="fx-cap"></div><div class="fx-ball"><div class="sphere"></div><div class="chars"></div></div><div class="fx-nick"></div></div>';
    document.body.appendChild(root);
    cv = root.querySelector("canvas"); cx = cv.getContext("2d");
    inEl = root.querySelector(".fx-in"); ball = root.querySelector(".fx-ball"); charsEl = root.querySelector(".chars");
    nickEl = root.querySelector(".fx-nick"); topEl = root.querySelector(".fx-top"); capEl = root.querySelector(".fx-cap");
    root.addEventListener("click", hide);
    addEventListener("keydown", e => { if (e.key === "Escape") hide(); });
    addEventListener("resize", size);
  }
  /* ---- modo cinematográfico (solo el Mac): escena 3D en WebGL con three.js, cargada en segundo plano ---- */
  window.fxCineObj = () => cineI;
  // ¿Puede salir ya una película? Si no (aún cargando, equipo lento, apagadas), la bola la canta uno de nosotros en vez de salir el bombo antiguo.
  window.fxCineLista = () => {
    if (!cineI || cineSlow || window.FX_CINE === false || reduced()) return false; if (cineDescanso > 0) { cineDescanso--; return false; }
    const e = window.FX_CINE_ESC || "auto"; return cineI.ids.includes(e) ? cineI.listas.has(e) : cineCola().slice(0, 4).some(k => cineI.listas.has(k));
  };
  window.fxCinePrep = function () {
    if (cineP || cineSlow) return cineP;
    try {
      build(); const c = document.createElement("canvas"); c.className = "cinecv"; root.insertBefore(c, root.firstChild); cineCv = c;
      cineP = import("./cine/cine.js?v=20261223d").then(m => { cineI = m.createCine(c, { width: innerWidth, height: innerHeight, bars: 0, pixelRatio: 1, number: 34 }); cineI.warm(cineCola); return cineI; })
        .catch(e => { cineP = null; cineI = null; if (cineCv) { cineCv.remove(); cineCv = null; } console.warn("[cine]", e); });
    } catch (e) { console.warn("[cine]", e); }
    return cineP;
  };
  let musTok = 0;
  function musicaStop(ms) { musTok++; const a = musA; musA = null; window.FX_MUSON = false; if (!a) return; const v0 = a.volume, t0m = performance.now(); (function f() { const k = Math.min(1, (performance.now() - t0m) / (ms || 400)); a.volume = v0 * (1 - k); if (k < 1) requestAnimationFrame(f); else a.pause(); })(); }
  // La música de la escena sube y baja suavemente: 0.4 normal, 0.2 cuando va a cantar la bola, 0.1 mientras habla alguien (window.FX_VOZ).
  setInterval(() => { const a = musA; if (!a) return; const t = window.FX_VOZ ? 0.1 : (window.FX_MUSLOW ? 0.2 : 0.4); a.volume = Math.max(0, Math.min(1, a.volume + (t - a.volume) * 0.3)); }, 60);
  function musicaPlay(id) {
    musicaStop(100); if (window.FX_CINE_MUS === false) return;
    const tk = ++musTok, norm = "audio/cine/" + id + ".mp3";
    const go = u => { if (tk !== musTok) return; try { const a = new Audio(u); a.volume = 0.4; musA = a; window.FX_MUSLOW = false; window.FX_MUSON = true; a.play().catch(() => { }); } catch (e) { } };
    if (window.MusicaLocal) window.MusicaLocal.url(id).then(u => go(u || norm), () => go(norm)); else go(norm);
  }
  let cineNum = 1;
  // Baraja de escenas: no se repite ninguna hasta que han salido todas. Se recuerda entre partidas, igual que las 12 últimas (para que no salgan al principio de la baraja nueva).
  function cineCola() {
    const lee = k => { try { return JSON.parse(localStorage.getItem(k) || "[]"); } catch (e) { return []; } };
    const ids = cineI.ids.filter(k => !(window.PANAS_SIN || []).includes(k)); let cola = lee("bingo.cineCola").filter(k => ids.includes(k)); const n = String(ids.length);
    try { if (localStorage.getItem("bingo.cineN") !== n) { cola = []; localStorage.setItem("bingo.cineN", n); } } catch (e) { }      // escenas nuevas: se baraja otra vez
    if (!cola.length) {
      cola = ids.slice(); for (let i = cola.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cola[i], cola[j]] = [cola[j], cola[i]]; }
      const u = lee("bingo.cineHist"); cola = cola.filter(k => !u.includes(k)).concat(cola.filter(k => u.includes(k)));
      try { localStorage.setItem("bingo.cineCola", JSON.stringify(cola)); } catch (e) { }
    }
    return cola;
  }
  // Las caras se turnan por PERSONA (la que lleva más tiempo sin salir) y, dentro de ella, por foto: quien tiene muchas fotos no sale más que quien tiene una.
  let cineSig = null;
  const quien = u => (window.CARAS_NOMBRES && window.CARAS_NOMBRES[u]) || u;
  function turno(L, papel) {
    if (!L.length) return null; const G = new Map(); L.forEach(c => { const q = quien(c.u); G.has(q) ? G.get(q).push(c) : G.set(q, [c]); });
    const q = Reparto.elige([...G.keys()], k => papel + "/" + String(k).slice(-40)); return Reparto.elige(G.get(q), c => Reparto.foto(c.u));
  }
  // Los 4 primeros son los protagonistas de la escena (van por turno); el resto, gente distinta al azar para el fondo.
  function elenco(n) {
    let L = (window.CARAS || []).slice(); const R = []; const saca = c => { R.push(c.u); const q = quien(c.u); L = L.filter(x => quien(x.u) !== q); };
    while (R.length < n && L.length) saca(R.length < 4 ? turno(L, "prota") : L[Math.floor(Math.random() * L.length)]);
    return R;
  }
  function cineSetup(n) { cineNum = n;                                             // elige escena, pasa las caras y fotos del bingo
    const esc = window.FX_CINE_ESC || "auto"; let id = esc;
    if (esc === "auto" || !cineI.ids.includes(esc)) {
      // Se cogen en el orden en que se van preparando; si la que toca aún no está lista, una de las tres siguientes; y si no, se prepara ahora mismo. Nunca se repite para salir del paso.
      const cola = cineCola(); id = cola.slice(0, 4).find(k => cineI.listas.has(k)) || cola[0]; cineI.prepara(id);
      try { localStorage.setItem("bingo.cineCola", JSON.stringify(cola.filter(k => k !== id))); } catch (e) { }
    }
    cineHist = cineHist.filter(k => k !== id).concat(id).slice(-12); try { localStorage.setItem("bingo.cineHist", JSON.stringify(cineHist)); } catch (e) { }
    const cs = window.CARAS; if (Array.isArray(cs) && cs.length) {                  // cada bola, otro reparto; el de la siguiente se deja ya cargado
      if (cineFacesKey !== cs || !cineSig) { cineFacesKey = cs; cineSig = elenco(10); }
      window.__cineCaras = cineSig.map(quien); cineI.setFaces(cineSig); cineSig = elenco(10); cineI.preparaCaras(cineSig);
    }
    const fo = (window.FX_FAVS || []).map(f => f.u).concat((window.FOTOS || []).map(f => f.u)); if (fo.length) cineI.setPhotos(fo);
    cineI.setNumber(n, id); musicaPlay(id); capKey = "\u0001"; window.__fxEsc = id;
  }
  function size() { if (cv) { W = cv.width = innerWidth; H = cv.height = innerHeight; } }
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pickEmo = () => emo[Math.floor(Math.random() * emo.length)];

  /* ---- caras de las fotos (recortadas en fotos/caras.js; si no existen, todo sigue con emojis) ---- */
  let carasImgs = null, bolsa = [];
  const carasOn = () => window.FX_CARAS !== false && Array.isArray(window.CARAS) && window.CARAS.length > 0;
  window.fxCarasReset = function () { carasImgs = null; bolsa = []; };
  function cargaCaras() {
    if (carasImgs || !carasOn()) return;
    carasImgs = window.CARAS.map(c => { const im = new Image(); im.src = c.u; return im; });
  }
  const mixCara = () => (window.FX_MIX && typeof window.FX_MIX.cara === "number") ? window.FX_MIX.cara : 1;
  function cara() {                       // siguiente cara sin repetir hasta agotar la bolsa
    if (!carasOn()) return null; cargaCaras();
    const ok = i => carasImgs[i].complete && carasImgs[i].naturalWidth;
    if (!bolsa.length) bolsa = carasImgs.map((_, i) => i).sort(() => Math.random() - 0.5);
    for (let t = bolsa.length; t > 0; t--) { const i = bolsa.pop(); if (ok(i)) return { im: carasImgs[i], u: window.CARAS[i].u }; if (!bolsa.length) break; }
    return null;
  }

  /* ---- partículas ---- */
  function add(p) { p.l = p.max = p.l || 120; p.rot = p.rot || 0; p.vr = p.vr || 0; parts.push(p); }
  function emojiP(x, y, vx, vy, g, s, life) {
    const f = Math.random() < 0.42 * mixCara() ? cara() : null;
    add(f ? { x, y, vx, vy, g, s: s * 1.7, img: f.im, l: life, vr: rnd(-0.04, 0.04) } : { x, y, vx, vy, g, s, ch: pickEmo(), l: life, vr: rnd(-0.05, 0.05) });
  }
  function dotP(x, y, vx, vy, g, life, c, s) { add({ x, y, vx, vy, g, s: s || rnd(3, 7), c, l: life }); }
  function burst(n, x, y) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = rnd(5, 17); emojiP(x, y, Math.cos(a) * v, Math.sin(a) * v, 0.14, rnd(32, 72), rnd(70, 110)); } }
  function shell(x, y) { for (let i = 0; i < 70; i++) { const a = rnd(0, 6.283), v = rnd(4, 20); dotP(x, y, Math.cos(a) * v, Math.sin(a) * v, 0.18, rnd(40, 75), i % 3 ? "#ffd24a" : "#fff", rnd(3, 9)); } }
  function firework(x, y) {
    const c = COLORS[Math.floor(Math.random() * COLORS.length)];
    for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283, v = rnd(2.5, 8); dotP(x, y, Math.cos(a) * v, Math.sin(a) * v, 0.05, rnd(55, 85), c); }
    for (let i = 0; i < 3; i++) emojiP(x, y, rnd(-3, 3), rnd(-5, 0), 0.08, rnd(30, 50), 80);
  }

  /* ---- bombo realista: jaula metálica que gira con manivela, bolas con física que chocan y caen, y la bola elegida sale por la boca ---- */
  const BO = () => window.Bolillero;
  function initDrum(n) {
    drum = []; const R = Math.min(W, H) * 0.3, br = R * 0.15, usados = new Set([n]);
    for (let i = 0; i < 16; i++) {
      const a = rnd(0, 6.283), d = rnd(0, R * 0.6);
      drum.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, vx: rnd(-4, 4), vy: rnd(-4, 4), n: i === 0 ? n : (() => { let k; do { k = 1 + Math.floor(Math.random() * 90); } while (usados.has(k)); usados.add(k); return k; })(), rot: rnd(0, 6), vr: rnd(-0.1, 0.1), mine: i === 0 });
    }
    drumOut = 0;
  }
  let drumOut = 0;
  function drawDrum(t) {
    const B = BO(); const fadeAt = 1500;
    const a = t < fadeAt ? 1 : Math.max(0, 1 - (t - fadeAt) / 650); if (a <= 0) return;
    const R = Math.min(W, H) * 0.3, br = R * 0.15, cxp = W / 2 - R * 0.1 + Math.sin(t * 0.05) * 1.5, cyp = H / 2 - R * 0.1 + Math.cos(t * 0.047) * 1.5;
    const spin = t < 300 ? t / 300 : 1, om = 0.045 * spin * (t > 1050 ? Math.max(0.25, 1 - (t - 1050) / 600) : 1);   // la manivela se frena al salir la bola
    cx.save(); cx.globalAlpha = a;
    if (!B) { cx.restore(); return; }
    // física: gravedad, choques entre bolas y arrastre por la rotación de la jaula
    const lim = R - br - 3, eject = t > 1050;
    for (const b of drum) {
      if (b.mine && eject) continue;
      b.vy += 0.42; b.x += b.vx; b.y += b.vy; b.rot += b.vr;
      const d = Math.hypot(b.x, b.y);
      if (d > lim) { const nx = b.x / d, ny = b.y / d, dot = b.vx * nx + b.vy * ny; b.vx -= 1.7 * dot * nx; b.vy -= 1.7 * dot * ny; b.x = nx * lim; b.y = ny * lim;
        b.vx += -ny * om * 3.2; b.vy += nx * om * 3.2; b.vr += (nx * b.vy - ny * b.vx) * 0.002; }   // sube por el lado que sube
      b.vx *= 0.995; b.vy *= 0.995;
    }
    for (let i = 0; i < drum.length; i++) for (let k = i + 1; k < drum.length; k++) {
      const p = drum[i], q = drum[k]; if ((p.mine || q.mine) && eject) continue;
      const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy), m = br * 2;
      if (d > 0 && d < m) { const nx = dx / d, ny = dy / d, ov = (m - d) / 2; p.x -= nx * ov; p.y -= ny * ov; q.x += nx * ov; q.y += ny * ov;
        const rv = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny; if (rv < 0) { const j = -rv * 0.85; p.vx -= j * nx; p.vy -= j * ny; q.vx += j * nx; q.vy += j * ny; } }
    }
    B.drawCage(cx, cxp, cyp, R, t * 0.001, om * 60, { behind: c => { for (const b of drum) if (!(b.mine && eject)) B.drawBall(c, cxp + b.x, cyp + b.y, br, b.n, b.rot, true); } });
    // la bola elegida sale por la boca de abajo a la derecha, baja por una rampa y crece hacia el centro
    if (eject) {
      const me = drum[0], k = Math.min(1, (t - 1050) / 450), e = k * k * (3 - 2 * k);
      const sx = cxp + me.x, sy = cyp + me.y, mx = cxp + R * 0.62, my = cyp + R * 0.78, ex = W / 2, ey = H / 2;
      cx.strokeStyle = "rgba(255,214,102,.7)"; cx.lineWidth = Math.max(3, R * 0.03);
      cx.beginPath(); cx.moveTo(cxp + R * 0.5, cyp + R * 0.88); cx.lineTo(cxp + R * 0.95, cyp + R * 1.12); cx.stroke();
      const bx = e < 0.5 ? sx + (mx - sx) * (e * 2) : mx + (ex - mx) * (e * 2 - 1), by = e < 0.5 ? sy + (my - sy) * (e * 2) : my + (ey - my) * (e * 2 - 1);
      B.drawBall(cx, bx, by, br * (1 + e * 1.4), me.n, me.rot * (1 - e));
    }
    cx.restore();
  }

  // Si una escena falla, esa bola se ve con el número normal y la siguiente vuelve a tener película (solo se apagan tras 3 fallos).
  let cineErr = 0;
  function cineFallo(e) { console.warn("[cine] fallo en la escena " + window.__fxEsc, e); cineOn = false; if (++cineErr > 2) cineSlow = true; initDrum(cineNum); root.classList.remove("cine"); if (cineCv) cineCv.style.display = "none"; capEl.className = "fx-cap"; ball.classList.add("enter", "alive"); inEl.classList.add("shown"); }
  function loop(ts) {
    const t = Math.max(0, ts - t0); cx.clearRect(0, 0, W, H);      // el primer fotograma puede llegar unas milésimas antes de t0
    if (cineOn && cineI) {
      try { cineI.seek(Math.min(t / 1000, cineI.duration)); const c = cineI.caption(t / 1000), k = c ? c.t : ""; if (k !== capKey) { capKey = k; capEl.textContent = k; capEl.className = "fx-cap" + (c && c.c ? " " + c.c : "") + (k ? " on" : ""); } } catch (e) { cineFallo(e); }
      if (t > 1200 && t < 3000) { cineAcc += Math.min(250, ts - (cineLast || ts)); cineN++; } else if (t >= 3000 && cineN) {
        // Un tirón suelto (el Mac ocupado un momento) no apaga las películas: hacen falta tres seguidas lentas, y aun así se vuelve a probar a las 5 bolas.
        cineLento = cineAcc / cineN > 55 ? cineLento + 1 : 0; cineN = 0; if (cineLento >= 3) { cineLento = 2; cineDescanso = 5; console.warn("[cine] equipo lento: animación clásica durante 5 bolas"); } } cineLast = ts;
    } else if (!quick) drawDrum(t);
    if (style === "waves") {
      cx.fillStyle = "rgba(80,160,255,.28)";
      for (let k = 0; k < 3; k++) { cx.beginPath(); cx.moveTo(0, H); for (let x = 0; x <= W; x += 20) cx.lineTo(x, H * (0.84 + k * 0.045) + Math.sin(x * 0.012 + t * 0.004 * (k + 1)) * 14); cx.lineTo(W, H); cx.fill(); }
      if (ts - last > 260) { last = ts; emojiP(rnd(0, W), H * 0.86, rnd(-1, 1), -rnd(4, 8), 0.18, rnd(22, 40), 70); }
    }
    if (style === "rain" && ts - last > 55) { last = ts; emojiP(rnd(0, W), -50, rnd(-1, 1), rnd(3, 7), 0.02, rnd(28, 64), 400); }
    if (style === "shake" && ts - last > 140) { last = ts; emojiP(rnd(0, W), -50, rnd(-1, 1), rnd(2, 5), 0.02, rnd(28, 60), 400); }
    if (style === "rise" && ts - last > 50) { last = ts; emojiP(rnd(0, W), H + 50, rnd(-1, 1), -rnd(3, 8), -0.01, rnd(26, 60), 400); }
    if (style === "burst" && t > (quick ? 300 : 2900) && !burst2) { burst2 = true; burst(55, W / 2, H / 2); }
    if (style === "burst" && t > (quick ? 1900 : 4500) && burst2 === true) { burst2 = 2; burst(40, W / 2, H / 2); }
    if (style === "fireworks" && t > nextFw && t > (quick ? 300 : 2700)) { nextFw = t + rnd(250, 520); firework(rnd(W * 0.12, W * 0.88), rnd(H * 0.1, H * 0.55)); }
    if (style === "shake") {
      const base = quick ? 0 : 2800;
      [base + 0, base + 900, base + 1500].forEach((at, i) => { if (t > at && !flashes[i]) flashes[i] = ts; });
      flashes.forEach(s => { if (s) { const al = 0.55 - (ts - s) / 350; if (al > 0) { cx.fillStyle = `rgba(255,255,255,${al})`; cx.fillRect(0, 0, W, H); } } });
    }
    if (cross) {
      cross.x += cross.vx; const y = cross.y + Math.sin(cross.x * 0.03) * 12;
      if (cross.x > -120 && cross.x < W + 120) { cx.font = cross.s + "px serif"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText(cross.ch, cross.x, y); }
    }
    parts = parts.filter(p => p.l-- > 0 && p.y < H + 120 && p.y > -160);
    for (const p of parts) {
      p.vx *= 0.995; p.vy += p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      cx.globalAlpha = Math.max(0, Math.min(1, p.l / 25));
      if (p.img) {
        const r = p.s / 2; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot);
        cx.beginPath(); cx.arc(0, 0, r, 0, 7); cx.closePath(); cx.save(); cx.clip(); cx.drawImage(p.img, -r, -r, p.s, p.s); cx.restore();
        cx.lineWidth = Math.max(2, r * 0.09); cx.strokeStyle = "#fff"; cx.stroke(); cx.restore();
      } else if (p.ch) { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.font = p.s + "px serif"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText(p.ch, 0, 0); cx.restore(); }
      else { cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, p.s, 0, 7); cx.fill(); }
    }
    cx.globalAlpha = 1; raf = requestAnimationFrame(loop);
  }

  /* ---- DOM de los dígitos con vida ---- */
  function mkChar(g, th, k) {
    const c = document.createElement("div");
    c.className = "ch";
    const hat = th.acc && th.acc[k] ? `<em class="hat">${th.acc[k]}</em>` : "";
    const shades = th.eyes ? `<em class="shades">${th.eyes}</em>` : "";
    const drop = th.sweat && k === 0 ? '<em class="drop">💧</em>' : "";
    c.innerHTML = `<span class="g">${g}</span><i class="eye l"><b></b></i><i class="eye r"><b></b></i><i class="mouth"></i>` +
      `<i class="arm l"></i><i class="arm r"></i><i class="leg l"></i><i class="leg r"></i>${hat}${shades}${drop}`;
    return c;
  }
  function setNick(text) {
    nickEl.innerHTML = "";
    [...text].forEach((ch, i) => {
      const s = document.createElement("span");
      s.className = ch === " " ? "nl sp" : "nl"; s.textContent = ch === " " ? " " : ch;
      s.style.transitionDelay = (i * 0.03) + "s"; s.style.animationDelay = (i * 0.06) + "s";
      nickEl.appendChild(s);
    });
  }

  /* ---- foto favorita como protagonista: de fondo a pantalla completa (zoom lento) o gigante al lado del número ---- */
  let favSide = "";
  function favShow(when) {
    const L = window.FX_FAVS; favSide = "";
    if (quick || window.FX_CARAS === false || !Array.isArray(L) || !L.length || Math.random() * 100 >= (window.FX_FAV_PROB == null ? 30 : window.FX_FAV_PROB)) return;
    const f = Reparto.elige(L, x => Reparto.foto(x.u));
    const modo = cineOn ? "big" : Math.random() < 0.5 ? "bg" : "big", lado = Math.random() < 0.5 ? "l" : "r";
    renderFav(f, modo, lado);
    if (window.fxHook) window.fxHook({ k: "fav", u: f.u, fx: f.fx, fy: f.fy, cap: f.t || "", mode: modo, side: lado });
  }
  function renderFav(f, modo, lado) {
    if (modo === "bg") {                                         // modo fondo
      const d = document.createElement("div"); d.className = "favbg";
      const im = new Image(); im.onload = () => d.style.setProperty("--u", `url("${im.currentSrc}")`); im.src = f.u;   /* currentSrc: también vale con las fotos cifradas */
      root.insertBefore(d, root.firstChild); requestAnimationFrame(() => d.classList.add("in"));
      if (f.t) { const c = document.createElement("div"); c.className = "favcap"; c.textContent = f.t; root.appendChild(c); requestAnimationFrame(() => c.classList.add("in")); }
    } else {                                                     // modo gigante
      favSide = lado;
      const d = document.createElement("div"); d.className = "favbig " + favSide;
      d.innerHTML = '<i class="tape"></i><img alt=""><span></span>';
      const im = d.querySelector("img"); im.onload = () => { const ar = im.naturalWidth / im.naturalHeight; d.style.setProperty("--ar", `${im.naturalWidth}/${im.naturalHeight}`); d.style.setProperty("--an", (Math.min(Math.sqrt(2500 * ar), 62, 60 * ar) + 3.2).toFixed(1) + "vmin"); }; im.src = f.u; d.querySelector("span").textContent = f.t || "";
      root.appendChild(d); requestAnimationFrame(() => d.classList.add("in"));
    }
  }
  // En los móviles: la foto favorita que el Mac sacó en esta bola, mostrada en su animación
  window.fxFavRemote = function (m, tries) { tries = tries || 0; if (!m || !m.u) return; if (!root || !root.classList.contains("on")) { if (tries < 15) setTimeout(() => window.fxFavRemote(m, tries + 1), 150); return; } clearFav(); renderFav({ u: m.u, fx: m.fx, fy: m.fy, t: m.cap || "" }, m.mode === "bg" ? "bg" : "big", m.side === "r" ? "r" : "l"); };
  function clearFav() { if (root) root.querySelectorAll(".favbg,.favbig,.favcap").forEach(e => e.remove()); favSide = ""; }
  function peekers() {
    if (!root) return;
    if (Math.random() >= Math.min(1, 0.5 * mixCara())) return;     // no sale una cara en todas las bolas: depende del tema de la partida root.querySelectorAll(".peek").forEach(e => e.remove());
    for (const side of (Math.random() < 0.5 ? ["l", "r"] : ["r", "l"])) {            // solo UNA cara por bola
      if (root.querySelector(".peek")) break;
      if (window.fxLados && window.fxLados[side]) continue;
      if (favSide === side) continue;                          // ahí va la foto gigante   // ahí hay una polaroid: tiene prioridad
      const favs = window.CARAS_FAVS, esFav = Array.isArray(favs) && favs.length && Math.random() < 0.6;
      const f = esFav ? { u: Reparto.elige(favs, Reparto.foto) } : carasOn() ? turno(window.CARAS, "asoma") : null; if (!f) continue;
      const d = document.createElement("div"); d.className = "peek " + side + (esFav ? " big" : "");
      const im = document.createElement("img"); im.src = f.u; d.appendChild(im);
      const nm = window.CARAS_NOMBRES && window.CARAS_NOMBRES[f.u];
      if (nm) { const sp = document.createElement("span"); sp.className = "pn"; sp.textContent = nm; d.appendChild(sp); }
      root.appendChild(d);
      requestAnimationFrame(() => d.classList.add("in"));
    }
  }
  window.fxRoom = function (lados) {          // una polaroid ocupa un lado: su cara redonda se aparta; al irse, vuelve
    if (!root) return;
    root.querySelectorAll(".peek").forEach(e => e.classList.toggle("gone", !!lados[e.classList.contains("l") ? "l" : "r"]));
  };
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function later(f, ms) { timers.push(setTimeout(f, ms)); }
  function settle() { if (resolveReveal) { const r = resolveReveal; resolveReveal = null; r(); } }
  function stop() { cineOn = false; musicaStop(150); if (capEl) { capEl.className = "fx-cap"; capEl.textContent = ""; } if (root) { root.classList.remove("on"); root.querySelectorAll(".peek").forEach(e => e.remove()); clearFav(); } if (raf) cancelAnimationFrame(raf); raf = null; parts = []; cross = null; settle(); }
  function hide() { if (!root) return; musicaStop(500); clearTimers(); settle(); root.classList.remove("vis"); later(stop, 480); }

  window.fxShow = function (n, acc, ms, opts) {
    return new Promise(resolve => {
      try {
        build(); clearTimers(); settle(); resolveReveal = resolve; root.querySelectorAll(".peek").forEach(e => e.remove()); clearFav();
        acc = acc || "ar"; quick = !!(opts && opts.quick) || reduced(); ms = Math.max(ms || 7000, quick ? 3500 : 6500);
        cineOn = !quick && !cineSlow && window.FX_CINE !== false && !!cineI; if (cineOn && cineDescanso > 0) { cineDescanso--; cineOn = false; } cineAcc = cineN = cineLast = 0;
        root.classList.toggle("cine", cineOn); if (cineCv) cineCv.style.display = cineOn ? "" : "none";
        if (cineOn) { cineSetup(n); if (cineCv.width !== Math.round(innerWidth) || cineCv.height !== Math.round(innerHeight)) cineI.resize(innerWidth, innerHeight); ms = Math.max(ms, cineI.duration * 1000 + 700); }
        th = theme(n, acc); style = th.style; emo = th.em;
        const digits = String(n).split("");
        charsEl.innerHTML = ""; digits.forEach((g, k) => charsEl.appendChild(mkChar(g, th, k)));
        charsEl.className = "chars m-" + (th.mouth || "smile") + " legs-" + (th.legs || "norm");
        ball.style.cssText = "--fs:" + (n < 10 ? "46vmin" : "34vmin");
        ball.className = "fx-ball"; inEl.className = "fx-in a-" + th.anim;
        const nk = typeof nick === "function" ? nick(acc, n) : "";
        topEl.textContent = n === 31 && !window.PANAS_SIN ? "¡Nochevieja!" : "Bola número";
        setNick(nk ? cap(nk) : (typeof words === "function" ? cap(words(n)) : ""));
        root.classList.add("on"); void root.offsetWidth; root.classList.add("vis");
        size(); parts = []; last = 0; burst2 = false; nextFw = 0; flashes = [0, 0, 0]; if (!cineOn) initDrum(n);
        cross = th.cross ? { ch: th.cross, s: Math.min(W, H) * 0.14, x: -120, y: H * 0.86, vx: Math.max(3, W / 160) } : null;
        t0 = performance.now(); if (raf) cancelAnimationFrame(raf);
        raf = reduced() ? null : requestAnimationFrame(loop);
        if (cineOn) {                                                   // ---- versión cinematográfica ----
          const Tn = cineI.T; style = "none"; cross = null;
          later(() => { inEl.classList.add("shown"); }, 300);
          later(() => favShow(), Tn.off * 1000);
          later(settle, (Tn.off + 0.3) * 1000); later(() => { window.FX_MUSLOW = true; }, (Tn.off + 0.3) * 1000);      // la música baja cuando canta la voz                            // la bola ya está fuera: se puede cantar
          later(() => { inEl.classList.add("alive"); peekers(); }, (Tn.hero - 0.2) * 1000);
          later(() => { shell(W * 0.5, H * 0.3); burst(9, W * 0.12, H * 0.72); burst(9, W * 0.88, H * 0.72); }, Tn.confetti * 1000);
          later(hide, ms); return;
        }
        const enterAt = quick ? 0 : 1500;
        // Con historias: la bola sale del bombo y le pasa algo (se esconde, la pescan, cae un casco…) antes de explotar en el número que baila
        const hid = !quick && window.BolaHistorias && window.FX_HIST !== false ? BolaHistorias.pick() : null, hd = hid ? Math.max(1400, BolaHistorias.dur(hid)) : 1400;
        const popAt = quick ? 800 : enterAt + hd;
        if (hid) { const sp = ball.querySelector(".sphere"); sp.dataset.n = n; sp.style.setProperty("--nfs", n < 10 ? "28vmin" : "19vmin"); setBC(ball, n); ms += Math.max(0, hd - 1400); }
        later(() => { if (hid) { ball.classList.add("st"); BolaHistorias.play(ball, n, hid); } else ball.classList.add("enter"); inEl.classList.add("shown"); }, enterAt);
        later(() => favShow(), enterAt + 300);
        later(settle, enterAt + 600);                                   // la bola ya se ve: ahora se puede cantar
        later(() => { ball.classList.add("alive"); inEl.classList.add("alive"); shell(W / 2, H / 2); burst(14, W / 2, H / 2); peekers(); }, popAt);
        later(hide, ms);
      } catch (e) { settle(); /* la animación nunca debe romper el bingo */ }
    });
  };
  window.fxHide = hide;
  window.fxVisible = () => !!(root && root.classList.contains("on"));
})();
