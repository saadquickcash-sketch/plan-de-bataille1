/* =========================================================================
   Brio — CONTRÔLES DE CLASSE NOTÉS PAR BRIO + CLASSEMENT
   Le professeur donne un contrôle à toute sa classe (sujet inédit à
   variantes — le MÊME pour tous — ou contrôle de la banque) ; chaque élève
   compose dans les conditions d'un vrai devoir (chronomètre, une seule
   tentative, photo de la copie) ; Brio corrige ; la note part au prof.
   Prof : moyenne, médiane, histogramme, erreurs les plus fréquentes,
   classement. Élèves : leur note, leur rang et le podium (si le prof l'active).
   Firestore : classes/{code}/ctrls/{aid}  et  classes/{code}/ctrls/{aid}/res/{uid}
   ========================================================================= */
(function (root) {
  'use strict';
  /* ---------------- statistiques (pures, testées sous node) ---------------- */
  function r2(n) { return Math.round((+n || 0) * 100) / 100; }
  function fr(n) { return String(r2(n)).replace('.', ','); }
  function stats(list) {
    var a = (list || []).map(function (r) { return +r.n20; }).filter(function (v) { return isFinite(v); }).sort(function (x, y) { return x - y; }), n = a.length;
    if (!n) return { n: 0 };
    var sum = a.reduce(function (s, v) { return s + v; }, 0), med = n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2;
    var sd = Math.sqrt(a.reduce(function (s, v) { return s + (v - sum / n) * (v - sum / n); }, 0) / n);
    var bins = [[0, 5], [5, 8], [8, 10], [10, 12], [12, 14], [14, 16], [16, 20.01]].map(function (b) { return { a: b[0], b: Math.min(20, b[1]), c: a.filter(function (v) { return v >= b[0] && v < b[1]; }).length }; });
    return { n: n, avg: r2(sum / n), med: r2(med), min: a[0], max: a[n - 1], sd: r2(sd), pass: a.filter(function (v) { return v >= 10; }).length, bins: bins };
  }
  /* classement : ex æquo au même rang (1, 2, 2, 4…) ; à note égale, le premier à avoir rendu passe devant à l'affichage */
  function ranking(list) {
    var L = (list || []).filter(function (r) { return isFinite(+r.n20); }).slice().sort(function (a, b) { return (+b.n20) - (+a.n20) || (a.t || 0) - (b.t || 0); }), out = [], prev = null, rank = 0;
    L.forEach(function (r, i) { if (prev === null || +r.n20 !== prev) rank = i + 1; prev = +r.n20; out.push({ rank: rank, uid: r.uid, name: r.name, n20: +r.n20, mention: r.mention || '', t: r.t || 0, nv: +r.nv || 0, srv: !!r.srv }); });
    return out;
  }
  function commonErrors(list, k) {
    var m = {}; (list || []).forEach(function (r) { (r.weak || []).forEach(function (w) { var key = String(w.q || '').slice(0, 80); if (!key) return; var e = m[key] || (m[key] = { q: key, sec: w.sec || '', n: 0, lost: 0 }); e.n++; e.lost += +w.lost || 0; }); });
    return Object.keys(m).map(function (x) { return m[x]; }).sort(function (a, b) { return b.n - a.n || b.lost - a.lost; }).slice(0, k || 3).map(function (e) { e.lost = r2(e.lost); return e; });
  }
  function mentionOf(n) { return n >= 16 ? 'Très bien' : n >= 14 ? 'Bien' : n >= 12 ? 'Assez bien' : n >= 10 ? 'Passable' : 'Insuffisant'; }
  var PURE = { stats: stats, ranking: ranking, commonErrors: commonErrors, mentionOf: mentionOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = PURE;
  if (typeof window === 'undefined') return;
  if (window.BrioClasseCtrl) return;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function db() { try { return firebase.firestore(); } catch (e) { return null; } }
  function C(code) { return db().collection('classes').doc(code).collection('ctrls'); }
  function fmtDue(t) { if (!t) return 'Sans date limite'; try { var d = new Date(t); return 'Avant le ' + d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
  var SUBJ = { maths: { ic: '📐', l: 'Maths' }, pc: { ic: '⚛️', l: 'Physique-Chimie' } };
  var SEM = { maths: { 9: 2, 10: 2, 12: 2, 13: 2, 14: 2, 15: 2, 16: 2, 17: 2 }, pc: {} };
  function chs(sub) { var b = (window.EDU_SUBJECTS && window.EDU_SUBJECTS[sub] && window.EDU_SUBJECTS[sub].chapters) || [], o = b.map(function (t, i) { return { id: i, t: String(t).replace(/^(Physique|Chimie) — /, ''), sem: SEM[sub][i] || (sub === 'pc' && i >= 10 ? 2 : 1) }; });
    var ex = (window.PB_CTRL_EXTRA_CH && window.PB_CTRL_EXTRA_CH[sub]) || {}; Object.keys(ex).forEach(function (k) { o.push({ id: +k, t: String(ex[k]).replace(/^(Physique|Chimie) — /, ''), sem: 2 }); }); return o; }
  /* chargement paresseux de la banque et des générateurs (uniquement pour le prof qui crée un contrôle) */
  var DEPS = null;
  function loadDeps() {
    if (DEPS) return DEPS;
    var v = (document.querySelector('script[src*="brio-classe.js"]') || {}).src || '', q = (v.match(/\?v=\d+/) || [''])[0];
    var files = ['controles-maths.js', 'controles-pc.js', 'figures.js', 'variants.js'].filter(function (f) { return !document.querySelector('script[src^="' + f + '"]'); });
    DEPS = files.reduce(function (p, f) { return p.then(function () { return new Promise(function (res) { var s = document.createElement('script'); s.src = f + q; s.onload = res; s.onerror = res; document.head.appendChild(s); }); }); }, Promise.resolve());
    return DEPS;
  }
  function bankList(sub) { return (window.PB_EXAMS || []).filter(function (x) { return x.ctrl && x.subject === sub && !x.plan && !x.variant; }); }

  var CSS = '.bcc{border:1px solid var(--border);border-radius:16px;padding:12px 14px;margin:0 0 14px;background:linear-gradient(135deg,rgba(108,92,231,.07),rgba(30,158,106,.04))}'
    + '.bcc-h{display:flex;align-items:center;gap:8px;justify-content:space-between;flex-wrap:wrap}.bcc-h b{font-size:1rem}.bcc-h small{color:var(--muted);font-size:.78rem}'
    + '.bcc-l{display:grid;gap:8px;margin-top:10px}.bcc-i{display:flex;align-items:center;gap:10px;border:1px solid var(--border);border-radius:12px;padding:9px 11px;background:var(--surface);cursor:pointer;text-align:left;font:inherit;color:inherit;width:100%}'
    + '.bcc-i .ic{font-size:1.3rem}.bcc-i .tx{flex:1;min-width:0}.bcc-i .tx b{display:block;font-size:.92rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bcc-i .tx small{color:var(--muted);font-size:.76rem}'
    + '.bcc-p{font-size:.74rem;font-weight:800;padding:3px 9px;border-radius:20px;background:var(--raised,#f1eff7);white-space:nowrap}.bcc-p.ok{background:#e6f4ea;color:#137333}.bcc-p.todo{background:#fef7e0;color:#8a5a00}.bcc-p.off{opacity:.6}'
    + '.bcc-f{display:grid;gap:10px;margin-top:10px;padding:12px;border:1px dashed var(--border);border-radius:12px;background:var(--surface)}.bcc-f label{display:grid;gap:4px;font-size:.8rem;font-weight:700;color:var(--muted)}'
    + '.bcc-f select,.bcc-f input[type=datetime-local],.bcc-f input[type=text]{font:inherit;font-size:.9rem;padding:8px 10px;border-radius:10px;border:1.5px solid var(--border);background:var(--raised,#fff);color:var(--text)}'
    + '.bcc-seg{display:flex;gap:6px;flex-wrap:wrap}.bcc-seg button,.bcc-ch{font:inherit;font-size:.8rem;font-weight:700;padding:6px 11px;border-radius:20px;border:1.5px solid var(--border);background:var(--raised,#fff);color:inherit;cursor:pointer}.bcc-seg button.on,.bcc-ch.on{border-color:#6c5ce7;background:rgba(108,92,231,.12);color:#4b3fa7}'
    + '.bcc-chs{display:flex;gap:6px;flex-wrap:wrap}.bcc-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.bcc-go{font:inherit;font-weight:800;font-size:.84rem;border:0;border-radius:10px;padding:8px 14px;background:#6c5ce7;color:#fff;cursor:pointer}.bcc-go.sec{background:var(--raised,#f1eff7);color:inherit;border:1px solid var(--border)}.bcc-go.danger{background:#fce8e6;color:#a50e0e}'
    + '.bcc-d{margin-top:10px}.bcc-kpi{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:8px;margin:10px 0}.bcc-k{border:1px solid var(--border);border-radius:12px;padding:8px 10px;background:var(--surface)}.bcc-k b{display:block;font-size:1.25rem;font-family:Newsreader,serif}.bcc-k span{font-size:.72rem;color:var(--muted);font-weight:700}'
    + '.bcc-hist{display:flex;align-items:flex-end;gap:6px;height:110px;padding:6px 4px 0;border-bottom:1.5px solid var(--border)}.bcc-bar{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:3px}.bcc-bar i{display:block;width:100%;border-radius:6px 6px 0 0;background:linear-gradient(180deg,#8f7dff,#6c5ce7);min-height:2px}.bcc-bar i.lo{background:linear-gradient(180deg,#f19a8f,#d64545)}.bcc-bar small{font-size:.7rem;font-weight:800}.bcc-hx{display:flex;gap:6px;padding:3px 4px 0}.bcc-hx span{flex:1;text-align:center;font-size:.66rem;color:var(--muted)}'
    + '.bcc-nv{color:#c47d0a;font-weight:700;white-space:nowrap}.bcc-tab{width:100%;border-collapse:collapse;font-size:.86rem;margin-top:6px}.bcc-tab th,.bcc-tab td{padding:7px 6px;border-bottom:1px solid var(--border);text-align:left}.bcc-tab th{font-size:.72rem;color:var(--muted);text-transform:uppercase;letter-spacing:.04em}.bcc-tab tr.me td{background:rgba(108,92,231,.1);font-weight:800}.bcc-tab td.n{font-weight:800;white-space:nowrap}'
    + '.bcc-pod{display:flex;justify-content:center;align-items:flex-end;gap:10px;margin:12px 0 6px}.bcc-pd{text-align:center;flex:0 1 120px}.bcc-pd .c{border-radius:12px 12px 0 0;color:#fff;font-weight:800;padding:8px 4px}.bcc-pd .nm{font-size:.8rem;font-weight:700;margin-bottom:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + '.bcc-err{margin:6px 0 0;padding:0;list-style:none;display:grid;gap:6px}.bcc-err li{border-left:3px solid #d64545;padding:5px 9px;border-radius:6px;background:rgba(214,69,69,.06);font-size:.84rem}.bcc-err li small{display:block;color:var(--muted)}'
    + '.bcc-me{margin:10px 0;padding:10px 12px;border-radius:12px;background:linear-gradient(135deg,#4b3fa7,#6c5ce7);color:#fff}.bcc-me b{font-size:1.3rem;font-family:Newsreader,serif}.bcc-s{color:var(--muted);font-size:.84rem;margin:6px 0}';
  function css() { if (document.getElementById('bccCss')) return; var s = document.createElement('style'); s.id = 'bccCss'; s.textContent = CSS; document.head.appendChild(s); }

  var ST = {};   /* état par classe : { list, res:{aid:[…]}, view, form } */
  function S(code) { return ST[code] || (ST[code] = { list: null, res: {}, my: {}, view: null, form: null, t: 0 }); }

  function mount(el, ctx) {
    if (!el || !ctx || !ctx.code || !db()) return; css(); el._ctx = ctx; var s = S(ctx.code); s.el = el;   /* l'onglet est souvent re-dessiné : on peint toujours le conteneur courant */
    paint(el); if ((!s.list || Date.now() - s.t > 30000) && !s.busy) refresh(el);
  }
  function refresh(el) {
    var ctx = el._ctx, s = S(ctx.code);
    s.busy = true; var a = [];
    C(ctx.code).orderBy('t', 'desc').limit(30).get().then(function (q) { q.forEach(function (d) { var o = d.data(); o.id = d.id; a.push(o); });
      if (!ctx.prof && ctx.me) return Promise.all(a.map(function (x) { return C(ctx.code).doc(x.id).collection('res').doc(ctx.me.uid).get().then(function (r) { s.my[x.id] = r.exists ? r.data() : false; }).catch(function () { s.my[x.id] = false; }); }));
      if (ctx.prof) return Promise.all(a.map(function (x) { return loadRes(ctx, x.id); }));
    }).then(function () { s.list = a; s.t = Date.now(); s.busy = false; var cur = s.el && s.el.isConnected ? s.el : el; if (cur.isConnected) paint(cur); })
      .catch(function (e) { s.err = e; s.busy = false; var cur = s.el && s.el.isConnected ? s.el : el; if (cur.isConnected) paint(cur); });
  }
  function loadRes(ctx, aid) { var s = S(ctx.code); return C(ctx.code).doc(aid).collection('res').limit(300).get().then(function (q) { var a = []; q.forEach(function (d) { var o = d.data(); o.uid = d.id; a.push(o); }); s.res[aid] = a; return a; }).catch(function () { s.res[aid] = s.res[aid] || null; return null; }); }

  function paint(el) {
    var ctx = el._ctx, s = S(ctx.code), prof = ctx.prof;
    if (s.view) { detail(el, s.view); return; }
    var h = '<div class="bcc"><div class="bcc-h"><div><b>🏆 Contrôles notés par Brio</b><br><small>' + (prof ? 'Le même sujet pour toute la classe, corrigé par Brio, notes et classement pour toi.' : 'Compose dans les conditions d’un vrai devoir : Brio corrige ta copie et transmet ta note.') + '</small></div>'
      + (prof ? '<button class="bcc-go" type="button" data-cnew>' + (s.form ? '✕ Fermer' : '＋ Donner un contrôle') + '</button>' : '') + '</div>';
    if (prof && s.form) h += formHTML(s.form);
    if (s.err && !s.list) h += '<p class="bcc-s">Contrôles indisponibles pour le moment (mets à jour les règles Firestore de la v209).</p>';
    else if (!s.list) h += '<p class="bcc-s">Chargement…</p>';
    else if (!s.list.length) h += '<p class="bcc-s">' + (prof ? 'Aucun contrôle donné pour l’instant.' : 'Aucun contrôle pour l’instant.') + '</p>';
    else h += '<div class="bcc-l">' + s.list.map(function (x) { var sb = SUBJ[x.subject] || { ic: '📝' }, now = Date.now(), late = x.due && x.due < now;
      var pill = prof ? '<span class="bcc-p">' + (s.res[x.id] ? s.res[x.id].length : '…') + '/' + ((ctx.members || []).length || '?') + ' copies</span>'
        : (s.my[x.id] ? '<span class="bcc-p ok">✓ ' + fr(s.my[x.id].n20) + '/20</span>' : (x.closed || late) ? '<span class="bcc-p off">Clos</span>' : '<span class="bcc-p todo">À composer</span>');
      return '<button class="bcc-i" type="button" data-cv="' + x.id + '"><span class="ic">' + sb.ic + '</span><span class="tx"><b>' + esc(x.title) + '</b><small>' + (x.src === 'var' ? '🎲 Sujet inédit · ' : '📚 Banque · ') + (x.dur ? '⏱ ' + x.dur + ' min · ' : '') + esc(x.closed ? 'Clôturé' : fmtDue(x.due)) + '</small></span>' + pill + '<span class="go">›</span></button>'; }).join('') + '</div>';
    h += '</div>'; el.innerHTML = h; wire(el);
  }
  function formHTML(f) {
    var V = window.BrioVariants, cw = V ? V.chaptersWithGens(f.sub) : [], L = chs(f.sub), h = '<div class="bcc-f">';
    if (!V) return h + '<p class="bcc-s">Chargement des sujets…</p></div>';
    h += '<div class="bcc-seg">' + ['maths', 'pc'].map(function (k) { return '<button type="button" data-fsub="' + k + '" class="' + (f.sub === k ? 'on' : '') + '">' + SUBJ[k].ic + ' ' + SUBJ[k].l + '</button>'; }).join('') + '</div>';
    h += '<div class="bcc-seg"><button type="button" data-fsrc="var" class="' + (f.src === 'var' ? 'on' : '') + '">🎲 Sujet inédit</button><button type="button" data-fsrc="bank" class="' + (f.src === 'bank' ? 'on' : '') + '">📚 Contrôle de la banque</button></div>';
    if (f.src === 'var') {
      h += '<label>Chapitres du contrôle (données tirées au hasard, le même sujet pour toute la classe)</label>';
      [1, 2].forEach(function (sm) { var LL = L.filter(function (c) { return c.sem === sm && cw.indexOf(c.id) >= 0; }); if (!LL.length) return;
        h += '<div class="bcc-s" style="margin:0">Semestre ' + sm + '</div><div class="bcc-chs">' + LL.map(function (c) { return '<button type="button" class="bcc-ch' + (f.chs.indexOf(c.id) >= 0 ? ' on' : '') + '" data-fch="' + c.id + '">' + esc(c.t) + '</button>'; }).join('') + '</div>'; });
    } else {
      var B = bankList(f.sub); h += '<label>Sujet<select data-fex>' + B.map(function (x) { return '<option value="' + esc(x.id) + '"' + (f.ex === x.id ? ' selected' : '') + '>' + esc(x.label.replace(/^Contrôle( de synthèse)? — /, '')) + ' (' + x.durationMin + ' min)</option>'; }).join('') + '</select></label>';
    }
    h += '<label>Titre affiché aux élèves<input type="text" data-ftitle maxlength="80" placeholder="Ex. Devoir n°2 — Suites et limites" value="' + esc(f.title || '') + '"></label>';
    h += '<label>À composer avant<input type="datetime-local" data-fdue value="' + esc(f.due || '') + '"></label>';
    h += '<label style="display:flex;gap:8px;align-items:center;font-weight:600;color:inherit"><input type="checkbox" data-frank' + (f.rank ? ' checked' : '') + '> Montrer le classement et le podium aux élèves</label>';
    h += '<div class="bcc-row"><button class="bcc-go" type="button" data-fpub>Publier le contrôle</button><span class="bcc-s">Une seule tentative par élève · chronomètre · photo de la copie</span></div></div>';
    return h;
  }
  function wire(el) {
    var ctx = el._ctx, s = S(ctx.code), f = s.form, q = function (sel) { return el.querySelectorAll(sel); };
    q('[data-cnew]').forEach(function (b) { b.addEventListener('click', function () { if (s.form) { s.form = null; paint(el); return; }
      var t = new Date(Date.now() + 3 * 864e5); t.setHours(20, 0, 0, 0); s.form = { sub: 'maths', src: 'var', chs: [], ex: '', title: '', rank: true, due: new Date(t - t.getTimezoneOffset() * 6e4).toISOString().slice(0, 16) }; paint(el); loadDeps().then(function () { if (el.isConnected) paint(el); }); }); });
    function keep() { if (!f) return; var ti = el.querySelector('[data-ftitle]'), du = el.querySelector('[data-fdue]'), rk = el.querySelector('[data-frank]'), ex = el.querySelector('[data-fex]'); if (ti) f.title = ti.value; if (du) f.due = du.value; if (rk) f.rank = rk.checked; if (ex) f.ex = ex.value; }
    q('[data-fsub]').forEach(function (b) { b.addEventListener('click', function () { keep(); f.sub = b.getAttribute('data-fsub'); f.chs = []; f.ex = ''; paint(el); }); });
    q('[data-fsrc]').forEach(function (b) { b.addEventListener('click', function () { keep(); f.src = b.getAttribute('data-fsrc'); paint(el); }); });
    q('[data-fch]').forEach(function (b) { b.addEventListener('click', function () { keep(); var c = +b.getAttribute('data-fch'), i = f.chs.indexOf(c); if (i >= 0) f.chs.splice(i, 1); else f.chs.push(c); paint(el); }); });
    q('[data-fpub]').forEach(function (b) { b.addEventListener('click', function () { keep(); publish(el, b); }); });
    q('[data-cv]').forEach(function (b) { b.addEventListener('click', function () { s.view = b.getAttribute('data-cv'); paint(el); }); });
  }
  /* barème de chaque question + empreinte de son corrigé : le serveur note ces questions lui-même */
  function plain(h) { var d = document.createElement('div'); d.innerHTML = String(h || ''); return (d.textContent || d.innerText || '').replace(/\s+/g, ' ').trim(); }
  async function sha(t) { var b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(t))); return Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join('').slice(0, 32); }
  async function gradeSpec(x) {
    try { if (!x || !x.sections || !(window.crypto && crypto.subtle)) return null; var qs = {}, total = 0;
      for (var si = 0; si < x.sections.length; si++) { var qq = x.sections[si].questions || []; for (var qi = 0; qi < qq.length; qi++) { var m = +qq[qi].points || 0; if (!(m > 0)) continue; qs[si + '-' + qi] = { m: m, h: await sha(plain(qq[qi].correction)) }; total += m; } }
      return Object.keys(qs).length ? { qs: qs, total: Math.round(total * 100) / 100 } : null; } catch (e) { return null; }
  }
  function publish(el, btn) {
    var ctx = el._ctx, s = S(ctx.code), f = s.form, V = window.BrioVariants, doc;
    if (f.src === 'var') {
      if (!f.chs.length) { ctx.toast('Choisis au moins un chapitre.'); return; }
      var seed = Math.floor(Math.random() * 2147483000) + 1, gens = V.plan(f.sub, f.chs, seed, { points: 20, max: 4 }), x = V.build(f.sub, null, seed, { gens: gens, points: 20 });
      if (!x) { ctx.toast('Génération impossible.'); return; }
      var names = f.chs.map(function (c) { var o = chs(f.sub).filter(function (k) { return k.id === c; })[0]; return o ? o.t : ''; }).filter(Boolean);
      doc = { src: 'var', subject: f.sub, vref: { subject: f.sub, gens: gens, seed: seed, points: 20 }, chs: f.chs.slice(0, 20), dur: x.durationMin, title: (f.title || 'Contrôle — ' + names.join(', ')).slice(0, 80) };
    } else {
      var ex = bankList(f.sub).filter(function (x) { return x.id === f.ex; })[0] || bankList(f.sub)[0]; if (!ex) { ctx.toast('Aucun sujet.'); return; }
      doc = { src: 'bank', subject: f.sub, examId: ex.id, dur: ex.durationMin, title: (f.title || ex.label).slice(0, 80) };
    }
    doc.due = f.due ? new Date(f.due).getTime() : 0; doc.rank = !!f.rank; doc.closed = false; doc.by = ctx.me ? ctx.me.uid : ''; doc.t = Date.now();
    btn.disabled = true;
    gradeSpec(f.src === 'var' ? x : ex).then(function (sp) { if (sp) { doc.qs = sp.qs; doc.total = sp.total; } return C(ctx.code).add(doc); }).then(function () { s.form = null; ctx.toast('🏆 Contrôle publié.'); try { ctx.announce && ctx.announce('🏆 Nouveau contrôle : ' + doc.title + (doc.due ? ' — ' + fmtDue(doc.due).toLowerCase() : '') + '. Ouvre l’onglet « Devoirs » pour composer.'); } catch (e) {} refresh(el); })
      .catch(function (e) { btn.disabled = false; ctx.toast(ctx.errMsg ? ctx.errMsg(e) : 'Erreur'); });
  }
  function hist(st) {
    var mx = Math.max.apply(null, st.bins.map(function (b) { return b.c; }).concat([1]));
    return '<div class="bcc-hist">' + st.bins.map(function (b) { return '<div class="bcc-bar"><small>' + (b.c || '') + '</small><i class="' + (b.b <= 10 ? 'lo' : '') + '" style="height:' + Math.round(b.c / mx * 86) + '%"></i></div>'; }).join('') + '</div>'
      + '<div class="bcc-hx">' + st.bins.map(function (b) { return '<span>' + b.a + '–' + (b.b >= 20 ? 20 : b.b) + '</span>'; }).join('') + '</div>';
  }
  function podium(rk) { var col = ['#d4a017', '#9aa4b2', '#c07a3a'], ord = [1, 0, 2], h = [74, 96, 58];
    return '<div class="bcc-pod">' + ord.map(function (i) { var r = rk[i]; if (!r) return ''; return '<div class="bcc-pd"><div class="nm">' + ['🥇', '🥈', '🥉'][i] + ' ' + esc(r.name || 'Élève') + '</div><div class="c" style="background:' + col[i] + ';height:' + h[ord.indexOf(i)] + 'px">' + fr(r.n20) + '</div></div>'; }).join('') + '</div>'; }
  function detail(el, aid) {
    var ctx = el._ctx, s = S(ctx.code), x = (s.list || []).filter(function (k) { return k.id === aid; })[0], prof = ctx.prof;
    if (!x) { s.view = null; paint(el); return; }
    var link = 'examens.html?ctrl=' + encodeURIComponent(ctx.code + ':' + aid), mine = s.my[aid], now = Date.now(), open = !x.closed && !(x.due && x.due < now);
    var h = '<div class="bcc"><button class="bcl-back" type="button" data-cb>‹ Tous les contrôles</button><div class="bcc-h"><div><b>' + (SUBJ[x.subject] || {}).ic + ' ' + esc(x.title) + '</b><br><small>' + (x.src === 'var' ? '🎲 Sujet inédit (le même pour toute la classe)' : '📚 Banque') + (x.dur ? ' · ⏱ ' + x.dur + ' min' : '') + ' · ' + esc(x.closed ? 'Clôturé' : fmtDue(x.due)) + '</small></div></div><div class="bcc-d" data-cd><p class="bcc-s">Chargement des résultats…</p></div></div>';
    el.innerHTML = h; el.querySelector('[data-cb]').addEventListener('click', function () { s.view = null; paint(el); });
    var D = el.querySelector('[data-cd]');
    function render(list) {
      if (!el.isConnected) return;
      var rk = ranking(list || []), st = stats(list || []), out = '';
      if (prof) {
        out += '<div class="bcc-row"><a class="bcc-go sec" href="' + link + '&review=1" target="_blank" rel="noopener">📖 Sujet et corrigé</a><button class="bcc-go sec" type="button" data-crank>' + (x.rank ? '🙈 Masquer le classement aux élèves' : '🏆 Montrer le classement aux élèves') + '</button>'
          + (x.closed ? '<button class="bcc-go sec" type="button" data-copen>🔓 Rouvrir</button>' : '<button class="bcc-go sec" type="button" data-cclose>🔒 Clôturer</button>') + '<button class="bcc-go danger" type="button" data-cdel>Supprimer</button></div>';
        if (!st.n) out += '<p class="bcc-s">Aucune copie rendue pour l’instant (' + ((ctx.members || []).length) + ' élèves inscrits).</p>';
        else {
          out += '<div class="bcc-kpi"><div class="bcc-k"><b>' + st.n + '/' + ((ctx.members || []).length || st.n) + '</b><span>copies</span></div><div class="bcc-k"><b>' + fr(st.avg) + '</b><span>moyenne /20</span></div><div class="bcc-k"><b>' + fr(st.med) + '</b><span>médiane</span></div><div class="bcc-k"><b>' + fr(st.min) + ' – ' + fr(st.max) + '</b><span>min – max</span></div><div class="bcc-k"><b>' + Math.round(st.pass / st.n * 100) + ' %</b><span>≥ 10/20</span></div></div>';
          out += '<div class="bcc-s" style="font-weight:800;color:inherit">Répartition des notes</div>' + hist(st);
          var ce = commonErrors(list, 3);
          if (ce.length) out += '<div class="bcc-s" style="font-weight:800;color:inherit;margin-top:12px">⚠️ Les erreurs les plus fréquentes — à reprendre en classe</div><ul class="bcc-err">' + ce.map(function (e) { return '<li>' + esc(e.q) + '<small>' + e.n + ' élève' + (e.n > 1 ? 's' : '') + ' · ' + fr(e.lost) + ' pt' + (e.lost > 1 ? 's' : '') + ' perdus au total' + (e.sec ? ' · ' + esc(e.sec) : '') + '</small></li>'; }).join('') + '</ul>';
          out += '<div class="bcc-s" style="font-weight:800;color:inherit;margin-top:12px">🏆 Classement</div>' + podium(rk) + table(rk, null);
          var miss = (ctx.members || []).filter(function (m) { return !(list || []).some(function (r) { return r.uid === m.uid; }); });
          if (miss.length) out += '<p class="bcc-s">Pas encore rendu : ' + miss.slice(0, 40).map(function (m) { return esc(m.name || 'Élève'); }).join(', ') + '</p>';
        }
      } else {
        if (mine) {
          var me = rk.filter(function (r) { return r.uid === ctx.me.uid; })[0];
          out += '<div class="bcc-me">Ta note : <b>' + fr(mine.n20) + ' / 20</b> · ' + esc(mine.mention || mentionOf(mine.n20)) + (me && x.rank ? '<br>Tu es <b>' + me.rank + (me.rank === 1 ? 'er' : 'e') + '</b> sur ' + rk.length : '') + '</div>';
          out += '<div class="bcc-row"><a class="bcc-go sec" href="' + link + '&review=1">📖 Revoir le corrigé</a></div>';
          if (x.rank && st.n) out += '<div class="bcc-kpi"><div class="bcc-k"><b>' + fr(st.avg) + '</b><span>moyenne de la classe</span></div><div class="bcc-k"><b>' + fr(st.max) + '</b><span>meilleure note</span></div><div class="bcc-k"><b>' + st.n + '</b><span>copies</span></div></div>' + podium(rk) + table(rk, ctx.me.uid);
          else if (!x.rank) out += '<p class="bcc-s">Le professeur n’a pas activé le classement pour ce contrôle.</p>';
        } else if (open) out += '<p class="bcc-s">Conditions d’un vrai devoir : <b>' + (x.dur || 60) + ' minutes</b>, une seule tentative, sans cours. Rédige sur ta feuille, puis photographie ta copie : Brio la corrige et transmet ta note au professeur.</p><div class="bcc-row"><a class="bcc-go" href="' + link + '">▶ Composer maintenant</a></div>';
        else out += '<p class="bcc-s">Ce contrôle est clos.</p>';
      }
      D.innerHTML = out; wireDetail();
    }
    function table(rk, me) { var L = me ? rk.slice(0, 10) : rk; var mr = me ? rk.filter(function (r) { return r.uid === me; })[0] : null; if (mr && L.indexOf(mr) < 0) L = L.concat([mr]);
      return '<table class="bcc-tab"><thead><tr><th>Rang</th><th>Élève</th><th>Note</th><th>Mention</th></tr></thead><tbody>' + L.map(function (r) { return '<tr class="' + (r.uid === me ? 'me' : '') + '"><td>' + r.rank + '</td><td>' + esc(r.name || 'Élève') + '</td><td class="n">' + fr(r.n20) + '/20' + (!me ? (r.srv ? (r.nv ? ' <small class="bcc-nv" title="Questions corrigées sans vérification du serveur (IA de secours) : regarde sa copie">⚠ ' + r.nv + ' non vérifiée' + (r.nv > 1 ? 's' : '') + '</small>' : ' <small title="Toutes les notes ont été vérifiées par le serveur">🔒</small>') : ' <small class="bcc-nv" title="Note envoyée avant la vérification par le serveur">⚠ ancienne version</small>') : '') + '</td><td>' + esc(r.mention || mentionOf(r.n20)) + '</td></tr>'; }).join('') + '</tbody></table>'; }
    function wireDetail() {
      function upd(o, msg) { C(ctx.code).doc(aid).update(o).then(function () { for (var k in o) x[k] = o[k]; ctx.toast(msg); detail(el, aid); }).catch(function (e) { ctx.toast(ctx.errMsg ? ctx.errMsg(e) : 'Erreur'); }); }
      var a = D.querySelector('[data-crank]'); if (a) a.addEventListener('click', function () { upd({ rank: !x.rank }, x.rank ? 'Classement masqué aux élèves.' : 'Classement visible par les élèves.'); });
      var b = D.querySelector('[data-cclose]'); if (b) b.addEventListener('click', function () { upd({ closed: true }, 'Contrôle clôturé.'); });
      var c = D.querySelector('[data-copen]'); if (c) c.addEventListener('click', function () { upd({ closed: false }, 'Contrôle rouvert.'); });
      var d = D.querySelector('[data-cdel]'); if (d) d.addEventListener('click', function () { if (!confirm('Supprimer ce contrôle et toutes les notes des élèves ?')) return;
        var R = C(ctx.code).doc(aid).collection('res'); R.limit(300).get().then(function (q) { var ps = []; q.forEach(function (doc) { ps.push(doc.ref.delete()); }); return Promise.all(ps); }).then(function () { return C(ctx.code).doc(aid).delete(); })
          .then(function () { s.list = s.list.filter(function (k) { return k.id !== aid; }); s.view = null; ctx.toast('Contrôle supprimé.'); paint(el); }).catch(function (e) { ctx.toast(ctx.errMsg ? ctx.errMsg(e) : 'Erreur'); }); });
    }
    if (prof) loadRes(ctx, aid).then(render);
    else if (mine && x.rank) C(ctx.code).doc(aid).collection('res').limit(300).get().then(function (q) { var a = []; q.forEach(function (d) { var o = d.data(); o.uid = d.id; a.push(o); }); render(a); }).catch(function () { render([Object.assign({ uid: ctx.me.uid }, mine)]); });
    else render(mine ? [Object.assign({ uid: ctx.me.uid }, mine)] : []);
  }
  window.BrioClasseCtrl = Object.assign({ mount: mount, loadDeps: loadDeps }, PURE);
})(typeof window !== 'undefined' ? window : this);
