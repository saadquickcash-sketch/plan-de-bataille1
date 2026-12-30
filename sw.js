var CACHE='pb-v25501';
var ASSETS=['./','index.html','revision.html','qcm.html','flashcards.html','outils.html','progres.html','examens.html','youssef.html','echecs.html','code.html','classe.html','premium.html','checkout.html','cashplus.png','code-editor.js','code-plus.js','premium.js','orient.js','scan.js','controle.js','controles-maths.js','controles-pc.js','figures.js','variants.js','copie-video.js','classe-ctrl.js','chess-lib.js','chess-app.js','chess-academy.js','chess-puzzles.js','chess-tactics.js','chess-legends.js','notify.js','streak.js','social.js','coach.js','brio-ai.js','brio-verify.js','brio-models.js','brio-intel.js','brio-vscript.js','brio-vplan.js','brio-scene.js','brio-router.js','brio-cognition.js','brio-reason.js','brio-visgen.js','brio-symbolic.js','brio-core.js','brio-knowledge.js','brio-render.js','brio-visual.js','brio-voice.js','brio-classe.js','brio-audio.js','brio-salle.js','brio-rec.js','brio-oeuvres.js','brio-figures.js','annot.js','katex/katex.min.js','katex/katex.min.css','sync.js','brio-inbox.js','brio-chat.js','hg-lecons.js','brio-memo.js','brio-video.js','mp4-muxer.min.js','promo/defi.jpg','promo/atelier.jpg','promo/ligue.jpg','atelier.js','oeuvres-cards.js','push-config.js','coran-learn.js','sf.js','styles.css','app.js','data.js','examens.js','data/regionaux-fr.js','data/regionaux-ar.js','data/regionaux-ei.js','data/regionaux-hg.js','exam-sheet.js','examens-sciences.js','exos_maths.js','exos_pc.js','oeuvres.js','oeuvres-analyse.js','auth.js','analytics.js','firebase-config.js','vendor/firebase/firebase-app-compat.js?v=10125','vendor/firebase/firebase-auth-compat.js?v=10125','vendor/firebase/firebase-firestore-compat.js?v=10125','manifest.json','icons/icon-192.png','icons/icon-512.png','icons/brio.svg','icons/favicon-32.png','icons/favicon-16.png','promo/accueil.jpg','promo/tuteur.jpg','promo/cours.jpg','promo/qcm.jpg','promo/cartes.jpg','promo/outils.jpg','promo/examens.jpg','promo/progres.jpg','promo/premium.jpg'];
/* Pages : Cloudflare sert « revision » pour « revision.html » (redirection 308). On range donc chaque page
   sous une clé normalisée, sans redirection enregistrée — sinon le navigateur refuse la page servie hors-ligne. */
var VER=CACHE.replace('pb-v',''), PLAIN=['mp4-muxer.min.js','lame.min.js','sf.js'];
/* v217 — site plus léger : seuls les pages et les scripts communs sont pré-téléchargés à chaque mise à jour.
   Les gros modules propres à une page (échecs, vidéo, examens, œuvres, éditeur…) sont mis en cache la première
   fois qu'on les utilise, et une copie « sans version » (cache brio-lazy) reste disponible hors-ligne après une
   mise à jour. Avant : ~6 Mo re-téléchargés par chaque élève à chaque nouvelle version ; maintenant ~2,5 Mo. */
var LAZY=['hg-data-1.js','hg-data-2.js','hg-data-3.js','hg-data-4.js','hg-data-5.js','isl-data-1.js','isl-data-2.js','isl-data-3.js','isl-data-4.js','isl-data-5.js','isl-data-6.js','fonts/amiri-quran-arabic.woff2','fonts/cairo-arabic-400.woff2','fonts/cairo-arabic-700.woff2','fonts/cairo-arabic-800.woff2','chess-lib.js','chess-app.js','chess-academy.js','chess-puzzles.js','chess-tactics.js','chess-legends.js','sf.js','variants.js','brio-video.js','mp4-muxer.min.js','examens.js','data/regionaux-fr.js','data/regionaux-ar.js','data/regionaux-ei.js','data/regionaux-hg.js','data/img-hg-casasettat-2024-doc4.png','exam-sheet.js','examens-sciences.js','exos_maths.js','exos_pc.js','oeuvres.js','oeuvres-analyse.js','oeuvres-cards.js','coran-learn.js','controles-maths.js','controles-pc.js','controle.js','copie-video.js','classe-ctrl.js','brio-salle.js','brio-rec.js','atelier.js','annot.js','figures.js','code-editor.js','code-plus.js','brio-memo.js','katex/katex.min.js','katex/katex.min.css','promo/defi.jpg','promo/atelier.jpg','promo/ligue.jpg','promo/tuteur.jpg','promo/cours.jpg','promo/qcm.jpg','promo/cartes.jpg','promo/outils.jpg','promo/examens.jpg','promo/progres.jpg','promo/premium.jpg'];
var LAZY_CACHE='brio-lazy';
function lazyKey(u){ var x=new URL(u); return x.origin+x.pathname; }
function pageKey(url){ var u=new URL(url, self.registration.scope); var p=u.pathname.replace(/\/index(\.html)?$/,'/').replace(/\.html$/,''); return u.origin+p; }
function isPage(u){ return /\.html$/.test(u) || u==='./' || u==='/'; }
function cleanResp(res){ if(!res || !res.redirected) return Promise.resolve(res); return res.blob().then(function(b){ return new Response(b,{status:res.status,statusText:res.statusText,headers:res.headers}); }); }
self.addEventListener('install',function(e){ e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(ASSETS.filter(function(u){ return LAZY.indexOf(u)<0; }).map(function(u){
      if(isPage(u)) return fetch(u,{cache:'no-cache'}).then(function(r){ if(!r.ok) return; return cleanResp(r).then(function(cr){ return c.put(pageKey(u), cr); }); }).catch(function(){});
      /* scripts et styles appelés avec ?v=NNN dans les pages : on les range sous cette même adresse (cache d'abord) */
      if(/\.(js|css)$/.test(u) && !/^katex\//.test(u) && PLAIN.indexOf(u)<0) return c.add(u+'?v='+VER).catch(function(){});
      return c.add(u).catch(function(){}); }));
  }).then(function(){return self.skipWaiting();})); });
self.addEventListener('activate',function(e){ e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.map(function(k){if(k!==CACHE && k!=='brio-meta' && k!==LAZY_CACHE && k.indexOf('brio-voice')!==0)return caches.delete(k);}));}).then(function(){return self.clients.claim();})); });
self.addEventListener('message',function(e){ if(e.data==='skipWaiting') self.skipWaiting(); });
// Réseau d'abord : toujours la dernière version en ligne ; le cache ne sert qu'hors-ligne.
self.addEventListener('fetch',function(e){ if(e.request.method!=='GET')return; var u=new URL(e.request.url); if(u.origin!==location.origin)return;
  if(/[?&]chk=/.test(u.search)) return;   // vérification de la mise en ligne (page Audience) : toujours le serveur, jamais le cache
  if(u.pathname.indexOf('/api/')===0) return; // API (TTS, chat, recherche) : réseau direct + cache edge Cloudflare, jamais mis en cache par le SW
  if(e.request.headers.has('range')) return;   // lecture vidéo/audio par morceaux : laissée au navigateur
  if(u.pathname.indexOf('/voix/')===0) return;   // modèle de la voix Brio : gardé par brio-voice.js (Cache Storage dédié), pas en double ici
  if(e.request.mode==='navigate'){
    /* « revision.html » est demandée directement sous sa forme « /revision » (pas de redirection Cloudflare). */
    var key=pageKey(e.request.url), direct=new URL(key); direct.search=u.search;
    var net=fetch(direct.href,{credentials:'same-origin',cache:'no-cache'}).then(function(res){
        if(res && res.ok && res.type==='basic'){ var rc=res.clone(); e.waitUntil(caches.open(CACHE).then(function(c){ return cleanResp(rc).then(function(cr){ return c.put(key, cr); }); }).catch(function(){})); }
        return res; });
    /* RÉSEAU D'ABORD pour les pages (v182) : l'élève a TOUJOURS la dernière version publiée.
       Le cache ne sert que si le réseau ne répond pas en 4 s (hors-ligne / connexion très lente). */
    var fromCache=function(){ return caches.open(CACHE).then(function(c){ return c.match(key).then(function(h){ return h || c.match(pageKey('./')); }); }); };
    e.respondWith(new Promise(function(resolve){ var done=false;
      var timer=setTimeout(function(){ fromCache().then(function(h){ if(!done && h){ done=true; resolve(cleanResp(h)); } }); }, 4000);
      net.then(function(res){ if(done) return; if(res && res.ok){ done=true; clearTimeout(timer); resolve(cleanResp(res)); return; } throw new Error('http'); })
        .catch(function(){ if(done) return; fromCache().then(function(h){ if(done) return; done=true; clearTimeout(timer); resolve(h ? cleanResp(h) : fetch(e.request).catch(function(){ return Response.error(); })); }); });
    }));
    return; }
  /* Fichiers versionnés (?v=172), polices, images, KaTeX : immuables pour cette version → cache d'abord (instantané) */
  var stat=/[?&]v=\d/.test(u.search) || /^\/(katex|promo|icons)\//.test(u.pathname) || /\.(woff2?|png|jpe?g|svg|webp|wasm)$/.test(u.pathname) || /\/mp4-muxer\.min\.js$/.test(u.pathname);
  if(stat){ e.respondWith(caches.match(e.request).then(function(hit){ return hit || caches.match(e.request,{ignoreSearch:/[?&]v=\d/.test(u.search) && false}); }).then(function(hit){
      if(hit) return hit;
      return fetch(e.request).then(function(res){ if(res && res.ok && res.type==='basic' && !res.redirected){ var rc=res.clone(), lz=LAZY.indexOf(u.pathname.slice(1))>=0 ? res.clone() : null; caches.open(CACHE).then(function(c){ c.put(e.request,rc); }).catch(function(){});
          if(lz) caches.open(LAZY_CACHE).then(function(c){ c.put(lazyKey(e.request.url), lz); }).catch(function(){}); } return res; })
        .catch(function(){ return caches.match(e.request,{ignoreSearch:true}).then(function(r){ return r || caches.open(LAZY_CACHE).then(function(c){ return c.match(lazyKey(e.request.url)); }); }).then(function(r){ return r || Response.error(); }); }); }));
    return; }
  e.respondWith( fetch(e.request).then(function(res){ if(res && res.ok && res.type==='basic' && !res.redirected){ var rc=res.clone(); caches.open(CACHE).then(function(c){c.put(e.request,rc);}).catch(function(){}); } return res; })
    .catch(function(){ return caches.match(e.request).then(function(r){ return r || caches.match(e.request,{ignoreSearch:true}); }).then(function(r){ return r || Response.error(); }); }) ); });

/* ===== Rappels quotidiens motivants (best-effort : Periodic Background Sync) ===== */
var BRIO_MSGS=[
 "Chaque jour compte. Un chapitre aujourd'hui, c'est un point de plus au Bac 💪",
 "Ta moyenne se construit maintenant. Ouvre Brio et avance un peu 🚀",
 "Les grands élèves ne sont pas les plus doués, mais les plus réguliers. À toi de jouer !",
 "10 minutes de révision valent mieux que 0. On s'y met ? 📚",
 "Le futur toi te remerciera pour l'effort d'aujourd'hui. Allez, un QCM rapide ?",
 "La régularité bat le talent. Reviens sur Brio et garde ton streak 🔥",
 "Un chapitre « à revoir » t'attend. Transforme-le en « maîtrisé » ✓",
 "Rêver de 17,5/20, c'est bien. Réviser pour l'obtenir, c'est mieux. On y va !",
 "Petit pas aujourd'hui, grand résultat en juin. Ouvre une leçon 🌱",
 "Ton cerveau est un muscle : entraîne-le un peu chaque jour 🧠",
 "Les maths et la physique n'attendent pas. 5 minutes suffisent pour commencer.",
 "Tu es plus proche de ton objectif qu'hier. Continue sur ta lancée !",
 "Une série d'exercices bien choisis > une heure à scroller. On révise ? ✍️",
 "Le succès aime les habitudes. Fais de Brio ton rendez-vous quotidien.",
 "Aujourd'hui est parfait pour maîtriser un nouveau chapitre. Lance-toi !",
 "Ne casse pas la chaîne 🔗 : reviens réviser et garde ta série intacte.",
 "Chaque exercice résolu est une victoire. Va en chercher une aujourd'hui 🏅",
 "La différence entre 14 et 17, c'est la constance. Prouve-la aujourd'hui.",
 "Un QCM par jour éloigne le stress de l'examen. Teste-toi maintenant !",
 "Ton objectif Bac se rapproche. Un chapitre de plus, une inquiétude de moins.",
 "Le meilleur moment pour réviser, c'était hier. Le deuxième meilleur, c'est maintenant ⏳",
 "Discipline aujourd'hui, liberté demain. Ouvre Brio et avance 🎯",
 "Tu as tout ce qu'il faut pour réussir. Il ne manque que 15 minutes de travail.",
 "Transforme « je réviserai » en « j'ai révisé ». Ça commence par un clic.",
 "Les points faibles d'aujourd'hui sont les forces de demain. Attaque-les !",
 "Reste sur ta trajectoire : un peu chaque jour, et le programme sera à toi.",
 "Un cours relu, une fiche parcourue, un QCM tenté — choisis-en un aujourd'hui.",
 "Fès t'attend en tête de classe. Le travail d'aujourd'hui t'y emmène 🌟",
 "Ne laisse pas un jour vide. Même 5 minutes font avancer ta préparation.",
 "Champion·ne du Bac se prépare en silence, jour après jour. À toi de jouer !"
];
/* ---- message personnalisé à partir de l'instantané écrit par notify.js ---- */
function brioLocalDay(t){ t=t||Date.now(); return new Date(t-new Date(t).getTimezoneOffset()*60000).toISOString().slice(0,10); }
async function brioSnap(){
  try{ var c=await caches.open('brio-meta'); var r=await c.match('snap'); if(r) return await r.json(); }catch(_){}
  try{ var c2=await caches.open('brio-meta'); var r2=await c2.match('lastVisit'); if(r2) return { day:(await r2.text()), streak:0, weak:[] }; }catch(_){}
  return null;
}
function brioPick(snap, now){
  now=now||Date.now();
  var today=brioLocalDay(now), yest=brioLocalDay(now-86400000), dayN=Math.floor(now/86400000), hr=new Date(now).getHours();
  var ref = snap ? (snap.act !== undefined ? snap.act : snap.day) : '';   /* jour du dernier VRAI travail (flamme) */
  var gap = ref ? Math.round((Date.parse(today)-Date.parse(ref))/86400000) : 99;
  var streak = (snap && snap.streak) || 0, weak = (snap && snap.weak) || [];
  if(snap && snap.rev>0) return { title:'🔁 '+(snap.rev>1?snap.rev+' rappels de 30 s t\'attendent':'Un rappel de 30 s t\'attend'), body:(snap.revT?'« '+snap.revT+' » : ':'')+'l\'essentiel + une question, juste au bon moment pour ne pas oublier.', url:'index.html?rappel=1' };
  if(gap===0) return { title:'Bravo, tu as révisé aujourd\'hui ✓', body:'Encore 10 minutes pour consolider ? Un QCM rapide fixe ce que tu as appris.', url:'qcm.html', studied:true };
  if(gap===1 && streak>=2) return { title:'🔥 Ta série de '+streak+' jours est en danger', body:(hr>=20?'Il reste peu de temps aujourd\'hui ! ':'')+'10 minutes suffisent pour la garder. Ouvre Brio et fais un petit exercice.', url:'revision.html' };
  if(snap && snap.coach && snap.coach.left>0 && dayN%2===0) return { title:'🎯 Ton programme du jour est prêt', body:snap.coach.left+' tâche'+(snap.coach.left>1?'s':'')+' choisie'+(snap.coach.left>1?'s':'')+' pour toi (≈ '+snap.coach.min+' min) : tes erreurs à revoir, ton chapitre à renforcer…', url:'index.html' };
  if(gap>=2 && gap<99) return { title:'Tu nous manques 👋', body:'Ça fait '+gap+' jours sans révision. Reprends en douceur : un QCM de 5 minutes, et c\'est reparti !', url:'qcm.html' };
  var pool=[];
  for(var i=0;i<3;i++) pool.push({ title:'Brio 📚', body:BRIO_MSGS[(dayN+i*7)%BRIO_MSGS.length], url:'revision.html' });
  if(weak.length){ var w=weak[dayN%weak.length]; pool.push({ title:'Un chapitre t\'attend 🎯', body:'« '+w+' » est encore marqué « à revoir ». Transforme-le en « maîtrisé » aujourd\'hui !', url:'revision.html' }); }
  pool.push({ title:'Devoir blanc ✍️', body:'Entraîne-toi en conditions réelles : un devoir blanc corrigé par l\'IA, même avec une photo de ta copie.', url:'examens.html' });
  pool.push({ title:'♞ Problème d\'échecs du jour', body:(snap&&snap.chess?'Ton classement : '+snap.chess+'. ':'')+'Un mat en 3 pour réveiller ton cerveau avant de réviser ?', url:'echecs.html' });
  return pool[dayN%pool.length];
}
async function brioShow(m){
  return self.registration.showNotification(m.title,{ body:m.body, icon:'icons/icon-192.png', badge:'icons/favicon-32.png', tag:'brio-daily', renotify:true, data:{ url:m.url||'revision.html' } });
}
/* Push du serveur de rappels : un navigateur exige d'afficher une notification à chaque push. */
self.addEventListener('push',function(e){
  e.waitUntil((async function(){
    var m=null, d=null;
    try{ if(e.data){ d=e.data.json(); } }catch(_){}
    /* notifications de CLASSE (messages, appels, devoirs…) */
    if(d && d.k && d.c){
      var call=d.k==='appel'||d.k==='test';
      try{ await brioMeta('lastPush', JSON.stringify({t:Date.now(),k:d.k,c:d.c})); }catch(_){}
      var list=await clients.matchAll({type:'window',includeUncontrolled:true}), vis=list.filter(function(c){ return c.visibilityState==='visible'; });
      vis.forEach(function(c){ try{ c.postMessage({type:'brio-cls',p:d}); }catch(_){} });
      /* Brio est à l'écran : pour un message, la page l'affiche elle-même ; pour un APPEL (ou un test),
         on montre TOUJOURS la vraie notification : c'est elle qui fait sonner et vibrer le téléphone. */
      if(vis.length && !call) return;
      try{ var n=+(await brioMeta('clsBadge')||0)+1; await brioMeta('clsBadge',n); if(self.navigator && self.navigator.setAppBadge) await self.navigator.setAppBadge(n); }catch(_){}
      return self.registration.showNotification(d.t||'Brio',{ body:d.b||'', icon:'icons/icon-192.png', badge:'icons/favicon-32.png', tag:d.g||('cls-'+d.c), renotify:true,
        vibrate: call?[220,110,220,110,700,450,220,110,220,110,700,450,220,110,220,110,900]:[140,70,140,70,320], requireInteraction:call, silent:false, timestamp:Date.now(),
        actions: call?[{action:'join',title:'🎙️ Rejoindre l’appel'},{action:'later',title:'Plus tard'}]:[{action:'open',title:'Ouvrir'}],
        data:{ url:d.u||('classe.html?classe='+d.c), cls:1 } });
    }
    if(d && d.title) m={ title:d.title, body:d.body||'', url:d.url||'revision.html' };
    if(!m){ var snap=await brioSnap(); m=brioPick(snap); }
    await brioShow(m); await brioMeta('notified', brioLocalDay());
  })());
});
/* ===== Rappels SANS serveur : Periodic Background Sync (Chrome/Edge, Brio installé) =====
   Le navigateur réveille Brio en arrière-plan plusieurs fois par jour (selon l'usage de l'appli).
   À chaque réveil : rappel seulement si l'élève n'a pas encore révisé, jamais la nuit,
   au plus 1 rappel normal + 1 « série en danger » le soir, et pastille sur l'icône. */
async function brioMeta(k, v){
  try{ var c=await caches.open('brio-meta');
    if(v===undefined){ var r=await c.match(k); return r? await r.text() : null; }
    await c.put(k, new Response(String(v))); }catch(_){ return null; }
}
async function brioDailyNudge(force){
  try{
    var now=Date.now(), hr=new Date(now).getHours(), today=brioLocalDay(now);
    var snap=await brioSnap(); var m=brioPick(snap, now);
    try{ if(self.navigator && self.navigator.setAppBadge){ if(m.studied) await self.navigator.clearAppBadge(); else await self.navigator.setAppBadge(1); } }catch(_){}
    if(m.studied && !force) return;
    if(!force && (hr<8 || hr>=22)) return;                                   /* jamais la nuit */
    var hours=(snap && snap.hours && snap.hours.length) ? snap.hours : [18,21];
    var first=Math.min.apply(null,hours);
    var last=await brioMeta('notified'), lastEve=await brioMeta('notifiedEve');
    var eve = hr>=Math.max(17, first) && /série/.test(m.title);              /* rappel du soir « série en danger » */
    if(!force){
      if(eve){ if(lastEve===today) return; }
      else {
        if(last===today) return;
        var gap = last ? Math.round((Date.parse(today)-Date.parse(last))/86400000) : 9;
        if(hr < first - 2 && gap < 2) return;                                  /* trop tôt : on attend l'heure choisie (sauf si 2 jours sans rappel) */
      }
    }
    await brioShow(m);
    await brioMeta('notified', today); if(eve) await brioMeta('notifiedEve', today);
  }catch(e){}
}
self.addEventListener('periodicsync',function(e){ if(e.tag==='brio-daily'){ e.waitUntil(brioDailyNudge(false)); } });
self.addEventListener('notificationclick',function(e){ e.notification.close(); if(e.action==='later') return;
  try{ if(e.notification.data && e.notification.data.cls){ brioMeta('clsBadge',0); if(self.navigator && self.navigator.clearAppBadge) self.navigator.clearAppBadge(); } }catch(_){}
  var url=(e.notification.data && e.notification.data.url) || 'revision.html';
  var target=new URL(url, self.registration.scope).href;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(function(list){
    for(var i=0;i<list.length;i++){ var c=list[i]; if('focus' in c){ try{ if('navigate' in c && c.url!==target) c.navigate(target); }catch(_){} return c.focus(); } }
    if(clients.openWindow) return clients.openWindow(target);
  })); });
