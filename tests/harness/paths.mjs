/* Chemins portables des tests Brio (aucun chemin absolu) : ROOT = racine du projet ; OUT = dossier des sorties (captures, rapports JSON). */
import path from 'path'; import { fileURLToPath } from 'url'; import fs from 'fs';
const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(here, '..', '..');
export const OUT = (process.env.BRIO_TEST_OUT ? path.resolve(process.env.BRIO_TEST_OUT) : path.join(ROOT, 'tests', '.out')) + path.sep;
fs.mkdirSync(OUT, { recursive: true });
/* sous-dossiers de sortie utilisés par les suites (« OUT + 'v253/…' ») : créés d'avance, pour qu'aucune suite n'échoue sur un dossier absent */
try { for (const f of fs.readdirSync(path.join(ROOT, 'tests'))) { if (!/\.mjs$/.test(f)) continue; const s = fs.readFileSync(path.join(ROOT, 'tests', f), 'utf8'), re = /(?:__OUT \+ ['"]|\$\{__OUT\}|OUT \+ ['"])([\w.-]+(?:\/[\w.-]+)*)\//g; let m; while ((m = re.exec(s))) fs.mkdirSync(path.join(OUT, m[1]), { recursive: true }); } } catch (_) {}
