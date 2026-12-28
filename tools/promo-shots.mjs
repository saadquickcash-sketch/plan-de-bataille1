/* ============================================================================
   Brio — régénère les captures RÉELLES utilisées par la vidéo promo (promo/v2/*.jpg)
   À lancer sur ton ordinateur quand l'interface change :
     npm i playwright @fontsource/newsreader @fontsource/hanken-grotesk @fontsource/jetbrains-mono @fontsource/amiri @fontsource/kalam
     npx playwright install chromium
     node tools/promo-shots.mjs          (depuis la racine du projet ; python3 + Pillow pour la conversion JPEG)
   Les pages sont rendues en local (aucune donnée de compte), Premium simulé pour les pages verrouillées,
   voix simulées pour fabriquer les 2 images du lecteur vidéo.
============================================================================ */
import fs from 'fs';
import { createRequire } from 'module'; const require = createRequire(import.meta.url);
const { chromium } = require('playwright'); import http from 'http'; import path from 'path';
const MIME={'.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png','.woff2':'font/woff2','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg'};
const FD=path.resolve('node_modules/@fontsource')+'/';
const FONTS={'Newsreader':['newsreader',[400,500,600,700],true],'Hanken Grotesk':['hanken-grotesk',[400,500,600,700,800],false],'JetBrains Mono':['jetbrains-mono',[400,500,700],false],'Amiri':['amiri',[400,700],true]};
function fontCss(){ let c=''; for(const [fam,[dir,ws,it]] of Object.entries(FONTS)){ for(const w of ws){ for(const st of it?['normal','italic']:['normal']){ for(const sub of (dir==='amiri'?['arabic','latin']:['latin','latin-ext'])){ const f=`${dir}-${sub}-${w}-${st}.woff2`; if(fs.existsSync(FD+dir+'/files/'+f)) c+=`@font-face{font-family:'${fam}';font-style:${st};font-weight:${w};font-display:block;src:url(/__font/${dir}/${f}) format('woff2');}\n`; } } } } return c; }
function wav(text){ const words=String(text).split(/\s+/).filter(Boolean).length, dur=Math.max(0.8,Math.min(14,words/2.7)), sr=22050, n=Math.floor(sr*dur), buf=Buffer.alloc(44+n*2);
  buf.write('RIFF',0); buf.writeUInt32LE(36+n*2,4); buf.write('WAVE',8); buf.write('fmt ',12); buf.writeUInt32LE(16,16); buf.writeUInt16LE(1,20); buf.writeUInt16LE(1,22); buf.writeUInt32LE(sr,24); buf.writeUInt32LE(sr*2,28); buf.writeUInt16LE(2,32); buf.writeUInt16LE(16,34); buf.write('data',36); buf.writeUInt32LE(n*2,40);
  for(let i=0;i<n;i++){ const t=i/sr, env=Math.min(1,t*8,(dur-t)*8); buf.writeInt16LE(Math.round(Math.sin(2*Math.PI*200*t)*2500*env*(0.6+0.4*Math.sin(t*9))),44+i*2); } return buf; }
const calls=[];
async function start(port){ const site=http.createServer(async (q,r)=>{ const u=new URL(q.url,'http://x');
  if(u.pathname==='/api/studio'){ if(q.method==='GET'){ r.writeHead(200,{'content-type':'application/json'}); r.end(JSON.stringify({voices:[{key:'studio',name:'François Berland'}]})); return; } let body=''; for await (const c of q) body+=c; const j=JSON.parse(body); calls.push(j); if(process.env.STUDIO_QUOTA){ r.writeHead(402,{'content-type':'application/json'}); r.end(JSON.stringify({error:'quota'})); return; } r.writeHead(200,{'content-type':'audio/wav'}); r.end(wav(j.text)); return; }
  if(u.pathname==='/api/tts'){ r.writeHead(200,{'content-type':'audio/wav'}); r.end(wav(u.searchParams.get('text')||'')); return; }
  if(u.pathname.startsWith('/__font/')){ const p=FD+u.pathname.slice(8).replace('/','/files/'); fs.readFile(p,(e,d)=>{ if(e){r.writeHead(404);r.end();return;} r.writeHead(200,{'content-type':'font/woff2'}); r.end(d); }); return; }
  if(u.pathname==='/__fonts.css'){ r.writeHead(200,{'content-type':'text/css'}); r.end(fontCss()); return; }
  let f=path.join(process.cwd(),decodeURIComponent(u.pathname)); fs.readFile(f,(e,d)=>{ if(e){r.writeHead(404);r.end();return;} r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=>site.listen(port,r)); return site; }
async function page(b,port,o={}){ const ctx=await b.newContext({viewport:{width:o.w||390,height:o.h||844},deviceScaleFactor:o.dpr||2, colorScheme:o.dark?'dark':'light', serviceWorkers:'block', locale:o.locale||undefined}); const pg=await ctx.newPage();
  await pg.route(/fonts\.googleapis\.com\/css2/, r=>r.fulfill({status:200,contentType:'text/css',body:fontCss().replace(/\/__font\//g,'http://localhost:'+port+'/__font/')}));
  await pg.route(/vendor\/firebase|gstatic|firebase-config|jsdelivr|puter|huggingface|geogebra|google\.com/,r=>r.abort());
  await pg.addInitScript((o)=>{ localStorage.setItem('brio_notify_v1',JSON.stringify({dismissed:Date.now(),autoAsk:Date.now()})); localStorage.setItem('planbataille_v1',JSON.stringify({theme:o.dark?'dark':'light'})); try{ localStorage.setItem('brio_cookie_ok','1'); }catch(e){} },o);
  return pg; }

const site=await start(8902); const b=await chromium.launch(); fs.mkdirSync('out',{recursive:true}); fs.mkdirSync('promo/v2',{recursive:true});
await (async()=>{ const pg=await page(b,8902,{}); await pg.goto('http://localhost:8902/index.html'); await pg.waitForTimeout(1600); await pg.screenshot({path:'out/home.png',fullPage:true}); await pg.context().close(); })();
 const P='http://localhost:8902/';
const prem=()=>{ localStorage.setItem('pb_plan',JSON.stringify({plan:'premium',until:Date.now()+365*864e5,since:Date.now()})); };
async function shot(name,url,o,fn){ const pg=await page(b,8902,o); if(o.prem) await pg.addInitScript(prem); await pg.goto(P+url); await pg.waitForTimeout(1600); await pg.evaluate(()=>document.fonts.ready); if(fn) await fn(pg); await pg.waitForTimeout(500);
  await pg.screenshot({path:'out/'+name+'.png', fullPage:!!o.full, clip:o.clip}); console.log('ok',name); await pg.context().close(); }
// 1) IA Brio sombre (accueil centré)
await shot('ia','index.html',{dark:true},async pg=>{ await pg.evaluate(()=>window.PB_openTutor()); await pg.waitForTimeout(1500); });
await shot('ia-video','index.html',{dark:true},async pg=>{ await pg.evaluate(()=>window.PB_openTutor()); await pg.waitForTimeout(1500); await pg.evaluate(()=>window.BrioChat.setMode('video')); const t=await pg.$('#cfInput'); await t.type('Le théorème de l’énergie cinétique'); await pg.waitForTimeout(300); });
// 2) examen régional ouvert (feuille A4)
await shot('examen','examens.html',{prem:true},async pg=>{ await pg.evaluate(()=>{ const ex=(window.PB_EXAMS||[]).find(e=>/tangertetouan-2024/.test(e.id)&&/^fr|fr-/.test(e.id))||(window.PB_EXAMS||[]).find(e=>/tanger/.test(e.id)); window.__ex=ex&&ex.id; window.BrioSheet.open(ex); }); await pg.waitForTimeout(1200); console.log('exam',await pg.evaluate(()=>window.__ex)); });
// 3) échecs (Premium)
await shot('echecs','echecs.html',{prem:true,full:true});
// 4) premium
await shot('premium','premium.html',{full:true});
// 5) qcm
await shot('qcm','qcm.html',{full:true});


{
const pg=await page(b,8902,{w:430,h:900,dpr:1});
await pg.addInitScript(()=>{ window.PB_isPremium=()=>true; window.__fb={apps:[1],auth:()=>({currentUser:{getIdToken:async()=>'tok'}})}; Object.defineProperty(window,'firebase',{get(){return window.__fb;},set(v){},configurable:true}); });
await pg.goto('http://localhost:8902/index.html'); await pg.waitForTimeout(1200);
await pg.evaluate(async()=>{ await window.BrioVideo.load(); if(!window.BrioVoice){ await new Promise(res=>{ const s=document.createElement('script'); s.src='brio-voice.js'; s.onload=res; document.head.appendChild(s); }); } window.PB_isPremium=()=>true; window.PB_rawAI=async()=>'null';
  const el=document.createElement('div'); el.id='vl'; el.className='cp-msg ai bmedia'; document.body.prepend(el);
  window.BrioVideo.lessonCard(el,[{t:'Le théorème de l’énergie cinétique',kind:'intro',p:[],say:'Bienvenue.'},
    {t:'Le théorème',kind:'formule',p:['Entre deux instants A et B','Toutes les forces comptent'],f:'$\\Delta E_c=\\sum W_{A\\to B}(\\vec{F})$',say:'La variation de l’énergie cinétique entre A et B est égale à la somme des travaux des forces. Toutes les forces comptent.'},
    {t:'L’énergie cinétique',kind:'cours',p:['Ec = ½ m v²','Elle croît avec le carré de la vitesse'],g:'f(x)=0.5*x^2 ; [0;4]',say:'L’énergie cinétique vaut un demi m v au carré. La courbe montre qu’elle croît avec le carré de la vitesse.'},
    {t:'Fin',kind:'outro',p:[],say:'Merci.'}],'fr','Théorème de l’énergie cinétique',{fmt:'v',voice:'M',course:''}); });
await pg.waitForTimeout(800); await pg.evaluate(()=>document.querySelector('#vl .bm-btn').click());
for(let i=0;i<300;i++){ await pg.waitForTimeout(300); if(await pg.evaluate(()=>document.querySelectorAll('#vl .bv-lch button').length>=3)) break; }
const ch=await pg.evaluate(()=>[...document.querySelectorAll('#vl .bv-lch button')].map(b=>+b.dataset.t));
console.log('chapters',ch);
const grabs=[[1,6600,'lecon-formule'],[2,5600,'lecon-courbe']];
for(const [ci,ms,name] of grabs){ await pg.evaluate((ci)=>document.querySelectorAll('#vl .bv-lch button')[ci].click(),ci); await pg.waitForTimeout(ms); await pg.evaluate(()=>document.querySelector('#vl .bv-lp').click()); await pg.waitForTimeout(200);
  const d=await pg.evaluate(()=>document.querySelector('#vl .bv-live-cv').toDataURL('image/png')); fs.writeFileSync('out/'+name+'.png',Buffer.from(d.split(',')[1],'base64')); console.log('ok',name, await pg.evaluate(()=>document.querySelector('#vl .bv-lt').textContent)); }


}
/* ---- Vidéo 2 « Cours, examens blancs et régionaux » : vraies pages (cours, devoir surveillé, régional officiel, feuille A4) ---- */
async function sheetShot(name,id,all){ const pg=await page(b,8902,{}); await pg.addInitScript(prem); await pg.goto(P+'examens.html'); await pg.waitForTimeout(1600); await pg.evaluate(()=>document.fonts.ready);
  const h=await pg.evaluate(([id,all])=>{ const x=(window.PB_EXAMS||[]).find(e=>e.id===id); const ov=window.BrioSheet.open(x); if(all) ov.querySelector('[data-m=all]').click(); return ov.scrollHeight; },[id,all]); await pg.waitForTimeout(800);
  await pg.setViewportSize({width:390,height:Math.min(h,6000)}); await pg.waitForTimeout(600); await pg.screenshot({path:'out/'+name+'.png'}); console.log('ok',name); await pg.context().close(); }
const v2y={};
await shot('v2-matieres','revision.html',{full:true},async pg=>{ await pg.evaluate(()=>{ const t=[...document.querySelectorAll('button,a,div')].find(e=>/^\s*★?\s*Physique-Chimie/.test(e.textContent)&&e.children.length<4); if(t) t.click(); }); await pg.waitForTimeout(700);
  v2y.mat=await pg.evaluate(()=>{ const e=[...document.querySelectorAll('div,p,span,h2,h3,h4,label')].find(x=>/choisis ta mati/i.test(x.textContent)&&x.textContent.trim().length<40&&x.getBoundingClientRect().top+scrollY>200); return e?Math.round(e.getBoundingClientRect().top+scrollY)-14:560; });
  await pg.evaluate(()=>{ const h=[...document.querySelectorAll('.subject-panel.on .lz-head')].find(e=>/cinétique/i.test(e.textContent)); if(h) h.click(); }); await pg.waitForTimeout(1400);
  v2y.cours=await pg.evaluate(()=>{ const o=document.querySelector('.subject-panel.on .lz-body.open'); return o?Math.round(o.getBoundingClientRect().top+scrollY)-58:1180; }); });
await sheetShot('v2-ds','ds-pc-1',false); await sheetShot('v2-ds-corr','ds-pc-1',true); await sheetShot('v2-reg','fr-fesmeknes-2024',false);
await shot('v2-reg-liste','examens.html',{full:true},async pg=>{ await pg.evaluate(()=>{ const s=document.getElementById('fTy'); if(s){ s.value='off'; s.dispatchEvent(new Event('change',{bubbles:true})); } }); await pg.waitForTimeout(800);
  v2y.liste=await pg.evaluate(()=>{ const s=document.getElementById('fTy'); return s?Math.round(s.getBoundingClientRect().top+scrollY)-8:2150; }); });
/* feuille A4 : le vrai rendu d'impression (CSS print de exam-sheet.js), page 1 du sujet officiel */
{ const pg=await page(b,8902,{w:680,h:1017,dpr:1.4}); await pg.addInitScript(prem); await pg.goto(P+'examens.html'); await pg.waitForTimeout(1600);
  await pg.evaluate(()=>{ window.print=()=>{}; const x=(window.PB_EXAMS||[]).find(e=>e.id==='fr-fesmeknes-2024'); window.BrioSheet.print(x,'sujet',false); }); await pg.emulateMedia({media:'print'}); await pg.waitForTimeout(700);
  await pg.screenshot({path:'out/v2-a4.png',clip:{x:0,y:0,width:680,height:1017}}); console.log('ok v2-a4'); await pg.context().close(); }
fs.writeFileSync('out/v2-y.json',JSON.stringify(v2y)); console.log('v2',v2y);
/* ---- Vidéo 3 « Veille de contrôle » : module Contrôle demain (vrai), contrôle blanc corrigé, puis l'IA Brio ----
   La note estimée et les 3 erreurs sont celles d'un élève de démonstration (plan enregistré dans le navigateur) sur de vraies
   questions du contrôle « Travail et énergie cinétique » ; la réponse de l'IA est un exemple rédigé et vérifié, servi par le
   faux /api/chat de ce script (aucune clé, aucun compte) — refais cette capture sur le vrai site si tu veux une réponse réelle. */
const V3_ANSWER=`C'est l'erreur la plus fréquente sur ce chapitre : on oublie que le solide **s'arrête**.

**1) Les données.** m = 0,50 kg ; en B, v_B² = 2 g AB sin α = 2 × 10 × 2,0 × 0,5 = 20 m²/s² (question précédente, frottements négligés sur AB) ; en C, le solide s'arrête : v_C = 0 ; BC = 4,0 m.

**2) Le bilan des forces sur BC.** Le poids et la réaction normale sont perpendiculaires au déplacement : ils ne travaillent pas. Seule la force de frottement travaille, et elle s'oppose au mouvement : W(f) = −f × BC.

**3) Le théorème de l'énergie cinétique entre B et C.**
$$E_c(C)-E_c(B)=W(\\vec f)\\;\\Rightarrow\\;0-\\tfrac12\\,m\\,v_B^2=-f\\times BC$$

**4) Le résultat.** f = m v_B² / (2 × BC) = (0,50 × 20) / (2 × 4,0) = 10 / 8 = **1,25 N**.

**Le piège :** Ec(C) = 0, donc ΔEc est **négative**, comme le travail de f. Si tu trouves une force négative, c'est un oubli de signe.

**À toi :** une voiture de 800 kg roule à 20 m/s et s'arrête sur 40 m. Calcule l'intensité de la force de freinage, supposée constante.`;
const V3_PLAN=()=>{ const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+1); const iso=d.toISOString().slice(0,10), now=Date.now();
  localStorage.setItem('brio_ctrl_v1',JSON.stringify({plans:[{id:'demo3',subject:'pc',date:iso,chs:[2],custom:'',created:now,steps:{fiche:now,qcm:now,ex:now,blanc:now},qcm:{ok:8,n:10,t:now},exRes:{n20:12.5},
    blanc:{n20:13.5,weak:[{lost:2,q:"Sur le plan horizontal BC, le solide est soumis à une force de frottement constante f et s'arrête en C, avec BC = 4,0 m. Calculer f.",fb:"Ec(C) = 0 : la variation d'énergie cinétique est négative, comme le travail de f."},
      {lost:1.5,q:"En réalité, on mesure v_B = 4,0 m/s : il existe des frottements f' sur AB. Calculer f'.",fb:"Le travail du poids sur AB vaut m g AB sin α, pas m g AB."},
      {lost:1,q:"Calculer la vitesse du solide au milieu I de [BC].",fb:"Jusqu'à I, le frottement n'agit que sur BC/2."}]}}],hist:[]})); };
/* navigateur en français : le champ date s'affiche JJ/MM/AAAA (format marocain / français) */
const bFR=await chromium.launch({args:['--lang=fr-FR'],env:{...process.env,LANG:'fr_FR.UTF-8',LANGUAGE:'fr_FR:fr',LC_ALL:'fr_FR.UTF-8'}});
async function ctrlPage(seed){ const pg=await page(bFR,8902,{locale:'fr-FR'});   /* date au format JJ/MM/AAAA */ await pg.addInitScript(prem); if(seed) await pg.addInitScript(V3_PLAN); await pg.goto(P+'examens.html'); await pg.waitForTimeout(1600); await pg.evaluate(()=>document.fonts.ready); return pg; }
async function mountShot(pg,name,pre){ await pg.evaluate(()=>window.scrollTo(0,0)); await pg.waitForTimeout(500); const r=await pg.evaluate(()=>{ const m=document.getElementById('ctrlMount'); const b=m.getBoundingClientRect(); return {y:Math.round(b.top+scrollY),h:Math.round(b.height)}; });
  await pg.screenshot({path:'out/'+name+'.png',fullPage:true}); v3y[name]=r; console.log('ok',name,r); await pg.context().close(); }
const v3y={};
{ const pg=await ctrlPage(false); await mountShot(pg,'v3-hero'); }
{ const pg=await ctrlPage(false); await pg.evaluate(()=>document.querySelector('#ctrlMount [data-new]').click()); await pg.waitForTimeout(300); await pg.evaluate(()=>document.querySelector('#ctrlMount [data-sub=pc]').click()); await pg.waitForTimeout(300); await pg.evaluate(()=>document.querySelector('#ctrlMount [data-ch="2"]').click()); await pg.waitForTimeout(300); await mountShot(pg,'v3-wizard'); }
{ const pg=await ctrlPage(false); await pg.evaluate(()=>document.querySelector('#ctrlMount [data-new]').click()); await pg.waitForTimeout(300); await pg.evaluate(()=>document.querySelector('#ctrlMount [data-sub=pc]').click()); await pg.waitForTimeout(300); await pg.evaluate(()=>document.querySelector('#ctrlMount [data-ch="2"]').click()); await pg.waitForTimeout(300); await pg.evaluate(()=>document.querySelector('#ctrlMount [data-create]').click()); await pg.waitForTimeout(700); await mountShot(pg,'v3-plan'); }
{ const pg=await ctrlPage(true); await mountShot(pg,'v3-result'); }
/* IA Brio : la question part du bouton « Comprendre avec Brio » de la 1re erreur (même texte que sur le site) */
{ const pg=await page(bFR,8902,{w:390,h:844,locale:'fr-FR'}); await pg.addInitScript(prem); await pg.addInitScript(V3_PLAN);
  await pg.addInitScript(()=>{ window.PB_isPremium=()=>true; window.__fb={apps:[1],auth:()=>({currentUser:{getIdToken:async()=>'tok'}})}; Object.defineProperty(window,'firebase',{get(){return window.__fb;},set(v){},configurable:true}); });
  await pg.route(/\/api\/chat/, async r=>{ let j={}; try{ j=JSON.parse(r.request().postData()||'{}'); }catch(e){} const sys=JSON.stringify(j.messages||[]); const title=/titre court de 3 à 6 mots/.test(sys);
    await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({reply:title?'Force de frottement et énergie cinétique':V3_ANSWER})}); });
  await pg.goto(P+'examens.html'); await pg.waitForTimeout(1600); await pg.evaluate(()=>document.fonts.ready);
  await pg.evaluate(()=>{ const b=document.querySelector('#ctrlMount [data-why="0"]'); b.click(); }); await pg.waitForTimeout(3500);
  const MS=()=>{ const L=['chatMsgs','cfMsgs'].map(i=>document.getElementById(i)).filter(m=>m&&m.offsetParent); L.sort((a,b)=>b.scrollHeight-a.scrollHeight); return L[0]||null; };
  const h=await pg.evaluate(`(${MS.toString()})() ? (${MS.toString()})().scrollHeight - (${MS.toString()})().clientHeight : 0`); console.log('chat extra',h);
  await pg.setViewportSize({width:390,height:Math.max(844,Math.min(844+h+40,3400))}); await pg.waitForTimeout(900); await pg.evaluate(`(()=>{ const m=(${MS.toString()})(); if(m) m.scrollTop=0; return 1; })()`);
  await pg.waitForTimeout(400); await pg.screenshot({path:'out/v3-ia.png'}); console.log('ok v3-ia'); await pg.context().close(); }
/* Vidéo IA en arabe : le vrai moteur vidéo de Brio sur une diapositive « مبرهنة الطاقة الحركية » (voix simulées) */
{ const pg=await page(b,8902,{w:430,h:900,dpr:1});
  await pg.addInitScript(()=>{ window.PB_isPremium=()=>true; window.__fb={apps:[1],auth:()=>({currentUser:{getIdToken:async()=>'tok'}})}; Object.defineProperty(window,'firebase',{get(){return window.__fb;},set(v){},configurable:true}); });
  await pg.goto('http://localhost:8902/index.html'); await pg.waitForTimeout(1200);
  await pg.evaluate(async()=>{ await window.BrioVideo.load(); if(!window.BrioVoice){ await new Promise(res=>{ const s=document.createElement('script'); s.src='brio-voice.js'; s.onload=res; document.head.appendChild(s); }); } window.PB_isPremium=()=>true; window.PB_rawAI=async()=>'null';
    const el=document.createElement('div'); el.id='va'; el.className='cp-msg ai bmedia'; document.body.prepend(el);
    window.BrioVideo.lessonCard(el,[{t:'مبرهنة الطاقة الحركية',kind:'intro',p:[],say:'مرحبا.'},
      {t:'نص المبرهنة',kind:'formule',p:['بين لحظتين من الحركة','نحسب أشغال جميع القوى'],f:'$\\Delta E_c=\\sum W_{A\\to B}(\\vec{F})$',say:'تغيُّر الطاقة الحركية بين لحظتين يساوي مجموع أشغال جميع القوى المطبقة على الجسم.'},
      {t:'الطاقة الحركية',kind:'cours',p:['Ec = ½ m v²','تتناسب مع مربع السرعة'],say:'الطاقة الحركية تساوي نصف الكتلة مضروبا في مربع السرعة، لذلك تتضاعف أربع مرات عندما تتضاعف السرعة.'},
      {t:'خاتمة',kind:'outro',p:[],say:'شكرا.'}],'ar','مبرهنة الطاقة الحركية',{fmt:'v',voice:'M',course:''}); });
  await pg.waitForTimeout(800); await pg.evaluate(()=>document.querySelector('#va .bm-btn').click());
  for(let i=0;i<300;i++){ await pg.waitForTimeout(300); if(await pg.evaluate(()=>document.querySelectorAll('#va .bv-lch button').length>=2)) break; }
  await pg.evaluate(()=>document.querySelectorAll('#va .bv-lch button')[1].click()); let d=null;
  for(let i=0;i<16;i++){ await pg.waitForTimeout(300); const x=await pg.evaluate(()=>{ const c=document.querySelector('#va .bv-live-cv'); return c?c.toDataURL('image/png'):null; }); if(x){ d=x; if(i>=9) break; } else if(d) break; }   /* ≈ 3 s : formule écrite + sous-titre de Hoda */ fs.writeFileSync('out/v3-video-ar.png',Buffer.from(d.split(',')[1],'base64')); console.log('ok v3-video-ar'); await pg.context().close(); }
fs.writeFileSync('out/v3-y.json',JSON.stringify(v3y)); await bFR.close();
/* ---- Vidéo 4 « Correction photo de copie » : vraie page de correction (examens.html) ----
   La copie manuscrite est rendue ici (police Kalam, feuille Seyès) ; la lecture, la note, les annotations et la copie modèle
   sont la VRAIE interface de Brio, alimentée par un faux PB_rawAI (exemple vérifié : DS n°1 de PC, exercice 2, question 3). */
const V4_LINES=['Exercice 2','3) Système : la voiture.','T.E.C. entre le début du freinage','et l\'arrêt :','Ec(f) - Ec(i) = W(P) + W(R) + W(f)','W(f) = Ec(i) = 1/2 m v<sup>2</sup>','W(f) = 1/2 × 1000 × 20<sup>2</sup>','W(f) = 200 000 J'];
function v4Html(desk){ const rot=[-.6,.4,-.3,.5,-.2,.6,-.4,.3], dx=[0,6,30,30,26,22,24,28];
  const lines=V4_LINES.map((t,i)=>`<div class="l" data-i="${i}" style="top:${150+i*64}px;left:${(i?128:150)+dx[i]}px;transform:rotate(${rot[i]}deg)">${i===0?'<u>'+t+'</u>':i===7?'<span class="res">'+t+'</span>':t}</div>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Kalam;src:url(/__font/kalam/kalam-latin-400-normal.woff2) format('woff2');font-weight:400}
@font-face{font-family:Kalam;src:url(/__font/kalam/kalam-latin-700-normal.woff2) format('woff2');font-weight:700}
@font-face{font-family:Kalam;src:url(/__font/kalam/kalam-latin-ext-400-normal.woff2) format('woff2');font-weight:400;unicode-range:U+0100-024F}
html,body{margin:0;background:${desk?'radial-gradient(circle at 40% 30%,#6b4a32,#3a2618 70%)':'#fff'}}
.pp{position:relative;width:1100px;height:1100px;background:#fbfaf4;${desk?'transform:rotate(-3.5deg) scale(.9);transform-origin:50% 0;margin:60px 0 0 -10px;box-shadow:0 30px 60px rgba(0,0,0,.55);':''}
background-image:linear-gradient(90deg,transparent 108px,#e8919a 108px,#e8919a 111px,transparent 111px),linear-gradient(#a8bfe6 1.4px,transparent 1.4px),linear-gradient(#d6e2f4 1px,transparent 1px),linear-gradient(90deg,#dbe5f5 1px,transparent 1px);
background-size:100% 100%,100% 64px,100% 16px,64px 100%;background-position:0 0,0 22px,0 6px,0 0}
.l{position:absolute;font-family:Kalam;font-size:41px;color:#1d2f86;white-space:nowrap;line-height:1;transform-origin:0 100%}
.l sup{font-size:.58em;vertical-align:.9em}.res{border-bottom:3px double #1d2f86;padding:0 6px 2px}
.pen{position:absolute;right:60px;bottom:120px;width:520px;height:26px;border-radius:14px;background:linear-gradient(#2b3f9a,#16216a);transform:rotate(-28deg);box-shadow:0 10px 18px rgba(0,0,0,.45)}
.pen:before{content:'';position:absolute;left:-46px;top:3px;border-right:46px solid #d9cfb8;border-top:10px solid transparent;border-bottom:10px solid transparent}
</style></head><body>${desk?'<div style="position:relative;width:1080px;height:1300px;overflow:hidden;padding-top:10px">':''}<div class="pp">${lines}</div>${desk?'<div class="pen"></div></div>':''}</body></html>`; }
const v4={};
{ const pg=await page(b,8902,{w:1100,h:1100,dpr:1}); await pg.route(/\/__v4copy/, r=>r.fulfill({status:200,contentType:'text/html',body:v4Html(false)})); await pg.goto(P+'__v4copy'); await pg.evaluate(()=>document.fonts.ready); await pg.waitForTimeout(500);
  v4.lines=await pg.evaluate(()=>[...document.querySelectorAll('.l')].map(e=>{ const r=e.getBoundingClientRect(); return [Math.round(r.top),Math.round(r.bottom),Math.round(r.left),Math.round(r.right)]; }));
  await pg.screenshot({path:'out/v4-copie.png',clip:{x:0,y:0,width:1100,height:760}}); await pg.context().close(); }
{ const pg=await page(b,8902,{w:1080,h:1300,dpr:1}); await pg.route(/\/__v4desk/, r=>r.fulfill({status:200,contentType:'text/html',body:v4Html(true)})); await pg.goto(P+'__v4desk'); await pg.evaluate(()=>document.fonts.ready); await pg.waitForTimeout(500);
  await pg.screenshot({path:'out/v4-bureau.png'}); await pg.context().close(); }
const V4_COPY='data:image/jpeg;base64,'+execFileSync('python3',['-c',"import sys,io,base64\nfrom PIL import Image\nim=Image.open('out/v4-copie.png').convert('RGB'); b=io.BytesIO(); im.save(b,'JPEG',quality=86); sys.stdout.write(base64.b64encode(b.getvalue()).decode())"]).toString();
const mil=y=>Math.round(y/760*1000), mx=x=>Math.min(1000,Math.round(x/1100*1000));   /* photo 1100 × 760 px → millièmes ; la bande déborde à droite du texte pour que la pastille n'en cache rien */
const L=v4.lines, V4_MARKS=[
  {photo:1,y0:mil(L[4][0]-10),y1:mil(L[4][1]+8),x0:110,x1:mx(L[4][3]+190),type:'juste',note:'Théorème bien posé : bon départ.'},
  {photo:1,y0:mil(L[5][0]-10),y1:mil(L[5][1]+8),x0:110,x1:mx(L[5][3]+190),type:'note',note:'W(P) = W(R) = 0 : à justifier.',pourquoi:'Le poids et la réaction sont perpendiculaires au déplacement horizontal : il faut l’écrire pour avoir les points.',attendu:'W(P) = W(R) = 0 car le déplacement est horizontal.'},
  {photo:1,y0:mil(L[6][0]-10),y1:mil(L[7][1]+12),x0:110,x1:mx(L[6][3]+190),type:'faux',note:'Erreur de signe : W(f) = −Ec(i).',pourquoi:'La voiture s’arrête : Ec(f) = 0, donc Ec(f) − Ec(i) = −Ec(i). Le travail de freinage est résistant : il est négatif.',attendu:'W(f) = −200 000 J'}];
const V4_READ='Exercice 2\n3) Système : la voiture.\nT.E.C. entre le début du freinage et l\'arrêt :\nEc(f) − Ec(i) = W(P) + W(R) + W(f)\nW(f) = Ec(i) = 1/2 m v²\nW(f) = 1/2 × 1000 × 20²\nW(f) = 200 000 J';
const V4_MODEL="**Soit** le système {voiture}, étudié dans le référentiel terrestre supposé galiléen.\nLa voiture est soumise à son poids P, à la réaction normale R de la route et à la force de freinage f.\n**Puisque** le déplacement est horizontal, P et R sont perpendiculaires au déplacement : W(P) = W(R) = 0.\n**D'après** le théorème de l'énergie cinétique entre le début du freinage et l'arrêt : Ec(f) − Ec(i) = W(P) + W(R) + W(f).\n**Or** la voiture s'arrête : Ec(f) = 0, et Ec(i) = ½ m v₀² = ½ × 1000 × 20² = 200 000 J.\n**Donc** W(f) = 0 − 200 000 = **−200 000 J** : le travail de la force de freinage est résistant.";
/* notes prévues (somme = 14,5 / 20) : [points, verdict, retour] */
const V4_G={'0-0':[1.5,'juste','Formule et application numérique exactes.'],'0-1':[1,'partiel','Résultat juste, mais la justification (angle de 90°) manque.'],'0-2':[1.5,'juste','Puissance moyenne correcte, avec l’unité.'],'0-3':[1.5,'juste','Distinction moteur / résistant bien expliquée.'],
  '1-0':[1,'juste','Conversion correcte : 20 m/s.'],'1-1':[1.5,'juste','Ec = 200 kJ : correct.'],'1-3':[1,'partiel','Méthode juste, mais l’unité manque à la fin.'],'1-4':[.5,'partiel','La distance est bien multipliée, mais le facteur 4 n’est pas justifié.'],
  '2-0':[1.5,'juste','Em = 5 J : correct.'],'2-1':[1,'partiel','Conservation de l’énergie citée, sans justification (frottements négligés).'],'2-2':[1,'partiel','Méthode juste, erreur de calcul à la fin.'],'2-3':[.75,'partiel','Ep(h′) correcte, mais Ec et la vitesse ne sont pas calculées.']};
const V4_Q3={points:.75,verdict:'partiel',feedback:'Le théorème est bien posé, mais W(P) et W(R) ne sont pas justifiés nuls et le signe est faux : Ec(f) = 0, donc W(f) = −Ec(i) = −200 000 J (travail résistant).',lecture:V4_READ,
  etapes:[{l:'Théorème de l’énergie cinétique',p:.5,m:.5,c:''},{l:'Forces qui ne travaillent pas',p:0,m:.5,c:'Justifier W(P) = W(R) = 0'},{l:'Calcul et signe',p:.25,m:.75,c:'Ec(f) = 0 donc W(f) = −Ec(i)'},{l:'Résultat et unité',p:0,m:.25,c:'W(f) = −200 000 J'}],marques:V4_MARKS};
{ const pg=await page(b,8902,{w:390,h:844}); await pg.addInitScript(prem);
  await pg.addInitScript(()=>{ const a={'0-0':'W(F) = F·d·cos α = 20 × 10 × cos 30° ≈ 173 J','0-1':'W(P) = 0 et W(R) = 0','0-2':'P = W/Δt = 173/5 ≈ 34,6 W','0-3':'Moteur : W > 0 ; résistant : W < 0. Ici W(F) > 0 : moteur.','1-0':'v₀ = 72/3,6 = 20 m/s','1-1':'Ec = 1/2 × 1000 × 20² = 200 000 J','1-3':'f = 200 000 / 50 = 4000','1-4':'La distance est multipliée par 4.','2-0':'Em = m g h = 0,1 × 10 × 5 = 5 J','2-1':'Em se conserve.','2-2':'v = √(2gh) = √100 = 9 m/s','2-3':'Ep = m g h′ = 0,1 × 10 × 2 = 2 J'}; localStorage.setItem('pb_exam_ans_ds-pc-1',JSON.stringify(a)); window.confirm=()=>true; });
  await pg.goto(P+'examens.html'); await pg.waitForTimeout(1600); await pg.evaluate(()=>document.fonts.ready);
  await pg.evaluate(async([copy,G,Q3,READ,MODEL])=>{ await new Promise(res=>{ const rq=indexedDB.open('pb_exam_photos',1); rq.onupgradeneeded=e=>{ const db=e.target.result; if(!db.objectStoreNames.contains('q')) db.createObjectStore('q'); }; rq.onsuccess=e=>{ const db=e.target.result; const t=db.transaction('q','readwrite'); t.objectStore('q').put([copy],'ds-pc-1|1-2'); t.oncomplete=()=>res(); }; });
    const X=(window.PB_EXAMS||[]).find(e=>e.id==='ds-pc-1'), keys=[]; X.sections.forEach((s,si)=>s.questions.forEach((q,qi)=>keys.push([si+'-'+qi,q.q])));
    window.confirm=()=>true;
    window.PB_rawAI=async(msgs)=>{ const sys=String(msgs[0].content||''), u=typeof msgs[1].content==='string'?msgs[1].content:msgs[1].content[0].text; await new Promise(r=>setTimeout(r,120));
      if(/LECTURE de copies manuscrites/.test(sys)) return JSON.stringify({lisibilite:94,reponses:{'1-2':READ},autre:'',conseil:''});
      if(/COPIE MODÈLE/.test(sys)) return MODEL;
      const k=(keys.find(([kk,qq])=>u.indexOf(qq.slice(0,60))>=0)||[])[0]; if(k==='1-2') return JSON.stringify(Q3);
      const g=G[k]; if(!g) return ''; const q=X.sections[+k[0]].questions[+k[2]];
      return JSON.stringify({points:g[0],verdict:g[1],feedback:g[2]}); };
    window.PB_examAPI.start('ds-pc-1'); },[V4_COPY,V4_G,V4_Q3,V4_READ,V4_MODEL]);
  await pg.waitForTimeout(900); await pg.evaluate(()=>document.getElementById('examFinish').click());
  for(let i=0;i<40;i++){ await pg.waitForTimeout(250); if(await pg.evaluate(()=>!!document.querySelector('#readBox [data-rgo]'))) break; }
  /* la page de correction défile dans #examCorr .exam-body : on agrandit la fenêtre à sa hauteur pour une capture complète */
  const SB='#examCorr .exam-body';
  const grab=async(name,sel)=>{ const r=await pg.evaluate(([SB,sel])=>{ const e=document.querySelector(sel); if(!e) return null; const R=e.getBoundingClientRect(); return {y:R.top+window.scrollY, h:R.height}; },[SB,sel]); v4[name]=r; return r; };
  const shoot=async(name,...sels)=>{ const h=await pg.evaluate((SB)=>{ const c=document.querySelector(SB); c.scrollTop=0; return c.scrollHeight+c.getBoundingClientRect().top+20; },SB); await pg.setViewportSize({width:390,height:Math.min(Math.ceil(h),12000)}); await pg.waitForTimeout(900);
    for(const [n,sel] of sels) await grab(n,sel); await pg.screenshot({path:'out/'+name+'.png'}); };
  await shoot('v4-lecture',['lecture','#readBox']); await pg.setViewportSize({width:390,height:844});
  await pg.evaluate(()=>document.querySelector('#readBox [data-rgo]').click());
  for(let i=0;i<80;i++){ await pg.waitForTimeout(250); if(await pg.evaluate(()=>!!document.getElementById('aRetry'))) break; }
  await pg.waitForTimeout(1500); await pg.evaluate(()=>{ const c=[...document.querySelectorAll('button')].find(x=>/^\s*Continuer\s*$/.test(x.textContent)); if(c) c.click(); }); await pg.waitForTimeout(600);   /* ferme la célébration de la flamme */
  await shoot('v4-corr',['note','#examResult'],['q3','#q-1-2'],['ban','#q-1-2 .ban']);
  await pg.evaluate(()=>document.querySelector('#q-1-2 [data-modele]').click()); for(let i=0;i<20;i++){ await pg.waitForTimeout(200); if(await pg.evaluate(()=>!!document.querySelector('#q-1-2 .copie-modele'))) break; }
  await pg.waitForTimeout(500); await shoot('v4-modele',['modele','#q-1-2 .copie-modele'],['q3m','#q-1-2']);
  /* l'image annotée seule, en grand (pour l'agrandissement à l'écran) */
  await pg.evaluate(()=>{ document.querySelector('#q-1-2 .ban').scrollIntoView({block:'start'}); }); await pg.waitForTimeout(300);
  const el=await pg.$('#q-1-2 .ban-ph'); if(el){ await el.screenshot({path:'out/v4-annot.png'}); }
  console.log('v4',JSON.stringify(v4)); fs.writeFileSync('out/v4-y.json',JSON.stringify(v4)); await pg.context().close(); }



await b.close(); site.close();

/* conversion JPEG (600 px de large) → promo/v2 */
import { execFileSync } from 'child_process';
execFileSync('python3',['-c',`
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
spec={'home':('home.png',0,2400),'ia':('ia.png',0,844),'ia-video':('ia-video.png',0,844),'examen':('examen.png',0,1700),'echecs':('echecs.png',0,1900),'qcm':('qcm.png',0,981),'premium':('premium.png',0,2600)}
for k,(f,y0,y1) in spec.items():
    im=Image.open('out/'+f).convert('RGB'); d=im.width/390; c=im.crop((0,int(y0*d),im.width,min(im.height,int(y1*d)))); c=c.resize((600,int(c.height*600/c.width)),Image.LANCZOS); c.save('promo/v2/'+k+'.jpg',quality=80,optimize=True,progressive=True)
import json
Y=json.load(open('out/v2-y.json'))
for k,(f,y0,y1) in {'v2-matieres':('v2-matieres.png',Y['mat'],Y['mat']+560),'v2-cours':('v2-matieres.png',Y['cours'],Y['cours']+2900),'v2-ds':('v2-ds.png',0,2020),'v2-ds-corr':('v2-ds-corr.png',0,2600),'v2-reg':('v2-reg.png',0,1500),'v2-reg-liste':('v2-reg-liste.png',Y['liste'],Y['liste']+1150)}.items():
    im=Image.open('out/'+f).convert('RGB'); d=im.width/390; c=im.crop((0,int(y0*d),im.width,min(im.height,int(y1*d)))); c=c.resize((600,int(c.height*600/c.width)),Image.LANCZOS); c.save('promo/v2/'+k+'.jpg',quality=82,optimize=True,progressive=True)
Z=json.load(open('out/v3-y.json'))
for k,(f,dy,hh) in {'v3-hero':('v3-hero.png',-14,900),'v3-wizard':('v3-wizard.png',-14,560),'v3-plan':('v3-plan.png',-14,750),'v3-result':('v3-result.png',-14,1430)}.items():
    im=Image.open('out/'+f).convert('RGB'); d=im.width/390; y0=Z[k]['y']+dy; c=im.crop((0,int(y0*d),im.width,int((y0+hh)*d))); c=c.resize((600,int(c.height*600/c.width)),Image.LANCZOS); c.save('promo/v2/'+k+'.jpg',quality=82,optimize=True,progressive=True)
im=Image.open('out/v3-ia.png').convert('RGB'); im.resize((600,int(im.height*600/im.width)),Image.LANCZOS).save('promo/v2/v3-ia.jpg',quality=82,optimize=True,progressive=True)
Image.open('out/v3-video-ar.png').convert('RGB').resize((540,960),Image.LANCZOS).save('promo/v2/v3-video-ar.jpg',quality=84,optimize=True)
Q=json.load(open('out/v4-y.json'))
def v4crop(src,y0,y1,name,w=600,q=84):
    im=Image.open('out/'+src).convert('RGB'); d=im.width/390; c=im.crop((0,max(0,int(y0*d)),im.width,min(im.height,int(y1*d)))); c=c.resize((w,int(c.height*w/c.width)),Image.LANCZOS); c.save('promo/v2/'+name+'.jpg',quality=q,optimize=True,progressive=True)
v4crop('v4-lecture.png',Q['lecture']['y']-8,Q['lecture']['y']+Q['lecture']['h']+8,'v4-lecture')
v4crop('v4-corr.png',0,Q['note']['y']+Q['note']['h']+24,'v4-note')
v4crop('v4-corr.png',Q['q3']['y']-8,Q['q3']['y']+Q['q3']['h']+8,'v4-q3')
v4crop('v4-modele.png',Q['modele']['y']-90,Q['modele']['y']+Q['modele']['h']+10,'v4-modele')
Image.open('out/v4-copie.png').convert('RGB').resize((720,497),Image.LANCZOS).save('promo/v2/v4-copie.jpg',quality=86,optimize=True)
Image.open('out/v4-bureau.png').convert('RGB').resize((720,867),Image.LANCZOS).save('promo/v2/v4-bureau.jpg',quality=84,optimize=True)
an=Image.open('out/v4-annot.png').convert('RGB'); an.resize((720,int(an.height*720/an.width)),Image.LANCZOS).save('promo/v2/v4-annot.jpg',quality=86,optimize=True)
a4=Image.open('out/v2-a4.png').convert('RGB'); pw=760; k=pw/794; pg=Image.new('RGB',(pw,int(1123*k)),(255,255,255)); a4=a4.resize((int(680*k),int(1017*k)),Image.LANCZOS); pg.paste(a4,(int(57*k),int(53*k)))
y1=int(53*k)+a4.height; fade=Image.linear_gradient('L').resize((pw,40)); pg.paste(Image.new('RGB',(pw,40),(255,255,255)),(0,y1-40),fade); pg.save('promo/v2/v2-a4.jpg',quality=84,optimize=True)   # marges 15 × 14 mm
for k in ['lecon-formule','lecon-courbe']:
    Image.open('out/'+k+'.png').convert('RGB').resize((540,960),Image.LANCZOS).save('promo/v2/'+k+'.jpg',quality=84,optimize=True)
`],{stdio:'inherit'});
