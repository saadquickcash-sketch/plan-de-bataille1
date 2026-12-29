/* v250 — chaîne vidéo dans la VRAIE page : intention → dossier → plan local / scénario IA → contrôle → carte vidéo.
   IA SIMULÉE qui répond seulement à ce qu'on lui transmet (comme un vrai modèle sans contexte) : on vérifie ce que Brio lui envoie. */
import { chromium, start, page } from '/home/claude/gen/promo/lib.mjs';
const site = await start(8981); const b = await chromium.launch(); let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
async function session() { const pg = await page(b, 8981, { w: 1100, h: 900, dpr: 1 }); const S = { reqs: [], photos: [], errs: [], logs: [] };
  pg.on('pageerror', e => S.errs.push(e.message)); pg.on('console', m => { if (/\[Brio\]/.test(m.text())) S.logs.push(m.text()); });
  await pg.route(/commons\.wikimedia|upload\.wikimedia/, r => { S.photos.push(r.request().url()); r.abort(); });
  await pg.route('**/api/chat', async r => { const body = JSON.parse(r.request().postData() || '{}'), msgs = body.messages || [], all = JSON.stringify(msgs), sys = msgs.filter(m => m.role === 'system').map(m => m.content).join('\n'), u = msgs.filter(m => m.role === 'user').map(m => typeof m.content === 'string' ? m.content : '').slice(-1)[0] || '';
    S.reqs.push({ feature: (body.opts || {}).feature || '', sys, u, all }); let rep = 'Réponse.';
    if (/Donne UNIQUEMENT un titre court/.test(u)) rep = 'Étude d’une fonction';
    else if (/APPROFONDIS une leçon vidéo/.test(sys)) rep = '## COURS | Bien poser une question\n- Sois précis\nVOIX: Pour bien utiliser un chat, pose une question précise.\n## EXERCICE | Un autre exemple\n- h(x) = 3x² − 12x + 7\nVOIX: Soit h(x) = 3x² − 12x + 7. Cherchons son minimum.\n## QUESTION | À toi de jouer\nQ: Quel est le minimum de h(x) = 3x² − 12x + 7 ?\nA) 1\nB) −5\nC) 7\nD) 2\nRéponse: A\nExplication: le minimum vaut 1.';
    else if (/scénariste pédagogique|SCÉNARIO VIDÉO/.test(sys)) rep = JSON.stringify({ title: 'Vidéo', scenes: [{ kind: 'intro', screenTitle: 'Introduction', narration: 'Nous allons étudier ensemble ce sujet pas à pas, avec des exemples.', visualType: 'photo_cinematic', photo: 'classroom' }, { kind: 'cours', screenTitle: 'Le cœur de la notion', narration: 'Voici l’idée principale, expliquée simplement avec un exemple concret et une conclusion claire.', visualType: 'none' }, { kind: 'cours', screenTitle: 'À retenir', narration: 'Retiens bien ces points : ils reviennent souvent dans les exercices du bac.', visualType: 'none' }] });
    else rep = /x\^?2\s*\+\s*1|x²\s*\+\s*1/.test(all) ? '## Étude de f\n$f(x)=\\dfrac{x^2+1}{x-1}$' : 'Voici une explication.';
    await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ reply: rep }) }); });
  await pg.addInitScript(() => { window.__fb = { apps: [1], auth: () => ({ currentUser: { getIdToken: async () => 'tok-0123456789abcdefghij' } }) }; Object.defineProperty(window, 'firebase', { get() { return window.__fb; }, set(v) {}, configurable: true }); });
  await pg.goto('http://localhost:8981/index.html'); await pg.waitForTimeout(1100); await pg.evaluate(() => { window.PB_isPremium = () => true; window.PB_openTutor(); }); await pg.waitForTimeout(400); S.pg = pg; return S; }
const ask = async (S, q, w = 3200) => { await S.pg.evaluate(q => window.PB_ASK(q), q); await S.pg.waitForTimeout(w); };
const last = S => S.pg.evaluate(() => { const ms = [...document.querySelectorAll('.cp-msg.ai:not(.brio-think)')].filter(x => x.offsetParent), m = ms[ms.length - 1]; const conv = JSON.parse(localStorage.getItem('pb_convos') || '[]'); let media = null; for (const cv of conv) for (const x of cv.msgs || []) if (x.media) media = x.media; return { text: m ? m.textContent.slice(0, 300) : '', card: !!(m && m.classList.contains('bmedia')), head: m && m.querySelector('.bm-head') ? m.querySelector('.bm-head').textContent : '', media }; });
/* A. la demande réelle : « …sur le chat » après une étude dans la conversation */
let S = await session(); await ask(S, 'Étudie la fonction f(x) = (x² + 1)/(x − 1)'); const n0 = S.reqs.length; await ask(S, 'Fais une vidéo approfondie sur le chat', 3500); let L = await last(S);
const vidReq = S.reqs.slice(n0).filter(r => !/Donne UNIQUEMENT un titre court/.test(r.u));
ok(L.card && L.head === 'Étude d’une fonction rationnelle' && L.media && L.media.local === 1 && L.media.dossier.sujet === 'Étude de f(x) = (x² + 1)/(x − 1)', 'REPRODUCTION de la demande : « vidéo approfondie sur le chat » → vidéo sur f(x) = (x² + 1)/(x − 1), titre « Étude d’une fonction rationnelle » (avant : « Chat »)');
ok(vidReq.length === 0 && S.photos.length === 0, 'vidéo planifiée et vérifiée localement : 0 appel IA, 0 recherche de photo');
ok(L.media.slides.length >= 10 && L.media.slides[0].fig && L.media.slides.some(s => s.vspec) && L.media.gate.faits >= 10, 'scénario : ' + L.media.slides.length + ' scènes, courbe dès la 1re scène, tableau de variations, ' + L.media.gate.faits + ' faits calculés');
const note = await S.pg.evaluate(() => { const c = [...document.querySelectorAll('.bmedia')].filter(x => x.offsetParent).pop(); return c.textContent; });
ok(/calculées par Brio \(aucun appel IA\)/.test(note) && /Étude calculée et vérifiée par Brio/.test(note) && !/Culture générale/.test(note), 'carte : origine des contenus dite honnêtement (calculé par Brio, pas « expliqué par l’IA », pas « culture générale »)');
await ask(S, 'Fais une vidéo approfondie sur la fonction précédente', 3500); L = await last(S);
ok(L.card && !/modification à annuler/.test(L.text) && L.media.dossier.sujet === 'Étude de f(x) = (x² + 1)/(x − 1)', '« …sur la fonction précédente » : n’est plus pris pour la commande « annuler », la fonction est retrouvée');
ok(S.errs.length === 0, 'aucune erreur JavaScript (A) ' + S.errs.slice(0, 2).join(' | ')); await S.pg.close();
/* B. aucune référence possible → précision demandée */
S = await session(); await ask(S, 'Fais une vidéo sur le chat', 2500); L = await last(S);
ok(!L.card && /Sur quoi veux-tu la vidéo/.test(L.text) && S.reqs.filter(r => !/titre court/.test(r.u)).length === 0, 'conversation vide + « vidéo sur le chat » → Brio demande le sujet (aucune vidéo générique, aucun appel IA)'); await S.pg.close();
/* C. fonction hors du planificateur → scénario IA : le scénariste reçoit le SUJET ; l’approfondissement aussi ; le contrôle retire l’exercice étranger et corrige le QCM */
S = await session(); await ask(S, 'Explique la fonction f(x) = sin(x)/x'); const n1 = S.reqs.length; await S.pg.evaluate(() => window.BrioChat && window.BrioChat.setMode('video')); await ask(S, 'Fais-en une vidéo', 5000); L = await last(S);
const scen = S.reqs.slice(n1).filter(r => /scénariste|SCÉNARIO VIDÉO/.test(r.sys));
ok(L.card && scen.length >= 1 && scen.every(r => /SUJET EXACT : Étude de f\(x\) = sin\(x\)\/x/.test(r.all)), 'scénario IA : le modèle reçoit « SUJET EXACT : Étude de f(x) = sin(x)/x » (avant : seulement « Fais-en une vidéo »)');
ok(L.media && !L.media.slides.some(s => s.photo) && L.head === 'Étude de f(x) = sin(x)/x', 'titre = sujet du dossier ; photo décorative retirée d’une vidéo de maths');
await S.pg.evaluate(() => { const c = [...document.querySelectorAll('.bmedia')].filter(x => x.offsetParent).pop(); c.id = 'vp'; [...c.querySelectorAll('button')].filter(x => /Approfondie/.test(x.textContent)).forEach(x => x.click()); });
await S.pg.waitForTimeout(300); const n2 = S.reqs.length; await S.pg.evaluate(() => document.querySelector('#vp .bm-btn').click());
await S.pg.waitForFunction(() => !!window.__brioLastGate, null, { timeout: 60000 }).catch(() => {}); const G = await S.pg.evaluate(() => window.__brioLastGate), deep = S.reqs.slice(n2).find(r => /APPROFONDIS une leçon vidéo/.test(r.sys));
ok(deep && /SUJET EXACT \(ne jamais en changer\) : Étude de f\(x\) = sin\(x\)\/x/.test(deep.sys) && /Contenu existant/.test(deep.sys), 'approfondissement : l’IA reçoit le sujet ET le contenu existant (avant : le titre et les titres de sections seulement)');
const logs = S.logs.join('\n'); ok(/approfondissement contrôlé/.test(logs) && /exercice étranger au sujet \(h\(x\) = 3x²/.test(logs), 'exercice sur h(x) = 3x² − 12x + 7 inventé par l’IA → retiré avant la voix');
ok(/approfondissement contrôlé : \d+ QCM vérifiés, \d+ corrections, 3 retraits/.test(logs) && /hors sujet/.test(logs) && !!G, 'la section « bien poser une question à un chat », l’exercice et le QCM faux sur h, inventés par l’IA, ne sont ni lus ni montrés (3 retraits) ; contrôle final exécuté avant la voix');
ok(S.errs.length === 0, 'aucune erreur JavaScript (C) ' + S.errs.slice(0, 2).join(' | ')); await S.pg.close();
/* D. QCM inventé sur la fonction ÉTUDIÉE elle-même, faux → corrigé (même vidéo, même valeurs partout) */
S = await session(); const GQ = await S.pg.evaluate(async () => { const d = window.BrioVPlan.intent('Vidéo : étude de h(x) = 3x² − 12x + 7', []).dossier; return window.BrioVPlan.gate([{ t: 'h', say: 'Étudions h.' }, { t: 'QCM', kind: 'question', q: { q: 'Quel est le minimum de h(x) = 3x² − 12x + 7 ?', choices: ['1', '−5', '7', '2'], ans: 0, exp: 'Le minimum vaut 1.' } }], d); });
ok(GQ.slides[1].q.ans === 1 && /3\(x − 2\)² − 5/.test(GQ.slides[1].q.exp), 'dans la page : QCM « minimum de h » faux → réponse B (−5) et explication h(x) = 3(x − 2)² − 5'); await S.pg.close();
/* E. notion non scientifique : sujet conservé */
S = await session(); await S.pg.evaluate(() => window.BrioChat && window.BrioChat.setMode('video')); await ask(S, 'Les causes de la Première Guerre mondiale', 5000); L = await last(S);
ok(L.card && /Première Guerre mondiale/.test(L.head) && S.reqs.filter(r => /scénariste/.test(r.sys)).every(r => /SUJET EXACT : Les causes de la Première Guerre mondiale/.test(r.all)), 'notion d’histoire : titre et scénario gardent le sujet exact (' + L.head + ')'); await S.pg.close();
console.log(pass + ' PASS / ' + fail + ' FAIL'); await b.close(); site.close(); process.exit(fail ? 1 : 0);
