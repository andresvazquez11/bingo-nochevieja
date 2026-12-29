/* Marcador de la noche: ¿quién ganó la línea/el bingo?, tabla general, animación del ganador, podio final
   y comprobación de cartones con la cámara (lee el cartón con el servicio bingo-escaner / Gemini). */
(function(){
  const KEY="bingo.marcador", ESCANER="https://bingo-escaner.andrescovidelpi.workers.dev/";
  const $=id=>document.getElementById(id);
  const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]/g,"");
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  function load(){ try{ const d=JSON.parse(localStorage.getItem(KEY)||"null"); if(d&&d.reg) return d; }catch(e){} return {pl:1,pb:3,reg:[],ini:null,fin:null}; }
  let D=load(); const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(D)); }catch(e){} };
  const S_=()=>(typeof S!=="undefined"?S:{}); const sonido=()=>{ try{ return S_().sfxOn!==false; }catch(e){ return true; } };

  /* ---------- jugadores y caras ---------- */
  const cuenta=r=>!!D.ini&&r.t>=D.ini&&(!D.fin||r.t<=D.fin);
  const enCurso=()=>cuenta({t:Date.now()});
  const fh=t=>new Date(t).toLocaleString("es-ES",{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
  const aInput=t=>{ if(!t) return ""; const d=new Date(t-new Date(t).getTimezoneOffset()*60000); return d.toISOString().slice(0,16); };
  const estado=()=>!D.ini?"🧪 Campeonato sin empezar: todo lo que se apunte ahora es PRUEBA y no suma.":(Date.now()<D.ini?"⏳ El campeonato empieza el "+fh(D.ini)+". Hasta entonces todo es PRUEBA.":(D.fin&&Date.now()>D.fin?"🏁 Campeonato terminado el "+fh(D.fin)+". Lo nuevo es PRUEBA.":"🟢 Campeonato en marcha desde el "+fh(D.ini)+(D.fin?" hasta el "+fh(D.fin):"")+"."));
  function jugadores(){
    const s=String(S_().players||""); const L=s.split(",").map(x=>x.trim()).filter(Boolean);
    D.reg.filter(cuenta).forEach(r=>{ if(!L.some(n=>norm(n)===norm(r.n))) L.push(r.n); });
    return L;
  }
  function caraDe(nombre){
    let nom={}; try{ nom=JSON.parse(localStorage.getItem("bingo.carasNom")||"{}"); }catch(e){}
    const k=norm(nombre); if(!k) return null;
    const todas=window.CARAS_ALL||window.CARAS||[];
    let best=null;
    for(const c of todas){ const n=norm(nom[c.u]); if(n&&(n===k||n.startsWith(k)||k.startsWith(n))){ if(n===k) return c.u; best=best||c.u; } }
    return best;
  }
  const avatar=(n,cls)=>{ const u=caraDe(n); return u?`<img class="${cls||"mc-av"}" src="${u}" alt="">`:`<span class="${cls||"mc-av"} mc-ini">${esc((n||"?").trim().charAt(0).toUpperCase())}</span>`; };

  /* ---------- marcador ---------- */
  function tabla(){
    const m=new Map();
    jugadores().forEach(n=>m.set(norm(n),{n,l:0,b:0}));
    D.reg.filter(cuenta).forEach(r=>{ const k=norm(r.n); if(!m.has(k)) m.set(k,{n:r.n,l:0,b:0}); const o=m.get(k); if(r.k==="bingo") o.b++; else o.l++; });
    const T=[...m.values()].map(o=>Object.assign(o,{p:o.l*D.pl+o.b*D.pb}));
    T.sort((a,b)=>b.p-a.p||b.b-a.b||b.l-a.l||a.n.localeCompare(b.n));
    return T;
  }
  const puesto=n=>{ const T=tabla(), i=T.findIndex(x=>norm(x.n)===norm(n)); return i<0?0:(T.slice(0,i).filter(x=>x.p>T[i].p).length+1); };
  const medalla=i=>["🥇","🥈","🥉"][i]||`${i+1}º`;

  /* ---------- estilos ---------- */
  const st=document.createElement("style"); st.textContent=`
.mc-ov{position:fixed;inset:0;z-index:3000;background:#000d;display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto}
.mc-box{background:#2a1450;border:3px solid var(--gold,#f0d58a);border-radius:20px;padding:22px 26px;max-width:760px;width:100%;color:#fff;text-align:center;box-shadow:0 0 60px #f0d58a66;max-height:94vh;overflow:auto}
.mc-box h2{margin:0 0 4px;font-size:clamp(24px,4.5vw,40px);color:var(--gold,#f0d58a)}
.mc-note{opacity:.8;font-size:15px;margin:2px 0 12px}
.mc-grid{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:10px 0}
.mc-pick{display:flex;flex-direction:column;align-items:center;gap:4px;width:92px;background:#ffffff14;border:2px solid #ffffff33;border-radius:14px;padding:8px 4px;color:#fff;cursor:pointer;font:inherit;font-weight:800;font-size:15px}
.mc-pick:hover,.mc-pick:focus-visible{border-color:var(--gold,#f0d58a);background:#ffffff26;transform:scale(1.05)}
.mc-av{width:62px;height:62px;border-radius:50%;object-fit:cover;border:3px solid var(--gold,#f0d58a);background:#1a1530;display:inline-flex;align-items:center;justify-content:center;flex:none}
.mc-ini{font-size:30px;font-weight:900;color:var(--gold,#f0d58a)}
.mc-row2{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px}
.mc-row2 input{font:inherit;padding:8px 10px;border-radius:10px;border:2px solid #ffffff44;background:#00000055;color:#fff;min-width:150px}
.mc-row2 button,.mc-btn{font:inherit;font-weight:800;padding:9px 16px;border-radius:12px;border:2px solid var(--gold,#f0d58a);background:#ffffff1a;color:#fff;cursor:pointer}
.mc-btn.gold{background:var(--gold,#f0d58a);color:#2a1450}
table.mc-t{width:100%;border-collapse:collapse;margin:8px 0;font-size:clamp(15px,2.4vw,22px)}
.mc-t td,.mc-t th{padding:6px 8px;text-align:center}
.mc-t th{opacity:.7;font-size:.7em;text-transform:uppercase;letter-spacing:.05em}
.mc-t td:nth-child(2){text-align:left;font-weight:800}
.mc-t tr.top td{background:#f0d58a22}
.mc-t .mc-av{width:40px;height:40px;font-size:20px;vertical-align:middle;margin-right:8px}
.mc-t .pts{font-weight:900;color:var(--gold,#f0d58a);font-size:1.15em}
/* animación de ganador */
.mc-win{position:fixed;inset:0;z-index:3100;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 45%,#5a2a9acc,#000e 70%);color:#fff;text-align:center;cursor:pointer;animation:mcIn .45s ease-out}
.mc-win .rays{position:absolute;width:150vmax;height:150vmax;left:50%;top:50%;margin:-75vmax 0 0 -75vmax;background:repeating-conic-gradient(from 0deg,#f0d58a33 0 8deg,transparent 8deg 22deg);animation:mcSpin 14s linear infinite;pointer-events:none}
.mc-win .face{position:relative;width:min(38vmin,320px);height:min(38vmin,320px);border-radius:50%;border:1.2vmin solid var(--gold,#f0d58a);box-shadow:0 0 6vmin var(--gold,#f0d58a);object-fit:cover;background:#1a1530;display:flex;align-items:center;justify-content:center;font-size:18vmin;font-weight:900;color:var(--gold,#f0d58a);animation:mcPop .9s cubic-bezier(.2,1.6,.4,1)}
.mc-win .crown{position:relative;font-size:12vmin;margin-bottom:-4vmin;animation:mcDrop 1s ease-out;z-index:2}
.mc-win .nm{position:relative;font-size:clamp(40px,11vmin,120px);font-weight:900;margin-top:2vmin;text-shadow:0 0 30px var(--gold,#f0d58a);font-family:var(--f-display,system-ui,sans-serif);animation:mcPop 1s .15s both}
.mc-win .sub{position:relative;font-size:clamp(22px,5vmin,52px);color:var(--gold,#f0d58a);font-weight:800;animation:mcPop 1s .35s both}
.mc-win .rk{position:relative;font-size:clamp(18px,3.6vmin,36px);margin-top:1vmin;opacity:.95;animation:mcPop 1s .6s both}
@keyframes mcIn{from{opacity:0}to{opacity:1}}
@keyframes mcSpin{to{transform:rotate(360deg)}}
@keyframes mcPop{0%{opacity:0;transform:scale(.2) rotate(-12deg)}100%{opacity:1;transform:none}}
@keyframes mcDrop{0%{opacity:0;transform:translateY(-30vh) rotate(-25deg)}70%{transform:translateY(2vh) rotate(8deg)}100%{opacity:1;transform:none}}
/* podio */
.mc-pod{position:fixed;inset:0;z-index:3100;background:radial-gradient(circle at 50% 30%,#4b1f8c,#10061f 75%);color:#fff;display:flex;flex-direction:column;align-items:center;padding:3vmin 2vmin;overflow:auto}
.mc-pod h1{margin:0;font-family:var(--f-display,system-ui,sans-serif);color:var(--gold,#f0d58a);font-size:clamp(30px,7vmin,70px);text-shadow:0 0 30px #f0d58a88;animation:mcPop .8s both}
.mc-steps{display:flex;align-items:flex-end;justify-content:center;gap:2vmin;margin-top:2vmin;flex:1;min-height:50vh;width:min(1000px,100%)}
.mc-st{display:flex;flex-direction:column;align-items:center;flex:1;max-width:30%}
.mc-st .who{display:flex;flex-direction:column;align-items:center;opacity:0;animation:mcDrop 1s both}
.mc-st .who .mc-av{width:min(20vmin,150px);height:min(20vmin,150px);font-size:9vmin}
.mc-st .who b{font-size:clamp(20px,4.2vmin,44px);margin-top:.6vmin;text-shadow:0 0 14px #000}
.mc-st .who i{font-style:normal;font-size:clamp(15px,2.8vmin,28px);opacity:.9}
.mc-st .blk{width:100%;border-radius:14px 14px 0 0;background:linear-gradient(#f0d58a,#a8812f);color:#2a1450;font-weight:900;display:flex;align-items:flex-start;justify-content:center;padding-top:1vmin;font-size:clamp(34px,9vmin,90px);height:0;animation:mcGrow 1.4s cubic-bezier(.2,.9,.3,1) forwards}
.mc-st.p1 .blk{--h:34vmin}.mc-st.p2 .blk{--h:24vmin;background:linear-gradient(#e3e6ee,#8b92a3)}.mc-st.p3 .blk{--h:17vmin;background:linear-gradient(#e0a070,#8a5328)}
.mc-st.p1 .who .mc-av{border-color:#ffe27a;box-shadow:0 0 5vmin #ffd54a}
.mc-st .coro{font-size:9vmin;animation:mcDrop 1s 3.4s both;opacity:0}
@keyframes mcGrow{to{height:var(--h)}}
.mc-resto{margin:2vmin 0;font-size:clamp(15px,2.6vmin,24px);opacity:.9;text-align:center}
.mc-cam{position:fixed;inset:0;z-index:3200;background:#000;display:flex;align-items:center;justify-content:center}
.mc-cam video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.mc-guia{position:absolute;border:4px dashed var(--gold,#f0d58a);border-radius:12px;box-shadow:0 0 0 100vmax #0008;pointer-events:none}
.mc-camtxt{position:absolute;top:14px;left:0;right:0;text-align:center;color:#fff;font-weight:800;font-size:20px;text-shadow:0 0 8px #000}
.mc-cambtns{position:absolute;bottom:20px;left:0;right:0;display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
table.mc-card{border-collapse:collapse;margin:10px auto}
.mc-card td{width:44px;height:38px;border:2px solid #ffffff55;font-weight:800;font-size:19px;text-align:center}
.mc-card td.ok{background:#1f9d55;color:#fff}.mc-card td.no{background:#b3262e;color:#fff}.mc-card td.vac{background:#ffffff0d}
.mc-card tr.full td.ok{box-shadow:inset 0 0 0 3px #ffe27a}
.mc-veredicto{font-size:clamp(20px,3.6vw,30px);font-weight:900;margin:8px 0}
`; document.head.appendChild(st);

  /* ---------- ¿Quién ganó? ---------- */
  let abierto=null, veredicto=null;
  function cerrar(){ if(abierto){ abierto.remove(); abierto=null; } const f=veredicto; veredicto=null; if(f) f(true); }
  // Se resuelve al cerrar la ventana: false = «Nadie / no cuenta» (el canto no valía), true = lo demás
  function premiar(kind,nombreDado){
    const etiqueta=kind==="bingo"?"BINGO":"LÍNEA", pts=kind==="bingo"?D.pb:D.pl;
    if(nombreDado){ const k=norm(String(nombreDado).replace(/\(.*$/,"")); const hit=jugadores().find(n=>norm(n)===k); otorgar(kind,hit||String(nombreDado).replace(/\s*\(cartón.*$/,"").trim()); return Promise.resolve(true); }
    cerrar();
    const ov=document.createElement("div"); ov.className="mc-ov"; abierto=ov;
    const picks=jugadores().map(n=>`<button class="mc-pick" data-n="${esc(n)}">${avatar(n)}<span>${esc(n)}</span></button>`).join("");
    ov.innerHTML=`<div class="mc-box"><h2>¿Quién ha cantado ${etiqueta}?</h2><div class="mc-note">${enCurso()?`Suma ${pts} punto${pts>1?"s":""} a la tabla de la noche`:"🧪 Ahora es PRUEBA: no suma al campeonato"}</div><div class="mc-grid">${picks}</div>
      <div class="mc-row2"><input id="mcOtro" placeholder="Otro nombre…" maxlength="24"><button data-a="otro">➕ Añadir</button></div>
      <div class="mc-row2"><button data-a="nadie">✖ Nadie / no cuenta</button></div></div>`;
    document.body.appendChild(ov);
    ov.onclick=e=>{ const b=e.target.closest("button"); if(!b) { if(e.target===ov) cerrar(); return; }
      if(b.dataset.n){ cerrar(); otorgar(kind,b.dataset.n); }
      else if(b.dataset.a==="nadie"){ const f=veredicto; veredicto=null; cerrar(); if(f) f(false); }
      else if(b.dataset.a==="otro"){ const v=$("mcOtro").value.trim(); if(v){ cerrar(); otorgar(kind,v); } } };
    ov.querySelector("#mcOtro").onkeydown=e=>{ if(e.key==="Enter"){ const v=e.target.value.trim(); if(v){ cerrar(); otorgar(kind,v); } } };
    return new Promise(r=>veredicto=r);
  }
  function otorgar(kind,nombre){
    const antes=puesto(nombre), cuentaYa=enCurso();
    D.reg.push({n:nombre,k:kind,b:(S_().called||[]).length,t:Date.now()}); save();
    const ahora=puesto(nombre), T=tabla(), yo=T.find(x=>norm(x.n)===norm(nombre));
    animar(kind,nombre,cuentaYa?yo:null,antes,ahora,T);
  }

  /* ---------- animación personalizada del ganador ---------- */
  function animar(kind,nombre,fila,antes,ahora,T){
    const bingo=kind==="bingo", u=caraDe(nombre);
    const ov=document.createElement("div"); ov.className="mc-win";
    const sube=!fila?"":antes&&ahora<antes?`⬆️ ¡Sube al puesto ${ahora}!`:(ahora===1?"👑 ¡Líder de la noche!":`Puesto ${ahora} de ${T.filter(x=>x.p>0).length||1}`);
    ov.innerHTML=`<div class="rays"></div>${bingo?'<div class="crown">👑</div>':'<div class="crown">⭐</div>'}${u?`<img class="face" src="${u}" alt="">`:`<div class="face">${esc(nombre.charAt(0).toUpperCase())}</div>`}
      <div class="nm">${esc(nombre)}</div><div class="sub">${bingo?"🎉 ¡BINGO!":"👏 ¡LÍNEA!"} +${bingo?D.pb:D.pl} punto${(bingo?D.pb:D.pl)>1?"s":""}</div>
      <div class="rk">${fila?`Lleva ${fila.p} punto${fila.p!==1?"s":""} · ${sube}`:"🧪 PRUEBA · no suma al campeonato"}</div>`;
    document.body.appendChild(ov);
    let vivo=true; const fin=()=>{ if(!vivo) return; vivo=false; clearInterval(iv); ov.style.transition="opacity .5s"; ov.style.opacity="0"; setTimeout(()=>ov.remove(),520); };
    const lanza=n=>{ try{ if(window.confetti) window.confetti(n); }catch(e){} };
    lanza(bingo?260:110); const iv=setInterval(()=>lanza(bingo?160:60),bingo?1300:1800);
    if(sonido()) try{ const a=new (window.AudioContext||window.webkitAudioContext)(); (bingo?[523,659,784,1047,1319]:[660,880,1100]).forEach((f,i)=>{ const o=a.createOscillator(),g=a.createGain(); o.type="triangle"; o.frequency.value=f; o.connect(g); g.connect(a.destination); const t=a.currentTime+i*.14; g.gain.setValueAtTime(.22,t); g.gain.exponentialRampToValueAtTime(.001,t+.35); o.start(t); o.stop(t+.38); }); }catch(e){}
    ov.onclick=fin; setTimeout(fin,bingo?7500:5200);
  }

  /* ---------- tabla general ---------- */
  function abrirTabla(){
    cerrar(); const ov=document.createElement("div"); ov.className="mc-ov"; abierto=ov;
    const T=tabla();
    const filas=T.map((x,i)=>`<tr class="${i<3&&x.p>0?"top":""}"><td>${x.p>0?medalla(i):""}</td><td>${avatar(x.n)}${esc(x.n)}</td><td>${x.l}</td><td>${x.b}</td><td class="pts">${x.p}</td></tr>`).join("");
    ov.innerHTML=`<div class="mc-box"><h2>🏆 Marcador de la noche</h2><div class="mc-note" style="font-weight:800;color:${enCurso()?"#7dffa8":"#ffd27a"}">${estado()}</div>
      <div class="mc-note">Empieza: <input id="mcIni" type="datetime-local" value="${aInput(D.ini)}"> Termina: <input id="mcFin" type="datetime-local" value="${aInput(D.fin)}"></div>
      <div class="mc-row2"><button class="mc-btn gold" data-a="ya">▶ Empezar el campeonato AHORA</button><button class="mc-btn" data-a="noche">📅 Poner 31 dic 22:00 → 1 ene 04:00</button><button class="mc-btn" data-a="sinfin">Sin hora de fin</button></div>
      <div class="mc-note">Línea = <input id="mcPl" type="number" min="0" max="20" value="${D.pl}" style="width:50px"> pt · Bingo = <input id="mcPb" type="number" min="0" max="50" value="${D.pb}" style="width:50px"> pt</div>
      <table class="mc-t"><tr><th></th><th>Jugador</th><th>Líneas</th><th>Bingos</th><th>Puntos</th></tr>${filas||'<tr><td colspan="5">Aún no hay jugadores. Escríbelos en Ajustes → Jugadores.</td></tr>'}</table>
      <div class="mc-row2"><button class="mc-btn gold" data-a="podio">🏆 Podio final</button><button class="mc-btn" data-a="undo">↩ Quitar el último punto</button><button class="mc-btn" data-a="pruebas">🧪 Borrar las pruebas</button><button class="mc-btn" data-a="reset">🗑 Empezar la noche de cero</button><button class="mc-btn" data-a="x">Cerrar</button></div>
      <details style="margin-top:12px;text-align:left"><summary style="cursor:pointer;font-weight:800">📜 Registro de todos los puntos (${D.reg.length})</summary>${D.reg.slice().reverse().map((r,i)=>`<div style="padding:4px 0;border-bottom:1px solid #ffffff22;font-size:15px">${cuenta(r)?"✅":"🧪"} <b>${esc(r.n)}</b> · ${r.k==="bingo"?"Bingo":"Línea"} · ${fh(r.t)} · bola ${r.b} <button data-del="${r.t}" style="float:right;font:inherit;background:none;border:1px solid #ffffff55;color:#fff;border-radius:8px;cursor:pointer">🗑</button></div>`).join("")||"<i>Vacío</i>"}</details></div>`;
    document.body.appendChild(ov);
    const lee=id=>{ const v=ov.querySelector(id).value; return v?new Date(v).getTime():null; };
    ov.querySelector("#mcIni").onchange=()=>{ D.ini=lee("#mcIni"); save(); abrirTabla(); };
    ov.querySelector("#mcFin").onchange=()=>{ D.fin=lee("#mcFin"); save(); abrirTabla(); };
    ov.querySelector("#mcPl").onchange=e=>{ D.pl=Math.max(0,+e.target.value||0); save(); abrirTabla(); };
    ov.querySelector("#mcPb").onchange=e=>{ D.pb=Math.max(0,+e.target.value||0); save(); abrirTabla(); };
    ov.onclick=e=>{ if(e.target===ov) return cerrar(); const b=e.target.closest("button"); if(b&&b.dataset.del){ D.reg=D.reg.filter(r=>String(r.t)!==b.dataset.del); save(); abrirTabla(); const d=document.querySelector(".mc-box details"); if(d) d.open=true; return; } if(!b||!b.dataset.a) return;
      if(b.dataset.a==="ya"){ if(D.reg.some(r=>!cuenta(r))&&D.reg.length&&confirm("Se empieza a contar desde AHORA. ¿Borro también las pruebas anteriores?")) D.reg=D.reg.filter(r=>false); D.ini=Date.now(); D.fin=null; save(); return abrirTabla(); }
      if(b.dataset.a==="noche"){ const y=new Date().getMonth()===0&&new Date().getDate()<3?new Date().getFullYear()-1:new Date().getFullYear(); D.ini=new Date(y,11,31,22,0).getTime(); D.fin=new Date(y+1,0,1,4,0).getTime(); save(); return abrirTabla(); }
      if(b.dataset.a==="sinfin"){ D.fin=null; save(); return abrirTabla(); }
      if(b.dataset.a==="pruebas"){ const n=D.reg.filter(r=>!cuenta(r)).length; if(!n) return alert("No hay pruebas que borrar."); if(confirm("¿Borrar "+n+" punto(s) de prueba? Los del campeonato no se tocan.")){ D.reg=D.reg.filter(cuenta); save(); abrirTabla(); } return; }
      if(b.dataset.a==="x") cerrar();
      else if(b.dataset.a==="podio"){ cerrar(); podio(); }
      else if(b.dataset.a==="undo"){ if(D.reg.length&&confirm("¿Quitar el último punto ("+D.reg[D.reg.length-1].n+")?")){ D.reg.pop(); save(); abrirTabla(); } }
      else if(b.dataset.a==="reset"){ if(confirm("¿Borrar TODO el marcador de la noche?")){ D.reg=[]; save(); abrirTabla(); } } };
  }

  /* ---------- podio de campeones ---------- */
  function podio(){
    const T=tabla().filter(x=>x.p>0);
    if(!T.length){ abrirTabla(); return; }
    if(!enCurso()&&!D.reg.some(cuenta)) { abrirTabla(); return; }
    const ov=document.createElement("div"); ov.className="mc-pod";
    const orden=[[1,T[1]],[0,T[0]],[2,T[2]]].filter(x=>x[1]);
    const delay={0:3.2,1:1.9,2:.6};
    const cols=orden.map(([i,x])=>`<div class="mc-st p${i+1}"><div class="who" style="animation-delay:${delay[i]+1.1}s">${i===0?'<div class="coro" style="font-size:9vmin;opacity:1;animation:none">👑</div>':""}${avatar(x.n)}<b>${esc(x.n)}</b><i>${x.p} pts · ${x.b} bingo${x.b!==1?"s":""} · ${x.l} línea${x.l!==1?"s":""}</i></div><div class="blk" style="animation-delay:${delay[i]}s">${medalla(i)}</div></div>`).join("");
    const resto=T.slice(3).map((x,i)=>`${i+4}º ${esc(x.n)} (${x.p})`).join(" · ");
    ov.innerHTML=`<h1>🏆 ¡Los campeones de la noche! 🏆</h1><div class="mc-steps">${cols}</div>${resto?`<div class="mc-resto">${resto}</div>`:""}<button class="mc-btn" id="mcPx" style="margin:1vmin">Cerrar</button>`;
    document.body.appendChild(ov);
    const lanza=n=>{ try{ if(window.confetti) window.confetti(n); }catch(e){} };
    const t1=setTimeout(()=>lanza(150),1500), t2=setTimeout(()=>lanza(250),3300), iv=setInterval(()=>lanza(180),2600);
    if(sonido()) try{ const a=new (window.AudioContext||window.webkitAudioContext)(); [392,392,392,523,659,784,1047].forEach((f,i)=>{ const o=a.createOscillator(),g=a.createGain(); o.type="triangle"; o.frequency.value=f; o.connect(g); g.connect(a.destination); const t=a.currentTime+[0,.2,.4,.7,1.1,1.5,2.0][i]; g.gain.setValueAtTime(.25,t); g.gain.exponentialRampToValueAtTime(.001,t+.5); o.start(t); o.stop(t+.55); }); }catch(e){}
    $("mcPx").onclick=()=>{ clearTimeout(t1); clearTimeout(t2); clearInterval(iv); ov.remove(); };
  }

  /* ---------- comprobar un cartón con la cámara ---------- */
  let camStream=null, camVert=false;
  function cerrarCam(){ if(camStream){ camStream.getTracks().forEach(t=>t.stop()); camStream=null; } const o=$("mcCam"); if(o) o.remove(); }
  async function escanear(){
    if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.isSecureContext)){ elegirFoto(); return; }
    try{ camStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"},width:{ideal:1920},height:{ideal:1080}},audio:false}); }
    catch(e){ elegirFoto(); return; }
    const o=document.createElement("div"); o.id="mcCam"; o.className="mc-cam";
    o.innerHTML=`<video playsinline muted autoplay></video><div class="mc-guia"></div><div class="mc-camtxt">Acerca el cartón a la cámara y encájalo en el rectángulo</div><div class="mc-cambtns"><button class="mc-btn" data-a="x">✖ Cerrar</button><button class="mc-btn" data-a="rot">🔄 Girar rectángulo</button><button class="mc-btn" data-a="g">🖼️ Elegir foto</button><button class="mc-btn gold" data-a="cap">📸 Leer cartón</button></div>`;
    document.body.appendChild(o); const v=o.querySelector("video"); v.srcObject=camStream; v.play().catch(()=>{});
    const guia=o.querySelector(".mc-guia"), R=()=>camVert?.62:1.6;
    const ponGuia=()=>{ const W=o.clientWidth,H=o.clientHeight; let w=Math.min(W*.9,H*.72*R()), h=w/R(); if(h>H*.72){ h=H*.72; w=h*R(); } Object.assign(guia.style,{width:w+"px",height:h+"px",left:(W-w)/2+"px",top:(H-h)/2+"px"}); };
    ponGuia(); window.addEventListener("resize",ponGuia);
    o.onclick=e=>{ const b=e.target.closest("button"); if(!b) return; const a=b.dataset.a;
      if(a==="x") cerrarCam(); else if(a==="rot"){ camVert=!camVert; ponGuia(); } else if(a==="g"){ cerrarCam(); elegirFoto(); }
      else if(a==="cap"){
        const W=o.clientWidth,H=o.clientHeight,vw=v.videoWidth,vh=v.videoHeight; if(!vw) return;
        const k=Math.max(W/vw,H/vh), ox=(vw*k-W)/2, oy=(vh*k-H)/2, g=guia.getBoundingClientRect();
        const sx=Math.max(0,(g.left+ox)/k), sy=Math.max(0,(g.top+oy)/k), sw=Math.min(vw-sx,g.width/k), sh=Math.min(vh-sy,g.height/k);
        const m=Math.min(1,1600/Math.max(sw,sh)), c=document.createElement("canvas"); c.width=Math.round(sw*m); c.height=Math.round(sh*m);
        c.getContext("2d").drawImage(v,sx,sy,sw,sh,0,0,c.width,c.height); const url=c.toDataURL("image/jpeg",.88); cerrarCam(); leer(url); } };
  }
  function elegirFoto(){
    const i=document.createElement("input"); i.type="file"; i.accept="image/*";
    i.onchange=()=>{ const f=i.files[0]; if(!f) return; const u=URL.createObjectURL(f), im=new Image();
      im.onload=()=>{ const k=Math.min(1,1600/Math.max(im.width,im.height)), c=document.createElement("canvas"); c.width=Math.round(im.width*k); c.height=Math.round(im.height*k); c.getContext("2d").drawImage(im,0,0,c.width,c.height); URL.revokeObjectURL(u); leer(c.toDataURL("image/jpeg",.88)); }; im.src=u; };
    i.click();
  }
  async function leer(image){
    cerrar(); const ov=document.createElement("div"); ov.className="mc-ov"; abierto=ov;
    ov.innerHTML=`<div class="mc-box"><h2>⏳ Leyendo el cartón…</h2><div class="mc-note" id="mcSeg">0 s</div></div>`; document.body.appendChild(ov);
    let seg=0; const tk=setInterval(()=>{ seg++; const e=$("mcSeg"); if(e) e.textContent=seg+" s"; },1000);
    const ctl=new AbortController(), to=setTimeout(()=>ctl.abort(),35000);
    try{
      const r=await fetch(ESCANER,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({image}),signal:ctl.signal}); const j=await r.json();
      if(!r.ok) throw new Error(j.error||"No se pudo leer");
      if(!j.cartones||!j.cartones.length){ mostrarFallo("No encontré ningún cartón. Prueba con más luz y el cartón entero dentro del rectángulo."); return; }
      verdicto(j.cartones[0],j.cartones.length);
    }catch(e){ mostrarFallo(e.name==="AbortError"?"Tardó demasiado. Inténtalo otra vez.":(e.message&&e.message!=="Failed to fetch"?e.message:"No se pudo leer (hace falta internet). Usa el comprobador manual.")); }
    finally{ clearInterval(tk); clearTimeout(to); }
  }
  function mostrarFallo(t){ cerrar(); const ov=document.createElement("div"); ov.className="mc-ov"; abierto=ov;
    ov.innerHTML=`<div class="mc-box"><h2>⚠️ No pude leerlo</h2><div class="mc-note">${esc(t)}</div><div class="mc-row2"><button class="mc-btn gold" data-a="otra">📷 Probar otra vez</button><button class="mc-btn" data-a="x">Cerrar</button></div></div>`;
    document.body.appendChild(ov); ov.onclick=e=>{ const b=e.target.closest("button"); if(!b) return; cerrar(); if(b.dataset.a==="otra") escanear(); }; }
  function verdicto(c,total){
    cerrar(); const called=new Set(S_().called||[]);
    const filas=c.filas.map(f=>f.map(n=>n>0&&n<=90?n:0)), nums=filas.flat().filter(Boolean);
    const filaOk=filas.map(f=>{ const x=f.filter(Boolean); return x.length>0&&x.every(n=>called.has(n)); });
    const hits=nums.filter(n=>called.has(n)), falta=nums.filter(n=>!called.has(n));
    const bingo=nums.length>0&&falta.length===0, linea=filaOk.some(Boolean);
    const dudoso=(c.avisos&&c.avisos.length)||nums.length!==15;
    let v, kind=null;
    if(bingo){ v=`<div class="mc-veredicto" style="color:#7dffa8">✅ ¡BINGO REAL! Los ${nums.length} números han salido</div>`; kind="bingo"; }
    else if(linea){ const k=filaOk.map((x,i)=>x?i+1:0).filter(Boolean); v=`<div class="mc-veredicto" style="color:#7dffa8">✅ ¡LÍNEA REAL! (fila ${k.join(" y ")}) · ${hits.length}/${nums.length} números cantados</div>`; kind="linea"; }
    else { const mejor=Math.min(...filas.map(f=>f.filter(Boolean).filter(n=>!called.has(n)).length)); v=`<div class="mc-veredicto" style="color:#ff8a8a">❌ Todavía NO: le faltan ${mejor} para línea y ${falta.length} para bingo</div>`; }
    const tabla=`<table class="mc-card">${filas.map((f,r)=>`<tr class="${filaOk[r]?"full":""}">${f.map(n=>n?`<td class="${called.has(n)?"ok":"no"}">${n}</td>`:'<td class="vac"></td>').join("")}</tr>`).join("")}</table>`;
    const av=(c.avisos||[]).map(a=>esc(a)).join(" · ");
    const ov=document.createElement("div"); ov.className="mc-ov"; abierto=ov;
    ov.innerHTML=`<div class="mc-box"><h2>🔍 Comprobación del cartón</h2>${v}${tabla}
      ${dudoso?`<div class="mc-note" style="color:#ffd27a">⚠️ La lectura puede no ser perfecta (${nums.length} números leídos de 15${av?": "+av:""}). Verde = ha salido, rojo = no ha salido. Si algo no cuadra, compruébalo a mano.</div>`:'<div class="mc-note">Verde = ha salido · rojo = no ha salido</div>'}
      ${total>1?`<div class="mc-note">Había ${total} cartones en la foto; aquí se muestra el primero.</div>`:""}
      <div class="mc-row2">${kind?`<button class="mc-btn gold" data-a="premio">🏆 Apuntar ${kind==="bingo"?"BINGO":"LÍNEA"} a un jugador</button>`:""}<button class="mc-btn" data-a="otra">📷 Otro cartón</button><button class="mc-btn" data-a="x">Cerrar</button></div></div>`;
    document.body.appendChild(ov);
    ov.onclick=e=>{ const b=e.target.closest("button"); if(!b) return; const a=b.dataset.a; cerrar(); if(a==="otra") escanear(); else if(a==="premio") premiar(kind); };
  }

  window.Marcador={_leer:leer,premiar,abrir:abrirTabla,podio,escanear,tabla,datos:()=>D};
  document.addEventListener("DOMContentLoaded",()=>{ const b=$("btnMarcador"); if(b) b.onclick=abrirTabla; const c=$("btnCamCheck"); if(c) c.onclick=escanear; });
  if(document.readyState!=="loading"){ const b=$("btnMarcador"); if(b) b.onclick=abrirTabla; const c=$("btnCamCheck"); if(c) c.onclick=escanear; }
})();
