/* Banc d'essai Brio Classic vs Brio 2.0 — corpus INDÉPENDANT : la banque de QCM du site (maths + PC, chapitre étiqueté par
   l'auteur des questions ; ces questions n'ont servi à régler ni les mots-clés de chapitre ni les prompts).
   SIMULÉ : aucun vrai modèle n'est appelé. On mesure ce qui ne dépend pas du modèle : rattachement au bon chapitre,
   pertinence des sources fournies, taille du contexte envoyé (coût), stratégie choisie, détection d'erreurs injectées. */
import { OUT as __OUT } from './harness/paths.mjs';
import { chromium, start, page } from './harness/lib.mjs'; import fs from 'fs';
const site = await start(8973); const b = await chromium.launch(); const pg = await page(b, 8973, { w: 900, h: 700, dpr: 1 });
await pg.addInitScript(() => { localStorage.setItem('brio_intel_v1', JSON.stringify({ ev: [{ key: 'pc:2', s: 0, src: 'exam', d: 1.6, t: Date.now() }, { key: 'pc:2', s: .2, src: 'qcm', d: 1, t: Date.now() }, { key: 'maths:9', s: .9, src: 'exam', d: 1.4, t: Date.now() }, { key: 'pc:1', s: .5, src: 'qcm', d: 1, t: Date.now() }], recs: [] })); });
await pg.goto('http://localhost:8973/index.html'); await pg.waitForTimeout(1500);
const R = await pg.evaluate(() => { const Q = window.EDU_QUIZ, SUB = window.EDU_SUBJECTS, I = window.BrioIntel, V = window.BrioVerify, B2 = window.__brio2;
  const nrm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^(physique|chimie)\s+—\s+/, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const out = { n: 0, chap: { ok: 0, none: 0, wrong: 0 }, chapBy: {}, src: { any: 0, top1: 0, top3: 0 }, ctx: { classic: [], b2: [] }, lv: { simple: 0, standard: 0, complexe: 0 }, mut: { clean: 0, fp: 0, injected: 0, caught: 0 } };
  out.half = { reglage: { n: 0, ok: 0 }, controle: { n: 0, ok: 0 } };
  ['maths', 'pc'].forEach(k => (Q[k] || []).forEach((q, qi) => { out.n++; const key = k + ':' + q.ch, text = q.q + ' ' + (q.choices ? q.choices[q.ok] : '');
    const got = I.chapterOf(text); if (got === key) out.chap.ok++; else if (!got) out.chap.none++; else out.chap.wrong++;
    const hf = out.half[qi % 2 ? 'controle' : 'reglage']; hf.n++; if (got === key) hf.ok++;
    const cb = out.chapBy[k] = out.chapBy[k] || { n: 0, ok: 0 }; cb.n++; if (got === key) cb.ok++;
    window._pbSrc = null; const g = B2.retrieve(q.q) || ''; const src = window._pbSrc || [], want = nrm(SUB[k].chapters[q.ch]);
    if (src.length) out.src.any++; const hit = src.map(s => nrm(s.title).indexOf(want) >= 0 || want.indexOf(nrm(s.title)) >= 0 && nrm(s.title).length > 6);
    if (hit[0]) out.src.top1++; if (hit.slice(0, 3).some(Boolean)) out.src.top3++;
    out.ctx.classic.push(g.length); const c = { msgs: [] }; const bl = B2.blocks(c, q.q); out.ctx.b2.push((Array.isArray(bl) ? bl.join('\n') : String(bl || '')).length);
    out.lv[B2.level(q.q)]++;
    const ex = String(q.ex || ''); if (/\d\s*[×x*+\-−/÷]\s*\d[^=]*=\s*-?\d/.test(ex) && !V.check(ex).length) { out.mut.clean++;
      const m = ex.replace(/(=\s*)(-?\d+(?:[.,]\d+)?)(?![\d.,])/, (a, p, n) => { const v = parseFloat(n.replace(',', '.')); return p + String(v === 0 ? 1 : +(v * 10).toFixed(6)).replace('.', ','); });
      if (m !== ex) { out.mut.injected++; if (V.check(m).length) out.mut.caught++; } } }));
  /* faux positifs : explications correctes signalées à tort (= requête de correction inutile, donc coût) */
  ['maths', 'pc', 'svt'].forEach(k => (Q[k] || []).forEach(q => { const ex = String(q.ex || ''); if (/=/.test(ex) && /\d/.test(ex)) { out.mut.fpBase = (out.mut.fpBase || 0) + 1; if (V.check(ex).length) out.mut.fp++; } }));
  const st = a => { const s = a.slice().sort((x, y) => x - y); return { moy: Math.round(a.reduce((x, y) => x + y, 0) / a.length), med: s[s.length >> 1], max: s[s.length - 1] }; };
  out.ctx = { classic: st(out.ctx.classic), b2: st(out.ctx.b2) }; return out; });
console.log(JSON.stringify(R, null, 1)); fs.writeFileSync(__OUT + 'v245/bench-classic-vs-2.json', JSON.stringify(R, null, 1));
await b.close(); site.close();
