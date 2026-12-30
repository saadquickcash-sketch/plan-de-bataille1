/* v255 — Deep Reasoning Engine dans la VRAIE page (IA SIMULÉE : réponses volontairement fausses, attendus calculés à la main).
   Vérifie : réponse locale sans appel IA, résultats vérifiés imposés au modèle, auto-correction AVANT affichage (rien de barré),
   données incohérentes signalées, coupe-circuit (aucune tentative cumulée), Classic inchangé, badge Premium stable. */
import { OUT as __OUT } from './harness/paths.mjs';
import { chromium, start, page } from './harness/lib.mjs'; import fs from 'fs';
const TO = +process.env.TEST_TIMEOUT_MS || 420000; const killer = setTimeout(() => { console.log('FAIL délai global dépassé'); process.exit(1); }, TO); const OUT = __OUT + 'v255/out/'; fs.mkdirSync(OUT, { recursive: true });
const PORT = +(process.argv[2] || 8971), site = await start(PORT); const b = await chromium.launch(); let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const P1 = 'Soit f(x) = (x^2-3x+2)/(x+1). 1) Donne le domaine de f. 2) Calcule f\'(x). 3) En déduire les variations de f. 4) Donne l\'équation de la tangente à la courbe au point d\'abscisse 0. 5) Résous f(x) = 0.';
const P3 = 'Un solide de masse 0,5 kg est lâché sans vitesse initiale d\'une hauteur de 20 m. On prend g = 9,8 N/kg. 1) Calcule son énergie potentielle initiale. 2) Calcule sa vitesse en arrivant au sol en négligeant les frottements. 3) En réalité la vitesse mesurée au sol est 18 m/s : calcule le travail des frottements.';
const P4 = 'Un solide de masse 2 kg glisse sur un plan incliné d\'un angle de 30° par rapport à l\'horizontale. Il part du repos et parcourt 4 m le long du plan. On prend g = 10 N/kg. 1) Calcule le travail du poids. 2) En négligeant les frottements, calcule la vitesse au bas du plan. 3) La vitesse réellement mesurée est 5 m/s : calcule le travail de la force de frottement puis l\'intensité de cette force supposée constante. Explique chaque étape.';
const P5 = 'Un solide de masse 1 kg tombe d\'une hauteur de 5 m sans vitesse initiale, g = 10 N/kg. La vitesse mesurée au sol est 12 m/s. Calcule le travail des frottements et explique.';
const P6 = 'Soit f(x) = x^2 - 4x + 3. 1) Résous f(x) = 0. 2) Explique pourquoi la parabole est tournée vers le haut.';
/* réponses simulées du modèle — FAUSSES exprès */
const REP4 = '## 1) Travail du poids\n$W(\\vec P) = m g h = 2 \\times 10 \\times 2 = 40$ J.\n\n## 2) Vitesse sans frottement\nPar le théorème de l\'énergie cinétique, $v = 6{,}9$ m/s.\n\n## 3) Frottements\n$E_c = 25$ J donc $W(\\vec f) = 25 - 40 = -12$ J, et $f = 3$ N.';
const REP5 = 'Le travail des frottements vaut $W(\\vec f) = 22$ J.';
const REP6 = '## 1) Résolution\nLe discriminant vaut 4, donc $S = \\{1 ; 4\\}$.\n\n## 2) Parabole\nLe coefficient de x² est positif (a = 1 > 0) : la parabole est tournée vers le haut.';
let mode = 'ok';
async function fresh() { const pg = await page(b, PORT, { w: 1100, h: 900, dpr: 1 }); pg.setDefaultTimeout(15000); const S = { errs: [], calls: [], ext: 0 }; pg.on('pageerror', e => S.errs.push(e.message));
  await pg.route(/puter\.com|pollinations\.ai/, r => { S.ext++; r.abort(); });
  await pg.route('**/api/chat', async r => { const body = JSON.parse(r.request().postData() || '{}'); const msgs = body.messages || []; const u = msgs.filter(m => m.role === 'user').map(m => typeof m.content === 'string' ? m.content : '').slice(-1)[0] || '';
    if (/titre court/.test(u)) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ reply: 'Conversation' }) });
    S.calls.push({ u: u.slice(0, 80), sys: msgs.filter(m => m.role === 'system').map(m => String(m.content)).join('\n'), chars: JSON.stringify(msgs).length });
    if (mode === 'down') return r.fulfill({ status: 502, contentType: 'application/json', headers: { 'X-Brio-Version': '255' }, body: JSON.stringify({ error: 'Toutes les IA configurées sont momentanément indisponibles. clé#1 : HTTP 500' }) });
    const rep = /plan incliné/.test(u) ? REP4 : /tombe d.une hauteur de 5 m/.test(u) ? REP5 : /x\^2 - 4x \+ 3/.test(u) ? REP6 : 'Réponse simple.';
    await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ reply: rep, fin: 'stop' }) }); });
  await pg.addInitScript(() => { window.__fb = { apps: [1], auth: () => ({ currentUser: { getIdToken: async () => 'tok-0123456789abcdefghij' } }) }; Object.defineProperty(window, 'firebase', { get() { return window.__fb; }, set(v) {}, configurable: true }); });
  await pg.goto(`http://localhost:${PORT}/index.html`); await pg.waitForTimeout(900); await pg.evaluate(() => { window.PB_isPremium = () => true; window.PB_openTutor(); }); await pg.waitForTimeout(300); return { pg, S }; }
const idle = async pg => { await pg.waitForFunction(() => !document.querySelector('#chatSend.is-stop, #cfSend.is-stop, .cp-typing, .cb-cur'), null, { timeout: 40000 }).catch(() => {}); await pg.waitForTimeout(1200); };
const ask = async (pg, q) => { await idle(pg); const t0 = Date.now(); await pg.evaluate(q => window.PB_ASK(q), q); await pg.waitForTimeout(500); await idle(pg); return Date.now() - t0; };
const last = pg => pg.evaluate(() => { const ms = [...document.querySelectorAll('.cp-msg.ai:not(.brio-think)')].filter(x => x.offsetParent), m = ms[ms.length - 1]; return m ? { txt: m.innerText.replace(/\s+/g, ' '), del: m.querySelectorAll('del').length, figs: m.querySelectorAll('.bv-fig').length, refus: m.querySelectorAll('.bv-fig[data-status=refusee]').length, steps: [...m.querySelectorAll('.brio-trace li')].map(li => li.textContent), src: (m.querySelector('.msg-src') || {}).textContent || '' } : null; });
const badge = pg => pg.evaluate(() => { const e = [...document.querySelectorAll('*')].find(x => x.children.length === 0 && /^IA (Premium|gratuite)/.test(x.textContent.trim())); return e ? e.textContent.trim() : ''; });

/* 1. P1 (5 questions dépendantes) → tout est vérifié : réponse locale, AUCUN appel IA */
{ const { pg, S } = await fresh(); const e0 = S.ext; const ms = await ask(pg, P1); const A = await last(pg);
  ok(S.calls.length === 0 && S.ext === e0, '1. P1 : 0 appel au modèle, 0 service extérieur (' + ms + ' ms)');
  ok(A && /ℝ ∖ \{−1\}/.test(A.txt) && /\(x² \+ 2x − 5\)\/\(x \+ 1\)²/.test(A.txt) && /−1 − √6/.test(A.txt) && /y = −5x \+ 2/.test(A.txt) && /S = \{1 ; 2\}/.test(A.txt), '1. P1 : domaine, dérivée, variations (−1 ± √6), tangente y = −5x + 2, S = {1 ; 2} — attendus à la main');
  ok(A && (A.txt.match(/✓ Vérifié/g) || []).length >= 5 && /Calcul Brio/.test(A.src), '1. P1 : chaque résultat porte sa vérification ; source « Calcul Brio »');
  ok(A && A.steps.some(s => /sous-problème/.test(s)) && A.steps.filter(s => /✓/.test(s)).length >= 4 && A.steps.length >= 8, '1. P1 : réflexion = événements réels du graphe (' + A.steps.length + ' étapes)');
  ok(A && A.figs >= 1 && A.refus === 0, '1. P1 : tableau de variations / courbe calculés et affichés (' + (A && A.figs) + ')');
  await pg.screenshot({ path: OUT + '1-p1-local.png', fullPage: false }); ok(!S.errs.length, '1. aucune erreur JavaScript ' + S.errs.join(' | ')); await pg.close(); }

/* 2. P3 physique en 3 questions → locale : 98 J ; 19,8 m/s ; −17 J */
{ const { pg, S } = await fresh(); await ask(pg, P3); const A = await last(pg);
  ok(S.calls.length === 0 && A && /98 J/.test(A.txt) && /19,8 m\/s/.test(A.txt) && /−17 J/.test(A.txt), '2. P3 : Ep = 98 J, v = 19,8 m/s, W(f) = −17 J, sans IA');
  ok(A && /frottements négligés/.test(A.txt) && /cinématique indépendante/.test(A.txt), '2. P3 : conditions et seconde méthode affichées'); await pg.close(); }

/* 3. P6 : Q2 demande une explication → modèle appelé AVEC les résultats vérifiés ; sa solution fausse est réécrite avant affichage */
{ const { pg, S } = await fresh(); await ask(pg, P6); const A = await last(pg);
  ok(S.calls.length === 1 && /RÉSOLUTION VÉRIFIÉE PAR BRIO/.test(S.calls[0].sys) && /S = \{1 ; 3\}/.test(S.calls[0].sys) && /Questions à rédiger par toi[^\n]*Q2/.test(S.calls[0].sys), '3. P6 : 1 seul appel ; le modèle reçoit S = {1 ; 3} vérifié et la seule question à rédiger');
  const nt = A ? A.txt.replace(/\s+/g, '') : ''; ok(A && /S=\{1;3\}/.test(nt) && !/1;4/.test(nt.replace(/\(Q1:1;4→1;3\)/, '')) && A.del === 0 && /corrigé avant affichage/.test(A.txt), '3. P6 : « S = {1 ; 4} » du modèle remplacé par S = {1 ; 3} AVANT affichage, rien de barré');
  ok(A && /tournée vers le haut/.test(A.txt), '3. P6 : la partie rédigée par le modèle est conservée'); await pg.close(); }

/* 4. P4 « explique » → modèle ; valeurs fausses corrigées dans LEUR question ; valeur juste et donnée intactes */
{ const { pg, S } = await fresh(); await ask(pg, P4); const A = await last(pg);
  ok(S.calls.length === 1 && /W\(P\) = 40 J/.test(S.calls[0].sys) && /6,32 m\/s/.test(S.calls[0].sys), '4. P4 : résultats vérifiés transmis au modèle (W(P) = 40 J, v = 6,32 m/s)');
  const n4 = A ? A.txt.replace(/\s+/g, '').replace(/\(Q2:.*$/, '') : ''; ok(/v=6,32m\/s/.test(n4) && !/6,9/.test(n4) && /=25−40=−15J/.test(n4) && /f=3,75N/.test(n4) && /=2×10×2=40J/.test(n4) && A.del === 0, '4. P4 : 6,9 → 6,32 m/s ; −12 → −15 J ; 3 → 3,75 N ; 40 J inchangé ; rien de barré');
  ok(A && /Q2 : 6,9 → 6,32/.test(A.txt), '4. P4 : la correction est annoncée (question, ancienne → nouvelle valeur)'); await pg.close(); }

/* 5. P5 : données incohérentes ; le modèle ne le dit pas → Brio le signale */
{ const { pg, S } = await fresh(); await ask(pg, P5); const A = await last(pg);
  ok(S.calls.length === 1 && /DONNÉES INCOHÉRENTES/.test(S.calls[0].sys) && A && /incompatibles/.test(A.txt), '5. P5 : W(f) = +22 J > 0 → incohérence transmise au modèle ET affichée'); await pg.close(); }

/* 6. Coupe-circuit : serveur en panne (502 après essai de toutes ses clés) → pas de nouvel essai navigateur ; ouvert après 3 échecs ; badge intact */
{ const { pg, S } = await fresh(); mode = 'down'; const qs = ['Bonjour, une question simple ?', 'Une autre question simple ?', 'Encore une question ?'];
  for (const q of qs) await ask(pg, q); const n3 = S.calls.length; const st = await pg.evaluate(() => window.PB_breaker.state());
  await ask(pg, 'Quatrième question ?'); const n4 = S.calls.length; const A = await last(pg); const bd = await badge(pg);
  ok(n3 === 3, '6. 3 demandes → 3 appels serveur exactement (aucune tentative cumulée navigateur × serveur)');
  ok(st === 'ouvert' && n4 === 3 && A && /coupe-circuit/i.test(A.txt), '6. coupe-circuit ouvert : 4e demande sans appel serveur, cause affichée');
  ok(/^IA Premium/.test(bd), '6. badge toujours « ' + bd + ' » (abonnement non modifié)');
  await pg.evaluate(() => { window.PB_breaker._cfg.openUntil = Date.now() - 1; }); mode = 'ok'; await ask(pg, 'Dis-moi bonjour maintenant ?'); const A2 = await last(pg);
  ok(S.calls.length === 4 && A2 && /Réponse simple/.test(A2.txt) && await pg.evaluate(() => window.PB_breaker.state()) === 'ferme', '6. essai de contrôle réussi → coupe-circuit refermé'); mode = 'ok'; await pg.close(); }

/* 7. Classic : aucun moteur de raisonnement (comportement inchangé) */
{ const { pg, S } = await fresh(); await pg.evaluate(() => window.PB_chatModel.set('classic')); await ask(pg, P6);
  ok(S.calls.length === 1 && !/RÉSOLUTION VÉRIFIÉE/.test(S.calls[0].sys), '7. Classic : le modèle est appelé sans graphe de raisonnement'); await pg.close(); }

console.log(pass + ' PASS / ' + fail + ' FAIL'); clearTimeout(killer); await b.close(); site.close && site.close(); process.exit(fail ? 1 : 0);
