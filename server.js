require('dotenv').config();
const express=require('express'),multer=require('multer'),nodemailer=require('nodemailer'),path=require('path'),crypto=require('crypto');
const app=express(),E=process.env;
const {als,db,rd,wr,later,del,publicUrl,signedGet,download,signPut,head,hmac}=require('./lib/cloud');
/* uploads: fixed extension per type + real file signature check */
const EXT={'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp','image/gif':'.gif','video/mp4':'.mp4','video/webm':'.webm','video/quicktime':'.mov'};
const SAFE=/\.(jpe?g|png|webp|gif|mp4|webm|mov)$/i;
const magic=(b,t)=>{const h=b.toString('hex'),a=b.toString('latin1');
 return t==='image/jpeg'?h.startsWith('ffd8ff'):t==='image/png'?h.startsWith('89504e47'):t==='image/gif'?a.startsWith('GIF8'):t==='image/webp'?a.startsWith('RIFF')&&a.slice(8)==='WEBP':t==='video/webm'?h.startsWith('1a45dfa3'):/ftyp|moov|wide|mdat/.test(a.slice(4,8))};
const TYPE=Object.fromEntries(Object.entries(EXT).map(([t,x])=>[x,t]));
/* بيحوّل مراجع الملفات المرفوعة لـ q.file / q.files بعد التأكد منها */
const refs=(dir,vid,max,spec)=>async(q,r,n)=>{
 const files={},all=[];let bad=false;
 try{for(const k of Object.keys(q.body||{})){if(!k.startsWith('__ref_'))continue;const field=k.slice(6),count=spec[field]||0,list=[].concat(q.body[k]);delete q.body[k];
  if(list.length>count){bad=true;continue}
  for(const ref of list){const [p,sig]=String(ref).split('|');if(!p.startsWith(dir+'/')||sig!==hmac(p)){bad=true;continue}
   const t=TYPE[p.slice(p.lastIndexOf('.'))],x=await head(p),f={path:p,filename:p.slice(dir.length+1),mimetype:t};all.push(f);
   if(!x||x.size>(vid?50e6:max)||!magic(x.b,t))bad=true;(files[field]=files[field]||[]).push(f)}}
 }catch(e){return n(e)}
 als.run(q.db,()=>{if(bad){all.forEach(f=>del(f.path));return r.status(400).json({error:'الملف مش صورة أو فيديو سليم'})}q.files=files;n()});
};
const up=(dir,vid)=>{const m=multer({limits:{fields:40,fieldSize:2e4,files:0}}).none(),one=(q,r,n)=>{q.file=(Object.values(q.files)[0]||[])[0];n()};
 return{single:k=>[m,refs(dir,vid,8e6,{[k]:1}),one],array:(k,c)=>[m,refs(dir,vid,8e6,{[k]:c}),(q,r,n)=>{q.files=q.files[k]||[];n()}],fields:x=>[m,refs(dir,vid,8e6,Object.fromEntries(x.map(f=>[f.name,f.maxCount])))]}};
const limit=(max,ms,key=q=>q.ip)=>{const m=new Map();return(q,r,n)=>{const k=key(q),t=Date.now(),a=(m.get(k)||[]).filter(x=>t-x<ms);if(a.length>=max)return r.status(429).json({error:'محاولات كتير، استنى شوية وجرب تاني'});if(m.size>5000)m.clear();a.push(t);m.set(k,a);n()}};
const local=q=>/^(::1|127\.|::ffff:127\.)/.test(q.socket.remoteAddress||'')&&!q.headers['x-forwarded-for'];
const https=q=>q.secure||q.headers['x-forwarded-proto']==='https';
const MAIL=/^[^@\s,;<>"'()]+@[^@\s,;<>"'()]+\.[^@\s,;<>"'()]+$/;
const smtp=nodemailer.createTransport({host:E.SMTP_HOST||'smtp.gmail.com',port:+(E.SMTP_PORT||465),secure:+(E.SMTP_PORT||465)===465,auth:{user:E.SMTP_USER,pass:E.SMTP_PASS}});
const mail={sendMail:async o=>{if(!o.to)return;if(o.attachments)o.attachments=await Promise.all(o.attachments.map(async a=>({filename:a.filename,content:await download(a.path)})));return smtp.sendMail(o)}};
const send=(o,label)=>later(mail.sendMail(o).catch(e=>console.error(label,e.message)));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tokens=()=>rd('admin-tokens.json',{}),isAdm=t=>!!t&&tokens()[t]>Date.now();
const S=()=>rd('sessions.json',{}),saveSess=()=>wr('sessions.json',S());
const ck=q=>Object.fromEntries((q.headers.cookie||'').split(';').map(x=>x.trim()).filter(Boolean).map(x=>{const i=x.indexOf('=');return [x.slice(0,i),(()=>{try{return decodeURIComponent(x.slice(i+1))}catch{return ''}})()]}));
const me=q=>{const x=S()[ck(q).sid];if(!x||x.exp<Date.now())return null;return rd('users.json',[]).find(u=>u.id===x.uid&&!u.blocked)||null};
const needUser=(q,r,n)=>{const u=me(q);if(!u)return r.status(401).json({error:'login'});q.user=u;n()};
const pub=u=>({id:u.id,code:u.code,name:u.name,email:u.email,picture:u.avatar||u.picture,provider:u.provider,since:u.created});
const nextCode=us=>'CU-'+(us.reduce((m,u)=>Math.max(m,parseInt(String(u.code||'').replace(/\D/g,''))||0),1000)+1);
const addLog=(u,t)=>{(u.log=u.log||[]).push({at:new Date().toISOString(),t});if(u.log.length>300)u.log.splice(0,u.log.length-300)};
const logUser=(uid,t)=>{if(!uid)return;const us=rd('users.json',[]),u=us.find(x=>x.id===uid);if(u){addLog(u,t);wr('users.json',us)}};
const revoke=uid=>{Object.keys(S()).forEach(k=>{if(S()[k].uid===uid)delete S()[k]});saveSess()};
const fromAddr=()=>`"${E.BRAND_NAME||'Pretty Crafts'}" <${E.SMTP_USER}>`;
function signIn(q,r,p){
 const us=rd('users.json',[]);let u=us.find(x=>x.provider===p.provider&&x.pid===p.pid);const now=new Date().toISOString();
 if(u&&u.blocked)return r.status(403).json({error:'الحساب ده موقوف، تواصل معانا',code:'blocked'});
 if(!u){u={id:crypto.randomBytes(6).toString('hex'),code:nextCode(us),created:now,logins:0,log:[],...p};us.push(u);addLog(u,'تم إنشاء الحساب ('+p.provider+')')}
 else Object.assign(u,{name:p.name||u.name,email:p.email||u.email,picture:p.picture||u.picture});
 u.lastLogin=now;u.logins=(u.logins||0)+1;addLog(u,'تسجيل دخول');wr('users.json',us);
 const sid=crypto.randomBytes(24).toString('hex');S()[sid]={uid:u.id,exp:Date.now()+30*864e5};
 Object.keys(S()).forEach(k=>{if(S()[k].exp<Date.now())delete S()[k]});saveSess();
 const sec=https(q);
 r.setHeader('Set-Cookie',`sid=${sid}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${30*86400}${sec?'; Secure':''}`);
 r.json({ok:true,user:pub(u)});
}
const STAT=['review','confirmed','preparing','ready','shipping','delivered','cancelled'],ACTIVE=['confirmed','preparing','ready','shipping'],PAID=[...ACTIVE,'delivered'];
const SL={review:['تحت المراجعة','Under review'],confirmed:['تم تأكيد الدفع','Payment confirmed'],preparing:['جاري التجهيز','Preparing'],ready:['جاهز للشحن','Ready'],shipping:['في الطريق','On the way'],delivered:['تم التوصيل','Delivered'],cancelled:['ملغي','Cancelled']};
const auth=(q,r,n)=>isAdm(q.get('x-token'))?n():r.status(401).json({error:'غير مصرح'});
/* الأكثر مبيعًا: المنتج اللي اتباع منه أكتر من BEST_MIN قطعة (من الطلبات اللي الدفع فيها اتأكد) */
const BEST_MIN=10;
const soldMap=()=>{const m={};rd('orders.json',[]).filter(o=>PAID.includes(o.status||'review')).forEach(o=>(o.items||[]).forEach(i=>{if(i.id)m[i.id]=(m[i.id]||0)+(+i.qty||0)}));return m};
/* المفضلة: favorites.json = { userId: [productId, ...] } وعدد القلوب = عدد العملاء اللي حاطين قلب */
const favData=()=>rd('favorites.json',{});
const heartMap=()=>{const m={};Object.values(favData()).forEach(ids=>(ids||[]).forEach(id=>{m[id]=(m[id]||0)+1}));return m};

app.disable('x-powered-by');
if(E.TRUST_PROXY==='1')app.set('trust proxy',1);
const CSP="default-src 'self'; script-src 'self' 'unsafe-inline' https://accounts.google.com https://connect.facebook.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://accounts.google.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https:; media-src 'self' blob: https://*.supabase.co; connect-src 'self' blob: https://*.supabase.co https://accounts.google.com https://oauth2.googleapis.com https://www.googleapis.com https://*.facebook.com https://*.facebook.net; frame-src https://accounts.google.com https://*.facebook.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
app.use((q,r,n)=>{r.set({'Content-Security-Policy':CSP,'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'strict-origin-when-cross-origin','Permissions-Policy':'camera=(), microphone=(), geolocation=()'});
 if(https(q))r.set('Strict-Transport-Security','max-age=31536000');
 if(q.path.startsWith('/api/'))r.set('Cache-Control','no-store');
 /* refuse writes coming from other websites */
 const o=q.get('origin');if(o&&!['GET','HEAD'].includes(q.method)){let h='';try{h=new URL(o).host}catch{}if(h!==q.get('host'))return r.status(403).json({error:'طلب مرفوض'})}
 n()});
app.use('/api',limit(400,6e4));
app.use('/api/auth',limit(30,9e5));
app.use(express.json({limit:'50kb'}));
app.use(express.static(path.join(__dirname,'public')));
app.use('/api',db);
app.get('/uploads/:dir/:f',(q,r)=>{const{dir,f}=q.params;if(!['products','feedback','avatars'].includes(dir)||!SAFE.test(f))return r.status(404).end();r.redirect(302,publicUrl(dir+'/'+path.basename(f)))});
/* تصريح رفع ملف: للأدمن أو العميل المسجل بس */
app.post('/api/sign',limit(60,6e4),async(q,r,n)=>{try{
 const u=String(q.body.url||''),t=q.body.type,size=+q.body.size;
 const dir=u==='/api/orders'?'receipts':u==='/api/me/avatar'?'avatars':u.startsWith('/api/admin/products')?'products':u==='/api/admin/feedback'?'feedback':'';
 const admin=dir==='products'||dir==='feedback',vid=admin;
 if(!dir||!(admin?isAdm(q.get('x-token')):me(q)))return r.status(401).json({error:admin?'غير مصرح':'login'});
 if(!EXT[t]||(!vid&&!t.startsWith('image/')))return r.status(400).json({error:'نوع الملف غير مسموح'});
 if(!(size>0&&size<=(vid?50e6:dir==='avatars'?5e6:8e6)))return r.status(413).json({error:'حجم الملف كبير'});
 const p=dir+'/'+Date.now()+'-'+crypto.randomBytes(12).toString('hex')+EXT[t];
 r.json({put:await signPut(p),ref:p+'|'+hmac(p)});
}catch(e){n(e)}});
app.get('/api/config',(q,r)=>r.json({whatsapp:E.WHATSAPP||E.VODAFONE_CASH||'',googleClientId:E.GOOGLE_CLIENT_ID||'',facebookAppId:E.FACEBOOK_APP_ID||'',devLogin:E.DEV_LOGIN==='1'&&local(q),fbPage:E.FACEBOOK_PAGE_URL||'https://www.facebook.com/share/g/1Mxrcq1boW/',brand:E.BRAND_NAME||'Pretty Crafts',instapay:E.INSTAPAY||'',vodafone:E.VODAFONE_CASH||'',shipping:+(E.SHIPPING_FEE||0)}));
app.get('/api/products',(q,r)=>{
 const sold=soldMap(),hearts=heartMap(),adm=isAdm(q.get('x-token'));
 r.json(rd('products.json',[]).map(p=>({...p,hearts:hearts[p.id]||0,best:(sold[p.id]||0)>BEST_MIN,...(adm?{sold:sold[p.id]||0}:{})})));
});

app.get('/api/me',(q,r)=>{const u=me(q);r.json({user:u?pub(u):null,favs:u?(favData()[u.id]||[]):[]})});
app.post('/api/favs/:id/toggle',needUser,(q,r)=>{
 const pid=String(q.params.id);if(!rd('products.json',[]).some(p=>p.id===pid))return r.status(404).json({error:'المنتج غير موجود'});
 const f=favData(),mine=new Set(f[q.user.id]||[]);
 const on=typeof q.body.on==='boolean'?q.body.on:!mine.has(pid);
 on?mine.add(pid):mine.delete(pid);
 if(mine.size)f[q.user.id]=[...mine];else delete f[q.user.id];
 wr('favorites.json',f);
 r.json({liked:on,hearts:heartMap()[pid]||0,favs:[...mine]});
});
app.post('/api/auth/logout',(q,r)=>{delete S()[ck(q).sid];saveSess();r.setHeader('Set-Cookie','sid=; Path=/; HttpOnly; Max-Age=0');r.json({ok:true})});
app.post('/api/auth/google',async(q,r)=>{
 try{const tk=String(q.body.accessToken||'');if(!E.GOOGLE_CLIENT_ID||!tk)throw 0;
  const i=await (await fetch('https://oauth2.googleapis.com/tokeninfo?access_token='+encodeURIComponent(tk))).json();
  if(i.aud!==E.GOOGLE_CLIENT_ID&&i.azp!==E.GOOGLE_CLIENT_ID)throw 0;
  const x=await (await fetch('https://www.googleapis.com/oauth2/v3/userinfo',{headers:{Authorization:'Bearer '+tk}})).json();
  if(!x.sub)throw 0;
  signIn(q,r,{provider:'google',pid:x.sub,name:x.name||x.email,email:x.email||'',picture:x.picture||''});
 }catch{r.status(401).json({error:'فشل تسجيل الدخول'})}});
app.post('/api/auth/facebook',async(q,r)=>{
 try{if(!E.FACEBOOK_APP_ID||!E.FACEBOOK_APP_SECRET)throw 0;const t=encodeURIComponent(q.body.accessToken||'');
  const d=(await (await fetch(`https://graph.facebook.com/debug_token?input_token=${t}&access_token=${E.FACEBOOK_APP_ID}|${E.FACEBOOK_APP_SECRET}`)).json()).data;
  if(!d||!d.is_valid||String(d.app_id)!==String(E.FACEBOOK_APP_ID))throw 0;
  const x=await (await fetch(`https://graph.facebook.com/me?fields=id,name,email,picture.type(large)&access_token=${t}`)).json();
  if(!x.id)throw 0;
  signIn(q,r,{provider:'facebook',pid:x.id,name:x.name,email:x.email||'',picture:(x.picture&&x.picture.data&&x.picture.data.url)||''});
 }catch{r.status(401).json({error:'فشل تسجيل الدخول'})}});
app.post('/api/auth/dev',(q,r)=>{
 if(E.DEV_LOGIN!=='1'||!local(q))return r.status(403).json({error:'غير مفعّل'});
 const name=(q.body.name||'').trim(),email=(q.body.email||'').trim();
 if(name.length<2||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return r.status(400).json({error:'اكتب الاسم والإيميل'});
 signIn(q,r,{provider:'dev',pid:email.toLowerCase(),name,email,picture:''});
});
const rmAv=u=>{if(u&&u.startsWith('/uploads/avatars/'))del('avatars/'+path.basename(u))};
app.post('/api/me/avatar',needUser,limit(15,36e5,q=>q.user.id),up('avatars').single('avatar'),(q,r)=>{
 if(!q.file)return r.status(400).json({error:'bad_image'});
 const us=rd('users.json',[]),u=us.find(x=>x.id===q.user.id);
 rmAv(u.avatar);u.avatar='/uploads/avatars/'+q.file.filename;addLog(u,'غيّر صورة الحساب');wr('users.json',us);
 r.json({user:pub(u)});
});
app.get('/api/my/orders',needUser,(q,r)=>{
 const os=rd('orders.json',[]).filter(o=>o.userId===q.user.id).map(({receipt,phone,address,...o})=>({...o,status:o.status||'review',history:o.history||[{status:'review',at:o.date}]}));
 const c=s=>os.filter(o=>o.status===s).length;
 r.json({user:pub(q.user),orders:os,stats:{total:os.length,review:c('review'),progress:os.filter(o=>ACTIVE.includes(o.status)).length,delivered:c('delivered'),cancelled:c('cancelled'),paid:os.filter(o=>PAID.includes(o.status)).reduce((a,o)=>a+o.total,0)}});
});
app.post('/api/orders',needUser,limit(6,36e5,q=>q.user.id),up('receipts').single('receipt'),(q,r)=>{
 const b=q.body,fail=m=>{if(q.file)del(q.file.path);return r.status(400).json({error:m})};
 const prods=rd('products.json',[]);let raw;try{raw=JSON.parse(b.items)}catch{raw=[]}
 if(!Array.isArray(raw)||!raw.length||raw.length>30)return fail('العربة فاضية');
 const items=[];
 for(const i of raw){const p=prods.find(x=>x.id===i.id);if(!p)return fail('في منتج في العربة مبقاش متاح، احذفه وحاول تاني');items.push({id:p.id,name:p.name,price:p.price,qty:Math.max(1,Math.min(50,parseInt(i.qty)||1))})}
 const cl=(v,n)=>String(v||'').trim().slice(0,n),name=cl(b.name,100),phone=cl(b.phone,20),email=cl(b.email,150),gov=cl(b.governorate,60),addr=cl(b.address,500);
 if(name.length<3)return fail('اكتب الاسم بالكامل');
 if(!/^01[0125]\d{8}$/.test(phone))return fail('رقم الموبايل غير صحيح');
 if(email&&!MAIL.test(email))return fail('الإيميل غير صحيح');
 if(!gov||addr.length<8)return fail('اكتب المحافظة والعنوان بالتفصيل');
 if(!['instapay','vodafone'].includes(b.method))return fail('اختر طريقة الدفع');
 if(!q.file)return fail('ارفع الاسكرين شوت عشان نأكد الطلب');
 const ship=+(E.SHIPPING_FEE||0),total=items.reduce((a,i)=>a+i.price*i.qty,0)+ship;
 const orders=rd('orders.json',[]);
 const now=new Date().toISOString(),o={id:'ORD-'+(orders.reduce((m,x)=>Math.max(m,+String(x.id).slice(4)||0),1000)+1),date:now,userId:q.user.id,account:`${q.user.name} (${q.user.provider})`,lang:b.lang==='en'?'en':'ar',status:'review',history:[{status:'review',at:now}],items,ship,total,name,phone,email,governorate:gov,address:addr,notes:cl(b.notes,1000),method:b.method,receipt:q.file.filename};
 orders.unshift(o);wr('orders.json',orders);logUser(q.user.id,`حجز جديد ${o.id} (${o.total} ج)`);
 const mname=o.method==='instapay'?'إنستاباي':'فودافون كاش';
 const rows=[['رقم الحجز',o.id],['المنتجات',items.map(i=>`${i.name} × ${i.qty} = ${i.price*i.qty} ج`).join('\n')],['الشحن',o.ship+' ج'],['الإجمالي',o.total+' ج'],['طريقة الدفع',mname],['الاسم',o.name],['الموبايل',o.phone],['الإيميل',o.email],['المحافظة',o.governorate],['العنوان',o.address],['ملاحظات/تخصيص',o.notes||'—']];
 const table=`<table style="border-collapse:collapse;font-family:Tahoma,sans-serif" dir="rtl">${rows.map(([k,v])=>`<tr><td style="padding:6px 12px;border:1px solid #ddd;background:#faf3f4"><b>${k}</b></td><td style="padding:6px 12px;border:1px solid #ddd">${esc(v).replace(/\n/g,'<br>')}</td></tr>`).join('')}</table>`;
 const from=fromAddr();
 send({from,to:E.OWNER_EMAIL||E.SMTP_USER,replyTo:email||undefined,subject:`حجز جديد ${o.id} – ${items.length} منتج`,html:`<div dir="rtl"><h2>حجز جديد</h2>${table}<p>الاسكرين شوت مرفق. راجع التحويل قبل التأكيد.</p></div>`,attachments:[{filename:'receipt'+path.extname(o.receipt),path:'receipts/'+o.receipt}]},'Mail error (owner):');
 send({from,to:email,subject:`تم استلام حجزك ${o.id}`,html:`<div dir="rtl"><h2>شكرًا يا ${esc(name)}</h2><p>استلمنا حجزك والاسكرين شوت، وهنراجعه ونتواصل معاك لتأكيد الطلب.</p>${table}</div>`},'Mail error (customer):');
 r.json({ok:true,id:o.id});
});

const sha=v=>crypto.createHash('sha256').update(String(v||'')).digest();
const admCk=(q,v,age)=>`adm=${v}; Path=/api/admin/receipt; HttpOnly; SameSite=Strict; Max-Age=${age}${https(q)?'; Secure':''}`;
app.post('/api/admin/login',limit(5,9e5),(q,r)=>{
 if(String(E.ADMIN_PASSWORD||'').length<12)return r.status(403).json({error:'حط ADMIN_PASSWORD في ملف .env من 12 حرف على الأقل وشغل السيرفر من جديد'});
 if(!crypto.timingSafeEqual(sha(q.body.password),sha(E.ADMIN_PASSWORD))){console.warn('Failed admin login from',q.ip,new Date().toISOString());return r.status(401).json({error:'الباسورد غلط'})}
 const t=crypto.randomBytes(32).toString('hex');Object.keys(tokens()).forEach(k=>{if(tokens()[k]<Date.now())delete tokens()[k]});tokens()[t]=Date.now()+8*36e5;wr('admin-tokens.json',tokens());r.setHeader('Set-Cookie',admCk(q,t,8*3600));r.json({token:t});
});
app.post('/api/admin/logout',auth,(q,r)=>{delete tokens()[q.get('x-token')];wr('admin-tokens.json',tokens());r.setHeader('Set-Cookie',admCk(q,'',0));r.json({ok:true})});
app.get('/api/admin/orders',auth,(q,r)=>{const us=rd('users.json',[]);r.json(rd('orders.json',[]).map(o=>({...o,status:o.status||'review',userCode:(us.find(u=>u.id===o.userId)||{}).code||''})))});
app.patch('/api/admin/orders/:id',auth,(q,r)=>{
 const os=rd('orders.json',[]),o=os.find(x=>x.id===q.params.id);if(!o)return r.status(404).json({error:'الحجز غير موجود'});
 for(const k of ['name','phone','email','governorate','address','notes','adminNote'])if(typeof q.body[k]==='string')o[k]=q.body[k].trim().slice(0,1000);
 wr('orders.json',os);logUser(o.userId,'الأدمن عدّل بيانات الحجز '+o.id);r.json({ok:true});
});
app.delete('/api/admin/orders/:id',auth,(q,r)=>{
 const os=rd('orders.json',[]),o=os.find(x=>x.id===q.params.id);if(!o)return r.status(404).json({error:'الحجز غير موجود'});
 if(o.receipt)del('receipts/'+path.basename(o.receipt));wr('orders.json',os.filter(x=>x!==o));logUser(o.userId,'الأدمن حذف الحجز '+o.id);r.json({ok:true});
});
app.get('/api/admin/stats',auth,(q,r)=>{
 const os=rd('orders.json',[]),st=o=>o.status||'review';
 r.json({customers:rd('users.json',[]).length,orders:os.length,review:os.filter(o=>st(o)==='review').length,progress:os.filter(o=>ACTIVE.includes(st(o))).length,delivered:os.filter(o=>st(o)==='delivered').length,revenue:os.filter(o=>PAID.includes(st(o))).reduce((a,o)=>a+o.total,0),products:rd('products.json',[]).length});
});
const userRow=(u,os)=>{const m=os.filter(o=>o.userId===u.id);return{id:u.id,code:u.code,name:u.name,email:u.email,phone:u.phone||'',provider:u.provider,picture:u.avatar||u.picture||'',created:u.created,lastLogin:u.lastLogin||'',blocked:!!u.blocked,orders:m.length,paid:m.filter(o=>PAID.includes(o.status||'review')).reduce((a,o)=>a+o.total,0)}};
app.get('/api/admin/users',auth,(q,r)=>{const os=rd('orders.json',[]);r.json(rd('users.json',[]).map(u=>userRow(u,os)).reverse())});
app.get('/api/admin/users/:ref',auth,(q,r)=>{
 const ref=String(q.params.ref).trim().toLowerCase(),us=rd('users.json',[]);
 const u=us.find(x=>x.id===ref||String(x.code).toLowerCase()===ref||String(x.code).toLowerCase()==='cu-'+ref);
 if(!u)return r.status(404).json({error:'مفيش حساب بالـ ID ده'});
 const os=rd('orders.json',[]).filter(o=>o.userId===u.id).map(o=>({...o,status:o.status||'review',history:o.history||[{status:'review',at:o.date}],userCode:u.code}));
 const events=[...(u.log||[]),...os.flatMap(o=>o.history.map(h=>({at:h.at,t:`${o.id}: ${SL[h.status]?SL[h.status][0]:h.status}`})))].sort((a,b)=>String(b.at).localeCompare(String(a.at))).slice(0,200);
 const {salt,hash,log,pid,...safe}=u;
 r.json({user:{...safe,picture:u.avatar||u.picture||''},sessions:Object.values(S()).filter(x=>x.uid===u.id&&x.exp>Date.now()).length,orders:os,paid:os.filter(o=>PAID.includes(o.status)).reduce((a,o)=>a+o.total,0),events});
});
app.patch('/api/admin/users/:id',auth,(q,r)=>{
 const us=rd('users.json',[]),u=us.find(x=>x.id===q.params.id);if(!u)return r.status(404).json({error:'الحساب غير موجود'});
 const b=q.body,ch=[];
 if(typeof b.name==='string'&&b.name.trim()&&b.name.trim()!==u.name){u.name=b.name.trim().slice(0,100);ch.push('الاسم')}
 if(typeof b.email==='string'&&b.email.trim()!==(u.email||'')){u.email=b.email.trim().slice(0,200);ch.push('الإيميل')}
 if(typeof b.phone==='string'&&b.phone.trim()!==(u.phone||'')){u.phone=b.phone.trim().slice(0,30);ch.push('الموبايل')}
 if(typeof b.note==='string'&&b.note!==(u.note||'')){u.note=b.note.slice(0,2000);ch.push('الملاحظة')}
 if(typeof b.blocked==='boolean'&&b.blocked!==!!u.blocked){u.blocked=b.blocked;ch.push(b.blocked?'إيقاف الحساب':'تفعيل الحساب');if(b.blocked)revoke(u.id)}
 if(ch.length)addLog(u,'الأدمن عدّل: '+ch.join('، '));
 wr('users.json',us);r.json({ok:true});
});
app.post('/api/admin/users/:id/logout',auth,(q,r)=>{revoke(q.params.id);logUser(q.params.id,'الأدمن سجّل خروج الحساب من كل الأجهزة');r.json({ok:true})});
app.delete('/api/admin/users/:id',auth,(q,r)=>{
 const us=rd('users.json',[]),id=q.params.id;if(!us.find(x=>x.id===id))return r.status(404).json({error:'الحساب غير موجود'});
 rmAv((us.find(x=>x.id===id)||{}).avatar);revoke(id);wr('users.json',us.filter(x=>x.id!==id));
 {const f=favData();if(f[id]){delete f[id];wr('favorites.json',f)}}
 if(q.query.orders==='1'){const os=rd('orders.json',[]);os.filter(o=>o.userId===id).forEach(o=>o.receipt&&del('receipts/'+path.basename(o.receipt)));wr('orders.json',os.filter(o=>o.userId!==id))}
 r.json({ok:true});
});

app.post('/api/admin/orders/:id/status',auth,(q,r)=>{
 const st=q.body.status;if(!STAT.includes(st))return r.status(400).json({error:'حالة غير صحيحة'});
 const os=rd('orders.json',[]),o=os.find(x=>x.id===q.params.id);if(!o)return r.status(404).json({error:'الحجز غير موجود'});
 if((o.status||'review')!==st){
  o.status=st;(o.history=o.history||[{status:'review',at:o.date}]).push({status:st,at:new Date().toISOString()});wr('orders.json',os);
  const en=o.lang==='en',lb=SL[st][en?1:0];
  send({from:fromAddr(),to:o.email,subject:en?`Your order ${o.id}: ${lb}`:`طلبك ${o.id}: ${lb}`,html:`<div dir="${en?'ltr':'rtl'}"><h2>${en?'Order update':'تحديث على طلبك'}</h2><p>${o.id} — <b>${lb}</b></p></div>`},'Mail error (status):');
 }
 r.json({ok:true});
});
app.get('/api/admin/receipt/:f',(q,r)=>{const f=path.basename(q.params.f);if(!isAdm(ck(q).adm))return r.status(401).end();if(!SAFE.test(f))return r.status(404).end();signedGet('receipts/'+f).then(u=>r.redirect(302,u),()=>r.status(404).end())});
const pup=up('products',true);
const mt=f=>({type:f.mimetype.startsWith('video/')?'video':'image',url:'/uploads/products/'+f.filename});
const rm=u=>{if(u&&u.startsWith('/uploads/products/'))del('products/'+path.basename(u))};
app.post('/api/admin/products',auth,pup.fields([{name:'cover',maxCount:1},{name:'media',maxCount:12}]),(q,r)=>{
 const price=parseFloat(q.body.price),name=(q.body.name||'').trim();
 if(!name||!(price>0))return r.status(400).json({error:'الاسم والسعر مطلوبين'});
 const ps=rd('products.json',[]),F=q.files||{},media=[...(F.cover||[]),...(F.media||[])].map(mt),cv=(F.cover&&F.cover[0])?media[0].url:'';
 ps.unshift({id:crypto.randomBytes(4).toString('hex'),name,price,desc:(q.body.desc||'').trim(),name_en:(q.body.name_en||'').trim(),desc_en:(q.body.desc_en||'').trim(),cover:cv,image:cv||(media.find(m=>m.type==='image')||{}).url||'',media,reviews:[]});
 wr('products.json',ps);r.json({ok:true});
});
const edit=(q,r,fn)=>{const ps=rd('products.json',[]),p=ps.find(x=>x.id===q.params.id);if(!p)return r.status(404).json({error:'المنتج غير موجود'});
 p.media=p.media||[];p.reviews=p.reviews||[];fn(p);p.image=(p.media.find(m=>m.type==='image'&&m.url===p.cover)||p.media.find(m=>m.type==='image')||{}).url||'';wr('products.json',ps);r.json({ok:true})};
app.patch('/api/admin/products/:id',auth,(q,r)=>edit(q,r,p=>{const b=q.body;
 if(typeof b.name==='string'&&b.name.trim())p.name=b.name.trim();
 if(parseFloat(b.price)>0)p.price=parseFloat(b.price);
 ['desc','name_en','desc_en'].forEach(k=>{if(typeof b[k]==='string')p[k]=b[k].trim()})}));
app.post('/api/admin/products/:id/media',auth,pup.array('media',12),(q,r)=>edit(q,r,p=>p.media.push(...(q.files||[]).map(mt))));
app.post('/api/admin/products/:id/replace',auth,pup.single('media'),(q,r)=>edit(q,r,p=>{const m=p.media.find(x=>x.url===q.body.url);if(!q.file)return;if(!m)return rm(mt(q.file).url);rm(m.url);const n=mt(q.file).url;if(p.cover===m.url)p.cover=n;m.url=n}));
app.post('/api/admin/products/:id/cover',auth,(q,r)=>edit(q,r,p=>{const m=p.media.find(x=>x.url===q.body.url&&x.type==='image');if(m){p.cover=m.url;p.media=[m,...p.media.filter(x=>x!==m)]}}));
app.delete('/api/admin/products/:id/media',auth,(q,r)=>edit(q,r,p=>{rm(q.body.url);if(p.cover===q.body.url)p.cover='';p.media=p.media.filter(m=>m.url!==q.body.url)}));
app.post('/api/admin/products/:id/reviews',auth,pup.array('media',8),(q,r)=>{
 const name=(q.body.name||'').trim(),text=(q.body.text||'').trim();
 if(!name||(!text&&!(q.files||[]).length))return r.status(400).json({error:'اسم صاحب الريفيو مطلوب، ومعاه نص أو صور/فيديوهات'});
 edit(q,r,p=>p.reviews.push({id:crypto.randomBytes(3).toString('hex'),name,text,rating:Math.max(1,Math.min(5,parseInt(q.body.rating)||5)),media:(q.files||[]).map(mt)}));
});
app.delete('/api/admin/products/:id/reviews/:rid',auth,(q,r)=>edit(q,r,p=>{const v=p.reviews.find(x=>x.id===q.params.rid);if(v){rm(v.image);(v.media||[]).forEach(m=>rm(m.url))}p.reviews=p.reviews.filter(x=>x.id!==q.params.rid)}));
app.delete('/api/admin/products/:id',auth,(q,r)=>{
 const ps=rd('products.json',[]),p=ps.find(x=>x.id===q.params.id);
 if(p){(p.media||[]).forEach(m=>rm(m.url));(p.reviews||[]).forEach(v=>{rm(v.image);(v.media||[]).forEach(m=>rm(m.url))})}
 wr('products.json',ps.filter(x=>x.id!==q.params.id));
 {const f=favData();Object.keys(f).forEach(u=>{f[u]=(f[u]||[]).filter(x=>x!==q.params.id);if(!f[u].length)delete f[u]});wr('favorites.json',f)}
 r.json({ok:true});
});

/* ---------- Feedback: صور وفيديوهات ريفيوهات وآراء العملاء والمنتجات (الأدمن بيرفعها والكل بيشوفها) ---------- */
const fup=up('feedback',true);
const fmt=f=>({type:f.mimetype.startsWith('video/')?'video':'image',url:'/uploads/feedback/'+f.filename});
const rmf=u=>{if(u&&u.startsWith('/uploads/feedback/'))del('feedback/'+path.basename(u))};
app.get('/api/feedback',(q,r)=>r.json(rd('feedback.json',[])));
app.post('/api/admin/feedback',auth,fup.array('media',12),(q,r)=>{
 const b=q.body,name=(b.name||'').trim().slice(0,80),text=(b.text||'').trim().slice(0,1500),media=(q.files||[]).map(fmt);
 if(!media.length&&!text)return r.status(400).json({error:'ارفع صورة أو فيديو، أو اكتب نص الرأي'});
 const fb=rd('feedback.json',[]);
 fb.unshift({id:crypto.randomBytes(4).toString('hex'),date:new Date().toISOString(),name,text,rating:Math.max(0,Math.min(5,parseInt(b.rating)||0)),product:rd('products.json',[]).some(p=>p.id===b.product)?b.product:'',media});
 wr('feedback.json',fb);r.json({ok:true});
});
app.delete('/api/admin/feedback/:id',auth,(q,r)=>{
 const fb=rd('feedback.json',[]),x=fb.find(v=>v.id===q.params.id);if(!x)return r.status(404).json({error:'غير موجود'});
 (x.media||[]).forEach(m=>rmf(m.url));wr('feedback.json',fb.filter(v=>v!==x));r.json({ok:true});
});
app.use((e,q,r,n)=>{
 if(r.headersSent)return n(e);
 if(e.name==='MulterError')return r.status(e.code==='LIMIT_FILE_SIZE'?413:400).json({error:e.code==='LIMIT_FILE_SIZE'?'حجم الملف كبير':'حصلت مشكلة في رفع الملفات'});
 if(e.status&&e.status<500)return r.status(e.status).json({error:'طلب غير صحيح'});
 console.error(e);r.status(500).json({error:'حصلت مشكلة في السيرفر'});
});
if(require.main===module)app.listen(E.PORT||3000,()=>console.log('http://localhost:'+(E.PORT||3000)));
module.exports=app;
