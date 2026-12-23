/* Boleia: guarda o aplicativo no celular para abrir sem internet */
var CACHE = 'boleia-20261223133320';
var LEITURA = 'boleia-leitura-v1';
var BASE = ['./', './index.html', './config.js', './vendor/jspdf.umd.min.js', './ocr/tesseract.min.js',
            './manifest.webmanifest', './icone-192.png', './icone-512.png', './privacidade.html'];

/* O servidor pode redirecionar index.html para ./ : o navegador recusa abrir página com resposta redirecionada, então guarda uma cópia limpa */
function limpa(r){
  if (!r || !r.redirected) return Promise.resolve(r);
  return r.blob().then(function(b){ return new Response(b, { status:r.status, statusText:r.statusText, headers:r.headers }); });
}

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return Promise.all(BASE.map(function(u){
    return fetch(new Request(u, { cache:'reload' })).then(function(r){ if (!r.ok) throw new Error(u); return limpa(r); }).then(function(r){ return c.put(u, r); });
  })); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k.indexOf('boleia-') === 0 && k !== CACHE && k !== LEITURA; })
      .map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;           /* nuvem (Firebase) passa direto */
  /* Arquivos grandes da leitura do recibo: guardados na primeira vez e usados sempre do celular */
  if (/\/ocr\/(worker\.min\.js|tesseract-core[\w-]*\.wasm\.js|por\.traineddata\.gz)$/.test(url.pathname)){
    e.respondWith(caches.open(LEITURA).then(function(c){
      return c.match(req).then(function(g){
        return g || fetch(req).then(function(r){ if (r && r.ok) c.put(req, r.clone()); return r; });
      });
    }));
    return;
  }
  /* App: abre do celular na hora; se tiver internet, busca a versão nova para a próxima vez */
  /* só o endereço do próprio app vira index.html; a política de privacidade é outra página */
  var ehApp = req.mode === 'navigate' && /\/(index\.html)?$/.test(url.pathname);
  var chave = ehApp ? './index.html' : req;
  e.respondWith(caches.open(CACHE).then(function(c){
    return c.match(chave, { ignoreSearch:true }).then(function(g){
      /* no-cache: pergunta ao site se mudou, para não misturar versão velha do navegador com a nova */
      var rede = fetch(ehApp ? './index.html' : req.url, { cache:'no-cache', credentials:'same-origin' }).then(limpa).then(function(r){
        if (r && r.ok) c.put(chave, r.clone());
        return r;
      }).catch(function(){ return g; });
      if (g){ e.waitUntil(rede.catch(function(){})); return g; }
      return rede;
    });
  }));
});
