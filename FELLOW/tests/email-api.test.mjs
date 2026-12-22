import assert from 'node:assert/strict';
import send from '../api/send-code.js';
import verify from '../api/verify-code.js';
process.env.RESEND_API_KEY='test-only'; process.env.MAIL_FROM='FELLOW <test@example.test>'; process.env.CODE_SECRET='test-only-secret-32-or-more-characters';
const oldFetch=globalThis.fetch;
let mailed;
globalThis.fetch=async (url,request)=>{assert.equal(url,'https://api.resend.com/emails');mailed=JSON.parse(request.body);return {ok:true,status:200};};
const invoke=async(fn,body)=>{const result={};const res={setHeader(){},status(n){result.status=n;return this;},json(x){result.body=x;return result;}};await fn({method:'POST',body,headers:{'x-forwarded-for':'127.0.0.1'}},res);return result;};
try{
 assert.equal((await invoke(send,{email:'demo@example.com',purpose:'signup'})).status,400);
 const request={email:'demo.student@bic.edu.pk',purpose:'login'};
 const sent=await invoke(send,request);assert.equal(sent.status,200);
 assert.equal(mailed.to[0],request.email);const code=mailed.text.match(/code is (\d{6})/)[1];
 assert(!JSON.stringify(sent.body).includes('"code"'));
 const payload={...request,...sent.body,code};
 assert.equal((await invoke(verify,{...payload,email:'other@bic.edu.pk'})).status,400);
 assert.equal((await invoke(verify,{...payload,purpose:'signup'})).status,400);
 assert.equal((await invoke(verify,{...payload,code:code==='123456'?'654321':'123456'})).status,400);
 assert.equal((await invoke(verify,payload)).status,200);
 assert.equal((await invoke(verify,payload)).status,400);
 delete process.env.RESEND_API_KEY;assert.equal((await invoke(send,{email:'another@bic.edu.pk',purpose:'login'})).status,503);
 console.log('PASS: email domain, provider payload, wrong code, email/purpose binding, valid code, replay, missing configuration');
}finally{globalThis.fetch=oldFetch;}
