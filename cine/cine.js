/* Secuencias cinematográficas de la bola (WebGL con three.js).
   Escena «bombo» (jaula con 90 bolas y física) aquí; las 24 de película están en escenas3.js y el taller 3D (personajes, cielos, agua…) en mundo.js.
   En todas la bola elegida acaba como protagonista (plano héroe con foco propio y halo de su color).
   Es DETERMINISTA: seek(t) reconstruye cualquier instante (se reproduce en tiempo real o se exporta a vídeo). */
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { Reflector } from "three/addons/objects/Reflector.js";
import { crearMundo } from "./mundo.js?v=2";
import { addScenes } from "./escenas3.js?v=5";

const COLS = ["#ff2d2d", "#ff8a00", "#ffd400", "#17b94a", "#00b8d9", "#2f7bff", "#8a3dff", "#ff2d8a", "#12d4b4"];   // más vivos para que la bola destaque
const colOf = n => COLS[Math.min(8, Math.floor((n - 1) / 10))];
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const R = 1.0, BR = 0.115, C = new THREE.Vector3(0, 1.3, 0);          // radio del bombo, radio de bola, centro
const EMO = ["😀", "🥳", "😎", "🤪", "😍", "🤠", "😜", "🥰"];

export function createCine(canvas, opts = {}) {
  const W = opts.width || canvas.clientWidth || 1280, H = opts.height || canvas.clientHeight || 720, low = !!opts.low;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !low, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(opts.pixelRatio || 1); renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;

  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x05040a); scene.fog = new THREE.FogExp2(0x07050f, 0.045);
  const pm = new THREE.PMREMGenerator(renderer); const envSala = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environment = envSala; scene.environmentIntensity = 0.26;
  const camera = new THREE.PerspectiveCamera(34, W / H, 0.05, 80);

  /* ---------- luces ---------- */
  const key = new THREE.SpotLight(0xffe0b0, 75, 30, 0.42, 0.7, 1.6); key.position.set(3.2, 6.4, 4.2); key.target.position.set(0, 1.0, 0.6);
  key.castShadow = true; key.shadow.mapSize.set(low ? 1024 : 2048, low ? 1024 : 2048); key.shadow.bias = -0.0004; key.shadow.radius = 5; scene.add(key, key.target);
  const rimA = new THREE.PointLight(0x2aa8ff, 24, 14, 1.8); rimA.position.set(-4.2, 2.4, -2.8);
  const rimB = new THREE.PointLight(0xff3a86, 20, 14, 1.8); rimB.position.set(4.4, 1.2, -2.6);
  const under = new THREE.PointLight(0xffb347, 6, 8, 2); under.position.set(0, 0.2, 2.2);
  const fill = new THREE.PointLight(0xfff1de, 0, 9, 1.6);
  const heroSpot = new THREE.SpotLight(0xffffff, 0, 12, 0.3, 0.85, 1.7); heroSpot.castShadow = false; scene.add(heroSpot, heroSpot.target);
  scene.add(rimA, rimB, under, fill);
  const sol = new THREE.DirectionalLight(0xffffff, 3); sol.castShadow = true; sol.shadow.mapSize.set(low ? 1024 : 2048, low ? 1024 : 2048); sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.03; sol.shadow.radius = 3; Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 7, bottom: -5, near: 0.5, far: 40 });
  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1), ambL = new THREE.AmbientLight(0xffffff, 0); scene.add(sol, sol.target, hemi, ambL); let sacude = 0;

  /* ---------- escenario común (suelo espejo) ---------- */
  const stage = new THREE.Group(); scene.add(stage);
  const mirror = new Reflector(new THREE.CircleGeometry(4.2, 64), { clipBias: 0.003, textureWidth: Math.round(W * (low ? .35 : .6)), textureHeight: Math.round(H * (low ? .35 : .6)), color: 0x6c6c78 });
  mirror.rotation.x = -Math.PI / 2; stage.add(mirror);
  const gradC = document.createElement("canvas"); gradC.width = gradC.height = 256; { const g = gradC.getContext("2d"), gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, "rgba(6,5,12,.6)"); gr.addColorStop(.55, "rgba(6,5,12,.82)"); gr.addColorStop(1, "rgba(5,4,10,1)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
  const veil = new THREE.Mesh(new THREE.CircleGeometry(4.2, 64), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gradC), transparent: true, depthWrite: false }));
  veil.rotation.x = -Math.PI / 2; veil.position.y = 0.004; stage.add(veil);
  const shadowPlane = new THREE.Mesh(new THREE.CircleGeometry(4.2, 48), new THREE.ShadowMaterial({ opacity: 0.55 }));
  shadowPlane.rotation.x = -Math.PI / 2; shadowPlane.position.y = 0.008; shadowPlane.receiveShadow = true; stage.add(shadowPlane);
  const gold = new THREE.MeshStandardMaterial({ color: 0xffc94d, metalness: 1, roughness: 0.26 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1b1722, metalness: 0.8, roughness: 0.35 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.05, 12, 96), gold); rim.rotation.x = Math.PI / 2; rim.position.y = 0.03; stage.add(rim);

  /* ---------- bombo (con una boca de salida de verdad) ---------- */
  const bombo = new THREE.Group(); scene.add(bombo);
  const cage = new THREE.Group(); cage.position.copy(C); bombo.add(cage);
  const ringGeo = new THREE.TorusGeometry(R, 0.02, 10, 96);
  for (let i = 0; i < 8; i++) { const r = new THREE.Mesh(ringGeo, gold); r.rotation.x = (i / 8) * Math.PI; r.castShadow = true; cage.add(r); }       // meridianos: pasan por el eje X
  for (const lat of [-0.62, -0.31, 0.31, 0.62]) { const rr = Math.sqrt(1 - lat * lat), r = new THREE.Mesh(new THREE.TorusGeometry(rr * R, 0.014, 8, 80), gold); r.rotation.y = Math.PI / 2; r.position.x = lat * R; r.castShadow = true; cage.add(r); }
  for (const lat of [-1, 1]) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 24), gold); cap.rotation.z = Math.PI / 2; cap.position.x = lat * R; cage.add(cap); }
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.9, 20), gold); axle.rotation.z = Math.PI / 2; axle.position.copy(C); axle.castShadow = true; bombo.add(axle);
  const crank = new THREE.Group(); crank.position.set(1.45, C.y, 0); { const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 14), gold); arm.position.y = 0.21; const knob = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 16), new THREE.MeshStandardMaterial({ color: 0xd81b60, metalness: 0.3, roughness: 0.25 })); knob.position.y = 0.44; crank.add(arm, knob); } bombo.add(crank);
  for (const s of [-1, 1]) {
    const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 1.55, 14), darkMetal); leg1.position.set(s * 1.45, 0.78, 0.0); leg1.castShadow = true; bombo.add(leg1);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 1.5), darkMetal); foot.position.set(s * 1.45, 0.04, 0); foot.castShadow = true; bombo.add(foot);
  }
  const hN = new THREE.Vector3(0, -0.5, 0.866).normalize();              // dirección de la boca desde el centro del bombo
  const H0 = C.clone().addScaledVector(hN, R);                           // la boca está EN la esfera
  const hatchDir = new THREE.Vector3(0, -0.52, 1.03).normalize(), hatchLen = 1.15;
  { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.024, 12, 40), gold); ring.position.copy(H0); ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), hN); ring.castShadow = true; bombo.add(ring);
    const lip = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.16, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0xffc94d, metalness: 1, roughness: 0.3, side: THREE.DoubleSide }));
    lip.position.copy(H0).addScaledVector(hN, 0.05); lip.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), hN); bombo.add(lip);
    const ramp = new THREE.Group(), nrm = new THREE.Vector3(0, 1.03, 0.52).normalize();
    ramp.position.copy(H0).addScaledVector(hatchDir, hatchLen / 2 + 0.05).addScaledVector(nrm, -(BR + 0.015)); ramp.lookAt(ramp.position.clone().add(hatchDir));
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.025, hatchLen + 0.1), gold); plate.castShadow = true; plate.receiveShadow = true; ramp.add(plate);
    for (const s of [-1, 1]) { const rail = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.07, hatchLen + 0.1), gold); rail.position.set(s * 0.17, 0.04, 0); ramp.add(rail); } bombo.add(ramp); }

  /* ---------- fotos y caras (se pasan desde el bingo) ---------- */
  const faceMs = [], NF = 10;
  function mkFace() {
    const c = document.createElement("canvas"); c.width = c.height = 320; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false })); m.userData = { c, tex }; return m;
  }
  function paintFace(m, img, emo) {
    const { c, tex } = m.userData, g = c.getContext("2d"); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 160, 160); g.save(); g.beginPath(); g.arc(80, 80, 74, 0, 7); g.closePath(); g.clip();
    if (img) { const s = Math.min(img.naturalWidth, img.naturalHeight); g.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, 160, 160); } else { g.fillStyle = "#ffd24a"; g.fillRect(0, 0, 160, 160); g.font = "100px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(emo, 80, 88); }
    g.restore(); g.lineWidth = 5; g.strokeStyle = "#fff"; g.beginPath(); g.arc(80, 80, 74, 0, 7); g.stroke(); tex.needsUpdate = true;
  }
  for (let i = 0; i < NF; i++) { const m = mkFace(); paintFace(m, null, EMO[i % EMO.length]); m.visible = false; scene.add(m); faceMs.push(m); }
  function setFaces(urls) {
    if (!urls || !urls.length) return;                                    // en el orden que llegan: los primeros son los protagonistas
    faceMs.forEach((m, i) => { const u = urls[i % urls.length], im = carga(u); m.userData.u = u; const pinta = () => { if (m.userData.u === u && im.naturalWidth) paintFace(m, im); }; if (im.complete && im.naturalWidth) pinta(); else im.addEventListener("load", pinta, { once: true }); });
    for (const k of prep.keys()) if (!urls.includes(k)) prep.delete(k);
  }
  const prep = new Map(), carga = u => { let im = prep.get(u); if (!im) { im = new Image(); im.src = u; prep.set(u, im); } return im; };
  const preparaCaras = urls => (urls || []).forEach(carga);
  const pols = [], NP = 8;
  for (let i = 0; i < NP; i++) {
    const g = new THREE.Group(), c = document.createElement("canvas"); c.width = 256; c.height = 256; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const fr = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.46, 0.012), new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.7 })); fr.castShadow = true;
    const ph = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.32), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); ph.position.set(0, 0.03, 0.0075);
    g.add(fr, ph); g.userData = { c, tex, fr, ph, has: false }; g.visible = false; scene.add(g); pols.push(g);
  }
  function setPhotos(urls) {
    if (!urls || !urls.length) return; const l = urls.slice().sort(() => Math.random() - 0.5);
    pols.forEach((g, i) => { const im = new Image(); im.onload = () => { const { c, tex } = g.userData, x = c.getContext("2d"), a = Math.sqrt(im.naturalWidth / im.naturalHeight), { fr, ph } = g.userData; x.drawImage(im, 0, 0, 256, 256); ph.scale.set(a, 1 / a, 1); fr.scale.set((0.32 * a + 0.06) / 0.38, (0.32 / a + 0.14) / 0.46, 1);   /* foto entera: el marco toma su forma */ tex.needsUpdate = true; g.userData.has = true; }; im.src = l[i % l.length]; });
  }
  const usePols = () => pols.some(g => g.userData.has);

  /* ---------- bolas ---------- */
  const texCache = new Map();
  try { document.fonts && document.fonts.load("900 120px Cinzel"); } catch (e) { }
  function ballTex(n) {
    if (texCache.has(n)) return texCache.get(n);
    const c = document.createElement("canvas"); c.width = 768; c.height = 384; const g = c.getContext("2d"), col = colOf(n);
    g.scale(0.75, 0.75); g.fillStyle = col; g.fillRect(0, 0, 1024, 512);
    for (const cx of [256, 768]) { g.fillStyle = "#fbf7ee"; g.beginPath(); g.arc(cx, 256, 142, 0, 7); g.fill(); g.fillStyle = "#14100a"; g.font = `900 ${n > 9 ? 150 : 200}px Cinzel,Georgia,serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(n), cx, 272);
      if (n === 6 || n === 9) { g.fillRect(cx - 44, 372, 88, 14); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; texCache.set(n, t); return t;
  }
  const ballGeo = new THREE.SphereGeometry(BR, low ? 24 : 48, low ? 16 : 32);
  const balls = []; let chosenN = 34, assignedAll = false;
  for (let i = 0; i < 90; i++) {
    const mat = new THREE.MeshPhysicalMaterial({ roughness: 0.3, metalness: 0.0, clearcoat: 0.6, clearcoatRoughness: 0.2, specularIntensity: 0.4, emissive: 0xffffff, emissiveIntensity: 0 });
    const mesh = new THREE.Mesh(ballGeo, mat); mesh.castShadow = true; scene.add(mesh);
    balls.push({ n: 0, mesh, p: new THREE.Vector3(), v: new THREE.Vector3(), q: new THREE.Quaternion(), w: new THREE.Vector3(), mode: 0 });
  }
  const b0 = balls[0];
  function assign(n, all) {
    chosenN = n; const rnd = mulberry(1234 + n), nums = []; for (let i = 1; i <= 90; i++) if (i !== n) nums.push(i); for (let i = nums.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [nums[i], nums[j]] = [nums[j], nums[i]]; }
    nums.unshift(n);
    const lim = all ? 90 : 1; for (let i = 0; i < lim; i++) { balls[i].n = nums[i]; const m = balls[i].mesh.material; m.map = ballTex(nums[i]); m.emissiveMap = m.map; m.needsUpdate = true; }
    assignedAll = all;
  }

  /* ---------- simulación del bombo (paso fijo, determinista) ---------- */
  const DT = 1 / 120; let simT = 0, rampStart = 0, rampFrom = new THREE.Vector3(), ejected = false, cageAngle = 0;
  const TB = { eject: 1.9, off: 3.1, hero: 4.3, confetti: 4.6, end: 7.4 };
  const omega0 = t => 2.4 * sstep(0, 0.9, t) * (1 - sstep(TB.eject - 1.0, TB.eject - 0.1, t));
  let K = 1; {                                                            // la jaula se detiene con un hueco entre barrotes justo en la boca
    let a = 0; for (let t = 0; t < TB.eject; t += DT) a += omega0(t) * DT;
    const psi = Math.atan2(hN.z, hN.y), step = Math.PI / 8; let tgt = psi - Math.PI / 16; while (tgt < a * 0.9) tgt += step; while (tgt - step > a * 0.9) tgt -= step; K = tgt / a;
  }
  const omegaAt = t => K * omega0(t);
  function resetSim() {
    assign(chosenN, true); simT = 0; ejected = false; cageAngle = 0; const rnd = mulberry(77 + chosenN);
    balls.forEach(b => { const a = rnd() * 6.283, d = Math.cbrt(rnd()) * (R - BR) * 0.9, z = rnd() * 2 - 1, rr = Math.sqrt(1 - z * z);
      b.p.set(z * d, C.y + rr * Math.sin(a) * d * 0.9, rr * Math.cos(a) * d); b.v.set((rnd() - .5) * 1.5, (rnd() - .5) * 1.5, (rnd() - .5) * 1.5); b.q.setFromEuler(new THREE.Euler(rnd() * 6, rnd() * 6, rnd() * 6)); b.w.set(0, 0, 0); b.mode = 0; });
  }
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), nrm = new THREE.Vector3(), vw = new THREE.Vector3(), vr = new THREE.Vector3(), rel = new THREE.Vector3(), dq = new THREE.Quaternion();
  const inner = C.clone().addScaledVector(hN, R - BR - 0.02);
  function step(dt) {
    const om = omegaAt(simT), g = -9.8;
    for (const b of balls) {
      if (b.mode === 0) {
        b.v.y += g * dt;
        if (b === b0 && simT > TB.eject - 1.1 && simT < TB.eject) { tmp.copy(inner).sub(b.p).multiplyScalar(26).addScaledVector(b.v, -8); b.v.addScaledVector(tmp, dt); }   // la bola elegida se acerca a la boca
        b.p.addScaledVector(b.v, dt);
        rel.copy(b.p).sub(C); const d = rel.length();
        if (d > R - BR) { nrm.copy(rel).divideScalar(d); b.p.copy(C).addScaledVector(nrm, R - BR);
          vw.set(0, -om * rel.z, om * rel.y); vr.copy(b.v).sub(vw); const vn = vr.dot(nrm);
          if (vn > 0) { b.v.addScaledVector(nrm, -(1.3) * vn); vr.copy(b.v).sub(vw); }
          const vt = vr.clone().addScaledVector(nrm, -vr.dot(nrm)); b.v.addScaledVector(vt, -(1 - Math.exp(-7 * dt)) * 0.7);
          const wt = tmp.copy(nrm).cross(vt).multiplyScalar(-1 / BR); b.w.lerp(wt, Math.min(1, 9 * dt)); }
      } else if (b.mode === 1) {
        const k = simT - rampStart, a = sstep(0, 0.3, k);
        if (k < 0.3) { b.p.lerpVectors(rampFrom, H0, a); b.w.set(2, 0.5, 0); }
        else { const s = Math.min(1, (k - 0.3) / (TB.off - TB.eject - 0.2)), e = s * s * 0.55 + s * 0.45; b.p.copy(H0).addScaledVector(hatchDir, hatchLen * e);
          b.w.set(5 + 3 * s, 0, 0); if (s >= 1) { b.mode = 2; b.v.copy(hatchDir).multiplyScalar(1.5); } }
      } else if (b.mode === 2) {
        b.v.y += g * dt; b.p.addScaledVector(b.v, dt);
        if (b.p.y < BR) { b.p.y = BR; if (b.v.y < 0) b.v.y *= -0.46; if (Math.abs(b.v.y) < 0.35) b.v.y = 0; }
        if (b.p.y <= BR + 0.001) { b.v.x *= (1 - 0.9 * dt); b.v.z *= (1 - 0.9 * dt); const sp = Math.hypot(b.v.x, b.v.z); if (sp < 0.04) { b.v.x = b.v.z = 0; } b.w.set(b.v.z / BR, 0, -b.v.x / BR); }
      }
      if (b.w.lengthSq() > 1e-8) { const a = b.w.length() * dt; dq.setFromAxisAngle(tmp.copy(b.w).normalize(), a); b.q.premultiply(dq); }
    }
    for (let i = 0; i < balls.length; i++) { const a = balls[i]; if (a.mode !== 0) continue;
      for (let j = i + 1; j < balls.length; j++) { const b = balls[j]; if (b.mode !== 0) continue;
        tmp.copy(b.p).sub(a.p); const dd = tmp.lengthSq(), m = 2 * BR; if (dd < m * m && dd > 1e-9) { const d = Math.sqrt(dd); tmp.divideScalar(d); const ov = (m - d) / 2;
          a.p.addScaledVector(tmp, -ov); b.p.addScaledVector(tmp, ov); const rv = tmp2.copy(b.v).sub(a.v).dot(tmp);
          if (rv < 0) { const jn = -(1 + 0.55) * rv / 2; a.v.addScaledVector(tmp, -jn); b.v.addScaledVector(tmp, jn); } } } }
    if (!ejected && simT >= TB.eject) { b0.mode = 1; rampStart = simT; rampFrom.copy(b0.p); ejected = true; }
    cageAngle += om * dt; simT += dt;
  }
  function simTo(t) { if (t < simT - 1e-6) resetSim(); while (simT + DT <= t + 1e-9) step(DT); }

  /* ---------- efectos: confeti, polvo, rayo, halo ---------- */
  const NCONF = low ? 90 : 240, conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.07, 0.12), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), NCONF);
  const cdat = []; { const r = mulberry(5); for (let i = 0; i < NCONF; i++) { const a = r() * 6.283, up = 2.2 + r() * 3.4, sp = 0.6 + r() * 2.4; cdat.push({ vx: Math.cos(a) * sp, vy: up, vz: Math.sin(a) * sp, rx: r() * 9, ry: r() * 9, spin: (r() - .5) * 18, sc: 0.7 + r() * 0.8 }); conf.setColorAt(i, new THREE.Color(["#ffd24a", "#ff4d6d", "#4cc9f0", "#80ed99", "#fff", "#b388ff"][i % 6]).multiplyScalar(0.9)); } }
  conf.frustumCulled = false; scene.add(conf); const dummy = new THREE.Object3D();
  const dustN = low ? 120 : 380, dustGeo = new THREE.BufferGeometry(), dustBase = new Float32Array(dustN * 3); { const r = mulberry(9); for (let i = 0; i < dustN * 3; i += 3) { dustBase[i] = (r() - .5) * 9; dustBase[i + 1] = r() * 4.5; dustBase[i + 2] = (r() - .5) * 9 - 0.5; } }
  dustGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(dustBase), 3));
  const dotC = document.createElement("canvas"); dotC.width = dotC.height = 64; { const g = dotC.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
  const dotTex = new THREE.CanvasTexture(dotC);
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ map: dotTex, size: 0.085, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffe2b0 })); scene.add(dust);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(2.6, 7.2, 48, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { k: { value: 0.04 } }, vertexShader: "varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }",
    fragmentShader: "varying vec2 vUv; varying vec3 vN; varying vec3 vV; uniform float k; void main(){ float f=pow(abs(dot(normalize(vN),normalize(vV))),1.5); float h=pow(clamp(1.0-vUv.y,0.,1.),1.6); gl_FragColor=vec4(vec3(1.0,.86,.62),f*h*k); }" }));
  { const dir = new THREE.Vector3().subVectors(key.target.position, key.position).normalize(); beam.position.copy(key.position).addScaledVector(dir, 3.6); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir); beam.rotateX(Math.PI); } scene.add(beam);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, toneMapped: false })); halo.renderOrder = 5; scene.add(halo);

  /* ---------- posproceso ---------- */
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: low ? 0 : 4 })); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.14, 0.4, 1.5); composer.addPass(bloom);
  const bokeh = low ? null : new BokehPass(scene, camera, { focus: 4.0, aperture: 0.00018, maxblur: 0.012 }); if (bokeh) composer.addPass(bokeh);
  // el desenfoque calcula distancias: humo, chispas y brillos no cuentan
  let finos = []; if (bokeh) { const rr = bokeh.render.bind(bokeh); bokeh.render = (...q) => { const v = finos.filter(o => o.visible); v.forEach(o => { o.visible = false; }); rr(...q); v.forEach(o => { o.visible = true; }); }; }
  const buscaFinos = () => { finos = []; scene.traverseVisible(o => { if (o.material && !Array.isArray(o.material) && o.material.transparent && !o.material.depthWrite) finos.push(o); }); };
  const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, time: { value: 0 }, asp: { value: W / H }, bars: { value: opts.bars == null ? 1 : opts.bars }, flash: { value: 0 }, tint: { value: new THREE.Vector3(1, 1, 1) }, ray: { value: 0 }, sun: { value: new THREE.Vector2(.5, .5) } },
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `varying vec2 vUv; uniform sampler2D tDiffuse; uniform float time, asp, bars, flash, ray; uniform vec3 tint; uniform vec2 sun;
      float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233))+time)*43758.5453); }
      void main(){ vec2 c=vUv-.5; float r=length(c);
        vec2 off=c*r*0.01; vec3 col=vec3(texture2D(tDiffuse,vUv+off).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-off).b);
        if(ray>.001){ vec2 d=(sun-vUv)/26.; vec2 q=vUv+d*h(vUv*700.); vec3 s=vec3(0.); float w=1.; for(int i=0;i<26;i++){ vec3 k=texture2D(tDiffuse,q).rgb; float b=dot(k,vec3(.3,.6,.1)); s+=min(k,vec3(2.))*smoothstep(.75,1.5,b)*w; w*=.95; q+=d; } col+=s/26.*ray*2.2; }
        float l=dot(col,vec3(.299,.587,.114)); col=mix(col,col*vec3(.86,1.0,1.1),smoothstep(.5,.0,l)*.5); col=mix(col,col*vec3(1.1,1.0,.86),smoothstep(.2,1.,l)*.45); col*=tint;
        col*=1.0-smoothstep(.25,.95,r)*.5; col+=(h(vUv*vec2(asp,1.)*900.)-.5)*.018; col+=flash*vec3(1.,.9,.7);
        float bh=(1.-(asp>2.39?1.:asp/2.39))*.5*bars; if(vUv.y<bh||vUv.y>1.-bh) col=vec3(0.);
        gl_FragColor=vec4(col,1.); }` });
  composer.addPass(grade); composer.addPass(new OutputPass());

  /* ================= ESCENAS ================= */
  const camP = new THREE.Vector3(), camL = new THREE.Vector3(); let camF = 34;
  const group = (...a) => { const g = new THREE.Group(); a.forEach(x => g.add(x)); scene.add(g); return g; };
  const matBox = (c, r = 0.9) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0.05 });
  const rollQ = (q, ax, ang) => { q.setFromAxisAngle(ax, ang); return q; };
  const AX = new THREE.Vector3(1, 0, 0);
  const place = (m, x, y, z, s) => { m.visible = true; m.position.set(x, y, z); m.scale.set(s, s, 1); m.lookAt(camera.position); };

  const extras = [], reg = o => { o.visible = false; extras.push(o); return o; };
  const mundo = crearMundo({ scene, camera, renderer, reg, mulberry, sstep, lerp, clamp, faceMs, dotTex });
  // teatro del bombo: telón, bombillas y la familia animando a los lados
  const teatro = reg(new THREE.Group()); scene.add(teatro); let fuegosB;
  { const { X, M, G, luz, oro, inst, esf, caja, haz, fuegos } = mundo, tg = new THREE.PlaneGeometry(30, 6.4, 520, 24), tp = tg.attributes.position; for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), y = tp.getY(i); tp.setZ(i, Math.sin(x * 7.5 + Math.sin(y * .6) * .5) * .16 + Math.sin(x * 17) * .035); } tg.computeVertexNormals();
    teatro.add(X(tg, M(0x8a0c1c, { r: 0.62 }), 0, 3, -5.6)); for (let k = -7; k <= 7; k++) { const f = X(new THREE.TorusGeometry(1.08, 0.34, 14, 30, Math.PI), M(0xa8142a, { r: 0.6 }), k * 2.1, 5.2, -5.1, 0, 0, Math.PI); f.scale.y = 0.62; teatro.add(f, X(new THREE.TorusGeometry(1.08, 0.035, 8, 30, Math.PI), oro, k * 2.1, 4.98, -4.84, 0, 0, Math.PI)); }
    teatro.add(inst(esf(0.055, 10, 8), luz(0xffc870, 2.6), 60, 1, (i, o) => { const a = i / 60 * 6.283; o.position.set(Math.cos(a) * 4.34, 0.06, Math.sin(a) * 4.34); })); [-3.4, 3.4].forEach((x, i) => { const h = haz(i ? 0xff5a9a : 0x4aa8ff, 1.3, 7, 0.1); h.position.set(x, 6.2, -3.6); h.rotation.z = i ? -0.35 : 0.35; teatro.add(h); });
    fuegosB = fuegos([[-2.6, 3.2, -3.6, 0xffc83a, TB.off], [2.6, 3.5, -3.6, 0xff4a7a, TB.off + .35], [0, 3.9, -4, 0x4ad8ff, TB.off + .8]], 3, 0.9); teatro.add(fuegosB); }
  /* --- bombo --- */
  const KA = { p: new THREE.Vector3(4.7, 2.7, 6.1), l: new THREE.Vector3(0, 1.25, 0), f: 36 }, KB = { p: new THREE.Vector3(2.2, 1.55, 3.45), l: new THREE.Vector3(0, 1.2, 0.2), f: 30 }, KC = { p: new THREE.Vector3(-1.5, 0.8, 3.7) };
  const sBombo = { id: "bombo", T: TB, title: "",
    caps: [], enter() { resetSim(); }, show() { bombo.visible = stage.visible = beam.visible = teatro.visible = true; sol.visible = hemi.visible = false; ["#c8102e", "#1a4ab0", "#d8a820", "#1a8a4a", "#8a2aa0", "#e06a1a"].forEach((k, i) => mundo.viste(i, k, 0x15151d, "mago", k)); },
    upd(t) { fuegosB.T(t); for (let i = 0; i < 6; i++) mundo.P(i, (i % 2 ? 1 : -1) * (2.15 + (i >> 1) * 0.55), 0, -0.9 - (i >> 1) * 0.65, t, { a: t > TB.eject ? "salta" : "baila", s: 0.95 }); simTo(t); cage.rotation.x = cageAngle; crank.rotation.set(cageAngle, 0, 0); balls.forEach(b => { b.mesh.visible = true; b.mesh.position.copy(b.p); b.mesh.quaternion.copy(b.q); });
      if (usePols()) pols.forEach((g, i) => { const x = -3.3 + i * 0.95, y = 2.6 + Math.sin(i * 1.7) * 0.35 + Math.sin(t * 0.8 + i) * 0.03; g.visible = true; g.position.set(x, y + 0.35, -4.2 - (i % 2) * 0.4); g.rotation.set(0, 0.15 * Math.sin(i), 0.08 * Math.sin(i * 2.3 + t * 0.7)); }); },
    cam(t) { const ball = b0.p, T = TB;
      if (t < T.eject) { const s = sstep(0, T.eject, t); camP.lerpVectors(KA.p, KB.p, s); camL.lerpVectors(KA.l, KB.l, s); camF = lerp(KA.f, KB.f, s); camP.x += Math.sin(t * 0.7) * 0.05; }
      else { const s = sstep(T.eject, T.hero, t); camP.lerpVectors(KB.p, KC.p, sstep(T.eject, T.off + 0.4, t)); camP.y += Math.sin(s * 3.14) * 0.15; camL.lerpVectors(KB.l, ball, sstep(T.eject, T.eject + 0.6, t)); camF = lerp(KB.f, 30, s); } } };

  const NUEVAS = addScenes(mundo, { scene, reg, mulberry, sstep, lerp, clamp, BR, b0, camP, camL, setF: v => { camF = v; }, sol, hemi, pm, envSala, setAmb: v => { ambL.intensity = v; }, golpe: v => { sacude = v; }, num: () => chosenN });
  // remate común: onda expansiva, destellos y fuegos artificiales alrededor de la bola elegida
  const onda = [0, 1].map(() => { const m = reg(new THREE.Mesh(new THREE.RingGeometry(0.965, 1, 96), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false }))); scene.add(m); return m; });
  const sol2 = reg(mundo.pantalla(1, 1, "uniform vec3 c;uniform float k;void main(){vec2 p=u*2.-1.;float r=length(p),a=atan(p.y,p.x);float s=pow(.5+.5*sin(a*11.+t*.7),5.)+.7*pow(.5+.5*sin(a*17.-t*.5),7.);float f=s*smoothstep(1.,.16,r)*smoothstep(.1,.3,r);gl_FragColor=vec4(mix(c,vec3(1.,.9,.6),.45)*f*k,1.);}", { c: { value: new THREE.Color() }, k: { value: 0 } })); Object.assign(sol2.material, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }); scene.add(sol2);
  const chispas = reg(mundo.particulas(low ? 160 : 420, 77, (i, r) => { const d = mundo.esfDir(r), s = 0.8 + r() * 2.4; return { p: d.map(x => x * 0.2), v: d.map(x => x * s), d: 0, l: 0.7 + r() * 0.9, s: 0.022 + r() * 0.03, c: [0xffe08a, 0xffffff, 0xffb040][i % 3] }; }, { g: -1.2, roce: 2.2, k: 2.4 })); scene.add(chispas);
  const SCENES = { ...NUEVAS, bombo: sBombo };
  let envI = 0.26, solI = 0, hemiI = 0, cur = sBombo, lastT = 0, baseBG = scene.background, baseFog = scene.fog;
  function hideAll() { bombo.visible = stage.visible = beam.visible = false; pols.forEach(g => { g.visible = false; }); balls.forEach(x => { x.mesh.visible = false; }); b0.mesh.scale.setScalar(1); extras.forEach(o => { o.visible = false; });
    ambL.intensity = 0; scene.environment = envSala; scene.environmentIntensity = 0.26; scene.background = baseBG; scene.fog = baseFog; dust.visible = true; }
  function setScene(id, n) {
    cur = SCENES[id] || sBombo; chosenN = n || chosenN; hideAll(); assign(chosenN, cur === sBombo); if (cur === sBombo) resetSim(); else { b0.mode = 0; } cur.enter(); cur.show(); lastT = 1e9;
    const bo = cur === sBombo; dust.visible = beam.visible = key.visible = under.visible = rimA.visible = rimB.visible = bo; buscaFinos(); envI = scene.environmentIntensity; solI = sol.intensity; hemiI = hemi.intensity;
    return cur;
  }
  const ids = Object.keys(SCENES);

  /* ---------- fotograma ---------- */
  const faceQ = new THREE.Quaternion(), dum = new THREE.Object3D(), tmpB = new THREE.Vector3(), hp = new THREE.Vector3(), hl = new THREE.Vector3(); let lastChanged = 0;
  function seek(t) {
    const T = cur.T; if (t < lastT - 1e-6 && cur !== sBombo) { /* escenas cinemáticas: sin estado, solo recalculan */ } lastT = t;
    // 1) la escena coloca todo
    mundo.reloj.value = t; mundo.alto.value = renderer.domElement.height; sacude = 0; camera.position.set(0, 1, 5); cur.upd(t); cur.cam(t); if (sacude) { camP.x += Math.sin(t * 71) * sacude; camP.y += Math.sin(t * 83 + 1) * sacude; } camera.position.copy(camP); camera.lookAt(camL); camera.fov = camF; camera.updateProjectionMatrix();
    // 2) plano héroe: la bola se gira hacia la cámara, foco propio y halo de su color
    const ball = b0.p, hb = sstep(T.hero - 0.5, T.hero + 0.4, t), face = sstep(T.off - 0.7, T.off + 0.3, t), sc = b0.mesh.scale.x;
    if (hb > 0) { const ang = lerp(-0.62, 0.42, sstep(T.hero, T.end, t)), dist = 0.95 * (1 + (sc - 1) * 0.9) * lerp(1.25, 0.9, sstep(T.hero, T.end, t));
      hp.copy(ball).add(tmpB.set(Math.sin(ang) * dist, 0.16 + 0.1 * sstep(T.hero, T.end, t), Math.cos(ang) * dist)); hl.copy(ball); hl.y += 0.02;
      camera.position.lerp(hp, hb); const look = camL.clone().lerp(hl, hb); camera.lookAt(look); camera.fov = lerp(camF, lerp(27, 22, sstep(T.hero, T.end, t)), hb); camera.updateProjectionMatrix(); }
    // la bola se gira hacia la cámara FINAL (ya con el plano héroe aplicado), enseguida y sin quedarse de lado
    if (face > 0) { dum.position.copy(ball); dum.lookAt(camera.position.x, ball.y, camera.position.z); faceQ.copy(dum.quaternion); b0.mesh.quaternion.copy(b0.q).slerp(faceQ, face); }
    camera.updateMatrixWorld(); mundo.cabezas(camera); mundo.hazF.value = 1 - hb; b0.mesh.material.emissiveIntensity = 0.16 * hb;
    const col = new THREE.Color(colOf(b0.n || chosenN)); halo.material.color.copy(col); halo.material.opacity = (cur === sBombo ? 0.55 : 0.32) * hb; halo.position.copy(ball).addScaledVector(camera.position.clone().sub(ball).normalize(), -0.12); halo.scale.setScalar(0.85 * sc * (1 + 0.05 * Math.sin(t * 3)));
    heroSpot.position.copy(ball).add(tmpB.set(0.5, 1.8, 1.4)); heroSpot.target.position.copy(ball); heroSpot.intensity = (cur === sBombo ? 6 : 3) * hb; heroSpot.color.set(0xfff4e4);
    fill.position.copy(camera.position).add(tmpB.set(0.3, 0.5, 0.2)); fill.intensity = 1.6 * hb;
    { const q = t - T.off - 0.15, dir = tmpB.copy(camera.position).sub(ball).normalize(); onda.forEach((m, i) => { const k = (q - i * 0.16) / 0.9; m.visible = k > 0 && k < 1; m.position.copy(ball); m.quaternion.copy(camera.quaternion); m.scale.setScalar(0.12 + (1 - Math.pow(1 - clamp(k, 0, 1), 3)) * (1.5 - i * 0.5)); m.material.color.copy(i ? new THREE.Color(0xffe0a0) : col).multiplyScalar(2); m.material.opacity = Math.max(0, 1 - k); });
      chispas.visible = q > 0 && q < 2; chispas.position.copy(ball); chispas.T(q); sol2.visible = hb > 0.02 && cur !== sBombo; sol2.position.copy(ball).addScaledVector(dir, -0.28); sol2.quaternion.copy(camera.quaternion); sol2.scale.setScalar(2.6 * sc); sol2.material.uniforms.c.value.copy(col); sol2.material.uniforms.k.value = 0.3 * hb; }
    key.intensity = (cur === sBombo ? 75 : 30) * (1 - 0.45 * hb); rimA.intensity = (24 + 6) * (1 - 0.4 * hb); rimB.intensity = 20 * (1 - 0.4 * hb);
    if (bokeh) { bokeh.uniforms.focus.value = camera.position.distanceTo(hb > 0.3 || t > T.off ? ball : camL); bokeh.uniforms.aperture.value = 0.00016 + 0.0003 * hb; }
    // 3) confeti
    const tc = t - T.confetti; conf.visible = tc > 0;
    if (tc > 0) for (let i = 0; i < NCONF; i++) { const d = cdat[i], k = Math.min(tc, 3.2); const x = ball.x + d.vx * k * 0.9 * (1 - 0.1 * k), y = Math.max(0.03, ball.y + 0.2 + d.vy * k - 4.2 * k * k * 0.5), z = ball.z + d.vz * k * 0.9;
      const cx = x - camera.position.x, cy = y - camera.position.y, cz = z - camera.position.z, bx = ball.x - camera.position.x, by = ball.y - camera.position.y, bz = ball.z - camera.position.z, bl = bx * bx + by * by + bz * bz, pk = (cx * bx + cy * by + cz * bz) / bl, le = Math.hypot(cx - bx * pk, cy - by * pk, cz - bz * pk), tapa = pk < 1 ? sstep(0.12, 0.3, le) * sstep(0.35, 0.6, Math.hypot(cx, cy, cz)) : 1;   // ningún papelito tapa el número
      dummy.position.set(x, y, z); dummy.rotation.set(d.rx + tc * d.spin, d.ry + tc * d.spin * 0.7, 0); dummy.scale.setScalar(Math.max(0.0001, tapa * d.sc * (1 - sstep(2.4, 3.4, tc)) * sstep(0, 0.08, tc))); dummy.updateMatrix(); conf.setMatrixAt(i, dummy.matrix); }
    if (tc > 0) conf.instanceMatrix.needsUpdate = true;
    const pa = dustGeo.attributes.position.array; for (let i = 0; i < dustN; i++) { pa[i * 3] = dustBase[i * 3] + Math.sin(t * 0.3 + i) * 0.15; pa[i * 3 + 1] = (dustBase[i * 3 + 1] + t * 0.05 * (1 + (i % 5) * 0.2)) % 4.6; pa[i * 3 + 2] = dustBase[i * 3 + 2] + Math.cos(t * 0.25 + i * 1.3) * 0.15; } dustGeo.attributes.position.needsUpdate = true;
    beam.material.uniforms.k.value = 0.035 + 0.02 * Math.sin(t * 1.3);
    grade.uniforms.time.value = (t * 24 | 0) % 97 * 0.013; grade.uniforms.flash.value = 0.16 * Math.max(0, 1 - Math.abs(t - T.confetti) / 0.12);
    const ti = cur.tinte || [1, 1, 1]; grade.uniforms.tint.value.set(...ti.map(v => lerp(v, 1, hb))); let ry = 0; if (cur.rayos) { hp.copy(cur.solP).project(camera); if (hp.z < 1) { grade.uniforms.sun.value.set(hp.x * .5 + .5, hp.y * .5 + .5); ry = cur.rayos * (1 - sstep(1.0, 1.7, Math.max(Math.abs(hp.x), Math.abs(hp.y)))) * (1 - hb * .9); } } grade.uniforms.ray.value = ry;
    scene.environmentIntensity = envI * (1 - (cur === sBombo ? 0 : 0.6) * hb); sol.intensity = solI * (1 - 0.35 * hb); hemi.intensity = hemiI * (1 - 0.35 * hb);
    bloom.strength = 0.14 + (cur === sBombo ? 0.06 : -0.07) * hb + 0.22 * Math.max(0, 1 - Math.abs(t - T.confetti) / 0.2);
    composer.render();
  }
  function caption(t) { const c = cur.caps.find(x => t >= x.a && t < x.b); return c ? { t: c.t, c: c.c || "" } : null; }
  function setNumber(n, id) { uso = performance.now(); if (id) return setScene(id, n); chosenN = n; return setScene(cur.id, n); }
  function resize(w, h) { renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); grade.uniforms.asp.value = w / h; if (bokeh) bokeh.setSize(w, h); bloom.setSize(w, h); }
  // Calienta las escenas de una en una y solo cuando no se está usando (la primera vez de cada escena compila el dibujo). `listas` = las que ya van fluidas.
  const listas = new Set(); let uso = 0, calentando = null;
  function warmUna(id) { setScene(id, 34); const e = cur.T.end; for (const t of [0.3, 1.2, 2.0, 2.7, 3.5, 4.4, 5.2, e - 0.6]) seek(t); listas.add(id); }
  const prepara = id => { if (listas.has(id)) return; try { warmUna(id); } catch (e) { listas.add(id); console.warn("[cine] escena", id, e); } };
  // `orden` da las escenas en el orden en que van a salir: así la siguiente está siempre lista aunque haya pocos segundos entre bola y bola.
  function warm(orden) { if (calentando) return calentando; return calentando = new Promise(ok => { (function sig() { if (performance.now() - uso < 1200) return setTimeout(sig, 300); const o = orden ? orden() : [], id = [...o, ...ids].find(i => !listas.has(i)); if (!id) return ok(); prepara(id); setTimeout(sig, 120); })(); }); }
  setScene("bombo", opts.number || 34);
  return { seek: t => { uso = performance.now(); seek(t); }, listas, setNumber, setScene, resize, warm, prepara, caption, setFaces, preparaCaras, setPhotos, ids, get T() { return cur.T; }, get scene() { return cur; }, get duration() { return cur.T.end; }, renderer, composer, THREE };
}
