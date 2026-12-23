self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('push',function(e){
  var d={};try{d=e.data.json().data||{}}catch(x){}
  e.waitUntil(self.registration.showNotification(d.title||'Faraz Tasks',{
    body:d.body||'Nayi update aayi hai.',icon:'icon-192.png',tag:d.tag||undefined,renotify:!!d.tag,
    requireInteraction:d.hard==='1',vibrate:[400,150,400,150,400],data:{task:d.task||''}}));
});
self.addEventListener('notificationclick',function(e){
  e.notification.close();var id=e.notification.data&&e.notification.data.task||'';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(L){
    if(L[0]){L[0].postMessage({task:id});return L[0].focus()}
    return self.clients.openWindow('./'+(id?'?task='+encodeURIComponent(id):''));
  }));
});
