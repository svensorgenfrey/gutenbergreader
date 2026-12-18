// Audio stays in this browser's IndexedDB. Cache failures never block playback.
let audioDatabase;
let audioCacheGeneration=0;
const audioRequests=new Map();
function openAudioDatabase(){
 if(!audioDatabase)audioDatabase=new Promise((resolve,reject)=>{
  if(!('indexedDB' in window)){reject(Error('IndexedDB ist nicht verfügbar.'));return;}
  const request=indexedDB.open('lesestimme-audio',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('clips');
  request.onsuccess=()=>{const db=request.result;db.onversionchange=()=>{db.close();audioDatabase=null;};resolve(db);};
  request.onerror=()=>reject(request.error);
  request.onblocked=()=>reject(Error('Audiocache ist blockiert.'));
 }).catch(e=>{audioDatabase=null;throw e;});
 return audioDatabase;
}
async function audioCacheTransaction(action,key,value){
 const db=await openAudioDatabase();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('clips',action==='get'||action==='stats'?'readonly':'readwrite');
  const store=tx.objectStore('clips');let result;
  if(action==='get'){const r=store.get(key);r.onsuccess=()=>{result=r.result;};}
  else if(action==='put')store.put(value,key);
  else if(action==='clear')store.clear();
  else if(action==='stats'){
   result={count:0,bytes:0};
   const r=store.openCursor();r.onsuccess=()=>{const cursor=r.result;if(cursor){result.count++;result.bytes+=cursor.value?.size||0;cursor.continue();}};
  }
  tx.oncomplete=()=>resolve(result);
  tx.onerror=()=>reject(tx.error||Error('Audiocache konnte nicht geöffnet werden.'));
  tx.onabort=()=>reject(tx.error||Error('Audiocache-Vorgang abgebrochen.'));
 });
}
async function audioCacheKey(voice,text){
 const data=new TextEncoder().encode(JSON.stringify(['eleven_multilingual_v2','mp3','v1',voice,text]));
 const hash=await crypto.subtle.digest('SHA-256',data);
 return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
}
async function getOrCreateAudio(voice,text,generate){
 let key;
 try{key=await audioCacheKey(voice,text);}catch{return generate();}
 if(audioRequests.has(key))return audioRequests.get(key);
 const generation=audioCacheGeneration;
 const task=(async()=>{
  try{const hit=await audioCacheTransaction('get',key);if(hit instanceof Blob&&hit.size)return hit;}catch{}
  const blob=await generate();
  if(blob.size&&generation===audioCacheGeneration){
   try{await audioCacheTransaction('put',key,blob);}catch{/* Quota or unavailable storage. */}
  }
  return blob;
 })();
 audioRequests.set(key,task);
 try{return await task;}finally{if(audioRequests.get(key)===task)audioRequests.delete(key);}
}
async function clearAudioCache(){
 audioCacheGeneration++;audioRequests.clear();
 await audioCacheTransaction('clear');
}
