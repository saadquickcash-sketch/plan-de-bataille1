/* =========================================================================
   Brio — interface du tuteur IA (v218), chargée à la demande par app.js
   • sélecteur de mode : ✦ Assistant · 🧠 Raisonnement · 🎬 Vidéo IA
   • documents : PDF (texte ; pages scannées → photos pour l'IA), Word (.docx), texte/Markdown/CSV/code
     → résumé structuré, quiz interactif, vidéo explicative, fiche de révision
   • recherche + renommage dans l'historique des conversations
   • mise en page « lecture » : colonne centrée (820 px), barre de saisie flottante, tableaux et code défilables
   API : window.PB_chatMode() · window.PB_takePendingDoc() · BrioChat.takeDoc(file)
========================================================================= */
(function () {
  'use strict';
  if (window.BrioChat) return;
  var PDFJS = window.PB_PDFJS_URL || 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  var MAXC = 22000;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toast(t) { var el = document.getElementById('toast'); if (!el) return; el.textContent = t; el.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove('on'); }, 2600); }
  function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }

  /* ---------------- styles ---------------- */
  var css = document.createElement('style'); css.id = 'brioChatCss'; css.textContent = [
    /* lecture centrée en plein écran */
    '.chatfull .cf-msgs{scroll-behavior:smooth}.chatfull .cf-msgs>*{max-width:820px;margin-left:auto;margin-right:auto}',
    '.chatfull .cf-msgs .cp-msg.user{max-width:min(620px,86%);margin-left:auto;margin-right:max(0px,calc((100% - 820px)/2))}',
    '.chatfull .cf-msgs .cp-msg.ai{background:transparent;border:0;box-shadow:none;padding-left:2px;padding-right:2px;line-height:1.65;font-size:1.02rem}',
    '.chatfull .cf-inwrap{max-width:860px;margin:0 auto;width:100%;padding:0 12px 10px;box-sizing:border-box}',
    '.chatfull .cf-in{border-radius:26px;box-shadow:0 10px 30px rgba(30,20,80,.13),0 1px 0 rgba(255,255,255,.4) inset;border:1px solid var(--border)}',
    '.cp-msg.ai table{display:block;max-width:100%;overflow-x:auto;border-collapse:collapse}.cp-msg.ai pre{max-width:100%;overflow-x:auto}',
    '.cp-msg.ai img{max-width:100%;height:auto}.cf-msgs,.cp-msgs{overflow-x:hidden}',
    '.pb-live{min-height:1.6em}.pb-live .cb-cur{display:inline-block;animation:pbblink 1s steps(2) infinite;color:var(--royal,#6c5ce7)}@keyframes pbblink{50%{opacity:0}}',
    '#chatSend.is-stop,#cfSend.is-stop{background:#1d1640!important;color:#fff!important;font-size:.95rem}',
    /* sélecteur de mode */
    '.pbm-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:0 0 8px}.chatfull .pbm-row{justify-content:center}',
    '.pbm{display:inline-flex;align-items:center;gap:5px;min-height:36px;padding:6px 12px;border-radius:999px;border:1px solid var(--border);background:var(--card,#fff);color:var(--text);font:inherit;font-size:.84rem;font-weight:700;cursor:pointer;transition:background .15s,border-color .15s}',
    '.pbm.on{background:color-mix(in srgb,var(--royal,#6c5ce7) 14%,var(--card,#fff));border-color:var(--royal,#6c5ce7);color:var(--royal,#4b3fa7)}',
    '.pbm-doc{margin-left:auto}.chatfull .pbm-doc{margin-left:0}',
    /* document joint */
    '.pbd-card{display:flex;align-items:center;gap:10px;padding:8px 10px;border:1px solid var(--border);border-radius:14px;background:var(--card,#fff);margin:0 0 8px;font-size:.86rem;max-width:100%;box-sizing:border-box}',
    '.pbd-card b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:52vw}.pbd-card small{color:var(--muted)}.pbd-ic{font-size:1.5rem}',
    '.pbd-x{margin-left:auto;border:0;background:none;font-size:1.25rem;cursor:pointer;color:var(--muted);min-width:44px;min-height:44px}',
    '.pbd-acts{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}',
    /* historique : recherche */
    '.cf-search{width:calc(100% - 4px);box-sizing:border-box;margin:0 0 8px;padding:9px 12px;border:1px solid var(--border);border-radius:12px;background:var(--card,#fff);color:inherit;font:inherit;font-size:.88rem}',
    '.cf-it-r{border:0;background:none;color:var(--muted);cursor:pointer;opacity:.7;font-size:.95rem;padding:0 4px;min-width:40px;min-height:40px}.cf-it-r:hover{opacity:1}',

    /* ===== v232 · composer flottant façon Gemini, icônes SVG, menu « + », historique épuré ===== */
    '.pbi{width:20px;height:20px;flex:0 0 auto;display:block}',
    '.chatfull .cf-inwrap{border-top:0;padding-top:6px;background:linear-gradient(to top,var(--bg) 70%,transparent)}',
    '.cf-in.pbx,.cp-in.pbx{display:flex;flex-wrap:nowrap;align-items:flex-end;gap:4px;padding:6px 6px 6px 6px;border:1px solid color-mix(in srgb,var(--border) 85%,transparent);border-radius:26px;background:var(--raised,var(--card,#fff));box-shadow:0 1px 2px rgba(20,16,50,.05),0 6px 20px rgba(20,16,50,.06);transition:box-shadow .18s,border-color .18s}',
    '.chatfull .cf-in.pbx{max-width:820px}',
    '.cf-in.pbx:focus-within,.cp-in.pbx:focus-within{border-color:color-mix(in srgb,var(--royal,#4b3fa7) 45%,var(--border));box-shadow:0 0 0 3px color-mix(in srgb,var(--royal,#4b3fa7) 12%,transparent),0 10px 28px rgba(20,16,50,.10)}',
    '.cf-in.pbx>.io-btn:not(.mic-btn),.cp-in.pbx>.io-btn:not(.mic-btn){display:none!important}',
    '.cf-in.pbx textarea,.cp-in.pbx textarea{order:1;flex:1 1 auto;min-width:0;border:0!important;box-shadow:none!important;background:none!important;outline:none;resize:none;padding:9px 6px;min-height:40px;line-height:1.45;font-size:1rem;color:var(--text)}',
    '.pbx-ib{order:0;flex:0 0 auto;width:40px;height:40px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:50%;background:transparent;color:var(--muted);cursor:pointer;padding:0;transition:background .15s,color .15s,transform .1s;position:relative}',
    '.pbx-ib:hover{background:color-mix(in srgb,var(--royal,#4b3fa7) 9%,transparent);color:var(--text)}.pbx-ib:active{transform:scale(.93)}',
    '.pbx-ib:focus-visible,.pbx-menu button:focus-visible,.cf-it-more:focus-visible,.pbm:focus-visible{outline:2px solid var(--royal,#4b3fa7);outline-offset:2px}',
    '.pbx-plus[aria-expanded="true"]{background:color-mix(in srgb,var(--royal,#4b3fa7) 12%,transparent);color:var(--royal,#4b3fa7)}.pbx-plus[aria-expanded="true"] .pbi{transform:rotate(45deg)}.pbx-plus .pbi{transition:transform .18s}',
    '.pbx-plus.has-on::after{content:"";position:absolute;top:8px;right:8px;width:7px;height:7px;border-radius:50%;background:var(--accent,#e0a92e);box-shadow:0 0 0 2px var(--raised,#fff)}',
    '.pbx-vset{order:0}',
    '.cf-in.pbx .mic-btn,.cp-in.pbx .mic-btn{order:2;flex:0 0 auto;width:40px!important;height:40px!important;border:0!important;border-radius:50%!important;background:transparent!important;color:var(--muted)!important;display:inline-flex;align-items:center;justify-content:center;padding:0}',
    '.cf-in.pbx .mic-btn:hover,.cp-in.pbx .mic-btn:hover{background:color-mix(in srgb,var(--royal,#4b3fa7) 9%,transparent)!important;color:var(--text)!important}',
    '.cf-in.pbx .mic-btn.rec,.cp-in.pbx .mic-btn.rec{background:#c0281f!important;color:#fff!important}',
    '.cf-in.pbx .cf-send,.cp-in.pbx .send{order:3;flex:0 0 auto;width:40px!important;height:40px!important;min-width:40px;border-radius:50%!important;border:0;display:inline-flex;align-items:center;justify-content:center;padding:0!important;margin:0!important;background:var(--royal,#4b3fa7)!important;color:#fff!important;transition:background .18s,color .18s,opacity .18s,transform .1s;box-shadow:none}',
    '.cf-in.pbx .cf-send .pbi,.cp-in.pbx .send .pbi{width:19px;height:19px;stroke-width:2.1}',
    '.cf-in.pbx.pbx-empty .cf-send:not(.is-stop),.cp-in.pbx.pbx-empty .send:not(.is-stop){background:color-mix(in srgb,var(--muted,#888) 18%,transparent)!important;color:color-mix(in srgb,var(--muted,#888) 85%,transparent)!important;cursor:default}',
    '.cf-in.pbx .is-stop,.cp-in.pbx .is-stop{background:var(--text,#1d1640)!important;color:var(--bg,#fff)!important}',
    /* menu « + » */
    '.pbx-menu{position:absolute;z-index:40;min-width:250px;max-width:calc(100vw - 24px);padding:6px;border-radius:16px;background:var(--raised,var(--card,#fff));border:1px solid var(--border);box-shadow:0 18px 48px rgba(20,16,50,.18),0 2px 6px rgba(20,16,50,.08);animation:pbxIn .14s ease-out;transform-origin:bottom left}',
    '@keyframes pbxIn{from{opacity:0;transform:translateY(6px) scale(.98)}to{opacity:1;transform:none}}',
    '.pbx-menu button{display:flex;align-items:center;gap:12px;width:100%;min-height:42px;padding:8px 12px;border:0;border-radius:10px;background:none;color:var(--text);font:inherit;font-size:.9rem;font-weight:500;text-align:left;cursor:pointer}',
    '.pbx-menu button:hover{background:color-mix(in srgb,var(--royal,#4b3fa7) 8%,transparent)}.pbx-menu button .pbi{color:var(--muted)}',
    '.pbx-menu button small{display:block;color:var(--muted);font-size:.74rem;font-weight:400;margin-top:1px}.pbx-menu .pbx-tx{flex:1;min-width:0}',
    '.pbx-menu .pbx-ck{width:18px;height:18px;color:var(--royal,#4b3fa7);opacity:0}.pbx-menu button[aria-checked="true"] .pbx-ck{opacity:1}.pbx-menu button[aria-checked="true"]>.pbi:first-child{color:var(--royal,#4b3fa7)}',
    '.pbx-menu hr{border:0;border-top:1px solid var(--border);margin:5px 6px}',
    '.cf-inwrap,.cp-in{position:relative}',
    /* sélecteur de modes */
    '.pbm{gap:6px;min-height:34px;padding:6px 13px;font-weight:600;font-size:.82rem;color:var(--muted);background:transparent;border-color:color-mix(in srgb,var(--border) 90%,transparent);transition:background .15s,color .15s,border-color .15s}',
    '.pbm .pbi{width:16px;height:16px}.pbm:hover{color:var(--text);background:color-mix(in srgb,var(--royal,#4b3fa7) 6%,transparent)}',
    '.pbm.on{color:var(--royal,#4b3fa7);background:color-mix(in srgb,var(--royal,#4b3fa7) 11%,var(--raised,#fff));border-color:color-mix(in srgb,var(--royal,#4b3fa7) 38%,transparent)}',
    '.chatfull .pbm-row{gap:8px;margin:0 auto 8px;max-width:820px}.pbm-doc{margin-left:0!important}',
    '.chatpanel .pbm-row{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding-bottom:2px}.chatpanel .pbm-row::-webkit-scrollbar{display:none}.chatpanel .pbm{flex:0 0 auto}',
    '.cp-in.pbx textarea{min-height:40px!important;height:40px}',
    '@media(max-width:640px){.chatfull.side-open::after{content:"";position:absolute;inset:0;z-index:5;background:rgba(12,9,32,.32);animation:pbxFade .2s ease-out}}@keyframes pbxFade{from{opacity:0}to{opacity:1}}',
    /* accueil */
    '.cf-hello-h{display:flex;align-items:center;justify-content:center;gap:10px}.cf-hello-spark .pbi{width:30px;height:30px;color:var(--accent,#e0a92e);fill:currentColor;stroke:none}',
    '.cf-sugg button{display:inline-flex;align-items:center;gap:8px}.cf-sugg button .pbi{width:18px;height:18px;color:var(--royal,#4b3fa7)}',
    /* en-tête */
    '.cf-top .cp-ic:not(.cf-menu),.cp-head .cp-ic{display:inline-flex}.cf-top .cp-ic,.cp-head .cp-ic{align-items:center;justify-content:center;width:38px;height:38px;border-radius:50%;padding:0}.cf-top .cp-ic .pbi,.cp-head .cp-ic .pbi{width:19px;height:19px}',
    /* historique */
    '.chatfull .cf-side{padding:14px 10px;gap:0}',
    '.chatfull .cf-brand{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:2px 8px 14px}',
    '.chatfull .cf-new{display:flex;align-items:center;gap:10px;justify-content:flex-start;padding:10px 14px;border-radius:999px;border:1px solid color-mix(in srgb,var(--border) 80%,transparent);background:var(--surface);font-weight:600;transition:background .15s,border-color .15s;margin-bottom:10px}',
    '.chatfull .cf-new:hover{background:color-mix(in srgb,var(--royal,#4b3fa7) 7%,var(--surface));border-color:color-mix(in srgb,var(--royal,#4b3fa7) 30%,transparent)}.chatfull .cf-new .pbi{width:18px;height:18px;color:var(--royal,#4b3fa7)}',
    '.chatfull .cf-search{margin:0 0 10px;width:100%;padding:9px 12px 9px 36px;border-radius:999px;border:1px solid transparent;background:color-mix(in srgb,var(--muted,#888) 9%,transparent) url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%23807b93%27 stroke-width=%271.9%27 stroke-linecap=%27round%27%3E%3Ccircle cx=%2711%27 cy=%2711%27 r=%276.5%27/%3E%3Cpath d=%27m20 20-4.2-4.2%27/%3E%3C/svg%3E") no-repeat 12px 50%/16px 16px;transition:border-color .15s,background-color .15s}',
    '.chatfull .cf-search:focus{outline:none;border-color:color-mix(in srgb,var(--royal,#4b3fa7) 35%,transparent);background-color:var(--surface)}',
    '.chatfull .cf-list{gap:1px;padding-right:2px}',
    '.chatfull .cf-item{position:relative;gap:4px;padding:0 4px 0 12px;min-height:40px;border-radius:999px;color:var(--text);opacity:.82;transition:background .15s,opacity .15s}',
    '.chatfull .cf-item:hover{background:color-mix(in srgb,var(--muted,#888) 9%,transparent);opacity:1}',
    '.chatfull .cf-item.on{background:color-mix(in srgb,var(--royal,#4b3fa7) 11%,transparent);opacity:1;font-weight:600}',
    '.chatfull .cf-item:focus-visible{outline:2px solid var(--royal,#4b3fa7);outline-offset:-2px}',
    '.chatfull .cf-it-t{flex:1 1 auto;min-width:0;font-size:.86rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;unicode-bidi:plaintext;text-align:start}',
    '.chatfull .cf-it-x,.chatfull .cf-it-r{display:none!important}',
    '.cf-it-more{flex:0 0 auto;width:32px;height:32px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:50%;background:none;color:var(--muted);cursor:pointer;padding:0;opacity:0;transition:opacity .15s,background .15s}',
    '.cf-it-more .pbi{width:18px;height:18px}.cf-item:hover .cf-it-more,.cf-item.on .cf-it-more,.cf-it-more:focus-visible,.cf-it-more[aria-expanded="true"]{opacity:1}.cf-it-more:hover{background:color-mix(in srgb,var(--muted,#888) 16%,transparent);color:var(--text)}',
    '@media(hover:none){.cf-it-more{opacity:.7}}',
    '.cf-it-edit{flex:1;min-width:0;font:inherit;font-size:.86rem;padding:5px 8px;border:1px solid var(--royal,#4b3fa7);border-radius:8px;background:var(--surface);color:var(--text)}',
    '.cf-menu-pop{position:absolute;z-index:30;min-width:170px;padding:5px;border-radius:14px;background:var(--raised,var(--card,#fff));border:1px solid var(--border);box-shadow:0 14px 36px rgba(20,16,50,.18);animation:pbxIn .12s ease-out}',
    '.cf-menu-pop button{display:flex;align-items:center;gap:10px;width:100%;min-height:38px;padding:7px 10px;border:0;border-radius:9px;background:none;color:var(--text);font:inherit;font-size:.86rem;cursor:pointer;text-align:left}.cf-menu-pop button:hover{background:color-mix(in srgb,var(--muted,#888) 10%,transparent)}.cf-menu-pop .pbi{width:17px;height:17px;color:var(--muted)}.cf-menu-pop .danger{color:#c0281f}.cf-menu-pop .danger .pbi{color:#c0281f}',
    '@media(min-width:641px){.chatfull .cf-side{position:relative}}.chatfull .cf-side-foot{border-top:1px solid color-mix(in srgb,var(--border) 70%,transparent);margin-top:10px;padding:12px 8px 2px;font-size:.78rem}',
    '@media(max-width:640px){.cf-in.pbx,.cp-in.pbx{flex-wrap:wrap;row-gap:2px;padding:4px 6px 6px}.cf-in.pbx textarea,.cp-in.pbx textarea{order:-1;flex:1 1 100%;padding:10px 8px 4px;font-size:16px!important;min-height:42px}.cf-in.pbx .mic-btn,.cp-in.pbx .mic-btn{margin-left:auto}.pbx-menu{min-width:0;width:calc(100% - 16px);left:8px!important}.chatfull .cf-inwrap{padding:4px 8px calc(8px + env(safe-area-inset-bottom))}.pbm{min-height:32px;padding:5px 11px}}',
    '@media(max-width:560px){.pbm{padding:6px 10px;font-size:.8rem;flex:none}.pbm-row,.chatfull .pbm-row{gap:5px;flex-wrap:nowrap;overflow-x:auto;justify-content:flex-start;scrollbar-width:none;-webkit-overflow-scrolling:touch}.pbm-row::-webkit-scrollbar{display:none}.pbm-doc{margin-left:0}.pbd-card b{max-width:46vw}}'
    ,'.pbm-gen{font-weight:800;border-color:color-mix(in srgb,var(--royal,#4a3ea0) 45%,var(--border))}.pbm-gen .pbm-car{font-size:.7em;opacity:.7;margin-left:2px}.pbm-gen[data-gen="brio2"]{background:color-mix(in srgb,var(--royal,#4a3ea0) 10%,transparent)}'
    ,'.pbm-top{margin-left:6px;padding:4px 10px;font-size:.82rem;border:1px solid var(--border);border-radius:999px;background:transparent;color:inherit;display:inline-flex;align-items:center;gap:6px;cursor:pointer;font-weight:700}.pbm-top .pbi{width:15px;height:15px}.pbm-top:focus-visible{outline:2px solid var(--royal,#4a3ea0);outline-offset:2px}'
    ,'.pbx-gen{width:min(320px,calc(100vw - 16px));padding:6px;border-radius:14px;box-shadow:0 12px 32px rgba(20,16,40,.22);background:var(--surface,#fff);border:1px solid color-mix(in srgb,var(--border) 70%,transparent)}.pbx-gen .pbx-row{display:grid;grid-template-columns:26px 1fr 18px;align-items:center;gap:8px;width:100%;text-align:left;padding:9px 10px;border-radius:10px;border:0;background:transparent;color:inherit;cursor:pointer;min-height:44px}.pbx-gen .pbx-row:hover,.pbx-gen .pbx-row:focus-visible{background:color-mix(in srgb,var(--royal,#4a3ea0) 9%,transparent);outline:none}.pbx-gen .pbx-tx b{font-weight:700}.pbx-gen .pbx-tx small{display:block;font-size:.78rem;opacity:.72;margin-top:1px}.pbx-gen .pbx-ck{color:var(--royal,#4a3ea0);font-weight:800}.pbx-gen .pbx-new{font-style:normal;font-size:.64rem;font-weight:800;color:#fff;background:var(--royal,#4a3ea0);border-radius:999px;padding:1px 6px;margin-left:6px;vertical-align:1px}.pbx-gen .pbx-about{display:block;width:100%;text-align:left;border:0;background:transparent;color:var(--royal,#4a3ea0);font-size:.8rem;padding:8px 10px 6px;margin-top:2px;border-top:1px solid color-mix(in srgb,var(--border) 60%,transparent);cursor:pointer}'
    ,'.pbx-sheet{left:0!important;right:0;bottom:0;top:auto!important;width:100%!important;border-radius:16px 16px 0 0!important;padding:10px 10px calc(10px + env(safe-area-inset-bottom))!important}'
    ,'.pbx-about-dlg{position:fixed;inset:0;z-index:10050;background:rgba(15,12,30,.45);display:flex;align-items:center;justify-content:center;padding:16px}.pbx-about-box{background:var(--surface,#fff);color:inherit;border-radius:16px;max-width:460px;width:100%;max-height:80vh;overflow:auto;padding:16px 18px}.pbx-about-h{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}.pbx-about-box h4{margin:12px 0 2px;font-size:.95rem}.pbx-about-box p{margin:2px 0;font-size:.86rem;opacity:.85}.pbx-about-box ul{margin:4px 0 0;padding-left:18px;font-size:.84rem}.pbx-perm{font-size:.76rem!important;opacity:.7!important}.pbx-x{border:0;background:transparent;font-size:1.4rem;line-height:1;cursor:pointer;color:inherit;width:36px;height:36px}'
  ].join(''); document.head.appendChild(css);

  /* ---------------- mode ---------------- */
  var MODES = [['auto', 'Assistant', 'Réponses directes et claires', 'spark'], ['raison', 'Raisonnement', 'Démarche complète, étape par étape, calculs vérifiés', 'steps'], ['video', 'Vidéo IA', 'Ta demande devient une vidéo de cours narrée', 'video']];
  function ic(n) { return window.PB_icon ? window.PB_icon(n) : ''; }
  var mode = ls('brio_chat_mode', 'auto'); if (mode === 'video') mode = 'auto';         /* la vidéo ne reste pas collée d'une visite à l'autre */
  window.PB_chatMode = function () { return mode; };
  function setMode(m) { mode = m; try { localStorage.setItem('brio_chat_mode', m); } catch (e) {} document.querySelectorAll('.pbm[data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === m); b.setAttribute('aria-pressed', b.dataset.m === m ? 'true' : 'false'); });
    var ph = m === 'video' ? 'Décris la vidéo à générer (FR ou AR)…' : m === 'raison' ? 'Pose un problème à résoudre étape par étape…' : pending ? 'Importe ou pose une question sur ton document…' : 'Demande à Brio…';
    try { paintChips(); } catch (e) {}
    document.querySelectorAll('.pbx-vset').forEach(function (b) { b.hidden = m !== 'video' || !document.querySelector('.bv-hb'); });
    ['chatInput', 'cfInput'].forEach(function (id) { var t = document.getElementById(id); if (t) t.placeholder = ph; }); }
  function modeRow() {
    var r = document.createElement('div'); r.className = 'pbm-row'; r.setAttribute('role', 'group'); r.setAttribute('aria-label', 'Mode de Brio');
    MODES.forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.className = 'pbm'; b.dataset.m = x[0]; b.innerHTML = ic(x[3]) + '<span>' + x[1] + '</span>'; b.title = x[2]; b.addEventListener('click', function () { setMode(x[0]); toast(x[1] + ' — ' + x[2]); }); r.appendChild(b); });
    var d = document.createElement('button'); d.type = 'button'; d.className = 'pbm pbm-doc'; d.innerHTML = ic('file') + '<span>PDF / Doc</span>'; d.title = 'Joindre un PDF, un document Word ou un texte';
    d.addEventListener('click', function () { pickDoc(); }); r.appendChild(d); return r; }
  /* ---------------- v245 : sélecteur de GÉNÉRATION (Brio Classic · Brio 2.0), propre à chaque conversation ---------------- */
  function curModel() { try { return window.PB_chatModel ? window.PB_chatModel.get() : 'classic'; } catch (e) { return 'classic'; } }
  function modelPill() { var M = window.BrioModels; if (!M) return null; var b = document.createElement('button'); b.type = 'button'; b.className = 'pbm pbm-gen'; b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false');
    b.title = 'Génération de Brio pour cette conversation'; b.addEventListener('click', function (e) { e.stopPropagation(); genMenu(b); }); paintPill(b); return b; }
  function paintPill(b) { var M = window.BrioModels, m = M && M.get(curModel()); if (!m) return; var html = ic('spark') + '<span>' + esc(m.label) + '</span><span class="pbm-car" aria-hidden="true">▾</span>'; if (b.__h !== html) { b.__h = html; b.innerHTML = html; } b.dataset.gen = m.id; }
  /* v248 — sélecteur COMPACT : nom, une ligne, coche ; détails dans « À propos des modèles » ; feuille du bas sur téléphone */
  function genMenu(btn) { var M = window.BrioModels; if (!M) return; if (document.querySelector('.pbx-menu')) { var same = document.querySelector('.pbx-menu').__btn === btn; closeMenu(); if (same) return; }
    var cur = curModel(), m = document.createElement('div'), sheet = innerWidth < 520; m.className = 'pbx-menu pbx-gen' + (sheet ? ' pbx-sheet' : ''); m.setAttribute('role', 'menu'); m.setAttribute('aria-label', 'Génération de Brio'); m.__btn = btn;
    var seen = false; try { seen = localStorage.getItem('brio_seen_b2') === '1'; } catch (e) {}
    M.list().forEach(function (x) { var it = document.createElement('button'); it.type = 'button'; it.setAttribute('role', 'menuitemradio'); it.setAttribute('aria-checked', x.id === cur ? 'true' : 'false'); it.className = 'pbx-row';
      it.innerHTML = '<span class="pbx-ic" aria-hidden="true">' + ic(x.icon || 'spark') + '</span><span class="pbx-tx"><b>' + esc(x.label) + '</b>' + (x.badge && !seen ? '<em class="pbx-new">' + esc(x.badge) + '</em>' : '') + '<small>' + esc(x.tagline || '') + '</small></span><span class="pbx-ck" aria-hidden="true">' + (x.id === cur ? '✓' : '') + '</span>';
      it.addEventListener('click', function (e) { e.stopPropagation(); closeMenu(); if (x.id === 'brio2') { try { localStorage.setItem('brio_seen_b2', '1'); } catch (er) {} } if (window.PB_chatModel && window.PB_chatModel.set(x.id)) { document.querySelectorAll('.pbm-gen').forEach(paintPill); toast(x.label + ' — pour cette conversation'); } btn.focus(); }); m.appendChild(it); });
    var ab = document.createElement('button'); ab.type = 'button'; ab.setAttribute('role', 'menuitem'); ab.className = 'pbx-about'; ab.textContent = 'À propos des modèles';
    ab.addEventListener('click', function (e) { e.stopPropagation(); closeMenu(); aboutModels(btn); }); m.appendChild(ab);
    m.style.position = 'fixed'; m.style.zIndex = '10040'; document.body.appendChild(m);
    if (!sheet) { var br = btn.getBoundingClientRect(), mh = m.offsetHeight, mw = m.offsetWidth; m.style.left = Math.max(8, Math.min(innerWidth - mw - 8, br.left)) + 'px'; m.style.top = (br.bottom + 6 + mh < innerHeight - 8 ? br.bottom + 6 : Math.max(8, br.top - mh - 6)) + 'px'; }
    btn.setAttribute('aria-expanded', 'true'); setTimeout(function () { document.addEventListener('pointerdown', menuOut, true); document.addEventListener('keydown', menuKey, true); }, 0);
    var f = m.querySelector('[aria-checked="true"]') || m.querySelector('button'); if (f) f.focus({ preventScroll: true }); }
  function aboutModels(btn) { var M = window.BrioModels; if (!M) return; var old = document.querySelector('.pbx-about-dlg'); if (old) old.remove();
    var d = document.createElement('div'); d.className = 'pbx-about-dlg'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'À propos des modèles');
    d.innerHTML = '<div class="pbx-about-box"><div class="pbx-about-h"><b>Les générations de Brio</b><button type="button" class="pbx-x" aria-label="Fermer">×</button></div>' + M.list().map(function (x) { return '<section><h4>' + esc(x.label) + '</h4><p>' + esc(x.desc || '') + '</p><ul>' + x.caps.map(function (k) { return '<li>' + esc(M.caps[k] || k) + '</li>'; }).join('') + '</ul>' + (x.perms ? '<p class="pbx-perm">' + esc('Quota : ' + x.perms) + '</p>' : '') + '</section>'; }).join('') + '</div>';
    var close = function () { d.remove(); document.removeEventListener('keydown', key, true); if (btn) btn.focus(); }, key = function (e) { if (e.key === 'Escape') { e.preventDefault(); close(); } };
    d.addEventListener('click', function (e) { if (e.target === d || e.target.classList.contains('pbx-x')) close(); }); document.addEventListener('keydown', key, true); document.body.appendChild(d); d.querySelector('.pbx-x').focus(); }
  function mountPills() { [['.cp-head h3', 'after'], ['.cf-top .cf-title', 'after']].forEach(function (p) { var h = document.querySelector(p[0]); if (!h || h.parentNode.querySelector('.pbm-gen')) return; var b = modelPill(); if (b) { b.classList.add('pbm-top'); h.insertAdjacentElement('afterend', b); } }); }
  window.addEventListener('pb-model-change', function () { document.querySelectorAll('.pbm-gen').forEach(paintPill); });
  setInterval(function () { if (!document.hidden) document.querySelectorAll('.pbm-gen').forEach(paintPill); }, 700);   /* changement de conversation */
  function mount() {
    try { mountPills(); } catch (e) {}
    [['cpImgPrev', '.cp-in'], ['cfImgPrev', '.cf-in']].forEach(function (p) { var prev = document.getElementById(p[0]); if (!prev || prev.parentNode.querySelector('.pbm-row')) return; prev.parentNode.insertBefore(modeRow(), prev); });
    setMode(mode); searchBox(); composer(); chrome(); shell();
  }
  /* ---------------- composer : « + » (menu), micro, envoyer ---------------- */
  function composer() {
    [['cfInput', '.cf-in'], ['chatInput', '.cp-in']].forEach(function (p) {
      var ta = document.getElementById(p[0]), bar = ta && ta.closest(p[1]); if (!bar || bar.classList.contains('pbx')) return; bar.classList.add('pbx');
      var plus = document.createElement('button'); plus.type = 'button'; plus.className = 'pbx-ib pbx-plus'; plus.setAttribute('aria-label', 'Ajouter : photo, document, image IA, outils'); plus.setAttribute('aria-haspopup', 'menu'); plus.setAttribute('aria-expanded', 'false'); plus.title = 'Ajouter';
      plus.innerHTML = ic('plus'); bar.insertBefore(plus, bar.firstChild);
      var vs = document.createElement('button'); vs.type = 'button'; vs.className = 'pbx-ib pbx-vset'; vs.hidden = true; vs.title = 'Voix de la vidéo'; vs.setAttribute('aria-label', 'Réglages de la voix'); vs.innerHTML = ic('voice');
      vs.addEventListener('click', function () { var h = document.querySelector('.bv-hb'); if (h) h.click(); }); bar.insertBefore(vs, plus.nextSibling);
      plus.addEventListener('click', function (e) { e.stopPropagation(); openMenu(bar, plus); });
      if (ta.rows > 1) ta.rows = 1;
      var mic = bar.querySelector('.mic-btn'); if (mic) { mic.innerHTML = ic('mic'); mic.setAttribute('aria-label', 'Dicter à la voix'); }
      var send = bar.querySelector('.cf-send,.send'); if (send && !send.classList.contains('is-stop')) send.innerHTML = ic('send');
      ta.placeholder = ta.placeholder.replace(/\s*[🎤📎🎨]\uFE0F?/gu, '');
      function sync() { var prev = document.getElementById(p[1] === '.cf-in' ? 'cfImgPrev' : 'cpImgPrev'), has = !!(ta.value.trim() || (prev && prev.children.length) || pending);
        bar.classList.toggle('pbx-empty', !has); var on = bar.querySelector('.bg-btn.on,.web-btn.on'); plus.classList.toggle('has-on', !!on); }
      ta.addEventListener('input', sync); ta.addEventListener('focus', sync); setInterval(function () { if (!document.hidden && bar.offsetParent) sync(); }, 450); sync();
    });
  }
  function closeMenu() { var m = document.querySelector('.pbx-menu'); if (!m) return; var b = m.__btn; m.remove(); if (b) b.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', menuOut, true); document.removeEventListener('keydown', menuKey, true); }
  function menuOut(e) { var m = document.querySelector('.pbx-menu'); if (m && !m.contains(e.target) && !(m.__btn && m.__btn.contains(e.target))) closeMenu(); }
  function menuKey(e) { var m = document.querySelector('.pbx-menu'); if (!m) return; var it = Array.prototype.slice.call(m.querySelectorAll('button')), i = it.indexOf(document.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); var b = m.__btn; closeMenu(); if (b) b.focus(); } else if (e.key === 'ArrowDown') { e.preventDefault(); (it[(i + 1) % it.length] || it[0]).focus(); } else if (e.key === 'ArrowUp') { e.preventDefault(); (it[(i - 1 + it.length) % it.length] || it[0]).focus(); } else if (e.key === 'Home') { e.preventDefault(); it[0].focus(); } else if (e.key === 'End') { e.preventDefault(); it[it.length - 1].focus(); } else if (e.key === 'Tab') { closeMenu(); } }
  function openMenu(bar, btn) {
    if (document.querySelector('.pbx-menu')) { var same = document.querySelector('.pbx-menu').__btn === btn; closeMenu(); if (same) return; }
    var q = function (c) { return bar.querySelector(c); }, items = [];
    if (q('.attach-btn')) items.push(['image', 'Importer une photo', 'Exercice, copie, schéma', function () { q('.attach-btn').click(); }]);
    items.push(['file', 'Importer un PDF / document', 'PDF, Word, texte', function () { pickDoc(); }]);
    if (q('.gen-btn')) items.push(['wand', 'Image IA', 'Décris l’image, puis choisis cette option', function () { q('.gen-btn').click(); }]);
    items.push(['video', 'Options vidéo', 'Passer en mode Vidéo IA', function () { setMode('video'); var t = bar.querySelector('textarea'); if (t) t.focus(); }]);
    items.push('-');
    if (q('.bg-btn')) items.push(['compass', 'Guide-moi', 'Indices pas à pas, sans la solution', function () { q('.bg-btn').click(); }, q('.bg-btn').classList.contains('on')]);
    if (q('.web-btn')) items.push(['globe', 'Recherche web', 'Brio consulte le web', function () { q('.web-btn').click(); }, q('.web-btn').classList.contains('on')]);
    if (q('.voice-mode-btn')) items.push(['headphones', 'Conversation vocale', 'Parle avec Brio, mains libres', function () { q('.voice-mode-btn').click(); }]);
    var m = document.createElement('div'); m.className = 'pbx-menu'; m.setAttribute('role', 'menu'); m.__btn = btn;
    items.forEach(function (x) { if (x === '-') { m.appendChild(document.createElement('hr')); return; }
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', x.length > 4 ? 'menuitemcheckbox' : 'menuitem'); if (x.length > 4) b.setAttribute('aria-checked', x[4] ? 'true' : 'false');
      b.innerHTML = ic(x[0]) + '<span class="pbx-tx">' + esc(x[1]) + '<small>' + esc(x[2]) + '</small></span>' + (x.length > 4 ? ic('check').replace('class="pbi"', 'class="pbi pbx-ck"') : '');
      b.addEventListener('click', function (e) { e.stopPropagation(); closeMenu(); try { x[3](); } catch (e2) {} }); m.appendChild(b); });
    var host = bar.closest('.cf-inwrap') || bar; host.appendChild(m);
    var hr = host.getBoundingClientRect(), br = btn.getBoundingClientRect(), mh = m.offsetHeight;
    m.style.left = Math.max(8, br.left - hr.left) + 'px'; m.style.top = Math.max(-hr.top + 8, br.top - hr.top - mh - 8) + 'px';
    btn.setAttribute('aria-expanded', 'true'); setTimeout(function () { document.addEventListener('pointerdown', menuOut, true); document.addEventListener('keydown', menuKey, true); }, 0);
    var f = m.querySelector('button'); if (f) f.focus({ preventScroll: true });
  }
  /* ---------------- en-têtes : icônes SVG ---------------- */
  function chrome() {
    [['cfMenu', 'menu', 'Conversations'], ['cfReduce', 'reduce', 'Réduire'], ['cfClose', 'close', 'Fermer'], ['chatExpand', 'expand', 'Plein écran'], ['chatNew', 'newchat', 'Nouvelle conversation'], ['chatClose', 'close', 'Fermer']].forEach(function (x) {
      var b = document.getElementById(x[0]); if (b && !b.querySelector('.pbi')) { b.innerHTML = ic(x[1]); b.setAttribute('aria-label', x[2]); } });
    /* suggestions rapides du panneau : sans emoji */
    document.querySelectorAll('.chatpanel .preset button').forEach(function (b) { if (b.children.length) return; var t = b.textContent, c = t.replace(/^[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D\s]+/u, ''); if (c !== t) b.textContent = c; });
    var full = document.getElementById('chatFull'); if (full && !full.__scrim) { full.__scrim = 1; full.addEventListener('click', function (e) { if (e.target === full && full.classList.contains('side-open')) full.classList.remove('side-open'); }); }
    var nw = document.getElementById('cfNew'); if (nw && !nw.querySelector('.pbi')) nw.innerHTML = ic('newchat') + '<span>Nouvelle conversation</span>';
    document.querySelectorAll('.bv-hb').forEach(function (b) { if (!b.querySelector('.pbi')) { b.innerHTML = ic('voice'); b.setAttribute('aria-label', 'La voix de Brio'); } });
  }
  var picker = null;
  function pickDoc() { if (!picker) { picker = document.createElement('input'); picker.type = 'file'; picker.hidden = true; picker.accept = '.pdf,.docx,.txt,.md,.csv,.json,.html,.htm,.tex,.py,.js,.java,.c,.cpp,application/pdf,text/*'; document.body.appendChild(picker);
      picker.addEventListener('change', function () { var f = picker.files && picker.files[0]; picker.value = ''; if (f) takeDoc(f); }); } picker.click(); }

  /* ---------------- historique : recherche + renommer ---------------- */
  function searchBox() {
    var list = document.getElementById('cfList'); if (!list || document.getElementById('cfSearch')) return;
    var q = document.createElement('input'); q.id = 'cfSearch'; q.className = 'cf-search'; q.type = 'search'; q.placeholder = 'Rechercher'; q.setAttribute('aria-label', 'Rechercher une conversation');
    list.parentNode.insertBefore(q, list);
    function filter() { var v = q.value.trim().toLowerCase(), all = []; try { all = JSON.parse(localStorage.getItem('pb_convos') || '[]'); } catch (e) {}
      Array.prototype.forEach.call(list.querySelectorAll('.cf-item'), function (it) { var t = (it.querySelector('.cf-it-t') || it).textContent.toLowerCase(), c = all.find(function (x) { return (x.title || 'Conversation').toLowerCase() === t; });
        var body = c ? (c.msgs || []).map(function (m) { return m.content || ''; }).join(' ').toLowerCase() : '';
        it.style.display = !v || t.indexOf(v) >= 0 || body.indexOf(v) >= 0 ? '' : 'none'; }); }
    q.addEventListener('input', filter);
    new MutationObserver(function () { decorate(); if (q.value) filter(); }).observe(list, { childList: true });
    decorate();
    function decorate() { Array.prototype.forEach.call(list.querySelectorAll('.cf-item'), function (it) { if (it.querySelector('.cf-it-r') || it.querySelector('.cf-it-more')) return; var x = it.querySelector('.cf-it-x'); var r = document.createElement('button'); r.className = 'cf-it-r'; r.type = 'button'; r.title = 'Renommer'; r.textContent = '✎';
      r.addEventListener('click', function (e) { e.stopPropagation(); var tEl = it.querySelector('.cf-it-t'); var old = tEl ? tEl.textContent : ''; var nv = prompt('Nouveau nom de la conversation :', old); if (!nv || !nv.trim() || nv === old) return;
        it.click(); setTimeout(function () { if (window.PB_chat && window.PB_chat.renameCurrent) window.PB_chat.renameCurrent(nv.trim().slice(0, 60)); }, 30); });
      if (x) it.insertBefore(r, x); else it.appendChild(r); }); }
  }

  /* ---------------- documents ---------------- */
  var pending = null;
  window.PB_takePendingDoc = function () { var d = pending; pending = null; renderDoc(); return d; };
  window.PB_peekPendingDoc = function () { return pending; };   /* v246 : lu par Brio Core sans consommer le document */
  function renderDoc() { try { setTimeout(function () { setMode(mode); }, 0); } catch (e) {}
    ['cpImgPrev', 'cfImgPrev'].forEach(function (id) { var prev = document.getElementById(id); if (!prev) return; var old = prev.parentNode.querySelector('.pbd-card'); if (old) old.remove(); if (!pending) return;
      var c = document.createElement('div'); c.className = 'pbd-card'; c.innerHTML = '<span class="pbd-ic">📄</span><span style="min-width:0"><b></b><small></small></span><button class="pbd-x" type="button" aria-label="Retirer le document">×</button>';
      c.querySelector('b').textContent = pending.name; c.querySelector('small').textContent = (pending.pages ? pending.pages + ' page' + (pending.pages > 1 ? 's' : '') + ' · ' : '') + Math.round(pending.chars / 100) / 10 + ' k caractères' + (pending.scan ? ' · pages scannées envoyées en photo' : '') + (pending.cut ? ' · long : début du document' : '');
      c.querySelector('.pbd-x').addEventListener('click', function () { pending = null; renderDoc(); }); prev.parentNode.insertBefore(c, prev); });
  }
  function actions() {
    var box = (window.agActiveBox && window.agActiveBox()) || document.getElementById(document.getElementById('chatFull') && !document.getElementById('chatFull').hidden ? 'cfMsgs' : 'chatMsgs'); if (!box) return;
    Array.prototype.forEach.call(document.querySelectorAll('.pbd-acts'), function (x) { x.remove(); });
    var row = document.createElement('div'); row.className = 'cp-chips pbd-acts';
    [['📝 Résumé structuré', 'Fais un résumé structuré de ce document : idées principales, définitions, formules, et « À retenir ».'],
     ['❓ Quiz interactif', 'Fais-moi un QCM interactif de 6 questions sur ce document.'],
     ['🎬 Vidéo explicative', 'Fais-moi une vidéo explicative de ce document, comme un professeur.'],
     ['🗂️ Fiche de révision', 'Fais une fiche de révision complète de ce document (plan, définitions, formules, exemples, pièges).']].forEach(function (a) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'cp-chip'; b.textContent = a[0];
      b.addEventListener('click', function () { row.remove(); if (window.PB_ask) window.PB_ask(a[1]); }); row.appendChild(b); });
    box.appendChild(row); box.scrollTop = box.scrollHeight;
  }
  function loadScript(src) { return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = function () { rej(new Error('script')); }; document.head.appendChild(s); }); }
  var pdfP = null;
  function pdfLib() { return pdfP || (pdfP = (window.pdfjsLib ? Promise.resolve() : loadScript(PDFJS + 'pdf.min.js')).then(function () { window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js'; return window.pdfjsLib; }).catch(function (e) { pdfP = null; throw e; })); }
  async function readPdf(file) {
    var lib = await pdfLib(), doc = await lib.getDocument({ data: await file.arrayBuffer() }).promise, n = doc.numPages, out = [], chars = 0, scanned = [];
    for (var p = 1; p <= Math.min(n, 60); p++) { var pg = await doc.getPage(p), tc = await pg.getTextContent(), t = '', lastY = null;
      tc.items.forEach(function (it) { var y = it.transform ? it.transform[5] : null; if (lastY != null && y != null && Math.abs(y - lastY) > 3) t += '\n'; else if (t && !/\s$/.test(t)) t += ' '; t += it.str; lastY = y; });
      t = t.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim(); if (t.length < 40 && scanned.length < 4) scanned.push(p);
      out.push('[p. ' + p + ']\n' + t); chars += t.length; if (chars > MAXC * 1.6) break; }
    var imgs = [];
    if (scanned.length && chars < 400 * Math.min(n, 4)) {   /* PDF scanné : les pages deviennent des photos pour l'IA */
      for (var i = 0; i < scanned.length; i++) { try { var pg2 = await doc.getPage(scanned[i]), vp = pg2.getViewport({ scale: 1 }), k = Math.min(2, 1400 / Math.max(vp.width, vp.height)), v2 = pg2.getViewport({ scale: k });
        var cv = document.createElement('canvas'); cv.width = Math.round(v2.width); cv.height = Math.round(v2.height); await pg2.render({ canvasContext: cv.getContext('2d'), viewport: v2 }).promise; imgs.push(cv.toDataURL('image/jpeg', .85)); } catch (e) {} } }
    return { text: out.join('\n\n'), pages: n, imgs: imgs };
  }
  /* .docx = un zip : on lit word/document.xml (décompression native du navigateur) */
  async function readDocx(file) {
    var buf = new Uint8Array(await file.arrayBuffer()), dv = new DataView(buf.buffer), e = -1;
    for (var i = buf.length - 22; i >= Math.max(0, buf.length - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('docx');
    var cnt = dv.getUint16(e + 10, true), off = dv.getUint32(e + 16, true), xml = null;
    for (var k = 0; k < cnt; k++) { var nl = dv.getUint16(off + 28, true), xl = dv.getUint16(off + 30, true), cl = dv.getUint16(off + 32, true), lo = dv.getUint32(off + 42, true), meth = dv.getUint16(off + 10, true), csz = dv.getUint32(off + 20, true);
      var name = new TextDecoder().decode(buf.subarray(off + 46, off + 46 + nl));
      if (name === 'word/document.xml') { var ln = dv.getUint16(lo + 26, true), lx = dv.getUint16(lo + 28, true), data = buf.subarray(lo + 30 + ln + lx, lo + 30 + ln + lx + csz);
        if (meth === 0) xml = new TextDecoder().decode(data); else { var ds = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')); xml = await new Response(ds).text(); } break; }
      off += 46 + nl + xl + cl; }
    if (!xml) throw new Error('docx');
    var txt = xml.replace(/<w:tab\/>/g, '\t').replace(/<\/w:p>/g, '\n').replace(/<w:br[^>]*\/>/g, '\n').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/\n{3,}/g, '\n\n').trim();
    return { text: txt, pages: 0, imgs: [] };
  }
  async function takeDoc(file) {
    if (!file) return; var nm = String(file.name || 'document'), ext = (nm.split('.').pop() || '').toLowerCase();
    if (file.size > 25 * 1024 * 1024) { toast('Document trop lourd (25 Mo maximum).'); return; }
    toast('📄 Lecture de « ' + nm + ' »…');
    var r;
    try {
      if (ext === 'pdf' || file.type === 'application/pdf') r = await readPdf(file);
      else if (ext === 'docx') r = await readDocx(file);
      else if (/^(txt|md|csv|json|html?|tex|py|js|java|c|cpp)$/.test(ext) || /^text\//.test(file.type)) { var t = await file.text(); if (/^html?$/.test(ext)) t = t.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/[ \t]+/g, ' '); r = { text: t, pages: 0, imgs: [] }; }
      else { toast('Format non pris en charge : PDF, Word (.docx), texte, Markdown, CSV ou code.'); return; }
    } catch (e) { toast(ext === 'pdf' ? 'Impossible de lire ce PDF (protégé ou connexion ?).' : 'Impossible de lire ce document.'); return; }
    var text = String(r.text || '').trim();
    if (!text && !r.imgs.length) { toast('Ce document ne contient pas de texte lisible.'); return; }
    pending = { name: nm.slice(0, 80), text: text.slice(0, MAXC), chars: text.length, pages: r.pages || 0, cut: text.length > MAXC, scan: !!r.imgs.length };
    (r.imgs || []).forEach(function (d) { try { window.PB_addPendingImg && window.PB_addPendingImg(d); } catch (e) {} });
    renderDoc(); actions();
    var inp = document.getElementById(document.getElementById('chatFull') && !document.getElementById('chatFull').hidden ? 'cfInput' : 'chatInput'); if (inp) { inp.placeholder = 'Une question sur « ' + nm.slice(0, 40) + ' » ? (ou choisis une action)'; inp.focus(); }
    toast('📄 « ' + nm + ' » prêt' + (pending.pages ? ' — ' + pending.pages + ' pages' : '') + '.');
  }

  /* ======================= v233 · coque de l'IA Brio ======================= */
  var MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || ''), KM = MAC ? '⌘' : 'Ctrl';
  function fullEl() { return document.getElementById('chatFull'); }
  function fullOpen() { var f = fullEl(); return !!(f && !f.hidden); }
  function activeTa() { return document.getElementById(fullOpen() ? 'cfInput' : 'chatInput'); }
  function isDesk() { return window.innerWidth > 640; }
  function tip(el, t, up) { if (!el) return; el.setAttribute('data-tip', t); if (up) el.setAttribute('data-tip-up', ''); if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', t.replace(/\s*·.*$/, '')); el.removeAttribute('title'); }
  function shellCss() { if (document.getElementById('brioShellCss')) return; var c = document.createElement('style'); c.id = 'brioShellCss'; c.textContent = [
    /* barres de défilement fines, visibles au survol */
    '.chatfull .cf-list,.chatfull .cf-msgs,.chatpanel .cp-msgs{scrollbar-width:thin;scrollbar-color:transparent transparent}',
    '.chatfull .cf-list:hover,.chatfull .cf-msgs:hover,.chatpanel .cp-msgs:hover{scrollbar-color:color-mix(in srgb,var(--muted,#888) 45%,transparent) transparent}',
    '.chatfull .cf-list::-webkit-scrollbar,.chatfull .cf-msgs::-webkit-scrollbar,.chatpanel .cp-msgs::-webkit-scrollbar{width:5px;height:5px}',
    '.chatfull .cf-list::-webkit-scrollbar-thumb,.chatfull .cf-msgs::-webkit-scrollbar-thumb,.chatpanel .cp-msgs::-webkit-scrollbar-thumb{background:transparent;border-radius:6px}',
    '.chatfull .cf-list:hover::-webkit-scrollbar-thumb,.chatfull .cf-msgs:hover::-webkit-scrollbar-thumb,.chatpanel .cp-msgs:hover::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--muted,#888) 45%,transparent)}',
    '.chatfull .cf-list::-webkit-scrollbar-track,.chatfull .cf-msgs::-webkit-scrollbar-track{background:transparent}',
    /* historique : groupes, vide, vider */
    '.cf-group{position:sticky;top:0;z-index:1;padding:12px 12px 5px;font-size:.7rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--muted);background:var(--surface-2)}.cf-group:first-child{padding-top:4px}',
    '.cf-empty-list{padding:16px 12px;font-size:.82rem;color:var(--muted);line-height:1.5}',
    '.cf-clear{display:flex;align-items:center;gap:8px;margin:14px 6px 4px;padding:7px 10px;border:0;border-radius:999px;background:none;color:var(--muted);font:inherit;font-size:.78rem;cursor:pointer;opacity:.8}.cf-clear:hover{opacity:1;color:#c0281f;background:color-mix(in srgb,#c0281f 8%,transparent)}.cf-clear .pbi{width:15px;height:15px}',
    '.chatfull .cf-it-t{direction:inherit;unicode-bidi:plaintext;text-align:start}',
    /* volet repliable (ordinateur) */
    '.cf-brand .cf-collapse{margin-left:auto;order:9}',
    '.cf-collapse{width:34px;height:34px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:50%;background:none;color:var(--muted);cursor:pointer;padding:0}.cf-collapse:hover{background:color-mix(in srgb,var(--muted,#888) 12%,transparent);color:var(--text)}.cf-collapse .pbi{width:19px;height:19px}',
    '@media(min-width:641px){.chatfull .cf-side{transition:width .2s ease,padding .2s ease,opacity .2s ease,border-color .2s ease;overflow:hidden}.chatfull.side-closed .cf-side{width:0;padding-left:0;padding-right:0;opacity:0;border-right-width:0;pointer-events:none}.chatfull.side-closed .cf-menu{display:inline-flex!important}.chatfull:not(.side-closed) .cf-menu{display:none!important}}',
    /* pied : avatar + nom + bascule clair / sombre */
    '.chatfull .cf-side-foot{display:flex;align-items:center;gap:10px;white-space:normal;overflow:visible}',
    '.cfu-av{flex:0 0 auto;width:34px;height:34px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font:700 .78rem/1 system-ui,sans-serif;letter-spacing:.02em;color:#fff;background:linear-gradient(135deg,#7c5cff,#4b3fa7);background-size:cover;background-position:center;position:relative}',
    '.cfu-av.off{background:color-mix(in srgb,var(--muted,#888) 22%,transparent);color:var(--muted)}.cfu-av .pbi{width:18px;height:18px}',
    '.cfu-dot{position:absolute;right:-1px;bottom:-1px;width:10px;height:10px;border-radius:50%;background:#22a861;box-shadow:0 0 0 2px var(--surface-2)}',
    '.cfu-tx{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.25}.cfu-tx b{font-size:.86rem;color:var(--text);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cfu-tx small{font-size:.72rem;color:var(--muted)}',
    '.cfu-in{border:0;background:none;padding:0;color:var(--royal,#4b3fa7);font:inherit;font-size:.74rem;font-weight:600;cursor:pointer;text-align:left}',
    '.cfu-th{flex:0 0 auto;width:34px;height:34px;display:inline-flex;align-items:center;justify-content:center;border:1px solid color-mix(in srgb,var(--border) 80%,transparent);border-radius:50%;background:var(--surface);color:var(--muted);cursor:pointer;padding:0;transition:color .15s,background .15s}.cfu-th:hover{color:var(--accent,#e0a92e)}.cfu-th .pbi{width:17px;height:17px}',
    /* accueil centré (conversation vide) */
    '.chatfull.cf-empty .cf-msgs{flex:1 1 0;justify-content:flex-end;padding-bottom:6px}',
    '.chatfull.cf-empty .cf-msgs .cf-hello{min-height:0!important;padding:0 8px 14px;justify-content:flex-end}',
    '.chatfull.cf-empty .cf-note{display:none}',
    '#cfSugg{display:none}.chatfull.cf-empty #cfSugg{display:block;flex:1 1 0;min-height:0;overflow:auto;padding:12px 12px 16px}',
    '#cfSugg .cf-sugg{margin:0 auto;max-width:820px;display:flex;flex-wrap:wrap;justify-content:center;gap:10px}',
    '#cfSugg .cf-sugg button{display:inline-flex;align-items:center;gap:8px;border:1px solid color-mix(in srgb,var(--border) 90%,transparent);background:var(--surface);color:var(--text);border-radius:999px;padding:10px 16px;font:inherit;font-size:.88rem;font-weight:600;cursor:pointer;transition:background .15s,border-color .15s,transform .1s}',
    '#cfSugg .cf-sugg button:hover{border-color:color-mix(in srgb,var(--royal,#4b3fa7) 40%,transparent);background:color-mix(in srgb,var(--royal,#4b3fa7) 7%,var(--surface))}#cfSugg .cf-sugg button:active{transform:scale(.97)}#cfSugg .cf-sugg button .pbi{width:18px;height:18px;color:var(--royal,#4b3fa7)}',
    '@media(max-width:640px){.chatfull.cf-empty .cf-msgs .cf-hello-h{font-size:1.6rem}#cfSugg .cf-sugg{gap:8px}#cfSugg .cf-sugg button{padding:9px 13px;font-size:.84rem}}',
    /* barre du haut : retour + infobulles */
    '.cf-back{display:inline-flex;align-items:center;gap:6px;flex:0 0 auto;min-height:34px;padding:0 12px 0 9px;margin-right:6px;border:1px solid color-mix(in srgb,var(--border) 85%,transparent);border-radius:999px;background:var(--surface);color:var(--text);font:inherit;font-size:.82rem;font-weight:600;cursor:pointer;transition:background .15s,border-color .15s}.cf-back:hover{border-color:color-mix(in srgb,var(--royal,#4b3fa7) 40%,transparent)}.cf-back .pbi{width:17px;height:17px}',
    '.cf-top{gap:6px}.cf-top .cf-title{flex:1;min-width:0}',
    '@media(max-width:480px){.cf-back{padding:0;width:36px;justify-content:center;margin-right:0}.cf-back span{display:none}}',
    '[data-tip]{position:relative}',
    '@media(hover:hover){[data-tip]::after{content:attr(data-tip);position:absolute;left:50%;top:calc(100% + 8px);transform:translate(-50%,-3px);z-index:60;padding:6px 10px;border-radius:8px;background:#1d1a2e;color:#fff;font:500 12px/1.3 system-ui,sans-serif;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .12s ease,transform .12s ease;box-shadow:0 6px 18px rgba(0,0,0,.18)}',
    '[data-tip-up]::after{top:auto;bottom:calc(100% + 8px);transform:translate(-50%,3px)}',
    '[data-tip]:hover::after,[data-tip]:focus-visible::after{opacity:1;transform:translate(-50%,0);transition-delay:.35s}',
    '.cp-hbtns [data-tip]:last-child::after,.cf-top .cp-hbtns [data-tip]:last-child::after{left:auto;right:0;transform:translateY(-3px)}.cp-hbtns [data-tip]:last-child:hover::after,.cp-hbtns [data-tip]:last-child:focus-visible::after{transform:none}',
    '.cf-brand [data-tip]::after,.cf-menu[data-tip]::after{left:0;transform:translateY(-3px)}.cf-brand [data-tip]:hover::after,.cf-menu[data-tip]:hover::after{transform:none}',
    ':root[data-theme="dark"] [data-tip]::after{background:#f1effa;color:#151226}}',
    '@media(hover:none){[data-tip]::after{display:none}}',
    /* puce de mode / document dans la barre de saisie */
    '.pbx-chip{order:0;flex:0 1 auto;min-width:0;max-width:46%;align-self:center;display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 4px 0 10px;border-radius:999px;font-size:.8rem;font-weight:600;white-space:nowrap;background:color-mix(in srgb,var(--royal,#4b3fa7) 12%,transparent);color:var(--royal,#4b3fa7)}',
    '.pbx-chip[data-k="video"]{background:color-mix(in srgb,#e0a92e 18%,transparent);color:color-mix(in srgb,#b97c06 88%,var(--text))}.pbx-chip[data-k="doc"]{background:color-mix(in srgb,#2f8f6a 14%,transparent);color:color-mix(in srgb,#1f7a57 90%,var(--text))}',
    ':root[data-theme="dark"] .pbx-chip{color:#cfc8ff}:root[data-theme="dark"] .pbx-chip[data-k="video"]{color:#ffd88a}:root[data-theme="dark"] .pbx-chip[data-k="doc"]{color:#9fe3c4}',
    '.pbx-chip .pbi{width:15px;height:15px}.pbx-chip>span{overflow:hidden;text-overflow:ellipsis}.pbx-chip button{flex:0 0 auto;width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:50%;background:none;color:inherit;cursor:pointer;padding:0;opacity:.75}.pbx-chip button:hover{opacity:1;background:color-mix(in srgb,currentColor 14%,transparent)}.pbx-chip button .pbi{width:14px;height:14px}',
    '.cf-inwrap .pbd-card,.chatpanel .pbd-card{display:none}',
    /* cours lié */
    '.pbx-course{display:flex;align-items:center;gap:8px;max-width:820px;margin:0 auto 8px;width:max-content;max-width:100%;box-sizing:border-box;padding:5px 5px 5px 12px;border-radius:999px;border:1px solid color-mix(in srgb,var(--royal,#4b3fa7) 22%,transparent);background:color-mix(in srgb,var(--royal,#4b3fa7) 6%,var(--surface));font-size:.8rem;color:var(--text)}',
    '.pbx-course .pbi{width:15px;height:15px;color:var(--royal,#4b3fa7);flex:0 0 auto}.pbx-course b{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.pbx-course>span{display:flex;gap:4px;min-width:0;align-items:center}.pbx-course small{color:var(--muted);font-size:.78rem;white-space:nowrap}',
    '.pbx-course button{flex:0 0 auto;width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:50%;background:none;color:var(--muted);cursor:pointer;padding:0}.pbx-course button:hover{background:color-mix(in srgb,var(--muted,#888) 14%,transparent);color:var(--text)}.pbx-course button .pbi{width:14px;height:14px;color:inherit}',
    '.cf-note,.cp-note{font-size:.7rem;opacity:.85}'
  ].join(''); document.head.appendChild(c); }
  function fmtName(n) { n = String(n || '').trim(); if (!n) return ''; if (/[A-Za-zÀ-ÿ]/.test(n) && !/[\u0600-\u06FF]/.test(n)) n = n.toLowerCase().replace(/(^|[\s\-'’.])([a-zà-ÿ])/g, function (m, a, b) { return a + b.toUpperCase(); }); return n; }
  function initials(n) { var w = String(n || '').trim().split(/[\s._-]+/).filter(Boolean); return ((w[0] || '?').charAt(0) + (w[1] ? w[1].charAt(0) : '')).toUpperCase(); }
  function paintUser() { var box = document.getElementById('cfUser'); if (!box) return; var st = window.PB_chatUserState || null, dark = window.PB_isDark ? window.PB_isDark() : false;
    var th = '<button type="button" class="cfu-th" aria-label="' + (dark ? 'Passer en mode clair' : 'Passer en mode sombre') + '" data-tip="' + (dark ? 'Mode clair' : 'Mode sombre') + '" data-tip-up>' + ic(dark ? 'sun' : 'moon') + '</button>';
    if (st && st.on) { var nm = fmtName(st.name), av = st.photo ? '<span class="cfu-av" style="background-image:url(&quot;' + esc(st.photo) + '&quot;)"><i class="cfu-dot"></i></span>' : '<span class="cfu-av">' + esc(initials(nm)) + '<i class="cfu-dot"></i></span>';
      box.innerHTML = av + '<span class="cfu-tx"><b dir="auto">' + esc(nm) + '</b><small>Connecté</small></span>' + th; }
    else if (st && !st.on) { box.innerHTML = '<span class="cfu-av off">' + ic('spark') + '</span><span class="cfu-tx"><b>Non connecté</b><button type="button" class="cfu-in">Se connecter</button></span>' + th;
      var bi = box.querySelector('.cfu-in'); if (bi) bi.addEventListener('click', function () { var a = document.getElementById('acctBtn'); if (a) a.click(); }); }
    else { box.innerHTML = '<span class="cfu-av off">' + ic('spark') + '</span><span class="cfu-tx"><b>Brio</b><small>Tuteur IA</small></span>' + th; }
    var tb = box.querySelector('.cfu-th'); if (tb) tb.addEventListener('click', function () { if (window.PB_setTheme) window.PB_setTheme(window.PB_isDark && window.PB_isDark() ? 'light' : 'dark'); else { var b = document.getElementById('themeBtn'); if (b) b.click(); } paintUser(); }); }
  /* volet : replié (ordinateur, mémorisé) / tiroir (mobile) */
  function sideInit() { var f = fullEl(); if (!f) return; var brand = f.querySelector('.cf-brand');
    try { if (localStorage.getItem('brio_side_closed') === '1') f.classList.add('side-closed'); } catch (e) {}
    if (brand && !brand.querySelector('.cf-collapse')) { var cb = document.createElement('button'); cb.type = 'button'; cb.className = 'cf-collapse'; cb.innerHTML = ic('sidebar'); tip(cb, 'Masquer l’historique'); brand.appendChild(cb);
      cb.addEventListener('click', function (e) { e.stopPropagation(); if (isDesk()) { f.classList.add('side-closed'); try { localStorage.setItem('brio_side_closed', '1'); } catch (e2) {} var m = document.getElementById('cfMenu'); if (m) setTimeout(function () { m.focus(); }, 210); } else f.classList.remove('side-open'); }); }
    var mb = document.getElementById('cfMenu'); if (mb && !mb.__pbx) { mb.__pbx = 1; tip(mb, 'Afficher l’historique');
      mb.addEventListener('click', function () { if (!isDesk()) return; f.classList.remove('side-open'); f.classList.remove('side-closed'); try { localStorage.setItem('brio_side_closed', '0'); } catch (e2) {} }); } }
  function topbar() { var f = fullEl(); if (!f) return; var top = f.querySelector('.cf-top'), ttl = document.getElementById('cfTitle');
    if (top && ttl && !top.querySelector('.cf-back')) { var pid = (window.PB_PAGE && window.PB_PAGE.id) || '', lab = /revision|lecon|cours|hg|isl/.test(pid) ? 'Retour au cours' : 'Retour à Brio';
      var b = document.createElement('button'); b.type = 'button'; b.className = 'cf-back'; b.innerHTML = ic('back') + '<span>' + lab + '</span>'; tip(b, 'Quitter IA Brio'); b.setAttribute('aria-label', lab);
      b.addEventListener('click', function () { var c = document.getElementById('cfClose'); if (c) c.click(); }); top.insertBefore(b, ttl); }
    tip(document.getElementById('cfReduce'), 'Réduire'); tip(document.getElementById('cfClose'), 'Fermer IA Brio'); tip(document.getElementById('chatExpand'), 'Plein écran'); tip(document.getElementById('chatNew'), 'Nouvelle conversation'); tip(document.getElementById('chatClose'), 'Fermer');
    document.querySelectorAll('.bv-hb').forEach(function (x) { if (!x.getAttribute('data-tip')) tip(x, 'Voix de Brio · mode audio'); });
    var nw = document.getElementById('cfNew'); if (nw && !nw.getAttribute('data-tip')) { tip(nw, 'Nouvelle conversation · ' + KM + '+Maj+O'); nw.setAttribute('aria-keyshortcuts', MAC ? 'Meta+Shift+O' : 'Control+Shift+O'); }
    var sq = document.getElementById('cfSearch'); if (sq && !sq.__k) { sq.__k = 1; sq.placeholder = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches ? 'Rechercher (' + KM + ' K)' : 'Rechercher'; sq.setAttribute('aria-keyshortcuts', MAC ? 'Meta+K' : 'Control+K'); }
    document.querySelectorAll('.pbx-plus').forEach(function (x) { if (!x.getAttribute('data-tip')) tip(x, 'Ajouter', true); });
    document.querySelectorAll('.cf-in.pbx .mic-btn,.cp-in.pbx .mic-btn').forEach(function (x) { if (!x.getAttribute('data-tip')) tip(x, 'Dicter', true); });
    document.querySelectorAll('.cf-in.pbx .cf-send').forEach(function (x) { if (!x.getAttribute('data-tip')) tip(x, 'Envoyer · Entrée', true); });
    document.querySelectorAll('.cf-note,.cp-note').forEach(function (n) { var t = 'Brio IA peut faire des erreurs. Vérifie les informations importantes.'; if (n.textContent !== t) n.textContent = t; }); }
  /* puce du mode actif (ou du document joint) dans la barre de saisie */
  var CHIP = { raison: ['steps', 'Raisonnement'], video: ['video', 'Vidéo IA'] };
  function paintChips() { [['cfInput', '.cf-in'], ['chatInput', '.cp-in']].forEach(function (p) { var ta = document.getElementById(p[0]), bar = ta && ta.closest(p[1]); if (!bar || !bar.classList.contains('pbx')) return;
    var k = pending ? 'doc' : CHIP[mode] ? mode : '', ch = bar.querySelector('.pbx-chip');
    if (!k) { if (ch) ch.remove(); return; }
    var lab = k === 'doc' ? String(pending.name || 'Document') : CHIP[k][1], icn = k === 'doc' ? 'file' : CHIP[k][0];
    if (ch && ch.getAttribute('data-k') === k && ch.getAttribute('data-l') === lab) return; if (ch) ch.remove();
    ch = document.createElement('span'); ch.className = 'pbx-chip'; ch.setAttribute('data-k', k); ch.setAttribute('data-l', lab);
    ch.innerHTML = ic(icn) + '<span dir="auto"></span><button type="button" aria-label="' + (k === 'doc' ? 'Retirer le document' : 'Désactiver le mode ' + lab) + '">' + ic('close') + '</button>'; ch.querySelector('span').textContent = lab;
    ch.querySelector('button').addEventListener('click', function (e) { e.stopPropagation(); if (k === 'doc') { pending = null; renderDoc(); } else setMode('auto'); ta.focus(); });
    var ref = bar.querySelector('.pbx-vset') || bar.querySelector('.pbx-plus'); bar.insertBefore(ch, ref ? ref.nextSibling : bar.firstChild); }); }
  /* « Lié au cours : … » quand IA Brio est ouvert depuis une leçon */
  var lastLesson = '';
  function courseBadge() { var op = document.querySelector('.lz-head[aria-expanded="true"] .lz-title'), name = op ? op.textContent.trim().replace(/\s+/g, ' ') : '';
    if (name !== lastLesson) { lastLesson = name; window.PB_ctxDetached = false; }
    [['cfImgPrev'], ['cpImgPrev']].forEach(function (p) { var prev = document.getElementById(p[0]); if (!prev) return; var host = prev.parentNode, b = host.querySelector('.pbx-course');
      if (!name || window.PB_ctxDetached) { if (b) b.remove(); return; }
      if (b && b.getAttribute('data-n') === name) return; if (b) b.remove();
      b = document.createElement('div'); b.className = 'pbx-course'; b.setAttribute('data-n', name); b.setAttribute('role', 'status');
      b.innerHTML = ic('book') + '<span><small>Lié au cours :</small><b dir="auto"></b></span><button type="button" aria-label="Détacher ce cours de la discussion" data-tip="Détacher le cours">' + ic('close') + '</button>'; b.querySelector('b').textContent = name;
      b.querySelector('button').addEventListener('click', function () { window.PB_ctxDetached = true; courseBadge(); });
      var row = host.querySelector('.pbm-row'); host.insertBefore(b, row || prev); }); }
  /* raccourcis d'intention de l'accueil */
  function pickChapter(anchor, done) { var S = window.EDU_SUBJECTS; if (!S) return false; closeMenu();
    var m = document.createElement('div'); m.className = 'pbx-menu'; m.setAttribute('role', 'menu'); m.__btn = anchor;
    function list(items, back) { m.innerHTML = ''; if (back) { var bb = document.createElement('button'); bb.type = 'button'; bb.innerHTML = ic('back') + '<span class="pbx-tx">Matières</span>'; bb.addEventListener('click', function (e) { e.stopPropagation(); subjects(); }); m.appendChild(bb); m.appendChild(document.createElement('hr')); }
      items.forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.innerHTML = (x.ic ? ic(x.ic) : '') + '<span class="pbx-tx" dir="auto"></span>' + (x.sub ? ic('chevron') : ''); b.querySelector('.pbx-tx').textContent = x.t; b.addEventListener('click', function (e) { e.stopPropagation(); x.go(); }); m.appendChild(b); });
      var f = m.querySelector('button[role="menuitem"]'); if (f) f.focus({ preventScroll: true }); }
    function subjects() { list(Object.keys(S).map(function (k) { return { t: S[k].label || k, ic: 'book', sub: 1, go: function () { list((S[k].chapters || []).map(function (ch) { return { t: ch, go: function () { closeMenu(); done(ch, S[k].label || k); } }; }), true); } }; })); }
    m.style.cssText = 'position:fixed;z-index:400;max-height:min(60vh,460px);overflow-y:auto;width:min(340px,calc(100vw - 16px))'; subjects(); document.body.appendChild(m);
    var br = anchor.getBoundingClientRect(), vh = window.innerHeight, vw = window.innerWidth, mh = m.offsetHeight, below = br.bottom + 6 + mh <= vh - 8;
    m.style.left = Math.max(8, Math.min(br.left, vw - m.offsetWidth - 8)) + 'px'; m.style.top = (below ? br.bottom + 6 : Math.max(8, br.top - mh - 6)) + 'px';
    anchor.setAttribute('aria-expanded', 'true'); setTimeout(function () { document.addEventListener('pointerdown', menuOut, true); document.addEventListener('keydown', menuKey, true); }, 0); return true; }
  window.PB_chatShortcut = function (act, btn) { var ta = activeTa(); if (!ta) return false;
    function put(t) { ta.value = t; ta.focus(); try { ta.setSelectionRange(t.length, t.length); } catch (e) {} ta.dispatchEvent(new Event('input', { bubbles: true })); }
    if (act === 'video') { setMode('video'); put(''); return true; }
    if (act === 'regional') { setMode('raison'); put(btn.getAttribute('data-s') || ''); return true; }
    if (act === 'revise') { setMode('auto'); return pickChapter(btn, function (ch, subj) { put((btn.getAttribute('data-s') || '') + '« ' + ch + ' » (' + subj + ')'); }); }
    return false; };
  /* raccourcis clavier : Ctrl/⌘+K recherche · Ctrl/⌘+Maj+O nouvelle conversation · Échap */
  function keys() { if (window.__pbKeys) return; window.__pbKeys = 1;
    window.addEventListener('keydown', function (e) { var mod = e.ctrlKey || e.metaKey, k = String(e.key || '').toLowerCase(), f = fullEl();
      if (mod && !e.shiftKey && !e.altKey && k === 'k') { e.preventDefault(); if (!fullOpen() && window.PB_openTutor) window.PB_openTutor();
        setTimeout(function () { var ff = fullEl(); if (!ff) return; if (isDesk()) { ff.classList.remove('side-closed'); try { localStorage.setItem('brio_side_closed', '0'); } catch (e2) {} } else ff.classList.add('side-open'); var q = document.getElementById('cfSearch'); if (q) { q.focus(); q.select(); } }, fullOpen() ? 0 : 260); return; }
      if (mod && e.shiftKey && !e.altKey && k === 'o') { e.preventDefault(); if (!fullOpen() && window.PB_openTutor) window.PB_openTutor(); setTimeout(function () { var n = document.getElementById('cfNew'); if (n) n.click(); }, fullOpen() ? 0 : 260); return; }
      if (k === 'escape' && f && !f.hidden) { if (document.querySelector('.pbx-menu,.cf-menu-pop')) return; if (f.classList.contains('side-open')) { e.preventDefault(); e.stopImmediatePropagation(); f.classList.remove('side-open'); } }
    }, true); }
  function shell() { shellCss(); sideInit(); topbar(); paintUser(); paintChips(); courseBadge(); keys();
    window.PB_chatUser = paintUser; window.addEventListener('pb-theme', paintUser);
    setInterval(function () { if (document.hidden) return; var f = fullEl(), p = document.getElementById('chatpanel'); if ((f && !f.hidden) || (p && p.classList.contains('on'))) { topbar(); courseBadge(); } }, 900); }

  window.BrioChat = { takeDoc: takeDoc, setMode: setMode, mode: function () { return mode; }, _t: { readDocx: readDocx } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
