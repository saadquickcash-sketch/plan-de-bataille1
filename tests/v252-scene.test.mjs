/* v252 — VisualSpec v2, graphe réactif, tracé adaptatif, placement des étiquettes, timeline déterministe, caméra, morphing. Node, sans IA ni navigateur. */
import { createRequire } from 'module'; import fs from 'fs'; const require = createRequire(import.meta.url);
globalThis.BrioSymbolic = require('../brio-symbolic.js'); globalThis.BrioVerify = require('../brio-verify.js'); globalThis.BrioVScript = require('../brio-vscript.js');
const BS = require('../brio-scene.js'), VP = require('../brio-vplan.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
/* A. parabole réactive et cas dégénérés */
const PAR = JSON.parse(fs.readFileSync(new URL('./bench/parabole.json', import.meta.url))); const G = BS.compile(PAR); let S = BS.State(G);
ok(G.ok && G.topo.indexOf('Delta') < G.topo.indexOf('r1') && G.topo.indexOf('xs') >= 0, 'A. graphe : références vérifiées, tri topologique (Δ avant les racines)');
ok(S.v.Delta === 16 && S.v.xs === 1 && S.v.ys === -4 && S.v.r1 === -1 && S.v.r2 === 3 && BS.regimeOf(G, S) === 'Δ > 0 : deux racines', 'A. a=1, b=−2, c=−3 : Δ = 16, sommet (1 ; −4), racines −1 et 3');
let u = BS.setParam(G, S, 'c', -1); ok(u.ok && u.recomputed === 5 && u.objects.indexOf('eq') >= 0 && Math.abs(u.state.v.Delta - 8) < 1e-12, 'A. modifier c : seuls ses ' + u.recomputed + ' descendants recalculés (Δ, sommet, racines) — b et a non touchés');
u = BS.setParam(G, S, 'a', 0); const sA = BS.scene(G, u.state, 760, 420), hasObj = id => sA.items.some(it => it.oid === id);
ok(u.ok && u.state.st.Delta === 'hors_regime' && u.state.st.xs === 'hors_regime' && u.state.v.ra === -1.5 && !hasObj('S') && !hasObj('R1') && hasObj('RA') && /Cas affine/.test(sA.regime), 'A. a = 0 : sommet et discriminant SUPPRIMÉS, régime affine, racine −c/b = −1,5');
ok(sA.items.some(it => it.oid === 'mD' && /sans objet/.test(it.s)), 'A. a = 0 : la carte « Δ » affiche « sans objet », pas un nombre');
const u2 = BS.setParam(G, u.state, 'b', 0); ok(/constante/.test(BS.regimeOf(G, u2.state)) && !BS.scene(G, u2.state, 760, 420).items.some(it => it.oid === 'RA'), 'A. a = b = 0 : fonction constante, aucune racine affichée');
const u3 = BS.setParam(G, S, 'c', 5); ok(/aucune racine/.test(BS.regimeOf(G, u3.state)) && !BS.scene(G, u3.state, 760, 420).items.some(it => it.oid === 'R1'), 'A. Δ < 0 : aucune racine affichée');
ok(!BS.setParam(G, S, 'a', 9).ok && !BS.setParam(G, S, 'a', 'abc').ok && !BS.setParam(G, S, 'zz', 1).ok, 'A. saisies invalides refusées (hors intervalle, non numérique, paramètre inconnu)');
let t0 = Date.now(); for (let i = 0; i < 300; i++) { const r = BS.setParam(G, S, 'b', -2 + i * .01); BS.scene(G, r.state, 760, 420); } const per = (Date.now() - t0) / 300; ok(per < 8, 'A. latence : recalcul + scène complète ' + per.toFixed(2) + ' ms par interaction (Node)');
ok(!BS.compile({ version: 2, parameters: [{ id: 'a', min: 0, max: 1, value: .5 }], derived: [{ id: 'u', expr: 'v+1' }, { id: 'v', expr: 'u*2' }], objects: [] }).ok, 'A. cycle u ↔ v refusé');
const bad = BS.compile({ version: 2, objects: [{ id: 'p', type: 'point', x: 'zz', y: '1' }, { id: 'q', type: 'point', x: 'alert(1)', y: '1' }, { id: 'r', type: 'point', x: '1', y: '1', onclick: 'x' }, { id: 's', type: 'label', x: '0', y: '0', text: '<img src=x>' }] });
ok(!bad.ok && bad.errors.some(e => /référence inconnue « zz »/.test(e)) && bad.errors.some(e => /fonction inconnue « alert »/.test(e)) && bad.errors.some(e => /onclick/.test(e)) && bad.errors.some(e => /texte interdit/.test(e)), 'A. sécurité : référence inconnue, fonction non autorisée, attribut d’événement, HTML → refusés');
let big = 'x'; for (let i = 0; i < 160; i++) big += '+x'; ok((() => { try { BS.parse(big); return false; } catch (e) { return /trop/.test(e.message); } })(), 'A. expression non bornée refusée');
/* B. tracé adaptatif */
const R = { x: 40, y: 0, w: 600, h: 300 }, X = x => 40 + (x + 5) * 60, Y = y => 300 - (y + 8) * 18.75;
const cross = (r) => r.polys.some(pl => { const xs = pl.map(p => p[0]); return r.singular.some(s => Math.min(...xs) < X(s) - 1 && Math.max(...xs) > X(s) + 1); });
const p1 = BS.plotCurve(BS.parse('(x^2+1)/(x-1)'), {}, -5, 5, X, Y, R), p2 = BS.plotCurve(BS.parse('(x^2-1)/(x-1)'), {}, -5, 5, X, Y, R), p3 = BS.plotCurve(BS.parse('x/(x^2-4)'), {}, -5, 5, X, Y, R), p4 = BS.plotCurve(BS.parse('tan(x)'), {}, -5, 5, X, Y, R);
ok(p1.singular.length === 1 && Math.abs(p1.singular[0] - 1) < 1e-9 && !cross(p1) && p3.singular.length === 2 && !cross(p3), 'B. singularités trouvées (1 ; −2 et 2), branches jamais reliées à travers');
ok(!p2.singular.length && p2.holes.some(h => Math.abs(h[2] - 1) < 1e-6 && Math.abs(h[3] - 2) < 1e-4), 'B. (x²−1)/(x−1) : trou en (1 ; 2), PAS de singularité ni d’asymptote');
ok(p4.singular.length >= 3 && !cross(p4), 'B. tan : singularités en ±π/2, ±3π/2 détectées (tan = sin/cos)');
const maxDev = (() => { const f = x => Math.sin(3 * x) * 4; const r = BS.plotCurve(BS.parse('4*sin(3*x)'), {}, -5, 5, X, Y, R); let m = 0; r.polys.forEach(pl => { for (let i = 1; i < pl.length; i++) { const xa = (pl[i - 1][0] - 40) / 60 - 5, xb = (pl[i][0] - 40) / 60 - 5, xm = (xa + xb) / 2, ym = Y(f(xm)), yl = (pl[i - 1][1] + pl[i][1]) / 2; m = Math.max(m, Math.abs(ym - yl)); } }); return { m, n: r.evals }; })();
ok(maxDev.m < 1.5, 'B. subdivision adaptative : écart corde/courbe ≤ ' + maxDev.m.toFixed(2) + ' px (' + maxDev.n + ' évaluations, bornées)');
const sc0 = BS.scene(G, S, 760, 420), labels = sc0.items.filter(it => it.t === 'text' && it.anchorPt), ovl = labels.some((a, i) => labels.some((b, j) => j > i && Math.abs(a.y - b.y) < 12 && a.x < b.x + b.s.length * 7 && a.x + a.s.length * 7 > b.x));
ok(labels.length >= 3 && !ovl, 'B. placement des étiquettes : ' + labels.length + ' étiquettes sans chevauchement (coût minimal parmi 12 positions)');
const cr = BS.critic(PAR); ok(cr.ok && !cr.warnings.length, 'B. critique avant rendu : aucune collision ni débordement');
/* C. morphing d'équations (test obligatoire) */
const steps = VP.morphDecomp('(x^2+1)/(x-1)'), M = BS.morphPlan(steps), tx = st => st.blocks.map(b => b.frac ? '[' + b.frac.num.map(t => t.s).join(' ') + ']/[' + b.frac.den.map(t => t.s).join(' ') + ']' : b.s).join(' ');
ok(steps.map(tx).join(' → ') === '[x² + 1]/[x − 1] → [x² − 1 + 2]/[x − 1] → [(x − 1) (x + 1) + 2]/[x − 1] → x + 1 + [2]/[x − 1]' && steps[3].cond === 'pour x ≠ 1', 'C. étapes : (x²+1)/(x−1) → (x²−1+2)/(x−1) → [(x−1)(x+1)+2]/(x−1) → x + 1 + 2/(x−1), pour x ≠ 1');
ok(M.plan[0].kept.includes('a2') && M.plan[0].added.join() === 'c1,r' && M.plan[1].kept.join() === 'r,q' && M.plan[2].removed.every(r => r.role === 'simplifie') && M.plan[2].transformed.includes('s1'), 'C. correspondance : x² conservé, −1 et +2 issus du « +1 », +2 conservé pendant la factorisation, facteurs (x−1) SIMPLIFIÉS, (x+1) devient x+1');
const mid = BS.morphAt(M, 1.5, 30), mx2 = mid.tokens.find(t => t.id === 'a2'); ok(mx2 && mx2.role === 'fusionne' && mx2.op > .4 && mx2.op < .6, 'C. factorisation : x² rejoint (x−1)(x+1) en s’effaçant (terme fusionné, pas un fondu global)');
ok(JSON.stringify(BS.morphAt(M, 2.37, 30)) === JSON.stringify(BS.morphAt(M, 2.37, 30)) && BS.morphAt(M, 2.9, 30).tokens.some(t => t.strike > .9), 'C. état(u) pur et reproductible ; barre de simplification tracée');
const amb = BS.morphPlan([{ blocks: [{ s: '2x' }, { s: '2x' }] }, { blocks: [{ s: '2x' }, { s: '2x' }, { s: '+ 1' }] }]); ok(amb.plan[0].kept.length === 0 && amb.plan[0].faded === 3, 'C. correspondance ambiguë (termes identiques sans provenance) → fondu pédagogique, pas de morphing trompeur');
/* timeline et caméra */
const TRIG = JSON.parse(fs.readFileSync(new URL('./bench/scene-trig.json', import.meta.url))), GT = BS.compile(TRIG);
ok(GT.ok && GT.panels.length === 2 && GT.O.L.type === 'link', 'D. composition inédite (cercle + projection + courbe + lien entre panneaux) avec les seules primitives génériques');
const A1 = BS.at(GT, 3), A2 = BS.at(GT, 7.5), A1b = BS.at(GT, 3); ok(Math.abs(A1.vals.th - 6.2832 * 3 / 8) < 1e-9 && JSON.stringify(A1) === JSON.stringify(A1b), 'timeline : état(3 s) exact (évolution physique linéaire) et identique après un déplacement temporel (7,5 s → 3 s)');
const SD = BS.State(GT, A1.vals), scD = BS.scene(GT, SD, 760, 420, { t: 3, props: A1.props }); ok(Math.abs(SD.v.py - Math.sin(A1.vals.th)) < 1e-12 && scD.items.some(it => it.oid === 'L') && scD.items.some(it => it.oid === 'Q'), 'D. à t = 3 s : sin θ recalculé, lien cercle → courbe dessiné');
const scP = BS.scene(GT, SD, 420, 820); const pr = scP.items.filter(it => it.t === 'rect' && /_panel_/.test(it.oid)); ok(pr.length === 2 && pr[1].y > pr[0].y + pr[0].h - 1, 'D. 9:16 : panneaux réorganisés en colonne (textes non réduits)');
const geo = scD.views.cercle, ratio = (geo.X(1) - geo.X(0)) / (geo.Y(0) - geo.Y(1)); ok(Math.abs(ratio - 1) < 1e-9, 'géométrie : repère orthonormé imposé (un cercle reste un cercle)');
const fr = BS.frameOn(GT, SD, ['P'], 'cercle', .5); ok(fr.x[0] < SD.v.px && fr.x[1] > SD.v.px && fr.x[1] - fr.x[0] < 2.8, 'caméra : cadrage calculé sur le point P (boîte englobante + marge, rapport conservé)');
/* défaut trouvé au rendu de référence v252 : le contrôle du QCM « écart » supposait la bonne réponse en position A ; après mélange des choix, il « corrigeait » une réponse juste en réponse fausse */
{ const d = VP.intent('Étude de f(x) = (x² + 1)/(x − 1) en vidéo', []).dossier, p = VP.plan(d), v = VP.validatePlan(p, d), q = v.slides.filter(s => s.q).map(s => s.q)[0];
  ok(q && /jamais nul/.test(q.choices[q.ans]) && !v.gate.corrections.length && !/−∞/.test(q.exp || ''), 'QCM « la courbe ne traverse jamais la droite » : la bonne réponse reste « … n’est jamais nul » après mélange (aucune fausse correction)');
  const q2 = { q: 'Pourquoi la courbe ne traverse-t-elle jamais la droite y = x + 1 ?', choix: ['Car f est croissante', 'Car la droite est verticale', 'Car f(x) − (x + 1) = 2/(x − 1) n’est jamais nul', 'Car f n’est pas définie en 1'], ans: 0, verif: { type: 'ecart', expr: '(x^2 + 1)/(x - 1)', droite: 'x + 1' } }, c2 = VP.checkQuestion(q2);
  ok(c2.checked && !c2.ok && c2.correctIndex === 2, 'QCM « écart » mal noté → corrigé vers la proposition juste (C), repérée par son contenu'); }
/* morphing : chaque transition porte le mot de la narration qui l'annonce */
{ const m = VP.morphDecomp('(x^2+1)/(x-1)'); ok(m && m.slice(1).map(s => s.mot).join() === 'écrit,Or,simplifie', 'morphing : transitions ancrées sur « écrit », « Or », « simplifie » (synchronisation voix ↔ animation)'); }
/* polynôme lisible dans les cartes */
{ const G = BS.compile({ version: 2, kind: 'scene', parameters: [{ id: 'a', min: -3, max: 3, value: 0 }, { id: 'b', min: -5, max: 5, value: -2 }, { id: 'c', min: -5, max: 5, value: -3 }], panels: [{ id: 'm', kind: 'metrics', objects: ['e'] }], objects: [{ id: 'e', type: 'equation', text: 'f(x) = {poly:a,b,c}' }] }), S = BS.State(G), sc = BS.scene(G, S, 400, 200);
  ok(sc.items.some(it => it.s === 'f(x) = −2x − 3'), 'équation : « 0x² + −2x + −3 » écrit « −2x − 3 »'); }
console.log(pass + ' PASS / ' + fail + ' FAIL'); process.exit(fail ? 1 : 0);
