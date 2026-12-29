"use strict";
const Lookbook = (() => {
  let session;
  const number = n => String(n).padStart(2,"0");
  const shell = home => `<section class="lb" data-lb ${home?"hidden":""} aria-label="Lookbook">
    <div class="lb-head"><div><small>RONDEAU &nbsp; / &nbsp; JOURNAL PHOTO</small>
    <${home?"h2":"h1"}>Lookbook</${home?"h2":"h1"}></div>
    ${home?'<a href="#lookbook">Voir la série ↗</a>':'<a href="#catalogue">Catalogue ↗</a>'}</div>
    <div class="lb-grid"><p role="status">Chargement…</p></div></section>`;
  function mount(home){
    session?.abort();
    const node = document.querySelector("[data-lb]");
    if (!node) return;
    session = new AbortController();
    const {signal} = session;
    const grid = node.querySelector(".lb-grid");
    const dialog = document.createElement("dialog");
    dialog.className = "lb-card";
    dialog.setAttribute("aria-label","Article du look");
    node.append(dialog);
    dialog.onclick = e => { if(e.target===dialog || e.target.closest("[data-lb-close]")) dialog.close(); };
    let snapshot, observer, reveal, frame, busy=false;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const layers=new Set();
    function scroll(){
      if(frame) return;
      frame=requestAnimationFrame(()=>{
        frame=0;
        for(const el of layers){
          const rect=el.getBoundingClientRect();
          const y=motion.matches?0:Math.min(1,Math.max(-1,(rect.top+rect.height/2-innerHeight/2)/innerHeight))*18;
          el.style.setProperty("--lb-y",y+"px");
        }
      });
    }
    window.addEventListener("scroll",scroll,{signal,passive:true});
    motion.addEventListener?.("change",scroll,{signal});
    function show(a){
      dialog.innerHTML=`<div><button data-lb-close aria-label="Fermer">×</button>
       ${picture(a)}<div class="lb-info"><small>RONDEAU / COLLECTION</small>
       <h3>${escapeText(a.nom)}</h3><b>${showPrice(a)}</b>
       <p>${a.colors.filter(c=>c.tailles.length).map(c=>`<span><i style="background:${c.hex}"></i>${escapeText(c.couleur)}</span>`).join("")||"Épuisé"}</p>
       <a href="${productHash(a)}">Découvrir ↗</a>
       ${Immersion.config(a.id).enabled?`<a href="${productHash(a)}&vue=3d">Vue 3D ↗</a>`:""}</div></div>`;
      dialog.showModal();
    }
    async function update(){
      if(busy||signal.aborted||document.hidden) return;
      busy=true;
      try{
        const {data,error}=await db.rpc("rn_looks",{editing:false});
        if(signal.aborted) return;
        if(error) throw error;
        const all=(data||[]).filter(r=>r.points.length && r.points.every(p=>item(p.pid)));
        const entries=home?all.slice(0,2):all;
        const next=JSON.stringify(entries);
        if(next===snapshot) return;
        snapshot=next;
        dialog.close(); observer?.disconnect(); reveal?.disconnect(); layers.clear();
        node.hidden=home&&!entries.length;
        if(!entries.length){
          grid.innerHTML='<p>La prochaine série se prépare. <a href="#catalogue">Explorer la boutique ↗</a></p>';
          return;
        }
        grid.replaceChildren();
        const lazy = async el=>{
          try{
            const r=entries[Number(el.dataset.index)];
            const b=await rpc("rn_look_photo",{ref:r.id,version:r.rev,editing:false});
            if(!b||!el.isConnected)throw Error();
            const image=el.querySelector("img");
            image.src="data:image/webp;base64,"+b;
            await image.decode();
            el.classList.add("lb-ready");
          }catch{
            if(el.isConnected) el.querySelector(".lb-frame").replaceChildren("Photographie indisponible");
          }
        };
        if(window.IntersectionObserver){
          observer=new IntersectionObserver(list=>list.forEach(e=>{
            if(e.isIntersecting){observer.unobserve(e.target);lazy(e.target);}
          }),{rootMargin:"450px"});
          reveal=new IntersectionObserver(list=>{
            for(const e of list){
              if(e.isIntersecting){e.target.classList.add("lb-in");layers.add(e.target);}
              else layers.delete(e.target);
            }
            scroll();
          });
        }
        entries.forEach((r,i)=>{
          const el=document.createElement("article");
          el.dataset.index=i;
          if(r.w>r.h)el.className="lb-wide";
          el.innerHTML=`<div class="lb-frame" style="aspect-ratio:${r.w}/${r.h}">
            <img width="${r.w}" height="${r.h}" alt="${escapeText(r.title)}">
            </div><div class="lb-caption"><small>${number(i+1)} / ${number(all.length)}</small>
            <div><h3>${escapeText(r.title)}</h3><p>${escapeText(r.description)}</p></div></div>`;
          r.points.forEach((p,j)=>{
            const a=item(p.pid),pin=document.createElement("button");
            pin.type="button";pin.className="lb-pin";pin.style.left=p.x+"%";pin.style.top=p.y+"%";
            pin.setAttribute("aria-label","Découvrir "+a.nom);pin.textContent="+";
            pin.onclick=()=>show(a);
            el.firstChild.append(pin);
          });
          grid.append(el);
          if(observer){observer.observe(el);reveal.observe(el);}
          else {el.classList.add("lb-in");lazy(el);}
        });
      }catch{
        if(!snapshot)grid.innerHTML='<p>Lookbook indisponible. <a href="#catalogue">Retour au catalogue ↗</a></p>';
      }finally{busy=false;}
    }
    const timer=setInterval(update,60000);
    document.addEventListener("visibilitychange",update,{signal});
    signal.addEventListener("abort",()=>{
      clearInterval(timer);observer?.disconnect();reveal?.disconnect();cancelAnimationFrame(frame);dialog.close();
    });
    update();
  }
  return {shell,mount};
})();
