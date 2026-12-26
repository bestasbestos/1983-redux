const V='redux-7f38e3d6ba',FILES=["./", "manifest.webmanifest", "fonts/DotGothic16.woff2", "fonts/Jersey25.woff2", "icons/icon-192.png", "icons/icon-512.png", "game.js", "audio.js", "songs.js", "video.js", "fight.js", "fire.js", "duo.js", "alarm.js", "arts.js", "nano.js", "kaiju.js", "wall.js", "neon.js", "solo.js"];
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(async l=>{l=l.filter(k=>k.startsWith('redux-')&&k!==V);await Promise.all(l.map(k=>caches.delete(k)));await clients.claim();if(!l.length)return;
 for(const c of await clients.matchAll({type:'window'})){const m=new MessageChannel,ok=await new Promise(r=>{m.port1.onmessage=()=>r(1);c.postMessage('hi',[m.port2]);setTimeout(r,900)});if(!ok)c.navigate(c.url).catch(()=>{})}})));
addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(caches.match(e.request.mode==='navigate'?'./':e.request,{cacheName:V,ignoreSearch:true}).then(r=>r||fetch(e.request)))});
