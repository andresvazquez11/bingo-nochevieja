/* Música de las escenas guardada en ESTE navegador (IndexedDB), para que la web publicada use las canciones reales
   sin subirlas a internet. Se elige una vez la carpeta audio/cine de tu Mac. */
(function(){
  const DB="bingo-musica", ST="cine"; let dbp=null; const urls={};
  const db=()=>dbp||(dbp=new Promise((ok,ko)=>{ const r=indexedDB.open(DB,1); r.onupgradeneeded=()=>r.result.createObjectStore(ST); r.onsuccess=()=>ok(r.result); r.onerror=()=>ko(r.error); }));
  const tx=(m,f)=>db().then(d=>new Promise((ok,ko)=>{ const t=d.transaction(ST,m), s=t.objectStore(ST), q=f(s); t.oncomplete=()=>ok(q&&q.result); t.onerror=()=>ko(t.error); }));
  async function url(id){ if(urls[id]) return urls[id]; try{ const b=await tx("readonly",s=>s.get(id)); if(b){ return urls[id]=URL.createObjectURL(b); } }catch(e){} return null; }
  async function cuantas(){ try{ return (await tx("readonly",s=>s.getAllKeys()))||[]; }catch(e){ return []; } }
  function elegir(){ return new Promise(ok=>{ const i=document.createElement("input"); i.type="file"; i.multiple=true; i.accept="audio/*"; i.setAttribute("webkitdirectory","");
    i.onchange=async()=>{ let n=0; const hechas=[];
      for(const f of i.files){ const p=(f.webkitRelativePath||f.name).split("/"); if(p.length>2) continue;   // solo los de la carpeta, no subcarpetas (_originales_ia)
        if(!/\.(mp3|m4a|wav|ogg)$/i.test(f.name)) continue; const id=f.name.replace(/\.[^.]+$/,"").toLowerCase();
        try{ await tx("readwrite",s=>s.put(f,id)); delete urls[id]; n++; hechas.push(id); }catch(e){} }
      ok({n,ids:hechas}); };
    i.click(); }); }
  async function borrar(){ await tx("readwrite",s=>s.clear()); Object.keys(urls).forEach(k=>delete urls[k]); }
  window.MusicaLocal={url,cuantas,elegir,borrar};
  function ui(){ const b=document.getElementById("btnMusLocal"), t=document.getElementById("musLocalTxt"); if(!b) return;
    const act=async()=>{ const l=await cuantas(); t.textContent=l.length?`🎼 ${l.length} canciones guardadas en este navegador`:"Sin canciones guardadas: suena la música original de la web."; };
    b.onclick=async()=>{ t.textContent="Guardando…"; const r=await elegir(); await act(); if(r&&!r.n) t.textContent="No encontré archivos de audio en esa carpeta. Elige la carpeta audio/cine."; };
    const q=document.getElementById("btnMusLocalBorrar"); if(q) q.onclick=async()=>{ if(confirm("¿Quitar las canciones guardadas en este navegador?")){ await borrar(); act(); } };
    act(); }
  if(document.readyState!=="loading") ui(); else document.addEventListener("DOMContentLoaded",ui);
})();
