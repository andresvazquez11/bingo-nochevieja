"use strict";
/* Bolillero: dibujo de bolas de bingo y de la jaula, más el HISTORIAL (bandeja) donde caen las bolas ya cantadas.
   Bolillero.drawBall(ctx, x, y, r, n, rot)      bola con brillo, franja de color por decena y número
   Bolillero.drawCage(ctx, x, y, R, t, spin, o)  jaula metálica que gira (vista lateral) con manivela y patas
   Bolillero.history(canvas) -> { set(llamadas, animar) }  mini bolillero + tubo + bandeja con las bolas anteriores */
(function () {
  const COLS = ["#e53935", "#fb8c00", "#fdd835", "#43a047", "#00acc1", "#1e88e5", "#5e35b1", "#d81b60", "#6d4c41"];
  const colorOf = n => COLS[Math.min(8, Math.floor((n - 1) / 10))];
  const shade = (hex, k) => { const v = parseInt(hex.slice(1), 16); const f = c => Math.max(0, Math.min(255, Math.round(c * k))); return `rgb(${f(v >> 16)},${f((v >> 8) & 255)},${f(v & 255)})`; };

  function drawBall(c, x, y, r, n, rot, noShadow) {
    const col = colorOf(n || 1);
    c.save();
    if (!noShadow) { const a0 = c.globalAlpha; c.globalAlpha = a0 * 0.35; c.fillStyle = "#000"; c.beginPath(); c.ellipse(x + r * 0.12, y + r * 0.95, r * 0.85, r * 0.22, 0, 0, 7); c.fill(); c.globalAlpha = a0; }
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.05);
    g.addColorStop(0, shade(col, 1.5)); g.addColorStop(0.55, col); g.addColorStop(1, shade(col, 0.45));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    // disco blanco con el número (gira con la bola)
    c.translate(x, y); c.rotate(rot || 0);
    const w = c.createRadialGradient(-r * 0.15, -r * 0.2, r * 0.05, 0, 0, r * 0.66);
    w.addColorStop(0, "#fff"); w.addColorStop(1, "#e9e4d6");
    c.fillStyle = w; c.beginPath(); c.arc(0, 0, r * 0.64, 0, 7); c.fill();
    if (n) { c.fillStyle = "#1a1208"; c.font = `800 ${Math.round(r * (n > 9 ? 0.78 : 0.95))}px system-ui,sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(n, 0, r * 0.04); }
    c.rotate(-(rot || 0)); c.translate(-x, -y);
    // brillo fijo (la luz no gira)
    const hl = c.createRadialGradient(x - r * 0.4, y - r * 0.45, 0, x - r * 0.4, y - r * 0.45, r * 0.5);
    hl.addColorStop(0, "rgba(255,255,255,.75)"); hl.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = hl; c.beginPath(); c.arc(x - r * 0.4, y - r * 0.45, r * 0.5, 0, 7); c.fill();
    c.restore();
  }

  // Jaula de bolillero vista de lado, eje horizontal: las costillas giran y se ven como elipses que "respiran".
  function drawCage(c, x, y, R, t, spin, o) {
    o = o || {}; const lw = Math.max(1.5, R * 0.045);
    c.save();
    if (o.stand !== false) {                                         // patas y base
      c.strokeStyle = "#8a5a1c"; c.lineWidth = lw * 1.6; c.lineCap = "round";
      c.beginPath(); c.moveTo(x - R * 0.7, y + R * 1.18); c.lineTo(x - R * 0.2, y + R * 0.92); c.moveTo(x + R * 0.7, y + R * 1.18); c.lineTo(x + R * 0.2, y + R * 0.92); c.stroke();
      c.fillStyle = "#5b3a12"; c.fillRect(x - R * 0.95, y + R * 1.16, R * 1.9, R * 0.1);
    }
    const gl = c.createRadialGradient(x - R * 0.3, y - R * 0.3, R * 0.1, x, y, R); gl.addColorStop(0, "rgba(255,255,255,.14)"); gl.addColorStop(1, "rgba(255,255,255,.03)");
    c.fillStyle = gl; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill();
    if (o.behind) o.behind(c);                                       // las bolas van dentro, entre el fondo y el frente
    c.lineCap = "round";
    for (let k = 0; k < 6; k++) {                                    // costillas (meridianos)
      const phi = t * spin + k * Math.PI / 6, cs = Math.cos(phi), front = Math.sin(phi) > 0;
      c.strokeStyle = front ? "rgba(255,214,102,.95)" : "rgba(255,214,102,.35)"; c.lineWidth = front ? lw : lw * 0.7;
      c.beginPath(); c.ellipse(x, y, R, Math.max(0.5, R * Math.abs(cs)), 0, 0, 7); c.stroke();
    }
    c.strokeStyle = "rgba(255,214,102,.8)"; c.lineWidth = lw * 0.8;   // aros verticales (paralelos)
    for (const a of [-0.55, 0, 0.55]) { const h = Math.sqrt(1 - a * a) * R; c.beginPath(); c.moveTo(x + a * R, y - h); c.lineTo(x + a * R, y + h); c.stroke(); }
    c.strokeStyle = "#ffd24a"; c.lineWidth = lw * 1.5; c.shadowColor = "#ff9f1c"; c.shadowBlur = R * 0.3;   // borde
    c.beginPath(); c.arc(x, y, R, 0, 7); c.stroke(); c.shadowBlur = 0;
    // eje y manivela
    c.strokeStyle = "#caa24a"; c.lineWidth = lw * 1.4;
    c.beginPath(); c.moveTo(x + R, y); c.lineTo(x + R + R * 0.28, y); c.stroke();
    const ang = t * spin * 2, hx = x + R + R * 0.28, hy = y, kx = hx + Math.cos(ang) * R * 0.22, ky = hy + Math.sin(ang) * R * 0.22;
    c.beginPath(); c.moveTo(hx, hy); c.lineTo(kx, ky); c.stroke();
    c.fillStyle = "#c2185b"; c.beginPath(); c.arc(kx, ky, R * 0.075, 0, 7); c.fill();
    c.restore();
  }

  /* ---------- historial: mini bolillero + tubo + bandeja ---------- */
  function history(cv) {
    const c = cv.getContext("2d");
    let W = 0, H = 0, dpr = 1, r = 22, cageX = 0, cageY = 0, cageR = 0, baseY = 0, gap = 6, max = 10;
    let balls = [];       // {n, x, tx, y, vy, rot, fall, hold}
    let prev = [], t0 = performance.now(), raf = 0, boost = 0;
    const rand = (a, b) => a + Math.random() * (b - a);

    function size() {
      const rc = cv.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
      W = Math.max(260, rc.width || 600); H = Math.max(150, rc.height || 190);
      cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      r = Math.max(15, Math.min(24, H * 0.12)); cageR = Math.min(44, H * 0.22); cageX = cageR + 26; cageY = cageR + 10;
      baseY = H - r - 16; max = Math.max(3, Math.floor((W - cageX - r - 14) / (2 * r + gap)) + 1);
      balls.forEach((b, i) => { b.tx = slotX(b.slot); if (!b.fall) b.x = b.tx; b.y = b.fall ? b.y : baseY; });
    }
    const slotX = i => cageX + i * (2 * r + gap);

    function rebuild(list) {
      balls = list.slice().reverse().slice(0, max).map((n, i) => ({ n, slot: i, x: slotX(i), tx: slotX(i), y: baseY, vy: 0, rot: 0, fall: false }));
    }
    function drop(n) {
      if (balls.some(b => b.n === n)) return;                          // nunca dos bolas iguales en la bandeja
      balls.forEach(b => { b.slot++; b.tx = slotX(b.slot); });
      balls.push({ n, slot: 0, x: cageX, tx: cageX, y: cageY + cageR * 0.9, vy: 0, rot: rand(-2, 2), fall: true });
      balls = balls.filter(b => b.slot < max + 1);
      boost = 90;
    }
    // Espera a que termine la animación a pantalla completa para que se vea caer la bola (y se cancela si algo cambia mientras tanto)
    let tok = 0, pendN = null;
    function whenFree(my, fn) {
      let tries = 0;
      const go = () => { if (my !== tok) return; if (window.fxVisible && window.fxVisible() && tries++ < 80 && !document.hidden) setTimeout(go, 250); else fn(); };
      go();
    }
    function set(list, animate) {
      const hist = list.slice(0, -1);                                  // la bola actual se ve grande arriba; en la bandeja, las anteriores
      if (hist.length === prev.length && hist.every((n, i) => n === prev[i])) return;     // sin cambios: no tocar nada (así nunca se duplica una bola)
      const grew = hist.length === prev.length + 1 && prev.every((n, i) => n === hist[i]);
      prev = hist.slice(); const my = ++tok; pendN = null;
      if (animate && grew) {
        const n = hist[hist.length - 1];
        rebuild(hist.slice(0, -1)); pendN = n;                         // la bola que va a caer NO está aún en la bandeja
        whenFree(my, () => { pendN = null; drop(n); });
      } else rebuild(hist);
    }

    function frame(ts) {
      raf = requestAnimationFrame(frame);
      if (!W) size();
      const t = ts - t0; c.clearRect(0, 0, W, H);
      // bandeja
      const y0 = baseY + r + 3;
      const gr = c.createLinearGradient(0, y0, 0, y0 + 14); gr.addColorStop(0, "#c58a2b"); gr.addColorStop(1, "#6b4510");
      c.fillStyle = gr; c.beginPath(); c.roundRect ? c.roundRect(cageX - r - 10, y0, W - cageX + r, 12, 6) : c.rect(cageX - r - 10, y0, W - cageX + r, 12); c.fill();
      c.fillStyle = "rgba(255,255,255,.22)"; c.fillRect(cageX - r - 6, y0 + 1, W - cageX - 4, 2);
      // tubo de salida
      const tx0 = cageX - r - 4, tx1 = cageX + r + 4, ty0 = cageY + cageR * 0.86, ty1 = baseY - r * 0.6;
      c.strokeStyle = "rgba(255,214,102,.55)"; c.lineWidth = 3;
      c.beginPath(); c.moveTo(tx0, ty0); c.lineTo(tx0, ty1); c.moveTo(tx1, ty0); c.lineTo(tx1, ty1); c.stroke();
      c.fillStyle = "rgba(255,255,255,.05)"; c.fillRect(tx0, ty0, tx1 - tx0, ty1 - ty0);
      // jaula (gira más rápido cuando cae una bola)
      boost = Math.max(0, boost - 1);
      drawCage(c, cageX, cageY, cageR, t * 0.001, 1.2 + boost * 0.09, { stand: false, behind: cc => {
        for (let i = 0; i < 5; i++) { const a = t * 0.0013 * (1 + boost * 0.05) + i * 1.26, rr = cageR * (0.45 + 0.2 * Math.sin(t * 0.002 + i)); drawBall(cc, cageX + Math.cos(a) * rr, cageY + Math.sin(a * 1.3) * rr * 0.8, cageR * 0.2, 1 + ((i * 17 + 5) % 90), a, true); } } });
      // bolas de la bandeja
      for (const b of balls) {
        if (b.fall) {
          b.vy += 0.55; b.y += b.vy;
          if (b.y >= baseY) { b.y = baseY; b.vy *= -0.38; if (Math.abs(b.vy) < 1.2) { b.vy = 0; b.fall = false; } }
          b.rot += 0.02;
        } else {
          b.rot *= 0.93; const dx = b.tx - b.x; b.x += dx * 0.16; b.rot += dx / r * 0.9;  b.y = baseY; }
        const age = b.slot >= max - 1 ? Math.max(0, 1 - (b.slot - (max - 2)) * 0.5) : 1;       // la más antigua se desvanece
        c.globalAlpha = Math.max(0.15, age); drawBall(c, b.x, b.y, r, b.n, b.rot); c.globalAlpha = 1;
      }
    }
    new ResizeObserver(size).observe(cv); size();
    if (!raf) raf = requestAnimationFrame(frame);
    document.addEventListener("visibilitychange", () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) raf = requestAnimationFrame(frame); });
    return { set };
  }

  window.Bolillero = { drawBall, drawCage, history, colorOf };
})();
