/**
 * Brio Core — indicateurs ADMINISTRATEUR de l'IA (v246).
 *   GET /api/ai-stats[?day=AAAA-MM-JJ]  + Authorization: Bearer <jeton Firebase de l'administrateur>
 * Agrège les compteurs anonymes de ai_usage (aucun contenu d'élève n'y est stocké) : requêtes, échecs, volumes,
 * activités, latence (médiane et p95 approchées par tranches), coût ESTIMÉ selon les tarifs configurés :
 *   AI_PRICE_IN, AI_PRICE_OUT = prix par million de jetons ; AI_PRICE_CUR = devise (défaut USD). Jetons ≈ caractères / 4.
 * Limite : ai_usage garde la journée en cours de chaque compte (les jours passés sont remplacés).
 */
import { verifyToken, adminToken, DOCS } from './premium.js';
import { admins } from './admin.js';
import { dayKey, LAT_B } from './ai-guard.js';

function val(v) { if (!v) return 0; if (v.integerValue != null) return +v.integerValue; if (v.doubleValue != null) return +v.doubleValue; return 0; }
export function aggregate(docs, env) {
  const T = { comptes: docs.length, premium: 0, local: 0, appels_fournisseurs: 0, requetes: 0, echecs: 0, ms: 0, cin: 0, cout: 0, images: 0, flux: 0, activites: {}, latence: { tranches: {} } };
  docs.forEach(f => { T.requetes += val(f.n); T.echecs += val(f.fail); T.ms += val(f.ms); T.cin += val(f.cin); T.cout += val(f.cout); T.images += val(f.img); T.flux += val(f.stream); T.local += val(f.loc); T.appels_fournisseurs += val(f.att); if (f.prem && f.prem.booleanValue) T.premium++;
    Object.keys(f).forEach(k => { let m = k.match(/^(fc|fi|fo|ff)_([a-z0-9]{2,16})$/); if (m) { const A = T.activites[m[2]] = T.activites[m[2]] || { appels: 0, car_in: 0, car_out: 0, echecs: 0 }; A[{ fc: 'appels', fi: 'car_in', fo: 'car_out', ff: 'echecs' }[m[1]]] += val(f[k]); }
      m = k.match(/^lb_(\d)$/); if (m) T.latence.tranches[m[1]] = (T.latence.tranches[m[1]] || 0) + val(f[k]); }); });
  const tot = Object.values(T.latence.tranches).reduce((a, b) => a + b, 0), q = p => { let acc = 0; for (let i = 0; i < LAT_B.length; i++) { acc += T.latence.tranches[i] || 0; if (acc >= p * tot) return LAT_B[i] === Infinity ? '> 60 s' : '≤ ' + LAT_B[i] / 1000 + ' s'; } return null; };
  T.latence = { mesures: tot, mediane: tot ? q(.5) : null, p95: tot ? q(.95) : null, moyenne_ms: T.requetes ? Math.round(T.ms / Math.max(1, tot || T.requetes)) : null, tranches: T.latence.tranches };
  T.jetons_estimes = { entree: Math.round(T.cin / 4), sortie: Math.round(T.cout / 4) };
  const pin = parseFloat(env.AI_PRICE_IN), pout = parseFloat(env.AI_PRICE_OUT);
  T.cout_estime = isFinite(pin) && isFinite(pout) ? { montant: +((T.jetons_estimes.entree * pin + T.jetons_estimes.sortie * pout) / 1e6).toFixed(4), devise: env.AI_PRICE_CUR || 'USD', base: 'jetons ≈ caractères / 4' } : { montant: null, note: 'renseigne AI_PRICE_IN et AI_PRICE_OUT (prix par million de jetons)' };
  T.taux_local = T.local + T.requetes ? +(T.local / (T.local + T.requetes)).toFixed(3) : 0;   /* réponses locales signalées avec la requête IA suivante */
  T.taux_echec = T.requetes + T.echecs ? +(T.echecs / (T.requetes + T.echecs)).toFixed(3) : 0;
  delete T.ms; return T; }

export async function onRequestGet(context) {
  const { request, env } = context, h = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
  const who = await verifyToken((request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '')).catch(() => null);
  if (!who || !who.verified || admins(env).indexOf(who.email) < 0) return new Response(JSON.stringify({ error: 'Réservé à l’administrateur.' }), { status: 403, headers: h });
  const url = new URL(request.url), day = /^\d{4}-\d{2}-\d{2}$/.test(url.searchParams.get('day') || '') ? url.searchParams.get('day') : dayKey(Date.now());
  let at = null; try { at = await adminToken(env); } catch (e) {} if (!at) return new Response(JSON.stringify({ error: 'Compte de service absent : indicateurs indisponibles.' }), { status: 503, headers: h });
  const q = { structuredQuery: { from: [{ collectionId: 'ai_usage' }], where: { fieldFilter: { field: { fieldPath: 'day' }, op: 'EQUAL', value: { stringValue: day } } }, limit: 10000 } };
  const r = await fetch(DOCS + ':runQuery', { method: 'POST', headers: { Authorization: 'Bearer ' + at, 'Content-Type': 'application/json' }, body: JSON.stringify(q) });
  if (!r.ok) return new Response(JSON.stringify({ error: 'Lecture impossible (' + r.status + ').' }), { status: 502, headers: h });
  const rows = await r.json(), docs = (Array.isArray(rows) ? rows : []).filter(x => x && x.document).map(x => x.document.fields || {});
  return new Response(JSON.stringify(Object.assign({ jour: day }, aggregate(docs, env)), null, 1), { headers: h }); }
