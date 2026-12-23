/* ===== Éditeur multi-fichiers : coloration multi-langages + détection d'erreurs (autonome) ===== */
function hesc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
/* ---- Registre des langages (v217) : ~60 langages, une ligne chacun ----
   e = extensions/alias · n = nom · i = icône · lc = commentaire de ligne · bc = commentaire bloc
   s = délimiteurs de chaînes · kw = mots-clés · ty = types · bi = fonctions/constantes intégrées
   ci = insensible à la casse · pre = directives # · at = décorateurs @ · vr = variables $ · run = exécution */
var LANGS={}, LANG_ALIAS={};
function L(id,o){ o.id=id; o.kw=(o.kw||'').split(' ').filter(Boolean); o.ty=(o.ty||'').split(' ').filter(Boolean); o.bi=(o.bi||'').split(' ').filter(Boolean);
  if(o.ci){ o.kw=o.kw.map(function(w){return w.toLowerCase();}); o.ty=o.ty.map(function(w){return w.toLowerCase();}); o.bi=o.bi.map(function(w){return w.toLowerCase();}); }
  LANGS[id]=o; (o.e||'').split(' ').concat([id]).forEach(function(x){ if(x) LANG_ALIAS[x.toLowerCase()]=id; }); }
var CK='if else for while do switch case break continue return default goto', CT='int long short char float double void unsigned signed bool const static';
L('js',{e:'javascript mjs cjs jsx node',n:'JavaScript',i:'🟨',lc:'//',bc:['/*','*/'],s:'"\'`',run:'web',kw:CK+' var let const function new this typeof instanceof in of class extends super try catch finally throw await async yield import export from delete static get set',bi:'null undefined true false NaN Infinity console document window Math JSON Array Object String Number Promise Map Set fetch alert parseInt parseFloat setTimeout'});
L('ts',{e:'typescript tsx',n:'TypeScript',i:'🔷',lc:'//',bc:['/*','*/'],s:'"\'`',kw:CK+' var let const function new this typeof instanceof in of class extends implements interface type enum namespace declare abstract public private protected readonly import export from as async await try catch finally throw keyof',ty:'number string boolean any unknown never void object bigint symbol',bi:'null undefined true false console document window Math JSON Array Promise'});
L('json',{e:'jsonc json5 webmanifest',n:'JSON',i:'🧾',run:'json'});
L('html',{e:'htm xhtml vue svelte',n:'HTML',i:'🌐',run:'web'});
L('xml',{e:'svg xsl plist rss',n:'XML',i:'🏷️'});
L('css',{e:'',n:'CSS',i:'🎨',run:'web'});
L('scss',{e:'sass less',n:'SCSS / Less',i:'🎨',lc:'//',bc:['/*','*/'],s:'"\'',at:1,vr:'$',kw:'@mixin @include @extend @if @else @each @for @function @return @use @import @media !important'});
L('python',{e:'py pyw py3 ipynb',n:'Python',i:'🐍',lc:'#',s:'"\'',tq:1,at:1,run:'py',kw:'def return if elif else for while in not and or import from as class try except finally raise with lambda yield pass break continue global nonlocal del is assert async await match case',bi:'True False None print input range len int str float list dict set tuple bool open enumerate zip map filter sorted sum min max abs round type isinstance super self'});
L('java',{e:'',n:'Java',i:'☕',lc:'//',bc:['/*','*/'],s:'"\'',at:1,kw:CK+' public private protected class interface extends implements new static final abstract try catch finally throw throws import package this super enum instanceof synchronized var record',ty:'int long short byte char float double boolean void String Integer Double List ArrayList Map HashMap Scanner',bi:'null true false System out println printf Math'});
L('c',{e:'h',n:'C',i:'🔵',lc:'//',bc:['/*','*/'],s:'"\'',pre:1,kw:CK+' struct union enum typedef sizeof extern register volatile inline',ty:CT+' size_t FILE',bi:'NULL true false printf scanf malloc free strlen strcpy fopen fclose puts gets main'});
L('cpp',{e:'cc cxx hpp hh c++ ino arduino',n:'C++',i:'🟦',lc:'//',bc:['/*','*/'],s:'"\'',pre:1,kw:CK+' class struct template typename namespace using public private protected virtual override new delete try catch throw this operator friend enum auto constexpr nullptr',ty:CT+' string vector map set pair size_t',bi:'std cout cin endl true false printf main'});
L('csharp',{e:'cs c# csx',n:'C#',i:'🟪',lc:'//',bc:['/*','*/'],s:'"\'',kw:CK+' using namespace class struct interface enum public private protected internal static readonly new override virtual abstract try catch finally throw this base foreach in var async await get set',ty:'int long double float bool string char decimal object void List Dictionary',bi:'null true false Console WriteLine ReadLine Math'});
L('php',{e:'php3 php4 php5 phtml',n:'PHP',i:'🐘',lc:'//',bc:['/*','*/'],s:'"\'',vr:'$',kw:CK+' function elseif foreach as echo print class extends implements public private protected static new try catch finally throw use namespace const require include require_once array fn match',bi:'null true false isset empty count strlen var_dump'});
L('go',{e:'golang',n:'Go',i:'🐹',lc:'//',bc:['/*','*/'],s:'"\'`',kw:'func package import var const type struct interface map chan go defer return if else for range switch case break continue select fallthrough default',ty:'string int int64 float64 bool byte rune error',bi:'nil true false make len append cap new panic fmt Println Printf'});
L('rust',{e:'rs',n:'Rust',i:'🦀',lc:'//',bc:['/*','*/'],s:'"',kw:'fn let mut const static struct enum impl trait pub use mod crate return if else for while loop match break continue in as ref move where unsafe async await dyn',ty:'i8 i16 i32 i64 u8 u16 u32 u64 usize f32 f64 bool char str String Vec Option Result Box',bi:'self Self None Some Ok Err true false println print vec'});
L('kotlin',{e:'kt kts',n:'Kotlin',i:'🟣',lc:'//',bc:['/*','*/'],s:'"\'',at:1,kw:'fun val var class object interface override return if else for while do when break continue import package private public internal data companion in is as try catch finally throw',ty:'Int Long Double Float Boolean String Char Unit List MutableList',bi:'null true false println print listOf mutableListOf'});
L('swift',{e:'',n:'Swift',i:'🧡',lc:'//',bc:['/*','*/'],s:'"',at:1,kw:'func let var class struct enum protocol extension return if else for in while repeat switch case break continue guard import init self try catch throw defer where',ty:'Int Double Float Bool String Character Array Dictionary',bi:'nil true false print'});
L('ruby',{e:'rb rake gemspec',n:'Ruby',i:'💎',lc:'#',s:'"\'',vr:'@',kw:'def end return if elsif else unless for while until do begin rescue ensure class module require yield then case when in and or not',bi:'nil true false self puts print gets attr_accessor new'});
L('bash',{e:'sh zsh shell ksh bashrc command',n:'Bash / Shell',i:'🐚',lc:'#',s:'"\'',vr:'$',kw:'if then else elif fi for while do done case esac function in return local export select until',bi:'echo read cd ls cp mv rm mkdir cat grep sed awk exit source printf test'});
L('powershell',{e:'ps1 psm1 pwsh',n:'PowerShell',i:'🔷',lc:'#',bc:['<#','#>'],s:'"\'',vr:'$',ci:1,kw:'function param if elseif else foreach for while do switch return try catch finally throw begin process end',bi:'Write-Host Write-Output Get-ChildItem Get-Content Set-Content $true $false $null'});
L('sql',{e:'mysql pgsql sqlite plsql',n:'SQL',i:'🗃️',lc:'--',bc:['/*','*/'],s:'\'"',ci:1,run:'sql',kw:'select from where insert into values update set delete create table drop alter join left right inner outer full on group by order having limit offset distinct as and or not null primary key foreign references index view union all exists in between like is case when then else end default unique check',ty:'int integer varchar char text date datetime float real decimal boolean',bi:'count sum avg min max upper lower now coalesce round length'});
L('r',{e:'rmd',n:'R',i:'📊',lc:'#',s:'"\'',kw:'function if else for while repeat break next return in library require',bi:'TRUE FALSE NULL NA Inf print cat c paste mean sum length data.frame plot'});
L('lua',{e:'',n:'Lua',i:'🌙',lc:'--',bc:['--[[',']]'],s:'"\'',kw:'local function end if then elseif else for in do while repeat until return break and or not goto',bi:'nil true false print pairs ipairs table string math require'});
L('perl',{e:'pl pm',n:'Perl',i:'🐪',lc:'#',s:'"\'',vr:'$',kw:'my our sub if elsif else unless foreach for while until return use package last next',bi:'print say chomp push pop shift'});
L('dart',{e:'',n:'Dart',i:'🎯',lc:'//',bc:['/*','*/'],s:'"\'',at:1,kw:CK+' var final const class extends implements with new this super import library async await try catch finally throw void',ty:'int double num bool String List Map dynamic',bi:'null true false print'});
L('scala',{e:'sc',n:'Scala',i:'🔺',lc:'//',bc:['/*','*/'],s:'"\'',kw:'def val var object class trait extends with case match if else for while yield return import package new this implicit override',ty:'Int Double String Boolean Unit List Array',bi:'null true false println'});
L('haskell',{e:'hs lhs',n:'Haskell',i:'λ',lc:'--',bc:['{-','-}'],s:'"\'',kw:'module import where let in case of if then else data type newtype class instance deriving do',ty:'Int Integer Double Bool String Char Maybe IO',bi:'True False Nothing Just putStrLn print map filter foldr'});
L('elixir',{e:'ex exs',n:'Elixir',i:'💧',lc:'#',s:'"\'',kw:'def defp defmodule do end if else unless case cond fn when import alias use',bi:'nil true false IO puts'});
L('erlang',{e:'erl hrl',n:'Erlang',i:'📡',lc:'%',s:'"',kw:'module export fun case of end if when receive after try catch',bi:'true false io format'});
L('clojure',{e:'clj cljs edn',n:'Clojure',i:'🌀',lc:';',s:'"',kw:'def defn fn let if do loop recur when cond ns require',bi:'nil true false println map reduce filter'});
L('lisp',{e:'lsp el scheme scm rkt racket',n:'Lisp / Scheme',i:'🧩',lc:';',s:'"',kw:'define defun lambda let if cond else begin setq car cdr cons list quote',bi:'nil t display newline'});
L('julia',{e:'jl',n:'Julia',i:'🟢',lc:'#',bc:['#=','=#'],s:'"',kw:'function end if elseif else for while in return module using import struct mutable begin let do try catch',bi:'nothing true false println print'});
L('matlab',{e:'m octave',n:'MATLAB / Octave',i:'📈',lc:'%',s:'\'"',kw:'function end if elseif else for while switch case otherwise break continue return try catch',bi:'disp fprintf zeros ones plot length size pi true false'});
L('pascal',{e:'pas dpr delphi pp',n:'Pascal',i:'🅿️',lc:'//',bc:['{','}'],s:'\'',ci:1,kw:'program begin end var const type procedure function if then else for to downto do while repeat until case of record array uses and or not div mod',ty:'integer real boolean char string',bi:'writeln write readln read true false'});
L('fortran',{e:'f f90 f95 for',n:'Fortran',i:'🏛️',lc:'!',s:'\'"',ci:1,kw:'program end subroutine function module use implicit none if then else do while call return print read write contains',ty:'integer real logical character double precision complex'});
L('vb',{e:'vbs vba bas visualbasic',n:'Visual Basic',i:'🔹',lc:'\'',s:'"',ci:1,kw:'dim as sub function end if then else elseif for to next while wend do loop select case return module class public private new',ty:'integer string boolean double long',bi:'msgbox console writeline true false nothing'});
L('objc',{e:'mm objective-c',n:'Objective-C',i:'🍏',lc:'//',bc:['/*','*/'],s:'"\'',pre:1,at:1,kw:CK+' @interface @implementation @end @property self super nil YES NO',ty:CT+' id NSString NSArray'});
L('groovy',{e:'gradle gvy',n:'Groovy / Gradle',i:'⭐',lc:'//',bc:['/*','*/'],s:'"\'',kw:'def class if else for while return import new try catch',bi:'println true false null'});
L('asm',{e:'s nasm x86 assembly',n:'Assembleur',i:'⚙️',lc:';',s:'"\'',ci:1,kw:'mov add sub mul div inc dec jmp je jne jz jnz cmp call ret push pop int lea and or xor not shl shr loop section global db dw dd',bi:'eax ebx ecx edx esi edi esp ebp rax rbx rcx rdx al ah'});
L('yaml',{e:'yml',n:'YAML',i:'📋'});
L('toml',{e:'',n:'TOML',i:'📋'});
L('ini',{e:'cfg conf properties env editorconfig gitconfig',n:'INI / Config',i:'⚙️'});
L('markdown',{e:'md mdx markdown readme',n:'Markdown',i:'📝',run:'md'});
L('latex',{e:'tex sty cls bib',n:'LaTeX',i:'∑',lc:'%'});
L('dockerfile',{e:'docker containerfile',n:'Dockerfile',i:'🐳',lc:'#',s:'"\'',vr:'$',ci:1,kw:'from run cmd label expose env add copy entrypoint volume user workdir arg onbuild healthcheck shell as'});
L('makefile',{e:'mk make mak',n:'Makefile',i:'🛠️',lc:'#',vr:'$',kw:'ifeq ifneq ifdef ifndef else endif include define endef export'});
L('cmake',{e:'',n:'CMake',i:'🛠️',lc:'#',s:'"',ci:1,kw:'cmake_minimum_required project add_executable add_library target_link_libraries set if else endif foreach endforeach include find_package'});
L('graphql',{e:'gql',n:'GraphQL',i:'◈',lc:'#',s:'"',kw:'query mutation subscription fragment on type input enum interface schema extend scalar union',ty:'Int Float String Boolean ID'});
L('solidity',{e:'sol',n:'Solidity',i:'⧫',lc:'//',bc:['/*','*/'],s:'"\'',kw:'pragma solidity contract function returns return if else for while public private internal external view pure payable mapping struct event emit require modifier',ty:'uint uint256 int address bool string bytes'});
L('zig',{e:'',n:'Zig',i:'⚡',lc:'//',s:'"\'',kw:'const var fn pub return if else while for switch break continue struct enum union try catch defer comptime',ty:'u8 i32 u32 i64 f64 bool void usize'});
L('nim',{e:'nims',n:'Nim',i:'👑',lc:'#',s:'"\'',kw:'proc func let var const type if elif else for while in return import object of case when',bi:'echo true false nil'});
L('ocaml',{e:'ml mli',n:'OCaml',i:'🐫',bc:['(*','*)'],s:'"',kw:'let rec in fun function match with if then else type module open begin end of',bi:'true false print_endline print_string'});
L('fsharp',{e:'fs fsx fsi',n:'F#',i:'🔷',lc:'//',bc:['(*','*)'],s:'"',kw:'let rec in fun function match with if then else type module open member do',bi:'true false printfn'});
L('prolog',{e:'pro',n:'Prolog',i:'🧠',lc:'%',bc:['/*','*/'],s:'"\'',kw:'is not fail true',bi:'write nl'});
L('cobol',{e:'cob cbl',n:'COBOL',i:'🗄️',lc:'*>',s:'"\'',ci:1,kw:'identification division program-id procedure data working-storage section display accept move to perform until stop run if else end-if pic value compute add subtract'});
L('vhdl',{e:'vhd',n:'VHDL',i:'🔌',lc:'--',s:'"\'',ci:1,kw:'library use entity is port in out architecture of begin end signal process if then else elsif case when others'});
L('verilog',{e:'v sv systemverilog',n:'Verilog',i:'🔌',lc:'//',bc:['/*','*/'],s:'"',kw:'module endmodule input output wire reg always begin end if else assign posedge negedge case endcase'});
L('algo',{e:'algorithme pseudocode pseudo',n:'Algorithme (pseudo-code)',i:'🧮',lc:'//',s:'"\'',ci:1,kw:'algorithme variables variable constantes début debut fin si alors sinon finsi pour à jusqu faire finpour tantque fintantque répéter repeter jusqu’à jusqua selon cas fonction procédure procedure retourner renvoyer et ou non div mod',ty:'entier réel reel booléen booleen caractère caractere chaîne chaine tableau',bi:'lire écrire ecrire afficher vrai faux'});
L('diff',{e:'patch',n:'Diff',i:'±'});
L('csv',{e:'tsv',n:'CSV',i:'📑'});
L('txt',{e:'text plain log',n:'Texte',i:'📄'});
function canon(l){ l=(l||'').toLowerCase(); return LANG_ALIAS[l]||l; }
function extLang(name){ var n=String(name||'').toLowerCase(), base=n.split('/').pop();
  if(base==='dockerfile'||/^dockerfile\./.test(base)) return 'dockerfile'; if(base==='makefile'||base==='gnumakefile') return 'makefile'; if(base==='cmakelists.txt') return 'cmake';
  return canon((base.indexOf('.')>=0?base.split('.').pop():base)||''); }
function langInfo(l){ return LANGS[canon(l)]||{id:canon(l),n:(l||'texte'),i:'📄'}; }
function hiHtml(code){ var out='',last=0,re=/<!--[\s\S]*?-->|<\/?[A-Za-z][\w-]*|\/?>|"[^"]*"|'[^']*'|[A-Za-z_:][\w:-]*(?==)/g,m;
  while((m=re.exec(code))){ out+=hesc(code.slice(last,m.index)); last=re.lastIndex; var t=m[0];
    if(t.slice(0,4)==='<!--') out+='<span class="hc">'+hesc(t)+'</span>';
    else if(t.charAt(0)==='<'||t==='>'||t==='/>') out+='<span class="ht">'+hesc(t)+'</span>';
    else if(t.charAt(0)==='"'||t.charAt(0)==="'") out+='<span class="hs">'+hesc(t)+'</span>';
    else out+='<span class="ha">'+hesc(t)+'</span>'; }
  out+=hesc(code.slice(last)); return out; }
function hiCss(code){ var out='',last=0,re=/(\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(#[0-9a-fA-F]{3,8}\b|\b\d+\.?\d*(?:px|em|rem|%|vh|vw|s|ms|deg|fr)?\b)|([.#]?[A-Za-z_][\w-]*)/g,m;
  while((m=re.exec(code))){ out+=hesc(code.slice(last,m.index)); last=re.lastIndex;
    if(m[1]) out+='<span class="hc">'+hesc(m[1])+'</span>'; else if(m[2]) out+='<span class="hs">'+hesc(m[2])+'</span>'; else if(m[3]) out+='<span class="hn">'+hesc(m[3])+'</span>';
    else { var w=m[4], nx=code.charAt(re.lastIndex); if(w.charAt(0)==='.'||w.charAt(0)==='#') out+='<span class="hsel">'+hesc(w)+'</span>'; else if(nx===':') out+='<span class="ha">'+hesc(w)+'</span>'; else out+=hesc(w); } }
  out+=hesc(code.slice(last)); return out; }
function hiJson(code){ var out='',last=0,re=/("(?:\\.|[^"\\])*")(\s*:)?|(\b-?\d+\.?\d*\b)|\b(true|false|null)\b/g,m;
  while((m=re.exec(code))){ out+=hesc(code.slice(last,m.index)); last=re.lastIndex;
    if(m[1]&&m[2]) out+='<span class="ha">'+hesc(m[1])+'</span>'+hesc(m[2]); else if(m[1]) out+='<span class="hs">'+hesc(m[1])+'</span>'; else if(m[3]) out+='<span class="hn">'+hesc(m[3])+'</span>'; else if(m[4]) out+='<span class="hk">'+hesc(m[4])+'</span>'; }
  out+=hesc(code.slice(last)); return out; }
function reEsc(x){ return x.replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&'); }
function sp(cls,t){ return '<span class="'+cls+'">'+hesc(t)+'</span>'; }
/* tokeniseur générique, construit une fois par langage à partir du registre */
function buildRe(o){ var parts=[];
  if(o.bc) parts.push(reEsc(o.bc[0])+'[\\s\\S]*?(?:'+reEsc(o.bc[1])+'|$)');
  var lcs=[].concat(o.lc||[]); var C='(' + (parts.concat(lcs.map(function(c){ return reEsc(c)+'[^\\n]*'; })).join('|')||'(?!)') + ')';
  var S=[]; if(o.tq) S.push('"""[\\s\\S]*?(?:"""|$)',"'''[\\s\\S]*?(?:'''|$)");
  (o.s||'').split('').forEach(function(q){ if(q==='`') S.push('`(?:\\\\[\\s\\S]|[^`\\\\])*`'); else S.push(reEsc(q)+'(?:\\\\.|[^'+reEsc(q)+'\\\\\\n])*'+reEsc(q)); });
  var STR='('+(S.join('|')||'(?!)')+')';
  var PRE='('+(o.pre?'^[ \\t]*#[ \\t]*\\w+[^\\n]*':'(?!)')+')';
  var AT='('+(o.at?'@[A-Za-z_][\\w.]*':'(?!)')+')';
  var VR='('+(o.vr?reEsc(o.vr)+'\\{?[A-Za-z_][\\w]*\\}?':'(?!)')+')';
  var NUM='(\\b(?:0[xX][\\da-fA-F_]+|0[bB][01_]+|\\d[\\d_]*(?:\\.\\d+)?(?:[eE][+-]?\\d+)?)[a-zA-Z]*\\b)';
  var W='([@!]?[A-Za-zÀ-ÿ_][\\wÀ-ÿ\\-’]*)';
  return new RegExp([C,STR,PRE,AT,VR,NUM,W].join('|'),'gm'); }
function hiGen(code,o){ if(!o._re) o._re=buildRe(o); var re=o._re; re.lastIndex=0;
  if(!o._kw){ o._kw={}; o.kw.forEach(function(w){o._kw[w]=1;}); o._ty={}; o.ty.forEach(function(w){o._ty[w]=1;}); o._bi={}; o.bi.forEach(function(w){o._bi[w]=1;}); }
  var kw=o._kw, ty=o._ty, bi=o._bi;
  var out='',last=0,m,guard=0; while((m=re.exec(code))&&guard++<200000){ if(m[0]===''){ re.lastIndex++; continue; }
    out+=hesc(code.slice(last,m.index)); last=re.lastIndex;
    if(m[1]) out+=sp('hc',m[1]); else if(m[2]) out+=sp('hs',m[2]); else if(m[3]) out+=sp('hp',m[3]); else if(m[4]) out+=sp('ha',m[4]); else if(m[5]) out+=sp('hv',m[5]); else if(m[6]) out+=sp('hn',m[6]);
    else { var w=m[7], k=o.ci?w.toLowerCase():w;
      /* les identifiants avec tiret n'existent que dans quelques langages (COBOL, PowerShell, CSS…) */
      if(w.indexOf('-')>0 && !kw[k] && !bi[k]){ var cut=w.indexOf('-'); re.lastIndex=m.index+cut; last=re.lastIndex; w=w.slice(0,cut); k=o.ci?w.toLowerCase():w; }
      if(kw[k]) out+=sp('hk',w); else if(ty[k]) out+=sp('hy',w); else if(bi[k]) out+=sp('hb',w);
      else if(/^\s*\(/.test(code.slice(re.lastIndex,re.lastIndex+3))) out+=sp('hf',w);
      else if(o.ty.length && !o.ci && /^[A-Z][a-z]\w*$/.test(w)) out+=sp('hy',w); else out+=hesc(w); } }
  out+=hesc(code.slice(last)); return out; }
function lineHi(code,fn){ return code.split('\n').map(fn).join('\n'); }
function hiMd(code){ var inCode=false; return lineHi(code,function(l){
  if(/^\s*```/.test(l)){ inCode=!inCode; return sp('hc',l); } if(inCode) return sp('hs',l);
  if(/^#{1,6}\s/.test(l)) return sp('hk',l); if(/^\s*>/.test(l)) return sp('hc',l);
  var h=hesc(l); h=h.replace(/^(\s*)([-*+]|\d+\.)(\s)/,'$1<span class="hn">$2</span>$3').replace(/`[^`]+`/g,function(x){return '<span class="hs">'+x+'</span>';})
    .replace(/(\*\*|__)(?=\S)(.+?)\1/g,'<span class="hf">$1$2$1</span>').replace(/\[([^\]]+)\]\(([^)]+)\)/g,'<span class="ha">[$1]</span><span class="hc">($2)</span>'); return h; }); }
function valHi(v){ var t=v.trim(); if(!t) return hesc(v); var pre=hesc(v.slice(0,v.indexOf(t))); if(/^["'].*["']$/.test(t)) return pre+sp('hs',t);
  if(/^-?\d[\d._]*$/.test(t)) return pre+sp('hn',t); if(/^(true|false|null|yes|no|~)$/i.test(t)) return pre+sp('hb',t); return hesc(v); }
function hiYaml(code){ return lineHi(code,function(l){ if(/^\s*#/.test(l)) return sp('hc',l); var c=l.match(/^(.*?)(\s#.*)?$/), body=c[1], com=c[2]?sp('hc',c[2]):'';
  var m=body.match(/^(\s*-?\s*)([\w"'.\/-][^:]*?)(:)(\s.*|$)/); if(m) return hesc(m[1])+sp('ha',m[2])+hesc(m[3])+valHi(m[4])+com;
  return hesc(body)+com; }); }
function hiIni(code){ return lineHi(code,function(l){ if(/^\s*[#;]/.test(l)) return sp('hc',l); if(/^\s*\[.*\]\s*$/.test(l)) return sp('hk',l);
  var m=l.match(/^(\s*[^=:\s][^=:]*?)(\s*[=:]\s*)(.*)$/); if(m) return sp('ha',m[1])+hesc(m[2])+valHi(m[3]); return hesc(l); }); }
function hiDiff(code){ return lineHi(code,function(l){ if(/^(\+\+\+|---|@@)/.test(l)) return sp('hk',l); if(/^\+/.test(l)) return sp('hd-add',l); if(/^-/.test(l)) return sp('hd-del',l); return hesc(l); }); }
function hiTex(code){ return hesc(code).replace(/(%[^\n]*)/g,'<span class="hc">$1</span>').replace(/(\\[A-Za-z@]+\*?)/g,'<span class="hk">$1</span>').replace(/(\$[^$\n]+\$)/g,'<span class="hs">$1</span>'); }
function hiCsv(code){ var C=['#9cdcfe','#ce9178','#b5cea8','#dcdcaa','#c586c0','#4ec9b0']; return lineHi(code,function(l){ var i=0; return l.split(/(,|;|\t)/).map(function(x){ return /^(,|;|\t)$/.test(x)?hesc(x):'<span style="color:'+C[(i++)%C.length]+'">'+hesc(x)+'</span>'; }).join(''); }); }
function agHi(code, lang){ code=String(code==null?'':code); lang=canon(lang);
  if(code.length>400000) return hesc(code);                              /* très gros fichier : pas de couleurs (fluidité) */
  if(lang==='html'||lang==='xml') return hiHtml(code);
  if(lang==='css') return hiCss(code);
  if(lang==='json') return hiJson(code);
  if(lang==='markdown') return hiMd(code);
  if(lang==='yaml') return hiYaml(code);
  if(lang==='ini'||lang==='toml') return hiIni(code);
  if(lang==='diff') return hiDiff(code);
  if(lang==='latex') return hiTex(code);
  if(lang==='csv') return hiCsv(code);
  var o=LANGS[lang]; if(!o||lang==='txt') return hesc(code);
  return hiGen(code,o); }

/* ---- Détection d'erreurs (style VS Code : liste « Problèmes ») ---- */
function lineOf(code,pos){ return code.slice(0,pos).split('\n').length; }
var LINEC={}; (function(){ for(var k in LANGS){ var lc=LANGS[k].lc; LINEC[k]=Array.isArray(lc)?lc[0]:lc; } LINEC.yaml=LINEC.toml=LINEC.ini='#'; })();
function stripForBalance(code, lang){ // remove strings/comments to avoid false positives
  var s=code, out='', i=0, n=s.length, line=1, map=[];
  function push(ch){ out+=ch; map.push(line); if(ch==='\n') line++; }
  while(i<n){ var c=s[i], d=s[i+1];
    if(LINEC[lang]==='#' && c==='#'){ while(i<n&&s[i]!=='\n'){ if(s[i]==='\n')line++; i++; } continue; }
    if(c==='/'&&d==='/'){ while(i<n&&s[i]!=='\n') i++; continue; }
    if(c==='-'&&d==='-'&&lang==='sql'){ while(i<n&&s[i]!=='\n') i++; continue; }
    if(c==='/'&&d==='*'){ i+=2; while(i<n&&!(s[i]==='*'&&s[i+1]==='/')){ if(s[i]==='\n')line++; i++; } i+=2; continue; }
    if(c==='"'||c==="'"||c==='`'){ var q=c; i++; while(i<n&&s[i]!==q){ if(s[i]==='\\'){i+=2;continue;} if(s[i]==='\n')line++; i++; } i++; continue; }
    push(c); i++; }
  return {text:out, map:map}; }
function balance(code, lang){ var st=stripForBalance(code,lang); var t=st.text, map=st.map, stack=[]; var pairs={')':'(',']':'[','}':'{'}; var open='([{';
  for(var i=0;i<t.length;i++){ var c=t[i];
    if(open.indexOf(c)>=0) stack.push({c:c,line:map[i]||1});
    else if(pairs[c]){ if(!stack.length) return {line:map[i]||1, msg:'« '+c+' » en trop (aucune ouverture correspondante)'}; var top=stack.pop(); if(top.c!==pairs[c]) return {line:map[i]||1, msg:'« '+c+' » ne correspond pas à « '+top.c+' » (ligne '+top.line+')'}; } }
  if(stack.length){ var o=stack[stack.length-1]; return {line:o.line, msg:'« '+o.c+' » n\'est jamais fermé'}; }
  return null; }
function agLint(code, lang){ lang=canon(lang); var errs=[];
  if(lang==='js'||lang==='ts'){ try{ new Function(code); }catch(e){ var b=balance(code,lang); errs.push({line:(b?b.line:1), msg:'Erreur de syntaxe : '+String(e.message)}); return errs; } }
  else if(lang==='json'){ try{ JSON.parse(code); }catch(e){ var pm=String(e.message).match(/position (\d+)/); errs.push({line: pm? lineOf(code,+pm[1]):1, msg:String(e.message)}); return errs; } }
  var be=balance(code,lang); if(be) errs.push(be);
  return errs; }

/* ===== Aperçu combiné + ZIP autonome ===== */
function buildProject(files){
  function ct(rx){ return files.filter(function(f){ return rx.test(f.name); }); }
  var html=ct(/\.html?$/i), css=ct(/\.css$/i), js=ct(/\.(js|mjs)$/i);
  var styleTag=css.map(function(c){ return '<style>\n'+c.content+'\n</style>'; }).join('\n');
  var scriptTag=js.map(function(j){ return '<scr'+'ipt>\n'+j.content+'\n</scr'+'ipt>'; }).join('\n');
  if(html.length){ var doc=html[0].content;
    doc=doc.replace(/<link\b[^>]*>/gi, function(t){ return (/rel\s*=\s*["']?stylesheet/i.test(t) && !/https?:\/\//i.test(t))? '' : t; });
    doc=doc.replace(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>\s*<\/script>/gi, function(t,s){ return (/https?:\/\//i.test(s))? t : ''; });
    if(/<head[^>]*>/i.test(doc)) doc=doc.replace(/<head[^>]*>/i, function(h){ return h+CONSOLE_HOOK; }); else doc=CONSOLE_HOOK+doc;
    if(/<\/head>/i.test(doc)) doc=doc.replace(/<\/head>/i, styleTag+'\n</head>'); else doc=styleTag+'\n'+doc;
    if(/<\/body>/i.test(doc)) doc=doc.replace(/<\/body>/i, scriptTag+'\n</body>'); else doc=doc+'\n'+scriptTag;
    return doc; }
  return '<!doctype html><html><head><meta charset="utf-8">'+CONSOLE_HOOK+styleTag+'</head><body>'+scriptTag+'</body></html>';
}
/* console du résultat : console.log / erreurs du programme renvoyés à l'éditeur (panneau « Console ») */
var CONSOLE_HOOK='<scr'+'ipt>(function(){function s(t,a){try{parent.postMessage({pbConsole:1,t:t,m:Array.prototype.map.call(a,function(x){try{return typeof x==="object"?JSON.stringify(x,null,1):String(x)}catch(e){return String(x)}}).join(" ")},"*")}catch(e){}}'
  +'["log","info","warn","error"].forEach(function(k){var o=console[k];console[k]=function(){s(k,arguments);return o.apply(console,arguments)}});'
  +'window.addEventListener("error",function(e){s("error",[(e.message||"Erreur")+(e.lineno?" (ligne "+e.lineno+")":"")])});s("start",[])})();</scr'+'ipt>';
/* mini-ZIP (stored) autonome */
function czCrc(bytes){ var c,crc=0xFFFFFFFF; for(var i=0;i<bytes.length;i++){ c=(crc^bytes[i])&0xFF; for(var k=0;k<8;k++){ c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1);} crc=(crc>>>8)^c; } return (crc^0xFFFFFFFF)>>>0; }
function czBytes(files){ var te=new TextEncoder(), chunks=[],cen=[],off=0; function u16(n){return[n&255,(n>>>8)&255];} function u32(n){return[n&255,(n>>>8)&255,(n>>>16)&255,(n>>>24)&255];}
  files.forEach(function(f){ var data=te.encode(f.content), nm=te.encode(f.name), crc=czCrc(data);
    var lh=[].concat(u32(0x04034b50),u16(20),u16(0),u16(0),u16(0),u16(0),u32(crc),u32(data.length),u32(data.length),u16(nm.length),u16(0));
    var head=new Uint8Array(lh.length+nm.length); head.set(lh,0); head.set(nm,lh.length); chunks.push(head); chunks.push(data);
    var ch=[].concat(u32(0x02014b50),u16(20),u16(20),u16(0),u16(0),u16(0),u16(0),u32(crc),u32(data.length),u32(data.length),u16(nm.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(off));
    var cd=new Uint8Array(ch.length+nm.length); cd.set(ch,0); cd.set(nm,ch.length); cen.push(cd); off+=head.length+data.length; });
  var cdsz=cen.reduce(function(a,c){return a+c.length;},0), end=new Uint8Array([].concat(u32(0x06054b50),u16(0),u16(0),u16(files.length),u16(files.length),u32(cdsz),u32(off),u16(0)));
  var tot=off+cdsz+end.length,out=new Uint8Array(tot),pos=0; chunks.forEach(function(c){out.set(c,pos);pos+=c.length;}); cen.forEach(function(c){out.set(c,pos);pos+=c.length;}); out.set(end,pos); return out; }

/* ===== Éditeur (navigateur) : onglets multi-fichiers + overlay coloré + Problèmes ===== */
(function(){
  var LS='pb_code_files';
  var DEF=[
   {name:'index.html',content:'<!doctype html>\n<html lang="fr">\n<head>\n  <meta charset="utf-8">\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <h1>Bonjour Saad</h1>\n  <button id="b">Clique-moi</button>\n  <script src="script.js"><\/script>\n</body>\n</html>'},
   {name:'style.css',content:'body{font-family:system-ui;padding:24px;background:#0f172a;color:#e2e8f0}\nh1{color:#38bdf8}\nbutton{padding:8px 14px;border:0;border-radius:8px;background:#6c5ce7;color:#fff;cursor:pointer}'},
   {name:'script.js',content:'document.getElementById("b").addEventListener("click", function(){\n  alert("Salut Saad !");\n});'}
  ];
  var files, active=0, lintTmr=null;
  var tabsEl=document.getElementById('edTabs'), ta=document.getElementById('edTa'), hi=document.getElementById('edHi'),
      fr=document.getElementById('codeFrame'), newName=document.getElementById('edNewName'),
      probEl=document.getElementById('edProblems'), probN=document.getElementById('edProbCount');
  if(!ta||!hi||!fr) return;
  function load(){ try{ files=JSON.parse(localStorage.getItem(LS)); }catch(e){ files=null; } if(!files||!files.length) files=DEF.map(function(f){ return {name:f.name,content:f.content}; }); }
  function save(){ if(files[active]) files[active].content=ta.value; try{ localStorage.setItem(LS,JSON.stringify(files)); }catch(e){} }
  function lang(){ return extLang(files[active].name); }
  function paint(){ hi.innerHTML=agHi(ta.value,lang())+'\n'; }
  function syncScroll(){ var pre=hi.parentNode; pre.scrollTop=ta.scrollTop; pre.scrollLeft=ta.scrollLeft; }
  function loadActive(){ ta.value=files[active].content||''; paint(); syncScroll(); lintAll(); }
  /* --- Problèmes (erreurs) --- */
  function errsFor(f){ try{ return agLint(f.content||'', extLang(f.name))||[]; }catch(e){ return []; } }
  function lintAll(){ if(!probEl){ return; }
    var total=0, rows=[];
    files.forEach(function(f,fi){ var es=errsFor(f); f._err=es.length; total+=es.length;
      es.forEach(function(e){ rows.push({fi:fi, name:f.name, line:e.line, msg:e.msg}); }); });
    if(probN) probN.textContent=total?(''+total):'0';
    probEl.innerHTML='';
    if(!total){ var okr=document.createElement('div'); okr.className='ed-prob ok'; okr.innerHTML='<span class="ed-pdot ok"></span> Aucun problème détecté.'; probEl.appendChild(okr); }
    else rows.forEach(function(r){ var d=document.createElement('div'); d.className='ed-prob';
      d.innerHTML='<span class="ed-pdot"></span><b>'+hesc(r.name)+'</b> <span class="ed-pln">L'+r.line+'</span> — '+hesc(r.msg);
      d.addEventListener('click',function(){ if(r.fi!==active) switchTo(r.fi); jumpTo(r.line); }); probEl.appendChild(d); });
    // pastilles rouges sur les onglets
    Array.prototype.forEach.call(tabsEl.children,function(t,i){ if(files[i]&&files[i]._err) t.classList.add('err'); else t.classList.remove('err'); });
  }
  function scheduleLint(){ if(lintTmr) clearTimeout(lintTmr); lintTmr=setTimeout(lintAll,400); }
  function jumpTo(line){ var lines=ta.value.split('\n'), pos=0; for(var i=0;i<line-1&&i<lines.length;i++) pos+=lines[i].length+1;
    ta.focus(); try{ ta.setSelectionRange(pos,pos+(lines[line-1]?lines[line-1].length:0)); }catch(e){}
    var lh=ta.scrollHeight/Math.max(1,lines.length); ta.scrollTop=Math.max(0,(line-3)*lh); syncScroll(); }
  function renderTabs(){ tabsEl.innerHTML=''; files.forEach(function(f,i){ var t=document.createElement('div'); t.className='ed-tab'+(i===active?' on':'')+(f._err?' err':'');
      var nm=document.createElement('span'); nm.textContent=f.name; nm.addEventListener('click',function(){ switchTo(i); }); t.appendChild(nm);
      var x=document.createElement('button'); x.className='ed-x'; x.innerHTML='&times;'; x.title='Supprimer'; x.addEventListener('click',function(e){ e.stopPropagation(); if(files.length<=1) return; files.splice(i,1); if(active>=files.length) active=files.length-1; save(); renderTabs(); loadActive(); }); t.appendChild(x);
      tabsEl.appendChild(t); }); }
  function switchTo(i){ save(); active=i; renderTabs(); loadActive(); ta.focus(); try{ document.dispatchEvent(new CustomEvent('pb-code-file')); }catch(e){} }
  function addFile(nm, content){ nm=(nm||'').trim(); if(!nm) return; if(!/\./.test(nm)) nm+='.txt';
    for(var i=0;i<files.length;i++){ if(files[i].name===nm){ save(); if(content!=null){ files[i].content=content; } active=i; renderTabs(); loadActive(); ta.focus(); try{ document.dispatchEvent(new CustomEvent('pb-code-file')); }catch(e){} return; } }
    save(); files.push({name:nm,content:content||''}); active=files.length-1; try{ localStorage.setItem(LS,JSON.stringify(files)); }catch(e){} renderTabs(); loadActive(); ta.focus(); try{ document.dispatchEvent(new CustomEvent('pb-code-file')); }catch(e){} }
  function run(){ save(); fr.srcdoc=buildProject(files); }
  ta.addEventListener('input',function(){ if(files[active]) files[active].content=ta.value; paint(); scheduleLint(); });
  ta.addEventListener('scroll',syncScroll);
  ta.addEventListener('keydown',function(e){ if(e.key==='Tab'){ e.preventDefault(); var s=ta.selectionStart,en=ta.selectionEnd; ta.value=ta.value.slice(0,s)+'  '+ta.value.slice(en); ta.selectionStart=ta.selectionEnd=s+2; if(files[active]) files[active].content=ta.value; paint(); scheduleLint(); } });
  var rB=document.getElementById('edRun'); if(rB) rB.addEventListener('click',run);
  var aB=document.getElementById('edAdd'); if(aB) aB.addEventListener('click',function(){ addFile(newName.value); newName.value=''; });
  if(newName) newName.addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); addFile(newName.value); newName.value=''; } });
  var zB=document.getElementById('edZip'); if(zB) zB.addEventListener('click',function(){ save(); try{ var blob=new Blob([czBytes(files)],{type:'application/zip'}); var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='projet.zip'; document.body.appendChild(a); a.click(); a.remove(); }catch(e){} });
  var cB=document.getElementById('edClear'); if(cB) cB.addEventListener('click',function(){ if(files[active]){ files[active].content=''; } ta.value=''; paint(); save(); lintAll(); });
  /* --- API : l'IA peut recharger l'éditeur après avoir écrit pb_code_files --- */
  window.PB_codeReload=function(runAfter){ load(); active=0; renderTabs(); loadActive(); if(runAfter!==false) run(); };
  /* --- API pour les modules d'extension (code-plus.js : langages, exécution, IA) --- */
  window.PB_codeAPI={
    files:function(){ save(); return files; }, active:function(){ return active; }, lang:function(){ return lang(); },
    content:function(){ return ta.value; }, textarea:ta,
    setContent:function(txt){ ta.value=txt; if(files[active]) files[active].content=txt; paint(); save(); scheduleLint(); },
    rename:function(nm){ if(!files[active]||!nm) return; files[active].name=nm; save(); renderTabs(); paint(); lintAll(); try{ document.dispatchEvent(new CustomEvent('pb-code-file')); }catch(e){} },
    add:function(nm,content){ addFile(nm,content); }, switchTo:function(i){ switchTo(i); }, run:function(){ run(); }, paint:paint, lint:lintAll
  };
  load(); renderTabs(); loadActive(); run();
})();

/* ============================================================================
   Brio — Résultat du code en PLEIN ÉCRAN (bloc autonome)
   ========================================================================== */
(function(){
  function init(){
    var right=document.querySelector('.code-right'); if(!right) return;
    var tb=right.querySelector('.code-tb'); var frame=document.getElementById('codeFrame');
    if(!tb||!frame||tb.querySelector('.code-fs-btn')) return;
    if(!document.getElementById('pbCodeFsCss')){
      var st=document.createElement('style'); st.id='pbCodeFsCss';
      st.textContent=[
        '.code-tb{display:flex;align-items:center;gap:8px}',
        '.code-fs-btn{margin-left:auto;font-size:.74rem;padding:4px 11px;border:1px solid var(--border);background:transparent;color:inherit;border-radius:7px;cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;gap:5px}',
        '.code-fs-btn:hover{border-color:var(--royal,#6c5ce7);color:var(--text)}',
        '.code-right.pb-cfull{position:fixed;inset:0;z-index:2147483000;margin:0;padding:0;border-radius:0;background:var(--bg,#0d1117);display:flex;flex-direction:column;max-width:none;width:100vw;height:100vh}',
        '.code-right.pb-cfull .code-tb{padding:12px 16px;border-bottom:1px solid var(--border)}',
        '.code-right.pb-cfull iframe{flex:1;width:100%;height:auto;border:0;border-radius:0}',
        'body.pb-code-fs{overflow:hidden}'
      ].join('');
      document.head.appendChild(st);
    }
    var btn=document.createElement('button'); btn.type='button'; btn.className='code-fs-btn'; btn.innerHTML='&#10530; Plein écran';
    tb.appendChild(btn);
    function enter(){ right.classList.add('pb-cfull'); document.body.classList.add('pb-code-fs'); btn.innerHTML='&#10529; Réduire'; try{ if(window.PB_codeReload) window.PB_codeReload(true); }catch(_){} }
    function exit(){ right.classList.remove('pb-cfull'); document.body.classList.remove('pb-code-fs'); btn.innerHTML='&#10530; Plein écran'; }
    function toggle(){ right.classList.contains('pb-cfull')?exit():enter(); }
    btn.addEventListener('click',toggle);
    document.addEventListener('keydown',function(e){ if(e.key==='Escape' && right.classList.contains('pb-cfull')) exit(); });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
