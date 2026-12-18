const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons = {
 headphones:'<path d="M3 14v-3a9 9 0 0 1 18 0v3M3 14a2 2 0 0 1 2-2h2v8H5a2 2 0 0 1-2-2zm18 0a2 2 0 0 0-2-2h-2v8h2a2 2 0 0 0 2-2z"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
 bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',
 play:'<path d="m8 5 12 7-12 7z"/>',
 pause:'<path d="M7 5h4v14H7zm7 0h4v14h-4z"/>'
};
function icon(name,fill=false){return `<svg viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="${fill?'none':'currentColor'}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;}
const palettes = [
 ['#334d50','#78918a','#c8bc92','#203c40','#e1cf9d'],
 ['#785943','#b38b62','#dfc594','#513e35','#f3d9a1'],
 ['#566a58','#93a185','#d3c59a','#354d40','#e6d6a5'],
 ['#3b5963','#78939a','#c1c6a9','#253f4c','#e5d7a4'],
 ['#655869','#a18b91','#d6b7a0','#443c50','#efcfad'],
 ['#6b6346','#a69b6b','#d5c491','#464c36','#f0dc9f']
];
function hash(s){let h=0;for(let c of s)h=(h*31+c.charCodeAt(0))>>>0;return h;}
function cover(b,index){
 const k=Number.isInteger(b.art)?b.art:hash(b.path)%6;
 const [sky,mid,light,dark,shine]=palettes[k];
 let seed=hash(b.path), rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 let hatch='', hills='', foreground='', stars='', trees='', building='';
 for(let i=0;i<55;i++){let x=rand()*300,y=rand()*110;stars+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(.35+rand()*.65).toFixed(1)}"/>`;}
 for(let i=0;i<17;i++){let y=103+i*3.2;hatch+=`<path d="M-10 ${y} Q55 ${y-18} 125 ${y+3} T310 ${y-4}"/>`;}
 for(let i=0;i<13;i++){let y=134+i*3.5;foreground+=`<path d="M-10 ${y} Q65 ${y+17} 148 ${y-1} T310 ${y+4}"/>`;}
 for(let i=0;i<3;i++){let y=80+i*16;hills+=`<path d="M-5 ${y+14} Q35 ${y-18} 75 ${y+3} T155 ${y+1} Q206 ${y-22} 245 ${y+1} T310 ${y-3} V180 H-5Z" fill="${[mid,light,mid][i]}" opacity=".9"/>`;}
 if(k===0||k===4){
  building=`<g fill="${dark}" stroke="${shine}" stroke-width=".7"><path d="M184 111v-35l15-12 13 12v35zm23 0V64l8-13 8 13v47zm13 0V82l17-13 20 13v29z"/><path d="M211 63h8m-20 18v12m-6-12v12m31-2v10m9-10v10m12-10v10" fill="none"/></g>`;
 }else if(k===1||k===5){
  building=`<g fill="${dark}" stroke="${shine}" stroke-width=".8"><path d="M178 113V87l23-14 25 14v26zm43 0V94l17-12 21 12v19z"/><path d="M184 91h34m-29 3v11m10-11v11m10-11v11m23-4v8m10-8v8" fill="none"/></g>`;
 }else if(k===3){
  building=`<g fill="${dark}" stroke="${shine}" stroke-width=".8"><path d="M206 116l5-44h12l6 44zm2-44h19l-9-10z"/><path d="M211 79h13m-11 13h12m-10 10h11" fill="none"/></g>`;
 }else{
  building=`<g fill="${dark}" stroke="${shine}" stroke-width=".8"><path d="M184 113V82l22-14 24 14v31zm41 0V91l15-10 20 10v22z"/><path d="M194 88v13m12-17v17m12-13v13m18-6v10m12-10v10" fill="none"/></g>`;
 }
 for(let i=0;i<16;i++){
   let x=5+i*8+rand()*4,y=124+rand()*9,h=10+rand()*25;
   trees+=`<path d="M${x} ${y}v-${h}m0 0 -${h*.24} ${h*.55}h${h*.48}z" fill="${dark}" stroke="${dark}" stroke-width="1"/>`;
 }
 let motif='';
 if(b.path.includes('die-verwandlung')){
  motif=`<g transform="translate(79 111) rotate(-17)" stroke="${shine}" stroke-width="1.1" fill="${dark}" opacity=".95">
   <path d="M-13-10l-18-12-13 5m29 15-23-4-10 9m35 5-18 12-10-2m51-32 18-12 13 5M15-2l23-4 10 9M12 8l18 12 10-2" fill="none" stroke-width="2"/>
   <ellipse cy="-2" rx="17" ry="25"/><ellipse cy="-25" rx="10" ry="8"/>
   <path d="M0-19v40m-11-34q11 7 22 0m-24 8q13 7 26 0m-26 8q13 7 26 0m-23 8q10 6 20 0M-5-30l-9-10m19 10 9-10" fill="none"/>
  </g>`;
 }else if(b.path.includes('sandmann')){
  motif=`<g fill="none" stroke="${shine}" opacity=".85"><path d="M34 63q28-28 57 0-28 26-57 0Z" stroke-width="1.5"/><circle cx="63" cy="63" r="10"/><circle cx="63" cy="63" r="4" fill="${dark}"/></g>`;
 }
 return `<svg viewBox="0 0 300 170" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
 <rect width="300" height="170" fill="${sky}"/><circle cx="${k%2?108:214}" cy="48" r="${k===3?24:28}" fill="${shine}" opacity=".87"/>
 <g fill="${shine}" opacity=".58">${stars}</g>${hills}${building}
 <path d="M0 125Q59 103 127 120T300 112V170H0Z" fill="${dark}"/>${trees}
 <g fill="none" stroke="${shine}" stroke-width=".65" opacity=".4">${hatch}</g>
 <g fill="none" stroke="${light}" stroke-width=".7" opacity=".5">${foreground}</g>
 ${motif}
 <rect x="4" y="4" width="292" height="162" rx="2" fill="none" stroke="${shine}" stroke-width=".8" opacity=".55"/>
 </svg>`;
}
let books = [
 {title:'Die Verwandlung',author:'Franz Kafka',path:'/authors/franz-kafka/books/die-verwandlung/',genre:'Erzählungen',art:0},
 {title:'Der Sandmann',author:'E.T.A. Hoffmann',path:'/authors/eta-hoffmann/books/eta-hoffmann-der-sandmann/',genre:'Erzählungen',art:1},
 {title:'Effi Briest',author:'Theodor Fontane',path:'/authors/theodor-fontane/books/effi-briest/',genre:'Romane',art:2},
 {title:'Der Schimmelreiter',author:'Theodor Storm',path:'/authors/theodor-storm/books/theodor-storm-der-schimmelreiter/',genre:'Erzählungen',art:3},
 {title:'Der Tragödie zweiter Teil',author:'Johann Wolfgang von Goethe',path:'/authors/johann-wolfgang-von-goethe/books/der-tragoedie-zweiter-teil/',genre:'Drama',art:4},
 {title:'Abdias',author:'Adalbert Stifter',path:'/authors/adalbert-stifter/books/abdias/',genre:'Erzählungen',art:5}
];
const readStore=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const writeStore=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
let saved=[], savedBooks=[], positions={}, lastBook=null;
let searchResults=null, searchState='idle', searchTimer, searchAbort;
let mode='library', filter='Alle Werke', query='', limit=12, selected=books[0], detailData=null, chunkIndex=0, chunks=[], chapter=1;
let audio=new Audio(), playing=false, loading=false, generation=0, catalogStatus='loading';
let voice=localStorage.getItem('ls-voice')||'JBFqnCBsd6RMkjVDRZzb';
let databasePromise;
function openKeyDatabase(){
 if(!databasePromise)databasePromise=new Promise((resolve,reject)=>{
  if(!('indexedDB' in window)){reject(Error('IndexedDB ist in diesem Browser nicht verfügbar.'));return;}
  const request=indexedDB.open('lesestimme',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('settings');
  request.onsuccess=()=>{const db=request.result;db.onversionchange=()=>{db.close();databasePromise=null;};resolve(db);};
  request.onerror=()=>reject(request.error||Error('IndexedDB konnte nicht geöffnet werden.'));
  request.onblocked=()=>reject(Error('IndexedDB ist durch einen anderen Tab blockiert.'));
 });
 return databasePromise;
}
async function settingsTransaction(action,name,value){
 const db=await openKeyDatabase();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('settings',action==='get'?'readonly':'readwrite');
  const store=tx.objectStore('settings');
  const req=action==='get'?store.get(name):action==='delete'?store.delete(name):store.put(value,name);
  tx.oncomplete=()=>resolve(req.result);
  tx.onerror=()=>reject(tx.error||Error('IndexedDB konnte nicht gespeichert werden.'));
  tx.onabort=()=>reject(tx.error||Error('IndexedDB-Vorgang abgebrochen.'));
 });
}
let stateQueue=Promise.resolve(), stateStorageError=false;
function persistLibrary(){
 const snapshot=structuredClone({savedBooks,positions,lastBook});
 stateQueue=stateQueue.catch(()=>{}).then(()=>settingsTransaction('put','library-state',snapshot)).then(()=>{stateStorageError=false;}).catch(()=>{
  if(!stateStorageError){stateStorageError=true;toast('Hörliste oder Fortschritt konnte nicht in IndexedDB gespeichert werden.');}
 });
 return stateQueue;
}
const libraryReady=(async()=>{
 try{
  const state=await settingsTransaction('get','library-state');
  if(state){savedBooks=state.savedBooks||[];positions=state.positions||{};lastBook=state.lastBook||null;}
  else{
   const paths=readStore('ls-saved',[]),oldBooks=readStore('ls-saved-books',[]);
   savedBooks=paths.map(path=>oldBooks.find(b=>b.path===path)||books.find(b=>b.path===path)).filter(Boolean);
   positions=readStore('ls-positions',{});
   if(savedBooks.length||Object.keys(positions).length){
    const recent=Object.keys(positions).at(-1);
    lastBook=savedBooks.find(b=>b.path===recent)||books.find(b=>b.path===recent)||null;
    await persistLibrary();
    if(!stateStorageError)for(const k of ['ls-saved','ls-saved-books','ls-positions'])localStorage.removeItem(k);
   }
  }
  saved=savedBooks.map(b=>b.path);
  if(lastBook){selected=lastBook;document.querySelector('.player').hidden=false;updatePlayer();}
  render();
 }catch(e){stateStorageError=true;toast('IndexedDB für Hörliste und Fortschritt ist nicht verfügbar.');}
})();
function addToLibrary(b){
 if(!saved.includes(b.path)){saved.push(b.path);savedBooks.push(b);}
}
function recordPosition(seconds=0){
 positions[selected.path]={chapter,index:chunkIndex,seconds:Math.max(0,Number(seconds)||0),sectionCount:chunks.length};
 persistLibrary();
}
const filters=['Alle Werke','Romane','Erzählungen','Lyrik','Drama'];
const norm=s=>s.toLocaleLowerCase('de').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss');
function genreOf(b){
 if(b.genre && b.genre!=='Literatur')return b.genre;
 const s=norm(b.title);
 if(/gedicht|lieder|lyrik|sonett|ballad|poesie|spri.che/.test(s))return 'Lyrik';
 if(/drama|tragodie|lustspiel|schauspiel|komodie|faust|brucke.*akt/.test(s))return 'Drama';
 if(/erzahlung|novell|marchen|sagen|fabel|geschichten/.test(s))return 'Erzählungen';
 return 'Literatur';
}
function renderFilters(){
 $('filters').innerHTML=filters.map(f=>`<button class="chip ${f===filter?'active':''}" aria-pressed="${f===filter}" data-filter="${esc(f)}">${esc(f)}</button>`).join('');
}
function render(){
 renderFilters();
 let list=mode==='saved'?books.filter(b=>saved.includes(b.path)):(query.trim().length>=2&&searchResults!==null?searchResults:books);
 if(mode==='saved')list=[...savedBooks];
 const q=norm(query.trim());
 list=list.filter(b=>(filter==='Alle Werke'||genreOf(b)===filter)&&(!q||(mode==='library'&&searchResults!==null)||norm(b.title+' '+b.author).includes(q)));
 $('section-title').textContent=mode==='saved'?'Meine Hörliste':'Die Bibliothek';
 document.querySelector('.section-label').innerHTML=`<span class="label-line"></span> ${mode==='saved'?'GESPEICHERT':'ENTDECKEN'}`;
 $('nav-library').classList.toggle('active',mode==='library');$('nav-saved').classList.toggle('active',mode==='saved');
 $('count').textContent=searchState==='loading'&&mode==='library'?'Suche läuft …':`${list.length.toLocaleString('de-DE')} ${list.length===1?'Werk':'Werke'}`;
 $('grid').innerHTML=list.slice(0,limit).map(b=>`<article class="book-card">
 <div class="cover-art">${cover(b)}<span class="cover-tag">${esc(genreOf(b))}</span>
 <button class="save-btn ${saved.includes(b.path)?'saved':''}" data-save="${esc(b.path)}" aria-label="${saved.includes(b.path)?'Aus Hörliste entfernen':'Zur Hörliste hinzufügen'}" title="Hörliste">${icon('bookmark')}</button></div>
 <div class="card-body"><h3>${esc(b.title)}</h3><p class="author">${esc(b.author)}</p>
 <div class="card-actions"><button class="listen-btn" data-listen="${esc(b.path)}">${icon('headphones')} Anhören</button>
 <button class="download-btn" data-download="${esc(b.path)}" title="EPUB herunterladen" aria-label="${esc(b.title)} als EPUB herunterladen">${icon('download')}</button></div></div></article>`).join('') || `<div class="empty">${mode==='saved'&&!q?'Deine Hörliste ist noch leer. Speichere ein Werk mit dem Lesezeichen.':'Keine passenden Werke gefunden. Versuche einen anderen Suchbegriff oder Filter.'}</div>`;
 $('more').hidden=list.length<=limit;
 const notice=$('catalog-notice');
 if(mode==='library'&&query.trim().length>=2&&searchState==='error'){
  notice.hidden=false;notice.textContent=searchResults?'Ein Teil der Autoren konnte nicht geladen werden. Bitte erneut suchen.':'Die globale Suche ist momentan nicht erreichbar. Es werden lokale Treffer angezeigt.';
 }else if(catalogStatus==='unavailable'||catalogStatus==='partial'){
  notice.hidden=mode==='saved';notice.textContent=catalogStatus==='unavailable'?'Der Online-Katalog ist gerade nicht erreichbar. Die Auswahl zeigt hinterlegte Werke.':'Der Online-Katalog konnte nur teilweise geladen werden.';
 }else{notice.hidden=true;}
}
function updatePlayer(){
 $('now-title').textContent=selected.title;$('now-author').textContent=selected.author;$('mini-cover').innerHTML=cover(selected);
 const stored=positions[selected.path];
 const p=chunks.length?Math.min(100,Math.round((chunkIndex+(audio.duration?audio.currentTime/audio.duration:0))/chunks.length*100)):stored?.sectionCount?Math.min(100,Math.round(stored.index/stored.sectionCount*100)):0;
 $('progress').value=p;$('progress-value').textContent=p+' %';
 $('progress-label').textContent=loading?'Audio wird geladen …':playing?`Kapitel ${chapter} · Abschnitt ${chunkIndex+1}`:stored?`Fortsetzen · Kapitel ${stored.chapter}, Abschnitt ${stored.index+1}`:'Bereit zum Vorlesen';
 $('play').innerHTML=icon(playing?'pause':'play',true);$('play').setAttribute('aria-label',playing?'Pause':'Vorlesen');
}
async function api(url,opts={}){
 const r=await fetch(url,opts);
 if(!r.ok){let msg='Anfrage fehlgeschlagen.';try{msg=(await r.json()).error||msg}catch{}throw Error(msg)}
 return r;
}
let toastTimer;
function toast(msg){$('toast').textContent=msg;$('toast').style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').style.display='none',4500);}
async function loadCatalog(){
 try{
  const data=await (await api('/api/catalog')).json();
  const seedMap=new Map(books.filter(b=>b.art!==undefined).map(b=>[b.path,b]));
  const remote=data.books.map(b=>({...b,...(seedMap.get(b.path)||{})}));
  books=[...seedMap.values(),...remote.filter(b=>!seedMap.has(b.path))];
  catalogStatus=data.status;render();
  if(data.status==='loading'||data.status==='idle')setTimeout(loadCatalog,2500);
 }catch{catalogStatus='unavailable';render();}
}
function findBook(path){return books.find(b=>b.path===path)||searchResults?.find(b=>b.path===path)||savedBooks.find(b=>b.path===path)||(lastBook?.path===path?lastBook:null)}
async function toggleSave(path){
 await libraryReady;
 const b=findBook(path);if(!b)return;
 if(saved.includes(path)){saved=saved.filter(p=>p!==path);savedBooks=savedBooks.filter(x=>x.path!==path);}
 else addToLibrary(b);
 persistLibrary();render();
 toast(saved.includes(path)?'Zur Hörliste hinzugefügt.':'Aus der Hörliste entfernt.');
}
function stopAudio(){generation++;audio.pause();audio.removeAttribute('src');audio.load();playing=false;loading=false;}
function splitText(paragraphs){
 const out=[];let current='';
 for(let p of paragraphs){
  p=p.trim();if(!p)continue;
  const sentences=p.match(/[^.!?]+[.!?]+[”»“"’']*\s*|[^.!?]+$/g)||[p];
  for(let sentence of sentences){
   sentence=sentence.trim();
   while(sentence.length>2200){let cut=sentence.lastIndexOf(' ',2200);if(cut<1000)cut=2200;
    if(current){out.push(current);current='';}out.push(sentence.slice(0,cut));sentence=sentence.slice(cut).trim();}
   if(current.length+sentence.length>2200){out.push(current);current='';}
   current+=(current?' ':'')+sentence;
  }
 }
 if(current)out.push(current);return out;
}
async function loadChapter(n){
 const d=await (await api('/api/detail?'+new URLSearchParams({path:selected.path,chapter:n}))).json();
 detailData=d;chapter=n;chunks=splitText(d.paragraphs);return d;
}
async function selectBook(path){
 await libraryReady;
 const b=findBook(path);if(!b)return;
 document.querySelector('.player').hidden=false;
 if(selected.path!==path){stopAudio();selected=b;chunks=[];detailData=null;chunkIndex=0;chapter=1;updatePlayer();}
 if(playing){stopAudio();updatePlayer();return;}
 await startPlayback();
}
async function startPlayback(){
 await libraryReady;
 if(playing||loading)return;
 if(audio.getAttribute('src') && audio.paused && !audio.ended){
  try{await audio.play();playing=true;updatePlayer();return;}catch(e){toast(e.message);return;}
 }
 const token=++generation;loading=true;updatePlayer();
 const resume=positions[selected.path];
 try{
  if(!chunks.length){
   const pos=positions[selected.path]||{chapter:1,index:0};
   await loadChapter(pos.chapter);
   if(chunks.join(' ').length<150){
    const next=detailData.chapters.find(c=>c.number>chapter);
    if(next)await loadChapter(next.number);
   }
   chunkIndex=chapter===pos.chapter?Math.min(pos.index||0,Math.max(0,chunks.length-1)):0;
  }
  if(token!==generation)return;
  if(!chunks.length)throw Error('Kein lesbarer Text gefunden.');
  const text=chunks[chunkIndex],selectedVoice=voice;
  const blob=await getOrCreateAudio(selectedVoice,text,async()=>{
   if(token!==generation)throw Error('Wiedergabe abgebrochen.');
   const response=await api('/api/speech',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({voice:selectedVoice,text})});
   return response.blob();
  });
  if(token!==generation)return;
  if(audio.src.startsWith('blob:'))URL.revokeObjectURL(audio.src);
  audio.src=URL.createObjectURL(blob);
  const seconds=resume?.chapter===chapter&&resume?.index===chunkIndex?resume.seconds||0:0;
  if(seconds>0)audio.currentTime=seconds;
  await audio.play();playing=true;loading=false;
  lastBook={...selected};addToLibrary(lastBook);recordPosition(audio.currentTime);render();updatePlayer();
 }catch(e){if(token!==generation)return;playing=false;loading=false;updatePlayer();toast(e.message);}
}
let lastPositionWrite=0;
audio.ontimeupdate=()=>{
 updatePlayer();
 if(playing&&Date.now()-lastPositionWrite>1000){lastPositionWrite=Date.now();recordPosition(audio.currentTime);}
};
audio.onpause=()=>{if(playing&&audio.getAttribute('src'))recordPosition(audio.currentTime);};
window.addEventListener('pagehide',()=>{if(playing&&audio.getAttribute('src'))recordPosition(audio.currentTime);});
audio.onended=async()=>{
 playing=false;
 if(chunkIndex+1<chunks.length){chunkIndex++;await startPlayback();return;}
 const next=detailData?.chapters?.find(c=>c.number>chapter);
 if(next){loading=true;updatePlayer();try{await loadChapter(next.number);chunkIndex=0;loading=false;await startPlayback();}catch(e){loading=false;updatePlayer();toast(e.message);}}
 else{chunkIndex=0;updatePlayer();toast('Ende des Buches erreicht.');}
};
audio.onerror=()=>{if(audio.getAttribute('src')){playing=false;loading=false;updatePlayer();toast('Audio konnte nicht abgespielt werden.');}};
async function step(delta){
 const wasPlaying=playing;stopAudio();
 if(!chunks.length){toast('Bitte zuerst ein Buch zum Vorlesen öffnen.');updatePlayer();return;}
 if(delta<0&&chunkIndex===0&&chapter>1||delta>0&&chunkIndex===chunks.length-1){
  const nums=(detailData?.chapters||[]).map(c=>c.number);let target=delta>0?nums.find(n=>n>chapter):nums.filter(n=>n<chapter).pop();
  if(target){try{await loadChapter(target);chunkIndex=delta>0?0:Math.max(0,chunks.length-1);}catch(e){toast(e.message);}}
 }else chunkIndex=Math.max(0,Math.min(chunks.length-1,chunkIndex+delta));
 recordPosition(0);updatePlayer();if(wasPlaying)await startPlayback();
}
function modal(title,body){
 $('modal-content').innerHTML=`<div class="modal-head"><h2>${esc(title)}</h2><button class="icon-button" id="close-modal" aria-label="Schließen">×</button></div><div class="modal-body">${body}</div>`;
 $('close-modal').onclick=()=>$('modal').close();if(!$('modal').open)$('modal').showModal();
}
async function settings(){
 modal('Vorlese-Einstellungen',`<p>ElevenLabs ist serverseitig konfiguriert. Die Sprachausgabe kann Kosten verursachen.</p>
 <label class="field">Stimmen-ID<input id="voice-id" value="${esc(voice)}" autocomplete="off"></label>
 <div class="settings-tools"><button class="secondary" id="check-key">Verbindung testen</button><button class="secondary" id="voices">Verfügbare Stimmen laden</button></div><div id="key-check-result" role="status" aria-live="polite"></div><div id="voice-list"></div>
 <p>Vorhandene Audioabschnitte werden für dieselbe Stimme lokal wiederverwendet.</p>
 <div class="settings-tools"><button class="secondary" id="clear-audio-cache">Audiocache leeren</button></div><div id="audio-cache-status" role="status"></div>
 <div id="settings-error" class="error-text" role="alert"></div><div class="modal-actions"><button class="listen-btn" id="apply-settings">Speichern</button></div>`);
 const cacheStatus=$('audio-cache-status');
 async function showCacheSize(){
  try{
   const stats=await audioCacheTransaction('stats');
   cacheStatus.textContent=stats.count+' Abschnitte · '+(stats.bytes/1048576).toFixed(1)+' MB';
  }catch{cacheStatus.textContent='Lokaler Audiocache nicht verfügbar.';}
 }
 showCacheSize();
 $('clear-audio-cache').onclick=async()=>{
  if(!confirm('Alle lokal gespeicherten Audioabschnitte löschen? Beim erneuten Vorlesen können Kosten entstehen.'))return;
  try{await clearAudioCache();await showCacheSize();toast('Audiocache geleert.');}
  catch{cacheStatus.textContent='Audiocache konnte nicht geleert werden.';}
 };
 $('check-key').onclick=async()=>{
  const result=$('key-check-result'),button=$('check-key');
  button.disabled=true;result.textContent='Verbindung wird geprüft …';
  try{await api('/api/check-key');result.textContent='ElevenLabs hat den serverseitigen Schlüssel akzeptiert.';}
  catch(e){result.textContent=e.message;}finally{button.disabled=false;}
 };
 $('voices').onclick=async()=>{
  try{
   $('voices').disabled=true;
   const d=await (await api('/api/voices')).json();
   $('voice-list').innerHTML=`<label class="field">Stimme auswählen<select id="voice-select">${(d.voices||[]).map(v=>`<option value="${esc(v.voice_id)}" ${v.voice_id===voice?'selected':''}>${esc(v.name)}</option>`).join('')}</select></label>`;
   $('voice-select').onchange=()=>$('voice-id').value=$('voice-select').value;
   if(d.voices?.length)$('voice-id').value=$('voice-select').value;
  }catch(e){$('settings-error').textContent=e.message;}finally{$('voices').disabled=false;}
 };
 $('apply-settings').onclick=()=>{
  const v=$('voice-id').value.trim();
  if(!/^[a-zA-Z0-9]{10,40}$/.test(v)){$('settings-error').textContent='Bitte eine gültige Stimmen-ID eingeben.';return;}
  voice=v;localStorage.setItem('ls-voice',voice);$('modal').close();toast('Einstellungen gespeichert.');
 };
}
async function download(path){
 const b=findBook(path);if(!b)return;
 modal('EPUB herunterladen',`<p>„${esc(b.title)}“ wird aus den verfügbaren Kapiteln des Projekt Gutenberg zusammengestellt. Bei langen Büchern kann das etwas dauern.</p><div id="download-error" role="alert" class="error-text"></div><div class="modal-actions"><button class="listen-btn" id="confirm-download">${icon('download')} Herunterladen</button></div>`);
 $('confirm-download').onclick=async()=>{
  $('confirm-download').disabled=true;$('confirm-download').textContent='Wird zusammengestellt …';
  try{
   const first=await (await api('/api/detail?'+new URLSearchParams({path,chapter:1}))).json();
   const all=[first],numbers=first.chapters.map(c=>c.number).filter(n=>n>1);
   for(const n of numbers){
    $('confirm-download').textContent='Kapitel '+n+' wird geladen …';
    all.push(await (await api('/api/detail?'+new URLSearchParams({path,chapter:n}))).json());
   }
   const blob=makeEpub(b,all);
   const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=path.split('/').filter(Boolean).pop()+'.epub';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);$('modal').close();toast('EPUB heruntergeladen.');
  }catch(e){if($('download-error')){$('download-error').textContent=e.message;$('confirm-download').disabled=false;$('confirm-download').textContent='Erneut versuchen';}else toast(e.message);}
 };
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('button');if(!btn)return;
 if(btn.dataset.filter){filter=btn.dataset.filter;limit=12;render();}
 if(btn.dataset.save)toggleSave(btn.dataset.save);
 if(btn.dataset.listen)selectBook(btn.dataset.listen);
 if(btn.dataset.download)download(btn.dataset.download);
});
async function globalSearch(term,controller){
 try{
  searchState='loading';render();
  const data=await (await api('/api/search?'+new URLSearchParams({q:term}),{signal:controller.signal})).json();
  const found=[...data.books],authors=data.authors||[];let cursor=0;
  async function expand(){
   while(cursor<authors.length){
    const author=authors[cursor++];
    const d=await (await api('/api/author?'+new URLSearchParams({path:author.path,author:author.author}),{signal:controller.signal})).json();
    found.push(...d.books);
   }
  }
  const expanded=await Promise.allSettled(Array.from({length:Math.min(4,authors.length)},expand));
  if(controller.signal.aborted)return;
  searchResults=[...new Map(found.map(b=>[b.path,b])).values()].sort((a,b)=>a.title.localeCompare(b.title,'de'));
  searchState=expanded.some(x=>x.status==='rejected')?'error':'ready';render();
 }catch(e){if(!controller.signal.aborted){searchResults=null;searchState='error';render();}}
}
$('search').oninput=e=>{
 query=e.target.value;limit=12;clearTimeout(searchTimer);searchAbort?.abort();searchResults=null;searchState='idle';render();
 if(mode==='library'&&query.trim().length>=2){searchAbort=new AbortController();const term=query.trim(),controller=searchAbort;searchState='loading';searchTimer=setTimeout(()=>globalSearch(term,controller),350);}
};
function navigate(m){clearTimeout(searchTimer);searchAbort?.abort();searchResults=null;searchState='idle';mode=m;filter='Alle Werke';query='';limit=12;$('search').value='';render();document.querySelector('.library').scrollIntoView({behavior:'smooth',block:'start'});}
$('nav-library').onclick=()=>navigate('library');$('nav-saved').onclick=()=>navigate('saved');
$('more').onclick=()=>{limit+=12;render();};
$('settings').onclick=()=>settings();$('player-settings').onclick=()=>settings();
$('play').onclick=()=>{if(playing){recordPosition(audio.currentTime);audio.pause();playing=false;updatePlayer();}else if(!loading)startPlayback();};
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
$('progress').onchange=()=>{if(!chunks.length){$('progress').value=0;return;}const was=playing;stopAudio();chunkIndex=Math.min(chunks.length-1,Math.floor(Number($('progress').value)/100*chunks.length));recordPosition(0);updatePlayer();if(was)startPlayback();};
render();updatePlayer();loadCatalog();
