// game sudah pindah ke kampung-sosmed.noorpyz.cv: kosongkan simpanan file lama lalu berhenti
addEventListener('install',()=>skipWaiting());
addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('kampung'))await caches.delete(k);await registration.unregister()})()));
