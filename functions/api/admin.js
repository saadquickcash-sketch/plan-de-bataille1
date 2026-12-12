/**
 * Brio — RÔLE ADMINISTRATEUR vérifié par le serveur.
 *   GET /api/admin  + Authorization: Bearer <jeton Firebase>  →  { admin: true|false, verified }
 * L'adresse e-mail de l'administrateur n'est plus dans le code public du site : elle est ici
 * (ou dans la variable Cloudflare ADMIN_EMAILS, séparées par des virgules), et l'e-mail doit être vérifié.
 * Les règles Firestore appliquent la même condition à toutes les données sensibles.
 */
import { verifyToken } from './premium.js';
const DEF = 'saad.quickcash@gmail.com';
export function admins(env) { return String(env.ADMIN_EMAILS || DEF).toLowerCase().split(',').map(s => s.trim()).filter(Boolean); }
export async function onRequestGet(context) {
  const { request, env } = context;
  const who = await verifyToken((request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '')).catch(() => null);
  const h = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
  if (!who) return new Response(JSON.stringify({ admin: false }), { status: 401, headers: h });
  const isA = admins(env).indexOf(who.email) >= 0;
  return new Response(JSON.stringify({ admin: isA && who.verified, verified: who.verified, needVerify: isA && !who.verified }), { headers: h });
}
