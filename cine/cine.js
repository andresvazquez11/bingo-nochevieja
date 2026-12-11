/* Secuencias cinematográficas de la bola (WebGL con three.js).
   Escenas: «bombo» (jaula con 90 bolas y física) y parodias de película: «indy» (bola gigante por el templo), «jaws» (tiburón),
   «starwars» (texto que se aleja y la bola como estrella), «matrix» (esquivando balas a cámara lenta).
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
import { addScenes } from "./escenas2.js?v=2";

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
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;

  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x05040a); scene.fog = new THREE.FogExp2(0x07050f, 0.045);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.26;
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
    const c = document.createElement("canvas"); c.width = c.height = 160; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false })); m.userData = { c, tex }; return m;
  }
  function paintFace(m, img, emo) {
    const { c, tex } = m.userData, g = c.getContext("2d"); g.clearRect(0, 0, 160, 160); g.save(); g.beginPath(); g.arc(80, 80, 74, 0, 7); g.closePath(); g.clip();
    if (img) { const s = Math.min(img.naturalWidth, img.naturalHeight); g.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, 160, 160); } else { g.fillStyle = "#ffd24a"; g.fillRect(0, 0, 160, 160); g.font = "100px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(emo, 80, 88); }
    g.restore(); g.lineWidth = 9; g.strokeStyle = "#fff"; g.beginPath(); g.arc(80, 80, 74, 0, 7); g.stroke(); tex.needsUpdate = true;
  }
  for (let i = 0; i < NF; i++) { const m = mkFace(); paintFace(m, null, EMO[i % EMO.length]); m.visible = false; scene.add(m); faceMs.push(m); }
  function setFaces(urls) {
    if (!urls || !urls.length) return; const l = urls.slice().sort(() => Math.random() - 0.5);
    faceMs.forEach((m, i) => { const im = new Image(); im.onload = () => paintFace(m, im); im.src = l[i % l.length]; });
  }
  const pols = [], NP = 8;
  for (let i = 0; i < NP; i++) {
    const g = new THREE.Group(), c = document.createElement("canvas"); c.width = 256; c.height = 256; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const fr = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.46, 0.012), new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.7 })); fr.castShadow = true;
    const ph = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.32), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); ph.position.set(0, 0.03, 0.0075);
    g.add(fr, ph); g.userData = { c, tex, has: false }; g.visible = false; scene.add(g); pols.push(g);
  }
  function setPhotos(urls) {
    if (!urls || !urls.length) return; const l = urls.slice().sort(() => Math.random() - 0.5);
    pols.forEach((g, i) => { const im = new Image(); im.onload = () => { const { c, tex } = g.userData, x = c.getContext("2d"), s = Math.min(im.naturalWidth, im.naturalHeight); x.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, 0, 0, 256, 256); tex.needsUpdate = true; g.userData.has = true; }; im.src = l[i % l.length]; });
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
    fragmentShader: "varying vec2 vUv; varying vec3 vN; varying vec3 vV; uniform float k; void main(){ float f=pow(abs(dot(normalize(vN),normalize(vV))),1.5); float h=pow(1.0-vUv.y,1.6); gl_FragColor=vec4(vec3(1.0,.86,.62),f*h*k); }" }));
  { const dir = new THREE.Vector3().subVectors(key.target.position, key.position).normalize(); beam.position.copy(key.position).addScaledVector(dir, 3.6); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir); beam.rotateX(Math.PI); } scene.add(beam);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, toneMapped: false })); halo.renderOrder = 5; scene.add(halo);

  /* ---------- posproceso ---------- */
  const composer = new EffectComposer(renderer); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.14, 0.4, 1.5); composer.addPass(bloom);
  const bokeh = low ? null : new BokehPass(scene, camera, { focus: 4.0, aperture: 0.00018, maxblur: 0.012 }); if (bokeh) composer.addPass(bokeh);
  const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, time: { value: 0 }, asp: { value: W / H }, bars: { value: opts.bars == null ? 1 : opts.bars }, flash: { value: 0 }, tint: { value: new THREE.Vector3(1, 1, 1) } },
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `varying vec2 vUv; uniform sampler2D tDiffuse; uniform float time, asp, bars, flash; uniform vec3 tint;
      float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233))+time)*43758.5453); }
      void main(){ vec2 c=vUv-.5; float r=length(c);
        vec2 off=c*r*0.01; vec3 col=vec3(texture2D(tDiffuse,vUv+off).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-off).b);
        float l=dot(col,vec3(.299,.587,.114)); col=mix(col,col*vec3(.86,1.0,1.1),smoothstep(.5,.0,l)*.5); col=mix(col,col*vec3(1.1,1.0,.86),smoothstep(.2,1.,l)*.45); col*=tint;
        col*=1.0-smoothstep(.25,.95,r)*.5; col+=(h(vUv*vec2(asp,1.)*900.)-.5)*.035; col+=flash*vec3(1.,.9,.7);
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

  /* --- bombo --- */
  const KA = { p: new THREE.Vector3(4.7, 2.7, 6.1), l: new THREE.Vector3(0, 1.25, 0), f: 36 }, KB = { p: new THREE.Vector3(2.2, 1.55, 3.45), l: new THREE.Vector3(0, 1.2, 0.2), f: 30 }, KC = { p: new THREE.Vector3(-1.5, 0.8, 3.7) };
  const sBombo = { id: "bombo", T: TB, title: "",
    caps: [], enter() { resetSim(); }, show() { bombo.visible = stage.visible = beam.visible = true; },
    upd(t) { simTo(t); cage.rotation.x = cageAngle; crank.rotation.set(cageAngle, 0, 0); balls.forEach(b => { b.mesh.visible = true; b.mesh.position.copy(b.p); b.mesh.quaternion.copy(b.q); });
      if (usePols()) pols.forEach((g, i) => { const x = -3.3 + i * 0.95, y = 2.6 + Math.sin(i * 1.7) * 0.35 + Math.sin(t * 0.8 + i) * 0.03; g.visible = true; g.position.set(x, y, -3.1 - (i % 2) * 0.5); g.rotation.set(0, 0.15 * Math.sin(i), 0.08 * Math.sin(i * 2.3 + t * 0.7)); }); },
    cam(t) { const ball = b0.p, T = TB;
      if (t < T.eject) { const s = sstep(0, T.eject, t); camP.lerpVectors(KA.p, KB.p, s); camL.lerpVectors(KA.l, KB.l, s); camF = lerp(KA.f, KB.f, s); camP.x += Math.sin(t * 0.7) * 0.05; }
      else { const s = sstep(T.eject, T.hero, t); camP.lerpVectors(KB.p, KC.p, sstep(T.eject, T.off + 0.4, t)); camP.y += Math.sin(s * 3.14) * 0.15; camL.lerpVectors(KB.l, ball, sstep(T.eject, T.eject + 0.6, t)); camF = lerp(KB.f, 30, s); } } };

  /* --- indy: la bola gigante por el templo --- */
  const stone = matBox(0x5a4b3a, 0.95), indyG = new THREE.Group(); scene.add(indyG);
  { const fl = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.2, 16), matBox(0x6b5a46, 0.9)); fl.position.set(0, -0.1, -5); fl.receiveShadow = true;
    const wl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3, 16), stone), wr = wl.clone(); wl.position.set(-1.25, 1.4, -5); wr.position.set(1.25, 1.4, -5);
    const ce = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.3, 16), stone); ce.position.set(0, 3, -5); indyG.add(fl, wl, wr, ce);
    for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.9, 0.25), stone); b.position.set(i % 2 ? 1.0 : -1.0, 0.45, -1 - i * 2.2); b.castShadow = true; indyG.add(b); } }
  const torches = []; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const l = new THREE.PointLight(0xff8a2a, 5, 6, 1.6); l.position.set(s * 1.0, 1.7, 0.5 - i * 2.6); scene.add(l); torches.push(l); }
  indyG.visible = false; torches.forEach(l => l.visible = false);
  const sIndy = { id: "indy", T: { off: 3.8, hero: 4.6, confetti: 4.9, end: 7.5 }, title: "🎬 INDIANA PELOTAS Y EL TEMPLO DEL BINGO",
    caps: [{ a: 0, b: 2.6, t: "🎬 INDIANA PELOTAS Y EL TEMPLO DEL BINGO", c: "tit" }, { a: 2.7, b: 4.2, t: "¡¡CORREEEEED!!" }],
    enter() { }, show() { indyG.visible = true; torches.forEach(l => l.visible = true); },
    upd(t) { const u = clamp(t / 3.7, 0, 1), z = -8.5 + 8.85 * (1 - Math.pow(1 - u, 1.8)), sc = 2.0; b0.mesh.visible = true; b0.p.set(0, BR * sc, z); b0.mesh.scale.setScalar(sc); b0.q.setFromAxisAngle(AX, z / (BR * sc)); b0.mesh.quaternion.copy(b0.q); b0.mesh.position.copy(b0.p);
      torches.forEach((l, i) => l.intensity = 5 + Math.sin(t * 17 + i * 3) * 1.2 + Math.sin(t * 29 + i) * 0.6);
      faceMs.forEach((m, i) => { if (i >= 5) return; const d = 1.5 + i * 0.5, run = clamp((t - 0.4) / 3.3, 0, 1), zz = z + d + (i % 2) * 0.2, side = sstep(0.55, 0.85, run) * (i % 2 ? 1 : -1) * (0.9 + i * 0.1), vis = 1 - sstep(0.9, 1, u);
        place(m, side + (i - 2) * 0.12, 0.2 + Math.abs(Math.sin(t * 9 + i * 1.3)) * 0.1, zz, 0.3 * vis + 0.001); });
      const camz = 2.3; if (usePols()) pols.forEach((g, i) => { if (i > 5) { g.visible = false; return; } const s = i % 2 ? 1 : -1; g.visible = true; g.position.set(s * 1.03, 1.1 + (i % 3) * 0.28, -1.3 - Math.floor(i / 2) * 2.4 + 0.2); g.rotation.set(0, -s * Math.PI / 2, 0.03 * s); void camz; }); },
    cam(t) { const u = clamp(t / 3.7, 0, 1), sh = u > 0.93 && t < 4.4 ? Math.sin(t * 60) * 0.015 * (1 - (t - 3.45) / 1) : 0; camP.set(0 + sh, 0.55 + sh, 2.5 - u * 0.2); camL.set(0, 0.35, (-8.5 + 8.85 * (1 - Math.pow(1 - u, 1.8))) * 0.55 - 0.5); camF = lerp(42, 34, u); } };

  /* --- jaws: el tiburón --- */
  const seaGeo = new THREE.PlaneGeometry(50, 50, low ? 60 : 110, low ? 60 : 110); seaGeo.rotateX(-Math.PI / 2);
  const sea = new THREE.Mesh(seaGeo, new THREE.MeshStandardMaterial({ color: 0x1a5675, roughness: 0.3, metalness: 0.35 })); sea.receiveShadow = true;
  const seaBase = seaGeo.attributes.position.array.slice(), seaPos = seaGeo.attributes.position;
  const waveH = (x, z, t) => Math.sin(x * 0.7 + t * 1.4) * 0.05 + Math.sin(z * 0.9 - t * 1.1) * 0.04 + Math.sin((x + z) * 1.7 + t * 2.3) * 0.015;
  const finShape = new THREE.Shape(); finShape.moveTo(-0.16, 0); finShape.quadraticCurveTo(-0.08, 0.3, 0.05, 0.55); finShape.quadraticCurveTo(0.08, 0.2, 0.2, 0); finShape.lineTo(-0.16, 0);
  const fin = new THREE.Mesh(new THREE.ExtrudeGeometry(finShape, { depth: 0.03, bevelEnabled: false }), matBox(0x4a5563, 0.45)); fin.castShadow = true; fin.scale.setScalar(2.4);
  const wake = new THREE.Mesh(new THREE.ConeGeometry(0.25, 2.2, 3, 1, true), new THREE.MeshBasicMaterial({ color: 0xcfe8f5, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
  wake.rotation.set(Math.PI / 2, 0, 0); const jawsG = group(sea, fin, wake); jawsG.visible = false;
  const moonL = new THREE.DirectionalLight(0xbcd4ff, 2.4); moonL.position.set(-3, 4, -6); scene.add(moonL); moonL.visible = false;
  const skyC = document.createElement("canvas"); skyC.width = 4; skyC.height = 256; { const g = skyC.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#050a1c"); gr.addColorStop(0.35, "#1d3560"); gr.addColorStop(0.47, "#d98a64"); gr.addColorStop(0.5, "#f0b080"); gr.addColorStop(0.52, "#2a4a68"); gr.addColorStop(1, "#102536"); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); }
  const skyT = new THREE.CanvasTexture(skyC); skyT.colorSpace = THREE.SRGBColorSpace;
  const NS = 70, splashGeo = new THREE.BufferGeometry(), splashA = new Float32Array(NS * 3), splash = new THREE.Points(splashGeo, new THREE.PointsMaterial({ map: dotTex, size: 0.06, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xdff4ff, opacity: 0.9 }));
  splashGeo.setAttribute("position", new THREE.BufferAttribute(splashA, 3)); splash.frustumCulled = false; scene.add(splash); splash.visible = false;
  const sd = []; { const r = mulberry(21); for (let i = 0; i < NS; i++) { const a = r() * 6.283, sp = 0.4 + r() * 1.3; sd.push([Math.cos(a) * sp, 2 + r() * 2.8, Math.sin(a) * sp * 0.6]); } }
  const sJaws = { id: "jaws", T: { off: 4.0, hero: 4.9, confetti: 5.2, end: 7.7 }, title: "🎬 TIBURÓN",
    caps: [{ a: 0, b: 1.7, t: "🎬 TIBURÓN", c: "tit" }, { a: 1.9, b: 3.2, t: "tan… tan… tan-tan… tan-tan…" }, { a: 4.3, b: 6.0, t: "«Vamos a necesitar un cartón más grande»" }],
    enter() { }, show() { jawsG.visible = true; moonL.visible = true; scene.background = skyT; scene.fog = new THREE.FogExp2(0x35506d, 0.035); },
    upd(t) { const a = seaPos.array; for (let i = 0; i < a.length; i += 3) a[i + 1] = waveH(seaBase[i], seaBase[i + 2], t); seaPos.needsUpdate = true; seaGeo.computeVertexNormals();
      const ps = clamp(t / 3.0, 0, 1), e = ps * ps, fx = lerp(-8, -0.1, e), fz = lerp(-11, -3.4, e) + Math.sin(ps * 7) * 0.6 * (1 - ps), hit = t >= 3.0;
      fin.visible = wake.visible = !hit || t < 3.15; fin.position.set(fx, waveH(fx, fz, t) - 0.02, fz); fin.rotation.y = Math.PI / 2 * 0 + 0.9 - 0.7 * ps; wake.position.set(fx - 0.3 * (1 - ps), 0.0, fz + 1.0); wake.rotation.z = -0.5 * (1 - ps);
      b0.mesh.visible = true; const bob = waveH(0, -3.4, t) + 0.01;
      if (!hit) b0.p.set(0, BR * 0.4 + bob, -3.4); else { const k = clamp((t - 3.0) / 1.3, 0, 1), arc = Math.sin(k * Math.PI) * 0.7; b0.p.set(0, lerp(BR * 0.4, 0.55, sstep(0, 1, k)) + arc * 0.7 + (k >= 1 ? Math.sin(t * 2) * 0.012 : 0), lerp(-3.4, 0.15, sstep(0, 1, k))); }
      b0.q.setFromEuler(new THREE.Euler(t * 1.3 * (hit ? 2.2 : 0.2), t * 0.7, Math.sin(t * 2) * 0.2)); b0.mesh.position.copy(b0.p); b0.mesh.quaternion.copy(b0.q);
      splash.visible = t > 3.0 && t < 4.6; if (splash.visible) { const k = t - 3.0, p = splashGeo.attributes.position.array; for (let i = 0; i < NS; i++) { p[i * 3] = sd[i][0] * k * 0.8; p[i * 3 + 1] = Math.max(0, sd[i][1] * k - 4.5 * k * k); p[i * 3 + 2] = -3.4 + sd[i][2] * k * 0.8; } splashGeo.attributes.position.needsUpdate = true; }
      faceMs.forEach((m, i) => { if (i > 3) return; const x = -2.6 + i * 1.75, z = -5.5 - (i % 2) * 1.2; place(m, x, waveH(x, z, t) + 0.1 + Math.sin(t * 2 + i) * 0.03, z, 0.32 * (1 - sstep(2.9, 3.2, t)) + 0.001); }); },     // las caras flotan en el agua... hasta que llega el tiburón
    cam(t) { camP.set(Math.sin(t * 0.4) * 0.15, 0.3 + Math.sin(t * 1.2) * 0.02, 1.9 - 0.1 * t); camL.set(0, 0.6, -3.2); camF = lerp(40, 34, clamp(t / 4, 0, 1)); } };

  /* --- starwars --- */
  const starsGeo = new THREE.BufferGeometry(), sp = new Float32Array(900 * 3); { const r = mulberry(3); for (let i = 0; i < 900; i++) { const th = r() * 6.283, ph = Math.acos(2 * r() - 1), d = 25 + r() * 20; sp[i * 3] = Math.sin(ph) * Math.cos(th) * d; sp[i * 3 + 1] = Math.cos(ph) * d * 0.7 + 4; sp[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * d - 10; } }
  starsGeo.setAttribute("position", new THREE.BufferAttribute(sp, 3)); const stars = new THREE.Points(starsGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.14, sizeAttenuation: true, transparent: true, opacity: 0.9, depthWrite: false })); stars.visible = false; scene.add(stars);
  const crawlC = document.createElement("canvas"); crawlC.width = 1024; crawlC.height = 2048; const crawlT = new THREE.CanvasTexture(crawlC); crawlT.colorSpace = THREE.SRGBColorSpace;
  function paintCrawl(n) {
    const g = crawlC.getContext("2d"); g.clearRect(0, 0, 1024, 2048); g.fillStyle = "#ffd84a"; g.textAlign = "center"; g.font = "900 76px Cinzel,Georgia,serif";
    g.fillText("EPISODIO XXXI", 512, 150); g.fillText("LA BOLA CONTRAATACA", 512, 260); g.font = "800 58px system-ui,Arial,sans-serif";
    const L = ["Hace mucho tiempo, en un bingo", "muy, muy lejano…", "", "una bola redonda y valiente", "salió del bombo para salvar", "la Nochevieja del aburrimiento.", "", "Y su número era el…", "", String(n) + " !!"];
    L.forEach((s, i) => { if (i === L.length - 1) { g.font = "900 200px system-ui,Arial,sans-serif"; g.fillText(s, 512, 470 + i * 112 + 100); } else g.fillText(s, 512, 470 + i * 112); }); crawlT.needsUpdate = true;
  }
  const crawl = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 6.4), new THREE.MeshBasicMaterial({ map: crawlT, transparent: true, toneMapped: false, depthWrite: false, side: THREE.DoubleSide })); crawl.visible = false; scene.add(crawl);
  const ships = [], laserM = new THREE.MeshBasicMaterial({ color: 0xff3030, toneMapped: false });
  for (let i = 0; i < 3; i++) { const sh = new THREE.Group(); const body = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.34, 4), matBox(0xb9c0cc, 0.4)); body.rotation.x = Math.PI / 2; const wg = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.01, 0.12), matBox(0x8b94a3, 0.5)); const ls = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 6), laserM); ls.rotation.x = Math.PI / 2; ls.visible = false; sh.add(body, wg, ls); sh.userData.l = ls; sh.visible = false; scene.add(sh); ships.push(sh); }
  const sStar = { id: "starwars", T: { off: 4.4, hero: 5.1, confetti: 5.4, end: 7.8 }, title: "🎬 GUERRA DE BOLAS",
    caps: [{ a: 3.4, b: 4.8, t: "«Eso no es una luna… es una bola.»" }],
    enter() { paintCrawl(chosenN); }, show() { stars.visible = true; scene.background = new THREE.Color(0x000004); scene.fog = new THREE.FogExp2(0x000004, 0.004); },
    upd(t) { crawl.visible = t < 4.0; const k = clamp(t / 3.6, 0, 1); crawl.position.set(0, 0.2 + k * 3.2, 1.0 - k * 9.5); crawl.rotation.set(-1.08, 0, 0); crawl.material.opacity = 1 - sstep(2.6, 3.8, t);
      const e = sstep(2.4, 4.4, t); b0.mesh.visible = true; b0.p.set(0, lerp(3.0, 0.95, e), lerp(-16, 0.2, e)); b0.mesh.scale.setScalar(1); b0.q.setFromEuler(new THREE.Euler(t * 0.3, t * 0.5, 0)); b0.mesh.position.copy(b0.p); b0.mesh.quaternion.copy(b0.q);
      ships.forEach((sh, i) => { const a = t - 2.8 - i * 0.35, v = a > 0 && a < 1.5; sh.visible = v; if (!v) return; sh.scale.setScalar(0.7); sh.position.set(lerp(i % 2 ? 3 : -3, i % 2 ? -3 : 3, a / 1.5), 1.4 + i * 0.35, lerp(-4, 1.4, a / 1.5) - 1); sh.rotation.set(0, i % 2 ? 1.2 : -1.2, 0.3 * Math.sin(a * 5)); const l = sh.userData.l; l.visible = a > 0.35 && a < 1.0 && Math.floor(a * 14) % 2 === 0; if (l.visible) { l.scale.set(1, 1.1, 1); l.position.set(0, 0, -0.7); } });
      faceMs.forEach((m, i) => { if (i > 5) return; const aa = i * 1.05 + t * 0.2; place(m, Math.cos(aa) * 4.8, 1.2 + Math.sin(i * 2.3) * 1.3, -6 + Math.sin(aa) * 2, 0.55 * sstep(3.4, 4.2, t) * (1 - sstep(4.6, 5.0, t)) + 0.001); }); },
    cam(t) { camP.set(Math.sin(t * 0.25) * 0.3, 0.7 + t * 0.03, 2.9); camL.set(0, lerp(1.4, 1.1, sstep(2, 5, t)), -4); camF = 40; } };

  /* --- matrix --- */
  function rainTex(seed) { const c = document.createElement("canvas"); c.width = 512; c.height = 1024; const g = c.getContext("2d"), r = mulberry(seed); g.fillStyle = "#000"; g.fillRect(0, 0, 512, 1024); g.font = "bold 22px monospace"; g.textAlign = "center";
    for (let x = 0; x < 512; x += 24) { const len = 8 + Math.floor(r() * 30), y0 = Math.floor(r() * 40); for (let i = 0; i < len; i++) { const a = 1 - i / len; g.fillStyle = i === 0 ? "#d8ffd8" : `rgba(40,${Math.round(150 + 105 * a)},70,${0.15 + a * 0.85})`; g.fillText(String.fromCharCode(0xff66 + Math.floor(r() * 50)), x + 12, (y0 + i) * 24 % 1024); } }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; }
  const rains = [rainTex(1), rainTex(2), rainTex(3)], rainMs = [];
  [[0, 1.8, -3.2, 0, 10, 6], [-3.6, 1.8, -1.5, 0.9, 7, 6], [3.6, 1.8, -1.5, -0.9, 7, 6]].forEach((d, i) => { rains[i].repeat.set(d[4] / 6, 1.5); const m = new THREE.Mesh(new THREE.PlaneGeometry(d[4], d[5]), new THREE.MeshBasicMaterial({ map: rains[i], toneMapped: false, transparent: true, opacity: 0.85 })); m.position.set(d[0], d[1], d[2]); m.rotation.y = d[3]; m.visible = false; scene.add(m); rainMs.push(m); });
  const bullets = [], bulletM = new THREE.MeshStandardMaterial({ color: 0xffd35c, metalness: 1, roughness: 0.2, emissive: 0xffa200, emissiveIntensity: 0.6 });
  for (let i = 0; i < 8; i++) { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), bulletM), tr = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.02, 0.9, 8), new THREE.MeshBasicMaterial({ color: 0xbfffd0, transparent: true, opacity: 0.2, toneMapped: false })); tr.rotation.z = Math.PI / 2; tr.position.x = 0.45; g.add(b, tr); g.visible = false; scene.add(g); bullets.push(g); }
  const bdat = Array.from({ length: 8 }, (_, i) => ({ y: 1.2 + (i - 3.5) * 0.14 + (i % 2 ? 0.06 : -0.04), z: (i % 3 - 1) * 0.16 + (i > 3 ? -0.1 : 0.1) }));
  const mxLight = new THREE.PointLight(0x40ff80, 0, 8, 1.6); mxLight.position.set(0, 2.5, 1.5); scene.add(mxLight);
  const sMatrix = { id: "matrix", T: { off: 4.3, hero: 5.0, confetti: 5.3, end: 7.8 }, title: "🎬 MATRIX",
    caps: [{ a: 0, b: 1.5, t: "🎬 MATRIX", c: "tit" }, { a: 1.7, b: 3.9, t: "Neo esquiva las balas… esta bola esquiva el aburrimiento." }],
    enter() { }, show() { stage.visible = false; rainMs.forEach(m => m.visible = true); scene.background = new THREE.Color(0x000800); scene.fog = new THREE.FogExp2(0x001a08, 0.03); mxLight.visible = true; },
    upd(t) { rains.forEach((r, i) => r.offset.y = -t * (0.6 + i * 0.1)); mxLight.intensity = 14;
      const bp = t < 1.3 ? t / 1.3 * 0.5 : 0.5 + (t - 1.3) * 0.012; bullets.forEach((g, i) => { g.visible = t < 5.0; const d = bdat[i]; g.position.set(lerp(4.2, -4.2, clamp(bp + (i - 3.5) * 0.004, 0, 1)), d.y, d.z); g.scale.setScalar(1 - sstep(4.3, 4.9, t)); });
      const arr = sstep(0, 1.3, t), lay = sstep(1.0, 1.7, t) * (1 - sstep(3.4, 4.3, t)); b0.mesh.visible = true; b0.p.set(lerp(-2.6, 0, arr), 1.2 + Math.sin(t * 1.5) * 0.02 * sstep(3, 4, t), 0); b0.mesh.scale.setScalar(1);
      b0.q.setFromEuler(new THREE.Euler(-0.5 * lay, t * 0.4, 0.7 * lay + t * 1.2 * (1 - arr))); b0.mesh.position.copy(b0.p); b0.mesh.quaternion.copy(b0.q);
      pols.forEach((g, i) => { if (!g.userData.has || i > 5) { g.visible = false; return; } const a = i * 1.05 + 0.4; g.visible = true; g.position.set(Math.cos(a) * 3.0, 1.0 + Math.sin(i * 2.1) * 0.7, Math.sin(a) * 2.2 - 0.8); g.rotation.set(0, -a - 1.5708, 0.1 * Math.sin(i)); });
      faceMs.forEach((m, i) => { if (i > 4) return; const a = i * 1.3 + 2.2 + t * 0.06; place(m, Math.cos(a) * 3.4, 1.9 + Math.sin(i * 1.7) * 0.8, Math.sin(a) * 1.4 - 1.5, 0.45); }); },
    cam(t) { const a = lerp(-1.1, 0.6, sstep(0.9, 4.3, t)), r = lerp(2.6, 1.9, sstep(0.9, 4.3, t)); camP.set(Math.sin(a) * r, 1.25 + 0.15 * Math.sin(a), Math.cos(a) * r); camL.set(0, 1.2, 0); camF = 34; } };


  /* ================= MÁS ESCENAS (infantiles y actuales) ================= */
  const extras = [], reg = o => { o.visible = false; extras.push(o); return o; };
  const skyTex = stops => { const c = document.createElement("canvas"); c.width = 4; c.height = 256; const g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 256); stops.forEach(([p, col]) => gr.addColorStop(p, col)); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const sunL = reg(new THREE.DirectionalLight(0xffffff, 2.4)); sunL.position.set(3, 6, 4); scene.add(sunL);
  const flashS = reg(new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, color: 0xffffff, toneMapped: false }))); scene.add(flashS);
  const ballLight = reg(new THREE.PointLight(0xbfd8ff, 0, 7, 1.6)); scene.add(ballLight);
  const plane = (w, h, col, rough = 0.9) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), matBox(col, rough)); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m; };
  const arcY = (a, b, k, h) => lerp(a, b, k) + Math.sin(k * Math.PI) * h;
  const crowd = (t, n, f) => faceMs.forEach((m, i) => { if (i >= n) return; const p = f(i); place(m, p[0], p[1] + Math.abs(Math.sin(t * 6 + i * 1.7)) * 0.08, p[2], p[3]); });

  /* --- mario --- */
  const qC = document.createElement("canvas"); qC.width = qC.height = 128; { const g = qC.getContext("2d"); g.fillStyle = "#f6b800"; g.fillRect(0, 0, 128, 128); g.strokeStyle = "#9a5a00"; g.lineWidth = 8; g.strokeRect(4, 4, 120, 120); g.fillStyle = "#fff2b0"; g.font = "900 90px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("?", 64, 70); }
  const qTex = new THREE.CanvasTexture(qC); qTex.colorSpace = THREE.SRGBColorSpace;
  const marioG = reg(new THREE.Group()); scene.add(marioG);
  const pipeM = matBox(0x1fa339, 0.45), coins = [], blocks = [];
  { const gr = new THREE.Mesh(new THREE.BoxGeometry(16, 0.6, 12), matBox(0x7a4a22, 0.9)); gr.position.set(0, -0.3, -3); gr.receiveShadow = true; const gt = new THREE.Mesh(new THREE.BoxGeometry(16, 0.12, 12), matBox(0x4db33d, 0.8)); gt.position.set(0, 0.06, -3); gt.receiveShadow = true;
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 1.1, 28), pipeM); pipe.position.set(0, 0.55, -2.4); pipe.castShadow = true; const lip = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.24, 28), pipeM); lip.position.set(0, 1.12, -2.4); lip.castShadow = true;
    marioG.add(gr, gt, pipe, lip);
    [[-1.0, 1.9], [1.0, 1.9], [0, 3.0]].forEach(([x, y]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.MeshStandardMaterial({ map: qTex, roughness: 0.6 })); b.position.set(x, y, -2.5); b.userData.y0 = y; b.castShadow = true; marioG.add(b); blocks.push(b); });
    for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.025, 20), new THREE.MeshStandardMaterial({ color: 0xffd23a, metalness: 0.8, roughness: 0.25, emissive: 0xaa7a00, emissiveIntensity: 0.5 })); c.rotation.x = Math.PI / 2; c.userData.i = i; marioG.add(c); coins.push(c); }
    [[-5, 0.6, -7, 1.8], [4.5, 0.4, -8, 2.4], [0.5, 0.2, -11, 3]].forEach(([x, y, z, r]) => { const h = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), matBox(0x58c448, 0.9)); h.position.set(x, y - r * 0.4, z); marioG.add(h); });
    [[-3, 3.4, -8], [3.5, 4.0, -9]].forEach(([x, y, z]) => { for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.5 + (k % 2) * 0.2, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffffff })); c.position.set(x + k * 0.55, y + (k % 2) * 0.2, z); marioG.add(c); } }); }
  const mySky = skyTex([[0, "#3f84ff"], [0.6, "#9cd0ff"], [1, "#d6ecff"]]);
  const sMario = { id: "mario", T: { off: 3.9, hero: 4.7, confetti: 5.0, end: 7.5 }, title: "🎬 SÚPER BOLA BROS",
    caps: [{ a: 0, b: 1.6, t: "🎬 SÚPER BOLA BROS", c: "tit" }, { a: 2.2, b: 3.9, t: "«¡¡Mamma mía!! ¡Un número!»" }],
    enter() { }, show() { marioG.visible = true; sunL.visible = true; sunL.color.set(0xfff6e0); scene.background = mySky; scene.fog = new THREE.FogExp2(0xbfe0ff, 0.02); },
    upd(t) { const a = clamp((t - 1.3) / 1.1, 0, 1), b = clamp((t - 2.4) / 1.4, 0, 1), post = Math.max(0, t - 3.8); b0.mesh.visible = t > 1.25;
      const y = a < 1 ? lerp(0.9, 2.5, Math.sin(a * Math.PI / 2)) : lerp(2.5, BR + 0.1, b * b) + (b >= 1 ? Math.abs(Math.sin(post * 5)) * 0.12 * Math.exp(-post * 2) : 0);
      b0.p.set(0, y, lerp(-2.4, 0.2, sstep(0, 1, b))); b0.q.setFromEuler(new THREE.Euler(t * 2, t * 1.4, 0)); b0.mesh.position.copy(b0.p); b0.mesh.quaternion.copy(b0.q);
      const hit = Math.max(0, Math.sin((t - 2.0) * 9)) * (t > 2.0 && t < 2.35 ? 1 : 0); blocks[2].position.y = blocks[2].userData.y0 + 0.14 * hit;
      coins.forEach((c, i) => { const e = (t - 2.1 - i * 0.04); const k = clamp(e / 0.9, 0, 1), base = t < 2.1; c.visible = base || k < 1; if (base) c.position.set(-1.6 + i * 0.46, 1.3 + Math.sin(i * 0.9) * 0.3, -1.6); else c.position.set(-0.3 + i * 0.09, 3.0 + Math.sin(k * Math.PI) * 1.2 - k * 1.5, -2.3 + k * 1.4); c.rotation.y = t * 5 + i; c.rotation.x = Math.PI / 2; });
      crowd(t, 3, i => { const x = lerp(-3.5, 3.5, ((t * 0.28 + i / 3) % 1)); return [x, 0.2, -1.4, 0.3]; }); },
    cam(t) { camP.set(Math.sin(t * 0.3) * 0.3, 1.3 + 0.05 * t, 3.6); camL.set(0, 1.2, -2); camF = 38; } };

  /* --- pokemon: ¡yo te elijo! --- */
  const pokeG = reg(new THREE.Group()); scene.add(pokeG);
  const pb = new THREE.Group(), lid = new THREE.Group(), pbTop = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0xe5201d, roughness: 0.25, clearcoat: 1 })), pbBot = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0xf4f4f4, roughness: 0.25, clearcoat: 1 }));
  { pbTop.position.z = 0.2; lid.position.z = -0.2; lid.add(pbTop); pb.add(lid, pbBot); const band = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.012, 8, 40), new THREE.MeshStandardMaterial({ color: 0x111111 })); band.rotation.x = Math.PI / 2; pb.add(band);
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 20), new THREE.MeshStandardMaterial({ color: 0xffffff })); btn.rotation.x = Math.PI / 2; btn.position.set(0, 0, 0.2); pb.add(btn); pb.traverse(o => { if (o.isMesh) o.castShadow = true; });
    const gr = plane(30, 30, 0x3d9a3a, 0.9); const flw = new THREE.Group(); const fr = mulberry(8); for (let i = 0; i < 60; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.18, 5), matBox([0xff5a7a, 0xffd23a, 0xffffff][i % 3], 0.8)); f.position.set((fr() - .5) * 9, 0.09, (fr() - .8) * 7); flw.add(f); }
    pokeG.add(gr, flw, pb); }
  const pkSky = skyTex([[0, "#5aa8ff"], [0.6, "#bfe3ff"], [1, "#e8f6ff"]]);
  const sPoke = { id: "pokemon", T: { off: 3.7, hero: 4.5, confetti: 4.8, end: 7.3 }, title: "🎬 CAZABOLAS",
    caps: [{ a: 0, b: 1.6, t: "🎬 CAZABOLAS", c: "tit" }, { a: 1.9, b: 3.5, t: "«¡Yo te elijo… a ti!»" }],
    enter() { }, show() { pokeG.visible = true; sunL.visible = true; sunL.color.set(0xfff2d8); scene.background = pkSky; scene.fog = new THREE.FogExp2(0xdcefff, 0.02); },
    upd(t) { const th = clamp((t - 0.7) / 1.1, 0, 1), open = sstep(2.2, 2.5, t), gone = 1 - sstep(3.3, 3.7, t);
      pb.visible = gone > 0.01 && t > 0.6; pb.position.set(lerp(-1.6, 0, th), th < 1 ? arcY(1.5, 0.2, th, 0.9) : 0.2 + Math.abs(Math.sin((t - 1.8) * 9)) * 0.12 * Math.exp(-(t - 1.8) * 4) * (t < 2.2 ? 1 : 0), lerp(2.2, 0.3, th));
      pb.rotation.set(th < 1 ? t * 9 : Math.sin(t * 18) * 0.12 * (t < 2.2 ? 1 : 0), 0, 0); pb.scale.setScalar(gone); lid.rotation.x = -open * 1.7;
      const e = sstep(2.3, 3.4, t); b0.mesh.visible = t > 2.3; b0.mesh.scale.setScalar(Math.max(0.01, e)); b0.p.set(0, lerp(0.25, 0.8, e) + (t > 3.4 ? Math.sin(t * 2.5) * 0.015 : 0), 0.3); b0.q.setFromEuler(new THREE.Euler(0, t * 2.2 * (1 - e) + t * 0.3, 0)); b0.mesh.position.copy(b0.p); b0.mesh.quaternion.copy(b0.q);
      flashS.visible = true; flashS.position.set(0, 0.6, 0.5); flashS.scale.setScalar(3.2); flashS.material.opacity = 0.95 * Math.max(0, 1 - Math.abs(t - 2.4) / 0.35);
      crowd(t, 4, i => [(i < 2 ? -1 : 1) * (1.7 + (i % 2) * 0.9), 0.2, -0.3 - (i % 2) * 0.4, 0.34]); },
    cam(t) { camP.set(0, 0.95, 3.4 - 0.15 * t); camL.set(0, 0.45, 0.2); camF = 36; } };

  /* --- frozen: la bola de hielo --- */
  const frozenG = reg(new THREE.Group()); scene.add(frozenG);
  const iceM = new THREE.MeshPhysicalMaterial({ color: 0x9fe6ff, roughness: 0.08, metalness: 0, transparent: true, opacity: 0.5, clearcoat: 1, emissive: 0x2a8cff, emissiveIntensity: 0.25 });
  const ice = new THREE.Mesh(new THREE.IcosahedronGeometry(0.4, 0), iceM), shards = [];
  { const sn = plane(30, 30, 0x9db8d8, 0.7); frozenG.add(sn, ice);
    const fr = mulberry(12); for (let i = 0; i < 14; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.1 + fr() * 0.14, 0.7 + fr() * 1.3, 6), new THREE.MeshPhysicalMaterial({ color: 0x8fdcff, roughness: 0.1, transparent: true, opacity: 0.7, emissive: 0x1a6cff, emissiveIntensity: 0.5 })); const a = fr() * 6.283, d = 2 + fr() * 3; c.position.set(Math.cos(a) * d, 0.35 + fr() * 0.4, -0.5 + Math.sin(a) * d * 0.8 - 1.5); c.rotation.z = (fr() - .5) * 0.5; frozenG.add(c); }
    for (let i = 0; i < 30; i++) { const m = new THREE.Mesh(new THREE.TetrahedronGeometry(0.035 + (i % 4) * 0.012), iceM); m.userData.v = new THREE.Vector3((fr() - .5) * 3, 1 + fr() * 2.4, (fr() - .5) * 3); frozenG.add(m); shards.push(m); } }
  const snowN = 260, snowG = new THREE.BufferGeometry(), snowB = new Float32Array(snowN * 3); { const r = mulberry(31); for (let i = 0; i < snowN * 3; i += 3) { snowB[i] = (r() - .5) * 9; snowB[i + 1] = r() * 5; snowB[i + 2] = (r() - .5) * 8 - 1; } }
  snowG.setAttribute("position", new THREE.BufferAttribute(new Float32Array(snowB), 3)); const snow = reg(new THREE.Points(snowG, new THREE.PointsMaterial({ map: dotTex, size: 0.07, transparent: true, depthWrite: false, color: 0xffffff }))); scene.add(snow);
  const frSky = skyTex([[0, "#07102a"], [0.5, "#1c3f78"], [1, "#6fb4e8"]]);
  const sFrozen = { id: "frozen", T: { off: 3.4, hero: 4.3, confetti: 4.6, end: 7.2 }, title: "🎬 LA BOLA DE HIELO",
    caps: [{ a: 0, b: 1.6, t: "🎬 LA BOLA DE HIELO", c: "tit" }, { a: 1.7, b: 3.4, t: "«¡Libre soy! ¡Libre soy!»" }],
    enter() { }, show() { frozenG.visible = true; snow.visible = true; sunL.visible = true; sunL.color.set(0x9fc8ff); sunL.intensity = 1.6; scene.background = frSky; scene.fog = new THREE.FogExp2(0x16355a, 0.035); },
    upd(t) { const br = t >= 2.3, k = Math.max(0, t - 2.3); ice.visible = !br; ice.rotation.y = t * 0.2; shards.forEach(m => { m.visible = br && k < 2.4; const v = m.userData.v; m.position.set(v.x * k * 0.7, 0.55 + v.y * k - 3.2 * k * k, 0.3 + v.z * k * 0.7); m.rotation.set(k * 6, k * 4, 0); m.scale.setScalar(1 - sstep(1.5, 2.4, k)); });
      const a = a2 => a2; b0.mesh.visible = true; const jit = !br && t > 1.5 ? Math.sin(t * 60) * 0.008 * (t - 1.5) : 0; b0.p.set(jit, 0.55 + (br ? Math.sin(Math.min(k, 1) * Math.PI) * 0.18 + sstep(0, 1, k) * 0.12 : 0), 0.3); b0.q.setFromEuler(new THREE.Euler(0, br ? t * 3 * Math.exp(-k) + 0.3 * t : 0.3, 0)); b0.mesh.position.copy(b0.p); b0.mesh.quaternion.copy(b0.q); void a;
      const sp = snowG.attributes.position.array; for (let i = 0; i < snowN; i++) { sp[i * 3] = snowB[i * 3] + Math.sin(t * 0.8 + i) * 0.2; sp[i * 3 + 1] = ((snowB[i * 3 + 1] - t * (0.4 + (i % 5) * 0.12)) % 5 + 5) % 5; sp[i * 3 + 2] = snowB[i * 3 + 2]; } snowG.attributes.position.needsUpdate = true;
      flashS.visible = true; flashS.position.set(0, 0.6, 0.6); flashS.scale.setScalar(3.6); flashS.material.color.set(0xbfeaff); flashS.material.opacity = 0.9 * Math.max(0, 1 - Math.abs(t - 2.3) / 0.3);
      crowd(t, 4, i => [(i < 2 ? -1 : 1) * (1.5 + (i % 2) * 0.9), 0.3, -0.6 - (i % 2) * 0.3, 0.34]); },
    cam(t) { camP.set(Math.sin(t * 0.25) * 0.25, 0.85, 3.3 - 0.2 * t); camL.set(0, 0.55, 0.3); camF = 34; } };

  /* --- titanic --- */
  const titG = reg(new THREE.Group()); scene.add(titG);
  { const deck = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 4), matBox(0x2e3340, 0.6)); deck.position.set(0, 0.45, -1.85); deck.castShadow = true; const bow = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.3, 4), matBox(0x2e3340, 0.6)); bow.rotation.set(-Math.PI / 2, 0, Math.PI / 4); bow.scale.set(0.9, 1, 1); bow.position.set(0, 0.45, 0.8); bow.castShadow = true;
    const railM = matBox(0xe8e2d4, 0.4); const rl = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 2.6), railM); rl.position.set(-0.7, 1.15, -1.6); const rr = rl.clone(); rr.position.x = 0.7; const rf = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.04, 0.04), railM); rf.position.set(0, 1.15, 0.0);
    titG.add(deck, bow, rl, rr, rf); for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.25, 6), railM); p.position.set(i < 3 ? -0.7 : 0.7, 1.02, -0.4 - (i % 3) * 1.0); titG.add(p); } }
  const tiSky = skyTex([[0, "#2a2f66"], [0.3, "#a05a7a"], [0.46, "#ffb062"], [0.5, "#ffd9a0"], [0.52, "#8a5a50"], [1, "#2a2330"]]);
  const sunSpr = reg(new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffb870, opacity: 0.8, toneMapped: false }))); sunSpr.position.set(0, 1.4, -16); sunSpr.scale.setScalar(12); scene.add(sunSpr);
  const updSea = t => { const a = seaPos.array; for (let i = 0; i < a.length; i += 3) a[i + 1] = waveH(seaBase[i], seaBase[i + 2], t) * 1.4; seaPos.needsUpdate = true; seaGeo.computeVertexNormals(); };
  const sTitanic = { id: "titanic", T: { off: 3.7, hero: 4.5, confetti: 4.8, end: 7.4 }, title: "🎬 TITANIC",
    caps: [{ a: 0, b: 1.6, t: "🎬 TITANIC", c: "tit" }, { a: 1.9, b: 3.7, t: "«¡Estoy volando, Jack!»" }],
    enter() { }, show() { titG.visible = true; jawsG.visible = true; fin.visible = wake.visible = false; sunSpr.visible = true; sunL.visible = true; sunL.color.set(0xffc890); sunL.position.set(0, 3, -8); scene.background = tiSky; scene.fog = new THREE.FogExp2(0xa86a58, 0.03); },
    upd(t) { updSea(t); fin.visible = wake.visible = false; titG.position.y = Math.sin(t * 1.1) * 0.03; const e = sstep(1.6, 3.6, t); b0.mesh.visible = true; b0.p.set(0, 1.4 + e * 0.25 + Math.sin(t * 2) * 0.03, 0.15 + e * 0.3); b0.q.setFromEuler(new THREE.Euler(0, t * 0.4, 0)); b0.mesh.position.copy(b0.p); b0.mesh.quaternion.copy(b0.q);
      crowd(t, 3, i => [(i - 1) * 1.2, 2.0 + (i % 2) * 0.3, -1.6, 0.34]); },
    cam(t) { const o = lerp(-0.6, 0.35, sstep(0.3, 3.8, t)); camP.set(Math.sin(o) * 3.8, 1.0 + 0.2 * Math.sin(t * 0.7), Math.cos(o) * 3.8 + 0.2); camL.set(0, 1.5, -0.3); camF = 36; } };

  /* --- e.t.: la bola cruza la luna --- */
  const etG = reg(new THREE.Group()); scene.add(etG);
  { const moon = new THREE.Mesh(new THREE.SphereGeometry(3.4, 48, 32), new THREE.MeshBasicMaterial({ color: 0xfff1cf, toneMapped: false })); moon.position.set(0, 3.4, -13); etG.add(moon);
    const mh = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffe9b0, opacity: 0.45, toneMapped: false })); mh.scale.setScalar(15); mh.position.set(0, 3.4, -13.5); etG.add(mh);
    const hm = new THREE.MeshBasicMaterial({ color: 0x03040a }); [[-6, -1.5, -8, 4], [5.5, -1.8, -9, 4.6], [0, -2.6, -6, 3.6], [-2.5, -2.2, -4.5, 2.2]].forEach(([x, y, z, r]) => { const h = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), hm); h.position.set(x, y, z); etG.add(h); });
    const fr = mulberry(40); for (let i = 0; i < 22; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.28 + fr() * 0.2, 1.4 + fr() * 1.2, 6), hm); c.position.set((fr() - .5) * 14, 0.3, -2.5 - fr() * 5); etG.add(c); } }
  const etSky = skyTex([[0, "#02030c"], [0.5, "#0d1a3a"], [1, "#1d3a66"]]);
  const etPath = (u, o) => { o.set(lerp(-6, 0, sstep(0, 1, u)), 3.2 - 2.0 * Math.pow(u, 1.5) + Math.sin(u * 7) * 0.2 * (1 - u), lerp(-9, 0.3, Math.pow(u, 1.2))); return o; };
  const sET = { id: "et", T: { off: 4.1, hero: 4.9, confetti: 5.2, end: 7.6 }, title: "🎬 LA BOLA, LLAMAR CASA",
    caps: [{ a: 0, b: 1.8, t: "🎬 LA BOLA, LLAMAR CASA", c: "tit" }, { a: 2.0, b: 3.9, t: "«Bola… llamar… casa…»" }],
    enter() { }, show() { etG.visible = true; stars.visible = true; ballLight.visible = true; sunL.visible = true; sunL.color.set(0x8fb0ff); sunL.intensity = 1.1; sunL.position.set(0, 4, -6); scene.background = etSky; scene.fog = new THREE.FogExp2(0x0a1430, 0.012); },
    upd(t) { const u = clamp((t - 0.3) / 3.8, 0, 1); b0.mesh.visible = true; etPath(u, b0.p); b0.mesh.scale.setScalar(lerp(2.2, 1, sstep(3.0, 4.3, t))); b0.q.setFromEuler(new THREE.Euler(t * 1.2, t * 0.9, 0)); b0.mesh.position.copy(b0.p); b0.mesh.quaternion.copy(b0.q); ballLight.position.copy(b0.p).add(tmpB.set(0.5, 0.4, 0.9)); ballLight.intensity = 5;
      faceMs.forEach((m, i) => { if (i > 2) return; const q = etPath(clamp(u - 0.05 * (i + 1), 0, 1), tmp.set(0, 0, 0)); place(m, q.x - 0.15 * (i + 1), q.y - 0.12 + Math.sin(t * 5 + i) * 0.04, q.z, 0.32 * (1 - sstep(4.0, 4.5, t)) + 0.001); }); },
    cam(t) { camP.set(Math.sin(t * 0.2) * 0.2, 1.2, 3.2 - 0.1 * t); camL.set(0, lerp(2.4, 1.2, sstep(2, 4.5, t)), lerp(-6, -1, sstep(2, 4.5, t))); camF = 40; } };

  /* --- rocky: la escalera --- */
  const rockG = reg(new THREE.Group()); scene.add(rockG);
  const NSTEP = 10, stepTop = i => (i + 1) * 0.17, stepZ = i => 1.8 - i * 0.5;
  { for (let i = 0; i < NSTEP; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(3.0, stepTop(i), 0.5), matBox(0xb9b2a4, 0.85)); b.position.set(0, stepTop(i) / 2, stepZ(i)); b.castShadow = b.receiveShadow = true; rockG.add(b); }
    const top = new THREE.Mesh(new THREE.BoxGeometry(6, 0.17 * NSTEP, 3), matBox(0xb9b2a4, 0.85)); top.position.set(0, 0.17 * NSTEP / 2, stepZ(NSTEP - 1) - 1.7); top.receiveShadow = true; rockG.add(top);
    const base = plane(20, 14, 0x8c8578, 0.9); base.position.set(0, 0.001, 0); rockG.add(base); }
  const rkSky = skyTex([[0, "#3a4a8c"], [0.35, "#e8826a"], [0.5, "#ffc878"], [1, "#ffe6b8"]]);
  const sRocky = { id: "rocky", T: { off: 4.2, hero: 5.0, confetti: 5.3, end: 7.6 }, title: "🎬 ROCKY BOLA",
    caps: [{ a: 0, b: 1.6, t: "🎬 ROCKY BOLA", c: "tit" }, { a: 2.2, b: 4.2, t: "«¡¡ADRIAAAN!!»" }],
    enter() { }, show() { rockG.visible = true; sunSpr.visible = true; sunL.visible = true; sunL.color.set(0xffd2a0); sunL.position.set(0, 3, -8); scene.background = rkSky; scene.fog = new THREE.FogExp2(0xe8a070, 0.018); },
    upd(t) { const hop = 0.33, k = Math.max(0, (t - 0.4) / hop), i = Math.min(NSTEP - 1, Math.floor(k)), f = k >= NSTEP ? 1 : k - Math.floor(k), prevY = i === 0 ? 0 : stepTop(i - 1), prevZ = i === 0 ? stepZ(0) + 0.9 : stepZ(i - 1);
      const done = k >= NSTEP; b0.mesh.visible = true; b0.p.set(0, done ? stepTop(NSTEP - 1) + BR + Math.abs(Math.sin((t - 0.4 - NSTEP * hop) * 4)) * 0.1 * Math.exp(-(t - 0.4 - NSTEP * hop) * 1.2) : arcY(prevY, stepTop(i), f, 0.28) + BR, done ? stepZ(NSTEP - 1) : lerp(prevZ, stepZ(i), f));
      b0.mesh.scale.setScalar(1.5); b0.p.y += BR * 0.5; b0.q.setFromEuler(new THREE.Euler(-t * 5, 0, 0)); b0.mesh.position.copy(b0.p); b0.mesh.quaternion.copy(b0.q);
      crowd(t, 6, i2 => { const s = i2 % 2 ? 1 : -1, r = Math.floor(i2 / 2); return [s * (1.9 + (r % 2) * 0.3), stepTop(2 + r * 3) + 0.25, stepZ(2 + r * 3), 0.36]; }); },
    cam(t) { const u = clamp((t - 0.4) / (NSTEP * 0.33), 0, 1); camP.set(0, 0.5 + u * 0.5, 3.4); camL.set(0, lerp(0.7, 1.7, u), lerp(0.5, -2.2, u)); camF = 38; } };

  const NUEVAS = addScenes({ scene, reg, matBox, plane, skyTex, dotTex, mulberry, sstep, lerp, clamp, BR, b0, camP, camL, setF: v => { camF = v; }, faceMs, sunL, ballLight, place, stars });
  const SCENES = { ...NUEVAS, bombo: sBombo, mario: sMario, pokemon: sPoke, frozen: sFrozen, titanic: sTitanic, et: sET, rocky: sRocky, indy: sIndy, jaws: sJaws, starwars: sStar, matrix: sMatrix };
  let cur = sBombo, lastT = 0, baseBG = scene.background, baseFog = scene.fog;
  function hideAll() { bombo.visible = false; stage.visible = false; beam.visible = false; indyG.visible = false; torches.forEach(l => l.visible = false); jawsG.visible = false; splash.visible = false; stars.visible = false; crawl.visible = false; ships.forEach(s => s.visible = false);
    rainMs.forEach(m => m.visible = false); bullets.forEach(g => g.visible = false); mxLight.visible = false; mxLight.intensity = 0; faceMs.forEach(m => m.visible = false); pols.forEach(g => g.visible = false); balls.forEach(b => b.mesh.visible = false);
    b0.mesh.scale.setScalar(1); extras.forEach(o => o.visible = false); sunL.intensity = 2.4; sunL.position.set(3, 6, 4); flashS.material.color.set(0xffffff); moonL.visible = false; scene.background = baseBG; scene.fog = baseFog; dust.visible = true; }
  function setScene(id, n) {
    cur = SCENES[id] || sBombo; chosenN = n || chosenN; hideAll(); assign(chosenN, cur === sBombo); if (cur === sBombo) resetSim(); else { b0.mode = 0; } cur.enter(); cur.show(); lastT = 1e9;
    dust.visible = cur === sBombo || cur === sIndy; beam.visible = cur === sBombo; key.intensity = 75;
    return cur;
  }
  const ids = Object.keys(SCENES);

  /* ---------- fotograma ---------- */
  const faceQ = new THREE.Quaternion(), dum = new THREE.Object3D(), tmpB = new THREE.Vector3(), hp = new THREE.Vector3(), hl = new THREE.Vector3(); let lastChanged = 0;
  function seek(t) {
    const T = cur.T; if (t < lastT - 1e-6 && cur !== sBombo) { /* escenas cinemáticas: sin estado, solo recalculan */ } lastT = t;
    // 1) la escena coloca todo
    camera.position.set(0, 1, 5); cur.upd(t); cur.cam(t); camera.position.copy(camP); camera.lookAt(camL); camera.fov = camF; camera.updateProjectionMatrix();
    // 2) plano héroe: la bola se gira hacia la cámara, foco propio y halo de su color
    const ball = b0.p, hb = sstep(T.hero - 0.5, T.hero + 0.4, t), face = sstep(T.off - 0.7, T.off + 0.3, t), sc = b0.mesh.scale.x;
    if (hb > 0) { const ang = lerp(-0.62, 0.42, sstep(T.hero, T.end, t)), dist = 0.95 * (1 + (sc - 1) * 0.9) * lerp(1.25, 0.9, sstep(T.hero, T.end, t));
      hp.copy(ball).add(tmpB.set(Math.sin(ang) * dist, 0.16 + 0.1 * sstep(T.hero, T.end, t), Math.cos(ang) * dist)); hl.copy(ball); hl.y += 0.02;
      camera.position.lerp(hp, hb); const look = camL.clone().lerp(hl, hb); camera.lookAt(look); camera.fov = lerp(camF, lerp(27, 22, sstep(T.hero, T.end, t)), hb); camera.updateProjectionMatrix(); }
    // la bola se gira hacia la cámara FINAL (ya con el plano héroe aplicado), enseguida y sin quedarse de lado
    if (face > 0) { dum.position.copy(ball); dum.lookAt(camera.position.x, ball.y, camera.position.z); faceQ.copy(dum.quaternion); b0.mesh.quaternion.copy(b0.q).slerp(faceQ, face); }
    faceMs.forEach(m => { if (m.visible) m.lookAt(camera.position); }); b0.mesh.material.emissiveIntensity = 0.16 * hb;
    const col = new THREE.Color(colOf(b0.n || chosenN)); halo.material.color.copy(col); halo.material.opacity = 0.55 * hb; halo.position.copy(ball).addScaledVector(camera.position.clone().sub(ball).normalize(), -0.12); halo.scale.setScalar(0.85 * sc * (1 + 0.05 * Math.sin(t * 3)));
    heroSpot.position.copy(ball).add(tmpB.set(0.5, 1.8, 1.4)); heroSpot.target.position.copy(ball); heroSpot.intensity = 6 * hb; heroSpot.color.set(0xfff4e4);
    fill.position.copy(camera.position).add(tmpB.set(0.3, 0.5, 0.2)); fill.intensity = 1.6 * hb;
    key.intensity = (cur === sBombo ? 75 : 30) * (1 - 0.45 * hb); rimA.intensity = (24 + 6) * (1 - 0.4 * hb); rimB.intensity = 20 * (1 - 0.4 * hb);
    if (bokeh) { bokeh.uniforms.focus.value = camera.position.distanceTo(hb > 0.3 || t > T.off ? ball : camL); bokeh.uniforms.aperture.value = 0.00016 + 0.0003 * hb; }
    // 3) confeti
    const tc = t - T.confetti; conf.visible = tc > 0;
    if (tc > 0) for (let i = 0; i < NCONF; i++) { const d = cdat[i], k = Math.min(tc, 3.2); const x = ball.x + d.vx * k * 0.9 * (1 - 0.1 * k), y = Math.max(0.03, ball.y + 0.2 + d.vy * k - 4.2 * k * k * 0.5), z = ball.z + d.vz * k * 0.9;
      dummy.position.set(x, y, z); dummy.rotation.set(d.rx + tc * d.spin, d.ry + tc * d.spin * 0.7, 0); dummy.scale.setScalar(Math.max(0.0001, d.sc * (1 - sstep(2.4, 3.4, tc)) * sstep(0, 0.08, tc))); dummy.updateMatrix(); conf.setMatrixAt(i, dummy.matrix); }
    if (tc > 0) conf.instanceMatrix.needsUpdate = true;
    const pa = dustGeo.attributes.position.array; for (let i = 0; i < dustN; i++) { pa[i * 3] = dustBase[i * 3] + Math.sin(t * 0.3 + i) * 0.15; pa[i * 3 + 1] = (dustBase[i * 3 + 1] + t * 0.05 * (1 + (i % 5) * 0.2)) % 4.6; pa[i * 3 + 2] = dustBase[i * 3 + 2] + Math.cos(t * 0.25 + i * 1.3) * 0.15; } dustGeo.attributes.position.needsUpdate = true;
    beam.material.uniforms.k.value = 0.035 + 0.02 * Math.sin(t * 1.3);
    grade.uniforms.time.value = (t * 24 | 0) % 97 * 0.013; grade.uniforms.flash.value = 0.16 * Math.max(0, 1 - Math.abs(t - T.confetti) / 0.12);
    grade.uniforms.tint.value.set(cur === sMatrix ? 0.88 + 0.12 * hb : 1, cur === sMatrix ? 1.0 : 1, cur === sMatrix ? 0.9 + 0.1 * hb : 1);
    bloom.strength = 0.14 + 0.06 * hb + 0.22 * Math.max(0, 1 - Math.abs(t - T.confetti) / 0.2);
    composer.render();
  }
  function caption(t) { const c = cur.caps.find(x => t >= x.a && t < x.b); return c ? { t: c.t, c: c.c || "" } : null; }
  function setNumber(n, id) { if (id) return setScene(id, n); chosenN = n; return setScene(cur.id, n); }
  function resize(w, h) { renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); grade.uniforms.asp.value = w / h; if (bokeh) bokeh.setSize(w, h); bloom.setSize(w, h); }
  function warm() { for (const id of ids) { setScene(id, 34); for (const t of [0.3, 2.0, 3.5, 5.2, 6.4]) seek(t); } setScene("bombo", 34); }
  setScene("bombo", opts.number || 34);
  return { seek, setNumber, setScene, resize, warm, caption, setFaces, setPhotos, ids, get T() { return cur.T; }, get scene() { return cur; }, get duration() { return cur.T.end; }, renderer, composer, THREE };
}
