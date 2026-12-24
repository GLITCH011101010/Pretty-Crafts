const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ---------- settings ---------- */
const DS={lang:'ar',theme:'auto',size:'m',anim:'on'};let ST;
try{ST={...DS,...JSON.parse(localStorage.getItem('settings')||'{}')}}catch{ST={...DS}}
const L=ST.lang==='en'?'en':'ar',RT=L==='ar';
/* ---------- translations ---------- */
const TT={ar:{back_all:'← كل المنتجات',add:'أضف للعربة',added:'اتضاف للعربة',buy:'اشتري الآن',qty:'الكمية',rev:'آراء العملاء',norev:'مفيش آراء لسه على المنتج ده.',cm:'صور وفيديوهات من العميل',nf:'المنتج غير موجود.',home:'ارجع للمنتجات',noprod:'المنتجات هتظهر هنا قريبًا.',egp:'ج',view:'عرض التفاصيل',zoom:'اضغط للتكبير',
 cart:'عربة التسوق',emptycart:'العربة فاضية.',browse:'تصفح المنتجات',keep:'كمّل تسوق',cont:'متابعة الطلب',odet:'بيانات الطلب',pay:'الدفع',done:'تم الحجز',name:'الاسم بالكامل',phone:'رقم الموبايل',email:'الإيميل (اختياري)',gov:'المحافظة',addr:'العنوان بالتفصيل',notes:'ملاحظات أو تفاصيل التخصيص (اسم، لون، صورة…)',tonext:'التالي: الدفع',tocart:'رجوع للعربة',back:'رجوع',paychoose:'اختر طريقة الدفع وحوّل المبلغ',ip:'إنستاباي',vf:'فودافون كاش',payhint:'١. اختار طريقة الدفع.<br>٢. دوس على زرار واتساب، وابعت طلبك وحوّل المبلغ.<br>٣. ارجع هنا وارفع الاسكرين شوت.<br>٤. دوس تأكيد الطلب.<br>الطلب مش بيتأكد من غير الاسكرين.',rcpt:'اسكرين شوت التحويل',wa:'ابعت الطلب على واتساب',confirm:'تأكيد الطلب',ship:'الشحن',total:'الإجمالي',dtitle:'تم استلام حجزك',onum:'رقم الحجز',dmsg:'استلمنا الاسكرين شوت، وهنراجعه ونتواصل معاك.',track:'تابع طلبك',ok:'تمام',
 e_name:'اكتب الاسم بالكامل',e_phone:'رقم الموبايل لازم يبدأ بـ 01 ويكون 11 رقم',e_mail:'اكتب إيميل صحيح',e_addr:'اكتب المحافظة والعنوان بالتفصيل',e_rc:'ارفع الاسكرين شوت الأول',e_gen:'حصلت مشكلة',
 lg_title:'سجّل دخولك',lg_need:'سجّل دخولك عشان تكمّل الشراء وتتابع طلباتك.',lg_f:'المتابعة بحساب فيسبوك',lg_g:'المتابعة بحساب جوجل',lg_blocked:'الحساب ده موقوف، تواصل معانا على صفحة فيسبوك.',lg_none_g:'تسجيل الدخول بجوجل لسه مش متفعّل، ضيف GOOGLE_CLIENT_ID في ملف .env.',lg_none_f:'تسجيل الدخول بفيسبوك لسه مش متفعّل، ضيف FACEBOOK_APP_ID و FACEBOOK_APP_SECRET في ملف .env.',lg_dev:'دخول تجريبي (للتطوير فقط)',lg_err:'فشل تسجيل الدخول، جرّب تاني.',acct:'حسابي',logout:'تسجيل الخروج',signin:'دخول',
 st_title:'الإعدادات',st_lang:'اللغة',st_theme:'المظهر',th_auto:'تلقائي',th_light:'ساطع',th_dark:'داكن',st_size:'حجم الخط',sz_s:'صغير',sz_m:'متوسط',sz_l:'كبير',st_anim:'الحركات والتأثيرات',on:'تشغيل',off:'إيقاف',st_reset:'استرجاع الإعدادات الافتراضية',
 f_follow:'تابعنا على فيسبوك',f_sub:'شاهد أحدث أعمالنا، وتواصل معنا، وشاركنا رأيك.',f_btn:'افتح صفحتنا على فيسبوك',
 pf_orders:'إجمالي الطلبات',pf_review:'تحت المراجعة',pf_prog:'جاري التنفيذ',pf_deliv:'تم التوصيل',pf_paid:'إجمالي المدفوع',pf_my:'طلباتي',pf_no:'لسه معندكش طلبات.',pf_login:'سجّل دخولك عشان تشوف حسابك وطلباتك.',pf_canc:'الطلب ده اتلغى.',
 st_review:'تحت المراجعة',st_confirmed:'تم تأكيد الدفع',st_preparing:'جاري التجهيز',st_ready:'جاهز للشحن',st_shipping:'في الطريق',st_delivered:'تم التوصيل',st_cancelled:'ملغي',f_c1:'أحدث الأعمال',f_c2:'تواصل مباشر',f_c3:'آراء العملاء',pf_since:'عضو من',av_change:'غيّر الصورة',av_bad:'اختار صورة JPG أو PNG أو WEBP أو GIF أصغر من 5 ميجا',av_fail:'الصورة ما اترفعتش، جرّب تاني',pf_shop:'كمّل تسوق',pf_all:'الكل',pf_items:'تفاصيل الطلب',pf_hello:'أهلًا',prov_google:'حساب جوجل',prov_facebook:'حساب فيسبوك',prov_dev:'حساب تجريبي',
 nav_label:'التنقل',nav_home:'الرئيسية',nav_fb:'Feedback',nav_fav:'المفضلة',best:'الأكثر مبيعًا',like:'أضف للمفضلة',unlike:'شيل من المفضلة',
 fb_title:'Feedback',fb_sub:'آراء عملائنا، وصور وفيديوهات من شغلنا وهو في إيديهم.',fb_all:'الكل',fb_img:'صور',fb_vid:'فيديوهات',fb_none:'آراء العملاء هتظهر هنا قريبًا.',fb_files:'ملفات',fb_open:'افتح',
 fav_title:'المفضلة',fav_sub:'المنتجات اللي حطيت عليها قلب.',fav_none:'لسه مفيش منتجات في المفضلة. اضغط على القلب في أي منتج وهتلاقيه هنا.',fav_login:'سجّل دخولك عشان تحفظ منتجاتك المفضلة وتلاقيها هنا.'},
en:{back_all:'← All products',add:'Add to cart',added:'Added to cart',buy:'Buy now',qty:'Quantity',rev:'Customer reviews',norev:'No reviews yet for this product.',cm:'Photos & videos from the customer',nf:'Product not found.',home:'Back to products',noprod:'Products will appear here soon.',egp:'EGP',view:'View details',zoom:'Click to zoom',
 cart:'Shopping cart',emptycart:'Your cart is empty.',browse:'Browse products',keep:'Keep shopping',cont:'Checkout',odet:'Order details',pay:'Payment',done:'Order placed',name:'Full name',phone:'Mobile number',email:'Email (optional)',gov:'Governorate',addr:'Full address',notes:'Notes or customization details (name, color, photo…)',tonext:'Next: payment',tocart:'Back to cart',back:'Back',paychoose:'Choose a payment method and transfer the amount',ip:'InstaPay',vf:'Vodafone Cash',payhint:'1. Choose a payment method.<br>2. Open WhatsApp, send your order and transfer the money.<br>3. Come back and upload the screenshot.<br>4. Press Confirm order.<br>The order is not confirmed without the screenshot.',rcpt:'Transfer screenshot',wa:'Send order on WhatsApp',confirm:'Confirm order',ship:'Shipping',total:'Total',dtitle:'We received your order',onum:'Order number',dmsg:'We got your screenshot. We will review it and contact you.',track:'Track your order',ok:'OK',
 e_name:'Enter your full name',e_phone:'Mobile must start with 01 and be 11 digits',e_mail:'Enter a valid email',e_addr:'Enter governorate and full address',e_rc:'Upload the screenshot first',e_gen:'Something went wrong',
 lg_title:'Sign in',lg_need:'Sign in to complete your purchase and track your orders.',lg_f:'Continue with Facebook',lg_g:'Continue with Google',lg_blocked:'This account is suspended. Please contact us on Facebook.',lg_none_g:'Google sign-in is not enabled yet. Add GOOGLE_CLIENT_ID to the .env file.',lg_none_f:'Facebook sign-in is not enabled yet. Add FACEBOOK_APP_ID and FACEBOOK_APP_SECRET to the .env file.',lg_dev:'Test login (development only)',lg_err:'Sign-in failed, please try again.',acct:'My account',logout:'Sign out',signin:'Sign in',
 st_title:'Settings',st_lang:'Language',st_theme:'Appearance',th_auto:'Auto',th_light:'Light',th_dark:'Dark',st_size:'Text size',sz_s:'Small',sz_m:'Medium',sz_l:'Large',st_anim:'Animations & effects',on:'On',off:'Off',st_reset:'Reset to defaults',
 f_follow:'Follow us on Facebook',f_sub:'See our latest work, get in touch, and share your thoughts.',f_btn:'Open our Facebook page',
 pf_orders:'Total orders',pf_review:'Under review',pf_prog:'In progress',pf_deliv:'Delivered',pf_paid:'Total paid',pf_my:'My orders',pf_no:'You have no orders yet.',pf_login:'Sign in to see your account and orders.',pf_canc:'This order was cancelled.',
 st_review:'Under review',st_confirmed:'Payment confirmed',st_preparing:'Preparing',st_ready:'Ready to ship',st_shipping:'On the way',st_delivered:'Delivered',st_cancelled:'Cancelled',f_c1:'Latest work',f_c2:'Direct contact',f_c3:'Customer reviews',pf_since:'Member since',av_change:'Change photo',av_bad:'Choose a JPG, PNG, WEBP or GIF under 5 MB',av_fail:'Upload failed, please try again',pf_shop:'Keep shopping',pf_all:'All',pf_items:'Order details',pf_hello:'Hello',prov_google:'Google account',prov_facebook:'Facebook account',prov_dev:'Test account',
 nav_label:'Navigation',nav_home:'Home',nav_fb:'Feedback',nav_fav:'Favorites',best:'Best seller',like:'Add to favorites',unlike:'Remove from favorites',
 fb_title:'Feedback',fb_sub:'Reviews from our customers, plus photos and videos of our work in their hands.',fb_all:'All',fb_img:'Photos',fb_vid:'Videos',fb_none:'Customer feedback will appear here soon.',fb_files:'files',fb_open:'Open',
 fav_title:'Favorites',fav_sub:'The products you have hearted.',fav_none:'No favorites yet. Tap the heart on any product and it will show up here.',fav_login:'Sign in to save your favorite products and find them here.'}};
const t=k=>TT[L][k]??TT.ar[k]??k;
const tr=(p,f)=>L==='en'&&p[f+'_en']?p[f+'_en']:p[f];
const money=n=>`${n} ${t('egp')}`;
const fdate=d=>new Date(d).toLocaleString(RT?'ar-EG':'en-GB',{dateStyle:'medium',timeStyle:'short'});
/* ---------- state ---------- */
let CFG={},P=[],USER=null,pay='instapay',LCB=null,FAVS=new Set();
const getCart=()=>{try{return JSON.parse(localStorage.getItem('cart')||'[]')}catch{return[]}};
const setCart=c=>{try{localStorage.setItem('cart',JSON.stringify(c))}catch{}badge()};
async function api(url,body){const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body||{})});const d=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(d.error||'');e.code=d.code;throw e}return d}
const loadJS=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.async=true;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
const FBI='<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z"/></svg>';
/* ---------- icons (no emoji) ---------- */
const ICO={cart:'<path d="M5 8h14l-1.2 12H6.2L5 8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',sliders:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',play:'<path d="M8 5v14l11-7z" fill="currentColor"/>',clip:'<path d="M21 11l-9 9a5 5 0 0 1-7-7l9-9a3.5 3.5 0 0 1 5 5l-9 9a2 2 0 0 1-3-3l8-8"/>',flower:'<circle cx="12" cy="12" r="2.6"/><path d="M12 9.4C10 6 10 3 12 3s2 3 0 6.4M14.6 12C18 10 21 10 21 12s-3 2-6.4 0M12 14.6C14 18 14 21 12 21s-2-3 0-6.4M9.4 12C6 14 3 14 3 12s3-2 6.4 0"/>',check:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>',arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',phone:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18h2"/>',receipt:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z"/><path d="M9 8h6M9 12h6"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',box:'<path d="M3 8l9-5 9 5v8l-9 5-9-5V8z"/><path d="M3 8l9 5 9-5M12 13v8"/>',wallet:'<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 15h2"/>',out:'<path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/>',tag:'<path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="7.5" cy="8.5" r="1.3"/>',chat:'<path d="M4 5h16v11H9l-5 4V5z"/>',pin:'<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
 home:'<path d="M3 11.5L12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',photo:'<rect x="3" y="4.5" width="18" height="15" rx="3.5"/><circle cx="9" cy="10" r="1.9"/><path d="M21 16.5l-5.2-5.2L7 19.5"/>',
 heart:'<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',star:'<path d="M12 3.2l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.5l6-.8L12 3.2z"/>'};
const GI='<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.8 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>';
const ic=(n,s=20)=>`<svg class="ic" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[n]||''}</svg>`;
/* ---------- markup ---------- */
const FOOT=`<footer class="site-foot"><div class="sf-glow"></div><div class="sf-in"><span class="sf-chip">${FBI.replace('width="22" height="22"','width="18" height="18"')}<b>Facebook</b></span><h2>${t('f_follow')}</h2><p>${t('f_sub')}</p>
<ul class="sf-list"><li>${ic('tag',17)}${t('f_c1')}</li><li>${ic('chat',17)}${t('f_c2')}</li><li>${ic('check',17)}${t('f_c3')}</li></ul>
<a class="fbbtn" id="fbpage" href="#" target="_blank" rel="noopener noreferrer">${FBI}<span>${t('f_btn')}</span>${ic('arrow',20)}</a><small class="sf-url" id="fburl" dir="ltr"></small></div>
<div class="sf-bot">© Pretty Crafts &nbsp;·&nbsp; Made By Glitch &amp; Soskaa</div></footer>`;
if(document.body.hasAttribute('data-foot'))document.body.insertAdjacentHTML('beforeend',FOOT);
/* ---------- floating glass banner (الإعدادات + Feedback + المفضلة + الحساب) ---------- */
const NAVON=/feedback\.html$/.test(location.pathname)?'fb':/favorites\.html$/.test(location.pathname)?'fav':/profile\.html$/.test(location.pathname)?'':'home';
const navA=(k,href,icon,label,extra='')=>`<a class="gn-i${NAVON===k?' on':''}" href="${href}" data-k="${k}" title="${label}"${NAVON===k?' aria-current="page"':''}>${ic(icon,20)}<span>${label}</span>${extra}</a>`;
document.body.classList.add('has-gnav');
document.body.insertAdjacentHTML('afterbegin',`<nav class="gnav" id="gnav" aria-label="${t('nav_label')}"><span class="gn-aurora" aria-hidden="true"></span>
<div class="gn-tools"><button class="tb" id="tb-th"></button><button class="tb" id="tb-st" onclick="openSettings()" aria-label="${t('st_title')}" title="${t('st_title')}">${ic('sliders',21)}</button></div>
<div class="gn-links" id="gnl"><i class="gn-ind" id="gnind"></i>${navA('home','/','home',t('nav_home'))}${navA('fb','/feedback.html','photo',t('nav_fb'))}${navA('fav','/favorites.html','heart',t('nav_fav'),'<em class="gn-n" id="favn" hidden>0</em>')}</div>
<div class="gn-act"><button class="tb" id="tb-ac" onclick="acct()" aria-label="${t('acct')}" title="${t('acct')}">${ic('user',21)}</button></div></nav><button class="gn-tab" id="gntab" aria-label="${t('nav_label')}" title="${t('nav_label')}"><i></i></button>`);
document.body.insertAdjacentHTML('beforeend',`
<div class="lb" id="lb" hidden onclick="lbClose()"><button class="x lbx" aria-label="✕">✕</button><button class="nv l" onclick="event.stopPropagation();lbGo(RT?1:-1)" aria-label="‹">‹</button><button class="nv r" onclick="event.stopPropagation();lbGo(RT?-1:1)" aria-label="›">›</button><div id="lbc" onclick="event.stopPropagation()"></div></div>
<button class="cartbtn" onclick="openCart()" aria-label="${t('cart')}">${ic('cart',26)}<span id="cn" hidden>0</span></button>
<dialog id="dlg"><div class="dh"><h2 id="dt">${t('cart')}</h2><button class="x" onclick="dlg.close()" aria-label="✕">✕</button></div><div class="db">
 <div id="s0"></div>
 <div id="s1" hidden><div class="sum" id="sum"></div>
  <label>${t('name')}</label><input id="name" autocomplete="off">
  <div class="two"><div><label>${t('phone')}</label><input id="phone" inputmode="tel" placeholder="01xxxxxxxxx" autocomplete="off" dir="ltr"></div><div><label>${t('email')}</label><input id="email" type="email" autocomplete="off" dir="ltr"></div></div>
  <label>${t('gov')}</label><input id="gov" autocomplete="off"><label>${t('addr')}</label><input id="addr" autocomplete="off">
  <label>${t('notes')}</label><textarea id="notes" rows="2"></textarea>
  <div class="err" id="e1"></div><div class="row"><button class="ghost" onclick="show(0)">${t('tocart')}</button><button onclick="next()">${t('tonext')}</button></div></div>
 <div id="s2" hidden><div class="sum" id="sum2"></div><p><b>${t('payhint')}</b></p><label>${t('paychoose')}</label>
  <div class="pays"><div class="pay on" id="p-instapay" onclick="setPay('instapay')"><b>${t('ip')}</b><div class="num" id="n-ip"></div></div><div class="pay" id="p-vodafone" onclick="setPay('vodafone')"><b>${t('vf')}</b><div class="num" id="n-vf"></div></div></div>
  <p><a class="btn" target="_blank" rel="noopener" href="#" onclick="this.href=waUrl()">${t('wa')}</a></p><label>${t('rcpt')}</label><input type="file" id="rc" accept="image/*"><div class="err" id="e2"></div>
  <div class="row"><button class="ghost" onclick="show(1)">${t('back')}</button><button id="go" onclick="submitOrder()">${t('confirm')}</button></div></div>
 <div id="s3" hidden class="ok"><div class="okic">${ic('check',64)}</div><h3>${t('dtitle')}</h3><p>${t('onum')}: <b id="oid"></b><br>${t('dmsg')}</p><div class="row"><a class="btn ghost" href="/profile.html">${t('track')}</a><button onclick="dlg.close()">${t('ok')}</button></div></div>
</div></dialog>
<dialog id="ldlg"><div class="dh"><h2>${t('lg_title')}</h2><button class="x" onclick="ldlg.close()" aria-label="✕">✕</button></div><div class="db">
 <p style="margin-top:0">${t('lg_need')}</p>
 <button class="gl" id="gl" onclick="gLogin()">${GI}<span>${t('lg_g')}</span></button>
 <button class="fbl" id="fbl" onclick="fbLogin()">${FBI}<span>${t('lg_f')}</span></button>
 <form id="devf" class="dev" hidden onsubmit="return devLogin(event)"><small>${t('lg_dev')}</small><input id="dn" placeholder="${t('name')}"><input id="de" type="email" placeholder="${t('email')}" dir="ltr"><button>${t('signin')}</button></form>
 <div class="err" id="le"></div></div></dialog>
<dialog id="sdlg"><div class="dh"><h2>${t('st_title')}</h2><button class="x" onclick="sdlg.close()" aria-label="✕">✕</button></div><div class="db">
 <label>${t('st_lang')}</label><div class="seg" data-k="lang"><button data-v="ar">العربية</button><button data-v="en">English</button></div>
 <label>${t('st_theme')}</label><div class="seg" data-k="theme"><button data-v="auto">${t('th_auto')}</button><button data-v="light">${t('th_light')}</button><button data-v="dark">${t('th_dark')}</button></div>
 <label>${t('st_size')}</label><div class="seg" data-k="size"><button data-v="s">${t('sz_s')}</button><button data-v="m">${t('sz_m')}</button><button data-v="l">${t('sz_l')}</button></div>
 <label>${t('st_anim')}</label><div class="seg" data-k="anim"><button data-v="on">${t('on')}</button><button data-v="off">${t('off')}</button></div>
 <div class="row"><button class="ghost" onclick="resetS()">${t('st_reset')}</button></div></div></dialog>
<div id="toast" class="toast" hidden></div>`);
const dlg=$('dlg'),ldlg=$('ldlg'),sdlg=$('sdlg'),TT4=['cart','odet','pay','done'];
/* ---------- settings logic ---------- */
function applyS(){const d=document.documentElement;d.lang=L;d.dir=RT?'rtl':'ltr';d.dataset.theme=ST.theme==='auto'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):ST.theme;d.dataset.size=ST.size;d.dataset.anim=ST.anim;
 $('tb-th').innerHTML=ic(d.dataset.theme==='dark'?'sun':'moon',21);$('tb-th').setAttribute('aria-label',t(d.dataset.theme==='dark'?'th_light':'th_dark'));
 document.querySelectorAll('.seg').forEach(s=>s.querySelectorAll('button').forEach(b=>b.classList.toggle('on',ST[s.dataset.k]===b.dataset.v)));navPlace()}
function saveS(){try{localStorage.setItem('settings',JSON.stringify(ST))}catch{}}
function setS(k,v){ST[k]=v;saveS();k==='lang'?location.reload():applyS()}
function resetS(){const lc=ST.lang!==DS.lang;ST={...DS};saveS();lc?location.reload():applyS()}
function openSettings(){applyS();sdlg.showModal()}
sdlg.addEventListener('click',e=>{const b=e.target.closest('.seg button');if(b)setS(b.parentNode.dataset.k,b.dataset.v)});
$('tb-th').onclick=()=>setS('theme',document.documentElement.dataset.theme==='dark'?'light':'dark');
applyS();
/* ---------- boot data ---------- */
const ready=(async()=>{
 const [c,p,m]=await Promise.all([fetch('/api/config').then(r=>r.json()),fetch('/api/products').then(r=>r.json()),fetch('/api/me').then(r=>r.json()).catch(()=>({user:null}))]);
 CFG=c;P=p;USER=m.user;FAVS=new Set(m.favs||[]);
 if($('brand'))$('brand').textContent=CFG.brand;updFavBadge();$('n-ip').textContent=CFG.instapay;$('n-vf').textContent=CFG.vodafone;if($('fbpage')){$('fbpage').href=CFG.fbPage;try{$('fburl').textContent=new URL(CFG.fbPage).hostname.replace('www.','')}catch{}}
 updAcct();badge();
 if(CFG.googleClientId)loadJS('https://accounts.google.com/gsi/client').then(()=>{window.gTok=google.accounts.oauth2.initTokenClient({client_id:CFG.googleClientId,scope:'openid email profile',callback:r=>{if(r&&r.access_token)api('/api/auth/google',{accessToken:r.access_token}).then(loginDone).catch(loginErr);else if(r&&r.error&&r.error!=='popup_closed')$('le').textContent=t('lg_err')}})}).catch(()=>{});
 if(CFG.facebookAppId)loadJS(`https://connect.facebook.net/${RT?'ar_AR':'en_US'}/sdk.js`).then(()=>window.FB.init({appId:CFG.facebookAppId,cookie:false,xfbml:false,version:'v19.0'})).catch(()=>{});
})();
/* ---------- account / login ---------- */
function updAcct(){const b=$('tb-ac');b.innerHTML=USER?(USER.picture?`<img src="${esc(USER.picture)}" alt="" referrerpolicy="no-referrer">`:esc((USER.name||'?').trim().charAt(0).toUpperCase())):ic('user',21)}
function acct(){USER?location.href='/profile.html':openLogin()}
async function openLogin(cb){await ready;LCB=cb||null;$('le').textContent='';$('devf').hidden=!CFG.devLogin;ldlg.showModal()}
function gLogin(){if(!CFG.googleClientId){$('le').textContent=t('lg_none_g');return}
 if(!window.gTok){$('le').textContent=t('lg_err');return}window.gTok.requestAccessToken({prompt:'select_account'})}
function fbLogin(){if(!CFG.facebookAppId){$('le').textContent=t('lg_none_f');return}
 if(!window.FB||!window.FB.login){$('le').textContent=t('lg_err');return}
 window.FB.login(r=>{if(r.authResponse)api('/api/auth/facebook',{accessToken:r.authResponse.accessToken}).then(loginDone).catch(loginErr)},{scope:'public_profile,email'})}
function loginErr(e){$('le').textContent=e&&e.code==='blocked'?t('lg_blocked'):t('lg_err')}
function devLogin(e){e.preventDefault();api('/api/auth/dev',{name:$('dn').value,email:$('de').value}).then(loginDone).catch(x=>{$('le').textContent=x.code==='blocked'?t('lg_blocked'):(x.message||t('lg_err'))});return false}
function loginDone(d){USER=d.user;updAcct();ldlg.close();const cb=LCB;LCB=null;
 fetch('/api/me').then(r=>r.json()).then(m=>{FAVS=new Set(m.favs||[])}).catch(()=>{}).then(()=>{paintHearts();if(cb)cb();else if(location.pathname.endsWith('profile.html'))location.reload()})}
async function logout(){await api('/api/auth/logout');location.href='/'}
/* ---------- cart ---------- */
function lines(){return getCart().map(i=>({p:P.find(x=>x.id===i.id),qty:i.qty})).filter(x=>x.p)}
function badge(){const n=getCart().reduce((a,i)=>a+i.qty,0);$('cn').textContent=n;$('cn').hidden=!n}
function toast(m){const e=$('toast');e.textContent=m;e.hidden=false;clearTimeout(e._t);e._t=setTimeout(()=>e.hidden=true,1800)}
function addToCart(id,qty=1){const c=getCart(),i=c.find(x=>x.id===id);i?i.qty=Math.min(50,i.qty+qty):c.push({id,qty});setCart(c);toast(t('added'))}
function chg(id,d){const c=getCart(),i=c.find(x=>x.id===id);if(i)i.qty=Math.max(1,Math.min(50,i.qty+d));setCart(c);renderCart()}
function rmv(id){setCart(getCart().filter(x=>x.id!==id));renderCart()}
function totals(){const l=lines(),sub=l.reduce((a,x)=>a+x.p.price*x.qty,0),ship=l.length?CFG.shipping:0;return{l,ship,total:sub+ship}}
function sumHtml(){const x=totals();return x.l.map(i=>`<div><span><bdi>${esc(tr(i.p,'name'))}</bdi> × ${i.qty}</span><b>${money(i.p.price*i.qty)}</b></div>`).join('')+(x.ship?`<div><span>${t('ship')}</span><b>${money(x.ship)}</b></div>`:'')+`<div><span>${t('total')}</span><b>${money(x.total)}</b></div>`}
function renderCart(){const x=totals();$('s0').innerHTML=x.l.length?x.l.map(i=>`<div class="ci"><div class="cth">${i.p.image?`<img src="${esc(i.p.image)}" alt="">`:ic('flower',26)}</div><div class="cinfo"><b><bdi>${esc(tr(i.p,'name'))}</bdi></b><div class="price">${money(i.p.price)}</div></div><div class="qc"><button onclick="chg('${i.p.id}',-1)" aria-label="−">−</button><span>${i.qty}</span><button onclick="chg('${i.p.id}',1)" aria-label="+">+</button></div><button class="x" onclick="rmv('${i.p.id}')" aria-label="✕">${ic('trash',18)}</button></div>`).join('')+`<div class="sum" style="margin-top:12px">${sumHtml()}</div><div class="row"><button class="ghost" onclick="dlg.close()">${t('keep')}</button><button onclick="go()">${t('cont')}</button></div>`:`<div class="empty">${t('emptycart')}</div><div class="row"><button onclick="dlg.close()">${t('browse')}</button></div>`}
function show(n){[0,1,2,3].forEach(i=>$('s'+i).hidden=i!==n);$('dt').textContent=t(TT4[n]);if(n===0)renderCart();if(n===1)$('sum').innerHTML=sumHtml();if(n===2)$('sum2').innerHTML=sumHtml()}
async function openCart(){await ready;show(0);if(!dlg.open)dlg.showModal()}
function go(){USER?show(1):openLogin(()=>show(1))}
function next(){let e='';
 if($('name').value.trim().length<3)e=t('e_name');
 else if(!/^01[0125]\d{8}$/.test($('phone').value.trim()))e=t('e_phone');
 else if($('email').value.trim()&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test($('email').value.trim()))e=t('e_mail');
 else if(!$('gov').value.trim()||$('addr').value.trim().length<8)e=t('e_addr');
 $('e1').textContent=e;if(!e)show(2)}
function setPay(m){pay=m;['instapay','vodafone'].forEach(k=>$('p-'+k).classList.toggle('on',k===m))}
function waUrl(){
 const en=L==='en',x=totals(),v=i=>$(i).value.trim(),A=(a,e)=>en?e:a,email=v('email');
 const msg=[`🛍️ *${A('طلب جديد','New order')} - ${CFG.brand}*`,'',
  `👤 *${A('بيانات العميل','Customer')}*`,`${A('الاسم','Name')}: ${v('name')}`,`${A('الموبايل','Mobile')}: ${v('phone')}`,...(email?[`${A('الإيميل','Email')}: ${email}`]:[]),'',
  `📦 *${A('المنتجات','Items')}*`,...x.l.map(i=>`• ${i.p.name} × ${i.qty} = ${money(i.p.price*i.qty)}`),'',
  `${A('الشحن','Shipping')}: ${money(x.ship)}`,`💰 *${A('الإجمالي','Total')}: ${money(x.total)}*`,`💳 ${A('الدفع','Payment')}: ${pay==='instapay'?t('ip'):t('vf')}`,'',
  `📍 *${A('العنوان','Address')}*`,`${v('gov')} - ${v('addr')}`,...(v('notes')?['',`📝 ${A('ملاحظات','Notes')}: ${v('notes')}`]:[])].join('\n');
 const num=String(CFG.whatsapp||'').replace(/\D/g,'').replace(/^0(?=1)/,'20');
 return `https://api.whatsapp.com/send?phone=${num}&text=${encodeURIComponent(msg)}`}
async function submitOrder(){
 if(!$('rc').files[0]){$('e2').textContent=t('e_rc');return}
  const f=new FormData();f.append('items',JSON.stringify(getCart()));f.append('lang',L);
 [['name','name'],['phone','phone'],['email','email'],['governorate','gov'],['address','addr'],['notes','notes']].forEach(([k,i])=>f.append(k,$(i).value));
 f.append('method',pay);f.append('receipt',$('rc').files[0]);
 $('go').disabled=true;$('e2').textContent='';
 try{const r=await fetch('/api/orders',{method:'POST',body:f}),d=await r.json().catch(()=>({}));
  if(r.status===401){USER=null;updAcct();openLogin(()=>{});throw new Error(t('lg_need'))}
  if(!r.ok)throw new Error(RT?(d.error||t('e_gen')):t('e_gen'));
  $('oid').textContent=d.id;setCart([]);['name','phone','email','gov','addr','notes','rc'].forEach(i=>$(i).value='');show(3);
 }catch(e){$('e2').textContent=e.message}
 $('go').disabled=false}
/* ---------- favorites (قلوب) + best seller badge + shared product card ---------- */
const fmtN=n=>n>=1e6?(n/1e6).toFixed(1).replace(/\.0$/,'')+'M':n>=1e3?(n/1e3).toFixed(1).replace(/\.0$/,'')+'K':String(n||0);
const heartHtml=p=>`<button class="heart" type="button" data-id="${esc(p.id)}" onclick="event.stopPropagation();toggleFav('${esc(p.id)}')" aria-pressed="false" aria-label="${t('like')}" title="${t('like')}">${ic('heart',17)}<span class="hn">${fmtN(p.hearts)}</span></button>`;
const bestHtml=()=>`<span class="best">${ic('star',14)}<span>${t('best')}</span></span>`;
function updFavBadge(){const e=$('favn');if(!e)return;const n=USER?FAVS.size:0;e.hidden=!n;e.textContent=n;navPlace()}
function paintHearts(){
 document.querySelectorAll('.heart[data-id]').forEach(b=>{
  const id=b.dataset.id,p=P.find(x=>x.id===id),on=!!USER&&FAVS.has(id),n=b.querySelector('.hn');
  b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',t(on?'unlike':'like'));b.title=t(on?'unlike':'like');
  if(n&&p)n.textContent=fmtN(p.hearts)});
 updFavBadge()}
function popHeart(id){document.querySelectorAll(`.heart[data-id="${id}"]`).forEach(b=>{b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');setTimeout(()=>b.classList.remove('pop'),700)})}
async function toggleFav(id){await ready;if(!USER){openLogin(()=>setFav(id,true));return}setFav(id,!FAVS.has(id))}
async function setFav(id,on){
 const p=P.find(x=>x.id===id);if(!p)return;
 const was=FAVS.has(id),h=p.hearts||0;
 on?FAVS.add(id):FAVS.delete(id);p.hearts=Math.max(0,h+(on===was?0:on?1:-1));paintHearts();if(on)popHeart(id);
 try{const d=await api('/api/favs/'+encodeURIComponent(id)+'/toggle',{on});FAVS=new Set(d.favs);p.hearts=d.hearts}
 catch(e){was?FAVS.add(id):FAVS.delete(id);p.hearts=h;if(e.message==='login'){USER=null;FAVS=new Set();updAcct();openLogin(()=>setFav(id,true))}else toast(t('e_gen'))}
 paintHearts();document.dispatchEvent(new CustomEvent('favchange',{detail:{id,on:FAVS.has(id)}}))}
const cardHtml=(p,i)=>{const rv=p.reviews||[],avg=rv.length?Math.round(rv.reduce((a,r)=>a+r.rating,0)/rv.length):0;
 return `<article class="card" style="--d:${(i%4)*.08}s" onclick="location.href='/product.html?id=${esc(p.id)}'"><div class="ph">${p.image?`<img src="${esc(p.image)}" alt="${esc(tr(p,'name'))}" loading="lazy">`:ic('flower',64)}${p.best?bestHtml():''}${heartHtml(p)}</div><div class="cb"><h3><a href="/product.html?id=${esc(p.id)}" style="color:inherit;text-decoration:none">${esc(tr(p,'name'))}</a></h3><p>${esc(tr(p,'desc'))}</p><div class="price">${money(p.price)}</div>${rv.length?`<div class="st">${'★'.repeat(avg)} <small>(${rv.length})</small></div>`:''}<button onclick="event.stopPropagation();addToCart('${esc(p.id)}')">${t('add')}</button></div></article>`};
function observeCards(){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
 document.querySelectorAll('.card:not(.in),.fb-card:not(.in)').forEach(c=>io.observe(c))}
/* ---------- lightbox (shared: product, feedback) ---------- */
let LL=[],li=0,tx=0;
const mhtml=(m,big)=>m.type==='video'?`<video src="${esc(m.url)}" ${big?'controls autoplay':'muted'} playsinline></video>`:`<img src="${esc(m.url)}" alt="">`;
function lbOpen(l,i){LL=l;li=i;if(!LL.length)return;lbR();$('lb').hidden=false;document.querySelectorAll('.nv').forEach(b=>b.hidden=LL.length<2)}
function lbR(){$('lbc').innerHTML=mhtml(LL[li],true)}
function lbClose(){$('lb').hidden=true;$('lbc').innerHTML=''}
function lbGo(d){li=(li+d+LL.length)%LL.length;lbR()}
$('lb').addEventListener('touchstart',e=>tx=e.touches[0].clientX,{passive:true});
$('lb').addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>60&&LL.length>1)lbGo((d>0)===RT?1:-1)});
document.addEventListener('keydown',e=>{if($('lb').hidden)return;if(e.key==='Escape')lbClose();if(e.key==='ArrowLeft')lbGo(RT?1:-1);if(e.key==='ArrowRight')lbGo(RT?-1:1)});
/* ---------- banner behaviour: sliding highlight, compact on scroll ---------- */
function navPlace(first){
 const w=$('gnl'),ind=$('gnind');if(!w||!ind)return;
 const a=w.querySelector('.gn-i.on');if(!a){ind.style.opacity='0';return}
 const put=el=>{ind.style.width=el.offsetWidth+'px';ind.style.transform=`translateX(${el.offsetLeft}px)`};
 ind.style.opacity='1';
 let from=null;if(first){try{const k=sessionStorage.getItem('gnk');if(k&&k!==NAVON)from=w.querySelector(`.gn-i[data-k="${k}"]`)}catch{}}
 if(from){ind.style.transition='none';put(from);void ind.offsetWidth;ind.style.transition='';requestAnimationFrame(()=>requestAnimationFrame(()=>put(a)))}else put(a)}
navPlace(true);try{sessionStorage.setItem('gnk',NAVON)}catch{}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>navPlace());
addEventListener('resize',()=>navPlace());addEventListener('load',()=>navPlace());
/* banner: closes when scrolling down; comes back on hover / click / scroll up / focus */
{const nv=$('gnav'),tab=$('gntab');let ly=scrollY,acc=0,hold=false,tm=0;
 const hide=()=>{if(hold||nv.matches(':focus-within')||document.querySelector('dialog[open]'))return;nv.classList.add('hide');tab.classList.add('on')};
 const show=()=>{nv.classList.remove('hide');tab.classList.remove('on')};
 const sc=()=>{const y=scrollY,d=y-ly;ly=y;nv.classList.toggle('sm',y>24);
  if(y<=24){acc=0;show();return}
  if(Math.sign(d)!==Math.sign(acc))acc=0;acc+=d;
  if(acc>40&&y>120){acc=0;hide()}else if(acc<-6){acc=0;show();hold=false}};
 addEventListener('scroll',sc,{passive:true});sc();
 const peek=()=>{clearTimeout(tm);show();hold=true};
 const leave=()=>{clearTimeout(tm);if(scrollY>120)tm=setTimeout(()=>{hold=false;if(!nv.matches(':hover,:focus-within'))hide()},1100);else hold=false};
 [nv,tab,$('gnhot')].forEach(e=>{if(!e)return;e.addEventListener('mouseenter',peek);e.addEventListener('mouseleave',leave)});
 tab.addEventListener('click',()=>{peek();hold=true;clearTimeout(tm)});
 nv.addEventListener('click',()=>{hold=true;clearTimeout(tm)});
 nv.addEventListener('focusin',show);
 document.addEventListener('touchstart',e=>{if(!nv.contains(e.target)&&!tab.contains(e.target))hold=false},{passive:true})}

/* ---------- استكمال الطلب: بيتحفظ على جهاز العميل لحد ما يأكده ---------- */
(()=>{
 const KEY='checkoutDraft',F=['name','phone','email','gov','addr','notes'];
 const get=()=>{try{const d=JSON.parse(localStorage.getItem(KEY));return d&&Date.now()-d.at<7*864e5?d:null}catch{return null}};
 const save=()=>{try{const d={at:Date.now(),pay};F.forEach(i=>d[i]=$(i).value);localStorage.setItem(KEY,JSON.stringify(d))}catch{}};
 const drop=()=>{try{localStorage.removeItem(KEY)}catch{}const b=$('resume');if(b)b.remove()};
 const resume=()=>{const d=get();if(!d||!getCart().length)return drop();F.forEach(i=>$(i).value=d[i]||'');setPay(d.pay||'instapay');if(!$('dlg').open)$('dlg').showModal();show(2)};
 const button=()=>{if($('resume')||!get())return;const b=document.createElement('button');b.id='resume';b.type='button';b.textContent=L==='en'?'Complete your order':'كمّل طلبك';
  b.style.cssText='position:fixed;bottom:16px;inset-inline-start:16px;z-index:50';b.onclick=resume;document.body.appendChild(b)};
 const show0=show;
 show=n=>{show0(n);if(n===2){save();button()}if(n===3)drop()};
 const set0=setPay;
 setPay=m=>{set0(m);if(get())save()};
 let tries=0;
 const wait=setInterval(()=>{
  if($('dlg')&&CFG.brand&&P.length){clearInterval(wait);if(get()&&getCart().length){button();resume()}}
  else if(++tries>50)clearInterval(wait)},200);
})();
