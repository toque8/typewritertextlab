(function(){
'use strict';
var LS={
get:function(k,d){try{var v=localStorage.getItem(k);return v===null?d:v;}catch(e){return d;}},
set:function(k,v){try{localStorage.setItem(k,v);}catch(e){}}
};
var ICO_DOWN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/><path d="M12 7v5M9.5 9.5 12 12l2.5-2.5"/></svg>';
var ICO_REFRESH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/></svg>';
var ICO_SHARE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3"/><path d="m8 7 4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
var CSS=''+
'.ttl-pwa-dock{position:fixed;left:16px;bottom:calc(var(--desk-h,250px) + 26px);z-index:9400;display:flex;flex-direction:column;gap:8px;align-items:flex-start;max-width:min(340px,calc(100vw - 32px));pointer-events:none;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif}'+
'body.desk-hidden .ttl-pwa-dock{bottom:44px}'+
'body.fs-active .ttl-pwa-dock{display:none}'+
'.ttl-pwa-card{pointer-events:auto;display:flex;gap:10px;align-items:flex-start;width:100%;padding:11px 12px;background:linear-gradient(180deg,#221e1a,#1a1714);border:1px solid #3d352e;border-left:2px solid #c19a6b;border-radius:10px;box-shadow:0 14px 34px rgba(0,0,0,.55);animation:ttlPwaIn .34s cubic-bezier(.2,.7,.3,1) both}'+
'.ttl-pwa-ico{flex:0 0 20px;width:20px;height:20px;color:#c19a6b;margin-top:1px}'+
'.ttl-pwa-ico svg{width:100%;height:100%;display:block}'+
'.ttl-pwa-body{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:3px}'+
'.ttl-pwa-body b{font-size:12.5px;font-weight:600;color:#e8e2da;letter-spacing:.01em}'+
'.ttl-pwa-body span{font-size:10.5px;line-height:1.45;color:#90836f}'+
'.ttl-pwa-row{display:flex;gap:6px;margin-top:6px;flex-wrap:wrap}'+
'.ttl-pwa-btn{padding:6px 12px;min-height:28px;background:rgba(193,154,107,.12);border:1px solid #c19a6b;border-radius:5px;color:#d4ad7d;font:inherit;font-size:11px;font-weight:600;cursor:pointer;transition:background .15s ease,color .15s ease,border-color .15s ease}'+
'.ttl-pwa-btn:hover{background:rgba(193,154,107,.22);color:#e8e2da}'+
'.ttl-pwa-btn.ghost{background:transparent;border-color:#3d352e;color:#a89b8c}'+
'.ttl-pwa-btn.ghost:hover{border-color:#90836f;color:#e8e2da}'+
'.ttl-pwa-x{flex:0 0 22px;width:22px;height:22px;padding:0;background:transparent;border:1px solid transparent;border-radius:5px;color:#6b6053;font:inherit;font-size:15px;line-height:1;cursor:pointer;transition:all .15s ease}'+
'.ttl-pwa-x:hover{color:#c19a6b;border-color:#3d352e}'+
'.ttl-pwa-chip{pointer-events:auto;display:inline-flex;align-items:center;gap:8px;padding:7px 12px;background:rgba(26,20,16,.96);border:1px solid #3d352e;border-radius:999px;box-shadow:0 8px 22px rgba(0,0,0,.5);font-size:11px;color:#a89b8c;animation:ttlPwaIn .28s cubic-bezier(.2,.7,.3,1) both;transition:opacity .3s ease,transform .3s ease}'+
'.ttl-pwa-chip i{width:6px;height:6px;border-radius:50%;background:#90836f;flex-shrink:0}'+
'.ttl-pwa-chip.ok i{background:#86a06d;box-shadow:0 0 7px rgba(134,160,109,.6)}'+
'.ttl-pwa-chip.warn i{background:#c9a227;box-shadow:0 0 7px rgba(201,162,39,.6)}'+
'.ttl-pwa-chip.info i{background:#c19a6b;box-shadow:0 0 7px rgba(193,154,107,.6)}'+
'.ttl-pwa-chip.out{opacity:0;transform:translateY(6px)}'+
'@keyframes ttlPwaIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}'+
'@media (max-width:620px){.ttl-pwa-dock{left:12px;right:12px;max-width:none}}'+
'@media (prefers-reduced-motion:reduce){.ttl-pwa-card,.ttl-pwa-chip{animation-duration:.001ms}}'+
'@media print{.ttl-pwa-dock{display:none}}';

var st=document.createElement('style');
st.id='ttlPwaStyle';
st.textContent=CSS;
document.head.appendChild(st);

var dock=document.createElement('div');
dock.className='ttl-pwa-dock';
dock.id='ttlPwaDock';
function mount(){if(document.body&&!dock.parentNode)document.body.appendChild(dock);}
mount();
document.addEventListener('DOMContentLoaded',mount);

var state={reg:null,waiting:null,deferred:null,updating:false,installShown:false};
var mq=window.matchMedia('(display-mode: standalone)');
var standalone=mq.matches||window.matchMedia('(display-mode: minimal-ui)').matches||navigator.standalone===true;
var isIOS=/iP(hone|ad|od)/.test(navigator.userAgent||'')||(/Macintosh/.test(navigator.userAgent||'')&&navigator.maxTouchPoints>1);
if(standalone)document.documentElement.classList.add('ttl-standalone');

function chip(text,kind,ttl){
var el=document.createElement('div');
el.className='ttl-pwa-chip '+(kind||'');
var dot=document.createElement('i');
var span=document.createElement('span');
span.textContent=text;
el.appendChild(dot);el.appendChild(span);
dock.appendChild(el);
setTimeout(function(){
el.classList.add('out');
setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},340);
},ttl||3600);
}

function card(id,icon,title,sub,actions){
var old=document.getElementById(id);
if(old)return old;
var el=document.createElement('div');
el.className='ttl-pwa-card';
el.id=id;
var ico=document.createElement('span');
ico.className='ttl-pwa-ico';
ico.innerHTML=icon;
var body=document.createElement('div');
body.className='ttl-pwa-body';
var b=document.createElement('b');b.textContent=title;
var s=document.createElement('span');s.textContent=sub;
var row=document.createElement('div');row.className='ttl-pwa-row';
body.appendChild(b);body.appendChild(s);body.appendChild(row);
var x=document.createElement('button');
x.type='button';x.className='ttl-pwa-x';x.setAttribute('aria-label','Скрыть');x.textContent='×';
x.addEventListener('click',function(){
if(el.parentNode)el.parentNode.removeChild(el);
LS.set('ttl_pwa_hide_'+id,'1');
});
el.appendChild(ico);el.appendChild(body);el.appendChild(x);
(actions||[]).forEach(function(a){
var btn=document.createElement('button');
btn.type='button';
btn.className='ttl-pwa-btn'+(a.ghost?' ghost':'');
btn.textContent=a.label;
btn.addEventListener('click',a.fn);
row.appendChild(btn);
});
dock.appendChild(el);
return el;
}

function drop(id){
var el=document.getElementById(id);
if(el&&el.parentNode)el.parentNode.removeChild(el);
}

function persistStorage(){
try{
if(navigator.storage&&navigator.storage.persist){
navigator.storage.persisted().then(function(ok){
if(!ok)navigator.storage.persist().catch(function(){});
}).catch(function(){});
}
}catch(e){}
}

function showInstall(){
if(state.installShown||standalone)return;
if(LS.get('ttl_pwa_hide_ttlPwaInstall','0')==='1')return;
state.installShown=true;
card('ttlPwaInstall',ICO_DOWN,'Установить Typewriter Lab','Отдельное окно на ноуте, иконка на телефоне, запуск без браузера. Всё работает офлайн.',[{label:'Установить',fn:doInstall}]);
}

function doInstall(){
var d=state.deferred;
if(!d){chip('Меню браузера → «Установить приложение»','info',5200);return;}
try{d.prompt();}catch(e){return;}
d.userChoice.then(function(res){
state.deferred=null;
drop('ttlPwaInstall');
if(res&&res.outcome==='accepted'){
chip('Приложение установлено','ok',4200);
persistStorage();
}else{
LS.set('ttl_pwa_hide_ttlPwaInstall','1');
}
}).catch(function(){});
}

window.addEventListener('beforeinstallprompt',function(e){
e.preventDefault();
state.deferred=e;
showInstall();
});

window.addEventListener('appinstalled',function(){
state.deferred=null;
standalone=true;
document.documentElement.classList.add('ttl-standalone');
drop('ttlPwaInstall');
drop('ttlPwaIos');
chip('Установлено · запускается офлайн','ok',4200);
persistStorage();
});

if(mq.addEventListener){
mq.addEventListener('change',function(ev){
standalone=ev.matches;
document.documentElement.classList.toggle('ttl-standalone',ev.matches);
if(ev.matches){drop('ttlPwaInstall');drop('ttlPwaIos');}
});
}

if(isIOS&&!standalone&&LS.get('ttl_pwa_hide_ttlPwaIos','0')!=='1'){
card('ttlPwaIos',ICO_SHARE,'Установка на iPhone и iPad','Safari → кнопка «Поделиться» → «На экран „Домой“». После первого запуска лаборатория работает без сети.',[{label:'Понятно',ghost:true,fn:function(){drop('ttlPwaIos');LS.set('ttl_pwa_hide_ttlPwaIos','1');}}]);
}

function showUpdate(worker){
state.waiting=worker;
card('ttlPwaUpdate',ICO_REFRESH,'Готова новая версия','Она уже скачана и лежит в кэше. Перезапусти окно, чтобы применить — текст на листе сохранится.',[{label:'Обновить',fn:function(){
state.updating=true;
try{worker.postMessage({type:'SKIP_WAITING'});}catch(e){}
}}]);
}

if('serviceWorker' in navigator){
navigator.serviceWorker.addEventListener('controllerchange',function(){
if(!state.updating)return;
state.updating=false;
window.location.reload();
});
window.addEventListener('load',function(){
navigator.serviceWorker.register('sw.js',{scope:'./'}).then(function(reg){
state.reg=reg;
if(reg.waiting&&navigator.serviceWorker.controller)showUpdate(reg.waiting);
reg.addEventListener('updatefound',function(){
var nw=reg.installing;
if(!nw)return;
nw.addEventListener('statechange',function(){
if(nw.state==='installed'&&navigator.serviceWorker.controller)showUpdate(nw);
});
});
navigator.serviceWorker.ready.then(function(){
persistStorage();
if(LS.get('ttl_pwa_ready','0')!=='1'){
LS.set('ttl_pwa_ready','1');
chip('Офлайн-режим готов','ok',4600);
}
});
setInterval(function(){
if(state.reg&&document.visibilityState==='visible')state.reg.update().catch(function(){});
},3600000);
document.addEventListener('visibilitychange',function(){
if(document.visibilityState==='visible'&&state.reg)state.reg.update().catch(function(){});
});
}).catch(function(){
chip('Офлайн-кэш недоступен в этом режиме','warn',5200);
});
});
}

var wasOnline=navigator.onLine;
window.addEventListener('offline',function(){
wasOnline=false;
chip('Нет сети · лаборатория работает офлайн','warn',4600);
});
window.addEventListener('online',function(){
if(wasOnline)return;
wasOnline=true;
chip('Сеть вернулась','ok',3200);
if(state.reg)state.reg.update().catch(function(){});
});
if(!navigator.onLine)chip('Запуск без сети · всё на месте','info',4200);

function cleanUrl(){
try{history.replaceState(null,'',window.location.pathname);}catch(e){}
}

function runAction(){
var action=null;
try{action=new URLSearchParams(window.location.search).get('action');}catch(e){}
if(!action)return;
var tries=0;
function attempt(){
tries++;
if(action==='sea'||action==='rain'||action==='wind'){
var grid=document.getElementById('ambientGrid');
var idx={sea:0,rain:1,wind:2}[action];
var btn=grid&&grid.children[idx];
if(btn){btn.click();cleanUrl();return;}
}else{
var map={secrets:'btnModes',export:'btnExport',new:'btnNew'};
var el=document.getElementById(map[action]);
if(el){el.click();cleanUrl();return;}
}
if(tries<50)setTimeout(attempt,120);
else cleanUrl();
}
attempt();
}

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',runAction);
else runAction();

window.TTL_PWA={
update:function(){if(state.reg)state.reg.update().catch(function(){});},
install:function(){doInstall();},
version:function(){
if(!navigator.serviceWorker||!navigator.serviceWorker.controller)return;
navigator.serviceWorker.controller.postMessage({type:'GET_VERSION'});
}
};
navigator.serviceWorker&&navigator.serviceWorker.addEventListener&&navigator.serviceWorker.addEventListener('message',function(e){
if(e.data&&e.data.type==='VERSION')console.log('Typewriter Text Lab · '+e.data.version);
});
})();