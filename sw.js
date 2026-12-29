// Serves saved copies first, refreshes them in the background (updates show on the next launch)
const CACHE='skyfall-v19';
const CORE=['./','index.html','firebase-lobby.js','clashmir.js','assets/images/name_entry_modal.png','assets/images/wood_screen_bg.jpg','assets/images/victory_defeat_backpanel.png','assets/images/player_profile_modal.png','assets/images/about_clashmir_modal.png','assets/images/audio_panel.png','assets/images/settings_panel.png','assets/images/exit_plaque.png','assets/images/exit_confirm.png','assets/images/leave_confirm.png','assets/images/rules_btn.png','assets/images/level_banner.png','assets/images/stock_active.png','assets/images/stock_empty.png','assets/images/rules_panel.webp','audio-manager.js','voice-manager.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','assets/clashmir_start.webp','assets/clashmir_modes.webp','assets/ui_title.webp','assets/portraits.webp'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;
 if(r.method!='GET'||r.headers.has('range')||new URL(r.url).origin!=location.origin)return;
 e.respondWith(caches.open(CACHE).then(async c=>{const hit=await c.match(r);
  const net=fetch(r).then(res=>{if(res.status==200)c.put(r,res.clone());return res});
  if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net}))});
