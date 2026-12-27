import {randomUUID,createHash,timingSafeEqual} from 'node:crypto';
const E=process.env, mem=new Map();
const PRICE=Number(E.PRICE_XOF||2500);
const LINKS={wave:E.WAVE_LINK||'https://pay.wave.com/m/M_sn_1fdc9XL-U9FT/c/sn/',card:E.CARD_LINK||''};
const PREMIUM='#sheet::after{content:none!important}';
async function db(...c){
 if(E.KV_REST_API_URL){const r=await fetch(E.KV_REST_API_URL,{method:'POST',headers:{Authorization:'Bearer '+E.KV_REST_API_TOKEN},body:JSON.stringify(c)});if(!r.ok)throw Error('db');return (await r.json()).result}
 if(E.VERCEL)throw Error('Base de données non configurée');
 const [op,k,v,...o]=c; // mémoire : tests locaux seulement
 if(op==='GET')return mem.get(k)??null;
 if(op==='SET'){if(o.includes('NX')&&mem.has(k))return null;mem.set(k,v);return 'OK'}
 if(op==='INCR'){mem.set(k,(mem.get(k)||0)+1);return mem.get(k)}
 if(op==='SADD'){mem.set(k,(mem.get(k)||new Set()).add(v));return 1}
 if(op==='SREM'){mem.get(k)?.delete(v);return 1}
 if(op==='SMEMBERS')return [...(mem.get(k)||[])];
 return 1}
const load=async id=>JSON.parse(await db('GET','o:'+id)||'null');
const save=o=>db('SET','o:'+o.id,JSON.stringify(o));
const hash=s=>createHash('sha256').update(String(s)).digest();
const isAdmin=req=>(E.ADMIN_PASSWORD||'').length>=16&&timingSafeEqual(hash(req.headers['x-admin']),hash(E.ADMIN_PASSWORD));
async function wave(path,body){const r=await fetch('https://api.wave.com/v1/checkout/sessions'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+E.WAVE_API_KEY,'Content-Type':'application/json'},body:body&&JSON.stringify(body)});if(!r.ok)throw Error('Wave '+r.status);return r.json()}
export default async function handler(req,res){
 const send=(code,data)=>{res.statusCode=code;res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(data))};
 try{
  const b=(req.method==='POST'&&req.body)||{};
  if(b.action==='config')return send(200,{price:PRICE,card:!!LINKS.card,api:!!E.WAVE_API_KEY});
  const ip='r:'+String(req.headers['x-forwarded-for']||'local').split(',')[0];
  const n=await db('INCR',ip);if(n===1)await db('EXPIRE',ip,600);if(n>100)return send(429,{error:'Trop de requêtes'});
  if(b.action==='create'){
   const method=b.method==='card'?'card':'wave';
   const o={id:randomUUID(),method,amount:PRICE,status:'pending',created:new Date().toISOString()};
   let url=LINKS[method];
   if(method==='wave'&&E.WAVE_API_KEY){const back=`${E.SITE_URL}/${b.lang==='en'?'en':'fr'}/`;
    const s=await wave('',{amount:String(PRICE),currency:'XOF',client_reference:o.id,success_url:back,error_url:back});o.session=s.id;url=s.wave_launch_url}
   if(!url)return send(400,{error:'Moyen de paiement indisponible'});
   await save(o);return send(200,{id:o.id,url})}
  if(b.action==='list'||b.action==='decide'){
   if(!isAdmin(req))return send(401,{error:'Accès refusé'});
   if(b.action==='list')return send(200,{orders:(await Promise.all((await db('SMEMBERS','claims')).map(load))).filter(Boolean)});
   const o=await load(b.id);if(!o||o.status!=='review')return send(404,{error:'Commande introuvable'});
   o.status=b.ok===true?'paid':'rejected';o.decided=new Date().toISOString();await save(o);await db('SREM','claims',o.id);return send(200,{status:o.status})}
  const o=await load(String(b.id));if(!o)return send(404,{error:'Commande introuvable'});
  if(b.action==='claim'&&o.status!=='paid'){
   const tx=String(b.tx||'').trim().toUpperCase();
   if(!/^[A-Z0-9_-]{6,40}$/.test(tx))return send(400,{error:'Identifiant de transaction invalide'});
   if(o.tx!==tx&&!await db('SET','tx:'+tx,o.id,'NX'))return send(409,{error:'Transaction déjà utilisée'});
   Object.assign(o,{tx,status:'review'});await save(o);await db('SADD','claims',o.id)}
  if(o.session&&o.status==='pending'){const s=await wave('/'+o.session);
   if(s.payment_status==='succeeded'&&s.client_reference===o.id&&Number(s.amount)===o.amount){o.status='paid';await save(o)}}
  return send(200,{status:o.status,css:o.status==='paid'?PREMIUM:undefined});
 }catch(e){console.error(e.message);send(500,{error:'Service de paiement indisponible'})}
}
