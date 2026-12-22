const API_URL="https://fyhborrbpvmrwgvbhiew.supabase.co/functions/v1/convoca-monitor";
const API_KEY="sb_publishable_0sUMWZGCSX2vNOWArnir9g_BJQf1MNv";
const OFFICIAL="https://isgh.org.br/ps/processos-seletivos/category/2030-varios-cargos-2025i10";
const $=id=>document.getElementById(id);
let currentPublicKey=null;
function showTab(tab){document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));$("overview").hidden=tab!=="overview";$("queue").hidden=tab!=="queue";}
document.querySelectorAll("nav button").forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.tab)));
$("method-toggle").addEventListener("click",()=>{$("method-body").hidden=!$("method-body").hidden;});
function escapeHtml(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
let queuePeople=[];
function renderQueue(){
 const term=($("queue-search")?.value||"").trim().toLocaleLowerCase("pt-BR");
 const filtered=queuePeople.filter(p=>String(p.name||"").toLocaleLowerCase("pt-BR").includes(term));
 $("queue-list").innerHTML=filtered.map((p,i)=>'<div class="person"><div><span class="person-num">'+(i+1)+'</span><strong>'+escapeHtml(String(p.name||"Candidato não identificado").toLocaleLowerCase("pt-BR"))+'</strong></div><span>'+escapeHtml(String(p.rank||p.position||"—"))+'º</span></div>').join("")||'<div class="empty">'+(queuePeople.length?"Nenhum candidato encontrado.":"Nenhum candidato restante identificado.")+'</div>';
}
$("queue-search").addEventListener("input",renderQueue);
function render(data){
 if(!data)return;
 $("ahead").textContent=Number.isFinite(data.ahead)?data.ahead:"—";
 $("queue-count").textContent=Number.isFinite(data.ahead)?data.ahead:"—";
 if(data.lastPosition)$("last-position").innerHTML=escapeHtml(data.lastPosition)+'<span>º</span>';
 if(data.lastName)$("last-name").textContent=data.lastName;
 if(data.updatedAt)$("updated").textContent="Atualizado em "+new Date(data.updatedAt).toLocaleString("pt-BR");
 if(Array.isArray(data.publications)){
  $("publications-list").innerHTML=data.publications.slice(0,8).map((p,i)=>'<a class="publication" href="'+escapeHtml(p.url||OFFICIAL)+'" target="_blank" rel="noopener"><span class="file-icon">▤</span><div><h3>Convocação '+escapeHtml(p.number)+(i===0?'<span class="badge">MAIS RECENTE</span>':'')+'</h3><p>'+escapeHtml(p.name||"Publicação oficial")+' <span>·</span> '+escapeHtml(String(p.position||""))+'º</p></div><div class="date">'+escapeHtml(p.date||"Documento oficial")+' ↗</div></a>').join("");
 }
 if(Array.isArray(data.people)){queuePeople=data.people;renderQueue();}
 if(data.warning){
  $("status").textContent=data.warning+(data.updatedAt?" Última consulta: "+new Date(data.updatedAt).toLocaleString("pt-BR")+".":"");
  $("status").className="warning";
 }else{
  $("status").textContent="Monitor sincronizado com as publicações oficiais do ISGH.";
  $("status").className="warning";
 }
}
function snapshotToData(state){
 const snap=state.snapshot||{};
 const calls=Array.isArray(snap.calls)?snap.calls:[];
 const sorted=[...calls].sort((a,b)=>(Number(b.rank)||0)-(Number(a.rank)||0));
 const latest=sorted[0]||{};
 const unique=new Map();
 for(const c of sorted){
  const key=c.url||c.title;
  if(!key||unique.has(key))continue;
  const match=String(c.title||"").match(/convoca[cç][aã]o\s*(\d+)/i);
  unique.set(key,{number:match?match[1]:"",name:c.name||"Publicação oficial",position:c.rank||"",date:c.date==="Ver documento"?"Documento oficial":c.date||"Documento oficial",url:c.url||OFFICIAL});
 }
 const ahead=Array.isArray(snap.remaining)?snap.remaining:[];
 return {ahead:ahead.length,lastPosition:snap.last||latest.rank,lastName:latest.name||"Aguardando identificação",publications:[...unique.values()],people:ahead,updatedAt:snap.checkedAt||state.last_success,warning:snap.warning||state.error||null};
}
async function getState(){
 const response=await fetch(API_URL,{method:"GET",headers:{apikey:API_KEY},cache:"no-store"});
 if(!response.ok)throw new Error("Monitor indisponível ("+response.status+")");
 const state=await response.json();
 currentPublicKey=state.publicKey||null;
 if(state.snapshot){render(snapshotToData(state));return;}
 throw new Error(state.error||"Ainda não há uma consulta confirmada.");
}
async function loadData(){
 try{await getState();}
 catch(error){
  try{const r=await fetch("./data.json?"+Date.now(),{cache:"no-store"});if(r.ok)render(await r.json());}catch{}
  $("status").textContent="Não foi possível consultar o monitor agora. "+error.message+" Exibindo a última referência salva.";
 }
}
function base64ToBytes(value){const padding="=".repeat((4-value.length%4)%4);const base64=(value+padding).replace(/-/g,"+").replace(/_/g,"/");const raw=atob(base64);return Uint8Array.from(raw,c=>c.charCodeAt(0));}
function deviceToken(){
 let token=localStorage.getItem("convoca-isgh-device");
 if(!token){const bytes=crypto.getRandomValues(new Uint8Array(32));token=Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");localStorage.setItem("convoca-isgh-device",token);}
 return token;
}
async function activatePush(){
 const button=$("push-button"),message=$("push-message");
 button.disabled=true;message.textContent="Ativando avisos…";
 try{
  if(!("Notification" in window)||!("serviceWorker" in navigator)||!("PushManager" in window))throw new Error("Este navegador não oferece suporte a notificações push.");
  const permission=await Notification.requestPermission();
  if(permission!=="granted")throw new Error("Permissão não concedida. Autorize as notificações nas configurações do navegador.");
  if(!currentPublicKey){await getState();}
  if(!currentPublicKey)throw new Error("A chave de notificações ainda não está disponível. Tente novamente em instantes.");
  const registration=await navigator.serviceWorker.ready;
  let subscription=await registration.pushManager.getSubscription();
  if(!subscription)subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:base64ToBytes(currentPublicKey)});
  const response=await fetch(API_URL,{method:"POST",headers:{"Content-Type":"application/json","apikey":API_KEY},body:JSON.stringify({action:"subscribe",subscription:subscription.toJSON(),deviceToken:deviceToken()})});
  const result=await response.json();
  if(!response.ok)throw new Error(result.error||"Não foi possível registrar este dispositivo.");
  button.textContent="✓ Avisos ativados";button.classList.add("push-enabled");message.textContent="Avisos ativados com sucesso neste dispositivo.";
 }catch(error){message.textContent=error.message||"Não foi possível ativar os avisos.";button.disabled=false;}
}
$("push-button").addEventListener("click",activatePush);
if("serviceWorker" in navigator){
 navigator.serviceWorker.register("./sw.js").then(async()=>{
  const registration=await navigator.serviceWorker.ready;
  const existing=await registration.pushManager.getSubscription();
  if(existing&&Notification.permission==="granted"){$("push-button").textContent="✓ Avisos ativados";$("push-button").classList.add("push-enabled");$("push-button").disabled=true;$("push-message").textContent="Avisos já estão ativados neste dispositivo.";}
 }).catch(()=>{});
}
loadData();
setInterval(loadData,60000);
