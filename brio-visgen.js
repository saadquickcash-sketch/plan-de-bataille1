/* Brio v254 — VISUAL PLANNER NATIF : compose des VisualSpec v2 (brio-scene) à partir de l'ENTITÉ et du MODÈLE SCIENTIFIQUE, jamais d'un gabarit d'exemple.
   • functionScene : courbe exacte, domaine, valeurs interdites, asymptotes calculées, extremums, point mobile M qui ne traverse jamais une valeur
     interdite (curseur branche par branche), tangente mobile, coordonnées, f′(x₀), équation de la tangente.
   • trigScene : cercle, point M, rayon OM, angle, projections, tangente géométrique (droite x = 1), courbes sin / cos / tan sur un curseur unique
     0°→360°, tangente indéfinie en 90° et 270° (branches jamais reliées, panneau à échelle propre), valeurs exactes reconnues.
   • Physique : BrioVPlan.physScene (même modèle que physSolve).
   • plan(request, ctx) : choisit ce qui est PERTINENT (objectifs de la demande) ; renvoie [] plutôt qu'une figure hors sujet.
   Le modèle neuronal peut toujours proposer sa propre scène v2 : elle passe alors par le Visual Truth Gate (BrioCognition.visualGate). */
(function (root) {
  'use strict';
  var VP = function () { return root.BrioVPlan || (typeof require === 'function' ? (function () { try { return require('./brio-vplan.js'); } catch (e) { return null; } })() : null); };
  var COG = function () { return root.BrioCognition || (typeof require === 'function' ? (function () { try { return require('./brio-cognition.js'); } catch (e) { return null; } })() : null); };
  function r6(v) { return Math.round(v * 1e6) / 1e6; }
  function nfr(v) { var r = Math.round(v * 1000) / 1000; return (r < 0 ? '−' : '') + String(Math.abs(r)).replace('.', ','); }
  function sub(expr, v) { return '(' + String(expr).replace(/(^|[^a-z])x(?![a-z])/g, '$1(' + v + ')') + ')'; }
  /* ---------- fonction : tangente mobile ---------- */
  function functionScene(entity, opts) { opts = opts || {}; var V = VP(), C = COG(); if (!V || !entity || entity.type !== 'fonction') return null; var st; try { st = V.study(entity.expression, entity.symbol); } catch (_) { st = null; } if (!st) return null;
    var pt = V._ptxt || V.ptxt, n = entity.symbol, E = C ? C.normExpr(entity.expression) : entity.expression, xa = st.win.x[0], xb = st.win.x[1], W = xb - xa;
    var excl = st.forb.map(function (a) { return a[0] / a[1]; }).concat(st.holes.map(function (h) { return h.a[0] / h.a[1]; })).filter(function (a) { return a > xa && a < xb; }).sort(function (a, b) { return a - b; });
    var eps = Math.max(.08, W * .03), cuts = [xa].concat(excl, [xb]), br = []; for (var i = 0; i < cuts.length - 1; i++) { var a = i ? cuts[i] + eps : cuts[i], b = i < cuts.length - 2 ? cuts[i + 1] - eps : cuts[i + 1]; if (b > a) br.push([r6(a), r6(b)]); }
    var K = br.length, step = function (z) { return '((sign(' + z + ' + 0.000000001) + 1)/2)'; }, x0 = br.map(function (I, k) { return '(' + step('u - ' + k) + ' - ' + step('u - ' + (k + 1)) + ')*(' + I[0] + ' + (u - ' + k + ')*' + r6(I[1] - I[0]) + ')'; }).join(' + ');
    var N = C ? C.normExpr(pt(st.N, 'txt')) : '', Q = C ? C.normExpr(pt(st.Q, 'txt')) : '1', dExpr = st.Q.length > 1 ? '(' + sub(N, 'x0') + ')/((' + sub(Q, 'x0') + ')^2)' : '(' + sub(N, 'x0') + ')/(' + sub(Q, 'x0') + ')^2';
    var u0 = Math.min(K - .001, Math.max(0, (function () { for (var k = 0; k < K; k++) if (br[k][1] > br[k][0]) { var mid = br[k][0] + (br[k][1] - br[k][0]) * .7; return k + .7; } return .5; })()));
    var yv = st.win.y, objs = [{ id: 'C', type: 'curve', expr: E, col: 'e', label: 'C' + n }], ids = ['C'];
    st.forb.forEach(function (a, i) { var v = a[0] / a[1]; objs.push({ id: 'AV' + i, type: 'marker', v: String(r6(v)), col: 'd', dash: true, label: 'x = ' + nfr(v) }); ids.push('AV' + i); });
    if (st.asym.o) { var so = C.normExpr(pt(st.asym.o, 'txt')); objs.push({ id: 'AO', type: 'segment', x1: String(xa), y1: sub(so, xa), x2: String(xb), y2: sub(so, xb), dash: true, col: 'b', label: 'y = ' + pt(st.asym.o, 'txt') }); ids.push('AO'); }
    if (st.asym.h) { var hv = st.asym.h[0] / st.asym.h[1]; objs.push({ id: 'AH', type: 'segment', x1: String(xa), y1: String(hv), x2: String(xb), y2: String(hv), dash: true, col: 'b' }); ids.push('AH'); }
    st.holes.forEach(function (h, i) { objs.push({ id: 'H' + i, type: 'point', x: String(r6(h.a[0] / h.a[1])), y: String(r6(h.lim[0] / h.lim[1])), open: true, col: 'd', label: 'point exclu' }); ids.push('H' + i); });
    st.ext.forEach(function (e, i) { var x = e.x.v != null ? e.x.v : 0, y = (e.y.a ? e.y.a[0] / e.y.a[1] : 0) + (e.y.b ? e.y.b[0] / e.y.b[1] * Math.sqrt(e.y.r || 0) : 0); objs.push({ id: 'E' + i, type: 'point', x: String(r6(x)), y: String(r6(y)), col: 'c', label: (e.kind === 'max' ? 'max' : 'min') + ' (' + nfr(x) + ' ; ' + nfr(y) + ')' }); ids.push('E' + i); });
    objs.push({ id: 'T', type: 'segment', x1: 'x0 - ' + r6(W * .14), y1: 'y0 - m*' + r6(W * .14), x2: 'x0 + ' + r6(W * .14), y2: 'y0 + m*' + r6(W * .14), col: 'a', label: 'tangente' }, { id: 'M', type: 'point', x: 'x0', y: 'y0', col: 'a', label: 'M({x0} ; {y0})' }); ids.push('T', 'M');
    var spec = { version: 2, kind: 'scene', entity: entity.id, title: 'Tangente mobile à la courbe de ' + (entity.label || n + '(x) = ' + entity.expression), objective: 'Voir la pente de la tangente (' + n + '′(x₀)) varier le long de la courbe, branche par branche',
      parameters: [{ id: 'u', min: 0, max: r6(K - .001), step: .001, value: r6(u0), label: K > 1 ? 'position de M (branche par branche)' : 'position de M', hideValue: true }],
      derived: [{ id: 'x0', expr: x0 }, { id: 'y0', expr: sub(E, 'x0') }, { id: 'm', expr: dExpr }, { id: 'p', expr: 'y0 - m*x0' }],
      panels: [{ id: 'g', kind: 'plot', title: 'Courbe de ' + n + (excl.length ? ' (domaine : ℝ ∖ {' + excl.map(nfr).join(' ; ') + '})' : ''), view: { x: [xa, xb], y: [yv[0], yv[1]] }, objects: ids }, { id: 'v', kind: 'metrics', title: 'Au point M', weight: .55, objects: ['mx', 'my', 'mm', 'eq'] }],
      objects: objs.concat([{ id: 'mx', type: 'metric', label: 'x₀', value: 'x0', col: 'a' }, { id: 'my', type: 'metric', label: n + '(x₀)', value: 'y0', col: 'a' }, { id: 'mm', type: 'metric', label: n + '′(x₀) (pente)', value: 'm', col: 'c' }, { id: 'eq', type: 'equation', text: 'tangente : y = {poly:m,p}', col: 'a' }]),
      timeline: [{ target: 'u', start: 0, duration: 10, from: 0, to: r6(K - .001), physical: true }], controls: ['u'],
      alt: 'Courbe de ' + (entity.label || n) + ', ' + (excl.length ? 'valeurs interdites ' + excl.map(nfr).join(' et ') + ', ' : '') + 'point M mobile et sa tangente, recalculés localement' };
    return spec; }
  /* ---------- trigonométrie ---------- */
  function trigScene(want) { want = want || {}; var curves = want.curves && want.curves.length ? want.curves : ['sin', 'cos']; var hasT = curves.indexOf('tan') >= 0, hasSC = curves.some(function (c) { return c !== 'tan'; });
    var objs = [{ id: 'U', type: 'circle', cx: '0', cy: '0', r: '1', col: 'e' }, { id: 'OM', type: 'segment', x1: '0', y1: '0', x2: 'c', y2: 's', col: 'e' }, { id: 'A', type: 'angle', cx: '0', cy: '0', r: '0.28', from: '0', to: 'th', col: 'a', label: '{deg}°' },
      { id: 'PX', type: 'segment', x1: 'c', y1: 's', x2: 'c', y2: '0', dash: true, col: 'b' }, { id: 'PY', type: 'segment', x1: 'c', y1: 's', x2: '0', y2: 's', dash: true, col: 'c' }, { id: 'SC', type: 'segment', x1: '0', y1: '0', x2: 'c', y2: '0', col: 'b' }, { id: 'SS', type: 'segment', x1: '0', y1: '0', x2: '0', y2: 's', col: 'c' }, { id: 'M', type: 'point', x: 'c', y: 's', col: 'a', label: 'M' }];
    var cIds = ['U', 'OM', 'A', 'PX', 'PY', 'SC', 'SS', 'M'];
    if (hasT) { objs.push({ id: 'TL', type: 'segment', x1: '1', y1: '-1.9', x2: '1', y2: '1.9', col: 'd', dash: true }, { id: 'OT', type: 'segment', x1: '0', y1: '0', x2: '1', y2: 't', visibleIf: 'abs(c) > 0.000001 && abs(t) < 1.9', col: 'd' }, { id: 'TP', type: 'point', x: '1', y: 't', visibleIf: 'abs(c) > 0.000001 && abs(t) < 1.9', col: 'd', label: 'T' }); cIds.push('TL', 'OT', 'TP'); }
    var panels = [{ id: 'cercle', kind: 'geometry', title: 'Cercle trigonométrique', view: { x: [-1.5, 1.5], y: [-1.5, 1.5] }, objects: cIds }];
    if (hasSC) { var sIds = []; if (curves.indexOf('sin') >= 0) { objs.push({ id: 'cSin', type: 'curve', expr: 'sin(x*pi/180)', col: 'c', label: 'sin' }, { id: 'pS', type: 'point', x: 'deg', y: 's', col: 'c' }); sIds.push('cSin', 'pS'); } if (curves.indexOf('cos') >= 0) { objs.push({ id: 'cCos', type: 'curve', expr: 'cos(x*pi/180)', col: 'b', label: 'cos' }, { id: 'pC', type: 'point', x: 'deg', y: 'c', col: 'b' }); sIds.push('cCos', 'pC'); }
      objs.push({ id: 'cur', type: 'marker', v: 'deg', col: 'a' }); sIds.push('cur'); panels.push({ id: 'sc', kind: 'plot', title: 'Sinus et cosinus (θ en degrés)', xTicks: 'deg', weight: 1.3, view: { x: [0, 360], y: [-1.3, 1.3] }, objects: sIds }); }
    if (hasT) { objs.push({ id: 'cTan', type: 'curve', expr: 'tan(x*pi/180)', col: 'd', label: 'tan', asymptotes: true }, { id: 'pT', type: 'point', x: 'deg', y: 't', visibleIf: 'abs(c) > 0.000001', col: 'd' }, { id: 'curT', type: 'marker', v: 'deg', col: 'a' });
      panels.push({ id: 'tn', kind: 'plot', title: 'Tangente (échelle propre : −4 à 4)', xTicks: 'deg', weight: 1.3, view: { x: [0, 360], y: [-4, 4] }, objects: ['cTan', 'pT', 'curT'] }); }
    objs.push({ id: 'vD', type: 'metric', label: 'θ', value: 'deg', unit: '°', col: 'a' }, { id: 'vS', type: 'metric', label: 'sin θ', value: 's', exact: true, col: 'c' }, { id: 'vC', type: 'metric', label: 'cos θ', value: 'c', exact: true, col: 'b' });
    var mIds = ['vD', 'vS', 'vC']; if (hasT) { objs.push({ id: 'vT', type: 'metric', label: 'tan θ', value: 't', exact: true, undefinedText: 'non définie (cos θ = 0)', col: 'd' }); mIds.push('vT'); }
    panels.push({ id: 'val', kind: 'metrics', title: 'Valeurs', weight: .55, objects: mIds });
    return { version: 2, kind: 'scene', title: 'Cercle trigonométrique' + (hasSC || hasT ? ' et courbes ' + curves.map(function (c) { return { sin: 'du sinus', cos: 'du cosinus', tan: 'de la tangente' }[c]; }).join(', ') : ''), objective: 'Un seul angle θ pilote le point M, les projections et les courbes',
      parameters: [{ id: 'deg', min: 0, max: 360, step: 1, value: 30, label: 'angle θ', unit: '°' }],
      derived: [{ id: 'th', expr: 'deg*pi/180' }, { id: 'c', expr: 'cos(th)' }, { id: 's', expr: 'sin(th)' }].concat(hasT ? [{ id: 't', expr: 's/c', when: 'abs(c) > 0.000001' }] : []),
      panels: panels.slice(0, 4), objects: objs, timeline: [{ target: 'deg', start: 0, duration: 12, from: 0, to: 360, physical: true }], controls: ['deg'],
      alt: 'Cercle trigonométrique, point M d’angle θ, projections' + (hasSC ? ', courbes ' + curves.join(', ') : '') + (hasT ? ' ; la tangente n’est pas définie en 90° et 270°' : '') }; }
  /* ---------- planification : ce qui est demandé, rien d'autre ---------- */
  function plan(text, ctx) { ctx = ctx || {}; var t = String(text || ''), d = t.toLowerCase().normalize ? t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') : t.toLowerCase(), out = [], C = COG(), V = VP();
    var wantsVis = /(simul|interacti|curseur|deplac|manipul|anim|figure|tangente|cercle|courbe|graph|trace|represent|visualis|fais varier)/.test(d);
    var trig = /cercle trigo|trigonometr|\bsinus\b|\bcosinus\b/.test(d) && !(ctx.entities || []).some(function (e) { return e.type === 'fonction' && /sin|cos|tan/.test(e.expression); });
    if (trig && wantsVis) { var cv = []; if (/sinus|\bsin\b/.test(d)) cv.push('sin'); if (/cosinus|\bcos\b/.test(d)) cv.push('cos'); if (/tangente|\btan\b/.test(d)) cv.push('tan'); out.push({ section: 'trigo', spec: trigScene({ curves: cv.length ? cv : (/courbe/.test(d) ? ['sin', 'cos'] : []) }), why: 'cercle trigonométrique demandé' }); return out; }
    var tec = (ctx.entities || []).filter(function (e) { return e.type === 'probleme_tec'; })[0]; if (tec && V && V.physScene) { var ps = V.physScene(tec.model); if (ps) { ps.entity = tec.id; out.push({ section: 'physique', spec: ps, why: 'problème de physique de la demande' }); } return out; }
    var fn = (ctx.entities || []).filter(function (e) { return e.type === 'fonction'; }); if (!fn.length) return out;
    fn.slice(0, 2).forEach(function (e) { var rat = /\//.test(e.expression); if (rat || /tangente|simul|deplac|anim|interacti/.test(d)) { var fs = functionScene(e); if (fs) out.push({ section: /tangente/.test(d) ? 'tangente' : 'courbe', spec: fs, why: 'courbe exacte de ' + e.label + ' avec tangente mobile' }); } });
    return out; }
  var api = { version: 1, functionScene: functionScene, trigScene: trigScene, plan: plan };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BrioVisGen = api;
})(typeof window !== 'undefined' ? window : globalThis);
