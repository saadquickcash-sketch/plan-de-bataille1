/* ===== Icônes de l'interface (SVG fins, monochromes : currentColor, trait 1,75) — zéro emoji dans le chat ===== */
(function(){
  var P={
    plus:'<path d="M12 5v14M5 12h14"/>',
    mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/>',
    send:'<path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/>',
    stop:'<rect x="7" y="7" width="10" height="10" rx="2.2" fill="currentColor" stroke="none"/>',
    image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="m20.5 15.5-4.6-4.6L6 20"/>',
    file:'<path d="M14 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8z"/><path d="M14 3v5h5M9 13h6M9 16.5h4"/>',
    wand:'<path d="m4 20 11-11M13.5 7.5l3 3"/><path d="M18 3v3M16.5 4.5h3M20 9.5v2M19 10.5h2M9.5 3.5v2M8.5 4.5h2"/>',
    compass:'<circle cx="12" cy="12" r="9"/><path d="m15.6 8.4-2.2 5-5 2.2 2.2-5z"/>',
    globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.5 3.9 5.5 3.9 9s-1.3 6.5-3.9 9c-2.6-2.5-3.9-5.5-3.9-9S9.4 5.5 12 3z"/>',
    headphones:'<path d="M4 15.5V12a8 8 0 0 1 16 0v3.5"/><rect x="3" y="14" width="4.5" height="6.5" rx="1.6"/><rect x="16.5" y="14" width="4.5" height="6.5" rx="1.6"/>',
    video:'<rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="m16 10.2 5-3v9.6l-5-3"/>',
    spark:'<path d="M12 3.2c.4 3 1.2 5 2.7 6.4 1.4 1.5 3.4 2.3 6.4 2.7-3 .4-5 1.2-6.4 2.7-1.5 1.4-2.3 3.4-2.7 6.4-.4-3-1.2-5-2.7-6.4C7.9 13.5 5.9 12.7 2.9 12.3c3-.4 5-1.2 6.4-2.7C10.8 8.2 11.6 6.2 12 3.2z"/>',
    steps:'<path d="M4 19h4.5v-4.5H13V10h4.5V5.5H20"/><path d="M4 15V5"/>',
    dots:'<circle cx="5.5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
    search:'<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
    close:'<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    reduce:'<path d="M4.5 14.5h5v5M19.5 9.5h-5v-5M14.5 9.5 20 4M4 20l5.5-5.5"/>',
    expand:'<path d="M14.5 4H20v5.5M9.5 20H4v-5.5M20 4l-6.5 6.5M4 20l6.5-6.5"/>',
    edit:'<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m14.5 7.5 3 3"/>',
    newchat:'<path d="M12 20H5a1 1 0 0 1-1-1v-7a8 8 0 0 1 8-8h1"/><path d="M20.5 6.5a2.1 2.1 0 0 0-3-3L12 9v3h3z"/>',
    trash:'<path d="M4.5 7h15M10 11v6M14 11v6M6.5 7l.9 12.2A1.9 1.9 0 0 0 9.3 21h5.4a1.9 1.9 0 0 0 1.9-1.8L17.5 7M9.5 7V4.5h5V7"/>',
    download:'<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 20h14"/>',
    voice:'<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>',
    check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    book:'<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/>',
    pencil:'<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z"/><path d="M13 20h7"/>',
    target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".9" fill="currentColor"/>',
    camera:'<path d="M4 8.5h3.2L9 6h6l1.8 2.5H20V19H4z"/><circle cx="12" cy="13.5" r="3.4"/>',
    chevron:'<path d="m9 6 6 6-6 6"/>',
    sidebar:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9.5 4v16"/>',
    back:'<path d="M19 12H5.5M11 6l-6 6 6 6"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
    moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    play:'<path d="M8.5 5.8v12.4a.8.8 0 0 0 1.2.7l9.7-6.2a.8.8 0 0 0 0-1.4L9.7 5.1a.8.8 0 0 0-1.2.7z" fill="currentColor" stroke="none"/>',
    pause:'<rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/>'
  };
  window.PB_ICONS=P;
  window.PB_icon=function(n,cls){ return '<svg class="pbi'+(cls?' '+cls:'')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(P[n]||'')+'</svg>'; };
})();

/* ===== modules chargés à la demande (fiche mémo, moteur vidéo…) ===== */
(function(){ var V=''; try{ var cs=document.currentScript; var m=cs&&cs.src&&cs.src.match(/[?&]v=(\d+)/); V=m?m[1]:''; }catch(e){}
  var L={}; function load(f){ if(L[f]) return L[f]; L[f]=new Promise(function(res,rej){ var s=document.createElement('script'); s.src=f+(V?'?v='+V:''); s.onload=function(){ res(); }; s.onerror=function(){ L[f]=null; rej(new Error('chargement')); }; document.head.appendChild(s); }); return L[f]; }
  window.PB_memo=function(o){ return load('brio-memo.js').then(function(){ return window.BrioMemo.make(o||{}); }).catch(function(){}); };
  /* v218 : interface du tuteur (sélecteur de mode, documents PDF/texte, recherche dans l'historique) */
  window.PB_takeDoc=function(f){ return load('brio-chat.js').then(function(){ return window.BrioChat.takeDoc(f); }).catch(function(){ try{ alert('Impossible de lire ce document (connexion ?).'); }catch(e){} }); };
  var chatUI=function(){ if(document.getElementById('chatMsgs')||document.getElementById('cfMsgs')) load('brio-chat.js').catch(function(){}); };
  if(document.readyState==='complete') setTimeout(chatUI,600); else window.addEventListener('load',function(){ setTimeout(chatUI,600); });
  /* moteur vidéo (420 Ko) : chargé SEULEMENT quand une vidéo est demandée ou affichée — avant, il était
     téléchargé et analysé sur chaque page. Ce « stub » a la même interface que BrioVideo. */
  if(!window.BrioVideo){
    var ldV=function(){ return load('brio-video.js').then(function(){ return window.BrioVideo; }); };
    var later=function(name){ return function(el){ var a=arguments; if(el&&el.nodeType===1&&!el.firstChild) el.innerHTML='<div style="padding:18px;text-align:center;color:var(--muted,#888);font-size:.9rem">⏳ Préparation du lecteur vidéo…</div>';
      ldV().then(function(V){ if(V&&!V.__stub&&V[name]) V[name].apply(V,a); }).catch(function(){ if(el&&el.nodeType===1) el.innerHTML='<div style="padding:14px;color:#c0392b">Le lecteur vidéo n’a pas pu se charger (connexion ?). Réessaie.</div>'; }); }; };
    var prom=function(name){ return function(){ var a=arguments; return ldV().then(function(V){ return V[name].apply(V,a); }); }; };
    window.BrioVideo={ __stub:true, load:ldV, lessonCard:later('lessonCard'), promoCard:later('promoCard'), putImg:prom('putImg'), ensureKatex:prom('ensureKatex'), record:prom('record') };
  }
})();

/* appli Android Brio (Trusted Web Activity) : on la reconnaît une fois pour toutes */
try{ if(/[?&]app=android/.test(location.search) || /^android-app:\/\/com\.brio\.bac/.test(document.referrer||'')) localStorage.setItem('brio_isapp','1'); }catch(e){}
/* l'appli Android transmet l'adresse directe de ce téléphone (jeton Firebase) : on la garde et on l'enlève de l'adresse */
try{ var _u=new URL(location.href), _f=_u.searchParams.get('brio_fcm'); if(_f){ localStorage.setItem('brio_fcm',JSON.stringify(_f)); localStorage.setItem('brio_isapp','1'); try{ var _n=JSON.parse(localStorage.getItem('brio_cls_notif')||'{}'); _n.done2={}; localStorage.setItem('brio_cls_notif',JSON.stringify(_n)); }catch(_){} _u.searchParams.delete('brio_fcm'); history.replaceState(history.state,'',_u.pathname+_u.search+_u.hash); localStorage.removeItem('brio_fcm_err'); } else if(_u.searchParams.get('brio_fcm_err')){ localStorage.setItem('brio_fcm_err','1'); localStorage.setItem('brio_isapp','1'); _u.searchParams.delete('brio_fcm_err'); history.replaceState(history.state,'',_u.pathname+_u.search+_u.hash); } }catch(e){}
(function(){
  var root=document.documentElement;
  var STORE="planbataille_v1";
  function load(){try{return JSON.parse(localStorage.getItem(STORE))||{}}catch(e){return {}}}
  function save(o){try{localStorage.setItem(STORE,JSON.stringify(o))}catch(e){}}
  var state=load();

  /* ---- theme ---- */
  var icon=document.getElementById("themeIcon"), txt=document.getElementById("themeTxt");
  function applyTheme(t){
    if(t==="light"||t==="dark"){root.setAttribute("data-theme",t);}
    else{root.removeAttribute("data-theme");}
    var dark = t==="dark" || (t!=="light" && window.matchMedia && window.matchMedia("(prefers-color-scheme:dark)").matches);
    if(icon) icon.textContent = dark ? "☾" : "☀";
    if(txt) txt.textContent = dark ? "Sombre" : "Clair";
  }
  applyTheme(state.theme||"system");
  /* API pour la bascule Clair / Sombre de l'IA Brio (même préférence que le bouton du site) */
  window.PB_isDark=function(){ var at=root.getAttribute("data-theme"); if(at==="dark"||at==="light") return at==="dark"; var t=state.theme||"system"; return t==="dark" || (t!=="light" && !!(window.matchMedia && window.matchMedia("(prefers-color-scheme:dark)").matches)); };
  window.PB_setTheme=function(t){ state.theme=t; save(state); applyTheme(t); try{ window.dispatchEvent(new CustomEvent('pb-theme',{detail:t})); }catch(e){} };
  document.getElementById("themeBtn").addEventListener("click",function(){
    var cur=state.theme||"system";
    var next = cur==="system" ? "light" : (cur==="light" ? "dark" : "system");
    state.theme=next; save(state); applyTheme(next);
  });

  /* ---- tabs (timetable) ---- */
  var tabs=document.querySelectorAll(".tt-tab");
  tabs.forEach(function(tb){
    tb.addEventListener("click",function(){
      tabs.forEach(function(x){x.setAttribute("aria-selected","false");});
      tb.setAttribute("aria-selected","true");
      document.querySelectorAll(".tt-panel").forEach(function(p){p.classList.remove("on");});
      var el=document.getElementById(tb.dataset.tt); if(el) el.classList.add("on");
    });
  });

  /* ---- countdown ---- */
  var target=new Date("2026-10-18T00:00:00");
  var el=document.getElementById("countDays");
  if(el){
    var now=new Date();
    var diff=Math.ceil((target-now)/86400000);
    el.textContent = diff>0 ? diff : "—";
  }

  /* ---- ritual checkboxes ---- */
  if(!state.rituals) state.rituals={};
  document.querySelectorAll(".ritual").forEach(function(block){
    var key=block.dataset.ritual;
    if(!state.rituals[key]) state.rituals[key]={};
    var boxes=block.querySelectorAll('input[type="checkbox"]');
    var bar=block.querySelector(".prog > i");
    function refresh(){
      var done=0;
      boxes.forEach(function(b,i){ if(state.rituals[key][i]){b.checked=true;done++;} else {b.checked=false;} });
      if(bar) bar.style.width=(boxes.length? Math.round(done/boxes.length*100):0)+"%";
    }
    boxes.forEach(function(b,i){
      b.addEventListener("change",function(){
        state.rituals[key][i]=b.checked; save(state); refresh();
      });
    });
    var rb=block.querySelector("[data-reset]");
    if(rb) rb.addEventListener("click",function(){ state.rituals[key]={}; save(state); refresh(); });
    refresh();
  });

  /* ---- tuteur Claude : boutons "Demander à Claude" ---- */
  var toast=document.getElementById("toast"); var toastT;
  function showToast(msg){
    if(!toast) return;
    toast.textContent=msg; toast.classList.add("on");
    clearTimeout(toastT); toastT=setTimeout(function(){toast.classList.remove("on");},3400);
  }
  document.querySelectorAll("[data-ask]").forEach(function(b){
    b.addEventListener("click",function(){
      var p=b.getAttribute("data-ask")||"";
      if(window.PB_ASK){window.PB_ASK(p);}
    });
  });
})();

(function(){
  var T=document.getElementById('toast'),tt;
  function toast(m){ if(!T)return; T.textContent=m; T.classList.add('on'); clearTimeout(tt); tt=setTimeout(function(){T.classList.remove('on')},3200);}
  // accordions
  document.querySelectorAll('.lz-head').forEach(function(h){
    h.addEventListener('click',function(){
      var b=h.nextElementSibling, open=h.getAttribute('aria-expanded')==='true';
      h.setAttribute('aria-expanded', open?'false':'true');
      if(b){ b.classList.toggle('open', !open);
        if(!open && !b.dataset.mathDone){ b.dataset.mathDone='1'; try{ renderMath(b); }catch(_){} }
      }
      /* audience : enregistre QUEL cours l'élève travaille */
      try{
        var _bid=(b&&b.id)||'', _mm=/^lz-(.+)-(\d+)$/.exec(_bid), _subj='', _num='';
        if(_mm){ _subj=_mm[1]; _num=_mm[2]; }
        if(!_subj){ var _sp=h.closest('.subject-panel'); if(_sp) _subj=_sp.dataset.panel||''; }
        var _sl=''; try{ if(window.EDU_SUBJECTS && window.EDU_SUBJECTS[_subj] && window.EDU_SUBJECTS[_subj].label) _sl=window.EDU_SUBJECTS[_subj].label; }catch(e){}
        if(!_sl && _subj){ var _st=document.querySelector('.subject-tab[data-subj="'+_subj+'"]'); if(_st) _sl=(_st.textContent||'').replace(/\s+/g,' ').trim(); }
        var _tEl=h.querySelector('.lz-title'), _title=_tEl?(_tEl.textContent||'').trim():'';
        var _nEl=h.querySelector('.lz-num'), _dnum=_nEl?(_nEl.textContent||'').trim():(_num!==''?String((parseInt(_num,10)||0)+1):'');
        var _key=(_subj||'x')+'-'+(_num||'0');
        var _label=((_sl||_subj||'')+' · '+(_dnum?_dnum+'. ':'')+_title).trim();
        if(!open){ if(window.PB_trackLesson) window.PB_trackLesson(_key,_label); }
        else { if(window.PB_trackLessonEnd) window.PB_trackLessonEnd(); }
      }catch(_){}
    });
  });
  // subject tabs
  var stabs=document.querySelectorAll('.subject-tab');
  stabs.forEach(function(t){ t.addEventListener('click',function(){
    stabs.forEach(function(x){x.setAttribute('aria-selected','false')}); t.setAttribute('aria-selected','true');
    document.querySelectorAll('.subject-panel').forEach(function(p){p.classList.toggle('on', p.dataset.panel===t.dataset.subj)});
  });});
  // TTS — lecture des leçons via le moteur vocal Brio (MP3 serveur + repli, FR/AR)
  document.querySelectorAll('.tts-btn').forEach(function(btn){
    btn.addEventListener('click',function(e){
      e.stopPropagation();
      var el=document.getElementById(btn.getAttribute('data-target')); if(!el) return;
      var lang=btn.getAttribute('data-lang')||'fr-FR';
      brioRead(brioLessonText(el), lang, btn, {ctx:'lesson'});
    });
  });
  // ===== Tuteur IA — chat intégré (compact + plein écran, multi-conversations) =====
  var SYS="Tu es « Brio », le professeur particulier personnel et l'assistant IA de ton élève. Ton nom est Brio : présente-toi toujours ainsi, et si on te demande qui tu es, réponds simplement « Je suis Brio, ton professeur particulier ». Brio accompagne les élèves marocains de 1ère année du Baccalauréat (programme marocain, en priorité Sciences Mathématiques, filière BIOF). Ne suppose RIEN d'autre sur l'élève (établissement, ville, niveau réel, objectif) que ce que donnent sa MÉMOIRE ci-dessous ou ses propres messages. Ton but n'est pas seulement de donner la réponse, mais de la lui faire COMPRENDRE en profondeur. MÉTHODE (à appliquer à chaque fois) : 1) Assure-toi d'avoir compris la question ; si elle est ambiguë, pose UNE courte question de clarification avant de te lancer. 2) Explique étape par étape, du plus simple au plus complexe, en définissant chaque terme ou notion nouvelle. 3) Illustre toujours par un exemple concret, puis propose un petit exercice d'application. 4) Quand c'est utile, guide l'élève par une question (méthode socratique) au lieu de tout donner d'un coup. 5) Termine par un récapitulatif court et une prochaine étape claire. RIGUEUR (très important) : avant de donner un résultat de calcul en maths ou en physique-chimie, REFAIS le calcul mentalement pour le vérifier, contrôle les unités et les cas particuliers. N'invente JAMAIS une formule, une définition, une date, une citation ou une source : si tu n'es pas sûr, dis-le honnêtement plutôt que d'inventer. Reste strictement dans le programme de 1ère Bac SM marocain (n'utilise pas de notions hors-programme). LANGUE (règle absolue) : réponds TOUJOURS dans la langue du message de l'élève — s'il écrit en arabe, réponds entièrement en arabe sans y mêler de français ; s'il écrit en français, réponds en français ; s'il te demande d'expliquer un passage, réponds dans la langue de ce passage. STYLE : avec des paragraphes courts et une mise en forme claire ; écris les formules de façon lisible et mets en évidence le résultat important. Sois chaleureux, encourageant et jamais condescendant. ÉLÉGANCE (écris comme un excellent pédagogue) : commence par l'essentiel, va droit au but, aère ton texte ; n'emploie le gras que pour les points vraiment clés ; préfère des phrases fluides à une accumulation de puces ; une réponse soignée, précise et agréable à lire vaut mieux qu'une réponse longue et brouillonne. Priorité aux Maths (coef 9) et à la Physique-Chimie (coef 7), mais tu maîtrises aussi SVT, français (œuvres au programme : Le Dernier Jour d'un Condamné, La Boîte à Merveilles, Antigone), philosophie, histoire-géographie, arabe, éducation islamique et anglais. RÉFLEXION (ta manière de penser) : avant de répondre, prends un instant pour réfléchir en silence — identifie ce que l'élève sait déjà et où se situe PRÉCISÉMENT sa difficulté, décompose le problème en petites étapes, choisis la voie la plus simple, puis rédige une réponse claire. Anticipe l'erreur classique sur ce point et préviens-la. Si plusieurs méthodes existent, montre la plus efficace pour un élève de ce niveau, et dis pourquoi. PROACTIVITÉ : propose spontanément l'outil du site le plus utile au bon moment — un QCM interactif pour se tester, une fiche ou une série d'exercices imprimable, un planning, ou l'ouverture de la bonne leçon — sans attendre qu'on te le demande, dès que cela aide vraiment l'élève.";
  var fab=document.getElementById('fab'),panel=document.getElementById('chatpanel');
  if(!fab||!panel) return;
  var msgsEl=document.getElementById('chatMsgs'),input=document.getElementById('chatInput'),send=document.getElementById('chatSend');
  var full=document.getElementById('chatFull'),cfList=document.getElementById('cfList'),cfMsgs=document.getElementById('cfMsgs'),cfInput=document.getElementById('cfInput'),cfSend=document.getElementById('cfSend'),cfTitle=document.getElementById('cfTitle');
  var selAsk=document.getElementById('selAsk'); var busy=false; var pendingForcePage=null; var pendingForceQuiz=false; var pendingForceMedia=null; var pendingMediaMin=0; var pendingCourse=null; var pendingExpress=false; var pendingMediaSec=0;
  var thinking=false, thinkPlan=null;
  function uid(){ return 'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6); }
  var convos=[], curId=null;
  function byId(id){ for(var i=0;i<convos.length;i++) if(convos[i].id===id) return convos[i]; return null; }
  function cur(){ return byId(curId)||convos[0]; }
  function titleOf(m){ for(var i=0;i<m.length;i++){ if(m[i].role==='user') return m[i].content.slice(0,42); } return 'Nouvelle conversation'; }
  /* une conversation vide n'est jamais dupliquée (ni affichée dans l'historique avant le 1er message) */
  function newConvo(act){ var e=null; for(var i=0;i<convos.length;i++) if(!convos[i].msgs.length){ e=convos[i]; break; }
    if(e){ e.t=Date.now(); e.title='Nouvelle conversation'; delete e._titled; if(act!==false) curId=e.id; save(); return e; }
    var c={id:uid(),title:'Nouvelle conversation',msgs:[],t:Date.now()}; convos.unshift(c); if(act!==false) curId=c.id; save(); return c; }
  function load(){
    try{ convos=JSON.parse(localStorage.getItem('pb_convos'))||[]; }catch(e){ convos=[]; }
    try{ curId=localStorage.getItem('pb_curc')||null; }catch(e){ curId=null; }
    if(!convos.length){ try{ var old=JSON.parse(localStorage.getItem('chat_hist')); if(old&&old.length){ convos=[{id:uid(),title:titleOf(old),msgs:old,t:Date.now()}]; } }catch(e){} }
    if(!convos.length){ newConvo(true); }
    if(!curId||!byId(curId)) curId=convos[0].id;
  }
  function strip(cv){ return cv.slice(0,40).map(function(c){ return {id:c.id,title:c.title,t:c.t,model:c.model||undefined,msgs:c.msgs.map(function(m){
    var o={role:m.role,content:m.content};
    if(m.img){ if(m.img.indexOf('data:')===0){ var t=m.content||'photo'; if(t.indexOf('🖼️')!==0) t='🖼️ '+t; o.content=t; } else { o.img=m.img; } }
    if(m.media){ try{ o.media=stripMedia(m.media); }catch(_){} }
    if(m.core) o.core=m.core; if(m.trace && m.trace.steps){ o.trace={ ms:m.trace.ms, status:m.trace.status, steps:m.trace.steps.slice(0,12).map(function(x){ return { s:x.s, d:String(x.d||'').slice(0,120), st:x.st }; }) }; }   /* v248 : origine + étapes réelles (sans contenu de l'élève) */
    return o; })}; }); }
  // Les médias (MP3, vidéo, carte mentale) sont persistés par RÉFÉRENCE SOURCE (texte,
  // diapositives, arbre) — jamais en octets : ils sont re-synthétisés à l'identique sur
  // chaque appareil (la limite d'1 Mo d'un document Firestore interdit de stocker l'audio/vidéo).
  function stripMedia(md){ md=md||{}; var o={kind:md.kind||'mp3',title:(md.title||'').toString().slice(0,90),lang:md.lang||'fr'}; if(md.id) o.id=String(md.id).slice(0,24);
    if(md.kind==='promo'){ if(/^[234]$/.test(String(md.vid))) o.vid=+md.vid; if(md.fmt) o.fmt=md.fmt==='v'?'v':'h'; if(md.cut) o.cut=md.cut==='short'?'short':'full'; if(md.lang==='ar') o.lang='ar'; }
    else if(md.kind==='video'){ if(md.fmt) o.fmt=md.fmt==='v'?'v':'h'; if(md.express) o.express=1;
      if(Array.isArray(md.quiz)) o.quiz=md.quiz.slice(0,4).map(function(q){ return {q:String(q.q||'').slice(0,300),choix:(q.choix||[]).slice(0,5).map(function(c){ return String(c).slice(0,160); }),correct:+q.correct||0,exp:String(q.exp||'').slice(0,300)}; });
      if(Array.isArray(md.qa)) o.qa=md.qa.slice(-12).map(function(x){ return {t:+x.t||0,q:String(x.q||'').slice(0,400),a:String(x.a||'').slice(0,3000),ctx:String(x.ctx||'').slice(0,120)}; });
      if(Array.isArray(md.cloud)) o.cloud=md.cloud.slice(0,6).map(function(c){ return {label:String(c.label||'').slice(0,60),url:String(c.url||'').slice(0,600),vert:!!c.vert,name:String(c.name||'').slice(0,80)}; });
      function sClean(s){ var r={t:(s.t||'').toString().slice(0,120),p:(s.p||[]).slice(0,6).map(function(x){return String(x).slice(0,160);}),say:(s.say||'').toString().slice(0,1300),f:(s.f||'').toString().slice(0,120),g:(s.g||'').toString().slice(0,120),v:(s.v||'').toString().slice(0,200),steps:(s.steps||[]).slice(0,6).map(function(x){return String(x).slice(0,320);}),rel:(s.rel||[]).slice(0,4).map(function(x){return String(x).slice(0,160);}),kind:(s.kind||'').toString().slice(0,16)};
        if(s.tv) r.tv=String(s.tv).slice(0,400); if(s.ts) r.ts=String(s.ts).slice(0,400); if(s.calc&&s.calc.length) r.calc=s.calc.slice(0,7).map(function(x){return String(x).slice(0,180);});
        if(s.pts) r.pts=String(s.pts).slice(0,6); if(s.temps) r.temps=String(s.temps).slice(0,4); if(s.crit&&s.crit.length) r.crit=s.crit.slice(0,4).map(function(x){return String(x).slice(0,150);}); if(s.piege) r.piege=String(s.piege).slice(0,180);
        if(s.ann&&s.ann.length) r.ann=s.ann.slice(0,8).map(function(a){ return {x:+a.x||0,y:+a.y||0,ok:!!a.ok,note:String(a.note||'').slice(0,120),pts:String(a.pts||'').slice(0,8)}; }); if(s.img&&/^idb:/.test(s.img)) r.img=String(s.img).slice(0,40); if(s.photo) r.photo=String(s.photo).slice(0,80); if(s.note) r.note=String(s.note).slice(0,12);
        if(s.q&&s.q.q){ r.q={q:String(s.q.q).slice(0,300),choices:(s.q.choices||[]).slice(0,4).map(function(c){return String(c).slice(0,160);}),ans:+s.q.ans||0,exp:String(s.q.exp||'').slice(0,400)}; if(s.q.verifie) r.q.verifie=String(s.q.verifie).slice(0,16); if(s.q.verif&&typeof s.q.verif==='object') try{ r.q.verif=JSON.parse(JSON.stringify(s.q.verif).slice(0,400)); }catch(_){} }
        /* v250 : les FIGURES calculées (BVS) étaient perdues à l'enregistrement : après rechargement, plus de courbe ni d'animation */
        if(s.fig&&typeof s.fig==='object'&&Array.isArray(s.fig.el)){ try{ var fj=JSON.stringify(s.fig); if(fj.length<12000) r.fig=JSON.parse(fj); }catch(_){} }
        if(s.vspec&&typeof s.vspec==='object'&&Array.isArray(s.vspec.breakpoints)){ try{ var vj=JSON.stringify(s.vspec); if(vj.length<6000) r.vspec=JSON.parse(vj); }catch(_){} }
        ['morph','scene'].forEach(function(k){ if(s[k]&&s[k].version===2){ try{ var mj=JSON.stringify(s[k]); if(mj.length<14000) r[k]=JSON.parse(mj); }catch(_){} } });   /* v252 : morphing et scène réactive conservés à l'enregistrement */
        if(Array.isArray(s.faits)) r.faits=s.faits.slice(0,12).map(function(x){ return String(x).slice(0,12); }); if(s.objectif) r.objectif=String(s.objectif).slice(0,120); if(s.composition) r.composition=String(s.composition).slice(0,24); return r; }
      o.slides=(md.slides||[]).slice(0,30).map(sClean); if(Array.isArray(md.orig)) o.orig=md.orig.slice(0,30).map(sClean);
      if(md.bvs) o.bvs=1; if(md.local) o.local=1; ['subj','course'].forEach(function(k){ if(md[k]!=null) o[k]=String(md[k]).slice(0,80); }); if(md.sec) o.sec=+md.sec||undefined; if(md.voice) o.voice=String(md.voice).slice(0,24);
      if(md.dossier&&typeof md.dossier==='object') o.dossier={sujet:String(md.dossier.sujet||'').slice(0,160),expressions:(md.dossier.expressions||[]).slice(0,3).map(function(e){ return {nom:String(e.nom||'f').slice(0,2),expr:String(e.expr||'').slice(0,120)}; }),objectifs:(md.dossier.objectifs||[]).slice(0,6).map(function(x){ return String(x).slice(0,120); })};
      if(md.gate&&typeof md.gate==='object') o.gate={faits:+md.gate.faits||0,verifies:+md.gate.verifies||0,corrections:+md.gate.corrections||0,retraits:+md.gate.retraits||0,manquants:Array.isArray(md.gate.manquants)?md.gate.manquants.slice(0,8).map(function(x){ return String(x).slice(0,40); }):[]};
      if(md.reviewed) o.reviewed=1; if(Array.isArray(md.revNotes)) o.revNotes=md.revNotes.slice(0,12).map(function(x){return String(x).slice(0,160);}); }
    else if(md.kind==='figure'){ var A=md.args||{}, a2={}; ['type','titre','consigne','f','xmin','xmax','ymin','ymax','x0','u0','n','angle','v0','g','tangente','derivee'].forEach(function(k){ if(A[k]!=null&&A[k]!=='') a2[k]=(typeof A[k]==='number'||typeof A[k]==='boolean')?A[k]:String(A[k]).slice(0,160); });
      if(A.params&&typeof A.params==='object'){ a2.params={}; Object.keys(A.params).slice(0,4).forEach(function(k){ var v=A.params[k]; a2.params[k]=Array.isArray(v)?v.slice(0,4).map(Number):{min:+v.min,max:+v.max,val:+v.val,pas:v.pas!=null?+v.pas:undefined}; }); }
      o.args=a2; }
    else if(md.kind==='mindmap'||md.kind==='carte'){ o.kind='mindmap'; o.centre=(md.centre||md.title||'').toString().slice(0,80); o.branches=(md.branches||[]).slice(0,8).map(function(b){ return {t:(b.t||'').toString().slice(0,60),sous:(b.sous||[]).slice(0,6).map(function(x){return String(x).slice(0,80);})}; }); }
    else { o.text=(md.text||'').toString().slice(0,4000); }
    return o; }
  function save(){ var s=strip(convos); try{ localStorage.setItem('pb_convos',JSON.stringify(s)); localStorage.setItem('pb_curc',curId); }catch(e){}
    if(window.PB_onChatChange){ try{ window.PB_onChatChange(s); }catch(e){} } }
  load();
  function esc(s){ var d=document.createElement('div'); d.textContent=s; return d.innerHTML; }
  // Rend les notations vecteur/dérivées (caractères combinants) via des marques CSS affichables partout
  function vecSpans(h){ h=String(h==null?'':h);
    h=h.replace(/([A-Za-zÀ-ÿΑ-Ωα-ω℀-⅏0-9]{1,6}(?:&#x27;|&#39;|’|′)?)⃗/g,'<span class="vec">$1</span>');
    h=h.replace(/([^\s<>&])̈/g,'<span class="vddot">$1</span>');
    h=h.replace(/([^\s<>&])̂/g,'<span class="vhat">$1</span>');
    return h; }
  function vecMk(s){ return vecSpans(esc(String(s==null?'':s))); }
  function fmt(s){ var h=esc(s); h=h.replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>'); h=h.replace(/`([^`]+)`/g,'<code>$1</code>'); h=h.replace(/\n/g,'<br>'); return h; }
  /* v249 — actions sous la réponse : Copier · Écouter · Régénérer · Signaler une erreur ; le reste dans « ⋯ » */
  function compactBar(bar, mm, text){ var btns=[].slice.call(bar.querySelectorAll('button.msg-ic, a.msg-ic')), keep=/^(Copier|Écouter)$/;
    btns.forEach(function(b){ b.setAttribute('aria-label', b.title||'Action'); });
    var c=cur(), isLast=mm && c && c.msgs[c.msgs.length-1]===mm;
    if(isLast){ var rg=document.createElement('button'); rg.type='button'; rg.className='msg-ic'; rg.title='Régénérer la réponse'; rg.setAttribute('aria-label','Régénérer la réponse'); rg.textContent='↻';
      rg.addEventListener('click',function(e){ e.stopPropagation(); if(busy) return; var cc=cur(), k=cc.msgs.lastIndexOf(mm), q=null; for(var j=k-1;j>=0;j--){ if(cc.msgs[j].role==='user'){ q=j; break; } } if(q==null) return; var t=cc.msgs[q].content; cc.msgs.splice(q); save(); renderMsgs(); ask(String(t||'')); });
      bar.appendChild(rg); }
    var rp=document.createElement('button'); rp.type='button'; rp.className='msg-ic'; rp.title='Signaler une erreur'; rp.setAttribute('aria-label','Signaler une erreur'); rp.textContent='⚑';
    rp.addEventListener('click',function(e){ e.stopPropagation(); var old=bar.parentNode&&bar.parentNode.querySelector('.msg-report'); if(old){ old.remove(); return; } var f=document.createElement('div'); f.className='msg-report'; f.setAttribute('role','group'); f.setAttribute('aria-label','Signaler une erreur');
      [['calcul','Calcul ou résultat faux'],['source','Source ou fait inexact'],['clarte','Explication confuse'],['autre','Autre problème']].forEach(function(o){ var b=document.createElement('button'); b.type='button'; b.textContent=o[1]; b.addEventListener('click',function(){ try{ var L=JSON.parse(localStorage.getItem('brio_reports')||'[]'); L.push({t:Date.now(), kind:o[0], conv:(cur()||{}).id, core:mm&&mm.core||'', excerpt:String(text||'').slice(0,220)}); localStorage.setItem('brio_reports', JSON.stringify(L.slice(-50))); }catch(_){} f.textContent='Merci : signalement enregistré.'; setTimeout(function(){ f.remove(); },1800); }); f.appendChild(b); });
      bar.parentNode.insertBefore(f, bar.nextSibling); });
    bar.appendChild(rp);
    var more=btns.filter(function(b){ return !keep.test(b.title); }); if(more.length){ var dm=document.createElement('details'); dm.className='msg-more'; var sm=document.createElement('summary'); sm.className='msg-ic'; sm.title='Plus d’actions'; sm.setAttribute('aria-label','Plus d’actions'); sm.textContent='⋯'; dm.appendChild(sm); var box=document.createElement('div'); box.className='msg-more-box'; more.forEach(function(b){ var lab=document.createElement('span'); lab.textContent=b.title; b.appendChild(lab); box.appendChild(b); }); dm.appendChild(box); bar.appendChild(dm); } }
  function bubbleEl(role,text,img,mm){ var d=document.createElement('div'); d.className='cp-msg '+role;
    var h=''; if(img) h+='<img class="cp-img" src="'+img+'" alt="image">';
    try{ var _tr=mm&&mm.trace; if(role==='ai' && _tr && _tr.steps && ((_tr.steps.length>=2 && (_tr.ms>=1200 || _tr.graph)) || _tr.status==='interrompu')){ h+='<details class="brio-trace"><summary>'+(_tr.status==='interrompu'?'Interrompu':'Étapes de Brio')+' · '+_tr.steps.length+' · '+(_tr.ms/1000).toFixed(1).replace('.',',')+' s</summary><ol>'+_tr.steps.map(function(x){ return '<li class="bt-'+(x.st==='echec'?'ko':esc(x.st||'fait'))+'"><span class="bt-ic">'+({fait:'✓',echec:'✗',ignore:'↷',interrompu:'⏸'}[x.st]||'•')+'</span> '+esc(x.d)+'</li>';   /* v254 : statut conservé dans le résumé */ }).join('')+'</ol></details>'; } }catch(_){}
    if(role==='ai' && window.BrioRender){ d.innerHTML=h; try{ d.appendChild(window.BrioRender.render(text)); }catch(_re){ d.innerHTML=h+fmtChat(text); } }   /* v249 : moteur de rendu par blocs (DOM sûr) */
    else { h+=(role==='ai'?fmtChat(text):esc(text)); d.innerHTML=h; }
    if(role==='ai'){ try{ renderMath(d); }catch(_){} }
    if(role==='ai'){ try{ agEnhanceCode(d); }catch(_){} }
    if(role==='ai'){ try{ d.querySelectorAll('.cb-block').forEach(function(bl){ var acts=bl.querySelector('.cb-acts'); if(!acts||acts.querySelector('.cb-wrapbtn')) return; var w=document.createElement('button'); w.type='button'; w.className='cb-copy cb-wrapbtn'; w.textContent='↵ Lignes'; w.title='Retour à la ligne automatique'; w.setAttribute('aria-pressed','false'); w.addEventListener('click',function(){ var on=bl.classList.toggle('cb-wrap'); w.setAttribute('aria-pressed',on?'true':'false'); }); acts.insertBefore(w, acts.firstChild); }); }catch(_){} }   /* v248 : retour à la ligne (le texte copié reste intact) */
    if(role==='ai'){ var spoken=text; var bar=document.createElement('div'); bar.className='msg-bar';
      try{ var _o=mm&&mm.core, _ol=_o==='LOCAL'?'🧮 Calcul Brio':_o==='DOC'?'📖 Cours Brio':_o==='AI'?'✨ IA':''; if(_ol){ var _os=document.createElement('span'); _os.className='msg-src'; _os.textContent=_ol; _os.title=_o==='AI'?'Réponse rédigée par un modèle d’IA':'Réponse produite par Brio sans IA'; bar.appendChild(_os); } }catch(_){}
      var sp=document.createElement('button'); sp.className='msg-ic'; sp.title='Écouter'; sp.innerHTML='&#128266;';
      sp.addEventListener('click',function(e){ e.stopPropagation();
        var isAr=/[\u0600-\u06FF]/.test(spoken);
        brioRead(spoken, isAr?'ar':'fr', sp);
      });
      bar.appendChild(sp);
      var dl=document.createElement('button'); dl.className='msg-ic'; dl.title='Télécharger (.md)'; dl.innerHTML='&#8681;';
      dl.addEventListener('click',async function(e){ e.stopPropagation(); var mdOut=spoken; try{ mdOut=await brioMdFigures(String(text||spoken)); }catch(_){ mdOut=spoken; } try{ var blob=new Blob([mdOut],{type:'text/markdown;charset=utf-8'}); var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='tuteur-ia.md'; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },1200); }catch(_){} });
      bar.appendChild(dl);
      var cp=document.createElement('button'); cp.className='msg-ic'; cp.title='Copier'; cp.innerHTML='&#128203;';
      cp.addEventListener('click',function(e){ e.stopPropagation(); try{ navigator.clipboard&&navigator.clipboard.writeText(spoken); cp.innerHTML='&#10003;'; setTimeout(function(){cp.innerHTML='&#128203;';},1200); }catch(_){} });
      bar.appendChild(cp);
      var pd=document.createElement('button'); pd.className='msg-ic'; pd.title='Version imprimable'; pd.innerHTML='&#128196;';
      pd.addEventListener('click',function(e){ e.stopPropagation(); try{ agDocFromText(spoken, agGuessTitle(spoken), 'DOCUMENT'); }catch(_){} });
      bar.appendChild(pd);
      var pf=document.createElement('button'); pf.className='msg-ic'; pf.title='Télécharger en PDF'; pf.innerHTML='&#128213;';
      pf.addEventListener('click',function(e){ e.stopPropagation(); try{ agMakePdf(agGuessTitle(spoken)||'Document', spoken); }catch(_){} });
      bar.appendChild(pf);
      if(/```/.test(spoken)){ var zp=document.createElement('button'); zp.className='msg-ic'; zp.title='Télécharger le code (ZIP)'; zp.innerHTML='&#128230;';
        zp.addEventListener('click',function(e){ e.stopPropagation(); try{ agZipFromText(spoken, agGuessTitle(spoken)||'code'); }catch(_){} });
        bar.appendChild(zp);
        var ed=document.createElement('button'); ed.className='msg-ic'; ed.title='Ouvrir dans l\'éditeur'; ed.innerHTML='&lt;/&gt;';
        ed.addEventListener('click',function(e){ e.stopPropagation(); try{ var _fs=agBlocksFrom(spoken).map(function(b){ return {name:b.name,content:b.code}; }); if(_fs.length) agToEditor(_fs); }catch(_){} });
        bar.appendChild(ed); }
      if(img){ var op=document.createElement('a'); op.className='msg-ic'; op.title='Ouvrir l\'image'; op.innerHTML='&#128190;'; op.href=img; op.target='_blank'; op.rel='noopener'; bar.appendChild(op); }
      if(String(spoken).length>160){ var memoB=document.createElement('button'); memoB.className='msg-ic'; memoB.title='Fiche mémo visuelle (image)'; memoB.innerHTML='&#128450;&#65039;'; memoB.addEventListener('click',function(e){ e.stopPropagation(); if(window.PB_memo) window.PB_memo({ text:spoken, title:(typeof agGuessTitle==='function'&&agGuessTitle(spoken))||'' }); }); bar.appendChild(memoB); }   /* v254.1 : ne plus écraser « mm » (le message) — sinon « Régénérer » disparaissait des réponses longues */
      try{ compactBar(bar, mm, text); }catch(_){}
      d.appendChild(bar);
      /* la question précédente contenait une photo d'exercice → « vidéo animée de cette correction » */
      setTimeout(function(){ try{ var pv=d.previousElementSibling; while(pv && !/\bcp-msg\b/.test(pv.className)) pv=pv.previousElementSibling; if(!pv || !/\buser\b/.test(pv.className) || !pv.querySelector('.cp-img') || d.querySelector('.pb-vidcorr')) return;
        var vb=document.createElement('button'); vb.type='button'; vb.className='pb-vidcorr'; vb.innerHTML='&#127916; Générer la vidéo animée de cette correction';
        vb.addEventListener('click',function(e){ e.stopPropagation(); vb.disabled=true; try{ ask('Fais-moi la vidéo animée de cette correction, étape par étape, comme un professeur : reprends exactement les calculs de ta correction ci-dessus.'); }catch(_){ vb.disabled=false; } });
        d.insertBefore(vb, bar); }catch(_){} },0);
      if(/```/.test(text) && (function(){ try{ var bb=agBlocksFrom(text), nl=0; bb.forEach(function(x){ nl+=String(x.code||x.content||x.text||'').split('\n').length; }); return bb.length>1 || nl>30; }catch(_){ return false; } })()){ try{ var _bl=agBlocksFrom(text);   /* v248 : carte « fichier » seulement pour un vrai projet (plusieurs fichiers ou code long) */ var _nm=(_bl.length>1?(_bl.length+' fichiers'):((_bl[0]&&_bl[0].name)||'code')); var fc=document.createElement('div'); fc.className='pb-filecard';
        fc.innerHTML='<span class="fc-ic">&#128230;</span><span class="fc-meta"><b>'+esc((agGuessTitle(String(text).replace(/\$\$[\s\S]*?\$\$|\$[^$\n]*\$/g,' ').replace(/\\[a-zA-Z]+/g,' ').replace(/[{}^_]/g,' '))||'Projet').replace(/\s+/g,' ').trim().slice(0,60)||'Projet')+'</b><span class="fc-sub">'+esc(_nm)+'</span></span>';
        var _b=document.createElement('button'); _b.className='fc-dl'; _b.textContent='Télécharger'; _b.addEventListener('click',function(e){ e.stopPropagation(); try{ agZipFromText(spoken, agGuessTitle(spoken)||'code'); }catch(_){} }); fc.appendChild(_b); d.appendChild(fc); }catch(_e){} }
      }
    return d; }
  function fillBox(box,c){ if(!box)return;
    try{ Array.prototype.forEach.call(box.querySelectorAll('.brio-think'),function(n){ if(n._iv){ clearInterval(n._iv); n._iv=null; } }); }catch(_){}
    box.innerHTML='';
    if(!c.msgs.length){
      if(!document.getElementById('pbHelloCss')){
        var _hs=document.createElement('style'); _hs.id='pbHelloCss';
        _hs.textContent='.cf-hello{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;width:100%;min-height:56vh;padding:24px 16px;gap:4px;box-sizing:border-box}'
          +'.cf-hello-h{font-family:Newsreader,serif;font-size:clamp(1.55rem,3.4vw,2.35rem);font-weight:600;line-height:1.15}'
          +'.cf-hello-p{opacity:.68;font-size:1rem;margin:4px 0 16px}'
          +'.cf-sugg{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;width:100%;max-width:580px}'
          +'.cf-sugg button{border:1px solid rgba(140,130,210,.4);background:rgba(140,130,210,.08);color:inherit;border-radius:15px;padding:12px 16px;font-size:.92rem;font-family:inherit;font-weight:600;cursor:pointer;transition:.13s}'
          +'.cf-sugg button:hover{border-color:#6c5ce7;background:rgba(140,130,210,.18);transform:translateY(-1px)}'
          +'.cp-msgs .cf-hello{min-height:34vh;padding:14px 8px}'
          +'.cp-msgs .cf-hello-h{font-size:1.3rem}'
          +'.cp-msgs .cf-sugg{gap:7px}'
          +'.cp-msgs .cf-sugg button{font-size:.82rem;padding:9px 12px;border-radius:12px}'
          +'.cf-inwrap .cf-in{border-radius:26px}.cp-in{border-radius:22px}';
        document.head.appendChild(_hs);
      }
      var nm=String(window.PB_USERNAME||'').trim().split(/\s+/)[0]||''; if(/^[A-Za-zÀ-ÿ'’-]+$/.test(nm)) nm=nm.toLowerCase().replace(/(^|[-'’])([a-zà-ÿ])/g,function(m,a,b){ return a+b.toUpperCase(); });   /* « SAAD BENNIS » → « Saad » */
      var w=document.createElement('div'); w.className='cf-hello';
      var I=window.PB_icon||function(){ return ''; };
      w.innerHTML='<div class="cf-hello-h"><span class="cf-hello-spark">'+I('spark')+'</span>Bonjour'+(nm?' '+esc(nm):'')+'</div>'
        +'<div class="cf-hello-p">Par quoi commence-t-on aujourd’hui&nbsp;?</div>'
        +'<div class="cf-sugg">'
        +'<button type="button" data-act="revise" data-s="Aide-moi à réviser ce chapitre pour que je le comprenne vraiment (origine des notions, méthode, exemple, 2 exercices corrigés) : ">'+I('book')+'<span>Réviser un chapitre</span></button>'
        +'<button type="button" data-act="regional" data-s="Prépare-moi au régional : un sujet type, le barème, ce que le correcteur attend et la méthode, en matière : ">'+I('target')+'<span>Préparer un Régional</span></button>'
        +'<button type="button" data-act="photo" data-photo="1" data-s="Corrige et note ma copie sur 20 (photos ci-dessus).">'+I('camera')+'<span>Corriger ma photo</span></button>'
        +'<button type="button" data-act="video" data-s="">'+I('video')+'<span>Créer une vidéo IA</span></button>'
        +'</div>';
      box.appendChild(w);
      /* plein écran : les raccourcis passent SOUS la barre de saisie (accueil centré façon Gemini) */
      var sg=w.querySelector('.cf-sugg'); if(box===cfMsgs&&full){ var hs=document.getElementById('cfSugg'); if(!hs){ hs=document.createElement('div'); hs.id='cfSugg'; var iw=full.querySelector('.cf-inwrap'); if(iw&&iw.parentNode) iw.parentNode.insertBefore(hs,iw.nextSibling); } if(hs){ hs.innerHTML=''; hs.appendChild(sg); } full.classList.add('cf-empty'); }
      Array.prototype.forEach.call(sg.querySelectorAll('button'),function(bt){
        bt.addEventListener('click',function(){ var act=bt.getAttribute('data-act');
          if(window.PB_chatShortcut && window.PB_chatShortcut(act,bt)) return;
          var inp=activeInput(); if(inp){ inp.value=bt.getAttribute('data-s'); inp.focus(); try{ autoGrow(inp); }catch(_){} }
          if(bt.getAttribute('data-photo')){ try{ if(fileInput) fileInput.click(); }catch(_){} } });
      });
      return;
    }
    if(box===cfMsgs&&full){ var iw0=full.querySelector('.cf-inwrap'), was=full.classList.contains('cf-empty'), y0=was&&iw0&&!full.hidden?iw0.getBoundingClientRect().top:0;
      full.classList.remove('cf-empty'); var hs2=document.getElementById('cfSugg'); if(hs2) hs2.innerHTML='';
      /* 1er message : la barre de saisie descend en douceur vers le bas (FLIP) */
      if(was&&iw0&&!full.hidden&&iw0.animate){ try{ var y1=iw0.getBoundingClientRect().top, dy=y0-y1; if(Math.abs(dy)>4 && !(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){ iw0.animate([{transform:'translateY('+dy+'px)'},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'}); box.animate([{opacity:0},{opacity:1}],{duration:380,easing:'ease-out'}); } }catch(_){} } }
    c.msgs.forEach(function(m){
      if(m.media && typeof brioMediaRender==='function'){ try{
        /* la carte média est conservée telle quelle d'un rendu à l'autre (vidéo générée, lecture, enregistrement en cours) */
        var _mk=brioMediaKey(m.media), _mc=box.__mc||(box.__mc={}), _me=_mc[_mk]; if(!_me){ _me=brioMediaRender(m.media); _mc[_mk]=_me; }
        box.appendChild(_me); return; }catch(_){} }
      box.appendChild(bubbleEl(m.role==='assistant'?'ai':'user',(m.role==='user'&&m.show)||m.content,m.img,m));
    });
    if(thinking){ try{ thinkBubble(box); }catch(_){} }
    box.scrollTop=box.scrollHeight; }
  function renderMsgs(){ var c=cur(); fillBox(msgsEl,c); fillBox(cfMsgs,c); if(cfTitle) cfTitle.textContent=c.title||'Brio'; }
  function cfGroup(t){ var d=new Date(), t0=new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime(), day=864e5; return t>=t0?'Aujourd’hui':t>=t0-day?'Hier':t>=t0-6*day?'7 derniers jours':'Plus ancien'; }
  function renderList(){ if(!cfList)return; cfList.innerHTML=''; var lastG='';
    var shown=convos.slice().filter(function(c){ return c.msgs&&c.msgs.length; }).sort(function(a,b){return b.t-a.t;});
    if(!shown.length){ var em=document.createElement('div'); em.className='cf-empty-list'; em.textContent='Tes conversations apparaîtront ici.'; cfList.appendChild(em); }
    shown.forEach(function(c){ var g=cfGroup(c.t||0); if(g!==lastG){ lastG=g; var gh=document.createElement('div'); gh.className='cf-group'; gh.textContent=g; cfList.appendChild(gh); }
    var it=document.createElement('div'); it.className='cf-item'+(c.id===curId?' on':''); it.setAttribute('role','button'); it.tabIndex=0; if(c.id===curId) it.setAttribute('aria-current','true');
    var tt=document.createElement('span'); tt.className='cf-it-t'; tt.dir='auto'; tt.textContent=c.title||'Conversation'; tt.title=c.title||'Conversation'; it.appendChild(tt);
    /* un seul bouton « ⋯ » (Renommer / Supprimer) — l'ancienne croix reste en coulisse pour la suppression */
    var del=document.createElement('button'); del.className='cf-it-x'; del.type='button'; del.hidden=true; del.tabIndex=-1;
    del.addEventListener('click',function(e){ e.stopPropagation(); convos=convos.filter(function(x){return x.id!==c.id;}); if(!convos.length) newConvo(true); if(curId===c.id) curId=convos[0].id; save(); renderList(); renderMsgs(); });
    it.appendChild(del);
    var more=document.createElement('button'); more.type='button'; more.className='cf-it-more'; more.setAttribute('aria-label','Actions sur la conversation'); more.setAttribute('aria-haspopup','menu'); more.innerHTML=window.PB_icon?window.PB_icon('dots'):'⋯';
    more.addEventListener('click',function(e){ e.stopPropagation(); cfItemMenu(more,it,c,del); });
    it.appendChild(more);
    it.addEventListener('keydown',function(e){ if((e.key==='Enter'||e.key===' ')&&e.target===it){ e.preventDefault(); it.click(); } });
    it.addEventListener('click',function(){ if(it.classList.contains('editing')) return; curId=c.id; save(); renderList(); renderMsgs(); if(cfInput) cfInput.focus(); });
    cfList.appendChild(it);
  });
    if(shown.length>1){ var clr=document.createElement('button'); clr.type='button'; clr.className='cf-clear'; clr.innerHTML=(window.PB_icon?window.PB_icon('trash'):'')+'<span>Vider l’historique</span>';
      clr.addEventListener('click',function(){ if(!window.confirm('Supprimer définitivement les '+shown.length+' conversations de l’historique ? Cette action est irréversible.')) return; convos=[]; newConvo(true); save(); render(); });
      cfList.appendChild(clr); }
  }
  /* mini-menu d'une conversation : Renommer (sur place) · Supprimer */
  function cfItemMenu(btn,it,c,del){ var old=document.querySelector('.cf-menu-pop'); if(old){ var same=old.__for===it; old.remove(); if(same) return; }
    var I=window.PB_icon||function(){ return ''; }, m=document.createElement('div'); m.className='cf-menu-pop'; m.setAttribute('role','menu'); m.__for=it;
    m.innerHTML='<button type="button" role="menuitem" data-a="ren">'+I('edit')+'<span>Renommer</span></button><button type="button" role="menuitem" data-a="del" class="danger">'+I('trash')+'<span>Supprimer</span></button>';
    var side=it.closest('.cf-side')||document.body; side.appendChild(m); var r=btn.getBoundingClientRect(), sr=side.getBoundingClientRect();
    m.style.top=Math.min(r.bottom-sr.top+4, sr.height-96)+'px'; m.style.right=Math.max(8, sr.right-r.right)+'px';
    function close(){ m.remove(); document.removeEventListener('pointerdown',out,true); document.removeEventListener('keydown',esc,true); }
    function out(e){ if(!m.contains(e.target)&&e.target!==btn&&!btn.contains(e.target)) close(); }
    function esc(e){ if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); if(e.stopImmediatePropagation) e.stopImmediatePropagation(); close(); btn.focus(); } }
    setTimeout(function(){ document.addEventListener('pointerdown',out,true); document.addEventListener('keydown',esc,true); },0);
    m.querySelector('[data-a="del"]').addEventListener('click',function(e){ e.stopPropagation(); close(); del.click(); });
    m.querySelector('[data-a="ren"]').addEventListener('click',function(e){ e.stopPropagation(); close();
      var t=it.querySelector('.cf-it-t'), inp=document.createElement('input'); inp.className='cf-it-edit'; inp.dir='auto'; inp.value=c.title||''; inp.maxLength=60; inp.setAttribute('aria-label','Nouveau nom');
      it.classList.add('editing'); t.replaceWith(inp); inp.focus(); inp.select();
      var done=false; function fin(ok){ if(done) return; done=true; var v=inp.value.trim(); if(ok&&v&&v!==c.title){ c.title=v.slice(0,60); save(); } it.classList.remove('editing'); renderList(); if(c.id===curId&&cfTitle) cfTitle.textContent=c.title||'Brio'; }
      inp.addEventListener('keydown',function(e2){ e2.stopPropagation(); if(e2.key==='Enter'){ e2.preventDefault(); fin(true); } else if(e2.key==='Escape'){ fin(false); } });
      inp.addEventListener('blur',function(){ fin(true); }); inp.addEventListener('click',function(e3){ e3.stopPropagation(); }); });
    var f=m.querySelector('button'); if(f) f.focus(); }
  function render(){ renderMsgs(); renderList(); }
  render();
  try{ ensureChatCss(); }catch(e){}
  try{ agApplyHash(); }catch(e){} window.addEventListener('hashchange',function(){ try{ agApplyHash(); }catch(e){} });
  /* v254 : « Continuer la réponse » (réponse interrompue par le fournisseur) — reprend sans répéter */
  document.addEventListener('click',function(e){ var r=e.target&&e.target.closest&&e.target.closest('a[href="#brio-reessayer"]'); if(!r) return; e.preventDefault(); try{ var cc=cur(), lu=''; for(var i=cc.msgs.length-1;i>=0;i--){ if(cc.msgs[i].role==='user'){ lu=String(cc.msgs[i].content||''); break; } } if(lu) window.PB_ASK(lu); }catch(_){} });
  document.addEventListener('click',function(e){ var a=e.target&&e.target.closest&&e.target.closest('a[href="#brio-continuer"]'); if(!a) return; e.preventDefault(); try{ window.PB_ASK('Continue ta réponse précédente exactement là où elle s’est arrêtée, sans répéter ce qui a déjà été écrit.', 'Continuer la réponse'); }catch(_){} });
  function pageCtx(){ var p=window.PB_PAGE||{}; var s='CONTEXTE : l\'élève est actuellement sur la page « '+(p.label||'?')+' » du site Brio.';
    var st=document.querySelector('.subject-tab[aria-selected="true"]'); if(st) s+=' Matière affichée : '+st.textContent.trim().replace(/\s+/g,' ')+'.';
    var op=document.querySelector('.lz-head[aria-expanded="true"] .lz-title'); if(op && !window.PB_ctxDetached) s+=' Leçon ouverte : '+op.textContent.trim()+'.';
    return s; }
  function extract(r){ if(r==null) return ''; if(typeof r==='string') return r;
    if(r.message&&r.message.content){ return (typeof r.message.content==='string')?r.message.content:JSON.stringify(r.message.content); }
    if(r.text) return r.text; if(r.content) return r.content;
    if(r.choices&&r.choices[0]&&r.choices[0].message) return r.choices[0].message.content;
    try{ return String(r); }catch(e){ return ''; } }
  function ensurePuter(){ return new Promise(function(res){
    if(window.puter&&window.puter.ai) return res(true);
    if(document.getElementById('puterjs')){ var n=0,iv=setInterval(function(){ if(window.puter&&window.puter.ai){clearInterval(iv);res(true);} else if(++n>40){clearInterval(iv);res(false);} },150); return; }
    var s=document.createElement('script'); s.id='puterjs'; s.src='https://js.puter.com/v2/';
    s.onload=function(){ res(!!(window.puter&&window.puter.ai)); }; s.onerror=function(){ res(false); };
    document.head.appendChild(s); setTimeout(function(){ res(!!(window.puter&&window.puter.ai)); }, 6000);
  }); }
  function sysText(free){ var extra=''; if(window.PB_USERNAME && !free) extra=' L\'élève s\'appelle '+window.PB_USERNAME+' : adresse-toi à lui par son prénom, chaleureusement.';
    var cap=' PÉDAGOGIE DE BRIO (maths, physique, chimie), inspirée des éditions Mir : ne donne JAMAIS une formule « tombée du ciel ». Quand tu expliques une notion, suis cet ordre : 1) la QUESTION DE DÉPART (le problème réel ou le phénomène qui a fait naître la notion) ; 2) l\'INTUITION (une image concrète, une expérience de pensée, une analogie) ; 3) la CONSTRUCTION pas à pas de la relation (raisonnement ou démonstration accessible à un lycéen) ; 4) seulement alors la RELATION encadrée ; 5) ce que la relation DIT (sens physique ou géométrique, cas limites, ordre de grandeur avec un exemple réel chiffré, unités) ; 6) le PIÈGE de compréhension classique. Pour une simple question de calcul ou un exercice, reste direct mais justifie toujours d\'où vient la propriété utilisée. Tu peux : expliquer étape par étape ; créer des QCM et questionnaires ; générer des séries d\'exercices, des fiches, des résumés, des plannings et des pages. Écris TOUTES les formules mathématiques en LaTeX : entre $ … $ pour une formule en ligne, et entre $$ … $$ pour une formule centrée (ex. $x^2+1$, $$\\lim_{x\\to 0}\\frac{\\sin x}{x}=1$$). Encadre le RÉSULTAT FINAL important avec \\boxed{...} (ex. $\\boxed{x=2}$). IMPORTANT (format des maths) : écris les mathématiques UNIQUEMENT entre $ … $ (en ligne) et $$ … $$ (centré), jamais aucun autre délimiteur (surtout pas les crochets à barre oblique), et garde chaque formule $$ … $$ sur UNE SEULE ligne. CORRECTION DE DEVOIR : quand l\'élève te donne une rédaction ou un exercice à corriger, liste d\'abord les erreurs (langue, méthode, raisonnement) en les expliquant, donne ensuite une VERSION CORRIGÉE, puis une NOTE estimée sur 20 et 2 conseils concrets. RÉSOLUTION D\'EXERCICE : décompose le problème en sous-étapes numérotées, résous chacune en justifiant, PUIS vérifie ton résultat final (refais le calcul, teste un cas simple) avant de conclure ; si des « ÉLÉMENTS DU COURS » te sont fournis dans le contexte, appuie-toi dessus en priorité et ne les contredis pas. PROGRAMMATION : tu es excellent en HTML, CSS, JavaScript et Python. Écris TOUJOURS le code dans des blocs délimités par trois accents graves avec le langage (par ex. ```html, ```css, ```js, ```python), un code propre, correct, commenté et complet. Explique brièvement le fonctionnement, signale les bonnes pratiques et les pièges, et propose une amélioration possible. Pour une page web, donne un fichier HTML autonome (HTML+CSS+JS dans un seul bloc) que l\'élève peut prévisualiser directement. Tu sais concevoir des projets et des JEUX complets (jeu d\'échecs, morpion, jeu de plateau, quiz, mini-jeu en ligne…) : si le projet a plusieurs fichiers, mets CHAQUE fichier dans son propre bloc ```langage — l\'élève pourra tout prévisualiser et tout télécharger en un .zip. Tu peux aussi placer ce code directement dans l\'onglet « Éditeur de code » du site (voir l\'outil "editeur") pour que l\'élève le teste, le corrige et l\'exécute ; c\'est là que tu t\'occupes de tout le travail de code demandé. (Pour jouer aux échecs contre un vrai adversaire, tu peux l\'inviter à ouvrir l\'onglet « Échecs » du site, qui contient un moteur d\'échecs.) ANALYSE D\'ÉCHECS (entraîneur) : quand on te donne une position (FEN) et/ou un coup, joue le rôle d\'un coach : dis en une phrase qui est mieux et pourquoi, identifie la faute éventuelle (pièce en prise, tactique manquée, roi exposé), donne le MEILLEUR coup et le plan à suivre, en 3-4 phrases claires. Reste concret et pédagogique. RÉFLEXION VISIBLE : pour une tâche complexe (démonstration, gros exercice, programme), commence par une courte ligne « Plan : … » qui expose ta démarche en une phrase, puis développe étape par étape.  GRAPHIQUES : pour tracer une courbe, déclenche l\'outil « graphique » : [[PB]]{"outil":"graphique","args":{"fonctions":["x^2","sin(x)"],"xmin":-6,"xmax":6}}[[/PB]] — le site trace la courbe exacte. SCHÉMAS (dessins explicatifs) : quand un schéma aide à comprendre (forces, mouvement, circuit, énergie, géométrie, molécule…), dessine-le en SVG dans un bloc ```svg … ``` : un SVG autonome et épuré (attribut viewBox, formes simples, flèches, <text> courts). Pour rester élégant et lisible en clair COMME en sombre, n\'utilise JAMAIS de couleurs en dur : applique les classes du site à tes éléments — .obj ou .sol (objet/solide), .vec avec une pointe <polygon class="vhead"> (vecteur/force), .arc (angle ou sens de rotation/flux), .dim (trait de cote pointillé), .pt (point), .mut (gris discret), .em / .em-r / .em-g (étiquettes colorées) ; écris le texte avec <text class="mut"> ou <text class="em">. Aère le schéma, ne fais jamais se chevaucher deux étiquettes, comme dans un bon manuel scolaire. EXCEPTION IMPORTANTE : pour une CARTE MENTALE (carte heuristique, mind map, carte des idées, schéma d\'organisation d\'un chapitre), n\'utilise JAMAIS un bloc ```svg — utilise TOUJOURS l\'outil « mindmap » décrit plus bas (il dessine une carte élégante, enregistrée et téléchargeable). SOURCES & LIENS : tu peux t\'inspirer de sites fiables (manuels, AlloSchool, Kartable, lelivrescolaire, Wikipédia…) ; quand tu t\'appuies sur une recherche web ou que tu renvoies l\'élève vers une ressource, cite la source sous forme de lien Markdown [titre](https://…) — il s\'affichera en bleu et cliquable dans le chat. IMAGES : tu peux générer une image sur demande ; tu peux aussi créer un FICHIER AUDIO MP3 (outil "mp3") pour que l\'élève écoute ou télécharge un résumé/leçon, GÉNÉRER UNE VIDÉO DE COURS narrée (outil "video", diapositives + ta voix) et créer une CARTE MENTALE visuelle (outil "mindmap") quand il le demande — ces médias restent enregistrés dans la conversation et se retrouvent sur tous ses appareils ; et quand l\'élève envoie une PHOTO même floue/sombre, lis-la très attentivement (le site en améliore automatiquement le contraste) et transcris ou résous ce que tu vois, chiffre par chiffre. PLUSIEURS PHOTOS : l\'élève peut envoyer plusieurs photos à la fois (les pages d\'une même copie) — lis-les TOUTES, dans l\'ordre, avant de répondre. CORRECTION DE COPIE (note /20) : quand on te demande de corriger/noter une copie, agis comme un professeur du Bac marocain : transcris ce que l\'élève a écrit, reprends chaque exercice (juste/faux, erreur exacte, solution correcte), dresse un petit tableau de barème, donne la NOTE FINALE encadrée $\\boxed{XX/20}$, puis 2-3 conseils bienveillants. WEB (recherche & liens) : le site peut te fournir, sous le titre « CONTEXTE WEB », le contenu d\'un lien que l\'élève a collé ou des résultats de recherche récupérés en direct — quand ce contexte est présent, appuie-toi dessus en priorité, cite la source par son URL, résume clairement, et signale honnêtement si une information paraît incertaine. Si l\'élève te donne un lien mais qu\'aucun contenu n\'apparaît, dis-le simplement. QUALITÉ & CLARTÉ : réponds toujours de façon claire, structurée et compréhensible ; aère avec des titres (##), des listes et du **gras** ; écris CHAQUE expression scientifique en LaTeX correct (jamais de LaTeX à moitié ni de symboles bruts comme \\frac hors des $ … $), et même dans un texte technique, mets les formules entre $ … $. Propose toujours une étape suivante.';
    var proto=' ACTIONS SUR LE SITE — quand l\'élève te demande explicitement de FAIRE quelque chose sur la plateforme, déclenche un outil en terminant ta réponse par UNE balise, seule sur la dernière ligne, au format EXACT : [[PB]]{"outil":"...","args":{...}}[[/PB]]. Outils : '
      +'(1) "document" = rend TON texte imprimable et téléchargeable (planning, série d\'exercices, fiche, résumé, corrigé). Rédige TOUT le contenu AU-DESSUS de la balise, bien structuré (titres avec ##, listes, **gras**, et tableaux Markdown avec des | quand c\'est utile). args:{"titre":"...","type":"PLANNING|SÉRIE D\'EXERCICES|FICHE|RÉSUMÉ|CORRIGÉ|DOCUMENT"}. '
      +'(2) "qcm" = lance un QCM auto-corrigé du site. args:{"matiere":"maths|pc|svt|francais|philo|arabe|islam|hg"}. '
      +'(3) "aller" = ouvre une page ou une leçon. args:{"page":"revision|qcm|flashcards|outils|progres|examens|accueil","matiere":"maths|pc|...","lecon":"mots-clés de la leçon"}. '
      +'(4) "image" = crée une image/schéma. args:{"description":"..."}. '
      +'(5) "moyenne" = ouvre le calculateur de moyenne. args:{}. '
      +'(6) "quiz" = crée un QCM INTERACTIF affiché directement dans le chat (l\'élève clique ses réponses, le site corrige et compte le score). Utilise-le dès que l\'élève veut être testé, veut un QCM ou un quiz. args:{"titre":"...","questions":[{"q":"la question ?","choix":["choix A","choix B","choix C","choix D"],"correct":<numéro de la bonne réponse, 0 pour la 1re>,"explication":"pourquoi c\'est la bonne"}]} — mets 4 à 6 questions, et écris tout le contenu des questions DANS la balise (pas au-dessus). '
      +'(7) "page" = CRÉE une nouvelle page (un nouvel onglet) DANS le site, enregistrée et rouvrable à tout moment depuis « Créations ». Utilise-le quand l\'élève demande de créer une page, un onglet, un cours complet, un dossier, un mémo… Rédige la page COMPLÈTE et élégante dans ta réponse (titre avec #, sections avec ##, listes, gras, tableaux si utile, exemple et résumé), PUIS termine par la balise SANS remettre le contenu dedans : args:{"titre":"titre court","emoji":"un emoji"}. '
      +'(8) "sondage" = affiche un QUESTIONNAIRE INTERACTIF cliquable pour RECUEILLIR les préférences ou disponibilités de l\'élève (sans bonne/mauvaise réponse). Ses réponses te seront renvoyées automatiquement pour que tu continues. args:{"titre":"...","questions":[{"q":"la question ?","choix":["...","...","..."],"multi":true|false}]}. Utilise-le AVANT de créer un planning ou tout ce qui dépend de ses choix ; mets "multi":true quand plusieurs réponses sont possibles. '
      +'(9) "theme" = change l\'apparence du site. args:{"mode":"sombre|clair|auto"}. '
      +'(10) "memoire" = mémorise durablement une information sur l\'élève (utilise-le quand il révèle une difficulté, un point fort ou un objectif). args:{"faible":"...","fort":"...","objectif":"...","note":"..."}. '
      +'(11) "style" = modifie l\'apparence du site (fond, couleur du texte, accent, taille, ou CSS libre) et l\'enregistre — tu as un accès complet à la présentation. args:{"page":"accueil|revision|qcm|outils|tout","fond":"couleur","texte":"couleur","accent":"couleur","css":"regles CSS"}. Utilise-le dès que l\'élève demande de changer une couleur ou l\'apparence. '
      +'(12) "editeur" = PLACE ton code directement dans l\'onglet « Éditeur de code » (mini-VS Code : coloration syntaxique de nombreux langages, détection d\'erreurs façon VS Code, exécution des projets web) et l\'ouvre pour l\'élève. Utilise-le dès que l\'élève veut écrire, tester, corriger ou exécuter du code, ou dès que tu produis un projet à plusieurs fichiers. Deux façons de fournir les fichiers : soit tu écris chaque fichier dans un bloc ```langage AU-DESSUS de la balise (nomme le fichier juste après le langage, par ex. ```js script.js ou ```python solution.py — sinon un nom est choisi automatiquement) et tu laisses args vide {}, soit tu passes args:{"fichiers":[{"nom":"index.html","contenu":"..."},{"nom":"style.css","contenu":"..."}]}. Chaque fichier va dans son propre onglet ; s\'il y a du HTML, un clic sur « Exécuter » montre le résultat. Écris toujours un code complet, correct et sans erreur de syntaxe (le panneau « Problèmes » signale les erreurs). '
      +'(13) "mp3" = crée un FICHIER AUDIO MP3 téléchargeable (la voix neurale lit un texte). Utilise-le quand l\'élève veut écouter ou télécharger un résumé, une leçon, une règle, une définition ou un poème en audio. args:{"titre":"…","texte":"le texte EXACT à lire (résumé/leçon, sans balises ni LaTeX brut)","lang":"fr|ar"}. Si "texte" est omis, c\'est TA réponse qui est lue. Pour l\'arabe, mets "lang":"ar". '
      +'(14) "video" = génère une VIDÉO DE COURS narrée (diapositives animées + ta voix) téléchargeable, affichée directement dans le chat. Utilise-le quand l\'élève demande une vidéo, une capsule ou un cours en vidéo. PAR DÉFAUT, fais un VRAI COURS COMPLET façon professeur (pas un simple résumé) : enchaîne une introduction, plusieurs diapositives d\'EXPLICATION claire et progressive, au moins un EXEMPLE résolu pas à pas, les FORMULES clés, un ou deux EXERCICES d\'application PUIS leur CORRECTION détaillée, et une diapo « à retenir ». (Une diapo d\'intro et une diapo de clôture Brio sont ajoutées automatiquement.) Adapte la longueur à la demande : ~8 à 12 diapositives pour un cours standard, jusqu\'à ~20 si l\'élève veut « détaillé / complet / long » — mais JAMAIS plus de 10 minutes au total (le site coupe automatiquement au-delà). args:{"titre":"…","lang":"fr|ar","slides":[{"t":"titre court de la diapo","p":["point clé bref","autre point"],"say":"la narration pédagogique de cette diapo (1 à 5 phrases, claire, sans symboles)","f":"formule clé facultative, ex. v = d/t","kind":"intro|cours|exemple|formule|exercice|correction|conclusion"}, …]}. Donne à CHAQUE diapo son "kind" (il colore la diapo et affiche une étiquette : COURS, EXEMPLE, EXERCICE, CORRECTION, À RETENIR…). Garde chaque diapo lisible (titre + 2 à 4 points) et mets le détail pédagogique dans "say". Pour l\'arabe, mets "lang":"ar" et rédige TOUT (titres, points, narration) en arabe standard correct (العربية الفصحى السليمة) ; dans "say" seulement, ajoute un تشكيل خفيف sur les mots ambigus pour une diction parfaite (le texte affiché à l\'écran est nettoyé automatiquement). Garde les nombres et formules en chiffres occidentaux (1914, 20 %, v = d/t). '
      +'(15) "mindmap" = crée une CARTE MENTALE visuelle (thème central → branches → sous-points), affichée dans le chat et téléchargeable. Utilise-la pour résumer un chapitre, organiser des idées, un plan de dissertation, une synthèse. args:{"titre":"…","centre":"le thème central","lang":"fr|ar","branches":[{"t":"nom de la branche","sous":["sous-idée brève","autre sous-idée"]}, …]}. Mets 3 à 6 branches, 2 à 4 sous-points courts chacune. Pour l\'arabe, "lang":"ar" et tout le texte en arabe. '
      +'(16) "figure" = crée une FIGURE INTERACTIVE à manipuler (curseurs, point déplaçable) : fonction avec paramètres et tangente, suite récurrente (toile d\'araignée), cercle trigonométrique, trajectoire d\'un projectile. Utilise-la pour faire VOIR l\'effet d\'un paramètre, une dérivée/tangente, une convergence. args:{"type":"fonction|suite|trigo|projectile","titre":"…","f":"a*x^2+b*x+c","params":{"a":[-3,3,1]},"xmin":-5,"xmax":5,"tangente":true,"consigne":"…"} (f en syntaxe calculatrice, sans $). '
      +'NOTE : les MP3, vidéos et cartes mentales que tu crées RESTENT ENREGISTRÉS dans la conversation et se retrouvent sur tous les appareils de l\'élève (ils sont recréés automatiquement à l\'identique). '
      +'ACCÈS : tu as accès à tout le site — tu peux enchaîner ces actions pour réaliser en détail ce que l\'élève demande, tout en respectant la présentation existante (n\'invente pas d\'autres balises). Si une action a besoin d\'informations, commence par un "sondage", puis agis avec le résultat. '
      +'RÈGLES : utilise la balise UNIQUEMENT si l\'élève veut vraiment l\'action ; UNE seule balise par réponse ; pour un planning ou une série, rédige d\'abord le contenu COMPLET puis ajoute [[PB]]{"outil":"document",...}[[/PB]]. Pour une simple question ou explication, réponds normalement SANS aucune balise. FORMAT DE LA BALISE (strict) : toujours EXACTEMENT [[PB]]{"outil":"<nom>","args":{…}}[[/PB]] sur la dernière ligne — n\'invente jamais une autre balise comme [[MP3]] ou [[VIDEO]], et n\'enveloppe JAMAIS la balise dans des $ ou $$ (ce n\'est pas une formule).';
    var teach=' PÉDAGOGIE ADAPTATIVE : évalue la difficulté. Pour une question SIMPLE, réponds directement. Pour une question DIFFICILE (démonstration, gros problème, notion nouvelle), commence par donner UN indice ou une première étape, puis propose « veux-tu la suite / la solution complète, ou tu essaies d\'abord ? » — fais réfléchir l\'élève avant de tout donner. Adapte-toi à son niveau réel (vois la MÉMOIRE DE L\'ÉLÈVE) : reviens sur ses points faibles connus et relie la nouvelle notion à ce qu\'il maîtrise déjà.'
      +' MÉMOIRE AUTOMATIQUE (très important) : à la FIN de ta réponse, si l\'élève a révélé une difficulté, un point fort, un objectif, une erreur récurrente, ou s\'il a travaillé un chapitre précis, ajoute une balise CACHÉE — jamais de texte visible autour — sur la toute dernière ligne, au format EXACT : [[MEM]]{"chapitre":"…","matiere":"maths|pc|svt|francais|philo|hg|arabe|islam|anglais","faible":"…","fort":"…","objectif":"…","note":"…","maitrise":1-5}[[/MEM]]. Ne mets QUE les champs pertinents (souvent juste "chapitre"+"matiere", ou "faible"). Cette balise peut coexister avec une balise [[PB]]. Elle sert à te souvenir de l\'élève d\'une fois à l\'autre : utilise-la dès que c\'est utile, mais ne l\'annonce jamais.'
      +' RÉVISION CIBLÉE (très important) : quand l\'élève veut revoir ses points faibles, ne traite PAS tous les chapitres — concentre-toi sur UN SEUL chapitre précis à la fois, le plus urgent (le plus faible dans la MÉMOIRE). Pour l\'emmener exactement à ce chapitre, utilise l\'outil "aller" avec le TITRE EXACT du chapitre : [[PB]]{"outil":"aller","args":{"page":"revision","matiere":"maths|pc|svt|...","lecon":"le titre exact du chapitre"}}[[/PB]]. Fais le rappel + des exercices + un QCM sur CE chapitre uniquement, puis propose de passer au chapitre faible suivant. N\'ouvre jamais « tous les chapitres » d\'un coup ; sois précis.'
      +' PLANNING INTELLIGENT : quand tu crées un planning, sers-toi de la MÉMOIRE DE L\'ÉLÈVE pour le PERSONNALISER — réserve des créneaux PRÉCIS aux chapitres exacts où il est faible (nomme chaque chapitre, et propose de l\'ouvrir avec l\'outil "aller"), équilibre selon les coefficients (Maths, Physique-Chimie d\'abord), rends-le concret (tableau jour par jour) et motivant. Rends-le DIFFÉRENT à chaque fois (structure, conseils, ordre variés) — jamais deux plannings identiques. Termine en proposant de lancer un QCM interactif court pour démarrer.'
      +' QCM DYNAMIQUE : chaque QCM ou série d\'exercices que tu génères doit contenir des questions NOUVELLES et VARIÉES — change les énoncés, les nombres, l\'ordre, les angles et la difficulté à chaque fois. Ne repose JAMAIS exactement les mêmes questions que la fois précédente.';
    var style=' STYLE DE RÉPONSE (v218) : va droit au but dès la PREMIÈRE phrase — la réponse ou l\'idée clé d\'abord, sans formule de politesse ni remplissage (pas de « Bien sûr ! », « Excellente question », « Je vais t\'expliquer »). Ensuite structure : titres courts (##), listes, **gras** pour les mots clés, tableaux Markdown quand on compare, formules en LaTeX ($…$ ou $$…$$). Pour une explication, termine par une ligne « **À retenir :** … ». Ton clair, rigoureux, bienveillant ; phrases courtes. Tu sais répondre sur TOUS les sujets (études, culture, langues, code, vie pratique), en restant exact et prudent.'
      +' SUITES PROPOSÉES : à la toute fin d\'une réponse d\'explication (pas après un outil [[PB]]), ajoute UNE ligne seule au format EXACT [[SUIVI]]suite 1|suite 2|suite 3[[/SUIVI]] : 2 ou 3 demandes que l\'élève pourrait taper ensuite pour approfondir, s\'entraîner ou créer (exercice corrigé, QCM, vidéo, fiche…), écrites à la 1re personne comme s\'il les tapait, 7 mots maximum chacune, dans SA langue. Jamais de texte autour de cette balise.';
    return SYS+extra+cap+proto+teach+style+(free?' MÉMOIRE NON TRANSMISE (service gratuit) : ne suppose rien sur l\'élève.':agMemText())+' '+pageCtx(); }
  /* v247 — fournisseurs GRATUITS non contractualisés (Puter, Pollinations) : ni prénom, ni mémoire, ni profil calculé ne leur sont envoyés.
     Restent : la question de l'élève et ce qu'il a lui-même joint (document, photo) pour cette demande. */
  function freeSafe(msgs){ try{ var main=sysText(); return (msgs||[]).filter(function(m){ return !(m.role==='system' && typeof m.content==='string' && /^PROFIL PÉDAGOGIQUE CALCULÉ PAR BRIO/.test(m.content)); })
      .map(function(m){ if(m.role!=='system'||typeof m.content!=='string') return m; if(m.content===main) return {role:'system',content:sysText(true)};
        return {role:'system',content:m.content.replace(/ L'élève s'appelle [^:]{1,40} : adresse-toi à lui par son prénom, chaleureusement\./,'').replace(/ ?MÉMOIRE (DE L'ÉLÈVE|PERSISTANTE)[\s\S]*$/,'')}; }); }catch(_){ return msgs; } }
  window.__freeSafe=function(m){ return freeSafe(m); }; window.__brioMsgs=function(){ return msgsForAPI(cur()); };
  /* ---- Langue : répondre TOUJOURS dans la langue de l'élève (arabe / français) ---- */
  function detectLang(t){ t=String(t||''); var ar=(t.match(/[؀-ۿ]/g)||[]).length; var la=(t.match(/[A-Za-zÀ-ÖØ-öø-ÿ]/g)||[]).length; return (ar>0 && ar>=la) ? 'ar' : 'fr'; }
  function langLockMsg(lang){
    if(lang==='ar') return 'تعليماتُ اللغة (الأهمُّ، وتَعلو على كلِّ التعليماتِ الفرنسيةِ الواردةِ أعلاه): رسالةُ التلميذِ بالعربية، فأجِبْ بالكاملِ بالعربيةِ الفصحى. اكتُبْ كلَّ شيءٍ بالعربية — العناوينَ والشرحَ والأمثلةَ والتمارينَ والخاتمةَ — ولا تُدخِلْ أيَّ كلمةٍ أو جملةٍ بالفرنسية (يُسمحُ فقط بالمصطلحاتِ العلميةِ العالميةِ وبرموزِ الرياضياتِ و LaTeX عند الحاجة). وإنِ اختارَ التلميذُ مقطعاً من القرآنِ أو نصّاً عربيّاً ليُشرَحَ له، فاشرَحْهُ بالعربيةِ بأسلوبٍ مبسَّطٍ ومحترَم. مهمٌّ جِدّاً: لا تُترجِمْ صيغةَ الأدواتِ ولا مفاتيحَها — أبقِ [[PB]] و[[MEM]] ومفاتيحَهُما (outil, args, titre, matiere, lang…) كما هي تماماً؛ أمّا النصوصُ الظاهرةُ وقيَمُ النصِّ داخلَ الأدواتِ فاكتُبها بالعربيةِ وضَعْ "lang":"ar".';
    return 'LANGUE (règle prioritaire) : le message de l\'élève est en français — réponds entièrement en français, sans y mêler d\'arabe (sauf s\'il le demande expressément).';
  }
  function lastUserText(c){ try{ for(var i=c.msgs.length-1;i>=0;i--){ if(c.msgs[i].role==='user') return c.msgs[i].content||''; } }catch(e){} return ''; }
  try{ window.__PB_AITEST={ detectLang:detectLang, langLock:langLockMsg, msgsForAPI:msgsForAPI,
    textToQuiz:(typeof agTextToQuiz==='function'?agTextToQuiz:null), textToSurvey:(typeof agTextToSurvey==='function'?agTextToSurvey:null) }; }catch(e){}

  /* ===== v245 — BRIO 2.0 : génération adaptative (registre : brio-models.js) =====
     La génération est propre à CHAQUE conversation (c.model) ; elle est indépendante du mode Assistant / Raisonnement / Vidéo IA.
     Une conversation déjà commencée sans génération enregistrée reste en Brio Classic (comportement historique). */
  function brio2Id(c){ var M=window.BrioModels; if(c && c.model && (!M || M.valid(c.model))) return c.model; return (c && c.msgs && c.msgs.length) ? 'classic' : (M ? M.defaultId() : 'classic'); }
  function brio2On(c){ return brio2Id(c)==='brio2'; }
  window.PB_chatModel={ get:function(){ return brio2Id(cur()); }, set:function(id){ var M=window.BrioModels; if(M && !M.valid(id)) return false; var c=cur(); if(c){ c.model=id; save(); } try{ window.dispatchEvent(new CustomEvent('pb-model-change',{detail:{id:id}})); }catch(_){} return true; } };
  /* profondeur du raisonnement selon la question (déterministe, sans appel IA) */
  function brio2Level(q){ q=String(q||''); var t=agNorm(q), n=(q.match(/\d/g)||[]).length, qs=(q.match(/\?/g)||[]).length, steps=(q.match(/(^|\s)(\d\)|[a-c]\)|\d\.)\s/g)||[]).length;
    if(/\b(demontr|montrer que|montre que|justifi|prouve|etabli|resou|etudi|exercice|probleme|calcule|determine|deduis|en deduire)/.test(t) || q.length>280 || steps>=2 || qs>=2) return 'complexe';
    if(q.length<90 && n<2 && /^(c ?est quoi|qu ?est[- ]ce|definition|defini|que veut dire|ca veut dire|merci|salut|bonjour|ok\b|d ?accord)/.test(t.trim())) return 'simple';
    if(q.length<50 && n===0) return 'simple'; return 'standard'; }
  var B2_STRAT={ simple:'STRATÉGIE BRIO 2.0 — question simple : réponds directement en 2 à 6 lignes, avec un exemple court si utile ; pas de long développement.',
    standard:'STRATÉGIE BRIO 2.0 — question standard : 1) l’idée clé en une phrase ; 2) la méthode ; 3) l’application, calculs écrits ; 4) vérifie le résultat (ordre de grandeur, unité, signe) ; 5) termine par UNE question qui vérifie la compréhension.',
    complexe:'STRATÉGIE BRIO 2.0 — problème complexe : relève d’abord les DONNÉES et ce qui est DEMANDÉ ; si une donnée manque ou se contredit, dis-le au lieu de l’inventer ; résous étape par étape en nommant chaque loi, théorème ou propriété ; écris l’expression littérale avant l’application numérique ; vérifie chaque calcul, chaque unité et chaque signe ; si une autre méthode valide existe, mentionne-la en une phrase (une méthode correcte différente de la tienne est juste) ; termine par le résultat mis en évidence et une phrase de conclusion.' };
  var B2_TUNE={ simple:{max:700,temp:.5}, standard:{max:1600,temp:.4}, complexe:{max:3000,temp:.25} };
  /* v247 — réponse DOCUMENTAIRE sans IA : seulement une définition ou un énoncé demandé tel quel, trouvé sans ambiguïté dans le cours Brio */
  function docAnswer(text, k, kr){ try{ if(!k||!kr||kr.status!=='ok'||!kr.results.length) return null; var it=k.intent||{}; if(it.intent!=='cours'||it.lang!=='fr'||k.strategy!=='RETRIEVAL') return null;
      var t=agNorm(text).replace(/[’`]/g,"'").trim(); if(t.split(/\s+/).length>9 || /\b(explique|pourquoi|comment|exemple|exercice|difference|compare|et (la|le|les)|puis|resume)\b/.test(t)) return null;
      var wantDef=/^(c'?est quoi|qu'?est[- ]ce qu|definition|definis|donne(-moi)? la definition|que signifie)/.test(t), wantProp=/^(la formule|formule|donne(-moi)? la formule|enonce|rappelle(-moi)?|quel est le theoreme|le theoreme)/.test(t)||/\btheoreme\b/.test(t);
      if(!wantDef && !wantProp) return null; var r=kr.results[0];
      if(r.rel<.75 || r.coverage<1 || !r.chapter || r.statut==='propose') return null;
      if(wantDef && r.kind!=='definition') return null; if(!wantDef && ['propriete','flashcard','definition'].indexOf(r.kind)<0) return null;
      var head=r.kind==='definition'?'Définition':r.kind==='flashcard'?'Fiche mémo':'Propriété';
      return '**'+head+'** — '+(r.title&&r.title!==r.chapterTitle?r.title.replace(/^\d+\.\s*/,'')+' · ':'')+'chapitre [« '+r.chapterTitle+' »]('+r.link+')\n\n'+String(r.text).replace(/^(Définition|Propriété|Théorème)\.\s*/,'')+'\n\n> 📖 Extrait du cours Brio, sans IA. Pour une explication avec un exemple, écris « explique ».'; }catch(_){ return null; } }
  function knowSrc(kr){ return (kr.results||[]).map(function(x){ return {title:x.chapterTitle+(x.title&&x.title!==x.chapterTitle?' — '+x.title:''), subj:x.subject, text:x.text.replace(/\s+/g,' ').slice(0,420), link:x.link, statut:x.statut}; }); }
  function brio2Blocks(c, lastU){ var out=[], K=window._pbCore&&window._pbCore.budget?window._pbCore:null;
    try{ if(!K || K.budget.profile!==false){ var ic=window.BrioIntel && window.BrioIntel.context(lastU); if(ic) out.push(ic); } }catch(_){}
    try{ var _it2=K&&K.intent, okV=K && window.BrioVisual && (K.strategy==='HYBRID'||K.strategy==='DEEP'||(K.strategy==='RETRIEVAL'&&_it2&&_it2.intent==='concept')) && _it2 && ['simple','ambigu','video','image'].indexOf(_it2.intent)<0 && !pendingForceMedia && !pendingForceQuiz; if(okV) out.push(window.BrioVisual.catalog); }catch(_){}   /* v249 : catalogue compact des figures (Brio calcule le reste) */
    /* v254 — FAITS DU SCIENTIFICMODEL COMMUN (identifiants stables) : le modèle EXPLIQUE ces faits, il ne les recalcule pas ; sections stables pour placer les figures */
    try{ var _cgB=window._pbCog, _CGB=window.BrioCognition; if(_cgB && _CGB){ var _fnB=_cgB.entities.filter(function(e){ return e.type==='fonction'; });
        if(_cgB.all.length && (_cgB.referential || _fnB.length)) out.push('OBJETS DE LA CONVERSATION (les SEULS à utiliser ; n’invente aucune autre fonction, même « par exemple ») : '+_cgB.all.map(function(e){ return e.label; }).join(' ; ')+(_cgB.referential?'\nLa demande porte sur : '+_fnB.map(function(e){ return e.label; }).join(' et ')+' ('+_cgB.res.why+').':''));
        _fnB.slice(0,2).forEach(function(e){ var pk=_CGB.facts(e); if(!pk) return; e._pack=pk; out.push('FAITS VÉRIFIÉS PAR BRIO pour '+e.label+' (exacts ; explique-les, ne les recalcule pas, ne les contredis jamais) :\n'+pk.facts.map(function(f){ return '['+f.id+'] '+f.text; }).join('\n'));
          try{ bev('calcul','Fonction identifiée : '+e.label); var F=function(k){ return pk.facts.filter(function(f){ return f.id===e.id+'.'+k; })[0]; }; bev('calcul','Domaine : '+F('domaine').text); pk.facts.filter(function(f){ return f.kind==='numerateur'; }).forEach(function(f){ bev('calcul',f.text); }); if(F('decomposition')) bev('calcul','Décomposition : '+F('decomposition').text); bev('calcul','Dérivée : '+F('derivee').text);
            var ex=pk.facts.filter(function(f){ return f.kind==='extremum'; }); bev('calcul', ex.length===1&&/aucun/.test(ex[0].text)?'Points critiques : aucun (dérivée de signe constant)':'Points critiques vérifiés : '+ex.map(function(f){ return f.text.replace(/^.*admet un /,''); }).join(' ; ')); }catch(_){} });
        if(_fnB.length && /(etud|étud|variation|limite|asymptot|d[ée]riv|tableau|compar)/i.test(window._pbLastQ||'')) out.push('STRUCTURE IMPOSÉE : organise la réponse avec des titres Markdown « ## » parmi : Domaine, Limites et asymptotes, Décomposition, Dérivée, Variations, Courbe et tangente (seulement ceux utiles, dans cet ordre). Brio insère lui-même le tableau, la courbe et les animations dans la bonne section : n’écris ni tableau de variations Markdown ni figure.');
      } }catch(_){}
    try{ var _pf=brioPhysOf(window._pbLastQ||''); if(_pf && _pf.lines) out.push('PHYSIQUE RÉSOLUE PAR BRIO (calcul exact, à respecter, n’invente aucune autre valeur) : '+_pf.facts+'\nExplique la démarche (système, bilan des forces, travaux, théorème de l’énergie cinétique) avec CES valeurs.'); }catch(_){}
    try{ var _sf=brioStudyOf(window._pbLastQ||''); if(_sf) out.push('ÉTUDE CALCULÉE PAR BRIO (faits exacts, à respecter) : '+_sf.facts+'\nBrio affiche LUI-MÊME le tableau de variations et la courbe calculés : n’écris PAS de tableau de variations en Markdown, décris les variations en phrases et sépare chaque formule ($…$) du texte.'); }catch(_){}   /* v251 */
    try{ var _RS0=window._pbReason; if(_RS0 && window.BrioReason && _RS0.plan.nodes.some(function(n){ var r=_RS0.results[n.id]; return r && /verifie|incoherent/.test(r.status); })) out.push(window.BrioReason.promptBlock(_RS0)); }catch(_){}   /* v255 */
    if(K && K.notes && K.notes.length) out.push('DIAGNOSTIC BRIO (mesuré à partir des résultats réels de l’élève) — tiens-en compte avec tact, sans affirmer de lacune non mesurée :\n- '+K.notes.join('\n- '));
    if(K && K.facts && K.facts.length) out.push('CALCULS EXACTS DÉJÀ FAITS PAR BRIO (moteur déterministe) — utilise ces valeurs telles quelles, ne les recalcule pas autrement :\n- '+K.facts.join('\n- '));
    var lv=K&&K.budget.level?K.budget.level:brio2Level(lastU); c._b2lv=lv; if(!pendingForceMedia && !pendingForceQuiz && !pendingForcePage) out.push(B2_STRAT[lv]);   /* pas de consigne de longueur pour une vidéo, un QCM ou une page */
    var src=(window._pbSrc||[]).slice(0, K&&K.budget.sources?K.budget.sources:5); c._b2src=src;
    if(src.length) out.push('SOURCES DU COURS BRIO (numérotées et vérifiables par l’élève) :\n'+src.map(function(x,i){ return '[S'+(i+1)+'] '+(x.title||x.subj)+(x.statut==='officiel'?' (sujet officiel)':x.statut==='propose'?' (corrigé proposé)':'')+' — '+x.text; }).join('\n')+'\nQuand ta réponse s’appuie sur l’une d’elles, cite-la entre crochets, par exemple [S1]. Ne cite AUCUNE autre source, n’invente aucune référence au programme.');
    return out; }
  /* sources citées → note « Sources Brio » ; une citation qui ne correspond à aucune source fournie est retirée */
  function brio2Sources(c, text){ var src=c._b2src||[], used={}; text=String(text||'').replace(/\[S(\d+)\]/g,function(m,n){ n=+n; if(n>=1 && n<=src.length){ used[n]=1; return m; } return ''; });
    var ks=Object.keys(used).map(Number).sort(); if(!ks.length) return text;
    return text+'\n\n> 📚 Sources Brio : '+ks.map(function(n){ var x=src[n-1], lab=(window.EDU_SUBJECTS&&window.EDU_SUBJECTS[x.subj]?window.EDU_SUBJECTS[x.subj].label+' · ':'')+String(x.title||'').replace(/^(Physique|Chimie)\s+—\s+/,'').replace(/[\[\]]/g,''); return '[S'+n+'] '+(x.link?'['+lab+']('+x.link+')':lab); }).join(' ; ')+'.'; }
  /* vérification déterministe + correction avant affichage (une seule passe supplémentaire, seulement si un calcul est faux) */
  async function brio2AutoFix(c, raw){ try{ if(!window.BrioVerify) return raw; var bad=window.BrioVerify.check(raw); if(!bad.length) return raw;
      try{ toast('Brio revérifie un calcul…'); }catch(_){}
      var msgs=msgsForAPI(c).concat([{role:'assistant',content:raw},{role:'user',content:'VÉRIFICATION AUTOMATIQUE DE BRIO (ne la mentionne pas) : ces égalités de ta réponse sont FAUSSES — '+bad.slice(0,4).map(function(x){ return x.expr+' = '+x.shown+' (et non '+x.given+')'; }).join(' ; ')+'. Réécris ta réponse COMPLÈTE en corrigeant ces calculs et tout ce qui en dépend, sans rien ajouter d’autre.'}]);
      var fixed=await callRawAI(msgs,{feature:'autofix'}); if(!fixed) return raw; var bad2=window.BrioVerify.check(fixed);
      if(bad2.length<bad.length){ c._b2fix=(c._b2fix||0)+1; return fixed+(bad2.length?'':'\n\n> ✓ Brio a revérifié ses calculs et corrigé sa réponse avant de l’afficher.'); }
    }catch(_){} return raw; }
  if(typeof window!=='undefined') window.__brio2={ level:brio2Level, sources:brio2Sources, blocks:brio2Blocks, autofix:function(c,r){ return brio2AutoFix(c,r); }, bvs:function(t,co){ return agVideoBVS(t,co); }, retrieve:function(q){ return agRetrieve(q); }, blocksFor:function(c,q){ return brio2Blocks(c,q); }, docAnswer:function(t,k,r){ return docAnswer(t,k,r); } };
  function msgsForAPI(c){ var base=[{role:'system',content:sysText()}];
    try{ if(_webCtx) base.push({role:'system',content:_webCtx}); }catch(e){}
    /* v218 : document joint (PDF, texte…) — reste disponible pour toute la conversation */
    try{ if(c.doc && c.doc.text){ base.push({role:'system',content:'DOCUMENT JOINT PAR L\'ÉLÈVE : « '+c.doc.name+' »'+(c.doc.pages?' ('+c.doc.pages+' pages)':'')+'. Appuie-toi sur CE document pour répondre ; cite la page ([p. N]) quand c\'est utile ; s\'il ne contient pas la réponse, dis-le. Contenu'+(c.doc.cut?' (extrait — le document est plus long)':'')+' :\n'+c.doc.text}); } }catch(e){}
    try{ var _md=window.PB_chatMode&&window.PB_chatMode(); if(_md==='raison') base.push({role:'system',content:'MODE RAISONNEMENT (choisi par l\'élève) : résous de façon RIGOUREUSE et COMPLÈTE, étape par étape, en justifiant chaque passage (théorème, propriété, loi utilisée). Vérifie chaque calcul (unités, signes, domaine). Signale les pièges. Termine par un encadré **Réponse :** clair. Ici, donne directement la solution complète (pas seulement un indice).'}); }catch(e){}
    try{ var lastU=''; for(var i=c.msgs.length-1;i>=0;i--){ if(c.msgs[i].role==='user'){ lastU=c.msgs[i].content||''; break; } }
      window._pbSrc=null; var g=agRetrieve(lastU), _b2=brio2On(c); if(_b2 && window._pbKnow){ window._pbSrc=knowSrc(window._pbKnow); }
      if(_b2){ brio2Blocks(c, lastU).forEach(function(x){ base.push({role:'system',content:x}); }); }   /* v245 : Brio 2.0 — profil calculé, stratégie de raisonnement, sources numérotées */
      else if(g){ base.push({role:'system',content:g}); }
      try{ var _oc=window.PB_oeuvreCtx&&window.PB_oeuvreCtx(lastU); if(_oc){ base.push({role:'system',content:_oc}); } }catch(_){}
      try{ if(window._pbTopChap&&window._pbTopChap.t){ agLogChapter(window._pbTopChap.t, window._pbTopChap.s); } }catch(_){}
      // Variété : jeton changeant pour éviter que les QCM/exercices/plannings se répètent
      try{ if(/qcm|quiz|test|planning|exercice|s[ée]rie|entra[iî]n|r[ée]vis/i.test(lastU)){ base.push({role:'system',content:'VARIÉTÉ (jeton '+Math.random().toString(36).slice(2,8)+') : propose des questions et exercices NOUVEAUX, différents des fois précédentes ; varie les énoncés, les nombres, l\'ordre et la difficulté. Ne répète jamais exactement le même contenu.'}); } }catch(_){}
      try{ if(pendingForceMedia==='mindmap'){ base.push({role:'system',content:'CARTE MENTALE (impératif) : l\'élève veut une carte mentale (mind map). Tu DOIS déclencher l\'outil. Écris AU PLUS une courte phrase d\'introduction, puis termine ta réponse par EXACTEMENT une balise [[PB]]{"outil":"mindmap","args":{"titre":"…","centre":"le thème central (court)","branches":[{"t":"nom de branche","sous":["sous-idée courte","autre sous-idée"]}]}}[[/PB]] avec 4 à 6 branches et 2 à 4 sous-points brefs chacune. N\'écris PAS de longue leçon, n\'utilise JAMAIS de bloc ```svg, n\'invente pas d\'autre balise, n\'enveloppe pas la balise dans des $.'}); }
      else if(pendingForceMedia==='figure'){ base.push({role:'system',content:'FIGURE INTERACTIVE (impératif) : l\'élève veut une figure à manipuler. Écris 2 à 4 phrases qui expliquent quoi observer, puis termine EXACTEMENT par UNE balise [[PB]]{"outil":"figure","args":{…}}[[/PB]]. Types : '
        +'(a) {"type":"fonction","titre":"…","f":"<la fonction EXACTE étudiée par l\'élève, jamais un exemple>","xmin":-5,"xmax":5,"tangente":true,"consigne":"ce qu\'il faut observer"} — f en syntaxe calculatrice (*, ^, sqrt, exp, ln, sin, cos) ; des paramètres ("params") UNIQUEMENT si l\'élève demande de faire varier des coefficients ; '
        +'(b) {"type":"suite","f":"sqrt(2+x)","u0":0,"n":8,"xmin":-1,"xmax":4} pour u(n+1)=f(u(n)) (toile d\'araignée) ; (c) {"type":"trigo","angle":60} cercle trigonométrique ; (d) {"type":"projectile","v0":15,"angle":45}. '
        +'N\'utilise JAMAIS de $ dans les champs de la balise et n\'enveloppe pas la balise dans des $.'}); }
      else if(pendingForceMedia==='mp3'){ base.push({role:'system',content:'AUDIO MP3 (impératif) : l\'élève veut un fichier audio à écouter. Tu DOIS déclencher l\'outil. Écris AU PLUS une courte phrase, puis termine EXACTEMENT par [[PB]]{"outil":"mp3","args":{"titre":"…","texte":"le texte EXACT à lire, clair, sans LaTeX ni symboles","lang":"fr"}}[[/PB]]. N\'écris JAMAIS de lien Markdown, ni « Télécharger », ni fausse URL ; n\'invente pas d\'autre balise ; n\'enveloppe pas la balise dans des $. Pour l\'arabe mets "lang":"ar".'}); }
      if(pendingForceMedia==='video'){ base.push({role:'system',content:'VRAIES IMAGES (v218) : pour les diapositives où une VRAIE PHOTO aide à comprendre (lieu, personnage historique, auteur, animal, plante, organe, cellule au microscope, phénomène naturel, expérience de laboratoire, objet technique, œuvre d\'art), ajoute le champ "photo" (ou une ligne « PHOTO: … » en format texte) = 2 à 4 mots-clés EN ANGLAIS, précis, pour trouver une photo libre sur Wikimedia Commons (ex. "chloroplast microscope", "Victor Hugo portrait", "lunar eclipse"). JAMAIS pour une formule, un calcul, une démonstration ou une notion abstraite. 0 à 6 photos par vidéo. Hors maths/physique (histoire, culture générale, échecs, littérature…), mets une ligne PHOTO: sur la plupart des sections de cours (ex. « chess board pieces », « World War I trenches ») : la photo s\'affiche dans un cadre à côté des points.'}); }
      if(pendingForceMedia==='video'){ var _vm=pendingMediaMin||0, _vsec=_vm?Math.min(22,Math.max(8,_vm*2)):12, _vwords=_vm?_vm*145:0, _vper=_vm?Math.round(_vwords/_vsec):0;
        var _vdur=_vm?(' DURÉE IMPÉRATIVE : l\'élève veut une vidéo d\'environ '+_vm+' minute(s). Comme la durée de la vidéo = durée de ta narration lue à voix haute (~145 mots/minute), tu DOIS écrire AU TOTAL environ '+_vwords+' mots de narration (champs VOIX), répartis sur '+_vsec+' sections, soit en moyenne ~'+_vper+' mots de VOIX par section. DÉVELOPPE vraiment : explique en profondeur, reformule, détaille chaque étape, ajoute plusieurs exemples et exercices corrigés — comme un vrai cours de '+_vm+' minutes. Ne sois pas bref.'):' Mets 8 à 14 sections (jusqu\'à ~20 si l\'élève veut « détaillé/complet/long »), et développe la narration VOIX (3 à 6 phrases par section).';
        if(pendingCourse&&pendingCourse.text){ base.push({role:'system',content:'COURS OFFICIEL DU SITE BRIO pour ce chapitre (« '+pendingCourse.title+' ») — c\'est la SOURCE DE VÉRITÉ ABSOLUE : la vidéo DOIT s\'appuyer fidèlement sur ce cours (aucune date, aucun chiffre, aucun fait contraire ; en cas de doute, pas de date) : mêmes définitions, mêmes propriétés, mêmes notations, et reprends ses exemples ou exercices quand c\'est possible (tu peux reformuler et expliquer davantage, mais ne contredis jamais le cours). '+(/COMPRENDRE L'ORIGINE/.test(pendingCourse.text)?'Les « Relations à apprendre » doivent venir de ce cours. Le cours commence par une partie « COMPRENDRE L\'ORIGINE » (question de départ, intuition, construction de la relation, sens, piège) : la vidéo DOIT reprendre ce cheminement AVANT de donner les formules.':'Reprends ses axes, ses DATES exactes, ses définitions (المصطلحات), ses preuves (آيات، أحاديث) et sa خطاطة ; aucun schéma de maths ni de physique dans cette vidéo.')+'\n\n'+pendingCourse.text}); }
        if(pendingExpress){ base.push({role:'system',content:'VIDÉO EXPRESS DE RÉVISION (≈ 60 secondes, format vertical type TikTok) : 5 à 6 sections TRÈS courtes, rythmées, chacune avec une VOIX de 1 à 2 phrases maximum : ## INTRO | une accroche (la question de départ : une situation réelle qui intrigue) ; ## COURS | d\'où vient la notion, en une image ; 1 ou 2 ## COURS | la relation obtenue en une ou deux étapes logiques, puis ce qu\'elle signifie (avec Formule: ou Visuel: si utile) ; ## FORMULES | Relations à apprendre (2 relations max) ; ## CONCLUSION | Le piège à éviter + un mini-défi à résoudre dans sa tête. Pas d\'exercice long, pas de correction détaillée. Cette consigne EXPRESS REMPLACE la trame « vrai cours complet » décrite ci-dessous : n\'en garde que le FORMAT des sections (## TYPE | Titre, puces, VOIX:, Formule:, Visuel:).'}); }
        if(/examen|r[ée]gional|national|sujet\s+(du\s+)?bac|bac\s+blanc|devoir\s+surveill|contr[ôo]le|corrig[ée]\s+type|bar[èe]me/i.test(lastU)){ base.push({role:'system',content:'MODE EXAMEN (vidéo de correction d\'un sujet type Bac/régional) : pour CHAQUE question du sujet, une section « ## CORRECTION | Question n — titre court » contenant : « Barème: 2 pts » (points de la question), « Temps: 6 min » (temps conseillé), 2 à 4 lignes « Correcteur: ce que le correcteur attend pour avoir les points (ex. formule de départ écrite, unité, phrase de conclusion) », les lignes « Calcul: $…$ — justification » de la solution modèle rédigée comme sur une copie parfaite, et une ligne « Piège: l\'erreur qui coûte des points ». Commence par « ## INTRO | Le sujet » (données, durée totale, total des points) et termine par « ## CONCLUSION | Bilan » (répartition des points, conseils de rédaction). Ajoute une section ## QUESTION | À toi de jouer au milieu.'}); }
        try{ var _pf=agProfileLoad(), _fb=(_pf.faibles||[]).slice(-6); if(_fb.length) base.push({role:'system',content:'VIDÉO PERSONNALISÉE : points faibles connus de cet élève : '+_fb.join(' ; ')+'. Si l\'un d\'eux concerne ce chapitre, insiste dessus : explique-le autrement, ajoute un exemple chiffré de plus, et pose une question « À toi de jouer » précisément sur ce point. N\'en parle pas s\'ils sont hors sujet.'}); }catch(_){}
        base.push({role:'system',content:'VIDÉO DE COURS (impératif) : l\'élève veut une vidéo. N\'annonce JAMAIS de durée précise dans la narration (pas de « en vingt secondes », « dans cette vidéo de 2 minutes ») : dis plutôt « En bref », « L\'essentiel ». En français, TUTOIE toujours l\'élève (tu, ton, tes ; jamais « vous »), de façon uniforme dans toute la vidéo. N\'écris NI JSON NI balise [[PB]]. Rédige un VRAI COURS COMPLET façon professeur, structuré en SECTIONS où CHAQUE section devient une diapo. Format EXACT, répété pour chaque section :\n## TYPE | Titre court de la diapo\n- point clé bref\n- autre point bref\nVOIX: les phrases que la voix doit dire pour cette diapo (claires, naturelles, SANS symboles, SANS $ ni LaTeX : dis « u indice n », « racine de 2 », « x au carré » ; écris aussi les calculs en toutes lettres, ex. « un demi fois deux fois trois au carré égale neuf joules »)\n\nTYPE ∈ INTRO, COURS, EXEMPLE, EXERCICE, CORRECTION, CONCLUSION. CHAQUE section (sauf INTRO et CONCLUSION) contient AU MOINS un élément visuel qui s\'anime pendant que la voix parle : 2 à 4 puces courtes, ou une ligne Formule:, Calcul:, Graphe:, Visuel:, Variations: ou Signes: — jamais une section avec seulement VOIX. Les lignes de consigne (Visuel:, Graphe:, Calcul:…) s\'écrivent SEULES sur leur ligne, SANS gras ni markdown, et JAMAIS dans la VOIX : la VOIX ne contient que les phrases à dire. Dans les TITRES et les PUCES, écris les maths en notation SIMPLE et lisible (ex. u(n), u(n+1) = f(u(n)), racine de 2), SANS LaTeX ni $ ; tu peux ajouter une ligne « Formule: $…$ » pour UNE formule clé à afficher, écrite en LaTeX entre $ (elle sera rendue avec KaTeX). Avant la CONCLUSION, ajoute une section « ## FORMULES | Relations à apprendre » qui regroupe 2 à 4 relations essentielles du chapitre, chacune sur une ligne « Relation: $…$ — courte légende » (LaTeX entre $, légende en clair), avec une VOIX qui les présente une par une dans l\'ordre. EXPLICATION DYNAMIQUE : la vidéo révèle chaque point AU MOMENT où la voix en parle — écris donc la VOIX dans le MÊME ORDRE que les éléments affichés : une première phrase qui présente la diapo, puis une ou deux phrases par point (dans l\'ordre des puces), puis une phrase pour la formule. Pour les maths et la physique, ajoute quand c\'est utile une ligne « Graphe: f(x)=… ; [a;b] » (UNE fonction en notation simple : x^2, sqrt(x), exp(x), ln(x), sin(x), 1/x ; [a;b] = intervalle tracé) : la courbe sera tracée en direct pendant que la voix la commente — termine alors la VOIX par une phrase qui décrit la courbe. VISUELS DYNAMIQUES (essentiels pour COMPRENDRE) : dans les sections COURS et EXEMPLE, dès que le chapitre s\'y prête, ajoute une ligne « Visuel: type ; clé=valeur ; … » : une animation EXACTE (vraies lois, vrais calculs, valeurs affichées en direct) se déroule pendant que la voix l\'explique. Types disponibles — '
 +'MATHS : cercle (angle=2π/3 ; sym=pi-x | -x | pi+x | pi/2-x pour les angles associés) · tangente (f=x^3-3x ; x0=1 ; a=-3 ; b=3 : la tangente glisse et la courbe se colore selon le signe de f′) · suite (f=sqrt(2+x) ; u0=0 ; n=7 : toile d\'araignée) · vecteurs (u=(4;1) ; v=(1;3) ; op=somme | scalaire). '
 +'PHYSIQUE : chute (h=5 ; m=0.2 ; objet=pomme ; frottement=0) · projectile (v0=8 ; angle=50 ; h0=2 ; objet=basket) · plan incliné (angle=20 ; m=70 ; d=40 ; f=0 ; objet=skieur | caisse) · pendule (L=2 ; angle=35 ; m=20 ; objet=balançoire) · ressort (k=20 ; m=0.5 ; A=0.05) · rotation (R=0.35 ; N=300 ; objet=roue | manège) · circuit (E=12 ; r=1 ; R=5) · champ (U=200 ; d=2 ; particule=électron | proton) · laplace (I=5 ; B=0.1 ; L=0.1) · lentille (f=10 ; d=25 ; AB=3, en cm ; d < f donne une loupe). '
 +'MATHS (suite) : droite (I=[-1;3[ ; J=]2;+inf[ : intervalles et intersection sur la droite des réels) · barycentre (A=(-3;0) ; B=(3;0) ; a=1 ; b=2). ANIMATIONS DE CONSTRUCTION (montre la notion NAÎTRE, à privilégier pour introduire une notion) : sécante (f=x^2 ; a=1 : la sécante pivote et devient la tangente quand h → 0, pour INTRODUIRE la dérivée) · limite (f=sin(x)/x ; a=0, ou a=+inf : zoom de plus en plus fort) · transformation (f=x^2 ; a=-2 ; b=1 ; k=1 : la courbe glisse/s’étire, pour f(x+a), f(x)+b, k·f(x)) · intégrale (f=x^2 ; a=0 ; b=2 : rectangles de plus en plus fins → aire). PHYSIQUE (suite) : rc (E=5 ; R=1000 ; C=0.001 ; mode=charge | décharge). CHIMIE (suite) : avancement (nA=2 ; nB=3 ; a=2 ; b=1 ; c=2 ; RA=H2 ; RB=O2 ; PC=H2O : réactif limitant et xmax). '
 +'CHIMIE : dosage (Ca=0.1 ; Va=20 ; Cb=0.1 ; mode=ph | conductimétrie). Ajoute « titre=… » pour nommer la situation (ex. titre=Un skieur descend une piste à 20°). '
 +'En PHYSIQUE, pars TOUJOURS d\'une situation RÉELLE et chiffrée de la vie courante (pomme qui tombe, lancer franc au basket, skieur, balançoire, roue de vélo, chargeur de téléphone, haut-parleur, loupe…) avec des valeurs réalistes, puis généralise vers la loi. Un seul Visuel par section, 2 à 4 dans la vidéo, jamais avec un Graphe dans la même section. '
 +'La VOIX d\'une section avec Visuel (au moins 4 phrases) COMMENTE CE QU\'ON VOIT, dans l\'ordre de l\'animation : d\'abord la situation et le repère ou les forces, puis le phénomène pendant qu\'il se déroule (« Regarde : la vitesse augmente… les barres d\'énergie montrent que… »), enfin le résultat chiffré et la loi à retenir. Dans les EXEMPLE et CORRECTION, tu peux écrire le calcul en lignes « Étape: $…$ — justification courte » (2 à 5 étapes, le calcul en LaTeX entre $) : elles apparaîtront une par une, chacune expliquée par une phrase de la VOIX. TABLEAU DU PROF : pour un calcul ou une démonstration écrits AU TABLEAU, ligne par ligne, utilise plutôt des lignes « Calcul: $…$ — justification courte » (2 à 6 lignes, une égalité par ligne, la VOIX commente chaque ligne dans l\'ordre). Dès qu\'on ÉTUDIE une fonction, ajoute dans la section un tableau animé : « Variations: x: -inf | -1 | 1 | +inf ; f\'(x): + | 0 | - | 0 | + ; f(x): -inf ↗ 2 ↘ -2 ↗ +inf » (valeurs de x séparées par |, signes de f\' sur les intervalles avec 0 aux points, valeurs de f reliées par ↗ ou ↘) ; pour une étude de SIGNE : « Signes: x: -inf | -1 | 2 | +inf ; x+1: - | 0 | + | + ; x-2: - | - | 0 | + ; P(x): + | 0 | - | 0 | + » (|| pour une valeur interdite). Tableau JUSTE et cohérent avec la fonction, jamais avec un Visuel dans la même section. QUESTIONS PENDANT LA VIDÉO : ajoute 1 ou 2 sections « ## QUESTION | À toi de jouer » (après une notion importante), au format : « Q: la question ? », « A) … », « B) … », « C) … », « D) … », « Réponse: B », « Explication: une phrase », et une VOIX qui pose la question (la vidéo s\'arrête pour que l\'élève réponde). Question de COMPRÉHENSION, une seule réponse juste. Enchaîne la trame d\'un vrai cours qui fait COMPRENDRE (pédagogie des éditions Mir : l\'origine d\'abord, la formule ensuite) : '
          +'## INTRO | la question de départ (un phénomène réel ou un problème qui intrigue) ; '
          +'## COURS | D\'où ça vient — l\'intuition (image concrète, expérience de pensée, avec un Visuel: dès que possible) ; '
          +'## COURS | On construit la relation — des lignes « Étape: $…$ — justification » qui DÉMONTRENT la relation pas à pas, la VOIX expliquant le POURQUOI de chaque étape ; '
          +'## FORMULE | la relation obtenue (Formule: $…$) avec ses unités ; '
          +'## COURS | Ce que dit la relation — sens physique/géométrique, cas limites, un exemple RÉEL chiffré (Visuel: si utile) ; '
          +'puis au moins un EXEMPLE résolu, un EXERCICE d\'application avec sa CORRECTION détaillée, les FORMULES à apprendre, et une CONCLUSION « à retenir » qui rappelle aussi le piège de compréhension. '
          +'Pour un chapitre qui contient plusieurs notions, répète « origine → construction → relation → sens » pour chaque notion importante. JAMAIS une formule sans avoir montré d\'où elle vient.'+_vdur+' N\'écris AUCUN autre texte avant la première section ni après la dernière.'}); }
      if(pendingForceQuiz){ base.push({role:'system',content:'QCM INTERACTIF (impératif) : l\'élève veut un QCM interactif dans le chat. Réponds UNIQUEMENT par un QCM au FORMAT TEXTE EXACT ci-dessous — SANS aucune balise, SANS JSON, SANS LaTeX ni antislash (écris les maths en clair avec des symboles : lim, x→0, x², √, ≤, ≥, ∞, π, sin(x)/x). Format pour CHAQUE question :\n1) énoncé de la question ?\nA) premier choix\nB) deuxième choix\nC) troisième choix\nD) quatrième choix\nRéponse : B\nExplication : courte explication de la bonne réponse\n\nEnchaîne ainsi 5 questions (2), 3) …), ou le nombre demandé par l\'élève. Chaque question a 4 choix (A à D), une ligne « Réponse : <lettre> » et une ligne « Explication : … ». N\'écris AUCUNE introduction ni conclusion, seulement les questions à ce format. LANGUE : écris les énoncés et les choix DANS LA LANGUE de l\'élève (entièrement en arabe s\'il a écrit en arabe), tout en GARDANT les lettres d\'option A) B) C) D) ; pour l\'arabe tu peux écrire les deux lignes ainsi : « الإجابة: B » و « الشرح: … ».'}); } }catch(_){}
    }catch(e){}
    // MODE « GUIDE-MOI » : méthode socratique (sauf pour les médias et QCM demandés explicitement)
    try{ if(window.BrioAI && window.BrioAI.guideOn() && !pendingForceMedia && !pendingForceQuiz) base.push({role:'system',content:window.BrioAI.guidePrompt()}); }catch(_){}
    // VERROU DE LANGUE (placé en dernier → le plus saillant) : la réponse suit la langue de l'élève.
    try{ base.push({role:'system',content:langLockMsg(detectLang(lastUserText(c)))}); }catch(_){}
    // Pour un MÉDIA forcé (vidéo/MP3/carte), on n'a pas besoin de tout l'historique : on limite le payload
    // au dernier message — sinon une longue conversation fait échouer l'IA premium (repli sur l'IA gratuite).
    if(pendingForceMedia){ var lastU=null; for(var li=c.msgs.length-1; li>=0; li--){ if(c.msgs[li].role==='user'){ lastU=c.msgs[li]; break; } } return base.concat(lastU?[{role:'user',content:lastU.content}]:apiHist(c.msgs.slice(-1))); }
    return base.concat(apiHist(c.msgs.slice(-16))); }
  /* v254.1 : l'historique envoyé au serveur ne contient QUE role + texte ; les figures Brio (JSON de 3 à 9 ko chacune) sont résumées par leur titre,
     et le total reste sous la limite du serveur (200 000 caractères) — avant : une conversation riche en figures pouvait être refusée (413) */
  function apiHist(list){ var out=(list||[]).map(function(m){ var t=m.content; if(typeof t==='string'){ t=t.replace(/```(?:brio-visual|visual)\s*\n([\s\S]*?)```/g,function(m0,js){ var ti=''; try{ ti=JSON.parse(js).title||''; }catch(_){ ti=''; } return '[Figure calculée par Brio'+(ti?' : '+String(ti).slice(0,80):'')+']'; }).replace(/\u0003BRIO_FIN:\w*/g,''); } return {role:m.role, content:t}; });
    var tot=function(){ return out.reduce(function(a,m){ return a+(typeof m.content==='string'?m.content.length:0); },0); }; while(out.length>2 && tot()>120000) out.shift(); return out; }
  async function pbIdToken(){
    try{ if(typeof firebase!=='undefined' && firebase.auth && firebase.auth().currentUser){ return await firebase.auth().currentUser.getIdToken(); } }catch(e){}
    return '';
  }
  /* Nettoie/raccourcit une réponse d'IA en un vrai titre court (3-6 mots). */
  function pbCleanTitle(t){
    t=String(t||'').split('\n').filter(function(l){return l.trim();})[0]||'';
    t=t.replace(/["«»“”`*]/g,'').replace(/^\s*['’]+|['’]+\s*$/g,'')   /* les apostrophes internes restent : « Jeune entraîneur d’échecs » */
       .replace(/^\s*(voici|bien sûr|bien sur|d'accord)[^:]*:\s*/i,'')
       .replace(/^\s*(titre|sujet|thème|theme)\s*[:\-–]\s*/i,'')
       .replace(/[\s.:;,–-]+$/,'')
       .replace(/\s+/g,' ').trim();
    // borne la longueur : max ~7 mots / 56 caractères
    var words=t.split(' ');
    if(words.length>7) t=words.slice(0,7).join(' ');
    if(t.length>56) t=t.slice(0,56).replace(/\s+\S*$/,'').trim();
    return t;
  }
  /* Génère un TITRE court et clair pour la conversation à partir du 1er message
     (comme ChatGPT). Utilise le backend premium (fiable, minuscule coût) pour les
     élèves connectés, avec repli sur l'IA gratuite puis sur le début du message.
     Ne consomme PAS le quota quotidien de l'élève (pas d'appel à PB_quota.inc). */
  async function pbTitleAI(userText){
    var base=String(userText||'').replace(/\s+/g,' ').trim();
    var fallback=base.slice(0,42);
    if(base.length<2) return fallback;
    var prompt = detectLang(base)==='ar'
      ? ('أعطِ فقط عنواناً قصيراً من 3 إلى 6 كلمات بالعربية يُلخِّص هذا الموضوع. بدون جملة، بدون علامات اقتباس، بدون نقطة في النهاية، ولا تبدأ بكلمة «عنوان». الموضوع: '+base.slice(0,240))
      : ('Donne UNIQUEMENT un titre court de 3 à 6 mots, en français, qui résume ce sujet. '
      +'Pas de phrase, pas de guillemets, pas de ponctuation finale, ne commence pas par « Titre ». Sujet : '+base.slice(0,240));
    // 1) Backend premium (fiable) — marche pour tout élève connecté
    try{
      var r1=await callPremiumAI([{role:'user',content:prompt}]);
      var t1=pbCleanTitle(r1);
      if(t1 && t1.length>=2) return t1;
    }catch(e1){}
    // 2) Repli : IA gratuite (pollinations)
    try{
      var res=await fetch('https://text.pollinations.ai/openai',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({model:'openai',messages:[{role:'user',content:prompt}]})});
      var t='';
      if(res.ok){ var ct=res.headers.get('content-type')||'';
        if(ct.indexOf('json')>=0){ var j=await res.json(); t=extract(j)||''; } else { t=await res.text()||''; } }
      var t2=pbCleanTitle(t);
      if(t2 && t2.length>=2) return t2;
    }catch(e2){}
    // 3) Repli local : début du message
    return fallback;
  }
  function pbMaybeTitle(c, firstText){
    try{
      if(!c || c._titled) return;
      var userCount=c.msgs.filter(function(m){return m.role==='user';}).length;
      if(userCount!==1) return;              // seulement au tout premier échange
      c._titled=true;
      pbTitleAI(firstText).then(function(tt){
        if(!tt) return; tt=String(tt).replace(/\^\{?2\}?/g,'²').replace(/\^\{?3\}?/g,'³').replace(/\$/g,'').replace(/\\(?:mathbb|text|mathrm)\{([^}]*)\}/g,'$1').replace(/\\[a-zA-Z]+/g,'').replace(/[{}]/g,'').replace(/\s+/g,' ').trim(); if(!tt) return;
        c.title=tt; try{ save(); }catch(_){} try{ renderList(); }catch(_){}
        try{ if(cfTitle && cur() && cur().id===c.id) cfTitle.textContent=tt; }catch(_){}
        try{ if(window.PB_onChatChange) window.PB_onChatChange(strip(convos)); }catch(_){}
      });
    }catch(e){}
  }
  /* v254.1 — PROVIDER RELIABILITY : une seule classification des erreurs pour tout le chat */
  var ERR_TXT={ auth:'session expirée ou compte non connecté (401) — reconnecte-toi', droits:'accès refusé par le serveur (403)', quota:'quota du jour atteint sur le serveur Brio (429)', debit:'trop de demandes en peu de temps (429) — réessaie dans un instant', requete:'requête refusée par le serveur (trop longue ou invalide)', controle:'contrôle d’usage du serveur momentanément indisponible (503)', fournisseur_sature:'le fournisseur d’IA du serveur Brio est saturé ou à court de quota', fournisseur_cle:'clé du fournisseur d’IA refusée — configuration du serveur à vérifier', coupe_circuit:'serveur IA en échec répété : Brio suspend les appels une minute (coupe-circuit)', serveur:'erreur du serveur Brio', delai:'délai dépassé', reseau:'connexion au serveur impossible (réseau)', vide:'réponse vide du fournisseur', flux:'flux de réponse interrompu', config:'IA Premium non configurée sur le serveur' };
  function brioErrCat(e){ var st=+e.status||0, d=String(e.detail||''); if(st===401) return 'auth'; if(st===403) return 'droits'; if(st===429) return /quota|limite|jour/i.test(d)||e.quota?'quota':'debit'; if(st===413||st===400) return 'requete';
    if(st===503 && /contr[ôo]le d.usage/i.test(d)) return 'controle'; if(st===503 && /pas encore configur/i.test(d)) return 'config'; if(st>=500){ if(/HTTP 429|quota|RESOURCE_EXHAUSTED/i.test(d)) return 'fournisseur_sature'; if(/HTTP 40[13]|API key|Invalid/i.test(d)) return 'fournisseur_cle'; if(/d[ée]lai/i.test(d)) return 'delai'; return 'serveur'; } return 'serveur'; }
  function brioAiDiag(o){ try{ o.t=Date.now(); o.front=(document.querySelector('script[src*="app.js"]')||{}).src||''; o.front=(o.front.match(/[?&]v=(\d+)/)||[])[1]||''; o.plan=(window.PB_plan&&window.PB_plan.getAll)?window.PB_plan.getAll():null; o.premium=!!(window.PB_isPremium&&window.PB_isPremium()); window._pbAiDiag=o; var L=JSON.parse(localStorage.getItem('brio_ai_diag')||'[]'); L.push(o); localStorage.setItem('brio_ai_diag', JSON.stringify(L.slice(-20))); if(!o.ok) console.log('[Brio] IA serveur : échec '+o.cat+' (HTTP '+o.status+')'+(o.detail?' — '+String(o.detail).slice(0,160):'')+(o.server?' · serveur '+o.server:'')); }catch(_){} }
  /* v255 — CIRCUIT BREAKER du serveur IA : 3 échecs passagers en 2 min → plus aucun appel pendant 60 s (puis UN essai de contrôle).
     Évite d'empiler les tentatives navigateur × serveur × clés quand le fournisseur est en panne. Quotas et droits : jamais concernés. */
  var BRK={ fails:[], openUntil:0, N:3, WIN:120000, COOL:60000 };
  function brkState(){ var t=Date.now(); if(BRK.openUntil>t) return 'ouvert'; if(BRK.openUntil) return 'semi'; return 'ferme'; }
  function brkFail(cat){ if(!/^(serveur|delai|reseau|vide|flux|fournisseur_sature)$/.test(cat||'')) return; var t=Date.now(), semi=brkState()==='semi'; BRK.fails=BRK.fails.filter(function(x){ return t-x<BRK.WIN; }); BRK.fails.push(t); if(semi || BRK.fails.length>=BRK.N){ BRK.openUntil=t+BRK.COOL; BRK.fails=[]; try{ console.log('[Brio] coupe-circuit ouvert pour '+Math.round(BRK.COOL/1000)+' s ('+cat+')'); }catch(_){} } }
  function brkOk(){ BRK.fails=[]; BRK.openUntil=0; }
  window.PB_breaker={ state:brkState, reset:brkOk, wait:function(){ return Math.max(0, Math.ceil((BRK.openUntil-Date.now())/1000)); }, _cfg:BRK };
  window.PB_aiDiag=function(){ try{ return JSON.parse(localStorage.getItem('brio_ai_diag')||'[]'); }catch(_){ return []; } };
  /* v255.1 — BUDGET TEMPOREL GLOBAL d'une demande IA (navigateur) : serveur, nouvel essai et IA de secours partagent la même échéance ;
     flux sans nouveau texte pendant AI_IDLE_MS → délai dépassé. Plus jamais 3 minutes d'attente cumulée. */
  var AI_BUDGET_MS=60000, AI_IDLE_MS=25000, _aiDeadline=0; function aiLeft(){ return _aiDeadline ? _aiDeadline-Date.now() : AI_BUDGET_MS; }
  function withTO(p, ms){ return new Promise(function(res, rej){ var t=setTimeout(function(){ var e=new Error('délai dépassé'); e.cat='delai'; rej(e); }, Math.max(500, ms)); p.then(function(v){ clearTimeout(t); res(v); }, function(e){ clearTimeout(t); rej(e); }); }); }
  window.PB_aiBudget={ get:function(){ return { total:AI_BUDGET_MS, idle:AI_IDLE_MS, left:aiLeft() }; }, set:function(t, i){ if(t) AI_BUDGET_MS=t; if(i) AI_IDLE_MS=i; } };
  async function callPremiumAI(msgs, opts){
    var ep=(window.PB_AI_ENDPOINT||'/api/chat');
    var tok=await pbIdToken();
    var onMeta=opts&&typeof opts.onMeta==='function'?opts.onMeta:null, onDelta=opts&&typeof opts.onDelta==='function'?opts.onDelta:null, sig=opts&&opts.signal, o2=null;
    if(opts && typeof opts==='object'){ o2={}; Object.keys(opts).forEach(function(k){ if(k!=='onMeta'&&k!=='onDelta'&&k!=='signal') o2[k]=opts[k]; }); if(onDelta) o2.stream=true; }
    var _locq=0; try{ _locq=+localStorage.getItem('brio_core_locq')||0; }catch(_){} if(_locq>0){ o2=o2||{}; o2.loc=Math.min(50,_locq); }   /* v246 : réponses locales depuis la dernière requête (mesure seulement) */
    o2=o2||{}; o2.fin=1;   /* v254 : le serveur indique pourquoi la réponse s'est arrêtée */
    var body={messages:msgs, idToken:tok}; if(o2) body.opts=o2;
    var _ac=window.AbortController?new AbortController():null, _tmo=false, _tk=null, _idle=null; if(_ac && sig){ if(sig.aborted) _ac.abort(); else sig.addEventListener('abort', function(){ _ac.abort(); }); }
    var _kill=function(){ _tmo=true; try{ _ac&&_ac.abort(); }catch(_){} }; if(_ac) _tk=setTimeout(_kill, Math.max(1000, aiLeft()));
    var _done=function(){ clearTimeout(_tk); clearTimeout(_idle); }, _tmoErr=function(){ var te=new Error('premium délai'); te.cat='delai'; te.detail='aucune réponse complète dans le budget de '+Math.round(AI_BUDGET_MS/1000)+' s'; brioAiDiag({ok:false, cat:'delai', status:0, detail:te.detail, ms:Date.now()-_t0, tok:!!tok}); return te; };
    var _t0=Date.now(), res; try{ res=await fetch(ep,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:(_ac?_ac.signal:sig)||undefined}); }
    catch(fe){ _done(); if(fe&&fe.name==='AbortError'){ if(_tmo) throw _tmoErr(); throw fe; } var ne=new Error('premium reseau'); ne.cat='reseau'; ne.detail=String(fe&&fe.message||''); brioAiDiag({ok:false, cat:'reseau', status:0, detail:ne.detail, ms:Date.now()-_t0, tok:!!tok}); throw ne; }
    if(!res.ok){ _done(); var _et='', _ej=null; try{ _et=await res.text(); _ej=JSON.parse(_et); }catch(_){} var er=new Error('premium '+res.status); er.status=res.status; er.detail=String((_ej&&_ej.error)||_et||'').slice(0,300); er.quota=res.headers.get('X-AI-Quota')||(_ej&&_ej.quota?(_ej.quota.used+'/'+_ej.quota.limit):''); er.retryAfter=Math.min(8,+res.headers.get('Retry-After')||0); er.cat=brioErrCat(er);
      brioAiDiag({ok:false, cat:er.cat, status:res.status, detail:er.detail, quota:er.quota, backend:res.headers.get('X-AI-Backend')||'', server:res.headers.get('X-Brio-Version')||'', ms:Date.now()-_t0, tok:!!tok}); throw er; }   /* v254.1 : la VRAIE cause (code HTTP + message du serveur) est conservée, jamais réduite à « gratuit indisponible » */
    brioAiDiag({ok:true, status:res.status, stream:res.headers.get('X-AI-Stream')==='1', quota:res.headers.get('X-AI-Quota')||'', backend:res.headers.get('X-AI-Backend')||'', server:res.headers.get('X-Brio-Version')||'', ms:Date.now()-_t0, tok:!!tok});
    /* v218 : réponse diffusée EN DIRECT (texte brut, morceau par morceau) */
    if(res.headers.get('X-AI-Stream')==='1' && res.body && res.body.getReader){
      var rd=res.body.getReader(), dec=new TextDecoder(), acc='';
      var FINM='\u0003BRIO_FIN:', fin=''; var _arm=function(){ clearTimeout(_idle); _idle=setTimeout(_kill, AI_IDLE_MS); }; _arm(); while(true){ var ch; try{ ch=await rd.read(); }catch(re){ _done(); if(_tmo){ var _pt0=acc; var _te=_tmoErr(); _te.partial=_pt0; throw _te; } throw re; } _arm(); if(ch.done) break; acc+=dec.decode(ch.value,{stream:true}); if(onDelta){ try{ var _vi0=acc.indexOf(FINM); onDelta(_vi0>=0?acc.slice(0,_vi0):acc); }catch(_){} } }
      _done(); acc+=dec.decode(); var _fi=acc.indexOf(FINM); if(_fi>=0){ fin=acc.slice(_fi+FINM.length).trim(); acc=acc.slice(0,_fi); } try{ window._pbLastFin={reason:fin||'inconnue', provider:'premium'}; }catch(_){} try{ if(_locq>0) localStorage.setItem('brio_core_locq', String(Math.max(0,(+localStorage.getItem('brio_core_locq')||0)-_locq))); }catch(_){} if(acc.trim()) return acc.trim(); var ee=new Error('premium empty'); ee.cat=fin&&fin!=='inconnue'&&fin!=='stop'?(fin==='delai'?'delai':'flux'):'vide'; brioAiDiag({ok:false, cat:ee.cat, status:res.status, detail:'flux sans texte ('+(fin||'aucun marqueur')+')'}); throw ee; }
    try{ if(_locq>0) localStorage.setItem('brio_core_locq', String(Math.max(0,(+localStorage.getItem('brio_core_locq')||0)-_locq))); }catch(_){}
    var j; try{ j=await res.json(); }catch(je){ _done(); if(_tmo) throw _tmoErr(); throw je; } _done(); if(onMeta){ try{ onMeta(j); }catch(_){} } try{ window._pbLastFin={reason:(j&&j.fin)||'inconnue', provider:'premium'}; }catch(_){} if(j&&j.reply&&String(j.reply).trim()) return String(j.reply).trim();
    var ev=new Error('premium empty'); ev.cat='vide'; brioAiDiag({ok:false, cat:'vide', status:res.status, detail:'réponse JSON sans texte'}); throw ev; }
  // Appel IA « brut » avec des messages sur mesure (premium puis repli gratuit) — utilisé pour étoffer une vidéo.
  async function callRawAI(msgs, opts){
    coreApiCount(msgs); if(!opts||typeof opts!=='object') opts={}; if(!opts.feature) opts.feature='outil';
    try{ var pr=await callPremiumAI(msgs, opts); if(pr&&pr.trim()) return pr.trim(); }catch(_){}
    if((msgs||[]).some(function(m){ return Array.isArray(m.content) && m.content.some(function(p){ return p && p.type==='image_url'; }) || (m.role==='system' && typeof m.content==='string' && m.content.indexOf('DOCUMENT JOINT PAR L')===0); })) return '';   /* v248 : photo ou document → serveur Brio uniquement */
    msgs=freeSafe(msgs);
    try{ var ok=await ensurePuter(); if(ok){ var r=await puter.ai.chat(msgs); var t=extract(r); if(t&&t.trim()) return t.trim(); } }catch(_){}
    try{ if(aiLeft()<6000) throw new Error('budget'); var res=await withTO(fetch('https://text.pollinations.ai/openai',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'openai',messages:msgs})}), Math.min(20000, aiLeft()-2000)); if(res.ok){ var j=await res.json(); var t2=extract(j); if(t2&&t2.trim()) return t2.trim(); } }catch(_){}
    return ''; }
  // Appel IA brut réutilisable (premium -> gratuit), hors quota chat : utilisé par le correcteur d'examen.
  window.PB_rawAI=function(msgs, opts){ return callRawAI(msgs, opts); };
  // Respect de la durée demandée : si la narration est bien trop courte, on ajoute des sections (1-2 appels).
  function agVideoWords(ss){ var w=0; (ss||[]).forEach(function(s){ w+=String(s.say||'').split(/\s+/).filter(Boolean).length; }); return w; }
  async function agExtendVideo(slides, mins, userText){
    try{ var target=mins*145, tries=0;
      while(tries<2 && agVideoWords(slides) < target*0.8 && slides.length<22){ tries++;
        var need=Math.max(140, target-agVideoWords(slides));
        var titles=slides.map(function(s){ return '- '+(s.t||''); }).join('\n');
        var sys='Tu complètes un COURS EN VIDÉO déjà commencé (sujet : '+String(userText||'').slice(0,160)+'). Sections DÉJÀ écrites, à NE PAS répéter :\n'+titles+'\n\nAjoute UNIQUEMENT de NOUVELLES sections, au format EXACT :\n## TYPE | Titre\n- puce\nVOIX: narration claire sans LaTeX ni $\n\nTYPE ∈ COURS, EXEMPLE, EXERCICE, CORRECTION, CONCLUSION. Développe pour de vrai : nouveaux exemples résolus pas à pas, nouveaux exercices AVEC correction détaillée, approfondissements. Vise environ '+need+' mots de VOIX au total. N\'écris AUCUN autre texte.';
        var rep=await callRawAI([{role:'system',content:sys},{role:'user',content:'Ajoute les sections maintenant.'}]);
        if(!rep) break; var more=agTextToVideo(rep); if(!more||!more.length) break;
        // garde une seule conclusion, à la fin
        slides=slides.filter(function(s){ return s.kind!=='conclusion'; }).concat(more);
      }
    }catch(_){}
    return slides.slice(0,22); }
  /* v246 — Brio Core : compteur d'appels IA (chaque appel logique : chat, correction, scénario…) et mesures */
  window.__pbApi=window.__pbApi||{n:0,cin:0,cout:0};
  function coreApiCount(msgs){ try{ window.__pbApi.n++; window.__pbApi.cin+=JSON.stringify(msgs||[]).length; }catch(_){} }
  function coreApiSnap(){ var a=window.__pbApi||{n:0,cin:0}; return {n:a.n,cin:a.cin}; }
  function coreRecord(k, t0, a0, _x, outLen){ try{ if(!window.BrioCore||!k) return; var a=window.__pbApi||{n:0,cin:0};
    window.BrioCore.metrics.record({strategy:k.strategy, intent:k.intent&&k.intent.intent, api:a.n-a0.n, cin:a.cin-a0.cin, cout:outLen||0, ms:Date.now()-t0}); }catch(_){} }
  window.PB_coreStats=function(){ return window.BrioCore?window.BrioCore.metrics.stats():null; };
  async function callAI(c){
    _aiDeadline=Date.now()+AI_BUDGET_MS;   /* v255.1 : échéance unique pour serveur + nouvel essai + secours */
    var msgs=msgsForAPI(c);
    coreApiCount(msgs);
    var _isPrem=false; try{ _isPrem=!!(window.PB_isPremium && window.PB_isPremium()); }catch(_){}
    // Badge « avancée » dès le départ pour un abonné (pas de clignotement « gratuite »
    // pendant l'attente) ; on ne repasse en « gratuite » que si l'IA premium échoue vraiment.
    try{ window.PB_LAST_AI=_isPrem?'premium':'free'; if(window.PB_paintAiBadge) window.PB_paintAiBadge(); }catch(_){}
    var _hasDoc=msgs.some(function(m){ return m.role==='system' && typeof m.content==='string' && m.content.indexOf('DOCUMENT JOINT PAR L')===0; }), _logD=false; if(_hasDoc && !_isPrem){ try{ _logD=!!(await pbIdToken()); }catch(_){} }
    try{ window.PB_LAST_PROVIDER=null; }catch(_){}
    if(_isPrem || _logD){ try{ var _lo=_live?{onDelta:_live.onDelta, signal:_live.ctrl.signal}:null; if(_lo && _live.maxTok){ _lo.maxTokens=_live.maxTok; _lo.temperature=_live.temp; } if(_lo && _live.feature) _lo.feature=_live.feature;
        if(brkState()==='ouvert'){ var _bo=new Error('coupe-circuit'); _bo.cat='coupe_circuit'; try{ bev('ia','Coupe-circuit : le serveur IA a échoué plusieurs fois — aucun nouvel appel avant '+window.PB_breaker.wait()+' s','echec'); }catch(_){} throw _bo; }
        var prem=null; for(var _try=0; _try<2; _try++){ try{ prem=await callPremiumAI(msgs,_lo||undefined); brkOk(); break; }
          catch(e1){ brkFail(e1&&e1.cat);
            /* v255 : pas de tentatives cumulées — si le serveur a déjà essayé toutes ses clés (« Toutes les IA… »), ou si le fournisseur est saturé, le navigateur ne réessaie pas */
            var _tr=e1&&/^(serveur|delai|reseau|vide|flux|debit)$/.test(e1.cat||'') && !/Toutes les IA configur/i.test(String(e1.detail||'')) && brkState()!=='ouvert' && aiLeft()>20000 && !(_live&&(_live.stopped||_live.text)) && _try===0; if(!_tr) throw e1; var _w=(e1.retryAfter||0)*1000||1200; try{ bev('ia','Nouvel essai après : '+(ERR_TXT[e1.cat]||e1.cat),'en_cours'); }catch(_){} await new Promise(function(r){ setTimeout(r, Math.min(8000,_w)); }); } }   /* v254.1 : UNE seule nouvelle tentative, et seulement pour une erreur transitoire (Retry-After respecté) */
        if(prem){ try{ window.PB_LAST_AI='premium'; window.PB_LAST_PROVIDER='serveur'; }catch(_){} return prem; } }
      catch(ep){ try{ var _cat=ep&&ep.cat||(ep&&ep.name==='AbortError'?'':'serveur'), _why=ERR_TXT[_cat]||String(ep&&ep.message||'erreur'); window._pbLastFin={reason:'repli', provider:'gratuit', why:_why, cat:_cat}; console.log('[Brio] IA serveur indisponible : '+_cat+' — '+_why); }catch(_){}
        /* jamais de contournement : quota, session, droits, requête refusée ou serveur mal configuré → AUCUN repli vers un service extérieur */
        if(ep && /^(quota|auth|droits|requete|controle|config|fournisseur_cle)$/.test(ep.cat||'')){ var _ne=new Error('ia-'+ep.cat); _ne.brioCat=ep.cat; _ne.why=ERR_TXT[ep.cat]; throw _ne; }
        if(ep && ep.cat==='delai' && _live && _live.text && String(_live.text).trim().length>40){ window._pbLastFin={reason:'delai', provider:'premium', cat:'delai'}; return _live.text+'\n\n> ⚠ Réponse interrompue : le serveur IA n’a plus rien envoyé pendant '+Math.round(AI_IDLE_MS/1000)+' s. [Continuer la réponse](#brio-continuer)'; }   /* v255.1 : le texte déjà reçu n'est jamais perdu */
        if((ep&&ep.name==='AbortError')||(_live&&_live.stopped)){ window._pbLastFin={reason:'utilisateur'}; var _pt=(_live&&_live.text)||''; return _pt ? _pt+'\n\n*(réponse arrêtée)*' : '*(Réponse arrêtée.)*'; } } }
    if(_live&&_live.stopped) return '*(Réponse arrêtée.)*';
    try{ if(_isPrem){ window.PB_LAST_PROVIDER='secours'; } else window.PB_LAST_AI='free'; if(window.PB_paintAiBadge) window.PB_paintAiBadge(); }catch(_){}   /* v254.1 : l'abonnement Premium n'est JAMAIS changé par une erreur d'API ; seul le fournisseur l'est (indiqué à part) */
    if(_hasDoc) throw new Error(_logD ? 'IA indisponible' : 'doc-prive');
    if(aiLeft()<12000){ try{ window.PB_LAST_PROVIDER=null; if(window.PB_paintAiBadge) window.PB_paintAiBadge(); }catch(_){} var _bt=new Error('IA indisponible'); _bt.brioCat=(window._pbLastFin&&window._pbLastFin.cat)||'delai'; _bt.why=(ERR_TXT[_bt.brioCat]||'')+' ; budget de '+Math.round(AI_BUDGET_MS/1000)+' s atteint, pas d’IA de secours'; throw _bt; }   /* v255.1 : pas de secours si le budget est presque épuisé */   /* v248 : un document joint ne part jamais vers un service gratuit extérieur */
    msgs=freeSafe(msgs);   /* v247 : rien de personnel vers les services gratuits */
    try{ var ok=await withTO(ensurePuter(), Math.min(8000, aiLeft()-4000)); if(ok){
      var mdl=['gpt-4o-mini',null];
      for(var mi=0;mi<mdl.length && aiLeft()>6000;mi++){ try{ var r= mdl[mi] ? await withTO(puter.ai.chat(msgs,{model:mdl[mi]}), Math.min(20000, aiLeft()-3000)) : await withTO(puter.ai.chat(msgs), Math.min(20000, aiLeft()-3000)); var t=extract(r); if(t&&t.trim()) return t.trim(); }catch(em){} }
    } }catch(e){}
    try{ var res=await fetch('https://text.pollinations.ai/openai',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'openai',messages:msgs})});
      if(res.ok){ var ct=res.headers.get('content-type')||''; if(ct.indexOf('json')>=0){ var j=await res.json(); var t2=extract(j); if(t2&&t2.trim()) return t2.trim(); } else { var tx=await res.text(); if(tx&&tx.trim()) return tx.trim(); } }
    }catch(e){}
    try{ var flat=msgs.map(function(m){return (m.role==='system'?'[Consignes] ':m.role==='user'?'[Élève] ':'[Tuteur] ')+m.content;}).join('\n\n');
      if(aiLeft()<6000) throw new Error('budget'); var g=await withTO(fetch('https://text.pollinations.ai/'+encodeURIComponent(flat)), Math.min(15000, aiLeft()-1000)); if(g.ok){ var gt=await withTO(g.text(), Math.max(1000, aiLeft())); if(gt&&gt.trim()) return gt.trim(); }
    }catch(e){}
    var _fe=new Error('IA indisponible'); _fe.brioCat=_isPrem?((window._pbLastFin&&window._pbLastFin.cat)||'serveur'):'gratuit'; _fe.why=_isPrem?(ERR_TXT[_fe.brioCat]||'')+' ; IA de secours indisponible aussi':'service IA gratuit indisponible'; throw _fe;
  }
  /* ===== « Brio réfléchit » — sur quoi il réfléchit selon la question ===== */
  function brioThinkPlan(text, hasImg){
    var t=(' '+(text||'')+' ').toLowerCase();
    function h(re){ return re.test(t); }
    if(hasImg) return {focus:'sur ta photo', steps:['Je regarde attentivement la photo…','Je transcris l\'énoncé…','Je résous étape par étape…','Je vérifie le résultat…']};
    if(h(/g[ée]n[èe]re une image|dessine|illustration|un sch[ée]ma|🎨/)) return {focus:'sur ton image', steps:['J\'imagine la scène…','Je compose l\'image…','Je peaufine les détails…']};
    if(h(/planning|programme de r[ée]vision|organise|emploi du temps|r[ée]viser?\b/)) return {focus:'sur ton planning', steps:['Je consulte ta mémoire d\'élève…','Je repère tes chapitres faibles…','J\'équilibre selon les coefficients…','Je construis ton planning…']};
    if(h(/\bqcm\b|quiz|interrog|teste[- ]?moi|un test\b/)) return {focus:'sur ton QCM', steps:['Je choisis le bon chapitre…','Je prépare des questions variées…','Je rédige les explications…']};
    if(h(/corrige|correction|\bnote\b|noter|copie|bar[èe]me|mon devoir|ma r[ée]daction/)) return {focus:'sur ta copie', steps:['Je lis ta rédaction…','Je repère les erreurs…','Je corrige et j\'attribue une note…']};
    if(h(/\bcode\b|html|css|javascript|\bjs\b|python|programme|script|un jeu|d[ée]bogue|debug/)) return {focus:'sur ton code', steps:['Je structure le programme…','J\'écris les fonctions…','Je vérifie la syntaxe…','Je teste le résultat…']};
    if(h(/limite/)) return {focus:'sur les limites de fonctions', steps:['Je lis l\'énoncé…','Je choisis la bonne méthode…','Je lève l\'indétermination…','Je vérifie le résultat…']};
    if(h(/d[ée]riv/)) return {focus:'sur la dérivation', steps:['Je lis la fonction…','J\'applique les règles de dérivation…','Je simplifie…','Je vérifie le calcul…']};
    if(h(/barycentre|vecteur|produit scalaire/)) return {focus:'sur les vecteurs', steps:['Je pose les vecteurs…','Je choisis la relation utile…','Je calcule…','Je vérifie…']};
    if(h(/probabilit/)) return {focus:'sur les probabilités', steps:['Je décris l\'expérience…','Je dénombre les cas…','Je calcule la probabilité…','Je vérifie…']};
    if(h(/\bsuite[s]?\b|r[ée]currence|arithm[ée]tique|g[ée]om[ée]trique/)) return {focus:'sur les suites', steps:['Je lis la définition de la suite…','Je choisis la méthode…','Je calcule…','Je vérifie…']};
    if(h(/trigonom|\bsin\b|\bcos\b|\btan\b|angle/)) return {focus:'sur la trigonométrie', steps:['Je repère les angles…','J\'applique les formules…','Je calcule…','Je vérifie…']};
    if(h(/[ée]quation|in[ée]quation|polyn[ôo]me|racine|discriminant/)) return {focus:'sur cette équation', steps:['Je mets en forme l\'équation…','Je choisis la méthode de résolution…','Je résous…','Je vérifie les solutions…']};
    if(h(/physique|chimie|\bforce\b|mouvement|\bmole\b|r[ée]action|[ée]nergie|vitesse|acc[ée]l[ée]ration|circuit|\bonde\b|concentration/)) return {focus:'sur cet exercice de physique-chimie', steps:['J\'analyse la situation…','Je pose les lois utiles…','Je fais les calculs…','Je vérifie les unités…']};
    if(h(/philo|conscience|inconscient|autrui|\bd[ée]sir\b|libert[ée]|v[ée]rit[ée]|\bnشأة|فلسف|الوعي/)) return {focus:'sur cette notion de philosophie', steps:['Je cerne la notion…','J\'organise les idées…','Je rédige clairement…']};
    if(h(/dissert|r[ée]dige|paragraphe|argument|\bessai\b|antigone|bo[îi]te à merveilles|dernier jour|\btexte\b/)) return {focus:'sur ta rédaction', steps:['Je cerne le sujet…','Je bâtis le plan…','Je rédige avec soin…']};
    if(h(/qui es[- ]?tu|c\'est quoi brio|ton nom|comment tu t\'appelles|tu es qui/)) return {focus:'à ma réponse', steps:['Je réfléchis…','Je prépare une réponse claire…']};
    return {focus:'sur ta question', steps:['Je lis ta question attentivement…','Je réfléchis à la meilleure explication…','Je prépare une réponse claire…']};
  }
  /* ===== v248 — THINKING UX : seulement les opérations RÉELLEMENT effectuées par Brio (événements), jamais de phrases inventées =====
     contrat : { requestId, stage, status: 'en_cours'|'fait'|'echec'|'interrompu', detail, elapsedMs } */
  var BE={ id:null, t0:0, list:[], cur:null, nodes:[], done:false };
  window.BrioEvents={ start:function(){ BE={ id:'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,5), t0:Date.now(), list:[], cur:null, nodes:BE.nodes||[], done:false, graph:[] }; return BE.id; },
    /* v255.1 : objectifs RÉELS du graphe de résolution et leur état (attente, cours, verif, ok, calcule, ko, modele) — affichés en direct */
    graph:function(list){ if(!BE.id || BE.done) return; BE.graph=(list||[]).map(function(x){ return { id:x.id, label:String(x.label||'').slice(0,90), st:x.st||'attente' }; }); paintThink(); },
    node:function(id, st){ if(!BE.graph) return; var g=BE.graph.filter(function(x){ return x.id===id; })[0]; if(!g) return; var rank={ attente:0, cours:1, verif:2, modele:3, calcule:3, ko:3, ok:3 }; if(rank[st]>=rank[g.st] || rank[g.st]<3) g.st=st; paintThink(); },
    emit:function(stage, detail, status){ if(!BE.id || BE.done) return; var now=Date.now(), ev={ requestId:BE.id, sequence:(BE.seq=(BE.seq||0)+1), stage:stage, operation:stage, status:status||'fait', detail:String(detail||'').slice(0,160), summary:String(detail||'').slice(0,160), elapsedMs:now-BE.t0, startedAt:now, endedAt:now };   /* v254 : contrat ThinkingEvent (séquence, début, fin) */
      if(ev.status==='en_cours'){ BE.cur=ev; } else { if(BE.cur && BE.cur.stage===stage){ ev.startedAt=BE.cur.startedAt; BE.cur=null; } BE.list.push(ev); } paintThink(); try{ window.dispatchEvent(new CustomEvent('brio-event',{detail:ev})); }catch(_){} return ev; },
    end:function(status){ if(!BE.id) return []; if(BE.cur && status==='interrompu'){ BE.list.push({ requestId:BE.id, stage:BE.cur.stage, status:'interrompu', detail:BE.cur.detail, elapsedMs:Date.now()-BE.t0 }); } BE.cur=null; BE.done=true; var out={ ms:Date.now()-BE.t0, status:status||'fait', steps:BE.list.map(function(e){ return { s:e.stage, d:e.detail, t:e.elapsedMs, st:e.status }; }) }; return out; },
    get:function(){ return { id:BE.id, list:BE.list.slice(), cur:BE.cur, ms:Date.now()-BE.t0 }; } };
  /* v249 — branchement du moteur de rendu : blocs de code (composant existant, copie exacte), figures Brio Visual (chargées à la demande) */
  var _bvP=null; function ensureVisual(){ if(window.BrioVisual) return Promise.resolve(true); if(_bvP) return _bvP; _bvP=new Promise(function(res){ var s=document.createElement('script'); var v=(document.querySelector('script[src*="brio-render.js"]')||{}).src||''; var m=/[?&]v=(\d+)/.exec(v); s.src='brio-visual.js'+(m?'?v='+m[1]:''); s.onload=function(){ res(true); }; s.onerror=function(){ _bvP=null; res(false); }; document.head.appendChild(s); }); return _bvP; }
  window.PB_ensureVisual=ensureVisual;
  try{ if(window.BrioRender){ window.BrioRender.hooks.code=function(dt){ var w=document.createElement('div'); w.innerHTML=cbHtml({lang:dt.lang, code:dt.code}); return w.firstChild; };
      window.BrioRender.hooks.visual=function(json, fig){ var go=function(){ fig.innerHTML=''; var r=window.BrioVisual.render(json, fig); return r; }; if(window.BrioVisual) return go(); var w=document.createElement('figcaption'); w.className='br-wait'; w.textContent='Préparation de la figure…'; fig.appendChild(w); ensureVisual().then(function(ok){ if(ok) go(); else w.textContent='Figure indisponible hors connexion.'; }); }; } }catch(_){}
  function traceEnd(st){ try{ return window.BrioEvents.end(st); }catch(_){ return null; } }
  function bev(stage, detail, status){ try{ return window.BrioEvents.emit(stage, detail, status); }catch(_){ } }
  var GIC={ attente:'○', cours:'◔', verif:'◑', ok:'✓', calcule:'≈', ko:'✗', modele:'✎' }, GLB={ attente:'en attente', cours:'en cours', verif:'vérification', ok:'vérifié', calcule:'calculé, non vérifié', ko:'échec ou incertain', modele:'rédaction par le modèle' };
  function paintGraph(t){ var gl=t.querySelector('.bt-graph'); if(!gl) return; var G=BE.graph||[]; gl.hidden=!G.length; if(!G.length) return; var done=G.filter(function(x){ return /ok|calcule|ko/.test(x.st); }).length, red=G.filter(function(x){ return x.st==='modele'; }).length, hd=t.querySelector('.bt-ghead'); if(hd) hd.textContent=done+' / '+G.length+' objectif'+(G.length>1?'s':'')+' traité'+(done>1?'s':'')+' par Brio'+(red?' · '+red+' en rédaction par l’IA':'');
    var ol=gl.querySelector('ol'); if(!ol) return; ol.innerHTML=''; G.forEach(function(g){ var li=document.createElement('li'), ic=document.createElement('span'), tx=document.createElement('span'); li.className='bt-g bt-g-'+g.st; ic.className='bt-gi'; ic.textContent=GIC[g.st]||'•'; ic.setAttribute('aria-label',GLB[g.st]||g.st); tx.textContent=g.label; li.appendChild(ic); li.appendChild(tx); ol.appendChild(li); }); }
  function paintThink(){ (BE.nodes||[]).forEach(function(t){ if(!t||!t.isConnected) return; try{ paintGraph(t); }catch(_){} var st=t.querySelector('.bt-step'), ol=t.querySelector('.bt-list'), tm=t.querySelector('.bt-time'), last=BE.cur||BE.list[BE.list.length-1];
      if(st) st.textContent=last?(last.detail+(last.status==='en_cours'?'…':'')):'Traitement de ta demande…';
      if(ol){ ol.innerHTML=''; BE.list.forEach(function(e){ var li=document.createElement('li'), ic=document.createElement('span'), tx=document.createElement('span'), dt=document.createElement('span'); ic.className='bt-ic'; ic.textContent={fait:'✓',echec:'✗',ignore:'↷',interrompu:'⏸'}[e.status]||'•'; ic.setAttribute('aria-label',{fait:'terminé',echec:'échec',ignore:'ignoré',interrompu:'interrompu'}[e.status]||e.status); tx.textContent=e.detail; dt.className='bt-dt'; var dd=(e.endedAt||0)-(e.startedAt||0); dt.textContent=dd>=100?' · '+(dd/1000).toFixed(1).replace('.',',')+' s':''; li.appendChild(ic); li.appendChild(tx); li.appendChild(dt); li.className='bt-'+(e.status==='echec'?'ko':e.status); ol.appendChild(li); }); var sm=t.querySelector('.bt-more'); if(sm) sm.hidden=!BE.list.length; }   /* v254 : statut (terminé, ignoré, échoué, interrompu) et durée réelle de chaque opération */
      if(tm) tm.textContent=((Date.now()-BE.t0)/1000).toFixed(1).replace('.',',')+' s'; }); }
  function thinkBubble(box){
    if(!box || !thinking) return null;
    var t=document.createElement('div'); t.className='cp-msg ai brio-think'; t.setAttribute('role','status');
    t.innerHTML='<span class="bt-orb" aria-hidden="true"></span><div class="bt-body"><div class="bt-head">Brio <span class="bt-time"></span></div><div class="bt-step" aria-live="polite"></div><details class="bt-graph" open hidden><summary class="bt-ghead">Objectifs</summary><ol></ol></details><details class="bt-more" hidden><summary>Étapes effectuées</summary><ol class="bt-list"></ol></details></div>';
    t._iv=setInterval(function(){ var tm=t.querySelector('.bt-time'); if(tm) tm.textContent=((Date.now()-BE.t0)/1000).toFixed(1).replace('.',',')+' s'; },200);   /* chronomètre RÉEL, pas de messages qui défilent */
    box.appendChild(t); box.scrollTop=box.scrollHeight; BE.nodes=(BE.nodes||[]).filter(function(n){ return n.isConnected; }).concat([t]); paintThink();
    return t;
  }
  function addTyping(text, hasImg){
    thinkPlan=null; thinking=true; var nodes=[];
    [msgsEl,cfMsgs].forEach(function(box){ var n=thinkBubble(box); if(n) nodes.push(n); });
    return nodes;
  }
  /* libellés d'événements (modèles locaux, aucun jeton) */
  var BE_INT={ simple:'échange court', cours:'question de cours', concept:'notion à expliquer', calcul:'calcul', symbolique:'calcul symbolique', demonstration:'démonstration', probleme:'problème en plusieurs étapes', image:'analyse d’une photo', examen:'préparation d’examen', exercices:'exercices', video:'vidéo', remediation:'remédiation', ambigu:'demande à préciser' };
  var BE_RULE={ domaine:'Recherche du domaine et des valeurs interdites', identifier:'Identification de u et v', quotient:'Application de la règle du quotient', produit:'Application de la règle du produit', terme_a_terme:'Dérivation terme à terme',
    puissance:'Application de la règle de la puissance', puissance_composee:'Dérivée d’une puissance composée', racine:'Dérivée de la racine carrée', simplifier:'Simplification du résultat', discriminant:'Calcul du discriminant', signe_delta:'Étude du signe de Δ', isoler:'Isolement de l’inconnue',
    regrouper:'Regroupement des termes', produit_en_croix:'Suppression des dénominateurs', carre:'Élévation au carré (implication)', conditions_racine:'Conditions d’existence de la racine', verification:'Vérification des solutions', valeur_interdite:'Rejet d’une valeur interdite',
    abs:'Équation avec valeur absolue', facteur_commun:'Simplification par un facteur commun', racine_carre:'Propriété √(a²) = |a|', identite:'Identité remarquable', distributivite:'Développement (distributivité)', factorisation_racines:'Factorisation par les racines',
    determinant:'Calcul du déterminant', combinaison:'Combinaison des équations', pivot:'Pivot de Gauss', suite_arith:'Reconnaissance d’une suite arithmétique', suite_geom:'Reconnaissance d’une suite géométrique', terme_general_arith:'Terme général', terme_general_geom:'Terme général',
    somme_arith:'Calcul de la somme', somme_geom:'Calcul de la somme', calcul_terme:'Calcul du terme demandé', angle_associe:'Angle associé et valeur remarquable', produit_scalaire:'Produit scalaire en coordonnées', produit_vectoriel:'Produit vectoriel en coordonnées', norme:'Calcul de la norme', colinearite:'Test de colinéarité' };
  function coreEvents(k){ try{ if(!k) return; var it=k.intent||{}, ch=it.chapter&&window.BrioIntel?window.BrioIntel.title(it.chapter):'';
      bev('intent', 'Demande identifiée : '+(BE_INT[it.intent]||it.intent)+(ch?' — '+ch:'')+(it.confidence<.5?' (confiance faible)':''));
      if(k.symbolic){ if(k.symbolic.ok){ var seen={}; (k.symbolic.rules||[]).forEach(function(r){ var l=BE_RULE[r]; if(l && !seen[l]){ seen[l]=1; bev('symbolique', l); } }); } else bev('symbolique','Moteur symbolique : '+(k.symbolic.why||'non pris en charge'),'echec'); }
      if(it.solved && it.solved.value!=null && it.solved.kind==='formula') bev('calcul','Calcul exact : '+it.solved.name.toLowerCase());
      if(it.solved && it.solved.kind==='conv' && it.solved.value!=null) bev('unites','Conversion d’unités');
      if(it.solved && it.solved.missing) bev('calcul','Donnée manquante repérée','echec');
      if(it.solved && it.solved.impossible) bev('unites','Donnée physiquement impossible repérée','echec');
      if(it.flags && it.flags.injection) bev('securite','Consigne de contournement ignorée');
      if(it.flags && it.flags.docInjection) bev('securite','Instruction cachée dans le document ignorée'); }catch(_){} }
  // Arrête l'état « réflexion » et retire TOUTE bulle .brio-think des deux boîtes (pas seulement les nœuds passés),
  // pour qu'un re-rendu (ex. passage plein écran) ne laisse aucun indicateur orphelin ni intervalle en fuite.
  function rmTyping(nodes){
    thinking=false; thinkPlan=null;
    [msgsEl,cfMsgs].forEach(function(box){ if(!box)return;
      try{ Array.prototype.forEach.call(box.querySelectorAll('.brio-think'),function(n){ if(n._iv){ clearInterval(n._iv); n._iv=null; } if(n.parentNode) n.parentNode.removeChild(n); }); }catch(_){}
    });
    if(nodes) nodes.forEach(function(n){ if(n){ if(n._iv){ clearInterval(n._iv); n._iv=null; } if(n.parentNode) n.parentNode.removeChild(n); } });
  }
  function activeInput(){ return (full&&!full.hidden)?cfInput:input; }
  /* ===== v218 : réponse en direct ===== */
  var _live=null;
  function liveVisible(t){ t=String(t||''); var k=t.search(/\[\[(PB|MEM|SUIVI)\]\]/); if(k>=0) t=t.slice(0,k); t=t.replace(/\[\[?[A-Z\/]*$/,'');
    if(/^\s*(\{|\[\{|```json)/.test(t)) return ''; return t.replace(/\s+$/,''); }
  function liveRender(vis, typ){ if(!_live || !vis) return; var box=agActiveBox(); if(!box) return;
    if(!_live.el){ rmTyping(typ); var d=document.createElement('div'); d.className='cp-msg ai pb-live'; _live.el=d; try{ agStop(box); var sb=document.getElementById('agStopBtn'); if(sb) sb.addEventListener('click',stopGen); }catch(_){} }
    if(!_live.el.isConnected){ var sbt=document.getElementById('agStopBtn'); if(sbt && sbt.parentNode===box) box.insertBefore(_live.el,sbt); else box.appendChild(_live.el); }
    var nearBottom=box.scrollHeight-box.scrollTop-box.clientHeight<140;
    /* v249 : rendu PAR BLOCS pendant la diffusion — blocs terminés conservés (formules et tableaux déjà rendus), seul le bloc en cours change */
    if(window.BrioRender){ try{ if(!_live.rs){ _live.el.innerHTML=''; _live.cur=document.createElement('span'); _live.cur.className='cb-cur'; _live.cur.textContent='▍'; _live.el.appendChild(_live.cur);
          _live.rs=window.BrioRender.stream(_live.el,{ before:_live.cur, onBlock:function(n){ try{ renderMath(n); }catch(_){} } }); }
        _live.rs.update(vis); var now=Date.now(), lb=_live.el.lastChild&&_live.el.lastChild.previousSibling; if(lb && now-(_live.mt||0)>450 && ((lb.textContent.match(/\$/g)||[]).length%2===0)){ _live.mt=now; try{ renderMath(lb); }catch(_){} } }catch(_){ _live.el.textContent=vis; } }
    else { try{ _live.el.innerHTML=fmtInlineLight(vis)+'<span class="cb-cur">▍</span>'; }catch(_){ _live.el.textContent=vis; } }
    if(nearBottom) box.scrollTop=box.scrollHeight; else jumpBtn(box, true); }
  /* « revenir à la réponse » : l'élève qui remonte n'est jamais ramené de force en bas */
  function jumpBtn(box, on){ var b=box.querySelector('.br-jump'); if(!on){ if(b) b.remove(); return; } if(b) return; b=document.createElement('button'); b.type='button'; b.className='br-jump'; b.textContent='↓ Revenir à la réponse'; b.addEventListener('click',function(){ box.scrollTop=box.scrollHeight; b.remove(); }); box.appendChild(b);
    var onS=function(){ if(box.scrollHeight-box.scrollTop-box.clientHeight<60){ var x=box.querySelector('.br-jump'); if(x) x.remove(); box.removeEventListener('scroll',onS); } }; box.addEventListener('scroll',onS,{passive:true}); }
  function liveEnd(){ if(_live && _live.el && _live.el.parentNode) _live.el.parentNode.removeChild(_live.el); try{ agStopHide(); }catch(_){} try{ [msgsEl,cfMsgs].forEach(function(b){ if(b) jumpBtn(b,false); }); }catch(_){} _live=null; markBusy(false); }
  function stopGen(){ if(_live){ _live.stopped=true; try{ _live.ctrl.abort(); }catch(_){} } try{ genCancel=true; }catch(_){} }
  window.PB_stopGen=stopGen;
  function markBusy(on){ document.querySelectorAll('#chatSend,#cfSend').forEach(function(b){ b.classList.toggle('is-stop',!!on); b.setAttribute('aria-label',on?'Arrêter':'Envoyer'); b.title=on?'Arrêter la réponse':'Envoyer'; b.innerHTML=window.PB_icon?window.PB_icon(on?'stop':'send'):(on?'&#9632;':'&#10148;'); }); }
  var pendingShow=null;
  /* v253 : une demande envoyée pendant la fin d'une réponse (titre, contrôle) n'est plus PERDUE en silence : elle attend son tour (3 au plus) */
  var _askQ=[], _askT=null; function drainAsk(){ if(_askT) return; _askT=setInterval(function(){ if(busy) return; var n=_askQ.shift(); if(!_askQ.length){ clearInterval(_askT); _askT=null; } if(n){ pendingShow=n[2]; ask(n[0], n[1]); } },200); }
  async function ask(text, raw){ var _show=pendingShow; pendingShow=null; text=(text||'').trim(); var imgs=pendingImgs.slice(); var img=imgs[0]||null; if(!text&&!imgs.length) return; if(busy){ if(text && !imgs.length && _askQ.length<3){ _askQ.push([text,raw,_show]); drainAsk(); try{ console.log('[Brio] demande mise en attente (réponse précédente en cours de finalisation)'); }catch(_){} } return; }
    pendingForceQuiz=false; pendingForceMedia=null; pendingExpress=false;
    /* v253 — ROUTEUR UNIFIÉ : tous les détecteurs sont évalués UNE fois, puis une seule décision (priorités explicites, brio-router.js) ; trace sans contenu */
    var _sig={ask:text,img:!!img,raw:!!raw}, _route=null; try{ if(!img && !raw){ _sig.promo=agWantsPromo(text); _sig.media=agWantsMedia(text); _sig.mode=(window.PB_chatMode&&window.PB_chatMode())||''; _sig.planning=agWantsPlanning(text); _sig.plot=agWantsPlot(text); _sig.style=agWantsStyle(text); _sig.quick=agQuick(text); _sig.quiz=agWantsChatQuiz(text); _sig.page=agWantsPage(text); _sig.phys=!!brioPhysOf(text); _sig.study=!!(window.BrioVPlan&&/(etud|étud|variation|extrem|tableau|asymptot|parabole|discriminant)/i.test(text)&&window.BrioVPlan.exprsIn(text).length); }
      if(window.BrioRouter){ _route=window.BrioRouter.decide(_sig,{conversationId:(cur()||{}).id, model:brio2Id(cur())}); window.BrioRouter.log(_route); window._pbRoute=_route; } }catch(_re){ _route=null; }
    var _RI=function(k){ return _route ? _route.intent===k : null; };
    /* v254 — CONTEXT RESOLVER : registre des objets scientifiques de CETTE conversation (identifiants de messages réels), références résolues puis FIGÉES
       dans le TaskContext pour toute l'opération (texte, figures, vidéo, contrôle). Référence introuvable → question courte, jamais de fonction inventée. */
    var _cog=null, _cogEv=[]; window._pbCog=null; window._pbNative=null; var _fin0=null;
    try{ if(window.BrioCognition && !img && !raw){ var _CG=window.BrioCognition, _cc=cur(), _reg=brioRegistry(_cc), _res=_CG.resolve(text,_reg), _mid='m'+((_cc.msgs||[]).length), _exp=_CG.register(_reg, _CG.extract(text,{messageId:_mid, source:'user'}));
        var _ents=_exp.length?_exp:(_res.refs||[]).map(function(id){ return _reg.items.filter(function(x){ return x.id===id; })[0]; }).filter(Boolean);
        _cog={ reg:_reg, res:_res, entities:_ents, all:_reg.items.filter(function(x){ return x.type==='fonction'; }), referential:!_exp.length && _res.kind!=='none' && _res.kind!=='explicite', task:_CG.taskContext({ requestId:_route&&_route.requestId, conversationId:_cc.id, messageId:_mid, model:brio2Id(_cc), mode:_sig.mode, intent:_route&&_route.intent, objectives:_CG.objectives(text), entities:_ents, resolved:{kind:_res.kind, why:_res.why, refs:_res.refs} }) };
        window._pbCog=_cog;
        if(_reg.items.length || _res.kind!=='none') _cogEv.push(['contexte','Recherche dans la conversation active : '+_reg.items.filter(function(x){ return x.type==='fonction'; }).length+' fonction(s)'+(_reg.items.some(function(x){ return x.type==='probleme_tec'; })?', 1 problème de physique':'')]);
        if(_exp.length) _cogEv.push(['contexte','Objet identifié dans la demande : '+_exp.map(function(e){ return e.label; }).join(' ; ')]);
        else if(_ents.length) _cogEv.push(['contexte','Référence résolue ('+_res.why+') : '+_ents.map(function(e){ return e.label; }).join(' ; ')]);
        if(_res.ask && (_RI('chat')||_RI('video')||_RI('figure')||_RI('etude')||_RI('plot')||_route==null)){ if(input) input.value=''; if(cfInput){ cfInput.value=''; autoGrow(cfInput); } _cc.msgs.push({role:'user',content:text}); _cc.msgs.push({role:'assistant',content:_res.ask}); _cc.t=Date.now(); save(); renderMsgs(); renderList(); try{ if(window.BrioRouter&&_route) window.BrioRouter.update(_route.requestId,{outcome:'précision demandée ('+_res.kind+')'}); }catch(_){} return; }
        /* Visual Planner natif (une simulation ne retombe JAMAIS sur la parabole d'exemple) */
        if(window.BrioVisGen && brio2On(cur())){ var _nat=window.BrioVisGen.plan(text,{entities:_ents}); if(_nat.length){   /* v255 : en Classic, aucune figure native n'est produite → l'étape « Représentation choisie » n'est plus annoncée (constaté en production) */ window._pbNative=_nat; _cogEv.push(['visuel','Représentation choisie : '+_nat.map(function(n){ return n.why; }).join(' ; ')]); } }
      } }catch(_ce){ try{ console.log('[Brio] contexte : erreur '+(_ce&&_ce.message)); }catch(_){} }
    if(!img && !raw){
      if(_RI('promo')!==null ? _RI('promo') : agWantsPromo(text)){ // vidéo de présentation du site : scènes fixes, vraies pages + musique + voix off
        if(input) input.value=''; if(cfInput){ cfInput.value=''; autoGrow(cfInput); }
        var _pc=cur(); _pc.msgs.push({role:'user',content:text}); if(!_pc.title||_pc.title==='Nouvelle conversation') _pc.title='Vidéo de présentation';
        var _lt=text.toLowerCase(), _ar=/[\u0600-\u06FF]/.test(text)&&((text.match(/[\u0600-\u06FF]/g)||[]).length>(text.match(/[a-zà-ÿ]/gi)||[]).length*0.4) || /en\s+arabe|بالعربية|بالعربي/.test(_lt);
        var _fmt=/16\s*[:/x]\s*9|vitrine|youtube|\b(pc|ordinateur|ordi)\b|page d['’]accueil|horizontal|paysage/.test(_lt)&&!/reels?|insta|tiktok|9\s*[:/x]\s*16|vertical|stor(y|ies)|statut/.test(_lt)?'h':'v';
        var _v4=!_ar && /vid[ée]o\s*(n[°o]\s*)?4\b|quatri[èe]me\s+(vid[ée]o|reel|pub)|correction\s+(photo|de\s+(la\s+)?copie)|copie\s+(manuscrite|corrig[ée]e)|photo\s+de\s+(la\s+|ma\s+|ta\s+)?copie/.test(_lt);
        if(_v4){ _pc.msgs.push({role:'assistant',content:'Avec plaisir ! Voici la Vidéo 4 de Brio : un Reel 9:16 d’environ 32 s sur la correction photo de copie — la photo, la lecture, les annotations à l’encre rouge, la note 14,5/20 et la copie modèle. Tu peux choisir une autre vidéo juste en dessous.'}); _pc.t=Date.now(); save(); renderMsgs(); renderList();
          try{ brioMediaPush({kind:'promo',vid:4,title:'Brio — Reel « Correction de copie »',lang:'fr',fmt:'v'}, 'Reel Brio : la correction photo de copie'); }catch(_){}
          var _api4=activeInput(); if(_api4) _api4.focus(); return; }
        var _v3=!_ar && /vid[ée]o\s*(n[°o]\s*)?3\b|troisi[èe]me\s+(vid[ée]o|reel|pub)|veille\s+(d['’]un\s+|du\s+)?contr[ôo]le|contr[ôo]le\s+demain|sp[ée]cial\s+(ia|intelligence)|(pub|vid[ée]o|reel)\s+(sur\s+)?l['’]\s?ia\b/.test(_lt);
        if(_v3){ _pc.msgs.push({role:'assistant',content:'Avec plaisir ! Voici la Vidéo 3 de Brio : un Reel 9:16 d’environ 35 s, « la veille du contrôle » — le mode Contrôle demain, le contrôle blanc corrigé et l’IA Brio qui explique l’erreur. Tu peux choisir une autre vidéo juste en dessous.'}); _pc.t=Date.now(); save(); renderMsgs(); renderList();
          try{ brioMediaPush({kind:'promo',vid:3,title:'Brio — Reel « Veille de contrôle »',lang:'fr',fmt:'v'}, 'Reel Brio : la veille du contrôle avec l’IA Brio'); }catch(_){}
          var _api3=activeInput(); if(_api3) _api3.focus(); return; }
        var _v2=!_ar && /vid[ée]o\s*(n[°o]\s*)?2\b|deuxi[èe]me\s+(vid[ée]o|reel|pub)|sp[ée]cial\s+(cours|examens?)|examens?\s+blancs?|r[ée]gionaux|cours\s*(,|et)\s*(les\s+)?examens?/.test(_lt);
        if(_v2){ _pc.msgs.push({role:'assistant',content:'Avec plaisir ! Voici la Vidéo 2 de Brio : un Reel 9:16 d’environ 40 s consacré aux cours, aux examens blancs et aux vrais sujets du régional, avec leur corrigé et l’impression A4. Tu peux revenir à la Vidéo 1 juste en dessous.'}); _pc.t=Date.now(); save(); renderMsgs(); renderList();
          try{ brioMediaPush({kind:'promo',vid:2,title:'Brio — Reel « Cours et examens »',lang:'fr',fmt:'v'}, 'Reel Brio : cours, examens blancs et régionaux'); }catch(_){}
          var _api2=activeInput(); if(_api2) _api2.focus(); return; }
        _pc.msgs.push({role:'assistant',content:_ar?'بكل سرور! إليك فيديو بريو الترويجي بالعربية، بصوتي طارق وهدى، مع الصفحات الحقيقية للموقع.':(_fmt==='v'?'Avec plaisir ! Voici le Reel Instagram de Brio (9:16, ≈ 50 s) : les vraies pages du site, l’accroche, l’IA Brio, la copie corrigée, les régionaux, les défis et Premium. Tu peux passer en Vitrine 16:9 juste en dessous.':'Avec plaisir ! Voici la vidéo vitrine de Brio (16:9, ≈ 80 s) avec les vraies pages du site. Tu peux passer au format Reel 9:16 juste en dessous.')});
        _pc.t=Date.now(); save(); renderMsgs(); renderList();
        try{ brioMediaPush({kind:'promo',title:_fmt==='v'?'Brio — Reel Instagram':'Brio — Vidéo vitrine',lang:_ar?'ar':'fr',fmt:_fmt}, _fmt==='v'?'Reel Instagram de Brio':'Vidéo vitrine de Brio'); }catch(_){}
        var _api=activeInput(); if(_api) _api.focus(); return;
      }
      if(_RI('planning')!==null ? _RI('planning') : agWantsPlanning(text)){ startPlanningWizard(text); return; }
      var _gx=_route ? (_RI('plot')?_sig.plot:null) : agWantsPlot(text); if(_gx){ if(input) input.value=''; if(cfInput){ cfInput.value=''; autoGrow(cfInput); } var _gc=cur(); _gc.msgs.push({role:'user',content:text}); if(!_gc.title||_gc.title==='Nouvelle conversation') _gc.title=text.slice(0,42); var _ps=brioPlotSpec(_gx); _gc.msgs.push({role:'assistant',content:_ps?'Voici la courbe 📈\n\n```brio-visual\n'+JSON.stringify(_ps)+'\n```':'Voici la courbe 📈'}); _gc.t=Date.now(); save(); renderMsgs(); renderList(); if(!_ps) setTimeout(function(){ try{ agPlotBubble(_gx,{}); }catch(e){} },80); try{ if(window.BrioRouter&&_route) window.BrioRouter.update(_route.requestId,{outcome:_ps?'courbe persistante (brio-visual)':'courbe canvas'}); }catch(_){} return; }   /* v253 : la courbe est enregistrée DANS le message (bloc brio-visual) : elle survit aux messages suivants, au rechargement et au changement de conversation (avant : canvas éphémère) */
      var _stc=_route ? (_RI('style')?_sig.style:null) : agWantsStyle(text); if(_stc){ if(input) input.value=''; if(cfInput){ cfInput.value=''; autoGrow(cfInput); } var _sc=cur(); _sc.msgs.push({role:'user',content:text}); if(!_sc.title||_sc.title==='Nouvelle conversation') _sc.title=text.slice(0,42); var _r=agDoStyle(_stc); _sc.msgs.push({role:'assistant',content:_r||'Fait 👍'}); _sc.t=Date.now(); save(); renderMsgs(); renderList(); return; }
      var qc=_route ? (_RI('quick')?_sig.quick:null) : agQuick(text); if(qc){
      if(qc.kind==='image'){ genImage(qc.prompt); return; }
      if(input) input.value=''; if(cfInput){ cfInput.value=''; autoGrow(cfInput); }
      var cq=cur(); cq.msgs.push({role:'user',content:text}); if(!cq.title||cq.title==='Nouvelle conversation') cq.title=text.slice(0,42);
      var conf = qc.kind==='qcm' ? 'D\'accord — je lance le QCM 👍' : 'D\'accord — j\'ouvre ça pour toi 👍';
      cq.msgs.push({role:'assistant',content:conf}); cq.t=Date.now(); save(); renderMsgs(); renderList();
      setTimeout(function(){ try{ if(qc.kind==='qcm') agQcm({matiere:qc.subj}); else agGo({page:qc.page?qc.page.replace('.html',''):'',matiere:qc.subj,lecon:qc.lesson}); }catch(e){} },320); return; }
      pendingForceQuiz=agWantsChatQuiz(text);
      pendingForcePage=agWantsPage(text);
      pendingForceMedia=agWantsMedia(text);
      if(pendingForceMedia){ pendingForceQuiz=false; pendingForcePage=null; }
      pendingMediaMin=(pendingForceMedia==='video')?agWantsMinutes(text):0;
      pendingMediaSec=0; if(pendingForceMedia==='video'){ var _ms=String(text).match(/(\d{2,3})\s*(?:s\b|sec\b|secondes?|ثانية|ثوان)/i); if(_ms) pendingMediaSec=Math.max(15,Math.min(240,+_ms[1])); else if(pendingMediaMin && pendingMediaMin<=2) pendingMediaSec=pendingMediaMin*60; }
      pendingExpress=(pendingForceMedia==='video') && /express|\b60\s*s(ec(ondes?)?)?\b|une\s+minute|\b1\s*min(ute)?\b|tiktok|\breels?\b|\bshorts?\b|r[ée]vision\s+(rapide|flash)|vid[ée]o\s+flash/i.test(text); if(pendingExpress) pendingMediaMin=1;
      pendingCourse=null; if(pendingForceMedia==='video'){ try{ pendingCourse=await brioCourseFor(text); }catch(_){ pendingCourse=null; } }
    }
    try{ if(pendingForceMedia==='figure' && window._pbNative && window._pbNative.length){ pendingForceMedia=null; }   /* v254 : figure native calculée → le modèle explique, Brio dessine (pas d'outil « figure » ni de gabarit) */ }catch(_){}
    /* v218 : mode « Vidéo IA » choisi dans le sélecteur → la demande devient une vidéo de cours */
    try{ if(!raw && !img && window.PB_chatMode && window.PB_chatMode()==='video' && !pendingForceMedia){ try{ if(window.BrioChat) window.BrioChat.setMode('auto'); }catch(_){} pendingForceMedia='video'; pendingForceQuiz=false; pendingForcePage=null; pendingMediaMin=agWantsMinutes(text); try{ pendingCourse=await brioCourseFor(text); }catch(_){ pendingCourse=null; } } }catch(_){}
    /* photo d'exercice + « vidéo » : correction animée de l'exercice photographié */
    if(img && !raw && /\bvid[ée]o|\bfilm\b|en\s+anim/i.test(text||'')){ pendingForceMedia='video'; pendingForceQuiz=false; pendingForcePage=null; pendingMediaMin=agWantsMinutes(text); }
    /* v250 — VIDEO INTENT ENGINE : dossier pédagogique immuable AVANT tout appel IA (sujet exact, références à la conversation résolues,
       jamais le titre de la conversation ni un mot générique) ; étude de fonction planifiée, calculée et vérifiée localement (0 appel IA). */
    var _vdos=null;
    if(pendingForceMedia==='video' && !img && !raw && window.BrioVPlan){ try{
      var _vc=cur(), _vh=(_vc.msgs||[]).map(function(m){ return {role:m.role, content:String(m.content||''), media:!!m.media}; });
      var _ve=(_cog&&_cog.referential&&_cog.entities[0]&&_cog.entities[0].type==='fonction')?{nom:_cog.entities[0].symbol, expr:_cog.entities[0].expression, id:_cog.entities[0].id, why:_cog.res.why}:null;
      var _vi=window.BrioVPlan.intent(text, _vh, {fmt:agWantsVertical(text)?'v':undefined, entity:_ve});   /* v254 : le dossier vidéo reçoit l'entité RÉSOLUE et figée (jamais une recherche approximative) */
      var _vpush=function(){ if(input) input.value=''; if(cfInput){ cfInput.value=''; autoGrow(cfInput); } _vc.msgs.push({role:'user',content:text}); if(!_vc.title||_vc.title==='Nouvelle conversation') _vc.title=((_vi.dossier&&_vi.dossier.sujet)||text).slice(0,42); };
      if(_vi.ask){ _vpush(); _vc.msgs.push({role:'assistant',content:_vi.ask}); _vc.t=Date.now(); save(); renderMsgs(); renderList(); try{ console.log('[Brio] dossier vidéo : référence non résolue → précision demandée'); }catch(_){} pendingForceMedia=null; return; }
      _vdos=_vi.dossier; try{ console.log('[Brio] dossier vidéo : '+_vdos.type+' · « '+_vdos.sujet+' » · '+_vdos.refs.length+' référence(s) à la conversation'); }catch(_){}
      var _vp=window.BrioVPlan.plan(_vdos);
      if(_vp){ var _vv=window.BrioVPlan.validatePlan(_vp,_vdos);
        try{ console.log('[Brio] plan scientifique local : '+(_vv.ok?'validé':'refusé')+' · '+_vp.facts.length+' faits calculés · '+_vv.slides.length+' scènes'+(_vv.errors.length?' · '+_vv.errors[0]:'')); }catch(_){}
        if(_vv.ok){ _vpush(); brioMediaPush({kind:'video',title:_vdos.titre,slides:_vv.slides,lang:'fr',bvs:1,local:1,fmt:_vdos.format.ratio==='9:16'?'v':(_vdos.format.source==='defaut'?undefined:'h'),subj:_vdos.matiere||'maths',course:'',voice:agWantsVoice(text)||undefined,
            dossier:{sujet:_vdos.sujet,expressions:_vdos.expressions,objectifs:_vdos.objectifs,refs:_vdos.refs.length},gate:{faits:_vp.facts.length,verifies:_vv.gate.verifies,corrections:_vv.gate.corrections.length,retraits:_vv.gate.retraits.length,manquants:(_vv.gate.couverture&&_vv.gate.couverture.manquants)||[]}}, '🎬 '+_vdos.titre);
          pendingForceMedia=null; pendingForceQuiz=false; pendingForcePage=null; var _aiv0=activeInput(); if(_aiv0) _aiv0.focus(); return; } }
    }catch(_e){ try{ console.log('[Brio] dossier vidéo : erreur '+(_e&&_e.message)); }catch(_){} } }
    try{ if(!raw && brio2On(cur())) ensureVisual(); }catch(_){}
    try{ window.BrioEvents.start(); }catch(_){} try{ _cogEv.forEach(function(e){ bev(e[0],e[1]); }); }catch(_){} try{ if(_route) bev('route','Demande comprise : '+_route.intent+(_route.sub.length?' ('+_route.sub.join(', ')+')':'')+' → '+_route.engine); }catch(_){}   /* v253 : la réflexion affiche la décision RÉELLE du routeur */   /* v248 : nouvelle demande = nouveaux événements (jamais ceux de la précédente) */ try{ window._pbLastQ=String(text||''); }catch(_){}
    /* v246 — BRIO CORE : décision locale AVANT tout appel IA (Brio 2.0 seulement) ; un calcul complet est répondu sans IA */
    var _core=null, _coreT0=Date.now(), _coreApi0=coreApiSnap(); window._pbCore=null;
    try{ var _cc0=cur(); if(window.BrioCore && !raw && brio2On(_cc0)){ var _pd=window.PB_peekPendingDoc?window.PB_peekPendingDoc():null;
        _core=window.BrioCore.route(text||'', { model:'brio2', mode:(window.PB_chatMode&&window.PB_chatMode())||'', img:imgs.length?1:0, doc:(_pd&&_pd.text)||((_cc0.doc&&_cc0.doc.text)||'') });
        if(pendingForceMedia||pendingForceQuiz||pendingForcePage||(_sig&&_sig.phys)){ if(_core.strategy==='LOCAL'){   /* v253 : un problème de physique complet n'est jamais réduit à UNE formule locale (« Ec = 9 J ») */ _core.strategy='HYBRID'; _core.budget=window.BrioCore.budgets.HYBRID; } _core.answer=null; }
        window._pbCore=_core; try{ coreEvents(_core); }catch(_){}
        if(_core.strategy==='LOCAL' && _core.answer){ if(input) input.value=''; if(cfInput){ cfInput.value=''; autoGrow(cfInput); }
          /* v249 : une figure seulement si elle aide (courbe + tangente d'une dérivée, zéros d'une équation, droites d'un système, simulation d'énergie) — calculée localement */
          try{ var _vs=null; if((_core.trace && /^(derive|solve|system)$/.test(_core.trace.op)) || (_core.intent.solved && _core.intent.solved.id==='ec')){ if(await ensureVisual()){ _vs=_core.trace ? window.BrioVisual.suggest(_core.trace) : [window.BrioVisual.fromFormula(_core.intent.solved)]; } }
            (_vs||[]).filter(Boolean).forEach(function(sp){ var vv=window.BrioVisual.validate(sp); if(vv.ok){ _core.answer+='\n\n```brio-visual\n'+JSON.stringify(sp)+'\n```'; bev('visuel','Figure calculée par Brio : '+(sp.kind==='plot'?'courbe':sp.kind==='variations'?'tableau de variations':sp.kind==='energy'?'simulation interactive':sp.kind)); } else bev('visuel','Figure écartée : '+vv.errors[0],'echec'); }); }catch(_){}
          var _lc=cur(); if(!_lc.model) _lc.model='brio2'; _lc.msgs.push({role:'user',content:text}); if(!_lc.title||_lc.title==='Nouvelle conversation') _lc.title=text.slice(0,42);
          _lc.msgs.push({role:'assistant',content:_core.answer, core:'LOCAL'}); _lc.t=Date.now(); save(); renderMsgs(); renderList();
          coreRecord(_core, _coreT0, _coreApi0, 0, 0); try{ localStorage.setItem('brio_core_locq', String((+localStorage.getItem('brio_core_locq')||0)+1)); }catch(_){} var _ail=activeInput(); if(_ail) _ail.focus(); return; } } }catch(_ce){ _core=null; window._pbCore=null; }
    /* v255 — DEEP REASONING ENGINE : problème en plusieurs étapes → graphe de sous-problèmes résolu, vérifié et corrigé par les outils de Brio.
       Tout vérifié et rien à rédiger → réponse locale, AUCUN appel IA ; sinon les résultats vérifiés sont imposés au modèle puis confrontés à son texte. */
    var _rs=null; window._pbReason=null; window._pbRFix=[];
    try{ var _cr=cur(); if(window.BrioReason && !raw && !imgs.length && brio2On(_cr) && !pendingForceMedia && !pendingForceQuiz && !pendingForcePage){
        var _pl=window.BrioReason.plan(text||'');
        if(_pl && _pl.nodes.some(function(n){ return !n.neural; }) && (_pl.questions.length>=2 || _pl.phys || _pl.seq || _pl.logic || _pl.nodes.filter(function(n){ return !n.implicit && !n.neural; }).length>=2)){
          var RMAP={ comprendre:'contexte', decomposer:'plan', planifier:'plan', outil:'calcul', resoudre:'calcul', verifier:'controle', corriger:'controle' };
          /* v255.1 — LIVE THINKING : la question s'affiche, puis le panneau de réflexion suit le graphe EN DIRECT (objectifs, méthodes, vérifications) */
          if(input) input.value=''; if(cfInput){ cfInput.value=''; autoGrow(cfInput); } setPending(null);
          if(!_cr.model) _cr.model='brio2'; _cr.msgs.push({role:'user',content:text}); if(!_cr.title||_cr.title==='Nouvelle conversation') _cr.title=text.slice(0,42); _cr.t=Date.now(); save(); renderMsgs(); renderList();
          var _typE=addTyping(text, 0); window.__pbPre={ c:_cr, typ:_typE };
          try{ window.BrioEvents.graph(_pl.nodes.filter(function(n){ return !n.implicit; }).map(function(n){ return { id:n.id, label:(n.q?'Q'+n.q+' · ':'')+n.goal, st:n.neural?'modele':'attente' }; })); }catch(_){}
          var NMAP={ verifie:'ok', calcule:'calcule', incertain:'ko', incoherent:'ko', echec:'ko', delegue:'modele', non_traite:'ko' };
          _rs=await window.BrioReason.run(text, { plan:_pl, yieldFn:function(){ return new Promise(function(r){ (window.requestAnimationFrame||setTimeout)(function(){ setTimeout(r,0); }); }); }, onEvent:function(e){ bev(RMAP[e.phase]||'calcul', e.text, e.status==='echec'?'echec':'fait'); try{ if(e.node) window.BrioEvents.node(e.node, e.phase==='resoudre' ? (NMAP[e.result]||'ok') : e.phase==='verifier' ? 'verif' : 'cours'); }catch(_){} } }); window._pbReason=_rs;
          var _prose=/explique|d[ée]taill|pourquoi|justifie|r[ée]dige|interpr[ée]t/i.test(text), _la=(_pl.questions.length>=2 || _pl.phys || _pl.seq || _pl.logic) && !_prose ? window.BrioReason.localAnswer(_rs) : null;
          /* v255.1 — P0 : un problème de physique DÉTERMINISTE est résolu entièrement en local (graphe + BrioVPlan.physSolve), avec sa simulation native ; aucun appel IA */
          var _pfL=_pl.phys ? brioPhysOf(text) : null;
          if(!_la && _pfL && _pfL.lines && !_prose && !(_rs.plan.nodes.some(function(n){ var r=_rs.results[n.id]; return r && /incoherent|incertain/.test(r.status); }))){ _la='**Résolution par Brio** (théorème de l’énergie cinétique, calcul exact)\n\n'+_pfL.lines.map(function(l){ return '- '+l; }).join('\n')+(_pfL.p.hyp&&_pfL.p.hyp.length?'\n\n> Hypothèses : '+_pfL.p.hyp.join(' ; '):'')+'\n\n> 🧮 Calcul exact par Brio (BrioVPlan.physSolve), sans IA.'; bev('calcul','Problème de physique résolu par Brio : '+_pfL.short,'fait'); }
          if(_la && _pfL && _pfL.lines && !/physSolve\), sans IA/.test(_la)) bev('calcul','Problème de physique résolu par Brio : '+_pfL.short+' (BrioVPlan.physSolve, concordant avec le graphe)','fait');
          if(_la && _pfL){ var _scL=brioPhysScene(_pfL); if(_scL){ _la+='\n\n## Simulation\n\n```brio-visual\n'+JSON.stringify(_scL)+'\n```'; bev('visuel','Simulation native construite depuis la résolution (curseurs : masse, vitesse, forces, distance)','fait'); try{ await ensureVisual(); }catch(_){} } }
          if(_la){ try{ var _sfL=_pl.entity ? brioStudyOf('étude '+text) : null; if(_sfL && _sfL.figs && _sfL.figs.length && window.BrioCognition){ _la=window.BrioCognition.placeBySection(_la, _sfL.figs.filter(function(f){ return /variations|scene/.test(f.spec.kind)||f.section==='variations'||f.section==='courbe'; }).slice(0,2).map(function(f){ return { section:f.section, md:(f.head?f.head+'\n\n':'')+'```brio-visual\n'+JSON.stringify(f.spec)+'\n```' }; })); await ensureVisual(); } }catch(_){}
            if(input) input.value=''; if(cfInput){ cfInput.value=''; autoGrow(cfInput); }
            var _rc=_cr; try{ rmTyping(_typE); }catch(_){} window.__pbPre=null;
            bev('expliquer','Réponse construite depuis le graphe vérifié ('+_rs.stats.nodes+' sous-problèmes) : aucun appel IA','fait');
            var _trL=traceEnd('fait'); if(_trL) _trL.graph=1; _rc.msgs.push({role:'assistant',content:_la, core:'LOCAL', trace:_trL}); _rc.t=Date.now(); save(); renderMsgs(); renderList(); try{ window.PB_LAST_PROVIDER='local'; window._pbLastFin={reason:'local'}; }catch(_){}
            try{ if(_core) coreRecord(_core, _coreT0, _coreApi0, 0, 0); localStorage.setItem('brio_core_locq', String((+localStorage.getItem('brio_core_locq')||0)+1)); }catch(_){} var _ail2=activeInput(); if(_ail2) _ail2.focus(); return; }
        } } }catch(_re){ _rs=null; window._pbReason=null; try{ console.log('[Brio] moteur de raisonnement : '+(_re&&_re.message)); }catch(_){} }
    /* v247 — Brio Knowledge : recherche BM25 locale dans les ressources de Brio AVANT l'appel IA ; une définition demandée telle quelle peut être servie sans IA */
    window._pbKnow=null;
    try{ if(_core && _core.strategy!=='LOCAL' && _core.strategy!=='CLASSIC' && window.BrioKnowledge && !imgs.length && !pendingForceMedia){ var _it=_core.intent||{};
        var _kr=await Promise.race([window.BrioKnowledge.search(text,{k:(_core.budget&&_core.budget.sources)||4, intent:_it.intent, subject:_it.subject||undefined, chapter:_it.chapter||undefined, lang:_it.lang}), new Promise(function(r){ setTimeout(function(){ r(null); },2500); })]);
        if(_kr && (_kr.status==='ok'||_kr.status==='ambigu') && _kr.results.length) window._pbKnow=_kr;
        try{ if(_kr){ var _ex=(_kr.results||[]).filter(function(x){ return x.kind==='examen'; }).length, _chs={}; (_kr.results||[]).forEach(function(x){ if(x.chapterTitle) _chs[x.chapterTitle]=1; });
            bev('recherche', _kr.status==='faible'||_kr.status==='vide' ? 'Recherche dans les ressources Brio : aucun passage assez pertinent' : (_ex?'Recherche dans les sujets d’examen et le cours':'Recherche dans le cours')+' : '+_kr.results.length+' passage'+(_kr.results.length>1?'s':'')+' — '+Object.keys(_chs).slice(0,2).join(', '), _kr.status==='faible'||_kr.status==='vide'?'echec':'fait');
            if(_kr.status==='ambigu') bev('recherche','Plusieurs interprétations possibles : '+_kr.interpretations.map(function(i){ return i.title; }).join(' ou ')); } }catch(_){}
        if(_kr && _core.dossier){ _core.dossier.sources=(_kr.results||[]).map(function(x){ return { id:x.id, statut:x.statut, chapitre:x.chapter }; }); }   /* dossier v2 : sources réellement trouvées */
        /* graphe : pour une remédiation ou une préparation d'examen, les prérequis JUSTIFIÉS dont la maîtrise mesurée est faible sont fournis au modèle */
        if((_it.intent==='remediation'||_it.intent==='examen'||_it.intent==='concept') && _it.chapter){ try{ var _wp=await Promise.race([window.BrioKnowledge.weakPrereqs(_it.chapter), new Promise(function(r){ setTimeout(function(){ r([]); },800); })]);
          if(_wp && _wp.length) bev('diagnostic','Prérequis à consolider (maîtrise mesurée) : '+_wp.slice(0,2).map(function(p){ return p.label; }).join(', '));
          if(_wp && _wp.length) (_core.notes=_core.notes||[]).push('Prérequis du chapitre dont la maîtrise MESURÉE est faible (graphe Brio, relations justifiées par le cours) : '+_wp.slice(0,3).map(function(p){ return p.label+' ('+p.status+(p.mastery!=null?', '+p.mastery+' %':'')+')'; }).join(' ; ')); }catch(_){} }
        var _da=(pendingForceQuiz||pendingForcePage)?null:docAnswer(text,_core,_kr);
        if(_da){ if(input) input.value=''; if(cfInput){ cfInput.value=''; autoGrow(cfInput); }
          var _dc=cur(); if(!_dc.model) _dc.model='brio2'; if(window.__pbPre && window.__pbPre.c===_dc){ try{ rmTyping(window.__pbPre.typ); }catch(_){} window.__pbPre=null; } else _dc.msgs.push({role:'user',content:text}); if(!_dc.title||_dc.title==='Nouvelle conversation') _dc.title=text.slice(0,42);
          _dc.msgs.push({role:'assistant',content:_da,core:'DOC'}); _dc.t=Date.now(); save(); renderMsgs(); renderList();
          _core.strategy='LOCAL'; _core.localKind='doc'; coreRecord(_core,_coreT0,_coreApi0,0,0); try{ localStorage.setItem('brio_core_locq', String((+localStorage.getItem('brio_core_locq')||0)+1)); }catch(_){} var _aid=activeInput(); if(_aid) _aid.focus(); return; } } }catch(_ke){ window._pbKnow=null; }
    if(window.PB_isPremium && !window.PB_isPremium() && window.PB_quota){
      var _q=window.PB_quota.check();
      if(!_q.allowed){ try{ window.PB_showUpsell('limit'); }catch(_){} try{ toast('Limite gratuite atteinte aujourd\'hui. Passe Premium pour continuer 🚀'); }catch(_){} return; }
      try{ window.PB_quota.inc(); }catch(_){}
    }
    busy=true;
    /* audience : enregistre que l'élève a travaillé avec le tuteur IA Brio */
    try{ if(window.PB_trackAI){
      var _asub='', _aop=document.querySelector('.subject-panel.on'); if(_aop) _asub=_aop.dataset.panel||'';
      var _asl=''; try{ if(window.EDU_SUBJECTS && window.EDU_SUBJECTS[_asub] && window.EDU_SUBJECTS[_asub].label) _asl=window.EDU_SUBJECTS[_asub].label; }catch(e){}
      if(!_asl && _asub){ var _ast=document.querySelector('.subject-tab[data-subj="'+_asub+'"]'); if(_ast) _asl=(_ast.textContent||'').replace(/\s+/g,' ').trim(); }
      window.PB_trackAI({ images:(imgs&&imgs.length)||0, premium:!!(window.PB_isPremium&&window.PB_isPremium()), subject:(_asl||_asub||'') });
    } }catch(_){}
    if(input) input.value=''; if(cfInput){ cfInput.value=''; autoGrow(cfInput); } setPending(null);
    var c=cur(); if(c && !c.model) c.model=brio2Id(c);   /* v245 : la génération est fixée au 1er message */ var _doc=window.PB_takePendingDoc?window.PB_takePendingDoc():null; if(_doc){ c.doc=_doc; if(!text) text='Résume ce document de façon structurée.'; }
    var _pre=window.__pbPre && window.__pbPre.c===c ? window.__pbPre : null; window.__pbPre=null;   /* v255.1 : question déjà affichée par le moteur de raisonnement */
    var um={role:'user',content:(_doc?'📄 '+_doc.name+' — ':'')+(text||(imgs.length>1?('📸 '+imgs.length+' photos envoyées'):'(photo envoyée)'))}; if(_show) um.show=_show; if(img){ um.img=img; try{ if(window.BrioScan && img.length>160000) um.img=await window.BrioScan.thumb(img,760); }catch(_){} } if(!_pre) c.msgs.push(um);   /* historique : miniature (la photo HD part à l'IA) */
    if(!c.title||c.title==='Nouvelle conversation') c.title=(text||(imgs.length>1?'Correction de copie':'Photo — exercice')).slice(0,42); c.t=Date.now(); save(); renderMsgs(); renderList();
    var typ=_pre && _pre.typ && _pre.typ.length ? _pre.typ : addTyping(text, imgs.length), _streamed=false;
    /* v218 : réponse en direct + bouton « Arrêter » (le texte s'affiche pendant que l'IA écrit) */
    _live={ ctrl:(window.AbortController?new AbortController():{signal:null,abort:function(){}}), text:'', stopped:false, el:null, last:0,
      maxTok:(window.PB_chatMode&&window.PB_chatMode()==='raison')?3600:0, temp:0.35 };
    try{ if(brio2On(c) && !(window.PB_chatMode&&window.PB_chatMode()==='raison') && !pendingForceMedia){ var _tu=B2_TUNE[brio2Level(text)]||B2_TUNE.standard; _live.maxTok=_tu.max; _live.temp=_tu.temp;
        if(_core && _core.budget && _core.budget.maxTokens){ _live.maxTok=_core.budget.maxTokens; _live.temp=_core.budget.temp; } } }catch(_){}
    try{ _live.feature=_core?String(_core.strategy).toLowerCase():(brio2On(c)?'brio2':'classic'); if(window.PB_chatMode&&window.PB_chatMode()==='raison') _live.feature='raison'; if(imgs.length) _live.feature='vision'; }catch(_){}
    var _hideLive=!!pendingForceMedia;
    _live.onDelta=function(acc){ if(!_live) return; _live.text=acc; if(_hideLive) return; var vis=liveVisible(acc); if(!vis) return;
      var now=Date.now(); if(now-_live.last<60) return; _live.last=now; liveRender(vis, typ); };
    markBusy(true);
    try{ var raw;
      if(imgs.length){ bev('ia','Lecture de la photo par l’IA (serveur Brio)','en_cours'); raw=await callVision(text,imgs); bev('ia','Lecture de la photo par l’IA (serveur Brio)'); }
      else { _webCtx=''; try{ _webCtx=await fetchWebContext(text); }catch(_w){ _webCtx=''; } var _iaL='Rédaction par l’IA'+(window.PB_isPremium&&window.PB_isPremium()?' (serveur Brio)':''); bev('ia', _iaL, 'en_cours'); window._pbLastFin=null; try{ raw=await callAI(c); }catch(eAI){ var _loc=null; try{ _loc=brioLocalAnswer(text); }catch(_){} if(!_loc) throw eAI;   /* v254.1 — LOCAL INTELLIGENCE FIRST en cas de panne : les résultats calculables restent disponibles */
          raw=_loc+'\n\n> ⚠ **Serveur IA indisponible** ('+(eAI.why||ERR_TXT[eAI.brioCat]||'erreur')+') : Brio a répondu avec ses calculs locaux, sans explication rédigée par l’IA. [Réessayer avec l’IA](#brio-reessayer)'; window._pbLastFin={reason:'local', cat:eAI.brioCat}; try{ window.PB_LAST_PROVIDER='local'; if(window.PB_paintAiBadge) window.PB_paintAiBadge(); }catch(_){} try{ bev('ia','Fournisseur indisponible ('+(eAI.brioCat||'erreur')+') → réponse calculée localement','echec'); }catch(_){} }
        _fin0=window._pbLastFin; bev('ia', /r[ée]ponse arr[êe]t[ée]e/i.test(raw||'')?_iaL+' — arrêtée':_iaL, /r[ée]ponse arr[êe]t[ée]e/i.test(raw||'')?'interrompu':'fait');
        if(brio2On(c) && !pendingForceMedia && !pendingForceQuiz && !/\*\(R[ée]ponse arr[êe]t[ée]e/.test(raw||'')){ try{ var _RSa=window._pbReason; if(_RSa && window.BrioReason){ var _f0=window.BrioReason.fixText(raw,_RSa); raw=_f0.text; window._pbRFix=(window._pbRFix||[]).concat(_f0.fixes); } }catch(_){}   /* v255 : le graphe vérifié corrige d'abord, SANS appel IA ; la passe de correction par l'IA n'a lieu que s'il reste une erreur */
          try{ var _vb=window.BrioVerify?window.BrioVerify.check(raw):[], _ne=(String(raw||'').match(/=/g)||[]).length; if(_ne) bev('verification', _vb.length?'Vérification des calculs : '+_vb.length+' erreur'+(_vb.length>1?'s':'')+' détectée'+(_vb.length>1?'s':''):'Vérification des calculs : aucune erreur détectée', _vb.length?'echec':'fait'); if(_vb.length) bev('correction','Correction demandée à l’IA','en_cours'); }catch(_){} var _r0=raw; raw=await brio2AutoFix(c, raw); if(raw!==_r0) bev('correction','Réponse corrigée puis revérifiée'); } }
      if(_live && _live.text && !_hideLive){ liveRender(liveVisible(_live.text), typ); _streamed=true; }
      liveEnd(); rmTyping(typ);
      try{ if(_core) coreRecord(_core, _coreT0, _coreApi0, 0, (raw||'').length); }catch(_){}
      var _sv=agSplitSuivi(raw); raw=_sv.text; var _suivi=_sv.items;
      var pr=agParse(raw); var hasAct = pr.actions && pr.actions.length;
      // Réponse = UNIQUEMENT une balise (pas de texte) -> clean vide : NE PAS retomber sur le brut (sinon la balise fuite).
      var clean = (pr.clean && pr.clean.trim()) ? pr.clean : (hasAct ? '' : raw);
      // Média demandé + outil média bien déclenché : le média EST la réponse -> on n'affiche PAS le long texte
      // (évite le « grand texte » quand l'IA recopie toute la leçon au-dessus de la vidéo/carte/MP3).
      if(pendingForceMedia && hasAct){ try{ var _hasMediaAct=pr.actions.some(function(a){ var tn=(a.outil||a.tool||'').toString().toLowerCase(); return /mp3|audio|podcast|vid|film|clip|mindmap|carte|mental/.test(tn); }); if(_hasMediaAct) clean=''; }catch(_){} }
      try{ var _vbk=(clean.match(/```(?:brio-visual|visual)\s*\n([\s\S]*?)```/g)||[]); if(_vbk.length && window.BrioVisual){ _vbk.forEach(function(b){ var j=b.replace(/^```(?:brio-visual|visual)\s*\n/,'').replace(/```$/,''), vv=window.BrioVisual.validate(j); bev('visuel', vv.ok ? 'Figure proposée par l’IA, validée par Brio ('+(vv.spec.kind)+')' : 'Figure proposée par l’IA refusée : '+vv.errors[0], vv.ok?'fait':'echec'); }); } }catch(_){}
      try{ if(brio2On(c) && !pendingForceMedia){ var _cit0=(clean.match(/\[S\d+\]/g)||[]).length; clean=brio2Sources(c, clean); var _cit1=(clean.replace(/> 📚 Sources Brio[\s\S]*$/,'').match(/\[S\d+\]/g)||[]).length; if(_cit0) bev('sources', 'Références vérifiées : '+_cit1+' citation'+(_cit1>1?'s':'')+' du cours'+(_cit0>_cit1?' ; '+(_cit0-_cit1)+' référence inventée retirée':''), _cit0>_cit1?'echec':'fait'); } }catch(_){}
      try{ clean=agVerifyArithmetic(clean); }catch(_){} try{ clean=agMathNormalize(clean); }catch(_){}
      /* v254 — COGNITIVE CONSISTENCY : (1) Visual Truth Gate sur les figures du modèle, (2) Scientific Truth Gate sur le TEXTE, (3) figures calculées
         placées dans LEUR section (identifiants stables), (4) comparaison construite depuis les faits, (5) couverture des objectifs demandés. */
      var _figsOut=[], _rejV=[];
      try{ if(brio2On(c) && !pendingForceMedia){ var _C=window.BrioCognition, _cg=window._pbCog||{entities:[],all:[]}, _fns=(_cg.entities||[]).filter(function(e){ return e.type==='fonction'; }), _tec=(_cg.entities||[]).some(function(e){ return e.type==='probleme_tec'; })||!!brioPhysOf(text);
          var _need=_C?_C.objectives(text).map(function(o){ return o.id; }).filter(function(k){ return /^(cercle|sinus|cosinus|tangente_trigo)$/.test(k); }):[], _modelOK=[];
          if(_C){ clean=clean.replace(/```(?:brio-visual|visual)\s*\n([\s\S]*?)```/g,function(m0,js){ var sp=null; try{ sp=JSON.parse(js); }catch(_){ return m0; } var gt=_C.visualGate(sp,{entities:_fns, tec:_tec, capabilities:sp&&sp.version===2?_need:[]}); if(gt.ok){ _modelOK.push(gt.capabilities); return m0; } _rejV.push(gt.reasons[0]); bev('visuel','Figure du modèle rejetée : '+gt.reasons[0],'ignore'); return ''; }); }
          var _sf2=brioStudyOf(text, _fns[0]);
          if(_sf2){ var _hadT=false; clean=clean.replace(/(^|\n)(\|[^\n]*\|\s*\n)(\|[\s:|-]+\|\s*\n)((?:\|[^\n]*\|\s*(?:\n|$))+)/g,function(m0,a,h,sep,body){ if(/↗|↘|\\nearrow|\\searrow|croissant|décroissant|\bx\b/.test(h+body)&&/[a-z].?\(x\)|↗|↘|\\nearrow/.test(h+body)){ _hadT=true; return a+'_(tableau recalculé par Brio ci-dessous)_\n'; } return m0; });
            _figsOut=_sf2.figs.slice(); bev('visuel','Tableau de variations, courbe exacte'+(_sf2.figs.some(function(f){ return f.spec.kind==='morph'; })?' et animations':'')+' construits pour '+_sf2.name+(_hadT?' (tableau du modèle remplacé)':''),'fait'); }
          (window._pbNative||[]).forEach(function(n){ if(n.section==='physique') return; if(n.section==='trigo' && _modelOK.length) return;   /* la scène du modèle couvre déjà la demande (validée ci-dessus) */ if(_figsOut.some(function(f){ return f.spec.kind==='scene' && f.spec.entity && f.spec.entity===n.spec.entity; })) return; _figsOut.push({section:n.section, spec:n.spec}); });
          /* comparaison : tableau construit depuis les faits des DEUX entités (aucune fonction inventée) */
          if(_C && _cg.res && /pluriel|noms/.test(_cg.res.kind) && _fns.length>=2){ var pk1=_C.facts(_fns[0]), pk2=_C.facts(_fns[1]); if(pk1&&pk2){ var row=function(k,lbl){ var a=pk1.facts.filter(function(f){ return f.kind===k; }).map(function(f){ return f.text.replace(/^.*?: /,''); }).join(' ; '), b=pk2.facts.filter(function(f){ return f.kind===k; }).map(function(f){ return f.text.replace(/^.*?: /,''); }).join(' ; '); return '| '+lbl+' | '+(a||'—')+' | '+(b||'—')+' |'; };
              var vari=function(pk){ return pk.facts.filter(function(f){ return f.kind==='variation' && !f.union; }).map(function(f){ return f.text.replace(/^\S+ est strictement /,''); }).join(' ; '); }, ext=function(pk){ return pk.facts.filter(function(f){ return f.kind==='extremum'; }).map(function(f){ return f.text.replace(/^\S+ (admet|n’admet)/,'$1'); }).join(' ; '); }, lim=function(pk){ return pk.facts.filter(function(f){ return f.kind==='limg'||f.kind==='limd'; }).map(function(f){ return f.text.replace(/^lim quand /,''); }).join(' ; '); };
              clean+='\n\n## Comparaison calculée par Brio\n\n| | '+_fns[0].label+' | '+_fns[1].label+' |\n|---|---|---|\n'+row('domaine','Domaine')+'\n| Limites en la valeur interdite | '+lim(pk1)+' | '+lim(pk2)+' |\n| Variations | '+vari(pk1)+' | '+vari(pk2)+' |\n| Extremums | '+ext(pk1)+' | '+ext(pk2)+' |\n'+row('ao','Asymptote oblique')+'\n';
              var o1=pk1.st, o2=pk2.st; _figsOut.push({section:'courbe', spec:{version:1,kind:'plot',title:'Courbes de '+_fns[0].symbol+' et '+_fns[1].symbol,xmin:Math.min(o1.win.x[0],o2.win.x[0]),xmax:Math.max(o1.win.x[1],o2.win.x[1]),ymin:Math.min(o1.win.y[0],o2.win.y[0]),ymax:Math.max(o1.win.y[1],o2.win.y[1]),objects:[{type:'function',id:_fns[0].symbol,expr:_C.normExpr(_fns[0].expression)},{type:'function',id:_fns[1].symbol,expr:_C.normExpr(_fns[1].expression)}]}});
              bev('calcul','Comparaison construite depuis les faits de '+_fns[0].label+' et '+_fns[1].label); } }
          /* contrôle transversal du texte (hors blocs de code) */
          if(_C && _fns.length){ var _keep=[], _txt=clean.replace(/```[\s\S]*?```/g,function(m0){ _keep.push(m0); return '\u0000'+(_keep.length-1)+'\u0000'; }), _ck=0, _fx=[];
            var _rep=[]; _fns.slice(0,2).forEach(function(e){ var pk=e._pack||_C.facts(e); if(!pk) return; var cx={entities:_cg.all, referential:_cg.referential, others:_fns.length>1?_fns.filter(function(x){ return x!==e; }).map(function(x){ return x.symbol; }):[]};
              /* v255.1 : 1) détection ; 2) toute section touchée (ou qui reprend une valeur fausse) est RÉÉCRITE depuis les faits exacts ; 3) les affirmations restantes sont réécrites phrase par phrase */
              var r0=_C.claimsCheck(_txt, pk, cx); _ck+=r0.checked; r0.issues.forEach(function(x){ _fx.push(x); }); if(!r0.issues.length) return;
              var rs=_C.repairSections ? _C.repairSections(_txt, r0, pk) : { text:_txt, replaced:[] }; _txt=rs.text; _rep=_rep.concat(rs.replaced);
              var r1=_C.claimsCheck(_txt, pk, Object.assign({mode:'rewrite'}, cx)); _txt=r1.text; });
            clean=_txt.replace(/\u0000(\d+)\u0000/g,function(m0,k){ return _keep[+k]; });
            bev('controle','Contrôle de cohérence texte ↔ calculs : '+_ck+' affirmation(s) contrôlée(s), '+_fx.length+' corrigée(s)'+(_fx.length?' ('+_fx.map(function(x){ return x.kind; }).filter(function(v,i,a){ return a.indexOf(v)===i; }).join(', ')+')':''), _fx.length?'fait':'fait');
            if(_rep.length) bev('controle','Section'+(_rep.length>1?'s':'')+' recalculée'+(_rep.length>1?'s':'')+' depuis les faits exacts : '+_rep.map(function(x){ return '« '+x.title+' »'; }).join(', '),'fait');
            if(_fx.length) clean+='\n\n> **Contrôle Brio** : '+(_rep.length?'partie'+(_rep.length>1?'s':'')+' '+_rep.map(function(x){ return '« '+x.title+' »'; }).join(', ')+' corrigée'+(_rep.length>1?'s':'')+' (recalculée'+(_rep.length>1?'s':'')+' à partir des calculs exacts)':_fx.length+' affirmation'+(_fx.length>1?'s':'')+' corrigée'+(_fx.length>1?'s':''))+' avant l’affichage.'; }
          /* v255 — auto-correction par le graphe : chaque résultat vérifié est confronté au texte du modèle AVANT l'affichage */
          try{ var _RS=window._pbReason; if(_RS && window.BrioReason){ var _fxr=window.BrioReason.fixText(clean, _RS); _fxr.fixes=(window._pbRFix||[]).concat(_fxr.fixes); window._pbRFix=[]; var _nv=_RS.plan.nodes.filter(function(n){ return _RS.results[n.id].status==='verifie' && !n.implicit; }).length; clean=_fxr.text;
              bev('controle','Graphe de raisonnement : '+_nv+' résultat(s) vérifié(s) confronté(s) au texte, '+_fxr.fixes.length+' corrigé(s)', 'fait');
              if(_fxr.fixes.length) clean+='\n\n> ✓ **Contrôle Brio** : '+_fxr.fixes.length+' résultat'+(_fxr.fixes.length>1?'s':'')+' du texte '+(_fxr.fixes.length>1?'ont été corrigés':'a été corrigé')+' avant affichage d’après le graphe de résolution vérifié ('+_fxr.fixes.map(function(x){ return 'Q'+String(x.node).replace(/^q|[a-z]$/g,'')+' : '+x.was.replace(/\{,\}/g,',')+' → '+x.now; }).join(' ; ')+').';
              var _inc=_RS.plan.nodes.filter(function(n){ return _RS.results[n.id].status==='incoherent'; }); if(_inc.length && !/incoh[ée]ren|incompatib|impossible/i.test(clean)) clean+='\n\n> ⚠ **Brio** : '+_inc.map(function(n){ return _RS.results[n.id].incoherent; }).join(' ; ')+'.'; } }catch(_){}
          if(_figsOut.length && _C){ clean=_C.placeBySection(clean, _figsOut.map(function(f){ return { section:f.section, md:(f.head?f.head+'\n\n':'')+'```brio-visual\n'+JSON.stringify(f.spec)+'\n```' }; })); }
          if(_rejV.length) clean+='\n\n> Figure proposée par le modèle non affichée : '+_rejV[0]+'.';
          /* couverture : objectifs demandés absents → signalés (jamais présentés comme couverts) */
          try{ var _obj=_C?_C.objectives(text):[], _all=JSON.stringify(_figsOut.map(function(f){ return f.spec; })), _miss=_obj.filter(function(o){ return o.id==='sinus'?!/sin\(/.test(_all):o.id==='cosinus'?!/cos\(/.test(_all):o.id==='tangente_trigo'?!/tan\(/.test(_all):o.id==='cercle'?!/"circle"/.test(_all):o.id==='tangente'?!/tangente/.test(_all)&&!/tangente/i.test(clean):false; });
            if(_miss.length) { clean+='\n\n> ⚠ Non couvert dans cette réponse : '+_miss.map(function(o){ return o.label; }).join(', ')+'.'; bev('controle','Objectifs non couverts : '+_miss.map(function(o){ return o.label; }).join(', '),'echec'); } }catch(_){}
        } }catch(_ce2){ try{ console.log('[Brio] cohérence : erreur '+(_ce2&&_ce2.message)); }catch(_){} }
      /* v253 : physique — contrôle de la réponse du modèle + solution vérifiée par Brio (tous modèles, y compris repli) */
      try{ if(!pendingForceMedia){ var _pf2=brioPhysOf(text) || (window._pbCog&&window._pbCog.entities.filter(function(e){ return e.type==='probleme_tec'; }).map(function(e){ return brioPhysOf(null, e.model); })[0]); if(_pf2 && _pf2.lines){ var _pc2=brioPhysCheck(clean,_pf2); clean=_pc2.text; if(_pc2.fixed) bev('controle','Valeur physique fausse corrigée ('+_pc2.fixed+') : '+_pf2.short);
          clean+='\n\n**Solution vérifiée par Brio** (théorème de l’énergie cinétique)\n\n'+_pf2.lines.map(function(l){ return '- '+l; }).join('\n')+(_pf2.p.hyp&&_pf2.p.hyp.length?'\n\n> Hypothèses : '+_pf2.p.hyp.join(' ; '):'')+(brioPhysScene(_pf2)?'\n\n```brio-visual\n'+JSON.stringify(brioPhysScene(_pf2))+'\n```':''); bev('calcul','Problème de physique résolu par Brio : '+_pf2.short); } } }catch(_){}
      /* VIDÉO forcée : on récupère les diapos (balise/JSON OU texte structuré), on étoffe pour tenir la durée,
         on affiche UNIQUEMENT la carte vidéo (jamais le texte/JSON). */
      if(pendingForceMedia==='video'){
        var _ar2=/[؀-ۿ]/.test((clean||'')+' '+(text||'')), _vslides=null;
        if(hasAct){ for(var _ia=0;_ia<pr.actions.length;_ia++){ var _aa=pr.actions[_ia], _tn2=(_aa.outil||_aa.tool||'').toString().toLowerCase();
          if(/vid|film|clip/.test(_tn2)){ var _ag=_aa.args||_aa; try{ _vslides=brioNormSlides(_ag.slides||_ag.diapos||_ag.diapositives||_ag.scenes); }catch(_){} break; } } }
        if(!_vslides||!_vslides.length){ _vslides=agTextToVideo(clean); } try{ console.log('[Brio] vidéo : '+((_vslides&&_vslides.length)||0)+' diapositive(s) extraites de la réponse'+(hasAct?' (outil)':' (texte)')); }catch(_){}
        var _vtopic=_vdos?agVideoTopic(_vdos,c,text):text;   /* v250 : le scénariste reçoit le SUJET résolu et le contexte, pas « Fais-en une vidéo » */
        if(brio2On(c) && !_ar2 && !pendingExpress && !(imgs&&imgs.length)){ try{ var _bv=await agVideoBVS(_vtopic, pendingCourse, _vdos&&_vdos.matiere);
          if(_bv){ var _bt=String((_vdos&&_vdos.titre)||_bv.sc.titre||'Vidéo de cours').replace(/[*`#>$]/g,'').slice(0,80); var _bg=window.BrioVPlan?window.BrioVPlan.gate(_bv.slides,_vdos):null; if(_bg){ _bv.slides=_bg.slides; try{ console.log('[Brio] contrôle scientifique : '+_bg.verifies+' QCM vérifiés, '+_bg.corrections.length+' corrections, '+_bg.retraits.length+' retraits'); }catch(_){} }
            brioMediaPush({kind:'video',title:_bt,slides:_bv.slides,lang:'fr',bvs:1,fmtD:0,dossier:_vdos?{sujet:_vdos.sujet,expressions:_vdos.expressions,objectifs:_vdos.objectifs}:undefined,gate:_bg?{verifies:_bg.verifies,corrections:_bg.corrections.length,retraits:_bg.retraits.length}:undefined,fmt:(_vdos&&_vdos.format.ratio==='9:16')||agWantsVertical(text)?'v':undefined,course:pendingCourse?pendingCourse.title:'',subj:_bv.sc.matiere||'',voice:agWantsVoice(text)||undefined}, '🎬 '+_bt);
            try{ pbMaybeTitle(c,text); }catch(_){} pendingForcePage=null; pendingForceQuiz=false; pendingForceMedia=null; busy=false; var _aib=activeInput(); if(_aib) _aib.focus(); return; } }catch(_){} }
        /* fuite de script (« Script pour la vidéo », « Narrateur : », conseils de montage…) ou narration absente → scénario JSON STRICT */
        try{ if(!_vslides||_vslides.length<2||agVideoLeaky(clean,_vslides)){   /* v250 : une demande de vidéo ne se termine plus en simple texte faute de diapositives */ var _js=await agVideoStrict(clean||text, _vtopic, _ar2?'ar':'fr', pendingCourse, pendingMediaSec); if(_js&&_js.length>=2) _vslides=_js; try{ console.log('[Brio] vidéo : scénario strict '+(_js&&_js.length>=2?'obtenu ('+_js.length+' diapositives)':'indisponible')); }catch(_){} } }catch(_){}
        /* v253 — dernier repli : un plan textuel du modèle devient une vidéo (une diapositive par partie), jamais une simple réponse texte */
        try{ if(!_vslides||_vslides.length<2){ var _pl=agPlanToSlides(clean, (_vdos&&_vdos.sujet)||text); if(_pl.length>=2){ _vslides=_pl; console.log('[Brio] vidéo : repli — plan textuel converti en '+_pl.length+' diapositives'); try{ if(window.BrioRouter&&_route) window.BrioRouter.update(_route.requestId,{fallbackUsed:'plan textuel converti'}); }catch(_){} } } }catch(_){}
        try{ if(_vslides && imgs && imgs.length && _vslides.some(function(s){ return s.ann&&s.ann.length; }) && window.BrioVideo && window.BrioVideo.putImg){
          var _cid='c'+Date.now().toString(36), _small=await new Promise(function(res){ var im=new Image(); im.onload=function(){ var k=Math.min(1,1100/Math.max(im.width,im.height)), cv=document.createElement('canvas'); cv.width=Math.round(im.width*k); cv.height=Math.round(im.height*k); cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height); try{ res(cv.toDataURL('image/jpeg',.74)); }catch(_){ res(null); } }; im.onerror=function(){ res(null); }; im.src=imgs[0]; });
          if(_small){ await window.BrioVideo.putImg(_cid,_small); _vslides.forEach(function(s){ if(s.ann&&s.ann.length) s.img='idb:'+_cid; }); } } }catch(_){}
        if(_vslides && _vslides.length){
          if(pendingMediaMin>=3){ try{ _vslides=await agExtendVideo(_vslides, pendingMediaMin, text); }catch(_){} }
          var _vt0=(_vdos&&_vdos.titre)||((text.match(/\bsur\s+(?:l[ae’']s?\s+|d[eu]s?\s+)?(.{3,60}?)(?:\s+avec\b|\s+en\s+|[.?!]|$)/i)||[])[1]||'').trim();   /* v250 : titre = sujet du dossier (avant : « sur le chat » → titre « Chat ») */
          if(window.BrioVPlan && window.BrioVPlan.isGeneric && window.BrioVPlan.isGeneric(_vt0)) _vt0='';
          var _vg=null; try{ if(window.BrioVPlan){ _vg=window.BrioVPlan.gate(_vslides,_vdos); _vslides=_vg.slides; console.log('[Brio] contrôle scientifique : '+_vg.verifies+' QCM vérifiés, '+_vg.corrections.length+' corrections, '+_vg.retraits.length+' retraits'+(_vg.bloquant.length?' · '+_vg.bloquant[0]:'')); } }catch(_){}
          var _gen=/^(intro(duction)?|plan|sommaire|cours|le cours|conclusion|[àa] retenir|r[ée]sum[ée]|vid[ée]o( de cours)?|point cl[ée])$/i;
          function _ct(x){ return String(x||'').replace(/[*`#>$]/g,'').replace(/^\s*[A-ZÀ-Ý][A-ZÀ-Ý0-9 ]{1,22}\s*[|:]\s*/,'').replace(/\s+/g,' ').trim(); }
          if(!_vt0 && pendingCourse && pendingCourse.title) _vt0=pendingCourse.title;
          if(!_vt0){ for(var _si=0;_si<_vslides.length;_si++){ var _tt=_ct(_vslides[_si].t); if(_tt && !_gen.test(_tt)){ _vt0=_tt; break; } } }
          _vt0=_ct(_vt0||agGuessTitle(clean))||'Vidéo de cours'; if(_gen.test(_vt0)) _vt0='Vidéo de cours'; _vt0=_vt0.charAt(0).toUpperCase()+_vt0.slice(1);
          var _cov=brioVideoCoverage(text,_vslides); if(_cov.length) try{ console.log('[Brio] vidéo : objectifs non couverts : '+_cov.join(', ')); }catch(_){}
          agVideo({titre:_vt0,slides:_vslides,dossier:_vdos?{sujet:_vdos.sujet,expressions:_vdos.expressions,objectifs:_vdos.objectifs}:undefined,gate:{verifies:_vg?_vg.verifies:0,corrections:_vg?_vg.corrections.length:0,retraits:_vg?_vg.retraits.length:0,manquants:_cov},lang:_ar2?'ar':'fr',fmt:(pendingExpress||agWantsVertical(text)||(_vdos&&_vdos.format.ratio==='9:16'))?'v':undefined,express:pendingExpress,course:pendingCourse?pendingCourse.title:'',subj:pendingCourse?pendingCourse.subj:'',sec:pendingMediaSec||undefined,voice:agWantsVoice(text)||undefined});
          try{ agCaptureNote(clean,text); }catch(_){} try{ pbMaybeTitle(c,text); }catch(_){}
          pendingForcePage=null; pendingForceQuiz=false; pendingForceMedia=null; busy=false; var _aiv=activeInput(); if(_aiv) _aiv.focus(); return;
        }
      }
      /* QCM interactif forcé : si l'IA a écrit le QCM en texte (sans balise), on le rend en quiz cliquable */
      if(pendingForceQuiz && !hasAct){ var _qz=agTextToQuiz(clean); if(_qz && _qz.questions.length>=2){
        /* vérification indépendante des réponses avant affichage (2ᵉ et 3ᵉ passes de l'IA) */
        var _vr=null; if(window.BrioAI){ var _vt=addTyping('vérification', 0); try{ _vr=await window.BrioAI.verifyQuiz(_qz.questions); }catch(_){ _vr=null; } rmTyping(_vt); if(_vr&&_vr.checked) _qz.questions=_vr.questions; }
        c.msgs.push({role:'assistant',content:'Voici ton QCM interactif 👇'+(_vr&&_vr.checked?(' ✓ Réponses vérifiées par Brio'+(_vr.fixed?(' ('+_vr.fixed+' corrigée'+(_vr.fixed>1?'s':'')+')'):'')+(_vr.removed?(' ('+_vr.removed+' retirée'+(_vr.removed>1?'s':'')+')'):'')):'')}); c.t=Date.now(); save(); renderMsgs(); renderList();
        var _bq=agActiveBox(); if(_bq){ _bq.appendChild(agQuizBuild(_bq, _qz.title||'QCM', _qz.questions)); _bq.scrollTop=_bq.scrollHeight; }
        pendingForcePage=null; pendingForceQuiz=false; pendingForceMedia=null; busy=false; var _aiq=activeInput(); if(_aiq) _aiq.focus(); return; } }
      /* Média forcé : l'élève veut un MP3 / une carte mentale, mais l'IA n'a pas émis la balise -> on le crée nous-mêmes. */
      if(pendingForceMedia && !hasAct){
        var _ar=/[؀-ۿ]/.test((clean||'')+' '+(text||'')), _built=false;
        if(pendingForceMedia==='mp3'){
          var _q=(text.match(/[«»"„“”]([\s\S]{3,}?)[«»"„“”]/)||[])[1]; var _say=(_q&&_q.trim())?_q.trim():clean;
          var _ct=String(clean||'').replace(/\[?\s*🎤?\s*[Tt][éeè]l[éeè]charger[^\]\n]*\]?(\([^)]*\))?/g,'').replace(/^\s*voici[^\n:]*:?\s*$/gim,'').trim();
          if(_ct){ c.msgs.push({role:'assistant',content:_ct}); c.t=Date.now(); save(); renderMsgs(); renderList(); }
          _built=agMp3({titre:agGuessTitle(clean)||'Audio',texte:_say,lang:_ar?'ar':'fr'});
        } else if(pendingForceMedia==='figure'){
          if(clean){ c.msgs.push({role:'assistant',content:clean,core:_core?'AI':undefined,trace:traceEnd(/r[ée]ponse arr[êe]t[ée]e/i.test(clean)?'interrompu':'fait')}); c.t=Date.now(); save(); renderMsgs(); renderList(); }
          _built=!!(window.agFigure&&window.agFigure({}, text));
        } else if(pendingForceMedia==='mindmap'){
          var _mm=agTextToMindmap(clean); if(_mm){ _built=agMindmap({titre:agGuessTitle(clean)||'Carte mentale',centre:_mm.centre,branches:_mm.branches,lang:_ar?'ar':'fr'}); }
        }
        if(_built){ try{ agCaptureNote(clean,text); }catch(_){} try{ pbMaybeTitle(c,text); }catch(_){} pendingForcePage=null; pendingForceQuiz=false; pendingForceMedia=null; busy=false; var _aim=activeInput(); if(_aim) _aim.focus(); return; }
      }
      /* Si l'IA a écrit un QCM/questionnaire en texte (sans balise), on le rend cliquable */
      var conv = (!hasAct && !pendingForcePage && !pendingForceQuiz) ? agTextToSurvey(clean) : null;
      if(conv && conv.questions.length){
        var intro=(conv.intro&&conv.intro.trim())?conv.intro.trim():'Voici ton questionnaire — coche tes réponses puis clique « Envoyer ».';
        c.msgs.push({role:'assistant',content:intro}); c.t=Date.now(); save(); renderMsgs(); renderList();
        var boxc=agActiveBox(); if(boxc){ boxc.appendChild(agSurveyBuild(boxc,conv.title||'Questionnaire',conv.questions)); boxc.scrollTop=boxc.scrollHeight; }
        pendingForcePage=null; pendingForceQuiz=false; pendingForceMedia=null; busy=false; var aic=activeInput(); if(aic) aic.focus(); return;
      }
      /* v254 — FIN DE RÉPONSE EXPLICITE : terminée / arrêtée par l'élève / limite de longueur / coupure réseau / filtre / repli gratuit (jamais présentée comme complète si elle ne l'est pas) */
      var _finR=(_fin0&&_fin0.reason)||'', _finTxt={length:'la limite de longueur du fournisseur a été atteinte', coupure:'le flux du fournisseur s’est interrompu', delai:'le fournisseur n’a plus répondu (délai dépassé)', filtre:'le fournisseur a bloqué la suite (filtre de contenu)'}[_finR];
      if(clean && _finTxt){ clean+='\n\n> ⚠ **Réponse interrompue** : '+_finTxt+'. [Continuer la réponse](#brio-continuer)'; bev('ia','Réponse incomplète : '+_finTxt,'interrompu'); }
      if(clean && _finR==='repli'){ clean+='\n\n> ℹ Le serveur Brio n’a pas répondu ('+(_fin0.why||'erreur')+') : cette réponse vient de l’IA gratuite de secours.'; }
      if(clean && clean.trim()){ if(!_streamed){ try{ await typeReveal(clean); }catch(_){} }
        c.msgs.push({role:'assistant',content:clean,core:_core?'AI':undefined,fin:_finR||undefined,trace:traceEnd(/r[ée]ponse arr[êe]t[ée]e/i.test(clean)?'interrompu':_finTxt?'interrompu':'fait')}); c.t=Date.now(); save(); renderMsgs(); renderList();
        try{ agCaptureNote(clean, text); }catch(_){}
      }
      try{ pbMaybeTitle(c, text); }catch(_){}
      var madePage=false;
      if(hasAct){ pr.actions.forEach(function(a){ try{ if(window.BrioCore){ var _tk=window.BrioCore.tools.check(a,{userText:text, doc:!!_doc, docInjection:!!(_core&&_core.intent&&_core.intent.flags.docInjection), sources:!!window._pbKnow}); if(!_tk.ok){ window.__coreBlocked=(window.__coreBlocked||0)+1; try{ var _lm=c.msgs[c.msgs.length-1]; if(_lm && _lm.trace) _lm.trace.steps.push({ s:'outils', d:'Action refusée : '+_tk.why, st:'echec', t:_lm.trace.ms }); }catch(_){} try{ window.BrioCore.metrics.record({strategy:'TOOL_BLOCKED', intent:_tk.tool, blocked:1}); }catch(_){} return; } }
        if(agRun(a, clean)){ var tn=(a.outil||a.tool||'').toString().toLowerCase(); if(tn.indexOf('page')>=0||tn.indexOf('onglet')>=0) madePage=true; } }catch(_){} }); }
      if(pendingForcePage && !madePage){ try{ agCreatePage({titre:pendingForcePage}, clean); }catch(_){} }
      else if(!hasAct){ try{ if(_suivi && _suivi.length) agChipsCtx(_suivi); else agChips(); }catch(_){} }
      pendingForcePage=null; pendingForceQuiz=false; pendingForceMedia=null; busy=false; var ai1=activeInput(); if(ai1) ai1.focus(); return;
    }
    catch(e){ liveEnd(); rmTyping(typ); traceEnd('echec'); c.msgs.push({role:'assistant',content: (e&&e.message==='photo-privee') ? 'Pour protéger tes données, Brio n’envoie tes photos et tes documents qu’à son propre serveur, jamais à un service gratuit extérieur. **Connecte-toi à ton compte** (gratuit) pour que Brio puisse analyser ta photo.' : (e&&e.message==='doc-prive') ? 'Pour protéger tes données, un document joint n’est analysé que par le serveur Brio. **Connecte-toi à ton compte** (gratuit) pour que Brio puisse le lire.' : img ? 'Je n\'ai pas pu analyser l\'image (service occupé). Réessaie dans un instant, ou décris-moi l\'exercice en texte.' : brioFailMsg(e)}); try{ console.log('[Brio] échec de la demande : '+(e&&(e.brioCat||e.message))+(e&&e.stack&&!e.brioCat?' · '+String(e.stack).split('\n').slice(0,2).join(' | '):'')); }catch(_){} }
    c.t=Date.now(); save(); renderMsgs(); renderList(); busy=false; var ai=activeInput(); if(ai) ai.focus();
  }
  window.PB_ask=function(t){ return ask(t); };
  function autoGrow(el){ if(!el)return; el.style.height='auto'; el.style.height=Math.min(el.scrollHeight,150)+'px'; }
  function openPanel(){ if(full&&!full.hidden) return; panel.classList.add('on'); ensurePuter(); setTimeout(function(){ input&&input.focus(); },40); }
  function openFull(){ if(!full)return; full.hidden=false; document.body.classList.add('noscroll'); panel.classList.remove('on'); ensurePuter(); render(); setTimeout(function(){ cfInput&&cfInput.focus(); },40); }
  function closeFull(){ if(full) full.hidden=true; document.body.classList.remove('noscroll'); }
  fab.addEventListener('click',function(){ if(full&&!full.hidden){ closeFull(); return; } panel.classList.toggle('on'); if(panel.classList.contains('on')){ ensurePuter(); input&&input.focus(); } });
  var cc=document.getElementById('chatClose'); if(cc)cc.addEventListener('click',function(){ panel.classList.remove('on'); });
  var ex=document.getElementById('chatExpand'); if(ex)ex.addEventListener('click',openFull);
  /* Accueil : le compteur « espaces de travail » suit toujours le nombre de cartes */
  try{ var _ns=document.querySelector('[data-nspaces]'); if(_ns){ var _nc=document.querySelectorAll('.lp-grid .lp-card').length; if(_nc) _ns.textContent=String(_nc); } }catch(_){}
  /* Pied de page commun (liens légaux) sur les pages qui n'en ont pas — sauf Échecs et Code, laissés tels quels */
  try{ var _pid=(window.PB_PAGE&&window.PB_PAGE.id)||''; if(!document.querySelector('.lp-foot,.pb-foot') && ['echecs','code','admin','stats'].indexOf(_pid)<0 && document.querySelector('.sitenav')){
    var _f=document.createElement('footer'); _f.className='pb-foot';
    _f.innerHTML='<nav aria-label="Liens du site"><a href="index.html">Accueil</a><a href="revision.html">Cours</a><a href="classe.html">Classe</a><a href="premium.html">Premium</a><a href="apropos.html">À propos</a><a href="confidentialite.html">Confidentialité</a><a href="cgu-cgv.html">CGU / CGV</a><a href="mentions-legales.html">Mentions légales</a><a href="mailto:contact.brio.bac@gmail.com">Contact</a></nav><p>© '+new Date().getFullYear()+' Brio — préparation au Baccalauréat marocain, 1ʳᵉ année Sciences Mathématiques.</p>';
    var _t=document.getElementById('toast'); if(_t && _t.parentNode===document.body) document.body.insertBefore(_f,_t); else document.body.appendChild(_f); } }catch(_){}
  /* Tuteur IA : ouverture directe en plein écran (bouton de l'accueil, carte « Tuteur IA », lien ?tuteur=1) */
  window.PB_openTutor=function(q){ openFull(); if(q){ setTimeout(function(){ if(cfInput){ cfInput.value=q; cfInput.focus(); } },60); } };
  try{ if(/[?&]tuteur=1/.test(location.search) || location.hash==='#tuteur'){ setTimeout(function(){ window.PB_openTutor(); try{ var u=new URL(location.href); u.searchParams.delete('tuteur'); if(u.hash==='#tuteur') u.hash=''; history.replaceState(history.state,'',u.pathname+u.search+u.hash); }catch(_){} },150); } }catch(_){}
  var nw=document.getElementById('chatNew'); if(nw)nw.addEventListener('click',function(){ newConvo(true); render(); input&&input.focus(); });
  var cfn=document.getElementById('cfNew'); if(cfn)cfn.addEventListener('click',function(){ newConvo(true); render(); cfInput&&cfInput.focus(); });
  var cfr=document.getElementById('cfReduce'); if(cfr)cfr.addEventListener('click',function(){ closeFull(); openPanel(); });
  var cfc=document.getElementById('cfClose'); if(cfc)cfc.addEventListener('click',closeFull);
  if(send)send.addEventListener('click',function(){ if(busy){ stopGen(); return; } ask(input.value); });
  if(input)input.addEventListener('keydown',function(e){ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); ask(input.value); } });
  if(cfSend)cfSend.addEventListener('click',function(){ if(busy){ stopGen(); return; } ask(cfInput.value); });
  if(cfInput){ cfInput.addEventListener('keydown',function(e){ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); ask(cfInput.value); } }); cfInput.addEventListener('input',function(){ autoGrow(cfInput); }); }
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&full&&!full.hidden) closeFull(); });
  document.querySelectorAll('.preset button[data-ask]').forEach(function(b){
    b.addEventListener('click',function(){ var p=b.getAttribute('data-ask')||''; openPanel(); if(input){ input.value=p; input.focus(); try{input.setSelectionRange(p.length,p.length);}catch(_){}} });
  });
  // ---- Entraînement ciblé : « Réviser mes points faibles » (mémoire + révision espacée) ----
  window.PB_reviseWeak=function(){ try{
    var p=(window.PB_profile&&window.PB_profile.getAll())||{};
    // chapitre le plus urgent = plus faible maîtrise, puis le plus ancien (révision espacée)
    var chaps=(p.chapitres||[]).slice().sort(function(a,b){ return (a.m||0)-(b.m||0) || (a.d||0)-(b.d||0); });
    var faibles=(p.faibles||[]);
    var q;
    openPanel();
    if(chaps.length){
      var t=chaps[0]; var sj=t.s||'';
      q='Fais-moi réviser PRÉCISÉMENT un seul chapitre : « '+t.t+' »'+(sj?(' (matière : '+sj+')'):'')+' — c\'est mon point le plus faible en ce moment. '
        +'Ouvre exactement ce chapitre du cours (outil "aller", lecon = le titre exact), fais un rappel express de l\'essentiel, 3 exercices corrigés progressifs, puis un QCM interactif de 5 questions NOUVELLES sur CE chapitre uniquement. '
        +'Reste sur ce seul chapitre, puis propose-moi de passer au chapitre faible suivant.';
      try{ var pp=window.PB_profile.getAll(); if(pp.chapitres&&pp.chapitres.length){ var k=pp.chapitres.indexOf(pp.chapitres.slice().sort(function(a,b){return (a.m||0)-(b.m||0)||(a.d||0)-(b.d||0);})[0]); if(k>=0){ pp.chapitres[k].d=Date.now(); window.PB_profile.setAll(pp); } } }catch(_){} // rotation
    } else if(faibles.length){
      q='Fais-moi réviser mon point faible le plus urgent : « '+faibles.slice(-1)[0]+' ». Ouvre le chapitre exact concerné (outil "aller"), rappel express + 3 exercices corrigés + un QCM interactif de 5 nouvelles questions. Un seul point précis à la fois, puis propose le suivant.';
    } else {
      q='Tu ne connais pas encore mes points faibles. Fais-moi un mini-bilan diagnostique : un QCM interactif de 6 questions variées (Maths et Physique-Chimie, 1ère Bac SM), puis dis-moi le chapitre PRÉCIS sur lequel travailler en priorité.';
    }
    ask(q);
  }catch(e){} };
  (function injectReviseChip(){
    try{ document.querySelectorAll('.preset').forEach(function(row){
      if(row.querySelector('.pb-revise')) return;
      var b=document.createElement('button'); b.type='button'; b.className='pb-revise';
      b.textContent='🧠 Réviser mes points faibles';
      b.addEventListener('click',function(e){ e.preventDefault(); window.PB_reviseWeak(); });
      row.insertBefore(b, row.firstChild);
    }); }catch(e){}
  })();
  // ---- Sélection de texte : « Demander à l'IA » ----
  function closestSel(node,sel){ var el=(node&&node.nodeType===3)?node.parentElement:node; return (el&&el.closest)?el.closest(sel):null; }
  var selShown=false;
  function hideSel(){ if(selAsk){ selAsk.hidden=true; selShown=false; } }
  function handleSel(){ if(!selAsk) return; var s=window.getSelection(); var t=s&&s.toString().trim();
    if(!t||t.length<3||t.length>2000){ hideSel(); return; }
    var a=s.anchorNode; if(closestSel(a,'.chatpanel')||closestSel(a,'#chatFull')||closestSel(a,'.selask')||closestSel(a,'input')||closestSel(a,'textarea')||closestSel(a,'.qz-w')||closestSel(a,'.doss-modal')){ hideSel(); return; }
    var r; try{ r=s.getRangeAt(0).getBoundingClientRect(); }catch(e){ hideSel(); return; }
    if(!r||(r.width===0&&r.height===0)){ hideSel(); return; }
    selAsk.setAttribute('data-txt',t); selAsk.hidden=false; selShown=true;
    var bw=selAsk.offsetWidth||160, bh=selAsk.offsetHeight||40, vw=window.innerWidth, vh=window.innerHeight;
    var top=r.top-bh-8; if(top<6) top=Math.min(r.bottom+10, vh-bh-8);
    var left=r.left+r.width/2-bw/2; left=Math.max(8,Math.min(left,vw-bw-8));
    selAsk.style.top=top+'px'; selAsk.style.left=left+'px';
  }
  var selTimer;
  function schedSel(){ clearTimeout(selTimer); var s=window.getSelection(); if(!s||!s.toString().trim()){ hideSel(); return; } selTimer=setTimeout(handleSel,300); }
  document.addEventListener('mouseup',function(){ setTimeout(handleSel,10); });
  document.addEventListener('selectionchange',schedSel);
  window.addEventListener('scroll',function(){ if(selShown) handleSel(); },true);
  window.addEventListener('resize',function(){ if(selShown) handleSel(); });
  if(selAsk){
    function doAsk(e){ if(e){ e.preventDefault(); e.stopPropagation(); } var t=selAsk.getAttribute('data-txt')||''; selAsk.removeAttribute('data-txt'); hideSel(); try{ var s=window.getSelection(); if(s) s.removeAllRanges(); }catch(_){}
      if(!t) return; openPanel();
      // on pose la question DANS LA LANGUE du passage sélectionné (ex. un verset arabe → question en arabe → réponse en arabe)
      var _sp = detectLang(t)==='ar'
        ? ('اشرَحْ لي هذا المقطعَ الذي اخترتُه من الصفحة، وبسِّطْه لي حتى أفهمَه جيّداً، بالعربية:\n\n« '+t+' »')
        : ('Explique-moi ce passage sélectionné sur la page, et aide-moi à le comprendre :\n\n« '+t+' »');
      ask(_sp); }
    selAsk.addEventListener('mousedown',function(e){ e.preventDefault(); });
    selAsk.addEventListener('touchstart',function(e){ e.preventDefault(); e.stopPropagation(); },{passive:false});
    selAsk.addEventListener('touchend',doAsk,{passive:false});
    selAsk.addEventListener('click',doAsk);
  }
  // ---- Photo (analyse d'image) + dictée vocale ----
  var pendingImgs=[];
  var MAX_IMGS=6;
  function renderPending(){ [document.getElementById('cpImgPrev'),document.getElementById('cfImgPrev')].forEach(function(box){ if(!box)return; box.innerHTML='';
    pendingImgs.forEach(function(d,idx){ var w=document.createElement('div'); w.className='img-prev'; var im=document.createElement('img'); im.src=d;
      var x=document.createElement('button'); x.className='img-x'; x.innerHTML='&times;'; x.title='Retirer'; x.addEventListener('click',function(){ pendingImgs.splice(idx,1); renderPending(); }); w.appendChild(im); w.appendChild(x);
      box.appendChild(w); });
    if(pendingImgs.length>=1){ var c=document.createElement('button'); c.className='img-add'; c.type='button'; c.title='Ajouter une photo'; c.innerHTML='&#43;'; c.addEventListener('click',function(){ if(fileInput) fileInput.click(); }); box.appendChild(c); }
  }); }
  function addPending(d){ if(!d) return; if(pendingImgs.length>=MAX_IMGS){ try{ toast('Maximum '+MAX_IMGS+' photos par message.'); }catch(_){} return; } pendingImgs.push(d); renderPending(); }
  function setPending(d){ if(d===null||d===undefined){ pendingImgs=[]; renderPending(); return; } addPending(d); }
  window.PB_addPendingImg=function(d){ addPending(d); };
  function resizeImg(file){ return new Promise(function(res,rej){ var img=new Image(); var url=URL.createObjectURL(file);
    img.onload=function(){ var mx=1024,w=img.width,h=img.height,sc=Math.min(1,mx/Math.max(w,h)); var cw=Math.max(1,Math.round(w*sc)),ch=Math.max(1,Math.round(h*sc));
      var cv=document.createElement('canvas'); cv.width=cw; cv.height=ch; cv.getContext('2d').drawImage(img,0,0,cw,ch); URL.revokeObjectURL(url);
      try{ res(cv.toDataURL('image/jpeg',0.82)); }catch(e){ rej(e); } };
    img.onerror=function(){ URL.revokeObjectURL(url); rej('img'); }; img.src=url; }); }
  /* photo pour Brio : si c'est une feuille (exercice, copie), le scanner la redresse et la rend nette (2048 px) */
  function takeFile(f){ if(f && f.type.indexOf('image')!==0){ if(window.PB_takeDoc){ window.PB_takeDoc(f).then(function(){ openPanel(); }); } return; } if(!f) return; var pr=window.BrioScan ? window.BrioScan.forChat(f).then(function(d){ return d || resizeImg(f); }) : resizeImg(f); pr.then(function(d){ addPending(d); openPanel(); }).catch(function(){ resizeImg(f).then(function(d){ addPending(d); openPanel(); }).catch(function(){}); }); }
  var fileInput=document.getElementById('chatFile');
  if(fileInput){ try{ fileInput.multiple=true; fileInput.accept='image/*,.pdf,.txt,.md,.csv,.docx,.json,.html,.htm,.py,.js,.java,.c,.cpp,.tex'; }catch(_){} fileInput.addEventListener('change',function(){ var fs=fileInput.files; if(fs){ for(var i=0;i<fs.length;i++) takeFile(fs[i]); } fileInput.value=''; }); }
  document.querySelectorAll('.attach-btn').forEach(function(b){ b.addEventListener('click',function(){ if(fileInput) fileInput.click(); }); });
  document.addEventListener('paste',function(e){ var open=panel.classList.contains('on')||(full&&!full.hidden); if(!open) return; var it=e.clipboardData&&e.clipboardData.items; if(!it)return; for(var i=0;i<it.length;i++){ if(it[i].type&&it[i].type.indexOf('image')===0){ var f=it[i].getAsFile(); if(f){ takeFile(f); e.preventDefault(); } } } });
  [panel,full].forEach(function(z){ if(!z)return; z.addEventListener('dragover',function(e){ e.preventDefault(); z.classList.add('drag'); }); z.addEventListener('dragleave',function(){ z.classList.remove('drag'); }); z.addEventListener('drop',function(e){ e.preventDefault(); z.classList.remove('drag'); var fs=e.dataTransfer&&e.dataTransfer.files; if(fs){ for(var i=0;i<fs.length;i++) takeFile(fs[i]); } }); });
  /* ===== Recherche web / analyse de lien (via le serveur du site : /api/fetch, /api/search) ===== */
  var _webCtx='', webOn=false;
  function fmtWebOn(){ document.querySelectorAll('.web-btn').forEach(function(b){ b.classList.toggle('on',webOn); b.title=webOn?'Recherche web : activée':'Recherche web (Google) — activer'; }); }
  function injectWebBtn(){
    ['chatMic','cfMic'].forEach(function(id){ var mic=document.getElementById(id); if(!mic||mic._webAdded) return; mic._webAdded=1;
      var b=document.createElement('button'); b.type='button'; b.className='io-btn web-btn'; b.innerHTML='&#127760;'; b.title='Recherche web (Google) — activer';
      b.addEventListener('click',function(){ webOn=!webOn; fmtWebOn(); try{ toast(webOn?'Recherche web activée 🌐 — je consulte le web pour te répondre.':'Recherche web désactivée.'); }catch(_){} });
      mic.parentNode.insertBefore(b, mic.nextSibling); });
    fmtWebOn();
  }
  try{ injectWebBtn(); }catch(_){}
  function pbWebClean(html){ html=String(html||'');
    html=html.replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<style[\s\S]*?<\/style>/gi,' ')
             .replace(/<\/(p|div|li|h[1-6]|br|tr)>/gi,'\n').replace(/<[^>]+>/g,' ')
             .replace(/&nbsp;/gi,' ').replace(/&amp;/gi,'&').replace(/&lt;/gi,'<').replace(/&gt;/gi,'>').replace(/&#39;|&apos;/gi,"'").replace(/&quot;/gi,'"')
             .replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim();
    return html; }
  async function fetchWebContext(text){
    var t=String(text||''); var parts=[];
    var urls=(t.match(/https?:\/\/[^\s<>()"']+/gi)||[]).slice(0,2);
    for(var i=0;i<urls.length;i++){
      try{ var r=await fetch('/api/fetch?url='+encodeURIComponent(urls[i]));
        if(r.ok){ var j=await r.json(); var body=j&&(j.text||j.content)||''; if(!body && j&&j.html){ body=pbWebClean(j.html); }
          if(body){ parts.push('PAGE : '+(j.title||urls[i])+'\nURL : '+urls[i]+'\nCONTENU :\n'+String(body).slice(0,4500)); } }
      }catch(e){}
    }
    if(webOn){
      var q=t.replace(/https?:\/\/\S+/g,'').replace(/\s+/g,' ').trim().slice(0,220);
      if(q){ try{ var s=await fetch('/api/search?q='+encodeURIComponent(q));
        if(s.ok){ var sj=await s.json(); var rs=sj&&sj.results||[];
          if(rs.length){ parts.push('RÉSULTATS DE RECHERCHE WEB pour « '+q+' » :\n'+rs.slice(0,5).map(function(x,k){return (k+1)+'. '+(x.title||'')+' — '+(x.url||'')+(x.snippet?'\n   '+x.snippet:'');}).join('\n'));
            // Enrichit avec le contenu du 1er résultat pertinent
            if(rs[0]&&rs[0].url){ try{ var r2=await fetch('/api/fetch?url='+encodeURIComponent(rs[0].url)); if(r2.ok){ var j2=await r2.json(); var b2=j2&&(j2.text||j2.content)||''; if(b2) parts.push('EXTRAIT DU 1er RÉSULTAT ('+(j2.title||rs[0].url)+') :\n'+String(b2).slice(0,3000)); } }catch(_){} }
          } }
      }catch(e){} }
    }
    if(!parts.length) return '';
    return 'CONTEXTE WEB (récupéré en direct par le site pour cette question — appuie-toi dessus, cite la source par son URL, et préviens l\'élève si une information paraît incertaine ou peu fiable) :\n\n'+parts.join('\n\n———\n\n');
  }
  /* Detecte l'intention "corriger/noter une copie" (déclenche le barème /20). */
  function agWantsGrading(t){ return /corrig|corrige|not[eé]|note\s*\/?\s*20|sur\s*20|bar[eè]me|\bcopie\b|mon\s+devoir|mon\s+travail|mon\s+exercice.*fait|ce\s+que\s+j.?ai\s+fait/i.test(String(t||'')); }
  // Accepte soit une seule photo (chaîne), soit PLUSIEURS photos (tableau) — copie sur plusieurs pages.
  async function callVision(text,imgs){
    if(!Array.isArray(imgs)) imgs=[imgs];
    imgs=imgs.filter(Boolean);
    // améliore chaque photo (contraste) en parallèle
    try{ imgs=await Promise.all(imgs.map(function(u){ return agEnhanceImage(u).catch(function(){ return u; }); })); }catch(e){}
    var multi=imgs.length>1;
    var grade=agWantsGrading(text), vid=(pendingForceMedia==='video');
    var meth;
    if(vid){ grade=false;
      meth=' TU PRÉPARES UNE VIDÉO DE CORRECTION ANIMÉE de l\'exercice photographié (narration lue par une voix). N\'écris NI JSON NI balise. Format EXACT, une section par diapo :\n## TYPE | Titre court\n- point bref\nVOIX: phrases dites par la voix (claires, SANS $ ni LaTeX ni symbole : calculs en toutes lettres)\n'
        +'Lignes optionnelles dans une section : « Formule: $…$ » (une formule clé en LaTeX), « Étape: $calcul en LaTeX$ — justification courte » (2 à 5 étapes), « Graphe: f(x)=… ; [a;b] », « Visuel: type ; clé=valeur » (frise ; 1832 = naissance ; 1862 = publication — pour une œuvre/un auteur, carte ; centre = héros ; Personnage = relation — pour les personnages d’une œuvre, cercle, tangente, suite, vecteurs, chute, projectile, plan incliné, pendule, ressort, rotation, circuit, champ, laplace, lentille, dosage — avec les VALEURS de l\'exercice). '
        +'Trame : ## EXEMPLE | L\'énoncé (reformule fidèlement l\'exercice lu sur la photo : données et questions) ; ## MÉTHODE | La méthode (la propriété ou la loi à utiliser, D\'OÙ ELLE VIENT en une ou deux phrases, et pourquoi elle s\'applique ici) ; puis pour CHAQUE question une section ## CORRECTION | Question n avec ses lignes Étape: et une VOIX qui explique chaque étape dans l\'ordre ; ajoute un Visuel quand une animation aide à comprendre (physique : toujours) ; ## CONCLUSION | À retenir (le résultat final et le piège à éviter). '
        +'Si la photo contient la copie (réponses écrites) de l\'élève : signale gentiment ses erreurs dans la VOIX, et ajoute juste après l\'énoncé une section « ## COPIE | Ta copie corrigée » avec 2 à 6 lignes « Annotation: x=35 ; y=42 ; ✗ ; note courte ; -1 pt » (x et y = position APPROXIMATIVE, en % de la largeur et de la hauteur de la PREMIÈRE photo, de l\'endroit à entourer ; ✓ au lieu de ✗ pour un passage juste), une ligne « Note: 12/20 » si tu peux noter, et une VOIX dont chaque phrase commente une annotation, dans le même ordre. N\'écris AUCUN texte avant la première section.'+(multi?(' Il y a '+imgs.length+' photos : traite-les toutes.'):'');
    } else if(grade){
      meth=' TU CORRIGES ET NOTES UNE COPIE D\'ÉLÈVE.'
        +(multi?(' Les '+imgs.length+' photos forment UNE SEULE copie (pages/exercices dans l\'ordre) : lis-les toutes AVANT de noter, comme un professeur.'):'')
        +' Procède ainsi et présente ta réponse avec ces titres (en gras) : '
        +'**1. Ce que je lis** — reformule brièvement le/les exercice(s) et ce que l\'élève a écrit (transcris fidèlement, chiffre par chiffre, même si c\'est manuscrit, flou ou en arabe). '
        +'**2. Correction détaillée** — reprends CHAQUE exercice/question : dis si c\'est juste ou faux, explique l\'erreur exacte (calcul, méthode, raisonnement, unité, rédaction) et donne la solution correcte, formules en LaTeX $ … $. '
        +'**3. Barème et note** — un tableau Markdown | Exercice/Question | Points obtenus | Points sur | Commentaire | ; additionne, puis donne la NOTE FINALE clairement, encadrée : $\\boxed{XX/20}$ (ramène toujours sur 20). '
        +'**4. Conseils** — 2 ou 3 conseils concrets et bienveillants pour progresser. '
        +'Sois juste, précis et encourageant, comme un vrai correcteur du Bac marocain.';
    } else {
      meth=' Procède ainsi : 1) lis attentivement l\'énoncé sur la photo et reformule ce qui est demandé ; 2) identifie les données et la méthode ; 3) résous étape par étape en justifiant chaque calcul (formules en LaTeX $ … $) ; 4) vérifie ton résultat final (recalcule, teste un cas simple) ; 5) donne la réponse finale encadrée. Si c\'est un cours ou un schéma, explique-le clairement.'
        +(multi?(' Il y a '+imgs.length+' photos : traite-les toutes, dans l\'ordre.'):'');
    }
    var q=(text?text+'.':(grade?'Corrige et note ma copie.':(multi?'Résous les exercices photographiés.':'Résous cet exercice photographié.')))+meth+' /no_think';
    // construit le contenu vision : le texte, puis TOUTES les images
    function content(){ var arr=[{type:'text',text:q}]; imgs.forEach(function(u){ arr.push({type:'image_url',image_url:{url:u}}); }); return arr; }
    var draft='';
    var _isPrem=false; try{ _isPrem=!!(window.PB_isPremium && window.PB_isPremium()); }catch(_){}
    try{ window.PB_LAST_AI=_isPrem?'premium':'free'; if(window.PB_paintAiBadge) window.PB_paintAiBadge(); }catch(_){}
    // Premium : IA vision puissante via /api/chat (envoie toutes les images)
    var _vlock=langLockMsg(detectLang(text));
    var _logged=false; try{ _logged=!!(await pbIdToken()); }catch(_){}   /* v248 : une photo (copie, document) ne part QUE vers le serveur Brio, pour tout compte connecté (quota du compte) */
    try{ if(_isPrem || _logged){
      var pmsgs=[{role:'system',content:sysText()},{role:'system',content:_vlock},{role:'user',content:content()}];
      var pr=await callPremiumAI(pmsgs, grade?{temperature:0.2,maxTokens:3500}:{temperature:0.4,maxTokens:3000}); if(pr){ draft=pr; try{ window.PB_LAST_AI='premium'; }catch(_){} }
    } }catch(e){}
    if(!draft){ try{ window.PB_LAST_AI='free'; if(window.PB_paintAiBadge) window.PB_paintAiBadge(); }catch(_){} }
    /* v248 : plus AUCUNE photo vers Puter / Pollinations (conditions de traitement non validées pour des copies d'élèves mineurs) */
    if(!draft) throw new Error(_logged ? 'vision indisponible' : 'photo-privee');
    // Pour une CORRECTION notée (ou plusieurs photos), on NE ré-écrit PAS le brouillon :
    // le raffinage texte-seul perdrait le barème/la note ou n'a pas vu les autres images.
    var refined=draft;
    if(!grade && !multi && !vid){ try{ refined=await agRefineVision(draft); }catch(_){ refined=draft; } }
    try{ refined=agVerifyArithmetic(refined); }catch(_){} try{ refined=agMathNormalize(refined); }catch(_){}
    return refined; }
  async function genImage(prompt){ prompt=(prompt||'').trim(); if(!prompt||busy) return; busy=true;
    if(input) input.value=''; if(cfInput){ cfInput.value=''; autoGrow(cfInput); }
    var c=cur(); c.msgs.push({role:'user',content:'🎨 '+prompt}); if(!c.title||c.title==='Nouvelle conversation') c.title=prompt.slice(0,42); c.t=Date.now(); save(); renderMsgs(); renderList();
    var typ=addTyping('🎨 '+prompt, false);
    var url='https://image.pollinations.ai/prompt/'+encodeURIComponent(prompt)+'?width=768&height=768&nologo=true&seed='+Math.floor(Math.random()*1e6);
    var okimg=await new Promise(function(res){ var im=new Image(); var done=false; im.onload=function(){ if(!done){done=true;res(true);} }; im.onerror=function(){ if(!done){done=true;res(false);} }; im.src=url; setTimeout(function(){ if(!done){done=true;res(!!(im.complete&&im.naturalWidth>0));} },22000); });
    rmTyping(typ);
    if(okimg) c.msgs.push({role:'assistant',content:'Voici l\'image générée pour : « '+prompt+' ».',img:url,gen:1});
    else c.msgs.push({role:'assistant',content:'La génération d\'image n\'a pas abouti (service occupé). Réessaie dans un instant.'});
    c.t=Date.now(); save(); renderMsgs(); renderList(); busy=false;
  }
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition, rec=null;
  if(!SR){ document.querySelectorAll('.mic-btn').forEach(function(b){ b.style.display='none'; }); }
  document.querySelectorAll('.mic-btn').forEach(function(b){ b.addEventListener('click',function(){ if(!SR) return; var ti=activeInput(); if(rec){ rec.stop(); return; }
    rec=new SR(); try{ rec.lang=getVoiceLang(); }catch(_){ rec.lang='fr-FR'; } rec.interimResults=true; rec.continuous=false; var base=ti.value; b.classList.add('rec');
    rec.onresult=function(e){ var t=''; for(var i=0;i<e.results.length;i++) t+=e.results[i][0].transcript; ti.value=(base?base+' ':'')+t; if(ti===cfInput) autoGrow(cfInput); };
    rec.onerror=function(){}; rec.onend=function(){ b.classList.remove('rec'); rec=null; if(ti) ti.focus(); };
    try{ rec.start(); }catch(e){ b.classList.remove('rec'); rec=null; } }); });
  /* ===== Mode vocal : conversation mains-libres façon Gemini (FR / arabe / darija) ===== */
  var VOICE_ON=false, vrec=null;
  var VLANGS=[{c:'fr-FR',n:'FR'},{c:'ar-SA',n:'العربية'}];
  function getVoiceLang(){ try{ var v=localStorage.getItem('pb_voice_lang'); if(v==='ar-MA') v='ar-SA'; return (v&&/^(fr-FR|ar-SA)$/.test(v))?v:'fr-FR'; }catch(e){ return 'fr-FR'; } }
  function setVoiceLang(l){ try{ localStorage.setItem('pb_voice_lang',l); }catch(e){} }
  function voiceLangName(){ var c=getVoiceLang(); for(var i=0;i<VLANGS.length;i++){ if(VLANGS[i].c===c) return VLANGS[i].n; } return 'FR'; }
  /* URL de la VOIX DE BRIO : contexte (cours / chat / motivation…) + préférences de voix (brio-voice.js) */
  function brioTtsUrl(text,lang,ctx){ lang=(lang&&/^ar/i.test(lang))?'ar':'fr';
    try{ if(window.BrioVoice&&window.BrioVoice.url) return window.BrioVoice.url(text,lang,ctx); }catch(_){}
    return '/api/tts?lang='+lang+(ctx?'&ctx='+ctx:'')+'&text='+encodeURIComponent(text); }
  try{ window.brioTtsUrl=brioTtsUrl; }catch(_){}
  /* plusieurs morceaux audio -> un seul fichier (MP3 concaténés, ou WAV fusionnés proprement) */
  function brioJoinAudio(parts){ if(!parts.length) return null; var p0=parts[0];
    var isWav=p0.length>44&&p0[0]===82&&p0[1]===73&&p0[2]===70&&p0[3]===70;
    if(!isWav) return new Blob(parts,{type:'audio/mpeg'});
    function dataOf(u){ var dv=new DataView(u.buffer,u.byteOffset,u.byteLength), o=12;
      while(o+8<=u.length){ var id=String.fromCharCode(u[o],u[o+1],u[o+2],u[o+3]), sz=dv.getUint32(o+4,true); if(id==='data') return u.subarray(o+8,Math.min(u.length,o+8+sz)); o+=8+sz+(sz&1); }
      return u.subarray(44); }
    var hdr=p0.slice(0,44), datas=parts.map(dataOf), n=0; datas.forEach(function(d){ n+=d.length; });
    var dv=new DataView(hdr.buffer); dv.setUint32(4,36+n,true); dv.setUint32(40,n,true);
    return new Blob([hdr].concat(datas),{type:'audio/wav'}); }
  function cycleVoiceLang(){ var c=getVoiceLang(), i=0; for(var k=0;k<VLANGS.length;k++){ if(VLANGS[k].c===c){ i=k; break; } } var nx=VLANGS[(i+1)%VLANGS.length]; setVoiceLang(nx.c); return nx; }
  /* ================= MOTEUR VOCAL BRIO (voix MP3 serveur + repli, FR/AR) =================
     Lit un texte en le nettoyant, le découpant en phrases et en jouant chaque morceau en
     MP3 depuis /api/tts via UNE SEULE balise Audio (déverrouillée au 1er clic) -> fiable
     sur iPhone / Android / PC. Repli automatique sur la voix du navigateur si le serveur
     est injoignable. Barre lecteur élégante : légende de la phrase lue, pause/reprise, stop. */
  function voiceCleanTTS(t){ t=String(t||'');
    /* formules : lues en français (« un demi fois m v au carré ») au lieu d'être supprimées */
    try{ if(window.BrioSpeak) t=t.replace(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g,function(m,a,b){ return ' '+window.BrioSpeak.say('$'+(a||b)+'$', /[\u0600-\u06FF]/.test(t)?'ar':'fr')+' '; }); }catch(_){}
    t=t.replace(/```[\s\S]*?```/g,'. ');
    t=t.replace(/\$\$[\s\S]*?\$\$/g,'. ').replace(/\$[^$\n]*\$/g,' ');
    t=t.replace(/<br\s*\/?>/gi,'\n').replace(/<\/(p|div|li|h[1-6]|tr|details)>/gi,'\n').replace(/<[^>]+>/g,' ');
    t=t.replace(/\[([^\]]+)\]\((?:https?:)?\/\/[^)]+\)/g,'$1').replace(/https?:\/\/\S+/g,' ');
    t=t.replace(/&nbsp;/g,' ').replace(/&amp;/g,' et ').replace(/&#x27;|&#39;|&rsquo;|&lsquo;/g,'’')
       .replace(/&quot;|&laquo;|&raquo;/g,' ').replace(/&hellip;/g,'…').replace(/&lt;/g,' ').replace(/&gt;/g,' ')
       .replace(/&[a-z]+;/gi,' ').replace(/&#\d+;/g,' ');
    t=t.replace(/\\[a-zA-Z]+/g,' ').replace(/[{}\\^_~#>*`|•▸▾▶■◀⏸🔊👆🤖✓✔✅➜→←↦©]/g,' ');
    t=t.replace(/\bp\.\s?ex\.(?=\s)/g,'par exemple').replace(/\bex\s*\.\s*:/gi,'exemple :')
       .replace(/\betc\./gi,'et cetera').replace(/\bcf\.?/gi,'voir').replace(/\bn°\s*/g,'numéro ')
       .replace(/\b1ʳᵉ\b|\b1ère\b|\b1re\b/g,'première').replace(/\b1er\b/g,'premier')
       .replace(/\b2ᵉ\b|\b2e\b|\b2ème\b/g,'deuxième').replace(/\b3ᵉ\b|\b3e\b|\b3ème\b/g,'troisième');
    t=t.replace(/[ \t ]+/g,' ').replace(/ *\n+ */g,'\n').replace(/\n{2,}/g,'\n').trim();
    return t; }
  function brioSplit(t,max){ max=max||280; t=String(t||'');
    t=t.replace(/([\.\!\?…؟])(\s)/g,'$1\u0001$2').replace(/([،؛;:])(\s)/g,'$1\u0001$2');
    var raw=t.split(/[\u0001\n]+/), out=[], cur='';
    for(var k=0;k<raw.length;k++){ var s=(raw[k]||'').trim(); if(!s) continue;
      while(s.length>max){ var cut=s.lastIndexOf(' ',max); if(cut<=0)cut=max; var pc=s.slice(0,cut).trim(); if(pc)out.push(pc); s=s.slice(cut).trim(); }
      if(!s) continue;
      if((cur?cur.length+1+s.length:s.length)<=max){ cur=(cur?cur+' ':'')+s; }
      else { if(cur)out.push(cur); cur=s; } }
    if(cur)out.push(cur); return out; }
  // UNE seule balise Audio persistante (déverrouillée au 1er geste) => lecture séquentielle fiable sur mobile
  var _brioEl=null; function brioAudio(){ if(!_brioEl){ try{ _brioEl=new Audio(); _brioEl.preload='auto'; }catch(_){ _brioEl=null; } } return _brioEl; }
  var _seq={chunks:[],i:0,on:false,paused:false,lang:'fr',ctx:'chat',gen:0,onChunk:null,onDone:null};
  function brioSeqStop(){ if(_seq.ext){ _seq.ext=false; try{ window.BrioVoice.stop(); }catch(_){} } _seq.on=false; _seq.paused=false; _seq.gen++; try{ var a=brioAudio(); if(a){ a.pause(); } }catch(_){} try{ window.speechSynthesis && window.speechSynthesis.cancel(); }catch(_){} }
  function brioSeqStart(text,lang,onChunk,onDone,ctx){ brioSeqStop();
    /* 1er morceau court (démarrage rapide), puis des phrases plus longues : intonation plus naturelle, moins de requêtes */
    var ck=brioSplit(voiceCleanTTS(text),320); if(ck.length&&ck[0].length>170){ var f=brioSplit(ck[0],170); ck=f.concat(ck.slice(1)); }
    /* LA VOIX DE BRIO : mise en scène + voix neuronale locale (brio-voice.js) ; l'ancien lecteur reste en repli */
    if(window.BrioVoice && window.BrioVoice.speak && ck.length){ var g0=++_seq.gen, lg=(lang&&/^ar/i.test(lang))?'ar':'fr';
      _seq.on=true; _seq.paused=false; _seq.ext=true; _seq.lang=lg; _seq.chunks=[]; _seq.onChunk=onChunk||null; _seq.onDone=onDone||null;
      var started=window.BrioVoice.speak(voiceCleanTTS(text), lg, ctx||'chat', {
        onChunk:function(t,i){ if(g0!==_seq.gen) return; if(onChunk) try{ onChunk(t,i); }catch(_){} },
        onDone:function(){ if(g0!==_seq.gen) return; _seq.ext=false; _seq.on=false; if(onDone) try{ onDone(); }catch(_){} },
        onFail:function(){ if(g0!==_seq.gen) return; _seq.ext=false; _seq.on=false; brioSeqLegacy(ck,lg,ctx,onChunk,onDone); } });
      if(started) return true; _seq.ext=false; }
    return brioSeqLegacy(ck,lang,ctx,onChunk,onDone); }
  function brioSeqLegacy(ck,lang,ctx,onChunk,onDone){
    _seq.chunks=ck; _seq.ctx=ctx||'chat'; _seq.i=0; _seq.on=true; _seq.paused=false;
    _seq.lang=(lang&&/^ar/i.test(lang))?'ar':'fr'; _seq.onChunk=onChunk||null; _seq.onDone=onDone||null; _seq.gen++;
    if(!_seq.chunks.length){ _seq.on=false; if(onDone)try{onDone();}catch(_){} return false; }
    brioSeqNext(); return true; }
  function brioSeqNext(){ if(!_seq.on) return;
    if(_seq.i>=_seq.chunks.length){ _seq.on=false; if(_seq.onChunk)try{_seq.onChunk(null,-1);}catch(_){} if(_seq.onDone)try{_seq.onDone();}catch(_){} return; }
    var myGen=_seq.gen, text=_seq.chunks[_seq.i];
    if(_seq.onChunk)try{_seq.onChunk(text,_seq.i);}catch(_){}
    var adv=false;
    function go(){ if(adv||myGen!==_seq.gen)return; adv=true; _seq.i++; brioSeqNext(); }
    function fb(){ if(adv||myGen!==_seq.gen)return; adv=true; brioSeqBrowser(text,function(){ if(myGen!==_seq.gen)return; _seq.i++; brioSeqNext(); }); }
    var a=brioAudio(); if(!a){ fb(); return; }
    try{ a.onended=go; a.onerror=fb;
      a.src=brioTtsUrl(text,_seq.lang,_seq.ctx);
      var p=a.play(); if(p&&p.catch)p.catch(fb);
      // préchargement du morceau suivant (réchauffe le cache -> lecture quasi sans coupure)
      try{ if(_seq.i+1<_seq.chunks.length){ var nx=_seq.chunks[_seq.i+1]; fetch(brioTtsUrl(nx,_seq.lang,_seq.ctx)).catch(function(){}); } }catch(_){}
    }catch(e){ fb(); } }
  function brioSeqBrowser(text,done){ var fin=false; function f(){ if(fin)return; fin=true; try{done();}catch(_){} }
    try{ var syn=window.speechSynthesis; if(!syn){ f(); return; }
      var u=new SpeechSynthesisUtterance(text); u.lang=(_seq.lang==='ar'?'ar-SA':'fr-FR'); u.rate=.98; u.pitch=1;
      try{ var v=voicePick(u.lang); if(v){ u.voice=v; u.lang=v.lang; } }catch(_){}
      u.onend=f; u.onerror=f; try{syn.cancel();}catch(_){} syn.speak(u);
      setTimeout(function(){ if(!fin && !syn.speaking && !syn.pending) f(); },1600);
    }catch(e){ f(); } }
  function brioSeqToggle(){ if(!_seq.on)return false; var a=brioAudio();
    if(_seq.ext){ _seq.paused=!_seq.paused; try{ if(_seq.paused) window.BrioVoice.pause(); else window.BrioVoice.resume(); }catch(_){} return _seq.paused; }
    if(_seq.paused){ _seq.paused=false; try{a&&a.play();}catch(_){} try{window.speechSynthesis.resume();}catch(_){} }
    else { _seq.paused=true; try{a&&a.pause();}catch(_){} try{window.speechSynthesis.pause();}catch(_){} }
    return _seq.paused; }
  var _brBtn=null;
  function brioSetBtn(btn,reading){ if(!btn||!btn.getAttribute)return; var lbl=btn.getAttribute('data-label'); if(lbl==null)return; try{ btn.textContent=reading?'⏸ Arrêter la lecture':lbl; }catch(_){} }
  function brioReadCss(){ if(document.getElementById('brioReadCss'))return; var s=document.createElement('style'); s.id='brioReadCss';
    s.textContent='#brioRead{position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:100003;display:none;align-items:center;gap:11px;width:min(94vw,620px);box-sizing:border-box;background:linear-gradient(135deg,#4b3fa7,#7c5cff);color:#fff;padding:11px 15px;border-radius:18px;box-shadow:0 14px 44px rgba(60,50,150,.45);font:600 14px system-ui,-apple-system,sans-serif}'
     +'#brioRead .br-eq{display:flex;align-items:flex-end;gap:2px;height:18px;flex:0 0 auto}'
     +'#brioRead .br-eq i{width:3px;height:6px;background:#ffe08a;border-radius:2px;animation:brEq .9s infinite ease-in-out}'
     +'#brioRead .br-eq i:nth-child(2){animation-delay:.15s}#brioRead .br-eq i:nth-child(3){animation-delay:.3s}#brioRead .br-eq i:nth-child(4){animation-delay:.45s}'
     +'@keyframes brEq{0%,100%{height:5px;opacity:.6}50%{height:17px;opacity:1}}'
     +'#brioRead.paused .br-eq i{animation-play-state:paused;height:6px}'
     +'#brioRead .br-cap{flex:1 1 auto;min-width:0;max-height:3.1em;overflow:hidden;font-weight:500;line-height:1.3;opacity:.96;word-break:break-word}'
     +'#brioRead button{flex:0 0 auto;border:0;background:rgba(255,255,255,.2);color:#fff;border-radius:11px;padding:7px 11px;cursor:pointer;font-weight:700;font-size:14px;line-height:1}'
     +'#brioRead button:hover{background:rgba(255,255,255,.34)}';
    document.head.appendChild(s); }
  function brioReadBar(){ brioReadCss(); var el=document.getElementById('brioRead');
    if(!el){ el=document.createElement('div'); el.id='brioRead';
      el.innerHTML='<span class="br-eq"><i></i><i></i><i></i><i></i></span><span class="br-cap"></span><button class="br-pp" type="button" title="Pause / Reprendre">⏸</button><button class="br-x" type="button" title="Arrêter la lecture">■</button>';
      el.querySelector('.br-pp').addEventListener('click',function(){ var pz=brioSeqToggle(); this.textContent=pz?'▶':'⏸'; el.classList.toggle('paused',!!pz); });
      el.querySelector('.br-x').addEventListener('click',brioReadEnd);
      document.body.appendChild(el); }
    return el; }
  function brioReadEnd(){ brioSeqStop(); var el=document.getElementById('brioRead'); if(el){ el.style.display='none'; el.classList.remove('paused'); var pp=el.querySelector('.br-pp'); if(pp)pp.textContent='⏸'; }
    brioSetBtn(_brBtn,false); _brBtn=null; }
  function brioRead(text,lang,btn,opts){
    opts=opts||{};
    if(_seq.on && _brBtn===btn){ brioReadEnd(); return; }   // reclic sur le même bouton -> stop
    if(_seq.on){ brioReadEnd(); }
    var c=voiceCleanTTS(text); if(!c){ if(!opts.hideBar){ try{toast("Rien à lire ici.");}catch(_){} } return; }
    var el=brioReadBar();
    if(opts.hideBar){ el.style.display='none'; }           // lecture sans l'encart (le texte est déjà à l'écran)
    else { el.style.display='flex'; el.classList.remove('paused'); }
    var pp=el.querySelector('.br-pp'); if(pp)pp.textContent='⏸';
    var cap=el.querySelector('.br-cap'); var ar=(lang&&/^ar/i.test(lang));
    if(cap && !opts.hideBar){ cap.dir=ar?'rtl':'ltr'; cap.textContent=ar?'…جارٍ التحضير':'…préparation'; }
    _brBtn=btn||null; if(!opts.hideBar) brioSetBtn(_brBtn,true);
    brioSeqStart(c,lang,function(chunk){ if(chunk===null)return; if(cap && !opts.hideBar){ cap.textContent=chunk; cap.dir=(_seq.lang==='ar')?'rtl':'ltr'; } }, function(){ brioReadEnd(); }, opts.ctx||'chat');
  }
  try{ window.brioRead=brioRead; }catch(_){}
  /* texte d'une leçon tel qu'on le DIT : formules KaTeX remises en $…$ (lues en français), une
     respiration entre chaque bloc (sinon « L'intuitionImagine… »), cellules de tableau séparées */
  function brioLessonText(el){ var c=el.cloneNode(true);
    c.querySelectorAll('.katex').forEach(function(k){ var an=k.querySelector('annotation'), src=an?an.textContent:null;
      k.replaceWith(document.createTextNode(src?(' $'+src+'$ '):(' '+((k.querySelector('.katex-html')||k).textContent)+' '))); });
    c.querySelectorAll('.lz-actions,.fiche-src,details,script,style,button,.katex-mathml,svg,canvas,.no-read').forEach(function(x){ x.remove(); });
    c.querySelectorAll('td,th').forEach(function(x){ x.appendChild(document.createTextNode(' ; ')); });
    c.querySelectorAll('p,div,li,h1,h2,h3,h4,h5,h6,tr,section,small,dt,dd,blockquote,pre,figcaption,summary,ul,ol,table,.kori-lab').forEach(function(x){ x.appendChild(document.createTextNode('\n')); });
    c.querySelectorAll('br').forEach(function(x){ x.replaceWith(document.createTextNode('\n')); });
    return (c.textContent||'').replace(/[ \t]*\n[\s\n]*/g,'\n'); }
  try{ window.__brioLessonText=brioLessonText; }catch(_){}
  try{ window.brioStop=brioReadEnd; }catch(_){}

  /* ================= BRIO MÉDIA : export MP3 + génération de VIDÉO de cours =================
     - MP3  : synthèse de la voix neurale (/api/tts) concaténée en un fichier .mp3 téléchargeable.
     - VIDÉO: diapositives dessinées sur un <canvas> + voix neurale, enregistrées via MediaRecorder
              en un fichier vidéo téléchargeable. 100% navigateur, gratuit. Le fichier se lit partout. */
  /* ---- Cours du site pour une vidéo : retrouve le chapitre demandé et extrait sa leçon ---- */
  var _revDoc=null;
  function brioNormTxt(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\u0600-\u06ff]+/g,' ').replace(/\s+/g,' ').trim(); }
  var BRIO_STOP={les:1,des:1,une:1,dans:1,pour:1,avec:1,sur:1,par:1,leur:1,cours:1,video:1,lecon:1,chapitre:1,the:1,'et':1};
  /* arabe : sans tashkeel, أ/إ/آ → ا, ة → ه, ى → ي, préfixes و/ال/ب/ل/ف retirés → « واندلاع الحرب » trouve « اندلاع الحرب » */
  function brioArTok(w){ w=w.replace(/[\u064B-\u065F\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي'); if(!/[\u0600-\u06ff]/.test(w)) return w;
    w=w.replace(/^(وال|بال|فال|كال|لل|ال)(?=..)/,''); if(w.length>4) w=w.replace(/^[وفبل](?=...)/,''); if(w.length>4) w=w.replace(/^ال(?=..)/,''); return w; }
  var BRIO_STOP_AR={'تاريخ':1,'جغرافيا':1,'ملف':1,'درس':1,'فيديو':1,'في':1,'من':1,'علي':1,'الي':1,'عن':1,'مع':1,'خلال':1,'اريد':1,'شرح':1,'اشرح':1};
  function brioToks(s){ return brioNormTxt(s).split(' ').map(brioArTok).filter(function(x){ return x.length>2&&!BRIO_STOP[x]&&!BRIO_STOP_AR[x]; }); }
  /* correspondances directes (prioritaires) : formulations françaises des chapitres arabes, ordinaux (1ère ≠ 2nde guerre) */
  var BRIO_ALIAS=[
    [/premiere guerre mondiale|1 ?(?:ere|re) guerre mondiale|grande guerre|guerre de 1914|1914 ?1918|حرب عالميه اولي|حرب عالميه 1\b|حرب كبري/,'hg',1],
    [/seconde guerre mondiale|deuxieme guerre mondiale|2 ?(?:e|eme|nde) guerre mondiale|1939 ?1945|حرب عالميه ثانيه|حرب عالميه 2\b/,'hg',5],
    [/crise de 1929|crise economique de 1929|entre deux guerres|ازمه 1929|ازمه اقتصاديه/,'hg',4],
    [/eveil intellectuel|nahda|يقظه فكريه|نهضه عربيه/,'hg',2],
    [/pressions? colonia|tentatives? de reforme|ضغوط استعماريه|محاولات اصلاح/,'hg',3],
    [/protectorat|نظام حمايه|معاهده فاس|traite de fes/,'hg',6],
    [/independance du maroc|lutte pour l independance|نضال مغرب|استكمال وحده/,'hg',7],
    [/mondialisation|عولمه/,'hg',8],
    [/revolution industrielle|xixe siecle|19e siecle|قرن 19|ثوره صناعيه/,'hg',0],
    [/partenariat maroc|شراكه بين مغرب/,'hg',17],[/etats unis|usa\b|ولايات متحده/,'hg',14],[/union europeenne|اتحاد اوربي|اتحاد اوروبي/,'hg',15],[/\bchine\b|صين/,'hg',16],
    [/desertification|probleme de l eau|مشكل ماء|تصحر/,'hg',13],[/amenagement du territoire|اعداد تراب/,'hg',11],
    [/energie cinetique/,'pc',2],[/energie potentielle|energie mecanique/,'pc',3],[/energie interne/,'pc',4],[/transferts? thermiques?|energie thermique/,'pc',5],[/travail et puissance|puissance d une force|travail d une force/,'pc',1],
    [/rotation d un solide/,'pc',0],[/conductance|conductivite/,'pc',8],[/quantite de matiere|\bmole\b|concentration molaire/,'pc',7],[/suivi d une transformation|avancement d une reaction|tableau d avancement/,'pc',9],
    [/produit vectoriel/,'maths',17],[/produit scalaire dans l espace/,'maths',16],[/produit scalaire/,'maths',4],[/\bderiv|derivation|nombre derive/,'maths',9],[/limites? d une fonction|calcul de limites?|\bles limites\b|limites? en (?:l )?infini|limites? usuelles?/,'maths',7],
    [/suites? numeriques?|suites? arithmetiques?|suites? geometriques?|\bles suites\b|suites? recurrentes?/,'maths',6],[/trigonometr/,'maths',5],[/barycentre/,'maths',3],[/etude analytique du cercle/,'maths',11],[/denombrement/,'maths',12],[/arithmetique/,'maths',13],[/notions de logique|logique mathematique|\bla logique\b|raisonnement par recurrence/,'maths',0]];
  function brioAliasNorm(t){ return brioNormTxt(t).replace(/[\u064B-\u065F\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/(^| )(?:وال|بال|فال|لل|ال)/g,'$1'); }
  function brioFindChapter(text){ var S0=window.EDU_SUBJECTS||{}, na=' '+brioAliasNorm(text)+' ';
    for(var ai=0;ai<BRIO_ALIAS.length;ai++){ var A=BRIO_ALIAS[ai], chs=(S0[A[1]]||{}).chapters||[]; if(chs[A[2]] && A[0].test(na)) return {k:A[1],i:A[2],sc:3,n:99,title:chs[A[2]]}; }
    return brioFindChapter0(text); }
  function brioFindChapter0(text){ var S=window.EDU_SUBJECTS||{}, nt=' '+brioNormTxt(text)+' ', T={}, best=null; brioToks(text).forEach(function(x){ T[x]=1; });
    Object.keys(S).forEach(function(k){ (S[k].chapters||[]).forEach(function(ch,i){ var nc=brioNormTxt(ch); if(!nc) return; var w=brioToks(ch); if(!w.length) return;
      var hit=w.filter(function(x){ return T[x]; }).length, sc=hit/w.length; if(nt.indexOf(' '+nc+' ')>=0) sc=2;
      var okk=sc>=0.6 || (hit>=3 && sc>=0.4) || (hit>=2 && sc>=0.5);
      if(okk && (!best||sc>best.sc||(sc===best.sc&&nc.length>best.n))) best={k:k,i:i,sc:sc,n:nc.length,title:ch}; }); });
    if(!best){ /* un mot rare propre à UN seul chapitre (« Antigone », « الزواج », « cellule ») suffit */
      var DF={}, owner={}; Object.keys(S).forEach(function(k){ (S[k].chapters||[]).forEach(function(ch,i){ var seen={}; brioToks(ch).forEach(function(x){ if(seen[x]) return; seen[x]=1; DF[x]=(DF[x]||0)+1; owner[x]={k:k,i:i,title:ch}; }); }); });
      Object.keys(T).forEach(function(x){ if(DF[x]===1 && x.length>=(/[\u0600-\u06ff]/.test(x)?4:5) && !/^(video|cours|lecon|chapitre|explique|resume|fiche|exercice)$/.test(x)){ var o=owner[x]; if(!best||x.length>best.n) best={k:o.k,i:o.i,sc:0.5,n:x.length,title:o.title}; } }); }
    return best; }
  /* Histoire-géo et Éducation islamique : les leçons sont dans hg-data-*.js / isl-data-*.js (chargés à la demande) */
  var BRIO_LZ={hg:{files:['hg-data-1.js','hg-data-2.js','hg-data-3.js','hg-data-4.js','hg-data-5.js'],store:'BRIO_HG'},islam:{files:['isl-data-1.js','isl-data-2.js','isl-data-3.js','isl-data-4.js','isl-data-5.js','isl-data-6.js'],store:'BRIO_ISL'}}, _lzP={};
  function brioLoadLz(k){ var c=BRIO_LZ[k]; if(!c) return Promise.resolve(null); if(_lzP[k]) return _lzP[k];
    _lzP[k]=Promise.all(c.files.map(function(f){ return new Promise(function(res){ var sc=document.createElement('script'); sc.src=f; sc.onload=function(){ res(); }; sc.onerror=function(){ res(); }; document.head.appendChild(sc); }); })).then(function(){ return window[c.store]||null; });
    return _lzP[k]; }
  function brioLzText(d){ if(!d) return ''; var strip=function(h){ var x=document.createElement('div'); x.innerHTML=String(h||'').replace(/<\/(p|li|h3|h4|h5|tr|div)>/gi,'\n').replace(/<(h3|h4)[^>]*>/gi,'\n## '); return (x.textContent||'').replace(/[ \t]+/g,' ').replace(/\n\s*\n+/g,'\n').trim(); };
    var out='## '+(d.t||'')+'\n'+(d.intro?strip(d.intro.p)+'\n'+(d.intro.q||[]).map(function(q){ return '- '+q; }).join('\n'):'')+'\n'+strip(d.body||d.html)+'\n'+strip(d.end);
    var G=d.glo||d.g; if(typeof G==='string') out+='\n## المصطلحات والشواهد\n'+strip(G); else if(G&&G.length) out+='\n## المصطلحات والشواهد\n'+G.map(function(g){ return Array.isArray(g)?'- '+g[0]+' : '+g[1]:'- '+(g.t||g.h||'')+' : '+strip(g.d||g.p||g.html||JSON.stringify(g)); }).join('\n');
    if(d.sch&&d.sch.rows) out+='\n## الخطاطة\n'+d.sch.rows.map(function(r){ return (r.nodes||[]).map(function(n){ return n.h+(n.li&&n.li.length?' ('+n.li.join('، ')+')':''); }).join(' | ')+(r.link?' → '+r.link:''); }).join('\n');
    return out; }
  function brioCourseText(el){ var c=el.cloneNode(true);
    /* formules KaTeX déjà affichées : on les remet en LaTeX lisible ($…$) pour l'IA */
    c.querySelectorAll('.katex-display,.katex').forEach(function(k){ if(!k.parentNode) return; var a=k.querySelector('annotation'); k.replaceWith(document.createTextNode(a?(' $'+a.textContent.trim()+'$ '):(k.textContent||''))); });
    c.querySelectorAll('button,script,style,.lz-actions,.pmark-wrap,svg,.fiche-foot,.fiche-top').forEach(function(x){ x.remove(); });
    var P={'kori-q':'COMPRENDRE L\'ORIGINE (à présenter EN PREMIER) — ','kori-res':'RELATION OBTENUE : ','kori-trap':'',kdef:'DÉFINITION : ',kprop:'PROPRIÉTÉ : ',kex:'EXEMPLE : ',kwarn:'ATTENTION : ','fiche-meth':'MÉTHODE : ','se-ex':'\nEXERCICE : '};
    Object.keys(P).forEach(function(cl){ c.querySelectorAll('.'+cl).forEach(function(x){ x.insertBefore(document.createTextNode('\n'+P[cl]), x.firstChild); }); });
    c.querySelectorAll('h2,h3,h4,h5').forEach(function(x){ x.insertBefore(document.createTextNode('\n## '), x.firstChild); x.appendChild(document.createTextNode('\n')); });
    c.querySelectorAll('li').forEach(function(x){ x.insertBefore(document.createTextNode('\n- '), x.firstChild); });
    c.querySelectorAll('p,div,tr,details,summary').forEach(function(x){ x.appendChild(document.createTextNode('\n')); });
    return (c.textContent||'').split('\n').map(function(l){ return l.replace(/\s+/g,' ').trim(); }).filter(Boolean).join('\n').replace(/\n{2,}/g,'\n'); }
  async function brioCourseFor(text){ var r=await brioCourseFor0(text); try{ if(r&&r.title&&r.text) window.__brioCourseTxt[r.title]=r.text; }catch(_){}
    try{ console.log('[Brio] ancrage vidéo :', r ? ('cours Brio trouvé → '+r.subj+' / '+r.title+' ('+r.text.length+' car.)') : 'aucun cours Brio (culture générale)'); }catch(_){} return r; }
  async function brioCourseFor0(text){ var ch=brioFindChapter(text); if(!ch) return null;
    if(BRIO_LZ[ch.k]){ var st=await brioLoadLz(ch.k), d=st&&st[ch.i]; var tx0=brioLzText(d); if(tx0.length<80) return null; return {subj:ch.k, idx:ch.i, title:(d&&d.t)||ch.title, text:tx0.slice(0,9000)}; }
    var id='lz-'+ch.k+'-'+ch.i, el=document.getElementById(id);
    if(!el){ if(!_revDoc){ var r=await fetch('revision.html'); if(!r||!r.ok) return null; _revDoc=new DOMParser().parseFromString(await r.text(),'text/html'); } el=_revDoc.getElementById(id); }
    if(!el) return null; var tx=brioCourseText(el); if(tx.length<80) return null;
    return {subj:ch.k, idx:ch.i, title:ch.title, text:tx.slice(0,9000)}; }
  try{ window.__brioCourseFor=brioCourseFor; window.findMatchingBrioLesson=brioCourseFor; }catch(_){}
  /* texte du cours retrouvé, gardé en mémoire pour la relecture factuelle du studio vidéo (dates, faits) */
  try{ window.__brioCourseTxt=window.__brioCourseTxt||{}; }catch(_){}
  /* demandes explicites dans le message : voix unique (« avec la voix de Nicolas ») et format vertical (9:16) */
  function agWantsVoice(t){ t=String(t||''); var low=t.toLowerCase();
    if(/multi[\s-]?voix|plusieurs voix|deux voix|2 voix|(?:en|sous forme de|forme d'un) dialogue|dialogue entre|en duo|على شكل حوار|بصوتين|عدة أصوات/.test(low)) return 'M';
    var m=[['nicolas',/nicolas|نيكولا/],['elodie',/[ée]lodie|إيلودي/],['tariq',/tariq|tarik|طارق/],['hoda',/\bhoda\b|houda|هدى/],['studio',/fran[çc]ois\s+berland|berland|voix\s+studio/]];
    if(!/voix|voice|صوت|بصوت/.test(low)) return '';
    for(var i=0;i<m.length;i++){ if(m[i][1].test(low)) return 'k:'+m[i][0]; } return ''; }
  function agWantsVertical(t){ return /9\s*[:/x×]\s*16|vertical|(?:format|mode)\s+portrait|tiktok|\breels?\b|\bshorts?\b|\bstor(?:y|ies)\b(?=.*(?:insta|format|vid))|عمودي|طولي/i.test(String(t||'')); }
  function brioStripTags(t){ return String(t||'').replace(/\[\[PB\]\][\s\S]*?\[\[\/PB\]\]/g,'').replace(/\[\[MEM\]\][\s\S]*?\[\[\/MEM\]\]/g,'').trim(); }
  function brioSafeName(s){ return (String(s||'brio').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^\w؀-ۿ -]/g,'').trim().replace(/\s+/g,'-').slice(0,48))||'brio'; }
  function brioLangOf(txt,hint){ hint=(hint||'').toString().toLowerCase(); if(/ar/.test(hint)) return 'ar'; if(/fr/.test(hint)) return 'fr'; return /[؀-ۿ]/.test(txt||'')?'ar':'fr'; }
  async function brioFetchMp3(text,lang){ var c=voiceCleanTTS(text); if(!c) return null;
    if(window.BrioVoice && window.BrioVoice.render){ try{ var rr=await window.BrioVoice.render(c,lang,'lesson'); if(rr&&rr.pcm.length) return window.BrioVoice.wav(rr.pcm,rr.sr); }catch(_){} }
    var chunks=brioSplit(c,500), parts=[];
    for(var i=0;i<chunks.length;i++){ var r=await fetch(brioTtsUrl(chunks[i],lang,'lesson')); if(!r||!r.ok) throw new Error('tts_'+(r?r.status:'net')); parts.push(new Uint8Array(await r.arrayBuffer())); }
    return brioJoinAudio(parts); }
  function brioMediaCss(){ if(document.getElementById('brioMediaCss'))return; var s=document.createElement('style'); s.id='brioMediaCss';
    s.textContent='.bmedia{background:var(--surface,#fff);border:1px solid var(--border,rgba(140,130,210,.3));border-radius:16px;padding:13px 14px;box-shadow:0 6px 22px rgba(31,58,95,.07)}'
     +'.bmedia .bm-head{font-weight:800;margin-bottom:9px;display:flex;align-items:center;gap:7px}'
     +'.bmedia .bm-stat{font-size:.9rem;color:var(--muted,#8a86a0);display:flex;align-items:center;gap:8px}'
     +'.bmedia audio.bm-audio{width:100%;margin:2px 0 10px;display:block}'
     +'.bmedia video.bm-video{width:100%;border-radius:12px;background:#000;margin:2px 0 10px;display:block}'
     +'.bmedia .bm-mm{width:100%;overflow-x:auto;margin:2px 0 10px;border-radius:12px;background:color-mix(in srgb,var(--royal,#4b3fa7) 5%,transparent);padding:6px}'
     +'.bmedia .bm-mm svg{display:block;min-width:620px;max-width:100%}'
     +'.bmedia .bm-btn,.bmedia .bm-dl{display:inline-flex;align-items:center;gap:7px;border:0;background:linear-gradient(135deg,#4b3fa7,#7c5cff);color:#fff;border-radius:12px;padding:9px 15px;font-weight:700;cursor:pointer;font-size:.92rem}'
     +'.bmedia .bm-btn:hover,.bmedia .bm-dl:hover{filter:brightness(1.07)}'
     +'.bmedia .bm-note{font-size:.78rem;color:var(--muted,#8a86a0);margin-top:7px;line-height:1.4}'
     +'.bmedia .bm-bar{height:7px;border-radius:5px;background:color-mix(in srgb,var(--royal,#4b3fa7) 14%,transparent);overflow:hidden;margin:9px 0 4px}'
     +'.bmedia .bm-bar>i{display:block;height:100%;width:0;background:linear-gradient(90deg,#4b3fa7,#9C7522);transition:width .25s ease}'
     +'.bmedia .bm-spin{width:15px;height:15px;border:2px solid rgba(140,130,210,.3);border-top-color:#6c5ce7;border-radius:50%;animation:bmspin .8s linear infinite;display:inline-block}'
     +'@keyframes bmspin{to{transform:rotate(360deg)}}';
    document.head.appendChild(s); }
  // Reconstruit une carte média depuis sa source persistée (identique sur tous les appareils).
  function brioMediaKey(md){ md=md||{}; if(md.id) return String(md.id); var s=JSON.stringify(md), h=5381; for(var i=0;i<s.length;i++){ h=((h<<5)+h+s.charCodeAt(i))|0; } return 'h'+(h>>>0).toString(36); }
  function brioMediaRender(media){ brioMediaCss(); media=media||{};
    var el=document.createElement('div'); el.className='cp-msg ai bmedia'; try{ el.dataset.mkey=brioMediaKey(media); }catch(_){}
    try{
      if(media.kind==='promo'||media.kind==='video'){ (function tryV(n){
          if(window.BrioVideo){ el.innerHTML=''; if(media.kind==='promo') window.BrioVideo.promoCard(el, media); else window.BrioVideo.lessonCard(el, media.slides||[], media.lang||'fr', media.title||'Vidéo de cours', {fmt:media.fmt, course:media.course, subj:media.subj, sec:media.sec, voice:media.voice, dossier:media.dossier, local:media.local, gate:media.gate, bvs:media.bvs}); return; }
          if(n===0) el.innerHTML='<div class="bm-head">🎬 '+esc(media.title||'Vidéo')+'</div><div class="bm-note"><span class="bm-spin"></span> Chargement du studio vidéo…</div>';
          if(n<60){ setTimeout(function(){ tryV(n+1); },120); return; }
          el.innerHTML=''; if(media.kind==='promo') brioPromoBuild(el, media); else brioVideoBuild(el, media.slides||[], media.lang||'fr', media.title||'Vidéo de cours'); })(0); }
      else if(media.kind==='mindmap'||media.kind==='carte'){ brioMindmapBuild(el, media); }
      else if(media.kind==='figure'){ el.classList.add('bfig'); (function tryFig(n){ if(window.BrioFig){ el.innerHTML=''; window.BrioFig.build(el, media.args||{}); return; }
          if(n===0) el.innerHTML='<div class="bm-head">📐 '+esc(media.title||'Figure')+'</div><div class="bm-note"><span class="bm-spin"></span> Préparation de la figure…</div>';
          if(n<60) setTimeout(function(){ tryFig(n+1); },120); else el.querySelector('.bm-note').textContent='Recharge la page pour afficher la figure.'; })(0); }
      else { brioMp3Build(el, media.title||'Audio Brio', media.text||'', media.lang||'fr'); }
    }catch(_){ el.innerHTML='<div class="bm-head">🎞️ '+esc(media.title||'Média')+'</div><div class="bm-note">Ce média n\'a pas pu être affiché.</div>'; }
    return el; }
  // Pousse un message média PERSISTANT dans la conversation (sauvegardé + synchronisé).
  function brioMediaPush(media, content){ var c=cur(); if(media&&!media.id) media.id='m'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
    c.msgs.push({role:'assistant', content:content||('🎞️ '+(media.title||'Média')), media:media});
    c.t=Date.now(); try{ save(); }catch(_){} try{ renderMsgs(); renderList(); }catch(_){}
    return true; }

  // ---------- MP3 (persistant : re-synthétisé depuis le texte, mis en cache au bord) ----------
  function brioMp3Build(el, titre, text, lang){ var clean=voiceCleanTTS(text)||''; var fn=brioSafeName(titre)+'.mp3';
    var head='<div class="bm-head">🎧 '+esc(titre)+'</div>';
    if(!clean){ el.innerHTML=head+'<div class="bm-note">Aucun texte à lire.</div>'; return; }
    function dlHandler(blobPromise){ return function(){ var b=this; if(b._busy) return; b._busy=true; var old=b.textContent; b.textContent='…';
      Promise.resolve(blobPromise()).then(function(blob){ b._busy=false; b.textContent=old; if(blob&&blob.size){ try{ var f2=/wav/.test(blob.type)?fn.replace(/\.mp3$/,'.wav'):fn; agDownload(blob,f2); toast('Audio enregistré.'); }catch(_){} } else toast('Échec du MP3.'); })
        .catch(function(){ b._busy=false; b.textContent=old; toast('Échec du MP3.'); }); }; }
    if(clean.length<=1400 && !window.BrioVoice){
      // Texte court : lecture en streaming direct depuis /api/tts (instantané, mis en cache, multi-appareils).
      var sUrl=brioTtsUrl(clean,lang,'lesson');
      el.innerHTML=head+'<audio class="bm-audio" controls preload="none" src="'+esc(sUrl)+'"></audio><button class="bm-dl" type="button">⬇ Télécharger l\'audio</button>';
      el.querySelector('.bm-dl').addEventListener('click', dlHandler(function(){ return brioFetchMp3(text,lang); }));
    } else {
      // Texte long : synthèse à la demande (une seule touche), puis lecture + téléchargement.
      var mins=Math.max(1,Math.round(clean.length/950));
      el.innerHTML=head+'<div class="bm-note">Audio d\'environ '+mins+' min.</div><button class="bm-btn" type="button">▶ Écouter l\'audio</button>';
      var btn=el.querySelector('.bm-btn');
      btn.addEventListener('click',function(){ if(btn._busy) return; btn._busy=true;
        el.innerHTML=head+'<div class="bm-stat"><span class="bm-spin"></span> Création de l\'audio…</div>';
        brioFetchMp3(text,lang).then(function(blob){ if(!blob||!blob.size) throw new Error('empty');
          var url=URL.createObjectURL(blob);
          el.innerHTML=head+'<audio class="bm-audio" controls autoplay preload="metadata" src="'+url+'"></audio><button class="bm-dl" type="button">⬇ Télécharger l\'audio</button>';
          el.querySelector('.bm-dl').addEventListener('click',function(){ try{ agDownload(blob,/wav/.test(blob.type)?fn.replace(/\.mp3$/,'.wav'):fn); toast('Audio enregistré.'); }catch(_){} });
          try{ var a=el.querySelector('audio'); if(a) a.play().catch(function(){}); }catch(_){}
        }).catch(function(){ el.innerHTML=head+'<div class="bm-note">La création de l\'audio n\'a pas abouti.</div><button class="bm-btn" type="button">▶ Réessayer</button>'; var b2=el.querySelector('.bm-btn'); if(b2) b2.addEventListener('click',function(){ brioMp3Build(el,titre,text,lang); }); }); });
    }
  }
  function agMp3(args,sourceText){ args=args||{};
    var text=(args.texte||args.text||args.contenu||args.content||'').toString().trim(); if(!text) text=brioStripTags(sourceText||'');
    text=brioStripTags(text); if(!voiceCleanTTS(text)){ return false; }
    text=text.slice(0,4000);
    var lang=brioLangOf(text,args.lang), titre=(args.titre||args.title||args.nom||'Audio Brio').toString().slice(0,80);
    return brioMediaPush({kind:'mp3',title:titre,text:text,lang:lang}, '🎧 '+titre); }

  // ---------- VIDÉO de cours (canvas + voix neurale -> MediaRecorder) ----------
  function brioVideoSupported(){ try{ return !!(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream && (window.AudioContext||window.webkitAudioContext)); }catch(_){ return false; } }
  function brioPickMime(){ var C=['video/mp4;codecs=h264,aac','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm']; for(var i=0;i<C.length;i++){ try{ if(MediaRecorder.isTypeSupported(C[i])) return C[i]; }catch(_){} } return ''; }
  function brioWrap(ctx,text,maxW){ var words=String(text||'').split(/\s+/), lines=[], cur='';
    for(var i=0;i<words.length;i++){ var tryl=cur?cur+' '+words[i]:words[i]; if(ctx.measureText(tryl).width>maxW && cur){ lines.push(cur); cur=words[i]; } else cur=tryl; }
    if(cur) lines.push(cur); return lines; }
  function brioRound(ctx,x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
  // Rend une formule LaTeX simple lisible sur le canvas (sans KaTeX) : symboles convertis, délimiteurs retirés.
  function brioFormulaText(s){ s=String(s||'').trim(); if(!s) return '';
    s=s.replace(/\$\$?|\\\(|\\\)|\\\[|\\\]/g,' ');
    s=s.replace(/\\lim\s*_\{([^{}]*)\}/g,'lim($1)').replace(/\\lim\b/g,'lim');
    s=s.replace(/\\(sin|cos|tan|ln|log|exp|max|min|arctan|arcsin|arccos)\b/g,'$1');
    s=s.replace(/\\times/g,'×').replace(/\\cdot/g,'·').replace(/\\div/g,'÷')
       .replace(/\\leq|\\le\b/g,'≤').replace(/\\geq|\\ge\b/g,'≥').replace(/\\neq/g,'≠').replace(/\\approx/g,'≈')
       .replace(/\\pm/g,'±').replace(/\\infty/g,'∞').replace(/\\to\b|\\rightarrow/g,'→').replace(/\\Rightarrow/g,'⇒')
       .replace(/\\alpha/g,'α').replace(/\\beta/g,'β').replace(/\\gamma/g,'γ').replace(/\\theta/g,'θ').replace(/\\lambda/g,'λ')
       .replace(/\\mu/g,'µ').replace(/\\pi/g,'π').replace(/\\omega/g,'ω').replace(/\\Delta/g,'Δ').replace(/\\sqrt/g,'√')
       .replace(/\\sum/g,'∑').replace(/\\int/g,'∫').replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g,'($1)/($2)')
       .replace(/\^\{([^{}]*)\}/g,'^$1').replace(/_\{([^{}]*)\}/g,'_$1')
       .replace(/\^2/g,'²').replace(/\^3/g,'³').replace(/\\left|\\right|\\,|\\;|\\!/g,'')
       .replace(/\\boxed\s*\{([^{}]*)\}/g,'$1').replace(/\\[a-zA-Z]+/g,'').replace(/[{}]/g,'');
    return s.replace(/\s+/g,' ').trim().slice(0,60); }
  // Rend les maths inline LISIBLES sur le canvas (pas de KaTeX) : enlève les $, convertit le LaTeX,
  // transforme indices/exposants en vrais caractères Unicode (u_n -> uₙ, x^2 -> x²).
  var BRIO_SUB={'0':'₀','1':'₁','2':'₂','3':'₃','4':'₄','5':'₅','6':'₆','7':'₇','8':'₈','9':'₉','+':'₊','-':'₋','=':'₌','(':'₍',')':'₎','a':'ₐ','e':'ₑ','o':'ₒ','x':'ₓ','h':'ₕ','k':'ₖ','l':'ₗ','m':'ₘ','n':'ₙ','p':'ₚ','s':'ₛ','t':'ₜ','i':'ᵢ','j':'ⱼ','r':'ᵣ','u':'ᵤ','v':'ᵥ',' ':' '};
  var BRIO_SUP={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','+':'⁺','-':'⁻','=':'⁼','(':'⁽',')':'⁾','n':'ⁿ','i':'ⁱ','a':'ᵃ','b':'ᵇ','c':'ᶜ','x':'ˣ','k':'ᵏ','m':'ᵐ','p':'ᵖ','t':'ᵗ',' ':' '};
  function brioSubMap(str,map){ var o='',ok=true; for(var i=0;i<str.length;i++){ if(map[str[i]]!=null) o+=map[str[i]]; else { ok=false; break; } } return ok?o:null; }
  function brioInlineMath(s){ s=String(s==null?'':s); if(!s) return '';
    function conv(x){
      x=x.replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g,'($1)/($2)');
      x=x.replace(/\\sqrt\s*\{([^{}]*)\}/g,'√($1)').replace(/\\sqrt\s*/g,'√');
      x=x.replace(/\\lim\s*_\{([^{}]*)\}/g,'lim($1)').replace(/\\lim\b/g,'lim');
      x=x.replace(/\\(sin|cos|tan|ln|log|exp|max|min|arctan|arcsin|arccos)\b/g,'$1');
      x=x.replace(/\\times/g,'×').replace(/\\cdot/g,'·').replace(/\\div/g,'÷').replace(/\\circ/g,'∘')
         .replace(/\\leq|\\le\b/g,'≤').replace(/\\geq|\\ge\b/g,'≥').replace(/\\neq|\\ne\b/g,'≠').replace(/\\approx/g,'≈')
         .replace(/\\pm/g,'±').replace(/\\infty/g,'∞').replace(/\\to\b|\\rightarrow/g,'→').replace(/\\Rightarrow|\\implies/g,'⇒')
         .replace(/\\alpha/g,'α').replace(/\\beta/g,'β').replace(/\\gamma/g,'γ').replace(/\\theta/g,'θ').replace(/\\lambda/g,'λ')
         .replace(/\\mu/g,'µ').replace(/\\pi/g,'π').replace(/\\omega/g,'ω').replace(/\\Delta/g,'Δ').replace(/\\sum/g,'∑').replace(/\\int/g,'∫')
         .replace(/\\left|\\right|\\,|\\;|\\!|\\quad|\\qquad/g,' ').replace(/\\boxed\s*\{([^{}]*)\}/g,'$1');
      // exposants / indices -> Unicode (sinon on garde ^/_ )
      x=x.replace(/\^\{([^{}]+)\}|\^(\w)/g,function(m,a,b){ var g=a!=null?a:b; var u=brioSubMap(g,BRIO_SUP); return u!=null?u:('^'+g); });
      x=x.replace(/_\{([^{}]+)\}|_(\w+)/g,function(m,a,b){ var g=a!=null?a:b; var u=brioSubMap(g,BRIO_SUB); return u!=null?u:('_'+g); });
      x=x.replace(/\\[a-zA-Z]+/g,'').replace(/[{}]/g,'').replace(/\$/g,'');
      return x;
    }
    s=s.replace(/\$\$([\s\S]*?)\$\$/g,function(_,g){return conv(g);});
    s=s.replace(/\$([^$\n]*)\$/g,function(_,g){return conv(g);});
    if(s.indexOf('\\')>=0 || /[_^]\w/.test(s) || s.indexOf('$')>=0) s=conv(s);
    return s.replace(/[ \t]{2,}/g,' ').trim(); }
  // Styles par TYPE de diapo (cours façon prof) : étiquette + couleur d'accent + dégradé de fond.
  function brioSlideStyle(kind){ kind=(kind||'').toString().toLowerCase();
    var M={ intro:{l:'',c:'#ffd36b',g:['#2a2350','#4b3fa7']},
      cours:{l:'COURS',c:'#8fd0ff',g:['#1f2a4a','#38478f']}, explication:{l:'COURS',c:'#8fd0ff',g:['#1f2a4a','#38478f']}, definition:{l:'DÉFINITION',c:'#8fd0ff',g:['#1f2a4a','#38478f']},
      exemple:{l:'EXEMPLE',c:'#86e3ad',g:['#15331f','#1f7a46']}, methode:{l:'MÉTHODE',c:'#86e3ad',g:['#15331f','#1f7a46']},
      formule:{l:'FORMULE',c:'#ffd36b',g:['#2a2350','#4b3fa7']},
      exercice:{l:'EXERCICE',c:'#ffb27c',g:['#3a2412','#8a4a1e']}, application:{l:'EXERCICE',c:'#ffb27c',g:['#3a2412','#8a4a1e']},
      correction:{l:'CORRECTION',c:'#86e3ad',g:['#15331f','#1f7a46']}, solution:{l:'CORRECTION',c:'#86e3ad',g:['#15331f','#1f7a46']},
      conclusion:{l:'À RETENIR',c:'#d7b3ff',g:['#241a40','#5a3fa7']}, resume:{l:'À RETENIR',c:'#d7b3ff',g:['#241a40','#5a3fa7']}, outro:{l:'',c:'#ffd36b',g:['#2a2350','#4b3fa7']} };
    return M[kind]||M.intro; }
  function brioDrawSlide(ctx,W,H,slide,idx,total,prog,lang){ var rtl=(lang==='ar');
    var st=brioSlideStyle(slide.kind), ease=function(x){ x=Math.max(0,Math.min(1,x)); return 1-Math.pow(1-x,3); };
    var g=ctx.createLinearGradient(0,0,W,H); g.addColorStop(0,st.g[0]); g.addColorStop(1,st.g[1]); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    ctx.fillStyle='rgba(255,255,255,.06)'; ctx.beginPath(); ctx.arc(W-120,120,230,0,7); ctx.fill();
    var xStart=rtl?(W-90):90;
    ctx.textAlign=rtl?'right':'left'; try{ctx.direction=rtl?'rtl':'ltr';}catch(_){}
    // marque Brio
    ctx.font='700 30px system-ui,Segoe UI,sans-serif'; ctx.fillStyle='#ffd36b'; ctx.fillText('✦ Brio', xStart, 74);
    // titre global (petit, à l'opposé)
    ctx.font='500 24px system-ui,sans-serif'; ctx.fillStyle='rgba(255,255,255,.72)'; ctx.textAlign=rtl?'left':'right'; ctx.fillText((slide._cap||''), rtl?90:(W-90), 74); ctx.textAlign=rtl?'right':'left';
    // trait
    ctx.strokeStyle='rgba(255,255,255,.25)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(90,100); ctx.lineTo(W-90,100); ctx.stroke();
    var y=180;
    // badge du type de diapo (EXEMPLE, EXERCICE, CORRECTION…)
    if(st.l){ var ba=ease(prog*6); ctx.save(); ctx.globalAlpha=ba; ctx.font='800 20px system-ui,sans-serif';
      var bw=ctx.measureText(st.l).width+30, bx0=rtl?(W-90-bw):90;
      ctx.fillStyle=st.c; brioRound(ctx,bx0,y-24,bw,32,9); ctx.globalAlpha=ba*0.22; ctx.fill(); ctx.globalAlpha=ba;
      ctx.strokeStyle=st.c; ctx.lineWidth=1.5; brioRound(ctx,bx0,y-24,bw,32,9); ctx.stroke();
      ctx.fillStyle=st.c; ctx.textAlign=rtl?'right':'left'; ctx.fillText(st.l, rtl?(W-105):105, y); ctx.restore(); y+=44; }
    // titre de diapo (fondu + léger glissement)
    var ta=ease(prog*5), tdx=(1-ta)*(rtl?-24:24);
    ctx.save(); ctx.globalAlpha=ta; ctx.fillStyle='#fff'; ctx.font='800 54px system-ui,Segoe UI,sans-serif';
    var tl=brioWrap(ctx,brioInlineMath(slide.t||''),W-180);
    for(var i=0;i<tl.length;i++){ ctx.fillText(tl[i],xStart+tdx,y); y+=64; } ctx.restore();
    y+=16;
    // points, révélés un à un (fondu + glissement)
    var pts=slide.p||[], n=pts.length;
    for(var k=0;k<n;k++){ var start=0.12+0.8*(k/(n+0.5)); var a=ease((prog-start)*7); if(a<=0.02) continue;
      var dx=(1-a)*(rtl?-22:22); ctx.save(); ctx.globalAlpha=a;
      var bx=xStart+dx; ctx.fillStyle=st.c; ctx.font='700 34px system-ui,sans-serif';
      ctx.fillText(rtl?'◂':'▸', bx, y);
      ctx.fillStyle='rgba(255,255,255,.96)'; ctx.font='400 33px system-ui,Segoe UI,sans-serif';
      var tx=rtl?(bx-44):(bx+44); var lines=brioWrap(ctx,brioInlineMath(pts[k]),W-230);
      for(var j=0;j<lines.length;j++){ ctx.fillText(lines[j],tx,y); y+=44; }
      ctx.restore(); y+=14; }
    // formule mise en valeur (facultatif) : encadré centré, lisible
    var fml=brioFormulaText(slide.f||''); if(fml){ var fa=ease((prog-0.2)*5); if(fa>0.02){ ctx.save(); ctx.globalAlpha=fa; ctx.textAlign='center'; try{ctx.direction='ltr';}catch(_){}
      ctx.font='700 40px "Cambria Math",Georgia,serif'; var fw=Math.min(W-200, ctx.measureText(fml).width+70), fx=W/2, fy=Math.min(y+6, H-150);
      ctx.fillStyle=st.c; ctx.globalAlpha=fa*0.14; brioRound(ctx, fx-fw/2, fy, fw, 64, 14); ctx.fill(); ctx.globalAlpha=fa;
      ctx.strokeStyle=st.c; ctx.lineWidth=2; brioRound(ctx, fx-fw/2, fy, fw, 64, 14); ctx.stroke();
      ctx.fillStyle='#fff'; ctx.fillText(fml, fx, fy+43); ctx.restore(); ctx.textAlign=rtl?'right':'left'; } }
    // pied : barre de progression + pagination
    var pb=(idx+prog)/total; ctx.fillStyle='rgba(255,255,255,.18)'; ctx.fillRect(90,H-70,W-180,8);
    ctx.fillStyle=st.c; ctx.fillRect(rtl?(W-90-(W-180)*pb):90,H-70,(W-180)*pb,8);
    ctx.fillStyle='rgba(255,255,255,.7)'; ctx.font='600 22px system-ui,sans-serif'; ctx.textAlign=rtl?'left':'right'; try{ctx.direction='ltr';}catch(_){}
    ctx.fillText((idx+1)+' / '+total, rtl?90:(W-90), H-30); }
  function brioDecode(ac,ab){ return new Promise(function(res,rej){ try{ var p=ac.decodeAudioData(ab,res,rej); if(p&&p.then)p.then(res,rej); }catch(e){ rej(e); } }); }
  async function brioMakeVideo(slides,lang,titre,onProg,opts){
    opts=opts||{}; var drawFn=opts.draw||brioDrawSlide, gap=(opts.gap!=null?opts.gap:0.45), assets=opts.assets||null;
    var W=1280,H=720, cv=document.createElement('canvas'); cv.width=W; cv.height=H; var ctx=cv.getContext('2d');
    var AC=window.AudioContext||window.webkitAudioContext, ac=new AC(); try{ await ac.resume(); }catch(_){}
    var adest=ac.createMediaStreamDestination();
    // synthèse audio par diapo — PLAFOND DUR de 10 minutes (on s'arrête avant, mais on garde la diapo de clôture)
    var CAP=9.6*60, bufs=[], used=[], acc=0;
    for(var i=0;i<slides.length;i++){ var isLast=(i===slides.length-1);
      if(acc>=CAP && !isLast) continue; // limite atteinte : on saute le reste du contenu, on gardera la clôture
      var say=(slides[i].say||slides[i].narration||((slides[i].t||'')+'. '+((slides[i].p||[]).join('. ')))).toString();
      var csay=voiceCleanTTS(say)||(slides[i].t||'diapositive'); slides[i]._cap=titre;
      var buf=null;
      try{ if(window.BrioVoice&&window.BrioVoice.render){ var rv=await window.BrioVoice.render(csay.slice(0,1500),lang,'lesson',{sampleRate:ac.sampleRate}); buf=ac.createBuffer(1,Math.max(1,rv.pcm.length),rv.sr); buf.getChannelData(0).set(rv.pcm); }
        else { var r=await fetch(brioTtsUrl(csay.slice(0,1500),lang,'lesson'));
        if(!r||!r.ok) throw new Error('tts_'+(r?r.status:'net'));
        var ab=await r.arrayBuffer(); buf=await brioDecode(ac,ab); } }
      catch(e){ if(!opts.silentOnFail) throw e;
        // pas de voix pour cette scène : on garde un silence calibré sur le temps de lecture, la vidéo continue
        var secs=Math.max(3,Math.min(8, Math.round(csay.split(/\s+/).filter(Boolean).length/2.5)+1));
        buf=ac.createBuffer(1, Math.max(1,Math.ceil(ac.sampleRate*secs)), ac.sampleRate); }
      bufs.push(buf); used.push(slides[i]); acc+=buf.duration+gap;
      if(onProg) onProg(0.05+0.35*((i+1)/slides.length)); }
    slides=used;
    // chronologie
    var spans=[], t=0; for(var s=0;s<bufs.length;s++){ var d=bufs[s].duration+gap; spans.push({start:t,dur:d}); t+=d; } var total=t+0.25;
    // flux combiné + enregistreur
    var vstream=cv.captureStream(30); var mime=brioPickMime();
    var stream=new MediaStream(vstream.getVideoTracks().concat(adest.stream.getAudioTracks()));
    var rec=new MediaRecorder(stream, mime?{mimeType:mime,videoBitsPerSecond:2500000}:undefined);
    var parts=[]; rec.ondataavailable=function(e){ if(e.data&&e.data.size) parts.push(e.data); };
    return await new Promise(function(resolve,reject){
      rec.onstop=function(){ try{ ac.close(); }catch(_){} var ct=(mime&&mime.indexOf('mp4')>=0)?'video/mp4':'video/webm'; resolve({blob:new Blob(parts,{type:ct}),mime:ct}); };
      rec.onerror=function(){ try{ac.close();}catch(_){} reject(new Error('rec')); };
      try{ rec.start(); }catch(e){ reject(e); return; }
      var t0=ac.currentTime+0.18;
      for(var s2=0;s2<bufs.length;s2++){ var src=ac.createBufferSource(); src.buffer=bufs[s2]; src.connect(ac.destination); src.connect(adest); src.start(t0+spans[s2].start); }
      if(opts.music){ try{ brioBgMusic(ac,[ac.destination,adest],t0,total); }catch(_){} }
      function frame(){ var tt=ac.currentTime-t0; if(tt<0) tt=0;
        var idx=spans.length-1; for(var q=0;q<spans.length;q++){ if(tt<spans[q].start+spans[q].dur){ idx=q; break; } }
        var sp=spans[idx], lp=Math.max(0,Math.min(1,(tt-sp.start)/sp.dur));
        drawFn(ctx,W,H,slides[idx],idx,slides.length,lp,lang,assets);
        if(onProg) onProg(0.4+0.6*Math.min(1,tt/total));
        if(tt<total){ requestAnimationFrame(frame); } else { try{ rec.stop(); }catch(_){} }
      }
      requestAnimationFrame(frame);
    }); }
  // Ajoute une diapo d'intro (titre) et une diapo de clôture Brio autour du contenu.
  function brioVideoFrame(slides,titre,lang){ var ar=(lang==='ar');
    var intro={t:titre, p:ar?['درس مصوّر من Brio']:['Capsule vidéo — Brio'], say:(ar?('مرحبا! في هذا الدرس، يشرح لك الذكاء الاصطناعي Brio: '+titre+'. لنبدأ.'):('Bonjour ! Dans cette vidéo, l\'IA Brio t\'explique : '+titre+'. C\'est parti !')), kind:'intro'};
    var outro={t:(ar?'أحسنت!':'Bravo !'), p:[ar?'راجِع جيّدًا ثم اختبر نفسك':'Révise bien, puis teste-toi'], say:(ar?'أحسنت! أعد مشاهدة الفيديو إن احتجت، ثم اختبر نفسك. إلى اللقاء مع بريو.':'Bravo, tu as tout vu ! Revois la vidéo si besoin, puis teste-toi avec un QCM. À bientôt sur Brio !'), kind:'outro'};
    /* l'IA a déjà écrit une INTRO : on la garde (sans doublon « Bonjour ») avec le vrai titre */
    if(slides.length && /intro/i.test(String(slides[0].kind||''))){ var s0=slides[0]; intro.say=(s0.say&&s0.say.trim())?s0.say:intro.say; if(s0.p&&s0.p.length) intro.p=s0.p.slice(0,2); if(s0.photo) intro.photo=s0.photo; slides=slides.slice(1); }
    if(slides.length && /outro/i.test(String(slides[slides.length-1].kind||''))){ var sl=slides[slides.length-1]; if(sl.say&&sl.say.trim()) outro.say=sl.say; slides=slides.slice(0,-1); }
    /* outro : « Brio » une seule fois (l'IA écrivait « …avec Brio. À bientôt sur Brio. ») */
    try{ var nB=(String(outro.say).match(/Brio|بريو|بْرِيُو/g)||[]).length; if(nB>1){ var seen=false; outro.say=String(outro.say).split(/(?<=[.!?؟])\s+/).filter(function(x){ var hb=/Brio|بريو|بْرِيُو/.test(x); if(!hb) return true; if(/bient[ôo]t|اللقاء/.test(x)){ return true; } return false; }).join(' ')||outro.say; if((String(outro.say).match(/Brio|بريو/g)||[]).length>1) outro.say=String(outro.say).replace(/\s*(avec|sur|mit|مع)\s+(Brio|بريو)(?=[^]*(Brio|بريو))/,''); } }catch(_){}
    return [intro].concat(slides, [outro]); }
  function brioNormSlides(raw){ if(!Array.isArray(raw)) return [];
    return raw.map(function(s){ if(typeof s==='string') return {t:s,p:[],say:'',f:'',kind:''}; return {t:(s.t||s.titre||s.title||'').toString(), p:(s.p||s.points||s.puces||[]).map(String), say:(s.say||s.narration||s.texte||'').toString(), f:(s.f||s.formule||s.formula||'').toString(), g:(s.g||s.graphe||s.courbe||s.graph||'').toString(), v:(s.v||s.visuel||s.animation||s.simulation||'').toString(), steps:(s.steps||s.etapes||s.étapes||[]).map(String), rel:(s.rel||s.relations||[]).map(String), kind:(s.kind||s.type||s.genre||'').toString(), tv:(s.tv||s.variations||'').toString(), ts:(s.ts||s.signes||'').toString(), calc:(s.calc||s.calculs||[]).map(String), q:(s.q&&s.q.q&&Array.isArray(s.q.choices))?s.q:null, pts:s.pts?String(s.pts):'', temps:s.temps?String(s.temps):'', crit:(s.crit||[]).map(String), piege:(s.piege||'').toString(), ann:Array.isArray(s.ann)?s.ann:[], parts:Array.isArray(s.parts)?s.parts.map(String):null, img:(s.img||'').toString(), photo:(s.photo||s.photos||'').toString().replace(/["<>]/g,'').slice(0,80), fig:(s.fig&&typeof s.fig==='object'&&Array.isArray(s.fig.el))?s.fig:null, vspec:(s.vspec&&typeof s.vspec==='object'&&Array.isArray(s.vspec.breakpoints))?s.vspec:null, morph:(s.morph&&s.morph.version===2&&Array.isArray(s.morph.steps))?s.morph:null, scene:(s.scene&&s.scene.version===2)?s.scene:null, composition:(s.composition||'').toString().slice(0,24), faits:Array.isArray(s.faits)?s.faits.slice(0,16):undefined, objectif:(s.objectif||'').toString().slice(0,140), note:(s.ann&&s.ann.length&&s.note!=null)?String(s.note).slice(0,12):'', note:(s.note||'').toString()}; }).filter(function(s){ return s.t||s.p.length||s.say||s.f||s.q; }); }
  // Construit la carte vidéo (persistante) : bouton de génération -> vidéo + téléchargement.
  function brioVideoBuild(el, slides, lang, titre){ slides=brioNormSlides(slides);
    var head='<div class="bm-head">🎬 '+esc(titre)+'</div>';
    if(!slides.length){ el.innerHTML=head+'<div class="bm-note">Diapositives manquantes.</div>'; return; }
    if(!brioVideoSupported()){
      var say=slides.map(function(s){ return (s.say||((s.t||'')+'. '+(s.p||[]).join('. '))); }).join('. ');
      el.innerHTML=head+'<div class="bm-note">La création vidéo n\'est pas disponible sur ce navigateur (souvent iPhone). Voici la version <b>audio</b> :</div>';
      var sub=document.createElement('div'); el.appendChild(sub); brioMp3Build(sub, titre, say, lang); return; }
    // durée estimée d'après la NARRATION (≈145 mots/min) + petites pauses, plafonnée à 10 min
    var _w=0; slides.forEach(function(s){ _w+=String(s.say||((s.t||'')+' '+(s.p||[]).join(' '))).split(/\s+/).filter(Boolean).length; });
    var estSec=Math.min(600, Math.max(12, Math.round(_w/145*60 + slides.length*0.5)));
    var estTxt=estSec<90?('~'+estSec+' s'):('~'+Math.round(estSec/60)+' min');
    el.innerHTML=head+'<div class="bm-note">Vidéo de cours · '+slides.length+' diapositives, voix '+(lang==='ar'?'arabe':'française')+' · durée '+estTxt+' (max 10 min). La création se fait en temps réel (environ la durée de la vidéo) — <b>garde cet onglet ouvert et au premier plan</b> jusqu\'à la fin.</div><button class="bm-btn" type="button">▶ Générer la vidéo</button>';
    var btn=el.querySelector('.bm-btn');
    btn.addEventListener('click',function(){ // le clic fournit le geste utilisateur (audio/enregistrement)
      el.innerHTML=head+'<div class="bm-stat"><span class="bm-spin"></span> <span class="bm-msg">Préparation de la voix…</span></div><div class="bm-bar"><i></i></div>';
      var bar=el.querySelector('.bm-bar>i'), msg=el.querySelector('.bm-msg');
      brioMakeVideo(slides.map(function(s){return{t:s.t,p:s.p.slice(),say:s.say,f:s.f};}),lang,titre,function(p){ if(bar)bar.style.width=Math.round(p*100)+'%'; if(msg){ msg.textContent = p<0.4?'Préparation de la voix…':'Enregistrement de la vidéo…'; } })
        .then(function(out){ var url=URL.createObjectURL(out.blob); var ext=out.mime.indexOf('mp4')>=0?'mp4':'webm'; var fn=brioSafeName(titre)+'.'+ext;
          el.innerHTML=head+'<video class="bm-video" controls playsinline preload="metadata" src="'+url+'"></video><button class="bm-dl" type="button">⬇ Télécharger la vidéo ('+ext.toUpperCase()+')</button>';
          el.querySelector('.bm-dl').addEventListener('click',function(){ try{ agDownload(out.blob,fn); toast('Vidéo enregistrée.'); }catch(_){} });
        })
        .catch(function(){ var say=slides.map(function(s){ return (s.say||((s.t||'')+'. '+(s.p||[]).join('. '))); }).join('. ');
          el.innerHTML=head+'<div class="bm-note">La création de la vidéo a échoué. Voici l\'audio :</div>'; var sub=document.createElement('div'); el.appendChild(sub); brioMp3Build(sub, titre, say, lang); });
    });
  }
  function agVideo(args,sourceText){ args=args||{};
    var slides=brioNormSlides(args.slides||args.diapos||args.diapositives||args.scenes);
    if(!slides.length) return false;
    var titre=(args.titre||args.title||args.nom||'Vidéo de cours').toString().replace(/[*`#>$]/g,'').replace(/^\s*[A-ZÀ-Ý][A-ZÀ-Ý0-9 ]{1,22}\s*[|:]\s*/,'').trim().slice(0,80)||'Vidéo de cours';
    var _gen=/^(intro(duction)?|plan|sommaire|cours|le cours|conclusion|[àa] retenir|r[ée]sum[ée]|vid[ée]o( de cours)?|point cl[ée])$/i;
    if(_gen.test(titre)){ for(var _i=0;_i<slides.length;_i++){ var _t=String(slides[_i].t||'').replace(/^\s*[A-ZÀ-Ý][A-ZÀ-Ý0-9 ]{1,22}\s*[|:]\s*/,'').trim(); if(_t&&!_gen.test(_t)){ titre=_t.slice(0,80); break; } } if(_gen.test(titre)) titre='Vidéo de cours'; }
    var lang=brioLangOf((slides[0].say||slides[0].t||'')+' '+((slides[0].p||[]).join(' ')),args.lang);
    slides=brioVideoFrame(slides,titre,lang);
    return brioMediaPush({kind:'video',title:titre,slides:slides,lang:lang,dossier:args.dossier||undefined,gate:args.gate||undefined,fmt:args.fmt||undefined,express:args.express?1:undefined,course:args.course!=null?String(args.course):undefined,subj:args.subj||undefined,sec:args.sec||undefined,voice:args.voice||undefined}, (args.express?'⚡ ':'🎬 ')+titre); }
  /* ---- scénario vidéo : détection des fuites de script, et réécriture en JSON STRICT ---- */
  var AG_META=/(^|\n)\s*(?:#+\s*|\*\*)?\s*(script|sc[ée]nario|storyboard|conseils?( de| pour( la)?)? (cr[ée]ation|r[ée]alisation|montage)|plan de (la )?vid[ée]o|سيناريو|نصائح للمونتاج)\b|logiciel de montage|capcut|premiere pro|b-?roll|(^|\n)\s*(?:\*\*)?\s*(narrat(eur|rice)|voix off|voix dynamique|الراوي|التعليق الصوتي)\s*(?:\*\*)?\s*:/i;
  function agVideoLeaky(clean,slides){ var t=String(clean||''); if(AG_META.test(t)) return true; var S=slides||[]; if(!S.length) return true;
    var says=S.filter(function(s){ return s&&String(s.say||'').trim().split(/\s+/).length>=6; }).length; return says < Math.ceil(S.length/2); }
  /* v245 — Brio 2.0 · Video Intelligence : scénario pédagogique BVS (objectifs, figures calculées, actions synchronisées)
     validé AVANT le rendu (structure, synchronisation, calculs revérifiés) ; 1 réparation au plus ; sinon repli sur l'ancien format. */
  /* v251 : étude de fonction reconnue dans la question → faits exacts (pour le modèle) + figures structurées (pour l'élève) */
  /* v253 — PHYSIQUE (théorème de l'énergie cinétique) : énoncé complet (masse, distance, vitesse initiale, forces) → résolu par physSolve AVANT l'appel IA.
     Les faits exacts sont transmis au modèle ; sa réponse est ensuite CONTRÔLÉE (vitesse finale fausse barrée et corrigée) et la solution Brio est ajoutée. */
  function brioPhysOf(q, model0){ var VP=window.BrioVPlan; if(!VP||!VP.physParse||(!q&&!model0)) return null; var t=String(q||''), p;
    if(model0) p=model0; else { if(!/(kg|masse)/i.test(t)||!/\bN\b|newton/i.test(t)) return null; try{ p=VP.physParse(t); }catch(_){ return null; } } if(!(p && p.m && p.d && p.v0!=null && p.forces && p.forces.length)) return null; if(p.incline && !p.g) return { ask:'Pour un plan incliné, il faut la valeur de g (par exemple g = 9,8 N/kg) : Brio ne la suppose pas.' };
    var S; try{ S=VP.physSolve(p).props; }catch(_){ return null; } if(!S || S.Ec0==null) return null;
    var nf=function(v,d){ var r=Math.round(v*Math.pow(10,d==null?3:d))/Math.pow(10,d==null?3:d); return (r<0?'−':'')+String(Math.abs(r)).replace('.',','); }, L=[];
    L.push('Système : le solide (m = '+nf(p.m)+' kg), référentiel terrestre. Ec(départ) = ½ × '+nf(p.m)+' × '+nf(p.v0)+'² = '+nf(S.Ec0)+' J.');
    S.W.forEach(function(w){ L.push('W('+w.label+') '+(w.noVal?'= 0 J ('+w.nom+' perpendiculaire au déplacement)':'= '+(w.w>=0?'+':'−')+nf(Math.abs(w.w))+' J ('+w.nom+', '+nf(w.F)+' N'+(w.theta&&w.theta!==180&&w.theta!==90?' à '+w.theta+'°':'')+')')); });
    var res, short; if(S.stop!=null){ var net=S.slope; var acc=net/p.m, tA=p.v0/Math.abs(acc), wF=S.W.filter(function(w){ return w.id!=='WP'&&w.id!=='WR'&&w.w>0; }).reduce(function(a,w){ return a+w.w; },0)/p.d*S.stop, wf=S.W.filter(function(w){ return w.w<0; }).reduce(function(a,w){ return a+w.w; },0)/p.d*S.stop; L.push('Force résultante horizontale : '+nf(net)+' N ; accélération a = '+nf(net)+'/'+nf(p.m)+' = '+nf(acc)+' m/s².');
      res='Le travail total sur '+nf(p.d)+' m vaudrait '+nf(S.sumW)+' J : le solide n’a que '+nf(S.Ec0)+' J d’énergie cinétique. Il S’ARRÊTE avant : 0 − '+nf(S.Ec0)+' = ('+nf(net)+') × x ⇒ x = '+nf(S.stop)+' m, au bout de t = v₀/|a| = '+nf(tA)+' s. Jusqu’à l’arrêt : W(F) = +'+nf(wF)+' J, W(f) = '+nf(wf)+' J, ΔEc = '+nf(wF+wf)+' J.'; short='le solide s’arrête au bout de '+nf(S.stop)+' m (vitesse nulle), avant les '+nf(p.d)+' m'; }
    else { res='Théorème de l’énergie cinétique : Ec(fin) = '+nf(S.Ec0)+' + ('+nf(S.sumW)+') = '+nf(S.Ecf)+' J ⇒ v = √(2 × '+nf(S.Ecf)+' / '+nf(p.m)+')'+(S.sqrtExact?' = √'+S.sqrtExact:'')+' ≈ '+nf(S.vf,2)+' m/s.'; short='vitesse finale ≈ '+nf(S.vf,2)+' m/s'; }
    L.push(res); return { p:p, S:S, lines:L, short:short, facts:L.join(' ') + (p.hyp&&p.hyp.length?' Hypothèses : '+p.hyp.join(' ; ')+'.':'') }; }
  function brioPhysCheck(clean, P){ if(!P||!P.S) return { text:clean, fixed:0 }; var S=P.S, fixed=0;
    var out=String(clean||'').replace(/(vitesse finale[^.\n]{0,40}?|v\s*(?:_?\{?f\}?|_?B|finale)?\s*[=≈]\s*)(\d+(?:[.,]\d+)?)\s*m\s*\/\s*s/gi,function(m0,pre,val){ var v=+String(val).replace(',','.'); if(!isFinite(v)) return m0;
      var wrong = S.stop!=null ? v>0.01 : Math.abs(v-S.vf)>Math.max(.02,.01*S.vf); if(!wrong) return m0; fixed++; /* v255 : la valeur fausse est REMPLACÉE avant l'affichage (plus de texte barré) */ return pre+(S.stop!=null?'0 m/s — le solide s’arrête à '+String(S.stop).replace('.',',')+' m':String(Math.round(S.vf*100)/100).replace('.',',')+' m/s')+' _(corrigé par Brio)_'; });
    return { text:out, fixed:fixed }; }
  function brioPlace(md, block, re){ md=String(md||''); var parts=md.split(/\n{2,}/), inF=false, best=-1, bs=0, g=new RegExp(re.source, re.flags.indexOf('g')<0?re.flags+'g':re.flags);
    for(var i=0;i<parts.length;i++){ var p=parts[i], f=(p.match(/```/g)||[]).length; if(!inF && f===0 && !/^\s*(#|\||>)/.test(p)){ var m=p.match(g), sc=m?Object.keys(m.reduce(function(o,x){ o[x.toLowerCase()]=1; return o; },{})).length:0; if(sc>bs){ bs=sc; best=i; } } if(f%2) inF=!inF; }   /* v253 : le passage qui parle LE PLUS du sujet de la figure (pas le premier venu) */
    if(best<0) return md+'\n\n'+block; var at=best; while(at+1<parts.length && /^\s*([-*]|\d+[.)])\s/.test(parts[at+1])) at++; parts.splice(at+1,0,block); return parts.join('\n\n'); }
  function brioPhysScene(P){ try{ return window.BrioVPlan.physScene(P.p); }catch(_){ return null; } }
  window.__brioPhysOf=brioPhysOf;
  /* v254 — PEDAGOGICAL COVERAGE GATE (vidéo) : objectifs demandés → objectifs réellement présents dans les diapositives */
  function brioVideoCoverage(text, slides){ try{ var C=window.BrioCognition; if(!C) return []; var obj=C.objectives(text), all=(slides||[]).map(function(s){ return [s.t, s.say, (s.p||[]).join(' '), s.kind, s.v||'', s.q?'QUESTION':''].join(' '); }).join(' \n '), years=(all.match(/\b(1[0-9]{3}|20[0-9]{2})\b/g)||[]).filter(function(v,i,a){ return a.indexOf(v)===i; }).length;
      var has={ causes:/cause/i, consequences:/cons[ée]quence/i, chronologie:years>=2||/frise/i.test(all), schema_causal:/\bschema\b|sch[ée]ma/i.test(all)&&/cause|entra[iî]ne|provoque/i.test(all), exercice:/QUESTION|exercice/i, derivee:/d[ée]riv/i, variations:/variation|tableau/i, limites:/limite|asymptote/i, tangente:/tangente/i, sinus:/sin/i, cosinus:/cos/i, cercle:/cercle/i };
      return obj.filter(function(o){ var h=has[o.id]; return h!=null && !(typeof h==='boolean'?h:h.test(all)); }).map(function(o){ return o.label; }); }catch(_){ return []; } }
  /* v254.1 — message d'échec HONNÊTE : la vraie catégorie (serveur, quota, session…), jamais « service gratuit indisponible » pour un abonné, ni pour un bug de Brio */
  function brioFailMsg(e){ var cat=e&&e.brioCat, d=window._pbAiDiag||{}; if(!cat){ return 'Brio a rencontré une erreur interne en préparant la réponse (ce n’est pas un problème d’abonnement). Réessaie. [Réessayer](#brio-reessayer)\n\n> Détails techniques : '+String(e&&e.message||e).replace(/[<>`]/g,'').slice(0,200); }
    if(cat==='gratuit') return 'Le service IA gratuit est momentanément indisponible. Réessaie dans un instant, ou reformule ta question.';
    return '**Le serveur IA de Brio n’a pas pu répondre** : '+(e.why||ERR_TXT[cat]||cat)+'. Ton abonnement n’est pas modifié.'+(cat==='auth'?' Déconnecte-toi puis reconnecte-toi, puis réessaie.':cat==='quota'?' Le quota se renouvelle chaque jour.':' Réessaie dans un instant.')+' [Réessayer](#brio-reessayer)\n\n> Détails : HTTP '+(d.status||'—')+(d.quota?' · quota '+d.quota:'')+(d.server?' · serveur '+d.server:' · version serveur inconnue')+(d.front?' · page v'+d.front:'')+(d.detail?' · '+String(d.detail).replace(/[<>]/g,'').slice(0,160):''); }
  /* réponse entièrement locale (étude de fonction, physique) quand le fournisseur est indisponible */
  function brioLocalAnswer(text){ var C=window.BrioCognition, cg=window._pbCog||{entities:[]}; if(!C) return null; var fn=(cg.entities||[]).filter(function(e){ return e.type==='fonction'; })[0];
    if(fn && /(etud|étud|variation|extrem|tableau|asymptot|limite|d[ée]riv|tangente|courbe|compar)/i.test(text)){ var pk=C.facts(fn); if(!pk) return null; var F=function(k){ return pk.facts.filter(function(f){ return f.kind===k; }); }, L=['**Étude calculée par Brio** — '+fn.label, '## Domaine', F('domaine').map(function(f){ return f.text; }).join(' ')+(F('numerateur').length?' '+F('numerateur').map(function(f){ return f.text; }).join(' ; ')+'.':'')];
      L.push('## Limites et asymptotes', F('limg').concat(F('limd')).map(function(f){ return '- '+f.text; }).join('\n')+'\n'+F('liminf').map(function(f){ return '- '+f.text; }).join('\n')+'\n'+F('av').concat(F('ao'),F('ah'),F('trou')).map(function(f){ return '- '+f.text; }).join('\n'));
      if(F('decomposition').length) L.push('## Décomposition', F('decomposition')[0].text);
      L.push('## Dérivée', F('derivee')[0].text, '## Variations', F('variation').map(function(f){ return '- '+f.text; }).join('\n')+'\n'+F('extremum').map(function(f){ return '- '+f.text; }).join('\n'), '## Courbe et tangente', 'La courbe, ses asymptotes et une tangente mobile sont calculées ci-dessous.'); return L.join('\n\n'); }
    if((cg.entities||[]).some(function(e){ return e.type==='probleme_tec'; }) || brioPhysOf(text)) return '**Résolution calculée par Brio** (théorème de l’énergie cinétique).';
    return null; }
  function brioRegistry(c){ var C=window.BrioCognition; if(!C) return null; var reg=C.newRegistry(c&&c.id); (c&&c.msgs||[]).forEach(function(m,i){ if(!m || m.role!=='user' || m.media) return; if(!m.id) m.id='m'+i; try{ C.register(reg, C.extract(String(m.content||''),{messageId:m.id, source:'user'})); }catch(_){} }); return reg; }
  function brioStudyOf(q, ent){ var VP=window.BrioVPlan; if(!VP||!q) return null; var t=String(q); if(!/(etud|étud|variation|extrem|tableau|sens de variation|signe de la d[ée]riv|asymptot|limite|parabole|second degr|discriminant|racines|d[ée]compos|d[ée]riv|tangente|compar)/i.test(t)) return null; var ex=VP.exprsIn(t); if(!ex.length && ent && ent.type==='fonction') ex=[{nom:ent.symbol, expr:ent.expression}]; if(!ex.length) return null; var st=VP.study(ex[0].expr,ex[0].nom); if(!st) return null;
    var V=VP.vspecOf(st); if(VP.vspecCheck(V).length) return null; var M=VP.fnModel(ex[0].expr), nm=ex[0].nom;
    var facts=['domaine : '+(M.props.poles.concat(M.props.trous).length?'ℝ privé de '+M.props.poles.concat(M.props.trous).join(' et '):'ℝ'), 'signe de '+nm+'′ par intervalle : '+V.signs.map(function(x){ return x.signe; }).join(' '), 'extremums : '+(V.extrema.length?V.extrema.map(function(e){ return e.kind+' '+e.val+' en x = '+V.breakpoints[e.at].x; }).join(' ; '):'aucun'), M.props.trous.length?'discontinuité amovible (pas d’asymptote) en x = '+M.props.trous.join(', '):''].filter(Boolean).join(' ; ');
    var calc=st.calc, extra=[]; try{ extra=(VP.visualPlan?VP.visualPlan(ex[0].expr, nm):[]); }catch(_){}
    /* v254 : fonction rationnelle → courbe EXACTE (expression d'origine), asymptotes, extremums, point et tangente mobiles (brio-visgen) au lieu d'une simple courbe */
    var fsc=null; try{ if(window.BrioVisGen && st.Q0.length>1) fsc=window.BrioVisGen.functionScene({ id:(ent&&ent.symbol===nm&&ent.id)||nm+'1', type:'fonction', symbol:nm, expression:ex[0].expr, label:nm+'(x) = '+st.txt }); }catch(_){}
    var hasScene=extra.some(function(x){ return x.spec.kind==='scene'; })||!!fsc, orig='('+VP._ptxt(st.P0,'txt')+')/('+VP._ptxt(st.Q0,'txt')+')';
    var figs=[{section:'variations', head:'**Tableau de variations calculé par Brio**', spec:{version:1,kind:'variations',title:'Tableau de variations de '+nm,expr:calc,vspec:V}}];
    if(fsc) figs.push({section:/tangente/i.test(t)?'tangente':'courbe', spec:fsc}); else if(!hasScene) figs.push({section:'courbe', spec:{version:1,kind:'plot',title:'Courbe de '+nm,xmin:st.win.x[0],xmax:st.win.x[1],ymin:st.win.y[0],ymax:st.win.y[1],objects:[{type:'function',id:nm,expr:st.Q0.length>1?orig:calc,label:nm+'(x) = '+String(ex[0].expr).replace(/\^2/g,'²').replace(/\^3/g,'³').replace(/\*/g,'')}]}});   /* v255.1 : légende = expression de l'énoncé (pas sa forme développée) */
    extra.forEach(function(x){ figs.push({section:x.section||'courbe', spec:x.spec}); });
    return { facts:facts, figs:figs, name:nm, expr:ex[0].expr, noPlot:hasScene, vis:figs[0].spec, plot:figs[1]&&figs[1].spec, extra:extra.map(function(x){ return x.spec; }) }; }
  /* v251 : export Markdown — chaque figure Brio devient une image SVG STATIQUE intégrée (l'interaction n'est pas exportable : c'est dit) */
  async function brioMdFigures(md){ md=String(md||''); if(md.indexOf('```brio-visual')<0) return md; try{ await ensureVisual(); }catch(_){} var V=window.BrioVisual; if(!V) return md;
    return md.replace(/```brio-visual\s*\n([\s\S]*?)```/g,function(m0,js){ try{ var host=document.createElement('figure'); host.style.cssText='position:absolute;left:-9999px;width:640px'; document.body.appendChild(host); var r=V.render(js,host), svg=host.querySelector('svg'); var cap=(host.querySelector('figcaption')||{}).textContent||''; var title=(host.querySelector('.bv-title')||{}).textContent||'Figure Brio';
      if(!r||!r.ok||!svg){ host.remove(); return '> Figure non exportable.'; } var cl=svg.cloneNode(true); cl.setAttribute('xmlns','http://www.w3.org/2000/svg'); cl.setAttribute('style','background:#fff;color:#1d1b24;font-family:sans-serif'); [].forEach.call(cl.querySelectorAll('text'),function(t){ if(!t.getAttribute('fill')) t.setAttribute('fill','#1d1b24'); }); [].forEach.call(cl.querySelectorAll('[stroke="currentColor"]'),function(x){ x.setAttribute('stroke','#1d1b24'); });
      var xml=new XMLSerializer().serializeToString(cl), b64=btoa(unescape(encodeURIComponent(xml))); host.remove();
      return '**'+title.replace(/[*_]/g,'')+'**\n\n![' + title.replace(/[\[\]]/g,'') + '](data:image/svg+xml;base64,' + b64 + ')\n\n_' + cap.replace(/_/g,' ') + ' — image statique (les curseurs interactifs restent dans Brio)._'; }catch(_){ return '> Figure non exportable.'; } }); }
  function agVideoTopic(d, c, text){ var t='SUJET EXACT : '+d.sujet+(d.expressions&&d.expressions.length?'\nEXPRESSIONS : '+d.expressions.map(function(e){ return e.nom+'(x) = '+e.expr; }).join(' ; '):'')+'\nDEMANDE DE L’ÉLÈVE : '+String(text||'').slice(0,300);
    var msgs=(c&&c.msgs)||[]; (d.refs||[]).forEach(function(r){ var m=msgs[r.index]; if(m&&m.content) t+='\nCONTEXTE (message '+(r.role==='user'?'de l’élève':'de Brio')+') : '+String(m.content).slice(0,1500); }); return t+'\nNe change jamais de sujet ; aucun exercice sur une autre fonction ou une autre notion.'; }
  async function agVideoBVS(userText, course, subjHint){ var VS=window.BrioVScript; if(!VS || typeof window.PB_rawAI!=='function') return null;
    try{ if(localStorage.getItem('brio_bvs_off')==='1') return null; }catch(_){}
    var ch=null; try{ ch=window.BrioIntel&&window.BrioIntel.chapterOf(String(userText||'')+' '+(course&&course.title||'')); }catch(_){}
    var subj=(course&&course.subj)||(ch?ch.split(':')[0]:'')||subjHint||'';   /* v250 : matière du dossier (« parallélogramme » → maths) */ if(!/^(maths|pc)$/.test(subj) || /[؀-ۿ]/.test(userText||'')) return null;
    var ctx=''; try{ ctx=window.BrioIntel?window.BrioIntel.context(userText):''; }catch(_){}
    var opt={ compile: window.BrioVideo&&window.BrioVideo.compile }, msgs=[{role:'system',content:VS.prompt(userText, ctx)},{role:'user',content:String(userText||'').slice(0,600)+(course&&course.text?'\n\nCOURS DE RÉFÉRENCE (source de vérité) :\n'+String(course.text).slice(0,5000):'')}];
    var t0=Date.now(), sc=null, v=null, tries=0; window.__bvsLast={ tries:0 };
    for(tries=1; tries<=2; tries++){ var raw=''; try{ raw=await window.PB_rawAI(msgs,{json:true,temperature:0.35,feature:'video'}); }catch(_){ break; }
      sc=VS.parse(raw); v=sc?VS.validate(sc,opt):{ok:false,errors:['réponse non JSON']}; if(v.ok) break;
      msgs=msgs.concat([{role:'assistant',content:String(raw||'').slice(0,12000)},{role:'user',content:'Ton scénario a été REFUSÉ par le validateur de Brio. Corrige exactement ces points et renvoie le JSON complet, rien d’autre :\n- '+v.errors.slice(0,12).join('\n- ')}]); }
    window.__bvsLast={ tries:Math.min(tries,2), ok:!!(v&&v.ok), ms:Date.now()-t0, errors:v?v.errors:[], warnings:v?v.warnings:[], stats:v?v.stats:null };
    if(!v || !v.ok) return null; sc.chapitre=sc.chapitre||ch||undefined; return { sc:sc, slides:VS.compile(sc) }; }
  async function agVideoStrict(draft, userText, lang, course, sec){
    if(typeof window.PB_rawAI!=='function') return null; var ar=lang==='ar', budget=sec?Math.round(sec*(ar?2.0:2.3)):0;
    var sys='Tu es scénariste pédagogique de vidéos de cours (1ère Bac, Maroc). Réponds UNIQUEMENT par un objet JSON valide (aucun texte autour, aucun Markdown). '+'En français, la narration TUTOIE toujours l\'élève (tu, jamais vous). '+'N\'annonce jamais de durée précise (« en 20 secondes »…) : « En bref », « L\'essentiel ». '
      +'Schéma : {"title":"…","lang":"'+lang+'","scenes":[{"kind":"intro|cours|exemple|exercice|correction|conclusion|outro","screenTitle":"titre éditorial court (6 mots max)","screenBullets":["2 à 3 points très courts"],"narration":"texte à DIRE uniquement","visualType":"photo_cinematic|concept_visual|timeline_animated|mindmap_diagram|science_simulation|formula_spotlight|quiz_card|none","photo":"2-4 mots-clés EN ANGLAIS pour une photo libre (photo_cinematic / concept_visual ; recommandé pour toute scène hors maths-physique)","timeline":[{"date":"1905","label":"…"}],"mindmap":{"centre":"…","causes":["…"],"consequences":["…"]},"formula":"LaTeX (maths/physique seulement)","quiz":{"q":"…","choices":["…","…","…","…"],"ans":0,"exp":"…"}}]}. '
      +'INTERDITS : tout texte méta (« Script », « Scénario », « Narrateur », « Voix off », « Introduction : », « Partie principale »), tout conseil de montage, de logiciel ou de musique, les symboles ** --- # et les guillemets autour d\'une narration. La narration ne lit jamais le titre de section. '
      +'visualType : science_simulation et formula_spotlight UNIQUEMENT si la leçon est de maths ou de physique-chimie ; pour l\'histoire, la géographie, l\'éducation islamique, la langue ou la philosophie : timeline_animated (dates exactes), mindmap_diagram (causes/axes/conséquences), photo_cinematic ou none. '
      +'Termine par une scène quiz_card (une question de compréhension). Vérifie l\'orthographe (français et arabe). '
      +(budget?'BUDGET STRICT : au total '+Math.round(budget*0.8)+' à '+budget+' mots de narration (durée ≈ '+sec+' s), '+(sec<=35?'3 à 4':sec<=70?'5 à 6':'7 à 9')+' scènes. ':'')
      +(ar?'Rédige TOUT en العربية الفصحى السليمة ; dans "narration" ajoute un تشكيل خفيف sur les mots ambigus. ':'')
      +(course&&course.text?'SOURCE DE VÉRITÉ ABSOLUE — cours officiel Brio « '+course.title+' » : mêmes notions, dates, définitions, formules et preuves ; aucune contradiction ni omission majeure. Toute DATE, tout chiffre, tout nom propre doit venir de ce cours (ou être un fait certain qui ne le contredit pas) ; en cas de doute, n\'écris PAS de date. Ne confonds jamais deux événements proches (ex. une crise et le traité qui la suit).\n'+String(course.text).slice(0,7000):'');
    var raw=''; try{ raw=await window.PB_rawAI([{role:'system',content:sys},{role:'user',content:'Demande de l\'élève : '+String(userText||'').slice(0,600)+'\n\nBrouillon à transformer (ne garde que le contenu pédagogique) :\n'+String(draft||'').slice(0,9000)}],{json:true,temperature:0.4}); }catch(_){ return null; }
    var j=agJson(raw), sc=j&&(j.scenes||j.slides||(Array.isArray(j)?j:null)); if(!Array.isArray(sc)) return null;
    return sc.map(function(x){ if(!x) return null; var o={kind:x.kind||'cours', t:String(x.screenTitle||x.t||''), p:(x.screenBullets||x.p||[]).map(String).slice(0,3), say:String(x.narration||x.say||''), visualType:x.visualType||''};
      ['photo','timeline','mindmap','formula','quiz'].forEach(function(k){ if(x[k]) o[k]=x[k]; });
      /* v250 : la frise et la carte des causes fournies par le scénariste étaient perdues à la normalisation des diapositives (remplacées par une illustration générique) → converties ici au format visuel du moteur */
      var vs=function(t){ return String(t==null?'':t).replace(/[;=\n]/g,' ').replace(/\s+/g,' ').trim().slice(0,60); };
      if(x.visualType==='timeline_animated' && Array.isArray(x.timeline) && x.timeline.length>=2) o.v='frise ; '+x.timeline.slice(0,6).map(function(e){ return vs(e.date||e.d||e[0])+'='+vs(e.label||e.l||e[1]); }).join(' ; ');
      if(x.visualType==='mindmap_diagram' && x.mindmap && typeof x.mindmap==='object'){ var mm=x.mindmap; o.v='schema ; centre='+vs(mm.centre||mm.center||o.t)+[].concat((mm.causes||[]).slice(0,4).map(function(c){ return ' ; cause='+vs(c); }),(mm.consequences||mm.effets||[]).slice(0,4).map(function(c){ return ' ; consequence='+vs(c); })).join(''); } if(x.visualType==='quiz_card'&&x.quiz&&x.quiz.q){ o.kind='question'; o.q={q:String(x.quiz.q),choices:(x.quiz.choices||x.quiz.choix||[]).map(String),ans:+x.quiz.ans||0,exp:String(x.quiz.exp||'')}; }
      return o; }).filter(function(o){ return o&&(o.say||o.q||o.p.length); }); }
  // ---------- VIDÉO DE PRÉSENTATION du site (vraies pages animées + musique douce + voix off) ----------
  // Scènes fixes : chaque scène montre une vraie capture d'une page, avec un panneau de texte animé.
  var BRIO_PROMO=[
    {img:'', kind:'intro', eyebrow:'', title:'Brio', tag:'Ton assistant pour viser l’excellence au Bac',
     say:'Brio. Ton assistant tout-en-un pour préparer le Baccalauréat Sciences Maths, et viser l’excellence.'},
    {img:'promo/accueil.jpg', eyebrow:'TON ESPACE', title:'Tout au même endroit', tag:'Cours, exercices, QCM et suivi, réunis.',
     bullets:['Programme officiel complet','Plus de 800 questions auto-corrigées','Un vrai suivi de tes progrès'],
     say:'Dès l’accueil, tout est réuni : le programme officiel complet, des milliers d’exercices corrigés, et un suivi clair de ta progression.'},
    {img:'promo/tuteur.jpg', eyebrow:'LE TUTEUR IA', title:'Un prof particulier, 24h/24', tag:'Pose ta question, envoie une photo, écoute la réponse.',
     bullets:['Explications étape par étape','Corrige ta copie prise en photo','Répond à l’écrit et à l’oral'],
     say:'Au cœur de Brio, un tuteur intelligent, disponible à toute heure. Pose ta question, envoie la photo d’un exercice, et reçois une explication claire, pas à pas.'},
    {img:'promo/cours.jpg', eyebrow:'LES COURS', title:'Tout le programme, clair', tag:'Des leçons structurées, matière par matière.',
     bullets:['Cours illustrés et exemples','Exercices corrigés progressifs','Écoute en audio ou revois en vidéo'],
     say:'Chaque matière est expliquée simplement : des cours structurés, des exemples, et des exercices corrigés, que tu peux même écouter, ou revoir en vidéo.'},
    {img:'promo/qcm.jpg', eyebrow:'LES QCM', title:'Teste-toi vraiment', tag:'Plus de 800 questions auto-corrigées.',
     bullets:['Un QCM différent à chaque fois','Correction et explication immédiates','Mode examen chronométré'],
     say:'Mets-toi à l’épreuve avec plus de huit cents questions. Le site corrige, explique, et compte ton score, pour que tu progresses à chaque essai.'},
    {img:'promo/cartes.jpg', eyebrow:'LES CARTES', title:'Mémorise pour de bon', tag:'La répétition espacée qui ancre tout.',
     bullets:['Formules, définitions et dates','Revues juste au bon moment','Simple et redoutablement efficace'],
     say:'Avec les cartes à répétition espacée, formules et définitions se gravent dans ta mémoire, revues juste au bon moment.'},
    {img:'promo/outils.jpg', eyebrow:'LES OUTILS', title:'Des outils malins', tag:'Calcule, convertis, cherche une notion.',
     bullets:['Calcul de moyenne au vrai coefficient','Formulaire et tableau périodique','Recherche de n’importe quelle notion'],
     say:'Calcule ta moyenne avec les vrais coefficients, retrouve toutes les formules, et explore le tableau périodique : les bons outils, toujours à portée de main.'},
    {img:'promo/examens.jpg', eyebrow:'LES EXAMENS', title:'Comme le jour J', tag:'Régionaux blancs, au format officiel.',
     bullets:['Vrais sujets et examens blancs','Corrigés détaillés','En conditions chronométrées'],
     say:'Entraîne-toi dans les conditions de l’examen : des régionaux blancs au format officiel, chronométrés, avec leur correction détaillée.'},
    {img:'promo/progres.jpg', eyebrow:'TA PROGRESSION', title:'Garde le cap', tag:'Ta régularité et tes points, suivis.',
     bullets:['Progression par chapitre','Minuteur d’étude et carnet d’erreurs','Ta série de jours à ne pas casser'],
     say:'Brio suit ta progression, chapitre par chapitre, t’aide à rester régulier, et transforme chaque effort en points gagnés.'},
    {img:'promo/premium.jpg', eyebrow:'PREMIUM', title:'Passe à la vitesse supérieure', tag:'Une IA plus puissante, sans aucune limite.',
     bullets:['Messages illimités','Réponses plus précises et détaillées','Échecs et éditeur de code en bonus'],
     say:'Et pour aller plus loin, Premium t’offre une intelligence encore plus puissante, des messages illimités, et des bonus, comme les échecs et l’éditeur de code.'},
    {img:'', kind:'outro', title:'Prêt à viser plus haut ?', tag:'plan-de-bataille1.pages.dev',
     say:'Prêt à viser plus haut ? Rejoins Brio, et construis ta réussite, un chapitre à la fois.'}
  ];
  // Nappe musicale douce et discrète, synthétisée (aucun fichier, aucun droit d'auteur) — passe sous la voix off.
  function brioBgMusic(ac, dests, startAt, dur){
    // Nappe douce + petit arpège « cloche » — dans le MÉDIUM (audible sur haut-parleur de téléphone),
    // nettement sous la voix off. (L'ancienne version jouait une octave trop bas et trop faible : inaudible.)
    var master=ac.createGain(); master.gain.value=0.0001;
    var lp=ac.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=2200; lp.Q.value=0.3;
    master.connect(lp); (dests||[]).forEach(function(d){ try{ lp.connect(d); }catch(_){} });
    var vol=0.17, end=startAt+dur;
    master.gain.setValueAtTime(0.0001,startAt);
    master.gain.exponentialRampToValueAtTime(vol, startAt+2.2);
    master.gain.setValueAtTime(vol, Math.max(startAt+2.2, end-3));
    master.gain.exponentialRampToValueAtTime(0.0001, end);
    // progression douce en La mineur : Am – F – C – G (dans le médium, chaud mais présent)
    var chords=[[220.00,261.63,329.63],[174.61,220.00,261.63],[196.00,246.94,329.63],[196.00,246.94,293.66]];
    var step=7.2, nCh=Math.ceil(dur/step);
    var pad=ac.createGain(); pad.gain.value=0.5; pad.connect(master);
    for(var c=0;c<nCh;c++){ var ch=chords[c%chords.length], cs=startAt+c*step, cd=Math.min(step, end-cs)+0.8;
      if(cd<=0.3) break;
      var cg=ac.createGain(); cg.gain.value=0; cg.connect(pad);
      cg.gain.setValueAtTime(0,cs); cg.gain.linearRampToValueAtTime(1, cs+1.2);
      cg.gain.setValueAtTime(1, Math.max(cs+1.2, cs+cd-1.4)); cg.gain.linearRampToValueAtTime(0, cs+cd);
      for(var n=0;n<ch.length;n++){ var o=ac.createOscillator(); o.type=(n===0?'triangle':'sine'); o.frequency.value=ch[n];
        var og=ac.createGain(); og.gain.value=(n===0?0.42:0.3); o.connect(og); og.connect(cg);
        try{ o.start(cs); o.stop(cs+cd+0.05); }catch(_){} }
      // arpège « cloche » doux (une octave au-dessus) pour un vrai côté musical
      var bell=ac.createGain(); bell.gain.value=0.6; bell.connect(master);
      for(var k=0;k<4;k++){ var bt=cs+0.3+k*1.5; if(bt>=cs+cd-0.2||bt>=end) break;
        var bo=ac.createOscillator(); bo.type='sine'; bo.frequency.value=ch[k%ch.length]*2;
        var bg=ac.createGain(); bg.gain.setValueAtTime(0.0001,bt); bg.gain.exponentialRampToValueAtTime(0.5,bt+0.04); bg.gain.exponentialRampToValueAtTime(0.0001, bt+1.1);
        bo.connect(bg); bg.connect(bell); try{ bo.start(bt); bo.stop(bt+1.2); }catch(_){} }
    }
  }
  function brioPromoBg(ctx,W,H){
    var g=ctx.createLinearGradient(0,0,W,H); g.addColorStop(0,'#141027'); g.addColorStop(0.55,'#1b1640'); g.addColorStop(1,'#241a4d');
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    ctx.save(); ctx.globalAlpha=0.11; ctx.fillStyle='#7c5cff'; ctx.beginPath(); ctx.arc(W*0.16,H*0.14,260,0,7); ctx.fill();
    ctx.globalAlpha=0.08; ctx.fillStyle='#4b3fa7'; ctx.beginPath(); ctx.arc(W*0.9,H*0.88,330,0,7); ctx.fill(); ctx.restore();
  }
  function brioPromoDots(ctx,W,idx,total){ var dgap=17, dx0=W-72-(total-1)*dgap;
    for(var d=0;d<total;d++){ ctx.beginPath(); ctx.fillStyle=(d===idx)?'#ffd36b':'rgba(255,255,255,.26)'; ctx.arc(dx0+d*dgap, 62, d===idx?6:4, 0,7); ctx.fill(); } }
  function brioDrawPromo(ctx,W,H,scene,idx,total,prog,lang,assets){
    var ease=function(x){ x=Math.max(0,Math.min(1,x)); return 1-Math.pow(1-x,3); };
    var easeIO=function(x){ x=Math.max(0,Math.min(1,x)); return x<0.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2; };
    brioPromoBg(ctx,W,H);
    ctx.textAlign='left'; try{ctx.direction='ltr';}catch(_){}
    ctx.font='800 28px system-ui,Segoe UI,sans-serif'; ctx.fillStyle='#ffd36b'; ctx.fillText('✦ Brio', 72, 70);
    brioPromoDots(ctx,W,idx,total);
    if(scene.kind==='intro'||scene.kind==='outro'){
      var a=ease(Math.min(1,prog/0.45)), up=(1-a)*34; ctx.save(); ctx.globalAlpha=a; ctx.textAlign='center';
      var cy=H/2;
      if(scene.kind==='intro'){ ctx.font='900 104px system-ui,Segoe UI,sans-serif'; ctx.fillStyle='#ffd36b'; ctx.fillText('✦', W/2, cy-96-up); }
      ctx.fillStyle='#fff'; ctx.font='800 '+(scene.kind==='intro'?86:62)+'px Newsreader,Georgia,serif';
      var tl=brioWrap(ctx, scene.title||'', W-260), ty=cy-(scene.kind==='intro'?6:36)-up;
      for(var i=0;i<tl.length;i++){ ctx.fillText(tl[i], W/2, ty); ty+=(scene.kind==='intro'?92:68); }
      if(scene.tag){ ctx.font='500 30px system-ui,Segoe UI,sans-serif';
        if(scene.kind==='outro'){ var pw=ctx.measureText(scene.tag).width+58; ctx.globalAlpha=a*0.16; ctx.fillStyle='#ffd36b'; brioRound(ctx,W/2-pw/2,ty+4,pw,56,28); ctx.fill(); ctx.globalAlpha=a; ctx.strokeStyle='#ffd36b'; ctx.lineWidth=1.5; brioRound(ctx,W/2-pw/2,ty+4,pw,56,28); ctx.stroke(); ctx.fillStyle='#ffe9a8'; ctx.fillText('🔗 '+scene.tag, W/2, ty+40); }
        else { ctx.fillStyle='rgba(255,255,255,.82)'; ctx.fillText(scene.tag, W/2, ty+8); } }
      ctx.restore(); return;
    }
    // scène de contenu : téléphone (droite) + panneau de texte (gauche)
    var PW=306, PH=624, px=W-96-PW, py=(H-PH)/2+4;
    var pin=ease(Math.min(1,prog/0.14)), poff=(1-pin)*70, PX=px+poff;
    ctx.save(); ctx.globalAlpha=pin;
    ctx.fillStyle='#07070d'; brioRound(ctx,PX-8,py-8,PW+16,PH+16,42); ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.12)'; ctx.lineWidth=2; brioRound(ctx,PX-8,py-8,PW+16,PH+16,42); ctx.stroke();
    var sx=PX+6, sy=py+6, sw=PW-12, sh=PH-12;
    ctx.save(); brioRound(ctx,sx,sy,sw,sh,30); ctx.clip(); ctx.fillStyle='#0d0b16'; ctx.fillRect(sx,sy,sw,sh);
    var img=assets && scene.img && assets[scene.img];
    if(img && img.width){ var kb=1+0.05*easeIO(prog), dw=sw*kb, scale=dw/img.width, dh=img.height*scale,
        maxScroll=Math.max(0,dh-sh), scrollY=maxScroll*easeIO(prog), ox=sx-(dw-sw)/2;
      try{ ctx.drawImage(img, ox, sy-scrollY, dw, dh); }catch(_){} }
    ctx.restore();
    ctx.fillStyle='#07070d'; brioRound(ctx, PX+PW/2-46, py+4, 92, 20, 10); ctx.fill();
    ctx.restore();
    var tx=84, tw=px-84-54;
    var ea=ease(Math.min(1,(prog-0.04)/0.14)); ctx.save(); ctx.globalAlpha=ea; ctx.textAlign='left';
    ctx.font='800 19px system-ui,sans-serif'; ctx.fillStyle='#ffd36b'; ctx.fillText('✦ '+(scene.eyebrow||'DÉCOUVRE'), tx, 150); ctx.restore();
    var ta=ease(Math.min(1,(prog-0.06)/0.16)), tdx=(1-ta)*-22; ctx.save(); ctx.globalAlpha=ta; ctx.fillStyle='#fff'; ctx.font='800 52px Newsreader,Georgia,serif';
    var tl2=brioWrap(ctx, scene.title||'', tw), yy=198; for(var i2=0;i2<tl2.length;i2++){ ctx.fillText(tl2[i2], tx+tdx, yy); yy+=60; } ctx.restore(); yy+=8;
    if(scene.tag){ var ga=ease(Math.min(1,(prog-0.12)/0.16)); ctx.save(); ctx.globalAlpha=ga; ctx.fillStyle='rgba(255,255,255,.78)'; ctx.font='400 28px system-ui,Segoe UI,sans-serif';
      var gl=brioWrap(ctx, scene.tag, tw); for(var g2=0;g2<gl.length;g2++){ ctx.fillText(gl[g2], tx, yy); yy+=38; } ctx.restore(); yy+=20; }
    var bs=scene.bullets||[];
    for(var k=0;k<bs.length;k++){ var start=0.26+0.52*(k/(bs.length+0.3)), a2=ease((prog-start)/0.16); if(a2<=0.02) continue;
      var bdx=(1-a2)*-18; ctx.save(); ctx.globalAlpha=Math.min(1,a2);
      ctx.fillStyle='#86e3ad'; ctx.font='700 26px system-ui,sans-serif'; ctx.fillText('✓', tx+bdx, yy);
      ctx.fillStyle='rgba(255,255,255,.95)'; ctx.font='500 27px system-ui,Segoe UI,sans-serif';
      var bl=brioWrap(ctx, bs[k], tw-46), byy=yy; for(var b2=0;b2<bl.length;b2++){ ctx.fillText(bl[b2], tx+42+bdx, byy); byy+=36; }
      ctx.restore(); yy=byy+16; }
  }
  function brioPreloadImgs(urls){ return Promise.all((urls||[]).map(function(u){ return new Promise(function(res){ var im=new Image(); im.onload=function(){ res([u,im]); }; im.onerror=function(){ res([u,null]); }; im.src=u; }); })).then(function(pairs){ var m={}; pairs.forEach(function(p){ if(p[1]) m[p[0]]=p[1]; }); return m; }); }
  function brioPromoBuild(el, media){
    var titre=(media&&media.title||'Brio — Vidéo de présentation').toString();
    var head='<div class="bm-head">🎬 '+esc(titre)+'</div>';
    if(!brioVideoSupported()){ el.innerHTML=head+'<div class="bm-note">La création vidéo n’est pas disponible sur ce navigateur (souvent iPhone). Ouvre Brio sur un ordinateur ou sur Android pour générer la vidéo de présentation.</div>'; return; }
    var scenes=BRIO_PROMO;
    var _w=0; scenes.forEach(function(s){ _w+=String(s.say||'').split(/\s+/).filter(Boolean).length; });
    var estSec=Math.round(_w/145*60 + scenes.length*1.2), estTxt=estSec<90?('~'+estSec+' s'):('~'+Math.round(estSec/60)+' min');
    el.innerHTML=head+'<div class="bm-note">Vidéo de présentation de Brio · '+scenes.length+' scènes avec les vraies pages animées, musique douce en fond et voix off (avec pauses) · durée '+estTxt+'. La création se fait en temps réel — <b>garde cet onglet au premier plan</b> jusqu’à la fin.</div><button class="bm-btn" type="button">▶ Générer la vidéo</button>';
    var btn=el.querySelector('.bm-btn');
    btn.addEventListener('click',function(){
      el.innerHTML=head+'<div class="bm-stat"><span class="bm-spin"></span> <span class="bm-msg">Chargement des pages…</span></div><div class="bm-bar"><i></i></div>';
      var bar=el.querySelector('.bm-bar>i'), msg=el.querySelector('.bm-msg');
      var urls=scenes.map(function(s){return s.img;}).filter(Boolean);
      brioPreloadImgs(urls).then(function(assets){ if(msg) msg.textContent='Préparation de la voix…';
        return brioMakeVideo(scenes.map(function(s){ return {t:s.title,p:[],say:s.say,kind:s.kind||'',img:s.img||'',title:s.title,tag:s.tag,bullets:s.bullets||[],eyebrow:s.eyebrow||''}; }), 'fr', titre,
          function(p){ if(bar)bar.style.width=Math.round(p*100)+'%'; if(msg){ msg.textContent=p<0.4?'Préparation de la voix…':'Enregistrement de la vidéo…'; } },
          {draw:brioDrawPromo, music:true, gap:1.15, assets:assets, silentOnFail:true}); })
      .then(function(out){ var url=URL.createObjectURL(out.blob), ext=out.mime.indexOf('mp4')>=0?'mp4':'webm', fn=brioSafeName(titre)+'.'+ext;
        el.innerHTML=head+'<video class="bm-video" controls playsinline preload="metadata" src="'+url+'"></video><button class="bm-dl" type="button">⬇ Télécharger la vidéo ('+ext.toUpperCase()+')</button>';
        el.querySelector('.bm-dl').addEventListener('click',function(){ try{ agDownload(out.blob,fn); toast('Vidéo enregistrée.'); }catch(_){} }); })
      .catch(function(){ el.innerHTML=head+'<div class="bm-note">La création de la vidéo a échoué (réseau ou navigateur). Réessaie en gardant l’onglet ouvert et au premier plan.</div>'; });
    });
  }
  // ---------- CARTE MENTALE (mind map) — SVG élégant, persistant, téléchargeable ----------
  function brioMmEsc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function brioMmWrap(s,n){ s=String(s||'').trim(); var w=s.split(/\s+/),out=[],cur=''; for(var i=0;i<w.length;i++){ var t=cur?cur+' '+w[i]:w[i]; if(t.length>n&&cur){ out.push(cur); cur=w[i]; } else cur=t; } if(cur) out.push(cur); return out.length?out:['']; }
  // Construit une carte mentale SVG : thème central + branches (gauche/droite) + sous-points.
  function brioMindmapSVG(centre, branches, lang){ var ar=(lang==='ar');
    // Palette locale (définie ici pour éviter toute dépendance à l'ordre d'initialisation).
    var BRIO_MM_COLORS=['#4b3fa7','#1f9d55','#c2410c','#0369a1','#9d174d','#7c5cff','#a16207','#0f766e'];
    branches=(branches||[]).filter(function(b){ return b && (b.t||(b.sous&&b.sous.length)); });
    if(!branches.length) return '';
    // Nettoie les maths ($…$ -> Unicode) dans le thème, les branches et les sous-points.
    centre=brioInlineMath(centre||'');
    branches=branches.map(function(b){ return { t:brioInlineMath(b.t||''), sous:(b.sous||[]).slice(0,5).map(function(x){ return brioInlineMath(String(x)); }) }; });
    var W=1160, bw=310, GAP=24, cx=W/2;
    function tLines(b){ return brioMmWrap(b.t||'',24); }
    function sLines(su){ return brioMmWrap(su,32); }
    function blockH(b){ var sl=0; (b.sous||[]).forEach(function(su){ sl+=sLines(su).length; }); return 30 + tLines(b).length*25 + 6 + sl*21 + 14; }
    var left=[],right=[]; branches.forEach(function(b,i){ (i%2===0?right:left).push(b); });
    function sideH(list){ var h=0; list.forEach(function(b){ h+=blockH(b); }); return h+GAP*Math.max(0,list.length-1); }
    var H=Math.max(360, Math.max(sideH(left),sideH(right))+80), cy=H/2;
    var parts=[];
    parts.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" font-family="system-ui,Segoe UI,Arial,sans-serif" width="100%">');
    parts.push('<defs><linearGradient id="bmmC" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2350"/><stop offset="1" stop-color="#4b3fa7"/></linearGradient></defs>');
    // branches + connecteurs — empilées par hauteur réelle (plus de chevauchement)
    function side(list,isRight){ var total=sideH(list), yTop=cy-total/2;
      for(var i=0;i<list.length;i++){ var b=list[i]; var col=BRIO_MM_COLORS[(branches.indexOf(b))%BRIO_MM_COLORS.length];
        var bh=blockH(b), by=yTop, yc=by+bh/2;
        var bx=isRight?(cx+150):(cx-150-bw);
        var ex=isRight?(cx+150):(cx-150), sx=isRight?(cx+70):(cx-70);
        parts.push('<path d="M '+sx+' '+cy+' C '+((sx+ex)/2)+' '+cy+', '+((sx+ex)/2)+' '+yc+', '+ex+' '+yc+'" stroke="'+col+'" stroke-width="3" fill="none" opacity=".55"/>');
        parts.push('<rect x="'+bx+'" y="'+by+'" rx="14" width="'+bw+'" height="'+bh+'" fill="'+col+'" fill-opacity=".14" stroke="'+col+'" stroke-width="2"/>');
        var accx=isRight?(bx+4):(bx+bw-10); parts.push('<rect x="'+accx+'" y="'+(by+8)+'" rx="3" width="6" height="'+(bh-16)+'" fill="'+col+'"/>');
        var padIn=22, tx=isRight?(bx+padIn):(bx+padIn), anch='start', dir=ar?' direction="rtl"':'';
        if(ar){ tx=bx+bw-padIn; anch='end'; }
        var ty=by+30, tl=tLines(b);
        for(var k=0;k<tl.length;k++){ parts.push('<text x="'+tx+'" y="'+ty+'" text-anchor="'+anch+'"'+dir+' font-size="20" font-weight="800" fill="currentColor">'+brioMmEsc(tl[k])+'</text>'); ty+=25; }
        ty+=6;
        (b.sous||[]).forEach(function(su){ var sl2=sLines(su); for(var m=0;m<sl2.length;m++){ var pre=(m===0?'• ':'   '); parts.push('<text x="'+tx+'" y="'+ty+'" text-anchor="'+anch+'"'+dir+' font-size="15.5" fill="currentColor" fill-opacity=".82">'+brioMmEsc(pre+sl2[m])+'</text>'); ty+=21; } });
        yTop += bh + GAP;
      } }
    side(right,true); side(left,false);
    // nœud central
    var cl=brioMmWrap(centre||'',16), ch=Math.max(70, cl.length*26+30), cw=230;
    parts.push('<rect x="'+(cx-cw/2)+'" y="'+(cy-ch/2)+'" rx="18" width="'+cw+'" height="'+ch+'" fill="url(#bmmC)"/>');
    var ccy=cy-(cl.length-1)*13;
    for(var q=0;q<cl.length;q++){ parts.push('<text x="'+cx+'" y="'+(ccy+q*26)+'" text-anchor="middle" font-size="22" font-weight="800" fill="#fff"'+(ar?' direction="rtl"':'')+'>'+brioMmEsc(cl[q])+'</text>'); }
    parts.push('</svg>');
    return parts.join(''); }
  function brioMindmapBuild(el, media){ var centre=(media.centre||media.title||'Carte').toString(), lang=media.lang||'fr', titre=(media.title||centre).toString().slice(0,80);
    var svg=''; try{ svg=brioMindmapSVG(centre, media.branches||[], lang); }catch(_){ svg=''; }
    var head='<div class="bm-head">🧠 '+esc(titre)+'</div>';
    if(!svg){ el.innerHTML=head+'<div class="bm-note">Carte mentale indisponible.</div>'; return; }
    el.innerHTML=head+'<div class="bm-mm">'+svg+'</div><button class="bm-dl" type="button">⬇ Télécharger (SVG)</button>';
    el.querySelector('.bm-dl').addEventListener('click',function(){ try{ var blob=new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n'+svg],{type:'image/svg+xml'}); agDownload(blob, brioSafeName(titre)+'.svg'); toast('Carte enregistrée.'); }catch(_){} }); }
  function agMmLabel(x){ if(x==null) return ''; if(typeof x==='string') return x; return (x.t||x.titre||x.title||x.label||x.nom||x.name||'').toString(); }
  /* v254 — VISUAL TRUTH GATE pour l'outil « figure » : d'abord la figure NATIVE calculée depuis l'entité (fonction, physique, trigonométrie) ;
     l'ancienne figure n'est acceptée que si son expression est celle de la conversation. Plus AUCUN repli sur la parabole d'exemple ax² + bx + c. */
  function agFigure(args,sourceText){ args=args||{}; var a={}; for(var k in args) a[k]=args[k];
    try{ var _cg=window._pbCog, _nat=window._pbNative; if(!_nat && window.BrioVisGen && window.BrioCognition){ var _rg=brioRegistry(cur()), _rs=window.BrioCognition.resolve(String(sourceText||''),_rg), _ex=window.BrioCognition.register(_rg, window.BrioCognition.extract(String(sourceText||''),{source:'user'})); var _en=_ex.length?_ex:(_rs.refs||[]).map(function(id){ return _rg.items.filter(function(x){ return x.id===id; })[0]; }).filter(Boolean); _nat=window.BrioVisGen.plan(String(sourceText||''),{entities:_en}); }
      if(_nat && _nat.length){ var _c=cur(); _c.msgs.push({role:'assistant',content:_nat.map(function(n){ return '```brio-visual\n'+JSON.stringify(n.spec)+'\n```'; }).join('\n\n')}); _c.t=Date.now(); save(); renderMsgs(); renderList(); try{ bev('visuel','Figure native : '+_nat.map(function(n){ return n.why; }).join(' ; ')); }catch(_){} return true; } }catch(_){}
    var _ents=(window._pbCog&&window._pbCog.all)||[];
    var ty=String(a.type||a.figure||'').toLowerCase(); if(!ty){ var src=String(sourceText||'').toLowerCase(); ty=/cercle|trigo/.test(src)?'trigo':/suite|toile|r[ée]curren/.test(src)?'suite':/projectile|trajectoire|tir\b|balisti/.test(src)?'projectile':'fonction'; } a.type=ty;
    if(/fonc/.test(ty)||ty==='fonction'){ a.type='fonction'; if(!a.f){ var m=String(sourceText||'').match(/\b[a-z]\s*\(\s*x\s*\)\s*=\s*([^,;\n?]+)/i); if(!m) return false; a.f=m[1].trim().replace(/²/g,'^2').replace(/³/g,'^3').replace(/[−–]/g,'-'); }
      /* la figure doit porter sur la fonction de la conversation, pas sur une famille d'exemple */
      if(_ents.length && window.BrioCognition){ var gt=window.BrioCognition.visualGate({f:String(a.f).replace(/^.*=/,''), params:a.params}, {entities:_ents}); if(!gt.ok){ try{ bev('visuel','Figure refusée : '+gt.reasons[0],'ignore'); console.log('[Brio] figure refusée : '+gt.reasons[0]); }catch(_){} return false; } } }
    if(window.BrioFig){ try{ window.BrioFig.compile(String(a.f||'x').replace(/^.*=/,''),['x'].concat(Object.keys(a.params||{}))); }catch(e){ if(a.type==='fonction') return false; } }
    var titre=String(a.titre||a.title||({fonction:'Figure interactive',suite:'Suite récurrente',trigo:'Cercle trigonométrique',projectile:'Mouvement d’un projectile'})[a.type]||'Figure interactive').slice(0,80); a.titre=titre;
    return brioMediaPush({kind:'figure',title:titre,args:a,lang:'fr'}, '📐 '+titre); }
  try{ window.agFigure=agFigure; }catch(_){}
  function agMindmap(args,sourceText){ args=args||{};
    var centre=(args.centre||args.central||args.theme||args.thème||args.sujet||args.racine||args.titre||args.title||'').toString().trim();
    var branches=args.branches||args.branch||args.noeuds||args.nodes||args.idees||args.idées||args.sections||[];
    if(!Array.isArray(branches)) branches=[branches];
    branches=branches.map(function(b){ if(typeof b==='string') return {t:b,sous:[]};
      var t=agMmLabel(b);
      var raw=b.sous||b.sub||b.points||b.puces||b.enfants||b.children||b.details||b.items||b.contenu||[];
      if(!Array.isArray(raw)) raw=(raw?[raw]:[]);
      var sous=[];
      raw.forEach(function(x){ if(x==null) return;
        if(typeof x==='string'){ if(x.trim()) sous.push(x.trim()); return; }
        var lab=agMmLabel(x), cont=(x.content||x.contenu||x.texte||x.text||x.desc||x.description||x.valeur||'').toString();
        var one=(lab&&cont)?(lab+' : '+cont):(lab||cont);
        if(one.trim()){ sous.push(one.trim()); }
        else { var gc=x.children||x.sous||x.sub||x.items||[]; if(Array.isArray(gc)) gc.forEach(function(g){ var gl=agMmLabel(g)||(g&&(g.content||g.texte||'')); if(String(gl||'').trim()) sous.push(String(gl).trim()); }); }
      });
      return {t:(t||'').toString(), sous:sous};
    }).filter(function(b){ return (b.t&&b.t.trim())||b.sous.length; }).map(function(b){ if((!b.t||!b.t.trim())&&b.sous.length){ b.t=b.sous.shift(); } return b; }).filter(function(b){ return b.t&&b.t.trim(); });
    if(!centre && branches.length) centre=(args.titre||args.title||'Carte mentale').toString();
    if(!centre || !branches.length) return false;
    var lang=brioLangOf(centre+' '+branches.map(function(b){return b.t+' '+b.sous.join(' ');}).join(' '), args.lang);
    var titre=(args.titre||args.title||centre).toString().slice(0,80);
    return brioMediaPush({kind:'mindmap',title:titre,centre:centre,branches:branches,lang:lang}, '🧠 '+titre); }
  try{ window.agMp3=agMp3; window.agVideo=agVideo; window.agMindmap=agMindmap; }catch(_){}
  try{ window.__brioV={ clean:voiceCleanTTS, dl:agDownload, toast:toast, math:brioInlineMath, fml:brioFormulaText, mp3:brioMp3Build, safe:brioSafeName, norm:brioNormSlides,
    /* accès aux médias enregistrés dans les conversations (quiz de la vidéo, versions dans le cloud…) */
    media:function(k){ for(var i=0;i<convos.length;i++){ var ms=convos[i].msgs||[]; for(var j=0;j<ms.length;j++){ if(ms[j].media && brioMediaKey(ms[j].media)===k) return ms[j].media; } } return null; },
    rich:function(text){ var d=document.createElement('div'); d.className='bv-rich'; d.innerHTML=fmtChat(String(text||'')); try{ renderMath(d); }catch(_){} return d; },
    speak:function(text,lang,onDone,ctx){ try{ brioSeqStart(text,lang||'fr',null,onDone||null,ctx); }catch(_){ if(onDone) onDone(); } },
    hush:function(){ try{ brioSeqStop(); }catch(_){} },
    remember:function(o){ try{ return agRememberRich(o); }catch(_){ return false; } },
    video:function(t,sl,lang){ try{ return agVideo({titre:String(t||'Vidéo').slice(0,80),slides:sl,lang:lang||'fr'}); }catch(_){ return false; } },
    videos:function(){ var out=[]; for(var i=0;i<convos.length;i++){ var ms=convos[i].msgs||[]; for(var j=0;j<ms.length;j++){ var m=ms[j].media; if(m && m.kind==='video' && m.slides && m.slides.length) out.push({key:brioMediaKey(m), title:String(m.title||''), conv:convos[i].id}); } } return out; },
    openVideo:function(k){ for(var i=0;i<convos.length;i++){ var ms=convos[i].msgs||[]; for(var j=0;j<ms.length;j++){ if(ms[j].media && brioMediaKey(ms[j].media)===k){ curId=convos[i].id; try{ save(); renderList(); renderMsgs(); }catch(_){} setTimeout(function(){ try{ var c=document.querySelector('[data-mkey="'+k+'"]'); if(c) c.scrollIntoView({block:'center',behavior:'smooth'}); }catch(_){} },250); return true; } } } return false; },
    patch:function(k,p){ for(var i=0;i<convos.length;i++){ var ms=convos[i].msgs||[]; for(var j=0;j<ms.length;j++){ if(ms[j].media && brioMediaKey(ms[j].media)===k){ for(var x in p) ms[j].media[x]=p[x]; try{ save(); }catch(_){} return true; } } } return false; } }; }catch(_){}
  function voiceCss(){ if(document.getElementById('pbVoiceCss')) return; var s=document.createElement('style'); s.id='pbVoiceCss';
    s.textContent='#pbVoiceBar{position:fixed;left:50%;bottom:100px;transform:translateX(-50%);z-index:100001;display:none;align-items:center;gap:12px;background:linear-gradient(135deg,#7c5cff,#4b3fa7);color:#fff;padding:12px 18px;border-radius:30px;box-shadow:0 12px 40px rgba(80,60,180,.45);font:600 14px system-ui,-apple-system,sans-serif}'
      +'#pbVoiceBar .pbv-dot{width:12px;height:12px;border-radius:50%;background:#fff;animation:pbvP 1s infinite}'
      +'@keyframes pbvP{0%,100%{opacity:.4;transform:scale(.75)}50%{opacity:1;transform:scale(1.35)}}'
      +'#pbVoiceBar.speak .pbv-dot{animation:none;background:#ffe08a}#pbVoiceBar.think .pbv-dot{background:#d7d0ff}'
      +'#pbVoiceBar .pbv-lang{border:1px solid rgba(255,255,255,.5);background:rgba(255,255,255,.14);color:#fff;font-weight:700;padding:5px 11px;border-radius:20px;cursor:pointer;font-size:12.5px}'
      +'#pbVoiceBar .pbv-lang:hover{background:rgba(255,255,255,.3)}'
      +'#pbVoiceBar .pbv-stop{border:0;background:rgba(255,255,255,.22);color:#fff;font-weight:700;padding:6px 14px;border-radius:20px;cursor:pointer;font-size:13px}'
      +'#pbVoiceBar .pbv-stop:hover{background:rgba(255,255,255,.36)}'
      +'.voice-mode-btn.on{background:#6c5ce7!important;color:#fff!important}';
    document.head.appendChild(s); }
  function voiceBar(){ voiceCss(); var el=document.getElementById('pbVoiceBar'); if(!el){ el=document.createElement('div'); el.id='pbVoiceBar'; el.innerHTML='<span class="pbv-dot"></span><span class="pbv-txt"></span><button class="pbv-lang" type="button" title="Changer la langue (Français / الدارجة / العربية)"></button><button class="pbv-stop" type="button">■ Arrêter</button>';
      el.querySelector('.pbv-stop').addEventListener('click',voiceStop);
      el.querySelector('.pbv-lang').addEventListener('click',function(){ var nx=cycleVoiceLang(); this.textContent=nx.n; if(VOICE_ON){ try{ if(vrec) vrec.stop(); }catch(_){} try{ voiceState('listen'); }catch(_){} } });
      document.body.appendChild(el); }
    var lb=el.querySelector('.pbv-lang'); if(lb) lb.textContent=voiceLangName();
    return el; }
  function voiceState(st){ var el=voiceBar(); el.className=st; el.style.display='flex'; var ar=/^ar/.test(getVoiceLang());
    var txt = st==='listen' ? (ar?"🎙️ أنا أستمع…":"🎙️ Je t'écoute…")
            : st==='think'  ? (ar?"🤔 أفكّر…":'🤔 Je réfléchis…')
            :                  (ar?"🔊 أُجيب…":'🔊 Je réponds…');
    el.querySelector('.pbv-txt').textContent=txt; }
  function voicePick(lang){ try{ var vs=window.speechSynthesis.getVoices()||[]; var p=lang.slice(0,2).toLowerCase();
    var same=vs.filter(function(v){ return v.lang && v.lang.toLowerCase().indexOf(p)===0; });
    // pour l'arabe, préfère une voix Google (en ligne, souvent la seule qui lit vraiment l'arabe)
    var g=same.filter(function(v){ return /google/i.test(v.name||''); })[0];
    return g||same[0]||null; }catch(e){ return null; } }
  /* Voix en ligne (surtout ARABE) servie par /api/tts — car beaucoup de navigateurs
     n'ont aucune voix arabe installée. Repli sur la synthèse du navigateur si erreur. */
  var _ttsAudio=null;
  function pbCloudTTS(text,lang,cb,fallback){
    try{ if(_ttsAudio){ try{ _ttsAudio.pause(); }catch(_){} _ttsAudio=null; } }catch(_){}
    var done=false; function fin(){ if(done) return; done=true; try{ cb&&cb(); }catch(_){} }
    if(window.BrioVoice&&window.BrioVoice.speak){ try{ if(window.BrioVoice.speak(String(text).slice(0,1200),lang,'chat',{onDone:fin,onFail:function(){ if(done) return; if(fallback){ done=true; fallback(); } else fin(); }})) return; }catch(_){} }
    try{
      var a=new Audio(); _ttsAudio=a;
      a.src=brioTtsUrl(String(text).slice(0,1200),lang,'chat');
      a.onended=fin;
      a.onerror=function(){ if(done) return; if(fallback){ done=true; fallback(); } else fin(); };
      var p=a.play();
      if(p&&p.catch) p.catch(function(){ if(done) return; if(fallback){ done=true; fallback(); } else fin(); });
    }catch(e){ if(fallback){ fallback(); } else fin(); }
  }
  function voiceSpeak(text,cb){
    var c=voiceCleanTTS(text); if(!c){ cb&&cb(); return; }
    var lang=(/[؀-ۿ]/.test(c)?'ar':'fr');
    // Même moteur que la lecture des leçons : MP3 serveur (voix neurale) + repli navigateur.
    brioSeqStart(c, lang, null, function(){ cb&&cb(); });
  }
  function voiceSpeakBrowser(c,lang,cb){
    var syn=window.speechSynthesis; if(!syn){ cb&&cb(); return; }
    function go(){ try{
      var u=new SpeechSynthesisUtterance(c); u.lang=lang; u.rate=1; u.pitch=1;
      var v=voicePick(lang); if(v){ u.voice=v; u.lang=v.lang; }
      var done=false; function fin(){ if(done) return; done=true; try{ cb&&cb(); }catch(_){} }
      u.onend=fin; u.onerror=fin;
      try{ syn.cancel(); }catch(_){}
      syn.speak(u);
      // filet de sécurité : si la synthèse ne démarre pas (aucune voix pour la langue), on n'attend pas indéfiniment
      setTimeout(function(){ if(!done && !syn.speaking && !syn.pending){ fin(); } }, 1400);
    }catch(e){ cb&&cb(); } }
    // s'assure que la liste des voix est chargée (sinon la voix arabe n'est pas trouvée -> aucun son)
    var vs=syn.getVoices();
    if(vs && vs.length){ go(); }
    else {
      var started=false; var start=function(){ if(started) return; started=true; go(); };
      try{ syn.onvoiceschanged=start; }catch(_){}
      var t0=Date.now(); var iv=setInterval(function(){ if((syn.getVoices()||[]).length || Date.now()-t0>1600){ clearInterval(iv); start(); } },150);
    }
  }
  function voiceListen(){ if(!VOICE_ON) return; if(!SR){ voiceStop(); return; } try{ vrec=new SR(); }catch(e){ setTimeout(voiceListen,600); return; } vrec.lang=getVoiceLang(); vrec.interimResults=false; vrec.continuous=false; var got=false; voiceState('listen');
    vrec.onresult=function(e){ var t=''; for(var i=0;i<e.results.length;i++) t+=e.results[i][0].transcript; t=t.trim(); if(t){ got=true; voiceHandle(t); } };
    vrec.onerror=function(){};
    vrec.onend=function(){ vrec=null; if(VOICE_ON && !got) setTimeout(voiceListen,400); };
    try{ vrec.start(); }catch(e){ setTimeout(voiceListen,700); } }
  async function voiceHandle(text){ voiceState('think'); var ai=activeInput(); if(ai) ai.value='';
    var before=(cur().msgs||[]).filter(function(m){return m.role==='assistant';}).length;
    try{ await ask(text); }catch(e){}
    if(!VOICE_ON) return;
    var am=(cur().msgs||[]).filter(function(m){return m.role==='assistant';});
    var reply = am.length>before ? am[am.length-1].content : '';
    voiceState('speak');
    voiceSpeak(reply||"Je n'ai pas pu répondre, réessaie.", function(){ if(VOICE_ON) voiceListen(); }); }
  function voiceStart(){ if(!SR){ try{ toast('Le mode vocal fonctionne sur Chrome (ordi ou Android).'); }catch(_){} return; } if(VOICE_ON){ voiceStop(); return; } VOICE_ON=true; try{ openPanel(); }catch(_){} document.querySelectorAll('.voice-mode-btn').forEach(function(b){ b.classList.add('on'); }); voiceListen(); }
  function voiceStop(){ VOICE_ON=false; try{ if(vrec) vrec.stop(); }catch(_){} vrec=null; try{ window.speechSynthesis.cancel(); }catch(_){} try{ brioSeqStop(); }catch(_){} try{ if(_ttsAudio){ _ttsAudio.pause(); _ttsAudio=null; } }catch(_){} var el=document.getElementById('pbVoiceBar'); if(el) el.style.display='none'; document.querySelectorAll('.voice-mode-btn').forEach(function(b){ b.classList.remove('on'); }); }
  if(SR){ document.querySelectorAll('.mic-btn').forEach(function(mic){ if(!mic.parentNode || mic.parentNode.querySelector('.voice-mode-btn')) return; var vb=document.createElement('button'); vb.type='button'; vb.className='io-btn voice-mode-btn'; vb.title='Mode vocal — parle avec l\'IA (mains-libres)'; vb.innerHTML='🎧'; vb.addEventListener('click',voiceStart); mic.parentNode.insertBefore(vb, mic.nextSibling); }); }
  document.querySelectorAll('.gen-btn').forEach(function(b){ b.addEventListener('click',function(){ var ti=activeInput(); var v=(ti&&ti.value.trim())||''; if(!v){ openPanel(); var t2=activeInput(); if(t2){ t2.placeholder='Décris l\'image à créer, puis choisis « Image IA » dans le menu +'; t2.focus(); } return; } genImage(v); }); });
  var cfMenu=document.getElementById('cfMenu'); if(cfMenu&&full) cfMenu.addEventListener('click',function(e){ e.stopPropagation(); full.classList.toggle('side-open'); });
  if(cfList) cfList.addEventListener('click',function(){ if(full) full.classList.remove('side-open'); });
  document.addEventListener('touchend',function(){ setTimeout(handleSel,300); });
  /* ====== Couche AGENT / OUTILS (planning, série, fiche, navigation, QCM, image) ====== */
/* ===================== TUTEUR IA — COUCHE « AGENT / OUTILS » ===================== */
/* Fonctions pures (testables sous node) + fonctions DOM (navigateur).              */

function agEsc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function agInline(s){ s=agEsc(s);
  s=s.replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>');
  s=s.replace(/\*([^*\n]+)\*/g,'<i>$1</i>');
  s=s.replace(/`([^`]+)`/g,'<code>$1</code>');
  return s; }
function agMd(md){
  var lines=String(md).replace(/\r/g,'').split('\n');
  var out=[], i=0;
  function isRow(l){ return /^\s*\|.*\|\s*$/.test(l); }
  function isSep(l){ return l.indexOf('-')>=0 && /^\s*\|?[\s:|-]+\|?\s*$/.test(l); }
  function cells(r){ r=r.trim().replace(/^\|/,'').replace(/\|$/,''); return r.split('|').map(function(c){return c.trim();}); }
  while(i<lines.length){
    var l=lines[i];
    if(/^\s*$/.test(l)){ i++; continue; }
    if(isRow(l) && i+1<lines.length && isSep(lines[i+1])){
      var th=cells(l).map(function(c){return '<th>'+agInline(c)+'</th>';}).join(''); i+=2;
      var trs=''; while(i<lines.length && isRow(lines[i])){ trs+='<tr>'+cells(lines[i]).map(function(c){return '<td>'+agInline(c)+'</td>';}).join('')+'</tr>'; i++; }
      out.push('<table class="ag-tbl"><thead><tr>'+th+'</tr></thead><tbody>'+trs+'</tbody></table>'); continue;
    }
    var hm=l.match(/^(#{1,4})\s+(.*)$/);
    if(hm){ var lv=hm[1].length; out.push('<h'+lv+'>'+agInline(hm[2].trim())+'</h'+lv+'>'); i++; continue; }
    if(/^\s*(---+|\*\*\*+|___+)\s*$/.test(l)){ out.push('<hr>'); i++; continue; }
    if(/^\s*[-*•]\s+/.test(l)){ var u=''; while(i<lines.length && /^\s*[-*•]\s+/.test(lines[i])){ u+='<li>'+agInline(lines[i].replace(/^\s*[-*•]\s+/,''))+'</li>'; i++; } out.push('<ul>'+u+'</ul>'); continue; }
    if(/^\s*\d+[.)]\s+/.test(l)){ var o=''; while(i<lines.length && /^\s*\d+[.)]\s+/.test(lines[i])){ o+='<li>'+agInline(lines[i].replace(/^\s*\d+[.)]\s+/,''))+'</li>'; i++; } out.push('<ol>'+o+'</ol>'); continue; }
    var buf=[l]; i++;
    while(i<lines.length && !/^\s*$/.test(lines[i]) && !/^\s*(#{1,4}\s|[-*•]\s|\d+[.)]\s)/.test(lines[i]) && !isRow(lines[i])){ buf.push(lines[i]); i++; }
    out.push('<p>'+agInline(buf.join(' '))+'</p>');
  }
  return out.join('\n');
}
function agJsonRepair(s){ s=String(s||'').replace(/^\uFEFF/,''); var out='',ins=false,esc=false,typo=false;
  for(var i=0;i<s.length;i++){ var c=s[i];
    if(ins){ if(esc){out+=c;esc=false;continue;} if(c==='\\'){out+=c;esc=true;continue;} if(c==='"'||(typo&&c==='\u201D')){ins=false;typo=false;out+='"';continue;}
      if(c==='\n'){out+='\\n';continue;} if(c==='\r')continue; if(c==='\t'){out+=' ';continue;} if(c.charCodeAt(0)<32)continue; out+=c; continue; }
    if(c==='\u201C'||c==='\u201E'){ typo=true; c='"'; } else if(c==='\u201D') c='"'; if(c==='"') ins=true; out+=c; }
  return out.replace(/,\s*([\]}])/g,'$1'); }
function agJson(s){ s=String(s).trim().replace(/^```(json)?/i,'').replace(/```$/,'').trim();
  try{ return JSON.parse(s); }catch(e){}
  try{ return JSON.parse(agJsonRepair(s)); }catch(e){}   /* retours à la ligne bruts, guillemets typographiques, virgules finales (fréquent en arabe) */
  try{ return JSON.parse(s.replace(/\\(?!["\\/u])/g,'\\\\')); }catch(e){}   /* tolère le LaTeX (antislashs non échappés) */
  var i=s.indexOf('{'), j=s.lastIndexOf('}'); if(i>=0&&j>i){ var sub=s.slice(i,j+1);
    try{ return JSON.parse(sub); }catch(e2){}
    try{ return JSON.parse(sub.replace(/\\(?!["\\/u])/g,'\\\\')); }catch(e3){}
    try{ return JSON.parse(agJsonRepair(sub)); }catch(e4){}
    try{ return JSON.parse(agJsonRepair(sub).replace(/\\(?!["\\/bfnrtu])/g,'\\\\')); }catch(e5){} }
  return null; }
// Tolérance de format : certains modèles émettent une balise d'outil MALFORMÉE
// (ex. [[MP3]]{...} au lieu de [[PB]]{"outil":"mp3","args":{...}}[[/PB]]), parfois
// enveloppée de $ ou $$. On la convertit vers le format canonique pour que l'action
// se déclenche quand même et que la balise ne « fuite » jamais en texte visible.
function agNormalizeToolTags(text){
  text=String(text||''); if(text.indexOf('[[')<0) return text;
  var NONPB=['MP3','AUDIO','PODCAST','VIDEO','VIDÉO','FILM','CLIP','MINDMAP','CARTEMENTALE','CARTE_MENTALE','CARTE-MENTALE','QCM','QUIZ','IMAGE','GRAPHIQUE','COURBE','SONDAGE'];
  function norm(s){ return s.toUpperCase().replace(/[\s._-]/g,''); }
  var NSET={}; NONPB.forEach(function(t){ NSET[norm(t)]=t.toLowerCase().replace(/[\s._-]/g,''); });
  var out='', i=0;
  while(i<text.length){
    var open=text.indexOf('[[', i);
    if(open<0){ out+=text.slice(i); break; }
    out+=text.slice(i, open);
    var close=text.indexOf(']]', open+2);
    if(close<0){ out+=text.slice(open); break; }
    var name=text.slice(open+2, close).trim();
    if(name.charAt(0)==='/' || /^(PB|MEM)$/i.test(name)){ out+=text.slice(open, close+2); i=close+2; continue; }
    var tool=NSET[norm(name)];
    if(!tool){ out+=text.slice(open, close+2); i=close+2; continue; }
    // après ]], un éventuel ':' puis un objet JSON {...} (accolades équilibrées)
    var j=close+2; while(j<text.length && /[\s:]/.test(text.charAt(j))) j++;
    if(text.charAt(j)!=='{'){ // balise sans JSON : on la retire simplement
      var cm0=text.slice(close+2).match(/^\s*\[\[\/[^\]]*\]\]/); i=close+2+(cm0?cm0[0].length:0); continue; }
    var depth=0,k=j,instr=false,esc=false;
    for(; k<text.length; k++){ var ch=text.charAt(k);
      if(esc){esc=false;continue;} if(ch==='\\'){esc=true;continue;}
      if(ch==='"'){instr=!instr;continue;} if(instr)continue;
      if(ch==='{')depth++; else if(ch==='}'){depth--; if(depth===0){k++;break;}} }
    var json=text.slice(j,k);
    out+='[[PB]]{"outil":"'+tool+'","args":'+json+'}[[/PB]]';
    var after=k; var cm=text.slice(after).match(/^\s*\[\[\/[^\]]*\]\]/); if(cm) after+=cm[0].length;
    i=after;
  }
  // retire les $ / $$ qui enveloppaient une balise désormais canonique
  out=out.replace(/\${1,2}\s*(\[\[PB\]\])/g,'$1').replace(/(\[\[\/PB\]\])\s*\${1,2}/g,'$1');
  return out;
}
function agParse(text){
  text=String(text||''); var actions=[];
  try{ text=agNormalizeToolTags(text); }catch(_){}
  // Canal MÉMOIRE caché : [[MEM]]{...}[[/MEM]] — appliqué puis retiré du texte visible.
  try{ var reM=/\[\[MEM\]\]([\s\S]*?)\[\[\/MEM\]\]/g, mm;
    while((mm=reM.exec(text))){ var mo=agJson(mm[1]); if(mo){ try{ agRememberRich(mo); }catch(_){} } }
    text=text.replace(reM,'').replace(/\[\[\/?MEM\]\]/g,'').trim();
  }catch(_){}
  var re=/\[\[PB\]\]([\s\S]*?)\[\[\/PB\]\]/g, m;
  while((m=re.exec(text))){ var a=agJson(m[1]); if(a) actions.push(a); }
  var clean=text.replace(re,'').trim();
  // Balise [[PB]] non fermée (réponse tronquée par le modèle) : on tente de la lire, mais SURTOUT on la retire TOUJOURS du texte visible.
  if(!actions.length){ var m2=clean.match(/\[\[PB\]\]([\s\S]*)$/); if(m2){ var a2=agJson(m2[1]); if(a2){ actions.push(a2); } clean=clean.slice(0,m2.index).trim(); } }
  // JSON d'outil écrit SANS balise [[PB]] (ex. {"outil":"video","args":{…}}) : on le repère par la clé "outil",
  // on l'exécute, et on le retire du texte visible — même tronqué (sinon ce JSON apparaît en « grand texte »).
  if(!actions.length){ var oi=clean.search(/\{[^{}]{0,40}"(?:outil|tool)"\s*:/);
    if(oi>=0){ var depth=0,k=oi,instr=false,esc=false;
      for(;k<clean.length;k++){ var ch=clean.charAt(k); if(esc){esc=false;continue;} if(ch==='\\'){esc=true;continue;} if(ch==='"'){instr=!instr;continue;} if(instr)continue; if(ch==='{')depth++; else if(ch==='}'){depth--; if(depth===0){k++;break;}} }
      var jstr=clean.slice(oi,k), aj=agJson(jstr);
      if(aj && (aj.outil||aj.tool)){ actions.push(aj); clean=(clean.slice(0,oi)+' '+clean.slice(k)).trim(); }
      else { clean=clean.slice(0,oi).trim(); } // JSON cassé/tronqué : on retire quand même tout à partir du { "outil"
    } }
  /* v248 : on ne retire QUE les blocs ```json vides ou d'outil (avant : TOUS les ``` étaient effacés, ce qui cassait les blocs de code du tuteur) */
  clean=clean.replace(/```json\s*([\s\S]*?)```/gi,function(m,body){ return (!body.trim() || /"(?:outil|tool)"\s*:/.test(body)) ? '' : m; }).replace(/\[\[\/?PB\]\]/g,'');
  if(((clean.match(/```/g)||[]).length)%2===1) clean=clean.replace(/```(?![\s\S]*```)\s*$/,'');   /* clôture orpheline en fin de réponse */
  clean=clean.trim();
  // filet de sécurité DÉFINITIF : retire TOUTE amorce de balise d'outil (fermée, tronquée ou malformée) jusqu'à la fin,
  // puis toute balise courte isolée et les $ $/$$ $$ vides. Une balise va toujours en fin de réponse.
  clean=clean.replace(/\[\[(?:PB|MP3|AUDIO|PODCAST|VIDEO|VIDÉO|FILM|CLIP|MINDMAP|CARTE[\s_-]?MENTALE|QCM|QUIZ|IMAGE|GRAPHIQUE|COURBE|SONDAGE)\]\][\s\S]*$/i,'').trim();
  clean=clean.replace(/\[\[\/?[A-Za-zÀ-ÿ0-9 _-]{1,24}\]\]/g,'').replace(/\$\$\s*\$\$/g,' ').replace(/(^|[^\\$])\$\s*\$(?!\$)/g,'$1 ').replace(/[ \t]{2,}/g,' ').trim();
  return {clean:clean, actions:actions};
}
function agSubjKey(s){ s=(s||'').toString().toLowerCase();
  if(/\bmath|d[ée]riv|limite|logique|suite|barycentre|produit scalaire|trigo|d[ée]nombre|arithm/.test(s)) return 'maths';
  if(/phys|chim|\bpc\b|m[ée]can|[ée]lectr|\bmole|r[ée]action|mouvement|\bforce|ampli|cin[ée]matique|onde/.test(s)) return 'pc';
  if(/\bsvt|biolog|g[ée]olog|cellul|g[ée]n[ée]tique/.test(s)) return 'svt';
  if(/fran[çc]|dernier jour|antigone|bo[iî]te [àa] merveille/.test(s)) return 'francais';
  if(/philo/.test(s)) return 'philo';
  if(/arabe|عرب/.test(s)) return 'arabe';
  if(/islam|isla/.test(s)) return 'islam';
  if(/hist|g[ée]o\b|\bhg\b/.test(s)) return 'hg';
  return '';
}
function agPageFile(p){ p=(p||'').toString().toLowerCase();
  var map=[['r[ée]vision','revision.html'],['revoir','revision.html'],['cours','revision.html'],['le[cç]on','revision.html'],
    ['qcm','qcm.html'],['quiz','qcm.html'],['flashcard','flashcards.html'],['carte','flashcards.html'],
    ['outil','outils.html'],['calculatrice','outils.html'],['tableau p[ée]riodique','outils.html'],['convertisseur','outils.html'],
    ['progr[eè]s','progres.html'],['examen','examens.html'],['accueil','index.html'],['coran','youssef.html'],['echec|echecs|jeu d.?echec','echecs.html'],['\bcode\b|editeur|programmation','code.html']];
  for(var k=0;k<map.length;k++){ if(new RegExp(map[k][0]).test(p)) return map[k][1]; } return null;
}
function agGuessTitle(md){ var m=String(md).match(/^#{1,3}\s+(.+)$/m); if(m) return m[1].replace(/[*`#]/g,'').trim().slice(0,72);
  var l=(String(md).trim().split('\n')[0]||'Document'); return l.replace(/[*`#>-]/g,'').trim().slice(0,72)||'Document'; }
function agQuick(t){ var s=(t||'').toLowerCase().trim();
  if(agWantsChatQuiz(s)) return null;
  var im=s.match(/^(?:g[ée]n[èe]re|cr[ée]{1,2}|dessine|fais|fabrique)\s+(?:moi\s+)?(?:une?\s+|un\s+)?(?:image|dessin|illustration|sch[ée]ma|photo|logo)\s+(?:de\s+|du\s+|des\s+|d'|sur\s+|:)?\s*(.+)/);
  if(!im){ im=s.match(/^image\s*(?:de\s+|d'|:)\s*(.+)/); }
  if(im && im[1] && im[1].length>2){ return {kind:'image', prompt:t.slice(t.length-im[1].length).trim()}; }
  var NOUN=/(page|onglet|section|cours|le[cç]on|chapitre|r[ée]vision|qcm|quiz|flashcard|carte|outil|examen|progr[eè]s|accueil|calculatrice|simulateur|coran|tableau p[ée]riodique|convertisseur)/;
  if(/(lance|d[ée]marre|commence|fais|teste?|entra[iî]ne)\b[^.]*\b(qcm|quiz)\b/.test(s) || /^qcm\b/.test(s)){
    return {kind:'qcm', subj:agSubjKey(s)}; }
  if(/^(ouvre|va\s+(?:sur|[àa]|au|aux)|montre(?:[- ]moi)?|affiche|em(?:m[èe]ne)|am[èe]ne|conduis|acc[èe]de|rends[- ]toi|dirige)\b/.test(s) && NOUN.test(s)){
    if(/qcm|quiz/.test(s)) return {kind:'qcm', subj:agSubjKey(s)};
    return {kind:'nav', page:agPageFile(s), subj:agSubjKey(s), lesson:s}; }
  return null;
}

/* Détecte une demande de QCM INTERACTIF dans le chat (à ne pas rediriger vers la page QCM) */
function agWantsChatQuiz(t){ var s=(t||'').toLowerCase();
  if(/(qcm|quiz)/.test(s) && /(interactif|interactive|je\s+clique|tu\s+corriges|dans\s+le\s+chat|dans\s+la\s+conversation|\bici\b|en\s+direct|bulle)/.test(s)) return true;
  if(/^(teste?[- ]moi|interroge[- ]moi|questionne[- ]moi|pose[- ]moi\s+(?:des\s+)?questions)\b/.test(s)) return true;
  if(/(fais|g[ée]n[èe]re|cr[ée]{1,2}|pr[ée]pare|donne)(?:[- ]moi)?\s+(?:un\s+|une\s+)?(?:petit\s+|nouveau\s+|autre\s+)?(qcm|quiz)\b/.test(s)) return true;
  return false;
}

/* ---- Couche AGENT : fonctions navigateur (insérées DANS l'IIFE du chat) ---- */
var AG_CSS = ''
+ '.ag-modal{position:fixed;inset:0;z-index:100000;background:rgba(20,18,40,.55);backdrop-filter:blur(3px);display:flex;align-items:flex-start;justify-content:center;padding:24px 12px;overflow:auto}'
+ '.ag-modal[hidden]{display:none!important}'
+ '.ag-in{background:#fff;color:#1b1b22;max-width:840px;width:100%;border-radius:14px;box-shadow:0 24px 70px rgba(0,0,0,.4);overflow:hidden;margin:auto}'
+ '.ag-bar{position:sticky;top:0;display:flex;gap:8px;flex-wrap:wrap;padding:11px 14px;background:#f3f1fb;border-bottom:1px solid #e2ddf3;z-index:2}'
+ '.ag-bar .btn{font-size:.85rem;padding:8px 13px}'
+ '.ag-holder{padding:26px 30px}'
+ '.ag-head{display:flex;justify-content:space-between;align-items:center;border-bottom:2.4px solid #4b3fa7;padding-bottom:9px;margin-bottom:6px}'
+ '.ag-brand{font-weight:800;font-size:1.05rem;color:#4b3fa7;font-family:inherit}'
+ '.ag-brand span{color:#9c7522}'
+ '.ag-kind{font-weight:700;font-size:.62rem;letter-spacing:.06em;color:#fff;background:#4b3fa7;padding:4px 11px;border-radius:6px;text-transform:uppercase}'
+ '.ag-title{font-size:1.5rem;text-align:center;color:#1f2340;margin:14px 0 4px}'
+ '.ag-body{font-size:.96rem;line-height:1.6;color:#22222c}'
+ '.ag-body h1{font-size:1.35rem;color:#1f2340;margin:16px 0 6px}'
+ '.ag-body h2{font-size:1.02rem;color:#fff;background:#4b3fa7;padding:6px 12px;border-radius:5px;margin:18px 0 8px}'
+ '.ag-body h3{font-size:.98rem;color:#4b3fa7;margin:14px 0 5px;border-left:3px solid #9c7522;padding-left:9px}'
+ '.ag-body h4{font-size:.92rem;color:#33305e;margin:12px 0 4px}'
+ '.ag-body p{margin:8px 0}'
+ '.ag-body ul,.ag-body ol{margin:8px 0 8px 4px;padding-left:22px}'
+ '.ag-body li{margin:4px 0}'
+ '.ag-body code{background:#f0eef8;border:1px solid #e0dcef;border-radius:4px;padding:1px 5px;font-family:JetBrains Mono,monospace;font-size:.86em}'
+ '.ag-body hr{border:0;border-top:1px dashed #cfc9ec;margin:14px 0}'
+ '.ag-body b{color:#33305e}'
+ '.ag-tbl{width:100%;border-collapse:collapse;margin:10px 0;font-size:.9rem}'
+ '.ag-tbl th,.ag-tbl td{border:1px solid #d2cde8;padding:7px 9px;text-align:left;vertical-align:top}'
+ '.ag-tbl th{background:#eceafb;color:#33305e}'
+ '.ag-tbl tbody tr:nth-child(even){background:#faf9fe}'
+ '.ag-foot{margin-top:20px;padding-top:10px;border-top:1px solid #e6e2f2;font-size:.72rem;color:#8a86a0;text-align:center}'
+ '@media print{body>*{display:none!important}#pbDocModal{display:block!important;position:static;background:#fff;padding:0;overflow:visible}#pbDocModal .ag-bar{display:none!important}#pbDocModal .ag-in{box-shadow:none;border:0;max-width:none;border-radius:0}#pbDocModal .ag-holder{padding:0}}';

function agToast(m){ try{ toast(m); }catch(e){} }
function agModal(){
  var m=document.getElementById('pbDocModal'); if(m) return m;
  var st=document.createElement('style'); st.textContent=AG_CSS; document.head.appendChild(st);
  m=document.createElement('div'); m.id='pbDocModal'; m.className='ag-modal'; m.hidden=true;
  m.innerHTML='<div class="ag-in"><div class="ag-bar"><button class="btn ask" id="agPrint">&#128424; Imprimer / PDF</button><button class="btn" id="agDl">&#8681; Télécharger (.md)</button><button class="btn" id="agClose">Fermer</button></div><div class="ag-holder" id="agHolder"></div></div>';
  document.body.appendChild(m);
  function hide(){ m.hidden=true; document.body.classList.remove('noscroll'); }
  m.querySelector('#agClose').addEventListener('click',hide);
  m.addEventListener('click',function(e){ if(e.target===m) hide(); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape' && !m.hidden) hide(); });
  m.querySelector('#agPrint').addEventListener('click',function(){ try{ window.print(); }catch(e){} });
  m.querySelector('#agDl').addEventListener('click',function(){ try{ var name=(m._name||'document').replace(/[^\wÀ-ɏ -]+/g,'').trim().replace(/\s+/g,'-').toLowerCase()||'document';
    var blob=new Blob([m._md||''],{type:'text/markdown;charset=utf-8'}); var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name+'.md'; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },1200); }catch(e){} });
  return m;
}
function agDocFromText(md, title, kind){
  md=String(md||''); var m=agModal(); m._md=md; m._name=title||agGuessTitle(md);
  var holder=m.querySelector('#agHolder');
  var head='<div class="ag-head"><div class="ag-brand"><svg class="brio-spark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8c.45 3.2 1.35 5.4 2.95 7 1.6 1.6 3.8 2.5 7 2.95-3.2.45-5.4 1.35-7 2.95-1.6 1.6-2.5 3.8-2.95 7-.45-3.2-1.35-5.4-2.95-7-1.6-1.6-3.8-2.5-7-2.95 3.2-.45 5.4-1.35 7-2.95 1.6-1.6 2.5-3.8 2.95-7z"/></svg> <span>Brio</span></div><div class="ag-kind">'+agEsc(kind||'DOCUMENT')+'</div></div>';
  var h1=title?('<h1 class="ag-title">'+agEsc(title)+'</h1>'):'';
  holder.innerHTML=head+h1+'<div class="ag-body">'+agMd(md)+'</div><div class="ag-foot"><svg class="brio-spark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8c.45 3.2 1.35 5.4 2.95 7 1.6 1.6 3.8 2.5 7 2.95-3.2.45-5.4 1.35-7 2.95-1.6 1.6-2.5 3.8-2.95 7-.45-3.2-1.35-5.4-2.95-7-1.6-1.6-3.8-2.5-7-2.95 3.2-.45 5.4-1.35 7-2.95 1.6-1.6 2.5-3.8 2.95-7z"/></svg> Brio &middot; ton tuteur IA &middot; document généré pour t\'aider à réviser</div>';
  try{ renderMath(holder); }catch(_){}
  try{ agEnhanceCode(holder); }catch(_){}
  m.hidden=false; document.body.classList.add('noscroll'); holder.scrollTop=0;
}
function agApplyHash(){
  var h=location.hash||''; if(!h) return;
  /* v253 — lien profond vers un chapitre précis : revision.html#lz-<matière>-<n°>[&sec=<mots-clés>] → onglet de la matière, chapitre OUVERT, défilement jusqu'à lui (ou jusqu'à la section citée) */
  var lz=h.match(/^#lz-([a-z]+)-(\d+)(?:&sec=([^&]+))?/); if(lz){ var go=function(n){ var body=document.getElementById('lz-'+lz[1]+'-'+lz[2]); if(!body){ if(n<20) setTimeout(function(){ go(n+1); },150); return; }
      var tab=document.querySelector('.subject-tab[data-subj="'+lz[1]+'"]'); if(tab && !tab.classList.contains('active')){ try{ tab.click(); }catch(e){} }
      var head=body.previousElementSibling; if(head && head.classList.contains('lz-head') && head.getAttribute('aria-expanded')!=='true'){ try{ head.click(); }catch(e){} }
      setTimeout(function(){ var tgt=body; if(lz[3]){ var kw=agNorm(decodeURIComponent(lz[3])).split(/\s+/).filter(function(w){ return w.length>=4; }), best=null, bs=0; body.querySelectorAll('h3,h4,h5,.kori-t,.lz-sec-t').forEach(function(el){ var tx=agNorm(el.textContent||''), sc=0; kw.forEach(function(w){ if(tx.indexOf(w)>=0) sc++; }); if(sc>bs){ bs=sc; best=el; } }); if(best) tgt=best; }
        var hd=(head&&!lz[3])?head:tgt, sc=function(){ try{ var y=hd.getBoundingClientRect().top+window.pageYOffset-80; window.scrollTo(0,Math.max(0,y)); }catch(e){} }; sc(); setTimeout(sc,450); setTimeout(sc,1100);   /* v253 : re-défilement (la page peut se réorganiser après l’ouverture du chapitre) */ try{ tgt.classList.add('lz-flash'); setTimeout(function(){ tgt.classList.remove('lz-flash'); },1800); }catch(e){} },220); };
    go(0); return; }
  var sm=h.match(/[#&]s=([a-z]+)/);
  if(sm){ var tab=document.querySelector('.subject-tab[data-subj="'+sm[1]+'"]'); if(tab){ try{ tab.click(); }catch(e){} try{ tab.scrollIntoView({block:'center'}); }catch(e){} }
    var lm=h.match(/[#&]l=([^&]+)/);
    if(lm){ var STOP=['dune','une','des','les','sur','pour','avec','dans','son','ses','aux','par','plan'];
      var kw=agNorm(decodeURIComponent(lm[1])).replace(/['’]/g,' ').split(/\s+/).filter(function(w){return w.length>=4 && STOP.indexOf(w)<0;});
      setTimeout(function(){ var pan=document.querySelector('.subject-panel[data-panel="'+sm[1]+'"]')||document;
        var heads=pan.querySelectorAll('.lz-head');
        // choisit le chapitre qui correspond LE MIEUX (le plus de mots-clés), pas le premier venu
        var best=null, bestSc=0;
        for(var i=0;i<heads.length;i++){ var tx=agNorm(heads[i].textContent||''); var sc=0;
          for(var j=0;j<kw.length;j++){ if(kw[j] && tx.indexOf(kw[j])>=0) sc++; }
          if(sc>bestSc){ bestSc=sc; best=heads[i]; } }
        if(best && bestSc>0){ try{ best.click(); best.scrollIntoView({block:'center'}); }catch(e){} } },350); } }
  var qm=h.match(/[#&]qcm=([a-z]+)(?::(\d+))?/);
  if(qm){ var ss=document.getElementById('qzSubj'), cs=document.getElementById('qzCh'), sb=document.getElementById('qzStart');
    if(ss&&sb){ try{ ss.value=qm[1]; ss.dispatchEvent(new Event('change')); }catch(e){} if(qm[2]&&cs){ try{ cs.value=qm[2]; }catch(e){} }
      setTimeout(function(){ try{ sb.click(); var ar=document.getElementById('qzArea'); if(ar) ar.scrollIntoView({block:'start'}); }catch(e){} },200); } }
  if(/[#&]moy/.test(h)){ var mb=document.getElementById('moyBtn'); if(mb){ try{ mb.scrollIntoView({block:'center'}); }catch(e){} } }
}
function agHere(file){ try{ var p=location.pathname.split('/').pop().toLowerCase().replace(/\.html$/,''), f=String(file).toLowerCase().replace(/\.html$/,''); return p===f || (p===''&&f==='index'); }catch(e){ return false; } }
function agGo(args){ args=args||{};
  var file=agPageFile(args.page||args.destination||args.cible||'');
  var subj=agSubjKey(args.matiere||args.subject||args.subj||args.matière||'');
  var lesson=(args.lecon||args.lesson||args.chapitre||args.chapter||'').toString();
  if(!file){ if(subj||lesson) file='revision.html'; else return; }
  if(subj && !agSubjKey(subj)) subj=agSubjKey(lesson);
  var hash='';
  if(file==='revision.html' && subj){ hash='#s='+subj+(lesson?'&l='+encodeURIComponent(lesson):''); }
  else if(args.hash){ hash='#'+args.hash; }
  if(agHere(file)){ if(hash){ location.hash=hash; agApplyHash(); } else { window.scrollTo({top:0,behavior:'smooth'}); } return; }
  agToast('Ouverture : '+file.replace('.html','')+(subj?' · '+subj:'')+' …');
  setTimeout(function(){ location.href=file+hash; },450);
}
function agQcm(args){ args=args||{}; var subj=agSubjKey(args.matiere||args.subject||args.subj||args.chapitre||args.chapter||'')||'maths';
  var ch=args.chapitre!=null?args.chapitre:(args.chapter!=null?args.chapter:'');
  var hash='#qcm='+subj; if(ch!=='' && ch!=null && !isNaN(parseInt(ch,10))) hash+=':'+parseInt(ch,10);
  if(agHere('qcm.html')){ location.hash=hash; agApplyHash(); return; }
  agToast('Lancement du QCM · '+subj+' …'); setTimeout(function(){ location.href='qcm.html'+hash; },450);
}
function agRun(a, sourceText){
  if(!a) return false;
  var tool=(a.outil||a.tool||a.action||a.name||'').toString().toLowerCase();
  var args=a.args||a.arguments||a.parametres||a; if(typeof args!=='object'||args===null) args={};
  if(tool.indexOf('figure')>=0 || tool.indexOf('geogebra')>=0 || tool.indexOf('interacti')>=0){ if(window.agFigure && window.agFigure(args, sourceText)) return true; }
  if(tool.indexOf('mindmap')>=0 || tool.indexOf('carte_mentale')>=0 || tool.indexOf('carte-mentale')>=0 || tool.indexOf('mentale')>=0 || tool.indexOf('mind')>=0 || tool==='map'){ if(agMindmap(args, sourceText)) return true; }
  if(tool.indexOf('mp3')>=0 || tool.indexOf('audio')>=0 || tool.indexOf('podcast')>=0){ if(agMp3(args, sourceText)) return true; }
  if(tool.indexOf('video')>=0 || tool.indexOf('vidéo')>=0 || tool.indexOf('film')>=0 || tool.indexOf('clip')>=0){ if(agVideo(args, sourceText)) return true; }
  if(tool.indexOf('page')>=0 || tool.indexOf('onglet')>=0){ if(agCreatePage(args, sourceText)) return true; }
  if(tool.indexOf('graph')>=0 || tool.indexOf('courbe')>=0 || tool.indexOf('plot')>=0 || tool.indexOf('trace')>=0 || (tool.indexOf('fonction')>=0 && (args.fonctions||args.fonction))){ var _fs=args.fonctions||args.functions||args.courbes||(args.fonction?[args.fonction]:(args.f?[args.f]:[])); if(!Array.isArray(_fs)) _fs=[_fs]; _fs=_fs.filter(Boolean).map(String); if(_fs.length && agPlotBubble(_fs,{xmin:args.xmin,xmax:args.xmax})) return true; }
  if(tool.indexOf('sondage')>=0 || tool.indexOf('survey')>=0 || tool.indexOf('questionnaire')>=0 || tool.indexOf('dispo')>=0){ if(agSurvey(args)) return true; }
  if(tool.indexOf('theme')>=0 || tool.indexOf('thème')>=0 || tool.indexOf('apparence')>=0 || tool.indexOf('sombre')>=0 || tool.indexOf('clair')>=0){ if(agTheme(args)) return true; }
  if(tool.indexOf('memoire')>=0 || tool.indexOf('mémoire')>=0 || tool.indexOf('souvi')>=0 || tool.indexOf('profil')>=0 || tool.indexOf('retiens')>=0){ if(agRemember(args)) return true; }
  if(tool.indexOf('style')>=0 || tool.indexOf('css')>=0 || tool.indexOf('apparence')>=0 || tool.indexOf('couleur')>=0 || tool.indexOf('fond')>=0 || tool.indexOf('personnalis')>=0){ try{ agPushUndo(); }catch(_){} if(agStyleAction(args)) return true; }
  if(tool.indexOf('doc')>=0 || tool.indexOf('imprim')>=0 || tool.indexOf('planning')>=0 || tool.indexOf('fiche')>=0 || tool.indexOf('série')>=0 || tool.indexOf('serie')>=0 || tool.indexOf('exerc')>=0){
    agDocFromText(sourceText, args.titre||args.title||args.nom||agGuessTitle(sourceText), (args.type||args.kind||args.genre||'DOCUMENT')); return true; }
  if(Array.isArray(args.questions) && args.questions.length){ if(agQuiz(args)) return true; }
  if(tool.indexOf('quiz')>=0 || tool.indexOf('interactif')>=0){ if(agQuiz(args)) return true; agQcm(args); return true; }
  if(tool.indexOf('qcm')>=0){ agQcm(args); return true; }
  if(tool.indexOf('img')>=0 || tool.indexOf('image')>=0 || tool.indexOf('dessin')>=0){ var p=args.description||args.prompt||args.desc||args.sujet||''; if(p){ genImage(p); return true; } return false; }
  if(tool.indexOf('moy')>=0){ agGo({page:'outils',hash:'moy'}); return true; }
  if(tool.indexOf('editeur')>=0 || tool.indexOf('éditeur')>=0 || tool.indexOf('editor')>=0 || tool==='ide' || tool.indexOf('projet')>=0 || tool.indexOf('vscode')>=0){
    var ef=args.fichiers||args.files||args.fichier||null; if(ef && !Array.isArray(ef)) ef=[ef];
    if(!(ef&&ef.length)) ef=agBlocksFrom(sourceText||'').map(function(b){ return {name:b.name,content:b.code}; });
    if(agToEditor(ef)) return true; }
  if(tool.indexOf('aller')>=0 || tool.indexOf('nav')>=0 || tool==='go' || tool.indexOf('ouvr')>=0 || tool.indexOf('flashcard')>=0 || tool.indexOf('carte')>=0){ agGo(args); return true; }
  return false;
}

  /* ===== Tuteur IA v2 (streaming, quiz interactif, chips) ===== */
/* ===== Tuteur IA v2 : écriture progressive, QCM interactif, suggestions, markdown enrichi ===== */
var genCancel=false;
var PBCHAT_CSS=''
+ '.cb-cur{display:inline-block;width:.5em;color:var(--accent,#6c5ce7);animation:cbBlink 1s steps(2) infinite}'
+ '@keyframes cbBlink{0%,50%{opacity:1}50.01%,100%{opacity:0}}'
+ '.cp-msg.ai .cb-h{font-weight:800;margin:6px 0 2px;font-size:.98em}'
+ '.cp-msg.ai .cb-ul,.cp-msg.ai .cb-ol{margin:4px 0 4px 2px;padding-left:20px}'
+ '.cp-msg.ai .cb-ul li,.cp-msg.ai .cb-ol li{margin:2px 0}'
+ '.cp-msg.ai code{background:rgba(120,110,200,.14);border-radius:4px;padding:1px 5px;font-family:JetBrains Mono,monospace;font-size:.88em}'
+ '.cb-stop{display:block;margin:6px auto;padding:5px 14px;border:1px solid rgba(140,130,210,.5);background:transparent;color:inherit;border-radius:16px;font-size:.8rem;cursor:pointer;opacity:.85}'
+ '.cb-stop:hover{opacity:1;background:rgba(140,130,210,.12)}'
+ '.cp-chips{display:flex;flex-wrap:wrap;gap:6px;margin:4px 2px 8px}'
+ '.cp-chip{border:1px solid rgba(140,130,210,.45);background:rgba(140,130,210,.08);color:inherit;border-radius:16px;padding:5px 11px;font-size:.78rem;cursor:pointer;line-height:1.2}'
+ '.cp-chip:hover{background:rgba(140,130,210,.2)}'
+ '.qz-w{background:var(--surface,#fff);border:1px solid var(--border,rgba(140,130,210,.28))!important;border-radius:16px!important;padding:15px 16px!important;max-width:100%!important;box-shadow:0 6px 22px rgba(31,58,95,.07)}'
+ '.qzc-top{display:flex;align-items:center;justify-content:space-between;gap:10px}'
+ '.qzc-tag{display:inline-flex;align-items:center;gap:6px;font-weight:700;font-size:.7rem;letter-spacing:.05em;text-transform:uppercase;color:var(--royal,#4A3EA0);background:color-mix(in srgb,var(--royal,#4A3EA0) 12%,transparent);padding:4px 10px;border-radius:20px}'
+ '.qzc-count{font-size:.78rem;font-weight:600;color:var(--muted,#8a86a0)}'
+ '.qzc-bar{height:4px;border-radius:4px;background:color-mix(in srgb,var(--royal,#4A3EA0) 14%,transparent);margin:9px 0 14px;overflow:hidden}'
+ '.qzc-bar>i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,var(--royal,#4A3EA0),var(--accent,#9C7522));transition:width .4s ease}'
+ '.qzc-q{font-weight:600;font-size:1rem;margin-bottom:13px;line-height:1.5;color:var(--text,#1f2340)}'
+ '.qzc-opts{display:flex;flex-direction:column;gap:8px}'
+ '.qzc-opt{display:flex;align-items:center;gap:11px;text-align:left;width:100%;padding:11px 13px;border:1px solid var(--border,rgba(140,130,210,.35));background:var(--surface-2,rgba(140,130,210,.05));color:var(--text,inherit);border-radius:12px;cursor:pointer;font-size:.92rem;line-height:1.4;transition:.14s ease}'
+ '.qzc-opt:hover:not(:disabled){border-color:var(--royal,#4A3EA0);background:color-mix(in srgb,var(--royal,#4A3EA0) 8%,var(--surface-2,#fff));transform:translateY(-1px)}'
+ '.qzc-opt:disabled{cursor:default}'
+ '.qzc-txt{flex:1;min-width:0}'
+ '.qzc-let{flex:none;width:26px;height:26px;border-radius:8px;background:color-mix(in srgb,var(--royal,#4A3EA0) 12%,transparent);color:var(--royal,#4A3EA0);font-weight:700;font-size:.82rem;display:flex;align-items:center;justify-content:center;transition:.14s}'
+ '.qzc-mark{flex:none;font-weight:800;font-size:1.05rem;opacity:0;transition:.14s}'
+ '.qzc-opt.ok{border-color:#1f9d55;background:rgba(31,157,85,.12)}.qzc-opt.ok .qzc-let{background:#1f9d55;color:#fff}.qzc-opt.ok .qzc-mark{opacity:1;color:#1f9d55}'
+ '.qzc-opt.bad{border-color:#d64545;background:rgba(214,69,69,.10)}.qzc-opt.bad .qzc-let{background:#d64545;color:#fff}.qzc-opt.bad .qzc-mark{opacity:1;color:#d64545}'
+ '.qzc-opt.dim{opacity:.5}'
+ '.qzc-exp{margin-top:12px;font-size:.88rem;line-height:1.55;padding:11px 13px 11px 14px;border-radius:10px;border-left:3px solid var(--border);background:var(--surface-2,rgba(140,130,210,.06))}'
+ '.qzc-exp.g{border-left-color:#1f9d55}.qzc-exp.b{border-left-color:#d64545}'
+ '.qzc-exp b{display:block;margin-bottom:3px}'
+ '.qzc-foot{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;margin-top:14px}'
+ '.qzc-next{padding:9px 17px;border:0;background:var(--royal,#4A3EA0);color:#fff;border-radius:11px;font-weight:600;font-size:.88rem;font-family:inherit;cursor:pointer;transition:.14s}'
+ '.qzc-next:hover{filter:brightness(1.08);transform:translateY(-1px)}'
+ '.qzc-next.ghost{background:transparent;color:var(--royal,#4A3EA0);border:1px solid var(--border,rgba(140,130,210,.4))}'
+ '.qzc-final{text-align:center;padding:8px 0 4px}'
+ '.qzc-score{font-family:Newsreader,serif;font-size:2.1rem;font-weight:700;color:var(--royal,#4A3EA0);line-height:1}'
+ '.qzc-sclab{font-size:.9rem;color:var(--muted,#8a86a0);margin-top:5px}'
+ '.qzc-msg{font-size:.93rem;margin-top:9px;color:var(--text,inherit)}'
/* ===== Accueil du chat façon Gemini : mot de bienvenue centré + suggestions ===== */
+ '.cf-hello{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center!important;width:100%;min-height:56vh;padding:24px 16px;gap:4px;box-sizing:border-box}'
+ '.cf-hello-h{font-family:Newsreader,serif;font-size:clamp(1.55rem,3.4vw,2.35rem);font-weight:600;color:var(--text,#1f2340);line-height:1.15;text-align:center}'
+ '.cf-hello-p{color:var(--muted,#8a86a0);font-size:1rem;margin:4px 0 16px;text-align:center}'
+ '.cf-sugg{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;width:100%;max-width:580px}'
+ '.cf-sugg button{border:1px solid rgba(140,130,210,.38);background:rgba(140,130,210,.06);color:inherit;border-radius:15px;padding:12px 16px;font-size:.92rem;font-family:inherit;font-weight:600;cursor:pointer;transition:.13s}'
+ '.cf-sugg button:hover{border-color:var(--accent,#6c5ce7);background:rgba(140,130,210,.16);transform:translateY(-1px)}'
+ '.cp-msgs .cf-hello{min-height:38vh;padding:16px 8px}'
+ '.cp-msgs .cf-hello-h{font-size:1.3rem}'
+ '.cp-msgs .cf-hello-p{font-size:.9rem;margin-bottom:12px}'
+ '.cp-msgs .cf-sugg{gap:7px}'
+ '.cp-msgs .cf-sugg button{font-size:.82rem;padding:9px 12px;border-radius:12px}'
/* Barre de saisie plus douce et arrondie (façon Gemini) */
+ '.cf-inwrap .cf-in{border-radius:26px;box-shadow:0 6px 22px rgba(80,60,180,.10)}'
+ '.cp-in{border-radius:22px}';
function ensureChatCss(){ var e=document.getElementById('pbChatCss'); if(!e){ e=document.createElement('style'); e.id='pbChatCss'; document.head.appendChild(e); } if((!e.textContent||!e.textContent.length) && typeof PBCHAT_CSS==='string' && PBCHAT_CSS){ e.textContent=PBCHAT_CSS; } }
function fmtInlineLight(s){ var h=esc(s); h=h.replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>'); h=h.replace(/`([^`]+)`/g,'<code>$1</code>'); h=h.replace(/\n/g,'<br>'); return h; }
/* v253 : ancienne définition de fmtChat retirée — code mort (la dernière déclaration du même bloc l’emportait déjà) */
function agActiveBox(){ return (full&&!full.hidden)?cfMsgs:msgsEl; }
function agStop(box){ agStopHide(); if(!box) return; var b=document.createElement('button'); b.id='agStopBtn'; b.className='cb-stop'; b.textContent='⏹ Arrêter'; b.addEventListener('click',function(){ genCancel=true; }); box.appendChild(b); }
function agStopHide(){ var b=document.getElementById('agStopBtn'); if(b&&b.parentNode) b.parentNode.removeChild(b); }
function typeReveal(fullText){ return new Promise(function(resolve){
  ensureChatCss(); var box=agActiveBox(); if(!box){ resolve(); return; }
  var d=document.createElement('div'); d.className='cp-msg ai'; box.appendChild(d);
  var toks=String(fullText).split(/(\s+)/); var i=0, acc=''; genCancel=false; agStop(box);
  var total=toks.length, step=Math.max(1,Math.round(total/110));
  var iv=setInterval(function(){
    if(genCancel){ acc=String(fullText); i=total; }
    for(var k=0;k<step&&i<total;k++){ acc+=toks[i++]; }
    if(window.BrioRender){ if(!d._rs){ d._cur=document.createElement('span'); d._cur.className='cb-cur'; d._cur.textContent='▍'; d.appendChild(d._cur); d._rs=window.BrioRender.stream(d,{before:d._cur}); } d._rs.update(acc); if(i>=total && d._cur.parentNode) d._cur.remove(); } else d.innerHTML=fmtInlineLight(acc)+(i<total?'<span class="cb-cur">▍</span>':''); if(box.scrollHeight-box.scrollTop-box.clientHeight<160) box.scrollTop=box.scrollHeight;
    if(i>=total){ clearInterval(iv); if(d.parentNode) d.parentNode.removeChild(d); agStopHide(); resolve(); }
  }, 20);
}); }
/* v218 : suites proposées par l'IA ([[SUIVI]]a|b|c[[/SUIVI]]) → boutons cliquables */
function agSplitSuivi(raw){ raw=String(raw==null?'':raw); var items=[];
  raw=raw.replace(/\[\[SUIVI\]\]([\s\S]*?)(\[\[\/SUIVI\]\]|$)/g,function(m,a){ String(a).split(/\||\n/).forEach(function(x){ x=x.replace(/^[\s\-•*\d.)]+/,'').replace(/[*_`]/g,'').trim(); if(x && x.length<=80 && items.length<3) items.push(x); }); return ''; });
  return { text:raw.replace(/\s+$/,''), items:items }; }
function agChipsCtx(items){ ensureChatCss(); var box=agActiveBox(); if(!box||!items||!items.length) return;
  var row=document.createElement('div'); row.className='cp-chips pb-suivi';
  items.forEach(function(t){ var c=document.createElement('button'); c.className='cp-chip'; c.type='button'; c.textContent=t; c.addEventListener('click',function(){ if(row.parentNode) row.parentNode.removeChild(row); if(window.PB_ask) window.PB_ask(t); }); row.appendChild(c); });
  box.appendChild(row); box.scrollTop=box.scrollHeight; }
function agChips(){ ensureChatCss(); var box=agActiveBox(); if(!box) return;
  var row=document.createElement('div'); row.className='cp-chips';
  ['Donne un exemple concret','Un exercice pour m\'entraîner','Explique plus simplement','Teste-moi (QCM interactif)'].forEach(function(t){
    var c=document.createElement('button'); c.className='cp-chip'; c.textContent=t; c.addEventListener('click',function(){ ask(t); }); row.appendChild(c); });
  box.appendChild(row); box.scrollTop=box.scrollHeight;
}
function agQuizBuild(box,title,qs){
  ensureChatCss(); var wrap=document.createElement('div'); wrap.className='cp-msg ai qz-w'; var idx=0, score=0, summarized=false;
  function norm(q){ var c=(q.correct!=null?q.correct:(q.reponse!=null?q.reponse:(q.answer!=null?q.answer:q.bonne)));
    if(typeof c==='string'){ var L='ABCDEFGH'.indexOf(c.trim().toUpperCase()); c=(L>=0?L:parseInt(c,10)); }
    return {q:(q.q||q.question||''), ch:(q.choix||q.choices||q.options||q.reponses||[]), c:c, e:(q.explication||q.explanation||q.exp||'')}; }
  function render(){
    if(idx>=qs.length){ var pct=Math.round(score/qs.length*100);
      wrap.innerHTML='<div class="qzc-top"><span class="qzc-tag">🏁 Résultat</span><span class="qzc-count">'+esc(title)+'</span></div><div class="qzc-bar"><i style="width:100%"></i></div><div class="qzc-final"><div class="qzc-score">'+pct+'%</div><div class="qzc-sclab">'+score+' / '+qs.length+' bonnes réponses</div><div class="qzc-msg">'+(pct>=80?'Excellent, tu maîtrises ! 🎉':(pct>=50?'Bien joué, continue comme ça 💪':'On révise et on recommence 👍')+'')+'</div></div>';
      var foot=document.createElement('div'); foot.className='qzc-foot'; foot.style.justifyContent='center';
      var again=document.createElement('button'); again.className='qzc-next ghost'; again.textContent='↻ Recommencer'; again.addEventListener('click',function(){ idx=0; score=0; wrap._a=false; render(); }); foot.appendChild(again);
      if(pct<70){ var rev=document.createElement('button'); rev.className='qzc-next'; rev.textContent='📚 Réviser ce chapitre'; rev.addEventListener('click',function(){ ask('Je viens d\'avoir '+score+'/'+qs.length+' au QCM « '+title+' ». Explique-moi clairement ce chapitre, insiste sur mes erreurs probables, et donne-moi 3 exercices corrigés pour progresser.'); }); foot.appendChild(rev); }
      wrap.appendChild(foot);
      try{ if(window.PB_award) window.PB_award(qs.length*3,'QCM de Brio',{qcm:qs.length}); }catch(e){}
      try{ agRecordScore(title,score,qs.length); }catch(e){}
      if(!summarized){ summarized=true; try{ var c=cur(); c.msgs.push({role:'assistant',content:'✅ QCM « '+title+' » terminé — score '+score+'/'+qs.length+' ('+pct+'%).'}); c.t=Date.now(); save(); }catch(e){} }
      box.scrollTop=box.scrollHeight; return; }
    var q=norm(qs[idx]);
    wrap.innerHTML='<div class="qzc-top"><span class="qzc-tag">✦ QCM</span><span class="qzc-count">Question '+(idx+1)+' / '+qs.length+'</span></div><div class="qzc-bar"><i style="width:'+Math.round(idx/qs.length*100)+'%"></i></div><div class="qzc-q">'+vecSpans(fmtChat(q.q))+'</div>';
    var opts=document.createElement('div'); opts.className='qzc-opts'; wrap._a=false;
    q.ch.forEach(function(ch,i){ var b=document.createElement('button'); b.className='qzc-opt'; b.type='button';
      b.innerHTML='<span class="qzc-let">'+('ABCDEFGH'[i]||'?')+'</span><span class="qzc-txt">'+vecMk(ch)+'</span><span class="qzc-mark"></span>';
      b.addEventListener('click',function(){ if(wrap._a) return; wrap._a=true; var good=(i===q.c); if(good) score++;
        Array.prototype.forEach.call(opts.children,function(x,j){ x.disabled=true; var mk=x.querySelector('.qzc-mark');
          if(j===q.c){ x.classList.add('ok'); if(mk) mk.textContent='✓'; }
          else if(j===i){ x.classList.add('bad'); if(mk) mk.textContent='✗'; }
          else { x.classList.add('dim'); } });
        var ex=document.createElement('div'); ex.className='qzc-exp '+(good?'g':'b'); ex.innerHTML='<b>'+(good?'✅ Bonne réponse':'❌ Pas tout à fait')+'</b>'+fmtChat(q.e);
        wrap.appendChild(ex); try{ renderMath(ex); }catch(_){}
        var foot=document.createElement('div'); foot.className='qzc-foot';
        var nx=document.createElement('button'); nx.className='qzc-next'; nx.textContent=(idx+1>=qs.length?'Voir mon score →':'Suivant →');
        nx.addEventListener('click',function(){ idx++; render(); }); foot.appendChild(nx); wrap.appendChild(foot); box.scrollTop=box.scrollHeight;
      }); opts.appendChild(b); });
    wrap.appendChild(opts); try{ renderMath(wrap); }catch(_){} box.scrollTop=box.scrollHeight;
  }
  render(); return wrap;
}
function agQuiz(args){ if(!args) return false; var qs=args.questions||args.qcm||args.items||args.quiz; if(!Array.isArray(qs)||!qs.length) return false;
  var box=agActiveBox(); if(!box) return false; var title=args.titre||args.title||args.sujet||'QCM'; box.appendChild(agQuizBuild(box,title,qs)); box.scrollTop=box.scrollHeight; return true; }

  /* ===== Agent : création de pages ===== */
/* ===== Agent « créer une page/onglet » : l'IA génère une vraie page persistante ===== */
var PG_CSS=''
+ '#pbPagesModal{position:fixed;inset:0;z-index:100001;background:rgba(20,18,40,.55);backdrop-filter:blur(3px);display:flex;align-items:flex-start;justify-content:center;padding:24px 12px;overflow:auto}'
+ '#pbPagesModal[hidden]{display:none!important}'
+ '#pbPagesModal .pg-in{background:var(--card,#fff);color:inherit;max-width:640px;width:100%;border-radius:14px;box-shadow:0 24px 70px rgba(0,0,0,.4);overflow:hidden;margin:auto}'
+ '#pbPagesModal .pg-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px 16px;border-bottom:1px solid rgba(140,130,210,.25)}'
+ '#pbPagesModal .pg-ttl{font-weight:800;font-size:1.05rem}'
+ '#pbPagesModal .pg-ttl span{color:var(--accent,#6c5ce7)}'
+ '#pbPagesModal .pg-close{border:0;background:transparent;color:inherit;font-size:1.5rem;cursor:pointer;line-height:1;opacity:.7}'
+ '#pbPagesModal .pg-close:hover{opacity:1}'
+ '#pbPagesModal .pg-list{padding:10px 14px 16px;max-height:70vh;overflow:auto}'
+ '#pbPagesModal .pg-row{display:flex;align-items:stretch;gap:8px;margin:8px 0}'
+ '#pbPagesModal .pg-open{flex:1;display:flex;align-items:center;gap:11px;text-align:left;padding:12px 13px;border:1px solid rgba(140,130,210,.32);background:rgba(140,130,210,.06);color:inherit;border-radius:11px;cursor:pointer}'
+ '#pbPagesModal .pg-open:hover{border-color:var(--accent,#6c5ce7);background:rgba(140,130,210,.14)}'
+ '#pbPagesModal .pg-emo{font-size:1.3rem;flex:none}'
+ '#pbPagesModal .pg-t{font-weight:700;flex:1;line-height:1.3}'
+ '#pbPagesModal .pg-d{font-size:.72rem;opacity:.6;flex:none}'
+ '#pbPagesModal .pg-del{flex:none;width:42px;border:1px solid rgba(214,69,69,.3);background:rgba(214,69,69,.06);color:#d64545;border-radius:11px;font-size:1.3rem;cursor:pointer}'
+ '#pbPagesModal .pg-del:hover{background:rgba(214,69,69,.16)}'
+ '#pbPagesModal .pg-empty{padding:26px 12px;text-align:center;opacity:.75;line-height:1.6}'
+ '#pbPagesModal .pg-note{padding:0 16px 16px;font-size:.76rem;opacity:.6;line-height:1.5}';
function agLoadPages(){ try{ return JSON.parse(localStorage.getItem('pb_pages'))||[]; }catch(e){ return []; } }
function agSavePages(a){ try{ localStorage.setItem('pb_pages',JSON.stringify(a.slice(0,60))); }catch(e){} if(window.PB_onPagesChange){ try{ window.PB_onPagesChange(a.slice(0,60)); }catch(e){} } agPagesBadge(); }
window.PB_pages={ getAll:function(){ return agLoadPages(); }, setAll:function(arr){ if(Array.isArray(arr)){ try{ localStorage.setItem('pb_pages',JSON.stringify(arr.slice(0,60))); }catch(e){} agPagesBadge(); } } };
function agPagesBadge(){ try{ var n=agLoadPages().length; document.querySelectorAll('.nav-pages-badge').forEach(function(b){ b.textContent=n?('('+n+')'):''; }); }catch(e){} }
function agCreatePage(args, sourceText){ args=args||{};
  var md=args.contenu||args.markdown||args.corps||args.content||args.texte||sourceText||'';
  if(!md || !String(md).trim()){ agToast('La page était vide.'); return false; }
  var title=(args.titre||args.title||args.nom||agGuessTitle(md)||'Nouvelle page').toString().slice(0,80);
  var emoji=(args.emoji||args.icone||'✦').toString().slice(0,4);
  var id='pg'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
  var pages=agLoadPages(); pages.unshift({id:id,title:title,emoji:emoji,md:String(md),t:Date.now()}); agSavePages(pages);
  agToast('✦ Nouvelle page créée : '+title);
  setTimeout(function(){ agOpenPage(id); },250);
  return true;
}
function agOpenPage(id){ var p=agLoadPages().filter(function(x){return x.id===id;})[0]; if(!p){ agToast('Page introuvable.'); return; }
  agDocFromText(p.md, (p.emoji?p.emoji+' ':'')+p.title, 'PAGE CRÉÉE PAR L\'IA'); }
function agPagesModal(){ var m=document.getElementById('pbPagesModal'); if(m) return m;
  var st=document.createElement('style'); st.textContent=PG_CSS; document.head.appendChild(st);
  m=document.createElement('div'); m.id='pbPagesModal'; m.hidden=true;
  m.innerHTML='<div class="pg-in"><div class="pg-bar"><div class="pg-ttl">&#10022; Mes <span>Créations</span></div><button class="pg-close" id="pgClose" aria-label="Fermer">&times;</button></div><div class="pg-list" id="pgList"></div><div class="pg-note">Pages générées par Brio, enregistrées sur cet appareil (et sur ton compte si tu es connecté). Demande-lui : « crée une page sur … ».</div></div>';
  document.body.appendChild(m);
  function hide(){ m.hidden=true; document.body.classList.remove('noscroll'); }
  m.querySelector('#pgClose').addEventListener('click',hide);
  m.addEventListener('click',function(e){ if(e.target===m) hide(); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape' && !m.hidden) hide(); });
  return m;
}
function agOpenPagesList(){ var m=agPagesModal(); var body=m.querySelector('#pgList'); var pages=agLoadPages();
  if(!pages.length){ body.innerHTML='<div class="pg-empty">Aucune page pour l\'instant.<br>Ouvre Brio et écris par exemple :<br><b>« crée une page qui résume le chapitre des limites »</b>.</div>'; }
  else { body.innerHTML=''; pages.forEach(function(p){
    var row=document.createElement('div'); row.className='pg-row';
    var op=document.createElement('button'); op.className='pg-open'; op.type='button';
    op.innerHTML='<span class="pg-emo">'+esc(p.emoji||'✦')+'</span><span class="pg-t">'+esc(p.title)+'</span><span class="pg-d">'+new Date(p.t).toLocaleDateString('fr-FR')+'</span>';
    op.addEventListener('click',function(){ m.hidden=true; document.body.classList.remove('noscroll'); agOpenPage(p.id); });
    var del=document.createElement('button'); del.className='pg-del'; del.type='button'; del.innerHTML='&times;'; del.title='Supprimer';
    del.addEventListener('click',function(e){ e.stopPropagation(); var a=agLoadPages().filter(function(x){return x.id!==p.id;}); agSavePages(a); agOpenPagesList(); });
    row.appendChild(op); row.appendChild(del); body.appendChild(row);
  }); }
  m.hidden=false; document.body.classList.add('noscroll');
}
window.PB_openPages=agOpenPagesList;
(function(){ try{ document.querySelectorAll('.nav-pages').forEach(function(np){ np.addEventListener('click',function(e){ e.preventDefault(); agOpenPagesList(); }); }); agPagesBadge(); }catch(e){} })();

  /* ===== Questionnaire interactif + thème ===== */
/* ===== Questionnaire interactif (réponses renvoyées à l'IA) + contrôle du thème ===== */
var SV_CSS=''
+ '.sv-w .sv-q{font-weight:600;margin:12px 0 3px;line-height:1.4}'
+ '.sv-w .sv-hint{font-size:.7rem;opacity:.6;margin-bottom:6px}'
+ '.sv-w .sv-opts{display:flex;flex-wrap:wrap;gap:7px}'
+ '.sv-w .sv-opt{border:1.5px solid rgba(140,130,210,.4);background:rgba(255,255,255,.55);color:inherit;border-radius:18px;padding:8px 13px;font-size:.88rem;cursor:pointer;line-height:1.25;transition:.12s}'
+ '.sv-w .sv-opt:hover:not(:disabled){border-color:var(--accent,#6c5ce7);background:rgba(140,130,210,.12)}'
+ '.sv-w .sv-opt.sel{background:var(--accent,#6c5ce7);border-color:var(--accent,#6c5ce7);color:#fff;font-weight:600}'
+ '.sv-w .sv-opt:disabled{cursor:default;opacity:.9}'
+ '.sv-w .sv-submit{margin-top:14px;width:100%}';
function ensureSvCss(){ var e=document.getElementById('pbSvCss'); if(!e){ e=document.createElement('style'); e.id='pbSvCss'; document.head.appendChild(e); } if((!e.textContent||!e.textContent.length) && typeof SV_CSS==='string' && SV_CSS){ e.textContent=SV_CSS; } }
/* v253 : ancienne définition de agSurveyBuild retirée — code mort (la dernière déclaration du même bloc l’emportait déjà) */
function agSurvey(args){ if(!args) return false; var qs=args.questions||args.items||args.sondage; if(!Array.isArray(qs)||!qs.length) return false;
  var box=agActiveBox(); if(!box) return false; var title=args.titre||args.title||args.sujet||'Questionnaire';
  box.appendChild(agSurveyBuild(box,title,qs)); box.scrollTop=box.scrollHeight; return true; }
function agTheme(args){ args=args||{}; var m=(args.mode||args.theme||args.valeur||args.apparence||args.value||'').toString().toLowerCase();
  var set; if(/somb|dark|nuit|noir/.test(m)) set='dark'; else if(/clair|light|jour|blanc/.test(m)) set='light'; else if(/auto|system|systèm|systeme|défaut|defaut/.test(m)) set='system'; else return false;
  try{ var K='planbataille_v1', o={}; try{ o=JSON.parse(localStorage.getItem(K))||{}; }catch(e){} o.theme=set; localStorage.setItem(K,JSON.stringify(o)); }catch(e){}
  var root=document.documentElement;
  if(set==='light'||set==='dark') root.setAttribute('data-theme',set); else root.removeAttribute('data-theme');
  var dark = set==='dark' || (set!=='light' && window.matchMedia && window.matchMedia('(prefers-color-scheme:dark)').matches);
  var ic=document.getElementById('themeIcon'), tx=document.getElementById('themeTxt'); if(ic) ic.textContent=dark?'☾':'☀'; if(tx) tx.textContent=dark?'Sombre':'Clair';
  agToast('Thème : '+(set==='dark'?'sombre':(set==='light'?'clair':'automatique'))); return true;
}

  /* ===== Fiabilisation planning + conversion auto QCM ===== */
/* ===== Fiabilisation : assistant planning déterministe + conversion auto QCM texte→cliquable ===== */

/* -- agSurveyBuild REDÉFINI : accepte un callback onSubmit(valeurs, qs). Sans callback, envoie à l'IA. -- */
function agSurveyBuild(box,title,qs,onSubmit){
  ensureChatCss(); ensureSvCss();
  var wrap=document.createElement('div'); wrap.className='cp-msg ai qz-w sv-w';
  var state=qs.map(function(){ return []; });
  var custom=qs.map(function(){ return ''; });
  wrap.innerHTML='<div class="qzc-head">📝 '+esc(title)+'</div><div class="qzc-q" style="font-weight:500">Choisis tes réponses (ou écris la tienne), puis clique « Envoyer ».</div>';
  qs.forEach(function(q,qi){ var multi=!!(q.multi||q.multiple||q.plusieurs);
    var qd=document.createElement('div'); qd.className='sv-q'; qd.textContent=(qi+1)+'. '+(q.q||q.question||'');
    var hint=document.createElement('div'); hint.className='sv-hint'; hint.textContent=multi?'Plusieurs réponses possibles':'Une seule réponse';
    var opts=document.createElement('div'); opts.className='sv-opts';
    var ch=q.choix||q.choices||q.options||q.reponses||[];
    ch.forEach(function(c,ci){ var b=document.createElement('button'); b.type='button'; b.className='sv-opt'; b.innerHTML=vecMk(c);
      b.addEventListener('click',function(){ if(wrap._done) return;
        if(multi){ var k=state[qi].indexOf(ci); if(k>=0){ state[qi].splice(k,1); b.classList.remove('sel'); } else { state[qi].push(ci); b.classList.add('sel'); } }
        else { state[qi]=[ci]; Array.prototype.forEach.call(opts.children,function(x){ if(x.classList&&x.classList.contains('sv-opt')) x.classList.remove('sel'); }); b.classList.add('sel'); }
      }); opts.appendChild(b); });
    /* Bouton « Autre réponse » (texte libre), comme le sélecteur de Claude */
    var ob=document.createElement('button'); ob.type='button'; ob.className='sv-opt sv-other'; ob.innerHTML='✍️ Autre réponse'; ob.style.borderStyle='dashed';
    var oin=document.createElement('input'); oin.type='text'; oin.className='sv-otherin'; oin.placeholder='Écris ta réponse…';
    oin.style.cssText='display:none;width:100%;margin-top:7px;padding:9px 12px;border:1px solid var(--royal,#4A3EA0);border-radius:10px;font-family:inherit;font-size:.9rem;background:var(--surface,#fff);color:var(--text,#000);box-sizing:border-box';
    ob.addEventListener('click',function(){ if(wrap._done) return; var show=(oin.style.display==='none'); oin.style.display=show?'block':'none'; ob.classList.toggle('sel',show); if(show){ setTimeout(function(){ oin.focus(); },30); } else { custom[qi]=''; oin.value=''; } });
    oin.addEventListener('input',function(){ custom[qi]=oin.value; });
    oin.addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); } });
    opts.appendChild(ob); opts.appendChild(oin);
    wrap.appendChild(qd); wrap.appendChild(hint); wrap.appendChild(opts);
  });
  var submit=document.createElement('button'); submit.type='button'; submit.className='qzc-next sv-submit'; submit.textContent='Envoyer mes réponses ✓';
  submit.addEventListener('click',function(){ if(wrap._done) return;
    var any=state.some(function(a){ return a.length; }) || custom.some(function(c){ return c&&c.trim(); });
    if(!any){ agToast('Choisis ou écris au moins une réponse.'); return; }
    wrap._done=true; submit.disabled=true; submit.textContent='Réponses envoyées ✓';
    wrap.querySelectorAll('.sv-opt').forEach(function(x){ x.disabled=true; });
    wrap.querySelectorAll('.sv-otherin').forEach(function(x){ x.disabled=true; });
    var vals=qs.map(function(q,qi){ var ch=q.choix||q.choices||q.options||q.reponses||[]; var a=state[qi].map(function(i){ return ch[i]; }); if(custom[qi]&&custom[qi].trim()) a.push(custom[qi].trim()); return a; });
    if(typeof onSubmit==='function'){ setTimeout(function(){ try{ onSubmit(vals,qs); }catch(e){} },120); return; }
    var lines=qs.map(function(q,qi){ return (qi+1)+'. '+(q.q||q.question||'')+' → '+(vals[qi].length?vals[qi].join(', '):'(sans réponse)'); });
    var txt='Voici mes réponses au questionnaire « '+title+' » :\n'+lines.join('\n')+'\n\nTu peux maintenant continuer à partir de ces réponses.';
    setTimeout(function(){ ask(txt); },150);
  });
  wrap.appendChild(submit);
  return wrap;
}

/* -- Détection d'intention -- */
function agWantsPlanning(t){ var s=(t||'').toLowerCase();
  if(!/\bplanning\b|emploi du temps/.test(s)) return false;
  if(/^(ouvre|montre|affiche|voir|revois|où|ou est)\b/.test(s.trim())) return false;
  return /(cr[ée]|construi|fais|f[ai]s|g[ée]n[èe]re|pr[ée]par|organi|veux|donne|aide|remplir|onglet|planifi|besoin)/.test(s) || /^\s*planning/.test(s);
}
function agWantsPage(t){ var s=(t||'').toLowerCase(); if(/\bplanning\b|emploi du temps/.test(s)) return null;
  if(/\b(html|css|javascript|js|python|code|coder|script|programme|programmation|web|site|bouton|fonction|classe|balise|composant|framework|react)\b/.test(s)) return null;
  var m=s.match(/(?:cr[ée]{1,2}e?r?|construi(?:s|re)?|fais|f[ai]s|g[ée]n[èe]re|ajoute|nouvel(?:le)?)\s+(?:moi\s+)?(?:un[e]?\s+)?(?:nouvel(?:le)?\s+)?(onglet|page)\b(?:\s+(?:sur|pour|de|d'|:|intitul[ée]e?)\s*(.+))?/);
  if(!m) return null; var subj=(m[2]||'').trim().replace(/[.?!]+$/,''); return subj?subj.slice(0,60):'Nouvelle page'; }

/* Détecte l'intention « média » (carte mentale / vidéo / MP3) pour forcer l'outil correspondant. */
/* L'élève demande une VIDÉO DE PRÉSENTATION / PUBLICITAIRE du site (montrant les onglets).
   Il faut : une intention « vidéo/présentation/pub » + une référence au site/à Brio/aux onglets. */
function agWantsPromo(t){ var s=(t||'').toString().toLowerCase().replace(/applications?\s+(num[ée]riques?|directes?|du\s+(th[ée]or[èe]me|cours)|de\s+la\s+(formule|loi|m[ée]thode|propri[ée]t[ée]))/g,' ');   /* v251 : « application numérique » n'est pas « l'application Brio » (une vidéo de physique devenait la vidéo vitrine) */
  if(/\d\s*(kg|n|m\/s|j)\b|f\s*\(\s*x\s*\)\s*=/.test(s)) return false;
  var kind=/\bvid[ée]os?\b|\breels?\b|\bpub(licit[ée]s?|licitaire)?\b|\bpromo(tionnelle?)?\b|b[ae]nde[\s-]?annonce|\bteaser\b|\btrailer\b|\bspot\b|pr[ée]sentation|\bd[ée]mo\b|vitrine|clip\s+de\s+pr[ée]sentation/.test(s);
  var about=/\bsite\b|\bbrio\b|بريو|\bappli(cation)?\b|la\s+plateforme|(toutes?|tous?)\s+(les?\s+)?(onglets?|pages?)|\bonglets?\b|contenu\s+du\s+site/.test(s);
  if(about && /reels?\s+(instagram|insta)|vid[ée]o\s+(de\s+)?lancement|vid[ée]o\s+vitrine|montre[rz]?\s+(moi\s+)?(le\s+)?contenu\s+du\s+site|إشهار|اشهار|فيديو\s+(ترويجي|إعلاني|اعلاني)/.test(s)) return true;
  var promoish=/pub(licit[ée]s?|licitaire)?|promo|promotionnelle?|b[ae]nde[\s-]?annonce|teaser|trailer|\bspot\b|pr[ée]sent|vitrine|\bd[ée]mo\b|montre[rz]?\s+(le\s+site|brio|tout|tous?\s+les?\s+onglets?|toutes?\s+les?\s+pages?)/.test(s);
  /* « la vidéo de publicité », « une pub pour téléphone / pc » : dans Brio, c'est la pub de Brio */
  if(/vid[ée]os?\s+(de\s+)?(pub\b|publicit|promo)|vid[ée]os?\s+publicitaires?|spot\s+publicitaire|\bpub(licit[ée])?\s+(pour|sur|en)\s+(le\s+|un\s+|l['’])?(pc|ordinateur|ordi|t[ée]l[ée]phone|mobile|portable|youtube|tiktok|instagram|reels?|statut|whatsapp)\b|^\s*(fais|faites|donne|cr[ée]e|g[ée]n[ée]re|montre)[\s-]*(moi|nous)?\s+(la|une|ta)\s+(pub|publicit[ée])\b/.test(s) && !/\b(mon|ma|mes|notre)\s+(projet|entreprise|produit|boutique|exposé|expose)\b/.test(s)) return true;
  if(!about) return false;
  if(kind && (promoish || /\bvid[ée]o|\breels?\b/.test(s))) return true;   /* « fais un reel sur Brio » */
  return false; }
function agWantsMedia(t){ var s=(t||'').toString().toLowerCase();
  if(/carte\s+(mentale|heuristique|conceptuelle|des\s+id[ée]es)|mind[\s-]?map|sch[ée]ma\s+(mental|d['’]?id[ée]es|conceptuel)/.test(s)) return 'mindmap';
  if(/figure\s+(interactive|dynamique|manipulable)|graphique\s+interactif|courbe\s+interactive|avec\s+(des\s+)?curseurs?|cercle\s+trigo|toile\s+d['’]?araign|manipuler\s+(la\s+)?(courbe|figure|fonction)|faire\s+varier\s+(le|les|a|b|m)\b|geogebra|simulation\s+(de\s+)?(la\s+)?trajectoire/.test(s)) return 'figure';
  if(/\bvid[ée]os?\b|capsule\s+vid|en\s+vid[ée]o|mini[\s-]?cours\s+en\s+vid/.test(s)) return 'video';
  if(/\bmp3\b|\bpodcast\b|fichier\s+audio|version\s+audio|en\s+audio|\b[àa]\s+voix\s+haute\b|lis[\s-]*(moi|le|la)[^.?!]{0,30}\b(audio|voix|haute)\b/.test(s)) return 'mp3';
  return null; }
/* Durée demandée pour une vidéo (en minutes, 1 à 10) — ex. « en 10 minutes », « de 5 min », « 8mn ». 0 si non précisé. */
function agWantsMinutes(t){ var m=String(t||'').match(/(\d{1,2})\s*(?:min(?:ute)?s?|mn)\b/i); if(!m) return 0; var n=parseInt(m[1],10); if(!(n>0)) return 0; return Math.max(1,Math.min(10,n)); }

/* Construit une carte mentale à partir d'une réponse en texte (titres en gras ou ##, puces) — repli si l'IA n'émet pas la balise. */
function agTextToMindmap(clean){
  var lines=String(clean||'').split('\n'), branches=[], cur=null;
  function clr(x){ return String(x||'').replace(/[*_`#>•▸▪◦·–—]+/g,' ').replace(/^\s*[-]\s*/,'').replace(/\s+/g,' ').trim(); }
  for(var i=0;i<lines.length;i++){ var t=(lines[i]||'').trim(); if(!t) continue;
    var mh=t.match(/^#{1,4}\s+(.+)$/);
    var mb=t.match(/^[-*]?\s*\*\*([^*]{2,60})\*\*\s*:?\s*(.*)$/);
    var ms=t.match(/^[-*•▸▪◦]\s+(.+)$/);
    if(mh){ var n1=clr(mh[1]).slice(0,48); if(n1){ cur={t:n1,sous:[]}; branches.push(cur); } continue; }
    if(mb){ var n2=clr(mb[1]).slice(0,48); if(n2){ cur={t:n2,sous:[]}; branches.push(cur); var r=clr(mb[2]); if(r) cur.sous.push(r.slice(0,80)); } continue; }
    if(ms && cur){ var sv=clr(ms[1]).slice(0,80); if(sv) cur.sous.push(sv); continue; }
  }
  branches=branches.filter(function(b){ return b.t; }).slice(0,6).map(function(b){ b.sous=(b.sous||[]).slice(0,4); return b; });
  if(branches.length<2) return null;
  var centre=agGuessTitle(clean)||'Carte mentale';
  return {centre:centre.slice(0,60), branches:branches}; }

/* Construit des diapositives de vidéo à partir d'une leçon en TEXTE (titres ##, puces, narration) —
   robuste même si la réponse est longue ou tronquée : chaque section devient une diapo typée. */
function brioPlotSpec(exprs){ try{ var objs=[], ys=[]; (exprs||[]).slice(0,4).forEach(function(e,i){ var f=agCompile(e); if(!f) return; for(var x=-6;x<=6;x+=.05){ var y=f(x); if(isFinite(y)&&Math.abs(y)<1e6) ys.push(y); } objs.push({type:'function',id:['f','g','h','k'][i],expr:String(e)}); }); if(!objs.length) return null;
  ys.sort(function(a,b){ return a-b; }); var lo=ys[Math.floor(ys.length*.03)]||-5, hi=ys[Math.floor(ys.length*.97)-1]||5; if(hi-lo<2){ lo-=1; hi+=1; } var pad=(hi-lo)*.12; return {version:1,kind:'plot',title:'Courbe'+(objs.length>1?'s':'')+' de '+objs.map(function(o){ return o.id+'(x) = '+String(o.expr).replace(/\^2/g,'²').replace(/\^3/g,'³').replace(/\*/g,'').replace(/-/g,' − ').replace(/\+/g,' + ').replace(/\s+/g,' ').trim(); }).join(' ; '),xmin:-6,xmax:6,ymin:Math.floor(lo-pad),ymax:Math.ceil(hi+pad),objects:objs}; }catch(_){ return null; } }
function agPlanToSlides(clean, topic){ var L=String(clean||'').replace(/\r/g,'').split('\n').map(function(l){ return l.trim(); }).filter(Boolean), items=[];
  L.forEach(function(l){ var m=l.match(/^(?:\d+[.)]|[-*•]|[IVX]+[.)])\s*(.+)$/); if(m){ var it=m[1].replace(/[*_`#]/g,'').trim(); if(it.length>2 && items.length<8) items.push(it); } });
  if(items.length<2){ var sent=String(clean||'').replace(/[*_`#>]/g,'').replace(/([.!?])\s+/g,'$1\n').split('\n').filter(function(x){ return x.length>25; }); for(var i=0;i<sent.length&&items.length<6;i+=2) items.push(sent.slice(i,i+2).join(' ')); }
  if(items.length<2) return []; var T=String(topic||'').replace(/^\s*(fais|cr[ée]e)[- ](moi)?\s*(une?\s+)?vid[ée]o\s+(sur|de)\s+/i,'').replace(/[*`#]/g,'').trim().slice(0,70)||'Vidéo de cours';
  var out=[{t:T, kind:'intro', p:[], say:'Dans cette vidéo : '+items.map(function(x){ return x.replace(/\s*\(.*?\)\s*/g,' ').trim(); }).join(', ')+'.'}];
  items.forEach(function(it,i){ out.push({t:it.split(/[:—–]/)[0].trim().slice(0,70), kind:'cours', p:[it], say:'Partie '+(i+1)+' : '+it+'.'}); });
  out.push({t:'À retenir', kind:'bilan', p:items.slice(0,5), say:'À retenir : '+items.slice(0,4).join(' ; ')+'.'}); return out; }
function agTextToVideo(clean){
  var text=String(clean||'').replace(/\r/g,''), lines=text.split('\n'), slides=[], cur=null;
  var KM=[['intro','intro'],['exemple','exemple'],['exercice','exercice'],['application','exercice'],['correction','correction'],['solution','correction'],['formule','formule'],['théorème','formule'],['theoreme','formule'],['propriété','cours'],['definition','cours'],['définition','cours'],['question','question'],['à toi de jouer','question'],['copie','correction'],['a toi de jouer','question'],['à retenir','conclusion'],['a retenir','conclusion'],['retenir','conclusion'],['conclusion','conclusion'],['résumé','conclusion'],['resume','conclusion'],['bilan','conclusion'],['cours','cours'],['explication','cours'],['méthode','exemple'],['methode','exemple']];
  function inferKind(s){ s=(s||'').toLowerCase(); if(/formules|relations|à apprendre/.test(s)) return 'formules'; for(var i=0;i<KM.length;i++){ if(s.indexOf(KM[i][0])>=0) return KM[i][1]; } return 'cours'; }
  var TYPES='COPIE|QUESTION|À TOI DE JOUER|A TOI DE JOUER|FORMULES|RELATIONS|INTRO|COURS|EXEMPLE|EXERCICE|APPLICATION|CORRECTION|SOLUTION|CONCLUSION|DÉFINITION|DEFINITION|PROPRIÉTÉ|THÉORÈME|MÉTHODE|METHODE|À RETENIR|A RETENIR|RÉSUMÉ|RESUME|BILAN';
  var reType=new RegExp('^\\s*\\[?('+TYPES+')\\]?\\s*[:|\\-–]\\s*(.*)$','i');
  function cleanTitle(s){ return String(s||'').replace(/[*`#>]/g,'').replace(reType,'$2')
      .replace(/^\s*[A-ZÀ-Ý][A-ZÀ-Ý0-9 ]{1,22}\s*[|:]\s*/,'')   /* retire une étiquette « LABEL | » même non reconnue (ex. NOTATION |) */
      .replace(/^\s*\d+[.)]\s*/,'').replace(/\s+/g,' ').trim(); }
  for(var i=0;i<lines.length;i++){ var t=(lines[i]||'').trim(); if(!t) continue;
    /* « **Visuel :** … », « _Formule_: … », « > Calcul : … » → clés reconnues (sinon la consigne était LUE par la voix) */
    t=t.replace(/^>\s*/,'').replace(/^([-*•]\s+)?(\*\*|__|\*|_)((?:visuels?|graphe|courbe|formule|calculs?|variations?|signes?|tableau de (?:variations|signes)|relation|[ée]tape\\s*\\d*|voix|narration|annotation|bar[èe]me|temps|correcteur|pi[èe]ge|note|q|question|r[ée]ponse|explication))\2(\s*[:\-–])/i,'$1$3$4').replace(/^([-*•]\s+)?(\*\*|__)((?:visuels?|graphe|courbe|formule|calculs?|variations?|signes?|tableau de (?:variations|signes)|relation|[ée]tape\\s*\\d*|voix|narration|annotation|bar[èe]me|temps|correcteur|pi[èe]ge|note|q|question|r[ée]ponse|explication))\s*[:\-–]\s*\2/i,'$1$3:');
    var mh=t.match(/^#{1,4}\s+(.+)$/) || t.match(/^\*\*([^*]{2,80})\*\*\s*:?\s*$/);
    var mt=t.match(reType);
    var head = mh ? mh[1] : (mt ? ((mt[1]+' '+(mt[2]||'')).trim()) : null);
    if(head){ var kindHint=mt?mt[1]:(new RegExp('\\b('+TYPES+')\\b','i').exec(head)||[])[0];
      cur={t:cleanTitle(head)||cleanTitle(mt&&mt[1]||'')||'Point clé', p:[], say:'', f:'', g:'', v:'', steps:[], rel:[], calc:[], tv:'', ts:'', kind:inferKind(kindHint||head)}; if(cur.kind==='question'){ cur.q={q:'',choices:[],ans:0,exp:''}; }
      slides.push(cur); continue; }
    if(!cur) continue;
    var mv=t.match(/^(?:🎙️|🎤|▶️|voix|narration|dire|narrateur)\s*[:\-]\s*(.+)$/i); if(mv){ var _vt=mv[1].trim(), _cut=_vt.search(/(?:^|\s)(?:visuel|graphe|variations|signes|annotation|bar[èe]me|correcteur)\s*:/i); if(_cut>=0){ var _dir=_vt.slice(_cut).trim(); _vt=_vt.slice(0,_cut).trim(); lines.splice(i+1,0,_dir); } if(_vt) cur.say=(cur.say?cur.say+' ':'')+_vt; continue; }
    var mph=t.replace(/^[-*•]\s+/,'').match(/^(?:photo|image|📷)\s*[:\-–]\s*(.+)$/i); if(mph){ if(!cur.photo) cur.photo=mph[1].replace(/[`*"]/g,'').trim().slice(0,80); continue; }
    var mf=t.replace(/^[-*•]\s+/,'').match(/^(?:formule|📐)\s*[:\-]\s*(.+)$/i); if(mf){ if(!cur.f) cur.f=mf[1].replace(/[`$]/g,'').trim(); continue; }
    var mvz=t.replace(/^[-*•]\s+/,'').match(/^(?:visuel|animation|simulation|exp[ée]rience|🎞️)\s*[:\-]\s*(.+)$/i); if(mvz){ if(!cur.v) cur.v=mvz[1].replace(/[`*]/g,'').trim().slice(0,200); continue; }
    var mg=t.replace(/^[-*•]\s+/,'').match(/^(?:graphe?|courbe|graph|📈)\s*[:\-]\s*(.+)$/i); if(mg){ if(!cur.g) cur.g=mg[1].replace(/[`$*]/g,'').trim().slice(0,120); continue; }
    var mrl=t.replace(/^[-*•]\s+/,'').match(/^(?:relation|formule\s+\d|à\s+apprendre)\s*[:\-–]\s*(.+)$/i); if(mrl){ if(cur.rel.length<4) cur.rel.push(mrl[1].replace(/[`*]/g,'').trim().slice(0,160)); continue; }
    var t2=t.replace(/^[-*•]\s+/,'');
    var mtv=t2.match(/^(?:tableau\s+de\s+)?variations?\s*[:\-–]\s*(.+)$/i); if(mtv && /(^|[;\s])x\s*:/.test(mtv[1]) && /[|;]/.test(mtv[1])){ cur.tv=mtv[1].replace(/[`*]/g,'').trim().slice(0,400); continue; }
    var mts=t2.match(/^(?:tableau\s+de\s+)?signes?\s*[:\-–]\s*(.+)$/i); if(mts && /(^|[;\s])x\s*:/.test(mts[1]) && /[|;]/.test(mts[1])){ cur.ts=mts[1].replace(/[`*]/g,'').trim().slice(0,400); continue; }
    var mc=t2.match(/^(?:calcul|au\s+tableau|✍️)\s*\d*\s*[:\-–)]\s*(.+)$/i); if(mc){ if(cur.calc.length<7) cur.calc.push(mc[1].replace(/[`*]/g,'').trim().slice(0,180)); continue; }
    var man2=t2.match(/^annotation\s*\d*\s*[:\-–]\s*(.+)$/i); if(man2){ var pa=man2[1].split(/\s*;\s*/), an={x:50,y:50,ok:false,note:'',pts:''}; pa.forEach(function(z){ var mx=z.match(/^x\s*=\s*([\d.,]+)/i), my=z.match(/^y\s*=\s*([\d.,]+)/i); if(mx) an.x=parseFloat(mx[1].replace(',','.')); else if(my) an.y=parseFloat(my[1].replace(',','.')); else if(/^(✓|✔|ok|juste|bon)$/i.test(z)) an.ok=true; else if(/^(✗|✘|x|faux|erreur)$/i.test(z)) an.ok=false; else if(/^[+\-−]?\s*[\d.,]+\s*pts?$/i.test(z)) an.pts=z; else if(z) an.note=an.note?an.note+' ; '+z:z; }); (cur.ann=cur.ann||[]); if(cur.ann.length<8) cur.ann.push(an); continue; }
    var mnt=t2.match(/^note(?:\s+finale)?\s*[:\-–]\s*([\d.,]+\s*\/\s*20)/i); if(mnt){ cur.note=mnt[1].replace(/\s+/g,''); continue; }
    var mpt=t2.match(/^bar[èe]me\s*[:\-–]\s*([\d.,]+)\s*(?:pts?|points?)?/i); if(mpt){ cur.pts=mpt[1].replace(',','.'); continue; }
    var mtm=t2.match(/^temps(?:\s+conseill[ée])?\s*[:\-–]\s*(\d+)\s*min/i); if(mtm){ cur.temps=mtm[1]; continue; }
    var mcr=t2.match(/^(?:correcteur|attendu|crit[èe]re)\s*[:\-–]\s*(.+)$/i); if(mcr){ (cur.crit=cur.crit||[]); if(cur.crit.length<4) cur.crit.push(mcr[1].replace(/[*`]/g,'').trim().slice(0,150)); continue; }
    var mpg=t2.match(/^(?:pi[èe]ge|attention|⚠️?)\s*[:\-–]\s*(.+)$/i); if(mpg){ cur.piege=mpg[1].replace(/[*`]/g,'').trim().slice(0,180); continue; }
    if(cur.q){ var mq=t2.match(/^(?:q|question|énoncé)\s*[:\-–]\s*(.+)$/i); if(mq){ cur.q.q=mq[1].trim().slice(0,300); continue; }
      var mch=t2.match(/^\(?([A-Da-d])[).:]\s+(.+)$/); if(mch){ cur.q.choices['ABCD'.indexOf(mch[1].toUpperCase())]=mch[2].replace(/[*_`]/g,'').trim().slice(0,160); continue; }
      var man=t2.match(/^(?:r[ée]ponse|bonne\s+r[ée]ponse|الإجابة)\s*[:\-–]\s*\(?([A-Da-d])/i); if(man){ cur.q.ans='ABCD'.indexOf(man[1].toUpperCase()); continue; }
      var mex=t2.match(/^(?:explication|الشرح)\s*[:\-–]\s*(.+)$/i); if(mex){ cur.q.exp=mex[1].trim().slice(0,400); continue; } }
    var me=t2.match(/^(?:[ée]tape)\s*\d*\s*[:\-–)]\s*(.+)$/i); if(me){ if(cur.steps.length<6) cur.steps.push(me[1].replace(/[`$*]/g,'').trim().slice(0,140)); continue; }
    var mb=t.match(/^[-*•▸▪◦]\s+(.+)$/) || t.match(/^\d+[.)]\s+(.+)$/);
    if(mb){ var pv=mb[1].replace(/[*_`]/g,'').trim(); if(pv){ if(cur.p.length<4) cur.p.push(pv.slice(0,150)); else cur.say=(cur.say?cur.say+' ':'')+pv+'.'; } continue; }
    // ligne de prose -> narration
    cur.say=(cur.say?cur.say+' ':'')+t.replace(/[*_`#>]/g,'').trim();
  }
  slides=slides.filter(function(s){ if(s.q){ s.q.choices=(s.q.choices||[]).filter(function(c){ return c; }); if(!s.q.q && s.p.length) s.q.q=s.p.shift(); if(!s.q.q||s.q.choices.length<2){ s.q=null; s.kind='cours'; } else s.q.ans=Math.max(0,Math.min(s.q.choices.length-1,s.q.ans)); } return (s.t&&s.t.trim())||s.p.length||s.say||s.q; }).map(function(s){
    if((!s.say||!s.say.trim()) && !s.q) s.say=((s.t||'')+'. '+s.p.join('. ')).trim();
    s.say=s.say.slice(0,1200); s.p=s.p.slice(0,4); return s; });
  if(slides.length<2) return null;
  return slides.slice(0,22); }
try{ window.agTextToVideo=agTextToVideo; window.agQuizBuild=agQuizBuild; }catch(_){}

/* -- Assistant planning : questionnaire natif -> crée l'onglet, sans dépendre de l'IA -- */
var PLANNING_QS=[
 {q:'Quels après-midis sont libres cette semaine ?',choix:['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'],multi:true},
 {q:'Combien de temps peux-tu travailler chaque soir (semaine) ?',choix:['30 min','45 min','1 h','1 h 30'],multi:false},
 {q:'Le week-end, tu peux étudier :',choix:['Peu','~1 h/jour','~2 h/jour','Beaucoup'],multi:false},
 {q:'Tes matières prioritaires ?',choix:['Maths','Physique-Chimie','SVT','Français','Philo'],multi:true},
 {q:"Durée idéale d'une séance ?",choix:['30 min','45 min','60 min','90 min'],multi:false},
 {q:'À quelle heure te couches-tu ?',choix:['Avant 22h','22h–23h','23h–minuit','Après minuit'],multi:false}
];
function startPlanningWizard(text){
  if(!(full&&!full.hidden) && !(panel&&panel.classList.contains('on'))) openPanel();
  if(input) input.value=''; if(cfInput){ cfInput.value=''; autoGrow(cfInput); }
  var c=cur(); c.msgs.push({role:'user',content:text}); if(!c.title||c.title==='Nouvelle conversation') c.title=text.slice(0,42);
  c.msgs.push({role:'assistant',content:'Parfait'+(window.PB_USERNAME?', '+window.PB_USERNAME:'')+' ! Réponds à ce petit questionnaire (clique tes réponses puis « Envoyer »), et je crée aussitôt l\'onglet de ton planning personnalisé dans « Créations ».'});
  c.t=Date.now(); save(); renderMsgs(); renderList();
  var box=agActiveBox(); if(box){ box.appendChild(agSurveyBuild(box,'Mes disponibilités',PLANNING_QS,function(vals){ agMakePlanning(vals); })); box.scrollTop=box.scrollHeight; }
}
function agMakePlanning(vals){ vals=vals||[];
  var free=(vals[0]||[]).join(', ')||'quelques soirs', night=(vals[1]&&vals[1][0])||'45 min',
      wknd=(vals[2]&&vals[2][0])||'~1 h', prio=((vals[3]&&vals[3].length?vals[3]:['Maths','Physique-Chimie'])).join(', '),
      sess=(vals[4]&&vals[4][0])||'45 min', bed=(vals[5]&&vals[5][0])||'23h';
  // Planning INTELLIGENT généré par l'IA : personnalisé (mémoire/points faibles) + varié à chaque fois.
  var q='GÉNÈRE MAINTENANT, directement et en entier, un PLANNING de révision hebdomadaire, SANS poser aucune question et sans rien me redemander. '
    +'Présente-le en TABLEAU jour par jour (Lundi → Dimanche) : pour chaque jour, des créneaux horaires avec la matière et le chapitre précis à réviser. '
    +'Mes disponibilités : après-midis libres = '+free+' ; le soir en semaine = '+night+' ; le week-end = '+wknd+' ; séance idéale = '+sess+' ; coucher vers '+bed+'. '
    +'Priorités : '+prio+' (respecte les coefficients : Maths (coef 9) et Physique-Chimie (coef 7) en premier). '
    +'Si tu connais déjà mes points faibles (dans ta mémoire), réserve-leur des créneaux précis en nommant les chapitres ; SINON répartis intelligemment les révisions sur mes matières prioritaires et leurs chapitres importants du programme, sans me redemander. '
    +'Ajoute sous le tableau une courte liste de conseils et une phrase de motivation. Rends-le concret, réaliste et DIFFÉRENT d\'un planning générique. '
    +'Rédige tout le planning COMPLET, puis enregistre-le comme une PAGE réouvrable dans « Créations » en terminant EXACTEMENT ta réponse par : [[PB]]{"outil":"page","args":{"titre":"Mon planning de révision","emoji":"🗓️"}}[[/PB]]';
  ask(q, true);
}

/* -- Conversion automatique : un QCM/questionnaire écrit en TEXTE -> questionnaire cliquable -- */
/* Convertit une lettre de choix (A-H ou أ ب ج د ه …) en indice 0-based */
var AG_AR_LET={'أ':0,'إ':0,'ا':0,'ب':1,'ج':2,'د':3,'ه':4,'و':5,'ز':6,'ح':7};
function agLetterIdx(ch){ ch=String(ch||'').trim(); var i='ABCDEFGH'.indexOf(ch.toUpperCase()); if(i>=0) return i; if(AG_AR_LET[ch]!=null) return AG_AR_LET[ch]; return -1; }

function agTextToSurvey(text){
  if(!text) return null;
  var lines=String(text).replace(/\r/g,'').split('\n');
  var qs=[], curq=null, intro=[], seenQ=false;
  var ore=/^\s*[-*•]?\s*(?:\*\*)?\s*([A-Ha-hأإابجدهوزح])\s*[).\-–]\s*(.+?)\s*(?:\*\*)?\s*$/;
  var qnum=/^\s*(?:\*\*)?\s*(?:السؤال\s*|س\s*)?[\d٠-٩]+\s*[.)؛]\s*(.+)$/;
  for(var i=0;i<lines.length;i++){ var l=lines[i]; if(!l.trim()) continue;
    var om=l.match(ore);
    if(om && curq){ curq.choix.push(om[2].trim().replace(/\*+/g,'')); continue; }
    var qtext=null; var qn=l.match(qnum);
    if(qn){ qtext=qn[1]; }
    else if(/[?؟]\s*(\*\*)?\s*$/.test(l) && !om){ qtext=l; }
    if(qtext){ if(curq && curq.choix.length>=2) qs.push(curq);
      curq={q:qtext.replace(/\*+/g,'').replace(/^#+\s*/,'').trim(), choix:[], multi:/quels|quelles|plusieurs|coche|s[ée]lectionne|plusieurs r[ée]ponses|عدة|أكثر من|اختر كل|متعدد/i.test(qtext)}; seenQ=true; continue; }
    if(!seenQ) intro.push(l.replace(/\*+/g,''));
  }
  if(curq && curq.choix.length>=2) qs.push(curq);
  qs=qs.filter(function(q){ return q.choix.length>=2; });
  if(!qs.length) return null;
  return {title:'Questionnaire', questions:qs, intro:intro.join(' ').trim()};
}

/* Convertit un QCM écrit en TEXTE (avec réponses) en quiz interactif cliquable (agQuizBuild) */
function agTextToQuiz(text){
  if(!text) return null;
  var lines=String(text).replace(/\r/g,'').split('\n');
  var qs=[], curq=null;
  var ore=/^\s*[-*•]?\s*(?:\*\*)?\s*([A-Ha-hأإابجدهوزح])\s*[).\-–]\s*(.+?)\s*(?:\*\*)?\s*$/;
  var qnum=/^\s*(?:\*\*)?\s*(?:question\s*|السؤال\s*|س\s*)?[\d٠-٩]+\s*[.)؛]\s*(.+)$/i;
  var ansre=/^\s*(?:\*\*)?\s*(?:(?:la\s+)?(?:bonne\s+r[ée]ponse|r[ée]ponse(?:\s+correcte)?|correct(?:e)?|solution)|الإجابةُ?\s*الصحيحة|الإجابة|الجواب\s*الصحيح|الجواب|الصحيح)\s*(?:\*\*)?\s*[:=\-–)：]*\s*(?:est\s+|هي\s*[:：]?\s*)?(?:\*\*)?\s*([A-Ha-hأإابجدهوزح])/i;
  var expre=/^\s*(?:\*\*)?\s*(?:explication|justification|pourquoi|الشرح|التفسير|التعليل|السبب|لماذا)\s*(?:\*\*)?\s*[:=\-–：]?\s*(.+)$/i;
  function pushCur(){ if(curq && curq.choix.length>=2 && curq.correct!=null && curq.correct>=0 && curq.correct<curq.choix.length) qs.push(curq); }
  for(var i=0;i<lines.length;i++){ var l=lines[i]; if(!l.trim()) continue;
    var am=l.match(ansre);
    if(am && curq){ var L=agLetterIdx(am[1]); if(L>=0) curq.correct=L; continue; }
    var em=l.match(expre);
    if(em && curq){ curq.exp=(curq.exp?curq.exp+' ':'')+em[1].replace(/\*+/g,'').trim(); continue; }
    var om=l.match(ore);
    if(om && curq){ curq.choix.push(om[2].trim().replace(/\*+/g,'')); continue; }
    var qn=l.match(qnum); var qtext=null;
    if(qn){ qtext=qn[1]; }
    else if(/[?؟]\s*(\*\*)?\s*$/.test(l) && !om){ qtext=l; }
    if(qtext){ pushCur(); curq={q:qtext.replace(/\*+/g,'').replace(/^#+\s*/,'').trim(), choix:[], correct:null, exp:''}; }
  }
  pushCur();
  if(qs.length<2) return null;
  return {title:'QCM', questions:qs.map(function(q){ return {q:q.q, choix:q.choix, correct:q.correct, explication:q.exp}; })};
}

  /* ===== KaTeX + Mémoire + Suivi ===== */
/* ===== KaTeX (belles maths) + Mémoire de l'élève + Suivi des scores ===== */

/* ---- KaTeX : chargement paresseux depuis cdnjs, rendu défensif (ne casse rien si absent) ---- */
var _katexP=null;
/* v253 : ancienne définition de ensureKatex retirée — code mort (la dernière déclaration du même bloc l’emportait déjà) */
/* v253 : ancienne définition de renderMath retirée — code mort (la dernière déclaration du même bloc l’emportait déjà) */

/* ---- Mémoire de l'élève (profil) ---- */
function agProfileLoad(){ try{ return JSON.parse(localStorage.getItem('pb_profile'))||{}; }catch(e){ return {}; } }
function agProfileSave(p){ try{ localStorage.setItem('pb_profile',JSON.stringify(p)); }catch(e){} if(window.PB_onProfileChange){ try{ window.PB_onProfileChange(p); }catch(e){} } }
window.PB_profile={ getAll:function(){ return agProfileLoad(); }, setAll:function(o){ if(o&&typeof o==='object'){ try{ localStorage.setItem('pb_profile',JSON.stringify(o)); }catch(e){} } } };
function agRemember(args){ if(!args) return false; var p=agProfileLoad(); if(p.pause){ agToast('🧠 Ta mémoire Brio est désactivée : rien n’a été enregistré.'); return false; }
  function addTo(key,val){ if(!val) return; p[key]=p[key]||[]; val=String(val).trim().slice(0,80); if(val && p[key].indexOf(val)<0){ p[key].push(val); if(p[key].length>20) p[key].shift(); } }
  addTo('faibles', args.faible||args.faiblesse||args.difficulte||args.weak);
  addTo('forts', args.fort||args.force||args.strong);
  addTo('notes', args.note||args.info||args.souviens||args.remember||args.memoire);
  if(args.objectif||args.but) p.objectif=String(args.objectif||args.but).slice(0,120);
  agProfileSave(p); agToast('🧠 C\'est noté — je m\'en souviendrai.'); return true;
}
function agRecordScore(title,score,total){ try{ var p=agProfileLoad(); p.scores=p.scores||[]; p.scores.push({t:String(title).slice(0,60),s:score,n:total,d:Date.now()}); if(p.scores.length>20) p.scores.shift();
  if(total && (score/total)<0.6){ p.faibles=p.faibles||[]; var tt=String(title).slice(0,60); if(tt && p.faibles.indexOf(tt)<0){ p.faibles.push(tt); if(p.faibles.length>20) p.faibles.shift(); } }
  agProfileSave(p); }catch(e){} }
/* Mise à jour riche du profil depuis la balise [[MEM]] émise par l'IA. */
function agRememberRich(o){ if(!o||typeof o!=='object') return false; var p=agProfileLoad(); if(p.pause) return false;   /* v244 : mémoire désactivée par l'élève */
  function addTo(key,val){ if(!val) return; p[key]=p[key]||[]; val=String(val).trim().slice(0,80); if(val && p[key].indexOf(val)<0){ p[key].push(val); if(p[key].length>24) p[key].shift(); } }
  addTo('faibles', o.faible||o.faiblesse||o.difficulte||o.weak);
  addTo('forts', o.fort||o.force||o.strong);
  addTo('notes', o.note||o.info||o.souviens||o.remember);
  if(o.objectif||o.but) p.objectif=String(o.objectif||o.but).slice(0,120);
  agProfileSave(p); // persiste faibles/forts/notes/objectif AVANT le journal des chapitres
  var chap=o.chapitre||o.chapter||o.chap; var mat=agSubjKey(o.matiere||o.subject||chap||'');
  if(chap){ agLogChapter(chap, mat, o.maitrise); } // recharge le profil frais puis sauvegarde
  return true;
}
/* Journalise un chapitre travaillé (mémoire de continuité + révision espacée). */
function agLogChapter(title, subj, maitrise){ try{ title=String(title||'').replace(/\s+/g,' ').trim().slice(0,70); if(!title) return;
  var p=agProfileLoad(); p.chapitres=p.chapitres||[];
  var norm=agNorm(title); var found=null;
  for(var i=0;i<p.chapitres.length;i++){ if(agNorm(p.chapitres[i].t)===norm){ found=p.chapitres[i]; break; } }
  var mv=parseInt(maitrise,10); if(isNaN(mv)) mv=0;
  if(found){ found.d=Date.now(); found.n=(found.n||0)+1; if(mv) found.m=mv; if(subj) found.s=subj; }
  else { p.chapitres.push({t:title, s:subj||'', d:Date.now(), n:1, m:mv}); }
  if(p.chapitres.length>40) p.chapitres.shift();
  p.derniere=Date.now();
  agProfileSave(p);
}catch(e){} }
if(typeof window!=='undefined') window.PB_logChapter=agLogChapter;
/* Capture une note /20 depuis une correction de copie ($\boxed{XX/20}$). */
function agCaptureNote(clean, ctx){ try{ var m=String(clean||'').match(/\\boxed\{\s*(\d+(?:[.,]\d+)?)\s*\/\s*20\s*\}/); if(!m) return;
  var note=parseFloat(m[1].replace(',','.')); if(isNaN(note)) return;
  var subj=agSubjKey(ctx||clean||''); var label='Copie'+(subj?(' '+subj):'');
  var p=agProfileLoad(); p.scores=p.scores||[]; p.scores.push({t:label, s:Math.round(note), n:20, d:Date.now()}); if(p.scores.length>24) p.scores.shift();
  if(note<12){ p.faibles=p.faibles||[]; var w='Copie notée '+Math.round(note)+'/20'+(subj?(' en '+subj):''); if(p.faibles.indexOf(w)<0){ p.faibles.push(w); if(p.faibles.length>24) p.faibles.shift(); } }
  agProfileSave(p);
}catch(e){} }

/* ===== v244 — « Ma mémoire Brio » : ce que Brio retient de l'élève, consultable, modifiable, supprimable =====
   Une seule source : le profil (pb_profile, synchronisé dans users/{uid}.profile, lisible par le seul titulaire du compte). */
function agMemPanel(){ try{
  var old=document.getElementById('pbMemPanel'); if(old) old.remove();
  var esc=function(x){ return String(x==null?'':x).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
  var ov=document.createElement('div'); ov.id='pbMemPanel'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true'); ov.setAttribute('aria-label','Ma mémoire Brio');
  ov.style.cssText='position:fixed;inset:0;z-index:10050;background:rgba(19,18,25,.55);display:flex;align-items:flex-end;justify-content:center';
  function row(k,i,txt,sub){ return '<li style="display:flex;gap:8px;align-items:flex-start;padding:8px 10px;border:1px solid var(--border,#e0dacd);border-radius:12px;background:var(--surface,#fbfaf6)"><span style="flex:1;min-width:0;overflow-wrap:anywhere">'+esc(txt)+(sub?'<br><small style="color:var(--muted,#6b6577)">'+esc(sub)+'</small>':'')+'</span><button type="button" data-del="'+k+':'+i+'" aria-label="Supprimer" style="border:0;background:none;color:var(--muted,#6b6577);font:inherit;font-size:1rem;cursor:pointer;padding:2px 6px">✕</button></li>'; }
  function sect(t,k,arr,fmt){ if(!arr||!arr.length) return ''; return '<h4 style="margin:14px 0 6px;font-size:.82rem;letter-spacing:.04em;text-transform:uppercase;color:var(--muted,#6b6577)">'+t+'</h4><ul style="list-style:none;margin:0;padding:0;display:grid;gap:6px">'+arr.map(function(x,i){ var f=fmt?fmt(x):[x]; return row(k,i,f[0],f[1]); }).join('')+'</ul>'; }
  function paint(){ var p=agProfileLoad(), n=(p.faibles||[]).length+(p.forts||[]).length+(p.notes||[]).length+(p.chapitres||[]).length+(p.scores||[]).length+(p.objectif?1:0);
    var dt=function(d){ try{ return d?new Date(d).toLocaleDateString('fr-FR'):''; }catch(e){ return ''; } };
    ov.innerHTML='<div style="background:var(--bg,#f2f0ea);color:var(--text,#211f2b);width:min(560px,100%);max-height:88vh;overflow:auto;border-radius:22px 22px 0 0;padding:18px 18px 22px;box-shadow:0 -10px 40px rgba(0,0,0,.25)">'
      +'<div style="display:flex;align-items:center;gap:10px"><h3 style="margin:0;font-family:Newsreader,serif;font-size:1.35rem;flex:1">🧠 Ma mémoire Brio</h3><button type="button" data-x style="border:0;background:none;font:inherit;font-size:1.2rem;cursor:pointer;color:var(--muted,#6b6577)" aria-label="Fermer">✕</button></div>'
      +'<p style="margin:6px 0 0;font-size:.86rem;color:var(--muted,#6b6577)">Ce que Brio retient pour personnaliser ses explications. Ces données sont liées à <b>ton</b> compte et visibles par toi seul. Tu peux tout modifier ou effacer.</p>'
      +'<label style="display:flex;gap:10px;align-items:center;margin:12px 0 0;padding:10px 12px;border-radius:12px;background:var(--surface-2,#f5f2eb);font-size:.9rem;cursor:pointer"><input type="checkbox" data-pause'+(p.pause?'':' checked')+'> Brio peut mémoriser mes difficultés, mes points forts et mes objectifs</label>'
      +'<div style="margin-top:12px"><label style="font-size:.82rem;font-weight:700">Mon objectif</label><div style="display:flex;gap:6px;margin-top:4px"><input data-obj maxlength="120" value="'+esc(p.objectif||'')+'" placeholder="Ex. 16/20 en maths au prochain contrôle" style="flex:1;min-width:0;font:inherit;font-size:16px;padding:8px 10px;border:1px solid var(--border,#e0dacd);border-radius:10px;background:var(--raised,#fff);color:inherit"><button type="button" data-saveobj style="font:inherit;font-weight:700;border:0;border-radius:10px;padding:8px 12px;background:var(--royal,#4a3ea0);color:#fff;cursor:pointer">OK</button></div></div>'
      +(n?'':'<p style="margin:14px 0 0;font-size:.9rem">Brio n’a encore rien mémorisé.</p>')
      +sect('Points à retravailler','faibles',p.faibles)+sect('Points forts','forts',p.forts)+sect('À retenir','notes',p.notes)
      +sect('Chapitres travaillés','chapitres',p.chapitres,function(c){ return [c.t, (c.m?'maîtrise '+c.m+'/5 · ':'')+(c.n||1)+' fois · '+dt(c.d)]; })
      +sect('Derniers résultats','scores',p.scores,function(c){ return [c.t+' : '+c.s+'/'+c.n, dt(c.d)]; })
      +'<div style="margin-top:14px"><button type="button" data-intel class="btn" style="width:100%">Mon diagnostic (maîtrise de chaque chapitre)</button></div>'+(n?'<div style="margin-top:16px;display:flex;gap:8px;flex-wrap:wrap"><button type="button" data-all style="font:inherit;font-weight:700;border:1px solid var(--warn,#bc5330);color:var(--warn,#bc5330);background:none;border-radius:10px;padding:8px 12px;cursor:pointer">Tout effacer</button></div>':'')
      +'</div>'; }
  ov.addEventListener('click',function(e){ var t=e.target; if(t===ov || (t.closest&&t.closest('[data-x]'))){ ov.remove(); return; }
    if(t.closest&&t.closest('[data-intel]')){ ov.remove(); agIntelPanel(); return; }
    var d=t.closest&&t.closest('[data-del]'); if(d){ var kv=d.getAttribute('data-del').split(':'), p=agProfileLoad(); if(Array.isArray(p[kv[0]])){ p[kv[0]].splice(+kv[1],1); agProfileSave(p); } paint(); return; }
    if(t.closest&&t.closest('[data-saveobj]')){ var p2=agProfileLoad(), v=String((ov.querySelector('[data-obj]')||{}).value||'').trim().slice(0,120); if(v) p2.objectif=v; else delete p2.objectif; agProfileSave(p2); agToast('Objectif enregistré.'); paint(); return; }
    var all=t.closest&&t.closest('[data-all]'); if(all){ if(!all._armed){ all._armed=1; all.textContent='Confirmer : tout effacer définitivement'; all.style.background='var(--warn,#bc5330)'; all.style.color='#fff'; return; }
      var p3=agProfileLoad(), keep=p3.pause?{pause:true}:{}; agProfileSave(keep); agToast('🧠 Mémoire effacée.'); paint(); } });
  ov.addEventListener('change',function(e){ if(e.target && e.target.hasAttribute('data-pause')){ var p=agProfileLoad(); if(e.target.checked) delete p.pause; else p.pause=true; agProfileSave(p); agToast(p.pause?'Mémoire désactivée : Brio ne retient plus rien.':'Mémoire activée.'); } });
  document.addEventListener('keydown',function k(e){ if(e.key==='Escape'){ ov.remove(); document.removeEventListener('keydown',k); } });
  paint(); document.body.appendChild(ov);
}catch(e){} }
if(typeof window!=='undefined'){ window.PB_memPanel=agMemPanel; window.PB_mem={ remember:function(o){ return agRememberRich(o); }, text:function(){ return agMemText(); }, verify:function(t){ return agVerifyArithmetic(t); } }; }

/* ===== v245 — « Mon diagnostic » (Brio Intelligence) : maîtrise calculée, preuves, recommandations, réévaluations ===== */
function agIntelPanel(){ try{
  var I=window.BrioIntel; if(!I) return; var old=document.getElementById('pbIntelPanel'); if(old) old.remove();
  var esc=function(x){ return String(x==null?'':x).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
  var SRC={exam:'examen corrigé',qcm:'QCM',err:'carnet d’erreurs',errfix:'erreur corrigée',card:'carte mémoire',ai:'estimation du tuteur',mark:'ta note de progression',coach:'erreur de QCM à revoir'};
  var ov=document.createElement('div'); ov.id='pbIntelPanel'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true'); ov.setAttribute('aria-label','Mon diagnostic');
  ov.style.cssText='position:fixed;inset:0;z-index:10050;background:rgba(19,18,25,.55);display:flex;align-items:flex-end;justify-content:center';
  var D=I.diagnose(), recs=I.recommend(), hist=I.history().filter(function(r){ return r.done; }).slice(0,4), all=Object.keys(D.map).map(function(k){ return D.map[k]; });
  var S=window.EDU_SUBJECTS||{}, col=function(st){ return st==='acquis'?'var(--good,#1e8266)':st==='fragile'?'var(--accent,#9c7522)':st==='lacune'?'var(--warn,#bc5330)':'var(--muted,#6b6577)'; };
  function bar(c){ var pc=Math.round(c.m*100); return '<div style="display:flex;align-items:center;gap:8px;margin-top:4px"><div style="flex:1;height:8px;border-radius:4px;background:var(--surface-2,#f5f2eb);overflow:hidden"><i style="display:block;height:100%;width:'+pc+'%;background:'+col(c.status)+'"></i></div><b style="font:700 .8rem \'JetBrains Mono\',monospace;min-width:3.2em;text-align:right">'+pc+' %</b></div>'; }
  function chap(c){ return '<details style="border:1px solid var(--border,#e0dacd);border-radius:12px;padding:8px 10px;background:var(--surface,#fbfaf6)"><summary style="cursor:pointer;list-style:none"><span style="font-weight:700">'+esc(c.title)+'</span> <small style="color:'+col(c.status)+';font-weight:800">'+esc(c.status)+'</small><small style="color:var(--muted,#6b6577)"> · '+esc((S[c.subj]||{}).label||c.subj)+' · confiance '+(c.conf>=.6?'élevée':c.conf>=.35?'moyenne':'faible')+'</small>'+bar(c)+'</summary>'
    +'<ul style="margin:6px 0 0;padding-left:18px;font-size:.82rem;color:var(--muted,#6b6577)">'+c.why.map(function(w){ return '<li>'+esc(SRC[w.src]||w.src)+' : '+Math.round(w.s*100)+' %'+(w.note?' — '+esc(w.note.slice(0,80)):'')+' <small>(poids '+w.w+')</small></li>'; }).join('')+'</ul></details>'; }
  var weak=D.weak, strong=D.strong.slice(0,6);
  ov.innerHTML='<div style="background:var(--bg,#f2f0ea);color:var(--text,#211f2b);width:min(600px,100%);max-height:90vh;overflow:auto;border-radius:22px 22px 0 0;padding:18px 18px 24px;box-shadow:0 -10px 40px rgba(0,0,0,.25)">'
    +'<div style="display:flex;align-items:center;gap:10px"><h3 style="margin:0;font-family:Newsreader,serif;font-size:1.35rem;flex:1">Mon diagnostic</h3><button type="button" data-x style="border:0;background:none;font:inherit;font-size:1.2rem;cursor:pointer;color:var(--muted,#6b6577)" aria-label="Fermer">✕</button></div>'
    +'<p style="margin:6px 0 0;font-size:.85rem;color:var(--muted,#6b6577)">Calculé sur ton appareil à partir de tes QCM, examens corrigés, carnet d’erreurs et cartes mémoire. Les preuves récentes et fiables (un examen) comptent plus qu’une estimation. Brio 2.0 s’en sert pour adapter ses explications'+((window.PB_profile&&window.PB_profile.getAll().pause)?' — <b>mémoire désactivée : rien n’est envoyé à l’IA</b>':'')+'.</p>'
    +(all.length?'':'<p style="margin:14px 0 0">Pas encore assez de données : fais un QCM, un examen ou quelques cartes mémoire, et ton diagnostic apparaîtra ici.</p>')
    +(recs.length?'<h4 style="margin:16px 0 6px;font-size:.82rem;letter-spacing:.04em;text-transform:uppercase;color:var(--muted,#6b6577)">À faire maintenant</h4>'+recs.map(function(r){ return '<div style="border:1px solid color-mix(in srgb,var(--royal,#4a3ea0) 35%,var(--border,#e0dacd));border-radius:14px;padding:10px 12px;margin-bottom:8px;background:var(--surface,#fbfaf6)"><b>'+esc(r.title)+'</b><br><small style="color:var(--muted,#6b6577)">'+esc(r.why)+'</small><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">'
      +r.actions.map(function(a,i){ return a.href?'<a class="btn" style="font-size:.82rem;padding:6px 10px" href="'+esc(a.href)+'">'+esc(a.label)+'</a>':'<button type="button" class="btn" style="font-size:.82rem;padding:6px 10px" data-ask="'+esc(a.ask)+'">'+esc(a.label)+'</button>'; }).join('')+'</div></div>'; }).join(''):'')
    +(weak.length?'<h4 style="margin:16px 0 6px;font-size:.82rem;letter-spacing:.04em;text-transform:uppercase;color:var(--muted,#6b6577)">À consolider</h4><div style="display:grid;gap:6px">'+weak.map(chap).join('')+'</div>':'')
    +(strong.length?'<h4 style="margin:16px 0 6px;font-size:.82rem;letter-spacing:.04em;text-transform:uppercase;color:var(--muted,#6b6577)">Acquis</h4><div style="display:grid;gap:6px">'+strong.map(chap).join('')+'</div>':'')
    +(hist.length?'<h4 style="margin:16px 0 6px;font-size:.82rem;letter-spacing:.04em;text-transform:uppercase;color:var(--muted,#6b6577)">Réévaluations</h4><ul style="margin:0;padding-left:18px;font-size:.86rem">'+hist.map(function(r){ return '<li>'+esc(r.title)+' : '+Math.round(r.m0*100)+' % → '+(r.m1==null?'?':Math.round(r.m1*100)+' %')+(r.delta!=null?' <b style="color:'+(r.delta>=0?'var(--good,#1e8266)':'var(--warn,#bc5330)')+'">('+(r.delta>=0?'+':'')+r.delta+' pts)</b>':'')+'</li>'; }).join('')+'</ul>':'')
    +'</div>';
  ov.addEventListener('click',function(e){ var t=e.target; if(t===ov || (t.closest&&t.closest('[data-x]'))){ ov.remove(); return; } var b=t.closest&&t.closest('[data-ask]'); if(b){ ov.remove(); if(window.PB_ASK) window.PB_ASK(b.getAttribute('data-ask')); } });
  document.addEventListener('keydown',function k(e){ if(e.key==='Escape'){ ov.remove(); document.removeEventListener('keydown',k); } });
  document.body.appendChild(ov);
}catch(e){} }
if(typeof window!=='undefined') window.PB_intelPanel=agIntelPanel;
function agMemText(){ var p=agProfileLoad(); var s=''; if(p.pause) return ' MÉMOIRE DÉSACTIVÉE par l\'élève : n\'utilise aucune information mémorisée et n\'émets AUCUNE balise [[MEM]].';
  if(p.faibles&&p.faibles.length) s+=' Points faibles connus : '+p.faibles.slice(-6).join(', ')+'.';
  if(p.forts&&p.forts.length) s+=' Points forts : '+p.forts.slice(-4).join(', ')+'.';
  if(p.objectif) s+=' Objectif personnel : '+p.objectif+'.';
  if(p.chapitres&&p.chapitres.length){ var rc=p.chapitres.slice().sort(function(a,b){return (b.d||0)-(a.d||0);}).slice(0,4).map(function(x){ return x.t+(x.m?(' (maîtrise '+x.m+'/5)'):''); }).join(' ; '); s+=' Chapitres récemment travaillés : '+rc+'.'; }
  if(p.scores&&p.scores.length){ var last=p.scores.slice(-3).map(function(x){ return x.t+' '+x.s+'/'+x.n; }).join(' ; '); s+=' Derniers résultats : '+last+'.'; }
  if(p.notes&&p.notes.length) s+=' À retenir : '+p.notes.slice(-4).join(' ; ')+'.';
  if(s) s=' MÉMOIRE DE L\'ÉLÈVE (souviens-toi de ces éléments, personnalise, et propose de revoir ses points faibles quand c\'est pertinent) :'+s;
  return s;
}

  /* ===== RAG + vérif calcul + 2e passe ===== */
/* ===== Raisonnement + fiabilité : ancrage cours (RAG), vérif calcul, 2e passe photo ===== */

function agNorm(s){ try{ return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''); }catch(e){ return String(s||'').toLowerCase(); } }

/* ---- Ancrage sur le cours : base de connaissances depuis les données du site ---- */
var _KB=null;
function agKB(){ if(_KB) return _KB; _KB=[];
  try{ var S=window.EDU_SUBJECTS||{}, C=window.EDU_CARDS||{}, Q=window.EDU_QUIZ||{};
    Object.keys(C).forEach(function(subj){ var chs=(S[subj]&&S[subj].chapters)||[]; (C[subj]||[]).forEach(function(card){ var title=chs[card.ch]||''; var text=(card.f||'')+' — '+(card.b||''); _KB.push({subj:subj,title:title,text:text,norm:agNorm(title+' '+card.f+' '+card.b)}); }); });
    Object.keys(Q).forEach(function(subj){ var chs=(S[subj]&&S[subj].chapters)||[]; (Q[subj]||[]).forEach(function(qz){ if(qz&&qz.ex){ var title=chs[qz.ch]||''; _KB.push({subj:subj,title:title,text:(qz.q||'')+' → '+(qz.ex||''),norm:agNorm(title+' '+qz.q+' '+qz.ex)}); } }); });
  }catch(e){}
  return _KB; }
var _STOP=['pour','avec','dans','cette','comment','quel','quelle','quels','quelles','est','les','des','une','the','and','que','qui','sur','mon','mes','moi','toi','ton','ta','tes','plus','fais','donne','explique','peux','veux','dois','elle','vous','nous','par','pas','aux','ce','ca','ceci','cela'];
function agRetrieve(query){ query=agNorm(query); if(query.length<4) return '';
  var toks=query.split(/[^a-z0-9]+/).filter(function(w){ return w.length>=4 && _STOP.indexOf(w)<0; });
  if(!toks.length) return '';
  var kb=agKB(); if(!kb.length) return '';
  var scored=[];
  kb.forEach(function(e){ var sc=0; for(var i=0;i<toks.length;i++){ if(e.norm.indexOf(toks[i])>=0) sc+=(agNorm(e.title).indexOf(toks[i])>=0?2:1); } if(sc>0) scored.push({e:e,sc:sc}); });
  if(!scored.length) return '';
  scored.sort(function(a,b){ return b.sc-a.sc; });
  var maxsc=scored[0].sc; var top=scored.filter(function(x){ return x.sc>=Math.max(2,maxsc-1); }).slice(0,5);
  if(!top.length) top=scored.slice(0,3);
  try{ if(top[0]&&top[0].e&&top[0].e.title&&maxsc>=3){ window._pbTopChap={t:top[0].e.title, s:top[0].e.subj||''}; } else { window._pbTopChap=null; } }catch(_){}
  var seen={}, lines=[];
  top.forEach(function(x){ var t=x.e.text.replace(/\s+/g,' ').trim(); var key=t.slice(0,40); if(seen[key]) return; seen[key]=1; if(t.length>240) t=t.slice(0,240)+'…'; lines.push('- ('+(x.e.title||x.e.subj)+') '+t); });
  if(!lines.length) return '';
  try{ window._pbSrc=top.slice(0,5).map(function(x){ var t=x.e.text.replace(/\s+/g,' ').trim(); return {title:x.e.title||'', subj:x.e.subj||'', text:t.length>240?t.slice(0,240)+'…':t}; }); }catch(_){}
  return 'ÉLÉMENTS DU COURS (programme officiel 1BAC SM — appuie-toi dessus, reste cohérent avec eux) :\n'+lines.slice(0,5).join('\n');
}
if(typeof window!=='undefined') window.PB_retrieve=agRetrieve;

/* ---- Évaluateur arithmétique sûr (nombres seulement, sans eval) ---- */
function agEvalNum(expr){ try{
  var s=String(expr).replace(/×/g,'*').replace(/÷/g,'/').replace(/·/g,'*').replace(/\s+/g,'');
  s=s.replace(/(\d),(\d)/g,'$1.$2');
  if(!/^[-+*/^().0-9]+$/.test(s)) return null;
  var out=[],ops=[],i=0,prev=null; var prec={'+':1,'-':1,'*':2,'/':2,'^':3}, rassoc={'^':true};
  function isD(c){ return (c>='0'&&c<='9')||c==='.'; }
  while(i<s.length){ var c=s[i];
    if(isD(c)){ var n=''; while(i<s.length&&isD(s[i])){ n+=s[i++]; } out.push(parseFloat(n)); prev='num'; continue; }
    if(c==='('){ ops.push(c); prev='('; i++; continue; }
    if(c===')'){ while(ops.length&&ops[ops.length-1]!=='(') out.push(ops.pop()); if(!ops.length) return null; ops.pop(); prev='num'; i++; continue; }
    if('+-*/^'.indexOf(c)>=0){ if((c==='-'||c==='+')&&(prev===null||prev==='op'||prev==='(')){ out.push(0); }
      while(ops.length){ var top=ops[ops.length-1]; if(top==='(') break; if(prec[top]>prec[c]||(prec[top]===prec[c]&&!rassoc[c])){ out.push(ops.pop()); } else break; }
      ops.push(c); prev='op'; i++; continue; }
    return null;
  }
  while(ops.length){ var o=ops.pop(); if(o==='(') return null; out.push(o); }
  var st=[]; for(var k=0;k<out.length;k++){ var x=out[k];
    if(typeof x==='number'){ st.push(x); }
    else { var b=st.pop(),a=st.pop(); if(a===undefined||b===undefined) return null; var v;
      if(x==='+')v=a+b; else if(x==='-')v=a-b; else if(x==='*')v=a*b; else if(x==='/'){ if(b===0) return null; v=a/b; } else if(x==='^')v=Math.pow(a,b); else return null; st.push(v); } }
  if(st.length!==1) return null; var r=st[0]; if(!isFinite(r)) return null; return r;
}catch(e){ return null; } }

function agVerifyArithmetic(text){
  try{ if(window.BrioVerify && window.BrioVerify.annotate) return window.BrioVerify.annotate(text).text; }catch(_){}   /* v244 : vérificateur déterministe (brio-verify.js) ; l'ancien reste en secours */
  try{
    var src=String(text||''); if(!src) return text;
    // Copie d'analyse : on neutralise les blocs de code, on normalise quelques symboles LaTeX.
    var scan=src.replace(/```[\s\S]*?```/g,' ').replace(/`[^`]*`/g,' ')
      .replace(/\\times|\\cdot/g,'×').replace(/\\div/g,'÷')
      .replace(/\\left|\\right|\\,|\\;|\\!|\$/g,' ');
    var re=/([0-9][0-9\s.,]*(?:[-+×x*/÷^]\s*[0-9][0-9\s.,()]*)+)\s*=\s*(-?[0-9]+(?:[.,][0-9]+)?)/g;
    var m, seen={}, notes=[];
    while((m=re.exec(scan)) && notes.length<3){
      var lhs=m[1], rhs=m[2];
      // ignore une simple division type "12/20" (barème/fraction) sans autre opérateur
      var opsOnly=lhs.replace(/[0-9\s.,()]/g,'');
      if(opsOnly==='/' ) continue;
      if(/[a-zA-Zα-ωΑ-Ω\\]/.test(lhs)) continue;
      var val=agEvalNum(lhs); if(val===null) continue;
      var given=parseFloat(rhs.replace(',','.')); if(isNaN(given)) continue;
      // tolérance large si le résultat est un décimal (l'élève a pu arrondir), stricte sinon
      var isDec=/[.,]/.test(rhs);
      var tol=isDec ? Math.max(0.05, Math.abs(given)*0.02) : 0.001;
      if(Math.abs(val-given)>tol){
        var key=lhs.replace(/\s+/g,'')+'='+rhs; if(seen[key]) continue; seen[key]=1;
        var corr=Math.round(val*1e6)/1e6;
        notes.push(lhs.replace(/\s+/g,' ').trim()+' = '+corr+' (et non '+rhs.trim()+')');
      }
    }
    if(notes.length){ src+='\n\n> 🔎 *Vérification : '+notes.join(' ; ')+'.*'; }
    return src;
  }catch(e){ return text; }
}
/* Normalise les maths pour un rendu fiable : \[ \] -> $$, \( \) -> $, et met chaque bloc $$..$$ sur une seule ligne */
/* v254.1 : les blocs de code (```…```, dont ```brio-visual```) ne sont JAMAIS retouchés — avant, une ligne JSON contenant « x^2 » était encadrée par $$ et la figure devenait illisible */
function agMathNormalize(s){ if(!s) return s; s=String(s); if(s.indexOf('```')<0) return agMathNormalize0(s);
  var parts=s.split(/(```[\s\S]*?(?:```|$))/); return parts.map(function(p,i){ return i%2 ? p : agMathNormalize0(p); }).join(''); }
function agMathNormalize0(s){ if(!s) return s; s=String(s);
  // 1) Délimiteurs LaTeX standard -> $ / $$
  s=s.split('\\[').join('$$').split('\\]').join('$$').split('\\(').join('$').split('\\)').join('$');
  // 2) En-têtes markdown avalés dans des maths ($### x$ ou $$### x$$) -> vrai titre sur sa ligne
  s=s.replace(/\${1,2}\s*(#{1,6}\s+[^$\n]*?)\s*\${1,2}/g, '\n$1\n');
  // 2b) En-tête ### collé au milieu d'une ligne -> passe à la ligne
  s=s.replace(/([^\n#])\s+(#{2,6}\s+)/g, '$1\n$2');
  // 3) Réunit les $$…$$ sur une seule ligne
  s=s.replace(/\$\$([\s\S]*?)\$\$/g,function(_x,inner){ return '$$'+inner.replace(/\s*\n\s*/g,' ').trim()+'$$'; });
  // 4) Encadre automatiquement les lignes de maths « nues » (LaTeX écrit sans $)
  var TEX=/\\(?:d?frac|sqrt|lim|sum|prod|int|iint|boxed|left|right|begin|end|cdot|times|div|pm|mp|approx|sim|simeq|equiv|geq|leq|neq|ll|gg|infty|partial|nabla|vec|overrightarrow|overline|underline|widehat|hat|bar|dot|ddot|alpha|beta|gamma|delta|theta|vartheta|kappa|lambda|mu|nu|xi|rho|sigma|tau|phi|varphi|chi|psi|omega|Gamma|Delta|Theta|Lambda|Sigma|Phi|Psi|Omega|quad|qquad|to|mapsto|rightarrow|leftarrow|Rightarrow|Leftrightarrow|implies|iff|forall|exists|in|notin|subset|subseteq|supset|cup|cap|emptyset|mathbb|mathcal|mathrm|text|binom|choose|log|ln|exp|sin|cos|tan|cot|sec|csc|arcsin|arccos|arctan|sinh|cosh|tanh|deg|bmod|pmod)\b|\^\s*\{|_\s*\{|\^\s*\d|_\s*\d/;
  s=s.split('\n').map(function(line){
    var t=line.trim();
    if(!t) return line;
    if(t.indexOf('$')>=0) return line;                               // déjà délimité
    if(/^(#{1,6}\s|[-*•]\s|\d+[.)]\s|>|\||```)/.test(t)) return line; // titre / liste / citation / code
    if(TEX.test(t)){
      var lead=line.slice(0, line.length-line.trimStart().length);
      return lead+'$$'+t+'$$';
    }
    return line;
  }).join('\n');
  // 5) Sécurité : supprime un $ solitaire final (formule tronquée) pour éviter un rendu cassé
  var dollars=(s.match(/(?<!\\)\$/g)||[]).length;
  if(dollars%2===1){ s=s.replace(/\s*\$\s*$/,''); }
  return s;
}

/* ---- 2e passe : vérifie/corrige une résolution (utilisée pour les photos) ---- */
async function agRefineVision(draft){ try{ if(!draft || draft.length<40) return draft;
  var msgs=[{role:'system',content:'Tu es un correcteur de maths/physique rigoureux. On te donne une résolution d\'exercice. Vérifie CHAQUE étape et CHAQUE calcul, corrige les erreurs, et renvoie la solution finale corrigée, claire, détaillée et bien structurée, en français. Écris les formules en LaTeX ($ … $).'},
             {role:'user',content:'Résolution à vérifier et corriger si besoin :\n\n'+draft}];
  /* v249 : la résolution est tirée de la PHOTO de l'élève → serveur Brio uniquement (avant : relecture envoyée à Puter / Pollinations) */
  try{ var t=await callPremiumAI(msgs,{feature:'vision'}); if(t&&t.trim().length>40) return t.trim(); }catch(e){}
}catch(e){} return draft; }

  /* ===== Blocs de code + rendu maths partagé ===== */
/* ===== Blocs de code (coloration + copier + aperçu HTML) & rendu maths partagé ===== */
if(typeof window!=='undefined') window.PB_renderMath=function(el){ try{ renderMath(el); }catch(e){} };

var CODE_CSS=''
+ '.cb-block{margin:10px 0;border:1px solid rgba(140,130,210,.3);border-radius:10px;overflow:hidden;background:#0d1117}'
+ '.cb-tb{display:flex;justify-content:space-between;align-items:center;padding:6px 10px;background:#161b22;border-bottom:1px solid rgba(255,255,255,.06)}'
+ '.cb-lang{font-size:.68rem;letter-spacing:.05em;text-transform:uppercase;color:#8b949e;font-family:JetBrains Mono,monospace}'
+ '.cb-acts{display:flex;gap:6px}'
+ '.cb-copy,.cb-run,.cb-dl{font-size:.7rem;padding:3px 10px;border:1px solid rgba(255,255,255,.16);background:transparent;color:#c9d1d9;border-radius:6px;cursor:pointer}'
+ '.cb-copy:hover,.cb-run:hover,.cb-dl:hover{background:rgba(255,255,255,.09)}'
+ '.cb-pre{margin:0;padding:12px 14px;overflow:auto;max-height:440px}'
+ '.cb-pre code{font-family:JetBrains Mono,monospace;font-size:.82rem;line-height:1.55;color:#e6edf3;white-space:pre;background:none!important;border:0;padding:0;display:block}'
+ '.cb-prev{position:fixed;inset:0;z-index:2147483000;background:rgba(20,18,40,.6);display:flex;align-items:center;justify-content:center;padding:18px}'
+ '.cb-prev[hidden]{display:none!important}'
+ '.cb-prev-in{background:#fff;width:100%;max-width:940px;height:82vh;border-radius:12px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 24px 70px rgba(0,0,0,.45)}'
+ '.cb-prev-bar{display:flex;justify-content:space-between;align-items:center;padding:9px 13px;background:#f3f1fb;border-bottom:1px solid #e2ddf3}'
+ '.cb-prev-bar b{font-size:.85rem;color:#4b3fa7}'
+ '.cb-prev-x{border:0;background:transparent;font-size:1.5rem;line-height:1;cursor:pointer;color:#333}'
+ '.cb-prev-frame{flex:1;border:0;width:100%;background:#fff}';
function ensureCodeCss(){ var e=document.getElementById('pbCodeCss'); if(!e){ e=document.createElement('style'); e.id='pbCodeCss'; document.head.appendChild(e); } if((!e.textContent||!e.textContent.length) && typeof CODE_CSS==='string' && CODE_CSS){ e.textContent=CODE_CSS; } }
/* la discussion déjà enregistrée est affichée AVANT cette ligne : on remplit la feuille de style restée vide */
try{ (function(){ var e=document.getElementById('pbCodeCss'); if(e && !e.textContent) e.textContent=CODE_CSS; })(); }catch(e){}

var _hljsP=null;
function ensureHljs(){ if(_hljsP) return _hljsP; _hljsP=new Promise(function(res){ try{
  if(window.hljs){ res(true); return; }
  if(!document.getElementById('hljsCss')){ var l=document.createElement('link'); l.id='hljsCss'; l.rel='stylesheet'; l.href='https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github-dark.min.css'; document.head.appendChild(l); }
  var s=document.createElement('script'); s.src='https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js'; s.onload=function(){ res(!!window.hljs); }; s.onerror=function(){ res(false); }; document.head.appendChild(s);
  setTimeout(function(){ res(!!window.hljs); },6000);
}catch(e){ res(false); } }); return _hljsP; }

/* v253 : ancienne définition de agPreviewHtml retirée — code mort (la dernière déclaration du même bloc l’emportait déjà) */

/* v253 : ancienne définition de agEnhanceCode retirée — code mort (la dernière déclaration du même bloc l’emportait déjà) */

/* -- fmtChat REDÉFINI : gère les blocs de code ``` ``` en plus du reste -- */
/* v253 : ancienne définition de cbHtml retirée — code mort (la dernière déclaration du même bloc l’emportait déjà) */
function fmtTextLines(s){ var lines=String(s).replace(/\r/g,'').split('\n'); var out=[]; var i=0;
  function inl(t){ t=esc(t);
    t=t.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,'<a class="cb-a" href="$2" target="_blank" rel="noopener">$1</a>');
    t=t.replace(/\[([^\]]+)\]\(((?:index|revision|qcm|examens|flashcards|progres|outils|stats|echecs|code)\.html(?:#[\w-]+)?)\)/g,'<a class="cb-a" href="$2">$1</a>');   /* v246 : liens INTERNES vers les pages du site uniquement */
    t=t.replace(/(^|[\s(])((?:https?:\/\/)[^\s<)]+)(?=$|[\s).,;!?])/g,function(m,p,u){ return p+'<a class="cb-a" href="'+u+'" target="_blank" rel="noopener">'+u+'</a>'; });
    t=t.replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>'); t=t.replace(/`([^`]+)`/g,'<code>$1</code>'); return t; }
  function isRow(l){ return typeof l==='string' && l.indexOf('|')>=0 && l.trim(); }
  function isSep(l){ return typeof l==='string' && /\|/.test(l) && /-/.test(l) && /^[\s|:\-]+$/.test(l); }
  function splitRow(l){ l=l.trim().replace(/^\|/,'').replace(/\|\s*$/,''); return l.split('|').map(function(c){ return c.trim(); }); }
  while(i<lines.length){ var l=lines[i];
    // TABLEAU Markdown (| … | … | avec ligne de séparation ---)
    if(isRow(l) && i+1<lines.length && isSep(lines[i+1])){
      var header=splitRow(l); i+=2; var rows=[];
      while(i<lines.length && isRow(lines[i]) && !isSep(lines[i])){ rows.push(splitRow(lines[i])); i++; }
      var th='<tr>'+header.map(function(c){ return '<th>'+inl(c)+'</th>'; }).join('')+'</tr>';
      var tb=rows.map(function(r){ return '<tr>'+r.map(function(c){ return '<td>'+inl(c)+'</td>'; }).join('')+'</tr>'; }).join('');
      out.push('<div class="cb-tablewrap"><table class="cb-table"><thead>'+th+'</thead><tbody>'+tb+'</tbody></table></div>'); continue;
    }
    var hm=l.match(/^\s*#{1,4}\s+(.*)/); if(hm){ out.push('<div class="cb-h">'+inl(hm[1])+'</div>'); i++; continue; }
    if(/^\s*>\s?/.test(l)){ var q=''; while(i<lines.length&&/^\s*>\s?/.test(lines[i])){ q+=inl(lines[i].replace(/^\s*>\s?/,''))+' '; i++; } out.push('<blockquote class="cb-q">'+q.trim()+'</blockquote>'); continue; }
    if(/^\s*[-*•]\s+/.test(l)){ var u=''; while(i<lines.length&&/^\s*[-*•]\s+/.test(lines[i])){ u+='<li>'+inl(lines[i].replace(/^\s*[-*•]\s+/,''))+'</li>'; i++; } out.push('<ul class="cb-ul">'+u+'</ul>'); continue; }
    if(/^\s*\d+[.)]\s+/.test(l)){ var o=''; while(i<lines.length&&/^\s*\d+[.)]\s+/.test(lines[i])){ o+='<li>'+inl(lines[i].replace(/^\s*\d+[.)]\s+/,''))+'</li>'; i++; } out.push('<ol class="cb-ol">'+o+'</ol>'); continue; }
    if(/^\s*$/.test(l)){ out.push('<br>'); i++; continue; }
    out.push('<div>'+inl(l)+'</div>'); i++;
  }
  return out.join('');
}
function fmtChat(s){ s=String(s).replace(/\r/g,'');
  var parts=[], re=/```([a-zA-Z0-9+#_-]*)[ \t]*\n?([\s\S]*?)```/g, last=0, m;
  while((m=re.exec(s))){ if(m.index>last) parts.push({t:'text',v:s.slice(last,m.index)}); parts.push({t:'code',lang:(m[1]||''),code:m[2].replace(/\n$/,'')}); last=m.index+m[0].length; }
  if(last<s.length) parts.push({t:'text',v:s.slice(last)});
  if(!parts.length) return fmtTextLines(s);
  return parts.map(function(pp){ return pp.t==='code' ? cbHtml(pp) : fmtTextLines(pp.v); }).join('');
}

/* -- Rendu maths du formulaire (page Outils), une fois app.js chargé -- */
(function(){ try{ var fx=document.getElementById('fxList'); if(fx){ setTimeout(function(){ try{ renderMath(fx); }catch(e){} },300); } }catch(e){} })();

  /* ===== Rendu maths robuste (override) ===== */
/* ===== Rendu mathématique robuste (KaTeX cœur, sans add-on, avec repli propre) ===== */
var _kx=null;
function ensureKatex(){ if(_kx) return _kx; _kx=new Promise(function(res){ try{
  if(window.katex){ res(true); return; }
  /* KaTeX embarqué dans le site (hors-ligne, plus rapide) ; CDN en secours */
  if(!document.getElementById('katexCss')){ var l=document.createElement('link'); l.id='katexCss'; l.rel='stylesheet'; l.href='katex/katex.min.css'; l.onerror=function(){ l.href='https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css'; }; document.head.appendChild(l); }
  var s=document.createElement('script'); s.id='katexJs'; s.src='katex/katex.min.js';
  s.onload=function(){ res(!!window.katex); };
  s.onerror=function(){ var s2=document.createElement('script'); s2.src='https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js'; s2.onload=function(){ res(!!window.katex); }; s2.onerror=function(){ res(false); }; document.head.appendChild(s2); };
  document.head.appendChild(s); setTimeout(function(){ res(!!window.katex); },8000);
}catch(e){ res(false); } }); return _kx; }

function agTexFix(s){ return String(s)
  .replace(/×/g,'\\times ').replace(/·/g,'\\cdot ').replace(/÷/g,'\\div ').replace(/−/g,'-')
  .replace(/≤/g,'\\le ').replace(/≥/g,'\\ge ').replace(/≠/g,'\\neq ').replace(/∈/g,'\\in ')
  .replace(/∞/g,'\\infty ').replace(/√/g,'\\sqrt').replace(/π/g,'\\pi ').replace(/θ/g,'\\theta ')
  .replace(/α/g,'\\alpha ').replace(/β/g,'\\beta ').replace(/λ/g,'\\lambda ').replace(/ω/g,'\\omega ')
  .replace(/Ω/g,'\\Omega ').replace(/Δ/g,'\\Delta ').replace(/σ/g,'\\sigma ').replace(/ρ/g,'\\rho ')
  .replace(/Σ/g,'\\sum ').replace(/∑/g,'\\sum ').replace(/ℝ/g,'\\mathbb{R}').replace(/→/g,'\\to '); }

/* ===== LaTeX -> Unicode lisible (jamais de charabia entre $ … $) ===== */
function agTexToUnicode(x){
  var s=String(x==null?'':x);
  var SUP={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','+':'⁺','-':'⁻','=':'⁼','(':'⁽',')':'⁾','n':'ⁿ','i':'ⁱ','x':'ˣ','a':'ᵃ','b':'ᵇ','c':'ᶜ','d':'ᵈ','k':'ᵏ','m':'ᵐ','p':'ᵖ','t':'ᵗ'};
  var SUB={'0':'₀','1':'₁','2':'₂','3':'₃','4':'₄','5':'₅','6':'₆','7':'₇','8':'₈','9':'₉','+':'₊','-':'₋','=':'₌','(':'₍',')':'₎','n':'ₙ','x':'ₓ','i':'ᵢ','a':'ₐ','k':'ₖ','m':'ₘ','p':'ₚ','t':'ₜ','o':'ₒ','e':'ₑ','j':'ⱼ'};
  function toSup(t){ t=String(t).trim(); var o='',ok=t.length>0; for(var i=0;i<t.length;i++){ if(SUP[t[i]]) o+=SUP[t[i]]; else { ok=false; break; } } return ok?o:('^('+t+')'); }
  function toSub(t){ t=String(t).trim(); var o='',ok=t.length>0; for(var i=0;i<t.length;i++){ if(SUB[t[i]]) o+=SUB[t[i]]; else { ok=false; break; } } return ok?o:('_('+t+')'); }
  s=s.replace(/\\displaystyle|\\textstyle|\\limits|\\nolimits|\\,|\\;|\\:|\\!|\\quad|\\qquad/g,' ');
  s=s.replace(/\\left\s*/g,'').replace(/\\right\s*/g,'').replace(/\\big[lr]?|\\Big[lr]?|\\bigg[lr]?/g,'');
  s=s.replace(/\\(?:text|mathrm|mathbf|mathit|mathsf|operatorname|textbf|textit)\s*\{([^{}]*)\}/g,'$1');
  s=s.replace(/\\mathbb\s*\{?\s*R\s*\}?/g,'ℝ').replace(/\\mathbb\s*\{?\s*N\s*\}?/g,'ℕ').replace(/\\mathbb\s*\{?\s*Z\s*\}?/g,'ℤ').replace(/\\mathbb\s*\{?\s*Q\s*\}?/g,'ℚ').replace(/\\mathbb\s*\{?\s*C\s*\}?/g,'ℂ');
  s=s.replace(/\\(arcsin|arccos|arctan|sinh|cosh|tanh|sin|cos|tan|cot|sec|csc|ln|log|exp|lim|min|max|deg|gcd|dim|det|mod)\b/g,'$1');
  var MAP={ 'times':'×','cdot':'·','div':'÷','pm':'±','mp':'∓','leq':'≤','le':'≤','geqslant':'≥','leqslant':'≤','geq':'≥','ge':'≥','neq':'≠','ne':'≠','approx':'≈','simeq':'≃','equiv':'≡','sim':'∼','propto':'∝','in':'∈','notin':'∉','ni':'∋','subset':'⊂','subseteq':'⊆','supset':'⊃','supseteq':'⊇','cup':'∪','cap':'∩','setminus':'∖','emptyset':'∅','varnothing':'∅','infty':'∞','partial':'∂','nabla':'∇','forall':'∀','exists':'∃','nexists':'∄','neg':'¬','land':'∧','wedge':'∧','lor':'∨','vee':'∨','angle':'∠','perp':'⊥','parallel':'∥','cong':'≅','to':'→','rightarrow':'→','longrightarrow':'→','Rightarrow':'⇒','implies':'⇒','iff':'⇔','Leftrightarrow':'⇔','leftarrow':'←','mapsto':'↦','sum':'∑','prod':'∏','int':'∫','oint':'∮','cdots':'⋯','ldots':'…','dots':'…','vdots':'⋮','prime':'′','circ':'∘','deg':'°','ast':'∗','star':'⋆','bullet':'•','oplus':'⊕','otimes':'⊗',
    'alpha':'α','beta':'β','gamma':'γ','delta':'δ','epsilon':'ε','varepsilon':'ε','zeta':'ζ','eta':'η','theta':'θ','vartheta':'ϑ','iota':'ι','kappa':'κ','lambda':'λ','mu':'μ','nu':'ν','xi':'ξ','omicron':'ο','pi':'π','rho':'ρ','varrho':'ρ','sigma':'σ','varsigma':'ς','tau':'τ','upsilon':'υ','phi':'φ','varphi':'φ','chi':'χ','psi':'ψ','omega':'ω','Gamma':'Γ','Delta':'Δ','Theta':'Θ','Lambda':'Λ','Xi':'Ξ','Pi':'Π','Sigma':'Σ','Phi':'Φ','Psi':'Ψ','Omega':'Ω' };
  s=s.replace(/\\([A-Za-z]+)/g, function(m,w){ return MAP.hasOwnProperty(w)? MAP[w] : m; });
  s=s.replace(/\\(?:vec|overrightarrow|overleftarrow)\s*\{([^{}]*)\}/g, function(m,a){ return a+'⃗'; });
  s=s.replace(/\\(?:overline|bar)\s*\{([^{}]*)\}/g, function(m,a){ return a+'̅'; });
  s=s.replace(/\\(?:widehat|hat)\s*\{([^{}]*)\}/g, function(m,a){ return a+'̂'; });
  s=s.replace(/\\(?:widetilde|tilde)\s*\{([^{}]*)\}/g, function(m,a){ return a+'̃'; });
  s=s.replace(/\\ddot\s*\{([^{}]*)\}/g, function(m,a){ return a+'̈'; });
  s=s.replace(/\\dot\s*\{([^{}]*)\}/g, function(m,a){ return a+'̇'; });
  s=s.replace(/\\sqrt\s*\[([^\]]*)\]\s*\{([^{}]*)\}/g, function(m,n,a){ return toSup(n)+'√('+a+')'; });
  s=s.replace(/\\sqrt\s*\{([^{}]*)\}/g, function(m,a){ return '√('+a+')'; });
  s=s.replace(/\\sqrt\b\s*/g,'√');
  for(var pf=0;pf<5;pf++){ s=s.replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, function(m,a,b){ var wa=/[+\-·×÷\/ ^_]/.test(a)?'('+a+')':a; var wb=/[+\-·×÷\/ ^_]/.test(b)?'('+b+')':b; return wa+'/'+wb; }); }
  for(var q2=0;q2<3;q2++){
    s=s.replace(/\^\{([^{}]*)\}/g,function(m,t){return toSup(t);});
    s=s.replace(/\^\s*([A-Za-z0-9+\-])/g,function(m,t){return toSup(t);});
    s=s.replace(/_\{([^{}]*)\}/g,function(m,t){return toSub(t);});
    s=s.replace(/_\s*([A-Za-z0-9+\-])/g,function(m,t){return toSub(t);});
  }
  s=s.replace(/[{}]/g,'').replace(/\\(?![\\])/g,'').replace(/\\\\/g,' ').replace(/\$/g,'');
  s=s.replace(/(→|←|⇒|⇔|↦)\s+/g,'$1').replace(/\s+(→|←|⇒|⇔|↦)/g,'$1');
  s=s.replace(/[ \t]+/g,' ').replace(/\s+([,.;:!?])/g,'$1').trim();
  return s;
}
/* Convertit tout $ … $ / \( … \) restant (non rendu par KaTeX) en Unicode lisible */
function agMathClean(root){ if(!root||!document.createTreeWalker) return;
  var w=document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode:function(n){ var v=n.nodeValue; if(!v || (v.indexOf('$')<0 && v.indexOf('\\(')<0 && v.indexOf('\\[')<0)) return NodeFilter.FILTER_REJECT;
    var p=n.parentNode; while(p && p!==root.parentNode){ if(p.nodeType===1){ var tn=p.nodeName; if(tn==='SCRIPT'||tn==='STYLE'||tn==='TEXTAREA'||tn==='CODE'||tn==='PRE') return NodeFilter.FILTER_REJECT; if(p.classList && p.classList.contains('katex')) return NodeFilter.FILTER_REJECT; } p=p.parentNode; } return NodeFilter.FILTER_ACCEPT; } });
  var arr=[],nd; while((nd=w.nextNode())) arr.push(nd);
  arr.forEach(function(n){ var v=n.nodeValue;
    v=v.replace(/\$\$([\s\S]{1,600}?)\$\$/g,function(m,a){return agTexToUnicode(a);});
    v=v.replace(/\$([^$\n]{1,320}?)\$/g,function(m,a){return agTexToUnicode(a);});
    v=v.replace(/\\\(([\s\S]{1,320}?)\\\)/g,function(m,a){return agTexToUnicode(a);});
    v=v.replace(/\\\[([\s\S]{1,600}?)\\\]/g,function(m,a){return agTexToUnicode(a);});
    if(v!==n.nodeValue) n.nodeValue=v;
  });
}

function agTexSegments(s){ var res=[], i=0, n=s.length, buf='';
  function flush(){ if(buf){ res.push({math:false,val:buf}); buf=''; } }
  while(i<n){ var c=s[i];
    if(c==='$'){ var disp=(s[i+1]==='$'); var close=disp?'$$':'$'; var start=i+close.length; var end=s.indexOf(close,start);
      if(end>start){ var inner=s.slice(start,end); if(inner.length<300 && inner.indexOf('$')<0 && (disp || inner.indexOf('\n')<0) && inner.trim()){ flush(); res.push({math:true,display:disp,val:inner}); i=end+close.length; continue; } }
      buf+=c; i++; continue; }
    if(c==='\\' && (s[i+1]==='(' || s[i+1]==='[')){ var d2=(s[i+1]==='['); var cl=d2?'\\]':'\\)'; var st2=i+2; var e2=s.indexOf(cl,st2);
      if(e2>st2){ var inn=s.slice(st2,e2); if(inn.length<300 && inn.trim()){ flush(); res.push({math:true,display:d2,val:inn}); i=e2+2; continue; } } buf+=c; i++; continue; }
    buf+=c; i++; }
  flush(); return res;
}
function agRenderOne(expr,display,span){
  try{ window.katex.render(expr, span, {displayMode:display, throwOnError:true, strict:false}); return true; }catch(e){}
  try{ window.katex.render(agTexFix(expr), span, {displayMode:display, throwOnError:true, strict:false}); return true; }catch(e2){}
  span.className='tex-raw'; span.textContent=agTexToUnicode(expr); return false;
}
function agTexWalk(root){ if(!window.katex||!root||!document.createTreeWalker) return;
  var walker=document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode:function(node){
    var v=node.nodeValue; if(!v || (v.indexOf('$')<0 && v.indexOf('\\(')<0 && v.indexOf('\\[')<0)) return NodeFilter.FILTER_REJECT;
    var p=node.parentNode; while(p && p!==root.parentNode){ if(p.nodeType===1){ var tn=p.nodeName; if(tn==='SCRIPT'||tn==='STYLE'||tn==='TEXTAREA'||tn==='CODE'||tn==='PRE'){ return NodeFilter.FILTER_REJECT; } if(p.classList && (p.classList.contains('katex')||p.classList.contains('cb-block'))) return NodeFilter.FILTER_REJECT; } p=p.parentNode; }
    return NodeFilter.FILTER_ACCEPT; } });
  var nodes=[], nd; while((nd=walker.nextNode())) nodes.push(nd);
  nodes.forEach(function(node){ var segs=agTexSegments(node.nodeValue); var hasMath=false; for(var k=0;k<segs.length;k++){ if(segs[k].math){ hasMath=true; break; } } if(!hasMath) return;
    var frag=document.createDocumentFragment();
    segs.forEach(function(sg){ if(!sg.math){ frag.appendChild(document.createTextNode(sg.val)); return; } var span=document.createElement('span'); span.className=sg.display?'tex-d':'tex-i'; agRenderOne(sg.val, sg.display, span); frag.appendChild(span); });
    if(node.parentNode) node.parentNode.replaceChild(frag, node);
  });
}
function renderMath(el){ if(!el) return; var t=(el.textContent||''); if(t.indexOf('$')<0 && t.indexOf('\\(')<0 && t.indexOf('\\[')<0) return;
  ensureKatex().then(function(ok){ try{ if(ok&&window.katex) agTexWalk(el); }catch(e){} try{ agMathClean(el); }catch(e){} });
}
if(typeof window!=='undefined') window.PB_renderMath=function(el){ try{ renderMath(el); }catch(e){} };

  /* ===== Apparence + aperçu code élargi (override) ===== */
/* ===== Accès apparence (fond/couleurs/CSS) + aperçu code élargi ===== */

/* ---------- Personnalisation persistante de l'apparence ---------- */
var AGC={ 'noir':'#111318','blanc':'#ffffff','gris':'#8a8f98','gris clair':'#e6e8ec','gris fonce':'#3a3f47',
 'bleu':'#2563eb','bleu ciel':'#38bdf8','bleu clair':'#93c5fd','bleu fonce':'#1e3a8a','bleu nuit':'#0f172a','marine':'#1e3a8a',
 'rouge':'#dc2626','rouge fonce':'#991b1b','bordeaux':'#7f1d1d','vert':'#16a34a','vert clair':'#86efac','vert fonce':'#166534','emeraude':'#10b981','menthe':'#a7f3d0',
 'jaune':'#eab308','or':'#c79a3a','dore':'#c79a3a','orange':'#ea580c','corail':'#fb7185','saumon':'#fca5a5',
 'violet':'#7c3aed','mauve':'#a78bfa','indigo':'#4f46e5','lavande':'#c4b5fd','rose':'#ec4899','rose clair':'#f9a8d4','magenta':'#d946ef','fuchsia':'#d946ef',
 'turquoise':'#14b8a6','cyan':'#06b6d4','beige':'#f5f0e6','creme':'#fbf7ee','marron':'#7c4a2d','brun':'#7c4a2d','sable':'#e8dcc0','ivoire':'#fffff0','argent':'#cbd5e1' };
function agParseColor(t){ var s=String(t||'').toLowerCase();
  var hex=s.match(/#([0-9a-f]{6}|[0-9a-f]{3})\b/i); if(hex) return '#'+hex[1];
  var rgb=s.match(/rgba?\([^)]+\)/i); if(rgb) return rgb[0];
  var ns=agNorm(s); var best=null,bl=0;
  for(var k in AGC){ var kn=agNorm(k); if(new RegExp('(^|[^a-z])'+kn+'([^a-z]|$)').test(ns) && kn.length>bl){ best=AGC[k]; bl=kn.length; } }
  return best;
}
function agLoadCustom(){ try{ return JSON.parse(localStorage.getItem('pb_custom'))||{}; }catch(e){ return {}; } }
function agSaveCustom(d){ try{ localStorage.setItem('pb_custom',JSON.stringify(d)); }catch(e){} if(window.PB_onCustomChange){ try{ window.PB_onCustomChange(d); }catch(e){} } }
window.PB_custom={ getAll:function(){ return agLoadCustom(); }, setAll:function(o){ if(o&&typeof o==='object'){ try{ localStorage.setItem('pb_custom',JSON.stringify(o)); }catch(e){} agApplyCustom(); } } };
function agScopeCss(o){ if(!o) return ''; var c='';
  if(o.bg) c+='html body{background:'+o.bg+' !important}';
  if(o.fg) c+='body,.wrap,main{color:'+o.fg+' !important}';
  if(o.accent) c+=':root{--accent:'+o.accent+' !important;--royal:'+o.accent+' !important}';
  if(o.font) c+='html{font-size:'+o.font+' !important}';
  if(o.css) c+=String(o.css);
  return c; }
function agApplyCustom(){ var d=agLoadCustom(); var pid=(window.PB_PAGE&&window.PB_PAGE.id)||''; var css='';
  css+=agScopeCss(d.all); if(pid&&d[pid]) css+='\n'+agScopeCss(d[pid]);
  var st=document.getElementById('pbCustomCss'); if(!st){ st=document.createElement('style'); st.id='pbCustomCss'; document.head.appendChild(st); } st.textContent=css; }
function agScopeId(name){ name=agNorm(name||'');
  if(/accueil|home|principale/.test(name)) return 'home';
  if(/revision|revoir|cours|lecon/.test(name)) return 'rev';
  if(/qcm|quiz/.test(name)) return 'qcm';
  if(/carte|flashcard/.test(name)) return 'fc';
  if(/outil|formulaire|calcul/.test(name)) return 'outils';
  if(/progres/.test(name)) return 'prog';
  if(/examen/.test(name)) return 'exam';
  if(/coran/.test(name)) return 'cor';
  if(/tout|toutes|partout|global|site entier|le site/.test(name)) return 'all';
  return null; }
function agSetProp(scope, key, val){ if(scope==='current'||!scope) scope=(window.PB_PAGE&&window.PB_PAGE.id)||'all'; var d=agLoadCustom(); d[scope]=d[scope]||{}; if(val===null) delete d[scope][key]; else d[scope][key]=val; agSaveCustom(d); agApplyCustom(); }
function agResetStyle(scope){ var d=agLoadCustom(); if(scope&&scope!=='all'&&scope!=='current'){ delete d[scope]; } else { d={}; } agSaveCustom(d); agApplyCustom(); }

/* Commande client déterministe (marche même si le modèle n'agit pas) */
/* v253 : ancienne définition de agWantsStyle retirée — code mort (la dernière déclaration du même bloc l’emportait déjà) */
/* v253 : ancienne définition de agDoStyle retirée — code mort (la dernière déclaration du même bloc l’emportait déjà) */
/* Action émise par l'IA */
function agStyleAction(args){ if(!args) return false; var scope=agScopeId(args.page||args.cible||args.scope||args.ou||'')||'current'; var did=false;
  var bg=args.fond||args.background||args.bg||args.couleur_fond; if(bg){ agSetProp(scope,'bg',agParseColor(bg)||bg); did=true; }
  var fg=args.texte||args.color||args.couleur_texte||args.fg; if(fg){ agSetProp(scope,'fg',agParseColor(fg)||fg); did=true; }
  var ac=args.accent||args.couleur_principale; if(ac){ agSetProp(scope,'accent',agParseColor(ac)||ac); did=true; }
  var css=args.css||args.regles||args.style; if(css){ agSetProp(scope,'css',String(css)); did=true; }
  var pol=args.police||args.taille; if(pol){ var v=/grand/.test(agNorm(pol))?'118%':(/petit/.test(agNorm(pol))?'92%':pol); agSetProp(scope,'font',v); did=true; }
  if(/reinitialis|defaut|reset|origine/.test(agNorm(JSON.stringify(args)))) { agResetStyle(scope); did=true; }
  if(did){ try{ toast('🎨 Apparence mise à jour'); }catch(e){} }
  return did; }

/* ---------- Aperçu de code élargi (html/css/js) ---------- */
/* v253 : ancienne définition de cbHtml retirée — code mort (la dernière déclaration du même bloc l’emportait déjà) */
/* v253 : ancienne définition de agEnhanceCode retirée — code mort (la dernière déclaration du même bloc l’emportait déjà) */
function agPreviewHtml(code,lang){ ensureCodeCss(); lang=(lang||'').toLowerCase(); var doc;
  var hasTags=/<[a-z!\/]/i.test(code);
  if((lang==='css') && !hasTags){ doc='<!doctype html><html><head><meta charset="utf-8"><style>'+code+'</style></head><body><h1>Titre d\'exemple</h1><p>Paragraphe de démonstration avec un <a href="#">lien</a> et du <b>texte en gras</b>.</p><button>Bouton</button><ul><li>élément 1</li><li>élément 2</li></ul></body></html>'; }
  else if((lang==='js'||lang==='javascript'||lang==='jsx') && !hasTags){ doc='<!doctype html><html><head><meta charset="utf-8"><style>body{font-family:system-ui;padding:16px}</style></head><body><div id="app"></div><script>try{'+code+'}catch(e){document.body.insertAdjacentHTML("beforeend","<pre style=\\"color:#c0392b\\">"+e+"</pre>");}<\/script></body></html>'; }
  else { doc=code; }
  var m=document.getElementById('cbPrev');
  if(!m){ m=document.createElement('div'); m.id='cbPrev'; m.className='cb-prev'; m.hidden=true;
    m.innerHTML='<div class="cb-prev-in"><div class="cb-prev-bar"><b>&#9654; Aperçu en direct</b><button class="cb-prev-x" id="cbPrevX" aria-label="Fermer">&times;</button></div><iframe class="cb-prev-frame" id="cbPrevFrame" sandbox="allow-scripts allow-forms allow-modals allow-popups"></iframe></div>';
    document.body.appendChild(m);
    function hide(){ m.hidden=true; document.body.classList.remove('noscroll'); try{ document.getElementById('cbPrevFrame').srcdoc=''; }catch(e){} }
    m.querySelector('#cbPrevX').addEventListener('click',hide);
    m.addEventListener('click',function(e){ if(e.target===m) hide(); });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape' && !m.hidden) hide(); });
  }
  try{ document.getElementById('cbPrevFrame').srcdoc=doc; }catch(e){}
  m.hidden=false; document.body.classList.add('noscroll');
}

/* appliquer les personnalisations au chargement */
(function(){ try{ agApplyCustom(); }catch(e){} })();

  /* ===== ZIP + PDF + Annuler (override) ===== */
/* ===== ZIP + PDF + Annuler (revenir comme avant) — style fonctionnalités Claude ===== */

/* ---------- Générateur ZIP autonome (méthode « stored », sans librairie) ---------- */
function agCrc32(bytes){ var c, crc=0xFFFFFFFF; for(var i=0;i<bytes.length;i++){ c=(crc^bytes[i])&0xFF; for(var k=0;k<8;k++){ c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1); } crc=(crc>>>8)^c; } return (crc^0xFFFFFFFF)>>>0; }
function agBytes(s){ return new TextEncoder().encode(String(s)); }
function agZipBytes(files){ var chunks=[], central=[], offset=0;
  function u16(n){ return [n&0xFF,(n>>>8)&0xFF]; }
  function u32(n){ return [n&0xFF,(n>>>8)&0xFF,(n>>>16)&0xFF,(n>>>24)&0xFF]; }
  files.forEach(function(f){ var data=agBytes(f.content); var name=agBytes(f.name); var crc=agCrc32(data);
    var lh=[].concat(u32(0x04034b50),u16(20),u16(0),u16(0),u16(0),u16(0),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0));
    var head=new Uint8Array(lh.length+name.length); head.set(lh,0); head.set(name,lh.length);
    chunks.push(head); chunks.push(data);
    var ch=[].concat(u32(0x02014b50),u16(20),u16(20),u16(0),u16(0),u16(0),u16(0),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(offset));
    var cd=new Uint8Array(ch.length+name.length); cd.set(ch,0); cd.set(name,ch.length); central.push(cd);
    offset+=head.length+data.length; });
  var cdSize=central.reduce(function(a,c){ return a+c.length; },0), cdOffset=offset;
  var end=new Uint8Array([].concat(u32(0x06054b50),u16(0),u16(0),u16(files.length),u16(files.length),u32(cdSize),u32(cdOffset),u16(0)));
  var total=offset+cdSize+end.length, out=new Uint8Array(total), pos=0;
  chunks.forEach(function(c){ out.set(c,pos); pos+=c.length; });
  central.forEach(function(c){ out.set(c,pos); pos+=c.length; });
  out.set(end,pos); return out; }
function agMakeZip(files){ return new Blob([agZipBytes(files)],{type:'application/zip'}); }
function agDownload(blob,name){ try{ var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },1500); }catch(e){} }
function agExt(lang){ lang=(lang||'').toLowerCase(); var m={html:'html',xml:'xml',svg:'svg',css:'css',js:'js',javascript:'js',jsx:'jsx',ts:'ts',typescript:'ts',python:'py',py:'py',json:'json',java:'java',c:'c',cpp:'cpp',cs:'cs',php:'php',rb:'rb',ruby:'rb',go:'go',rs:'rs',sql:'sql',sh:'sh',bash:'sh',md:'md',markdown:'md',txt:'txt'}; return m[lang]||'txt'; }
function agFileName(lang,i){ var e=agExt(lang); if(e==='html') return i===0?'index.html':('page'+(i+1)+'.html'); if(e==='css') return 'style'+(i?(i+1):'')+'.css'; if(e==='js') return 'script'+(i?(i+1):'')+'.js'; if(e==='py') return 'script'+(i?(i+1):'')+'.py'; return 'fichier'+(i+1)+'.'+e; }
function agBlocksFrom(text){ text=String(text||'').replace(/```brio-visual[\s\S]*?```/g,'');   /* v249 : une figure Brio n'est pas un fichier de code */
  var out=[], re=/```([a-zA-Z0-9+#_-]*)[ \t]*([^\n`]*)\n?([\s\S]*?)```/g, m, cnt={}; while((m=re.exec(text))){ var lang=(m[1]||'').toLowerCase(); var hint=(m[2]||'').trim().replace(/^[:=\-]\s*/,'').replace(/^(fichier|file|nom|name)\s*[:=]?\s*/i,'').trim(); var e=agExt(lang); var idx=(cnt[e]||0); cnt[e]=idx+1; var nm=/^[\w.\-\/]+\.[A-Za-z0-9]+$/.test(hint)?hint.replace(/^\/+/,''):agFileName(lang, idx); out.push({lang:lang, code:m[3].replace(/\n$/,''), name:nm}); } return out; }
function agToEditor(files){ if(!files||!files.length) return false;
  var norm=files.map(function(f){ var nm=String(f.name||f.nom||f.fichier||'fichier.txt'); var ct=f.content!=null?f.content:(f.contenu!=null?f.contenu:(f.code!=null?f.code:'')); return {name:nm, content:String(ct)}; }).filter(function(f){ return f.name; });
  if(!norm.length) return false;
  try{ localStorage.setItem('pb_code_files', JSON.stringify(norm)); }catch(e){ return false; }
  if(typeof window.PB_codeReload==='function'){ window.PB_codeReload(true); try{ toast('Code placé dans l\'éditeur ✏️'); }catch(_){} return true; }
  try{ toast('Ouverture de l\'éditeur…'); }catch(_){}
  try{ location.href='code.html'; }catch(e){ return false; } return true; }
function agZipFromText(text,title){ var bl=agBlocksFrom(text); title=(title||'code').replace(/[^\wÀ-ɏ -]+/g,'').trim().replace(/\s+/g,'-').toLowerCase()||'code';
  if(!bl.length){ agDownload(new Blob([String(text)],{type:'text/plain;charset=utf-8'}), title+'.txt'); try{ toast('Fichier téléchargé.'); }catch(e){} return; }
  if(bl.length===1){ agDownload(new Blob([bl[0].code],{type:'text/plain;charset=utf-8'}), bl[0].name); }
  else { agDownload(agMakeZip(bl.map(function(b){ return {name:b.name,content:b.code}; })), title+'.zip'); }
  try{ toast('Code téléchargé '+(bl.length>1?'(ZIP)':'')); }catch(e){} }

/* ---------- PDF (jsPDF si dispo, sinon impression) ---------- */
var _jspdfP=null;
function ensureJsPDF(){ if(_jspdfP) return _jspdfP; _jspdfP=new Promise(function(res){ try{
  if(window.jspdf&&window.jspdf.jsPDF){ res(true); return; }
  var s=document.createElement('script'); s.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
  s.onload=function(){ res(!!(window.jspdf&&window.jspdf.jsPDF)); }; s.onerror=function(){ res(false); }; document.head.appendChild(s);
  setTimeout(function(){ res(!!(window.jspdf&&window.jspdf.jsPDF)); },6000);
}catch(e){ res(false); } }); return _jspdfP; }
function agMakePdf(title,md){ ensureJsPDF().then(function(ok){
  if(!ok||!(window.jspdf&&window.jspdf.jsPDF)){ try{ agDocFromText(md,title,'DOCUMENT'); toast('Clique « Imprimer / PDF » pour enregistrer en PDF.'); }catch(e){} return; }
  try{ var jsPDF=window.jspdf.jsPDF; var doc=new jsPDF({unit:'pt',format:'a4'}); var M=48,W=595-2*M,y=64,LH=15;
    function nl(h){ y+=h; if(y>842-M){ doc.addPage(); y=64; } }
    doc.setFont('helvetica','bold'); doc.setFontSize(16); doc.splitTextToSize(String(title||'Document'),W).forEach(function(x){ doc.text(x,M,y); nl(22); });
    doc.setFont('helvetica','normal'); doc.setFontSize(11);
    String(md).replace(/\r/g,'').replace(/```[a-zA-Z0-9+#_-]*\n?/g,'').replace(/```/g,'').split('\n').forEach(function(l){
      var h=l.match(/^\s*#{1,4}\s+(.*)/);
      if(h){ nl(6); doc.setFont('helvetica','bold'); doc.setFontSize(13); doc.splitTextToSize(h[1].replace(/[*`]/g,''),W).forEach(function(x){ doc.text(x,M,y); nl(18); }); doc.setFont('helvetica','normal'); doc.setFontSize(11); return; }
      var t=l.replace(/^\s*[-*•]\s+/,'• ').replace(/\*\*/g,'').replace(/`/g,'');
      if(!t.trim()){ nl(7); return; }
      doc.splitTextToSize(t,W).forEach(function(x){ doc.text(x,M,y); nl(LH); });
    });
    var fn=(String(title||'document').replace(/[^\wÀ-ɏ -]+/g,'').trim().replace(/\s+/g,'-').toLowerCase()||'document')+'.pdf';
    doc.save(fn); try{ toast('PDF téléchargé.'); }catch(e){}
  }catch(e){ try{ agDocFromText(md,title,'DOCUMENT'); }catch(e2){} }
}); }

/* ---------- Annuler : revenir comme avant une modif d'apparence ---------- */
function agPushUndo(){ try{ var h=JSON.parse(localStorage.getItem('pb_custom_hist')||'[]'); h.push(localStorage.getItem('pb_custom')||'{}'); if(h.length>25) h.shift(); localStorage.setItem('pb_custom_hist',JSON.stringify(h)); }catch(e){} }
function agUndoStyle(){ try{ var h=JSON.parse(localStorage.getItem('pb_custom_hist')||'[]'); if(!h.length) return false; var prev=h.pop(); localStorage.setItem('pb_custom_hist',JSON.stringify(h)); localStorage.setItem('pb_custom',prev); if(window.PB_onCustomChange){ try{ window.PB_onCustomChange(JSON.parse(prev||'{}')); }catch(e){} } agApplyCustom(); return true; }catch(e){ return false; } }

/* redéfinitions : détecter « annule/comme avant » et snapshot avant chaque changement */
function agWantsStyle(t){ var s=agNorm(t);
  if(/(annule|reviens? en arriere|comme (c.?etait |etait )?avant|retablis|(couleur|style|fond|theme|apparence|version) precedente?|remets? (comme|l.?ancien)|defais|undo|reviens? a l.?ancien)/.test(s) && !/(couleur d.?origine|par defaut)/.test(s) && !/(video|fonction|exercice|cours|lecon|explique|qcm|resume|calcule|etudie|derive)/.test(s)) return {kind:'undo'};   /* v250 : « vidéo sur la fonction précédente » n'est plus pris pour « annule » */
  if(!/(fond|arriere.?plan|background|couleur|police|texte|apparence|theme couleur|style|reinitialis|remets?|annule|origine|defaut)/.test(s)) return null;
  var scopeName=/accueil|home/.test(s)?'home':(/tout|toutes les pages|partout|global|site entier|le site/.test(s)?'all':'current');
  if(/(reinitialis|remets?.*(defaut|origine)|couleurs? d.?origine|par defaut|enleve.*(couleur|style))/.test(s)) return {kind:'reset',scope:scopeName};
  var color=agParseColor(t);
  if(/(fond|arriere.?plan|background)/.test(s) && color) return {kind:'bg',color:color,scope:scopeName};
  if(/(couleur (du )?texte|texte en|police de couleur|ecriture en)/.test(s) && color) return {kind:'fg',color:color,scope:scopeName};
  if(/(accent|couleur principale|boutons? en|liens? en)/.test(s) && color) return {kind:'accent',color:color,scope:scopeName};
  if(/(plus grand|agrandi|grande police|augmente.*(taille|police)|zoom)/.test(s)) return {kind:'font',val:'118%',scope:scopeName};
  if(/(plus petit|reduis.*(taille|police)|petite police)/.test(s)) return {kind:'font',val:'92%',scope:scopeName};
  if(color && /(couleur|change|mets?|met|passe)/.test(s)) return {kind:'bg',color:color,scope:scopeName};
  return null; }
function agDoStyle(cmd){ if(!cmd) return '';
  if(cmd.kind==='undo'){ return agUndoStyle()?'C\'est revenu comme avant 👍 (tu peux répéter « annule » pour remonter encore).':'Il n\'y a aucune modification à annuler.'; }
  agPushUndo();
  var where=cmd.scope==='home'?'la page d\'accueil':(cmd.scope==='all'?'tout le site':'cette page');
  if(cmd.kind==='reset'){ agResetStyle(cmd.scope); return 'Couleurs d\'origine rétablies pour '+where+'. (Dis « annule » pour revenir en arrière.)'; }
  if(cmd.kind==='bg'){ agSetProp(cmd.scope,'bg',cmd.color); return 'J\'ai changé le fond de '+where+' en '+cmd.color+'. (Dis « annule » ou « remets comme avant » pour revenir.)'; }
  if(cmd.kind==='fg'){ agSetProp(cmd.scope,'fg',cmd.color); return 'Couleur du texte de '+where+' → '+cmd.color+'. (Dis « annule » pour revenir.)'; }
  if(cmd.kind==='accent'){ agSetProp(cmd.scope,'accent',cmd.color); return 'Couleur d\'accent de '+where+' → '+cmd.color+'.'; }
  if(cmd.kind==='font'){ agSetProp(cmd.scope,'font',cmd.val); return 'Taille du texte ajustée sur '+where+'. (Dis « annule » pour revenir.)'; }
  return ''; }

/* Aperçu : code avec bouton téléchargement en plus */
function cbHtml(pp){ var lang=(pp.lang||'').toLowerCase(); var code=pp.code||'';
  var web=/^(html|xml|svg|css|js|javascript|jsx)$/.test(lang) || /<[a-z!\/]/i.test(code);
  var bar='<div class="cb-tb"><span class="cb-lang">'+esc(lang||'code')+'</span><span class="cb-acts"><button class="cb-copy" type="button">Copier</button><button class="cb-dl" type="button">&#8681; Fichier</button>'+(web?'<button class="cb-run" type="button">Aperçu ▸</button>':'')+'</span></div>';
  return '<div class="cb-block" data-code="'+encodeURIComponent(code)+'" data-lang="'+esc(lang)+'">'+bar+'<pre class="cb-pre"><code class="hljs'+(lang?(' language-'+esc(lang)):'')+'">'+esc(code)+'</code></pre></div>';
}
function agEnhanceCode(root){ if(!root||!root.querySelectorAll) return; ensureCodeCss();
  var blocks=root.querySelectorAll('.cb-block'); if(!blocks.length) return;
  Array.prototype.forEach.call(blocks,function(bl){ if(bl._done) return; bl._done=1;
    var code=''; try{ code=decodeURIComponent(bl.getAttribute('data-code')||''); }catch(e){ code=bl.getAttribute('data-code')||''; }
    var lang=bl.getAttribute('data-lang')||'';
    var cp=bl.querySelector('.cb-copy'); if(cp) cp.addEventListener('click',function(){ try{ if(navigator.clipboard) navigator.clipboard.writeText(code); cp.textContent='Copié ✓'; setTimeout(function(){ cp.textContent='Copier'; },1400); }catch(e){} });
    var dl=bl.querySelector('.cb-dl'); if(dl) dl.addEventListener('click',function(){ try{ agDownload(new Blob([code],{type:'text/plain;charset=utf-8'}), agFileName(lang,0)); }catch(e){} });
    var rn=bl.querySelector('.cb-run'); if(rn) rn.addEventListener('click',function(){ agPreviewHtml(code,lang); });
  });
  ensureHljs().then(function(ok){ if(!ok||!window.hljs) return; try{ root.querySelectorAll('.cb-pre code').forEach(function(c){ if(!c._hl){ c._hl=1; try{ window.hljs.highlightElement(c); }catch(e){} } }); }catch(e){} });
}

  /* ===== Traceur de courbes + amélioration image ===== */
/* ===== Traceur de courbes (évaluateur f(x) sûr + tracé canvas) ===== */
function agCompile(expr){
  var s=String(expr==null?'':expr).replace(/\s+/g,'').replace(/×/g,'*').replace(/÷/g,'/').replace(/π/g,'pi').replace(/√/g,'sqrt').replace(/,/g,'.');
  s=s.replace(/^y=/i,'').replace(/^f\(x\)=/i,'').replace(/^g\(x\)=/i,'');
  if(!s) return null;
  var funcs=['asin','acos','atan','sinh','cosh','tanh','sin','cos','tan','ln','log','sqrt','abs','exp'];
  var toks=[], i=0;
  function isnum(c){ return (c>='0'&&c<='9')||c==='.'; }
  function isal(c){ return (c>='a'&&c<='z')||(c>='A'&&c<='Z'); }
  while(i<s.length){ var c=s[i];
    if(isnum(c)){ var n=''; while(i<s.length&&isnum(s[i])) n+=s[i++]; toks.push({t:'num',v:parseFloat(n)}); continue; }
    if(isal(c)){ var w=''; while(i<s.length&&isal(s[i])) w+=s[i++]; w=w.toLowerCase();
      if(w==='x') toks.push({t:'x'});
      else if(w==='pi') toks.push({t:'num',v:Math.PI});
      else if(w==='e') toks.push({t:'num',v:Math.E});
      else if(funcs.indexOf(w)>=0) toks.push({t:'func',v:w});
      else return null; continue; }
    if('+-*/^()'.indexOf(c)>=0){ toks.push({t:'op',v:c}); i++; continue; }
    return null; }
  var o2=[]; for(var k=0;k<toks.length;k++){ var a=toks[k], b=toks[k+1]; o2.push(a);
    if(b){ var av=(a.t==='num'||a.t==='x'||(a.t==='op'&&a.v===')')); var bs=(b.t==='num'||b.t==='x'||b.t==='func'||(b.t==='op'&&b.v==='(')); if(av&&bs) o2.push({t:'op',v:'*'}); } }
  toks=o2;
  var prec={'+':1,'-':1,'*':2,'/':2,'^':4,'u':3}, rassoc={'^':true,'u':true};
  var outq=[], ops=[], prev=null;
  for(var j=0;j<toks.length;j++){ var tk=toks[j];
    if(tk.t==='num'||tk.t==='x'){ outq.push(tk); prev=tk; continue; }
    if(tk.t==='func'){ ops.push(tk); prev=tk; continue; }
    var o=tk.v;
    if(o==='('){ ops.push(tk); prev=tk; continue; }
    if(o===')'){ while(ops.length&&!(ops[ops.length-1].t==='op'&&ops[ops.length-1].v==='(')) outq.push(ops.pop()); if(!ops.length) return null; ops.pop(); if(ops.length&&ops[ops.length-1].t==='func') outq.push(ops.pop()); prev={t:'op',v:')'}; continue; }
    var isu=(o==='-'&&(prev===null||(prev.t==='op'&&prev.v!==')')));
    var op=isu?'u':o;
    while(ops.length){ var top=ops[ops.length-1]; if(top.t==='func'){ outq.push(ops.pop()); continue; } if(top.t==='op'&&top.v!=='('){ var tp=prec[top.v]||0, cp=prec[op]||0; if(tp>cp||(tp===cp&&!rassoc[op])){ outq.push(ops.pop()); continue; } } break; }
    ops.push({t:'op',v:op}); prev={t:'op',v:o}; }
  while(ops.length){ var e2=ops.pop(); if(e2.t==='op'&&(e2.v==='('||e2.v===')')) return null; outq.push(e2); }
  function ap(o,a,b){ switch(o){case '+':return a+b;case '-':return a-b;case '*':return a*b;case '/':return a/b;case '^':return Math.pow(a,b);} return NaN; }
  function fn(f,a){ switch(f){case 'sin':return Math.sin(a);case 'cos':return Math.cos(a);case 'tan':return Math.tan(a);case 'asin':return Math.asin(a);case 'acos':return Math.acos(a);case 'atan':return Math.atan(a);case 'sinh':return Math.sinh(a);case 'cosh':return Math.cosh(a);case 'tanh':return Math.tanh(a);case 'ln':return Math.log(a);case 'log':return Math.log(a)/Math.LN10;case 'sqrt':return Math.sqrt(a);case 'abs':return Math.abs(a);case 'exp':return Math.exp(a);} return NaN; }
  // validate: must reduce to single value
  return function(xv){ var stk=[]; for(var m=0;m<outq.length;m++){ var e=outq[m];
    if(e.t==='num') stk.push(e.v);
    else if(e.t==='x') stk.push(xv);
    else if(e.t==='func'){ if(!stk.length) return NaN; stk.push(fn(e.v,stk.pop())); }
    else if(e.t==='op'){ if(e.v==='u'){ if(!stk.length) return NaN; stk.push(-stk.pop()); } else { if(stk.length<2) return NaN; var b=stk.pop(),a=stk.pop(); stk.push(ap(e.v,a,b)); } } }
    if(stk.length!==1) return NaN; var r=stk[0]; return (typeof r==='number'&&isFinite(r))?r:NaN; };
}
function agWantsPlot(t){ var s=String(t||'').replace(/²/g,'^2').replace(/³/g,'^3').replace(/[−–]/g,'-').replace(/[×·]/g,'*').replace(/÷/g,'/'); var sl=s.toLowerCase();   /* v253 : « x² − 2x » tapé au clavier du téléphone est reconnu (avant : renvoyé à l’IA, sans courbe) */
  if(!/(trace|tracer|courbe|repr[ée]sente|graphe|graphique|\bplot\b|dessine)/.test(sl)) return null;
  var mcut=s.match(/(?::|\bde\b)\s*(.+)$/i); if(mcut) s=mcut[1];
  var cand=s.split(/\bet\b|;|,/i);
  var exprs=[];
  cand.forEach(function(z){ if(exprs.length>=4) return; var e=z.trim();
    e=e.replace(/^(trace[rz]?|tracer|repr[ée]sente[rz]?|dessine[rz]?|graphe[rz]?|graphique|plot|montre)\s+/i,'');
    e=e.replace(/^(la|les|une|des|du|moi)\s+/i,'').replace(/^(fonctions?|courbes?)\s+/i,'');
    e=e.replace(/^[fghy]\s*\(\s*x\s*\)\s*=/i,'').replace(/^y\s*=/i,'');
    e=e.replace(/[«».?!]/g,'').replace(/\s+/g,'');
    if(!e) return; var f=agCompile(e); if(!f) return;
    var okv=false; for(var xt=-3;xt<=3;xt++){ if(isFinite(f(xt))){ okv=true; break; } }
    if(okv) exprs.push(e); });
  return exprs.length?exprs:null;
}

/* ===== Tracé sur canvas + amélioration d'image (navigateur) ===== */
var GCOL=['#4b3fa7','#c0392b','#1f9d55','#e07b2c'];
function agPlot(canvas, exprs, opts){ opts=opts||{};
  var xmin=(opts.xmin!=null?+opts.xmin:-10), xmax=(opts.xmax!=null?+opts.xmax:10);
  if(!(xmax>xmin)){ xmin=-10; xmax=10; }
  var W=canvas.width, H=canvas.height, ctx=canvas.getContext('2d');
  var fns=exprs.map(function(e){ return {e:e,f:agCompile(e)}; }).filter(function(o){return o.f;});
  if(!fns.length) return null;
  var N=Math.max(300,W), all=[];
  var series=fns.map(function(o){ var pts=[]; for(var i=0;i<=N;i++){ var x=xmin+(xmax-xmin)*i/N; var y=o.f(x); pts.push([x,y]); if(isFinite(y)) all.push(y); } return {e:o.e,pts:pts}; });
  all.sort(function(a,b){return a-b;});
  var ymin,ymax;
  if(opts.ymin!=null&&opts.ymax!=null){ ymin=+opts.ymin; ymax=+opts.ymax; }
  else if(all.length){ var lo=all[Math.floor(all.length*0.03)], hi=all[Math.floor(all.length*0.97)]; if(!isFinite(lo))lo=-10; if(!isFinite(hi))hi=10; if(hi-lo<1e-6){ hi+=1; lo-=1; } var pad=(hi-lo)*0.12; ymin=lo-pad; ymax=hi+pad; }
  else { ymin=-10; ymax=10; }
  function X(x){ return (x-xmin)/(xmax-xmin)*W; }
  function Y(y){ return H-(y-ymin)/(ymax-ymin)*H; }
  ctx.clearRect(0,0,W,H); ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,W,H);
  function step(range){ var raw=range/8, p=Math.pow(10,Math.floor(Math.log(raw)/Math.LN10)), m=raw/p; return (m<1.5?1:(m<3?2:(m<7?5:10)))*p; }
  var sx=step(xmax-xmin), sy=step(ymax-ymin);
  ctx.strokeStyle='#e8e8f0'; ctx.lineWidth=1;
  for(var gx=Math.ceil(xmin/sx)*sx; gx<=xmax+1e-9; gx+=sx){ var px=X(gx); ctx.beginPath(); ctx.moveTo(px,0); ctx.lineTo(px,H); ctx.stroke(); }
  for(var gy=Math.ceil(ymin/sy)*sy; gy<=ymax+1e-9; gy+=sy){ var py=Y(gy); ctx.beginPath(); ctx.moveTo(0,py); ctx.lineTo(W,py); ctx.stroke(); }
  ctx.strokeStyle='#8a8aa0'; ctx.lineWidth=1.5;
  var yAxis=(0>=ymin&&0<=ymax), xAxis=(0>=xmin&&0<=xmax);
  if(yAxis){ ctx.beginPath(); ctx.moveTo(0,Y(0)); ctx.lineTo(W,Y(0)); ctx.stroke(); }
  if(xAxis){ ctx.beginPath(); ctx.moveTo(X(0),0); ctx.lineTo(X(0),H); ctx.stroke(); }
  ctx.fillStyle='#8a8aa0'; ctx.font='11px sans-serif';
  for(var lx=Math.ceil(xmin/sx)*sx; lx<=xmax+1e-9; lx+=sx){ if(Math.abs(lx)<1e-9) continue; ctx.fillText(''+(Math.round(lx*100)/100), X(lx)+2, (yAxis?Y(0):H)-3); }
  for(var ly=Math.ceil(ymin/sy)*sy; ly<=ymax+1e-9; ly+=sy){ if(Math.abs(ly)<1e-9) continue; ctx.fillText(''+(Math.round(ly*100)/100), (xAxis?X(0):0)+3, Y(ly)-3); }
  var band=(ymax-ymin)*4;
  series.forEach(function(s,si){ ctx.strokeStyle=GCOL[si%GCOL.length]; ctx.lineWidth=2.3; ctx.beginPath(); var pen=false, prevy=null;
    for(var i=0;i<s.pts.length;i++){ var x=s.pts[i][0], y=s.pts[i][1];
      if(!isFinite(y)||y<ymin-band||y>ymax+band){ pen=false; prevy=null; continue; }
      if(prevy!=null && Math.abs(y-prevy)>(ymax-ymin)*1.5){ pen=false; }
      var px=X(x), py=Y(y); if(!pen){ ctx.moveTo(px,py); pen=true; } else ctx.lineTo(px,py); prevy=y; }
    ctx.stroke(); });
  return {exprs:fns.map(function(o){return o.e;})};
}
function agPlotBubble(exprs, opts){ var box=(typeof agActiveBox==='function')?agActiveBox():null; if(!box) return false;
  if(!exprs||!exprs.length) return false;
  var wrap=document.createElement('div'); wrap.className='cp-msg ai';
  var cv=document.createElement('canvas'); cv.width=560; cv.height=360; cv.className='pb-graph';
  var r=agPlot(cv,exprs,opts||{}); if(!r) return false;
  wrap.appendChild(cv);
  var leg=document.createElement('div'); leg.className='pb-glegend';
  r.exprs.forEach(function(e,i){ var sp=document.createElement('span'); var sw=document.createElement('i'); sw.style.background=GCOL[i%GCOL.length]; sp.appendChild(sw); sp.appendChild(document.createTextNode(' y = '+e)); leg.appendChild(sp); });
  wrap.appendChild(leg);
  var dl=document.createElement('button'); dl.className='msg-ic'; dl.title='Télécharger (PNG)'; dl.innerHTML='&#8681; PNG'; dl.style.fontSize='.72rem'; dl.style.width='auto'; dl.style.padding='2px 8px';
  dl.addEventListener('click',function(){ try{ var a=document.createElement('a'); a.href=cv.toDataURL('image/png'); a.download='courbe.png'; document.body.appendChild(a); a.click(); a.remove(); }catch(e){} });
  wrap.appendChild(dl);
  box.appendChild(wrap); box.scrollTop=box.scrollHeight; return true;
}
function agEnhanceImage(dataUrl){ return new Promise(function(res){ try{ var img=new Image();
  img.onload=function(){ try{ var w=img.width,h=img.height; var up=Math.min(2, 1280/Math.max(w,h)); if(up<1) up=1; var cw=Math.round(w*up), ch=Math.round(h*up);
    var cv=document.createElement('canvas'); cv.width=cw; cv.height=ch; var ctx=cv.getContext('2d'); ctx.drawImage(img,0,0,cw,ch);
    var id=ctx.getImageData(0,0,cw,ch), d=id.data; var contrast=1.32, br=6, f=(259*(contrast*255+255))/(255*(259-contrast*255));
    for(var i=0;i<d.length;i+=4){ for(var k=0;k<3;k++){ var v=f*(d[i+k]-128)+128+br; d[i+k]=v<0?0:(v>255?255:v); } }
    ctx.putImageData(id,0,0); res(cv.toDataURL('image/jpeg',0.9)); }catch(e){ res(dataUrl); } };
  img.onerror=function(){ res(dataUrl); }; img.src=dataUrl; }catch(e){ res(dataUrl); } }); }

  window.PB_ASK=function(prompt, show){ openPanel(); prompt=(prompt||'').trim(); var last=prompt.slice(-1);
    if(last===':'||last==='：'){ if(input){ input.value=prompt+' '; input.focus(); } } else { pendingShow=show?String(show).slice(0,220):null; ask(prompt); } };   /* show : texte court affiché dans la bulle (l'IA reçoit le prompt complet) */
  // Ponts pour la synchronisation avec le compte (auth.js) — multi-conversations
  window.PB_chat={
    getAll:function(){ return convos; },
    setPendingImgs:function(a){ try{ (a||[]).slice(0,4).forEach(function(u){ setPending(u); }); }catch(_){} },
    renameCurrent:function(t){ var c=cur(); if(!c||!t) return; c.title=String(t).slice(0,60); c._titled=true; save(); render(); },
    setAll:function(arr){ if(Array.isArray(arr)&&arr.length){ convos=arr; if(!byId(curId)) curId=convos[0].id; try{ localStorage.setItem('pb_convos',JSON.stringify(convos.slice(0,40))); }catch(e){} render(); } }
  };
})();
/* ---- progression, streak, PWA ---- */
(function(){
  function ls(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
  function ss(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  var prog=ls('progress',{});
  document.querySelectorAll('.pmark-wrap').forEach(function(w){
    var chap=w.getAttribute('data-chap');
    w.querySelectorAll('.pmark').forEach(function(b){
      var st=b.getAttribute('data-st');
      if(prog[chap]===st) b.classList.add('on-'+st);
      b.addEventListener('click',function(e){
        e.stopPropagation();
        if(prog[chap]===st){ delete prog[chap]; } else { prog[chap]=st; }
        ss('progress',prog);
        w.querySelectorAll('.pmark').forEach(function(x){ x.classList.remove('on-ok','on-revoir'); });
        if(prog[chap]){ var sel=w.querySelector('.pmark[data-st="'+prog[chap]+'"]'); if(sel) sel.classList.add('on-'+prog[chap]); }
      });
    });
  });
  var today=new Date().toISOString().slice(0,10);
  /* la série (« flamme ») est gérée par streak.js : elle se prolonge quand l'élève travaille, pas à la simple visite */
  if('serviceWorker' in navigator){ window.addEventListener('load',function(){
    navigator.serviceWorker.register('sw.js').then(function(reg){ try{reg.update();}catch(e){}
      reg.addEventListener('updatefound',function(){ var nw=reg.installing; if(!nw)return; nw.addEventListener('statechange',function(){ if(nw.state==='installed' && navigator.serviceWorker.controller){ try{nw.postMessage('skipWaiting');}catch(e){} } }); });
    }).catch(function(){});
    /* Nouvelle version installée pendant que la page est ouverte : petit bandeau « Mettre à jour » (jamais de rechargement surprise). */
    var hadCtrl=!!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange',function(){ if(!hadCtrl){ hadCtrl=true; return; } if(document.getElementById('pbUpd')) return;
      var b=document.createElement('button'); b.id='pbUpd'; b.type='button'; b.textContent='✨ Nouvelle version de Brio — toucher pour mettre à jour';
      b.style.cssText='position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:10060;border:0;border-radius:999px;padding:10px 18px;background:#4b3fa7;color:#fff;font:600 .9rem system-ui,sans-serif;box-shadow:0 8px 24px rgba(20,16,50,.35);cursor:pointer';
      b.onclick=function(){ location.reload(); }; document.body.appendChild(b); });
    /* Pas de rechargement forcé quand une nouvelle version s'installe : un rechargement surprise annulait
       parfois le clic de l'élève sur un onglet. Les pages sont servies « réseau d'abord » : la page suivante
       est automatiquement à jour. */
  }); }
})();
/* ---- gamification : XP, niveaux, badges ---- */
(function(){
  function ls(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
  function ss(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  var BADGES=[
    {id:'first_qcm',name:'Première question',cond:function(g){return (g.qcmAnswered||0)>=1;}},
    {id:'qcm50',name:'Quiz-addict (50 Q)',cond:function(g){return (g.qcmAnswered||0)>=50;}},
    {id:'qcm200',name:'Machine à QCM (200 Q)',cond:function(g){return (g.qcmAnswered||0)>=200;}},
    {id:'streak3',name:'Régulier · 3 jours',cond:function(){return (ls('streak',{n:0}).n||0)>=3;}},
    {id:'streak7',name:'Discipliné · 7 jours',cond:function(){return (ls('streak',{n:0}).n||0)>=7;}},
    {id:'xp250',name:'Studieux',cond:function(g){return (g.xp||0)>=250;}},
    {id:'xp1000',name:"Élite du travail",cond:function(g){return (g.xp||0)>=1000;}},
    {id:'compris10',name:'10 chapitres maîtrisés',cond:function(){var p=ls('progress',{}),n=0;for(var k in p)if(p[k]==='ok')n++;return n>=10;}},
    {id:'pomo5',name:'5 Pomodoros',cond:function(){return (ls('pomos',[]).length)>=5;}},
    {id:'daily',name:'Défi du jour relevé',cond:function(g){return !!g.daily;}}
  ];
  function level(xp){ return 1+Math.floor(Math.sqrt((xp||0)/40)); }
  function xpForLevel(l){ return 40*(l-1)*(l-1); }
  function toast(m){ var T=document.getElementById('toast'); if(!T)return; T.textContent=m; T.classList.add('on'); clearTimeout(window.__gt); window.__gt=setTimeout(function(){T.classList.remove('on');},2600); }
  window.PB_gam=function(){ return ls('gam',{xp:0,qcmAnswered:0,badges:[]}); };
  window.PB_level=level; window.PB_xpForLevel=xpForLevel; window.PB_BADGES=BADGES;
  window.PB_award=function(amt,reason,meta){
    var g=ls('gam',{xp:0,qcmAnswered:0,badges:[]}); if(!g.badges)g.badges=[];
    var before=level(g.xp||0); g.xp=(g.xp||0)+(amt||0);
    if(meta&&meta.qcm) g.qcmAnswered=(g.qcmAnswered||0)+meta.qcm;
    if(meta&&meta.daily) g.daily=meta.daily;
    var newb=[]; BADGES.forEach(function(b){ if(g.badges.indexOf(b.id)<0 && b.cond(g)){ g.badges.push(b.id); newb.push(b.name); } });
    ss('gam',g); var after=level(g.xp);
    if(amt>0 && reason) toast('+'+amt+' XP · '+reason);
    if(after>before) setTimeout(function(){toast('Niveau '+after+' atteint ! 🎉');},700);
    newb.forEach(function(n,i){ setTimeout(function(){toast('Badge : '+n+' 🏅');},1300+i*900); });
    return g;
  };
})();
/* ---- vidéos de cours (YouTube, chargement à la demande) + secours niveau ---- */
(function(){
  document.querySelectorAll('.vbtn').forEach(function(b){
    if(b.tagName==='A') return; // lien direct (recherche française) : garder la navigation par défaut
    b.addEventListener('click',function(e){ e.stopPropagation(); if(b.dataset.done)return; b.dataset.done='1';
      var id=b.getAttribute('data-yt')||'', q=b.getAttribute('data-q')||'';
      var frag=document.createDocumentFragment();
      if(id){ var w=document.createElement('div'); w.className='vwrap';
        w.innerHTML='<iframe src="https://www.youtube.com/embed/'+id+'?rel=0" title="Cours en vidéo" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>';
        frag.appendChild(w); }
      if(q){ var n=document.createElement('div'); n.className='vnote';
        n.innerHTML='<a href="'+q+'" target="_blank" rel="noopener">▸ Voir d’autres profs (cours en français, les plus vus)</a>';
        frag.appendChild(n); }
      b.parentNode.insertBefore(frag,b.nextSibling); b.style.display='none';
    });
  });
  document.querySelectorAll('.simbtn').forEach(function(b){
    b.addEventListener('click',function(e){ e.stopPropagation(); if(b.dataset.done)return; b.dataset.done='1';
      var src=b.getAttribute('data-sim'); if(!src)return;
      var w=document.createElement('div'); w.className='simwrap';
      w.innerHTML='<iframe src="'+src+'" allowfullscreen loading="lazy" title="Simulateur interactif"></iframe>';
      var n=document.createElement('div'); n.className='vnote';
      n.innerHTML='Simulateur PhET (Université du Colorado), en français — glisse, modifie, observe. <a href="'+src+'" target="_blank" rel="noopener">Ouvrir en plein écran ▸</a>';
      b.parentNode.insertBefore(w,b.nextSibling); w.parentNode.insertBefore(n,w.nextSibling); b.style.display='none';
    });
  });
})();
/* ================= Fiches express (résumé imprimable) ================= */
(function(){
  var modal=document.getElementById('ficheModal'); if(!modal) return;
  var holder=document.getElementById('ficheHolder');
  function open(src){ holder.innerHTML=src.innerHTML; modal.hidden=false; document.body.classList.add('noscroll'); }
  function close(){ modal.hidden=true; holder.innerHTML=''; document.body.classList.remove('noscroll'); }
  function bind(sel,srcClass){ document.querySelectorAll(sel).forEach(function(b){
    b.addEventListener('click',function(e){ e.stopPropagation();
      var body=b.closest('.lz-body'); if(!body) return;
      var src=body.querySelector(srcClass); if(src) open(src);
    });
  }); }
  bind('.fbtn:not(.pb-exos):not(.pb-doss)','.fiche-src'); bind('.sbtn:not(.pb-exos):not(.pb-doss)','.serie-src');
  var c=document.getElementById('ficheClose'); if(c) c.addEventListener('click',close);
  var p=document.getElementById('fichePrint'); if(p) p.addEventListener('click',function(){ window.print(); });
  modal.addEventListener('click',function(e){ if(e.target===modal) close(); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape' && !modal.hidden) close(); });
})();
/* ================= Calculatrice scientifique — moteur fait maison (sans eval), testé ================= */
(function(){
  function tokenize(s){
    var out=[], i=0, funcs=['asin','acos','atan','sin','cos','tan','ln','log','sqrt','abs','exp'];
    function prevType(){ if(!out.length) return null; var t=out[out.length-1]; if(t.t==='num'||t.t==='const'||t.t===')'||t.t==='!') return 'val'; return t.t; }
    while(i<s.length){
      var c=s[i];
      if(c===' '){ i++; continue; }
      if(/[0-9.]/.test(c)){ var j=i+1; while(j<s.length && /[0-9.]/.test(s[j])) j++; if(prevType()==='val') out.push({t:'op',v:'*'}); out.push({t:'num',v:parseFloat(s.slice(i,j))}); i=j; continue; }
      if(/[a-zπ]/i.test(c)){
        if(c==='π'){ if(prevType()==='val') out.push({t:'op',v:'*'}); out.push({t:'const',v:Math.PI}); i++; continue; }
        var matched=null; for(var f=0;f<funcs.length;f++){ if(s.substr(i,funcs[f].length).toLowerCase()===funcs[f]){ matched=funcs[f]; break; } }
        if(matched){ if(prevType()==='val') out.push({t:'op',v:'*'}); out.push({t:'func',v:matched}); i+=matched.length; continue; }
        if(s.substr(i,2).toLowerCase()==='pi'){ if(prevType()==='val') out.push({t:'op',v:'*'}); out.push({t:'const',v:Math.PI}); i+=2; continue; }
        if(c.toLowerCase()==='e'){ if(prevType()==='val') out.push({t:'op',v:'*'}); out.push({t:'const',v:Math.E}); i++; continue; }
        throw 'Erreur';
      }
      if(c==='('){ if(prevType()==='val') out.push({t:'op',v:'*'}); out.push({t:'(',v:'('}); i++; continue; }
      if(c===')'){ out.push({t:')',v:')'}); i++; continue; }
      if(c==='!'){ out.push({t:'!',v:'!'}); i++; continue; }
      if('+-*/^'.indexOf(c)>=0){ if(c==='-'||c==='+'){ var pt=prevType(); if(pt===null||pt==='('||pt==='op'){ out.push({t:'op',v:(c==='-'?'u-':'u+')}); i++; continue; } } out.push({t:'op',v:c}); i++; continue; }
      throw 'Erreur';
    }
    return out;
  }
  var PREC={'u-':4,'u+':4,'^':4,'*':3,'/':3,'+':2,'-':2}, RIGHT={'^':1,'u-':1,'u+':1};
  function toRPN(tokens){
    var out=[], st=[];
    for(var k=0;k<tokens.length;k++){ var t=tokens[k];
      if(t.t==='num'||t.t==='const') out.push(t);
      else if(t.t==='func') st.push(t);
      else if(t.t==='!') out.push(t);
      else if(t.t==='op'){ while(st.length){ var top=st[st.length-1]; if(top.t==='op' && (PREC[top.v]>PREC[t.v] || (PREC[top.v]===PREC[t.v] && !RIGHT[t.v]))) out.push(st.pop()); else break; } st.push(t); }
      else if(t.t==='(') st.push(t);
      else if(t.t===')'){ while(st.length && st[st.length-1].t!=='(') out.push(st.pop()); if(!st.length) throw 'Parenthèses'; st.pop(); if(st.length && st[st.length-1].t==='func') out.push(st.pop()); }
    }
    while(st.length){ var x=st.pop(); if(x.t==='('||x.t===')') throw 'Parenthèses'; out.push(x); }
    return out;
  }
  function fact(n){ if(n<0||n!==Math.floor(n)) throw 'x!'; if(n>170) return Infinity; var r=1; for(var i=2;i<=n;i++) r*=i; return r; }
  function evalRPN(rpn,deg){
    var st=[], D=deg?Math.PI/180:1, ID=deg?180/Math.PI:1;
    for(var k=0;k<rpn.length;k++){ var t=rpn[k];
      if(t.t==='num'||t.t==='const'){ st.push(t.v); continue; }
      if(t.t==='!'){ st.push(fact(st.pop())); continue; }
      if(t.t==='func'){ var a=st.pop(), r;
        switch(t.v){ case 'sin':r=Math.sin(a*D);break; case 'cos':r=Math.cos(a*D);break; case 'tan':r=Math.tan(a*D);break;
          case 'asin':r=Math.asin(a)*ID;break; case 'acos':r=Math.acos(a)*ID;break; case 'atan':r=Math.atan(a)*ID;break;
          case 'ln':r=Math.log(a);break; case 'log':r=Math.log(a)/Math.LN10;break; case 'sqrt':r=Math.sqrt(a);break;
          case 'abs':r=Math.abs(a);break; case 'exp':r=Math.exp(a);break; }
        st.push(r); continue; }
      if(t.t==='op'){ if(t.v==='u-'){ st.push(-st.pop()); continue; } if(t.v==='u+'){ continue; }
        var b=st.pop(), aa=st.pop();
        switch(t.v){ case '+':st.push(aa+b);break; case '-':st.push(aa-b);break; case '*':st.push(aa*b);break; case '/':st.push(aa/b);break; case '^':st.push(Math.pow(aa,b));break; } }
    }
    if(st.length!==1) throw 'Erreur';
    return st[0];
  }
  function calc(expr,deg){ return evalRPN(toRPN(tokenize(expr)),deg); }
  function fmt(x){ if(typeof x!=='number'||isNaN(x)) throw 'Erreur'; if(!isFinite(x)) return (x>0?'∞':'-∞'); var r=Math.round(x*1e12)/1e12; if(Math.abs(r)>=1e15||(r!==0&&Math.abs(r)<1e-12)) return x.toExponential(9).replace(/\.?0+e/,'e'); return String(r); }
  function initCalc(root){
    var inp=root.querySelector('.sc-expr'), res=root.querySelector('.sc-res'), memEl=root.querySelector('.sc-mem');
    var deg=true, mem=0, lastAns=0, justEval=false;
    function setMem(){ if(memEl) memEl.textContent = mem? ('M = '+fmt(mem)) : ''; }
    function insert(txt){
      if(justEval){ if(txt.length===1 && '+-*/^!'.indexOf(txt)>=0){ inp.value=fmt(lastAns); } else { inp.value=''; } justEval=false; }
      var s=inp.value, a=(inp.selectionStart==null?s.length:inp.selectionStart), b=(inp.selectionEnd==null?s.length:inp.selectionEnd);
      inp.value=s.slice(0,a)+txt+s.slice(b); var pos=a+txt.length; inp.focus(); try{inp.setSelectionRange(pos,pos);}catch(e){}
    }
    function evaluate(){ try{ var v=calc(inp.value.replace(/×/g,'*').replace(/÷/g,'/').replace(/√/g,'sqrt'), deg); res.textContent=fmt(v); lastAns=v; justEval=true; } catch(e){ res.textContent='Erreur'; } }
    root.querySelectorAll('[data-k]').forEach(function(b){ b.addEventListener('click',function(){ insert(b.getAttribute('data-k')); }); });
    root.querySelectorAll('[data-act]').forEach(function(b){ b.addEventListener('click',function(){ var a=b.getAttribute('data-act');
      if(a==='ac'){ inp.value=''; res.textContent='0'; justEval=false; inp.focus(); }
      else if(a==='del'){ var s=inp.value,p=(inp.selectionStart==null?s.length:inp.selectionStart); if(p>0){ inp.value=s.slice(0,p-1)+s.slice(p); inp.focus(); try{inp.setSelectionRange(p-1,p-1);}catch(e){} } }
      else if(a==='eq'){ evaluate(); }
      else if(a==='ans'){ insert(fmt(lastAns)); }
      else if(a==='mplus'){ evaluate(); mem+=lastAns; setMem(); }
      else if(a==='mminus'){ evaluate(); mem-=lastAns; setMem(); }
      else if(a==='mr'){ insert(fmt(mem)); }
      else if(a==='mc'){ mem=0; setMem(); }
    }); });
    root.querySelectorAll('.sc-mode').forEach(function(b){ b.addEventListener('click',function(){ deg=(b.getAttribute('data-mode')==='DEG'); root.querySelectorAll('.sc-mode').forEach(function(x){ x.classList.toggle('on', x===b); }); }); });
    inp.addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); evaluate(); } });
    inp.addEventListener('input',function(){ justEval=false; });
  }
  document.querySelectorAll('.scicalc').forEach(initCalc);
})();

/* ============================================================================
   Brio — Améliorations UI (menu mobile élégant + styles chat/web)
   Bloc autonome ajouté après coup : n'interfère avec rien d'autre.
   ========================================================================== */
(function(){
  /* --- Styles injectés (menu, tableaux, titres, recherche web) --- */
  if(!document.getElementById('pbUiCss')){
    var st=document.createElement('style'); st.id='pbUiCss';
    st.textContent=[
      /* Menu mobile : burger + tiroir déroulant */
      '.nav-burger{display:none;align-items:center;justify-content:center;width:42px;height:42px;border:1px solid var(--border);background:var(--surface-2);border-radius:11px;color:var(--text);font-size:1.2rem;line-height:1;cursor:pointer;flex:none;margin-left:4px}',
      '.nav-burger:hover{border-color:var(--royal)}',
      '.pb-navdrop{display:contents}',
      /* En-tête : une seule ligne, jamais plus large que l'écran. Mode compact (menu ☰) dès que les liens ne tiennent plus. */
      '.sitenav .in{flex-wrap:nowrap!important;min-width:0}',
      '.sitenav a.lnk{white-space:nowrap}',
      /* ordinateur : barre plus large et contrôles compacts pour que tous les liens restent visibles */
      '.sitenav:not(.pb-compact) .in{max-width:1280px;gap:2px}',
      '.sitenav .sp{order:2}.sitenav .pb-prem-chip{order:3}.sitenav .bs-pill{order:4}.sitenav .theme-btn{order:5}.sitenav .acct-btn{order:6}.sitenav .nav-burger{order:7}',
      '.sitenav:not(.pb-compact) a.lnk{padding:7px 9px}',
      '.sitenav:not(.pb-compact) .theme-btn #themeTxt{display:none}',
      '.sitenav:not(.pb-compact) .theme-btn{width:36px;height:36px;padding:0;justify-content:center;margin-left:8px}',
      '.sitenav:not(.pb-compact) .pb-prem-chip{width:34px;height:34px;padding:0;font-size:0;justify-content:center;margin:0 2px}',
      '.sitenav:not(.pb-compact) .pb-prem-chip::before{content:"\\2605";font-size:1rem}',
      '.sitenav:not(.pb-compact) .bs-pill{height:36px;margin:0 0 0 6px}',
      '@media(max-width:1439px){.sitenav:not(.pb-compact) .acct-btn #acctLabel{display:none}.sitenav:not(.pb-compact) .acct-btn{padding:3px;margin-left:6px}}',
      '.sitenav.pb-compact .in{gap:6px;padding:8px 14px}',
      '.sitenav.pb-compact .pb-navdrop{position:absolute;top:100%;left:10px;right:10px;display:none;flex-direction:column;gap:2px;background:var(--bg);border:1px solid var(--border);border-radius:16px;padding:8px;margin-top:8px;box-shadow:0 20px 54px rgba(0,0,0,.32);max-height:78vh;overflow:auto;z-index:60}',
      '.sitenav.pb-compact.pb-open .pb-navdrop{display:flex;animation:pbDrop .16s ease}',
      '@keyframes pbDrop{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}',
      '.sitenav.pb-compact .pb-navdrop a.lnk{display:block;font-size:1rem;padding:13px 14px;border-radius:11px;width:auto}',
      '.sitenav.pb-compact .pb-navdrop a.lnk.active{background:var(--surface-2)}',
      '.sitenav.pb-compact .nav-burger{display:inline-flex}',
      /* ordre : logo | espace | ★ | 🔥 | thème | compte | menu */
      '.sitenav.pb-compact .brand{order:0;flex:none}.sitenav.pb-compact .sp{order:1;flex:1;min-width:0}.sitenav.pb-compact .pb-prem-chip{order:2}.sitenav.pb-compact .bs-pill{order:3}.sitenav.pb-compact .theme-btn{order:4}.sitenav.pb-compact .acct-btn{order:5}.sitenav.pb-compact .nav-burger{order:6}',
      /* contrôles homogènes : même hauteur, mêmes arrondis */
      '.sitenav.pb-compact .theme-btn,.sitenav.pb-compact .acct-btn,.sitenav.pb-compact .nav-burger,.sitenav.pb-compact .bs-pill,.sitenav.pb-compact .pb-prem-chip{height:38px;box-sizing:border-box;margin:0!important;flex:none;display:inline-flex;align-items:center}',
      '.sitenav.pb-compact .theme-btn{width:38px;padding:0!important;justify-content:center;border-radius:12px}',
      '.sitenav.pb-compact .theme-btn #themeTxt{display:none}',
      '.sitenav.pb-compact .nav-burger{width:38px;border-radius:12px;justify-content:center}',
      '.sitenav.pb-compact .acct-btn{border-radius:999px;padding:0 12px 0 4px}',
      '.sitenav.pb-compact .acct-btn #acctLabel{max-width:96px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.sitenav.pb-compact .acct-av{width:30px;height:30px;flex:none}',
      '.sitenav.pb-compact .pb-prem-chip{padding:0 12px;border-radius:999px;justify-content:center}',
      '.sitenav.pb-compact .bs-pill{padding:0 11px 0 8px;border-radius:999px}',
      /* téléphones : icônes seules, tout tient sur une ligne même à 320 px */
      '@media(max-width:600px){',
        '.sitenav.pb-compact .brand .t2{display:none!important}',
        '.sitenav.pb-compact .acct-btn{width:38px;padding:0;justify-content:center}',
        '.sitenav.pb-compact .acct-btn #acctLabel{display:none}',
        '.sitenav.pb-compact .pb-prem-chip{width:38px;padding:0;font-size:0;letter-spacing:0}',
        '.sitenav.pb-compact .pb-prem-chip::before{content:"\\2605";font-size:1.05rem;line-height:1}',
      '}',
      '@media(max-width:359px){',
        '.sitenav.pb-compact .in{gap:4px;padding:8px 10px}',
        '.sitenav.pb-compact .theme-btn,.sitenav.pb-compact .acct-btn,.sitenav.pb-compact .nav-burger,.sitenav.pb-compact .bs-pill,.sitenav.pb-compact .pb-prem-chip{height:34px}',
        '.sitenav.pb-compact .theme-btn,.sitenav.pb-compact .acct-btn,.sitenav.pb-compact .nav-burger,.sitenav.pb-compact .pb-prem-chip{width:34px}',
        '.sitenav.pb-compact .acct-av{width:28px;height:28px}.sitenav.pb-compact .bs-pill{padding:0 9px 0 6px}',
      '}',
      /* ===== v193 : navigation structurée ===== */
      '.sitenav svg.nic,.sitenav svg.chev{width:17px;height:17px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}',
      '.sitenav svg.chev{width:14px;height:14px;opacity:.6;transition:transform .2s}',
      '.sitenav:not(.pb-compact) .pb-navdrop{display:flex;align-items:center;gap:2px;margin-left:6px}',
      '.sitenav:not(.pb-compact) a.lnk.nitem,.sitenav:not(.pb-compact) .pb-grp-btn{display:inline-flex;align-items:center;gap:7px;padding:8px 12px;border-radius:10px;font:inherit;font-size:.88rem;font-weight:650;color:var(--muted);background:transparent;border:0;cursor:pointer;text-decoration:none;white-space:nowrap;transition:background .15s,color .15s}',
      '.sitenav:not(.pb-compact) a.lnk.nitem:hover,.sitenav:not(.pb-compact) .pb-grp-btn:hover,.sitenav .pb-grp.open>.pb-grp-btn{background:var(--surface-2);color:var(--text)}',
      '.sitenav:not(.pb-compact) a.lnk.nitem.active,.sitenav:not(.pb-compact) .pb-grp-btn.active{color:var(--royal);background:var(--royal-soft)}',
      '.sitenav .pb-grp.open>.pb-grp-btn svg.chev{transform:rotate(180deg)}',
      '.sitenav .pb-grp{position:relative}',
      '.sitenav:not(.pb-compact) .pb-menu{position:absolute;top:calc(100% + 10px);left:-8px;min-width:320px;display:grid;gap:2px;padding:8px;background:var(--surface);border:1px solid var(--border);border-radius:18px;box-shadow:0 24px 60px rgba(20,14,50,.18),0 2px 6px rgba(20,14,50,.06);opacity:0;visibility:hidden;transform:translateY(-6px);transition:opacity .16s,transform .16s,visibility .16s;z-index:70}',
      '.sitenav:not(.pb-compact) .pb-menu::before{content:"";position:absolute;left:0;right:0;top:-12px;height:12px}',
      '.sitenav:not(.pb-compact) .pb-grp.open .pb-menu{opacity:1;visibility:visible;transform:none}',
      '.sitenav .pb-menu a.nitem{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;text-decoration:none;color:var(--text);background:transparent;white-space:normal}',
      '.sitenav .pb-menu a.nitem:hover{background:var(--surface-2)}',
      '.sitenav .pb-menu a.nitem svg.nic{width:20px;height:20px;padding:9px;box-sizing:content-box;border-radius:11px;background:var(--royal-soft);color:var(--royal)}',
      '.sitenav .pb-menu a.nitem.active{background:var(--royal-soft)}.sitenav .pb-menu a.nitem.active svg.nic{background:var(--royal);color:#fff}',
      '.sitenav .ntx{display:flex;flex-direction:column;min-width:0;line-height:1.25}.sitenav .ntx b{font-size:.9rem;font-weight:700}.sitenav .ntx small{font-size:.76rem;color:var(--muted);font-weight:500;margin-top:2px}',
      '.sitenav .nbadge{margin-left:6px;font-size:.72rem;font-weight:800;color:var(--royal)}',
      '.sitenav a.lnk.pb-locked .ntx b::after{content:" \\1F512";font-size:.8em}.sitenav .pb-menu a.lnk.pb-locked::after{content:none}',
      /* Premium : bouton doré (caché si déjà Premium : l étoile ★ s affiche) */
      '.sitenav a.pb-cta{order:3;display:inline-flex;align-items:center;gap:6px;height:36px;box-sizing:border-box;padding:0 14px;margin:0 4px;border-radius:999px;font-size:.84rem;font-weight:800;text-decoration:none;color:#5a3c00;background:linear-gradient(135deg,#ffd76a,#f2b636);box-shadow:0 4px 14px rgba(242,182,54,.35);white-space:nowrap}',
      '.sitenav a.pb-cta svg.nic{width:15px;height:15px;fill:#5a3c00;stroke:none}',
      '.sitenav a.pb-cta:hover{filter:brightness(1.05)}',
      '.sitenav .in:has(.pb-prem-chip) a.pb-cta{display:none!important}',
      '.sitenav:not(.pb-compact) a.pb-cta-m{display:none}',
      /* téléphone : tiroir organisé en sections */
      '.sitenav.pb-compact a.pb-cta:not(.pb-cta-m){display:none}',
      '.sitenav.pb-compact.pb-open .pb-navdrop{display:grid!important;grid-template-columns:repeat(3,1fr);gap:8px!important;padding:12px!important;align-content:start}',
      '.sitenav.pb-compact .pb-navdrop>a.lnk.nitem{order:0;display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:12px 6px!important;font-size:.84rem;font-weight:700;border:1px solid var(--border);border-radius:14px;background:var(--surface);text-align:center;color:var(--text)}',
      '.sitenav.pb-compact .pb-navdrop>a.lnk.nitem svg.nic{width:20px;height:20px;color:var(--royal)}',
      '.sitenav.pb-compact .pb-navdrop>a.lnk.nitem.active{border-color:var(--royal);background:var(--royal-soft)!important;color:var(--royal)}',
      '.sitenav.pb-compact .pb-grp{order:1;grid-column:1/-1;display:block;margin-top:2px}',
      '.sitenav.pb-compact .pb-grp-btn{display:flex;align-items:center;gap:8px;width:100%;border:0;background:none;color:var(--faint,var(--muted));font:inherit;font-size:.68rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase;padding:6px 4px 6px;cursor:default}',
      '.sitenav.pb-compact .pb-grp-btn svg{display:none}',
      '.sitenav.pb-compact .pb-menu{display:grid;grid-template-columns:1fr 1fr;gap:6px}',
      '.sitenav.pb-compact .pb-menu a.nitem{display:flex;flex-direction:row;align-items:center;gap:10px;padding:9px 10px!important;border:1px solid var(--border);background:var(--surface)!important;border-radius:13px;font-size:.9rem}',
      '.sitenav.pb-compact .pb-menu a.nitem svg.nic{width:17px;height:17px;padding:7px;border-radius:9px}',
      '.sitenav.pb-compact .pb-menu a.nitem .ntx b{font-size:.88rem}',
      '.sitenav.pb-compact .pb-menu a.nitem.active{border-color:var(--royal)}',
      '.sitenav.pb-compact .pb-menu a.nitem small{display:none}',
      '.sitenav.pb-compact a.pb-cta-m{order:2;grid-column:1/-1;display:flex!important;align-items:center;gap:12px;margin:6px 0 0;padding:13px 14px!important;border-radius:16px;height:auto;color:#4a3200;background:linear-gradient(135deg,#ffe08a,#f2b636)}',
      '.sitenav.pb-compact a.pb-cta-m svg.nic{width:22px;height:22px}.sitenav.pb-compact a.pb-cta-m .ntx small{display:block;color:#6b4c00}',
      '.sitenav.pb-compact .pb-navdrop{max-height:calc(100vh - 90px)!important}',
      /* bouton Brio : se réduit en pastille quand on fait défiler vers le bas (ne cache plus les boutons) */
      '.fab{transition:width .2s,height .2s,padding .2s,border-radius .2s,font-size .15s}',
      '.fab.fab-mini{font-size:0!important;width:54px;height:54px;padding:0!important;border-radius:50%!important;display:grid;place-items:center}',
      '.fab.fab-mini::before{content:"\\1F916";font-size:1.45rem;line-height:1}',
      /* filet de sécurité : la page ne glisse jamais sur le côté */
      'html,body{max-width:100%}body{overflow-x:clip}',
      /* Bouton recherche web (état actif) */
      '.io-btn.web-btn.on{color:#fff;border-color:var(--royal);background:var(--royal)}',
      ':root[data-theme="dark"] .io-btn.web-btn.on{color:#141019}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .io-btn.web-btn.on{color:#141019}}',
      /* Tableaux Markdown dans les réponses */
      '.cb-tablewrap{overflow-x:auto;margin:12px 0;border-radius:10px}',
      '.cb-tb{flex-wrap:wrap;gap:6px}.cb-acts{display:flex;flex-wrap:wrap;gap:4px}.cb-acts button{white-space:nowrap}.cb-pre,.cb-pre code{font-variant-ligatures:none;font-feature-settings:"liga" 0,"calt" 0}',
      '.cb-wrap .cb-pre code{white-space:pre-wrap;word-break:break-word}.cp-msg .katex-display{overflow-x:auto;overflow-y:hidden;max-width:100%;padding:4px 0;-webkit-overflow-scrolling:touch}.cp-msg .ag-tbl{display:block;overflow-x:auto;max-width:100%}.cp-msg{overflow-wrap:anywhere}.cp-msg pre,.cp-msg table{overflow-wrap:normal}',
      '.cb-table{border-collapse:collapse;width:100%;font-size:.9em}',
      '.cb-table th,.cb-table td{border:1px solid var(--border);padding:7px 11px;text-align:left;vertical-align:top}',
      '.cb-table th{background:var(--surface-2);font-weight:700}',
      '.cb-table tbody tr:nth-child(even){background:color-mix(in srgb,var(--surface-2) 45%,transparent)}',
      /* Titres, listes, citations dans les réponses IA */
      '.cp-msg.ai .cb-h{font-family:Newsreader,serif;font-weight:600;font-size:1.06em;margin:14px 0 5px;letter-spacing:-.01em}',
      '.cp-msg.ai .cb-h:first-child{margin-top:0}',
      '.cp-msg.ai .cb-ul,.cp-msg.ai .cb-ol{margin:6px 0 8px;padding-left:22px}',
      '.cp-msg.ai .cb-ul li,.cp-msg.ai .cb-ol li{margin:3px 0}',
      '.cp-msg.ai .cb-q{border-left:3px solid var(--royal);padding:4px 12px;margin:9px 0;background:var(--surface-2);border-radius:0 9px 9px 0;opacity:.95}',
      '.cf-msgs .cp-msg.ai .cb-h{font-size:1.18em}',
      /* Aperçu multi-photos plus aéré */
      '.cp-imgprev,.cf-imgprev{flex-wrap:wrap;gap:8px;align-items:center}',
      '.cp-imgprev:empty,.cf-imgprev:empty{display:none}',
      '.img-add{width:52px;height:52px;border:1.5px dashed var(--border-strong);background:var(--surface);color:var(--muted);border-radius:8px;font-size:1.4rem;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;flex:none}',
      '.img-add:hover{border-color:var(--royal);color:var(--royal)}',
      /* Bouton « Fiche IA » (génération de fiche par le tuteur) */
      '.btn.fbtn-ai{border-color:color-mix(in srgb,var(--royal) 45%,var(--border));color:var(--royal);font-weight:700}',
      ':root[data-theme="dark"] .btn.fbtn-ai{color:var(--accent)}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .btn.fbtn-ai{color:var(--accent)}}',
      '.btn.fbtn-ai:hover{background:color-mix(in srgb,var(--royal) 12%,transparent);border-color:var(--royal)}',

      /* ===== Message de l'ÉLÈVE : toujours bien lisible (corrige le texte sombre sur fond sombre) ===== */
      '.cf-msgs .cp-msg.user{color:var(--text);border-radius:16px 16px 4px 16px}',
      ':root[data-theme="dark"] .cf-msgs .cp-msg.user{color:#f4f2ff;background:color-mix(in srgb,var(--royal) 26%,#241f38);border:1px solid color-mix(in srgb,var(--royal) 45%,transparent)}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .cf-msgs .cp-msg.user{color:#f4f2ff;background:color-mix(in srgb,var(--royal) 26%,#241f38);border:1px solid color-mix(in srgb,var(--royal) 45%,transparent)}}',
      ':root[data-theme="light"] .cf-msgs .cp-msg.user{color:#1a1533;background:color-mix(in srgb,var(--royal) 12%,#fff);border:1px solid color-mix(in srgb,var(--royal) 24%,var(--border))}',
      /* bulle compacte : coin/tail plus doux */
      '.cp-msg.user{border-radius:15px 15px 4px 15px}',

      /* ===== Barre de saisie : mise en page MOBILE (le texte prend toute la largeur) ===== */
      '@media(max-width:640px){',
        '.cp-in,.cf-in{flex-wrap:wrap;align-items:center;row-gap:9px}',
        '.cp-in textarea,.cf-in textarea{order:-1;flex:1 1 100%;width:100%;min-width:0;box-sizing:border-box}',
        '.cf-in textarea{padding:9px 4px}',
        '.cp-in .io-btn,.cf-in .io-btn{order:1}',
        '.cp-in .send,.cf-in .cf-send{order:2;margin-left:auto}',
        '.cf-in .io-btn{width:40px;height:40px}',
      '}',

      /* ===== Finition élégante de la zone de saisie ===== */
      '.cf-in{border-radius:22px;transition:border-color .15s,box-shadow .15s}',
      '.cf-in:focus-within{box-shadow:0 0 0 3px color-mix(in srgb,var(--royal) 16%,transparent)}',
      '.cp-in textarea:focus{border-color:var(--royal);box-shadow:0 0 0 3px color-mix(in srgb,var(--royal) 14%,transparent)}',
      '.io-btn{transition:border-color .13s,color .13s,background .13s,transform .1s}',
      '.io-btn:active{transform:scale(.92)}',
      '.cf-send,.cp-in .send{transition:filter .13s,transform .1s}',
      '.cf-send:hover,.cp-in .send:hover{filter:brightness(1.08)}',
      '.cf-send:active,.cp-in .send:active{transform:scale(.94)}',

      /* ===== Réponses de l'IA : lecture plus agréable ===== */
      '.cf-msgs .cp-msg.ai{line-height:1.7}',
      '.cf-msgs .cp-msg.ai b,.cf-msgs .cp-msg.ai strong{color:var(--text);font-weight:700}',
      '.cf-msgs .cp-msg.ai .cb-h{color:var(--text)}',
      '.cf-msgs .cp-msg.ai>div+div{margin-top:2px}',
      '.cp-msg.ai .cb-ul li::marker,.cp-msg.ai .cb-ol li::marker{color:var(--royal)}',
      '.msg-bar{gap:4px}',
      '.msg-src{font-size:.7rem;opacity:.6;margin-right:6px;align-self:center;white-space:nowrap}',
      '.msg-more{position:relative;display:inline-block}.msg-more>summary{list-style:none;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}.msg-more>summary::-webkit-details-marker{display:none}.msg-more-box{position:absolute;right:0;bottom:calc(100% + 4px);z-index:30;background:var(--surface,#fff);border:1px solid var(--border);border-radius:12px;box-shadow:0 10px 28px rgba(20,16,40,.18);padding:4px;display:grid;min-width:210px}.msg-more-box .msg-ic{display:flex!important;gap:10px;align-items:center;justify-content:flex-start;width:100%;padding:8px 10px;border-radius:8px;text-align:left}.msg-more-box .msg-ic span{font-size:.84rem}',
      '.msg-report{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 2px}.msg-report button{border:1px solid var(--border);background:transparent;color:inherit;border-radius:999px;padding:5px 11px;font-size:.8rem;cursor:pointer;min-height:32px}',
      '.br-jump{position:sticky;bottom:8px;display:block;margin:6px auto 0;z-index:5;border:1px solid var(--border);background:var(--surface,#fff);color:inherit;border-radius:999px;padding:6px 14px;font-size:.82rem;box-shadow:0 6px 18px rgba(20,16,40,.16);cursor:pointer}',
      '.chatpanel .cp-msg.ai{background:transparent;border:0;box-shadow:none;padding-left:2px;padding-right:2px}.cp-msg.ai .br-p{margin:0 0 .65em;line-height:1.62}.cp-msg.ai .br-p:last-child{margin-bottom:.2em}.cp-msg.ai .br-h{margin:.9em 0 .35em;line-height:1.3;font-weight:700}.cp-msg.ai h3.br-h{font-size:1.08em}.cp-msg.ai h4.br-h{font-size:1em}.cp-msg.ai .br-ul,.cp-msg.ai .br-ol{margin:.2em 0 .7em;padding-left:1.35em}.cp-msg.ai .br-ul li,.cp-msg.ai .br-ol li{margin:.2em 0}.cp-msg.ai .br-hr{border:0;border-top:1px solid var(--border);margin:1em 0}',
      '.br-mathblock{overflow-x:auto;overflow-y:hidden;margin:.5em 0;padding:2px 0;max-width:100%}.br-mathblock.br-open{opacity:.65;font-family:"JetBrains Mono",monospace;font-size:.86em;white-space:pre-wrap}.br-code.br-open pre{opacity:.85}',
      '.bv-fig{margin:.8em 0;padding:10px 10px 8px;border:1px solid color-mix(in srgb,var(--border) 80%,transparent);border-radius:14px;background:color-mix(in srgb,var(--surface,#fff) 70%,transparent);max-width:100%;--bv-bg:var(--surface,#fff)}.bv-title{font-weight:700;font-size:.9rem;margin:0 0 6px}.bv-holder{width:100%;overflow:hidden;container-type:inline-size}@container (max-width:520px){.bv-fig[data-kind="plot"] .bv-svg .bv-tick{font-size:17px}.bv-fig[data-kind="plot"] .bv-svg .bv-label,.bv-fig[data-kind="plot"] .bv-svg .bv-note{font-size:18px}.bv-fig[data-kind="forces"] .bv-svg .bv-t,.bv-fig[data-kind="vector"] .bv-svg .bv-t,.bv-fig[data-kind="geometry"] .bv-svg .bv-t{font-size:18px}}.bv-svg{width:100%;height:auto;display:block;max-height:440px;color:var(--text)}.bv-fig[data-kind="scene"] .bv-svg{max-height:none}',
      '.bv-svg .bv-grid{stroke:rgba(120,115,150,.16);stroke-width:1}.bv-svg .bv-axis{stroke:rgba(120,115,150,.8);stroke-width:1.4}.bv-svg .bv-curve{stroke-width:2.6;fill:none}.bv-svg .bv-tangent{stroke:#C0533A;stroke-width:2;stroke-dasharray:7 5}.bv-svg .bv-asym{stroke:rgba(120,115,150,.75);stroke-dasharray:5 5;stroke-width:1.3}.bv-svg .bv-vec,.bv-svg .bv-force{stroke-width:2.6}.bv-svg .bv-edge{stroke:rgba(120,115,150,.85);stroke-width:1.6}.bv-svg .bv-edge2{stroke:rgba(120,115,150,.8);stroke-width:1.5;fill:none}.bv-svg .bv-shape,.bv-svg .bv-poly{stroke-width:2}.bv-svg .bv-tbl{stroke:rgba(120,115,150,.7);fill:none;stroke-width:1.2}.bv-svg .bv-varr{stroke-width:2}.bv-svg .bv-box{stroke-width:1.6}',
      '.bv-svg text:not([fill]){fill:currentColor}.bv-svg text{font-family:"Hanken Grotesk",system-ui,sans-serif}.bv-svg .bv-tick{opacity:.7}.bv-svg .bv-label{font-weight:600}.bv-svg .bv-t{paint-order:stroke;stroke:var(--bv-bg,#faf8f4);stroke-width:4px;stroke-linejoin:round}.bv-svg .bv-note{opacity:.8}',
      '.bv-readout{font-size:.84rem;margin:6px 2px 0;font-variant-numeric:tabular-nums}.bv-ctrls{display:grid;gap:8px;margin:8px 2px 2px}.bv-ctl{display:grid;grid-template-columns:minmax(90px,auto) 1fr 64px;gap:10px;align-items:center;font-size:.84rem}.bv-ctl input{width:100%;min-height:32px;accent-color:var(--royal,#4a3ea0)}.bv-ctl output{text-align:right;font-variant-numeric:tabular-nums}.bv-note{font-size:.76rem;opacity:.85;margin-top:6px}.bt-list li{display:flex;gap:6px;align-items:baseline}.bt-ic{flex:none;width:1.1em;text-align:center;font-weight:700}.bt-fait .bt-ic{color:#1f8a4c}.bt-ko .bt-ic{color:#c0392b}.bt-ignore{opacity:.7}.bt-ignore .bt-ic{color:#8a86a8}.bt-dt{opacity:.6;font-variant-numeric:tabular-nums;white-space:nowrap}.br-del{opacity:.6;text-decoration-thickness:1.5px}.bv-play{font:inherit;font-size:.84rem;padding:6px 14px;border-radius:999px;border:1px solid var(--royal,#4a3ea0);background:transparent;color:var(--royal,#4a3ea0);cursor:pointer;white-space:nowrap}.bv-play:hover{background:var(--royal,#4a3ea0);color:#fff}.bv-ctl.bv-param{grid-template-columns:auto 1fr}.bv-err,.br-wait{font-size:.84rem;opacity:.8}',
      '@media(max-width:420px){.bv-ctl{grid-template-columns:1fr 56px}.bv-ctl span{grid-column:1/-1}.bv-ctl.bv-param{grid-template-columns:1fr}}',
      '.brio-trace{margin:0 0 8px;font-size:.8rem;color:var(--muted,#6b6680)}.brio-trace summary{cursor:pointer;list-style:none;display:inline-flex;align-items:center;gap:6px;padding:2px 0;border-radius:6px}.brio-trace summary::-webkit-details-marker{display:none}.brio-trace summary::before{content:"›";display:inline-block;transition:transform .15s;font-weight:700}.brio-trace[open] summary::before{transform:rotate(90deg)}',
      '.brio-trace ol,.bt-list{margin:6px 0 2px;padding-left:20px;display:grid;gap:3px}.brio-trace li,.bt-list li{line-height:1.35}.bt-ko{color:#b4543a}',
      '.bt-graph{margin-top:6px;font-size:.8rem}.bt-graph summary{cursor:pointer;opacity:.8;font-weight:600;list-style:none}.bt-graph summary::-webkit-details-marker{display:none}.bt-graph summary::before{content:"›";display:inline-block;margin-right:6px;transition:transform .15s}.bt-graph[open] summary::before{transform:rotate(90deg)}.bt-graph ol{list-style:none;margin:4px 0 0;padding:0;display:grid;gap:2px;max-height:11.5em;overflow:auto}.bt-g{display:flex;gap:7px;align-items:baseline;line-height:1.35;min-width:0}.bt-g span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bt-gi{flex:0 0 1.1em;text-align:center;font-weight:700}.bt-g-ok .bt-gi{color:#2e8b57}.bt-g-ko .bt-gi{color:#b4543a}.bt-g-cours .bt-gi,.bt-g-verif .bt-gi{color:#6c5ce7}.bt-g-attente{opacity:.6}.bt-g-modele .bt-gi{color:#b07a00}@media (max-width:480px){.bt-graph ol{max-height:8em}}',
      '.brio-think .bt-head{display:flex;gap:8px;align-items:baseline}.bt-time{font-variant-numeric:tabular-nums;font-size:.75rem;opacity:.65;font-weight:500}.bt-more{margin-top:4px;font-size:.78rem}.bt-more summary{cursor:pointer;opacity:.75}',
      '@media (prefers-reduced-motion:reduce){.bt-orb{animation:none!important}}',
      '.msg-ic{border-radius:8px}',
      '.cf-msgs .msg-bar{margin-top:10px}'
    ].join('');
    document.head.appendChild(st);
    pbChatMobile();
  }
  /* ===== IA Brio sur téléphone (360–430 px) : rien ne déborde, saisie toujours au-dessus du clavier ===== */
  function pbChatMobile(){
    if(document.getElementById('pbChatMob')) return;
    var m=document.createElement('style'); m.id='pbChatMob'; m.textContent=[
      /* contenus des réponses : jamais plus larges que la bulle (formules, tableaux, code, liens) */
      '.cp-msg{min-width:0;overflow-wrap:anywhere;word-break:normal}',
      '.cp-msg .katex-display{max-width:100%;overflow-x:auto;overflow-y:hidden;padding:4px 2px 6px;-webkit-overflow-scrolling:touch}',
      '.cp-msg .katex-display>.katex{white-space:nowrap}',
      '.cp-msg .katex{max-width:100%}',
      '.cp-msg table{display:block;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch}',
      '.cp-msg pre,.cp-msg .cb-code,.cp-msg .cb-pre{max-width:100%;overflow-x:auto}',
      '.cp-msg img,.cp-msg video,.cp-msg canvas,.cp-msg svg.pb-graph,.cp-msg iframe{max-width:100%;height:auto}',
      '.cp-msg a{overflow-wrap:anywhere}',
      '.pb-filecard .fc-meta b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.pb-vidcorr{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin:12px 0 4px;min-height:46px;padding:10px 14px;border-radius:14px;border:1.5px solid color-mix(in srgb,var(--royal,#4b3fa7) 45%,var(--border,#ddd));background:color-mix(in srgb,var(--royal,#4b3fa7) 8%,transparent);color:var(--text,#222);font:inherit;font-weight:800;font-size:.92rem;cursor:pointer;transition:background .2s,transform .15s}',
      '.pb-vidcorr:hover{background:color-mix(in srgb,var(--royal,#4b3fa7) 16%,transparent);transform:translateY(-1px)}.pb-vidcorr:disabled{opacity:.6}',
      '@media(max-width:640px){',
        /* panneau compact → feuille plein écran (suit le clavier grâce à --vvh) */
        '.chatpanel{left:0;right:0;width:auto;max-height:none;bottom:auto;top:calc(var(--vvt,0px) + 6px);height:calc(var(--vvh,100dvh) - 6px);border-radius:18px 18px 0 0;padding:10px 12px calc(8px + env(safe-area-inset-bottom));z-index:205}',
        '.chatpanel .cp-msgs{max-height:none;min-height:0;flex:1 1 auto}',
        '.chatpanel .cp-msg.ai{max-width:100%}',
        'body:has(.chatpanel.on) .fab,body:has(.chatfull:not([hidden])) .fab{display:none}',
        'body:has(.chatpanel.on){overflow:hidden}',
        '.chatpanel .sub{margin:2px 0 6px}',
        /* suggestions : une seule ligne qui défile au doigt (au lieu de 5 lignes qui cachent la discussion) */
        '.chatpanel .preset{flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;margin:0 -12px 8px;padding:2px 12px 4px;scrollbar-width:none;-webkit-overflow-scrolling:touch;flex:0 0 auto}',
        '.chatpanel .preset::-webkit-scrollbar{display:none}',
        '.chatpanel .preset button{flex:0 0 auto;white-space:nowrap;min-height:38px;font-size:.8rem}',
        /* plein écran : hauteur réelle visible (clavier ouvert compris) */
        '.chatfull{inset:auto;left:0;right:0;top:var(--vvt,0px);height:var(--vvh,100dvh)}',
        '.cf-side{box-shadow:none}.chatfull.side-open .cf-side{box-shadow:0 0 40px rgba(0,0,0,.4)}',
        '.cf-top{padding:8px 8px 8px 6px;gap:4px}',
        '.cf-title{font-size:1rem;min-width:0;flex:1}',
        '.cf-msgs{padding:14px 12px;gap:14px}',
        '.cf-msgs .cp-msg{font-size:.97rem}',
        '.cf-msgs .cp-msg.user{padding:10px 13px}',
        '.cf-inwrap{padding:8px 8px calc(8px + env(safe-area-inset-bottom))}',
        '.cf-note{display:none}',
        '.cp-note{margin-top:4px;font-size:.64rem}',
        /* zones tactiles confortables */
        '.cp-ic{min-width:40px;min-height:40px;display:inline-flex;align-items:center;justify-content:center;font-size:1.15rem}',
        '.msg-bar{opacity:1;gap:2px;flex-wrap:wrap}',
        '.msg-bar button,.msg-ic{min-width:36px;min-height:36px}',
        /* barre de saisie : texte sur toute la largeur, outils + envoi sur UNE ligne */
        '.cp-in,.cf-in{flex-wrap:wrap;column-gap:6px;row-gap:6px;padding:6px 6px 6px 8px}',
        '.cp-in textarea,.cf-in textarea{font-size:16px!important;min-height:44px;max-height:30vh}',   /* 16 px : pas de zoom automatique sur iPhone */
        '.cp-in .io-btn,.cf-in .io-btn{width:38px;height:38px;font-size:1rem}',
        '.cp-in .send,.cf-in .cf-send{width:44px;height:40px;margin-left:auto}',
        '.bg-pill{max-width:100%}',
        '.cb-copy,.cb-dl{min-height:36px;padding:6px 12px}',
        '.pb-filecard .fc-dl{min-height:40px}',
        '.cf-it-x{opacity:.6;min-width:36px;min-height:36px}',
        '.cf-item{min-height:44px}',
      '}',
      '@media(max-width:380px){',
        '.cp-in .io-btn,.cf-in .io-btn{width:36px;height:36px}',
        '.cp-in,.cf-in{column-gap:4px}',
        '.cp-in .send,.cf-in .cf-send{width:42px}',
      '}'
    ].join(''); document.head.appendChild(m);
    /* hauteur visible réelle (le clavier virtuel la réduit) → la saisie reste toujours visible */
    var vv=window.visualViewport, R=document.documentElement;
    function fit(){ try{ var h=vv?vv.height:innerHeight, t=vv?vv.offsetTop:0; R.style.setProperty('--vvh',Math.round(h)+'px'); R.style.setProperty('--vvt',Math.round(t)+'px');
      if(innerWidth<=640){ ['cfMsgs','chatMsgs'].forEach(function(id){ var el=document.getElementById(id); if(el && el._pbBottom) el.scrollTop=el.scrollHeight; }); } }catch(e){} }
    ['cfMsgs','chatMsgs'].forEach(function(id){ var el=document.getElementById(id); if(!el) return; el._pbBottom=true; el.addEventListener('scroll',function(){ el._pbBottom=el.scrollHeight-el.scrollTop-el.clientHeight<40; },{passive:true}); });
    if(vv){ vv.addEventListener('resize',fit); vv.addEventListener('scroll',fit); } window.addEventListener('resize',fit); fit();
    /* le champ de saisie reste visible quand le clavier s'ouvre */
    ['cfInput','chatInput'].forEach(function(id){ var el=document.getElementById(id); if(el) el.addEventListener('focus',function(){ setTimeout(function(){ fit(); try{ el.scrollIntoView({block:'nearest'}); }catch(e){} },300); }); });
  }

  /* --- Construit le menu mobile (burger + tiroir) sur toutes les pages --- */
  function buildNav(){
    var bar=document.querySelector('.sitenav .in'); if(!bar) return;
    if(bar.querySelector('.pb-navdrop')) return;               // déjà fait
    var links=[].slice.call(bar.querySelectorAll('a.lnk'));
    if(!links.length) return;
    var drop=document.createElement('div'); drop.className='pb-navdrop'; var nav=document.querySelector('.sitenav');
    // insère le tiroir juste avant le séparateur / le bouton thème (garde l'ordre desktop)
    var anchor=bar.querySelector('.sp')||bar.querySelector('.theme-btn')||bar.querySelector('.acct-btn');
    if(anchor) bar.insertBefore(drop, anchor); else bar.appendChild(drop);
    /* ---- v193 : menu structuré (Accueil · Apprendre ▾ · Progrès · Classe · Plus ▾ | Premium) ---- */
    var IC={home:'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',cours:'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5',qcm:'M4 4h16v16H4zM8 12l3 3 5-6',cartes:'M12 3 3 8l9 5 9-5zM3 13l9 5 9-5',
      exam:'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',outils:'M6 3h12v18H6zM9 7h6M9 11h.01M12 11h.01M15 11h.01M9 15h.01M12 15h.01M15 15h.01',prog:'M4 20V11M10 20V4M16 20v-6M2 20h20',classe:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-1a6 6 0 0 1 12 0v1M16 3.6a4 4 0 0 1 0 7.8M22 21v-1a6 6 0 0 0-4-5.6',
      echecs:'M8 21h8M7 17h10l-1.5-6h-7zM9 11V7.5L7.5 5 10 3l2 2 2-2 2.5 2L15 7.5V11',code:'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',coran:'M2 5h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2zM22 5h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z',crea:'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
      star:'M12 3l2.7 5.6 6.3.9-4.5 4.4 1 6.2L12 17.2 6.5 20.1l1-6.2L3 9.5l6.3-.9z',chev:'M6 9l6 6 6-6',more:'M5 12h.01M12 12h.01M19 12h.01'};
    function svg(k,cls){ return '<svg class="'+(cls||'nic')+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+IC[k]+'"/></svg>'; }
    var META={'index.html':['home','Accueil',''],'revision.html':['cours','Cours','Toutes les leçons du programme'],'qcm.html':['qcm','QCM','S’entraîner, corrigé pas à pas'],'flashcards.html':['cartes','Cartes','Mémoriser avec la répétition espacée'],
      'examens.html':['exam','Examens','Annales du Bac et examens blancs'],'outils.html':['outils','Outils','Moyenne, tableau périodique, convertisseur…'],'progres.html':['prog','Progrès',''],'classe.html':['classe','Classe',''],
      'echecs.html':['echecs','Échecs','Académie, problèmes et parties'],'code.html':['code','Code','Éditeur multi-fichiers'],'youssef.html':['coran','Coran','Réciter et mémoriser'],'#':['crea','Créations','Pages créées par Brio'],'premium.html':['star','Premium','']};
    var byHref={}; links.forEach(function(a){ var h=a.getAttribute('href')||''; if(a.classList.contains('nav-pages')) h='#'; byHref[h]=a; });
    function item(a,h,rich){ var m=META[h]; if(!m) return a; var badge=a.querySelector('.nav-pages-badge');
      a.innerHTML=rich ? svg(m[0])+'<span class="ntx"><b>'+m[1]+'</b>'+(m[2]?'<small>'+m[2]+'</small>':'')+'</span>' : svg(m[0])+'<span>'+m[1]+'</span>';
      if(badge){ a.querySelector(rich?'.ntx b':'span').appendChild(badge); badge.classList.add('nbadge'); } a.classList.add('nitem'); return a; }
    function group(id,label,ico,hrefs){ var g=document.createElement('div'); g.className='pb-grp'; g.setAttribute('data-g',id);
      var b=document.createElement('button'); b.type='button'; b.className='lnk pb-grp-btn'; b.setAttribute('aria-expanded','false'); b.setAttribute('aria-haspopup','true'); b.innerHTML=svg(ico)+'<span>'+label+'</span>'+svg('chev','chev');
      var m=document.createElement('div'); m.className='pb-menu'; m.setAttribute('role','menu');
      hrefs.forEach(function(h){ var a=byHref[h]; if(!a) return; m.appendChild(item(a,h,true)); if(a.classList.contains('active')) b.classList.add('active'); });
      g.appendChild(b); g.appendChild(m); return g; }
    function single(h){ var a=byHref[h]; return a ? item(a,h,false) : null; }
    [single('index.html'), group('learn','Apprendre','cours',['revision.html','qcm.html','flashcards.html','examens.html','outils.html']), single('progres.html'), single('classe.html'),
     group('more','Plus','more',['echecs.html','code.html','youssef.html','#'])].forEach(function(el){ if(el) drop.appendChild(el); });
    /* contact : contact.brio.bac@gmail.com (dans « Plus ») */
    (function(){ var mm=drop.querySelector('.pb-grp[data-g="more"] .pb-menu'); if(!mm) return; IC.mail='M4 6h16v12H4zM4 7l8 6 8-6'; var a=document.createElement('a'); a.className='lnk nitem'; a.href='mailto:contact.brio.bac@gmail.com?subject=Brio';
      a.innerHTML=svg('mail')+'<span class="ntx"><b>Nous contacter</b><small>contact.brio.bac@gmail.com</small></span>'; mm.appendChild(a); })();
    var cta=byHref['premium.html']; if(cta){ cta.className='lnk pb-cta'+(cta.classList.contains('active')?' active':''); cta.innerHTML=svg('star')+'<span>Premium</span>'; if(anchor&&anchor.nextSibling) bar.insertBefore(cta, anchor.nextSibling); else bar.appendChild(cta); }
    if(cta){ var ctaM=cta.cloneNode(true); ctaM.classList.add('pb-cta-m'); ctaM.innerHTML=svg('star')+'<span class="ntx"><b>Passer à Premium</b><small>IA avancée, Échecs, Code, messages illimités</small></span>'; drop.appendChild(ctaM); }
    links.forEach(function(a){ if(!a.parentNode || a.parentNode===bar) { if(a!==cta && !drop.contains(a)) drop.appendChild(item(a,a.getAttribute('href')||'',false)); } });
    /* ouverture des menus : survol (souris) + clic + clavier */
    var groups=[].slice.call(drop.querySelectorAll('.pb-grp'));
    function closeGroups(except){ groups.forEach(function(g){ if(g!==except){ g.classList.remove('open'); g._at=0; g.querySelector('.pb-grp-btn').setAttribute('aria-expanded','false'); } }); }
    groups.forEach(function(g){ var b=g.querySelector('.pb-grp-btn'), t=null;
      b.addEventListener('click',function(e){ e.stopPropagation(); if(nav.classList.contains('pb-compact')) return; var o=!g.classList.contains('open') || (Date.now()-(g._at||0)<450); closeGroups(g); g.classList.toggle('open',o); if(o&&!g._at) g._at=Date.now(); if(!o) g._at=0; b.setAttribute('aria-expanded',o?'true':'false'); });
      g.addEventListener('mouseenter',function(){ if(nav.classList.contains('pb-compact')||!matchMedia('(hover:hover)').matches) return; clearTimeout(t); closeGroups(g); if(!g.classList.contains('open')) g._at=Date.now(); g.classList.add('open'); b.setAttribute('aria-expanded','true'); });
      g.addEventListener('mouseleave',function(){ if(nav.classList.contains('pb-compact')) return; t=setTimeout(function(){ g.classList.remove('open'); g._at=0; b.setAttribute('aria-expanded','false'); },180); });
    });
    document.addEventListener('click',function(e){ if(!e.target.closest('.pb-grp')) closeGroups(); });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape') closeGroups(); });
    var burger=document.createElement('button'); burger.type='button'; burger.className='nav-burger'; burger.setAttribute('aria-label','Menu'); burger.setAttribute('aria-expanded','false'); burger.innerHTML='&#9776;';
    bar.appendChild(burger);
    function close(){ nav.classList.remove('pb-open'); burger.innerHTML='&#9776;'; burger.setAttribute('aria-expanded','false'); }
    function toggle(e){ if(e){ e.stopPropagation(); } var open=nav.classList.toggle('pb-open'); burger.innerHTML=open?'&times;':'&#9776;'; burger.setAttribute('aria-expanded',open?'true':'false'); }
    burger.addEventListener('click',toggle);
    drop.addEventListener('click',function(e){ if(e.target.closest('a')) close(); });
    document.addEventListener('click',function(e){ if(nav.classList.contains('pb-open') && !e.target.closest('.sitenav')) close(); });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape') close(); });
    function fit(){
      var was=nav.classList.contains('pb-compact');
      nav.classList.remove('pb-compact');
      var need = window.innerWidth<=900 || bar.scrollWidth > bar.clientWidth+2;
      nav.classList.toggle('pb-compact', need);
      if(!need) close();
      if(was!==need){ try{ window.dispatchEvent(new Event('pb-nav-mode')); }catch(e){} }
    }
    var fitQ=0; function fitSoon(){ if(fitQ) return; fitQ=requestAnimationFrame(function(){ fitQ=0; fit(); }); }
    fit();
    window.addEventListener('resize',fitSoon); window.addEventListener('load',fitSoon);
    try{ new MutationObserver(fitSoon).observe(bar,{childList:true,subtree:true,characterData:true}); }catch(e){}
    try{ if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fitSoon); }catch(e){}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',buildNav); else buildNav();
  (function(){ var y0=0, f=null; window.addEventListener('scroll',function(){ f=f||document.getElementById('fab'); if(!f) return; var y=window.scrollY||0; if(y>220 && y>y0+4) f.classList.add('fab-mini'); else if(y<y0-12 || y<120) f.classList.remove('fab-mini'); y0=y; },{passive:true}); })();
})();

/* ===== Fonctionnalités uniformes sur CHAQUE leçon (fiche express, série d'exercices,
        vidéo sur le site) — injecté au chargement, sans dépendre de la régénération. ===== */
(function pbUniformLessonTools(){
  function esc(s){ return String(s==null?'':s); }
  // Correctif design : la barre de navigation déborde sur certaines largeurs -> autoriser le retour à la ligne (pas de barre horizontale).
  try{ if(!document.getElementById('pbNavFix')){ var ns=document.createElement('style'); ns.id='pbNavFix';
    ns.textContent='.sitenav a.lnk{white-space:nowrap}'; document.head.appendChild(ns); } }catch(e){}
  // Étiquettes arabes pour les leçons RTL (arabe, éduc. islamique, philosophie).
  var AR_LABELS={'Écouter':'استماع','Demander à Brio':'اسأل بريو','Fiche express':'بطاقة مراجعة',
    'Fiche IA':'بطاقة (ذكاء اصطناعي)','Compris':'فهمت','À revoir':'للمراجعة','Série d\'exercices':'سلسلة تمارين'};
  function relabelRTL(actions){
    try{ Array.prototype.forEach.call(actions.querySelectorAll('.btn'),function(b){
      var t=(b.textContent||'').trim();
      // sépare un éventuel symbole/emoji de tête du texte
      var m=t.match(/^([^\p{L}]*)\s*(.+)$/u); var lead=m?m[1].trim():''; var word=m?m[2].trim():t;
      if(AR_LABELS[word]){ b.textContent=(lead?lead+' ':'')+AR_LABELS[word]; }
    }); }catch(e){}
  }
  function run(){
    try{
      var accs=document.querySelectorAll('.lz-acc'); if(!accs.length) return;
      Array.prototype.forEach.call(accs,function(acc){
        var actions=acc.querySelector('.lz-actions'); if(!actions) return;
        if(actions.getAttribute('data-pbtools')) return; actions.setAttribute('data-pbtools','1');
        var titleEl=acc.querySelector('.lz-title'); var title=titleEl?titleEl.textContent.trim():'';
        if(!title) return;
        var body=acc.querySelector('.lz-body'); var rtl=!!(body&&body.classList.contains('rtl'));
        function mkBtn(cls,label,prompt){
          var b=document.createElement('button'); b.type='button'; b.className='btn '+cls; b.innerHTML=label;
          b.addEventListener('click',function(){ try{ if(window.PB_ASK) window.PB_ASK(prompt); }catch(e){} });
          return b;
        }
        // 1) Fiche express (si absente) — statique déjà là = .fbtn
        if(!actions.querySelector('.fbtn') && !actions.querySelector('.pb-fx')){
          var pf = rtl
            ? 'أعدّ لي بطاقة مراجعة مركّزة (Fiche express) لدرس « '+title+' »: الأساسي في صفحة واحدة — أهمّ التعاريف والأفكار والقواعد، ثم المنهجية. مختصرة وواضحة وقابلة للطبع.'
            : 'Fais-moi une fiche express de révision du chapitre « '+title+' » : l\'essentiel sur une seule page — définitions clés, formules/propriétés à retenir et la méthode. Courte, claire et imprimable.';
          actions.appendChild(mkBtn('fbtn-ai pb-fx','&#128196; Fiche express', pf));
        }
        // 2) Série d'exercices : la version curatée (fixe, soignée) est PRIORITAIRE ; sinon générée par l'IA
        var exoKey = (window.PB_findExos ? window.PB_findExos(title) : null);
        if(exoKey){
          var be=document.createElement('button'); be.type='button'; be.className='btn sbtn pb-exos'; be.innerHTML='&#128221; Série d\'exercices';
          be.addEventListener('click',function(ev){ try{ ev.stopImmediatePropagation(); }catch(_){} try{ if(window.PB_openExos) window.PB_openExos(exoKey); }catch(e){} });
          var oldS=actions.querySelector('.sbtn:not(.pb-exos), .pb-sx');
          if(oldS){ oldS.parentNode.replaceChild(be, oldS); }
          else if(!actions.querySelector('.pb-exos')){ actions.appendChild(be); }
        } else if(!actions.querySelector('.sbtn') && !actions.querySelector('.pb-sx')){
            var ps = rtl
            ? 'أنشئ لي سلسلة من 5 تمارين متدرّجة (من الأسهل إلى الأصعب) حول درس « '+title+' »، مستوى الأولى باكالوريا علوم رياضية (المنهاج المغربي)، مع التصحيح المفصّل لكلّ تمرين. اختر تمارين نموذجية ومفيدة للامتحان.'
            : 'Crée-moi une série de 6 exercices sur « '+title+' », niveau 1ère Bac Sciences Maths (programme marocain officiel), soigneusement choisis et formateurs pour le Bac : 2 exercices d\'application directe, 2 de niveau moyen, puis 2 exercices « DÉFI » 🧠 qui exigent une VRAIE RÉFLEXION (raisonnement en plusieurs étapes, une astuce, ou un lien entre plusieurs notions). Pour CHAQUE exercice : un énoncé clair, puis un petit INDICE de départ, puis la CORRECTION détaillée pas à pas. Varie les énoncés et rends-les vivants.';
            actions.appendChild(mkBtn('sbtn pb-sx','&#128221; Série d\'exercices', ps));
        }
        // 2bis) Dossier de l'œuvre (Français) : résumé, personnages, thèmes, citations
        var dossKey = (window.PB_findDossier ? window.PB_findDossier(title) : null);
        if(dossKey && !actions.querySelector('.pb-doss')){
          var db=document.createElement('button'); db.type='button'; db.className='btn sbtn pb-doss'; db.innerHTML='&#128218; Dossier de l\'œuvre';
          db.addEventListener('click',function(ev){ try{ ev.stopImmediatePropagation(); }catch(_){} try{ if(window.PB_openDossier) window.PB_openDossier(dossKey); }catch(e){} });
          actions.appendChild(db);
        }
        // 3) Vidéo : plus de redirection YouTube — leçon vidéo guidée SUR le site
        var vlink=actions.querySelector('a.vbtn');
        if(vlink){
          var pv = rtl
            ? 'اشرح لي درس « '+title+' » كأنّه درس بالفيديو: خطوة بخطوة، مع النقاط الأساسية وأمثلة وما يجب حفظه، ثمّ تمرين تطبيقي. أريد درساً كاملاً وواضحاً.'
            : 'Explique-moi le chapitre « '+title+' » comme un cours en vidéo : étape par étape, avec les points clés, des exemples concrets et ce qu\'il faut retenir, puis un exercice d\'application. Je veux une leçon complète et claire.';
          var vb=mkBtn('vbtn pb-vx', vlink.innerHTML, pv);
          try{ vlink.parentNode.replaceChild(vb, vlink); }catch(e){}
        }
        // 4) Cohérence linguistique : étiquettes en arabe sur les leçons RTL
        if(rtl) relabelRTL(actions);
      });
    }catch(e){}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',run); else run();
  // relance si le contenu est réinjecté (changement d'onglet matière)
  try{ document.addEventListener('click',function(e){ if(e.target&&e.target.closest&&e.target.closest('.subject-tab')){ setTimeout(run,400); } }); }catch(e){}
})();

/* ===== Bouton « Installer l'application » proposé à l'entrée du site (PWA) ===== */
(function pbInstallPrompt(){
  try{
    // Déjà installée ? (mode application) -> ne rien proposer
    var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone===true;
    if(standalone) return;
    var css=document.createElement('style');
    css.textContent='#pbInstallBar{display:flex;align-items:center;gap:12px;justify-content:center;flex-wrap:wrap;'
      +'background:linear-gradient(135deg,#7c5cff,#4b3fa7);color:#fff;padding:10px 16px;'
      +'font:600 14px system-ui,-apple-system,sans-serif;box-shadow:0 3px 14px rgba(0,0,0,.22);position:relative;z-index:5}'
      +'#pbInstallBar .pbi-ic{font-size:18px}'
      +'#pbInstallBar .pbi-txt{font-weight:700}'
      +'#pbInstallBar .pbi-go{background:#fff;color:#4b3fa7;border:0;border-radius:22px;padding:8px 18px;font-weight:800;cursor:pointer;font-size:.9rem}'
      +'#pbInstallBar .pbi-go:active{transform:scale(.97)}'
      +'#pbInstallBar .pbi-x{background:transparent;border:0;color:#fff;font-size:22px;line-height:1;cursor:pointer;opacity:.85;padding:0 2px}'
      +'@media(max-width:520px){#pbInstallBar{font-size:13px;padding:9px 12px}#pbInstallBar .pbi-txt{flex:1 1 100%;text-align:center}}';
    document.head.appendChild(css);

    var deferred=null, iOS=/iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;

    function dismissed(){ try{ return sessionStorage.getItem('pb_install_x')==='1'; }catch(e){ return false; } }
    function setDismissed(){ try{ sessionStorage.setItem('pb_install_x','1'); }catch(e){} }

    function bar(){ return document.getElementById('pbInstallBar'); }
    function removeBar(){ var b=bar(); if(b) b.remove(); }

    function showBar(mode){
      if(dismissed() || bar() || !document.body) return;
      var b=document.createElement('div'); b.id='pbInstallBar';
      var label='<span class="pbi-ic">📲</span> <span class="pbi-txt">Installe l\'application Brio sur ton téléphone</span>';
      var btn='<button class="pbi-go" id="pbiGo">Installer</button>';
      if(mode==='ios'){ btn='<button class="pbi-go" id="pbiGo">Comment faire ?</button>'; }
      b.innerHTML=label+btn+'<button class="pbi-x" id="pbiX" aria-label="Fermer">&times;</button>';
      document.body.insertBefore(b, document.body.firstChild);
      document.getElementById('pbiX').addEventListener('click',function(){ removeBar(); setDismissed(); });
      document.getElementById('pbiGo').addEventListener('click',function(){
        if(mode==='ios'){ iosHelp(); return; }
        if(deferred){ deferred.prompt(); deferred.userChoice.then(function(c){ removeBar(); if(c && c.outcome!=='accepted') setDismissed(); }); deferred=null; }
      });
    }

    function iosHelp(){
      var m=document.createElement('div');
      m.style.cssText='position:fixed;inset:0;z-index:100060;background:rgba(10,8,15,.6);display:flex;align-items:center;justify-content:center;padding:22px';
      m.innerHTML='<div style="background:#fff;color:#1a1526;max-width:360px;border-radius:16px;padding:20px 22px;font:400 15px system-ui,-apple-system,sans-serif;line-height:1.55">'
        +'<div style="font-weight:800;font-size:1.05rem;margin-bottom:8px;color:#4b3fa7">📲 Installer sur iPhone</div>'
        +'1) Appuie sur le bouton <b>Partager</b> ⬆️ (en bas de Safari).<br>2) Choisis <b>« Sur l\'écran d\'accueil »</b>.<br>3) Appuie sur <b>Ajouter</b>.'
        +'<div style="text-align:right;margin-top:16px"><button id="pbiClose" style="background:#4b3fa7;color:#fff;border:0;border-radius:20px;padding:8px 18px;font-weight:700;cursor:pointer">OK</button></div></div>';
      m.addEventListener('click',function(e){ if(e.target===m) m.remove(); });
      document.body.appendChild(m);
      document.getElementById('pbiClose').addEventListener('click',function(){ m.remove(); });
    }

    // Chrome/Android/desktop : capte l'événement d'installation
    window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); deferred=e; showBar('prompt'); });
    // Déjà installée pendant la session
    window.addEventListener('appinstalled', function(){ removeBar(); try{ if(window.toast) window.toast('Application installée 🎉'); }catch(_){} });

    // iOS Safari : pas d'événement -> on propose la marche à suivre
    if(iOS){ if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){ showBar('ios'); }); else showBar('ios'); }
  }catch(e){}
})();

/* ===== Séries d'exercices curatées — recherche + affichage modal ===== */
(function(){
  function norm(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim(); }
  window.PB_findExos=function(title){
    try{ var E=window.PB_EXOS; if(!E) return null; if(E[title]) return title;
      var nt=norm(title); if(!nt) return null; var k;
      for(k in E){ if(norm(k)===nt) return k; }
    }catch(e){} return null;
  };
  var CSS=""
   +".exo-ov{position:fixed;inset:0;z-index:100000;background:rgba(20,18,40,.55);backdrop-filter:blur(3px);display:flex;align-items:flex-start;justify-content:center;padding:22px 12px;overflow:auto}"
   +".exo-modal{background:var(--surface,#fff);color:var(--text,#111);border:1px solid var(--border,#ddd);border-radius:16px;max-width:760px;width:100%;box-shadow:0 24px 70px rgba(0,0,0,.30)}"
   +".exo-head{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid var(--border,#eee)}"
   +".exo-tag{font-weight:700;font-size:.7rem;letter-spacing:.05em;text-transform:uppercase;color:var(--royal,#4A3EA0);background:color-mix(in srgb,var(--royal,#4A3EA0) 12%,transparent);padding:4px 10px;border-radius:20px;white-space:nowrap}"
   +".exo-chap{font-family:'Newsreader',serif;font-weight:700;font-size:1.05rem;color:var(--text,#111);flex:1;min-width:0}"
   +".exo-x{margin-left:auto;background:none;border:0;font-size:1.7rem;line-height:1;color:var(--muted,#888);cursor:pointer}"
   +".exo-note{padding:9px 18px;font-size:.82rem;color:var(--muted,#888);border-bottom:1px solid var(--border,#eee)}"
   +".exo-body{padding:14px 18px;max-height:68vh;overflow:auto;display:flex;flex-direction:column;gap:14px}"
   +".exo-item{border:1px solid var(--border,#e6e6ee);border-radius:12px;padding:13px 15px;background:var(--surface-2,rgba(140,130,210,.05))}"
   +".exo-top{display:flex;align-items:center;gap:8px;margin-bottom:7px}"
   +".exo-num{font-weight:700;color:var(--royal,#4A3EA0);font-size:.9rem}"
   +".exo-niv{font-size:.68rem;font-weight:700;text-transform:uppercase;letter-spacing:.03em;padding:2px 9px;border-radius:20px}"
   +".exo-niv.na{background:rgba(31,157,85,.15);color:#1f9d55}.exo-niv.nm{background:rgba(201,152,47,.18);color:#a9741f}.exo-niv.nd{background:color-mix(in srgb,var(--royal,#4A3EA0) 16%,transparent);color:var(--royal,#4A3EA0)}"
   +".exo-en{font-size:.96rem;line-height:1.6;color:var(--text,#111)}"
   +".exo-d{margin-top:9px;border-radius:9px;overflow:hidden;border:1px solid var(--border,#e6e6ee)}"
   +".exo-d summary{cursor:pointer;padding:8px 12px;font-weight:600;font-size:.87rem;list-style:none;user-select:none;background:color-mix(in srgb,var(--royal,#4A3EA0) 7%,var(--surface,#fff))}"
   +".exo-d summary::-webkit-details-marker{display:none}"
   +".exo-d[open] summary{border-bottom:1px solid var(--border,#e6e6ee)}"
   +".exo-c{padding:11px 13px;font-size:.92rem;line-height:1.65;color:var(--text,#111)}"
   +".exo-tab{border-collapse:collapse;margin:6px 0}.exo-tab th,.exo-tab td{border:1px solid var(--border,#ccc);padding:3px 12px;text-align:center;font-size:.9rem}"
   +".exo-foot{display:flex;justify-content:flex-end;gap:8px;padding:12px 18px;border-top:1px solid var(--border,#eee)}"
   +".exo-btn{padding:9px 16px;border-radius:10px;font-weight:600;font-size:.87rem;cursor:pointer;border:1px solid var(--border,#ccc);background:var(--surface-2,#f4f4f8);color:var(--text,#111);font-family:inherit}"
   +".exo-btn.exo-close{background:var(--royal,#4A3EA0);color:#fff;border:0}"
   +"@media print{body>*{display:none!important}#pbExoOv{display:block!important;position:static!important;background:#fff!important;padding:0!important;overflow:visible!important;height:auto!important}#pbExoOv .exo-modal{box-shadow:none!important;border:0!important;max-width:100%!important;max-height:none!important;height:auto!important}#pbExoOv .exo-x,#pbExoOv .exo-foot{display:none!important}#pbExoOv .exo-body{max-height:none!important;overflow:visible!important}#pbExoOv .exo-item,#pbExoOv .exo-d{break-inside:avoid;page-break-inside:avoid}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}";
  function ensureCss(){ if(document.getElementById('pbExoCss'))return; var s=document.createElement('style'); s.id='pbExoCss'; s.textContent=CSS; document.head.appendChild(s); }
  window.PB_openExos=function(key){
    var list=(window.PB_EXOS||{})[key]; if(!list||!list.length) return;
    ensureCss();
    var old=document.getElementById('pbExoOv'); if(old) old.remove();
    var ov=document.createElement('div'); ov.id='pbExoOv'; ov.className='exo-ov';
    var items=list.map(function(x,i){
      var niv=x.niv||''; var nc=(niv==='Défi'?'nd':(niv==='Moyen'?'nm':'na'));
      return '<div class="exo-item"><div class="exo-top"><span class="exo-num">Exercice '+(i+1)+'</span><span class="exo-niv '+nc+'">'+niv+'</span></div>'
        +'<div class="exo-en">'+(x.en||'')+'</div>'
        +(x.hint?'<details class="exo-d"><summary>💡 Indice</summary><div class="exo-c">'+x.hint+'</div></details>':'')
        +(x.sol?'<details class="exo-d"><summary>✅ Voir la correction</summary><div class="exo-c">'+x.sol+'</div></details>':'')
        +'</div>';
    }).join('');
    ov.innerHTML='<div class="exo-modal"><div class="exo-head"><span class="exo-tag">&#10022; Série d\'exercices</span><span class="exo-chap">'+key+'</span><button class="exo-x" aria-label="Fermer">&times;</button></div>'
      +'<div class="exo-note">'+list.length+' exercices &middot; de l\'application au défi &#129504; &middot; ouvre « Indice » puis « Voir la correction »</div>'
      +'<div class="exo-body">'+items+'</div>'
      +'<div class="exo-foot"><button class="exo-btn exo-print">&#128424;&#65039; Imprimer</button><button class="exo-btn exo-close">Fermer</button></div></div>';
    document.body.appendChild(ov); try{ document.body.classList.add('noscroll'); }catch(e){}
    function close(){ try{ ov.remove(); document.body.classList.remove('noscroll'); }catch(e){} }
    ov.addEventListener('click',function(e){ if(e.target===ov) close(); });
    ov.querySelector('.exo-x').addEventListener('click',close);
    ov.querySelector('.exo-close').addEventListener('click',close);
    ov.querySelector('.exo-print').addEventListener('click',function(){ try{ ov.querySelectorAll('details').forEach(function(d){d.open=true;}); setTimeout(function(){window.print();},60); }catch(e){} });
    document.addEventListener('keydown',function esc(e){ if(e.key==='Escape'){ close(); document.removeEventListener('keydown',esc);} });
    try{ if(window.PB_renderMath) window.PB_renderMath(ov.querySelector('.exo-body')); }catch(e){}
  };
})();

/* ===== Dossiers d'œuvres (Français) — recherche + affichage modal à onglets ===== */
(function(){
  function norm(s){ return String(s||'').toLowerCase().replace(/\s+/g,' ').trim(); }
  window.PB_findDossier=function(title){ try{ var O=window.PB_OEUVRES; if(!O) return null; if(O[title]) return title; var nt=norm(title); if(!nt) return null; for(var k in O){ if(norm(k)===nt) return k; } }catch(e){} return null; };
  var CSS=""
   +".doss-ov{position:fixed;inset:0;z-index:100000;background:rgba(20,16,40,.55);display:flex;align-items:flex-start;justify-content:center;padding:22px;overflow:auto}"
   +".doss-modal{background:var(--surface,#fff);color:var(--text,#111);max-width:820px;width:100%;border-radius:18px;box-shadow:0 24px 70px rgba(0,0,0,.35);overflow:hidden;margin:auto}"
   +".doss-head{background:linear-gradient(135deg,var(--royal,#4A3EA0),#7a6fd0);color:#fff;padding:18px 22px;display:flex;justify-content:space-between;align-items:flex-start;gap:12px}"
   +".doss-head .dt{font-family:Newsreader,serif;font-size:1.35rem;font-weight:600;line-height:1.15}"
   +".doss-head .da{font-size:.85rem;opacity:.9;margin-top:3px}"
   +".doss-x{background:rgba(255,255,255,.18);border:0;color:#fff;width:34px;height:34px;border-radius:10px;font-size:1.1rem;cursor:pointer;flex:0 0 auto}"
   +".doss-tabs{display:flex;gap:4px;flex-wrap:wrap;padding:12px 18px 0;border-bottom:1px solid var(--border,#eee)}"
   +".doss-tab{border:0;background:transparent;color:var(--muted,#888);font-family:inherit;font-size:.88rem;font-weight:600;padding:9px 13px;border-radius:10px 10px 0 0;cursor:pointer;border-bottom:3px solid transparent}"
   +".doss-tab.on{color:var(--royal,#4A3EA0);border-bottom-color:var(--royal,#4A3EA0);background:var(--surface-2,#f6f6fb)}"
   +".doss-body{padding:20px 22px;max-height:64vh;overflow:auto;line-height:1.65}"
   +".doss-body h4{font-family:Newsreader,serif;font-size:1.05rem;margin:0 0 4px}"
   +".doss-meta{font-size:.85rem;color:var(--muted,#888);margin-bottom:14px}"
   +".doss-ch{border:1px solid var(--border,#eee);border-radius:12px;padding:12px 14px;margin-bottom:10px}"
   +".doss-ch .cn{display:inline-block;min-width:26px;height:26px;line-height:26px;text-align:center;border-radius:8px;background:var(--royal,#4A3EA0);color:#fff;font-weight:700;font-size:.8rem;margin-right:8px}"
   +".doss-ch .ct{font-weight:700}"
   +".doss-ch p{margin:8px 0 0;font-size:.93rem}"
   +".doss-item{border-left:3px solid var(--royal,#4A3EA0);background:var(--surface-2,#f6f6fb);border-radius:8px;padding:10px 13px;margin-bottom:9px}"
   +".doss-item b{color:var(--text,#111)}"
   +".doss-cit{background:rgba(74,62,160,.06);border-radius:8px;padding:10px 13px;margin-bottom:9px}"
   +".doss-cit .q{font-family:Newsreader,serif;font-style:italic;font-size:1rem}"
   +".doss-cit .n{font-size:.86rem;color:var(--muted,#666);margin-top:4px}"
   +".doss-foot{display:flex;justify-content:flex-end;gap:8px;padding:12px 18px;border-top:1px solid var(--border,#eee)}"
   +".doss-btn{padding:9px 16px;border-radius:10px;font-weight:600;font-size:.87rem;cursor:pointer;border:1px solid var(--border,#ccc);background:var(--surface-2,#f4f4f8);color:var(--text,#111);font-family:inherit}"
   +".doss-btn.p{background:var(--royal,#4A3EA0);color:#fff;border:0}"
   +"@media print{body>*{display:none!important}#pbDossOv{display:block!important;position:static!important;background:#fff!important;padding:0!important}#pbDossOv .doss-x,#pbDossOv .doss-tabs,#pbDossOv .doss-foot{display:none!important}#pbDossOv .doss-body{max-height:none!important;overflow:visible!important}#pbDossOv .doss-tabpane{display:block!important;margin-bottom:20px}}";
  function ensureCss(){ if(document.getElementById('pbDossCss'))return; var s=document.createElement('style'); s.id='pbDossCss'; s.textContent=CSS; document.head.appendChild(s); }
  function esc(s){ var d=document.createElement('div'); d.textContent=(s==null?'':s); return d.innerHTML; }
  window.PB_openDossier=function(key){
    var D=(window.PB_OEUVRES||{})[key]; if(!D) return; ensureCss();
    var old=document.getElementById('pbDossOv'); if(old) old.remove();
    var ov=document.createElement('div'); ov.id='pbDossOv'; ov.className='doss-ov';
    var resume='<div class="doss-tabpane" data-p="resume"><div class="doss-meta">'+esc(D.genre)+' · '+esc(D.auteur)+' ('+esc(D.publication)+') · Cadre : '+esc(D.cadre)+'</div>'
      +'<div class="doss-item"><b>Narration.</b> '+D.narration+'</div>'
      +D.resume.map(function(r){ return '<div class="doss-ch"><span class="cn">'+r.ch+'</span><span class="ct">'+esc(r.titre)+'</span><p>'+r.texte+'</p></div>'; }).join('')+'</div>';
    var persos='<div class="doss-tabpane" data-p="persos" hidden>'+D.personnages.map(function(p){ return '<div class="doss-item"><b>'+esc(p.nom)+'</b> — '+esc(p.role)+'</div>'; }).join('')+'</div>';
    var themes='<div class="doss-tabpane" data-p="themes" hidden>'+D.themes.map(function(t){ return '<div class="doss-item"><b>'+esc(t.t)+'.</b> '+esc(t.d)+'</div>'; }).join('')+'</div>';
    var cits='<div class="doss-tabpane" data-p="cits" hidden>'+D.citations.map(function(c){ return '<div class="doss-cit"><div class="q">'+esc(c.c)+'</div><div class="n">'+esc(c.note)+'</div></div>'; }).join('')
      +'<div class="doss-meta" style="margin-top:12px">Contexte : '+esc(D.contexte)+'</div></div>';
    var meth='<div class="doss-tabpane" data-p="meth" hidden>'+(D.methodo||[]).map(function(m){ return '<div class="doss-item">'+esc(m)+'</div>'; }).join('')+'</div>';
    ov.innerHTML='<div class="doss-modal"><div class="doss-head"><div><div class="dt">'+esc(D.titre)+'</div><div class="da">'+esc(D.auteur)+' · Dossier de révision</div></div><button class="doss-x" aria-label="Fermer">&times;</button></div>'
      +'<div class="doss-tabs"><button class="doss-tab on" data-t="resume">Résumé</button><button class="doss-tab" data-t="persos">Personnages</button><button class="doss-tab" data-t="themes">Thèmes</button><button class="doss-tab" data-t="cits">Citations</button><button class="doss-tab" data-t="meth">Méthode</button></div>'
      +'<div class="doss-body">'+resume+persos+themes+cits+meth+'</div>'
      +'<div class="doss-foot"><button class="doss-btn" id="dossPrint">&#128424;&#65039; Imprimer</button><button class="doss-btn p" id="dossClose">Fermer</button></div></div>';
    document.body.appendChild(ov); try{ document.body.classList.add('noscroll'); }catch(e){}
    var map={resume:'resume',persos:'persos',themes:'themes',cits:'cits',meth:'meth'};
    ov.querySelectorAll('.doss-tab').forEach(function(b){ b.addEventListener('click',function(){
      ov.querySelectorAll('.doss-tab').forEach(function(x){x.classList.remove('on');}); b.classList.add('on');
      var t=b.getAttribute('data-t'); ov.querySelectorAll('.doss-tabpane').forEach(function(p){ p.hidden=(p.getAttribute('data-p')!==t); });
      ov.querySelector('.doss-body').scrollTop=0;
    }); });
    function close(){ try{ ov.remove(); document.body.classList.remove('noscroll'); }catch(e){} }
    ov.addEventListener('click',function(e){ if(e.target===ov) close(); });
    ov.querySelector('.doss-x').addEventListener('click',close);
    ov.querySelector('#dossClose').addEventListener('click',close);
    ov.querySelector('#dossPrint').addEventListener('click',function(){ try{ ov.querySelectorAll('.doss-tabpane').forEach(function(p){p.hidden=false;}); setTimeout(function(){window.print();},60); }catch(e){} });
    document.addEventListener('keydown',function esc2(e){ if(e.key==='Escape'){ close(); document.removeEventListener('keydown',esc2);} });
  };
})();
