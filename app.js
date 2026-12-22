const DATA_URL="./data.json";
const $=id=>document.getElementById(id);
const official="https://isgh.org.br/ps/processos-seletivos/category/2030-varios-cargos-2025i10";
function showTab(tab){document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));$("overview").hidden=tab!=="overview";$("queue").hidden=tab!=="queue";}
document.querySelectorAll("nav button").forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.tab)));
$("method-toggle").addEventListener("click",()=>{$("method-body").hidden=!$("method-body").hidden;});
function render(data){
 if(!data)return;
 if(Number.isFinite(data.ahead))$("ahead").textContent=data.ahead;
 if(data.lastPosition)$("last-position").innerHTML=String(data.lastPosition)+'<span>º</span>';
 if(data.lastName)$("last-name").textContent=data.lastName;
 if(data.updatedAt)$("updated").textContent="Atualizado em "+new Date(data.updatedAt).toLocaleString("pt-BR");
 if(Array.isArray(data.publications)){
  $("publications-list").innerHTML=data.publications.slice(0,8).map((p,i)=>'<a class="publication" href="'+(p.url||official)+'" target="_blank" rel="noopener"><span class="file-icon">▤</span><div><h3>Convocação '+p.number+(i===0?'<span class="badge">MAIS RECENTE</span>':'')+'</h3><p>'+escapeHtml(p.name||"Publicação oficial")+' <span>·</span> '+escapeHtml(String(p.position||""))+'º</p></div><div class="date">'+escapeHtml(p.date||"")+' ↗</div></a>').join("");
 }
 if(Array.isArray(data.people))$("queue-list").innerHTML=data.people.map((p,i)=>'<div class="person"><div><span class="person-num">'+(i+1)+'</span><strong>'+escapeHtml(p.name)+'</strong></div><span>'+(p.position||"")+'º</span></div>').join("")||"Nenhum registro disponível.";
 if(Number.isFinite(data.ahead))$("queue-count").textContent=data.ahead;
 if(data.status==="ok"){$("status").textContent="Monitor sincronizado com as publicações oficiais do ISGH."; $("status").className="warning";} 
}
function escapeHtml(v){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function loadData(){try{const r=await fetch(DATA_URL+"?t="+Date.now(),{cache:"no-store"});if(!r.ok)throw Error("data indisponível");render(await r.json());}catch(e){$("status").textContent="Dados de referência. A sincronização automática ainda não foi instalada.";}}
loadData();
if("serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{});
const button=$("push-button");
button.addEventListener("click",async()=>{
 if(!("Notification" in window)){ $("push-message").textContent="Este navegador não oferece suporte a notificações.";return;}
 try{
  const permission=await Notification.requestPermission();
  if(permission==="granted"){button.textContent="✓ Avisos ativados";button.classList.add("push-enabled");button.disabled=true;$("push-message").textContent="Avisos ativados neste dispositivo.";}
  else $("push-message").textContent="Permissão não concedida. Altere nas configurações do navegador.";
 }catch(e){$("push-message").textContent="Não foi possível ativar os avisos neste navegador.";}
});
