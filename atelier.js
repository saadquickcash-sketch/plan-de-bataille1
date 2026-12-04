/* =========================================================================
   Brio — Atelier de rédaction du régional (1ère Bac)
   Français (production écrite), Arabe (التعبير والإنشاء), Histoire-Géo
   (الموضوع المقالي), Éducation islamique (اتخاذ موقف مع التعليل والاستدلال).
   Brouillon guidé → copie tapée OU photographiée → correction IA critère par
   critère (grille type régional), fautes de langue, version améliorée,
   historique des notes. Aucune donnée envoyée ailleurs que l'IA de Brio.
========================================================================= */
(function () {
  'use strict';
  var mount = document.getElementById('atelierMount'); if (!mount) return;
  function ls(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function ss(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }

  /* ---------------- matières, grilles, sujets ---------------- */
  var M = {
    fr: { lab: 'Français', ic: '📖', sub: 'Production écrite', ar: false, max: 10, min: 180, words: '20 à 25 lignes',
      what: 'Texte argumentatif ou narratif en lien avec les œuvres du programme (La Boîte à merveilles, Antigone, Le Dernier Jour d\'un condamné).',
      grid: [['Respect de la consigne et du type de texte', 2], ['Cohérence et organisation (introduction, paragraphes, connecteurs, conclusion)', 2], ['Richesse des idées : arguments et exemples (dont l\'œuvre)', 3], ['Correction de la langue (vocabulaire, syntaxe, orthographe, conjugaison)', 2], ['Présentation et lisibilité', 1]],
      subj: [
        'Dans « La Boîte à merveilles », le narrateur adulte se souvient de son enfance avec nostalgie. Selon vous, les souvenirs d\'enfance jouent-ils un rôle important dans la vie d\'un adulte ? Rédigez un texte argumentatif en vous appuyant sur des exemples tirés de l\'œuvre et de votre expérience.',
        'Dans « La Boîte à merveilles », Lalla Zoubida a souvent recours aux voyants et aux marabouts. Pensez-vous que les croyances superstitieuses ont encore leur place dans la société d\'aujourd\'hui ? Justifiez votre point de vue par des arguments et des exemples.',
        'Racontez un souvenir d\'enfance qui vous a profondément marqué (une fête, une sortie, une peur, une amitié…). Comme le narrateur de « La Boîte à merveilles », exprimez les sentiments de l\'enfant que vous étiez.',
        'Antigone préfère mourir plutôt que de renoncer à ce qu\'elle croit juste. Faut-il toujours rester fidèle à ses convictions, même au prix de lourds sacrifices ? Développez votre point de vue en vous appuyant sur la pièce de Jean Anouilh et sur des exemples variés.',
        'Créon pense qu\'un chef doit parfois prendre des décisions dures pour préserver l\'ordre. L\'intérêt de l\'État peut-il justifier qu\'on sacrifie le bonheur des individus ? Discutez cette question dans un texte argumentatif.',
        'Dans « Le Dernier Jour d\'un condamné », Victor Hugo s\'élève contre la peine de mort. Partagez-vous sa position ? Rédigez un texte argumentatif structuré, illustré par des exemples tirés de l\'œuvre et de l\'actualité.',
        'La prison, telle qu\'elle est décrite dans « Le Dernier Jour d\'un condamné », écrase et déshumanise. Selon vous, la prison peut-elle aider un coupable à changer et à se réinsérer ? Argumentez.'
      ] },
    ar: { lab: 'اللغة العربية', ic: '✒️', sub: 'التعبير والإنشاء', ar: true, max: 6, min: 140, words: 'حوالي 20 سطرا',
      what: 'موضوع إنشائي تطبق فيه خطوات المهارة المطلوبة (التوسيع، المقارنة، الاستدلال، تحليل قضية…).',
      grid: [['تطبيق خطوات المهارة المطلوبة', 2], ['وضوح الأفكار وتسلسلها وانسجامها', 2], ['سلامة اللغة وعلامات الترقيم', 2]],
      subj: [
        '«العلم في الصغر كالنقش على الحجر». وسّع هذه الفكرة في موضوع متكامل، مستثمرا ما اكتسبته من خطوات مهارة توسيع فكرة.',
        '«الطبيعة منبع لا ينضب لإلهام المبدعين». توسع في تحليل هذه الفكرة مستثمرا خطوات مهارة توسيع فكرة، ومدعما ذلك بأمثلة مناسبة.',
        'قارن بين التعلم الحضوري في القسم والتعلم عن بعد، مبرزا أوجه الاتفاق والاختلاف بينهما، ومستثمرا خطوات مهارة المقارنة والموازنة.',
        '«القراءة غذاء العقل وسبيل إلى الارتقاء بالفكر». دافع عن هذه الفكرة بحجج متنوعة، مستثمرا خطوات مهارة الاستدلال.',
        '«المواطنة ليست شعارا يرفع، بل سلوك يومي ومسؤولية». حلل هذه القضية مبرزا أبعادها ومظاهرها، ومعبرا عن رأيك الشخصي.'
      ] },
    hg: { lab: 'التاريخ والجغرافيا', ic: '🌍', sub: 'الموضوع المقالي', ar: true, max: 10, min: 150, words: 'مقدمة وعرض وخاتمة',
      what: 'كتابة موضوع مقالي منظم: مقدمة تطرح الإشكالية، عرض يحلل ويفسر، وخاتمة تركيبية.',
      grid: [['المقدمة وطرح الإشكالية', 2], ['العرض: المعارف التاريخية/الجغرافية الصحيحة والتحليل والتفسير', 5], ['الخاتمة والتركيب', 1], ['المنهجية وسلامة اللغة والتنظيم', 2]],
      subj: [
        '«عرفت أوروبا خلال القرن التاسع عشر تحولات اقتصادية واجتماعية عميقة». اكتب موضوعا مقاليا تبرز فيه مظاهر هذه التحولات وانعكاساتها.',
        '«تعرض المغرب خلال القرن التاسع عشر لضغوط استعمارية متزايدة». اكتب موضوعا مقاليا تبين فيه مظاهر هذه الضغوط ومحاولات الإصلاح التي قام بها المغرب ونتائجها.',
        'اكتب موضوعا مقاليا تبرز فيه أسباب الحرب العالمية الأولى ونتائجها على أوروبا والعالم.',
        '«يواجه العالم العربي مشكل الماء». اكتب موضوعا مقاليا تبرز فيه مظاهر هذا المشكل وأسبابه والحلول المعتمدة لمواجهته.',
        'اكتب موضوعا مقاليا تعرف فيه مفهوم التنمية، وتبرز مؤشراتها، وتفسر التفاوت في مستوياتها بين دول العالم.'
      ] },
    isl: { lab: 'التربية الإسلامية', ic: '🕌', sub: 'اتخاذ موقف مع التعليل والاستدلال', ar: true, max: 3, min: 70, words: '8 إلى 12 سطرا',
      what: 'تحديد موقف واضح من رأي، مع التعليل المنطقي والاستدلال بالنصوص الشرعية (آية، حديث) وبالواقع.',
      grid: [['وضوح الموقف', 0.5], ['التعليل المنطقي والحجج', 1], ['الاستدلال بالنصوص الشرعية المناسبة', 1], ['سلامة اللغة وحسن التنظيم', 0.5]],
      subj: [
        '«يرى بعض الشباب أن الزواج يحد من الحرية الشخصية». حدد موقفك من هذا الرأي، مع التعليل والاستدلال بما يناسب.',
        '«الإيمان بالغيب يتعارض مع العقل والتفكير الفلسفي». حدد موقفك من هذا الرأي، مع التعليل والاستدلال.',
        '«الطلاق هو الحل الأنسب لكل خلاف بين الزوجين». ناقش هذا الرأي محددا موقفك مع التعليل والاستدلال.',
        '«اعتماد الشورى داخل الأسرة يضعف سلطة الوالدين». حدد موقفك من هذا الرأي مع التعليل والاستدلال.',
        '«العفة قيمة تجاوزها العصر». حدد موقفك من هذه العبارة مع التعليل والاستدلال بنصوص شرعية مناسبة.'
      ] }
  };
  var HK = 'brio_atelier_v1';
  var cur = { m: null, subj: '', imgs: [], text: '', draft: { i: '', p: '', e: '' } };

  /* ---------------- styles ---------------- */
  var CSS = '.at-card{background:var(--raised);border:1px solid var(--border);border-radius:18px;padding:16px 18px;margin:14px 0}'
    + '.at-h{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.at-h h2{margin:0;font-size:1.2rem}.at-badge{font-size:.72rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--accent)}'
    + '.at-p{color:var(--muted);font-size:.9rem;line-height:1.5;margin:6px 0 12px}'
    + '.at-mats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}'
    + '.at-mat{font:inherit;text-align:left;cursor:pointer;border:1px solid var(--border);background:var(--surface);color:var(--text);border-radius:14px;padding:12px;transition:.15s}.at-mat:hover{border-color:var(--royal);transform:translateY(-1px)}'
    + '.at-mat b{display:block;font-size:.95rem;margin-top:4px}.at-mat span{display:block;font-size:.78rem;color:var(--muted)}.at-mat i{font-style:normal;font-size:1.4rem}'
    + '.at-subj{display:grid;gap:8px;margin:10px 0}.at-s{font:inherit;text-align:start;cursor:pointer;border:1px solid var(--border);background:var(--surface);color:var(--text);border-radius:12px;padding:11px 12px;line-height:1.5;font-size:.9rem}.at-s:hover,.at-s.on{border-color:var(--royal);background:var(--royal-soft)}'
    + '.at-rtl{direction:rtl;text-align:right;font-family:Amiri,serif;font-size:1.05rem}'
    + '.at-ta{width:100%;box-sizing:border-box;min-height:220px;font:inherit;font-size:.98rem;line-height:1.6;padding:12px;border-radius:12px;border:1px solid var(--border);background:var(--surface);color:var(--text);resize:vertical}'
    + '.at-ta.at-rtl{font-size:1.12rem}.at-in{width:100%;box-sizing:border-box;font:inherit;padding:9px 11px;border-radius:10px;border:1px solid var(--border);background:var(--surface);color:var(--text);margin:3px 0 8px}'
    + '.at-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0}.at-meta{font-size:.8rem;color:var(--muted)}'
    + '.at-tabs{display:inline-flex;border:1px solid var(--border);border-radius:12px;overflow:hidden;margin:6px 0 10px}.at-tabs button{font:inherit;font-weight:700;font-size:.88rem;border:0;background:transparent;color:var(--muted);padding:9px 14px;cursor:pointer}.at-tabs button.on{background:var(--royal);color:#fff}'
    + '.at-ph{display:flex;gap:8px;flex-wrap:wrap}.at-ph img{width:86px;height:110px;object-fit:cover;border-radius:10px;border:1px solid var(--border)}.at-ph .x{position:relative}.at-ph .x button{position:absolute;top:-6px;right:-6px;width:22px;height:22px;border-radius:50%;border:0;background:#c0392b;color:#fff;cursor:pointer;font-size:.8rem}'
    + '.at-drop{border:2px dashed var(--border-strong,var(--border));border-radius:14px;padding:16px;text-align:center;color:var(--muted);font-size:.9rem;cursor:pointer}'
    + 'details.at-d{background:var(--surface-2);border-radius:12px;padding:10px 12px;margin:8px 0}details.at-d summary{cursor:pointer;font-weight:700}'
    + '.at-res{margin-top:14px}.at-score{display:flex;align-items:center;gap:16px;flex-wrap:wrap}.at-ring{width:92px;height:92px;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:1.25rem;flex:none}'
    + '.at-crit{margin:6px 0}.at-crit .l{display:flex;justify-content:space-between;gap:8px;font-size:.88rem;font-weight:700}.at-crit .c{font-size:.84rem;color:var(--muted);margin:2px 0 6px;line-height:1.45}'
    + '.at-bar{height:8px;border-radius:5px;background:var(--border);overflow:hidden}.at-bar i{display:block;height:100%;border-radius:5px}'
    + '.at-err{width:100%;border-collapse:collapse;font-size:.86rem;margin:6px 0}.at-err td,.at-err th{border-bottom:1px solid var(--border);padding:6px;text-align:start;vertical-align:top}.at-err s{color:#c0392b}.at-err b{color:var(--good)}'
    + '.at-box{background:var(--surface-2);border-radius:12px;padding:12px;line-height:1.6;font-size:.93rem;white-space:pre-wrap}'
    + '.at-hist{display:flex;gap:6px;align-items:flex-end;height:64px;margin:8px 0}.at-hist i{flex:1;max-width:26px;border-radius:5px 5px 0 0;background:var(--royal);opacity:.8}'
    + '.at-load{display:flex;align-items:center;gap:10px;color:var(--muted);font-size:.92rem;margin:12px 0}.at-spin{width:20px;height:20px;border-radius:50%;border:3px solid var(--border);border-top-color:var(--royal);animation:atsp 0.9s linear infinite}@keyframes atsp{to{transform:rotate(360deg)}}';
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  /* ---------------- vues ---------------- */
  function home() {
    var hist = ls(HK, []);
    var h = '<div class="at-card"><div class="at-h"><span style="font-size:1.6rem">✍️</span><div><div class="at-badge">Nouveau · Régional 1ère Bac</div><h2>Atelier de rédaction</h2></div></div>'
      + '<p class="at-p">La partie qui rapporte le plus de points… et qu\'on travaille le moins. Choisis une matière, un sujet type régional, prépare ton brouillon, puis écris ta copie (au clavier <b>ou en photo de ta feuille</b>). Brio la corrige <b>critère par critère</b>, relève tes fautes et te propose une version améliorée.</p>'
      + '<div class="at-mats">' + Object.keys(M).map(function (k) { var m = M[k], n = hist.filter(function (x) { return x.m === k; }); var last = n.length ? n[n.length - 1] : null;
        return '<button class="at-mat" data-m="' + k + '"><i>' + m.ic + '</i><b>' + esc(m.lab) + '</b><span' + (m.ar ? ' dir="rtl"' : '') + '>' + esc(m.sub) + '</span><span>' + (last ? 'Dernière note : ' + last.s + '/' + last.max : 'Pas encore essayé') + '</span></button>'; }).join('') + '</div></div>';
    mount.innerHTML = h;
    mount.querySelectorAll('[data-m]').forEach(function (b) { b.addEventListener('click', function () { cur = { m: b.getAttribute('data-m'), subj: '', imgs: [], text: '', draft: { i: '', p: '', e: '' } }; pickSubject(); }); });
  }
  function back() { return '<button class="btn" data-at="home" style="margin-bottom:8px">← Atelier</button>'; }
  function pickSubject() {
    var m = M[cur.m];
    var h = '<div class="at-card">' + back() + '<div class="at-h"><span style="font-size:1.5rem">' + m.ic + '</span><h2>' + esc(m.lab) + ' — <span' + (m.ar ? ' dir="rtl"' : '') + '>' + esc(m.sub) + '</span></h2></div>'
      + '<p class="at-p">' + esc(m.what) + ' Noté sur <b>' + m.max + '</b>.</p><div class="at-meta">Choisis un sujet d\'entraînement (conçu par Brio au format du régional) ou colle celui de ton professeur :</div>'
      + '<div class="at-subj">' + m.subj.map(function (s, i) { return '<button class="at-s' + (m.ar ? ' at-rtl' : '') + '" data-s="' + i + '">' + esc(s) + '</button>'; }).join('')
      + '<button class="at-s" data-s="free">✏️ <b>Mon propre sujet</b> (donné en classe, d\'un ancien examen…)</button></div></div>';
    mount.innerHTML = h; wire();
    mount.querySelectorAll('[data-s]').forEach(function (b) {
      b.addEventListener('click', function () { var i = b.getAttribute('data-s'); cur.subj = i === 'free' ? '' : m.subj[+i]; cur.free = i === 'free'; write(); });
    });
  }
  var tab = 'type';
  function write() {
    var m = M[cur.m], d = cur.draft, dirA = m.ar ? ' dir="rtl"' : '', rc = m.ar ? ' at-rtl' : '';
    var h = '<div class="at-card">' + back()
      + (cur.free ? '<div class="at-meta">Ton sujet :</div><textarea class="at-ta' + rc + '" id="atSubj" style="min-height:90px"' + dirA + ' placeholder="' + (m.ar ? 'انسخ نص الموضوع هنا…' : 'Colle ou recopie l\'énoncé du sujet ici…') + '">' + esc(cur.subj) + '</textarea>'
        : '<div class="at-box' + rc + '"' + dirA + '>' + esc(cur.subj) + '</div>')
      + '<details class="at-d"><summary>🧭 Brouillon guidé (conseillé · 5 min)</summary>'
      + '<div class="at-meta" style="margin-top:8px">' + (m.ar ? 'الأفكار الرئيسية' : 'Mes idées principales') + '</div><textarea class="at-in' + rc + '" id="atDi" rows="2"' + dirA + '>' + esc(d.i) + '</textarea>'
      + '<div class="at-meta">' + (m.ar ? 'التصميم (مقدمة / عرض / خاتمة)' : 'Mon plan (introduction / parties / conclusion)') + '</div><textarea class="at-in' + rc + '" id="atDp" rows="2"' + dirA + '>' + esc(d.p) + '</textarea>'
      + '<div class="at-meta">' + (m.ar ? 'الأمثلة والشواهد' : 'Mes exemples (œuvre, vie quotidienne, actualité)') + '</div><textarea class="at-in' + rc + '" id="atDe" rows="2"' + dirA + '>' + esc(d.e) + '</textarea>'
      + '<div class="at-row"><button class="btn" id="atPlan">💡 Vérifier mon plan / m\'aider à démarrer</button></div><div id="atPlanOut"></div></details>'
      + '<div class="at-tabs"><button data-t="type" class="' + (tab === 'type' ? 'on' : '') + '">⌨️ Taper</button><button data-t="photo" class="' + (tab === 'photo' ? 'on' : '') + '">📷 Photo de ma copie</button></div>'
      + (tab === 'type'
        ? '<textarea class="at-ta' + rc + '" id="atText"' + dirA + ' placeholder="' + (m.ar ? 'اكتب موضوعك هنا…' : 'Rédige ta copie ici…') + '">' + esc(cur.text) + '</textarea><div class="at-row at-meta" id="atCount"></div>'
        : '<div class="at-drop" id="atDrop">📷 Prends en photo ta feuille (ou plusieurs pages, 4 max).<br><span class="at-meta">Bien à plat, bonne lumière, toute la page visible. Même une écriture pas très nette est lue.</span></div><input type="file" id="atFile" accept="image/*" capture="environment" multiple hidden><div class="at-ph" id="atPh" style="margin-top:10px"></div>')
      + '<div class="at-row"><button class="btn ask bigbtn" id="atGo">✅ Corriger ma copie</button><span class="at-meta">Objectif : ' + esc(m.words) + '</span></div><div id="atOut"></div></div>';
    mount.innerHTML = h; wire();
    ['atDi', 'atDp', 'atDe'].forEach(function (id, k) { var el = document.getElementById(id); el.addEventListener('input', function () { cur.draft[['i', 'p', 'e'][k]] = el.value; }); });
    var sj = document.getElementById('atSubj'); if (sj) sj.addEventListener('input', function () { cur.subj = sj.value; });
    mount.querySelectorAll('[data-t]').forEach(function (b) { b.addEventListener('click', function () { tab = b.getAttribute('data-t'); write(); }); });
    var ta = document.getElementById('atText');
    if (ta) { var cnt = function () { cur.text = ta.value; var w = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0; document.getElementById('atCount').textContent = w + ' mots' + (w < m.min ? ' · vise au moins ' + m.min + ' mots' : ' ✓'); }; ta.addEventListener('input', cnt); cnt(); }
    var dr = document.getElementById('atDrop');
    if (dr) { var fi = document.getElementById('atFile'); dr.addEventListener('click', function () { fi.click(); }); fi.addEventListener('change', function () { addPhotos(fi.files); fi.value = ''; }); renderPh(); }
    document.getElementById('atPlan').addEventListener('click', helpPlan);
    document.getElementById('atGo').addEventListener('click', grade);
  }
  function wire() { mount.querySelectorAll('[data-at="home"]').forEach(function (b) { b.addEventListener('click', home); }); }

  /* ---------------- photos (amélioration pour l'écriture manuscrite) ---------------- */
  function enhance(file, cb) {
    var fr = new FileReader();
    fr.onload = function () {
      var im = new Image();
      im.onload = function () {
        try {
          var mx = 1600, w = im.width, h = im.height; if (Math.max(w, h) > mx) { var r = mx / Math.max(w, h); w = Math.round(w * r); h = Math.round(h * r); }
          var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.drawImage(im, 0, 0, w, h);
          try {
            var d = x.getImageData(0, 0, w, h), a = d.data, hist = new Array(256).fill(0), i, l;
            for (i = 0; i < a.length; i += 4) { l = (a[i] * .299 + a[i + 1] * .587 + a[i + 2] * .114) | 0; a[i] = a[i + 1] = a[i + 2] = l; hist[l]++; }
            var tot = w * h, acc = 0, lo = 0, hi = 255, cut = tot * .02;
            for (i = 0; i < 256; i++) { acc += hist[i]; if (acc > cut) { lo = i; break; } } acc = 0; for (i = 255; i >= 0; i--) { acc += hist[i]; if (acc > cut) { hi = i; break; } }
            if (hi - lo > 25) { var sc = 255 / (hi - lo); for (i = 0; i < a.length; i += 4) { var v = (a[i] - lo) * sc; v = v < 0 ? 0 : v > 255 ? 255 : v; a[i] = a[i + 1] = a[i + 2] = v; } }
            x.putImageData(d, 0, 0);
          } catch (e) {}
          cb(c.toDataURL('image/jpeg', .82));
        } catch (e) { cb(null); }
      };
      im.onerror = function () { cb(null); }; im.src = fr.result;
    };
    fr.readAsDataURL(file);
  }
  function addPhotos(files) { Array.prototype.slice.call(files || [], 0, 4 - cur.imgs.length).forEach(function (f) { enhance(f, function (u) { if (u && cur.imgs.length < 4) { cur.imgs.push(u); renderPh(); } }); }); }
  function renderPh() {
    var el = document.getElementById('atPh'); if (!el) return;
    el.innerHTML = cur.imgs.map(function (u, i) { return '<div class="x"><img src="' + u + '" alt="page ' + (i + 1) + '"><button data-del="' + i + '" aria-label="Supprimer">×</button></div>'; }).join('');
    el.querySelectorAll('[data-del]').forEach(function (b) { b.addEventListener('click', function () { cur.imgs.splice(+b.getAttribute('data-del'), 1); renderPh(); }); });
  }

  /* ---------------- IA ---------------- */
  function parseJSON(raw) { if (!raw) return null; var s = String(raw), a = s.indexOf('{'), b = s.lastIndexOf('}'); if (a < 0 || b <= a) return null; try { return JSON.parse(s.slice(a, b + 1)); } catch (e) { return null; } }
  function loading(el, t) { el.innerHTML = '<div class="at-load"><div class="at-spin"></div>' + esc(t) + '</div>'; }
  function helpPlan() {
    var m = M[cur.m], out = document.getElementById('atPlanOut'); if (!window.PB_rawAI) { out.textContent = 'IA indisponible.'; return; }
    if (!cur.subj.trim()) { out.textContent = m.ar ? 'أدخل نص الموضوع أولا.' : 'Écris d\'abord le sujet.'; return; }
    loading(out, m.ar ? 'جارٍ التحليل…' : 'Brio analyse ton sujet…');
    var d = cur.draft, has = (d.i + d.p + d.e).trim();
    var sys = (m.ar ? 'أنت أستاذ مغربي يهيئ تلاميذ السنة الأولى باكالوريا للامتحان الجهوي في مادة ' + m.lab + ' (' + m.sub + '). أجب بالعربية الفصحى.' : 'Tu es professeur de français au Maroc et tu prépares des élèves de 1ère Bac à la production écrite du régional. Réponds en français.')
      + ' Ne rédige PAS la copie à la place de l\'élève. ' + (has ? 'Évalue son brouillon : est-il conforme au sujet ? Le plan est-il logique ? Manque-t-il une idée ou un exemple ? Donne 4 à 6 remarques courtes et concrètes.' : 'Aide-le à démarrer : reformule ce que demande le sujet (type de texte, problématique), propose un plan en 3 à 4 étapes et 3 pistes d\'idées ou d\'exemples, sous forme de puces courtes.')
      + ' Réponse brève (moins de 140 mots), en texte simple avec des puces « • ».';
    window.PB_rawAI([{ role: 'system', content: sys }, { role: 'user', content: 'Sujet : ' + cur.subj + (has ? '\n\nBrouillon — idées : ' + d.i + '\nPlan : ' + d.p + '\nExemples : ' + d.e : '') }])
      .then(function (r) { out.innerHTML = '<div class="at-box' + (m.ar ? ' at-rtl" dir="rtl' : '') + '">' + esc(String(r || '').replace(/[*#]+/g, '').trim() || '—') + '</div>'; })
      .catch(function () { out.textContent = 'Erreur réseau, réessaie.'; });
  }
  function grade() {
    var m = M[cur.m], out = document.getElementById('atOut'), photo = tab === 'photo';
    if (!cur.subj.trim()) { out.innerHTML = '<p class="at-p">⚠️ ' + (m.ar ? 'أدخل نص الموضوع.' : 'Indique le sujet.') + '</p>'; return; }
    if (photo ? !cur.imgs.length : cur.text.trim().split(/\s+/).length < 25) { out.innerHTML = '<p class="at-p">⚠️ ' + (photo ? 'Ajoute au moins une photo de ta copie.' : 'Ta copie est trop courte pour être corrigée (25 mots minimum).') + '</p>'; return; }
    if (!window.PB_rawAI) { out.innerHTML = '<p class="at-p">IA indisponible pour le moment.</p>'; return; }
    loading(out, photo ? 'Brio lit ta copie manuscrite et la corrige… (30 s environ)' : 'Brio corrige ta copie critère par critère…');
    var grid = m.grid.map(function (g) { return '- ' + g[0] + ' : /' + g[1]; }).join('\n');
    var langAr = m.ar;
    var sys = 'Tu es un correcteur expérimenté de l\'examen régional marocain de 1ère année Bac, matière : ' + m.lab + ' (' + m.sub + '). '
      + 'Tu corriges avec la rigueur et la bienveillance d\'un vrai correcteur du régional : note juste (ni trop sévère ni complaisante), en suivant STRICTEMENT cette grille (total /' + m.max + ') :\n' + grid + '\n'
      + 'Pénalise le hors-sujet, le non-respect du type de texte ou de la méthode demandée, les copies trop courtes. Valorise les idées pertinentes, les exemples précis, la structure, les connecteurs.'
      + (cur.m === 'fr' ? ' Pour les fautes de langue, relève les plus importantes (orthographe, accords, conjugaison, syntaxe, ponctuation).' : ' اكتب كل التعليقات باللغة العربية الفصحى. اذكر أهم الأخطاء اللغوية والإملائية والنحوية.')
      + (photo && window.BrioAnnot ? window.BrioAnnot.prompt(cur.imgs.length) + ' Pour une rédaction, annote surtout les fautes de langue marquantes, une idée bien développée, un connecteur ou une transition réussie, un passage hors sujet. ' : '')
      + (photo ? ' La copie est fournie en PHOTO(S) d\'une feuille manuscrite : commence par la TRANSCRIRE fidèlement (champ "lecture"), même si l\'écriture est irrégulière ; choisis la lecture la plus plausible des mots ambigus ; ne pénalise PAS l\'écriture ni les ratures ; signale seulement ce qui est vraiment illisible.' : '')
      + '\nRéponds UNIQUEMENT en JSON valide, sans texte autour, au format :\n'
      + '{"criteres":[{"nom":"…","note":0,"max":0,"commentaire":"…"}],"total":0,"max":' + m.max + ',"appreciation":"…","points_forts":["…"],"a_ameliorer":["…"],"fautes":[{"faute":"…","correction":"…","regle":"…"}],"version_amelioree":"un paragraphe de la copie réécrit en mieux (pas toute la copie)","conseil":"un conseil précis pour la prochaine fois"' + (photo ? ',"lecture":"transcription","marques":[…]' : '') + '}\n'
      + 'Les notes peuvent être des multiples de 0,25. Maximum 8 fautes. Langue des commentaires : ' + (langAr ? 'arabe' : 'français') + '.';
    var usr = 'SUJET : ' + cur.subj + (photo ? '\n\n(Copie de l\'élève en photos jointes.)' : '\n\nCOPIE DE L\'ÉLÈVE :\n' + cur.text);
    var uc = photo ? [{ type: 'text', text: usr }].concat(cur.imgs.map(function (u) { return { type: 'image_url', image_url: { url: u } }; })) : usr;
    window.PB_rawAI([{ role: 'system', content: sys }, { role: 'user', content: uc }]).then(function (raw) {
      var g = parseJSON(raw);
      if (!g) return window.PB_rawAI([{ role: 'system', content: sys + '\nIMPORTANT : JSON pur uniquement.' }, { role: 'user', content: uc }]).then(parseJSON);
      return g;
    }).then(function (g) {
      if (!g || !g.criteres) { out.innerHTML = '<p class="at-p">La correction n\'a pas abouti. Réessaie dans un instant.</p>'; return; }
      var tot = 0; g.criteres.forEach(function (c, i) { var mx = m.grid[i] ? m.grid[i][1] : (+c.max || 0); c.max = mx; c.note = Math.max(0, Math.min(mx, Math.round((+c.note || 0) * 4) / 4)); tot += c.note; });
      g.total = Math.round(tot * 4) / 4; g.max = m.max;
      var hist = ls(HK, []); hist.push({ m: cur.m, s: g.total, max: m.max, t: Date.now(), sj: cur.subj.slice(0, 80) }); if (hist.length > 60) hist = hist.slice(-60); ss(HK, hist);
      try { if (window.PB_award) window.PB_award(15 + Math.round(g.total / m.max * 15), 'rédaction corrigée'); } catch (e) {}
      show(out, g);
    }).catch(function () { out.innerHTML = '<p class="at-p">Erreur réseau. Vérifie ta connexion et réessaie.</p>'; });
  }
  function colorFor(r) { return r >= .75 ? 'var(--good)' : r >= .5 ? '#E0A100' : '#C0392B'; }
  function show(out, g) {
    var m = M[cur.m], r = g.total / g.max, ar = m.ar, dir = ar ? ' dir="rtl"' : '', rc = ar ? ' at-rtl' : '';
    var on20 = Math.round(r * 20 * 4) / 4;
    var hist = ls(HK, []).filter(function (x) { return x.m === cur.m; }).slice(-10);
    var h = '<div class="at-res"><div class="at-score"><div class="at-ring" style="background:conic-gradient(' + colorFor(r) + ' ' + (r * 360) + 'deg,var(--border) 0)"><div style="background:var(--raised);width:74px;height:74px;border-radius:50%;display:grid;place-items:center">' + String(g.total).replace('.', ',') + '<small style="font-size:.7rem;color:var(--muted)">/' + g.max + '</small></div></div>'
      + '<div><b>≈ ' + String(on20).replace('.', ',') + ' / 20</b><div class="at-p' + rc + '"' + dir + ' style="margin:4px 0 0">' + esc(g.appreciation || '') + '</div></div></div>';
    var annOk = !!(g.marques && g.marques.length && cur.imgs && cur.imgs.length && window.BrioAnnot);
    if (annOk) h += '<div id="atAnn" style="margin-top:12px"></div>';
    if (g.lecture) h += '<details class="at-d"><summary>👁 Ce que Brio a lu sur ta copie</summary><div class="at-box' + rc + '"' + dir + ' style="margin-top:8px">' + esc(g.lecture) + '</div></details>';
    h += '<h4 style="margin:14px 0 4px">Critère par critère</h4>' + g.criteres.map(function (c, i) {
      var nm = m.grid[i] ? m.grid[i][0] : c.nom, rr = c.max ? c.note / c.max : 0;
      return '<div class="at-crit"' + dir + '><div class="l"><span>' + esc(nm) + '</span><span>' + String(c.note).replace('.', ',') + ' / ' + String(c.max).replace('.', ',') + '</span></div><div class="at-bar"><i style="width:' + (rr * 100) + '%;background:' + colorFor(rr) + '"></i></div><div class="c">' + esc(c.commentaire || '') + '</div></div>';
    }).join('');
    if ((g.points_forts || []).length) h += '<h4 style="margin:12px 0 4px">👍 Points forts</h4><ul' + dir + '>' + g.points_forts.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    if ((g.a_ameliorer || []).length) h += '<h4 style="margin:12px 0 4px">🎯 À améliorer</h4><ul' + dir + '>' + g.a_ameliorer.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    if ((g.fautes || []).length) h += '<h4 style="margin:12px 0 4px">✏️ Fautes à retenir</h4><table class="at-err"' + dir + '><tr><th>' + (ar ? 'الخطأ' : 'Faute') + '</th><th>' + (ar ? 'التصحيح' : 'Correction') + '</th><th>' + (ar ? 'القاعدة' : 'Règle') + '</th></tr>'
      + g.fautes.slice(0, 8).map(function (f) { return '<tr><td><s>' + esc(f.faute) + '</s></td><td><b>' + esc(f.correction) + '</b></td><td>' + esc(f.regle || '') + '</td></tr>'; }).join('') + '</table>';
    if (g.version_amelioree) h += '<h4 style="margin:12px 0 4px">✨ Un passage réécrit en mieux</h4><div class="at-box' + rc + '"' + dir + '>' + esc(g.version_amelioree) + '</div>';
    if (g.conseil) h += '<p class="at-p' + rc + '"' + dir + ' style="margin-top:10px">💡 <b>' + (ar ? 'نصيحة' : 'Conseil') + ' :</b> ' + esc(g.conseil) + '</p>';
    if (hist.length > 1) h += '<h4 style="margin:12px 0 0">📈 Ta progression en ' + esc(m.lab) + '</h4><div class="at-hist">' + hist.map(function (x) { return '<i title="' + x.s + '/' + x.max + '" style="height:' + Math.max(6, x.s / x.max * 100) + '%"></i>'; }).join('') + '</div>';
    h += '<div class="at-row"><button class="btn ask" id="atAgain">↻ Réécrire et recorriger</button><button class="btn" id="atOther">Autre sujet</button></div></div>';
    out.innerHTML = h;
    if (annOk) { try { if (!window.BrioAnnot.render(document.getElementById('atAnn'), cur.imgs, g.marques, { rtl: ar })) document.getElementById('atAnn').remove(); } catch (e) {} }
    document.getElementById('atAgain').addEventListener('click', function () { out.innerHTML = ''; var t = document.getElementById('atText'); if (t) t.focus(); window.scrollTo({ top: mount.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' }); });
    document.getElementById('atOther').addEventListener('click', function () { pickSubject(); });
    try { out.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
  }

  home();
  window.BrioAtelier = { open: function (k) { if (M[k]) { cur = { m: k, subj: '', imgs: [], text: '', draft: { i: '', p: '', e: '' } }; pickSubject(); } }, _M: M };
})();
