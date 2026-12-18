import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';
import assert from 'node:assert/strict';
const data=new Map();
const db={transaction(){
 const tx={objectStore(){return {
  get(k){const r={};queueMicrotask(()=>{r.result=data.get(k);r.onsuccess?.();tx.oncomplete?.();});return r;},
  put(v,k){queueMicrotask(()=>{data.set(k,v);tx.oncomplete?.();});},
  clear(){queueMicrotask(()=>{data.clear();tx.oncomplete?.();});}
 };}};return tx;
}};
const indexedDB={open(){const r={};queueMicrotask(()=>{r.result=db;r.onsuccess();});return r;}};
const ctx=vm.createContext({window:{indexedDB},indexedDB,crypto:webcrypto,TextEncoder,Uint8Array,Blob,Map,Promise});
vm.runInContext(readFileSync('public/audio-cache.js','utf8'),ctx);
let calls=0;
ctx.generate=async()=>{calls++;return new Blob(['audio']);};
await vm.runInContext("Promise.all([getOrCreateAudio('voice1','Text',generate),getOrCreateAudio('voice1','Text',generate)])",ctx);
assert.equal(calls,1);
await vm.runInContext("getOrCreateAudio('voice1','Text',generate)",ctx);assert.equal(calls,1);
await vm.runInContext("getOrCreateAudio('voice2','Text',generate)",ctx);assert.equal(calls,2);
await vm.runInContext('clearAudioCache()',ctx);assert.equal(data.size,0);
await vm.runInContext("getOrCreateAudio('voice1','Text',generate)",ctx);assert.equal(calls,3);
console.log('Audiocache bestanden');
