/* v253 — REPRODUCTION, depuis l'interface réelle, des 7 échecs signalés en v251 (+ composition inédite, téléphone).
   IA SIMULÉE (réponses volontairement imparfaites, comme un vrai modèle) ; résultats attendus établis À LA MAIN, pas par le moteur testé.
   Usage : node tests/v253-repro.test.mjs [port]   — imprime un rapport JSON (trace de routage incluse). */
import { OUT as __OUT } from './harness/paths.mjs';
import { chromium, start, page } from './harness/lib.mjs'; import fs from 'fs';
const PORT = +(process.argv[2] || 8972), TO = +process.env.TEST_TIMEOUT_MS || 240000; const killer = setTimeout(() => { console.log('FAIL délai global dépassé'); process.exit(1); }, TO);
const site = await start(PORT); const b = await chromium.launch(); let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const TRIG = fs.readFileSync(new URL('./bench/scene-trig.json', import.meta.url), 'utf8');
async function fresh(w = 1100, h = 900) { const pg = await page(b, PORT, { w, h, dpr: 1 }); pg.setDefaultTimeout(15000); const S = { errs: [], logs: [], ai: [] }; pg.on('pageerror', e => S.errs.push(e.message)); pg.on('console', m => { const t = m.text(); if (/\[Brio\]/.test(t)) S.logs.push(t); });
  await pg.route('**/api/chat', async r => { const body = JSON.parse(r.request().postData() || '{}'); const u = (body.messages || []).filter(m => m.role === 'user').map(m => typeof m.content === 'string' ? m.content : '').slice(-1)[0] || '', sys = (body.messages || []).filter(m => m.role === 'system').map(m => m.content).join('\n'); S.ai.push(u.slice(0, 80));
    let rep = 'Voici la réponse.';
    if (/titre court/.test(u)) rep = 'Conversation';
    else if (/Premi[eè]re Guerre/i.test(u + sys)) rep = 'Plan de la vidéo :\n1. Les causes (1914)\n2. La guerre des tranchées\n3. Verdun (1916)\n4. L’armistice du 11 novembre 1918\n\nJe peux développer chaque partie si tu veux.';
    else if (/variations/i.test(u)) rep = 'Étudions f.\n\n| x | −∞ | 0 | 2 | +∞ |\n|---|---|---|---|---|\n| f | ↗ | 1 | ↘ | ↗ |\n\nLa fonction admet un maximum.';
    else if (/solide/i.test(u)) rep = 'D’après le théorème de l’énergie cinétique, la vitesse finale vaut v = 1 m/s.';
    else if (/sinus|composition/i.test(u)) rep = 'Le sinus est l’ordonnée du point du cercle.\n\n```brio-visual\n' + TRIG + '\n```';
    await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ reply: rep }) }); });
  await pg.addInitScript(() => { window.__fb = { apps: [1], auth: () => ({ currentUser: { getIdToken: async () => 'tok-0123456789abcdefghij' } }) }; Object.defineProperty(window, 'firebase', { get() { return window.__fb; }, set(v) {}, configurable: true }); });
  await pg.goto(`http://localhost:${PORT}/index.html`); await pg.waitForTimeout(900); await pg.evaluate(() => { window.PB_isPremium = () => true; window.PB_openTutor(); }); await pg.waitForTimeout(300); return { pg, S }; }
const ask = async (pg, q, wait = 1200) => { await pg.waitForFunction(() => !document.querySelector('#chatSend.is-stop, #cfSend.is-stop'), null, { timeout: 30000 }).catch(() => {}); await pg.evaluate(q => window.PB_ASK(q), q); await pg.waitForTimeout(500); await pg.waitForFunction(() => !document.querySelector('#chatSend.is-stop, #cfSend.is-stop, .cp-typing, .cb-cur'), null, { timeout: 30000 }).catch(() => {}); await pg.waitForTimeout(wait); };   /* attend la FIN réelle de la réponse (bouton « Arrêter » disparu) */
const lastAI = pg => pg.evaluate(() => { const ms = [...document.querySelectorAll('.cp-msg.ai:not(.brio-think)')].filter(x => x.offsetParent); const m = ms[ms.length - 1]; return m ? { txt: m.textContent, figs: [...m.querySelectorAll('.bv-fig')].map(f => f.dataset.kind + ':' + f.dataset.status), media: m.classList.contains('bmedia') || !!m.querySelector('.bmedia'), mdTable: !!m.querySelector('table:not(.bv-tab)') && !m.querySelector('.bv-fig table') } : null; });
const report = {};
/* 1 + 2 — étude de fonction : tableau, puis persistance du graphique */
{ const { pg, S } = await fresh(); await ask(pg, 'Étudie les variations de f(x) = (x² + 1)/(x − 1)'); const A = await lastAI(pg);
  /* attendu (calcul à la main) : f(x) = x + 1 + 2/(x − 1) ; f'(x) = 0 ⇔ (x − 1)² = 2 ⇔ x = 1 ± √2 ; f(1 − √2) = 2 − 2√2 (max), f(1 + √2) = 2 + 2√2 (min) */
  const T = (A && A.txt || '').replace(/\s+/g, '');
  ok(A && A.figs.includes('variations:ok') && /1[−-]√2/.test(T) && /2[−-]2√2/.test(T) && /2\+2√2/.test(T), '1. étude de fonction : tableau calculé (1 ± √2, 2 ∓ 2√2)');
  ok(A && !/\|\s*f\s*\|\s*↗\s*\|\s*1/.test(A.txt), '1. le tableau faux du modèle n’est pas affiché');
  const VIS = () => [...document.querySelectorAll('.bv-fig[data-status="ok"]')].filter(x => x.offsetParent).length; const before = await pg.evaluate(VIS);
  await ask(pg, 'Merci. Et que vaut la limite en +∞ ?'); const after1 = await pg.evaluate(VIS);
  const sw = await pg.evaluate(async () => { const n = document.getElementById('cfNew') || document.getElementById('chatNew'); if (!n) return 'pas de bouton'; n.click(); await new Promise(r => setTimeout(r, 500)); const it = [...document.querySelectorAll('.cf-item')].find(x => !/Nouvelle conversation/.test(x.textContent)); if (!it) return 'pas de conversation'; (it.querySelector('.cf-it-t') || it).click(); return 'ok'; }); await pg.waitForTimeout(900);
  const afterSwitch = await pg.evaluate(VIS);
  await pg.reload(); await pg.waitForTimeout(1000); await pg.evaluate(() => { window.PB_isPremium = () => true; window.PB_openTutor(); }); await pg.waitForTimeout(1500);
  const afterReload = await pg.evaluate(VIS);
  report.persist = { before, after1, sw, afterSwitch, afterReload }; ok(before >= 2 && after1 >= before && afterSwitch >= before && afterReload >= before, '2. graphique conservé après un nouveau message, un changement de conversation et un rechargement ' + JSON.stringify(report.persist));
  await pg.close(); }
/* 2 bis — la courbe demandée par « Trace … » (traceur rapide) survit au message suivant et au rechargement */
{ const { pg, S } = await fresh(); await ask(pg, 'Trace la courbe de f(x) = x² − 2x'); const C = () => pg.evaluate(() => [...document.querySelectorAll('.cp-msg.ai')].filter(x => x.offsetParent && /Voici la courbe/.test(x.textContent)).map(m => m.querySelectorAll('canvas, svg.bv-svg').length)[0] || 0);
  const c0 = await C(); await ask(pg, 'Merci !'); const c1 = await C(); await pg.reload(); await pg.waitForTimeout(1000); await pg.evaluate(() => { window.PB_isPremium = () => true; window.PB_openTutor(); }); await pg.waitForTimeout(1500); const c2 = await C();
  report.plotPersist = { c0, c1, c2 }; ok(c0 > 0 && c1 > 0 && c2 > 0, '2 bis. courbe du traceur conservée après un nouveau message et un rechargement ' + JSON.stringify(report.plotPersist)); await pg.close(); }
/* 3 — lien pédagogique : la cible est le chapitre cité, ouvert et visible */
{ const pg = await page(b, PORT, { w: 1100, h: 900, dpr: 1 }); await pg.goto(`http://localhost:${PORT}/revision.html#lz-maths-3`); await pg.waitForTimeout(1800);
  const L = await pg.evaluate(() => { const body = document.getElementById('lz-maths-3'), head = body && body.previousElementSibling, r = body && body.getBoundingClientRect(); return { open: head && head.getAttribute('aria-expanded'), vis: !!(body && body.offsetParent && body.offsetHeight > 50), inView: !!(r && r.top < innerHeight && r.bottom > 0), tab: (document.querySelector('.subject-tab.active,.subject-tab[aria-selected="true"]') || {}).textContent }; });
  report.link = L; ok(L.open === 'true' && L.vis && L.inView, '3. lien « revision.html#lz-maths-3 » : le chapitre « barycentre » est ouvert et à l’écran ' + JSON.stringify(L)); await pg.close(); }
/* 4 — vidéo : la BONNE fonction (référence à l'étude précédente) */
{ const { pg, S } = await fresh(); await ask(pg, 'Étudie f(x) = x² − 4x + 3'); await ask(pg, 'Étudie maintenant g(x) = (x² + 1)/(x − 1)'); await ask(pg, 'Fais-en une vidéo', 2500);
  const d1 = S.logs.filter(l => /dossier vidéo/.test(l)).pop() || '';
  await ask(pg, 'Fais aussi une vidéo de la première fonction étudiée', 2500); const d2 = S.logs.filter(l => /dossier vidéo/.test(l)).pop() || '';
  report.video = { d1, d2, msgs: await pg.evaluate(() => [...document.querySelectorAll('.cp-msg.user')].filter(x => x.offsetParent).map(x => x.textContent.slice(0, 60))), logs: S.logs.filter(l => /route|dossier/.test(l)).map(l => l.slice(0, 120)) }; ok(/\(x² \+ 1\)\/\(x − 1\)|g\(x\)|x\^2 ?\+ ?1/.test(d1) && !/4x/.test(d1), '4. « Fais-en une vidéo » après deux études → g (la dernière) : ' + d1.slice(0, 120));
  ok(/4x|x² − 4x|f\(x\)/.test(d2) && d2 !== d1, '4. « la première fonction étudiée » → f : ' + d2.slice(0, 120)); await pg.close(); }
/* 5 + 6 — physique : jamais « y = 9 » ; arrêt du solide à 1,125 m */
{ const { pg, S } = await fresh(); const P = ['Dessine les forces qui s’exercent sur le solide : poids 20 N, réaction 20 N, frottement 9 N', 'Représente l’énergie cinétique du solide de 9 J', 'Fais une vidéo sur la courbe de f(x) = x² − 4x + 3'];
  const plotted = []; for (const q of P) { await ask(pg, q, 1500); const A = await lastAI(pg); plotted.push(/Voici la courbe/.test(A && A.txt || '') ? 'COURBE' : A && A.media ? 'VIDEO' : 'texte'); }
  report.detect = P.map((q, i) => q.slice(0, 50) + ' → ' + plotted[i]); ok(plotted[0] !== 'COURBE' && plotted[1] !== 'COURBE', '5. demande de physique jamais réduite à une courbe y = 9 : ' + plotted.slice(0, 2).join(', '));
  ok(plotted[2] === 'VIDEO', '5. « vidéo sur la courbe de f » : vidéo, pas le traceur (' + plotted[2] + ')');
  await ask(pg, 'Un solide de masse 2 kg se déplace horizontalement sur 4 m. Une force motrice de 2 N agit dans le sens du déplacement, un frottement de 10 N s’oppose au mouvement. Vitesse initiale 3 m/s. Calcule la vitesse finale.', 2500);
  const A6 = await lastAI(pg); /* attendu (à la main) : ΔEc = (2 − 10)·d ; Ec0 = ½·2·3² = 9 J ⇒ arrêt quand 8·d = 9 ⇒ d = 1,125 m < 4 m : le solide s'arrête avant */
  await ask(pg, 'Un solide de masse 2 kg, vitesse initiale 3 m/s, subit un frottement de 10 N et une force motrice de 2 N sur 4 m. Calcule son énergie cinétique initiale et sa vitesse finale.', 2500); const A6b = await lastAI(pg);
  report.phys2 = (A6b && A6b.txt || '').slice(0, 300); ok(A6b && /1[,.]125\s*m/.test(A6b.txt) && /arr[êe]t/i.test(A6b.txt), '6 bis. énoncé « Ec initiale ET vitesse finale » : pas réduit à « Ec = 9 J », arrêt à 1,125 m (forces dans l’autre ordre)');
  report.phys = (A6 && A6.txt || '').slice(0, 300); ok(A6 && /1[,.]125\s*m/.test(A6.txt) && /arr[êe]t/i.test(A6.txt), '6. le solide s’arrête à 1,125 m (et non « v = 1 m/s »)'); ok(A6 && !/v\s*=\s*1\s*m\/s/.test(A6.txt.replace(/Brio.*?corrig/i, '')) || /corrig|faux|inexact/i.test(A6.txt), '6. la valeur fausse du modèle est retirée ou signalée'); await pg.close(); }
/* 4 ter — une demande envoyée pendant la finalisation de la réponse précédente n'est pas perdue */
{ const { pg, S } = await fresh(); await pg.evaluate(() => window.PB_ASK('Étudie f(x) = x² − 4x + 3')); await pg.waitForTimeout(150); await pg.evaluate(() => window.PB_ASK('Et que vaut f(0) ?')); await pg.waitForTimeout(500);
  await pg.waitForFunction(() => [...document.querySelectorAll('.cp-msg.user')].filter(x => x.offsetParent).length >= 2, null, { timeout: 20000 }).catch(() => {}); const n = await pg.evaluate(() => [...document.querySelectorAll('.cp-msg.user')].filter(x => x.offsetParent).length);
  ok(n === 2, '4 ter. deuxième demande envoyée pendant la réponse : conservée et traitée (' + n + ' messages élève)'); await pg.close(); }
/* 7 — vidéo d'histoire : une vidéo, jamais un plan textuel */
{ const { pg, S } = await fresh(); await ask(pg, 'Fais une vidéo sur la Première Guerre mondiale', 3000); const A = await lastAI(pg); report.histoire = { media: A && A.media, txt: (A && A.txt || '').slice(0, 160) };
  ok(A && A.media, '7. histoire : une carte vidéo est produite même si le modèle répond par un plan textuel'); await pg.close(); }
/* composition inédite + téléphone */
{ const { pg, S } = await fresh(390, 844); await ask(pg, 'Montre-moi une composition : pourquoi le sinus est une ordonnée sur le cercle'); const A = await lastAI(pg);
  const R = await pg.evaluate(async () => { const f = [...document.querySelectorAll('.bv-fig[data-kind="scene"]')].filter(x => x.offsetParent).pop(); if (!f) return null; const sl = f.querySelector('input[type=range]'); sl.value = 2; sl.dispatchEvent(new Event('input')); await new Promise(r => setTimeout(r, 120)); return { up: f.dataset.updated, over: document.documentElement.scrollWidth > innerWidth + 1 }; });
  report.compo = { R, A: A && A.figs, logs: S.logs.slice(-4) }; ok(R && !R.over && R.up !== '0', 'composition inédite (cercle → sinus) sur téléphone : manipulable, aucun débordement'); await pg.close(); }
fs.writeFileSync(process.env.REPORT || __OUT + 'v253/repro-report.json', JSON.stringify(report, null, 1));
console.log(pass + ' PASS / ' + fail + ' FAIL'); clearTimeout(killer); await b.close(); site.close(); process.exit(fail ? 1 : 0);
