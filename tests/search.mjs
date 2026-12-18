import {testEnv,loginCookie} from './auth-helper.mjs';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const src='const CATALOG=[]; const ASSETS={};\n'+readFileSync('worker/index.js','utf8');
const worker=(await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))).default;
function entry(path,title,author=''){
 return '<li class="book-app__index-item"><a class="book-app__index-link" href="https://projekt-gutenberg.org'+path+'"><span class="book-app__index-title">'+title+'</span></a>'+(author?'<span class="book-app__index-meta book-app__index-meta--author">'+author+'</span>':'')+'</li>';
}
const author=entry('/authors/thomas-mann','Mann, Thomas');
const book=entry('/authors/thomas-mann/books/doktor-faustus','Doktor Faustus','Thomas Mann');
globalThis.fetch=async url=>{
 const u=new URL(url);
 const content=u.pathname==='/suche/'?'<div class="book-app__results-group book-app__results-group--authors">'+author+'</ul><div class="book-app__results-group book-app__results-group--books">'+book+'</ul>':book;
 return {ok:true,url:u.href,text:async()=>content};
};
const cookie=await loginCookie(worker);
async function call(path){return (await worker.fetch(new Request('https://example.com'+path,{headers:{Cookie:cookie}}),testEnv)).json();}
const a=await call('/api/search?q=Thomas%20Mann');
assert(a.authors.some(x=>x.path==='/authors/thomas-mann/'));
const b=await call('/api/author?path=%2Fauthors%2Fthomas-mann%2F&author=Thomas%20Mann');
assert(b.books.some(x=>x.title==='Doktor Faustus'&&x.author==='Thomas Mann'));
assert(a.books.some(x=>x.title==='Doktor Faustus'));
console.log('Suchtests bestanden');
