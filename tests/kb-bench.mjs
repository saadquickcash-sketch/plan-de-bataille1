/* Brio Knowledge — banc d'essai documentaire (vraie page, aucun modèle appelé).
   Compare l'ancienne recherche (agRetrieve, v246) et BrioKnowledge.search (v247) :
   A. 70 requêtes rédigées à la main (dev / validation séparés) : Recall@1/3/5 au niveau du chapitre, MRR, précision du type de passage, statuts « ambigu » / « faible ».
   B. Questions de la banque de QCM comme requêtes (chapitre étiqueté par l'auteur des QCM), QCM retirés des deux index pour éviter qu'une question se retrouve elle-même. */
import { OUT as __OUT } from './harness/paths.mjs';
import { chromium, start, page } from './harness/lib.mjs'; import fs from 'fs';
const site = await start(8982); const b = await chromium.launch(); const pg = await page(b, 8982, { w: 900, h: 700, dpr: 1 });
await pg.goto('http://localhost:8982/index.html'); await pg.waitForTimeout(1500);
const Q = JSON.parse(fs.readFileSync(new URL('./bench/kb-queries.json', import.meta.url), 'utf8')).queries;
const R = await pg.evaluate(async (Q) => { const K = window.BrioKnowledge, S = window.EDU_SUBJECTS, B2 = window.__brio2; const t0 = Date.now(); await K.ready(); const load = Date.now() - t0;
  const nt = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^(physique|chimie)\s+—\s+/, '').trim();
  const chOfTitle = (t, s) => { const T = nt(t); for (const k in S) { if (s && k !== s) continue; const i = (S[k].chapters || []).findIndex(c => nt(c) === T); if (i >= 0) return k + ':' + i; } return null; };
  const rankOf = (chs, want) => { for (let i = 0; i < chs.length; i++) if (want.indexOf(chs[i]) >= 0) return i + 1; return 0; };
  const M = () => ({ n: 0, r1: 0, r3: 0, r5: 0, mrr: 0, prec: 0, precN: 0, ms: [] });
  const out = { load, hand: { dev: { old: M(), new: M() }, val: { old: M(), new: M() } }, status: { dev: [0, 0], val: [0, 0], falseLow: [0, 0] }, fails: [], qcm: {} };
  for (const q of Q) { const set = q.set;
    if (q.status) { const r = K.searchLoaded(q.q, { k: 5, intent: q.intent }); out.status[set][1]++; if (r.status === q.status) out.status[set][0]++; else out.fails.push(q.id + ' statut ' + r.status + ' ≠ ' + q.status); continue; }
    const want = [q.chapter].concat(q.alt || []);
    /* ancienne recherche : la vraie fonction agRetrieve de v246 */
    window._pbSrc = null; let a0 = performance.now(); B2.retrieve(q.q); const oldMs = performance.now() - a0; const oldCh = (window._pbSrc || []).map(x => chOfTitle(x.title, x.subj)); const ro = rankOf(oldCh, want), O = out.hand[set].old;
    O.n++; O.ms.push(oldMs); if (ro === 1) O.r1++; if (ro && ro <= 3) O.r3++; if (ro && ro <= 5) O.r5++; if (ro) O.mrr += 1 / ro;
    const it = window.BrioCore.intent(q.q, {}); a0 = performance.now(); const r = K.searchLoaded(q.q, { k: 5, intent: q.intent, subject: it.subject || undefined, chapter: it.chapter || undefined }); const nMs = performance.now() - a0; const nCh = r.results.map(x => x.chapter), rn = rankOf(nCh, want), N = out.hand[set].new;
    N.n++; N.ms.push(nMs); if (rn === 1) N.r1++; if (rn && rn <= 3) N.r3++; if (rn && rn <= 5) N.r5++; if (rn) N.mrr += 1 / rn;
    N.precN++; if (r.results.slice(0, 3).some(x => want.indexOf(x.chapter) >= 0 && q.kinds.indexOf(x.kind) >= 0)) N.prec++;
    out.status.falseLow[1]++; if (r.status === 'faible' || r.status === 'vide') { out.status.falseLow[0]++; }
    if (rn !== 1) out.fails.push(q.id + ' [' + set + '] « ' + q.q + ' » → ' + (nCh.slice(0, 3).join(', ') || '∅') + ' (attendu ' + want.join('/') + ', ancien : ' + (oldCh.slice(0, 3).join(', ') || '∅') + ')'); }
  /* B — banque de QCM : requête = question ; vérité = chapitre de la question */
  const QZ = window.EDU_QUIZ, C = window.EDU_CARDS || {};
  const oldKB = []; Object.keys(C).forEach(k => (C[k] || []).forEach(cd => { const ti = S[k].chapters[cd.ch] || ''; oldKB.push({ s: k, ch: k + ':' + cd.ch, title: ti, norm: nt(ti + ' ' + cd.f + ' ' + cd.b) }); }));
  const STOP = ['pour','avec','dans','cette','comment','quel','quelle','quels','quelles','est','les','des','une','the','and','que','qui','sur','mon','mes','moi','toi','ton','ta','tes','plus','fais','donne','explique','peux','veux','dois','elle','vous','nous','par','pas','aux','ce','ca','ceci','cela'];
  const oldSearch = (query) => { query = nt(query); const toks = query.split(/[^a-z0-9]+/).filter(w => w.length >= 4 && STOP.indexOf(w) < 0); if (!toks.length) return []; const sc = [];
    oldKB.forEach(e => { let s = 0; toks.forEach(t => { if (e.norm.indexOf(t) >= 0) s += nt(e.title).indexOf(t) >= 0 ? 2 : 1; }); if (s > 0) sc.push({ e, s }); }); sc.sort((a, b2) => b2.s - a.s); if (!sc.length) return []; const mx = sc[0].s; let top = sc.filter(x => x.s >= Math.max(2, mx - 1)).slice(0, 5); if (!top.length) top = sc.slice(0, 3); return top.map(x => x.e.ch); };
  for (const k of Object.keys(QZ)) { const L = QZ[k] || []; const A = out.qcm[k] = { dev: { old: M(), new: M() }, val: { old: M(), new: M() } };
    L.forEach((q, j) => { if (!q || !q.q) return; const set = j % 2 ? 'val' : 'dev', want = [k + ':' + q.ch], text = q.q;
      const oc = oldSearch(text), ro = rankOf(oc, want), O = A[set].old; O.n++; if (ro === 1) O.r1++; if (ro && ro <= 3) O.r3++; if (ro && ro <= 5) O.r5++; if (ro) O.mrr += 1 / ro;
      const r = K.searchLoaded(text, { k: 5, intent: 'cours', kinds: ['intro', 'intuition', 'definition', 'propriete', 'exemple', 'piege', 'fiche', 'cours', 'flashcard', 'exercice', 'serie', 'examen'] }), rn = rankOf(r.results.map(x => x.chapter), want), N = A[set].new;
      N.n++; if (rn === 1) N.r1++; if (rn && rn <= 3) N.r3++; if (rn && rn <= 5) N.r5++; if (rn) N.mrr += 1 / rn; }); }
  return out; }, Q);
const f = (x, n) => n ? (Math.round(x / n * 1000) / 10) + ' %' : '—', P = (M) => 'R@1 ' + f(M.r1, M.n) + ' · R@3 ' + f(M.r3, M.n) + ' · R@5 ' + f(M.r5, M.n) + ' · MRR ' + (M.n ? (M.mrr / M.n).toFixed(3) : '—') + (M.precN ? ' · précision du type @3 ' + f(M.prec, M.precN) : '') + ' (n=' + M.n + ')';
const med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1].toFixed(2) : '—'; }, p95 = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor(s.length * .95)].toFixed(2) : '—'; };
console.log('chargement de l’index (8 matières) :', R.load, 'ms');
for (const set of ['dev', 'val']) { console.log('\n=== Requêtes manuelles — ' + set); console.log('ancienne :', P(R.hand[set].old), '· latence méd.', med(R.hand[set].old.ms), 'ms'); console.log('nouvelle :', P(R.hand[set].new), '· latence méd.', med(R.hand[set].new.ms), 'ms, p95', p95(R.hand[set].new.ms), 'ms');
  console.log('statuts attendus (ambigu / faible) :', R.status[set][0] + '/' + R.status[set][1]); }
console.log('requêtes normales marquées « faible » à tort :', R.status.falseLow[0] + '/' + R.status.falseLow[1]);
console.log('\n=== Banque de QCM (requête = question) — validation (indices impairs)');
const tot = { old: { n: 0, r1: 0, r3: 0, r5: 0, mrr: 0 }, new: { n: 0, r1: 0, r3: 0, r5: 0, mrr: 0 } };
for (const k in R.qcm) { const v = R.qcm[k].val; ['old', 'new'].forEach(w => ['n', 'r1', 'r3', 'r5', 'mrr'].forEach(z => tot[w][z] += v[w][z])); console.log(k.padEnd(9), 'ancienne', P(v.old), '| nouvelle', P(v.new)); }
console.log('TOTAL    ', 'ancienne', P(tot.old), '| nouvelle', P(tot.new));
if (R.fails.length) console.log('\nnon trouvés en 1re position :\n  ' + R.fails.join('\n  '));
fs.mkdirSync(__OUT + 'v247', { recursive: true }); fs.writeFileSync(__OUT + 'v247/kb-bench.json', JSON.stringify(R, null, 1));
await b.close(); site.close();
