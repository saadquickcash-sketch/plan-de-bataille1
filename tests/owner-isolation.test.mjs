/* Brio Intelligence — isolation des données entre deux comptes sur un même appareil (navigateur réel, Playwright)
   node tests/owner-isolation.test.mjs   (serveur local de test : /home/claude/gen/promo/lib.mjs) */
import { chromium, start, page } from '/home/claude/gen/promo/lib.mjs';
const site = await start(8951); const b = await chromium.launch(); const pg = await page(b, 8951, { w: 400, h: 800, dpr: 1 });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
await pg.addInitScript(() => { window.PB_reload = () => { window.__reloads = (window.__reloads || 0) + 1; }; });
await pg.goto('http://localhost:8951/index.html'); await pg.waitForTimeout(800);
const r = await pg.evaluate(() => { const O = window.PB_owner, st = localStorage; const out = {}; if (!O) return { none: 1 };
  st.clear();
  /* 1) données créées sans compte, puis connexion de A : adoptées (comportement historique) */
  st.setItem('pb_convos', JSON.stringify([{ id: 'g', title: 'invité', msgs: [] }])); st.setItem('progress', '{"x":1}');
  out.adopt = O.guard('uidA') === false && st.getItem('pb_owner') === 'uidA' && !!st.getItem('pb_convos') && st.getItem('progress') === '{"x":1}';
  /* A travaille : conversation, mémoire, erreurs, réponse d'examen, préférence d'affichage */
  st.setItem('pb_convos', JSON.stringify([{ id: 'a', title: 'conv de A', msgs: [{ role: 'user', content: 'secret A' }] }])); st.setItem('pb_profile', '{"faibles":["limites"]}');
  st.setItem('errors', '[{"q":"erreur de A"}]'); st.setItem('pb_exam_ans_ds-pc-1', '{"1-2":"W=200000"}'); st.setItem('brio_guide', '1');
  /* 2) B se connecte sur le même appareil sans que A se soit déconnecté */
  const sw = O.guard('uidB'); out.switchReload = sw === true && window.__reloads === 1;
  const left = ['pb_convos', 'pb_profile', 'errors', 'pb_exam_ans_ds-pc-1'].filter(k => st.getItem(k) != null);
  out.bSeesNothing = left.length === 0; out.left = left; out.prefKept = st.getItem('brio_guide') === '1'; out.ownerB = st.getItem('pb_owner') === 'uidB';
  out.stashA = !!st.getItem('pb_stash_uidA') && /erreur de A/.test(st.getItem('pb_stash_uidA')) && !/secret A/.test(st.getItem('pb_stash_uidA'));
  window.__pbOwnerSwitch = false;
  /* B travaille puis se déconnecte volontairement */
  st.setItem('errors', '[{"q":"erreur de B"}]'); st.setItem('pb_convos', '[{"id":"b"}]'); O.leave();
  out.leaveClean = st.getItem('pb_owner') == null && st.getItem('errors') == null && st.getItem('pb_convos') == null && /erreur de B/.test(st.getItem('pb_stash_uidB') || '');
  /* 3) A revient : ses données locales lui sont rendues, rien de B */
  out.aBack = O.guard('uidA') === false && /erreur de A/.test(st.getItem('errors') || '') && st.getItem('pb_exam_ans_ds-pc-1') === '{"1-2":"W=200000"}' && !st.getItem('pb_stash_uidA');
  out.noB = !/erreur de B/.test(st.getItem('errors') || '');
  out.idem = O.guard('uidA') === false && window.__reloads === 1;
  return out; });
if (r.none) ok(false, 'module PB_owner absent');
else {
  ok(r.adopt, 'données créées sans compte : adoptées par le premier compte connecté');
  ok(r.switchReload, 'autre compte sur l’appareil : rechargement demandé, aucune synchronisation');
  ok(r.bSeesNothing, 'le compte B ne voit ni les conversations, ni la mémoire, ni les erreurs, ni les copies de A' + (r.left.length ? ' (restent : ' + r.left + ')' : ''));
  ok(r.prefKept, 'préférences d’affichage de l’appareil conservées');
  ok(r.ownerB, 'B devient propriétaire de l’appareil');
  ok(r.stashA, 'données locales de A mises de côté (conversations exclues : elles sont dans le cloud de A)');
  ok(r.leaveClean, 'déconnexion volontaire : l’appareil redevient vierge');
  ok(r.aBack && r.noB, 'A se reconnecte : ses données locales reviennent, aucune donnée de B');
  ok(r.idem, 'reconnexion du même compte : aucun rechargement');
}
console.log(pass + ' PASS / ' + fail + ' FAIL'); await b.close(); site.close(); process.exit(fail ? 1 : 0);
