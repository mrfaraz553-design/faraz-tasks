/* HomeCart Team: live chat, voice note, files */
var QUICK=['Theek hai','Dekh raha hoon','Ho gaya','Thori der mein karta hoon','Call karein'];
var SV={
  mic:'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  play:'<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M8 5.200v13.600a1 1 0 0 0 1.500.900l11-6.800a1 1 0 0 0 0-1.700l-11-6.800A1 1 0 0 0 8 5.200z"/></svg>',
  pause:'<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4.200" height="14" rx="1.300"/><rect x="13.800" y="5" width="4.200" height="14" rx="1.300"/></svg>',
  file:'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4"/></svg>'
};
function dkey(c){return c.replace(/\./g,'~')}
function setMode(m){if(S.mode!==m&&(S.open||S.chat))closeTask();S.mode=m;S.find='';$('find').value='';list()}
function dm(id){return 'dm.'+[id,S.me.id].sort().join('.')}
function peer(c){return c==='team'?c:c.split('.').slice(1).find(function(x){return x!==S.me.id})}
function chatName(c){return c==='team'?'Poori team':name(peer(c))}
function inChat(c){return S.msgs.filter(function(m){return m.chat===c})}
function readAt(u,c){return (S.reads[c]||{})[u]||0}
function unread(c){var r=readAt(S.me.id,c);return inChat(c).filter(function(m){return m.by!==S.me.id&&m.at>r}).length}
function chatIds(){return ['team'].concat(S.users.filter(function(u){return u.active&&u.id!==S.me.id}).map(function(u){return dm(u.id)}))}
function unreadAll(){return S.me?chatIds().reduce(function(n,c){return n+unread(c)},0):0}
function isImg(m){return /^image\/(jpeg|png|webp|gif)$/.test(m.mime)}
function preview(m){return (m.by===S.me.id?'Aap: ':m.chat==='team'?name(m.by)+': ':'')+(m.type==='text'?m.text:m.type==='voice'?'Voice note':isImg(m)?'Photo':m.name)}
function hm(t){return new Date(t).toLocaleTimeString('en-GB',{hour:'numeric',minute:'2-digit',hour12:true})}
function dayOf(t){return new Date(t).toDateString()}
function dayName(t){var d=dayOf(t);return d===dayOf(Date.now())?'Aaj':d===dayOf(Date.now()-864e5)?'Kal':new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}
function online(u){return S.seen[u]===true}
function chatList(){
  var q=S.find.toLowerCase();
  $('list').innerHTML=chatIds().filter(function(c){return chatName(c).toLowerCase().indexOf(q)>-1}).map(function(c){return {c:c,m:inChat(c).pop()}})
  .sort(function(a,b){return (b.m?b.m.at:0)-(a.m?a.m.at:0)}).map(function(x){var n=unread(x.c),p=peer(x.c),ty=typers(x.c);
    return '<button class="chatrow'+(x.c===S.chat?' sel':'')+'" data-chat="'+x.c+'"><span class="avw'+(online(p)?' on':'')+'">'+av(p,true)+'</span><span class="t"><b>'+esc(chatName(x.c))+'</b><span class="mute">'+(ty?'<i>'+esc(ty)+'</i>':esc(x.m?preview(x.m):(S.users.find(function(u){return u.id===p})||{}).title||'Abhi koi message nahi'))+'</span></span><span class="side"><span class="mute">'+(x.m?(dayName(x.m.at)==='Aaj'?hm(x.m.at):dayName(x.m.at).replace(/ \d{4}$/,'')):'')+'</span>'+(n?'<span class="count">'+n+'</span>':'')+'</span></button>'}).join('')||'<p class="mute none">Koi chat nahi mili.</p>';
}
function link(t){return esc(t).replace(/https?:\/\/[^\s<]+/g,function(u){return '<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+u+'</a>'})}
function tick(m){
  if(m.by!==S.me.id)return '';if(S.pend[m.id])return '<span title="Bhej raha hai">...</span>';
  var n=S.users.filter(function(u){return u.id!==S.me.id&&readAt(u.id,m.chat)>=m.at}).length;
  return n?'<span class="seen" title="'+(m.chat==='team'?n+' ne dekha':'Dekh liya')+'">&#10003;&#10003;'+(m.chat==='team'?' '+n:'')+'</span>':'<span title="Pohanch gaya">&#10003;</span>';
}
function kb(n){return n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB'}
function fileBtns(i){return /^image\//.test(i.mime)?'<button data-img="'+i.id+'">Photo dekhein</button> <button data-dl="'+i.id+'">Download</button>':'<button data-dl="'+i.id+'">Download</button>'}
function msgBody(m){
  if(m.type==='text')return '<p>'+link(m.text)+'</p>';
  if(m.type==='voice')return voiceHtml(m.id,m.dur,m.bars);
  if(isImg(m)&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(m.thumb||''))return '<button class="pic" data-img="'+m.id+'" aria-label="Photo dekhein"><img src="'+m.thumb+'" alt="'+esc(m.name)+'"></button>';
  return '<button class="doc" data-dl="'+m.id+'">'+SV.file+'<span><b>'+esc(m.name)+'</b><span class="mute">'+(m.size?kb(m.size)+', ':'')+'download karein</span></span></button>';
}
function msgHtml(m){
  return '<div class="msg'+(m.by===S.me.id?' mine':'')+(m.type==='file'&&isImg(m)&&m.thumb?' haspic':'')+'" id="'+esc(m.id)+'">'+(m.chat==='team'&&m.by!==S.me.id?'<b class="by">'+esc(name(m.by))+'</b>':'')+msgBody(m)+
    '<small>'+(m.type==='text'?'<button class="mk" data-mk="'+m.id+'">Task banayein</button>':'')+hm(m.at)+' <span data-tick="'+m.id+'">'+tick(m)+'</span></small></div>';
}
function thread(L){var d='';return L.map(function(m){var n=dayOf(m.at),h=n!==d?'<div class="day">'+esc(dayName(m.at))+'</div>':'';d=n;return h+msgHtml(m)}).join('')}
function openChat(c){
  if(chatIds().indexOf(c)<0)return;
  if(S.chat!==c){$('msg').value='';recCancel()}
  S.open=null;S.chat=c;S.mode='chat';$('app').classList.add('open');$('empty').hidden=true;$('body').hidden=$('composer').hidden=false;$('galtiWrap').hidden=true;$('galti').checked=false;
  var L=inChat(c);
  $('body').innerHTML='<div class="chathead"><button class="back" data-do="back">Wapas</button>'+av(peer(c),true)+'<div><h2>'+esc(chatName(c))+'</h2><span class="mute" id="stat"></span></div></div>'+
    (L.length>=40?'<p class="older"><button data-do="older">Purane messages</button></p>':'')+'<div id="msgs">'+thread(L)+'</div>';
  $('quick').innerHTML=QUICK.map(function(q){return '<button type="button">'+q+'</button>'}).join('');$('quick').hidden=false;
  grow();markRead();list();stat();warm();$('body').scrollTop=1e9;
  if(matchMedia('(pointer:fine)').matches)$('msg').focus();
}
function typers(c){
  var n=Date.now();return Object.keys(S.typ[c]||{}).filter(function(u){return u!==S.me.id&&n-S.typ[c][u]<5000}).map(function(u){return (c==='team'?name(u)+' ':'')+'likh raha hai...'})[0]||'';
}
function stat(){
  if(!S.chat||!$('stat'))return;var p=peer(S.chat),u=S.users.find(function(u){return u.id===p})||{},s=S.seen[p],ty=typers(S.chat);
  $('stat').textContent=ty||(S.chat==='team'?S.users.filter(function(u){return u.active}).length+' log, '+S.users.filter(function(u){return online(u.id)}).length+' online':
    [u.title,s===true?'online':s?'aakhri dafa '+(dayName(s)==='Aaj'?'':dayName(s)+' ')+hm(s):''].filter(Boolean).join(', '));
}
var listT;function listSoon(){clearTimeout(listT);listT=setTimeout(list,60)}
function put(m){
  var old=S.msgs.findIndex(function(x){return x.id===m.id}),el;
  if(old>-1){S.msgs[old]=m;el=$(m.id);if(el&&S.chat===m.chat&&!(P.id===m.id))el.outerHTML=msgHtml(m);return listSoon()}
  S.msgs.push(m);S.msgs.sort(function(a,b){return a.id<b.id?-1:a.id>b.id?1:0});
  if(S.chat===m.chat&&$('msgs')){
    var b=$('body'),low=m.by===S.me.id||b.scrollHeight-b.scrollTop-b.clientHeight<160,L=inChat(m.chat),i=L.indexOf(m);
    if(i===L.length-1)$('msgs').insertAdjacentHTML('beforeend',(!i||dayOf(L[i-1].at)!==dayOf(m.at)?'<div class="day">'+esc(dayName(m.at))+'</div>':'')+msgHtml(m));
    else $('msgs').innerHTML=thread(L);
    if(low)b.scrollTop=1e9;markRead();warm();
  }else if(S.ready&&m.by!==S.me.id&&m.at>Date.now()-60000)blip();
  if(S.typ[m.chat])delete S.typ[m.chat][m.by];
  listSoon();
}
function ticks(){document.querySelectorAll('[data-tick]').forEach(function(x){var m=S.msgs.find(function(m){return m.id===x.dataset.tick});if(m)x.innerHTML=tick(m)})}
function markRead(){
  if(!S.chat||document.hidden||S.live!=='on')return;
  var c=S.chat,m=inChat(c).filter(function(m){return m.by!==S.me.id}).pop();
  if(m&&m.at>readAt(S.me.id,c)){(S.reads[c]=S.reads[c]||{})[S.me.id]=m.at;FB.set('read/'+dkey(c)+'/'+S.me.id,m.at).catch(nop)}
}

/* live connection */
function chatStop(){clearTimeout(chatStart.t);S.live='';S.sub={};S.ready=false;if(window.FB)FB.stop()}
function chatStart(){
  if(S.live||!S.me)return;S.live='wait';var tok=S.token,me=S.me.id;
  FB.user().then(function(u){return u===me?u:(u?FB.logout():Promise.resolve()).then(function(){return call('fbToken')}).then(FB.login)})
  .then(function(){
    if(tok!==S.token||!S.me)return;S.live='on';subscribe();
    FB.online('seen/'+me);FB.value('seen',function(v){S.seen=v||{};stat();listSoon()});
    var first=true;FB.value('ping/'+me,function(){if(first){first=false;return}poll()});
    setTimeout(function(){S.ready=true},2500);markRead();
  }).catch(function(e){console.error(e);retry()});
}
function retry(){if(!S.token)return;FB.stop();S.live='';S.sub={};FB.logout().catch(nop);clearTimeout(chatStart.t);chatStart.t=setTimeout(chatStart,15000)}
function subscribe(){
  if(S.live!=='on')return;
  chatIds().forEach(function(c){
    if(S.sub[c])return;S.sub[c]=1;
    FB.watch(dkey(c),function(type,id,v){
      if(!S.me)return;
      if(type==='remove'){if(S.pend[id]){S.msgs=S.msgs.filter(function(m){return m.id!==id});if($(id))$(id).remove();listSoon()}return}
      v.id=id;v.chat=c;put(v);
    },function(e){console.error(e);retry()});
    FB.value('read/'+dkey(c),function(v){if(!S.me)return;var mine=readAt(S.me.id,c);S.reads[c]=v||{};if(mine>readAt(S.me.id,c))S.reads[c][S.me.id]=mine;ticks();listSoon()});
    var t0=true;FB.value('typing/'+dkey(c),function(v){
      var was=S.raw[c]||{},T=S.typ[c]=S.typ[c]||{};v=v||{};
      if(!t0)Object.keys(v).forEach(function(u){if(v[u]!==was[u])T[u]=Date.now()});
      Object.keys(was).forEach(function(u){if(!v[u])delete T[u]});
      t0=false;S.raw[c]=v;stat();listSoon();setTimeout(function(){stat();listSoon()},5200);
    });
  });
}
function b64(blob){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(r.result.split(',')[1]||'')};r.onerror=function(){rej(new Error('File parhi nahi gayi.'))};r.readAsDataURL(blob)})}
function sendMsg(c,m,blob){
  if(S.live!=='on'){toast('Live chat connect ho raha hai, 2 second baad dobara bhejein.');return Promise.reject(new Error('wait'))}
  var id=FB.newId(dkey(c));m.by=S.me.id;S.pend[id]=1;
  if(blob)files[id]={name:m.name,url:URL.createObjectURL(blob),file:blob};
  return (blob?b64(blob):Promise.resolve('')).then(function(data){
    if(data.length>4100000){
      toast(m.name+': bari file hai, thora waqt lagega.');
      return call('chatFile',{id:c,msg:id,name:m.name,mime:m.mime,data:data});
    }
    return FB.send(dkey(c),id,m,data).then(function(){call('notify',{chat:c,id:id}).catch(nop)});
  }).then(function(){delete S.pend[id];ticks()}).catch(function(e){
    delete S.pend[id];S.msgs=S.msgs.filter(function(x){return x.id!==id});if($(id))$(id).remove();
    console.error(e);toast('Message nahi gaya. Internet check karein.');throw e});
}

/* message box */
function grow(){var t=$('msg');t.style.height='auto';t.style.height=Math.min(t.scrollHeight+2,130)+'px';var has=!!t.value.trim();$('sendBtn').hidden=!has;$('voiceBtn').hidden=has}
var typedAt=0;
$('msg').oninput=function(){grow();if(S.chat&&S.live==='on'&&this.value&&Date.now()-typedAt>2000){typedAt=Date.now();FB.set('typing/'+dkey(S.chat)+'/'+S.me.id,typedAt).catch(nop)}};
$('msg').onkeydown=function(e){if(S.chat&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(pointer:fine)').matches){e.preventDefault();$('composer').requestSubmit()}};
$('msg').onpaste=function(e){var L=[].slice.call(e.clipboardData.files);if(L.length){e.preventDefault();sendFiles(L)}};
$('quick').onclick=function(e){var b=e.target.closest('button');if(b&&S.chat)sendText(b.textContent)};
function sendText(text){
  var c=S.chat;typedAt=0;if(S.live==='on')FB.set('typing/'+dkey(c)+'/'+S.me.id,null).catch(nop);
  sendMsg(c,{type:'text',text:text}).catch(function(){if(S.chat===c&&!$('msg').value){$('msg').value=text;grow()}});
}
$('composer').onsubmit=function(e){
  e.preventDefault();var id=S.open,text=$('msg').value.trim();
  if(!text)return;
  if(text.length>5000)return toast('Message bohat lamba hai.');
  if(S.chat){$('msg').value='';grow();$('msg').focus();return sendText(text)}
  run($('sendBtn'),call('addNote',{id:id,text:text,galti:$('galti').checked})).then(function(){
    if(S.open===id){$('msg').value='';grow();$('galti').checked=false;openTask(id,true).then(function(){$('body').scrollTop=1e9})}}).catch(nop);
};
$('fileBtn').onclick=function(){$('fileIn').click()};
$('fileIn').onchange=function(){var L=[].slice.call(this.files);this.value='';sendFiles(L)};
$('audioIn').onchange=function(){var f=this.files[0];this.value='';if(f)sendVoice(S.chat,S.open,f,0,'',f.name)};
function shrink(f){
  if(!/^image\/(jpeg|png|webp)$/.test(f.type))return Promise.resolve({blob:f});
  return createImageBitmap(f).then(function(im){
    var draw=function(max){var k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,im.width*k);c.height=Math.max(1,im.height*k);
      var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);return c};
    var thumb=draw(360).toDataURL('image/jpeg',.6);if(thumb.length>40000)thumb=draw(200).toDataURL('image/jpeg',.5);
    return new Promise(function(r){draw(1800).toBlob(r,'image/jpeg',.82)}).then(function(b){return {blob:b&&b.size<f.size?b:f,thumb:thumb.length<=40000?thumb:''}});
  }).catch(function(){return {blob:f}});
}
function sendFiles(L){
  var c=S.chat,id=S.open;
  L.reduce(function(p,f){return p.then(function(){
    if(f.size>10*1048576)return toast(f.name+': file 10 MB se bari hai.');
    var nm=f.name.slice(-150);
    if(!c)return b64(f).then(function(d){return taskUp(id,{name:nm,mime:f.type,data:d},nm)});
    return shrink(f).then(function(r){
      if(r.blob!==f)nm=nm.replace(/\.\w+$/,'')+'.jpg';
      var m={type:'file',name:nm,mime:r.blob.type||'application/octet-stream',size:r.blob.size};if(r.thumb)m.thumb=r.thumb;
      return sendMsg(c,m,new File([r.blob],nm,{type:m.mime}))});
  }).catch(nop)},Promise.resolve());
}
function taskUp(id,p,label){
  var d=document.createElement('div');d.className='item mute';d.textContent='Bhej raha hai: '+label;
  if(S.open===id){$('body').appendChild(d);$('body').scrollTop=1e9}p.id=id;
  return call('upload',p).then(function(){if(S.open===id)return openTask(id,true).then(function(){$('body').scrollTop=1e9})}).catch(function(e){d.remove();toast(e.message)});
}

/* voice note: record */
var rec=null;
function recCancel(){if(rec)rec.end(false)}
$('voiceBtn').onclick=function(){
  var c=S.chat,id=S.open;if(rec)return;
  if(!navigator.mediaDevices||!window.MediaRecorder)return $('audioIn').click();
  sound();if(P.a)P.a.pause();
  navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}).then(function(st){
    if(S.chat!==c||S.open!==id||rec)return st.getTracks().forEach(function(x){x.stop()});
    var type=['audio/mp4;codecs=mp4a.40.2','audio/webm;codecs=opus','audio/mp4'].find(function(x){return MediaRecorder.isTypeSupported(x)});
    var m=new MediaRecorder(st,type?{mimeType:type,audioBitsPerSecond:32000}:{}),ch=[],send=false,t0=Date.now(),lv=[],an,src,buf;
    try{an=ac.createAnalyser();an.fftSize=512;src=ac.createMediaStreamSource(st);src.connect(an);buf=new Uint8Array(an.fftSize)}catch(e){an=null}
    var tk=setInterval(function(){
      var s=(Date.now()-t0)/1000,v=.1;if(an){an.getByteTimeDomainData(buf);var q=0;for(var i=0;i<buf.length;i++)q+=Math.pow((buf[i]-128)/128,2);v=Math.min(1,Math.sqrt(q/buf.length)*4.5)}
      lv.push(v);$('recT').textContent=mmss(s);$('recB').innerHTML=lv.slice(-34).map(function(x){return '<i style="height:'+Math.round(4+x*24)+'px"></i>'}).join('');
      if(s>=600)rec.end(true)},100);
    m.ondataavailable=function(e){if(e.data.size)ch.push(e.data)};
    m.onstop=function(){
      clearInterval(tk);st.getTracks().forEach(function(x){x.stop()});if(src)src.disconnect();rec=null;$('recbar').hidden=true;$('bar').hidden=false;
      var dur=Math.max(1,Math.round((Date.now()-t0)/1000));if(!send||Date.now()-t0<600)return;
      var blob=new Blob(ch,{type:(m.mimeType||type||'audio/webm').split(';')[0]});
      (/mp4a/.test(m.mimeType||type)?Promise.resolve(blob):mp3(blob)).then(function(b){sendVoice(c,id,b,dur,squeeze(lv))});
    };
    rec={end:function(ok){send=ok;if(m.state!=='inactive')m.stop()}};
    m.start();$('bar').hidden=true;$('recbar').hidden=false;$('recT').textContent='0:00';$('recB').innerHTML='';
  }).catch(function(e){console.error(e);toast('Mic ki ijazat nahi mili. Browser ki setting mein mic Allow karein.')});
};
$('recX').onclick=function(){recCancel()};$('recS').onclick=function(){if(rec)rec.end(true)};
function mmss(s){s=Math.floor(s);return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
function squeeze(lv){var o='';for(var i=0;i<30;i++){var a=Math.floor(i*lv.length/30),b=Math.max(a+1,Math.floor((i+1)*lv.length/30));o+=Math.round(Math.max.apply(null,lv.slice(a,b).concat(.05))*31).toString(32)}return o}
/* iPhone aur Android dono par chale, is liye MP3 */
function mp3(blob){
  return new Promise(function(res,rej){if(window.toMp3)return res();var s=document.createElement('script');s.src='mp3.js';s.onload=res;s.onerror=rej;document.head.appendChild(s)})
  .then(function(){return blob.arrayBuffer()}).then(function(b){return new OfflineAudioContext(1,1,24000).decodeAudioData(b)}).then(function(a){return toMp3(a)})
  .catch(function(e){console.error(e);return blob});
}
function sendVoice(c,id,blob,dur,bars,nm){
  var ext=/mpeg/.test(blob.type)?'mp3':/mp4/.test(blob.type)?'m4a':'webm';nm=nm||'voice-'+dur+'-'+bars+'.'+ext;
  if(c)return sendMsg(c,{type:'voice',name:nm,mime:blob.type,dur:dur,bars:bars||'',size:blob.size},blob).catch(nop);
  return b64(blob).then(function(d){return taskUp(id,{name:nm,mime:blob.type,voice:true,data:d},'Voice note')});
}

/* voice note: play */
var P={id:null,a:new Audio(),speed:1},files={};
function voiceHtml(id,dur,bars){
  bars=/^[0-9a-v]{30}$/.test(bars||'')?bars:'4a7g5c9h6b8d4f7a5g9c6h8b4d7f5a';
  return '<div class="vn" data-v="'+esc(id)+'" data-dur="'+(+dur||0)+'"><button class="pl" data-vp="'+esc(id)+'" aria-label="Voice note chalayein">'+SV.play+'</button><div class="bars" data-vs="'+esc(id)+'">'+bars.split('').map(function(x){return '<i style="height:'+(4+parseInt(x,32)*.75).toFixed(0)+'px"></i>'}).join('')+'</div><span class="vt">'+(dur?mmss(dur):'')+'</span><button class="sp" data-vx="1">'+P.speed+'x</button></div>';
}
function vEl(id){return document.querySelector('.vn[data-v="'+CSS.escape(id)+'"]')}
function vDraw(){
  var e=P.id&&vEl(P.id);if(!e)return;var d=isFinite(P.a.duration)&&P.a.duration||+e.dataset.dur||1,k=P.a.currentTime/d;
  e.querySelector('.pl').innerHTML=P.a.paused?SV.play:SV.pause;e.querySelector('.vt').textContent=mmss(P.a.paused&&!P.a.currentTime?d:P.a.currentTime);
  e.querySelectorAll('.bars i').forEach(function(b,i){b.classList.toggle('on',i/30<k)});
}
['timeupdate','play','pause'].forEach(function(x){P.a.addEventListener(x,vDraw)});
P.a.addEventListener('ended',function(){P.a.currentTime=0;vDraw()});
function vPlay(id,at){
  if(P.id===id&&P.a.src){if(at!=null)P.a.currentTime=at*(isFinite(P.a.duration)?P.a.duration:0);else P.a.paused?P.a.play():P.a.pause();return}
  P.a.pause();P.a.currentTime=0;vDraw();P.id=id;var e=vEl(id);if(e)e.classList.add('load');
  getFile(id).then(function(f){if(P.id!==id)return;P.a.src=f.url;P.a.playbackRate=P.speed;return P.a.play().then(function(){P.a.playbackRate=P.speed})})
  .catch(function(x){P.id=null;toast(x&&x.name==='NotAllowedError'?'Dobara dabayein.':'Voice note nahi chala.')}).finally(function(){if(e)e.classList.remove('load')});
}
/* aakhri voice notes pehle se utaar lo, taake foran chalein */
function warm(){if(S.live==='on')inChat(S.chat).filter(function(m){return m.type==='voice'}).slice(-4).forEach(function(m){getFile(m.id).catch(nop)})}
function getFile(id){
  if(files[id])return Promise.resolve(files[id]);
  var m=S.msgs.find(function(m){return m.id===id});
  var make=function(f){var s=atob(f.data),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
    var file=new File([u],f.name,{type:f.mime});return files[id]={name:f.name,file:file,url:URL.createObjectURL(file)}};
  if(!m)return call('download',{itemId:id}).then(make);
  var srv=function(){return call('chatDownload',{chat:m.chat,id:id}).then(make)};
  return m.fileId?srv():FB.blob(dkey(m.chat),id).then(function(d){return d?make({data:d,name:m.name,mime:m.mime}):srv()});
}
$('body').addEventListener('click',function(e){
  var b=e.target.closest('[data-vp],[data-vs],[data-vx],[data-mk],[data-do=older]');if(!b)return;var d=b.dataset;
  if(d.vp)vPlay(d.vp);
  if(d.vs){var r=b.getBoundingClientRect(),k=(e.clientX-r.left)/r.width;if(P.id===d.vs)vPlay(d.vs,Math.max(0,Math.min(.99,k)));else vPlay(d.vs)}
  if(d.vx){P.speed=P.speed===1?1.5:P.speed===1.5?2:1;P.a.playbackRate=P.speed;document.querySelectorAll('.sp').forEach(function(x){x.textContent=P.speed+'x'})}
  if(d.mk){var m=S.msgs.find(function(m){return m.id===d.mk});if(m)newTask({title:m.text.split('\n')[0].slice(0,150),desc:m.text.length>150||m.text.indexOf('\n')>-1?m.text:'',members:S.chat==='team'?[]:[peer(S.chat)]})}
  if(d.do==='older'){var c=S.chat,first=inChat(c)[0];run(b,FB.older(dkey(c),first.id)).then(function(L){
    L.forEach(function(x){if(!S.msgs.some(function(m){return m.id===x[0]})){x[1].id=x[0];x[1].chat=c;S.msgs.push(x[1])}});
    S.msgs.sort(function(a,z){return a.id<z.id?-1:1});if(S.chat===c){var o=$('body').scrollHeight;$('msgs').innerHTML=thread(inChat(c));$('body').scrollTop+=$('body').scrollHeight-o;if(L.length<40)b.remove()}}).catch(nop)}
});
function blip(){if(navigator.vibrate)try{navigator.vibrate(60)}catch(e){}if(!ac||ac.state!=='running')return;
  [[660,0],[880,.09]].forEach(function(n){var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+n[1];o.frequency.value=n[0];g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.17)})}
