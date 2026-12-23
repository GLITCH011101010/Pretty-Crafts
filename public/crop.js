/* image size editor: opens before any picked image is uploaded */
{const AR=document.documentElement.lang!=='en',L=(a,e)=>AR?a:e;
const css=document.createElement('style');css.textContent=`
#cropd{margin:auto;inset:0;width:min(480px,calc(100vw - 20px));max-height:94vh;box-sizing:border-box;padding:16px;border-radius:26px;border:1px solid rgba(255,255,255,.8);background:rgba(255,250,246,.94);color:#454545;backdrop-filter:blur(20px);text-align:center;overflow:auto}
#cropd::backdrop{background:rgba(42,18,32,.45);backdrop-filter:blur(6px)}
#cropd h3{margin:0 0 10px;font-size:18px}
#cropd canvas{display:block;margin:0 auto;max-width:100%;cursor:grab;touch-action:none;border-radius:8px;box-shadow:0 0 0 1px #c9738f,0 8px 24px rgba(0,0,0,.18)}
#cropd .r{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;margin-top:10px}
#cropd button{width:auto;margin:0;padding:7px 13px;font:inherit;font-size:14px;border-radius:999px;border:1px solid #e6c3cf;background:#fff;color:#454545;cursor:pointer}
#cropd button.on,#cropd button.ok{background:#8a5016;border-color:#8a5016;color:#fff}
#cropd input[type=number]{width:84px;margin:0;padding:6px;text-align:center;border:1px solid #e6c3cf;border-radius:10px;font:inherit;background:#fff;color:#454545}
#cropd input[type=range]{width:70%;margin:0;accent-color:#8a5016}`;
document.head.append(css);
const RATIOS=[[L('الأصلي','Original'),0],['1:1',1],['4:5',.8],['3:4',.75],['4:3',4/3],['16:9',16/9]];
const editable=f=>/^image\/(jpeg|png|webp)$/.test(f.type);
const load=f=>new Promise((ok,no)=>{const i=new Image(),u=URL.createObjectURL(f);i.onload=()=>{URL.revokeObjectURL(u);ok(i)};i.onerror=no;i.src=u});
const toCanvas=(img,turn)=>{const c=document.createElement('canvas'),w=img.width,h=img.height;c.width=turn?h:w;c.height=turn?w:h;const g=c.getContext('2d');if(turn){g.translate(c.width,0);g.rotate(Math.PI/2)}g.drawImage(img,0,0);return c};
/* resolves to the edited File, the same File, or null (cancel) */
async function edit(file,def,label){
 let src;try{src=toCanvas(await load(file))}catch{return file}
 return new Promise(done=>{
  const d=document.createElement('dialog');d.id='cropd';d.dir=AR?'rtl':'ltr';
  d.innerHTML=`<h3>${L('مقاس الصورة','Image size')} ${label}</h3><canvas></canvas>
  <div class="r">${RATIOS.map(([n,v])=>`<button type="button" data-r="${v}">${n}</button>`).join('')}</div>
  <div class="r">${L('العرض','Width')} <input type="number" class="w" min="50" max="4000"> × ${L('الطول','Height')} <input type="number" class="h" min="50" max="4000"> px</div>
  <div class="r">${L('تكبير','Zoom')} <input type="range" class="z" step="0.01"></div>
  <div class="r"><button type="button" class="ok">${L('تم','Done')}</button><button type="button" class="rot">${L('لف الصورة','Rotate')}</button><button type="button" class="raw">${L('زي ما هي','Keep as is')}</button><button type="button" class="no">${L('إلغاء','Cancel')}</button></div>`;
  document.body.append(d);
  const q=s=>d.querySelector(s),cv=q('canvas'),W=q('.w'),H=q('.h'),Z=q('.z');
  let ratio=def,z=1,x=0,y=0;
  const asp=()=>ratio||src.width/src.height;
  /* scale that fills the frame; x,y are offsets as a fraction of the frame */
  const geo=(w,h)=>{const s=Math.max(w/src.width,h/src.height)*z;return[src.width*s,src.height*s]};
  const paint=(c,bg)=>{const g=c.getContext('2d'),w=c.width,h=c.height,[iw,ih]=geo(w,h);g.clearRect(0,0,w,h);if(bg){g.fillStyle='#fff';g.fillRect(0,0,w,h)}g.imageSmoothingQuality='high';g.drawImage(src,(w-iw)/2+x*w,(h-ih)/2+y*h,iw,ih)};
  const clamp=()=>{const[iw,ih]=geo(cv.width,cv.height),mx=Math.max(0,iw/cv.width-1)/2,my=Math.max(0,ih/cv.height-1)/2;x=Math.max(-mx,Math.min(mx,x));y=Math.max(-my,Math.min(my,y))};
  const draw=()=>{clamp();paint(cv,true)};
  const frame=()=>{const a=asp(),mw=Math.min(420,innerWidth-60),mh=innerHeight*.42;let w=mw,h=w/a;if(h>mh){h=mh;w=h*a}cv.width=Math.round(w);cv.height=Math.round(h);
   const fit=Math.min(a*src.height/src.width,src.width/(a*src.height));Z.min=fit;Z.max=4;z=1;Z.value=1;x=y=0;draw()};
  /* default output: the real pixels of the chosen part, capped at 1600 */
  const size=()=>{const a=asp();let w=Math.min(src.width,src.height*a)/z,h=w/a;const k=Math.min(1,1600/Math.max(w,h));W.value=Math.round(w*k);H.value=Math.round(h*k)};
  const mark=()=>d.querySelectorAll('[data-r]').forEach(b=>b.classList.toggle('on',+b.dataset.r===ratio));
  const reset=()=>{mark();frame();size()};
  d.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{ratio=+b.dataset.r;reset()});
  W.onchange=H.onchange=()=>{const w=+W.value,h=+H.value;if(w>0&&h>0){ratio=w/h;mark();frame()}};
  Z.oninput=()=>{z=+Z.value;draw()};
  let p=null;cv.onpointerdown=e=>{p=e;cv.setPointerCapture(e.pointerId)};cv.onpointerup=cv.onpointercancel=()=>p=null;
  cv.onpointermove=e=>{if(!p)return;const r=cv.getBoundingClientRect();x+=(e.clientX-p.clientX)/r.width;y+=(e.clientY-p.clientY)/r.height;p=e;draw()};
  const end=v=>{d.close();d.remove();done(v)};
  q('.rot').onclick=()=>{src=toCanvas(src,true);reset()};
  q('.raw').onclick=()=>end(file);q('.no').onclick=()=>end(null);d.oncancel=e=>{e.preventDefault();end(null)};
  q('.ok').onclick=()=>{const c=document.createElement('canvas'),lim=v=>Math.max(50,Math.min(4000,Math.round(+v)||800));c.width=lim(W.value);c.height=lim(H.value);
   paint(c,file.type==='image/jpeg');
   c.toBlob(b=>end(b?new File([b],file.name.replace(/\.\w+$/,'')+({'image/png':'.png','image/webp':'.webp'}[b.type]||'.jpg'),{type:b.type}):file),file.type,.9)};
  d.showModal();reset()})}
window.editImage=edit;
/* catch every file input on the page before its own code runs */
const passed=new WeakSet();
addEventListener('change',async e=>{const el=e.target;
 if(el.type!=='file'||passed.has(el))return;
 const files=[...el.files];if(!files.some(editable))return;
 e.stopImmediatePropagation();
 const def=el.id==='avf'||el.id==='pc'?1:el.id==='pi'||el.id.startsWith('mf-')?.8:0,out=[];
 for(const[i,f]of files.entries()){const r=editable(f)?await edit(f,def,files.length>1?`(${i+1}/${files.length})`:''):f;if(!r){el.value='';return}out.push(r)}
 const dt=new DataTransfer();out.forEach(f=>dt.items.add(f));el.files=dt.files;
 passed.add(el);el.dispatchEvent(new Event('change',{bubbles:true}));passed.delete(el)},true);}
