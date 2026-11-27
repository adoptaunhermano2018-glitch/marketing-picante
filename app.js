const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const load=async f=>{const r=await fetch("content/"+f);if(!r.ok)throw new Error(f);return r.json()};
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const app=$("#app");
const pick=a=>a[Math.floor(Math.random()*a.length)];

const views={
async inicio(){
  app.innerHTML=`<h1>Vende con criterio, no con humo.</h1>
  <p class="lead">Herramientas y casos de marketing para emprendedores, freelancers y community managers. Opiniones directas, cada una con su porqué.</p>
  <p><a class="btn" href="#/herramientas">Diagnostica tu negocio</a> <a class="btn alt" href="#/plan">Empieza el plan de 14 días</a></p>
  <h2 style="margin-top:3rem">¿Qué problema traes hoy?</h2>
  <div class="grid">
   <a class="card" href="#/herramientas"><h3>No sé por qué no vendo</h3><p>Revisa tu bio y tu embudo en 2 minutos.</p></a>
   <a class="card" href="#/plan"><h3>No sé qué publicar</h3><p>Plan de 14 días con formato y tema para cada día.</p></a>
   <a class="card" href="#/biblioteca"><h3>Quiero criterio</h3><p>Casos de marcas, errores comunes y debates.</p></a>
   <a class="card" href="#/metricas"><h3>No sé si funciona</h3><p>Calcula las métricas que sí importan.</p></a>
  </div>`;
},
async biblioteca(){
  const data=await load("biblioteca.json");
  const pilares=["Todos",...new Set(data.map(d=>d.pilar))];
  const votos=store.get("votos",{});
  const draw=f=>{
    const lista=data.filter(d=>f==="Todos"||d.pilar===f);
    $("#lista").innerHTML=lista.map(d=>`<article class="card"><span class="tag">${esc(d.pilar)}</span>
      <h3>${esc(d.titulo)}</h3><p>${esc(d.resumen)}</p>
      ${d.evidencia?`<p><b>Evidencia:</b> ${esc(d.evidencia)}</p>`:""}
      ${d.accion?`<p><b>Qué hacer ahora:</b> ${esc(d.accion)}</p>`:""}
      ${d.opciones?d.opciones.map((o,i)=>`<button class="btn alt vote" data-d="${esc(d.id)}" data-o="${i}">${esc(o)}${votos[d.id]!==undefined?(votos[d.id]===i?" ✔ tu voto":""):""}</button>`).join(""):""}
    </article>`).join("");
  };
  app.innerHTML=`<h1>Biblioteca</h1><div class="chips" id="chips">${pilares.map((p,i)=>`<button class="chip" aria-pressed="${i==0}">${esc(p)}</button>`).join("")}</div><div class="grid" id="lista"></div>`;
  draw("Todos");
  $("#chips").onclick=e=>{const b=e.target.closest("button");if(!b)return;
    document.querySelectorAll(".chip").forEach(c=>c.setAttribute("aria-pressed",c===b));draw(b.textContent)};
  $("#lista").onclick=e=>{const b=e.target.closest(".vote");if(!b)return;
    votos[b.dataset.d]=+b.dataset.o;store.set("votos",votos);
    draw(document.querySelector('.chip[aria-pressed="true"]').textContent)};
},
async herramientas(){
  const [t,g]=await Promise.all([load("herramientas.json"),load("ganchos.json")]);
  app.innerHTML=`<h1>Herramientas</h1>`+t.map(h=>`<section class="card" style="margin-bottom:1.5rem" data-id="${esc(h.id)}">
    <h2>${esc(h.nombre)}</h2><p>${esc(h.intro)}</p>
    ${h.items.map((it,i)=>`<label class="check"><input type="checkbox" data-i="${i}"><span>${esc(it.t)}</span></label>`).join("")}
    <div class="result" aria-live="polite"></div></section>`).join("")+
  `<section class="card"><h2>Generador de ganchos</h2><p>Plantillas con huecos: no es IA, pero te da un punto de partida para los primeros 2 segundos.</p>
   <label for="tema">Tu tema (ej. embudos, bio de Instagram)</label><input id="tema" type="text" maxlength="60" value="embudos de venta">
   <p><button class="btn" id="gen">Generar gancho</button></p><div class="result" id="gancho" aria-live="polite">Pulsa el botón.</div></section>`;
  const saved=store.get("diag",{});
  document.querySelectorAll("section[data-id]").forEach(sec=>{
    const h=t.find(x=>x.id===sec.dataset.id),boxes=[...sec.querySelectorAll("input")];
    const calc=()=>{
      const s=boxes.reduce((a,b,i)=>a+(b.checked?h.items[i].peso:0),0),max=h.items.reduce((a,i)=>a+i.peso,0);
      const pct=Math.round(s/max*100),r=[...h.resultados].reverse().find(r=>pct>=r.min);
      sec.querySelector(".result").innerHTML=`<b>${pct}% · ${esc(r.titulo)}</b><p>${esc(r.texto)}</p>`;
      saved[h.id]=boxes.map(b=>b.checked);store.set("diag",saved)};
    boxes.forEach((b,i)=>{b.checked=!!(saved[h.id]||[])[i];b.onchange=calc});calc();
  });
  $("#gen").onclick=()=>{const tema=$("#tema").value.trim()||"tu negocio";
    $("#gancho").textContent=pick(g.plantillas).replaceAll("{tema}",tema).replaceAll("{numero}",pick(g.numeros))};
},
async plan(){
  const plan=await load("plan.json"),hechos=store.get("plan",[]);
  const draw=()=>{
    const n=hechos.length;
    app.innerHTML=`<h1>Plan de 14 días</h1><p class="lead">Marca cada día cuando publiques. Tu avance se guarda en este navegador.</p>
    <p><b>${n} de ${plan.length} días</b></p><div class="bar"><i style="width:${n/plan.length*100}%"></i></div>
    ${plan.map(d=>`<label class="check ${hechos.includes(d.dia)?"done":""}"><input type="checkbox" data-d="${d.dia}" ${hechos.includes(d.dia)?"checked":""}>
      <span><b>Día ${d.dia} · ${esc(d.formato)}</b><br>${esc(d.tema)}${d.guion?`<br><small>${esc(d.guion)}</small>`:""}</span></label>`).join("")}
    <p><button class="btn alt" id="reset">Reiniciar plan</button></p>`;
    app.querySelectorAll("input").forEach(i=>i.onchange=()=>{const d=+i.dataset.d;
      hechos.includes(d)?hechos.splice(hechos.indexOf(d),1):hechos.push(d);store.set("plan",hechos);draw()});
    $("#reset").onclick=()=>{hechos.length=0;store.set("plan",[]);draw()};
  };draw();
},
async metricas(){
  app.innerHTML=`<h1>Medidor de métricas</h1><p class="lead">Los comentarios y guardados pesan más que los “me gusta”. Mete los datos de una publicación.</p>
  <div class="card"><div class="row">
   ${[["alcance","Alcance total"],["noseg","Alcance a no seguidores"],["guard","Guardados"],["coment","Comentarios"],["clics","Clics o mensajes a tu servicio"]].map(([k,l])=>`<div><label for="${k}">${l}</label><input id="${k}" type="number" min="0" inputmode="numeric"></div>`).join("")}
  </div><div class="result" id="res" aria-live="polite">Escribe tu alcance para ver los resultados.</div></div>`;
  const calc=()=>{const v=k=>+$("#"+k).value||0,a=v("alcance");if(!a)return;
    const p=x=>(x/a*100).toFixed(1)+"%";
    $("#res").innerHTML=`<p><b>${p(v("noseg"))}</b> del alcance fue gente nueva (atraes audiencia).</p><p><b>${p(v("guard"))}</b> guardó la publicación (utilidad).</p><p><b>${p(v("coment"))}</b> comentó (conversación).</p><p><b>${p(v("clics"))}</b> dio clic o escribió (conversión real).</p>`};
  app.querySelectorAll("input").forEach(i=>i.oninput=calc);
},
async contacto(){
  app.innerHTML=`<h1>Contacto</h1><p class="lead">Cuéntame tu caso y qué te gustaría resolver.</p>
  <form class="card" name="contacto" method="POST" data-netlify="true" netlify-honeypot="bot" action="#/gracias">
   <input type="hidden" name="form-name" value="contacto"><p hidden><label>No llenar <input name="bot"></label></p>
   <p><label for="n">Nombre</label><input id="n" name="nombre" type="text" required></p>
   <p><label for="e">Correo</label><input id="e" name="correo" type="text" inputmode="email" required></p>
   <p><label for="m">¿Qué te cuesta más al vender?</label><textarea id="m" name="mensaje" rows="4" required></textarea></p>
   <button class="btn" type="submit">Enviar mensaje</button></form>`;
  $("form").onsubmit=async e=>{e.preventDefault();const f=e.target;
    try{await fetch("/",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams(new FormData(f)).toString()});
      f.innerHTML="<h2>Mensaje enviado</h2><p>Te respondo pronto.</p>"}catch{f.insertAdjacentHTML("beforeend","<p>No se pudo enviar. Intenta de nuevo.</p>")}};
}};

async function route(){
  const name=(location.hash.replace(/^#\/?/,"")||"inicio");
  document.querySelectorAll("nav a").forEach(a=>a.getAttribute("href")==="#/"+name?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
  try{await (views[name]||views.inicio)()}catch(e){app.innerHTML="<h1>Algo falló</h1><p>No se pudo cargar el contenido. Recarga la página.</p>"}
  window.scrollTo(0,0);
}
addEventListener("hashchange",route);route();
