/* ¿Quién está hoy? — grupos (Familia / Viaje), qué voces entran y alta de invitados nuevos (foto + grabación → voz clonada).
   Las voces de la familia salen de datos.js; los invitados, de invitados/lista.js (lo escribe el servidor local). */
"use strict";
const FAMILIA_V=[["ma","Mariló"],["to","Tomy"],["di","Diana"],["ad","Andrés"],["pe","Abuelo Pepe"],["be","Bea"],["da","David"],["ol","Oli"],["bt","Berta"],["bn","Benicio"]];
let INVX=(window.INVITADOS_X||[]).slice();
const Grupos={
  act(){ return store.get("grupoAct","familia"); },
  todos(){ const g=store.get("grupos",{}); return {familia:Object.assign({n:"Familia",ic:"🏠",v:{}},g.familia),viaje:Object.assign({n:"Viaje",ic:"✈️",v:{}},g.viaje)}; },
  guarda(k,x){ const g=Grupos.todos(); Object.assign(g[k],x); store.set("grupos",g); },
  on(q,k){ k=k||Grupos.act(); const v=Grupos.todos()[k].v[q]; return v!==undefined?v:(q[0]==="x"&&q.length>1?k==="viaje":true); }   // por defecto: la familia siempre, los invitados solo en «Viaje»
};
const vOn=q=>q==="ar"||q==="an"||q==="jp"||Grupos.on(q);
const invX=()=>(S.invOn?INVX:[]).filter(x=>vOn(x.id));                       // invitados que juegan hoy
const invXgen=()=>invX().flatMap(x=>[...(x.gen||[]).map((t,i)=>({q:x.id,k:"g"+i,t})),...invXreales([x])]);
const invXreales=L=>(L||invX()).flatMap(x=>(x.reales||[]).map(r=>({q:x.id,k:r.k,t:r.t})));
const invXcanta=n=>invX().filter(x=>x.num).map(x=>({a:x.id,k:"c"+n,t:cantaInvitado(x,n)}));
function carasFuera(){   // fotos que hoy no deben salir: invitados que no están y personas de la familia desmarcadas
  const f=new Set(); INVX.forEach(x=>{ if(x.cara&&!vOn(x.id)) f.add(x.cara); });
  const nom=store.get("carasNom",{}), off=FAMILIA_V.filter(([q])=>!vOn(q)).map(([q])=>HABLA_CANON[q]);
  if(off.length) for(const u in nom) if(nom[u]&&off.includes(slugAudio(nom[u]).replace("@",""))) f.add(u);
  return f; }
function invRegistra(){ INVX.forEach(x=>{ HABLA[x.id]={n:x.n,k:[slugN(x.n)],cara:x.cara}; NOM_VOZ[x.id]=x.n;
  if(x.cara&&!(window.CARAS_ALL||[]).some(c=>c.u===x.cara)) (window.CARAS_ALL=window.CARAS_ALL||[]).push({u:x.cara,g:9000,nueva:1});
  if(x.cara){ const nom=store.get("carasNom",{}); if(nom[x.cara]===undefined){ nom[x.cara]=x.n; store.set("carasNom",nom); } } }); }
function rosterCambia(){ marBolsa=[]; nuestrosBolsa=[]; invBolsa=[]; syncCaras(); pintaRoster(); }
function cambiaGrupo(k){ const a=Grupos.act(); if(a===k) return; Grupos.guarda(a,{players:S.players,carasSel:store.get("carasSel",null)});
  store.set("grupoAct",k); const g=Grupos.todos()[k];
  if(g.players!==undefined){ S.players=g.players; store.set("players",S.players); $("players").value=S.players; }
  if(g.carasSel!==undefined) store.set("carasSel",g.carasSel); rosterCambia(); }
function caraDe(q){ const h=HABLA[q]; const c=h&&(h.cara?{u:h.cara}:hablaCara(q)); return c?c.u:""; }
function pintaRoster(){
  const box=$("rosterBox"); if(!box) return; const k=Grupos.act(), g=Grupos.todos(); box.textContent="";
  const tabs=document.createElement("div"); tabs.className="ros-tabs";
  Object.entries(g).forEach(([id,x])=>{ const b=document.createElement("button"); b.className="sec"+(id===k?" act":""); b.textContent=x.ic+" "+x.n; b.setAttribute("aria-pressed",id===k); b.onclick=()=>cambiaGrupo(id); tabs.appendChild(b); });
  const w=document.createElement("div"); w.className="ros";
  [...FAMILIA_V,...INVX.map(x=>[x.id,x.n])].forEach(([q,n])=>{ const on=Grupos.on(q), b=document.createElement("button"); b.type="button"; b.className="ros-p"+(on?" on":""); b.setAttribute("aria-pressed",on); b.title=on?"Hoy juega: toca para quitar":"Hoy no está: toca para añadir";
    const u=caraDe(q), im=document.createElement(u?"img":"i"); if(u){ im.src=u; im.alt=""; } else im.textContent=n[0]; const s=document.createElement("span"); s.textContent=n; b.append(im,s);
    b.onclick=()=>{ const v=Object.assign({},Grupos.todos()[k].v); v[q]=!on; Grupos.guarda(k,{v}); rosterCambia(); }; w.appendChild(b); });
  const mas=document.createElement("button"); mas.type="button"; mas.className="ros-p mas"; mas.innerHTML="<i>+</i><span>Añadir invitado</span>"; mas.onclick=()=>abreInvitado(); w.appendChild(mas);
  box.append(tabs,w);
  if(INVX.length){ const d=document.createElement("div"); d.className="row"; INVX.forEach(x=>{ const b=document.createElement("button"); b.className="sec"; b.textContent="✏️ "+x.n; b.onclick=()=>abreInvitado(x); d.appendChild(b); }); box.appendChild(d); }
}
const LEER="Hola, soy yo, y estoy grabando esto para el bingo. A ver, os cuento: me encanta jugar con vosotros, pero me gusta todavía más ganar. "+
  "Si sale el veintidós, me levanto. Si sale el noventa, me vuelvo a sentar. ¿Quién tiene el quince? ¡Yo no, desde luego! "+
  "El otro día fuimos a cenar todos juntos y nos reímos muchísimo, sobre todo cuando se cayó la jarra y nadie supo quién había sido. "+
  "Venga, sacad las bolas de una vez, que esta noche hay premio, hay turrón, y no pienso irme a dormir sin cantar bingo.";
const b64=f=>new Promise((ok,ko)=>{ const r=new FileReader(); r.onload=()=>ok(String(r.result).split(",")[1]); r.onerror=ko; r.readAsDataURL(f); });
function abreInvitado(x){
  const ed=!!x; x=x||{}; const ov=document.createElement("div"); ov.id="invOv"; ov.innerHTML=`<form class="cbx" autocomplete="off"><h2>${ed?"Editar invitado":"Nuevo invitado"}</h2>
   <div class="iv-g"><div class="iv-foto"><div class="iv-prev" id="ivPrev">📷</div><button type="button" class="sec" id="ivFotoB">Elegir foto</button><input type="file" id="ivFoto" accept="image/*" hidden><label class="iv-z">Acercar <input type="range" id="ivZoom" min="1" max="4" step=".05" value="1"></label><span class="note">Arrastra la foto para centrar la cara.</span></div>
   <div class="iv-c"><label>Nombre <input type="text" id="ivNom" maxlength="30" required></label><label><input type="checkbox" id="ivNino"> Es niño o niña</label>
   <label>Le gusta… (opcional; para una frase suya) <input type="text" id="ivGus" maxlength="60" placeholder="cocinar, el fútbol, la montaña"></label></div></div>
   <fieldset><legend>Su voz</legend><p class="note">Entre 45 segundos y 2 minutos hablando con naturalidad, sin ruido ni música y sin nadie más. Puede leer esto:</p><blockquote id="ivLeer"></blockquote>
   <div class="row"><button type="button" class="sec" id="ivRec">🔴 Grabar aquí</button><button type="button" class="sec" id="ivAudB">📂 Elegir audios (WhatsApp…)</button><input type="file" id="ivAud" accept="audio/*,video/*,.opus,.ogg,.m4a" multiple hidden></div><div id="ivAudL" class="note"></div>
   <label><input type="checkbox" id="ivNum" checked> Que también cante números en la Mezcla</label>
   <div class="row"><button type="button" class="sec" id="ivCorB">🎧 Añadir audios graciosos tal cual (máx. 15 s)</button><input type="file" id="ivCor" accept="audio/*,video/*,.opus,.ogg,.m4a" multiple hidden></div><div id="ivCorL" class="note"></div>
   <label class="iv-perm"><input type="checkbox" id="ivPerm"> Tengo permiso de esta persona para clonar y usar su voz (si es menor, de su madre o su padre).</label></fieldset>
   <div id="ivMsg" class="note" role="status"></div><progress id="ivPro" max="1" value="0" hidden></progress>
   <div class="rowb"><button type="submit" id="ivOk">${ed?"Guardar cambios":"Crear invitado"}</button><button type="button" class="sec" id="ivNo">Cerrar</button>${ed?'<button type="button" class="sec" id="ivDel">🗑 Borrar persona y voz</button>':""}</div></form>`;
  document.body.appendChild(ov); const q=id=>ov.querySelector("#"+id), msg=t=>{ q("ivMsg").textContent=t; };
  q("ivLeer").textContent=LEER; q("ivNom").value=x.n||""; q("ivNino").checked=!!x.nino; q("ivGus").value=x.gusto||""; if(ed){ q("ivNom").disabled=true; q("ivNum").checked=x.gen&&x.gen.length?!!x.num:true; } if(x.cara) q("ivPrev").innerHTML=`<img src="${x.cara}" alt="">`;
  // foto: recorte cuadrado
  let im=null, ox=0, oy=0, z=1; const cv=document.createElement("canvas"); cv.width=cv.height=320;
  const pinta=()=>{ if(!im) return; const b=320/Math.min(im.width,im.height)*z, w=im.width*b, h=im.height*b; ox=Math.max(-(w-320)/2,Math.min((w-320)/2,ox)); oy=Math.max(-(h-320)/2,Math.min((h-320)/2,oy)); cv.getContext("2d").drawImage(im,(320-w)/2+ox,(320-h)/2+oy,w,h); };
  q("ivFotoB").onclick=()=>q("ivFoto").click(); q("ivFoto").onchange=async e=>{ const f=e.target.files[0]; if(!f) return; try{ im=await createImageBitmap(f); ox=oy=0; z=1; q("ivZoom").value=1; q("ivPrev").textContent=""; q("ivPrev").appendChild(cv); pinta(); }catch(_){ im=null; msg("No puedo leer esa foto: prueba con un JPG o PNG."); } };
  q("ivZoom").oninput=e=>{ z=+e.target.value; pinta(); }; cv.onpointerdown=e=>{ cv.setPointerCapture(e.pointerId); cv.onpointermove=m=>{ const k=320/cv.clientWidth; ox+=m.movementX*k; oy+=m.movementY*k; pinta(); }; }; cv.onpointerup=cv.onpointercancel=()=>{ cv.onpointermove=null; };
  // voz
  const auds=[], cors=[]; const lista=(L,el)=>{ el.textContent=""; L.forEach((a,i)=>{ const d=document.createElement("div"); d.className="iv-a"; const p=document.createElement("audio"); p.controls=true; p.src=URL.createObjectURL(a.f); d.appendChild(p);
      if(a.t!==undefined){ const t=document.createElement("input"); t.type="text"; t.placeholder="Qué dice"; t.value=a.t; t.oninput=()=>{a.t=t.value}; d.appendChild(t); } const b=document.createElement("button"); b.type="button"; b.className="sec"; b.textContent="Quitar"; b.onclick=()=>{ L.splice(i,1); lista(L,el); }; d.appendChild(b); el.appendChild(d); }); };
  q("ivAudB").onclick=()=>q("ivAud").click(); q("ivAud").onchange=e=>{ for(const f of e.target.files) auds.push({f}); e.target.value=""; lista(auds,q("ivAudL")); };
  q("ivCorB").onclick=()=>q("ivCor").click(); q("ivCor").onchange=e=>{ for(const f of e.target.files) cors.push({f,t:""}); e.target.value=""; lista(cors,q("ivCorL")); };
  let mr=null, tm=null; const para=()=>{ clearInterval(tm); if(mr&&mr.state!=="inactive") mr.stop(); };
  q("ivRec").onclick=async()=>{ if(mr&&mr.state==="recording") return para();
    try{ const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:true}}), tr=[]; mr=new MediaRecorder(st); mr.ondataavailable=e=>tr.push(e.data);
      mr.onstop=()=>{ st.getTracks().forEach(t=>t.stop()); q("ivRec").textContent="🔴 Grabar otra vez"; auds.push({f:new Blob(tr,{type:mr.mimeType})}); lista(auds,q("ivAudL")); };
      mr.start(); let s=0; const t=()=>{ q("ivRec").textContent=`⏹ Parar (${s} s${s<45?", sigue un poco más":" · suficiente"})`; if(s++>=170) para(); }; t(); tm=setInterval(t,1000);
    }catch(_){ msg("No puedo usar el micrófono: dale permiso al navegador o elige un audio grabado con el móvil."); } };
  const cierra=()=>{ para(); ov.remove(); }; q("ivNo").onclick=cierra;
  if(ed) q("ivDel").onclick=async()=>{ if(!confirm(`¿Borrar a ${x.n}? Se borran su foto, sus grabaciones y su voz clonada de ElevenLabs. No se puede deshacer.`)) return;
    try{ const r=await fetch(LOCAL+"/invitado-borrar",{method:"POST",body:JSON.stringify({id:x.id})}); if(!r.ok) throw 0; INVX=INVX.filter(y=>y!==x); delete HABLA[x.id]; window.CARAS_ALL=(window.CARAS_ALL||[]).filter(c=>c.u!==x.cara); quitaJugador(x.n); rosterCambia(); buildAudTest(); cierra(); }catch(_){ msg("No se ha podido borrar. Comprueba que hay internet y que el bingo está abierto con iniciar-bingo.command."); } };
  ov.querySelector("form").onsubmit=async e=>{ e.preventDefault(); para(); if(mr&&mr.state!=="inactive") await new Promise(r=>setTimeout(r,300));
    if((auds.length||cors.length)&&!q("ivPerm").checked) return msg("Marca la casilla del permiso para poder usar su voz.");
    const ok=q("ivOk"); ok.disabled=true; msg("Enviando…");
    try{ const body={nombre:q("ivNom").value,nino:q("ivNino").checked,gusto:q("ivGus").value,numeros:q("ivNum").checked,permiso:q("ivPerm").checked,audios:await Promise.all(auds.map(a=>b64(a.f))),cortos:await Promise.all(cors.map(async a=>({t:a.t,b64:await b64(a.f)})))};
      if(im) body.foto=cv.toDataURL("image/jpeg",.9);
      const r=await fetch(LOCAL+"/invitado",{method:"POST",body:JSON.stringify(body)}); if(!r.ok) throw new Error((await r.json().catch(()=>({}))).error||"");
      const P=q("ivPro"); P.hidden=false; let s; do{ await new Promise(r=>setTimeout(r,900)); s=await (await fetch(LOCAL+"/invitado-estado")).json(); msg(`${s.paso}… ${s.total?s.hechos+"/"+s.total:""}`); P.value=s.total?s.hechos/s.total:.05; }while(s.activo);
      await recargaInvitados(); const y=INVX.find(v=>slugN(v.n)===slugN(body.nombre));
      if(y&&!ed){ const v=Object.assign({},Grupos.todos()[Grupos.act()].v); v[y.id]=true; Grupos.guarda(Grupos.act(),{v}); ponJugador(y.n); }
      rosterCambia(); buildAudTest(); P.hidden=true; ok.disabled=false;
      if(s.errores) return msg("⚠️ "+(s.msg||"Algo ha fallado")+". Lo que sí se hizo está guardado; pulsa otra vez para completar.");
      auds.length=cors.length=0; if(y&&y.gen&&y.gen.length){ msg(`✅ ${y.n} ya está en el bingo. Suena una prueba…`); playSeq([[y.id,"g0"]]); } else msg(`✅ ${body.nombre} ya está en el bingo.`); q("ivNo").textContent="Listo";
    }catch(er){ ok.disabled=false; msg("⚠️ "+(er.message&&!/fetch|JSON/i.test(er.message)?er.message:"No encuentro el servidor local: abre el bingo con «iniciar-bingo.command» y vuelve a intentarlo.")); } };
  q("ivNom").focus();
}
function recargaInvitados(){ return new Promise(ok=>{ const s=document.createElement("script"); s.src=(LOCAL||"")+"/invitados/lista.js?t="+Date.now(); s.onload=s.onerror=()=>{ s.remove(); INVX=(window.INVITADOS_X||[]).slice(); invRegistra(); ok(); }; document.head.appendChild(s); }); }
function ponJugador(n){ const L=playerNames(); if(!L.some(y=>slugN(y)===slugN(n))){ L.push(n); S.players=L.join(", "); store.set("players",S.players); $("players").value=S.players; prepararVoces(true); } }
function quitaJugador(n){ S.players=playerNames().filter(y=>slugN(y)!==slugN(n)).join(", "); store.set("players",S.players); $("players").value=S.players; }
