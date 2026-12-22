import crypto from 'node:crypto';
import {sign,normalize,campusEmail,limit,ipOf} from './_code.js';
export default async function handler(req,res){
  res.setHeader?.('Cache-Control','no-store');
  if(req.method!=='POST')return res.status(405).json({error:'POST only'});
  try{
    const email=normalize(req.body?.email),purpose=req.body?.purpose;
    if(!campusEmail(email))return res.status(400).json({error:'Use your Beaconhouse email (@bic.edu.pk).'});
    if(!['login','signup'].includes(purpose))return res.status(400).json({error:'Invalid verification purpose.'});
    if(!process.env.RESEND_API_KEY||!process.env.MAIL_FROM||!process.env.CODE_SECRET||process.env.CODE_SECRET.length<32)return res.status(503).json({error:'Email verification is not configured yet.'});
    if(!limit('send-ip:'+ipOf(req),20,600000)||!limit('send-email:'+email,3,600000))return res.status(429).json({error:'Too many requests. Try again in 10 minutes.'});
    const code=String(crypto.randomInt(100000,1000000)),exp=Date.now()+600000,nonce=crypto.randomBytes(16).toString('hex');
    const token=sign(email,code,exp,nonce,purpose);
    const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({
      from:process.env.MAIL_FROM,to:[email],subject:'Your FELLOW verification code',
      text:'Your FELLOW '+purpose+' code is '+code+'. It expires in 10 minutes. If you did not request it, ignore this email.',
      html:'<div style="font-family:Arial,sans-serif;max-width:440px;margin:auto;padding:24px;background:#f3eee4;color:#242321"><h1 style="font-family:Georgia;font-style:italic">fellow</h1><p>Use this code to verify your Beaconhouse email.</p><p style="font-size:32px;letter-spacing:7px;font-weight:bold">'+code+'</p><p>Expires in 10 minutes. If you did not request it, ignore this email.</p></div>'
    })});
    if(!response.ok){console.error('Resend delivery failed',response.status);return res.status(502).json({error:'Could not send the email. Please try again later.'});}
    return res.status(200).json({token,exp,nonce,purpose});
  }catch(e){console.error('Email service failure',e.message);return res.status(500).json({error:'Email verification is temporarily unavailable.'});}
}
