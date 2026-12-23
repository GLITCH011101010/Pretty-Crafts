/* بيرفع الملفات على Supabase مباشرة (Vercel بيحدد حجم الطلب) */
(()=>{const f0=window.fetch.bind(window);
window.fetch=async(url,o={})=>{
 const b=o.body;if(!(b instanceof FormData)||![...b.values()].some(v=>v instanceof Blob))return f0(url,o);
 const out=new FormData();
 for(const [k,v] of b.entries()){
  if(!(v instanceof Blob)){out.append(k,v);continue}
  const r=await f0('/api/sign',{method:'POST',headers:{...(o.headers||{}),'Content-Type':'application/json'},body:JSON.stringify({url:String(url),type:v.type,size:v.size})});
  if(!r.ok)return r;
  const s=await r.json(),u=await f0(s.put,{method:'PUT',headers:{'Content-Type':v.type},body:v});
  if(!u.ok)return new Response(JSON.stringify({error:'فشل رفع الملف'}),{status:400,headers:{'Content-Type':'application/json'}});
  out.append('__ref_'+k,s.ref);
 }
 return f0(url,{...o,body:out});
}})();
