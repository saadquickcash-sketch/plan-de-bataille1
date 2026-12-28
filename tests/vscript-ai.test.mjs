/* Video Intelligence 2.0 dans la vraie page (Playwright) — IA SIMULÉE : on vérifie le circuit (consigne, validation,
   réparation, repli, rendu), pas la qualité d'un vrai modèle. */
import { chromium, start, page } from '/home/claude/gen/promo/lib.mjs';
const site = await start(8971); const b = await chromium.launch(); const pg = await page(b, 8971, { w: 1100, h: 900, dpr: 1 });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.addInitScript(() => { window.PB_isPremium = () => true; localStorage.setItem('brio_notify_v1', JSON.stringify({ dismissed: Date.now(), autoAsk: Date.now() }));
  localStorage.setItem('brio_intel_v1', JSON.stringify({ ev: [{ key: 'pc:2', s: 0, src: 'exam', d: 1.6, t: Date.now() }, { key: 'pc:2', s: .1, src: 'qcm', d: 1, t: Date.now() }], recs: [] })); });
await pg.goto('http://localhost:8971/index.html'); await pg.waitForTimeout(1200);
const R = await pg.evaluate(async () => { await window.BrioVideo.load(); const VS = window.BrioVScript, good = JSON.parse(JSON.stringify(VS.pilots.tec)), bad = JSON.parse(JSON.stringify(good)); bad.scenes[2].equations[2] = '$= 2 \\times 10 \\times 4 \\times 0{,}5 = 80\\ \\text{J}$';
  const out = {}; let calls = [];
  window.PB_rawAI = async (m) => { calls.push(m); return calls.length === 1 ? 'Voici le scénario : ' + JSON.stringify(bad) : '```json\n' + JSON.stringify(good) + '\n```'; };
  const r1 = await window.__brio2.bvs('Fais-moi une vidéo sur le théorème de l’énergie cinétique sur un plan incliné', null);
  out.a = { ok: !!r1, n: calls.length, last: window.__bvsLast, sys: calls[0][0].content, repair: calls[1] ? calls[1][calls[1].length - 1].content : '', slides: r1 ? r1.slides.length : 0, figs: r1 ? r1.slides.filter(s => s.fig).length : 0 };
  calls = []; window.PB_rawAI = async () => { calls.push(1); return JSON.stringify(bad); };
  const r2 = await window.__brio2.bvs('Fais une vidéo sur le travail du poids', null); out.b = { r: r2, n: calls.length, last: window.__bvsLast };
  calls = []; const r3 = await window.__brio2.bvs('Fais une vidéo sur la Première Guerre mondiale', null); out.c = { r: r3, n: calls.length };
  localStorage.setItem('brio_bvs_off', '1'); calls = []; const r4 = await window.__brio2.bvs('Fais une vidéo sur le travail du poids', null); out.d = { r: r4, n: calls.length }; localStorage.removeItem('brio_bvs_off');
  /* rendu : refus avant le rendu, carte normale sinon */
  const e1 = document.createElement('div'); e1.id = 'v1'; document.body.prepend(e1); window.BrioVideo.scenarioCard(e1, bad);
  const e2 = document.createElement('div'); e2.id = 'v2'; e2.className = 'cp-msg ai bmedia'; document.body.prepend(e2); window.BrioVideo.scenarioCard(e2, good);
  out.e = { refus: e1.innerText, carte: !!e2.querySelector('.bm-btn'), cartTxt: e2.innerText.slice(0, 200) };
  /* déterminisme : la même image à l'instant t, deux fois */
  const S = window.BrioVideo.lessonScenes(VS.compile(VS.pilots.derivee), 'fr', 'test'); await window.BrioVideo.prepareLesson(S, false);
  const shot = (t) => { const cv = document.createElement('canvas'); cv.width = 960; cv.height = 540; const sc = S[2]; window.BrioVideo.drawLesson(cv.getContext('2d'), 960, 540, sc, { t, dur: sc.dur || 12, prog: t / (sc.dur || 12), seg: 0, idx: 2, total: S.length, time: t }, null, { subs: false }); return cv.toDataURL(); };
  out.f = { same: shot(4) === shot(4), moves: shot(1) !== shot(4), figSc: S.filter(s => s.items && s.items.some(i => i.type === 'v' && i.v && i.v.type === 'fig2')).length };
  return out; });
ok(R.a.ok && R.a.n === 2 && R.a.last.tries === 2, 'scénario IA refusé (calcul faux) → une réparation demandée → scénario accepté');
ok(/BVS v1/.test(R.a.sys) && /PROFIL DE L’ÉLÈVE/.test(R.a.sys) && /Travail et énergie cinétique/.test(R.a.sys), 'consigne : format BVS + profil calculé de l’élève');
ok(/REFUSÉ par le validateur/.test(R.a.repair) && /2 × 10 × 4 × 0,5 = 40 \(et non 80\)/.test(R.a.repair), 'la réparation cite l’erreur exacte trouvée par le validateur');
ok(R.a.slides === 8 && R.a.figs === 4, 'scénario compilé : 8 diapositives dont 4 figures calculées');
ok(R.b.r === null && R.b.n === 2 && R.b.last.ok === false, 'toujours faux après réparation → null (repli sur l’ancien format), 2 requêtes au plus');
ok(R.c.r === null && R.c.n === 0, 'histoire (hors maths/PC) → pas de scénario BVS, aucune requête');
ok(R.d.r === null && R.d.n === 0, 'interrupteur brio_bvs_off → désactivé, aucune requête');
ok(/Scénario refusé avant le rendu/.test(R.e.refus) && /40 \(et non 80\)/.test(R.e.refus), 'scenarioCard : scénario faux refusé AVANT le rendu, avec la raison');
ok(R.e.carte, 'scenarioCard : scénario valide → carte vidéo normale (génération, voix, format)');
ok(R.f.same && R.f.moves && R.f.figSc === 4, 'animation déterministe (même image à t = 4 s, image différente à t = 1 s) ; 4 scènes à figure calculée');
ok(errs.length === 0, 'aucune erreur JS ' + errs.slice(0, 2).join(' | '));
console.log(pass + ' PASS / ' + fail + ' FAIL'); await b.close(); site.close(); process.exit(fail ? 1 : 0);
