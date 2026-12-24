/* =========================================================================
   Brio — Feuille d'examen « format officiel » + révision + impression A4 + auto-correction au barème
   • s'ajoute à l'espace Examens existant (examens.html) sans le remplacer : le chronomètre, la correction
     par l'IA, le carnet d'erreurs et les statistiques restent ceux d'origine (window.BrioExam).
   • window.BrioSheet.open(exam)  → feuille plein écran
       – Révision : « Voir la réponse » sous chaque question + « Afficher / masquer tout le corrigé »
       – Examen réel : lance le chronomètre d'origine
       – Auto-correction : ta réponse à côté du corrigé, points au barème, note /20 enregistrée
       – Impression A4 : sujet seul (lignes manuscrites en option) / corrigé seul / sujet + corrigé
   • Sujets officiels : en-tête du ministère (sujets réellement donnés). Examens blancs Brio : en-tête
     « Examen blanc — sujet d'entraînement », JAMAIS présentés comme des sujets officiels.
========================================================================= */
(function () {
  'use strict';
  if (window.BrioSheet) return;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ls(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function ss(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function r2(n) { return Math.round(n * 100) / 100; }
  function fmtPts(p, ar) { var s = String(r2(p)).replace('.', ','); return ar ? '(' + s + 'ن)' : '(' + s + ' pt' + (p > 1 ? 's' : '') + ')'; }
  function totalOf(x) { var t = 0; (x.sections || []).forEach(function (s) { (s.questions || []).forEach(function (q) { t += +q.points || 0; }); }); return x.total || t; }
  function hm(min, ar) { var h = Math.floor(min / 60), m = min % 60; if (ar) return (h ? h + ' س' : '') + (m ? ' ' + m + ' د' : ''); return (h ? h + ' h' : '') + (m ? ' ' + (m < 10 ? '0' : '') + m : ''); }

  /* ---------------- styles (écran + impression) ---------------- */
  function css() {
    if (document.getElementById('xsCss')) return;
    var st = document.createElement('style'); st.id = 'xsCss'; st.textContent = [
      '.xs-ov{position:fixed;inset:0;z-index:2147482000;background:#e9e6df;overflow:auto;-webkit-overflow-scrolling:touch}',
      '[data-theme=dark] .xs-ov{background:#14111f}',
      '.xs-bar{position:sticky;top:0;z-index:3;display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:8px 10px;background:#1f1a35;color:#fff;box-shadow:0 2px 10px rgba(0,0,0,.25)}',
      '.xs-bar button,.xs-bar label{min-height:40px;border:0;border-radius:10px;padding:6px 12px;font:600 .88rem system-ui,sans-serif;cursor:pointer;background:#fff;color:#1f1a35;display:inline-flex;align-items:center;gap:6px}',
      '.xs-bar .on{background:#ffd36b}.xs-bar .sep{flex:1}.xs-bar label{background:#3a3260;color:#fff}.xs-bar .x{background:#ff6b6b;color:#fff}',
      '.xs-page{max-width:820px;margin:18px auto 60px;background:#fff;color:#111;padding:34px 38px;box-shadow:0 4px 24px rgba(0,0,0,.15);border-radius:4px;box-sizing:border-box}',
      '.xs-page{font:11.5pt/1.55 Georgia,"Times New Roman",serif}.xs-page.ar{direction:rtl;font:12.5pt/1.9 "Amiri","Traditional Arabic","Times New Roman",serif}',
      '.xs-page *{box-sizing:border-box}',
      '.xs-hd{border:2px solid #111;margin:0 0 14px}.xs-hd-top{display:grid;grid-template-columns:1fr 1.25fr 1fr;align-items:center;border-bottom:1.5px solid #111}',
      '.xs-hd-top>div{padding:8px 10px;text-align:center;font-size:.86em;line-height:1.4}.xs-hd-top>div+div{border-inline-start:1.5px solid #111}.xs-hd-top b{font-size:1.06em}',
      '.xs-hd-grid{display:grid;grid-template-columns:repeat(3,1fr)}.xs-hd-grid>div{padding:5px 10px;border-top:1px solid #111;font-size:.88em}.xs-hd-grid>div:nth-child(-n+3){border-top:0}.xs-hd-grid>div:not(:nth-child(3n+1)){border-inline-start:1px solid #111}',
      '.xs-tag{display:block;margin-top:4px;font:700 .74em system-ui,sans-serif;letter-spacing:.02em;color:#7a2b00}',
      '.xs-cons{border:1px solid #111;padding:7px 10px;margin:0 0 12px;font-size:.92em}',
      '.xs-txt{border:4px double #111;padding:10px 14px;margin:0 0 14px}.xs-txt h4{margin:0 0 6px;text-align:center;font-size:1.02em}.xs-txt p{margin:0 0 6px;text-align:justify}.xs-src{text-align:end;font-style:italic;font-size:.86em;margin-top:4px}',
      '.xs-txt .fn{font-size:.82em}.xs-ref{border:1px dashed #111;padding:6px 10px;margin:6px 0;background:#fafafa}',
      '.xs-sec{margin:14px 0 6px}.xs-sec h3{display:flex;justify-content:space-between;gap:10px;font-size:1.04em;margin:0 0 8px;padding:4px 8px;border:1.5px solid #111;background:#f2f2f2}',
      '.xs-q{display:grid;grid-template-columns:auto 1fr auto;gap:4px 8px;margin:0 0 8px;break-inside:avoid;page-break-inside:avoid}',
      '.xs-qn{font-weight:700}.xs-qp{font:700 .82em system-ui,sans-serif;border:1px solid #111;border-radius:4px;padding:0 5px;height:fit-content;white-space:nowrap}',
      '.xs-qx table,.xs-ans table{width:100%;table-layout:fixed;border-collapse:collapse}.xs-qx th,.xs-qx td,.xs-ans th,.xs-ans td{overflow-wrap:anywhere;hyphens:auto}.xs-ans td,.xs-ans th{border:1px solid #888;padding:3px 5px}@media(max-width:600px){.xs-qx table,.xs-ans table{font-size:.82em}}',
      '.xs-qx input,.xs-qx textarea{width:100%;min-width:60px;border:1px solid #bbb;border-radius:4px;font:inherit;padding:2px 4px;box-sizing:border-box}.xs-qx{grid-column:2/4;overflow-x:auto}.xs-qx table{border-collapse:collapse;margin:4px 0}.xs-qx td,.xs-qx th{border:1px solid #111;padding:3px 6px}',
      '.xs-doc{border:1.5px solid #111;margin:0 0 10px}.xs-doc>b{display:block;padding:3px 8px;border-bottom:1px solid #111;background:#f2f2f2}.xs-doc>div{padding:6px 10px}',
      '.xs-doc table,.xs-page table.ltab{border-collapse:collapse;width:100%}.xs-doc td,.xs-doc th,.xs-page table.ltab td,.xs-page table.ltab th{border:1px solid #111;padding:3px 6px;text-align:center}',
      '.xs-lines{grid-column:1/4;margin:4px 0 0}.xs-lines i{display:block;height:8mm;border-bottom:1px dotted #555}',
      '.xs-ans{grid-column:1/4;display:none;margin:4px 0 2px;padding:8px 10px;border-inline-start:4px solid #2e7d32;background:#eef7ee;font-family:system-ui,sans-serif;font-size:.9em;line-height:1.55}',
      '.xs-page.ar .xs-ans{font-family:"Amiri",serif;font-size:1em}.xs-q.open .xs-ans,.xs-page.all .xs-ans{display:block}',
      '.xs-rev{grid-column:1/4;justify-self:start;border:1px solid #2e7d32;color:#2e7d32;background:#fff;border-radius:8px;padding:3px 10px;font:600 .8em system-ui,sans-serif;cursor:pointer;min-height:32px}',
      '.xs-corr-h{margin:22px 0 10px;padding:6px 10px;border:2px solid #111;text-align:center;font-size:1.06em;font-weight:700}',
      '.xs-cq{margin:0 0 10px;break-inside:avoid;page-break-inside:avoid}.xs-cq .xs-ans{display:block}.xs-cq>b{display:block}',
      '.xs-self{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:4px 0}.xs-self>div{border:1px solid #bbb;border-radius:6px;padding:6px 8px;font:.88em/1.5 system-ui,sans-serif;white-space:pre-wrap;background:#fbfbfb}.xs-self>div.c{background:#eef7ee;white-space:normal}',
      '.xs-self-h{font:700 .78em system-ui,sans-serif;color:#555;display:block;margin-bottom:2px}.xs-pick{display:flex;gap:6px;align-items:center;font:600 .86em system-ui,sans-serif;margin:2px 0 12px}.xs-pick select{min-height:36px;font-size:1em}',
      '.xs-total{position:sticky;bottom:0;background:#1f1a35;color:#fff;padding:10px 14px;border-radius:10px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;font:600 1rem system-ui,sans-serif;margin-top:16px}',
      '.xs-total button{min-height:40px;border:0;border-radius:10px;padding:6px 14px;font:700 .9rem system-ui;background:#ffd36b;color:#1f1a35;cursor:pointer}',
      '.xs-foot-print{display:none}',
      '@media(max-width:600px){.xs-bar .x{order:-1}.xs-bar{flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:thin}.xs-bar>*{flex:0 0 auto}.xs-bar .sep{display:none}.xs-page{padding:16px 12px;margin:8px 4px 40px;font-size:10.5pt}.xs-page.ar{font-size:11.5pt}.xs-hd-top{grid-template-columns:1fr}.xs-hd-top>div+div{border-inline-start:0;border-top:1px solid #111}.xs-hd-grid{grid-template-columns:1fr 1fr}.xs-hd-grid>div{border-inline-start:0!important;border-top:1px solid #111!important}.xs-self{grid-template-columns:1fr}.xs-bar button,.xs-bar label{font-size:.8rem;padding:6px 9px}}',
      /* -------- impression A4 -------- */
      '#xsPrint{display:none}',
      '@media print{@page{size:A4 portrait;margin:14mm 15mm}',
      'html.xs-printing body>*:not(#xsPrint){display:none!important}html.xs-printing,html.xs-printing body{background:#fff!important;margin:0!important;padding:0!important}',
      'html.xs-printing #xsPrint{display:block!important}#xsPrint .xs-page{box-shadow:none;margin:0;padding:0 0 10mm;max-width:none;border-radius:0}',
      '#xsPrint .xs-page{font-size:11pt}#xsPrint .xs-page.ar{font-size:11.5pt}#xsPrint *{color:#000!important;background:transparent!important;box-shadow:none!important}',
      '#xsPrint .xs-sec h3,#xsPrint .xs-doc>b{background:#eee!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}',
      '#xsPrint .xs-qx input,#xsPrint .xs-qx textarea{border:0!important;width:100%;min-height:7mm;resize:none;font:inherit}#xsPrint .xs-rev,#xsPrint .xs-pick{display:none!important}#xsPrint .xs-ans{border-inline-start:2px solid #000;font-family:inherit;font-size:.96em;padding:3px 8px}',
      '#xsPrint .xs-break{break-before:page;page-break-before:always}#xsPrint .xs-hd,#xsPrint table{break-inside:avoid;page-break-inside:avoid}#xsPrint .xs-sec h3,#xsPrint .xs-txt h4,#xsPrint .xs-doc>b{break-after:avoid;page-break-after:avoid}#xsPrint .xs-txt p{orphans:3;widows:3}',
      '#xsPrint .xs-foot-print{display:block;position:fixed;bottom:0;left:0;right:0;text-align:center;font:8pt Georgia,serif;color:#444!important;border-top:.5pt solid #999;padding-top:2mm}}'
    ].join('\n'); document.head.appendChild(st);
  }

  /* ---------------- en-tête ---------------- */
  var ACAD = { 'Fès-Meknès': 'فاس-مكناس', 'Casablanca-Settat': 'الدار البيضاء-سطات', 'Rabat-Salé-Kénitra': 'الرباط-سلا-القنيطرة', 'Marrakech-Safi': 'مراكش-آسفي', 'Tanger-Tétouan-Al Hoceïma': 'طنجة-تطوان-الحسيمة', 'Oriental': 'الشرق', 'Souss-Massa': 'سوس-ماسة', 'Béni Mellal-Khénifra': 'بني ملال-خنيفرة', 'Drâa-Tafilalet': 'درعة-تافيلالت' };
  function header(x) {
    var ar = x.lang === 'ar', off = !!x.official, tot = totalOf(x);
    var sess = x.session ? (ar ? ({ Ordinaire: 'الدورة العادية', Normale: 'الدورة العادية', Rattrapage: 'الدورة الاستدراكية' }[x.session] || x.session) : (x.session === 'Ordinaire' ? 'Normale' : x.session)) : '';
    var top;
    if (off) {
      top = ar ? ['<b>المملكة المغربية</b><br>وزارة التربية الوطنية والتعليم الأولي والرياضة', '<b>الامتحان الجهوي الموحد لنيل شهادة البكالوريا</b><br>السنة الأولى', 'الأكاديمية الجهوية للتربية والتكوين<br>لجهة <b>' + esc(ACAD[x.region] || x.region || '') + '</b>']
               : ['<b>Royaume du Maroc</b><br>Ministère de l\'Éducation Nationale, du Préscolaire et des Sports', '<b>Examen Régional Normalisé</b><br>1<sup>re</sup> année du Baccalauréat', 'Académie Régionale d\'Éducation et de Formation<br><b>' + esc(x.region || '') + '</b>'];
      top[1] += '<span class="xs-tag">' + (ar ? 'نص الموضوع الرسمي — نسخة للتدريب على Brio' : 'Sujet officiel — reproduit pour l\'entraînement sur Brio') + '</span>';
    } else {
      top = ar ? ['<b>Brio</b><br>منصة المراجعة — الأولى باكالوريا', '<b>امتحان جهوي تجريبي</b><br>وفق الإطار المرجعي للامتحان الجهوي الموحد', 'موضوع تدريبي من إعداد Brio<br><b>ليس موضوعا رسميا</b>']
               : ['<b>Brio</b><br>Plateforme de révision — 1<sup>re</sup> Bac', '<b>Examen régional blanc</b><br>conforme au cadre de référence de l\'examen régional normalisé', 'Sujet d\'entraînement rédigé par Brio<br><b>Non officiel</b>'];
    }
    var cells = ar ? [['الشعبة', x.filiere || 'الشعب العلمية والتقنية'], ['المادة', x.matiere], ['الدورة', (sess || '—') + (x.annee ? ' ' + x.annee : '')], ['مدة الإنجاز', hm(x.durationMin, true)], ['المعامل', x.coef], ['التنقيط', '/' + tot]]
                   : [['Filière', x.filiere || 'Sciences (toutes options)'], ['Matière', x.matiere], ['Session', (sess || '—') + (x.annee ? ' ' + x.annee : '')], ['Durée', hm(x.durationMin)], ['Coefficient', x.coef], ['Barème', '/' + tot]];
    return '<div class="xs-hd"><div class="xs-hd-top">' + top.map(function (t) { return '<div>' + t + '</div>'; }).join('') + '</div><div class="xs-hd-grid">' + cells.map(function (c) { return '<div><b>' + esc(c[0]) + ' :</b> ' + esc(c[1]) + '</div>'; }).join('') + '</div></div>';
  }

  /* ---------------- corps du sujet ---------------- */
  function figHTML(fg) { if (!fg || !window.BrioFigs) return ''; try { var sv = window.BrioFigs.render(fg); return sv ? '<div class="xs-fig">' + sv + '</div>' : ''; } catch (e) { return ''; } }
  function subject(x, o) {
    var ar = x.lang === 'ar', h = '';
    if (x.consignes) h += '<div class="xs-cons"><b>' + (ar ? 'تعليمات:' : 'Consignes :') + '</b> ' + esc(x.consignes) + '</div>';
    if (x.texte) h += '<div class="xs-txt"><h4>' + esc(x.texte.titre || (ar ? 'النص' : 'Texte')) + '</h4>' + (x.texte.html || '') + (x.texte.source ? '<div class="xs-src">' + esc(x.texte.source) + '</div>' : '') + '</div>';
    (x.sections || []).forEach(function (sec, si) {
      h += '<div class="xs-sec"><h3><span>' + esc(sec.titre) + '</span><span>' + (ar ? '(' + sec.points + ' ن)' : '(' + sec.points + ' pts)') + '</span></h3>';
      if (sec.docs) sec.docs.forEach(function (d) { h += '<div class="xs-doc"><b>' + esc(d.t) + '</b><div>' + d.html + (d.src ? '<div class="xs-src">' + esc(d.src) + '</div>' : '') + '</div></div>'; });
      if (sec.data) h += '<div class="xs-doc"><div>' + esc(sec.data) + '</div></div>';
      if (sec.fig) h += figHTML(sec.fig);
      (sec.questions || []).forEach(function (q, qi) {
        var k = si + '-' + qi;
        h += '<div class="xs-q" data-k="' + k + '"><span class="xs-qn">' + esc(q.num || (qi + 1)) + '.</span><span class="xs-qt">' + esc(q.q) + '</span><span class="xs-qp">' + fmtPts(+q.points || 0, ar) + '</span>'
          + (q.qHtml ? '<div class="xs-qx">' + q.qHtml + '</div>' : '') + (q.fig ? '<div class="xs-qx">' + figHTML(q.fig) + '</div>' : '');
        if (o.lines) { var n = Math.max(2, Math.min(q.redaction ? 30 : 10, q.lines || (q.redaction ? 24 : 3))); h += '<div class="xs-lines">' + new Array(n + 1).join('<i></i>') + '</div>'; }
        if (o.reveal) h += '<button type="button" class="xs-rev" data-rev="' + k + '">' + (ar ? '👁 عرض الجواب' : '👁 Voir la réponse') + '</button><div class="xs-ans">' + (q.correction || '') + '</div>';
        h += '</div>';
      });
      h += '</div>';
    });
    return h;
  }
  function correction(x) {
    var ar = x.lang === 'ar', h = '<div class="xs-corr-h">' + (ar ? 'عناصر الإجابة وسلم التنقيط' : 'Corrigé et barème') + ' — ' + esc(x.label) + '</div>';
    (x.sections || []).forEach(function (sec) {
      h += '<div class="xs-sec"><h3><span>' + esc(sec.titre) + '</span><span>' + (ar ? '(' + sec.points + ' ن)' : '(' + sec.points + ' pts)') + '</span></h3>';
      if (sec.figCorr) h += figHTML(sec.figCorr);
      (sec.questions || []).forEach(function (q, qi) { h += '<div class="xs-cq"><b>' + esc(q.num || (qi + 1)) + '. ' + fmtPts(+q.points || 0, ar) + '</b><div class="xs-ans">' + (q.correction || '') + '</div></div>'; });
      h += '</div>';
    });
    return h;
  }
  function page(x, part, o) {
    var ar = x.lang === 'ar', h = '<div class="xs-page' + (ar ? ' ar' : '') + (o.all ? ' all' : '') + '" lang="' + (ar ? 'ar' : 'fr') + '">';
    if (part !== 'corr') h += header(x) + subject(x, o);
    if (part === 'both') h += '<div class="xs-break"></div>';
    if (part !== 'sujet') { if (part === 'corr') h += header(x); h += correction(x); }
    h += '<div class="xs-foot-print">' + esc(x.label) + ' — Brio · Plateforme de révision 1<sup>re</sup> Bac' + (x.official ? '' : ' · ' + (ar ? 'موضوع تدريبي غير رسمي' : 'sujet d\'entraînement non officiel')) + '</div>';
    return h + '</div>';
  }

  /* ---------------- impression ---------------- */
  function print(x, part, lines) {
    css(); var old = document.getElementById('xsPrint'); if (old) old.remove();
    var d = document.createElement('div'); d.id = 'xsPrint'; d.innerHTML = page(x, part, { lines: !!lines && part !== 'corr', reveal: false });
    document.body.appendChild(d); document.documentElement.classList.add('xs-printing');
    var fin = false, done = function () { if (fin) return; fin = true; window.removeEventListener('afterprint', done); if (d.parentNode) d.remove(); if (!document.getElementById('xsPrint')) document.documentElement.classList.remove('xs-printing'); };
    window.addEventListener('afterprint', done);
    setTimeout(function () { try { window.print(); } catch (e) {} setTimeout(function () { if (!window.matchMedia || !window.matchMedia('print').matches) done(); }, 1500); }, 60);
  }

  /* ---------------- auto-correction au barème ---------------- */
  var MENT = [[16, 'Très bien', 'ممتاز'], [14, 'Bien', 'حسن'], [12, 'Assez bien', 'مستحسن'], [10, 'Passable', 'مقبول'], [0, 'Insuffisant', 'غير كاف']];
  function mention(n20, ar) { for (var i = 0; i < MENT.length; i++) if (n20 >= MENT[i][0]) return MENT[i][ar ? 2 : 1]; return MENT[4][ar ? 2 : 1]; }
  function selfGrade(x, ov) {
    var ar = x.lang === 'ar', ans = ls('pb_exam_ans_' + x.id, {}), tot = totalOf(x), saved = ls('pb_exam_self_' + x.id, {});
    var h = '<div class="xs-page' + (ar ? ' ar' : '') + '"><div class="xs-corr-h">' + (ar ? 'التصحيح الذاتي الموجه — قارن جوابك بالتصحيح وامنح نفسك النقطة' : 'Auto-correction guidée — compare ta réponse au corrigé et attribue-toi les points') + '</div>';
    if (!Object.keys(ans).length) h += '<p class="xs-cons">' + (ar ? 'لم تكتب أي جواب بعد على هذا الجهاز. اجتز الامتحان أولا (زر « امتحان حقيقي ») أو قيّم ورقتك المكتوبة باليد.' : 'Aucune réponse saisie sur cet appareil : passe d\'abord l\'épreuve (bouton « Examen réel »), ou corrige ta copie écrite à la main avec ce barème.') + '</p>';
    (x.sections || []).forEach(function (sec, si) {
      h += '<div class="xs-sec"><h3><span>' + esc(sec.titre) + '</span><span>/' + sec.points + '</span></h3>';
      (sec.questions || []).forEach(function (q, qi) {
        var k = si + '-' + qi, mx = +q.points || 0, step = mx >= 4 ? 0.5 : 0.25, opts = '';
        for (var v = 0; v <= mx + 1e-9; v += step) { var vv = r2(v); opts += '<option value="' + vv + '"' + (saved[k] != null && +saved[k] === vv ? ' selected' : '') + '>' + String(vv).replace('.', ',') + '</option>'; }
        h += '<div class="xs-cq"><b>' + esc(q.num || (qi + 1)) + '. ' + esc(q.q) + '</b><div class="xs-self"><div><span class="xs-self-h">' + (ar ? 'جوابي' : 'Ma réponse') + '</span>' + (ans[k] ? esc(ans[k]) : '<i>—</i>') + '</div><div class="c"><span class="xs-self-h">' + (ar ? 'التصحيح' : 'Corrigé') + '</span>' + (q.correction || '') + '</div></div>'
          + '<label class="xs-pick">' + (ar ? 'نقطتي:' : 'Mes points :') + ' <select data-sg="' + k + '">' + opts + '</select> / ' + String(mx).replace('.', ',') + '</label></div>';
      });
      h += '</div>';
    });
    h += '<div class="xs-total"><span id="xsSum"></span><button type="button" id="xsSave">💾 ' + (ar ? 'تسجيل نقطتي' : 'Enregistrer ma note') + '</button></div></div>';
    ov.querySelector('.xs-body').innerHTML = h;
    function sum() { var s = 0, cur = {}; ov.querySelectorAll('select[data-sg]').forEach(function (e) { s += +e.value; cur[e.getAttribute('data-sg')] = +e.value; }); ss('pb_exam_self_' + x.id, cur); s = r2(s); var n20 = tot ? r2(s / tot * 20) : 0; ov.querySelector('#xsSum').textContent = (ar ? 'المجموع: ' : 'Total : ') + String(s).replace('.', ',') + ' / ' + tot + ' → ' + String(n20).replace('.', ',') + '/20 · ' + mention(n20, ar); return { s: s, n20: n20 }; }
    ov.querySelectorAll('select[data-sg]').forEach(function (e) { e.addEventListener('change', sum); }); sum();
    ov.querySelector('#xsSave').addEventListener('click', function () {
      var r = sum(), m = mention(r.n20, false), lg = ls('exam_log', []);
      lg.push({ id: x.id, subject: x.subject, matiere: x.matiere, score: r.s, total: tot, mention: m, date: new Date().toISOString().slice(0, 10), t: Date.now(), auto: false, self: true }); ss('exam_log', lg);
      try { if (window.PB_award) window.PB_award(20 + Math.round(r.n20 * 3), 'Examen auto-corrigé — ' + x.matiere + ' ' + r.s + '/' + tot); } catch (e) {}
      try { window.dispatchEvent(new CustomEvent('pb-exam-graded', { detail: { id: x.id, note: r.s, total: tot, n20: r.n20, mention: m, self: true, weak: [], items: [] } })); } catch (e) {}
      this.textContent = '✓ ' + (ar ? 'تم التسجيل' : 'Note enregistrée') + ' : ' + String(r.n20).replace('.', ',') + '/20';
    });
  }

  /* ---------------- feuille plein écran ---------------- */
  function open(x, view) {
    if (!x) return; css(); close();
    var ar = x.lang === 'ar', L = ar
      ? { rev: '📖 مراجعة', exam: '⏱ امتحان حقيقي', self: '🧮 تصحيح ذاتي', all: 'إظهار/إخفاء التصحيح', ps: '🖨️ الموضوع', pc: '🖨️ التصحيح', pb: '🖨️ الموضوع + التصحيح', lines: 'أسطر للكتابة', x: '✕' }
      : { rev: '📖 Révision', exam: '⏱ Examen réel', self: '🧮 Auto-correction', all: 'Afficher / masquer tout le corrigé', ps: '🖨️ Sujet seul (A4)', pc: '🖨️ Corrigé seul (A4)', pb: '🖨️ Sujet + corrigé (A4)', lines: 'Lignes de réponse', x: '✕ Fermer' };
    var ov = document.createElement('div'); ov.className = 'xs-ov'; ov.id = 'xsOv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', x.label);
    ov.innerHTML = '<div class="xs-bar"><button type="button" data-m="rev" class="on">' + L.rev + '</button><button type="button" data-m="exam">' + L.exam + '</button><button type="button" data-m="self">' + L.self + '</button>'
      + '<button type="button" data-m="all">' + L.all + '</button><span class="sep"></span><button type="button" data-p="sujet">' + L.ps + '</button><label><input type="checkbox" id="xsLines"> ' + L.lines + '</label><button type="button" data-p="corr">' + L.pc + '</button><button type="button" data-p="both">' + L.pb + '</button><button type="button" class="x" data-m="x">' + L.x + '</button></div><div class="xs-body"></div>';
    document.body.appendChild(ov); document.body.classList.add('noscroll');
    function rev() { ov.querySelector('.xs-body').innerHTML = page(x, 'sujet', { reveal: true }); try { if (window.renderMath) window.renderMath(ov); } catch (e) {} }
    function mark(m) { ov.querySelectorAll('.xs-bar [data-m]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-m') === m); }); }
    ov.addEventListener('click', function (e) {
      var r = e.target.closest('[data-rev]'); if (r) { var q = r.parentNode; q.classList.toggle('open'); r.textContent = q.classList.contains('open') ? (ar ? '🙈 إخفاء الجواب' : '🙈 Masquer la réponse') : (ar ? '👁 عرض الجواب' : '👁 Voir la réponse'); return; }
      var p = e.target.closest('[data-p]'); if (p) { print(x, p.getAttribute('data-p'), ov.querySelector('#xsLines').checked); return; }
      var b = e.target.closest('[data-m]'); if (!b) return; var m = b.getAttribute('data-m');
      if (m === 'x') { close(); return; }
      if (m === 'rev') { mark('rev'); rev(); }
      else if (m === 'all') { var pg = ov.querySelector('.xs-page'); if (!pg || !ov.querySelector('.xs-rev')) { mark('rev'); rev(); pg = ov.querySelector('.xs-page'); } pg.classList.toggle('all'); }
      else if (m === 'self') { mark('self'); selfGrade(x, ov); }
      else if (m === 'exam') { close(); if (window.BrioExam && window.BrioExam.start) window.BrioExam.start(x.id); }
    });
    document.addEventListener('keydown', esc1);
    if (view === 'self') { mark('self'); selfGrade(x, ov); } else rev();
    return ov;
  }
  function esc1(e) { if (e.key === 'Escape') close(); }
  function close() { var o = document.getElementById('xsOv'); if (o) { o.remove(); document.body.classList.remove('noscroll'); } document.removeEventListener('keydown', esc1); }

  window.BrioSheet = { open: open, close: close, print: print, page: page, header: header };
})();
