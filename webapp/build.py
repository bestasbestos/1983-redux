"""Builds the web app in place: python3 webapp/build.py
Run it after changing any .js file or webapp/page.html. It writes index.html, manifest.webmanifest and sw.js."""
import hashlib, json, pathlib, re
W = pathlib.Path(__file__).resolve().parent; G = W.parent; OUT = G
JS = 'game audio video fight fire duo alarm arts nano kaiju wall'.split()
h = (W / 'page.html').read_text()
h, n = re.subn(r'<meta name="claude:search"[^>]*>', '''<meta name="description" content="A roguelike brick breaker and paddle duel. Ten weapons, 45 combos, five kaiju.">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icons/icon-192.png"><link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="theme-color" content="#0d0728">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="1983:REDUX">''', h); assert n == 1
h, n = re.subn(r'<link rel="stylesheet" href="https://fonts[^>]*>', '''<style>@font-face{font-family:DotGothic16;src:url(fonts/DotGothic16.woff2) format("woff2");font-display:swap}@font-face{font-family:"Jersey 25";src:url(fonts/Jersey25.woff2) format("woff2");font-display:swap}</style>''', h); assert n == 1
h = h.replace('</body>', '''<script>if('serviceWorker'in navigator&&isSecureContext&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{})</script>\n</body>'''); (OUT / 'index.html').write_text(h)
(OUT / 'manifest.webmanifest').write_text(json.dumps({'name': '1983:REDUX', 'short_name': '1983:REDUX', 'description': 'A roguelike brick breaker and paddle duel.', 'id': './', 'start_url': './', 'scope': './', 'display': 'fullscreen', 'display_override': ['fullscreen', 'standalone'], 'orientation': 'portrait', 'background_color': '#0d0728', 'theme_color': '#0d0728', 'categories': ['games'],
    'icons': [{'src': f'icons/icon-{s}.png', 'sizes': f'{s}x{s}', 'type': 'image/png', 'purpose': 'any'} for s in (192, 512)] + [{'src': 'icons/maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]}, indent=1))
files = ['./', 'manifest.webmanifest', 'fonts/DotGothic16.woff2', 'fonts/Jersey25.woff2', 'icons/icon-192.png', 'icons/icon-512.png'] + [f'{n}.js' for n in JS]
v = hashlib.sha256(b''.join((OUT / (f if f != './' else 'index.html')).read_bytes() for f in files)).hexdigest()[:10]
# A new build has a new version: it is fetched whole in the background and takes over the next time the game is opened.
(OUT / 'sw.js').write_text(f'''const V='redux-{v}',FILES={json.dumps(files)};
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{{cache:'reload'}})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('redux-')&&k!==V).map(k=>caches.delete(k)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(caches.match(e.request.mode==='navigate'?'./':e.request,{{cacheName:V,ignoreSearch:true}}).then(r=>r||fetch(e.request)))}});
''')
(OUT / '.nojekyll').write_text('')
print('built', v)
