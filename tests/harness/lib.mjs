/* Harness de test PORTABLE de Brio (v255.0.1) : serveur statique de la racine du projet + page Playwright.
   Dépendance versionnée : tests/package.json (playwright 1.63.0). Polices facultatives : BRIO_FONTS_DIR (paquets @fontsource). */
import { createRequire } from 'module'; const require = createRequire(import.meta.url); import { ROOT, OUT } from './paths.mjs'; export { ROOT, OUT };
export const { chromium } = require('playwright'); import http from 'http'; import fs from 'fs'; import path from 'path';
const MIME={'.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png','.woff2':'font/woff2','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg'};
const FD=(process.env.BRIO_FONTS_DIR||path.join(ROOT,'tests','node_modules','@fontsource'))+'/';
const FONTS={'Newsreader':['newsreader',[400,500,600,700],true],'Hanken Grotesk':['hanken-grotesk',[400,500,600,700,800],false],'JetBrains Mono':['jetbrains-mono',[400,500,700],false],'Amiri':['amiri',[400,700],true]};
function fontCss(){ let c=''; for(const [fam,[dir,ws,it]] of Object.entries(FONTS)){ for(const w of ws){ for(const st of it?['normal','italic']:['normal']){ for(const sub of (dir==='amiri'?['arabic','latin']:['latin','latin-ext'])){ const f=`${dir}-${sub}-${w}-${st}.woff2`; if(fs.existsSync(FD+dir+'/files/'+f)) c+=`@font-face{font-family:'${fam}';font-style:${st};font-weight:${w};font-display:block;src:url(/__font/${dir}/${f}) format('woff2');}\n`; } } } } return c; }
function wav(text){ const words=String(text).split(/\s+/).filter(Boolean).length, dur=Math.max(0.8,Math.min(14,words/2.7)), sr=22050, n=Math.floor(sr*dur), buf=Buffer.alloc(44+n*2);
  buf.write('RIFF',0); buf.writeUInt32LE(36+n*2,4); buf.write('WAVE',8); buf.write('fmt ',12); buf.writeUInt32LE(16,16); buf.writeUInt16LE(1,20); buf.writeUInt16LE(1,22); buf.writeUInt32LE(sr,24); buf.writeUInt32LE(sr*2,28); buf.writeUInt16LE(2,32); buf.writeUInt16LE(16,34); buf.write('data',36); buf.writeUInt32LE(n*2,40);
  for(let i=0;i<n;i++){ const t=i/sr, env=Math.min(1,t*8,(dur-t)*8); buf.writeInt16LE(process.env.MOCK_SILENT?0:Math.round(Math.sin(2*Math.PI*200*t)*2500*env*(0.6+0.4*Math.sin(t*9))),44+i*2); } return buf; }
export const calls=[];
export async function start(port){ const site=http.createServer(async (q,r)=>{ const u=new URL(q.url,'http://x');
  if(u.pathname==='/api/studio'){ if(q.method==='GET'){ r.writeHead(200,{'content-type':'application/json'}); r.end(JSON.stringify({voices:[{key:'studio',name:'Narrateur studio (test)'}]})); return; } let body=''; for await (const c of q) body+=c; const j=JSON.parse(body); calls.push(j); if(process.env.STUDIO_QUOTA){ r.writeHead(402,{'content-type':'application/json'}); r.end(JSON.stringify({error:'quota'})); return; } r.writeHead(200,{'content-type':'audio/wav'}); r.end(wav(j.text)); return; }
  if(u.pathname==='/api/tts'){ r.writeHead(200,{'content-type':'audio/wav'}); r.end(wav(u.searchParams.get('text')||'')); return; }
  if(u.pathname.startsWith('/__font/')){ const p=FD+u.pathname.slice(8).replace('/','/files/'); fs.readFile(p,(e,d)=>{ if(e){r.writeHead(404);r.end();return;} r.writeHead(200,{'content-type':'font/woff2'}); r.end(d); }); return; }
  if(u.pathname==='/__fonts.css'){ r.writeHead(200,{'content-type':'text/css'}); r.end(fontCss()); return; }
  let f=path.join(process.env.SITE_ROOT||ROOT,decodeURIComponent(u.pathname)); fs.readFile(f,(e,d)=>{ if(e){r.writeHead(404);r.end();return;} r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=>site.listen(port,r)); return site; }
export async function page(b,port,o={}){ const ctx=await b.newContext({viewport:{width:o.w||390,height:o.h||844},deviceScaleFactor:o.dpr||2, colorScheme:o.dark?'dark':'light', serviceWorkers:'block'}); const pg=await ctx.newPage();
  await pg.route(/fonts\.googleapis\.com\/css2/, r=>r.fulfill({status:200,contentType:'text/css',body:fontCss().replace(/\/__font\//g,'http://localhost:'+port+'/__font/')}));
  await pg.route(/vendor\/firebase|gstatic|firebase-config|jsdelivr|puter|huggingface|geogebra|google\.com/,r=>r.abort());
  await pg.addInitScript((o)=>{ localStorage.setItem('brio_notify_v1',JSON.stringify({dismissed:Date.now(),autoAsk:Date.now()})); localStorage.setItem('planbataille_v1',JSON.stringify({theme:o.dark?'dark':'light'})); try{ localStorage.setItem('brio_cookie_ok','1'); }catch(e){} },o);
  return pg; }
