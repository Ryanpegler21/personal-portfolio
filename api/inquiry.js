// Vercel Node function. Only the configured inbox can receive a message.
const { createHmac, timingSafeEqual } = require('node:crypto');
const projects = ['Website Development','Business Automation','Data & Reporting','AI & Digital Solutions','Other'];
const budgets = ['Under $250','$250–$500','$500–$1,000','$1,000+','Not sure yet'];
const mailbox = 'ryan.d.pegler@gmail.com';
const emailPattern = /^[A-Za-z0-9.!#$%&'*+/=?^_\x60{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;
const limits = new Map();
function limited(key,now) {
  // Per warm instance. No contact details are logged or stored.
  for (const [id,entry] of limits) if (entry.until <= now) limits.delete(id);
  if (!limits.has(key)) {
    if (limits.size >= 4096) return true;
    limits.set(key,{count:0,until:now+600000});
  }
  return ++limits.get(key).count > 5;
}
function valid(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body) || body.fax !== '') return false;
  const lengths = {fullName:[2,100],email:[5,254],organization:[0,140],description:[10,3000],timeline:[1,120]};
  for (const [name,[min,max]] of Object.entries(lengths)) {
    const text = body[name];
    if (typeof text !== 'string' || text.trim().length < min || text.length > max ||
      (name !== 'description' && /[\x00-\x1f\x7f]/.test(text))) return false;
  }
  return emailPattern.test(body.email) && projects.includes(body.project) && budgets.includes(body.budget) &&
    typeof body.requestId==='string' && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(body.requestId);
}
module.exports = async function inquiry(req,res) {
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  const fail = status => res.status(status).json({accepted:false});
  if (!['GET','POST'].includes(req.method)) return fail(405);
  const h=req.headers;
  const hosts=['ryanpegler.com','www.ryanpegler.com',process.env.VERCEL_URL,process.env.VERCEL_BRANCH_URL].filter(Boolean);
  if (!hosts.includes(h.host) || (h['sec-fetch-site'] && h['sec-fetch-site']!=='same-origin')) return fail(403);
  const key=process.env.RESEND_API_KEY?.trim(), from=process.env.INQUIRY_FROM?.trim();
  if (!key || !from || !emailPattern.test(from)) return fail(503);
  const now=Date.now();
  const ip=String(h['x-vercel-forwarded-for'] || h['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim();
  const sign = value => createHmac('sha256',key).update('portfolio/inquiry/v1:'+value).digest('hex');
  const client=sign(ip);
  const stamp = time=>sign(client+':'+time);
  if (req.method==='GET') return res.status(200).json({issued:now,proof:stamp(now)});
  if (h.origin!=='https://'+h.host) return fail(403);
  if (h['content-type']?.split(';')[0] !== 'application/json') return fail(415);
  if (+h['content-length']>16000) return fail(413);
  let b;
  try { b=req.body; if (typeof b==='string') b=JSON.parse(b); } catch { return fail(400); }
  if (!valid(b) || !Number.isSafeInteger(b.issued) || typeof b.proof!=='string' || !/^[0-9a-f]{64}$/.test(b.proof) ||
    !timingSafeEqual(Buffer.from(b.proof),Buffer.from(stamp(b.issued)))) return fail(400);
  if (now-b.issued<1500 || now-b.issued>3600000) return fail(409);
  if (limited(client,now)) return fail(429);
  const lines=['Name: '+b.fullName,'Email: '+b.email,'Organization: '+(b.organization||'—'),
    'Service: '+b.project,'Budget: '+b.budget,'Timeline: '+b.timeline,'','Description:',b.description];
  try {
    const result=await fetch('https://api.resend.com/emails',{
      method:'POST',signal:AbortSignal.timeout(12000),redirect:'error',
      headers:{Authorization:'Bearer '+key,'Content-Type':'application/json','Idempotency-Key':'portfolio/'+b.requestId},
      body:JSON.stringify({from,to:[mailbox],reply_to:b.email,subject:'Project inquiry · '+b.project,text:lines.join('\n')})
    });
    if (!result.ok) return fail(result.status===429?429:502);
    const message=await result.json();
    if (typeof message?.id!=='string' || !message.id) return fail(502);
    return res.status(200).json({accepted:true,requestId:b.requestId});
  } catch {return fail(502);}
};
