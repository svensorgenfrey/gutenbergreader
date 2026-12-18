import {testEnv,loginCookie} from './auth-helper.mjs';
import {readFileSync} from 'node:fs';
import {generateKeyPairSync,verify} from 'node:crypto';
import assert from 'node:assert/strict';
const src='const CATALOG=[]; const ASSETS={};\n'+readFileSync('worker/index.js','utf8');
const worker=(await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))).default;
const cookie=await loginCookie(worker);
const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048});
const account=JSON.stringify({type:'service_account',project_id:'test-project',client_email:'test@example.com',private_key:privateKey.export({type:'pkcs8',format:'pem'})});
const env={...testEnv,GOOGLE_SERVICE_ACCOUNT_JSON:account};
let tokenCalls=0,ttsCalls=0;
globalThis.fetch=async (url,options)=>{
 if(url==='https://oauth2.googleapis.com/token'){
  tokenCalls++;
  const [h,p,s]=options.body.get('assertion').split('.');
  assert(verify('RSA-SHA256',Buffer.from(h+'.'+p),publicKey,Buffer.from(s,'base64url')));
  assert.equal(JSON.parse(Buffer.from(p,'base64url')).iss,'test@example.com');
  return Response.json({access_token:'test-token',expires_in:3600});
 }
 assert.equal(url,'https://texttospeech.googleapis.com/v1/text:synthesize');
 assert.equal(options.headers.Authorization,'Bearer test-token');
 assert.equal(options.headers['X-Goog-User-Project'],'test-project');
 const body=JSON.parse(options.body);assert.equal(body.voice.name,'de-DE-Chirp3-HD-Enceladus');
 assert.equal(body.voice.languageCode,'de-DE');assert.equal(body.input.text,'Guten Morgen.');
 ttsCalls++;return Response.json({audioContent:Buffer.from('audio').toString('base64')});
};
const req=()=>new Request('https://example.com/api/speech',{method:'POST',headers:{Cookie:cookie,Origin:'https://example.com','Content-Type':'application/json'},body:JSON.stringify({text:'Guten Morgen.'})});
assert.equal((await worker.fetch(req(),testEnv)).status,503);
let r=await worker.fetch(req(),env);assert.equal(r.status,200);assert.equal(await r.text(),'audio');
r=await worker.fetch(req(),env);assert.equal(r.status,200);assert.equal(tokenCalls,1);assert.equal(ttsCalls,2);
assert.equal((await worker.fetch(new Request('https://example.com/api/speech',{method:'POST',headers:{Cookie:cookie},body:'{}'}),env)).status,403);
console.log('Google-Chirp-Authentifizierung und Synthese bestanden');
