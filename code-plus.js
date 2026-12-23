/* =========================================================================
   Brio — Éditeur de code « tous langages » (v217), extension de code-editor.js
   • 61 langages colorés (registre LANGS) + DÉTECTION automatique du langage collé
   • numéros de ligne, fermeture auto des ( [ { " ', indentation auto, Ctrl+/ commenter, Ctrl+Entrée exécuter
   • exécution RÉELLE dans le navigateur : HTML/CSS/JS (console), Python (Pyodide, chargé à la demande),
     SQL (sql.js, à la demande), Markdown (aperçu), JSON (validation + mise en forme)
   • pour les autres langages : « Simulation IA » clairement signalée (ce n'est PAS une vraie exécution)
   • 🧠 Brio comprend ton code : expliquer, trouver les erreurs, améliorer, commenter, traduire
========================================================================= */
(function () {
  'use strict';
  var API = window.PB_codeAPI; if (!API || window.PB_codePlus) return; window.PB_codePlus = 1;
  var ta = API.textarea, wrap = ta.parentNode, pre = wrap.querySelector('.ed-pre'), frame = document.getElementById('codeFrame'), left = document.querySelector('.code-left'), right = document.querySelector('.code-right');
  var PYO = window.PB_PYODIDE_URL || 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/', SQLJS = window.PB_SQLJS_URL || 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/';
  function $(h) { var d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstChild; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function L() { return langInfo(API.lang()); }
  function toast(t) { var el = document.getElementById('toast'); if (!el) return; el.textContent = t; el.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove('on'); }, 2200); }

  /* ---------------- styles ---------------- */
  var css = document.createElement('style'); css.textContent = [
    '.hy{color:#4ec9b0}.hb{color:#4fc1ff}.hp{color:#c586c0}.hv{color:#9cdcfe;font-style:italic}.hd-add{color:#7ee787;background:rgba(46,160,67,.15)}.hd-del{color:#ffa198;background:rgba(248,81,73,.15)}',
    '.ed-wrap{--gut:44px}.ed-gut{position:absolute;left:0;top:0;bottom:0;width:var(--gut);overflow:hidden;background:#1a1a1a;border-right:1px solid #2c2c2c;z-index:2;pointer-events:none}',
    '.ed-gut pre{margin:0;padding:12px 8px 12px 0;text-align:right;color:#6e7681;font:13px/1.5 "JetBrains Mono",monospace;white-space:pre}',
    '.ed-wrap .ed-pre,.ed-wrap #edTa{padding-left:calc(var(--gut) + 10px)!important}',
    '#edTa{color:transparent;caret-color:#fff;background:transparent;z-index:3;resize:none;outline:none}#edTa::selection{background:rgba(56,139,253,.4);color:transparent}',
    '.ed-status{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:6px 10px;background:#007acc;color:#fff;font:600 .76rem/1.2 "JetBrains Mono",monospace;border-radius:0 0 10px 10px;margin-top:-1px}',
    '.ed-status .sp{flex:1}.ed-lang{display:inline-flex;align-items:center;gap:5px;background:rgba(255,255,255,.16);border:0;color:#fff;border-radius:6px;padding:3px 8px;font:inherit;cursor:pointer}',
    '.ed-sugg{background:#ffd33d;color:#1b1f23;border:0;border-radius:6px;padding:3px 8px;font:inherit;cursor:pointer}',
    '.ed-wrap{border-radius:0 10px 0 0}',
    '.ed-langmenu{position:fixed;z-index:2147483100;background:var(--card,#fff);color:var(--text,#222);border:1px solid var(--border,#ddd);border-radius:14px;box-shadow:0 20px 50px rgba(0,0,0,.25);padding:8px;width:min(340px,92vw);max-height:60vh;overflow:auto}',
    '.ed-langmenu input{width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid var(--border,#ddd);border-radius:10px;font:inherit;margin-bottom:6px;background:transparent;color:inherit}',
    '.ed-langmenu button{display:flex;gap:8px;width:100%;text-align:left;border:0;background:none;color:inherit;padding:7px 9px;border-radius:8px;font:inherit;cursor:pointer}.ed-langmenu button:hover,.ed-langmenu button.on{background:rgba(108,92,231,.12)}',
    '.ed-langmenu small{margin-left:auto;color:var(--muted,#888);font-family:"JetBrains Mono",monospace}',
    '.pbc-con{margin-top:10px;border:1px solid var(--border);border-radius:12px;background:#0d1117;color:#c9d1d9;font:12.5px/1.45 "JetBrains Mono",monospace;overflow:hidden}',
    '.pbc-con-h{display:flex;align-items:center;gap:8px;padding:6px 10px;background:#161b22;color:#8b949e;font-weight:700}.pbc-con-h .sp{flex:1}.pbc-con-h button{border:1px solid #30363d;background:none;color:#c9d1d9;border-radius:6px;padding:2px 8px;font:inherit;cursor:pointer}',
    '.pbc-con-b{max-height:200px;overflow:auto;padding:8px 10px;white-space:pre-wrap;word-break:break-word}.pbc-con-b .w{color:#d29922}.pbc-con-b .e{color:#ff7b72}.pbc-con-b .i{color:#8b949e}',
    '.pbc-stdin{display:none;padding:8px 10px;border-top:1px solid #30363d}.pbc-stdin.on{display:block}.pbc-stdin textarea{width:100%;box-sizing:border-box;min-height:54px;background:#0d1117;color:#c9d1d9;border:1px solid #30363d;border-radius:8px;font:inherit;padding:6px}',
    '.pbc-ai{margin-top:12px;border:1px solid var(--border);border-radius:16px;padding:12px;background:linear-gradient(135deg,rgba(108,92,231,.08),rgba(56,189,248,.05)),var(--card)}',
    '.pbc-ai-h{display:flex;align-items:center;gap:8px;font-weight:800;margin-bottom:8px}.pbc-ai-b{display:flex;flex-wrap:wrap;gap:6px}',
    '.pbc-ai-b button,.pbc-ai-b select{border:1px solid var(--border);background:var(--card);color:var(--text);border-radius:999px;padding:7px 12px;font:inherit;font-size:.84rem;font-weight:700;cursor:pointer}',
    '.pbc-ai-b button:hover{border-color:var(--royal,#6c5ce7)}.pbc-ai-out{margin-top:10px;font-size:.92rem;line-height:1.55;overflow-wrap:anywhere}.pbc-ai-out:empty{display:none}',
    '.pbc-ai-out pre{background:#1e1e1e;color:#d4d4d4;border-radius:10px;padding:10px;overflow:auto;font:12.5px/1.5 "JetBrains Mono",monospace;margin:8px 0 4px;white-space:pre}',
    '.pbc-ai-out code{font-family:"JetBrains Mono",monospace;font-size:.86em;background:rgba(108,92,231,.1);padding:1px 4px;border-radius:4px}.pbc-ai-out pre code{background:none;padding:0}',
    '.pbc-cbtn{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}.pbc-cbtn button{border:1px solid var(--border);background:var(--card);color:var(--text);border-radius:8px;padding:4px 10px;font:inherit;font-size:.78rem;cursor:pointer}',
    '.pbc-sim{display:inline-block;background:#fff3cd;color:#7a5b00;border-radius:8px;padding:4px 9px;font-size:.8rem;font-weight:700;margin-bottom:6px}',
    '.pbc-dots{display:inline-block;width:1.2em;text-align:left}.pbc-dots:after{content:"…";animation:pbcd 1.2s steps(3) infinite}@keyframes pbcd{0%{content:"."}33%{content:".."}66%{content:"…"}}',
    '@media(max-width:560px){.ed-wrap{--gut:34px}.ed-gut pre,.ed-pre,#edTa{font-size:12px!important}.pbc-ai-b button{padding:7px 10px}}'
  ].join(''); document.head.appendChild(css);

  /* ---------------- numéros de ligne ---------------- */
  var gut = $('<div class="ed-gut"><pre></pre></div>'); wrap.insertBefore(gut, wrap.firstChild);
  var gpre = gut.firstChild, lastN = 0;
  function gutter() { var n = ta.value.split('\n').length; if (n !== lastN) { var s = ''; for (var i = 1; i <= n; i++) s += i + '\n'; gpre.textContent = s; lastN = n; } gpre.style.transform = 'translateY(' + (-ta.scrollTop) + 'px)'; }
  ta.addEventListener('scroll', gutter);

  /* ---------------- détection du langage ---------------- */
  var RULES = [
    ['html', /^\s*<!doctype html|<html[\s>]|<\/(div|body|head|p|span|button)>/i, 4], ['xml', /^\s*<\?xml/, 5], ['php', /<\?php|\$\w+\s*=.*;\s*$/m, 4],
    ['python', /^\s*def \w+\(.*\)\s*:|^\s*(import \w+|from \w+ import)|^\s*print\(|^\s*elif |^\s*for \w+ in .*:\s*$|^\s*if .*:\s*$/m, 3],
    ['java', /public\s+static\s+void\s+main|System\.out\.print|public\s+class\s+\w+/, 5], ['csharp', /using System;|Console\.Write(Line)?\(|namespace \w+\s*\{/, 5],
    ['cpp', /#include\s*<(iostream|vector|string)>|std::|cout\s*<<|cin\s*>>/, 5], ['c', /#include\s*<(stdio|stdlib|string|math)\.h>|\bprintf\s*\(|\bscanf\s*\(/, 4],
    ['go', /^package \w+|func main\(\)|fmt\.Print/m, 5], ['rust', /fn main\(\)|println!\(|let mut |impl \w+/, 5], ['kotlin', /fun main\(|\bval \w+\s*=|println\(/, 2],
    ['swift', /import (SwiftUI|UIKit|Foundation)|func \w+\(.*\)\s*->|\bguard let\b/, 4], ['ts', /:\s*(string|number|boolean)\b[;,)=]|interface \w+\s*\{|\btype \w+\s*=/, 3],
    ['js', /console\.log\(|document\.|function\s+\w+\s*\(|=>|\b(let|const) \w+\s*=/, 2], ['ruby', /^\s*def \w+[^:(]*$|^\s*end\s*$|\bputs\b/m, 2],
    ['sql', /\bselect\b[\s\S]*\bfrom\b|\bcreate table\b|\binsert into\b|\bupdate \w+ set\b/i, 4], ['bash', /^#!\/bin\/(ba|z)?sh|^\s*echo |^\s*fi\s*$|^\s*done\s*$|\$\{?\w+\}?/m, 2],
    ['css', /^[\w.#:\-\[\]=" ,>*]+\{\s*[\w-]+\s*:[^;]+;/m, 3], ['r', /<-\s*\w|\blibrary\(|data\.frame\(/, 4], ['lua', /\blocal \w+\s*=|^\s*end\s*$|\bthen\b/m, 2],
    ['markdown', /^#{1,6} \S|^\s*[-*] \S|\*\*\w[^*]*\*\*|\[[^\]]+\]\([^)]+\)/m, 2], ['latex', /\\(documentclass|begin\{|section\{|frac\{)/, 5],
    ['yaml', /^[\w-]+:\s+\S.*\n[\w-]+:\s/m, 2], ['json', /^\s*[\[{][\s\S]*[\]}]\s*$/, 1], ['matlab', /^\s*function\s+\[?.*\]?\s*=|\bdisp\(|\bzeros\(/m, 3],
    ['pascal', /^\s*program \w+;|\bbegin\b[\s\S]*\bend\./im, 5], ['algo', /\b(algorithme|début|debut|fin\s*si|finsi|tantque|tant que|finpour|écrire|ecrire|lire)\b/i, 4],
    ['haskell', /^\w+ :: |^main = |\bwhere$/m, 4], ['dart', /void main\(\)|import 'package:/, 5], ['scala', /object \w+ extends App|def main\(args: Array\[String\]\)/, 5],
    ['dockerfile', /^FROM \S+|^RUN |^CMD \[/m, 4], ['makefile', /^[\w.\-]+:.*\n\t/m, 4], ['diff', /^(\+\+\+|---) |^@@ /m, 5], ['asm', /^\s*(mov|push|pop|jmp|int)\s+\w+/im, 4],
    ['powershell', /\b(Write-Host|Get-ChildItem|\$PSVersionTable)\b/, 5], ['perl', /^use strict;|\bmy \$\w+/m, 4], ['elixir', /\bdefmodule\b|\|>/, 4], ['julia', /\bprintln\(|\bfunction \w+\(.*\)\n[\s\S]*\bend\b/, 2]
  ];
  function detect(code) {
    code = String(code || '').slice(0, 6000); if (code.trim().length < 12) return null;
    if (/^\s*[\[{]/.test(code)) { try { JSON.parse(code); return 'json'; } catch (e) {} }
    var best = null, bs = 0;
    RULES.forEach(function (r) { var m = code.match(new RegExp(r[1].source, r[1].flags.indexOf('g') >= 0 ? r[1].flags : r[1].flags + 'g')); if (!m) return; var sc = r[2] * Math.min(4, m.length); if (sc > bs) { bs = sc; best = r[0]; } });
    if (best === 'js' && /:\s*(string|number|boolean)\b/.test(code)) best = 'ts';
    if (best === 'c' && /std::|cout|#include\s*<iostream>/.test(code)) best = 'cpp';
    return bs >= 4 ? best : null;
  }
  function extFor(id) { var o = LANGS[id]; if (!o) return 'txt'; var M = { js: 'js', ts: 'ts', python: 'py', csharp: 'cs', cpp: 'cpp', bash: 'sh', markdown: 'md', latex: 'tex', yaml: 'yml', haskell: 'hs', rust: 'rs', kotlin: 'kt', ruby: 'rb', matlab: 'm', pascal: 'pas', fortran: 'f90', powershell: 'ps1', perl: 'pl', erlang: 'erl', elixir: 'ex', julia: 'jl', clojure: 'clj', lisp: 'lisp', ocaml: 'ml', fsharp: 'fs', prolog: 'pro', cobol: 'cob', vhdl: 'vhd', verilog: 'v', objc: 'mm', groovy: 'groovy', asm: 'asm', dockerfile: 'dockerfile', makefile: 'mk', solidity: 'sol', graphql: 'graphql', scss: 'scss', vb: 'vb', txt: 'txt' }; return M[id] || id; }
  function renameTo(id) { var f = API.files()[API.active()]; if (!f) return; var base = f.name.replace(/\.[^.\/]+$/, ''); if (id === 'dockerfile') API.rename('Dockerfile'); else if (id === 'makefile') API.rename('Makefile'); else API.rename((base || 'main') + '.' + extFor(id)); status(); }

  /* ---------------- barre d'état ---------------- */
  var bar = $('<div class="ed-status"><button class="ed-lang" type="button" title="Changer de langage"></button><span class="ed-info"></span><span class="sp"></span><span class="ed-run-hint"></span></div>');
  wrap.parentNode.insertBefore(bar, wrap.nextSibling);
  var langBtn = bar.querySelector('.ed-lang'), info = bar.querySelector('.ed-info'), hint = bar.querySelector('.ed-run-hint'), sugg = null;
  var RUN_TXT = { web: '▶ exécution réelle', py: '▶ Python réel (Pyodide)', sql: '▶ SQL réel (sql.js)', md: '▶ aperçu', json: '▶ vérification' };
  function status() {
    var o = L(), v = ta.value; langBtn.innerHTML = '<span>' + (o.i || '📄') + '</span> ' + esc(o.n || o.id) + ' ▾';
    info.textContent = v.split('\n').length + ' lignes · ' + v.length + ' car.';
    hint.textContent = RUN_TXT[o.run] || (o.id === 'txt' ? '' : '🧠 simulation IA'); gutter();
    var d = detect(v); if (sugg) { sugg.remove(); sugg = null; }
    if (d && d !== o.id && !(d === 'js' && o.id === 'html') && !(o.id === 'ts' && d === 'js') && !(o.id === 'cpp' && d === 'c')) {
      sugg = $('<button class="ed-sugg" type="button"></button>'); sugg.textContent = 'Ça ressemble à du ' + LANGS[d].n + ' → passer en .' + extFor(d) + ' ?';
      sugg.addEventListener('click', function () { renameTo(d); toast('Langage : ' + LANGS[d].n); }); bar.insertBefore(sugg, bar.querySelector('.sp'));
    }
  }
  langBtn.addEventListener('click', function (e) {
    e.stopPropagation(); var old = document.querySelector('.ed-langmenu'); if (old) { old.remove(); return; }
    var m = $('<div class="ed-langmenu"><input placeholder="Chercher un langage… (ex. python, c++, sql)"><div></div></div>'), list = m.lastChild, inp = m.firstChild;
    function fill(q) { q = (q || '').toLowerCase(); list.innerHTML = ''; Object.keys(LANGS).map(function (k) { return LANGS[k]; }).sort(function (a, b) { return a.n.localeCompare(b.n); })
      .filter(function (o) { return !q || (o.n + ' ' + o.id + ' ' + (o.e || '')).toLowerCase().indexOf(q) >= 0; }).forEach(function (o) {
        var b = document.createElement('button'); b.type = 'button'; if (o.id === L().id) b.className = 'on'; b.innerHTML = '<span>' + (o.i || '📄') + '</span>' + esc(o.n) + '<small>.' + extFor(o.id) + '</small>';
        b.addEventListener('click', function () { renameTo(o.id); m.remove(); }); list.appendChild(b); }); }
    fill(''); document.body.appendChild(m); var r = langBtn.getBoundingClientRect(); m.style.left = Math.max(8, Math.min(r.left, innerWidth - m.offsetWidth - 8)) + 'px'; m.style.top = Math.max(8, r.top - m.offsetHeight - 6) + 'px';
    inp.addEventListener('input', function () { fill(inp.value); }); inp.focus();
    setTimeout(function () { document.addEventListener('click', function cl(ev) { if (!m.contains(ev.target)) { m.remove(); document.removeEventListener('click', cl); } }); }, 0);
  });
  var stT = null; ta.addEventListener('input', function () { gutter(); clearTimeout(stT); stT = setTimeout(status, 350); });
  document.addEventListener('pb-code-file', function () { lastN = 0; status(); });
  /* collage dans un fichier vide ou .txt : on choisit le bon langage tout seul */
  ta.addEventListener('paste', function () { var before = ta.value.trim(); setTimeout(function () { var o = L(); if (before && o.id !== 'txt') return status(); var d = detect(ta.value); if (d && d !== o.id) { renameTo(d); toast('Langage détecté : ' + LANGS[d].n); } else status(); }, 30); });

  /* ---------------- confort d'écriture ---------------- */
  var PAIRS = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'", '`': '`' };
  function commentOf(o) { var lc = Array.isArray(o.lc) ? o.lc[0] : o.lc; if (lc) return [lc, '']; if (o.bc) return [o.bc[0] + ' ', ' ' + o.bc[1]]; if (o.id === 'html' || o.id === 'xml' || o.id === 'markdown') return ['<!-- ', ' -->']; if (o.id === 'css') return ['/* ', ' */']; if (/yaml|toml|ini/.test(o.id)) return ['#', '']; return ['//', '']; }
  function setVal(v, s, e) { ta.value = v; ta.selectionStart = s; ta.selectionEnd = e == null ? s : e; API.setContent(v); ta.selectionStart = s; ta.selectionEnd = e == null ? s : e; gutter(); }
  ta.addEventListener('keydown', function (e) {
    var v = ta.value, s = ta.selectionStart, en = ta.selectionEnd, o = L();
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); var rb = document.getElementById('edRun'); if (rb) rb.click(); return; }
    if ((e.ctrlKey || e.metaKey) && (e.key === '/' || e.code === 'Slash')) {
      e.preventDefault(); var ls = v.lastIndexOf('\n', s - 1) + 1, le = v.indexOf('\n', en - (en > s && v[en - 1] === '\n' ? 1 : 0)); if (le < 0) le = v.length;
      var c = commentOf(o), lines = v.slice(ls, le).split('\n'), all = lines.every(function (l) { return !l.trim() || l.trim().indexOf(c[0].trim()) === 0; });
      var nl = lines.map(function (l) { if (!l.trim()) return l; if (all) { var i = l.indexOf(c[0].trim()); var r = l.slice(0, i) + l.slice(i + c[0].trim().length).replace(/^ /, ''); if (c[1]) r = r.replace(new RegExp('\\s?' + c[1].trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$'), ''); return r; } var ind = l.match(/^\s*/)[0]; return ind + c[0] + (c[0].slice(-1) === ' ' ? '' : ' ') + l.slice(ind.length) + c[1]; }).join('\n');
      setVal(v.slice(0, ls) + nl + v.slice(le), ls, ls + nl.length); return;
    }
    if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.altKey) {
      var ls2 = v.lastIndexOf('\n', s - 1) + 1, line = v.slice(ls2, s), ind = line.match(/^[ \t]*/)[0], prev = line.trimEnd(), next = v.charAt(en);
      var extra = /[{[(]$/.test(prev) || (o.id === 'python' && /:$/.test(prev)) || (/^(lua|ruby|algo|pascal|bash|matlab|julia|vb|elixir)$/.test(o.id) && /(\bthen|\bdo|\bbegin|\balors|\bfaire|\belse|\bsinon)$/i.test(prev)) ? '  ' : '';
      e.preventDefault();
      if (extra && /[}\])]/.test(next) && /[{[(]$/.test(prev)) { var ins = '\n' + ind + extra + '\n' + ind; setVal(v.slice(0, s) + ins + v.slice(en), s + 1 + ind.length + extra.length); }
      else { var ins2 = '\n' + ind + extra; setVal(v.slice(0, s) + ins2 + v.slice(en), s + ins2.length); }
      return;
    }
    if (e.key === 'Tab' && e.shiftKey) { e.preventDefault(); var l0 = v.lastIndexOf('\n', s - 1) + 1; if (v.slice(l0, l0 + 2) === '  ') setVal(v.slice(0, l0) + v.slice(l0 + 2), Math.max(l0, s - 2)); return; }
    if (PAIRS[e.key] && !e.ctrlKey && !e.metaKey) {
      var after = v.charAt(en), bef = v.charAt(s - 1);
      if (s !== en) { e.preventDefault(); setVal(v.slice(0, s) + e.key + v.slice(s, en) + PAIRS[e.key] + v.slice(en), s + 1, en + 1); return; }
      if (/['"`]/.test(e.key) && (after === e.key)) { e.preventDefault(); setVal(v, s + 1); return; }
      if ((!after || /[\s)\]};,]/.test(after)) && !(/['"`]/.test(e.key) && /\w/.test(bef))) { e.preventDefault(); setVal(v.slice(0, s) + e.key + PAIRS[e.key] + v.slice(en), s + 1); return; }
    }
    if (/^[)\]}]$/.test(e.key) && v.charAt(s) === e.key && s === en) { e.preventDefault(); setVal(v, s + 1); return; }
    if (e.key === 'Backspace' && s === en && PAIRS[v.charAt(s - 1)] === v.charAt(s) && v.charAt(s)) { e.preventDefault(); setVal(v.slice(0, s - 1) + v.slice(s + 1), s - 1); }
  });

  /* ---------------- console ---------------- */
  var con = $('<div class="pbc-con"><div class="pbc-con-h">▣ Console<span class="sp"></span><button type="button" data-a="in">⌨ Entrées</button><button type="button" data-a="clr">Effacer</button></div><div class="pbc-con-b"><span class="i">La sortie de ton programme s’affiche ici.</span></div><div class="pbc-stdin"><div style="color:#8b949e;margin-bottom:4px">Entrées du programme (une par ligne) — lues par input() / scanf / Lire :</div><textarea spellcheck="false"></textarea></div></div>');
  right.appendChild(con); var cb = con.querySelector('.pbc-con-b'), stdin = con.querySelector('.pbc-stdin textarea');
  con.querySelector('[data-a="clr"]').addEventListener('click', function () { cb.innerHTML = ''; });
  con.querySelector('[data-a="in"]').addEventListener('click', function () { con.querySelector('.pbc-stdin').classList.toggle('on'); });
  function out(t, cls) { var s = document.createElement('span'); if (cls) s.className = cls; s.textContent = t; cb.appendChild(s); cb.scrollTop = cb.scrollHeight; }
  function clear(msg) { cb.innerHTML = ''; if (msg) out(msg + '\n', 'i'); }
  window.addEventListener('message', function (e) { var d = e.data; if (!d || !d.pbConsole || e.source !== frame.contentWindow) return; if (d.t === 'start') { clear(); return; } out(d.m + '\n', d.t === 'error' ? 'e' : d.t === 'warn' ? 'w' : ''); });
  function term(title, body, isErr) { frame.srcdoc = '<!doctype html><meta charset="utf-8"><body style="margin:0;background:#0d1117;color:#c9d1d9;font:13px/1.5 JetBrains Mono,monospace;padding:14px"><div style="color:#8b949e;margin-bottom:8px">' + title + '</div><pre style="margin:0;white-space:pre-wrap;color:' + (isErr ? '#ff7b72' : '#c9d1d9') + '">' + esc(body) + '</pre></body>'; }

  /* ---------------- exécution ---------------- */
  function loadScript(src) { return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = function () { rej(new Error('chargement impossible')); }; document.head.appendChild(s); }); }
  var pyW = null, pyReady = false;
  function runPython(code) {
    clear(pyReady ? '▶ Python…' : '⏳ Premier lancement : chargement de Python dans ton navigateur (≈ 10 Mo, une seule fois)…');
    term('Python (Pyodide) — la sortie s’affiche dans la console ↓', '');
    if (!pyW) {
      var src = "self.onmessage=async function(e){var d=e.data;try{if(!self.py){importScripts(d.url+'pyodide.js');self.py=await loadPyodide({indexURL:d.url});postMessage({ready:1});}"
        + "var py=self.py;py.setStdout({batched:function(s){postMessage({o:s+'\\n'})}});py.setStderr({batched:function(s){postMessage({e:s+'\\n'})}});py.globals.set('__pb_in',d.stdin||'');"
        + "await py.runPythonAsync(\"import sys,io,builtins\\nsys.stdin=io.StringIO(__pb_in)\\n__pb_l=iter(__pb_in.split(chr(10)))\\ndef __pb_input(p=''):\\n    print(p,end='')\\n    try:\\n        v=next(__pb_l)\\n    except StopIteration:\\n        raise EOFError('input() : plus d entree - ecris tes donnees dans Entrees')\\n    print(v)\\n    return v\\nbuiltins.input=__pb_input\");"
        + "try{await py.loadPackagesFromImports(d.code,{messageCallback:function(){}});}catch(x){}"
        + "var r=await py.runPythonAsync(d.code,{filename:'mon_programme.py'});if(r!==undefined&&r!==null&&String(r)!=='None')postMessage({o:String(r)+'\\n'});postMessage({done:1});}catch(err){postMessage({e:String(err&&err.message||err),done:1});}};";
      pyW = new Worker(URL.createObjectURL(new Blob([src], { type: 'application/javascript' })));
    }
    var t0 = Date.now(), guard = null, w = pyW, started = false;
    function stopGuard() { clearInterval(guard); }
    guard = setInterval(function () { if (pyReady && started && Date.now() - t0 > 20000) { stopGuard(); w.terminate(); pyW = null; pyReady = false; out('\n⛔ Arrêté après 20 s : boucle infinie ? (ou programme trop long)\n', 'e'); } }, 500);
    w.onmessage = function (e) { var d = e.data; if (d.ready) { pyReady = true; clear('▶ Python prêt.'); started = true; t0 = Date.now(); } if (d.o) out(d.o); if (d.e) out(cleanPyErr(d.e), 'e'); if (d.done) { stopGuard(); out('\n— terminé en ' + ((Date.now() - t0) / 1000).toFixed(2) + ' s —\n', 'i'); } };
    w.onerror = function () { stopGuard(); out('Python n’a pas pu se charger (connexion ?).\n', 'e'); pyW = null; };
    if (pyReady) { started = true; t0 = Date.now(); }
    w.postMessage({ code: code, stdin: stdin.value, url: PYO });
  }
  function cleanPyErr(m) {
    var lines = String(m).split('\n'), keep = [], last = '';
    for (var i = 0; i < lines.length; i++) { var l = lines[i]; if (l.trim()) last = l;
      if (/mon_programme\.py/.test(l)) { keep.push('  Ligne ' + ((l.match(/line (\d+)/) || [])[1] || '?') + (/, in (?!<module>)(\w+)/.test(l) ? ' (fonction ' + l.match(/, in (\w+)/)[1] + ')' : '')); if (lines[i + 1] && !/^\s*File /.test(lines[i + 1])) keep.push('    ' + lines[i + 1].trim()); } }
    var tr = { SyntaxError: 'Erreur de syntaxe (faute de frappe, « : » ou parenthèse oubliés ?)', NameError: 'Nom inconnu : variable ou fonction pas encore définie (ou mal orthographiée)', TypeError: 'Erreur de type : opération impossible entre ces valeurs', IndentationError: 'Erreur d’indentation : vérifie les espaces en début de ligne', ZeroDivisionError: 'Division par zéro', IndexError: 'Indice hors du tableau (liste trop courte)', KeyError: 'Clé absente du dictionnaire', ValueError: 'Valeur incorrecte (ex. int("abc"))', EOFError: 'Le programme attend une entrée : écris-la dans « ⌨ Entrées »', ModuleNotFoundError: 'Module introuvable dans le navigateur' };
    var k = (last.match(/^(\w+Error)/) || [])[1];
    return (keep.length ? 'Erreur :\n' + keep.join('\n') + '\n' : '') + last + '\n' + (k && tr[k] ? '→ ' + tr[k] + '\n' : ''); }
  var SQLp = null;
  function runSql(code) {
    clear('⏳ SQL…');
    (SQLp || (SQLp = loadScript(SQLJS + 'sql-wasm.js').then(function () { return window.initSqlJs({ locateFile: function (f) { return SQLJS + f; } }); }))).then(function (SQL) {
      var db = new SQL.Database(), res; try { res = db.exec(code); } catch (e) { clear(); out('Erreur SQL : ' + e.message + '\n', 'e'); term('SQL', 'Erreur : ' + e.message, true); return; }
      var h = '<!doctype html><meta charset="utf-8"><style>body{font:13px system-ui;margin:12px;color:#222}table{border-collapse:collapse;margin:10px 0 18px;min-width:50%}th,td{border:1px solid #ddd;padding:6px 10px;text-align:left}th{background:#f3f0ff}caption{text-align:left;color:#666;margin-bottom:4px}</style>';
      if (!res.length) h += '<p>✓ Requêtes exécutées (aucun résultat à afficher : ajoute un <code>SELECT</code>).</p>';
      res.forEach(function (r, i) { h += '<table><caption>Résultat ' + (i + 1) + ' · ' + r.values.length + ' ligne(s)</caption><tr>' + r.columns.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr>' + r.values.slice(0, 500).map(function (row) { return '<tr>' + row.map(function (v) { return '<td>' + esc(v == null ? 'NULL' : v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>'; });
      frame.srcdoc = h; clear(); out('✓ SQL exécuté dans le navigateur (base temporaire SQLite) — ' + res.length + ' résultat(s).\n', 'i'); db.close();
    }).catch(function () { SQLp = null; clear(); out('Le moteur SQL n’a pas pu se charger (connexion ?).\n', 'e'); });
  }
  function md2html(md) {
    var lines = String(md).split('\n'), h = '', inCode = false, list = null;
    function inl(t) { return esc(t).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<i>$1</i>').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank">$1</a>'); }
    function close() { if (list) { h += '</' + list + '>'; list = null; } }
    lines.forEach(function (l) {
      if (/^\s*```/.test(l)) { close(); h += inCode ? '</pre>' : '<pre>'; inCode = !inCode; return; } if (inCode) { h += esc(l) + '\n'; return; }
      var m; if ((m = l.match(/^(#{1,6})\s+(.*)/))) { close(); h += '<h' + m[1].length + '>' + inl(m[2]) + '</h' + m[1].length + '>'; return; }
      if ((m = l.match(/^\s*[-*+]\s+(.*)/))) { if (list !== 'ul') { close(); h += '<ul>'; list = 'ul'; } h += '<li>' + inl(m[1]) + '</li>'; return; }
      if ((m = l.match(/^\s*\d+\.\s+(.*)/))) { if (list !== 'ol') { close(); h += '<ol>'; list = 'ol'; } h += '<li>' + inl(m[1]) + '</li>'; return; }
      close(); if (/^\s*>/.test(l)) h += '<blockquote>' + inl(l.replace(/^\s*>\s?/, '')) + '</blockquote>'; else if (/^\s*(---|\*\*\*)\s*$/.test(l)) h += '<hr>'; else if (l.trim()) h += '<p>' + inl(l) + '</p>';
    }); close(); if (inCode) h += '</pre>'; return h; }
  function runMd(code) { frame.srcdoc = '<!doctype html><meta charset="utf-8"><style>body{font:15px/1.6 system-ui;max-width:760px;margin:18px auto;padding:0 14px;color:#222}pre{background:#f6f8fa;padding:10px;border-radius:8px;overflow:auto}code{background:#f0f0f6;padding:1px 4px;border-radius:4px}blockquote{border-left:4px solid #ccc;margin:0;padding-left:12px;color:#555}</style>' + md2html(code); clear('✓ Aperçu Markdown à droite.'); }
  function runJson(code) { try { var o = JSON.parse(code), pretty = JSON.stringify(o, null, 2); clear(); out('✓ JSON valide.\n', 'i'); term('JSON valide ✓ — version mise en forme :', pretty); } catch (e) { clear(); out('✗ JSON invalide : ' + e.message + '\n', 'e'); term('JSON invalide', e.message, true); } }
  function runAI(code, o) {
    clear('🧠 Simulation IA : Brio LIT ton programme et prédit sa sortie — ce n’est pas une vraie exécution.');
    term('🧠 Simulation IA en cours…', ''); var q = 'Tu es un interpréteur ' + o.n + ' rigoureux. Simule l’exécution EXACTE de ce programme' + (stdin.value.trim() ? ' avec ces entrées (une par ligne) :\n' + stdin.value + '\n' : ' (aucune entrée clavier).\n')
      + 'Réponds UNIQUEMENT avec la sortie console attendue, sans commentaire. S’il y a une erreur de compilation ou d’exécution, écris « ERREUR : » suivi du message (en français) et du numéro de ligne.\n\n```\n' + code.slice(0, 12000) + '\n```';
    ask([{ role: 'user', content: q }]).then(function (t) { t = String(t || '').replace(/^```\w*\n?|```\s*$/g, '').trim(); clear(); out('🧠 Sortie PRÉDITE par l’IA (simulation, pas une vraie exécution) :\n', 'w'); out(t + '\n', /^ERREUR/.test(t) ? 'e' : ''); term('🧠 Simulation IA — sortie prédite (' + esc(o.n) + ')', t || '(aucune sortie)', /^ERREUR/.test(t)); })
      .catch(function () { clear(); out('IA indisponible pour le moment.\n', 'e'); });
  }
  var runBtn = document.getElementById('edRun');
  if (runBtn) runBtn.addEventListener('click', function (e) {
    var o = L(), code = API.content(); if (o.run === 'web') return;          /* HTML/CSS/JS : moteur d'origine (+ console) */
    var hasWeb = API.files().some(function (f) { var r = (LANGS[extLang(f.name)] || {}).run; return r === 'web'; });
    if ((o.id === 'css') && hasWeb) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (o.run === 'py') runPython(code); else if (o.run === 'sql') runSql(code); else if (o.run === 'md') runMd(code); else if (o.run === 'json') runJson(code);
    else if (o.id === 'txt') { clear('Fichier texte : rien à exécuter. Choisis un langage dans la barre bleue.'); }
    else runAI(code, o);
  }, true);

  /* ---------------- 🧠 Brio comprend ton code ---------------- */
  function ask(msgs) { if (typeof window.PB_rawAI !== 'function') return Promise.reject(new Error('IA')); return window.PB_rawAI(msgs); }
  var TR = ['python', 'js', 'java', 'c', 'cpp', 'csharp', 'php', 'go', 'rust', 'kotlin', 'ts', 'algo'];
  var ai = $('<div class="pbc-ai"><div class="pbc-ai-h">🧠 Brio comprend ton code <small style="font-weight:600;color:var(--muted)">— tous les langages</small></div><div class="pbc-ai-b">'
    + '<button type="button" data-k="explain">💡 Expliquer</button><button type="button" data-k="bugs">🐞 Trouver les erreurs</button><button type="button" data-k="improve">✨ Améliorer</button><button type="button" data-k="comment">📝 Commenter</button><button type="button" data-k="complex">⏱️ Complexité</button>'
    + '<select data-k="tr" aria-label="Traduire en"><option value="">🔁 Traduire en…</option>' + TR.map(function (k) { return '<option value="' + k + '">' + LANGS[k].n + '</option>'; }).join('') + '</select></div><div class="pbc-ai-out"></div></div>');
  left.appendChild(ai); var aiOut = ai.querySelector('.pbc-ai-out');
  var TASK = {
    explain: 'Explique ce code ligne par ligne (ou bloc par bloc), simplement, comme à un élève de lycée : ce qu’il fait, comment, et ce qu’il affiche. Termine par un résumé en 2 phrases.',
    bugs: 'Trouve TOUTES les erreurs (syntaxe, logique, cas limites, bugs). Pour chacune : numéro de ligne, explication simple, correction. Puis donne le code complet corrigé dans un seul bloc de code.',
    improve: 'Propose une version améliorée (lisibilité, noms clairs, performance, bonnes pratiques du langage) en gardant le même comportement. Explique brièvement les changements puis donne le code complet dans un seul bloc.',
    comment: 'Ajoute des commentaires clairs en français dans le code (sans changer le comportement). Réponds avec le code complet commenté dans un seul bloc de code, puis une phrase.',
    complex: 'Analyse la complexité en temps et en mémoire (notation O), explique pourquoi simplement, et propose une version plus efficace si c’est possible (avec le code).'
  };
  function render(t) {
    var parts = String(t).split(/```(\w[\w+#-]*)?\n?([\s\S]*?)```/g), h = '', blocks = [];
    for (var i = 0; i < parts.length; i += 3) {
      var txt = parts[i] || ''; h += esc(txt).replace(/`([^`\n]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/^#{1,4}\s*(.+)$/gm, '<b>$1</b>').replace(/^\s*[-*]\s+/gm, '• ').replace(/\n/g, '<br>');
      if (i + 2 < parts.length) { var code = parts[i + 2] || '', lg = canon(parts[i + 1] || API.lang()); blocks.push({ code: code, lang: lg });
        h += '<pre><code>' + agHi(code.replace(/\n$/, ''), lg) + '</code></pre><div class="pbc-cbtn"><button type="button" data-r="' + (blocks.length - 1) + '">↧ Remplacer le fichier</button><button type="button" data-n="' + (blocks.length - 1) + '">＋ Nouveau fichier</button><button type="button" data-c="' + (blocks.length - 1) + '">⧉ Copier</button></div>'; }
    }
    aiOut.innerHTML = h;
    aiOut.querySelectorAll('[data-r]').forEach(function (b) { b.addEventListener('click', function () { API.setContent(blocks[+b.dataset.r].code.replace(/\n$/, '')); status(); toast('Fichier remplacé ✓'); }); });
    aiOut.querySelectorAll('[data-n]').forEach(function (b) { b.addEventListener('click', function () { var bl = blocks[+b.dataset.n], base = (API.files()[API.active()].name || 'main').replace(/\.[^.]+$/, ''); var ext = LANGS[bl.lang] ? extFor(bl.lang) : 'txt', cur = API.files()[API.active()].name; API.add(base + (cur === base + '.' + ext ? '-v2' : '') + '.' + ext, bl.code.replace(/\n$/, '')); status(); }); });
    aiOut.querySelectorAll('[data-c]').forEach(function (b) { b.addEventListener('click', function () { try { navigator.clipboard.writeText(blocks[+b.dataset.c].code); toast('Copié ✓'); } catch (e) {} }); });
  }
  function aiRun(task, label) {
    var code = API.content(), o = L(); if (!code.trim()) { aiOut.innerHTML = 'Écris ou colle d’abord du code dans l’éditeur.'; return; }
    aiOut.innerHTML = '<span class="pbc-dots"></span> ' + esc(label) + '…';
    var sys = 'Tu es Brio, un excellent professeur d’informatique qui connaît TOUS les langages de programmation. Le fichier « ' + (API.files()[API.active()].name) + ' » est écrit en ' + o.n + '. Réponds en français, clairement, avec des phrases courtes. Mets le code dans des blocs ```langage.';
    ask([{ role: 'system', content: sys }, { role: 'user', content: task + '\n\n```' + o.id + '\n' + code.slice(0, 14000) + '\n```' }])
      .then(function (t) { if (!t) throw new Error('vide'); render(t); }).catch(function () { aiOut.innerHTML = 'L’IA est indisponible pour le moment. Réessaie dans un instant.'; });
  }
  ai.querySelectorAll('button[data-k]').forEach(function (b) { b.addEventListener('click', function () { aiRun(TASK[b.dataset.k], b.textContent); }); });
  ai.querySelector('select').addEventListener('change', function (e) { var k = e.target.value; e.target.value = ''; if (!k) return; var n = LANGS[k].n;
    aiRun('Traduis ce programme en ' + n + (k === 'algo' ? ' (pseudo-code en français, style lycée marocain : Algorithme, Variables, Début, Fin, Si…Alors…Sinon…FinSi, Pour…FinPour, TantQue…FinTantQue, Lire, Écrire)' : '') + ', avec exactement le même comportement. Donne le code complet dans un seul bloc ```' + k + ', puis explique en 3 points les différences importantes entre les deux langages.', '🔁 Traduction en ' + n); });

  window.PB_codeDetect = detect;
  status();
})();
