/* El misterio de la noche, animado sobre el tablero (la historia por capítulos de relato.js). Un solo escenario, E.misterio: los que hablan salen delante del tablero
   y cada frase tiene su dibujo en ESC. Cantes.corre("misterio", {id, seg, quien, caras, dice, lineas, rot}). Aquí no hay frases ni nombres propios: están en relato-guion.js. */
(function () {
  "use strict";
  if (!window.Cantes || !Cantes.h || !Cantes.h.palco) return;
  const { E, h } = Cantes, { cara, emo, cartel, coche, sobre, pinta, caen, li, mez, az, sale, rebote, T, actor, losas, donde, izq, tr } = h, S = Math.sin, C = Math.cos, PI = Math.PI, nada = () => { };
  const COL = ["#ff3f8e", "#ffd23f", "#3fd0ff", "#7dff6b", "#b36bff", "#ff8a3d"], elige = L => L[Math.floor(Math.random() * L.length)];
  const txt = (t, x, y, z, f = "#fff") => `<text x="${x}" y="${y}" font-size="${z}" font-weight="900" text-anchor="middle" dominant-baseline="central" fill="${f}" font-family="var(--f-display,system-ui)">${t}</text>`;
  const CLARO = { "❓": "?", "❗": "!", "✖️": "×", "➕": "+" };   // sobre el morado, los emojis rojos y negros casi no se ven
  /* ---------- piezas ---------- */
  const TAPON = `<path d="M-62 -34H62V34Q0 58 -62 34Z" fill="#23262e" ${tr(8)}/><ellipse cy="-34" rx="62" ry="22" fill="#3c4150" ${tr(8)}/><path d="M-26 -36H26" stroke="#8b93a5" stroke-width="11" stroke-linecap="round"/><circle cx="-20" cy="8" r="7" fill="#fff"/><circle cx="20" cy="8" r="7" fill="#fff"/>`;
  const B91 = t => `<circle r="66" fill="#ffd23f" ${tr(7)}/><circle r="43" fill="#fffdf4" ${tr(4)}/>${txt(NB + 1, 0, -7, 40, T)}<circle cx="-15" cy="19" r="5" fill="${T}"/><circle cx="15" cy="19" r="5" fill="${T}"/><path d="M-11 27Q0 38 11 27" fill="none" ${tr(4)}/><ellipse cx="-28" cy="-42" rx="16" ry="8" fill="#fff" opacity=".7" transform="rotate(-32 -28 -42)"/>${t || ""}`;
  const BOMBO = `<path d="M-120 210L-60 20M120 210L60 20M-150 214H150" ${tr(18)}/><g class="ja"><circle r="140" fill="#fff" fill-opacity=".16" ${tr(12)}/>${[0, 30, 60, 90, 120, 150].map(a => `<ellipse rx="${(140 * Math.abs(C(a * PI / 180))).toFixed(0)}" ry="140" fill="none" stroke="#ffd23f" stroke-width="6"/>`).join("")}<path d="M-140 0H140" stroke="#ffd23f" stroke-width="6"/>${COL.map((c, i) => `<circle cx="${(C(i) * 80).toFixed(0)}" cy="${(S(i * 1.4) * 80).toFixed(0)}" r="24" fill="${c}" ${tr(4)}/>`).join("")}</g>`;
  const MON = `<circle r="36" fill="#ffc21f" ${tr(6)}/><circle r="25" fill="none" stroke="#e09a00" stroke-width="5"/><path d="M0 -13V13" stroke="#e09a00" stroke-width="9" stroke-linecap="round"/><path d="M-21 -20Q-12 -30 0 -31" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
  const CHURRO = [["#6b3a12", 19], ["#e09a3a", 11]].map(([c, w]) => `<path d="M-16 28Q-4 6 10 -8A15 15 0 1 0 -12 -6Q0 8 16 28" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`).join("");
  const SOBRE = `<rect x="-140" y="-90" width="280" height="180" rx="12" fill="#ffe9b8" ${tr(9)}/><path d="M-140 -84L0 30L140 -84" fill="none" ${tr(8)}/><circle cy="26" r="34" fill="#d8262f" ${tr(6)}/>${emo("🤫", 0, 28, 44)}`;
  const SARTEN = `<path d="M150 0H330" ${tr(34)}/><path d="M150 0H330" stroke="#9a5b2e" stroke-width="22" stroke-linecap="round"/><path d="M-170 -30H170Q160 70 0 74Q-160 70 -170 -30Z" fill="#39414f" ${tr(10)}/><ellipse cy="-30" rx="170" ry="34" fill="#ffc23d" ${tr(8)}/>`;
  const papel = (d, w = 260, a = 300) => `<rect x="${-w / 2}" y="${-a / 2}" width="${w}" height="${a}" rx="6" fill="#fffbe8" ${tr(8)}/><circle cy="${-a / 2 + 16}" r="12" fill="#e23b3b" ${tr(4)}/>${d}`;
  const MOVIL = u => `<rect x="-104" y="-190" width="208" height="380" rx="30" fill="#17131c" ${tr(8)}/><rect x="-88" y="-164" width="176" height="328" rx="12" fill="#8fdcff"/><g transform="translate(0 -30)">${cara(u, 68)}</g><circle cx="-38" cy="112" r="26" fill="#2fbf5b" ${tr(4)}/><circle cx="38" cy="112" r="26" fill="#e23b3b" ${tr(4)}/>`;

  /* ---------- lo que saben hacer los dibujos: m ---------- */
  function mesa(k, o) {
    const d = donde(k), s = k.cel[0].w / 104, m = { k, X: d.X, cx: d.cx, cy: d.cy, s, A: {}, F: [], R: [], C: {} }; let capas = [];
    // Cosa que aparece de un salto: devuelve {x, y, r, e, va, quita}
    m.cosa = (html, x, y, e = 1, r = 0) => { const g = k.z(html), a = { g, x, y, r, e, p: 0, menea: 3 }; const q = k.cada(() => k.pon(g, a.x, a.y + S(k.t * 5) * a.menea, a.r + S(k.t * 4) * a.menea * .8, (a.e * a.p) || .001)); k.anima(320, p => a.p = p, rebote).catch(nada); k.son("pop", .4);
      a.va = (x2, y2, ms, c, giro = 0, arco = 0) => { const x0 = a.x, y0 = a.y, r0 = a.r; return k.anima(ms, (p, q2) => { a.x = mez(x0, x2, p); a.y = mez(y0, y2, p) - S(PI * q2) * arco; a.r = r0 + giro * p; }, c); }; a.quita = (ms = 220) => k.anima(ms, p => { a.p = 1 - p; if (p === 1) { q(); g.remove(); } }).catch(nada); return a; };
    // Un dibujo en cada casilla, que entra en ola. f = emoji o función(casilla)
    m.en = (f, z = 68, quieto) => { m.limpia(); if (!m.on) { m.luz(() => ["#1d0d42", .82]); m.auto = 1; } const L = sobre(k, c => { let e = typeof f === "function" ? f(c) : f; if (CLARO[e]) e = txt(CLARO[e], 0, 0, 72, "#ffd23f"); return e ? (e[0] === "<" ? e : emo(e, 0, 0, z)) : ""; }); L.forEach(a => a.e = 0); pinta(k, L); capas.push(L); (async () => { for (const a of [...L].sort((a, b) => a.c.x + a.c.y - b.c.x - b.c.y)) k.anima(260 + (a.c.x + a.c.y) * .28, p => a.e = s * li(p * 2 - 1)).catch(nada); })(); if (!quieto) { const q = k.cada(() => { if (!capas.includes(L)) return q(); for (const a of L) if (a.sigue) a.r = S(k.t * 5 + a.c.x * .02) * 9; }); } return L; };
    m.limpia = () => { capas.forEach(L => caen(k, L)); capas = []; if (m.auto) m.sinluz(); };
    m.luz = f => { m.on = 1; m.auto = 0; if (m.lo) m.lo.f = f; else { const l = { f }; m.lo = l; l.p = losas(k, (c, t) => l.f(c, t) || ["#000", 0]); } m.lo.p.pon(1, 300); }; m.sinluz = () => { m.on = m.auto = 0; if (m.lo) m.lo.p.pon(0, 250); };
    m.ola = (f = 420) => { for (const c of k.cel) k.esp((c.x - k.B.x0) * .7).then(() => c.vy -= f).catch(nada); };
    m.llueve = (e, n = 26, z = 74) => { k.esp(1).then(async () => { for (let i = 0; i < n; i++) { const x = az(k.B.x0, k.B.x1), y = az(k.B.y0 + 60, k.B.y1), g = k.z(e[0] === "<" ? e : emo(e, 0, 0, z)), w = az(-300, 300); k.anima(620, p => { k.pon(g, x, mez(-120, y, p), w * p, 1); if (p === 1) { k.sopla(x, y, 130, 0, 260, 60); const vx = az(-160, 160); k.anima(700, q => { k.pon(g, x + vx * q, y - S(PI * q) * 90 + 700 * q * q, w * (1 + q), 1); if (q === 1) g.remove(); }, u => u).catch(nada); } }, u => u * u).catch(nada); await k.esp(70); } }).catch(nada); };
    m.rueda = async (html, ms = 1300, e = 1, y = d.cy + 40, vuelta) => { const g = k.z(html), a = vuelta ? k.W + 160 : k.B.x0 - 420, b = vuelta ? k.B.x0 - 420 : k.W + 160; await k.anima(ms, p => { const x = mez(a, b, p); k.pon(g, x, y - Math.abs(S(p * PI * 4)) * 90, (vuelta ? -1 : 1) * p * 900, e); k.sopla(x, y, 210, (vuelta ? -1 : 1) * 60, -50, 40); }, u => u); g.remove(); };
    m.cruza = async (html, ms = 1500, y = 800, e = 1, vuelta) => { const g = k.z(html), a = vuelta ? k.W + 400 : -400, b = vuelta ? -400 : k.W + 400; await k.anima(ms, p => { const x = mez(a, b, p); k.pon(g, x, y - Math.abs(S(p * 40)) * 14, 0, (vuelta ? 1 : -1) * e, e); k.sopla(x, y - 160, 300, (vuelta ? -1 : 1) * 60, -40, 20); }, u => u); g.remove(); };
    // Bocadillo de pensamiento sobre alguien
    m.piensa = (q, e, z = 92) => { const a = m.A[q]; if (!a) return; const g = m.cosa(`<g fill="#fff" ${tr(7)}><circle cx="-26" cy="104" r="11"/><circle cx="-10" cy="76" r="17"/><path d="M-96 34Q-140 -20 -88 -52Q-70 -112 0 -90Q66 -118 90 -56Q142 -20 96 34Q50 70 0 48Q-50 70 -96 34Z"/></g>${e[0] === "<" ? e : emo(e, 0, -14, z)}`, (a.X || a.x) + 50, a.tel ? 380 : 400); m.F.push(g.g); return g; };
    m.letrero = (t, f = "#ffe14d", z = 50, y = 300) => { const l = m.cosa(cartel(t, 0, 0, z, f), Math.min(k.W - 40 - t.length * z * .33, Math.max(60 + t.length * z * .33, d.X)), y); m.R.push(l); return l; };
    m.cinta = t => { [[-9, d.cy - 90], [7, d.cy + 110]].forEach(([r, y], i) => { const g = k.z(`<rect x="-900" y="-36" width="1800" height="72" fill="#ffd23f" ${tr(7)}/>${Array.from({ length: 6 }, (_, j) => txt(t + "  ✋", -750 + j * 310, 0, 36, T)).join("")}`); let p = 0; k.cada(() => k.pon(g, mez(i ? -1000 : k.W + 1000, d.cx, p), y, r)); k.anima(420 + i * 160, q => p = q, sale).catch(nada); }); };
    m.liquido = (c, alto = .75) => { const g = k.z(`<path fill="${c}" opacity=".78"/>`); let n = 0; k.cada(() => { let p = `M${k.B.x0 - 20} 930V${mez(940, mez(k.B.y1, k.B.y0, alto), n)}`; for (let i = 0; i <= 14; i++) p += `L${mez(k.B.x0 - 20, k.B.x1 + 20, i / 14).toFixed(0)} ${(mez(940, mez(k.B.y1, k.B.y0, alto), n) + S(k.t * 4 + i) * 16).toFixed(0)}`; g.firstChild.setAttribute("d", p + "V930Z"); if (n > .5) for (const c2 of k.cel) c2.vy += C(k.t * 3 + c2.x * .01) * 20; }); k.son("grifo", .4); k.anima(1500, q => n = q).catch(nada); };
    m.lupa = async (ms = 2600) => { const g = k.z(`<path d="M74 74L190 190" ${tr(40)}/><path d="M74 74L190 190" stroke="#9a5b2e" stroke-width="26" stroke-linecap="round"/><circle r="104" fill="#bfe6f7" fill-opacity=".45" stroke="${T}" stroke-width="22"/><circle r="104" fill="none" stroke="#ffd23f" stroke-width="12"/>`); k.son("lupa", .5); await k.anima(ms, p => { const x = mez(k.B.x0, k.B.x1, .5 + .45 * S(p * 11)), y = mez(k.B.y0, k.B.y1, .5 + .4 * C(p * 7)); k.pon(g, x, y); k.sopla(x, y, 130, 0, -26, 6); }, u => u); g.remove(); };
    m.rec = () => { const g = k.z(`<path d="M-190 -90V-130H-150M150 -130H190V-90M190 90V130H150M-150 130H-190V90" fill="none" stroke="#fff" stroke-width="12"/><circle cx="-160" cy="-164" r="14" fill="#e23b3b"/>${txt("CÁMARA 3", -50, -164, 36)}`); k.cada(() => k.pon(g, d.cx + S(k.t * 1.3) * 200, d.cy + C(k.t * 1.7) * 130)); m.luz(c => ["#0a3a1a", .5 + .15 * S(k.t * 20 + c.y)]); return g; };
    m.confeti = (n = 60) => { for (let i = 0; i < n; i++) { const g = k.z(`<rect x="-9" y="-14" width="18" height="28" rx="3" fill="${elige(COL)}"/>`), x = az(0, k.W), w = az(-900, 900), t = az(1500, 3000), z = az(-120, 120); g.style.display = "none"; k.esp(az(0, 700)).then(() => { g.style.display = ""; return k.anima(t, p => { k.pon(g, x + z * p, mez(-40, 960, p), w * p, C(p * 20) || .1, 1); if (p === 1) g.remove(); }, u => u); }).catch(nada); } };
    m.fila = () => { const y = [...new Set(k.cel.map(c => Math.round(c.y)))].sort((a, b) => a - b)[4]; m.luz(c => Math.abs(c.y - y) < 12 ? ["#ffd23f", .75 + .2 * S(k.t * 9 + c.x * .01)] : null); k.son("ding", .7); for (const c of k.cel) if (Math.abs(c.y - y) < 12) c.vy -= 360; };
    // Las casillas se encienden formando una letra (7 filas × 5)
    m.letra = L => m.luz(c => { const f = Math.floor((c.n - 1) / 10) - 1, j = (c.n - 1) % 10 - 2; return f >= 0 && f < 7 && L[f] && L[f][j] === "#" ? ["#ffd23f", .95] : ["#1a1040", .75]; });
    m.golpe = (f = 700) => { k.son("golpe", .7); k.tiembla(f); };
    m.coche = (u, x = d.X) => m.cosa(`<g transform="scale(-1 1)">${coche}</g><g transform="translate(60 -206)">${cara(u, 56)}</g>`, x, 850);
    return m;
  }

  Cantes.h.mesa = mesa; Cantes.h.MON = MON;
  /* ---------- los dibujos: ESC[historia][parte] = [frase 1, frase 2, …] ---------- */
  const b91 = (m, x, y, e = 1.2, t) => m.cosa(B91(t), x, y, e), PON = (m, h2, e = 1, y = 380) => m.cosa(h2, m.X, y, e);
  const gordo = (m, e, y = 380, z = 260) => m.cosa(emo(e, 0, 0, z), m.X, y);
  const sacaTapon = (m, e = 1.1) => m.cosa(TAPON, m.X, 380, e);
  const caja91 = m => { const b = PON(m, BOMBO, 1, 360), j = b.g.querySelector(".ja"); m.k.cada(() => j.setAttribute("transform", `rotate(${m.k.t * 160})`)); m.k.son("lupa", .4); return b; };
  const nieva = m => { m.luz(c => ["#8fd8ff", .45 + .2 * S(m.k.t * 3 + c.x)]); m.llueve("❄️", 30, 60); };
  const ESC = {
    uvas: {
      ini: [m => { const p = gordo(m, "🍽️", 400); const L = m.en("🍇"); m.k.esp(1700).then(async () => { for (const a of [...L].sort(() => Math.random() - .5)) { m.k.anima(200, q => a.e = m.s * (1 - q)).catch(nada); await m.k.esp(16); } }).catch(nada); return p; }, m => m.piensa("pe", "🥔"), m => m.cinta("NO PASAR")],
      c0: [m => { gordo(m, "📋", 380, 240); m.en("❓"); }, m => { m.piensa("to", "🎟️"); m.ola(); }],
      c1: [m => { m.lupa(3600); m.piensa("bt", "🌿"); }, m => m.cinta("PRUEBA Nº 1")],
      c2: [m => { const L = m.en("👄", 74, 1); m.k.cada(() => L.forEach(a => { if (a.sigue) a.y = Math.abs(S(m.k.t * 9 + a.c.n)) * 9; })); }, m => { m.limpia(); m.llueve("🥜", 34); }],
      c3: [m => gordo(m, "😮", 390, 300), m => m.liquido("#e8603c")],
      c4: [m => { m.luz(() => ["#1f5a3c", .92]); m.en(c => `${elige("123456789+−×÷=".split(""))}`.replace(/(.)/, x => txt(x, 0, 0, 62)), 0); m.letrero("9 sospechosos + 1 abuelo", "#fff", 38, 330); }, m => { m.golpe(500); m.piensa("pe", "👂"); }],
      c5: [m => { m.rec(); m.en(c => c.n === 45 ? "🖐️" : c.n === 46 ? "🍇" : "", 90); }, m => { m.limpia(); m.luz(c => [((c.n - 1) % 10 + Math.floor((c.n - 1) / 10)) % 2 ? "#2f6fe8" : "#e8eefc", .9]); m.ola(300); }],
      c6: [m => { const a = m.A.pe; if (a) { const g = m.k.z(`<ellipse rx="7" ry="10" fill="#5b3320" ${tr(3)}/>`), f = m.k.z(emo("👉", 0, 0, 76)); m.F.push(g, f); m.k.cada(() => { m.k.pon(g, a.x + 8, a.y - 306, 20, 1.3); m.k.pon(f, a.x - 128 + S(m.k.t * 9) * 12, a.y - 300); }); } m.lupa(2400); }, m => { m.luz(() => ["#0b1440", .85]); m.en(c => c.n % 4 ? "" : "⭐", 40); gordo(m, "🌙", 330, 230); }],
      c7: [m => { const a = m.A.pe; if (a) { const g = m.k.z(`<path d="M0 0L-190 900H190Z" fill="#fff6c9" opacity=".35"/><path d="M-60 0H60L34 -56H-34Z" fill="#39414f" ${tr(8)}/>`, m.k.svg.firstChild); m.k.cada(() => m.k.pon(g, a.x, 70, S(m.k.t * 2) * 5)); } m.luz(() => ["#000", .7]); m.en("❓", 60); }, m => { m.limpia(); gordo(m, "🤞", 380, 260); }],
      lin: [m => { m.fila(); m.piensa("di", "🍇"); }, m => { m.confeti(40); m.letrero("LIBRE… de momento", "#7dff6b"); }],
      fin: [m => { m.sinluz(); m.en("🍇"); m.k.son("ding", .7); }, m => { m.golpe(); m.sus = gordo(m, "😱", 300, 200); }, m => { m.limpia(); if (m.sus) m.sus.quita(); const n = m.en("🟢", 54); m.k.cada(() => n.forEach(a => a.sigue && (a.r = m.k.t * 220))); }, m => { m.limpia(); m.en("❤️", 64); }, m => { m.limpia(); m.letrero("¡CASO CERRADO!", "#7dff6b", 62); m.confeti(80); m.k.son("fuegos", .6); }]
    },
    papas: {
      ini: [m => m.en("🍽️"), m => { m.k.son("frenazo", .3); m.cruza(`<g transform="scale(-1 1)">${coche}</g>`, 1900, 800, .9); }, m => m.ola(500)],
      c0: [m => { m.luz(c => [(Math.floor((c.n - 1) / 10) * 3 + c.n) % 7 < 2 ? "#e9d8a6" : "#4f9e57", .85]); m.en(c => c.n === 4 ? "🏠" : c.n === 78 ? "🚗" : c.n % 13 === 0 ? "🌳" : "", 76); }, m => { m.k.son("telefono", .3); for (const c of m.k.cel) m.k.esp(az(0, 2500)).then(() => c.vy -= 500).catch(nada); }],
      c1: [m => { PON(m, SARTEN, 1, 480); m.k.son("freir", .5); m.luz(c => ["#ff6a2a", .3 + .3 * Math.abs(S(m.k.t * 5 + c.x))]); }, m => { m.sinluz(); m.en("👋"); }],
      c2: [m => m.piensa("di", "🥔"), m => m.en(c => c.n % 7 ? "🚗" : "❓", 66)],
      c3: [m => { m.letrero("10 km", "#7dff6b", 60); m.cruza(emo("🏃", 0, -60, 220), 1500, 800); }, m => { const g = PON(m, emo("🥔", 0, 0, 230) + emo("👑", 0, -120, 120), 1, 400); g.menea = 6; }],
      c4: [m => m.cosa(papel(txt("RETRASO", 0, -70, 44, "#d8262f") + txt("Nº 47", 0, 10, 66, T) + emo("✍️", 40, 90, 60)), m.X, 360), m => { m.cruza(emo("🐕", 0, -40, 210) + emo("🗺️", -120, -40, 90), 1900, 780, 1); }],
      c5: [m => { const g = PON(m, `<circle r="150" fill="#fff" ${tr(9)}/><circle r="104" fill="#eef2f7" ${tr(4)}/><path d="M0 0L104 -30A108 108 0 0 1 60 88Z" fill="#ffb3b3" ${tr(4)}/>${txt("HUECO", 66, 24, 24, "#a11")}`, 1, 380); m.plato = g; }, m => m.llueve("🥔", 40)],
      c6: [m => { m.letrero("LLEGA EN 3 MIN", "#8fdcff", 54); m.en("🕒", 62); m.k.son("tictac", .5); }, m => { m.limpia(); const L = m.en("📶", 60); m.k.cada(() => L.forEach(a => a.g.setAttribute("opacity", S(m.k.t * 6 + a.c.x * .01) > 0 ? 1 : .2))); }],
      c7: [m => nieva(m), m => { m.sinluz(); const p = gordo(m, "🚪", 420, 200); m.k.anima(2200, q => p.e = 1 + q * .9).catch(nada); }],
      lin: [m => { m.fila(); m.k.son("frenazo", .4); m.cruza(`<g transform="scale(-1 1)">${coche}</g>`, 1200, 800, .9); }, m => { const L = m.en("🥔"); m.golpe(500); m.k.cada(() => L.forEach(a => a.sigue && (a.x = S(m.k.t * 30 + a.c.n) * 5))); }],
      fin: [m => { m.confeti(50); m.k.son("aplausos", .4); m.ola(); }, m => m.en("🎱"), m => { m.limpia(); m.llueve("🥔", 40); }, m => { m.en("🍟"); m.confeti(60); m.letrero("¡A LA MESA!", "#7dff6b", 62); m.k.son("fuegos", .5); }]
    },
    tapon: {
      ini: [m => { gordo(m, "⛽", 390, 230); m.en("🔎", 60); }, m => { m.limpia(); const g = PON(m, TAPON + emo("💧", 44, 30, 40), 1.4); g.menea = 8; }, m => m.lupa(2000)],
      c0: [m => m.piensa("pe", `<g transform="translate(0 -10) scale(.9)">${TAPON}</g>`), m => { const c = m.coche(m.C.pe, m.X + 40); m.F.push(c.g); c.menea = 1; m.letrero("AQUÍ FALTA ALGO", "#ffb3b3", 40, 340); m.k.son("tapon", .4); }],
      c1: [m => { const g = gordo(m, "🍾", 420, 230); m.k.son("corcho", .6); const t = m.cosa(`<path d="M-24 -30H24V30H-24Z" fill="#c98a4b" ${tr(6)}/>`, m.X, 340); t.va(m.cx, m.cy, 900, sale, 720, 200).then(() => m.golpe(600)).catch(nada); return g; }, m => m.en("❌", 62), m => { m.limpia(); m.llueve(`<path d="M-24 -30H24V30H-24Z" fill="#c98a4b" ${tr(6)}/>`, 34); }],
      c2: [m => { const g = m.cosa(`<rect x="-170" y="-190" width="340" height="380" rx="22" fill="#e8edf4" ${tr(10)}/><rect x="-136" y="-150" width="272" height="290" fill="#dcebfb" ${tr(6)}/><clipPath id="mi3d"><rect class="cl" x="-100" width="200" height="0"/></clipPath><g clip-path="url(#mi3d)"><g transform="translate(0 76)">${TAPON}</g></g><rect class="ca" x="-24" width="48" height="30" fill="#ff8a3d" ${tr(5)}/>`, m.X, 400, .85), r = g.g.querySelector(".cl"), a = g.g.querySelector(".ca"); m.k.son("impresora", .5); m.letrero("QUEDAN 9 HORAS", "#ffe14d", 38, 225); m.k.anima(5200, p => { const al = 120 * p; r.setAttribute("y", 134 - al); r.setAttribute("height", al); a.setAttribute("y", 104 - al); a.setAttribute("transform", `translate(${S(m.k.t * 9) * 70} 0)`); }, u => u).catch(nada); }, m => m.liquido("#23262e", .6)],
      c3: [m => { m.en(c => `<g transform="scale(.5)">${TAPON.replace("#23262e", COL[c.n % 6]).replace("#3c4150", COL[c.n % 6])}</g>`); m.k.son("clic", .5); m.letrero("2.000 resultados", "#fff", 46); }, m => { m.limpia(); const L = m.en("📶", 60); m.k.cada(() => L.forEach(a => a.g.setAttribute("opacity", S(m.k.t * 6 + a.c.y * .02) > 0 ? 1 : .2))); }],
      c4: [m => { m.cosa(papel(txt("SE BUSCA", 0, -104, 42, "#d8262f") + `<g transform="translate(0 -4)">${TAPON}</g>` + txt("muy cariñoso", 0, 96, 30, T)), m.X, 370, 1.05, -5); m.en(() => `<g transform="scale(.27)">${papel(`<g transform="translate(0 10) scale(1.3)">${TAPON}</g>`)}</g>`); }, m => { m.ola(500); m.k.son("aplausos", .35); }],
      c5: [m => { m.k.son("chut", .4); m.rueda(TAPON, 2200, 1.3); }, m => { m.k.cada(() => { for (const c of m.k.cel) c.vr += 60 * S(m.k.t * 4); }); m.rueda(TAPON, 1900, 1.3, m.cy - 60, 1); }],
      c6: [m => { caja91(m); m.k.cada(() => { if (Math.random() < .03) { const g = m.cosa(txt("¡CLAC!", 0, 0, 54, "#ffe14d"), m.X + az(-220, 220), az(190, 330), 1, az(-20, 20)); m.k.esp(420).then(() => g.quita()).catch(nada); m.k.tiembla(120); } }); }, m => m.cinta("NO TOCAR")],
      c7: [m => { let n = 0; m.k.anima(3000, p => n = p * (NB + 1), u => u).catch(nada); m.luz(c => c.n === 55 && n > NB - 10 ? ["#0a0a0f", 1] : c.n < n ? ["#7dff6b", .7] : null); m.letrero(NB + " + 1 negra", "#fff", 50); }, m => caja91(m)],
      lin: [m => { m.fila(); m.en("➕", 50); }, m => { m.limpia(); gordo(m, "🥔", 380, 220); }],
      fin: [m => { const b = caja91(m); m.k.esp(900).then(() => { m.k.son("corcho", .6); b.quita(); m.tap = m.cosa(TAPON, m.X, 380, 1.5); m.confeti(50); }).catch(nada); }, m => { for (const c of m.k.cel) { c.vr += 1500; } m.k.son("remolino", .4); }, m => { m.en("✖️", 60); }, m => { m.limpia(); m.F.push(m.coche(m.C.pe, m.X + 40).g); m.en(() => CHURRO); m.letrero("¡A POR CHURROS!", "#7dff6b", 56, 230); if (m.tap) m.tap.quita(); m.confeti(60); m.k.son("fuegos", .5); }]
    },
    bola91: {
      ini: [m => { let n = 0; m.k.anima(2600, p => n = p * (NB + 2), u => u).catch(nada); m.luz(c => c.n < n ? ["#3fd0ff", .6] : null); const b = b91(m, m.k.B.x1 - 60, 960); b.va(m.k.B.x1 - 60, m.k.B.y1 + 10, 2600); m.bo = b; }, m => m.letrero(String(NB), "#fff", 110, 300), m => { m.sinluz(); if (m.bo) m.bo.va(m.cx, m.cy, 700, sale, 360, 120).catch(nada); m.golpe(400); }],
      c0: [m => { m.en("🎬", 62); m.rueda(B91(), 2600, 1.2); }, m => { m.limpia(); b91(m, m.X, 380, 1.7, emo("🧣", 0, 62, 80)); }],
      c1: [m => { const b = b91(m, m.cx, m.cy, 1.7); b.menea = 14; m.luz(c => ["#ffd23f", .35 * (1 + S(m.k.t * 10 + Math.hypot(c.x - m.cx, c.y - m.cy) * .02))]); m.k.son("ding", .5); m.bo = b; }, m => { m.sinluz(); if (m.bo) m.bo.quita(); m.cosa(emo("🫒", 0, 0, 260), m.cx, m.cy); }],
      c2: [m => { m.luz(() => ["#0b1440", .8]); m.en("⭐", 46); const b = b91(m, m.cx, m.cy, 1.5, emo("🪄", 74, -40, 74)); b.menea = 12; m.k.son("sueno", .5); }, m => m.piensa("pe", "🥔")],
      c3: [m => { const g = m.k.z(`<path d="M${m.k.B.x0 - 40} 930L${m.k.B.x0 + 120} ${m.k.B.y0 + 40}L${m.k.B.x1 + 40} 930Z" fill="#4f9e57" opacity=".85" ${tr(9)}/>`), b = m.k.z(B91()); m.k.son("alud", .3); m.k.cada(() => { const p = (m.k.t * .5) % 1; m.k.pon(b, mez(m.k.B.x0 + 160, m.k.B.x1 + 20, p * p), mez(m.k.B.y0 - 30, 830, p * p) - Math.abs(S(p * 14)) * 60, p * 1400, 1); }); return g; }, m => m.ola(300)],
      c4: [m => { const g = PON(m, `<g transform="rotate(-20)">${emo("📦", 0, -40, 230)}</g><path d="M96 20V150" ${tr(18)}/><path d="M96 20V150" stroke="#c98a4b" stroke-width="10"/>${emo("🎟️", 10, 130, 80)}`, 1, 390); m.trampa = g; const b = b91(m, m.k.W + 100, 600); b.va(m.X + 330, 560, 2600, sale, -720, 60).catch(nada); }, m => { m.piensa("ad", "🎩"); m.k.son("aplausos", .3); }],
      c5: [m => m.cosa(papel(`<circle cy="-10" r="70" fill="none" stroke="#e8b400" stroke-width="12" stroke-dasharray="60 7"/>${txt(NB + 1, 0, -22, 50, "#d8262f")}<path d="M-24 14Q0 36 24 14" fill="none" stroke="#2f6fe8" stroke-width="7"/>${emo("🌸", -74, 100, 44)}${emo("🏠", 60, 96, 56)}`), m.X, 370, 1.1, -4), m => m.en("💛", 60)],
      c6: [m => m.rueda(B91(emo("🥔", 0, -96, 90)), 2600, 1.2), m => { m.piensa("to", "🥔"); m.golpe(350); }],
      c7: [m => { caja91(m); const b = b91(m, m.X, 360, .85); m.k.cada(() => { b.x = m.X + C(m.k.t * 5) * 60; b.y = 360 + S(m.k.t * 7) * 60; }); }, m => { m.en("🙏", 60); }],
      lin: [m => { m.fila(); m.piensa("di", `<g transform="translate(0 -14) scale(.75)">${B91()}</g>`); }, m => m.en("🧮", 60)],
      fin: [m => { const b = b91(m, m.X, 380, .2); b.va(m.X, 360, 900, sale, 720, 120).catch(nada); m.k.anima(900, p => b.e = .2 + 1.8 * p).catch(nada); m.confeti(50); m.k.son("ding", .7); m.bo = b; }, m => m.en("❓", 60), m => { m.limpia(); if (m.bo) m.bo.va(m.X, 240, 500).catch(nada); m.letrero("Gracias por dejarme jugar", "#fff", 42, 420); }, m => { m.en("💛", 62); m.confeti(60); m.k.son("fuegos", .5); }]
    },
    chisme: {
      ini: [m => { const g = PON(m, SOBRE, 1.2); g.menea = 6; m.en("🤫", 62); }, m => { m.limpia(); m.golpe(700); }, m => { m.k.son("lupa", .4); m.ola(600); }],
      c0: [m => m.lupa(1900), m => { m.luz(() => ["#c9b8ff", .9]); const L = m.en("👤", 62); m.k.cada(() => { const i = Math.floor(m.k.t * 6) % L.length; L.forEach((a, j) => a.sigue && (a.e = m.s * (j === i * 7 % L.length ? 1.7 : 1))); }); }],
      c1: [m => { m.en("🙌", 62); }, m => { m.limpia(); PON(m, `<rect x="-62" y="-170" width="124" height="330" rx="26" fill="#23262e" ${tr(9)}/><circle cy="-108" r="40" fill="#5a1a1a"/><circle cy="-6" r="40" fill="#ffd23f"/><circle cy="96" r="40" fill="#1a4a22"/>`, 1, 370); m.k.son("ding", .4); }],
      c2: [m => { m.luz(() => ["#1f5a3c", .92]); m.en(c => txt("ABCDEFGHIJKLMNÑOPQRSTUVWXYZ"[c.n % 27], 0, 0, 58)); }, m => { m.limpia(); m.sinluz(); m.en("🙊"); }],
      c3: [m => { m.piensa("pe", "😇"); m.en("❓", 60); }, m => { m.limpia(); m.en("🎟️", 66); m.letrero("PISTA Nº 2", "#ffe14d", 56); }],
      c4: [m => { m.en("❗", 66); m.golpe(600); }, m => { m.limpia(); nieva(m); }],
      c5: [m => gordo(m, "🤐", 380, 240), m => { const g = gordo(m, "🎙️", 380, 230); g.menea = 8; m.letrero("EN DIRECTO", "#ff6b6b", 50, 180); const a = m.k.t; m.luz(c => { const r = Math.hypot(c.x - m.X, c.y - 380), q = (r - (m.k.t - a) * 700) % 260; return [Math.abs(q) < 70 ? "#ff6b6b" : "#2a1450", .7]; }); }],
      c6: [m => m.llueve(MON, 40), m => { const a = m.A.ma; if (a) { m.k.anima(900, p => a.r = -16 * p, sale).catch(nada); } m.en("💓", 60); m.k.son("latido", .6); }],
      c7: [m => { m.en("👀", 66); m.letrero("ÚLTIMA PISTA", "#ffe14d", 56); }, m => { m.limpia(); m.en("🙏", 64); m.golpe(400); }],
      lin: [m => { m.fila(); m.sob = PON(m, SOBRE, 1.1); }, m => { m.letra(["#####", "#....", "#....", "####.", "#....", "#....", "#####"]); m.k.son("ding", .7); }],
      fin: [m => { m.sob = PON(m, SOBRE, 1.3); m.golpe(800); m.k.son("telon", .4); }, m => { if (m.sob) m.sob.quita(); m.en("❤️", 64); m.letrero("Y EL AÑO QUE VIENE, OTRA VEZ", "#ffe14d", 40); m.k.son("ding", .7); m.confeti(50); }, m => m.ola(300), m => { m.limpia(); m.en("🛍️", 64); }, m => { m.limpia(); m.llueve("🎟️", 40); m.confeti(60); m.k.son("fuegos", .5); }]
    }
  };
  const SEG = { lin: "¡LÍNEA!", fin: "DESENLACE", res: "RESUMEN" };
  E.misterio = async k => {
    const o = k.o, m = mesa(k, o), G = (ESC[o.id] || {})[o.seg] || [], Q = [...new Set(o.quien)], tel = o.id === "papas" && o.seg !== "fin";   // en «está llegando», quien viene de camino habla por teléfono hasta el final
    // Título: carpeta con el nombre de la historia, arriba a la izquierda, mientras empiezan a hablar
    const ti = m.cosa(`${cartel(k.tx[1] || "", 0, 32, Math.min(44, 900 / Math.max(14, (k.tx[1] || "").length)), "#fff")}${cartel("🕵️ " + (SEG[o.seg] || k.tx[0]), 0, -38, 30, "#ffd23f")}`, m.X, 120); ti.menea = 1; k.son(o.seg === "ini" || o.seg === "fin" ? "sueno" : "papel", .4); k.esp(o.seg === "ini" ? 2600 : 1700).then(() => ti.quita()).catch(nada);
    const ANC = Math.min(270, 620 / Math.max(1, Q.length - 1)), OR = ["#d8262f", "#2f6fe8", "#2f9e57", "#8a4bd0", "#ff8a3d"], x0 = izq(k, m.X - ANC * (Q.length - 1) / 2 - 90);
    Q.forEach((q, i) => { const u = k.caras[i], x = x0 + i * ANC; m.C[q] = u; if (tel && q === "to") { const c = m.cosa(MOVIL(u), x, 690, .95); c.tel = 1; c.X = x; m.A[q] = c; return; } const a = actor(k, u, { c: OR[i % 5], p: "#2b3a67" }, i < Q.length / 2 ? -200 - i * 120 : -120); a.X = x; m.A[q] = a; a.va(x, 620 + i * 90, sale); });
    for (let i = 0; i < o.quien.length; i++) {
      const a = m.A[o.quien[i]]; for (const z of Object.values(m.A)) if (!z.tel) { z.br = [14, -14]; z.salta = 0; } else z.menea = 2;
      m.R.splice(0).forEach(l => l.quita()); if (a) { if (a.tel) a.menea = 9; else { a.salta = 12; const t0 = k.t; a.br = t => [22 + S(t * 5) * 18, -70 - Math.abs(S((t - t0) * 4)) * 70]; } }
      if (G[i]) try { G[i](m); } catch (e) { console.warn("[misterio]", o.id, o.seg, i, e); }
      for (const z of [...Object.values(m.A).filter(z => z !== a).map(z => z.g), a && a.g, ...m.F, ...m.R.map(l => l.g), ti.g]) if (z && z.isConnected) k.svg.appendChild(z);   // las caras, siempre delante de los objetos y del que habla, la primera
      await k.dice(i);
    }
    for (const z of Object.values(m.A)) if (!z.tel) z.salta = 0; if (o.seg === "fin") { for (const z of Object.values(m.A)) if (!z.tel) { z.salta = 34; z.br = [150, -150]; } await k.esp(900); } m.sinluz(); m.limpia(); await k.esp(250);
  };
  Cantes.ESC = ESC; Cantes.ids.push("misterio"); Cantes.misterios = Object.fromEntries(Object.entries(ESC).map(([id, x]) => [id, Object.keys(x)]));
})();
