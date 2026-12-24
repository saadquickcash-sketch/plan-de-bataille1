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
    '@media(max-width:560px){.pbm{padding:6px 10px;font-size:.8rem;flex:none}.pbm-row,.chatfull .pbm-row{gap:5px;flex-wrap:nowrap;overflow-x:auto;justify-content:flex-start;scrollbar-width:none;-webkit-overflow-scrolling:touch}.pbm-row::-webkit-scrollbar{display:none}.pbm-doc{margin-left:0}.pbd-card b{max-width:46vw}}'
  ].join(''); document.head.appendChild(css);

  /* ---------------- mode ---------------- */
  var MODES = [['auto', '✦ Assistant', 'Réponses directes et claires'], ['raison', '🧠 Raisonnement', 'Démarche complète, étape par étape, calculs vérifiés'], ['video', '🎬 Vidéo IA', 'Ta demande devient une vidéo de cours narrée']];
  var mode = ls('brio_chat_mode', 'auto'); if (mode === 'video') mode = 'auto';         /* la vidéo ne reste pas collée d'une visite à l'autre */
  window.PB_chatMode = function () { return mode; };
  function setMode(m) { mode = m; try { localStorage.setItem('brio_chat_mode', m); } catch (e) {} document.querySelectorAll('.pbm[data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === m); b.setAttribute('aria-pressed', b.dataset.m === m ? 'true' : 'false'); });
    var ph = m === 'video' ? 'Sujet de la vidéo (ex. : la dérivation, la photosynthèse…)' : m === 'raison' ? 'Énoncé à résoudre étape par étape…' : 'Écris, dicte 🎤, photo ou PDF 📎…';
    ['chatInput', 'cfInput'].forEach(function (id) { var t = document.getElementById(id); if (t) t.placeholder = ph; }); }
  function modeRow() {
    var r = document.createElement('div'); r.className = 'pbm-row'; r.setAttribute('role', 'group'); r.setAttribute('aria-label', 'Mode de Brio');
    MODES.forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.className = 'pbm'; b.dataset.m = x[0]; b.textContent = x[1]; b.title = x[2]; b.addEventListener('click', function () { setMode(x[0]); toast(x[1] + ' — ' + x[2]); }); r.appendChild(b); });
    var d = document.createElement('button'); d.type = 'button'; d.className = 'pbm pbm-doc'; d.textContent = '📄 PDF / doc'; d.title = 'Joindre un PDF, un document Word ou un texte';
    d.addEventListener('click', function () { pickDoc(); }); r.appendChild(d); return r; }
  function mount() {
    [['cpImgPrev', '.cp-in'], ['cfImgPrev', '.cf-in']].forEach(function (p) { var prev = document.getElementById(p[0]); if (!prev || prev.parentNode.querySelector('.pbm-row')) return; prev.parentNode.insertBefore(modeRow(), prev); });
    setMode(mode); searchBox();
  }
  var picker = null;
  function pickDoc() { if (!picker) { picker = document.createElement('input'); picker.type = 'file'; picker.hidden = true; picker.accept = '.pdf,.docx,.txt,.md,.csv,.json,.html,.htm,.tex,.py,.js,.java,.c,.cpp,application/pdf,text/*'; document.body.appendChild(picker);
      picker.addEventListener('change', function () { var f = picker.files && picker.files[0]; picker.value = ''; if (f) takeDoc(f); }); } picker.click(); }

  /* ---------------- historique : recherche + renommer ---------------- */
  function searchBox() {
    var list = document.getElementById('cfList'); if (!list || document.getElementById('cfSearch')) return;
    var q = document.createElement('input'); q.id = 'cfSearch'; q.className = 'cf-search'; q.type = 'search'; q.placeholder = '🔎 Rechercher une conversation'; q.setAttribute('aria-label', 'Rechercher une conversation');
    list.parentNode.insertBefore(q, list);
    function filter() { var v = q.value.trim().toLowerCase(), all = []; try { all = JSON.parse(localStorage.getItem('pb_convos') || '[]'); } catch (e) {}
      Array.prototype.forEach.call(list.querySelectorAll('.cf-item'), function (it) { var t = (it.querySelector('.cf-it-t') || it).textContent.toLowerCase(), c = all.find(function (x) { return (x.title || 'Conversation').toLowerCase() === t; });
        var body = c ? (c.msgs || []).map(function (m) { return m.content || ''; }).join(' ').toLowerCase() : '';
        it.style.display = !v || t.indexOf(v) >= 0 || body.indexOf(v) >= 0 ? '' : 'none'; }); }
    q.addEventListener('input', filter);
    new MutationObserver(function () { decorate(); if (q.value) filter(); }).observe(list, { childList: true });
    decorate();
    function decorate() { Array.prototype.forEach.call(list.querySelectorAll('.cf-item'), function (it) { if (it.querySelector('.cf-it-r')) return; var x = it.querySelector('.cf-it-x'); var r = document.createElement('button'); r.className = 'cf-it-r'; r.type = 'button'; r.title = 'Renommer'; r.textContent = '✎';
      r.addEventListener('click', function (e) { e.stopPropagation(); var tEl = it.querySelector('.cf-it-t'); var old = tEl ? tEl.textContent : ''; var nv = prompt('Nouveau nom de la conversation :', old); if (!nv || !nv.trim() || nv === old) return;
        it.click(); setTimeout(function () { if (window.PB_chat && window.PB_chat.renameCurrent) window.PB_chat.renameCurrent(nv.trim().slice(0, 60)); }, 30); });
      if (x) it.insertBefore(r, x); else it.appendChild(r); }); }
  }

  /* ---------------- documents ---------------- */
  var pending = null;
  window.PB_takePendingDoc = function () { var d = pending; pending = null; renderDoc(); return d; };
  function renderDoc() {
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

  window.BrioChat = { takeDoc: takeDoc, setMode: setMode, mode: function () { return mode; }, _t: { readDocx: readDocx } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
