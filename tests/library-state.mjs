import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const app=readFileSync('public/app.js','utf8');
const code=app.slice(app.indexOf("let databasePromise;"),app.indexOf("const filters="));
const stores=new Map(),legacy=new Map([['ls-saved','["/authors/a/books/b/"]'],['ls-saved-books','[{"title":"B","author":"A","path":"/authors/a/books/b/"}]'],['ls-positions','{"/authors/a/books/b/":{"chapter":2,"index":3}}']]);
const localStorage={getItem:k=>legacy.get(k)??null,setItem:(k,v)=>legacy.set(k,v),removeItem:k=>legacy.delete(k)};
const db={createObjectStore(){},transaction(){
 const tx={objectStore(){return {
  get(k){const req={};queueMicrotask(()=>{req.result=stores.get(k);tx.oncomplete?.();});return req;},
  put(v,k){const req={};queueMicrotask(()=>{stores.set(k,structuredClone(v));req.result=k;tx.oncomplete?.();});return req;},
  delete(k){const req={};queueMicrotask(()=>{stores.delete(k);tx.oncomplete?.();});return req;}
 };}};return tx;
}};
const indexedDB={open(){const req={};queueMicrotask(()=>{req.result=db;req.onsuccess();});return req;}};
const context=vm.createContext({window:{indexedDB},indexedDB,localStorage,sessionStorage:{getItem:()=>null,removeItem(){}},structuredClone,Promise,
 books:[],selected:null,chunks:['a','b','c','d'],chapter:2,chunkIndex:3,readStore:(k,d)=>JSON.parse(localStorage.getItem(k))??d,
 document:{querySelector:()=>({hidden:true})},updatePlayer(){},render(){},toast(){},stopAudio(){}});
vm.runInContext(code,context);
await vm.runInContext('libraryReady',context);
assert.equal(stores.get('library-state').savedBooks[0].title,'B');
assert.equal(stores.get('library-state').lastBook.title,'B');
assert.equal(legacy.has('ls-saved'),false);
await vm.runInContext("addToLibrary({title:'C',author:'A',path:'/authors/a/books/c/'}); persistLibrary()",context);
assert.equal(stores.get('library-state').savedBooks.length,2);
console.log('IndexedDB-Migration und Hörliste bestanden');
