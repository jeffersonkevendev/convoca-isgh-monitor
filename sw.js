self.addEventListener("install",event=>{self.skipWaiting();});
self.addEventListener("activate",event=>{event.waitUntil(self.clients.claim());});
self.addEventListener("push",event=>{
 let payload={title:"Convoca ISGH",body:"Há uma atualização nas convocações de Fortaleza.",url:"./"};
 try{if(event.data)payload={...payload,...event.data.json()};}catch{}
 event.waitUntil(self.registration.showNotification(payload.title||"Convoca ISGH",{body:payload.body||"Nova atualização disponível.",tag:payload.tag||"convoca-isgh",data:{url:payload.url||"./"},icon:"./icon-192.png",badge:"./icon-192.png"}));
});
self.addEventListener("notificationclick",event=>{
 event.notification.close();
 const target=event.notification.data?.url||"./";
 event.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(list=>{
  for(const client of list){if("focus" in client)return client.navigate(target).then(c=>c&&c.focus());}
  return clients.openWindow(target);
 }));
});