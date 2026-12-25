const V='redux-f7dac3f325',FILES=["./", "manifest.webmanifest", "fonts/DotGothic16.woff2", "fonts/Jersey25.woff2", "icons/icon-192.png", "icons/icon-512.png", "game.js", "audio.js", "video.js", "fight.js", "fire.js", "duo.js", "alarm.js", "arts.js", "nano.js", "kaiju.js", "wall.js"];
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('redux-')&&k!==V).map(k=>caches.delete(k)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(caches.match(e.request.mode==='navigate'?'./':e.request,{cacheName:V,ignoreSearch:true}).then(r=>r||fetch(e.request)))});
