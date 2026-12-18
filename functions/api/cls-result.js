/**
 * Brio — ENVOI DE LA NOTE D'UN CONTRÔLE DE CLASSE (côté serveur)
 * ---------------------------------------------------------------
 *   POST /api/cls-result  { idToken, code, aid, items:[{q, p, m, tok}], weak:[…] }
 *   → { ok:true, n20, note, total, nv }  |  { ok:false, error }
 *
 * Le navigateur n'a plus le droit d'écrire une note de contrôle (règles Firestore) : c'est ce
 * serveur qui l'écrit, en additionnant les points SIGNÉS par /api/chat question par question.
 * Une question corrigée sans signature (IA de secours, coupure…) garde la note du navigateur
 * mais est comptée dans « nv » : le professeur voit « ⚠ n question(s) non vérifiée(s) ».
 * Une seule tentative : l'écriture échoue si l'élève a déjà une note.
 */
import { verifyToken, adminToken } from './premium.js';
import { checkGrade, fsGet, fsCreate, okIds, mentionOf } from './grade.js';

const H = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
const out = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: H });
const r2 = n => Math.round((+n || 0) * 100) / 100;

export async function onRequestPost(context) {
  const { request, env } = context;
  let b; try { b = await request.json(); } catch (e) { return out({ ok: false, error: 'Requête invalide.' }, 400); }
  const tok = b && b.idToken || String(request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  const who = await verifyToken(tok); if (!who) return out({ ok: false, error: 'Connecte-toi pour envoyer ta note.' }, 401);
  const code = String(b.code || ''), aid = String(b.aid || ''); if (!okIds(code, aid)) return out({ ok: false, error: 'Contrôle inconnu.' }, 400);
  let at = null; try { at = await adminToken(env); } catch (e) {}
  if (!at) return out({ ok: false, error: 'Serveur non configuré (compte de service Firebase manquant).' }, 501);

  let ctrl, mem;
  try { [ctrl, mem] = await Promise.all([fsGet('classes/' + code + '/ctrls/' + aid, at), fsGet('classes/' + code + '/members/' + who.uid, at)]); }
  catch (e) { return out({ ok: false, error: 'Lecture impossible, réessaie.' }, 502); }
  if (!ctrl) return out({ ok: false, error: 'Ce contrôle n’existe plus.' }, 404);
  if (!mem) return out({ ok: false, error: 'Tu n’es pas inscrit dans cette classe.' }, 403);
  if (ctrl.closed === true) return out({ ok: false, error: 'Le contrôle est clos.' }, 403);

  const items = (Array.isArray(b.items) ? b.items : []).slice(0, 80).filter(it => it && /^\d{1,2}-\d{1,2}$/.test(String(it.q || '')));
  const byQ = {}; items.forEach(it => { byQ[String(it.q)] = it; });
  /* barème de référence : celui publié par le prof (anciens contrôles : celui envoyé par le navigateur) */
  const spec = ctrl.qs && typeof ctrl.qs === 'object' ? ctrl.qs : null;
  const keys = spec ? Object.keys(spec) : Object.keys(byQ);
  let note = 0, total = 0, nv = 0, nq = 0;
  for (const k of keys) {
    const m = spec ? (+spec[k].m || 0) : Math.max(0, Math.min(20, +byQ[k].m || 0)); if (!(m > 0)) continue;
    total += m; nq++;
    const it = byQ[k]; if (!it) continue;                     // question absente = 0
    const g = it.tok ? await checkGrade(env, it.tok) : null;
    if (g && g.u === who.uid && g.c === code && g.a === aid && g.q === k && Math.abs((+g.m || 0) - m) < 0.01) { note += Math.max(0, Math.min(m, +g.p || 0)); continue; }
    const p = Math.max(0, Math.min(m, +it.p || 0)); if (p > 0) { note += p; nv++; }
  }
  if (!spec) nv = nq;                                          // ancien contrôle : rien n'est vérifiable
  if (!(total > 0)) return out({ ok: false, error: 'Aucune question notée.' }, 400);
  const n20 = Math.max(0, Math.min(20, r2(note / total * 20)));
  const weak = (Array.isArray(b.weak) ? b.weak : []).slice().sort((a, c) => (+c.lost || 0) - (+a.lost || 0)).slice(0, 8)
    .map(w => ({ q: String(w.q || '').slice(0, 80), lost: r2(w.lost), max: r2(w.max), sec: String(w.sec || '').slice(0, 80), ch: String(w.ch || '').slice(0, 40) }));
  const doc = { uid: who.uid, name: String(mem.name || 'Élève').slice(0, 80), n20, note: r2(note), total: r2(total), mention: mentionOf(n20), weak, t: Date.now(), nv, nq, srv: true };
  let st; try { st = await fsCreate('classes/' + code + '/ctrls/' + aid + '/res/' + who.uid, doc, at); }
  catch (e) { return out({ ok: false, error: 'Écriture impossible, réessaie.' }, 502); }
  if (st === 'exists') return out({ ok: false, error: 'Tu as déjà composé ce contrôle.' }, 409);
  return out({ ok: true, n20, note: doc.note, total: doc.total, nv });
}
