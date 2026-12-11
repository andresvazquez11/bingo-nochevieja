/* 14 escenas nuevas de la bola (series, películas, España y actualidad). Se registran desde cine.js con addScenes(ctx).
   Cada escena: { id, T:{off,hero,confetti,end}, title, caps[], show(), upd(t), cam(t) }. Todo es DETERMINISTA en t (seek). */
import * as THREE from "three";

export function addScenes(c) {
  const { scene, reg, matBox, plane, skyTex, dotTex, mulberry, sstep, lerp, clamp, BR, b0, camP, camL, setF, faceMs, sunL, ballLight, place, stars } = c;
  const V = (x, y, z) => new THREE.Vector3(x, y, z), E = (x, y, z) => new THREE.Euler(x, y, z);
  const mesh = (g, col, r = 0.6, m = 0.05) => { const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: col, roughness: r, metalness: m })); o.castShadow = o.receiveShadow = true; return o; };
  const bas = (g, col) => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col, toneMapped: false }));
  const glow = (col, s, op = 0.8) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: col, opacity: op, toneMapped: false })); sp.scale.setScalar(s); return sp; };
  const tex = (w, h, fn) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; fn(cv.getContext("2d"), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.userData = { cv }; return t; };
  const board = (t, w, h) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, side: THREE.DoubleSide, depthWrite: false }));
  const setBall = (p, e, s = 1) => { b0.mesh.visible = true; b0.p.copy(p); b0.mesh.scale.setScalar(s); b0.q.setFromEuler(e); b0.mesh.position.copy(b0.p); b0.mesh.quaternion.copy(b0.q); };
  const FP = V(0, 1.1, 0.3), tv = V(0, 0, 0);
  const to = (a, k) => tv.copy(a).lerp(FP, k);                         // de un punto a la posición final de la bola
  const bob = t => Math.sin(t * 2) * 0.02;
  const storm = (n, geo, mat, seed, box) => {                           // lluvia de objetos en una caja [x0,x1,y0,y1,z0,z1]
    const m = new THREE.InstancedMesh(geo, mat, n), r = mulberry(seed), d = [], o = new THREE.Object3D();
    for (let i = 0; i < n; i++) d.push({ x: lerp(box[0], box[1], r()), z: lerp(box[4], box[5], r()), ph: r(), sp: 0.6 + r() * 0.8, rx: r() * 6, ry: r() * 6, s: 0.7 + r() * 0.6 });
    m.userData.upd = (t, speed = 1) => { const H = box[3] - box[2]; for (let i = 0; i < n; i++) { const q = d[i], y = box[3] - ((t * q.sp * speed + q.ph * H) % H); o.position.set(q.x + Math.sin(t * q.sp * 2 + i) * 0.15, y, q.z); o.rotation.set(q.rx + t * q.sp * 2, q.ry + t * q.sp, 0); o.scale.setScalar(q.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; };
    m.frustumCulled = false; return m;
  };
  const burst = (col, ox, oy, oz, seed) => {                            // fuegos artificiales
    const n = 80, geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), r = mulberry(seed), dirs = [];
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    for (let i = 0; i < n; i++) { const th = r() * 6.283, ph = Math.acos(2 * r() - 1), s = 1.0 + r() * 1.5; dirs.push([Math.sin(ph) * Math.cos(th) * s, Math.cos(ph) * s, Math.sin(ph) * Math.sin(th) * s]); }
    const p = new THREE.Points(geo, new THREE.PointsMaterial({ color: col, size: 0.1, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); p.frustumCulled = false;
    p.userData.set = k => { p.visible = k > 0 && k < 2.4; if (!p.visible) return; for (let i = 0; i < n; i++) { pos[i * 3] = ox + dirs[i][0] * k; pos[i * 3 + 1] = oy + dirs[i][1] * k - 0.9 * k * k; pos[i * 3 + 2] = oz + dirs[i][2] * k; } geo.attributes.position.needsUpdate = true; p.material.opacity = 1 - k / 2.4; };
    return p;
  };
  // define una escena: grupo propio (reg => se oculta solo), fondo, niebla y luz
  const mk = d => {
    const G = reg(new THREE.Group()); scene.add(G); const S = d.build(G) || {};
    return { id: d.id, T: d.T, title: d.title, caps: d.caps, enter() { },
      show() { G.visible = true; scene.background = d.sky; scene.fog = new THREE.FogExp2(d.fog[0], d.fog[1]); sunL.visible = true; sunL.color.set(d.sun[0]); sunL.intensity = d.sun[1]; sunL.position.set(...d.sun[2]); if (d.stars) stars.visible = true; if (d.ball) { ballLight.visible = true; ballLight.color.set(d.ball[0]); ballLight.intensity = d.ball[1]; } if (d.show) d.show(S, G); },
      upd(t) { d.upd(t, S, G); }, cam(t) { d.cam(t, S); } };
  };
  const T0 = { off: 4.0, hero: 4.8, confetti: 5.1, end: 7.4 };
  const out = {};

  /* 1 · LA CASA DE PAPEL */
  out.papel = mk({ id: "papel", T: T0, title: "🎬 LA CASA DE PAPEL",
    caps: [{ a: 0, b: 1.7, t: "🎬 LA CASA DE PAPEL", c: "tit" }, { a: 2.0, b: 3.9, t: "🎶 «Bella ciao, ciao, ciao…»" }, { a: 4.3, b: 6.2, t: "«Esto no es un robo: es un bingo»" }],
    sky: new THREE.Color(0x1a0406), fog: [0x2a0508, 0.03], sun: [0xff5a4a, 1.6, [2, 5, 4]], ball: [0xff3030, 4],
    build(G) {
      const mask = tex(512, 512, (g, w, h) => { g.fillStyle = "#3a0a0e"; g.fillRect(0, 0, w, h); g.fillStyle = "#f3e4c8"; g.beginPath(); g.ellipse(256, 270, 150, 205, 0, 0, 7); g.fill();
        g.fillStyle = "#e9a090"; g.beginPath(); g.arc(165, 300, 34, 0, 7); g.arc(347, 300, 34, 0, 7); g.fill(); g.fillStyle = "#1a1210"; g.lineWidth = 14; g.strokeStyle = "#1a1210"; g.lineCap = "round";
        g.beginPath(); g.moveTo(170, 205); g.quadraticCurveTo(205, 180, 240, 205); g.moveTo(272, 205); g.quadraticCurveTo(307, 180, 342, 205); g.stroke();
        g.beginPath(); g.ellipse(205, 240, 20, 9, 0, 0, 7); g.ellipse(307, 240, 20, 9, 0, 0, 7); g.fill(); g.lineWidth = 9; g.beginPath(); g.moveTo(256, 255); g.lineTo(246, 315); g.stroke();
        g.lineWidth = 12; g.beginPath(); g.moveTo(256, 345); g.quadraticCurveTo(200, 330, 130, 290); g.moveTo(256, 345); g.quadraticCurveTo(312, 330, 382, 290); g.stroke();
        g.lineWidth = 11; g.beginPath(); g.moveTo(215, 395); g.quadraticCurveTo(256, 410, 297, 395); g.stroke(); });
      const bd = board(mask, 4.6, 4.6); bd.position.set(0, 2.6, -4.2); G.add(bd);
      const fl = plane(14, 12, 0x260a0c, 0.5); fl.position.y = 0.0; G.add(fl);
      const bills = storm(120, new THREE.PlaneGeometry(0.26, 0.12), new THREE.MeshStandardMaterial({ color: 0x4f9a5a, roughness: 0.6, side: THREE.DoubleSide, emissive: 0x143a1a }), 7, [-3.2, 3.2, 0, 5.5, -3.5, 1.5]); G.add(bills);
      return { bills };
    },
    upd(t, S) { S.bills.userData.upd(t, 1.1); const u = sstep(0, 3.6, t); setBall(to(V(0, lerp(5.2, 1.1, u * u), 0.3), sstep(3.6, 4.4, t) * 0), E(t * 3, t * 2, 0), 1.3); b0.p.y += bob(t); b0.mesh.position.copy(b0.p);
      faceMs.forEach((m, i) => { if (i > 2) return; place(m, (i - 1) * 1.7, 0.7 + Math.abs(Math.sin(t * 5 + i)) * 0.05, -1.4, 0.5 * sstep(1.2, 2.0, t) + 0.001); }); },
    cam(t) { camP.set(Math.sin(t * 0.3) * 0.3, 1.2, 4.2 - 0.12 * t); camL.set(0, 1.6, -1); setF(38); } });

  /* 2 · HARRY POTTER (snitch) */
  out.potter = mk({ id: "potter", T: T0, title: "🎬 HARRY POTTER",
    caps: [{ a: 0, b: 1.7, t: "🎬 HARRY POTTER", c: "tit" }, { a: 2.0, b: 3.9, t: "✨ ¡Atrapa la snitch! ✨" }, { a: 4.3, b: 6.2, t: "«¡Wingardium Bingosa!»" }],
    sky: new THREE.Color(0x05071a), fog: [0x0a0d2a, 0.02], sun: [0x6f86ff, 0.8, [-2, 5, 3]], ball: [0xffd36a, 5], stars: true,
    build(G) {
      const fl = plane(16, 12, 0x2b2b38, 0.7); G.add(fl); const r = mulberry(11), cl = [];
      for (let i = 0; i < 30; i++) { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.28, 8), 0xf4ecd6, 0.5)); const f = glow(0xffc95a, 0.5, 0.9); f.position.y = 0.2; g.add(f); g.position.set((r() - 0.5) * 9, 2.2 + r() * 2.4, -4 + r() * 6); g.userData = { ph: r() * 6, y0: g.position.y }; G.add(g); cl.push(g); }
      for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const p = mesh(new THREE.BoxGeometry(0.5, 6, 0.5), 0x3a3a48, 0.8); p.position.set(s * (3.4 + k * 0.1), 3, -5 + k * 1.8); G.add(p); }
      const wing = () => { const w = mesh(new THREE.SphereGeometry(0.16, 16, 8), 0xe9f1ff, 0.3); w.scale.set(1, 0.05, 0.45); w.material.transparent = true; w.material.opacity = 0.85; w.castShadow = false; return w; };
      const wl = wing(), wr = wing(); G.add(wl, wr); return { cl, wl, wr };
    },
    upd(t, S) { S.cl.forEach(g => { g.position.y = g.userData.y0 + Math.sin(t * 0.8 + g.userData.ph) * 0.12; });
      const k = clamp(t / 3.6, 0, 1), a = k * 18, z = lerp(-3.5, 0.3, sstep(0, 1, k)), x = Math.sin(a) * 2.6 * (1 - k), y = lerp(2.2, 1.1, sstep(0, 1, k)) + Math.sin(a * 1.7) * 0.6 * (1 - k);
      setBall(V(x, y, z), E(0, 0, t * 2), 1.3); const fw = t < 4.0 ? 1 : 0, fl = Math.sin(t * 45) * 0.9 * fw, sp = 0.2 * 1.3 + 0.12;
      [S.wl, S.wr].forEach((w, i) => { w.visible = fw > 0; const s = i ? 1 : -1; w.position.set(x + s * sp, y + 0.02, z); w.rotation.z = s * (0.2 + fl); });
      faceMs.forEach((m, i) => { if (i > 2) return; place(m, -2.2 + i * 2.2, 0.6, -2.5, 0.5 * sstep(1.0, 1.8, t) + 0.001); }); },
    cam(t) { camP.set(Math.sin(t * 0.25) * 0.4, 1.4, 4.2 - 0.1 * t); camL.set(0, 1.6, -1); setF(40); } });

  /* 3 · EL SEÑOR DE LOS ANILLOS */
  out.anillos = mk({ id: "anillos", T: T0, title: "🎬 EL SEÑOR DE LOS ANILLOS",
    caps: [{ a: 0, b: 1.7, t: "🎬 EL SEÑOR DE LOS ANILLOS", c: "tit" }, { a: 2.0, b: 3.9, t: "«Un bingo para gobernarlos a todos»" }, { a: 4.3, b: 6.2, t: "«¡Mi tesoro!»" }],
    sky: skyTex([[0, "#120200"], [0.5, "#4a1203"], [1, "#a63a08"]]), fog: [0x3a0e00, 0.03], sun: [0xff7030, 2, [0, 4, -2]], ball: [0xff8a30, 6],
    build(G) {
      const lava = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), new THREE.MeshBasicMaterial({ color: 0xff4f10, toneMapped: false })); lava.rotation.x = -Math.PI / 2; lava.position.y = -0.02; G.add(lava);
      const mt = mesh(new THREE.ConeGeometry(3.4, 3.6, 9, 1, true), 0x1a0e0a, 0.95); mt.position.set(0, 1.8, -5); mt.material.side = THREE.DoubleSide; G.add(mt);
      const cr = bas(new THREE.TorusGeometry(0.75, 0.2, 10, 24), 0xff8a20); cr.rotation.x = Math.PI / 2; cr.position.set(0, 3.55, -5); G.add(cr);
      const eye = board(tex(256, 512, (g, w, h) => { const gr = g.createRadialGradient(128, 256, 10, 128, 256, 128); gr.addColorStop(0, "#fff2b0"); gr.addColorStop(0.35, "#ff9a1a"); gr.addColorStop(1, "rgba(255,60,0,0)"); g.save(); g.translate(128, 256); g.scale(1, 2); g.translate(-128, -128); g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.restore(); g.fillStyle = "#120200"; g.beginPath(); g.ellipse(128, 256, 14, 120, 0, 0, 7); g.fill(); }), 1.6, 3.2); eye.position.set(0, 6.2, -7); G.add(eye);
      const em = glow(0xff6a10, 6, 0.55); em.position.set(0, 3.6, -5); G.add(em); return { eye, em };
    },
    upd(t, S) { S.eye.scale.setScalar(1 + Math.sin(t * 5) * 0.04); S.em.material.opacity = 0.5 + Math.sin(t * 8) * 0.1;
      const u = sstep(0, 2.4, t), fall = V(0, lerp(8, 4.6, u * u), lerp(-3, -4.6, u)); setBall(to(fall, sstep(2.6, 4.2, t)), E(t * 2, t * 1.3, 0), lerp(1.2, 1.4, sstep(2.6, 4, t)));
      if (t > 4.2) b0.p.y += bob(t), b0.mesh.position.copy(b0.p); },
    cam(t) { camP.set(0, 1.5 + sstep(2, 4.5, t) * -0.3, 4.6 - 0.1 * t); camL.set(0, lerp(4, 1.4, sstep(2.2, 4.4, t)), -3); setF(40); } });

  /* 4 · LOS SIMPSON */
  out.simpsons = mk({ id: "simpsons", T: T0, title: "🎬 LOS SIMPSON",
    caps: [{ a: 0, b: 1.7, t: "🎬 LOS SIMPSON", c: "tit" }, { a: 2.0, b: 3.9, t: "«¡Ay, caramba!»" }, { a: 4.3, b: 6.2, t: "«¡Excelente!»" }],
    sky: tex(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#3aa0ef"); gr.addColorStop(1, "#bfe6ff"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), fog: [0xbfe3ff, 0.01], sun: [0xffffff, 2.6, [3, 6, 4]],
    build(G) {
      const cl = tex(512, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#fff"; [[110, 150, 60], [160, 130, 70], [215, 150, 55], [350, 100, 50], [400, 90, 62], [450, 105, 46]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); });
      [[-3, 4.4, -8, 6], [3.5, 5.2, -9, 7]].forEach(([x, y, z, s]) => { const b = board(cl, s, s / 2); b.position.set(x, y, z); G.add(b); });
      const fl = plane(18, 14, 0x6aa84a, 0.9); G.add(fl); const road = plane(18, 3, 0x555a64, 0.8); road.position.set(0, 0.004, 2.5); G.add(road);
      const sofa = new THREE.Group(), cc = 0xd2452a; const sb = mesh(new THREE.BoxGeometry(3, 0.5, 1.1), cc, 0.8); sb.position.y = 0.45; const bk = mesh(new THREE.BoxGeometry(3, 0.9, 0.3), cc, 0.8); bk.position.set(0, 0.95, -0.4);
      for (const s of [-1, 1]) { const a = mesh(new THREE.BoxGeometry(0.3, 0.8, 1.1), 0xb23a22, 0.8); a.position.set(s * 1.65, 0.6, 0); sofa.add(a); } sofa.add(sb, bk); sofa.position.set(0, 0, -1.2); G.add(sofa);
      const dn = new THREE.Group(); const to2 = mesh(new THREE.TorusGeometry(0.6, 0.27, 14, 28), 0xff7fa8, 0.5); to2.rotation.x = Math.PI / 2 - 0.5; dn.add(to2); const r = mulberry(5);
      for (let i = 0; i < 26; i++) { const th = r() * 6.28, sp = mesh(new THREE.BoxGeometry(0.1, 0.03, 0.03), [0xffe14a, 0x56c8ff, 0xffffff, 0x6bff7a][i % 4], 0.5); sp.position.set(Math.cos(th) * 0.6, 0.2 + Math.sin(th) * 0, Math.sin(th) * 0.6); sp.rotation.y = r() * 6; dn.add(sp); }
      dn.position.set(2.8, 0.7, 0.2); G.add(dn); return { dn };
    },
    upd(t, S) { S.dn.rotation.y = t * 0.4; const u = clamp(t / 2.4, 0, 1), y = Math.max(0.78, 6 * (1 - u * u)) + (t > 2.4 ? Math.abs(Math.sin((t - 2.4) * 5)) * 0.35 * Math.exp(-(t - 2.4) * 1.6) : 0);
      setBall(to(V(0.0, y, -1.0), sstep(3.4, 4.3, t)), E(t * 4 * (1 - u * 0.9), 0, 0), 1.3);
      faceMs.forEach((m, i) => { if (i > 3) return; place(m, -1.2 + i * 0.8, 1.4 + Math.abs(Math.sin(t * 4 + i)) * 0.05, -0.95, 0.4 * sstep(0.8, 1.4, t) + 0.001); }); },
    cam(t) { camP.set(Math.sin(t * 0.2) * 0.3, 1.5, 4.4 - 0.1 * t); camL.set(0, 1.0, -1); setF(38); } });

  /* 5 · EL REY LEÓN */
  out.leon = mk({ id: "leon", T: T0, title: "🎬 EL REY LEÓN",
    caps: [{ a: 0, b: 1.7, t: "🎬 EL REY LEÓN", c: "tit" }, { a: 2.0, b: 3.9, t: "🎶 «El ciclo sin fin…»" }, { a: 4.3, b: 6.2, t: "«Todo lo que toca la luz es nuestro bingo»" }],
    sky: skyTex([[0, "#4a2a6a"], [0.35, "#e0704a"], [0.5, "#ffc060"], [1, "#ffe9a8"]]), fog: [0xe8a070, 0.016], sun: [0xffc080, 2.6, [0, 3, -8]],
    build(G) {
      const gr = plane(30, 18, 0xb08a44, 0.95); G.add(gr); const rk = new THREE.Group(), cc = 0x4a2e1c;
      const b1 = mesh(new THREE.BoxGeometry(2.8, 1.5, 2), cc, 0.95); b1.position.y = 0.75; const b2 = mesh(new THREE.BoxGeometry(1.5, 0.5, 1.7), cc, 0.95); b2.position.set(0.4, 1.75, 0); const b3 = mesh(new THREE.BoxGeometry(0.9, 0.9, 1.2), cc, 0.95); b3.position.set(-1.2, 1.2, 0.1);
      rk.add(b1, b2, b3); rk.position.set(0, 0, -3.6); G.add(rk);
      const sun = glow(0xffd070, 14, 0.8); sun.position.set(0, 2.6, -12); G.add(sun);
      const tr = new THREE.Group(); tr.add(mesh(new THREE.CylinderGeometry(0.06, 0.1, 2.2, 6), 0x1a1008, 0.9)); const cn = mesh(new THREE.SphereGeometry(1.1, 10, 6), 0x1a1c10, 0.9); cn.scale.set(1.6, 0.25, 1); cn.position.y = 1.25; tr.add(cn); tr.position.set(4.2, 1.1, -5); G.add(tr); return { sun };
    },
    upd(t, S) { S.sun.scale.setScalar(14 + Math.sin(t * 1.5) * 0.4); const u = sstep(0.2, 3.0, t), p = V(0.4, lerp(1.4, 3.6, u), -3.6);
      setBall(to(p, sstep(3.0, 4.3, t)), E(0, t * 0.8, 0), lerp(1.1, 2.0, u) * lerp(1, 0.68, sstep(3, 4.3, t)));
      faceMs.forEach((m, i) => { if (i > 2) return; place(m, -2.4 + i * 0.8, 0.45, -1.2 - i * 0.2, 0.4 * sstep(1, 1.7, t) + 0.001); }); },
    cam(t) { camP.set(0, 0.7 + sstep(0, 3, t) * 0.7, 5 - 0.1 * t); camL.set(0, lerp(1.4, 2.6, sstep(0, 3, t)), -3); setF(40); } });

  /* 6 · LAS DOCE UVAS (Puerta del Sol) */
  out.uvas = mk({ id: "uvas", T: T0, title: "🍇 LAS DOCE UVAS",
    caps: [{ a: 0, b: 1.7, t: "🍇 NOCHEVIEJA", c: "tit" }, { a: 1.8, b: 3.9, t: "🔔 ¡Din! ¡Don! … ¡Doce campanadas! 🍇" }, { a: 4.3, b: 6.5, t: "🥂 «¡FELIZ 2027!»" }],
    sky: skyTex([[0, "#02030c"], [0.6, "#0a1236"], [1, "#1c2a5a"]]), fog: [0x0a1230, 0.012], sun: [0x8fa8ff, 1.2, [0, 5, 3]], ball: [0xffd36a, 3], stars: true,
    build(G) {
      const fl = plane(20, 14, 0x20202c, 0.6); G.add(fl); const tw = mesh(new THREE.BoxGeometry(2, 4.2, 2), 0xb9a98a, 0.8); tw.position.set(0, 2.1, -5); G.add(tw);
      const roof = mesh(new THREE.ConeGeometry(1.5, 1.1, 4), 0x3a3f4a, 0.7); roof.position.set(0, 4.75, -5); roof.rotation.y = Math.PI / 4; G.add(roof);
      const face = board(tex(256, 256, (g) => { g.fillStyle = "#f6f0dc"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = "#222"; g.lineWidth = 6; g.stroke(); g.fillStyle = "#222"; g.font = "bold 34px serif"; g.textAlign = "center"; g.textBaseline = "middle"; for (let i = 1; i <= 12; i++) { const a = i / 12 * 6.283 - 1.5708; g.fillText(String(i), 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); } g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 28); g.moveTo(128, 128); g.lineTo(128, 56); g.stroke(); }), 1.5, 1.5); face.position.set(0, 3.3, -3.98); G.add(face);
      const grapes = []; for (let i = 0; i < 12; i++) { const g = mesh(new THREE.SphereGeometry(0.1, 14, 10), 0x7ac143, 0.4); g.userData = { x: (i % 6 - 2.5) * 0.55, z: -0.6 + Math.floor(i / 6) * 0.8 }; G.add(g); grapes.push(g); }
      const fw = [burst(0xff4a6a, -2.4, 3.4, -4, 1), burst(0x4ad0ff, 2.5, 4.0, -4.5, 2), burst(0xffd23a, 0.4, 5.2, -5, 3), burst(0x7aff6a, -3.4, 4.8, -5, 4), burst(0xff7af0, 3.2, 3.2, -4, 5)]; fw.forEach(f => G.add(f)); return { grapes, fw };
    },
    upd(t, S) { S.grapes.forEach((g, i) => { const t0 = 0.3 + i * 0.22, k = clamp((t - t0) / 0.9, 0, 1); g.visible = k > 0 && k < 1; g.position.set(g.userData.x, lerp(6, 0.15, k * k), g.userData.z); });
      S.fw.forEach((f, i) => f.userData.set(t - 1.6 - i * 0.5)); const u = sstep(0.4, 3.4, t);
      setBall(to(V(0, lerp(6.5, 1.1, u * u), 0.3), 0), E(t * 2, t, 0), 1.3); b0.p.y += t > 3.5 ? bob(t) : 0; b0.mesh.position.copy(b0.p);
      faceMs.forEach((m, i) => { if (i > 2) return; place(m, -2 + i * 2, 0.6, -0.6, 0.5 * sstep(1.2, 2, t) + 0.001); }); },
    cam(t) { camP.set(0, 1.3, 4.6 - 0.1 * t); camL.set(0, 2.2 - sstep(2, 4, t) * 0.8, -2); setF(42); } });

  /* 7 · EL GOL DE INIESTA */
  out.iniesta = mk({ id: "iniesta", T: T0, title: "⚽ EL GOL DE INIESTA",
    caps: [{ a: 0, b: 1.7, t: "⚽ SUDÁFRICA 2010 · MINUTO 116", c: "tit" }, { a: 2.0, b: 3.9, t: "«¡Iniesta de mi vida!»" }, { a: 4.3, b: 6.4, t: "🏆 ¡CAMPEONES DEL MUNDO!" }],
    sky: skyTex([[0, "#0a1230"], [0.5, "#26447a"], [1, "#6c8ab8"]]), fog: [0x2a4468, 0.012], sun: [0xffffff, 2.8, [3, 8, 4]],
    build(G) {
      const pt = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), new THREE.MeshStandardMaterial({ roughness: 0.95, map: tex(512, 320, (g, w, h) => { for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? "#1f7a34" : "#26883c"; g.fillRect(i * 51.2, 0, 52, h); } g.strokeStyle = "#fff"; g.lineWidth = 5; g.strokeRect(10, 10, w - 20, h - 20); g.beginPath(); g.moveTo(w / 2, 10); g.lineTo(w / 2, h - 10); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 40, 0, 7); g.stroke(); }) })); pt.rotation.x = -Math.PI / 2; pt.receiveShadow = true; G.add(pt);
      const wh = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 }); const post = (x, y, z, h, rx = 0, rz = 0) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, h, 10), wh); p.position.set(x, y, z); p.rotation.set(rx, 0, rz); p.castShadow = true; G.add(p); };
      post(-1.6, 0.8, -4.2, 1.6); post(1.6, 0.8, -4.2, 1.6); post(0, 1.6, -4.2, 3.2, 0, Math.PI / 2);
      const net = board(tex(256, 128, (g, w, h) => { g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 2; for (let x = 0; x <= w; x += 12) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }), 3.2, 1.6); net.position.set(0, 0.8, -4.7); G.add(net);
      const st = board(tex(1024, 256, (g, w, h) => { g.fillStyle = "#101626"; g.fillRect(0, 0, w, h); const r = mulberry(9); for (let i = 0; i < 900; i++) { g.fillStyle = ["#c8102e", "#ffc400", "#ffffff", "#c8102e"][i % 4]; g.fillRect(r() * w, r() * h, 6, 6); } }), 24, 6); st.position.set(0, 3, -9); G.add(st);
      const fl1 = glow(0xfff2c0, 5, 0.8); fl1.position.set(-5, 5, -8); const fl2 = fl1.clone(); fl2.position.x = 5; G.add(fl1, fl2); return { net };
    },
    upd(t, S) { const k = clamp(t / 2.2, 0, 1), e = sstep(0, 1, k); let p; if (t < 2.2) p = V(lerp(-2.6, 0.5, e), 0.14 + Math.sin(k * Math.PI) * 0.7, lerp(1.5, -4.3, e)); else p = to(V(0.5, 0.5, -4.3), sstep(2.6, 4.2, t));
      setBall(p, E(t * 8, t * 3, 0), 1); S.net.position.z = -4.7 - 0.3 * Math.exp(-Math.max(0, t - 2.2) * 3) * (t > 2.2 ? 1 : 0); S.net.scale.set(1, 1, 1 + (t > 2.2 ? 0.4 * Math.exp(-(t - 2.2) * 3) : 0));
      faceMs.forEach((m, i) => { if (i > 3) return; place(m, -2.6 + i * 1.7, 0.6 + Math.abs(Math.sin(t * 6 + i)) * 0.15 * sstep(2.2, 2.6, t), -2.6, 0.45 * sstep(0.8, 1.4, t) + 0.001); }); },
    cam(t) { camP.set(lerp(-1.2, 0.2, sstep(0, 3, t)), 1.0 + 0.3 * sstep(2.2, 4, t), lerp(3.2, 3.8, sstep(0, 3, t))); camL.set(0, 0.7, lerp(-2.5, -1.2, sstep(2.4, 4.4, t))); setF(40); } });

  /* 8 · EUROVISIÓN */
  out.eurovision = mk({ id: "eurovision", T: T0, title: "🎬 EUROVISIÓN",
    caps: [{ a: 0, b: 1.7, t: "🎤 EUROVISIÓN", c: "tit" }, { a: 2.0, b: 3.9, t: "✨ «Spain… douze points!» ✨" }, { a: 4.3, b: 6.2, t: "«¡Vota por el bingo!»" }],
    sky: new THREE.Color(0x0a0618), fog: [0x140a2a, 0.02], sun: [0xff9ad0, 1.4, [2, 5, 4]], ball: [0xff5ad0, 4],
    build(G) {
      const fl = new THREE.Mesh(new THREE.CircleGeometry(4.2, 48), new THREE.MeshStandardMaterial({ color: 0x1a1030, roughness: 0.15, metalness: 0.8 })); fl.rotation.x = -Math.PI / 2; G.add(fl);
      const wall = board(tex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#ff2d8a"); gr.addColorStop(0.5, "#6a2cff"); gr.addColorStop(1, "#00c8ff"); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = mulberry(4); for (let i = 0; i < 120; i++) { g.fillStyle = "rgba(255,255,255," + (0.3 + r() * 0.6) + ")"; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 3, 0, 7); g.fill(); } g.fillStyle = "#fff"; g.font = "900 70px system-ui"; g.textAlign = "center"; g.fillText("♥ ESPAÑA ♥", w / 2, 150); }), 9, 4.5); wall.position.set(0, 2.4, -5); G.add(wall);
      const arc = bas(new THREE.TorusGeometry(3.4, 0.05, 8, 48, Math.PI), 0xffffff); arc.position.set(0, 0.1, -4.6); G.add(arc);
      const beams = []; const cols = [0xff2d8a, 0x2fd0ff, 0xffd400, 0x8a3dff, 0x3cff7a, 0xff7a2d];
      cols.forEach((col, i) => { const g = new THREE.Group(); const cn = new THREE.Mesh(new THREE.ConeGeometry(0.55, 6, 24, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); cn.position.y = -3; g.add(cn); g.position.set((i - 2.5) * 1.5, 6, -3); G.add(g); beams.push(g); });
      const flags = ["#c8102e", "#ffc400", "#0057b7", "#ffffff", "#009246", "#ce2b37", "#ffd700", "#d52b1e"]; for (let i = 0; i < 8; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.33), new THREE.MeshBasicMaterial({ color: flags[i], toneMapped: false, side: THREE.DoubleSide })); f.position.set(-3.5 + i, 0.45, -4.2); G.add(f); }
      return { beams };
    },
    upd(t, S) { S.beams.forEach((g, i) => { g.rotation.z = Math.sin(t * 1.3 + i) * 0.6; g.rotation.x = Math.cos(t * 1.1 + i * 1.7) * 0.4; }); const u = sstep(0, 3.2, t);
      setBall(to(V(0, lerp(5.2, 1.4, u), 0), sstep(3.4, 4.4, t)), E(0, t * 3, 0), 1.3 + 0.05 * Math.sin(t * 10));
      faceMs.forEach((m, i) => { if (i > 3) return; place(m, -2.6 + i * 1.75, 0.7 + Math.abs(Math.sin(t * 6 + i)) * 0.1, -1.8, 0.45 * sstep(1, 1.6, t) + 0.001); }); },
    cam(t) { camP.set(Math.sin(t * 0.3) * 0.5, 1.4, 4.6 - 0.1 * t); camL.set(0, 1.5, -1); setF(40); } });

  /* 9 · FERIA DE ABRIL */
  out.feria = mk({ id: "feria", T: T0, title: "🎬 FERIA DE ABRIL",
    caps: [{ a: 0, b: 1.7, t: "💃 FERIA DE ABRIL", c: "tit" }, { a: 2.0, b: 3.9, t: "«¡Olé!» 👏👏" }, { a: 4.3, b: 6.2, t: "Sevillanas: ¡a bailar, que es Nochevieja!" }],
    sky: skyTex([[0, "#3a2a6a"], [0.4, "#e0604a"], [0.55, "#ffb060"], [1, "#ffd9a0"]]), fog: [0xd08060, 0.018], sun: [0xffc080, 2.2, [-3, 5, 4]],
    build(G) {
      const sd = plane(16, 12, 0xd9bf8a, 0.95); G.add(sd); const stripe = tex(128, 128, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#c8202e"; g.fillRect(i * 16, 0, 16, h); } });
      for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.4, 1.6), new THREE.MeshStandardMaterial({ map: stripe, roughness: 0.8 })); b.position.set(s * 4.2, 1.2, -1.5 - k * 2.2); b.castShadow = true; G.add(b); const rf = mesh(new THREE.ConeGeometry(1.6, 0.7, 4), 0x8a1a1a, 0.7); rf.position.set(s * 4.2, 2.75, -1.5 - k * 2.2); rf.rotation.y = Math.PI / 4; G.add(rf); }
      const cols = [0xff2d2d, 0xffd400, 0x17b94a, 0xffffff, 0xff8a00]; const lan = [];
      for (let l = 0; l < 3; l++) for (let i = 0; i < 14; i++) { const u = i / 13, x = lerp(-4, 4, u), y = 3.5 - Math.sin(u * Math.PI) * 0.7 + l * 0.0, z = -0.5 - l * 1.6; const s = bas(new THREE.SphereGeometry(0.15, 12, 8), cols[(i + l) % 5]); s.scale.y = 1.3; s.position.set(x, y, z); G.add(s); lan.push(s); const g = glow(cols[(i + l) % 5], 0.8, 0.5); g.position.copy(s.position); G.add(g); }
      const sk = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.6, 24, 1, true), new THREE.MeshStandardMaterial({ map: tex(256, 128, (g, w, h) => { g.fillStyle = "#c8102e"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; const r = mulberry(8); for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(r() * w, r() * h, 6, 0, 7); g.fill(); } }), side: THREE.DoubleSide, roughness: 0.7 })); sk.castShadow = true; G.add(sk); return { sk, lan };
    },
    upd(t, S) { const u = sstep(0, 3.0, t), x = lerp(-3.6, 0, u), y = 0.85 + Math.abs(Math.sin(t * 4)) * 0.25 * (1 - sstep(3, 3.6, t)), p = to(V(x, y, 0.3), 0);
      setBall(p, E(0, t * 5, 0), 1.2); S.sk.position.set(p.x, 0.45, p.z); S.sk.scale.set(1 + 0.15 * Math.sin(t * 8), 1, 1 + 0.15 * Math.sin(t * 8)); S.sk.rotation.y = t * 5; S.lan.forEach((s, i) => { s.position.y += Math.sin(t * 2 + i) * 0.0008; });
      faceMs.forEach((m, i) => { if (i > 3) return; place(m, -2.7 + i * 1.8, 1.4 + Math.abs(Math.sin(t * 5 + i)) * 0.1, -2.6, 0.5 * sstep(1, 1.6, t) + 0.001); }); },
    cam(t) { camP.set(Math.sin(t * 0.3) * 0.4, 1.3, 4.4 - 0.1 * t); camL.set(0, 1.2, -1); setF(40); } });

  /* 10 · DON QUIJOTE */
  out.quijote = mk({ id: "quijote", T: T0, title: "🎬 DON QUIJOTE",
    caps: [{ a: 0, b: 1.7, t: "🎬 DON QUIJOTE DE LA MANCHA", c: "tit" }, { a: 2.0, b: 3.9, t: "«Sancho, aquellos son gigantes»" }, { a: 4.3, b: 6.2, t: "«…y el número era el del bingo»" }],
    sky: skyTex([[0, "#6fa8dc"], [0.5, "#cfe3f0"], [0.52, "#e6c27a"], [1, "#c8964a"]]), fog: [0xe6d6a8, 0.016], sun: [0xfff0c0, 2.6, [3, 6, 4]],
    build(G) {
      const gr = plane(40, 30, 0xc8964a, 0.95); G.add(gr); const mills = [];
      [[-3.6, -7, 1], [3.4, -8, 0.9], [0, -6.2, 1.15]].forEach(([x, z, s], i) => { const g = new THREE.Group(); const body = mesh(new THREE.CylinderGeometry(0.5, 0.85, 2.6, 14), 0xf1ead8, 0.8); body.position.y = 1.3; const cap = mesh(new THREE.ConeGeometry(0.75, 0.8, 14), 0x6b4a2a, 0.8); cap.position.y = 3.0; const hub = new THREE.Group(); hub.position.set(0, 2.75, 0.65);
        for (let b = 0; b < 4; b++) { const bl = mesh(new THREE.BoxGeometry(0.16, 2.2, 0.04), 0xd9cfb4, 0.8); bl.position.y = 1.1; const arm = new THREE.Group(); arm.rotation.z = b * Math.PI / 2; arm.add(bl); hub.add(arm); }
        g.add(body, cap, hub); g.position.set(x, 0, z); g.scale.setScalar(s); G.add(g); mills.push(hub); });
      return { mills };
    },
    upd(t, S) { S.mills.forEach((h, i) => { h.rotation.z = t * (0.8 + i * 0.2) * (t > 2.6 ? 3 : 1); });
      let p; if (t < 2.6) { const u = sstep(0, 1, t / 2.6); p = V(lerp(-4.6, 0, u), 0.32 + Math.abs(Math.sin(t * 7)) * 0.1, lerp(-1.5, -5.3, u)); } else p = to(V(0, 0.4, -5.3), sstep(2.6, 4.0, t)); if (t >= 2.6 && t < 4) p.y += Math.sin(sstep(2.6, 4.0, t) * Math.PI) * 1.4;
      setBall(p, E(t * 7, 0, t * 2), t < 2.6 ? 2.2 : lerp(2.2, 1.3, sstep(2.6, 4, t)));
      faceMs.forEach((m, i) => { if (i > 2) return; place(m, -2.2 + i * 2.2, 0.55, -1.2, 0.5 * sstep(1, 1.6, t) + 0.001); }); },
    cam(t) { camP.set(Math.sin(t * 0.25) * 0.5, 1.0 + 0.2 * sstep(2.6, 4, t), 4.4 - 0.1 * t); camL.set(0, 1.0, -3); setF(38); } });

  /* 11 · LA TOMATINA */
  out.tomatina = mk({ id: "tomatina", T: T0, title: "🍅 LA TOMATINA",
    caps: [{ a: 0, b: 1.7, t: "🍅 LA TOMATINA · BUÑOL", c: "tit" }, { a: 2.0, b: 3.9, t: "🍅 «¡Lanzad tomates!»" }, { a: 4.3, b: 6.2, t: "«¡Ni el bingo se libra!»" }],
    sky: skyTex([[0, "#4a90e0"], [1, "#bfe0ff"]]), fog: [0xcde6ff, 0.012], sun: [0xffffff, 2.8, [3, 7, 4]],
    build(G) {
      const rd = plane(6, 20, 0x8a8f9a, 0.85); rd.position.z = -3; G.add(rd); const cols = [0xf6ead2, 0xf0d9b8, 0xe8c8a8, 0xfff4e0];
      for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const h = 3 + (k % 2) * 1.2, b = mesh(new THREE.BoxGeometry(2.4, h, 2.2), cols[(k + (s > 0 ? 1 : 0)) % 4], 0.85); b.position.set(s * 3.9, h / 2, -1 - k * 2.3); G.add(b); const w = mesh(new THREE.BoxGeometry(0.5, 0.7, 0.05), 0x2a3a4a, 0.5); w.position.set(s * 2.68, 1.6, -1 - k * 2.3); G.add(w); }
      const tom = storm(110, new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshStandardMaterial({ color: 0xe0281e, roughness: 0.4 }), 13, [-2.6, 2.6, 0, 6, -6, 1.5]); G.add(tom);
      const spl = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshBasicMaterial({ color: 0xc81e14, transparent: true, opacity: 0.85, toneMapped: false })); spl.rotation.x = -Math.PI / 2; spl.position.y = 0.01; G.add(spl); return { tom, spl };
    },
    upd(t, S) { S.tom.userData.upd(t, 1.0); const u = sstep(0, 3.6, t), z = lerp(-7, 0.3, u); setBall(to(V(0, 0.2 + Math.abs(Math.sin(t * 6)) * 0.15 * (1 - u * 0.6), z), sstep(3.6, 4.4, t)), E(-t * 8, 0, 0), 1.3);
      S.spl.scale.setScalar(Math.max(0.001, 0.2 + sstep(2.5, 5.5, t) * 2.2)); S.spl.position.z = 0.3;
      faceMs.forEach((m, i) => { if (i > 3) return; place(m, i < 2 ? -2 : 2, 0.7 + Math.abs(Math.sin(t * 6 + i)) * 0.1, -0.6 - (i % 2) * 1.4, 0.5 * sstep(1, 1.6, t) + 0.001); }); },
    cam(t) { camP.set(0, 1.3, 4.6 - 0.1 * t); camL.set(0, 0.9, -2); setF(40); } });

  /* 12 · TORRENTE */
  out.torrente = mk({ id: "torrente", T: T0, title: "🎬 TORRENTE",
    caps: [{ a: 0, b: 1.7, t: "🎬 TORRENTE", c: "tit" }, { a: 2.0, b: 3.9, t: "🚨 «¡El brazo tonto de la ley!»" }, { a: 4.3, b: 6.2, t: "«¡Alto, que esto es una redada de bingo!»" }],
    sky: skyTex([[0, "#05060f"], [0.7, "#161a3a"], [1, "#2a2e5a"]]), fog: [0x0c1024, 0.03], sun: [0x8fa0ff, 1, [-2, 5, 3]],
    build(G) {
      const rd = plane(22, 5, 0x20232c, 0.7); rd.position.z = 0.6; G.add(rd);
      const dash = new THREE.InstancedMesh(new THREE.BoxGeometry(0.6, 0.01, 0.1), new THREE.MeshBasicMaterial({ color: 0xe8e4b0 }), 14); const o = new THREE.Object3D(); for (let i = 0; i < 14; i++) { o.position.set(-8 + i * 1.3, 0.01, 0.6); o.updateMatrix(); dash.setMatrixAt(i, o.matrix); } G.add(dash);
      const city = board(tex(1024, 256, (g, w, h) => { g.fillStyle = "#0b0d1c"; g.fillRect(0, 0, w, h); const r = mulberry(21); for (let b = 0; b < 16; b++) { const x = b * 64, bh = 80 + r() * 150; g.fillStyle = "#12152b"; g.fillRect(x, h - bh, 58, bh); for (let k = 0; k < 20; k++) { g.fillStyle = r() > 0.4 ? "#ffd98a" : "#222a4a"; g.fillRect(x + 6 + (k % 4) * 13, h - bh + 8 + Math.floor(k / 4) * 22, 7, 11); } } }), 20, 5); city.position.set(0, 2.5, -5); G.add(city);
      const car = new THREE.Group(); const body = mesh(new THREE.BoxGeometry(1.7, 0.5, 0.9), 0x8a8d90, 0.5, 0.4); body.position.y = 0.45; const cab = mesh(new THREE.BoxGeometry(0.9, 0.4, 0.8), 0xc9ccd0, 0.3, 0.3); cab.position.set(-0.1, 0.85, 0); car.add(body, cab);
      for (const [x, z] of [[-0.55, 0.45], [0.55, 0.45], [-0.55, -0.45], [0.55, -0.45]]) { const w = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.15, 14), 0x111111, 0.9); w.rotation.x = Math.PI / 2; w.position.set(x, 0.2, z); car.add(w); }
      const lr = bas(new THREE.BoxGeometry(0.14, 0.1, 0.18), 0xff2020), lb = bas(new THREE.BoxGeometry(0.14, 0.1, 0.18), 0x2060ff); lr.position.set(-0.1, 1.1, -0.2); lb.position.set(-0.1, 1.1, 0.2); car.add(lr, lb); G.add(car);
      const pr = new THREE.PointLight(0xff2020, 0, 6, 1.6), pb = new THREE.PointLight(0x2060ff, 0, 6, 1.6); pr.position.set(0, 1.4, 0.4); pb.position.set(0, 1.4, 0.4); reg(pr); reg(pb); scene.add(pr, pb); return { car, lr, lb, pr, pb };
    },
    show(S) { S.pr.visible = S.pb.visible = true; },
    upd(t, S) { const u = sstep(0, 2.6, t), x = lerp(-7, 0.2, u), slide = t > 2.2 ? Math.sin(sstep(2.2, 3.2, t) * Math.PI) * 0.35 : 0; S.car.position.set(x, 0, 0.6); S.car.rotation.y = slide * (t < 3.2 ? 1 : 0);
      const fl = Math.floor(t * 8) % 2; S.pr.intensity = fl ? 14 : 0; S.pb.intensity = fl ? 0 : 14; S.pr.position.x = S.pb.position.x = x; S.lr.visible = !!fl; S.lb.visible = !fl;
      const p = t < 3.0 ? V(x - 0.1, 1.45 + Math.abs(Math.sin(t * 5)) * 0.04, 0.6) : to(V(0.1, 1.45, 0.6), sstep(3.0, 4.2, t)); if (t >= 3 && t < 4.2) p.y += Math.sin(sstep(3.0, 4.2, t) * Math.PI) * 0.6; setBall(p, E(t * 3, t * 2, 0), t < 3 ? 0.9 : lerp(0.9, 1.3, sstep(3, 4.2, t)));
      faceMs.forEach((m, i) => { if (i > 2) return; place(m, -2.6 + i * 2.6, 1.0, -1.8, 0.5 * sstep(1.2, 1.8, t) + 0.001); }); },
    cam(t) { camP.set(0, 1.4, 4.4 - 0.1 * t); camL.set(0, 1.0, 0); setF(40); } });

  /* 13 · NOCHE ELECTORAL (escrutinio) */
  out.escrutinio = mk({ id: "escrutinio", T: T0, title: "📺 NOCHE ELECTORAL",
    caps: [{ a: 0, b: 1.7, t: "📺 NOCHE ELECTORAL", c: "tit" }, { a: 2.0, b: 3.9, t: "«Con el 100 % escrutado…»" }, { a: 4.3, b: 6.4, t: "«¡El bingo gana por mayoría absoluta!»" }],
    sky: new THREE.Color(0x070a1c), fog: [0x0a1030, 0.02], sun: [0xbfd0ff, 1.6, [2, 5, 4]], ball: [0xffffff, 3],
    build(G) {
      const fl = new THREE.Mesh(new THREE.CircleGeometry(4.2, 48), new THREE.MeshStandardMaterial({ color: 0x151a34, roughness: 0.25, metalness: 0.7 })); fl.rotation.x = -Math.PI / 2; G.add(fl);
      const cols = ["#ff2d2d", "#ff8a00", "#ffd400", "#17b94a", "#00b8d9", "#2f7bff", "#8a3dff", "#ff2d8a", "#12d4b4"];
      const scr = tex(1024, 512, () => { }); const bd = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.2), new THREE.MeshBasicMaterial({ map: scr, toneMapped: false })); bd.position.set(0, 2.5, -3.6); G.add(bd);
      const frame = bas(new THREE.BoxGeometry(6.6, 3.4, 0.05), 0x2a3a6a); frame.position.set(0, 2.5, -3.66); G.add(frame); return { scr, cols };
    },
    upd(t, S) { const g = S.scr.userData.cv.getContext("2d"), w = 1024, h = 512; g.fillStyle = "#0b1026"; g.fillRect(0, 0, w, h); g.fillStyle = "#c8102e"; g.fillRect(0, 0, w, 70); g.fillStyle = "#fff"; g.font = "900 44px system-ui"; g.textAlign = "left"; g.fillText("ESCRUTINIO · BINGO DE NOCHEVIEJA", 24, 50);
      const k = sstep(0.3, 3.4, t), n = b0.n || 34, ids = [n, ((n + 17) % 90) + 1, ((n + 38) % 90) + 1, ((n + 55) % 90) + 1, ((n + 71) % 90) + 1], base = [100, 62, 46, 31, 18];
      ids.forEach((id, i) => { const y = 100 + i * 78, bw = base[i] * 8 * k; g.fillStyle = S.cols[Math.min(8, Math.floor((id - 1) / 10))]; g.fillRect(150, y, bw, 56); g.fillStyle = "#fff"; g.font = "900 40px system-ui"; g.fillText("Nº " + id, 24, y + 42); g.fillText(Math.round(base[i] * 0.52 * k) + " %", 150 + bw + 12, y + 42); });
      g.fillStyle = "#ffd24a"; g.font = "800 34px system-ui"; g.fillText("escrutado: " + Math.round(k * 100) + " %", 24, 492); S.scr.needsUpdate = true;
      const u = sstep(2.4, 4.0, t); setBall(to(V(lerp(-3.5, 0, u), lerp(0.4, 1.1, u) + Math.sin(u * 3.14) * 1, lerp(-2.5, 0.3, u)), 0), E(t * 3, t * 2, 0), 1.2);
      faceMs.forEach((m, i) => { if (i > 3) return; place(m, -2.8 + i * 1.9, 0.5, -1.0, 0.45 * sstep(1, 1.6, t) + 0.001); }); },
    cam(t) { camP.set(0, 1.5, 4.6 - 0.1 * t); camL.set(0, 1.6, -1); setF(40); } });

  /* 14 · LOS REYES MAGOS */
  out.reyes = mk({ id: "reyes", T: T0, title: "🎬 LOS REYES MAGOS",
    caps: [{ a: 0, b: 1.7, t: "⭐ LOS REYES MAGOS", c: "tit" }, { a: 2.0, b: 3.9, t: "«Melchor, Gaspar y Baltasar»" }, { a: 4.3, b: 6.4, t: "«¡Hoy bingo… y el 6 de enero, regalos!»" }],
    sky: skyTex([[0, "#050818"], [0.6, "#14204a"], [1, "#3a3a6a"]]), fog: [0x0c1432, 0.014], sun: [0x9fb4ff, 1.3, [-3, 5, 3]], ball: [0xffd36a, 4], stars: true,
    build(G) {
      const sand = 0x7a6244;[[-3.6, -0.6, -3, 3.4], [3.8, -0.8, -4, 3.6], [0, -1.2, -7, 5]].forEach(([x, y, z, r]) => { const d = mesh(new THREE.SphereGeometry(r, 24, 12), sand, 0.95); d.scale.y = 0.35; d.position.set(x, y, z); G.add(d); });
      const star = new THREE.Group(); const gl = glow(0xffe8a0, 3.4, 0.95); star.add(gl); for (let i = 0; i < 4; i++) { const r = bas(new THREE.PlaneGeometry(0.06, i % 2 ? 2.2 : 3.4), 0xfff2c0); r.rotation.z = i * Math.PI / 4; r.material.transparent = true; r.material.opacity = 0.9; r.material.blending = THREE.AdditiveBlending; star.add(r); } star.position.set(2.2, 5.2, -6); G.add(star);
      const crowns = []; [0xffd24a, 0xffc040, 0xffe27a].forEach((col, i) => { const g = new THREE.Group(); const band = mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.16, 16, 1, true), col, 0.25, 0.9); band.material.side = THREE.DoubleSide; g.add(band); for (let k = 0; k < 5; k++) { const sp = mesh(new THREE.ConeGeometry(0.04, 0.14, 6), col, 0.25, 0.9); const a = k / 5 * 6.283; sp.position.set(Math.cos(a) * 0.19, 0.14, Math.sin(a) * 0.19); g.add(sp); } const gf = glow(col, 1.2, 0.6); g.add(gf); G.add(g); crowns.push(g); });
      return { star, crowns };
    },
    upd(t, S) { S.star.rotation.z = t * 0.3; S.star.scale.setScalar(1 + Math.sin(t * 4) * 0.06);
      S.crowns.forEach((g, i) => { const x = lerp(-4.5, 4.5, ((t * 0.18 + i * 0.28) % 1)), y = 0.9 + 0.35 * i + Math.sin(t * 2 + i) * 0.08; g.position.set(x, y, -2.2 - i * 0.6); g.rotation.y = t; });
      const u = sstep(0.3, 3.6, t), sp = V(2.2, 5.2, -6), end = FP.clone(), p = sp.clone().lerp(end, u); p.x += Math.sin(u * 8) * 0.5 * (1 - u); p.y += Math.sin(u * 3.14) * 0.4;
      setBall(p, E(t * 3, t * 2, 0), lerp(0.5, 1.3, u)); if (t > 3.6) { b0.p.y += bob(t); b0.mesh.position.copy(b0.p); }
      faceMs.forEach((m, i) => { if (i > 2) return; place(m, -2.2 + i * 2.2, 0.6, -0.8, 0.5 * sstep(1.2, 1.9, t) + 0.001); }); },
    cam(t) { camP.set(Math.sin(t * 0.2) * 0.4, 1.3, 4.5 - 0.1 * t); camL.set(0, 1.9, -2); setF(40); } });

  return out;
}
