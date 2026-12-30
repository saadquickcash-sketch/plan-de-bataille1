/* Lanceur reproductible de TOUS les tests Brio (v255.0.1).
   Chaque suite est comptée par SA ligne de bilan « N PASS / M FAIL » ; une suite qui s'arrête sans bilan est un échec.
   Usage : cd tests && npm ci && npx playwright install chromium && node run-all.mjs [--node-only] [filtre]
   Sorties (captures, JSON) : tests/.out/ (ou BRIO_TEST_OUT). Aucun chemin absolu, aucun secret, aucune IA réelle (IA simulée). */
import { spawnSync } from 'child_process'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const ORDER = ['ai-server', 'verify', 'owner-isolation', 'memory-ui', 'brio-intel', 'brio2', 'vscript', 'vscript-ai', 'core', 'core-flow', 'knowledge', 'knowledge-flow', 'symbolic', 'v248-flow', 'v249',
  'v250-vplan', 'v250-flow', 'v251-science', 'v251-flow', 'v252-scene', 'v252-flow', 'v253-oracle', 'v253-integrity', 'v253-flow', 'v253-repro', 'v254-cognition', 'v254-repro', 'v254-flow', 'v254-server',
  'v2541-integration', 'v2541-regress', 'v255-reason', 'v255-flow', 'v255-bench', 'v2550-audit', 'v2550-flow', 'v2551-reason', 'v2551-flow', 'v2551-bench', 'verify-corpus-site'];
const args = process.argv.slice(2), nodeOnly = args.includes('--node-only'), filt = args.find(a => !a.startsWith('--'));
let pass = 0, fail = 0, bad = [], rows = [];
for (const name of ORDER) { const f = path.join(here, name + '.test.mjs'); if (!fs.existsSync(f)) continue; if (filt && !name.includes(filt)) continue;
  const src = fs.readFileSync(f, 'utf8'), browser = /harness\/lib\.mjs/.test(src); if (nodeOnly && browser) continue;
  const t0 = Date.now(), r = spawnSync(process.execPath, [f], { cwd: path.dirname(here), encoding: 'utf8', timeout: 900000, maxBuffer: 64 << 20 }), out = (r.stdout || '') + (r.stderr || '');
  let m = out.match(/^(\d+) PASS \/ (\d+) FAIL\s*$/m), p = 0, k = 0;
  if (m) { p = +m[1]; k = +m[2]; } else if (name === 'verify-corpus-site') { const a = out.match(/alertes : (\d+)/); if (a) { p = 1; k = +a[1] ? 1 : 0; m = a; } }
  const fails = out.split('\n').filter(l => /^FAIL /.test(l));
  if (!m) bad.push(name + ' : arrêtée sans bilan' + (r.signal ? ' (' + r.signal + ')' : '') + ' — ' + out.trim().split('\n').slice(-2).join(' | ').slice(0, 200));
  pass += p; fail += k; rows.push({ name, p, k, s: Math.round((Date.now() - t0) / 1000), fails });
  console.log((m && !k ? 'ok  ' : 'KO  ') + name.padEnd(20) + String(p).padStart(4) + ' PASS / ' + k + ' FAIL  (' + rows[rows.length - 1].s + ' s)'); fails.forEach(l => console.log('      ' + l.slice(0, 200))); }
console.log('\nTOTAL : ' + pass + ' PASS / ' + fail + ' FAIL sur ' + rows.length + ' suites' + (bad.length ? ' ; ' + bad.length + ' suite(s) sans bilan :\n  ' + bad.join('\n  ') : ''));
process.exit(fail || bad.length ? 1 : 0);
