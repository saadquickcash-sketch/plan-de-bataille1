/* =========================================================================
   Brio — Histoire-Géographie (الاجتماعيات) v219 : cours complets « examen régional »
   • moteur seul ici (léger) ; le contenu est dans hg-data-1.js … hg-data-4.js, chargés À LA DEMANDE
     (seulement quand l'élève ouvre la matière) → la page Cours ne grossit pas.
   • chaque leçon : onglets « الدرس الكامل » | « الخطاطة التركيبية » | « المصطلحات »
     – leçon : تمهيد + إشكاليات, محاور I/II/III, tableaux, خاتمة (+ « أخطاء شائعة » et exercices existants conservés)
     – خطاطة : boîtes hiérarchisées, flèches de causalité, couleur par axe ; agrandir, télécharger (PNG), imprimer
     – مصطلحات : définitions exigées par le cadre de référence
   Données : window.BRIO_HG[n] = { t, intro:{p, q:[…]}, body:'<html>', end:'<html>', glo:[[terme, définition]…],
                                    sch:{ t, rows:[{ link:'تؤدي إلى', nodes:[{h, li:[…], c:1-6}] }], syn } }
========================================================================= */
(function () {
  'use strict';
  if (window.BrioHG) return;
  var V = ''; try { var cs = document.currentScript, m = cs && cs.src && cs.src.match(/[?&]v=(\d+)/); V = m ? m[1] : ''; } catch (e) {}
  var FILES = ['hg-data-1.js', 'hg-data-2.js', 'hg-data-3.js', 'hg-data-4.js'], loaded = {}, applied = {};
  window.BRIO_HG = window.BRIO_HG || {};
  var TONES = ['#6c4bd8', '#0f8b8d', '#d9822b', '#c0392b', '#2e7d32', '#1565c0'];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------------- styles ---------------- */
  function css() {
    if (document.getElementById('hgCss')) return;
    if (!document.getElementById('hgFont')) { var l = document.createElement('link'); l.id = 'hgFont'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&display=swap'; document.head.appendChild(l); }
    var st = document.createElement('style'); st.id = 'hgCss'; st.textContent = [
      '.hg-v2{font-family:"Tajawal","Amiri",system-ui,sans-serif;font-size:1.04rem;line-height:1.9;overflow-wrap:anywhere}',
      '.hg-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 14px;position:sticky;top:0;z-index:2;background:var(--surface,#fff);padding:6px 0}',
      '.hg-tab{flex:1 1 auto;min-height:44px;padding:8px 14px;border:1px solid var(--border);border-radius:12px;background:var(--card,#fff);color:var(--text);font:inherit;font-weight:800;font-size:.95rem;cursor:pointer}',
      '.hg-tab.on{background:var(--royal,#4b3fa7);border-color:var(--royal,#4b3fa7);color:#fff}',
      '.hg-pane[hidden]{display:none!important}',
      '.hg-v2 .hg-tamhid{background:color-mix(in srgb,var(--royal,#4b3fa7) 7%,var(--surface,#fff));border-right:4px solid var(--royal,#4b3fa7);border-radius:12px;padding:12px 16px;margin:0 0 16px}',
      '.hg-v2 .hg-tamhid h3{margin:0 0 6px;font-size:1.12rem}.hg-q{margin:8px 0 0;padding-right:22px}.hg-q li{margin:3px 0;font-weight:700}',
      '.hg-v2 h3.hg-ax{font-size:1.2rem;margin:26px 0 8px;padding:8px 14px;border-radius:10px;background:color-mix(in srgb,var(--royal,#4b3fa7) 12%,transparent);color:var(--text)}',
      '.hg-v2 h4{font-size:1.06rem;margin:18px 0 6px}.hg-v2 h5{font-size:1rem;margin:12px 0 4px;color:var(--royal,#4b3fa7)}',
      '.hg-v2 p{margin:6px 0 10px}.hg-v2 ul,.hg-v2 ol{padding-right:22px;padding-left:0;margin:6px 0 12px}.hg-v2 li{margin:4px 0}',
      '.hg-v2 .hg-cat{display:inline-block;font-weight:800;color:#fff;background:var(--royal,#4b3fa7);border-radius:7px;padding:0 9px;margin-left:6px;font-size:.92rem}',
      '.hg-v2 .ltab-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:10px 0 16px;border-radius:12px;border:1px solid var(--border)}',
      '.hg-v2 table.ltab{border-collapse:collapse;min-width:560px;width:100%;font-size:.95rem;line-height:1.6}.hg-v2 .ltab th,.hg-v2 .ltab td{border:1px solid var(--border);padding:8px 10px;vertical-align:top;text-align:right}',
      '.hg-v2 .ltab thead th{background:color-mix(in srgb,var(--royal,#4b3fa7) 14%,var(--surface,#fff))}',
      '.hg-v2 .hg-khatima{background:color-mix(in srgb,#2e7d32 9%,var(--surface,#fff));border-right:4px solid #2e7d32;border-radius:12px;padding:12px 16px;margin:20px 0 10px}',
      '.hg-glo{display:grid;gap:10px}.hg-glo dl{margin:0}.hg-term{border:1px solid var(--border);border-radius:12px;padding:10px 14px;background:var(--card,#fff)}.hg-term dt{font-weight:800;color:var(--royal,#4b3fa7);margin-bottom:2px}.hg-term dd{margin:0}',
      '.hg-glo-note{font-size:.85rem;color:var(--muted);margin:0 0 10px}',
      /* خطاطة */
      '.hgs{direction:rtl;font-family:"Tajawal",system-ui,sans-serif}.hgs-bar{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}.hgs-bar button{min-height:40px;padding:6px 12px;border:1px solid var(--border);border-radius:10px;background:var(--card,#fff);color:var(--text);font:inherit;font-weight:700;cursor:pointer}',
      '.hgs-t{text-align:center;font-weight:800;font-size:1.12rem;padding:12px 14px;border-radius:14px;background:var(--royal,#4b3fa7);color:#fff;margin:0 auto 4px;max-width:760px}',
      '.hgs-row{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;align-items:stretch}',
      '.hgs-n{flex:1 1 220px;max-width:100%;min-width:0;border:2px solid var(--tone);border-radius:14px;background:color-mix(in srgb,var(--tone) 7%,var(--surface,#fff));padding:10px 12px;box-sizing:border-box}',
      '.hgs-n h4{margin:0 0 6px;font-size:1rem;color:var(--tone);line-height:1.45}.hgs-n ul{margin:0;padding-right:18px;font-size:.9rem;line-height:1.6}.hgs-n li{margin:2px 0}',
      '.hgs-link{text-align:center;margin:6px 0;font-weight:800;font-size:.86rem;color:var(--muted)}.hgs-link:before{content:"";display:block;width:2px;height:16px;background:currentColor;margin:0 auto 2px;opacity:.6}',
      '.hgs-link span{display:inline-block;padding:2px 10px;border-radius:999px;border:1px dashed currentColor}.hgs-link:after{content:"▼";display:block;font-size:.8rem;line-height:1;opacity:.7}',
      '.hgs-syn{margin:10px auto 0;max-width:760px;border-radius:14px;padding:10px 14px;background:color-mix(in srgb,#2e7d32 10%,var(--surface,#fff));border:2px solid #2e7d32}.hgs-syn b{color:#2e7d32}',
      '.hgs-zoom{position:fixed;inset:0;z-index:2147482500;background:rgba(15,10,35,.72);display:flex;flex-direction:column}.hgs-zoom-bar{display:flex;gap:8px;justify-content:center;padding:10px;flex-wrap:wrap}',
      '.hgs-zoom-bar button{min-width:44px;min-height:44px;border:0;border-radius:12px;background:#fff;color:#1d1640;font:700 1rem system-ui;cursor:pointer;padding:0 14px}',
      '.hgs-zoom-in{flex:1;overflow:auto;padding:12px;-webkit-overflow-scrolling:touch}.hgs-zoom-in>.hgs-sheet{background:var(--surface,#fff);border-radius:16px;padding:16px;transform-origin:top center;margin:0 auto;max-width:1100px}',
      /* mobile : chaque ligne de tableau devient une fiche lisible (plus de défilement horizontal) */
      '@media(max-width:560px){.hg-v2 .ltab-wrap{overflow:visible;border:0}.hg-v2 table.ltab{min-width:0}.hg-v2 .ltab thead{display:none}.hg-v2 .ltab,.hg-v2 .ltab tbody,.hg-v2 .ltab tr,.hg-v2 .ltab td,.hg-v2 .ltab tbody th{display:block;width:auto}',
      '.hg-v2 .ltab tr{border:1px solid var(--border);border-radius:12px;margin:0 0 10px;overflow:hidden;background:var(--card,#fff)}.hg-v2 .ltab td,.hg-v2 .ltab tbody th{border:0;border-top:1px solid var(--border);padding:7px 12px}',
      '.hg-v2 .ltab tbody th{border-top:0;background:color-mix(in srgb,var(--royal,#4b3fa7) 12%,var(--surface,#fff));font-size:1rem}.hg-v2 .ltab td[data-l]:before{content:attr(data-l);display:block;font-weight:800;font-size:.82rem;color:var(--royal,#4b3fa7)}}',
      '@media(max-width:560px){.hg-v2{font-size:1rem}.hg-tab{font-size:.86rem;padding:8px 8px}.hgs-n{flex-basis:100%}.hg-v2 h3.hg-ax{font-size:1.08rem}}'
    ].join(''); document.head.appendChild(st);
  }

  /* ---------------- خطاطة : HTML ---------------- */
  function schemaHTML(s) {
    var h = '<div class="hgs-sheet"><div class="hgs-t">' + esc(s.t) + '</div>';
    (s.rows || []).forEach(function (r) {
      if (r.link) h += '<div class="hgs-link"><span>' + esc(r.link) + '</span></div>';
      h += '<div class="hgs-row">' + (r.nodes || []).map(function (n) {
        return '<div class="hgs-n" style="--tone:' + TONES[((n.c || 1) - 1) % TONES.length] + '"><h4>' + esc(n.h) + '</h4>' + (n.li && n.li.length ? '<ul>' + n.li.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + '</div>';
      }).join('') + '</div>';
    });
    if (s.syn) h += '<div class="hgs-link"><span>خلاصة</span></div><div class="hgs-syn"><b>💡 فكرة تركيبية : </b>' + esc(s.syn) + '</div>';
    return h + '</div>';
  }
  /* ---------------- خطاطة : image PNG (dessin canvas, même structure) ---------------- */
  function wrapLines(g, text, w) { var words = String(text).split(/\s+/), lines = [], cur = ''; words.forEach(function (wd) { var t = cur ? cur + ' ' + wd : wd; if (g.measureText(t).width > w && cur) { lines.push(cur); cur = wd; } else cur = t; }); if (cur) lines.push(cur); return lines; }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function schemaPNG(s) {
    var W = 1400, P = 40, F = '"Tajawal", "Amiri", sans-serif', c = document.createElement('canvas'), g = c.getContext('2d');
    function layout(draw) {
      var y = P; g.direction = 'rtl'; g.textAlign = 'center';
      g.font = '800 34px ' + F; var tl = wrapLines(g, s.t, W - 2 * P - 40), th = tl.length * 46 + 30;
      if (draw) { g.fillStyle = '#4b3fa7'; rr(g, P, y, W - 2 * P, th, 18); g.fill(); g.fillStyle = '#fff'; tl.forEach(function (l, i) { g.fillText(l, W / 2, y + 48 + i * 46); }); }
      y += th;
      (s.rows || []).forEach(function (r) {
        if (r.link) { var lh = 66; if (draw) { g.strokeStyle = '#8a84a3'; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2, y + 6); g.lineTo(W / 2, y + lh - 12); g.stroke(); g.beginPath(); g.moveTo(W / 2 - 10, y + lh - 22); g.lineTo(W / 2, y + lh - 8); g.lineTo(W / 2 + 10, y + lh - 22); g.stroke();
            g.font = '700 22px ' + F; var tw = g.measureText(r.link).width + 30; g.fillStyle = '#fff'; rr(g, W / 2 - tw / 2, y + 14, tw, 34, 17); g.fill(); g.strokeStyle = '#b8b2d0'; g.setLineDash([6, 5]); g.stroke(); g.setLineDash([]); g.fillStyle = '#5b5578'; g.fillText(r.link, W / 2, y + 39); }
          y += lh; } else y += 18;
        var ns = r.nodes || [], n = Math.max(1, ns.length), gap = 18, nw = (W - 2 * P - gap * (n - 1)) / n, heights = [];
        ns.forEach(function (nd, i) { g.font = '800 25px ' + F; var hl = wrapLines(g, nd.h, nw - 34); g.font = '500 21px ' + F; var ls = []; (nd.li || []).forEach(function (x) { ls = ls.concat(wrapLines(g, '• ' + x, nw - 40)); });
          heights[i] = { hl: hl, ls: ls, h: 24 + hl.length * 34 + 10 + ls.length * 30 + 18 }; });
        var rh = Math.max.apply(null, heights.map(function (x) { return x.h; }));
        if (draw) ns.forEach(function (nd, i) { var x = W - P - (i + 1) * nw - i * gap, col = TONES[((nd.c || 1) - 1) % TONES.length], L = heights[i];
          g.fillStyle = col + '14'; rr(g, x, y, nw, rh, 18); g.fill(); g.strokeStyle = col; g.lineWidth = 3; g.stroke();
          g.textAlign = 'right'; g.fillStyle = col; g.font = '800 25px ' + F; L.hl.forEach(function (l, k) { g.fillText(l, x + nw - 18, y + 44 + k * 34); });
          g.fillStyle = '#2a2540'; g.font = '500 21px ' + F; L.ls.forEach(function (l, k) { g.fillText(l, x + nw - 20, y + 44 + L.hl.length * 34 + 8 + k * 30); }); g.textAlign = 'center'; });
        y += rh;
      });
      if (s.syn) { y += 30; g.font = '600 23px ' + F; var sl = wrapLines(g, '💡 ' + s.syn, W - 2 * P - 50), sh = sl.length * 34 + 30;
        if (draw) { g.fillStyle = '#2e7d3218'; rr(g, P, y, W - 2 * P, sh, 18); g.fill(); g.strokeStyle = '#2e7d32'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#1f4d22'; g.textAlign = 'right'; sl.forEach(function (l, k) { g.fillText(l, W - P - 24, y + 42 + k * 34); }); g.textAlign = 'center'; }
        y += sh; }
      y += 30; if (draw) { g.font = '600 19px ' + F; g.fillStyle = '#8a84a3'; g.fillText('✦ Brio · ' + location.host, W / 2, y); } return y + 24;
    }
    c.width = W; c.height = 2000; var H = layout(false); c.width = W; c.height = Math.ceil(H); g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); layout(true); return c;
  }
  function download(s) { var go = function () { var c = schemaPNG(s); c.toBlob(function (b) { if (!b) return; var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'brio-khatata-' + (s.id || 'hg') + '.png'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }, 'image/png'); };
    try { if (document.fonts && document.fonts.load) document.fonts.load('800 25px Tajawal').then(go, go); else go(); } catch (e) { go(); } }
  function printSchema(s) {
    var f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'; document.body.appendChild(f);
    var styles = (document.getElementById('hgCss') || {}).textContent || '';
    f.srcdoc = '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700;800&display=swap"><style>' + styles + ' body{margin:16px;font-family:Tajawal,sans-serif;--royal:#4b3fa7;--surface:#fff;--border:#ddd;--muted:#666;-webkit-print-color-adjust:exact;print-color-adjust:exact}.hgs-n{break-inside:avoid}</style></head><body class="hgs">' + schemaHTML(s) + '</body></html>';
    f.onload = function () { setTimeout(function () { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) {} setTimeout(function () { f.remove(); }, 60000); }, 500); };
  }
  function zoom(s) {
    var z = document.createElement('div'), k = 1; z.className = 'hgs-zoom hgs'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-label', 'الخطاطة التركيبية');
    z.innerHTML = '<div class="hgs-zoom-bar"><button data-z="-" aria-label="تصغير">−</button><button data-z="+" aria-label="تكبير">+</button><button data-z="png">⬇ صورة</button><button data-z="pr">🖨️ طباعة</button><button data-z="x" aria-label="إغلاق">✕</button></div><div class="hgs-zoom-in">' + schemaHTML(s) + '</div>';
    document.body.appendChild(z); var sh = z.querySelector('.hgs-sheet');
    z.addEventListener('click', function (e) { var b = e.target.closest('[data-z]'); if (!b) { if (e.target === z) z.remove(); return; } var a = b.dataset.z;
      if (a === '+') k = Math.min(2.2, k + .2); else if (a === '-') k = Math.max(.6, k - .2); else if (a === 'png') download(s); else if (a === 'pr') printSchema(s); else if (a === 'x') { z.remove(); return; }
      sh.style.transform = 'scale(' + k + ')'; sh.style.marginBottom = ((k - 1) * sh.offsetHeight) + 'px'; });
    document.addEventListener('keydown', function kd(e) { if (e.key === 'Escape') { z.remove(); document.removeEventListener('keydown', kd); } });
  }

  /* ---------------- leçon ---------------- */
  function lessonHTML(L) {
    var h = '<div class="hg-tamhid"><h3>تمهيد</h3><p>' + L.intro.p + '</p>' + (L.intro.q && L.intro.q.length ? '<ul class="hg-q">' + L.intro.q.map(function (q) { return '<li>' + q + '</li>'; }).join('') + '</ul>' : '') + '</div>';
    h += L.body;
    if (L.end) h += '<div class="hg-khatima"><h3 style="margin:0 0 6px">خاتمة</h3><p style="margin:0">' + L.end + '</p></div>';
    return h;
  }
  function gloHTML(L) {
    return '<p class="hg-glo-note">مصطلحات ومفاهيم الإطار المرجعي لهذا الدرس : احفظ التعريف واستعمله في الموضوع المقالي.</p><dl class="hg-glo">' + (L.glo || []).map(function (g) { return '<div class="hg-term"><dt>' + esc(g[0]) + '</dt><dd>' + esc(g[1]) + '</dd></div>'; }).join('') + '</dl>';
  }
  function apply(i) {
    var L = window.BRIO_HG[i], body = document.getElementById('lz-hg-' + i); if (!L || !body || applied[i] || body.dataset.hgV2) return; if (L.sch && !L.sch.id) L.sch.id = 'lecon-' + (i + 1);
    applied[i] = 1; body.dataset.hgV2 = '1'; css();
    /* on garde « أخطاء شائعة », les exercices et les boutons existants ; le reste est remplacé */
    /* (la DERNIÈRE « أخطاء شائعة » avant les boutons : certaines leçons en ont une au milieu de l'ancien cours) ;
       tout ce qui suit les boutons (source cachée de la « Fiche express ») est conservé tel quel */
    var kids = Array.prototype.slice.call(body.childNodes), acts = body.querySelector(':scope > .lz-actions'), ai = acts ? kids.indexOf(acts) : kids.length, kw = -1, keep = [];
    for (var j = 0; j < ai; j++) if (kids[j].nodeType === 1 && kids[j].classList.contains('kwarn')) kw = j;
    if (kw >= 0) keep = kids.slice(kw, ai);
    kids.slice(0, kw >= 0 ? kw : ai).forEach(function (n) { n.remove(); });
    var wrap = document.createElement('div'); wrap.className = 'hg-v2';
    var id = 'hg' + i;
    wrap.innerHTML = '<div class="hg-tabs" role="tablist"><button class="hg-tab on" role="tab" aria-selected="true" data-p="l">📖 الدرس الكامل</button><button class="hg-tab" role="tab" aria-selected="false" data-p="s">🗺️ الخطاطة التركيبية</button><button class="hg-tab" role="tab" aria-selected="false" data-p="g">📚 المصطلحات</button></div>'
      + '<div class="hg-pane" data-p="l" role="tabpanel">' + lessonHTML(L) + '</div>'
      + '<div class="hg-pane no-read hgs" data-p="s" role="tabpanel" hidden><div class="hgs-bar"><button type="button" data-a="zoom">🔍 تكبير</button><button type="button" data-a="png">⬇ تحميل صورة</button><button type="button" data-a="print">🖨️ طباعة / PDF</button></div>' + schemaHTML(L.sch) + '</div>'
      + '<div class="hg-pane no-read" data-p="g" role="tabpanel" hidden>' + gloHTML(L) + '</div>';
    wrap.querySelectorAll('table.ltab').forEach(function (t) { var hs = Array.prototype.map.call(t.querySelectorAll('thead th'), function (x) { return x.textContent.trim(); }); if (!hs.length) return;
      t.querySelectorAll('tbody tr').forEach(function (tr) { Array.prototype.forEach.call(tr.children, function (c, k) { if (c.tagName === 'TD' && hs[k] && !(k === 0 && hs.length === 1)) c.setAttribute('data-l', hs[k]); }); }); });
    body.insertBefore(wrap, acts || null);
    var lp = wrap.querySelector('.hg-pane[data-p="l"]'); keep.forEach(function (n) { lp.appendChild(n); });
    wrap.querySelector('.hg-tabs').addEventListener('click', function (e) { var b = e.target.closest('.hg-tab'); if (!b) return;
      wrap.querySelectorAll('.hg-tab').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); });
      wrap.querySelectorAll('.hg-pane').forEach(function (p) { p.hidden = p.dataset.p !== b.dataset.p; }); });
    wrap.querySelector('.hgs-bar').addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'zoom') zoom(L.sch); else if (b.dataset.a === 'png') download(L.sch); else printSchema(L.sch); });
    var head = body.parentNode && body.parentNode.querySelector('.lz-head .tag'); if (head) { head.textContent = 'Cours complet ✓'; }
  }
  function applyAll() { Object.keys(window.BRIO_HG).forEach(function (k) { apply(+k); }); }
  function loadAll() {
    return Promise.all(FILES.map(function (f) { if (loaded[f]) return loaded[f]; return (loaded[f] = new Promise(function (res) { var s = document.createElement('script'); s.src = f + (V ? '?v=' + V : ''); s.onload = function () { res(); }; s.onerror = function () { res(); }; document.head.appendChild(s); })); }))
      .then(applyAll);
  }
  function want() { var p = document.querySelector('[data-panel="hg"]'); if (!p) return; loadAll(); }
  function boot() {
    var p = document.querySelector('[data-panel="hg"]'); if (!p) return;
    var tab = document.querySelector('.subject-tab[data-subj="hg"]'); if (tab) tab.addEventListener('click', want, { once: true });
    p.addEventListener('click', function (e) { if (e.target.closest('.lz-head')) want(); }, { capture: true });
    if (p.classList.contains('on') || /hg/.test(location.hash)) want();
  }
  window.BrioHG = { load: loadAll, apply: apply, schemaPNG: schemaPNG, schemaHTML: schemaHTML };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
