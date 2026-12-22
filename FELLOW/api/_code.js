import crypto from 'node:crypto';
const secret = () => { const s=process.env.CODE_SECRET; if (!s || s.length<32) throw new Error('A 32-character or longer CODE_SECRET is required'); return s; };
export const normalize = email => String(email||'').trim().toLowerCase();
export const campusEmail = email => /^[^\s@]+@bic\.edu\.pk$/.test(normalize(email));
export const sign = (email,code,exp,nonce,purpose) => crypto.createHmac('sha256',secret()).update(JSON.stringify([normalize(email),code,exp,nonce,purpose])).digest('hex');
export const safeEq = (a,b) => { const x=Buffer.from(String(a)),y=Buffer.from(String(b));return x.length===y.length&&crypto.timingSafeEqual(x,y); };
// Instance-local limits are a pragmatic prototype safeguard, not a distributed
// rate limiter. Replace them with an atomic shared store before live launch.
const attempts=new Map();
export function limit(key,max,windowMs){
  const now=Date.now();
  for(const [k,v] of attempts) if(v.until<=now) attempts.delete(k);
  const v=attempts.get(key)||{count:0,until:now+windowMs};
  if(v.count>=max)return false;
  v.count++;attempts.set(key,v);return true;
}
export const ipOf = req => String(req.headers?.['x-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0].trim();
