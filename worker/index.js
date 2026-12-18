const ORIGIN = 'https://projekt-gutenberg.org';
const json = (data,status=200) => Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const valid = p => /^\/authors\/[\w-]+\/books\/[\w-]+\/$/.test(p);
const entities = {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',auml:'ä',ouml:'ö',uuml:'ü',Auml:'Ä',Ouml:'Ö',Uuml:'Ü',szlig:'ß',ndash:'–',mdash:'—',ldquo:'“',rdquo:'”',bdquo:'„',raquo:'»',laquo:'«',hellip:'…'};
function decode(s){return s.replace(/&(#x[\da-f]+|#\d+|[a-zA-Z]+);/g,(m,e)=>{if(e[0]==='#'){let n=e[1]?.toLowerCase()==='x'?parseInt(e.slice(2),16):parseInt(e.slice(1),10);return n>0&&n<=0x10ffff?String.fromCodePoint(n):m;}return entities[e]??m;});}
function plain(s){return decode(s.replace(/<br\s*\/?\s*>/gi,' ').replace(/<[^>]*>/g,'')).replace(/\s+/g,' ').trim();}
async function upstream(url){
 const r=await fetch(url,{headers:{'User-Agent':'Mozilla/5.0 Lesestimme/1.0'},redirect:'follow'});
 if(!r.ok||!new URL(r.url||url).hostname.endsWith('projekt-gutenberg.org'))throw Error('Projekt Gutenberg ist derzeit nicht erreichbar.');
 return await r.text();
}
async function detail(path,n){
 if(!valid(path)||!Number.isInteger(n)||n<1||n>2000)throw Error('Ungültiger Buchpfad oder Kapitel.');
 const raw=await upstream(ORIGIN+path.slice(0,-1)+(n>1?'/chapter/'+n:''));
 const chapters=new Map();
 const re=/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
 for(const m of raw.matchAll(re)){
  let url;try{url=new URL(decode(m[1]),ORIGIN);}catch{continue;}
  if(url.hostname!=='projekt-gutenberg.org'||!url.pathname.startsWith(path))continue;
  const x=url.pathname.slice(path.length).match(/^chapter\/(\d+)\/?$/);
  if(x){const num=Number(x[1]),label=plain(m[2]);if(!chapters.has(num)||label.length>2)chapters.set(num,label||'Kapitel '+num);}
 }
 const content=raw.match(/<div\s+class="book-reader__chapter-content-wrapper"[^>]*>([\s\S]*?)<\/div>/i)?.[1];
 if(!content)throw Error('Kapiteltext derzeit nicht verfügbar.');
 const paragraphs=[...content.matchAll(/<(p|h[1-4]|blockquote|pre)\b[^>]*>([\s\S]*?)<\/\1>/gi)].map(m=>plain(m[2])).filter(Boolean);
 if(!paragraphs.length)throw Error('Kapiteltext derzeit nicht verfügbar.');
 return {chapter:n,chapters:[...chapters].sort((a,b)=>a[0]-b[0]).map(([number,title])=>({number,title})),paragraphs};
}
const authorPath = p => /^\/authors\/[\w-]+\/$/.test(p);
function entries(raw,author=''){
 const result=[];
 for(const m of raw.matchAll(/<li class="book-app__index-item([^"]*)">([\s\S]*?)<\/li>/gi)){
  const body=m[2],href=body.match(/class="book-app__index-link"\s+href="([^"]+)"/i)?.[1];
  const titleHtml=body.match(/class="book-app__index-title">([\s\S]*?)<\/span>/i)?.[1]?.split(/<span class="book-app__index-year">/i)[0];
  if(!href||!titleHtml)continue;
  let url;try{url=new URL(decode(href),ORIGIN);}catch{continue;}
  if(url.hostname!=='projekt-gutenberg.org')continue;
  const path=url.pathname.replace(/\/?$/,'/');
  const title=plain(titleHtml.replace(/<span class="book-app__index-year">[\s\S]*?<\/span>/gi,''));
  const meta=plain(body.match(/class="book-app__index-meta book-app__index-meta--author">([\s\S]*?)<\/span>/i)?.[1]||'');
  if(valid(path))result.push({title,author:meta||author||path.split('/')[2].replace(/-/g,' '),path,genre:'Literatur'});
  else if(authorPath(path)){
   const parts=title.split(',').map(x=>x.trim());
   result.push({author:parts.length===2?parts[1]+' '+parts[0]:title,path,kind:'author'});
  }
 }
 return result;
}
async function search(q){
 if(q.length<2||q.length>160)throw Error('Bitte 2 bis 160 Zeichen eingeben.');
 const u=new URL('/suche/',ORIGIN);
 u.searchParams.set('gutenberg_search','1');u.searchParams.set('q',q);
 u.searchParams.append('gl_scope[]','authors');u.searchParams.append('gl_scope[]','titles');
 const raw=await upstream(u.toString());
 const groups=[...raw.matchAll(/<div class="book-app__results-group book-app__results-group--(authors|books)">([\s\S]*?)<\/ul>/gi)];
 const found=groups.flatMap(m=>entries(m[2]));
 return {books:found.filter(x=>x.kind!=='author'),authors:found.filter(x=>x.kind==='author')};
}
async function elevenError(response){
 let code='';
 try{
  const data=await response.json(),detail=data.detail;
  const candidate=typeof detail==='object'&&detail?(detail.code||detail.status||detail.type):'';
  if(typeof candidate==='string'&&/^[a-z][a-z0-9_]{0,79}$/.test(candidate))code=candidate;
 }catch{}
 const guidance=response.status===401?'Schlüssel ungültig, abgelaufen oder deaktiviert.'
  :response.status===403?'Berechtigungen oder IP-Freigabe prüfen.'
  :response.status===402?'Kontingent oder Abrechnung prüfen.'
  :response.status===429?'Anfragelimit erreicht.'
  :'Anfrage konnte nicht verarbeitet werden.';
 return json({error:'ElevenLabs HTTP '+response.status+(code?' ('+code+')':'')+'. '+guidance},502);
}
const SESSION_COOKIE='__Host-lesestimme_session';
const SESSION_SECONDS=8*60*60;
const attempts=new Map();
const encoder=new TextEncoder();
function b64(bytes){return btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function unb64(s){return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));}
async function signingKey(password){
 const digest=await crypto.subtle.digest('SHA-256',encoder.encode('lesestimme-session-v1:'+password));
 return crypto.subtle.importKey('raw',digest,{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
}
async function passwordMatches(input,password){
 const [a,b]=await Promise.all([input,password].map(s=>crypto.subtle.digest('SHA-256',encoder.encode(s))));
 const x=new Uint8Array(a),y=new Uint8Array(b);let diff=0;
 for(let i=0;i<x.length;i++)diff|=x[i]^y[i];
 return diff===0;
}
async function sessionCookie(password){
 const payload=b64(encoder.encode(JSON.stringify({exp:Math.floor(Date.now()/1000)+SESSION_SECONDS,nonce:crypto.randomUUID()})));
 const sig=b64(new Uint8Array(await crypto.subtle.sign('HMAC',await signingKey(password),encoder.encode(payload))));
 return SESSION_COOKIE+'='+payload+'.'+sig+'; Path=/; Max-Age='+SESSION_SECONDS+'; Secure; HttpOnly; SameSite=Strict';
}
async function authenticated(request,password){
 const cookie=(request.headers.get('Cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(SESSION_COOKIE+'='))?.slice(SESSION_COOKIE.length+1);
 if(!cookie||cookie.length>500)return false;
 try{
  const [payload,sig,...extra]=cookie.split('.');if(!payload||!sig||extra.length)return false;
  if(!await crypto.subtle.verify('HMAC',await signingKey(password),unb64(sig),encoder.encode(payload)))return false;
  const data=JSON.parse(new TextDecoder().decode(unb64(payload)));
  return Number.isInteger(data.exp)&&data.exp>Math.floor(Date.now()/1000);
 }catch{return false;}
}
function redirectTo(path,cookie){
 const headers={'Location':path,'Cache-Control':'no-store'};
 if(cookie)headers['Set-Cookie']=cookie;
 return new Response(null,{status:303,headers});
}
function loginPage(error='',status=200){
 const message=error?'<p role="alert">'+error+'</p>':'';
 return new Response(`<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Gutenberg Reader</title><link rel="icon" type="image/svg+xml" href="/favicon.svg">
 <style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f7f5ef;color:#203b34;font:16px system-ui,sans-serif;padding:20px}main{width:min(410px,100%);background:#fffefa;border:1px solid #deded2;border-radius:20px;padding:32px;box-shadow:0 12px 40px #203b3410}h1{font:400 36px Georgia,serif;margin:8px 0 12px}small{font-weight:700;letter-spacing:2px;color:#52705e}p{line-height:1.5;color:#66736b}label{display:block;font-weight:600;margin:22px 0 8px}input,button{width:100%;border-radius:10px;padding:12px;font:inherit}input{border:1px solid #cbd2c6;background:white;color:#203b34}button{border:0;background:#204d40;color:white;font-weight:650;margin-top:16px;cursor:pointer}p[role=alert]{color:#a0392b}</style></head>
 <body><main><small>GUTENBERG READER</small><h1>Passwort eingeben</h1><p>Diese Hörbibliothek ist passwortgeschützt.</p>${message}
 <form method="post" action="/login"><label for="password">Passwort</label><input id="password" name="password" type="password" autocomplete="current-password" required maxlength="256" autofocus><button type="submit">Anmelden</button></form></main></body></html>`,{
 status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Security-Policy':"default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",'X-Content-Type-Options':'nosniff'}});
}
async function passwordGate(request,env,u){
 const password=env?.LESSTIMME_PASSWORD;
 if(typeof password!=='string'||!password)return new Response('Passwortschutz ist nicht konfiguriert.',{status:503,headers:{'Cache-Control':'no-store'}});
 if(u.pathname==='/login'){
  if(request.method==='GET')return await authenticated(request,password)?redirectTo('/'):loginPage();
  if(request.method!=='POST')return new Response(null,{status:405});
  if(request.headers.get('Origin')!==u.origin)return new Response('Ungültiger Ursprung.',{status:403});
  const ip=request.headers.get('CF-Connecting-IP')||'unknown',now=Date.now();
  let attempt=attempts.get(ip);
  if(attempt&&now-attempt.since>300000){attempts.delete(ip);attempt=null;}
  if(attempt&&attempt.count>=5)return loginPage('Zu viele Versuche. Bitte in fünf Minuten erneut versuchen.',429);
  let input='';
  try{const length=Number(request.headers.get('Content-Length')||0);if(length>2048)return loginPage('Ungültige Anfrage.',400);
   const form=await request.formData();input=String(form.get('password')||'');if(input.length>256)input='';
  }catch{return loginPage('Ungültige Anfrage.',400);}
  if(!await passwordMatches(input,password)){
   if(attempts.size>=5000)attempts.delete(attempts.keys().next().value);
   attempts.set(ip,{since:attempt?.since||now,count:(attempt?.count||0)+1});
   return loginPage('Das Passwort ist falsch.',401);
  }
  attempts.delete(ip);return redirectTo('/',await sessionCookie(password));
 }
 if(u.pathname==='/logout'&&request.method==='POST'){
  if(request.headers.get('Origin')!==u.origin)return new Response('Ungültiger Ursprung.',{status:403});
  return redirectTo('/login',SESSION_COOKIE+'=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Strict');
 }
 if(!await authenticated(request,password)){
  if(u.pathname.startsWith('/api/'))return json({error:'Bitte erneut anmelden.'},401);
  return redirectTo('/login');
 }
 return null;
}
export default {
 async fetch(request,env){
  const u=new URL(request.url);
  try{
   if(u.pathname==='/favicon.svg'&&request.method==='GET'&&ASSETS['/favicon.svg']){
    return new Response(ASSETS['/favicon.svg'].content,{headers:{'Content-Type':'image/svg+xml','Cache-Control':'public, max-age=86400','X-Content-Type-Options':'nosniff'}});
   }
   const gate=await passwordGate(request,env,u);if(gate)return gate;
   if(u.pathname==='/api/search'&&request.method==='GET')return json(await search((u.searchParams.get('q')||'').trim()));
   if(u.pathname==='/api/author'&&request.method==='GET'){
    const path=u.searchParams.get('path')||'',author=u.searchParams.get('author')||'';
    if(!authorPath(path))return json({error:'Ungültiger Autorenpfad.'},400);
    const raw=await upstream(ORIGIN+path.slice(0,-1));
    return json({books:entries(raw,author).filter(b=>b.kind!=='author'&&b.path.startsWith(path+'books/'))});
   }
   if(u.pathname==='/api/catalog'&&request.method==='GET')return json({books:CATALOG,status:'cached',pages:9});
   if(u.pathname==='/api/detail'&&request.method==='GET')return json(await detail(u.searchParams.get('path')||'',Number(u.searchParams.get('chapter')||1)));
   if((u.pathname==='/api/check-key'&&request.method==='GET')||(u.pathname==='/api/voices'&&request.method==='GET')||(u.pathname==='/api/speech'&&request.method==='POST')){
    const key=env?.ELEVENLABS_API_KEY;
    if(typeof key!=='string'||!key.trim())return json({error:'ElevenLabs ist serverseitig noch nicht konfiguriert.'},503);
    if(u.pathname==='/api/speech'&&(request.headers.get('Origin')!==u.origin||!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json')))
     return json({error:'Ungültiger Anfrageursprung oder Inhaltstyp.'},403);
    let endpoint=u.pathname==='/api/check-key'?'models':'voices',body;
    if(u.pathname==='/api/speech'){
     const d=await request.json();
     if(!/^[a-zA-Z0-9]{10,40}$/.test(d.voice)||typeof d.text!=='string'||!d.text.length||d.text.length>3000)return json({error:'Ungültiger Text oder Stimme.'},400);
     endpoint='text-to-speech/'+d.voice;body=JSON.stringify({text:d.text,model_id:'eleven_multilingual_v2'});
    }
    const r=await fetch('https://api.elevenlabs.io/v1/'+endpoint,{method:body?'POST':'GET',headers:{'xi-api-key':key,'Content-Type':'application/json'},body});
    if(!r.ok)return await elevenError(r);
    if(u.pathname==='/api/check-key')return json({ok:true});
    return new Response(r.body,{headers:{'Content-Type':body?'audio/mpeg':'application/json','Cache-Control':'no-store'}});
   }
   if(u.pathname.startsWith('/api/'))return json({error:'Nicht gefunden.'},404);
   const asset=ASSETS[u.pathname];
   if(!asset)return new Response('Nicht gefunden',{status:404});
   return new Response(asset.content,{headers:{'Content-Type':asset.type,'X-Content-Type-Options':'nosniff','Cache-Control':'private, no-store'}});
  }catch(e){return json({error:e.message||'Externer Dienst nicht erreichbar.'},502);}
 }
};
