/* Brio Intelligence — corpus reproductible de vérification des calculs (avant / après)
   node tests/verify.test.mjs  → compare l'ancien vérificateur d'app.js (v243) et brio-verify.js (v244) */
import fs from 'fs'; import { createRequire } from 'module'; const require = createRequire(import.meta.url);
const V = require('../brio-verify.js');
const app = fs.readFileSync(process.argv[2] || new URL('../app.js', import.meta.url).pathname, 'utf8');
const i0 = app.indexOf('function agEvalNum('), i1 = app.indexOf('/* Normalise les maths pour un rendu fiable');
const OLD = new Function(app.slice(i0, i1) + '; return agVerifyArithmetic;')();
const oldFlags = t => /🔎/.test(OLD(t));
const OK = ['Ec = ½ m v² = ½ × 1000 × 20² = 200 000 J', 'Ec = 0,5 × 1000 × 400 = 200 000 J = 200 kJ', 'W(F) = 20 × 10 × cos(30°) = 200 × (√3/2) = 100√3 ≈ 173 J',
  'P = W/Δt = 173/5 ≈ 34,6 W', 'f = 200 000/50 = 4 000 N', 'd′ = 4 × 50 = 200 m', 'Epp = mgh = 0,1 × 10 × 5 = 5 J', 'v² = (2 × 5)/0,1 = 100 et v = 10 m·s⁻¹',
  'v = √((2 × 3)/0,1) = √60 ≈ 7,75 m·s⁻¹', 'v₀ = 72/3,6 = 20 m·s⁻¹', 'Δ = b² − 4ac = 9 − 8 = 1', 'x = (−3 + 1)/2 = −1', 'P(A) = 3/10 = 0,3',
  'La moyenne : (12 + 15 + 9)/3 = 12', '2,5.10^-3 × 4 = 10^-2', 'n(CO₂) = m/M = 4,4/44 = 0,1 mol', 'C = n/V = 0,1/0,5 = 0,2 mol·L⁻¹', 'sin(π/6) = 1/2 = 0,5',
  'U = R × I = 100 × 0,02 = 2 V', 'Le contrôle commence à 8 h 30 = dans 9 h 12 min', '2 × 3 + 4 = 10', 'e^0 = 1', '1 + 1 = 2, et 2 + 2 = 4.', 'x² − 5x + 6 = 0 ⟺ x = 2 ou x = 3',
  '$\\frac{1}{2} \\times 1000 \\times 20^{2} = 200\\,000$ J', '10% de 200 = 20', '3,14 × 2 ≈ 6,28', '2^10 = 1024', 'La note : 13 + 1,5 = 14,5/20', 'Total : 0,5 + 0 + 0,25 + 0 = 0,75 / 2',
  'Moyenne = (14 × 9 + 12 × 7)/16 = 13,125', 'W = F·d·cos α = 20 × 10 × 1 = 200 J', '12 ÷ 4 = 3', '4 x 5 = 20', '٣ × ٤ = ١٢', 'L’année 2024 − 2021 = 3 ans', 'x = 5 – 3 = 2',
  'a = 2, b = 3 donc a + b = 5', 'f(2) = 2² + 1 = 5', 'W(f) = 0 − 200 000 = −200 000 J', 'E = 6,67 × 10^-11 × 2 = 1,334 × 10^-10', 'T = 2π√(L/g) ≈ 2,8 s',
  '100√3 = 173,2', 'Ec(i) = ½ m v₀² = ½ × 1000 × 20² = 200 000 J.'];
const BAD = ['3 × 4 = 13', 'Ec = 0,5 × 1000 × 20² = 20 000 J', 'P = 173/5 ≈ 3,46 W', 'f = 200 000/50 = 400 N', 'v = √((2 × 3)/0,1) = √60 ≈ 7,1', '(12 + 15 + 9)/3 = 13',
  '2,5 × 10^-3 × 4 = 0,1', '½ × 2 × 3² = 18', 'n = 4,4/44 = 1 mol', 'U = 100 × 0,02 = 20 V', 'Moyenne = (14 × 9 + 12 × 7)/16 = 14,2', '$\\frac{12}{3} = 5$',
  '0 − 200 000 = 200 000', '4 x 5 = 25', '1 + 1 = 3', 'x = (−3 + 1)/2 = 1', '٣ × ٤ = ١١', '100√3 = 137'];
let pass = 0, fail = 0, fpN = 0, fpO = 0, tpN = 0, tpO = 0;
OK.forEach(t => { const n = V.check(t).length > 0, o = oldFlags(t); if (n) { fpN++; console.log('FAUSSE ALERTE (v244) :', t, JSON.stringify(V.check(t))); } if (o) fpO++; });
BAD.forEach(t => { const n = V.check(t).length > 0, o = oldFlags(t); if (n) tpN++; else console.log('NON DÉTECTÉ (v244) :', t); if (o) tpO++; });
console.log('\nCorpus : ' + OK.length + ' égalités justes, ' + BAD.length + ' fausses');
console.log('AVANT (agVerifyArithmetic v243) : erreurs détectées ' + tpO + '/' + BAD.length + ' · fausses alertes ' + fpO + '/' + OK.length);
console.log('APRÈS (brio-verify.js v244)     : erreurs détectées ' + tpN + '/' + BAD.length + ' · fausses alertes ' + fpN + '/' + OK.length);
const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
ok(fpN === 0, 'aucune fausse alerte sur les ' + OK.length + ' égalités justes');
ok(tpN === BAD.length, 'toutes les égalités fausses détectées');
const an = V.annotate('Donc 0 − 200 000 = 200 000 J.'); ok(/Vérification automatique/.test(an.text) && /−?-?200\u202f000/.test(an.text), 'note de vérification lisible : ' + an.text.split('\n').pop());
console.log(pass + ' PASS / ' + fail + ' FAIL'); process.exit(fail ? 1 : 0);
