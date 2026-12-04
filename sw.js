var VERSION='ttl-pwa-1.0.0';
var SHELL=VERSION+'-shell';
var ASSETS=VERSION+'-assets';
var DEV=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(self.location.hostname);
var CORE=['./','./index.html','./manifest.webmanifest','./pwa.js','./icon.svg'];
var OPTIONAL=['./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png','./icons/apple-touch-icon.png'];
var OFFLINE='<!DOCTYPE html><html lang="ru"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Typewriter Text Lab</title><style>html,body{height:100%}body{margin:0;display:flex;align-items:center;justify-content:center;background:#141210;color:#e8e2da;font:14px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;padding:24px;box-sizing:border-box}.b{max-width:360px;background:#1c1916;border:1px solid #3d352e;border-left:2px solid #c19a6b;border-radius:10px;padding:20px}h1{margin:0 0 8px;font-size:15px;color:#c19a6b;letter-spacing:.02em}p{margin:0 0 16px;color:#a89b8c;font-size:12.5px}button{padding:10px 16px;background:rgba(193,154,107,.12);border:1px solid #c19a6b;border-radius:6px;color:#d4ad7d;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer}</style></head><body><div class="b"><h1>Íåò ñåòè è íåò êîïèè â êýøå</h1><p>Ïðèëîæåíèå åù¸ íè ðàçó íå îòêðûâàëîñü îíëàéí íà ýòîì óñòðîéñòâå. Ïîäêëþ÷èñü ê ñåòè îäèí ðàç — äàëüøå ëàáîðàòîðèÿ ðàáîòàåò ïîëíîñòüþ îôëàéí.</p><button onclick="location.reload()">Ïîïðîáîâàòü ñíîâà</button></div></body></html>';

function putShell(key,res){
return caches.open(SHELL).then(function(c){return c.put(key,res.clone());}).catch(function(){});
}
function putAsset(req,res){
return caches.open(ASSETS).then(function(c){return c.put(req,res.clone());}).catch(function(){});
}
function shellHit(){
return caches.open(SHELL).then(function(c){
return c.match('./index.html').then(function(r){return r||c.match('./');});
}).catch(function(){return null;});
}
function offlinePage(){
return new Response(OFFLINE,{status:200,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
}
function handleNav(req){
if(DEV){
return fetch(req).then(function(res){
if(res&&res.ok)putShell('./index.html',res);
return res;
}).catch(function(){
return shellHit().then(function(hit){return hit||offlinePage();});
});
}
var net=fetch(req).then(function(res){
if(res&&res.ok)putShell('./index.html',res);
return res;
}).catch(function(){return null;});
return shellHit().then(function(hit){
if(hit)return hit;
return net.then(function(res){return res||offlinePage();});
});
}
function handleAsset(req){
var net=fetch(req).then(function(res){
if(res&&res.ok&&res.type==='basic')putAsset(req,res);
return res;
}).catch(function(){return null;});
return caches.match(req).then(function(hit){
if(hit)return hit;
return net.then(function(res){return res||Response.error();});
});
}

self.addEventListener('install',function(e){
e.waitUntil(caches.open(SHELL).then(function(c){
var jobs=CORE.concat(OPTIONAL).map(function(u){
return c.add(new Request(u,{cache:'reload'})).catch(function(){});
});
return Promise.all(jobs);
}));
});

self.addEventListener('activate',function(e){
e.waitUntil(caches.keys().then(function(keys){
return Promise.all(keys.map(function(k){
if(k.indexOf(VERSION)!==0)return caches.delete(k);
}));
}).then(function(){return self.clients.claim();}));
});

self.addEventListener('fetch',function(e){
var req=e.request;
if(req.method!=='GET')return;
if(req.cache==='only-if-cached'&&req.mode!=='same-origin')return;
var url;
try{url=new URL(req.url);}catch(err){return;}
if(url.protocol!=='http:'&&url.protocol!=='https:')return;
if(url.origin!==self.location.origin)return;
if(req.mode==='navigate'){e.respondWith(handleNav(req));return;}
e.respondWith(handleAsset(req));
});

self.addEventListener('message',function(e){
var d=e.data||{};
if(d.type==='SKIP_WAITING'){self.skipWaiting();return;}
if(d.type==='GET_VERSION'){
if(e.source)e.source.postMessage({type:'VERSION',version:VERSION});
return;
}
if(d.type==='CLEAR_CACHES'){
e.waitUntil&&e.waitUntil(caches.keys().then(function(keys){
return Promise.all(keys.map(function(k){return caches.delete(k);}));
}));
}
});
