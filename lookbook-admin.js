"use strict";
const Editorial = (() => {
  const shell=()=>heading("Lookbook","Séries photo et articles associés",
    '<a class="btn" href="#documents?guide=lookbook">Guide</a>')+'<section class="lb-admin" aria-label="Édition du Lookbook">Chargement…</section>';
  async function photo(file){
    if(!/^image\/(webp|jpeg|png)$/.test(file.type)||file.size>20000000)throw Error("Choisissez une image JPG, PNG ou WebP de 20 Mo maximum.");
    const bitmap=await createImageBitmap(file);
    try{
      const c=document.createElement("canvas");
      for(const size of [1920,1600,1280,1024]){
        const ratio=Math.min(1,size/Math.max(bitmap.width,bitmap.height));
        c.width=Math.max(1,Math.round(bitmap.width*ratio));
        c.height=Math.max(1,Math.round(bitmap.height*ratio));
        c.getContext("2d").drawImage(bitmap,0,0,c.width,c.height);
        const src=c.toDataURL("image/webp",.88);
        if(src.startsWith("data:image/webp;")&&src.length<1260000)return {w:c.width,h:c.height,photo:src.split(",")[1]};
      }
      throw Error("Image trop lourde ou format WebP indisponible.");
    }finally{bitmap.close();}
  }
  async function mount(){
    const root=view.querySelector(".lb-admin");
    const q=s=>root.querySelector(s);
    const find=id=>items.find(p=>p.id===id);
    const name=p=>find(p.pid)?.name||"Article à remplacer";
    async function call(fn,args){
      const {data,error}=await db.rpc(fn,args);
      if(!root.isConnected)throw Error("Éditeur fermé.");
      if(error)throw Error(error.code==="PGRST202"?"Option Lookbook absente. Consultez INSTALLATION.txt.":error.message);
      return data;
    }
    const fail=e=>{if(root.isConnected)toast(e.message,true)};
    let list;
    try{list=await call("rn_looks",{editing:true});if(!Array.isArray(list))throw Error("Option Lookbook indisponible.");}
    catch(e){root.textContent=e.message;return;}
    root.innerHTML=`<div class="lb-list"><button class="primary" data-new>＋ Nouvelle photo</button>
    ${list.map((r,i)=>`<button data-entry="${i}"><small>${r.position} · ${r.visible?"En ligne":r.published?"Masquée par le catalogue":"Brouillon"}</small><strong>${esc(r.title)}</strong></button>`).join("")}</div>
    <div class="lb-work"></div>`;
    const work=q(".lb-work");
    let changed=false, saving=false;
    async function edit(i){
      if(saving||(changed&&!confirm("Quitter cette photo sans enregistrer les changements ?")))return;
      changed=false;
      root.querySelectorAll(".lb-list button").forEach(b=>b.setAttribute("aria-pressed",String(i===undefined?b.hasAttribute("data-new"):Number(b.dataset.entry)===i)));
      const r=list[i]?structuredClone(list[i]):{title:"",description:"",points:[],position:Math.min(9999,(list.at(-1)?.position||0)+10),published:false};
      work.innerHTML=`<form>
      <div class="lb-edit">
      <div><div class="lb-frame lb-board"><img hidden draggable="false" alt="Photo du Lookbook"><span>${r.id?"Chargement…":"Importez votre photographie"}</span></div>
      <p class="lb-hint">Sélectionnez un article, puis touchez son emplacement sur la photo. Déplacez le point au doigt, à la souris ou avec les flèches.</p></div>
      <div class="lb-fields">
      <label>Photographie<input type="file" accept="image/png,image/webp,image/jpeg"></label>
      <label>Titre<input maxlength="90" required name="titre" value="${esc(r.title)}"></label>
      <label>Description<textarea name="description" rows="3" maxlength="500">${esc(r.description)}</textarea></label>
      <label>Ordre · du plus petit au plus grand<input type="number" name="rang" min="0" max="9999" required value="${r.position}"></label>
      <label>Article à placer<select data-product><option value="">Choisir un article…</option>${items.map(p=>opt(p.id,p.name+(p.active?"":" · brouillon"))).join("")}</select></label>
      <button type="button" data-add>Ajouter au centre</button><div class="lb-points"></div>
      <label class="check"><input type="checkbox" name="live" ${r.published?"checked":""}>Publier dans la boutique</label>
      </div></div>
      <div class="lb-actions"><button type="button" data-preview>Prévisualiser</button>
      <button class="primary" type="submit">Enregistrer</button>${r.id?'<button type="button" data-delete>Supprimer</button>':""}</div></form>
      <dialog class="lb-preview" aria-label="Prévisualisation du Lookbook"></dialog>`;
      const form=q("form"), fields=form.elements, board=q(".lb-board"), img=q(".lb-board img"), pick=q("[data-product]"), dialog=q("dialog");
      let loading=false, seq=0;
      form.oninput=()=>{changed=true;};
      function setImage(src){
        img.src="data:image/webp;base64,"+src;img.hidden=false;
        board.querySelector("span").hidden=true;
        board.style.aspectRatio=r.w+"/"+r.h;
        board.style.maxWidth=Math.round(700*r.w/r.h)+"px";
        pins();
      }
      const limit=n=>Math.max(0,Math.min(100,Math.round(n*100)/100));
      function pins(){
        board.querySelectorAll("button").forEach(b=>b.remove());
        const rows=q(".lb-points");rows.replaceChildren();
        r.points.forEach((p,j)=>{
          const b=document.createElement("button");
          b.type="button";b.className="lb-pin";b.textContent=j+1;b.title=name(p);
          b.setAttribute("aria-label","Déplacer "+name(p));
          const place=()=>{b.style.left=p.x+"%";b.style.top=p.y+"%";};
          place();board.append(b);
          b.onpointerdown=e=>{if(e.isPrimary)b.setPointerCapture(e.pointerId);};
          b.onpointermove=e=>{
            if(!b.hasPointerCapture(e.pointerId))return;
            const rect=board.getBoundingClientRect();
            p.x=limit((e.clientX-rect.left)*100/rect.width);
            p.y=limit((e.clientY-rect.top)*100/rect.height);
            changed=true;place();
          };
          b.onkeydown=e=>{
            const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
            if(delta){e.preventDefault();p.x=limit(p.x+delta[0]);p.y=limit(p.y+delta[1]);changed=true;place();}
          };
          const row=document.createElement("div");
          row.innerHTML=`<span>${j+1}. ${esc(name(p))}</span><button type="button">Retirer</button>`;
          row.lastChild.onclick=()=>{r.points.splice(j,1);changed=true;pins();};
          rows.append(row);
        });
      }
      function add(x,y){
        if(!pick.value||img.hidden||loading)return toast("Importez une photo puis choisissez un article.",true);
        if(r.points.length>=12)return toast("12 points maximum.",true);
        r.points.push({pid:pick.value,x:limit(x),y:limit(y)});
        changed=true;pick.value="";pins();
      }
      board.onclick=e=>{
        if(e.target.closest("button"))return;
        const rect=board.getBoundingClientRect();
        add(100*(e.clientX-rect.left)/rect.width,100*(e.clientY-rect.top)/rect.height);
      };
      q("[data-add]").onclick=()=>add(50,50);
      q("input[type=file]").onchange=async e=>{
        const file=e.target.files[0];if(!file)return;
        const token=++seq;loading=true;
        try{
          const info=await photo(file);
          if(form.isConnected&&token===seq){Object.assign(r,info);setImage(r.photo);changed=true;}
        }catch(err){fail(err);}finally{if(token===seq)loading=false;e.target.value="";}
      };
      q("[data-preview]").onclick=()=>{
        if(img.hidden||loading)return toast("Attendez la photographie.",true);
        dialog.innerHTML=`<button type="button">Fermer</button><div class="lb-frame"><img alt="Aperçu"></div>
        <h2>${esc(fields.titre.value)}</h2><p>${esc(fields.description.value)}</p><strong aria-live="polite"></strong>`;
        dialog.querySelector("img").src=img.src;
        dialog.firstChild.onclick=()=>dialog.close();
        r.points.forEach(p=>{
          const b=document.createElement("button");b.className="lb-pin";b.textContent="+";b.title=name(p);
          b.style.left=p.x+"%";b.style.top=p.y+"%";
          b.onclick=()=>{dialog.lastChild.textContent=name(p);};
          dialog.querySelector(".lb-frame").append(b);
        });
        dialog.showModal();
      };
      async function save(remove){
        if(saving||loading)return toast("Veuillez patienter.",true);
        if(!remove){
          r.title=fields.titre.value.trim();r.description=fields.description.value;
          r.position=fields.rang.valueAsNumber;r.published=fields.live.checked;
          if(!r.title||img.hidden)return toast("Ajoutez une photo et un titre.",true);
          if(r.published&&!r.points.length)return toast("Placez un point avant publication.",true);
          if(r.points.some(p=>!find(p.pid)))return toast("Retirez les articles manquants.",true);
        }
        saving=true;form.inert=true;
        try{
          await call("rn_look_save",{payload:remove?{id:r.id,rev:r.rev}:r,remove});
          changed=false;toast(remove?"Photo supprimée.":r.published?"Photo publiée.":"Brouillon enregistré.");
          root.textContent="Actualisation…";await mount();
        }catch(e){fail(e);}finally{saving=false;form.inert=false;}
      }
      form.onsubmit=e=>{e.preventDefault();save(false);};
      if(r.id){
        q("[data-delete]").onclick=()=>{if(confirm("Supprimer définitivement cette photo du Lookbook ? Les produits restent inchangés."))save(true);};
        try{
          const src=await call("rn_look_photo",{ref:r.id,version:r.rev,editing:true});
          if(!form.isConnected||seq)return;
          if(!src)throw Error("Photo modifiée. Actualisez la page.");
          setImage(src);
        }catch(e){if(form.isConnected)fail(e);}
      }
    }
    q("[data-new]").onclick=()=>edit();
    root.querySelectorAll("[data-entry]").forEach(b=>b.onclick=()=>edit(Number(b.dataset.entry)));
    edit(list.length?0:undefined);
  }
  return {shell,mount};
})();
