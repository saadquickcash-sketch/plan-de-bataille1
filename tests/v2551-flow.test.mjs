/* v255.1 — parcours dans la VRAIE page (IA SIMULÉE) : P0 de production + suites, logique, réflexion en direct, figures natives.
   Attendus calculés à la main. */
import { chromium, start, page, OUT } from './harness/lib.mjs'; import fs from 'fs';
const TO = +process.env.TEST_TIMEOUT_MS || 420000; const killer = setTimeout(() => { console.log('FAIL délai global dépassé'); process.exit(1); }, TO); fs.mkdirSync(OUT + 'v2551', { recursive: true });
const PORT = +(process.argv[2] || 8976), site = await start(PORT); const b = await chromium.launch(); let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const CRIT = '## 1. Domaine\nf est un polynôme, définie sur ℝ.\n\n## 2. Dérivée\nOn développe : $f\'(x) = 3x^2 + 2,52x - 1,3431$. On résout $f\'(x) = 0$ : $\\Delta = 22,47$, donc $x_1 = -1,5433$ et $x_2 = 0,37$.\n\n## 3. Variations\nf est croissante sur $]-\\infty ; -1,5433]$, décroissante sur $[-1,5433 ; 0,37]$ puis croissante. Le maximum vaut environ 2,40 en $x = -1,5433$.\n\n## 4. Courbe et tangente\nLa courbe touche l’axe des abscisses en 0,37.';
let mode = 'ok';
async function fresh() { const pg = await page(b, PORT, { w: 1100, h: 900, dpr: 1 }); pg.setDefaultTimeout(15000); const S = { errs: [], calls: 0, ext: 0, t: [] }; pg.on('pageerror', e => S.errs.push(e.message));
  await pg.route(/puter\.com|pollinations\.ai/, async r => { S.ext++; if (mode === 'hang') return; r.abort(); });
  await pg.route('**/api/chat', async r => { const j = JSON.parse(r.request().postData() || '{}'), u = (j.messages || []).filter(m => m.role === 'user').map(m => String(m.content)).slice(-1)[0] || '';
    if (/titre court/.test(u)) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ reply: 'Titre' }) });
    S.calls++; S.t.push(Date.now()); if (mode === 'hang') return;   /* le serveur ne répond jamais */
    if (mode === 'slow') await new Promise(res => setTimeout(res, 2500));
    const rep = /0\.37/.test(u) ? CRIT : /parabole/.test(u) ? 'Le coefficient de x² est positif : la parabole est tournée vers le haut.' : 'Réponse simple.';
    await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ reply: rep, fin: 'stop' }) }); });
  await pg.addInitScript(() => { window.__fb = { apps: [1], auth: () => ({ currentUser: { getIdToken: async () => 'tok-0123456789abcdefghij' } }) }; Object.defineProperty(window, 'firebase', { get() { return window.__fb; }, set(v) {}, configurable: true }); });
  await pg.goto(`http://localhost:${PORT}/index.html`); await pg.waitForTimeout(900); await pg.evaluate(() => { window.PB_isPremium = () => true; window.PB_openTutor(); }); await pg.waitForTimeout(300); return { pg, S }; }
const idle = async pg => { await pg.waitForFunction(() => !document.querySelector('#chatSend.is-stop, #cfSend.is-stop, .cp-typing, .cb-cur, .brio-think'), null, { timeout: 60000 }).catch(() => {}); await pg.waitForTimeout(900); };
const ask = async (pg, q, wait = true) => { await idle(pg); await pg.evaluate(() => document.getElementById('cfNew').click()); await pg.waitForTimeout(300); const t0 = Date.now(); await pg.evaluate(q => window.PB_ASK(q), q); if (wait) { await pg.waitForTimeout(400); await idle(pg); } return Date.now() - t0; };
const last = pg => pg.evaluate(() => { const ms = [...document.querySelectorAll('.cp-msg.ai:not(.brio-think)')].filter(x => x.offsetParent), m = ms[ms.length - 1]; return m ? { txt: m.innerText.replace(/\s+/g, ' '), html: m.innerHTML, src: (m.querySelector('.msg-src') || {}).textContent || '', figs: [...m.querySelectorAll('.bv-fig')].map(f => (f.dataset.kind || '') + ':' + (f.dataset.status || '')), sliders: m.querySelectorAll('.bv-fig input[type=range]').length, tables: m.querySelectorAll('table').length, del: m.querySelectorAll('del').length, steps: m.querySelectorAll('.brio-trace li').length } : null; });
const badge = pg => pg.evaluate(() => { const e = [...document.querySelectorAll('*')].find(x => x.children.length === 0 && /^IA (Premium|gratuite)/.test(x.textContent.trim())); return e ? e.textContent.trim() : ''; });
const { pg, S } = await fresh();

/* P0-1 : physique déterministe (question unique, le cas des 176 s) — serveur IA EN PANNE : la réponse doit être locale et immédiate */
mode = 'hang'; const e0 = S.ext; let ms = await ask(pg, 'Un solide de masse 2 kg se déplace horizontalement sur 4 m. Une force motrice de 2 N agit dans le sens du déplacement, un frottement de 10 N s’oppose au mouvement. Vitesse initiale 3 m/s. Calcule la vitesse finale.'); let A = await last(pg);
ok(S.calls === 0 && S.ext === e0 && ms < 8000 && A && /1,125 m/.test(A.txt) && /v = 0 m\/s/.test(A.txt), 'P0-1 physique : réponse locale en ' + (ms / 1000).toFixed(1) + ' s, 0 appel IA (même serveur en panne) — avant : 176,6 s');
ok(A && A.figs.some(f => /scene:ok/.test(f)) && A.sliders >= 5, 'P0-1 simulation native conservée (' + A.figs.join(',') + ', ' + A.sliders + ' curseurs)');
await pg.screenshot({ path: OUT + 'v2551/physique-locale.png' });

/* P0-3 : budget temporel global — serveur muet ET secours muets : fin de demande dans le budget, badge intact */
await pg.evaluate(() => window.PB_aiBudget.set(5000, 2500)); const c0 = S.calls; ms = await ask(pg, 'Raconte-moi une anecdote sur Newton.'); A = await last(pg); const bd = await badge(pg);
ok(ms < 12000 && A && /délai|budget/i.test(A.txt) && S.calls === c0 + 1, 'P0-3 serveur muet : fin en ' + (ms / 1000).toFixed(1) + ' s (budget 5 s + marge), 1 seul appel, cause affichée');
ok(bd === 'IA Premium', 'P0-3 badge toujours « ' + bd + ' » (aucun secours annoncé à tort)');
await pg.evaluate(() => { window.PB_aiBudget.set(60000, 25000); window.PB_breaker.reset(); });

/* P0-2 : points critiques — le texte du modèle annonce −1,5433 ; tableau/faits : −1,21 et 0,37 */
mode = 'ok'; await ask(pg, 'Étudie la fonction f(x) = (x-0.37)^2(x+2) : dérivée et variations.'); A = await last(pg);
ok(A && !/1,5433/.test(A.txt) && /−1,21/.test(A.txt) && /0,37/.test(A.txt), 'P0-2 −1,5433 éliminé PARTOUT (dérivée ET variations, conséquences comprises) ; points critiques −1,21 et 0,37');
ok(A && A.del === 0 && !/✓ ?\./.test(A.txt.replace(/✓ Vérifié/g, '')) && /parties « 2\. Dérivée », « 3\. Variations » corrigées/.test(A.txt), 'P0-2 réponse cohérente : sections recalculées, aucune marque dans le texte, une seule note');
await pg.screenshot({ path: OUT + 'v2551/points-critiques.png' });

/* LIVE THINKING : pendant l'attente du modèle, le panneau montre les objectifs réels du graphe */
mode = 'slow'; await ask(pg, 'Soit f(x) = x^2 - 4x + 3. 1) Résous f(x) = 0. 2) Explique pourquoi la parabole est tournée vers le haut.', false);
await pg.waitForFunction(() => document.querySelector('.brio-think .bt-graph:not([hidden]) li'), null, { timeout: 6000 }).catch(() => {}); await pg.waitForTimeout(300);
const L = await pg.evaluate(() => { const t = document.querySelector('.brio-think'); return t ? { g: [...t.querySelectorAll('.bt-graph li')].map(li => li.className + '|' + li.textContent), head: (t.querySelector('.bt-ghead') || {}).textContent } : null; });
await pg.screenshot({ path: OUT + 'v2551/reflexion-direct.png' });
ok(L && L.g.length === 2 && /bt-g-ok\|✓Q1/.test(L.g[0]) && /bt-g-modele\|✎Q2/.test(L.g[1]) && /1 \/ 2 objectifs traité par Brio · 1 en rédaction/.test(L.head), 'LIVE : pendant l’appel IA, « Q1 résolution ✓ » et « Q2 ✎ rédaction » affichés (' + JSON.stringify(L && L.g) + ')');
await idle(pg); mode = 'ok';

/* SUITES : réponse locale, valeurs exactes, figure des termes */
await ask(pg, 'Soit (u_n) la suite définie par u_0 = 5 et u_{n+1} = 0,5u_n + 1. 1) Calcule u_1, u_2 et u_3. 2) On pose v_n = u_n - 2. Montre que (v_n) est géométrique. 3) En déduire u_n en fonction de n. 4) Détermine la limite de (u_n).'); A = await last(pg);
ok(A && /u_1 = 7\/2/.test(A.txt) && /u_3 = 19\/8/.test(A.txt) && /raison 1\/2/.test(A.txt) && /u_n = 2 \+ 3 × \(1\/2\)\^n/.test(A.txt) && /converge vers 2/.test(A.txt) && /Calcul Brio/.test(A.src), 'SUITES : u₁ = 7/2, u₃ = 19/8, (vₙ) géométrique de raison 1/2, uₙ = 2 + 3·(1/2)ⁿ, limite 2 — sans IA');
ok(A && A.figs.some(f => /plot:ok/.test(f)), 'SUITES : nuage des premiers termes et limite tracés depuis les résultats (' + A.figs.join(',') + ')');
await pg.screenshot({ path: OUT + 'v2551/suite.png' });

/* LOGIQUE : table de vérité, contre-exemple */
await ask(pg, '1) Dresse la table de vérité de « P ⇒ (Q ou non P) ». 2) L\'énoncé ∀x ∈ ℝ, x² ≥ x est-il vrai ?'); A = await last(pg);
ok(A && A.tables >= 1 && /3 valuation\(s\) sur 4/.test(A.txt) && /FAUX : contre-exemple x = 1\/4/.test(A.txt), 'LOGIQUE : table de vérité rendue (3/4 vraies) ; « ∀x, x² ≥ x » FAUX, contre-exemple x = 1/4');

/* figures depuis le DAG : tangente et solutions */
await ask(pg, 'Soit f(x) = (x^2-3x+2)/(x+1). 1) Donne l\'équation de la tangente au point d\'abscisse 0. 2) Résous f(x) = 0.'); A = await last(pg);
ok(A && A.figs.filter(f => /plot:ok/.test(f)).length >= 2 && /y = −5x \+ 2/.test(A.txt), 'FIGURES : tangente en 0 et solutions tracées depuis les résultats vérifiés (' + A.figs.join(',') + ')');
ok(!S.errs.length, 'aucune erreur JavaScript ' + S.errs.join(' | '));
console.log(pass + ' PASS / ' + fail + ' FAIL'); clearTimeout(killer); await b.close(); site.close && site.close(); process.exit(fail ? 1 : 0);
