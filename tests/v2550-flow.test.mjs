/* v255.0.1 — parcours dans la VRAIE page (IA SIMULÉE, réponses fausses exprès) pour chaque défaut de l'audit corrigé dans BrioReason.
   Attendus calculés à la main. */
import { chromium, start, page, OUT } from './harness/lib.mjs'; import fs from 'fs';
const TO = +process.env.TEST_TIMEOUT_MS || 360000; const killer = setTimeout(() => { console.log('FAIL délai global dépassé'); process.exit(1); }, TO); fs.mkdirSync(OUT + 'v2550', { recursive: true });
const PORT = +(process.argv[2] || 8974), site = await start(PORT); const b = await chromium.launch(); let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const REP = { arret: '## 1) Vitesse\nOn trouve $v = 2$ m/s.\n## 2) Énergie\n$E_c = 4$ J.\n## 3) Travail\n$W(\\vec F) = 2 \\times 4 = 8$ J.', trou: '## 1) Domaine\nf est définie sur ℝ privé de 1.\n## 2) Valeur\nEn simplifiant, f(1) = 2.', tangente: 'Pour quelle abscisse veux-tu la tangente ?', many: 'Voici les calculs.' };
async function fresh() { const pg = await page(b, PORT, { w: 1100, h: 900, dpr: 1 }); pg.setDefaultTimeout(15000); const S = { errs: [], calls: [] }; pg.on('pageerror', e => S.errs.push(e.message));
  await pg.route(/puter\.com|pollinations\.ai/, r => r.abort());
  await pg.route('**/api/chat', async r => { const j = JSON.parse(r.request().postData() || '{}'), msgs = j.messages || [], u = msgs.filter(m => m.role === 'user').map(m => String(m.content)).slice(-1)[0] || '';
    if (/titre court/.test(u)) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ reply: 'Titre' }) });
    S.calls.push({ u: u.slice(0, 80), sys: msgs.filter(m => m.role === 'system').map(m => String(m.content)).join('\n') });
    const rep = /frottement de 10 N/.test(u) ? REP.arret : /\(x\^2-1\)\/\(x-1\)/.test(u) ? REP.trou : /tangente à la courbe de f\./.test(u) ? REP.tangente : REP.many;
    await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ reply: rep, fin: 'stop' }) }); });
  await pg.addInitScript(() => { window.__fb = { apps: [1], auth: () => ({ currentUser: { getIdToken: async () => 'tok-0123456789abcdefghij' } }) }; Object.defineProperty(window, 'firebase', { get() { return window.__fb; }, set(v) {}, configurable: true }); });
  await pg.goto(`http://localhost:${PORT}/index.html`); await pg.waitForTimeout(900); await pg.evaluate(() => { window.PB_isPremium = () => true; window.PB_openTutor(); }); await pg.waitForTimeout(300); return { pg, S }; }
const idle = async pg => { await pg.waitForFunction(() => !document.querySelector('#chatSend.is-stop, #cfSend.is-stop, .cp-typing, .cb-cur'), null, { timeout: 40000 }).catch(() => {}); await pg.waitForTimeout(1100); };
const ask = async (pg, q) => { await idle(pg); await pg.evaluate(() => document.getElementById('cfNew').click()); await pg.waitForTimeout(300); await pg.evaluate(q => window.PB_ASK(q), q); await pg.waitForTimeout(500); await idle(pg); };
const last = pg => pg.evaluate(() => { const ms = [...document.querySelectorAll('.cp-msg.ai:not(.brio-think)')].filter(x => x.offsetParent), m = ms[ms.length - 1]; return m ? { txt: m.innerText.replace(/\s+/g, ' '), src: (m.querySelector('.msg-src') || {}).textContent || '', del: m.querySelectorAll('del').length } : null; });
const { pg, S } = await fresh();
/* 1. arrêt avant la fin, 2 questions → tout prouvé → réponse locale */
await ask(pg, 'Un solide de masse 2 kg se déplace horizontalement sur 4 m. Une force motrice de 2 N agit dans le sens du déplacement, un frottement de 10 N s\'oppose. Sa vitesse initiale est 3 m/s. 1) Calcule la vitesse finale. 2) Calcule son énergie cinétique finale.');
let A = await last(pg); ok(S.calls.length === 0 && A && /s’arrête après 1,125 m/.test(A.txt) && /v = 0 m\/s/.test(A.txt) && /Ec = 0 J/.test(A.txt) && !/Ec = −23 J(?! < 0)/.test(A.txt) && /donnerait Ec = −23 J < 0 : impossible/.test(A.txt), '1. arrêt à 1,125 m, v = 0, Ec = 0, sans IA (avant : Ec = −23 J)');
await pg.screenshot({ path: OUT + 'v2550/arret-local.png' });
/* 2. même énoncé + W(F) sur 4 m → modèle appelé avec l'arrêt ; sa vitesse fausse corrigée */
const n0 = S.calls.length; await ask(pg, 'Un solide de masse 2 kg se déplace horizontalement sur 4 m. Une force motrice de 2 N agit dans le sens du déplacement, un frottement de 10 N s\'oppose. Sa vitesse initiale est 3 m/s. 1) Calcule la vitesse finale. 2) Calcule son énergie cinétique finale. 3) Calcule le travail de la force motrice.');
A = await last(pg); const sys2 = (S.calls[n0] || {}).sys || '';
ok(S.calls.length === n0 + 1 && /s’arrête après 1,125 m/.test(sys2) && /DONNÉES INCOHÉRENTES/.test(sys2), '2. le modèle reçoit l’arrêt et l’objet sans sens (W(F) sur 4 m)');
ok(A && /v=0m\/s/.test(A.txt.replace(/\s+/g, '')) && !/v=2m\/s/.test(A.txt.replace(/\s+/g, '').replace(/\(Q1:2→0\)/, '')) && A.del === 0, '2. « v = 2 m/s » du modèle remplacé par 0 m/s avant affichage');
/* 3. discontinuité amovible : « f(1) = 2 » du modèle remplacé */
const n1 = S.calls.length; await ask(pg, 'Soit f(x) = (x^2-1)/(x-1). 1) Donne le domaine de f. 2) Calcule f(1).'); A = await last(pg);
ok(S.calls.length === n1 + 1 && /n’existe pas/.test(S.calls[n1].sys), '3. le modèle reçoit « f(1) n’existe pas »');
ok(A && /f\(1\) n’existe pas \(1 ∉ D\)/.test(A.txt) && !/f\(1\) = 2/.test(A.txt.replace(/\(Q2[^)]*\)/, '')), '3. « f(1) = 2 » du modèle remplacé avant affichage');
/* 4. tangente sans abscisse : rien d'inventé, le modèle doit demander */
const n2 = S.calls.length; await ask(pg, 'Soit f(x) = x^2 + 1. 1) Donne l\'équation de la tangente à la courbe de f. 2) Calcule f(1).'); A = await last(pg);
ok(S.calls.length === n2 + 1 && /abscisse du point de tangence non précisée/.test(S.calls[n2].sys) && A && !/y = 1\b/.test(A.txt), '4. tangente sans abscisse : le modèle est informé, aucune tangente en 0 inventée');
/* 5. racine double : réponse locale exacte */
await ask(pg, 'Soit f(x) = (x-0.123)^2. 1) Combien de solutions l\'équation f(x) = 0 admet-elle ? 2) Calcule f(1).'); A = await last(pg);
ok(A && /exactement 1 solution/.test(A.txt) && /Calcul Brio/.test(A.src) && /preuve exacte/.test(A.txt), '5. (x − 0,123)² = 0 : exactement 1 solution, preuve exacte affichée');
/* 6. cache : f puis g, présentation propre à chaque requête */
await ask(pg, 'Soit f(x) = x^2. 1) Calcule f(2). 2) Calcule f(3).'); await ask(pg, 'Soit g(x) = x^2. 1) Calcule g(2). 2) Calcule g(3).'); A = await last(pg);
ok(A && /g\(2\) = 4/.test(A.txt) && /g\(3\) = 9/.test(A.txt) && !/\bf\(2\)/.test(A.txt), '6. g(x) = x² : « g(2) = 4 », jamais « f(2) » repris du cache');
/* 7. 70 calculs : jamais une réponse locale « complète » */
const n3 = S.calls.length; await ask(pg, 'Soit f(x) = x^2 + 1. ' + Array.from({ length: 35 }, (_, i) => `${i + 1}) Calcule f(${i + 1}) et f(${-(i + 1)}).`).join(' ')); A = await last(pg);
ok(S.calls.length === n3 + 1 && /NON TRAITÉS par Brio/.test(S.calls[n3].sys), '7. 70 calculs : budget dépassé → modèle appelé, 10 calculs signalés « non traités »');
ok(!S.errs.length, 'aucune erreur JavaScript ' + S.errs.join(' | '));
console.log(pass + ' PASS / ' + fail + ' FAIL'); clearTimeout(killer); await b.close(); site.close && site.close(); process.exit(fail ? 1 : 0);
