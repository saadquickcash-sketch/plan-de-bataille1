/* Brio Knowledge — construction de l'index documentaire (à relancer quand un contenu change) :
     node tools/kb-build.mjs
   Lit les VRAIES ressources du site dans un navigateur (revision.html, data.js, exercices, examens, cours HG/éducation islamique),
   les découpe selon leur STRUCTURE pédagogique (définition, propriété, exemple, piège, méthode, exercice + corrigé…)
   et écrit knowledge/kb-<matière>.json + knowledge/manifest.json. Aucun contenu n'est réécrit : seulement extrait. */
import fs from 'fs'; import crypto from 'crypto'; import http from 'http'; import path from 'path'; import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');   /* npm i playwright (une fois) */
const ROOT = new URL('..', import.meta.url).pathname, OUT = ROOT + 'knowledge/';
const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css' };
const site = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(8981);
const b = await chromium.launch(); const pg = await b.newPage();
await pg.route('**/__kb.html', r => r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><meta charset="utf-8"><body></body>' }));
await pg.goto('http://localhost:8981/__kb.html');
for (const f of ['data.js', 'exos_maths.js', 'exos_pc.js', 'examens-sciences.js', 'controles-maths.js', 'controles-pc.js', 'data/regionaux-fr.js', 'data/regionaux-ar.js', 'data/regionaux-hg.js', 'data/regionaux-ei.js',
  'hg-data-1.js', 'hg-data-2.js', 'hg-data-3.js', 'hg-data-4.js', 'hg-data-5.js', 'isl-data-1.js', 'isl-data-2.js', 'isl-data-3.js', 'isl-data-4.js', 'isl-data-5.js', 'isl-data-6.js', 'brio-intel.js']) { await pg.addScriptTag({ url: '/' + f }).catch(e => console.log('script', f, e.message)); }
const units = await pg.evaluate(async () => {
  const S = window.EDU_SUBJECTS, U = [], doc = new DOMParser().parseFromString(await (await fetch('/revision.html')).text(), 'text/html');
  const clean = s => String(s || '').replace(/\u00a0/g, ' ').replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').replace(/\n{2,}/g, '\n').trim();
  const txt = el => { const c = el.cloneNode(true); c.querySelectorAll('.katex').forEach(k => { const a = k.querySelector('annotation'); k.replaceWith(document.createTextNode(a ? ' $' + a.textContent.trim() + '$ ' : k.textContent)); });
    c.querySelectorAll('button,script,style,svg,.lz-actions,.pmark-wrap,.fiche-top,.fiche-foot,.fiche-src,.kori-ic,.kori-h small').forEach(x => x.remove()); c.querySelectorAll('span.vec').forEach(v => v.replaceWith(document.createTextNode(v.textContent + '\u20d7'))); c.querySelectorAll('span.vddot').forEach(v => v.replaceWith(document.createTextNode(v.textContent + '\u0308'))); c.querySelectorAll('span.vhat').forEach(v => v.replaceWith(document.createTextNode(v.textContent + '\u0302')));   /* notations : la flèche de vecteur, les points et le chapeau font partie du SENS */
    c.querySelectorAll('sup').forEach(x => x.replaceWith(document.createTextNode('^(' + x.textContent + ')'))); c.querySelectorAll('sub').forEach(x => x.replaceWith(document.createTextNode('_' + x.textContent)));
    c.querySelectorAll('li').forEach(li => li.insertAdjacentText('afterbegin', '\n• ')); c.querySelectorAll('p,div,h3,h4,h5,br,tr').forEach(x => x.insertAdjacentText('afterend', '\n')); return clean(c.textContent); };
  const htmlTxt = h => { const d = document.createElement('div'); d.innerHTML = String(h || ''); return txt(d); };
  const notions = el => [...new Set([...el.querySelectorAll('b,strong')].map(x => clean(x.textContent)).filter(x => x.length >= 3 && x.length <= 60 && !/^[\d\s.,:;!?❓⚠]+$/.test(x) && !/[.:]$/.test(x) && !/^(d[ée]finition|propri[ée]t[ée]|th[ée]or[èe]me|exemple|remarque|m[ée]thode|attention|erreur fr[ée]quente|exercice\s*\d*|correction|solution|indice)\b/i.test(x)))].slice(0, 8);
  const title = (k, i) => String((S[k] && S[k].chapters[i]) || '').replace(/^(Physique|Chimie)\s+—\s+/, '');
  const lang = k => (S[k] && S[k].lang) || 'fr';
  const add = (o) => { if (!o.x || o.x.length < 25) return; U.push(o); };
  const KIND = { 'lz-intro': 'intro', kori: 'intuition', kdef: 'definition', kprop: 'propriete', kex: 'exemple', kwarn: 'piege', fiche: 'fiche', 'se-ex': 'exercice' };
  /* 1. cours de revision.html : découpe par blocs pédagogiques ; le texte libre est regroupé sous son intertitre */
  doc.querySelectorAll('[id^="lz-"]').forEach(sec => { const m = sec.id.match(/^lz-([a-z]+)-(\d+)$/); if (!m) return; const k = m[1], i = +m[2], link = 'revision.html#' + sec.id; let head = '', buf = [], o = 0;
    const flush = () => { const x = clean(buf.join('\n')); if (x.length >= 60) add({ s: k, c: i, k: 'cours', t: head || title(k, i), n: [], x, h: link, st: 'publie', l: lang(k), o: o++, src: 'revision' }); buf = []; };
    [...sec.children].forEach(el => { const cl = (el.classList.contains('se-ex') ? 'se-ex' : null) || [...el.classList].find(c => KIND[c]) || (el.tagName === 'SECTION' && el.classList.contains('kori') ? 'kori' : null);
      if (/^H[2-5]$/.test(el.tagName)) { flush(); head = clean(el.textContent); return; }
      if (el.tagName === 'DETAILS' && el.classList.contains('corr')) { const last = U[U.length - 1]; if (last && last.s === k && last.c === i && last.k === 'exercice' && !last.cor) { last.cor = txt(el).replace(/^(Correction|Corrigé|Voir la correction)\s*/i, ''); return; } }
      if (!cl && (el.classList.contains('fiche-src') || el.querySelector('.fiche'))) { flush(); add({ s: k, c: i, k: 'fiche', t: 'L’essentiel — ' + title(k, i), n: [], x: txt(el.querySelector('.fiche') || el), h: link, st: 'publie', l: lang(k), o: o++, src: 'revision' }); return; }
      if (cl === 'kprop' && /^\s*Exercice\b/i.test(el.textContent)) { flush(); add({ s: k, c: i, k: 'exercice', t: head || title(k, i), n: [], x: txt(el), h: link, st: 'publie', l: lang(k), o: o++, src: 'revision' }); return; }
      if (cl) { flush(); if (cl === 'se-ex') { const q = el.querySelector('.se-q'), co = el.querySelector('.corr'); add({ s: k, c: i, k: 'exercice', t: head || title(k, i), n: notions(el), x: txt(q || el), cor: co ? txt(co) : '', h: link, st: 'publie', l: lang(k), o: o++, src: 'revision' }); return; }
        const tt = el.querySelector('.kori-h b, .fiche-title'); add({ s: k, c: i, k: KIND[cl], t: (tt && clean(tt.textContent)) || head || title(k, i), n: notions(el), x: txt(el), h: link, st: 'publie', l: lang(k), o: o++, src: 'revision' }); return; }
      if (el.classList.contains('lz-list') || el.tagName === 'P' || el.tagName === 'UL' || el.tagName === 'OL' || el.tagName === 'TABLE' || el.tagName === 'DIV') buf.push(txt(el)); });
    flush(); });
  /* 2. cours d'histoire-géographie et d'éducation islamique (fichiers chargés à la demande par le site) */
  [['hg', window.BRIO_HG], ['islam', window.BRIO_ISL]].forEach(([k, st]) => { if (!st) return; Object.keys(st).forEach(ix => { const d = st[ix]; if (!d) return; const i = +ix, link = 'revision.html#lz-' + k + '-' + i; let o = 1000;
    if (U.some(u => u.s === k && u.c === i && u.x.length > 400)) return;   /* déjà présent dans revision.html */
    const box = document.createElement('div'); box.innerHTML = String(d.body || d.html || ''); let head = d.t || title(k, i), buf = [];
    const flush = () => { const x = clean(buf.join('\n')); if (x.length >= 60) add({ s: k, c: i, k: 'cours', t: head, n: [], x, h: link, st: 'publie', l: 'ar', o: o++, src: k + '-data' }); buf = []; };
    if (d.intro && d.intro.p) add({ s: k, c: i, k: 'intro', t: d.t || title(k, i), n: [], x: htmlTxt(d.intro.p) + (d.intro.q ? '\n• ' + d.intro.q.join('\n• ') : ''), h: link, st: 'publie', l: 'ar', o: o++, src: k + '-data' });
    [...box.children].forEach(el => { if (/^H[2-5]$/.test(el.tagName)) { flush(); head = clean(el.textContent); } else buf.push(txt(el)); }); flush(); }); });
  /* 3. fiches mémo (flashcards) et QCM (question + explication) */
  const C = window.EDU_CARDS || {}, Q = window.EDU_QUIZ || {};
  Object.keys(C).forEach(k => (C[k] || []).forEach((cd, j) => add({ s: k, c: cd.ch, k: 'flashcard', t: title(k, cd.ch), n: [], x: clean(cd.f) + '\n→ ' + clean(cd.b), h: 'flashcards.html', st: 'publie', l: lang(k), o: 5000 + j, src: 'flashcards' })));
  Object.keys(Q).forEach(k => (Q[k] || []).forEach((q, j) => { if (!q || !q.q) return; add({ s: k, c: q.ch, k: 'qcm', t: title(k, q.ch), n: [], x: clean(q.q) + (q.choices ? '\nRéponse : ' + clean(q.choices[q.ok]) : '') + (q.ex ? '\n' + clean(q.ex) : ''), h: 'qcm.html', st: 'publie', l: lang(k), o: 7000 + j, src: 'qcm', qi: j }); }));
  /* 4. séries d'exercices (énoncé + indice + correction) */
  const X = window.PB_EXOS || {}; Object.keys(X).forEach(ti => { let k = null, i = -1; Object.keys(S).forEach(sk => { const ix = (S[sk].chapters || []).indexOf(ti); if (ix >= 0) { k = sk; i = ix; } }); if (!k) return;
    (X[ti] || []).forEach((e, j) => add({ s: k, c: i, k: 'exercice', t: title(k, i) + ' — ' + (e.niv || 'exercice'), n: [], x: htmlTxt(e.en) + (e.hint ? '\nIndice : ' + htmlTxt(e.hint) : ''), cor: htmlTxt(e.sol), h: 'revision.html#lz-' + k + '-' + i, st: 'publie', l: lang(k), o: 9000 + j, src: 'exercices' })); });
  /* 5. examens : chaque question avec son barème ; énoncé officiel ≠ corrigé proposé */
  (window.PB_EXAMS || []).forEach(e => (e.sections || []).forEach((sct, si) => (sct.questions || []).forEach((q, qi) => { const k = e.subject, chs = sct.ch || e.chapters || []; let c = chs.length ? chs[0] : -1;
    let ci = 0; if (c < 0 && window.BrioIntel && (k === 'maths' || k === 'pc')) { const g = window.BrioIntel.chapterOf(String(q.q || '') + ' ' + (sct.titre || ''), k); if (g) { c = +g.split(':')[1]; ci = 1; } }   /* chapitre DÉDUIT par mots-clés, signalé (ci) */
    add({ s: k, c: c, ci: ci || undefined, k: 'examen', t: e.label + ' — ' + (sct.titre || 'partie ' + (si + 1)), n: [], x: htmlTxt(q.qHtml || q.q), pts: q.points, cor: htmlTxt(q.correction), h: 'examens.html', st: e.official ? 'officiel' : 'publie', cst: e.official ? (e.corrigeOfficiel ? 'officiel' : 'propose') : 'publie', l: e.lang || lang(k), o: 11000 + si * 100 + qi, src: e.id }); })));
  return U; });
units.forEach(u => { if (u.k === 'cours' && /^Brio\nPlateforme de r[ée]vision/.test(u.x) && /S[ée]rie d'exercices/.test(u.x.slice(0, 200))) { u.k = 'serie'; u.t = 'Série d’exercices — ' + u.t; u.x = u.x.replace(/^Brio\nPlateforme de r[ée]vision[^\n]*\n/, ''); } });
/* identifiants STABLES (matière:chapitre:type:empreinte du contenu) et version par unité */
const shards = {}, seen = new Set(); let dup = 0;
units.forEach(u => { const h = crypto.createHash('sha1').update(u.s + '|' + u.k + '|' + u.x).digest('hex'); if (seen.has(h)) { dup++; return; } seen.add(h);
  u.id = u.s + ':' + u.c + ':' + u.k + ':' + h.slice(0, 8); u.v = h.slice(0, 6); (shards[u.s] = shards[u.s] || []).push(u); });
const man = { v: 1, built: new Date().toISOString().slice(0, 10), shards: {} };
for (const k of Object.keys(shards)) { const L = shards[k].sort((a, b) => a.c - b.c || a.o - b.o), body = JSON.stringify({ v: 1, s: k, units: L });
  fs.writeFileSync(OUT + 'kb-' + k + '.json', body); man.shards[k] = { units: L.length, bytes: Buffer.byteLength(body), v: crypto.createHash('sha1').update(body).digest('hex').slice(0, 10), kinds: L.reduce((a, u) => (a[u.k] = (a[u.k] || 0) + 1, a), {}) }; }
fs.writeFileSync(OUT + 'manifest.json', JSON.stringify(man, null, 1));
console.log(JSON.stringify(man, null, 1)); console.log('doublons retirés :', dup);
await b.close(); site.close();
