import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
const assets={};
for(const [url,file,type] of [['/favicon.svg','favicon.svg','image/svg+xml'],['/audio-cache.js','audio-cache.js','text/javascript; charset=utf-8'],['/epub.js','epub.js','text/javascript; charset=utf-8'],['/','index.html','text/html; charset=utf-8'],['/app.js','app.js','text/javascript; charset=utf-8'],['/style.css','style.css','text/css; charset=utf-8']]){
 assets[url]={content:readFileSync('public/'+file,'utf8'),type};
}
const catalog=JSON.parse(readFileSync('catalog.json','utf8'));
const source='const ASSETS='+JSON.stringify(assets)+';\nconst CATALOG='+JSON.stringify(catalog)+';\n'+readFileSync('worker/index.js','utf8');
mkdirSync('dist/server',{recursive:true});writeFileSync('dist/server/index.js',source);
