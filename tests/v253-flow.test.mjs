/* v253 — chat professionnel, dans la VRAIE page (IA SIMULÉE) : simulation physique v2, morphing de la forme canonique, légende issue des objets dessinés,
   figure placée au bon passage, réflexion = opérations réelles, traces de routage sans contenu. Délais bornés. */
import { chromium, start, page } from './harness/lib.mjs';
const TO = +process.env.TEST_TIMEOUT_MS || 180000; const killer = setTimeout(() => { console.log('FAIL délai global dépassé'); process.exit(1); }, TO);
const site = await start(8977); const b = await chromium.launch(); let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const pg = await page(b, 8977, { w: 1100, h: 900, dpr: 1 }); const errs = [], reqs = []; pg.on('pageerror', e => errs.push(e.message)); pg.setDefaultTimeout(15000);
await pg.route('**/api/chat', async r => { const body = JSON.parse(r.request().postData() || '{}'); reqs.push(body); const u = (body.messages || []).filter(m => m.role === 'user').map(m => typeof m.content === 'string' ? m.content : '').slice(-1)[0] || '';
  const rep = /titre court/.test(u) ? 'Physique' : /solide/.test(u) ? 'On applique le théorème de l’énergie cinétique entre le départ et l’arrivée.\n\nLa vitesse finale vaut v = 2 m/s.' : /parabole/.test(u) ? 'Commençons par la forme canonique : elle donne directement le sommet.\n\nEnsuite, les variations : f décroît puis croît.\n\nEnfin, le discriminant donne les racines.' : 'Voici.';
  await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ reply: rep }) }); });
await pg.addInitScript(() => { window.__fb = { apps: [1], auth: () => ({ currentUser: { getIdToken: async () => 'tok-0123456789abcdefghij' } }) }; Object.defineProperty(window, 'firebase', { get() { return window.__fb; }, set(v) {}, configurable: true }); });
await pg.goto('http://localhost:8977/index.html'); await pg.waitForTimeout(1000); await pg.evaluate(() => { window.PB_isPremium = () => true; window.PB_openTutor(); }); await pg.waitForTimeout(300);
const idle = async () => { await pg.waitForFunction(() => !document.querySelector('#chatSend.is-stop, #cfSend.is-stop, .cp-typing, .cb-cur'), null, { timeout: 30000 }).catch(() => {}); await pg.waitForTimeout(1200); };
const ask = async q => { await idle(); await pg.evaluate(q => window.PB_ASK(q), q); await pg.waitForTimeout(600); await idle(); };
const LAST = `(() => { const ms = [...document.querySelectorAll('.cp-msg.ai:not(.brio-think)')].filter(x => x.offsetParent); return ms[ms.length - 1]; })()`;
/* 1. physique : simulation v2 */
const Q = 'Un solide de masse 2 kg se déplace horizontalement sur 4 m. Une force motrice de 2 N agit dans le sens du déplacement, un frottement de 10 N s’oppose au mouvement. Vitesse initiale 3 m/s. Calcule la vitesse finale.';
await ask(Q); const n0 = reqs.filter(r => !/titre court/.test(JSON.stringify(r.messages))).length;
const P = await pg.evaluate(f => { const m = eval(f), fig = m && m.querySelector('.bv-fig[data-kind="scene"]'); return fig ? { st: fig.dataset.status, txt: fig.textContent, sl: fig.querySelectorAll('input[type=range]').length, msg: m.textContent } : null; }, LAST);
ok(P && P.st === 'ok' && P.sl >= 5 && /s’arrête AVANT/.test(P.txt) && /distance d’arrêt = 1,125 m/.test(P.txt), 'physique : simulation v2 dans la réponse (5 curseurs), arrêt calculé à 1,125 m');
/* v255.1 : problème déterministe → résolu ENTIÈREMENT en local (plus de rédaction par le modèle, donc plus de valeur fausse à corriger) */
ok(P && n0 === 0 && /v = 0 m\/s/.test(P.msg) && /1,125 m/.test(P.msg) && !/v = 2 m\/s/.test(P.msg), 'physique : résolution locale sans appel IA (v = 0, arrêt à 1,125 m) — v255.1');
const P2 = await pg.evaluate(async f => { const fig = eval(f).querySelector('.bv-fig[data-kind="scene"]'), inp = [...fig.querySelectorAll('input[type=range]')]; const set = async (i, v) => { inp[i].value = v; inp[i].dispatchEvent(new Event('input')); await new Promise(r => setTimeout(r, 90)); }; await set(3, 0); const a = fig.textContent; await set(4, 1); return { a, b: fig.textContent, ms: +fig.dataset.lastMs }; }, LAST);
ok(/accélère/.test(P2.a) && /pas d’arrêt sur le trajet/.test(P2.a) && /v = 4,12/.test(P2.b), 'physique : frottement à 0 → « accélère », plus d’arrêt ; en fin de trajet v = √17 ≈ 4,12 m/s (calcul à la main : Ec = 9 + 2 × 4 = 17 J)');
ok(reqs.filter(r => !/titre court/.test(JSON.stringify(r.messages))).length === n0, 'physique : interactions 100 % locales (0 appel IA)');
/* 2. parabole : forme canonique, légende, placement */
await ask('Étudie la parabole f(x) = x² − 2x − 3 : sommet, variations et racines');
const C = await pg.evaluate(async f => { const m = eval(f), figs = [...m.querySelectorAll('.bv-fig')], canon = figs.find(x => x.dataset.kind === 'morph' && /canonique/i.test(x.textContent)); const order = [...m.querySelectorAll('.bv-fig, p')].map(x => x.classList.contains('bv-fig') ? 'FIG:' + x.dataset.kind : /forme canonique/.test(x.textContent) ? 'P:canon' : /variations/.test(x.textContent) ? 'P:var' : /discriminant/.test(x.textContent) ? 'P:disc' : '').filter(Boolean);
  let fin = ''; if (canon) { const sl = canon.querySelector('input[type=range]'); sl.value = sl.max; sl.dispatchEvent(new Event('input')); await new Promise(r => setTimeout(r, 60)); fin = [...canon.querySelectorAll('svg text')].map(x => x.textContent).join(' '); }
  const sc = figs.find(x => x.dataset.kind === 'scene'), leg = sc ? sc.querySelector('.bv-note:last-of-type, figcaption.bv-note') : null; return { kinds: figs.map(x => x.dataset.kind), order, fin, legend: sc ? [...sc.querySelectorAll('.bv-note')].map(x => x.textContent).join(' | ') : '' }; }, LAST);
ok(C.kinds.includes('morph') && /\(x − 1\)²/.test(C.fin) && /− 4/.test(C.fin), 'parabole : morphing de la forme canonique jusqu’à (x − 1)² − 4 (calcul à la main : x² − 2x − 3 = (x − 1)² − 4)');
ok(!C.kinds.includes('plot') && C.kinds.includes('scene'), 'parabole : pas de courbe en double (la scène à curseurs contient déjà la courbe) ' + C.kinds.join(','));
ok(/S\(1 ; −4\)/.test(C.legend) && /x₁ = −1/.test(C.legend), 'légende construite depuis les objets dessinés (sommet, racines) : ' + C.legend.slice(0, 120));
const iCanonP = C.order.indexOf('P:canon'), iCanonF = C.order.findIndex((x, i) => i > iCanonP && x === 'FIG:morph'), iVarP = C.order.lastIndexOf('P:var'), iVarF = C.order.indexOf('FIG:variations');
ok(iCanonP >= 0 && iCanonF === iCanonP + 1 && iVarF === iVarP + 1, 'figures insérées juste après le passage qu’elles expliquent : ' + C.order.join(' → '));
/* 3. réflexion et traces */
const T = await pg.evaluate(() => { const steps = [...document.querySelectorAll('.cp-msg.ai')].filter(x => x.offsetParent).map(m => m.textContent).join(' '); let tr = []; try { tr = JSON.parse(localStorage.getItem('brio_routes') || '[]'); } catch (_) {} return { steps, tr }; });
ok(/Demande comprise : physique/.test(T.steps) && /Problème de physique résolu par Brio/.test(T.steps), 'réflexion : opérations réellement exécutées (décision du routeur, calcul physSolve), sans phrase inventée');
const tr = T.tr.slice(-2); ok(tr.length === 2 && tr.every(x => x.requestId && x.conversationId && x.intent && x.engine && x.model) && tr[0].intent === 'physique' && tr[1].intent === 'etude', 'traces de routage : requestId, conversationId, modèle, intention, moteur ' + JSON.stringify(tr.map(x => x.intent + ' → ' + x.engine)));
ok(!JSON.stringify(T.tr).includes('solide') && !JSON.stringify(T.tr).includes('parabole'), 'traces de routage : aucun texte de l’élève enregistré');
ok(errs.length === 0, 'aucune erreur JavaScript ' + errs.slice(0, 2).join(' | '));
console.log(pass + ' PASS / ' + fail + ' FAIL'); clearTimeout(killer); await b.close(); site.close(); process.exit(fail ? 1 : 0);
