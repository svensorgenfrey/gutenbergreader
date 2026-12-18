export const testEnv={LESSTIMME_PASSWORD:'test-only-password'};
export async function loginCookie(worker){
 const r=await worker.fetch(new Request('https://example.com/login',{method:'POST',headers:{Origin:'https://example.com'},body:new URLSearchParams({password:testEnv.LESSTIMME_PASSWORD})}),testEnv);
 if(r.status!==303)throw Error('Test login failed');
 return r.headers.get('Set-Cookie').split(';')[0];
}
