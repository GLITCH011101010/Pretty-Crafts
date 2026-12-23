/* Supabase: البيانات في جدول kv والملفات في Storage */
const crypto=require('crypto'),{AsyncLocalStorage}=require('async_hooks');
const URL_=(process.env.SUPABASE_URL||'').replace(/\/+$/,''),KEY=process.env.SUPABASE_SERVICE_KEY||'';
const als=new AsyncLocalStorage(),PRIVATE='private',PUBLIC='public-media';
const api=(p,o={})=>fetch(URL_+p,{...o,headers:{apikey:KEY,...(KEY.startsWith('eyJ')?{Authorization:'Bearer '+KEY}:{}),...o.headers}});
const ok=async r=>{if(!r.ok)throw new Error('Supabase '+r.status+' '+await r.text());return r};
const J={'Content-Type':'application/json'};
const ctx=()=>als.getStore();
const rd=(f,def)=>{const s=ctx();if(!s)return def;if(!(f in s.data))s.data[f]=def;return s.data[f]};
const wr=(f,v)=>{const s=ctx();s.data[f]=v;s.dirty.add(f)};
const later=p=>{const s=ctx();p=p.catch(e=>console.error(e.message));if(s)s.jobs.push(p)};
async function flush(s){
 for(const k of s.dirty){const v=s.ver[k];
  const r=v===undefined
   ?await api('/rest/v1/kv',{method:'POST',headers:{...J,Prefer:'return=representation'},body:JSON.stringify({key:k,value:s.data[k],version:1})})
   :await api(`/rest/v1/kv?key=eq.${encodeURIComponent(k)}&version=eq.${v}`,{method:'PATCH',headers:{...J,Prefer:'return=representation'},body:JSON.stringify({value:s.data[k],version:v+1})});
  if(r.status===409||(r.ok&&!(await r.clone().json()).length))return false;
  await ok(r);}
 return true;
}
/* بيحمّل البيانات أول الطلب ويحفظها قبل الرد */
async function db(q,res,next){
 try{
  if(!URL_||!KEY)throw new Error('SUPABASE_URL / SUPABASE_SERVICE_KEY ناقصين');
  const rows=await (await ok(await api('/rest/v1/kv?select=key,value,version'))).json();
  const s={data:{},ver:{},dirty:new Set(),jobs:[]};rows.forEach(x=>{s.data[x.key]=x.value;s.ver[x.key]=x.version});
  const end=res.end.bind(res);
  res.end=(...a)=>{res.end=end;(async()=>{
    try{if(!await flush(s)){res.statusCode=409;res.removeHeader('Set-Cookie');const b=Buffer.from(JSON.stringify({error:'حصل تعديل في نفس اللحظة، جرب تاني'}));res.setHeader('Content-Length',b.length);await Promise.all(s.jobs);return end(b)}}
    catch(e){console.error(e.message);res.statusCode=500;res.removeHeader('Content-Length');await Promise.all(s.jobs);return end()}
    await Promise.all(s.jobs);end(...a)})();return res};
  q.db=s;als.run(s,next);
 }catch(e){next(e)}
}
const enc=p=>p.split('/').map(encodeURIComponent).join('/');
const bucket=p=>p.startsWith('receipts/')?PRIVATE:PUBLIC;
const del=p=>later(api(`/storage/v1/object/${bucket(p)}/${enc(p)}`,{method:'DELETE'}));
const publicUrl=p=>`${URL_}/storage/v1/object/public/${PUBLIC}/${enc(p)}`;
const signedGet=async p=>URL_+'/storage/v1'+(await (await ok(await api(`/storage/v1/object/sign/${PRIVATE}/${enc(p)}`,{method:'POST',headers:J,body:'{"expiresIn":60}'}))).json()).signedURL;
const download=async p=>Buffer.from(await (await ok(await api(`/storage/v1/object/${bucket(p)}/${enc(p)}`))).arrayBuffer());
const hmac=v=>crypto.createHmac('sha256',KEY).update(v).digest('hex');
async function signPut(p){const d=await (await ok(await api(`/storage/v1/object/upload/sign/${bucket(p)}/${enc(p)}`,{method:'POST',headers:J,body:'{}'}))).json();return URL_+'/storage/v1'+d.url}
/* أول 12 بايت والحجم الحقيقي للملف المرفوع */
async function head(p){const r=await api(`/storage/v1/object/${bucket(p)}/${enc(p)}`,{headers:{Range:'bytes=0-11'}});if(!r.ok)return null;
 const b=Buffer.from(await r.arrayBuffer()).subarray(0,12),size=+((r.headers.get('content-range')||'').split('/')[1]||r.headers.get('content-length')||0);return{b,size}}
module.exports={als,db,rd,wr,later,del,publicUrl,signedGet,download,signPut,head,hmac};
