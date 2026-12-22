import {sign,safeEq,normalize,campusEmail,limit,ipOf} from './_code.js';
const used=new Map();
export default function handler(req,res){
  res.setHeader?.('Cache-Control','no-store');
  if(req.method!=='POST')return res.status(405).json({error:'POST only'});
  try{
    const {email,code,token,exp,nonce,purpose}=req.body||{};
    const expiry=Number(exp),now=Date.now();
    if(!campusEmail(email)||!['login','signup'].includes(purpose)||!/^\d{6}$/.test(String(code))||!/^\w{32}$/.test(String(nonce))||!/^\w{64}$/.test(String(token))||!Number.isFinite(expiry))return res.status(400).json({error:'Invalid verification challenge.'});
    if(expiry<=now||expiry>now+600000)return res.status(400).json({error:'That code has expired. Request a new one.'});
    if(!limit('verify-ip:'+ipOf(req),40,600000)||!limit('verify-token:'+token,5,600000))return res.status(429).json({error:'Too many attempts. Request a new code.'});
    for(const [k,v] of used)if(v<=now)used.delete(k);
    if(used.has(token))return res.status(400).json({error:'That code has already been used.'});
    if(!safeEq(sign(normalize(email),String(code),expiry,nonce,purpose),token))return res.status(400).json({error:'That code is not correct.'});
    used.set(token,expiry);
    return res.status(200).json({ok:true});
  }catch(e){console.error('Verification service failure',e.message);return res.status(503).json({error:'Verification service is not configured.'});}
}
