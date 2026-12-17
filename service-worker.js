const C='mdr-v1';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['dashboard.html','petrol.html','work.html','history.html','reports.html','css/style.css','js/config.js','js/database.js','js/app.js'])).then(()=>skipWaiting())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.url.includes('supabase.co'))return;e.respondWith(fetch(r).then(res=>{const copy=res.clone();caches.open(C).then(c=>c.put(r,copy));return res}).catch(()=>caches.match(r,{ignoreSearch:true})))});
