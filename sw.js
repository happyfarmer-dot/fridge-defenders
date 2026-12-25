const MIME={glb:'model/gltf-binary',webp:'image/webp',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',woff2:'font/woff2',js:'text/javascript'};
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{const ks=await caches.keys();await Promise.all(ks.filter(k=>k!=='fd-assets-v1').map(k=>caches.delete(k)));await clients.claim();})()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.origin!==location.origin) return;
  if(u.pathname.endsWith('/sw.js')) return;
  const m=u.pathname.match(/\.(glb|webp|jpe?g|png|woff2|js)$/i);
  if(!m) return;
  e.respondWith((async()=>{
    const cache=await caches.open('fd-assets-v1');
    const hit=await cache.match(e.request.url);
    if(hit) return hit;
    const r=await fetch(u.pathname+'.gz.b64');
    if(!r.ok) return r;
    const b64=(await r.text()).trim();
    const bin=atob(b64);
    const gz=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++) gz[i]=bin.charCodeAt(i);
    const stream=new Blob([gz]).stream().pipeThrough(new DecompressionStream('gzip'));
    const bytes=new Uint8Array(await new Response(stream).arrayBuffer());
    const resp=new Response(bytes,{headers:{'Content-Type':MIME[m[1].toLowerCase()]||'application/octet-stream'}});
    cache.put(e.request.url,resp.clone());
    return resp;
  })());
});
