self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
var ios=/iPhone|iPad|iPod|Macintosh/.test(self.navigator.userAgent);
self.addEventListener('push',function(e){
  var d={};try{d=e.data.json().data||{}}catch(x){}
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(L){
    L.forEach(function(c){c.postMessage({push:true,chat:d.chat||''})});
    // App samne khuli ho to chat ki notification zaroori nahi (iPhone par Apple har push dikhana lazmi karta hai)
    if(d.chat&&!ios&&L.some(function(c){return c.focused}))return;
    return self.registration.showNotification(d.title||'HomeCart Team',{
      body:d.body||'Nayi update aayi hai.',icon:'icon-192.png',tag:d.tag||undefined,renotify:!!d.tag,
      requireInteraction:d.hard==='1',vibrate:[400,150,400,150,400],data:{task:d.task||'',chat:d.chat||''}});
  }));
});
self.addEventListener('notificationclick',function(e){
  e.notification.close();var d=e.notification.data||{},q=d.chat?'?chat='+encodeURIComponent(d.chat):d.task?'?task='+encodeURIComponent(d.task):'';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(L){
    if(L[0]){L[0].postMessage({task:d.task||'',chat:d.chat||''});return L[0].focus()}
    return self.clients.openWindow('./'+q);
  }));
});
