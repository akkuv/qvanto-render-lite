
const API=(window.QVANTO_API_BASE != null ? window.QVANTO_API_BASE : (location.protocol==='https:' ? location.origin : 'http://localhost:8080')).replace(/\/$/,'');
let token=localStorage.getItem('qv_token')||''; let refreshToken=localStorage.getItem('qv_refresh_token')||''; let refreshInFlight=null;
let user=JSON.parse(localStorage.getItem('qv_user')||'null');
let state={page:'home',products:[],allProducts:[],productTotal:0,productHasMore:false,productPageSize:24,vendors:[],auctions:[],rfqs:[],cart:[],orders:[],wishlist:[],selected:null,selectedVendorId:null,selectedVendor:null,q:'',cat:'All',subcat:'All',section:'All',brand:'All',color:'All',size:'All',sort:'pop',priceMax:100000,brandsSel:[],ratingOnly:false,inStockOnly:false,verifiedOnly:false,searchIds:null,searchQuery:'',adPlacements:[],recentlyViewed:JSON.parse(localStorage.getItem('qv_recent')||'[]'),detailTab:'Description',detailColor:'Black',detailVariant:'Standard',detailPhoto:0,detailQuestions:[],compare:[],adminTab:'overview',adminQ:'',adminPage:1,opsTab:'support',loaded:false,loadError:null,discoverIndex:0,lastOrder:null,loginTab:'password',otpSent:false,otpMobile:'',devOtp:'',otpProvider:'',otpMode:'',otpSentMsg:'',accountTab:'orders',addresses:[],loyalty:null,rewards:[],loyaltyHistory:[],notifications:[],supportThread:null,supportOpenId:null,trackingId:null,tracking:null,cms:null,catalog:null,returnPolicy:null,subPlans:[],mySubs:[],myBilling:[],affiliate:null,deliveryProductId:null,checkout:{promoCode:'',giftCardCode:'',usePoints:false,quote:null,quoteError:'',useNewAddress:false,selectedAddressId:null,form:null,saveAddress:true},reviewRating:5,pages:[],selectedPage:'privacy',selectedSection:null,evidence:{ticket:[],return:[],reply:[],review:[]},emailChange:null,phoneChange:null};
const $=s=>document.querySelector(s);
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function safeData(v){if(typeof v==='string')return esc(v); if(Array.isArray(v))return v.map(safeData); if(v&&typeof v==='object'){const o={}; for(const k of Object.keys(v))o[k]=safeData(v[k]); return o;} return v;}
function closeToast(){const t=$('#toast'); if(t) t.innerHTML='';}
function formError(id,msg,focusEl){ const el=document.getElementById(id); if(el){ el.textContent=msg||''; el.setAttribute('role','alert'); } document.querySelectorAll('[aria-invalid="true"]').forEach(x=>x.removeAttribute('aria-invalid')); if(focusEl){ focusEl.setAttribute('aria-invalid','true'); try{ focusEl.focus(); }catch(e){} } }
function toast(m,type='success',opts={}){
  const t=$('#toast'); if(!t) return;
  opts=opts||{};
  const action=opts.actionLabel?'<button type="button" class="toast-action" id="toastAction">'+esc(opts.actionLabel)+'</button>':'';
  t.innerHTML='<div class="toast '+(type==='error'?'error':type==='info'?'info':'success')+'" role="'+(type==='error'?'alert':'status')+'">'+icon(type==='error'?'alert':'check')+'<span class="toast-msg">'+esc(m)+'</span>'+action+'<button type="button" class="toast-close" aria-label="Dismiss notification" onclick="closeToast()">×</button></div>';
  if(action){ const b=document.getElementById('toastAction'); if(b) b.onclick=()=>{ closeToast(); try{ if(opts.onAction) opts.onAction(); }catch(e){} }; }
  clearTimeout(window._t); window._t=setTimeout(()=>{const el=$('#toast'); if(el) el.innerHTML='';}, opts.duration || (type==='error'?5200: opts.actionLabel?7000:2600));
}
function money(n){return '₹'+Math.round(Number(n)||0).toLocaleString('en-IN');}
async function refreshStorefrontToken(){
  if(refreshInFlight) return refreshInFlight;
  const rt=refreshToken||localStorage.getItem('qv_refresh_token')||'';
  refreshInFlight=(async()=>{ try{ const c=new AbortController(); const t=setTimeout(()=>c.abort(),12000); const r=await fetch(API+'/api/auth/refresh',{method:'POST',credentials:'include',signal:c.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify(rt?{refreshToken:rt}:{})}); clearTimeout(t); if(!r.ok) return false; const d=await r.json(); if(!d||!d.token) return false; token=d.token; if(d.refreshToken) refreshToken=d.refreshToken; localStorage.setItem('qv_token',token); return true; }catch(e){ return false; } finally{ refreshInFlight=null; } })();
  return refreshInFlight;
}
async function api(path,opts={}){
  const {timeout=15000, headers:extraHeaders, ...fetchOpts}=opts||{};
  for(let attempt=0;attempt<2;attempt++){
    const headers={'Content-Type':'application/json',...(extraHeaders||{})}; if(token) headers.Authorization='Bearer '+token;
    const ctrl=new AbortController(); const timer=setTimeout(()=>ctrl.abort(),timeout);
    let r; try{ r=await fetch(API+path,{...fetchOpts,headers,credentials:'include',signal:ctrl.signal}); }catch(e){ clearTimeout(timer); if(e&&e.name==='AbortError') throw new Error('Request timed out. Please retry.'); throw new Error('Network error. Check your connection and retry.'); } clearTimeout(timer);
    const txt=await r.text(); let data; try{data=JSON.parse(txt)}catch(e){data=txt}
    if(r.ok) return safeData(data);
    if(r.status===401 && attempt===0 && !['/api/auth/login','/api/auth/register','/api/auth/refresh'].includes(path)){ if(await refreshStorefrontToken()) continue; }
    throw new Error((data&&(data.message||data.error))||txt||('HTTP '+r.status));
  }
}
async function rawGet(path){const c=new AbortController(); const t=setTimeout(()=>c.abort(),12000); try{const r=await fetch(API+path,{credentials:'include',signal:c.signal}); const txt=await r.text(); if(!r.ok) throw new Error('HTTP '+r.status); return JSON.parse(txt);}catch(e){throw new Error(e.name==='AbortError'?'Request timed out':'Network error');}finally{clearTimeout(t);}}
function setAuth(t,u,rt){token=t;user=u;localStorage.setItem('qv_token',t);localStorage.setItem('qv_user',JSON.stringify(u)); if(rt) refreshToken=rt; }
async function logout(){try{await api('/api/auth/logout',{method:'POST',body:JSON.stringify({refreshToken:refreshToken||localStorage.getItem('qv_refresh_token')||''})});}catch(e){} token='';refreshToken='';user=null;localStorage.removeItem('qv_token');localStorage.removeItem('qv_refresh_token');localStorage.removeItem('qv_user');toast('Logged out');go('home');}
function requireLogin(msg){toast(msg||'Please login');location.href='/login/?next='+encodeURIComponent((location.pathname||'/')+(location.search||''));}
function accountAction(){ if(user) go('account'); else location.href='/login/'; }
function isVendorUser(){ return !!user && String(user.role||'').toLowerCase()==='vendor'; }
function vendorOnlyGate(label){ return '<div class="wrap">'+crumb(label)+pageHead(label,'Vendor workspace feature')+'<div class="surface empty-state"><div class="empty-icon-badge">'+icon('shield')+'</div><h2>Vendor access required</h2><p class="muted">The '+label+' module is available only to verified Qvanto vendors. Sign in with a vendor account or open Vendor Studio.</p><div class="actions" style="justify-content:center"><a class="btn gold" href="/login/?next=%2Faccount">Vendor login</a><a class="btn ghost" href="/vendor/">Vendor Studio</a><button class="btn ghost" type="button" onclick="go(\'home\')">Back to Home</button></div></div></div>'; }

const iconPaths={alert:'<path d="M12 3 2 21h20z"/><path d="M12 9v5M12 17h.01"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',user:'<circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',cart:'<path d="M3 5h2l2.4 10h10.7l2-7H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',heart:'<path d="M20.8 4.8c-2-2-5.3-1.8-7.3.2L12 6.5l-1.5-1.5c-2-2-5.3-2.2-7.3-.2-2.2 2.1-2.1 5.6.1 7.7l8.7 8.1 8.7-8.1c2.2-2.1 2.3-5.6.1-7.7Z"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',home:'<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/>',play:'<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/>',truck:'<path d="M2 5h12v13H2zM14 9h4l4 5v4h-8"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/>',shield:'<path d="M12 3 21 7v6c0 5-6 8-9 9-3-1-9-4-9-9V7z"/><path d="m8 12 3 3 5-6"/>',moon:'<path d="M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11Z"/>',filter:'<path d="M3 6h18M7 12h10M10 18h4"/>',back:'<path d="M15 5 8 12l7 7"/>',compare:'<path d="M4 6h15m-3-3 3 3-3 3M20 18H5m3-3-3 3 3 3"/>',bag:'<path d="M4 7h16l-1 14H5zM8 7V5a4 4 0 0 1 8 0v2"/>',check:'<path d="m5 12 4 4L19 6"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8c-2-4-6-4-6-1s4 1 6 1c2 0 6 2 6-1s-4-3-6 1Z"/>',bell:'<path d="M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6ZM10 20a2 2 0 0 0 4 0"/>',pin:'<path d="M12 21s7-6 7-12a7 7 0 1 0-14 0c0 6 7 12 7 12Z"/><circle cx="12" cy="9" r="2.5"/>',star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9Z"/>',box:'<path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10"/>',file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',chevron:'<path d="m9 18 6-6-6-6"/>'};
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24">'+(iconPaths[k]||iconPaths.grid)+'</svg>';}
const CATEGORY_IMAGES={Electronics:'/assets/img/categories/electronics.webp',Fashion:'/assets/img/categories/fashion.webp',Beauty:'/assets/img/categories/beauty.webp','Home & Living':'/assets/img/categories/home-living.webp',Furniture:'/assets/img/categories/furniture.webp',Groceries:'/assets/img/categories/groceries.webp',Sports:'/assets/img/categories/sports.webp','Toys & Baby':'/assets/img/categories/toys-baby.webp','Books & Stationery':'/assets/img/categories/books-stationery.webp',Jewellery:'/assets/img/categories/jewellery.webp',Appliances:'/assets/img/categories/appliances.webp','Health & Wellness':'/assets/img/categories/health-wellness.webp',Automotive:'/assets/img/categories/automotive.webp'};
function categoryImage(cat){const m=(state.catalog&&state.catalog.categoryMeta&&state.catalog.categoryMeta[cat])||{}; return m.image||CATEGORY_IMAGES[cat]||'/assets/img/categories/home-living.webp';}
function hdec(s){return String(s??'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'");}
function sameText(a,b){return hdec(a)===hdec(b);}
function catalogProducts(){return (Array.isArray(state.allProducts)&&state.allProducts.length)?state.allProducts:(state.products||[]);}
function hasActiveFilters(){return state.cat!=='All'||state.subcat!=='All'||state.section!=='All'||state.brand!=='All'||state.color!=='All'||state.size!=='All'||!!state.q||(state.brandsSel&&state.brandsSel.length>0)||state.ratingOnly||state.inStockOnly||state.verifiedOnly||Number(state.priceMax)<100000;}
function photoIndex(p){return 0;}
function productPos(n){return 'center';}
function lifePos(n){return 'center';}
const COLOR_HEX_MAP={black:'#111827',white:'#f8fafc',ivory:'#f5f1e8',navy:'#1e3a5f',blue:'#2563eb',red:'#dc2626',green:'#16a34a',beige:'#d8c3a5',pink:'#ec4899',grey:'#6b7280',gray:'#6b7280',brown:'#7c4a2d',gold:'#c9a227',silver:'#9ca3af',purple:'#7c3aed',orange:'#ea580c',yellow:'#eab308',teal:'#0d9488'};
function colorHexFor(name,hex){ if(/^#[0-9a-f]{3,8}$/i.test(String(hex||''))) return hex; const k=String(name||'').toLowerCase().replace(/\s+/g,''); const hit=Object.keys(COLOR_HEX_MAP).find(x=>k.includes(x)); return hit?COLOR_HEX_MAP[hit]:'#d1c7bb'; }
function productImages(p){ if(!p) return []; const list=Array.isArray(p.images)?p.images.slice():[]; if(p.image) list.unshift(p.image); return list.map(bgUrl).filter(Boolean); }
function variantColors(p){ const out=[]; for(const v of (Array.isArray(p.variants)?p.variants:[])){ if(!v.color && !v.colorHex) continue; const key=v.color||v.colorHex; if(!out.some(x=>x.key===key)) out.push({key,color:v.color||'',hex:colorHexFor(v.color,v.colorHex)}); } return out.slice(0,6); }
function photo(p,cl='',extra=''){const imgs=productImages(p); const src=imgs.length?imgs[0]:bgUrl(categoryImage((p&&(p.cat||p.category))||'')); return '<div class="photo '+cl+'" style="background-image:url(\''+src+'\');background-size:cover;background-position:center" '+extra+'></div>';}
function life(n,cl='',extra=''){return '<div class="life '+cl+'" style="background-image:url(\''+bgUrl('/assets/img/hero/promo-banner.webp')+'\');background-size:cover;background-position:center" '+extra+'></div>';}
function starsHtml(r){const full=Math.max(0,Math.min(5,Math.round(Number(r)||0)));return '★'.repeat(full)+'☆'.repeat(5-full);}
function activeNav(p){
  if(p==='home') return state.page==='home';
  if(p==='products') return ['products','new','best','collections'].includes(state.page);
  if(p==='vendors') return ['vendors','vendorStore'].includes(state.page);
  return state.page===p;
}
function activeBottomNav(p){
  if(p==='home') return state.page==='home';
  if(p==='products') return ['products','deals','new','best','collections'].includes(state.page);
  if(p==='discover') return state.page==='discover';
  if(p==='cart') return state.page==='cart';
  if(p==='account') return state.page==='account';
  return false;
}
function renderHeader(){
  const count=(state.cart||[]).reduce((a,i)=>a+Number(i.qty||1),0);
  const menu=[['home','Shop'],['products','Categories'],['vendors','Vendors'],['discover','Discover'],['deals','Deals']]; if(isVendorUser()) menu.push(['rfq','Business'],['auctions','Exchange']);
  const ann=(state.cms&&state.cms.announcement)?'<div class="announce-strip"><strong>Qvanto</strong><span>'+esc(state.cms.announcement)+'</span></div>':'';
  document.getElementById('header').innerHTML=ann+'<div class="topbar"><button class="logo" onclick="go(\'home\')" aria-label="Qvanto home">QVANTO<small>.</small></button><nav class="menu" aria-label="Primary">'+menu.map(([p,t])=>'<button class="'+(activeNav(p)?'active':'')+'" onclick="go(\''+p+'\')" '+(activeNav(p)?'aria-current="page"':'')+'>'+t+'</button>').join('')+'</nav><div class="tools"><button class="icon-btn theme-btn" data-theme-toggle onclick="toggleTheme()" aria-label="Toggle dark mode">'+icon('moon')+'</button><button class="icon-btn" onclick="openSearchModal()" aria-label="Search">'+icon('search')+'</button><button class="icon-btn desktop-only" onclick="go(\'wishlist\')" aria-label="Saved items">'+icon('heart')+'</button><button class="icon-btn" onclick="go(\'wallet\')" aria-label="Rewards and wallet">'+icon('gift')+'</button><button class="icon-btn" onclick="accountAction()" aria-label="My account">'+icon('user')+'</button><button class="icon-btn" onclick="go(\'cart\')" aria-label="Cart">'+icon('cart')+(count?'<span class="count">'+count+'</span>':'')+'</button><button class="all-btn" onclick="go(\'support\')">Support</button></div></div>';
  const bmenu=[['home','Home','home'],['products','Categories','grid'],['discover','Discover','play'],['cart','Cart','cart'],['account','Profile','user']];
  document.getElementById('bottom').innerHTML='<div class="bottomnav">'+bmenu.map(([p,n,ic])=>'<button class="'+(activeBottomNav(p)?'active':'')+'" onclick="'+(p==='account'?'accountAction()':'go(\''+p+'\')')+'" aria-label="'+n+'">'+icon(ic)+n+'</button>').join('')+'</div>';
}
function skeleton(){
  const p=state.page;
  if(p==='detail') return '<div class="wrap" aria-busy="true"><div class="skeleton" style="width:160px;height:14px;margin-bottom:14px"></div><div class="detail-grid"><div class="skeleton" style="aspect-ratio:1.03;height:auto;border-radius:10px"></div><div><div class="skeleton" style="height:30px;width:75%"></div><div class="skeleton" style="height:44px;width:45%"></div><div class="skeleton" style="height:16px;width:60%"></div><div class="skeleton" style="height:45px;width:100%;margin-top:22px;border-radius:6px"></div></div></div></div>';
  if(['products','deals','new','best','collections','vendorStore'].includes(p)) return '<div class="wrap" aria-busy="true"><div class="skeleton" style="width:220px;height:14px"></div><div class="skeleton" style="width:320px;height:34px;margin:14px 0"></div><div class="products" style="margin-top:18px">'+Array(8).fill('<div class="skeleton" style="height:320px;border-radius:8px;margin:0"></div>').join('')+'</div></div>';
  return '<div class="wrap home-wrap" aria-busy="true"><div class="skeleton hero"></div><div class="products" style="margin-top:18px">'+Array(5).fill('<div class="skeleton card"></div>').join('')+'</div></div>';
}
function crumb(title){return '<div class="crumb"><button onclick="go(\'home\')">Home</button><span>/</span><span>'+title+'</span></div>';}
function pageHead(title,sub,extra=''){return '<div class="page-head"><div><h1>'+title+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</div>'+extra+'</div>';}
function section(title,sub,target='products',label='View all'){return '<div class="section-head"><div><h2>'+title+'</h2>'+(sub?'<p>'+sub+'</p>':'')+'</div><button class="text-link" onclick="go(\''+target+'\')">'+label+'</button></div>';}
function renderGrid(arr,opts={}){return '<div class="products">'+(arr.map((p,i)=>productCard(p,i,opts)).join('')||'')+'</div>';}
function productCard(p,i=0,opts={}){
  const id=p.id; const saved=(state.wishlist||[]).some(w=>(w.id||w)===id); const off=p.mrp>p.price?Math.round((1-p.price/p.mrp)*100):0;
  const isDealCard=state.page==='deals'||opts.deal===true;
  const isListing=['products','deals','new','best','collections','vendorStore'].includes(state.page);
  const tag=(off>0 && (isListing || isDealCard || i%5===2))?'<span class="tag sale">'+(state.page==='deals'?'−':'')+off+'% off</span>':(i===0?'<span class="tag">Bestseller</span>':'');
  const savings=(isDealCard && Number(p.mrp)>Number(p.price))?'<div class="small" style="color:var(--green);font-weight:600;margin-top:3px">You save '+money(Number(p.mrp)-Number(p.price))+'</div>':'';
  const colors=variantColors(p); const colorDots=colors.length?'<div class="card-colors" aria-label="Available colours">'+colors.map(c=>'<i style="background:'+esc(c.hex)+'" title="'+esc(c.color||'Colour')+'"></i>').join('')+'</div>':''; const subline=(p.cat||'')+(p.subcat?' · '+p.subcat:''); const prodMeta='<div class="prod-meta"><span class="ship" style="margin-top:0">✓ Free Shipping</span>'+colorDots+'</div>'+(subline?'<div class="small muted prod-subline">'+subline+'</div>':'');
  return '<article class="product-card">'+tag+'<button aria-label="Save '+(p.name||'')+'" aria-pressed="'+(saved?'true':'false')+'" data-wish="'+esc(id)+'" class="wish '+(saved?'on':'')+'" onclick="event.stopPropagation();toggleWish(\''+id+'\')">'+(saved?'♥':'♡')+'</button>'+photo(p,'prod-photo','role="button" tabindex="0" aria-label="View '+(p.name||'')+'" onclick="openProduct(\''+id+'\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();openProduct(\''+id+'\')}"')+'<div class="prod-body" onclick="openProduct(\''+id+'\')"><div class="prod-title">'+(p.name||'')+'</div><span class="money">'+money(p.price)+' <s>'+money(p.mrp)+'</s></span><div class="rating"><span class="stars">'+starsHtml(p.rating)+'</span> '+(p.rating??'')+'</div>'+savings+prodMeta+'</div></article>';
}
function sortProducts(list){const a=[...list]; if(state.sort==='priceAsc')a.sort((x,y)=>x.price-y.price); if(state.sort==='priceDesc')a.sort((x,y)=>y.price-x.price); if(state.sort==='rating')a.sort((x,y)=>y.rating-x.rating); if(state.sort==='new')a.reverse(); if(state.sort==='discount')a.sort((x,y)=>(1-x.price/x.mrp)-(1-y.price/y.mrp)); return a;}
function filteredProducts(source){
  let arr=[...((source||(hasActiveFilters()?catalogProducts():(state.products||[])))||[])];
  const nc=x=>hdec(x).toLowerCase();
  if(state.cat!=='All') arr=arr.filter(p=>sameText(p.cat,state.cat));
  if(state.subcat && state.subcat!=='All') arr=arr.filter(p=>sameText(p.subcat||'',state.subcat));
  if(state.section && state.section!=='All') arr=arr.filter(p=>sameText(p.section||'',state.section));
  if(state.brand && state.brand!=='All') arr=arr.filter(p=>sameText(p.brand||p.seller||'',state.brand));
  if(state.color && state.color!=='All') arr=arr.filter(p=>(p.variants||[]).some(v=>nc(v.color||'')===nc(state.color)));
  if(state.size && state.size!=='All') arr=arr.filter(p=>(p.variants||[]).some(v=>[ /size/i.test(v.option1Name||'')?v.option1Value:'', /size/i.test(v.option2Name||'')?v.option2Value:'' ].some(x=>nc(x)===nc(state.size))));
  if(state.q){ if(state.searchIds && state.searchQuery===state.q){ arr=arr.filter(p=>state.searchIds.has(String(p.id))); } else { const s=nc(state.q); arr=arr.filter(p=>nc((p.name||'')+' '+(p.sku||'')+' '+(p.brand||'')+' '+(p.cat||'')+' '+(p.subcat||'')+' '+(p.section||'')+' '+(p.seller||'')+' '+((p.tags||[]).join(' '))).includes(s)); } }
  if(state.priceMax<100000) arr=arr.filter(p=>Number(p.price)<=state.priceMax);
  if(state.brandsSel.length) arr=arr.filter(p=>state.brandsSel.some(b=>nc((p.seller||'')+' '+(p.name||'')).includes(nc(b))));
  if(state.ratingOnly) arr=arr.filter(p=>Number(p.rating)>=4.7);
  if(state.inStockOnly) arr=arr.filter(p=>Number(p.stock??1)>0);
  if(state.verifiedOnly) arr=arr.filter(p=>(state.vendors||[]).some(v=>sameText(v.name,p.seller)));
  return sortProducts(arr);
}
function setFilter(key,val){state[key]=val; if(key==='cat'){ state.subcat='All'; state.section='All'; state.brand='All'; state.color='All'; state.size='All'; state.q=''; closeModal(); if(!['products','deals','new','best'].includes(state.page)){ go('products'); return; } } else closeModal(); render();}
function toggleBrandFilter(brand,on){ if(on){ if(!state.brandsSel.some(b=>sameText(b,brand))) state.brandsSel.push(brand); } else { state.brandsSel=state.brandsSel.filter(b=>!sameText(b,brand)); } closeModal(); render();}
function clearFilters(){state.cat='All';state.subcat='All';state.section='All';state.brand='All';state.color='All';state.size='All';state.q='';state.priceMax=100000;state.brandsSel=[];state.ratingOnly=false;state.inStockOnly=false;state.verifiedOnly=false;state.sort='pop';closeModal();render();}
function modalSetFilter(key,val){
  state[key]=val;
  if(key==='cat'){
    state.subcat='All'; state.section='All'; state.brand='All'; state.color='All'; state.size='All'; state.q='';
    if(!['products','deals','new','best'].includes(state.page)){
      state.page='products';
      if(location.pathname!=='/products') history.pushState(null,'','/products');
    }
  }
  render();
}
function modalToggleBrandFilter(brand,on){
  if(on){ if(!state.brandsSel.includes(brand)) state.brandsSel.push(brand); }
  else { state.brandsSel=state.brandsSel.filter(b=>b!==brand); }
  render();
}
function modalClearFilters(){
  state.cat='All'; state.subcat='All'; state.section='All'; state.brand='All'; state.color='All'; state.size='All'; state.q=''; state.priceMax=100000; state.brandsSel=[]; state.ratingOnly=false; state.inStockOnly=false; state.verifiedOnly=false; state.sort='pop';
  render();
  const fb=document.querySelector('#overlay .modal .filterbox');
  if(fb) fb.outerHTML=filterPanel(true);
}
function filterPanel(inModal=false){
  const catList=(state.catalog&&Array.isArray(state.catalog.categories)&&state.catalog.categories.length)?state.catalog.categories:['Electronics','Fashion','Beauty','Home & Living','Furniture','Groceries','Sports'];
  const cats=['All',...catList];
  const _all=catalogProducts(); const brands=[...new Set(_all.map(p=>p.seller).filter(Boolean))].slice(0,6);
  const H=inModal?{set:'modalSetFilter',brand:'modalToggleBrandFilter',clear:'modalClearFilters'}:{set:'setFilter',brand:'toggleBrandFilter',clear:'clearFilters'};
  return '<div class="filterbox"><div style="display:flex;justify-content:space-between;align-items:center"><h3>Filter</h3><button class="text-link" onclick="'+H.clear+'()">Clear all</button></div>'+
  '<div class="filtergroup"><h4>Categories</h4>'+cats.map(x=>'<label><input type="radio" name="category'+(inModal?'_modal':'')+'" value="'+x+'" '+(sameText(state.cat,x)?'checked':'')+' onchange="'+H.set+'(\'cat\',this.value)">'+x+'</label>').join('')+'</div>'+
  (()=>{ const submap=(state.catalog&&state.catalog.subcategories&&typeof state.catalog.subcategories==='object')?state.catalog.subcategories:{}; const _sk=state.cat!=='All'?Object.keys(submap).find(k=>sameText(k,state.cat)):null; const pool=state.cat!=='All'?submap[_sk||state.cat]:[...new Set(Object.values(submap).flat())]; const subs=Array.isArray(pool)?pool:[]; if(!subs.length) return ''; return '<div class="filtergroup"><h4>Subcategory</h4><select class="input" aria-label="Filter by subcategory" onchange="'+H.set+'(\'subcat\',this.value)"><option value="All">All subcategories</option>'+subs.map(x=>'<option value="'+x+'" '+(sameText(state.subcat,x)?'selected':'')+'>'+x+'</option>').join('')+'</select></div>'; })()+
  (()=>{ const prods=catalogProducts(); const sections=[...new Set([...((state.catalog&&Array.isArray(state.catalog.sections))?state.catalog.sections:[]).filter(s=>s.enabled!==false).map(s=>s.title),...prods.map(p=>p.section)].filter(Boolean))]; if(!sections.length) return ''; return '<div class="filtergroup"><h4>Section</h4><select class="input" aria-label="Filter by section" onchange="'+H.set+'(\'section\',this.value)"><option value="All">All sections</option>'+sections.map(x=>'<option value="'+x+'" '+(sameText(state.section,x)?'selected':'')+'>'+x+'</option>').join('')+'</select></div>'; })()+
  (()=>{ const prods=catalogProducts(); const brands=[...new Set(prods.map(p=>p.brand||p.seller).filter(Boolean))]; if(!brands.length) return ''; return '<div class="filtergroup"><h4>Product brand</h4><select class="input" aria-label="Filter by product brand" onchange="'+H.set+'(\'brand\',this.value)"><option value="All">All brands</option>'+brands.map(x=>'<option value="'+x+'" '+(sameText(state.brand,x)?'selected':'')+'>'+x+'</option>').join('')+'</select></div>'; })()+
  (()=>{ const prods=catalogProducts(); const colors=[...new Set(prods.flatMap(p=>(p.variants||[]).map(v=>v.color)).filter(Boolean))]; if(!colors.length) return ''; return '<div class="filtergroup"><h4>Colour</h4><select class="input" aria-label="Filter by colour" onchange="'+H.set+'(\'color\',this.value)"><option value="All">All colours</option>'+colors.map(x=>'<option value="'+x+'" '+(sameText(state.color,x)?'selected':'')+'>'+x+'</option>').join('')+'</select></div>'; })()+
  (()=>{ const prods=catalogProducts(); const sizes=[...new Set(prods.flatMap(p=>(p.variants||[]).flatMap(v=>[ /size/i.test(v.option1Name||'')?v.option1Value:'', /size/i.test(v.option2Name||'')?v.option2Value:'' ])).filter(Boolean))]; if(!sizes.length) return ''; return '<div class="filtergroup"><h4>Size</h4><select class="input" aria-label="Filter by size" onchange="'+H.set+'(\'size\',this.value)"><option value="All">All sizes</option>'+sizes.map(x=>'<option value="'+x+'" '+(sameText(state.size,x)?'selected':'')+'>'+x+'</option>').join('')+'</select></div>'; })()+
  '<div class="filtergroup"><h4>Price Range</h4><label>₹0 – '+money(state.priceMax)+'</label><input type="range" min="0" max="100000" step="500" value="'+state.priceMax+'" aria-label="Maximum price" oninput="document.getElementById(\'pl-price\').textContent=money(this.value)" onchange="'+H.set+'(\'priceMax\',Number(this.value))"><label id="pl-price">Up to '+money(state.priceMax)+'</label></div>'+
  '<div class="filtergroup"><h4>Brand / Seller</h4>'+(brands.map(b=>'<label><input type="checkbox" value="'+b+'" '+(state.brandsSel.some(x=>sameText(x,b))?'checked':'')+' onchange="'+H.brand+'(this.value,this.checked)">'+b+'</label>').join('')||'<p class="muted small">Sellers loading</p>')+'</div>'+
  '<div class="filtergroup"><h4>Rating</h4><label><input type="checkbox" '+(state.ratingOnly?'checked':'')+' onchange="'+H.set+'(\'ratingOnly\',this.checked)"> <span class="stars">★★★★</span> &amp; up</label></div>'+
  '<div class="filtergroup"><h4>Availability</h4><label><input type="checkbox" '+(state.inStockOnly?'checked':'')+' onchange="'+H.set+'(\'inStockOnly\',this.checked)"> In stock</label></div>'+
  '<div class="filtergroup"><h4>Vendor</h4><label><input type="checkbox" '+(state.verifiedOnly?'checked':'')+' onchange="'+H.set+'(\'verifiedOnly\',this.checked)"> Verified vendors</label></div></div>';
}
function closeModal(){const o=document.getElementById('overlay'); if(o) o.innerHTML='';}
function openFilters(){const o=document.getElementById('overlay'); o.innerHTML='<div class="modalback" onclick="if(event.target===this)closeModal()"><div class="modal" role="dialog" aria-modal="true" aria-label="Filters"><div class="modalhead"><h2>Filters</h2><button class="close" onclick="closeModal()" aria-label="Close">×</button></div>'+filterPanel(true)+'<div class="actions"><button class="btn gold" onclick="closeModal()">Apply filters</button></div></div></div>';}
var _suggestTimer=null,_suggestSeq=0,_suggestLast='';
function openSearchModal(){const o=document.getElementById('overlay'); o.innerHTML='<div class="modalback" onclick="if(event.target===this)closeModal()"><div class="modal" role="dialog" aria-modal="true" aria-label="Search Qvanto"><div class="modalhead"><h2>Search Qvanto</h2><button class="close" onclick="closeModal()" aria-label="Close">×</button></div><form class="search-form" style="width:100%;border-radius:7px" onsubmit="event.preventDefault();searchStore(this.q.value);closeModal()"><input name="q" placeholder="Products, brands and categories…" aria-label="Search products" autocomplete="off" oninput="searchSuggest(this.value)" autofocus><button type="submit" aria-label="Search">'+icon('search')+'</button></form><div id="searchSuggestBox" class="suggest-box" role="listbox" aria-label="Search suggestions" aria-live="polite"></div><h3>Popular searches</h3><div class="choices">'+['Headphones','Fashion','Furniture','Beauty'].map(x=>'<button class="choice" onclick="state.q=\''+x+'\';state.cat=\'All\';closeModal();go(\'products\')">'+x+'</button>').join('')+'</div></div></div>';}
async function searchStore(q){
  const term=String(q||'').trim(); state.q=term; state.cat='All'; state.searchIds=null; state.searchQuery=term;
  if(term){ try{ const res=await api('/api/search/opensearch?q='+encodeURIComponent(term)+'&size=50',{timeout:8000}); if(res && Array.isArray(res.products)){ state.searchIds=new Set(res.products.map(x=>String(x.id))); state.searchSource='opensearch'; } }catch(e){ state.searchSource='local'; } }
  go('products');
}
function searchSuggest(q){
  clearTimeout(_suggestTimer); const box=document.getElementById('searchSuggestBox'); if(!box) return;
  const term=String(q||'').trim();
  if(term.length<1){ _suggestLast=''; _suggestSeq++; box.innerHTML=''; return; }
  if(term===_suggestLast) return;
  // Debounce so a burst of keystrokes issues a single request; stale responses are discarded by sequence check.
  _suggestTimer=setTimeout(async()=>{
    const seq=++_suggestSeq; _suggestLast=term;
    box.setAttribute('aria-busy','true');
    box.innerHTML='<div class="suggest-skeleton" aria-hidden="true"><div class="skeleton" style="height:34px;border-radius:7px"></div><div class="skeleton" style="height:34px;border-radius:7px"></div></div>';
    try{
      const [d, os] = await Promise.all([api('/api/search/suggest?q='+encodeURIComponent(term),{timeout:8000}), api('/api/search/opensearch?q='+encodeURIComponent(term)+'&size=5',{timeout:8000}).catch(()=>null)]);
      if(seq!==_suggestSeq || _suggestLast!==term) return;
      const list=[...((d&&d.suggestions)||[])]; if(os && Array.isArray(os.products)) for(const hit of os.products){ if(!hit || !hit.id) continue; if(!list.some(x=>x.type==='product' && String(x.productId)===String(hit.id))) list.push({type:'product',productId:hit.id,label:hit.name||String(hit.id),category:hit.cat||'Product',price:hit.price||0}); }
      box.innerHTML=list.map(x=>{
        if(x.type==='product') return '<button type="button" class="suggest-item" role="option" onclick="closeModal();openProduct(\''+esc(String(x.productId||''))+'\')"><span>'+icon('search')+'</span><span>'+esc(x.label)+'</span><small>'+esc(x.category||'Product')+' · '+money(x.price||0)+'</small></button>';
        if(x.type==='category') return '<button type="button" class="suggest-item" role="option" onclick="state.q=\'\';state.cat=\''+esc(String(x.value).replace(/'/g,"\\'"))+'\';closeModal();go(\'products\')"><span>'+icon('grid')+'</span><span>'+esc(x.label)+'</span><small>Category</small></button>';
        return '<button type="button" class="suggest-item" role="option" onclick="state.q=\''+esc(String(x.value).replace(/'/g,"\\'"))+'\';state.cat=\'All\';closeModal();go(\'products\')"><span>'+icon('store')+'</span><span>'+esc(x.label)+'</span><small>Brand / Seller</small></button>';
      }).join('')||'<p class="small muted suggest-empty">No matches for “'+esc(term)+'” — try another keyword.</p>';
    }catch(e){ if(seq===_suggestSeq) box.innerHTML='<p class="small muted suggest-empty">Suggestions unavailable right now.</p>'; }
    finally{ if(box) box.removeAttribute('aria-busy'); }
  },280);
}
function openProduct(id){state.selected=id; state.detailPhoto=0; state.detailTab='Description'; const rv=(state.recentlyViewed||[]).filter(x=>x!==id); rv.unshift(id); state.recentlyViewed=rv.slice(0,10); localStorage.setItem('qv_recent',JSON.stringify(state.recentlyViewed)); go('detail');}
function setDetailPhoto(i){state.detailPhoto=i; const _ps=catalogProducts(); const p=_ps.find(x=>x.id===state.selected)||_ps[0]; const el=document.getElementById('main-product-photo'); if(el && p){ const vs=(Array.isArray(p.variants)&&p.variants.length)?p.variants:[]; const sv=vs.find(v=>String(v.id)===String(state.detailVariant))||vs[0]; const media=[]; if(sv&&sv.image){const vi=bgUrl(sv.image); if(vi) media.push(vi);} for(const u of productImages(p)) if(u&&!media.includes(u)) media.push(u); if(media.length){ el.style.backgroundImage='url(\''+media[i%media.length]+'\')'; el.style.backgroundSize='cover'; el.style.backgroundPosition='center'; } else { el.style.backgroundImage='url(\''+bgUrl(categoryImage(p.cat||''))+'\')'; el.style.backgroundSize='cover'; el.style.backgroundPosition='center'; } } document.querySelectorAll('.thumbs .thumb').forEach((t,idx)=>t.classList.toggle('active',idx===i));}
async function toggleWish(id){
  if(!user){requireLogin('Login to use wishlist');return;}
  const list=Array.isArray(state.wishlist)?state.wishlist:[];
  const idx=list.findIndex(w=>(w.id||w)===id);
  const wasSaved=idx>=0;
  const prev=list.slice();
  // Optimistic UI: update the heart and local state immediately, roll back only if the API rejects.
  if(wasSaved) state.wishlist=list.filter((w,i)=>i!==idx);
  else { const prod=catalogProducts().find(p=>p.id===id)||{id}; state.wishlist=[...list,prod]; }
  const paint=(on)=>{ document.querySelectorAll('[data-wish="'+String(id).replace(/"/g,'\\"')+'"]').forEach(b=>{ b.classList.toggle('on',on); b.textContent=on?'♥':'♡'; b.setAttribute('aria-pressed',on?'true':'false'); }); };
  paint(!wasSaved);
  if(wasSaved && state.page==='wishlist'){ const btn=document.querySelector('[data-wish="'+String(id).replace(/"/g,'\\"')+'"]'); const card=btn&&btn.closest('.product-card'); if(card) card.remove(); }
  try{
    if(wasSaved) await api('/api/wishlist/'+encodeURIComponent(id),{method:'DELETE'});
    else await api('/api/wishlist',{method:'POST',body:JSON.stringify({productId:id})});
    if(wasSaved){
      toast('Removed from wishlist','success',{actionLabel:'Undo',duration:7000,onAction:()=>{ if(!(state.wishlist||[]).some(w=>(w.id||w)===id)){ toggleWish(id).then(()=>{ if(state.page==='wishlist') render(); }); } }});
    } else toast('Saved to wishlist');
    if(state.page==='wishlist'){ const wrap=document.querySelector('#main .wrap'); if(wrap && !(state.wishlist||[]).length) render(); }
  }catch(e){
    state.wishlist=prev; paint(wasSaved); toast(e.message||'Could not update wishlist');
    if(state.page==='wishlist') render();
  }
}
function addCompare(id){ if(!state.compare.includes(id)){ state.compare.push(id); if(state.compare.length>3) state.compare.shift(); } toast('Added to compare'); go('compare'); }
async function loadAll(){
  let productFailed=false;
  const paged=api('/api/products?page=1&pageSize='+state.productPageSize)
    .then(async d=>{
      state.products=d.products||[];
      state.productTotal=d.total!=null?Number(d.total):state.products.length;
      state.productHasMore=!!d.hasMore;
      state.loadError=null;
      if(state.productTotal>state.products.length){
        try{ const all=await api('/api/products?page=1&pageSize=100'); state.allProducts=all.products||state.products.slice(); }
        catch(e){ state.allProducts=state.products.slice(); }
      } else { state.allProducts=state.products.slice(); }
    })
    .catch(e=>{
      productFailed=true;
      state.loadError=e.message||'Failed to load products';
      if(!state.products) state.products=[];
      if(!state.allProducts||!state.allProducts.length) state.allProducts=state.products.slice();
    });
  const requests=[
    api('/api/cms').then(v=>{state.cms=v;}, ()=>{}),
    api('/api/shipping-policy').then(v=>{state.shippingPolicy=v;}, ()=>{}),
    api('/api/catalog').then(v=>{state.catalog=v;}, ()=>{}),
    rawGet('/api/pages').then(v=>{state.pages=v||[];}, ()=>{state.pages=state.pages||[];}),
    api('/api/returns/policy').then(v=>{state.returnPolicy=v;}, ()=>{}),
    api('/api/ads/placements').then(v=>{state.adPlacements=v||[];}, ()=>{state.adPlacements=state.adPlacements||[];}),
    api('/api/vendors').then(v=>{state.vendors=v||[];}, ()=>{state.vendors=state.vendors||[];})
  ];
  if(isVendorUser()){
    requests.push(api('/api/auctions').then(v=>{state.auctions=v||[];}, ()=>{state.auctions=state.auctions||[];}));
    requests.push(api('/api/rfq').then(v=>{state.rfqs=v||[];}, ()=>{state.rfqs=state.rfqs||[];}));
  } else {state.auctions=[]; state.rfqs=[];}
  if(token){
    requests.push(api('/api/cart').then(c=>{state.cart=c.items||[];}, ()=>{if(!state.cart) state.cart=[];}));
    requests.push(api('/api/wishlist').then(v=>{state.wishlist=v||[];}, ()=>{if(!state.wishlist) state.wishlist=[];}));
    requests.push(api('/api/orders').then(v=>{state.orders=v||[];}, ()=>{if(!state.orders) state.orders=[];}));
    requests.push(loadAccountExtras());
  } else {
    state.wishlist=[]; state.orders=[]; state.addresses=[]; state.loyalty=null; state.rewards=[]; state.loyaltyHistory=[]; state.notifications=[];
    const gt=guestToken(); state.cart=[];
    if(gt) requests.push(api('/api/cart/guest?token='+encodeURIComponent(gt)).then(c=>{state.cart=c.items||[];}, ()=>{state.cart=[];}));
  }
  void productFailed;
  await Promise.all([paged, ...requests]);
  state.loaded=true;
}
function guestToken(){ try{ return localStorage.getItem('qv_guest_token')||''; }catch(e){ return ''; } }
function setGuestToken(t){ try{ if(t) localStorage.setItem('qv_guest_token',t); else localStorage.removeItem('qv_guest_token'); }catch(e){} }
async function loadAccountExtras(){
  if(!token) return;
  await Promise.all([
    api('/api/addresses').then(v=>{state.addresses=v||[];}, ()=>{state.addresses=state.addresses||[];}),
    api('/api/loyalty/account').then(v=>{state.loyalty=v;}, ()=>{}),
    api('/api/loyalty/rewards').then(v=>{state.rewards=v||[];}, ()=>{state.rewards=state.rewards||[];}),
    api('/api/loyalty/history').then(v=>{state.loyaltyHistory=v||[];}, ()=>{state.loyaltyHistory=state.loyaltyHistory||[];}),
    api('/api/notifications').then(v=>{state.notifications=v||[];}, ()=>{state.notifications=state.notifications||[];}),
    api('/api/notifications/preferences').then(v=>{state.notifPrefs=v||{};}, ()=>{state.notifPrefs=state.notifPrefs||{EMAIL:true,IN_APP:true};}),
    api('/api/recovery/me').then(v=>{state.recovery=v;}, ()=>{state.recovery=state.recovery||null;}),
    api('/api/subscriptions/plans').then(v=>{state.subPlans=v||[];}, ()=>{state.subPlans=state.subPlans||[];}),
    api('/api/subscriptions/me').then(v=>{state.mySubs=v||[];}, ()=>{state.mySubs=state.mySubs||[];}),
    api('/api/subscriptions/billing').then(v=>{state.myBilling=v||[];}, ()=>{state.myBilling=state.myBilling||[];}),
    api('/api/affiliates/me').then(v=>{state.affiliate=v;}, ()=>{state.affiliate=null;})
  ]);
}
function retryLoad(){state.loaded=false;state.loadError=null;render();}
const STORE_ROUTES=['home','products','deals','new','best','detail','cart','checkout','confirmation','account','tracking','wallet','wishlist','vendors','vendorStore','discover','collections','compare','page','section','auctions','rfq','support'];
const ACCOUNT_TABS=['orders','profile','addresses','rewards','offers','notifications','support'];
function routeSegments(){
  const raw=(location.pathname||'/').replace(/^\/+|\/+$/g,'');
  if(!raw) return [];
  return raw.split('/').map(seg=>{ try{ return decodeURIComponent(seg); }catch(e){ return seg; } });
}
function migrateLegacyHash(){
  const rawHash=(location.hash||'').replace(/^#\/?/,'');
  if(!rawHash || rawHash==='/') return false;
  let hashPath=rawHash, hashQuery='';
  const qi=rawHash.indexOf('?'); if(qi>=0){ hashPath=rawHash.slice(0,qi); hashQuery=rawHash.slice(qi); }
  hashPath=hashPath.replace(/^\/+|\/+$/g,'');
  if(!hashPath) return false;
  if(hashPath==='home') hashPath='';
  const target='/' + hashPath.split('/').filter((x,i)=>i===0||x!=='').map(seg=>{ try{ return encodeURIComponent(decodeURIComponent(seg)); }catch(e){ return encodeURIComponent(seg); } }).join('/');
  const search=hashQuery || location.search || '';
  history.replaceState(null,'',target + search);
  return true;
}
function parseRoute(){
  const parts=routeSegments();
  let page=parts[0]||'home';
  if(page==='index.html') page='home';
  state.page=page;
  if(page==='detail') state.selected=parts[1]||state.selected||'';
  else if(page==='vendorStore') state.selectedVendorId=parts[1]||state.selectedVendorId||'';
  else if(page==='tracking') state.trackingId=parts[1]||state.trackingId||'';
  else if(page==='support') state.supportOpenId=parts[1]||null;
  else if(page==='page') state.selectedPage=parts[1]||'privacy';
  else if(page==='section') state.selectedSection=parts[1]||state.selectedSection||'';
  else if(page==='account'){
    const t=parts[1]||'orders';
    if(ACCOUNT_TABS.includes(t)){ state.accountTab=t; state.focusOrderId=null; }
    else { state.accountTab='orders'; state.focusOrderId=t; }
  } else if(['cart','home','products','deals','new','best','checkout','confirmation','vendors','discover','collections','compare','wallet','wishlist','auctions','rfq'].includes(page)){ state.focusOrderId=null; }
  return page;
}
function parseHash(){ return parseRoute(); }
function cleanPathForState(){
  const p=state.page||'home';
  if(p==='home') return '/';
  if(p==='detail') return '/detail/'+encodeURIComponent(state.selected||'');
  if(p==='vendorStore') return state.selectedVendorId?'/vendorStore/'+encodeURIComponent(state.selectedVendorId):'/vendors';
  if(p==='tracking') return state.trackingId?'/tracking/'+encodeURIComponent(state.trackingId):'/account';
  if(p==='support') return state.supportOpenId?'/support/'+encodeURIComponent(state.supportOpenId):'/support';
  if(p==='page') return '/page/'+encodeURIComponent(state.selectedPage||'privacy');
  if(p==='section') return state.selectedSection?'/section/'+encodeURIComponent(state.selectedSection):'/products';
  if(p==='account'){ const t=ACCOUNT_TABS.includes(state.accountTab)?state.accountTab:'orders'; return t==='orders'?'/account':'/account/'+t; }
  return '/'+encodeURIComponent(p);
}
function go(p){if(!p)return; state.page=p; if(p==='home') state.q=''; if(p!=='deals' && state.sort==='discount') state.sort='pop'; if(p==='deals'||p==='new'||p==='best'){ state.q=''; state.cat='All'; state.subcat='All'; state.section='All'; state.brand='All'; state.color='All'; state.size='All'; state.brandsSel=[]; state.ratingOnly=false; state.inStockOnly=false; state.verifiedOnly=false; state.priceMax=100000; } closeModal(); const target=cleanPathForState(); if(location.pathname+location.search!==target) history.pushState(null,'',target); render(); window.scrollTo(0,0);}
window.addEventListener('popstate',()=>{parseRoute(); render(); window.scrollTo(0,0);});
window.addEventListener('hashchange',()=>{ if(migrateLegacyHash()){ parseRoute(); render(); window.scrollTo(0,0); } });
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const o=document.getElementById('overlay'); if(o&&o.innerHTML.trim()) closeModal();}});
function initRoute(){migrateLegacyHash(); parseRoute(); render();}

function deviceId(){ try{ let id=localStorage.getItem('qv_device_id'); if(!id || !/^[A-Za-z0-9_-]{6,80}$/.test(id)){ id='dev-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10); localStorage.setItem('qv_device_id',id); } return id; }catch(e){ return 'dev-fallback-0001'; } }
function jsq(v){ return String(v==null?'':v).replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/\r?\n/g,' '); }
function bgUrl(u){
  u=String(u==null?'':u).trim(); if(!u || /^(javascript|vbscript):/i.test(u)) return '';
  try{ return encodeURI(u).replace(/['()]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase()); }catch(e){ return ''; }
}
function cmsNav(link){
  const l=String(link==null?'products':link).trim() || 'products';
  if(l.charAt(0)==='/' || /^https?:\/\//i.test(l)){ window.location.href=l; return; }
  const raw=l.replace(/^#\/?/,''); const pg=raw.split('/')[0] || 'products';
  go(pg);
}
function heroHome(){
  const cms=state.cms||{};
  const themes=['obsidian','champagne','emerald','ivory']; const theme=themes.includes(String(cms.heroTheme||'').toLowerCase())?String(cms.heroTheme).toLowerCase():'obsidian';
  const img=bgUrl(cms.heroImage);
  const style=img?' style="background-image:linear-gradient(105deg,rgba(8,13,19,.9) 0%,rgba(8,13,19,.58) 48%,rgba(8,13,19,.2) 100%),url(\''+img+'\')"':'';
  const title=esc(cms.heroTitle||'More Than Shopping\nIt’s a Lifestyle.').replace(/\n/g,'<br>');
  const sub=esc(cms.heroSubtitle||'Discover millions of products from trusted vendors around the world.');
  const kicker=cms.heroKicker?'<div class="hero-kicker">'+esc(cms.heroKicker)+'</div>':'';
  const ctaLabel=esc(cms.heroCtaLabel||'Explore collection');
  const ctaLink=esc(jsq(cms.heroCtaLink||'products'));
  return '<section class="hero hero-theme-'+theme+(img?' hero-has-image':'')+'"'+style+'><div class="hero-copy"><div class="hero-content">'+kicker+'<h1>'+title+'</h1><p>'+sub+'</p><form class="search-form" onsubmit="event.preventDefault();searchStore(this.q.value)"><input name="q" placeholder="Search for products, brands and more…" aria-label="Search products" value="'+esc(state.q)+'"><button type="submit" aria-label="Search">'+icon('search')+'</button></form><div class="hero-cta-row"><button class="btn gold" type="button" onclick="cmsNav(\''+ctaLink+'\')">'+ctaLabel+' '+icon('chevron')+'</button><span class="hero-trust-note">'+icon('shield')+' Verified sellers · GST invoices · Easy returns</span></div></div></div><div class="hero-showcase"><div class="hero-delivery">'+icon('truck')+' <div><strong>Free Shipping</strong><span>On selected orders</span></div></div><div class="hero-highlights"><span>'+icon('shield')+' Secure checkout</span><span>'+icon('check')+' 7-day easy returns</span></div></div></section>';
}
function shippingPolicyView(){ const sp=state.shippingPolicy||{}; const freeEnabled=sp.freeShippingEnabled!==false; const threshold=Number(sp.freeThreshold!=null?sp.freeThreshold:999); const flat=Number(sp.flatFee!=null?sp.flatFee:79); return {freeEnabled,threshold,flat}; }
function shippingNote(){ const p=shippingPolicyView(); if(p.freeEnabled && p.threshold>0) return 'On eligible orders above '+money(p.threshold); if(p.flat>0) return 'Flat '+money(p.flat)+' delivery fee'; return 'Free delivery on all orders'; }
function trustStripHtml(){
  const p=shippingPolicyView();
  const item=(ic,t,d)=>'<div class="trust-item"><span class="trust-ic">'+icon(ic)+'</span><div><strong>'+t+'</strong><span>'+d+'</span></div></div>';
  return '<div class="trust-strip" aria-label="Why shop with Qvanto">'+item('truck',p.freeEnabled&&p.threshold>0?'Free & fast delivery':'Fast delivery',shippingNote())+item('shield','Secure payments','Protected checkout & COD')+item('check','Verified sellers','Quality-curated marketplace')+item('file','GST invoices','Instant printable tax invoices')+'</div>';
}
function homePromoSection(){
  const cms=state.cms||{}; if(cms.promoEnabled===false) return '';
  const fallbackBanner=(Array.isArray(cms.homeBanners)&&cms.homeBanners[0])||{};
  const eyebrow=esc(cms.promoEyebrow||'QVANTO EDIT');
  const badge=esc(cms.promoBadge||'Free shipping over ₹999');
  const title=esc(cms.promoTitle||fallbackBanner.title||'Curated brands. Verified sellers. Effortless delivery.');
  const sub=esc(cms.promoSubtitle||'Discover handpicked products with secure payments, easy returns and GST invoices.');
  const ctaLabel=esc(cms.promoCtaLabel||'Explore collections');
  const ctaLink=esc(jsq(cms.promoCtaLink||'collections'));
  const img=bgUrl(cms.promoImage);
  const style=img?' style="background-image:linear-gradient(95deg,rgba(12,18,24,.95) 0%,rgba(12,18,24,.78) 48%,rgba(12,18,24,.35) 100%),url(\''+img+'\')"':'';
  return '<section class="promo-spotlight'+(img?' has-image':'')+'"'+style+'><div class="promo-spotlight-copy"><span class="promo-eyebrow">'+eyebrow+'</span>'+(badge?'<span class="promo-badge">'+badge+'</span>':'')+'<h2>'+title+'</h2><p>'+sub+'</p><button class="btn gold" type="button" onclick="cmsNav(\''+ctaLink+'\')">'+ctaLabel+' '+icon('chevron')+'</button></div><div class="promo-spotlight-art" aria-hidden="true"><span class="ring r1"></span><span class="ring r2"></span><span class="ring r3"></span></div></section>';
}
function renderAdsSection(){
  const ads=Array.isArray(state.adPlacements)?state.adPlacements:[]; if(!ads.length) return '';
  const cards=[]; const seen=new Set();
  for(const ad of ads){ const _ap=catalogProducts(); let picks=_ap.filter(p=>String(p.vendorId||'')===String(ad.vendorId||'')); if(!picks.length) picks=_ap.slice(0,2); for(const p of picks.slice(0,2)){ const k=String(ad.id)+'-'+String(p.id); if(seen.has(k)) continue; seen.add(k); cards.push({ad,p}); if(cards.length>=6) break; } if(cards.length>=6) break; }
  if(!cards.length) return '';
  return '<section class="sponsored-section"><div class="section-head"><div><h2>Sponsored picks</h2><p>Promoted by verified sellers · campaign tracking active</p></div></div><div class="sponsored-grid">'+cards.map(({ad,p})=>'<article class="sponsored-card"><span class="sponsored-label">Sponsored</span><button class="sponsored-media" onclick="clickAd(\''+esc(jsq(String(ad.id)))+'\',\''+esc(jsq(String(p.id)))+'\')" aria-label="View '+esc(p.name||'')+'">'+photo(p,'sponsored-photo')+'</button><div class="sponsored-body"><div class="prod-title">'+esc(p.name||'')+'</div><span class="money">'+money(p.price||0)+'</span><div class="small muted">'+esc(ad.name||'Sponsored campaign')+'</div><button class="btn ghost sm" type="button" onclick="clickAd(\''+esc(jsq(String(ad.id)))+'\',\''+esc(jsq(String(p.id)))+'\')">View product</button></div></article>').join('')+'</div></section>';
}
async function trackAdImpressions(){
  const ads=Array.isArray(state.adPlacements)?state.adPlacements:[]; if(!ads.length) return;
  let seen={}; try{ seen=JSON.parse(sessionStorage.getItem('qv_ad_seen')||'{}'); }catch(e){}
  for(const ad of ads){ const id=String(ad.id||''); if(!id || seen[id]) continue; seen[id]=1; try{ await fetch(API+'/api/ads/campaigns/'+encodeURIComponent(id)+'/impression',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({visitorId:consentVisitorId()})}); }catch(e){} }
  try{ sessionStorage.setItem('qv_ad_seen',JSON.stringify(seen)); }catch(e){}
}
async function clickAd(campaignId, productId){
  try{ await fetch(API+'/api/ads/campaigns/'+encodeURIComponent(campaignId)+'/click',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({productId,visitorId:consentVisitorId()})}); }catch(e){}
  openProduct(productId);
}
function homeCategoryRail(){
  const cat=state.catalog||{}; const cats=(Array.isArray(cat.categories)&&cat.categories.length)?cat.categories:Object.keys(CATEGORY_IMAGES);
  return '<div class="catrow catrow-all">'+cats.map(c=>{ const count=catalogProducts().filter(p=>p.cat===c).length; const img=bgUrl(categoryImage(c)); return '<button class="cat-tile" onclick="setFilter(\'cat\',\''+jsq(c)+'\')"><span class="cat-tile-media"><span class="photo cat-photo" style="background-image:url(\''+img+'\');background-size:cover;background-position:center"></span></span><span class="cat-tile-label">'+c+'</span>'+(count?'<span class="cat-tile-count" aria-label="'+count+' products">'+count+'</span>':'')+'</button>'; }).join('')+'</div>';
}
function collectionBg(img){ return 'background-image:linear-gradient(180deg,rgba(9,14,20,.08) 18%,rgba(9,14,20,.82) 100%),url(\''+bgUrl(img)+'\');background-size:cover;background-position:center;background-repeat:no-repeat'; }
function homePage(){
  const p=catalogProducts();
  const cms=state.cms||{};
  const trending=p.slice(0,5);
  const dealList=p.filter(x=>Number(x.mrp)>Number(x.price)).sort((a,b)=>(1-a.price/a.mrp)-(1-b.price/b.mrp)).slice(0,5);
  const flash=dealList.length?dealList:p.slice(5,10);
  const cats=(state.catalog&&Array.isArray(state.catalog.categories)&&state.catalog.categories.length)?state.catalog.categories:Object.keys(CATEGORY_IMAGES);
  const vend=(state.vendors||[]).slice(0,12);
  const errBanner=state.loadError?'<div class="error-state" role="alert"><strong>We could not load products.</strong> <span class="muted">'+esc(state.loadError)+'</span> <button class="btn sm" onclick="retryLoad()">Retry</button></div>':'';
  const defaults=['categories','promos','trending','deals','collections','brands','discover'];
  let order=Array.isArray(cms.sectionOrder)&&cms.sectionOrder.length?cms.sectionOrder.filter(k=>defaults.includes(k)):[];
  for(const d of defaults) if(!order.includes(d)) order.push(d);
  const build=(key)=>{
    if(key==='categories') return homeCategoryRail();
    if(key==='promos') {
      const cards=[['/assets/img/promos/promo-fashion.webp','New Season Collection','Up to 50% off','Fashion'],['/assets/img/promos/promo-tech.webp','Tech for a Smarter Tomorrow','Up to 40% off','Electronics'],['/assets/img/promos/promo-home.webp','Home Makeover Sale','Up to 60% off','Furniture']];
      return homePromoSection()+'<div class="promos">'+cards.map(([img,t,sub,cat])=>'<button class="promo has-image" style="background-image:linear-gradient(90deg,rgba(10,15,22,.82) 0%,rgba(10,15,22,.28) 62%,rgba(10,15,22,.1) 100%),url(\''+bgUrl(img)+'\');background-size:cover;background-position:center" onclick="setFilter(\'cat\',\''+jsq(cat)+'\')"><h3>'+t+'</h3><small>'+sub+'</small><span>Shop now</span></button>').join('')+'</div>';
    }
    if(key==='trending') return section('Trending Products','Most loved right now','products')+renderGrid(trending);
    if(key==='deals') return section('Flash Deals','Limited-time offers','deals')+renderGrid(flash,{deal:true});
    if(key==='collections') {
      const catalogCols=(state.catalog&&Array.isArray(state.catalog.collections))?state.catalog.collections:[];
      const rawCols=catalogCols.length?catalogCols.slice(0,8).map(c=>({title:c.title||((c.category||'')+' Collection'),category:c.category||cats[0],image:c.image||categoryImage(c.category||cats[0])})):cats.slice(0,8).map(c=>({title:c+' Collection',category:c,image:categoryImage(c)}));
      return section('Curated Collections','Handpicked edits for every room and ritual','collections')+'<div class="collections">'+rawCols.map(c=>'<button class="collection has-image" style="'+collectionBg(c.image)+'" onclick="setFilter(\'cat\',\''+jsq(c.category)+'\')"><span class="collection-kicker">Curated edit</span><strong>'+c.title+'</strong><span class="collection-arrow">'+icon('chevron')+'</span></button>').join('')+'</div>';
    }
    if(key==='brands') return section('Featured Brands & Verified Vendors','Trusted marketplace partners','vendors')+'<div class="brands">'+(vend.map((v,i)=>'<button class="brandmark" style="cursor:pointer" onclick="viewVendor(\''+jsq(v.id)+'\')"><span class="brand-dot has-image" style="background-image:url(\''+bgUrl(v.bannerImage||categoryImage(v.category||''))+'\');background-size:cover;background-position:center" aria-hidden="true"></span><span>'+v.name+'</span></button>').join('')||'<span class="brandmark">QVANTO</span>')+'</div>';
    if(key==='discover') {
      const items=isVendorUser()?[['Smart Shopping','discover','/assets/img/discover/discover-home.webp'],['Business Buying','rfq','/assets/img/products/laptop-1.webp'],['Exchange & Auctions','auctions','/assets/img/products/camera-1.webp'],['Shop by Category','products','/assets/img/categories/fashion.webp']]:[['Smart Shopping','discover','/assets/img/discover/discover-home.webp'],['Shop by Category','products','/assets/img/categories/fashion.webp'],['Verified Vendors','vendors','/assets/img/vendors/soundwave.webp'],['My Wishlist','wishlist','/assets/img/products/handbag-1.webp']];
      return section('More ways to shop','Discover what makes Qvanto different','discover')+'<div class="collections discover-collections">'+items.map(([t,target,img])=>'<button class="collection has-image" style="'+collectionBg(img)+'" onclick="go(\''+target+'\')"><span class="collection-kicker">Explore</span><strong>'+t+'</strong><span class="collection-arrow">'+icon('chevron')+'</span></button>').join('')+'</div>';
    }
    return '';
  };
  setTimeout(trackAdImpressions,0);
  return '<div class="wrap home-wrap">'+heroHome()+errBanner+trustStripHtml()+order.map(build).join('')+renderAdsSection()+'</div>';
}
function listingPage(pageName){
  const titles={products:'All Products',deals:'Flash Deals',new:'New Arrivals',best:'Best Sellers'};
  let arr=pageName==='products'?filteredProducts():filteredProducts(catalogProducts());
  if(pageName==='deals'){
    arr=arr.filter(x=>Number(x.mrp)>Number(x.price) && (1-Number(x.price)/Number(x.mrp))>=0.10);
    if(state.sort==='pop'||state.sort==='discount') arr=[...arr].sort((a,b)=>(1-a.price/a.mrp)-(1-b.price/b.mrp));
  }
  if(pageName==='best' && (state.sort==='pop'||state.sort==='rating')) arr=[...arr].sort((a,b)=>b.rating-a.rating);
  if(pageName==='new' && state.sort==='pop') arr=[...arr].reverse();
  const catLabel=esc(hdec(state.cat));
  const title=state.q?'Results for “'+esc(hdec(state.q))+'”':(state.cat!=='All'?(pageName==='deals'?catLabel+' Deals':pageName==='new'?catLabel+' New Arrivals':pageName==='best'?'Best in '+catLabel:catLabel):titles[pageName]);
  let sub;
  if(pageName==='deals'){
    const maxOff=arr.length?Math.max(...arr.map(x=>Math.round((1-Number(x.price)/Number(x.mrp))*100))):0;
    sub=arr.length?(arr.length+' live deal'+(arr.length===1?'':'s')+' · save up to '+maxOff+'%'):'0 deals available in this view';
  } else if(pageName==='new') sub=arr.length+' new arrival'+(arr.length===1?'':'s')+' from verified sellers';
  else if(pageName==='best') sub=arr.length+' highest-rated product'+(arr.length===1?'':'s')+' across Qvanto';
  else sub=arr.length+' product'+(arr.length===1?'':'s')+' in the Qvanto catalog';
  const sortOpts=pageName==='deals'?[['discount','Biggest discount'],['priceAsc','Price: Low to High'],['priceDesc','Price: High to Low'],['rating','Top Rated']]:[['pop','Popularity'],['priceAsc','Price: Low to High'],['priceDesc','Price: High to Low'],['rating','Top Rated'],['new','Newest']];
  const selSort=(pageName==='deals'&&(state.sort==='pop'||!state.sort))?'discount':state.sort;
  const emptyTitle=pageName==='deals'?'No deals in this view':pageName==='new'?'No new arrivals in this view':pageName==='best'?'No best sellers in this view':'No matching products';
  const emptyText=pageName==='deals'?'Try another category or clear filters to see all live deals.':'Try another category or search.';
  const emptyBtn=pageName==='deals'?'<button class="btn" onclick="clearFilters()">Clear filters</button>':'<button class="btn" onclick="clearFilters();go(\'products\')">View all products</button>';
  const empty=state.loadError?'<div class="error-state" role="alert"><h2>We could not load products.</h2><p class="muted">'+esc(state.loadError)+'</p><button class="btn" onclick="retryLoad()">Retry</button></div>':'<div class="surface empty-state"><h2>'+emptyTitle+'</h2><p class="muted">'+emptyText+'</p>'+emptyBtn+'</div>';
  const grid=(!state.loadError&&arr.length)?renderGrid(arr):empty;
  const more=(!state.loadError&&state.productHasMore&&pageName==='products'&&!hasActiveFilters())?'<div class="load-more-wrap"><button class="btn ghost" id="loadMoreProducts" onclick="loadMoreProducts()">Load more products <span class="small muted">(showing '+state.products.length+' of '+state.productTotal+')</span></button></div>':'';
  return '<div class="wrap">'+crumb(title)+'<div class="listing">'+filterPanel()+'<div><div class="page-head"><div><h1>'+title+'</h1><p>'+sub+'</p></div><div class="sort-control"><button class="btn ghost mobile-only" onclick="openFilters()">'+icon('filter')+' Filters</button><span>Sort by</span><select id="sortSel" class="native-select" aria-label="Sort products" onchange="state.sort=this.value;render()">'+sortOpts.map(([v,l])=>'<option value="'+v+'" '+(selSort===v?'selected':'')+'>'+l+'</option>').join('')+'</select></div></div>'+grid+more+'</div></div></div>';
}
async function loadMoreProducts(){
  if(!state.productHasMore) return;
  state.productPageSize=Math.min(100,state.productPageSize+24);
  try{ const d=await api('/api/products?page=1&pageSize='+state.productPageSize); state.products=d.products||[]; state.productTotal=d.total!=null?Number(d.total):state.products.length; state.productHasMore=!!d.hasMore; state.loaded=true; render(); }
  catch(e){ toast(e.message||'Could not load more products'); }
}

async function detailPage(){
  const _dp=catalogProducts(); const p=_dp.find(x=>x.id===state.selected)||_dp[0];
  if(!p) return '<div class="wrap">'+crumb('Product')+'<div class="surface empty-state"><h2>Product unavailable</h2><p class="muted">This product could not be found.</p><div class="actions"><button class="btn gold" onclick="go(\'products\')">Browse products</button></div></div></div>';
  let reviews=[]; try{reviews=await api('/api/products/'+encodeURIComponent(p.id)+'/reviews')||[];}catch(e){}
  let questions=[]; try{questions=await api('/api/products/'+encodeURIComponent(p.id)+'/questions')||[];}catch(e){}
  state.detailQuestions=questions;
  const fallbackImg=bgUrl(categoryImage(p.cat||''));
  const saved=(state.wishlist||[]).some(w=>(w.id||w)===p.id);
  const sellerVendor=(state.vendors||[]).find(v=>v.name===p.seller);
  const variants=(Array.isArray(p.variants)&&p.variants.length)?p.variants:[];
  let selVar=null;
  if(variants.length){ selVar=variants.find(v=>String(v.id)===String(state.detailVariant))||variants[0]; if(String(state.detailVariant)!==String(selVar.id)) state.detailVariant=selVar.id; }
  const dispPrice=selVar?Number(selVar.price):Number(p.price); const dispMrp=selVar?Number(selVar.mrp):Number(p.mrp); const dispStock=selVar?Number(selVar.stock||0):Number(p.stock??1); const stockOk=dispStock>0;
  const baseImgs=productImages(p); const media=[]; if(selVar&&selVar.image){ const vi=bgUrl(selVar.image); if(vi) media.push(vi); } for(const u of baseImgs) if(u && !media.includes(u)) media.push(u);
  const gallery=[fallbackImg,fallbackImg,fallbackImg,fallbackImg];
  const hasMedia=media.length>0; const activePhoto=hasMedia?(state.detailPhoto%media.length):(state.detailPhoto%4);
  const thumbsHtml=hasMedia?media.map((u,i)=>'<button class="photo thumb '+(activePhoto===i?'active':'')+'" onclick="setDetailPhoto('+i+')" style="background-image:url(\''+u+'\');background-size:cover;background-position:center" aria-label="Product image '+(i+1)+'"></button>').join(''):gallery.map((u,i)=>'<button class="photo thumb '+(activePhoto===i?'active':'')+'" onclick="setDetailPhoto('+i+')" style="background-image:url(\''+u+'\');background-size:cover;background-position:center" aria-label="Product image '+(i+1)+'"></button>').join('');
  const mainStyle=hasMedia?'background-image:url(\''+media[activePhoto]+'\');background-size:cover;background-position:center':'background-image:url(\''+fallbackImg+'\');background-size:cover;background-position:center';
  const highlights=Array.isArray(p.highlights)?p.highlights.filter(Boolean):[]; const tags=Array.isArray(p.tags)?p.tags.filter(Boolean):[]; const specs=Array.isArray(p.specifications)?p.specifications:[];
  const returnDays=(p.returnWindowDays!=null?Number(p.returnWindowDays):Number((state.returnPolicy&&state.returnPolicy.windowDays)||7)); const returnLabel=p.returnable===false?'Non-returnable':returnDays+'-Day Easy Returns';
  const tabs=['Description','Specifications','Reviews ('+reviews.length+')','Q&A'];
  let tab='';
  if(state.detailTab.startsWith('Reviews')){
    tab=(reviews.length?reviews.map(r=>'<div class="review-item"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><strong>'+esc(r.userName||r.user||'Customer')+'</strong> <span class="stars">'+starsHtml(r.rating)+'</span> '+(r.verified?'<span class="badge-pill green">Verified purchase</span>':'')+'<span class="small muted">'+String(r.date||'').slice(0,16)+'</span></div><p style="margin:6px 0 0">'+r.comment+'</p>'+reviewMediaHtml(r)+'</div>').join(''):'<p class="muted">No reviews yet. Be the first to review this product after purchase.</p>')+reviewFormHtml(p.id);
  } else if(state.detailTab==='Specifications'){
    const rows=[];
    const add=(label,val)=>{ if(val!==undefined && val!==null && String(val).trim()!=='' && String(val)!=='undefined') rows.push([label,String(val)]); };
    add('Category',p.cat||'General'); add('Subcategory',p.subcat); add('Section',p.section); add('Brand',p.brand); add('SKU',(selVar&&selVar.sku)||p.sku); add('Seller',p.seller||''); add('Rating',(p.rating!=null?p.rating+' / 5':''));
    add('Availability',stockOk?'In stock ('+dispStock+' available)':'Out of stock'); add('HSN / SAC',p.hsn); if(p.gstRate!=null) add('GST rate',Number(p.gstRate)+'%'); add('Unit',p.unit); if(Number(p.weightGrams)>0) add('Weight',Number(p.weightGrams)+' g'); add('Dimensions',p.dimensions); add('Country of origin',p.countryOfOrigin); add('Warranty',p.warranty); add('Returns',p.returnable===false?'Non-returnable':returnDays+'-day returns'); add('Delivery','2–4 business days');
    for(const sp of specs) if(sp && sp.label) add(sp.label,sp.value);
    tab=rows.map(([l,v])=>'<div class="feature-row"><span>'+esc(l)+'</span><b>'+esc(v)+'</b></div>').join('');
  } else if(state.detailTab==='Q&A'){
    const qHtml=questions.length?questions.map(q=>'<div class="qa-item"><div class="q">Q: '+esc(q.question)+'</div>'+(q.answer?'<div class="a"><strong>Seller answer:</strong> '+esc(q.answer)+'</div>':'<div class="small muted">Awaiting seller answer</div>')+'<div class="meta">Asked by '+esc(q.userName||'Customer')+' · '+String(q.createdAt||'').slice(0,16)+'</div></div>').join(''):'<p class="muted">No questions yet. Ask the seller about this product.</p>';
    const ask=user?'<form class="review-form" onsubmit="event.preventDefault();submitProductQuestion(\''+esc(p.id)+'\')"><div class="field"><label for="pdpQuestion">Ask a question</label><textarea id="pdpQuestion" rows="3" placeholder="Ask about fit, warranty, delivery…" required></textarea></div><p class="error-note" id="qaMsg" role="alert"></p><button class="btn" type="submit">Submit question</button><p class="small muted" style="margin-top:6px">Questions appear after moderation or a verified seller answer.</p></form>':'<div class="actions"><a class="btn ghost" href="/login/?next=%2Fdetail%2F'+encodeURIComponent(p.id)+'">Login to ask a question</a></div>';
    tab='<div>'+qHtml+ask+'</div>';
  } else {
    tab='<div class="muted" style="line-height:1.7;font-size:14px">'+(p.description||('Experience the '+p.name+' from '+(p.seller||'a verified Qvanto seller')+'. Premium quality, reliable performance and thoughtful design.'))+'</div>'+(highlights.length?'<div class="pdp-highlights"><h4>Highlights</h4><ul>'+highlights.map(h=>'<li>'+esc(h)+'</li>').join('')+'</ul></div>':'')+'<ul class="pdp-assurance"><li>Verified marketplace seller</li><li>Secure payments and easy returns</li><li>Delivery in 2–4 business days</li></ul>'+(tags.length?'<div class="pdp-tags">'+tags.map(t=>'<span class="tag" style="position:static">#'+esc(t)+'</span>').join(' ')+'</div>':'');
  }
  let variantHtml='';
  if(variants.length){
    const colors=variantColors(p); let swatches='';
    if(colors.length){
      swatches='<h4>'+esc(p.variantType||'Colour')+': '+esc((selVar.color||selVar.name||'Selected'))+'</h4><div class="swatches color-swatches">'+colors.map(c=>{ const match=variants.find(v=>(v.color||v.colorHex||'')===(c.color||c.key) || (v.color||'')===(c.color||'')); const sid=match?match.id:selVar.id; return '<button class="swatch '+(String(selVar.color||'')===String(c.color||'')?'active':'')+'" style="background:'+esc(c.hex)+'" aria-label="Colour '+esc(c.color||'')+'" title="'+esc(c.color||'')+'" onclick="state.detailVariant=\''+esc(jsq(String(sid)))+'\';state.detailPhoto=0;render()"></button>'; }).join('')+'</div>';
    }
    variantHtml=swatches+'<h4>'+esc(p.variantType||'Option')+': '+esc(selVar.name)+'</h4><div class="choices">'+variants.map(v=>'<button class="choice '+(String(selVar.id)===String(v.id)?'active':'')+'" onclick="state.detailVariant=\''+esc(String(v.id))+'\';state.detailPhoto=0;render()">'+(v.colorHex?'<span class="choice-dot" style="background:'+esc(v.colorHex)+'"></span>':'')+esc(v.name)+(v.color && v.color!==v.name?' · '+esc(v.color):'')+(Number(v.price)===Number(p.price)?'':' · '+money(v.price))+((Number(v.stock)||0)<=0?' (out of stock)':'')+'</button>').join('')+'</div>';
  } else {
    variantHtml='<h4>Color: '+esc(state.detailColor)+'</h4><div class="swatches">'+[['Black','#16191b'],['Silver','#c9c5bc'],['Ivory','#eee9dd']].map(([t,c])=>'<button class="swatch '+(state.detailColor===t?'active':'')+'" style="background:'+c+'" aria-label="Color '+esc(t)+'" onclick="state.detailColor=\''+t+'\';render()"></button>').join('')+'</div><h4>Variant: '+esc(state.detailVariant)+'</h4><div class="choices">'+['Standard','With Case'].map(v=>'<button class="choice '+(state.detailVariant===v?'active':'')+'" onclick="state.detailVariant=\''+v+'\';render()">'+v+'</button>').join('')+'</div>';
  }
  const addVariant=variants.length?"'"+esc(String(selVar.id))+"'":'';
  const sellerLine='<strong>Verified Seller</strong><span>'+(p.seller||'Qvanto Seller')+' · <span class="stars">★</span> '+(p.rating||'')+'</span><div class="small muted">Verified marketplace partner</div>';
  return '<div class="wrap">'+crumb((p.cat||'Products')+(p.subcat?' / '+p.subcat:'')+(p.section?' / '+p.section:'')+' / '+(p.name||''))+
    '<div class="detail-grid"><div class="photo-gallery"><div class="thumbs">'+thumbsHtml+'</div>'+
    '<div id="main-product-photo" class="photo detail-photo" role="img" aria-label="'+esc(p.name)+'" style="'+mainStyle+'"></div></div>'+
    '<div class="detail-info"><h1>'+esc(p.name)+'</h1><div class="rating"><span class="stars">'+starsHtml(p.rating)+'</span> '+(p.rating||'')+' · '+reviews.length+' reviews · <button class="text-link" onclick="state.detailTab=\'Reviews ('+reviews.length+')\';render()">See reviews</button></div>'+
    ((p.brand||p.sku)?'<div class="pdp-brandline">'+(p.brand?'<span>Brand <strong>'+p.brand+'</strong></span>':'')+(p.sku?'<span>SKU <strong>'+esc(p.sku)+'</strong></span>':'')+'</div>':'')+
    '<div class="bigprice">'+money(dispPrice)+' '+(dispMrp>dispPrice?'<s>'+money(dispMrp)+'</s>':'')+'</div><span class="muted small">Inclusive of all taxes'+(p.gstRate!=null?' (GST '+Number(p.gstRate)+'% included)':'')+(p.hsn?' · HSN '+esc(p.hsn):'')+'</span>'+
    variantHtml+
    '<div class="divider"></div><div class="service-row"><span class="checkmark">✓</span><div><strong>'+(stockOk?'In Stock':'Out of Stock')+'</strong><p>'+(selVar&&selVar.sku?'SKU '+esc(selVar.sku)+' · ':((p.sku&&!variants.length)?'SKU '+esc(p.sku)+' · ':''))+'Free delivery in 2–4 days · <button class="text-link" onclick="openDeliveryModal(\''+esc(p.id)+'\')">Check delivery</button></p></div></div>'+
    '<div class="actions"><button class="btn" '+(stockOk?'':'disabled')+' onclick="addCart(\''+esc(p.id)+'\','+addVariant+')">Add to Cart</button><button class="btn gold" '+(stockOk?'':'disabled')+' onclick="buyNow(\''+esc(p.id)+'\','+addVariant+')">Buy Now</button></div>'+
    '<div class="actions"><button class="choice" onclick="toggleWish(\''+esc(p.id)+'\')">'+(saved?'♥ Saved':'♡ Wishlist')+'</button><button class="choice" onclick="addCompare(\''+esc(p.id)+'\')">⇄ Compare</button><button class="choice" onclick="go(\'support\')">Other sellers</button></div>'+
    (p.returnable!==false?'':'<p class="small muted" style="margin-top:8px">This item is non-returnable unless damaged or defective.</p>')+
    '</div></div>'+
    '<div class="detail-extra"><div><div class="surface"><div class="seller-row"><div class="seller-avatar">✓</div><div>'+sellerLine+'</div><div class="right">'+(sellerVendor?'<button class="btn ghost" onclick="viewVendor(\''+esc(sellerVendor.id)+'\')">Visit store</button>':'<button class="btn ghost" onclick="go(\'vendors\')">Visit store</button>')+'</div></div></div>'+
    '<div class="surface" style="margin-top:15px"><div class="tabs">'+tabs.map(t=>'<button class="tab '+(state.detailTab===t||(t.startsWith('Reviews')&&state.detailTab.startsWith('Reviews'))?'active':'')+'" onclick="state.detailTab=\''+t+'\';render()">'+t+'</button>').join('')+'</div>'+tab+'</div></div>'+
    '<div class="surface"><h2>Delivery &amp; Returns</h2>'+[['truck',shippingPolicyView().freeEnabled&&shippingPolicyView().threshold>0?'Free Delivery':'Delivery',shippingNote()],['check',returnLabel,p.returnable===false?'Final sale item':'See item-specific return policy'],['shield','100% Original Products','Seller authenticity details'],['cart','Cash on Delivery Available','Subject to pincode eligibility'],['file',p.gstRate!=null?('GST invoice · '+Number(p.gstRate)+'% included'):'GST invoice','Printable tax invoice on order confirmation']].map(([i,t,d])=>'<div class="service-row"><span class="mini-icon">'+icon(i)+'</span><div><strong>'+esc(t)+'</strong><p>'+esc(d)+'</p></div></div>').join('')+'<div class="divider"></div><h2>Customer Reviews</h2><div class="rating"><span class="stars">'+starsHtml(p.rating)+'</span> '+(p.rating||'')+' / 5</div>'+(reviews.length?'<p class="muted small">'+reviews.length+' verified review(s) for this product.</p>':'<p class="muted small">No reviews yet.</p>')+'</div></div>'+
    section('You may also like','Similar products','products')+renderGrid(catalogProducts().filter(x=>x.id!==p.id&&x.cat===p.cat).slice(0,5).concat(catalogProducts().filter(x=>x.id!==p.id&&x.cat!==p.cat)).slice(0,5).slice(0,5))+
    '</div>';
}
function openDeliveryModal(pid){
  state.deliveryProductId=pid; const o=document.getElementById('overlay');
  o.innerHTML='<div class="modalback" onclick="if(event.target===this)closeModal()"><div class="modal" role="dialog" aria-modal="true" aria-label="Check delivery"><div class="modalhead"><h2>Check delivery</h2><button class="close" onclick="closeModal()" aria-label="Close">×</button></div><div class="field"><label for="pinCheckInput">Delivery PIN code</label><input id="pinCheckInput" inputmode="numeric" maxlength="6" placeholder="e.g. 400001" onkeydown="if(event.key===\'Enter\'){event.preventDefault();runDeliveryCheck();}"></div><div class="actions"><button class="btn ghost" type="button" onclick="closeModal()">Cancel</button><button class="btn gold" type="button" onclick="runDeliveryCheck()">Check availability</button></div><div id="pinCheckResult" class="pin-result" style="display:none"></div></div></div>';
}
async function runDeliveryCheck(){
  const el=document.getElementById('pinCheckInput'); const out=document.getElementById('pinCheckResult'); const pin=(el&&el.value||'').replace(/\\D/g,'');
  if(!out) return; if(pin.length!==6){ out.style.display='block'; out.className='pin-result bad'; out.textContent='Enter a valid 6-digit PIN code.'; return; }
  out.style.display='block'; out.className='pin-result'; out.textContent='Checking delivery availability…';
  try{ const r=await api('/api/logistics/serviceability?pincode='+encodeURIComponent(pin)); out.style.display='block'; out.className='pin-result '+(r.serviceable?'ok':'bad'); out.textContent=(r.message||'')+(r.serviceable?(' · COD '+(r.cod?'available':'not available')+' · ETA '+r.etaDays+' days'):''); }
  catch(e){ out.className='pin-result bad'; out.textContent=e.message||'Could not check delivery'; }
}
async function submitProductQuestion(pid){
  const el=document.getElementById('pdpQuestion'); const msg=document.getElementById('qaMsg'); const text=(el&&el.value||'').trim();
  if(msg) msg.textContent=''; if(text.length<5){ if(msg) msg.textContent='Please write at least 5 characters.'; return; }
  try{ await api('/api/products/'+encodeURIComponent(pid)+'/questions',{method:'POST',body:JSON.stringify({question:text})}); toast('Question submitted for moderation'); if(el) el.value=''; await loadAll(); render(); }
  catch(e){ if(msg) msg.textContent=e.message||'Could not submit question'; }
}
function cartEstimate(items){
  const subtotal=(items||[]).reduce((a,i)=>a+Number(i.price||0)*Number(i.qty||1),0); const sp=shippingPolicyView(); const shipping=(sp.freeEnabled&&sp.threshold>0&&subtotal>=sp.threshold)?0:Number(sp.flat||0);
  return {subtotal,shipping,total:subtotal+shipping};
}
function checkoutQuoteSignature(){ const c=state.checkout||{}; return (state.cart||[]).map(i=>[i.cartKey||i.productId||i.id,i.qty,i.price].join(':')).join('|')+'|'+(c.promoCode||'')+'|'+(c.giftCardCode||'')+'|'+(c.usePoints?1:0); }
function recoveryOptInHtml(){
  if(!user) return '';
  const rec=(state.notifPrefs&&state.notifPrefs.recovery)||{}; const on=!!rec.EMAIL;
  return '<div class="notice small" style="margin-top:14px"><label for="recOptInEmail" style="display:flex;gap:8px;align-items:flex-start;font-weight:500"><input id="recOptInEmail" type="checkbox" '+(on?'checked':'')+' onchange="toggleRecoveryPref(\'EMAIL\',this.checked,false)"><span><strong>Email me if I leave items in my cart</strong><span class="small muted" id="recOptInLabel" style="display:block;font-weight:400">'+(on?'On — we may send cart reminders and offers by email.':'Off — no recovery emails. We only send if you opt in.')+'</span></span></label><div class="small muted" style="margin-top:6px">Manage channels and opt out anytime in <button type="button" class="text-link" onclick="state.accountTab=\'offers\';go(\'account\')">Account → Offers &amp; reminders</button>.</div></div>';
}
async function toggleRecoveryPref(channel,on,rerender=true){
  const ch=String(channel||'').toUpperCase(); const prev={...(state.notifPrefs&&state.notifPrefs.recovery)||{}};
  state.notifPrefs={...(state.notifPrefs||{}),recovery:{...prev,[ch]:!!on}};
  if(state.recovery) state.recovery.recoveryPreferences={...(state.recovery.recoveryPreferences||{}),[ch]:!!on};
  try{
    await api('/api/notifications/preferences',{method:'POST',body:JSON.stringify({channel:ch,purpose:'RECOVERY',optedIn:!!on})});
    const labels={EMAIL:'Email',SMS:'SMS',WHATSAPP:'WhatsApp',PUSH:'Push notifications',IN_APP:'In-app'}; toast((labels[ch]||ch)+' recovery messages '+(on?'enabled':'disabled'));
    if(!rerender && ch==='EMAIL'){ const lab=document.getElementById('recOptInLabel'); if(lab) lab.textContent=on?'On — we may send cart reminders and offers by email.':'Off — no recovery emails. We only send if you opt in.'; }
    if(rerender) render();
  }catch(e){
    state.notifPrefs.recovery=prev; if(state.recovery) state.recovery.recoveryPreferences={...(state.recovery.recoveryPreferences||{}),[ch]:!on};
    toast(e.message||'Could not update preference','error');
    if(rerender) render(); else if(ch==='EMAIL'){ const el=document.getElementById('recOptInEmail'); if(el) el.checked=!on; }
  }
}
function cartSummary(total,showBtn,label,action){
  const est=cartEstimate(state.cart||[]); const ship=est.shipping;
  return '<aside class="surface summary"><h2>Order Summary</h2><div class="sumrow"><span>Subtotal <small class="muted">(incl. GST)</small></span><b>'+money(total)+'</b></div><div class="sumrow"><span>Delivery</span><b>'+(ship?money(ship):'Free')+'</b></div><div class="sumrow"><span>GST</span><b>Included in prices</b></div><div class="divider"></div><div class="sumrow" style="font-size:18px"><b>Total</b><b>'+money(est.total)+'</b></div>'+(showBtn?'<button class="btn gold" onclick="'+action+'">'+label+'</button>':'<button class="btn gold" disabled>'+label+'</button>')+'<p class="demo-note">Product prices include GST. Coupons, vendor promotions, gift cards and reward points are applied at checkout.</p></aside>';
}
function cartPage(){
  const items=state.cart||[];
  const total=items.reduce((a,i)=>a+Number(i.price||0)*Number(i.qty||1),0);
  if(!items.length){
    return '<div class="wrap">'+crumb('My Cart')+pageHead('My Cart','0 items')+'<div class="surface" style="max-width:760px;margin:0 auto;text-align:center;padding:42px 22px"><div class="empty-cart-icon">'+icon('cart')+'</div><h2>Your cart is empty</h2><p class="muted">Explore products from verified vendors and add your favourites to the cart.</p><div class="actions" style="justify-content:center"><button class="btn gold" onclick="go(\'products\')">Explore products</button><button class="btn ghost" onclick="go(\'deals\')">View deals</button></div></div></div>';
  }
  const rows=items.map(it=>{const pid=it.cartKey||it.productId||it.id; const q=Number(it.qty||1); const safeKey=String(pid).replace(/\\/g,'\\\\').replace(/'/g,"\\'"); return '<div class="cartrow">'+photo(it,'photo','role="img" aria-label="'+esc(it.name)+'"')+'<div><strong>'+esc(it.name)+'</strong>'+(it.variantName?'<div class="small muted" style="margin:4px 0 0">Variant: '+esc(it.variantName)+'</div>':'')+'<div class="small muted" style="margin:5px 0">'+(it.seller||'')+'</div><div class="quantity"><button onclick="updateQty(\''+safeKey+'\','+(q-1)+')" aria-label="Decrease quantity">−</button><span>'+q+'</span><button onclick="updateQty(\''+safeKey+'\','+(q+1)+')" aria-label="Increase quantity">+</button></div></div><div class="right"><span class="money">'+money(Number(it.price||0)*q)+'</span><div><button class="text-link" onclick="removeCart(\''+safeKey+'\')">Remove</button></div></div></div>';}).join('');
  return '<div class="wrap">'+crumb('My Cart')+pageHead('My Cart',items.length+' item'+(items.length===1?'':'s')+' from verified vendors')+'<div class="cartlayout"><div class="surface">'+rows+recoveryOptInHtml()+'</div>'+cartSummary(total,true,'Proceed to Checkout',"go('checkout')")+'</div></div>';
}

function gstSplitText(o){
  const tax=Number(o&&o.tax||0); if(!(tax>0)) return '';
  const c=Number(o.cgst||0), s=Number(o.sgst||0), i=Number(o.igst||0);
  if(i>0) return ' · IGST '+money(i, true);
  if(c>0||s>0) return ' · CGST '+money(c, true)+' + SGST '+money(s, true);
  return '';
}
function consentPrefs(){ try{ const c=JSON.parse(localStorage.getItem('qv_consent')||'{}'); return {essential:true,analytics:!!c.analytics,marketing:!!c.marketing,updatedAt:c.updatedAt||''}; }catch(e){ return {essential:true,analytics:false,marketing:false,updatedAt:''}; } }
function openConsentModal(){
  const c=consentPrefs(); const ov=document.getElementById('overlay');
  ov.innerHTML='<div class="modalback" onclick="if(event.target===this)closeModal()"><div class="modal" role="dialog" aria-modal="true" aria-label="Cookie preferences"><div class="modalhead"><div><h2>Cookie &amp; privacy choices</h2><p class="small muted" style="margin:4px 0 0">Choose how Qvanto may use optional analytics and marketing technologies.</p></div><button class="close" onclick="closeModal()" aria-label="Close">×</button></div><div class="field"><label style="display:flex;align-items:flex-start;gap:9px"><input type="checkbox" checked disabled><span><strong>Essential cookies</strong><span class="small muted" style="display:block">Required for login, cart, checkout security and your saved preferences. Always on.</span></span></label></div><div class="field"><label style="display:flex;align-items:flex-start;gap:9px"><input type="checkbox" id="consentAnalytics" '+(c.analytics?'checked':'')+'><span><strong>Analytics</strong><span class="small muted" style="display:block">Helps us understand storefront usage and improve product discovery.</span></span></label></div><div class="field"><label style="display:flex;align-items:flex-start;gap:9px"><input type="checkbox" id="consentMarketing" '+(c.marketing?'checked':'')+'><span><strong>Marketing</strong><span class="small muted" style="display:block">Allows personalized offers and campaign measurement where offered.</span></span></label></div><p class="small muted">Read our <button type="button" class="text-link" onclick="closeModal();goPage(\'privacy\')">Privacy Policy</button> for how data is handled. You can change these choices any time from the footer.</p><div class="actions"><button type="button" class="btn ghost" onclick="closeModal()">Close</button><button type="button" class="btn gold" onclick="saveConsent()">Save preferences</button></div></div></div>';
}
function consentVisitorId(){ try{ let id=localStorage.getItem('qv_visitor_id'); if(!id || !/^[A-Za-z0-9_-]{6,80}$/.test(id)){ id='vis-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10); localStorage.setItem('qv_visitor_id',id); } return id; }catch(e){ return 'vis-fallback-0001'; } }
async function saveConsent(){ const analytics=!!(document.getElementById('consentAnalytics')||{}).checked, marketing=!!(document.getElementById('consentMarketing')||{}).checked; const visitorId=consentVisitorId(); try{ localStorage.setItem('qv_consent', JSON.stringify({essential:true,analytics,marketing,visitorId,updatedAt:new Date().toISOString()})); }catch(e){} try{ await api('/api/consent',{method:'POST',body:JSON.stringify({visitorId,analytics,marketing})}); }catch(e){} closeModal(); toast('Cookie preferences saved'); }
function goPage(slug){ state.selectedPage=slug||'privacy'; go('page'); }
function staticPage(){
  const slug=String(state.selectedPage||'privacy'); const pages=Array.isArray(state.pages)?state.pages:[];
  const p=pages.find(x=>String(x.slug)===slug);
  if(!p) return '<div class="wrap">'+crumb('Page')+pageHead('Page not found','This information page is not available')+'<div class="surface empty-state"><h2>Page not found</h2><p class="muted">The page “'+esc(slug)+'” does not exist or is not published.</p><div class="actions"><button class="btn gold" onclick="go(\'home\')">Go home</button><button class="btn ghost" onclick="go(\'support\')">Contact support</button></div></div></div>';
  return '<div class="wrap">'+crumb(esc(p.title||'Information'))+pageHead(esc(p.title||'Information'),esc(p.seoDescription||'Qvanto policies and customer information'))+'<div class="surface legal-page" data-slug="'+esc(slug)+'">'+(p.body||'<p class="muted">No content published yet.</p>')+'</div><div class="actions" style="margin-top:14px"><button class="btn ghost" onclick="go(\'support\')">Contact support</button><button class="btn ghost" onclick="go(\'home\')">Back to home</button></div></div>';
}
function goSection(id){ state.selectedSection=String(id||''); go('section'); }
function sectionPage(){
  const cat=state.catalog||{}; const secs=Array.isArray(cat.sections)?cat.sections:[];
  const sec=secs.find(s=>String(s.id)===String(state.selectedSection))||secs.find(s=>String(s.slug||'')===String(state.selectedSection));
  if(!sec) return '<div class="wrap">'+crumb('Section')+pageHead('Section not found','This catalogue section is unavailable')+'<div class="surface empty-state"><h2>Section not found</h2><p class="muted">The selected section could not be found.</p><div class="actions"><button class="btn gold" onclick="go(\'collections\')">Browse collections</button></div></div></div>';
  const secTitle=String(sec.title||'Section');
  const prods=catalogProducts().filter(p=>String(p.sectionId||'')===String(sec.id||'')||(!p.sectionId&&String(p.section||'')===secTitle));
  const secDesc=String(sec.description||(prods.length+' product'+(prods.length===1?'':'s')+' in this section'));
  const img=bgUrl(sec.image);
  const hero='<div class="section-hero'+(img?' has-image':'')+'"'+(img?' style="background-image:linear-gradient(105deg,rgba(11,18,26,.9),rgba(11,18,26,.45)),url(\''+img+'\')"':'')+'><div class="section-hero-icon">'+icon(sec.icon||'grid')+'</div><div><span class="collection-kicker">Qvanto section</span><h2>'+secTitle+'</h2><p>'+secDesc+'</p>'+(sec.category?'<span class="badge-pill">'+sec.category+(sec.subcategory?' · '+sec.subcategory:'')+'</span>':'')+'</div></div>';
  const grid=prods.length?renderGrid(prods):'<div class="surface empty-state"><h2>No products in this section yet</h2><p class="muted">Explore all products or browse curated collections.</p><div class="actions"><button class="btn gold" onclick="go(\'products\')">All products</button><button class="btn ghost" onclick="go(\'collections\')">Collections</button></div></div>';
  return '<div class="wrap">'+crumb(secTitle)+pageHead(secTitle,secDesc)+hero+grid+'</div>';
}

/* ---------- Evidence / attachment helpers ---------- */
function evidenceLinks(list){
  const arr=Array.isArray(list)?list:[]; if(!arr.length) return '';
  const links=arr.map(a=>{ const raw=(a&&typeof a==='object'?(a.url||''):String(a||'')).replace(/&amp;/g,'&'); if(!/^(https?:\/\/|\/)/i.test(raw)) return ''; const nm=(a&&typeof a==='object'&&a.name)?String(a.name):'Attachment'; return '<a class="evidence-link" href="'+esc(raw)+'" target="_blank" rel="noopener noreferrer">'+icon('file')+' <span>'+esc(nm)+'</span></a>'; }).join('');
  return links?'<div class="evidence-list">'+links+'</div>':'';
}
function reviewMediaHtml(r){
  const arr=Array.isArray(r&&r.images)?r.images:[]; if(!arr.length) return '';
  return '<div class="review-photos">'+arr.map(u=>{ const raw=String(u||'').replace(/&amp;/g,'&'); if(!/^(https?:\/\/|\/)/i.test(raw)) return ''; const isPdf=/\.pdf(\?|$)/i.test(raw); return '<a href="'+esc(raw)+'" target="_blank" rel="noopener noreferrer" class="review-photo" aria-label="Customer review attachment">'+(isPdf?icon('file')+'<span>PDF</span>':'<img decoding="async" src="'+esc(raw)+'" alt="Customer review photo" loading="lazy">')+'</a>'; }).join('')+'</div>';
}
function renderEvidenceFromList(kind){
  const list=state.evidence[kind]||[]; if(!list.length) return '<span class="small muted">No files attached.</span>';
  return list.map((a,i)=>'<span class="evidence-chip"><a href="'+esc(a.url||'')+'" target="_blank" rel="noopener noreferrer">'+esc(a.name||'File')+'</a><button type="button" onclick="removeEvidence(\''+kind+'\','+i+')" aria-label="Remove attachment">×</button></span>').join('');
}
function renderEvidencePreview(kind){ const box=document.getElementById(kind+'EvidencePreview'); if(box) box.innerHTML=renderEvidenceFromList(kind); }
function removeEvidence(kind, idx){ if(state.evidence&&Array.isArray(state.evidence[kind])){ state.evidence[kind].splice(idx,1); renderEvidencePreview(kind); } }
async function uploadEvidence(input, kind){
  const files=[...(input.files||[])]; if(!files.length) return; state.evidence=state.evidence||{}; state.evidence[kind]=state.evidence[kind]||[];
  if(state.evidence[kind].length+files.length>6){ toast('You can attach up to 6 files','error'); input.value=''; return; }
  try{
    for(const file of files){
      if(!/^(image\/(png|jpeg|webp)|application\/pdf)$/.test(file.type)){ toast(file.name+': only JPG, PNG, WebP or PDF allowed','error'); continue; }
      if(file.size>3*1024*1024){ toast(file.name+': file exceeds 3 MB','error'); continue; }
      const data=await new Promise((res,rej)=>{ const fr=new FileReader(); fr.onload=()=>res(String(fr.result)); fr.onerror=()=>rej(new Error('Could not read '+file.name)); fr.readAsDataURL(file); });
      const b64=data.includes(',')?data.split(',')[1]:data;
      const up=await api('/api/files',{method:'POST',body:JSON.stringify({filename:file.name,contentType:file.type,dataBase64:b64})});
      let u=up.url||''; if(u.startsWith('/api/files/')) u=API+u;
      if(u) state.evidence[kind].push({url:u,name:file.name,contentType:file.type});
    }
    renderEvidencePreview(kind); toast('Attachment uploaded');
  }catch(e){ toast(e.message||'Upload failed','error'); }
  finally{ input.value=''; }
}
function evidenceInput(kind,label){
  return '<div class="field"><label for="'+kind+'EvidenceInput">'+esc(label||'Attachments')+' <span class="hint" style="display:inline">(optional — images or PDF up to 3 MB)</span></label><div class="evidence-upload"><input class="input" type="file" id="'+kind+'EvidenceInput" accept="image/png,image/jpeg,image/webp,application/pdf" multiple onchange="uploadEvidence(this,\''+kind+'\')"><span class="hint">Attach photos of damage, invoices or documents for faster resolution.</span></div><div id="'+kind+'EvidencePreview" class="evidence-preview">'+renderEvidenceFromList(kind)+'</div></div>';
}
function evidencePayload(kind){ return (state.evidence&&Array.isArray(state.evidence[kind]))?state.evidence[kind].map(x=>({url:x.url,name:x.name,contentType:x.contentType})):[]; }
function clearEvidence(kind){ if(state.evidence&&Array.isArray(state.evidence[kind])) state.evidence[kind]=[]; renderEvidencePreview(kind); }

function starButtonsHtml(n, handler){ const cur=Number(state.reviewRating)||5; return [1,2,3,4,5].map(v=>'<button type="button" class="'+(v<=cur?'on':'')+'" onclick="'+handler+'('+v+')" aria-label="'+v+' star'+(v>1?'s':'')+'">★</button>').join(''); }
function reviewFormHtml(pid){
  if(!user) return '<div class="review-form"><p class="small muted">Purchased this product? <button class="text-link" onclick="go(\'account\')">Login</button> to write a verified review.</p></div>';
  return '<div class="review-form"><h3 style="font:600 18px Georgia,serif;margin:0 0 8px">Write a review</h3><form onsubmit="event.preventDefault();submitProductReview(\''+pid+'\')"><div class="field"><label>Your rating</label><div class="stars-input" id="pdpStars">'+starButtonsHtml(state.reviewRating,'setPdpRating')+'</div></div><div class="field"><label for="pdpReviewText">Your review</label><textarea id="pdpReviewText" rows="3" placeholder="Share your experience with this product…" required></textarea></div>'+evidenceInput('review','Review photos (optional)')+'<p class="error-note" id="pdpReviewMsg" role="alert"></p><button class="btn" type="submit">Submit review</button><p class="small muted" style="margin-top:6px">Only verified buyers can review. One review per product.</p></form></div>';
}
function setPdpRating(n){ state.reviewRating=n; const box=document.getElementById('pdpStars'); if(box) box.innerHTML=starButtonsHtml(n,'setPdpRating'); }
async function submitProductReview(pid){
  const el=document.getElementById('pdpReviewText'); const text=(el&&el.value||'').trim(); const msg=document.getElementById('pdpReviewMsg'); if(msg) msg.textContent='';
  if(!text){ if(msg) msg.textContent='Please write your review.'; return; }
  try{ await api('/api/products/'+encodeURIComponent(pid)+'/reviews',{method:'POST',body:JSON.stringify({rating:Number(state.reviewRating)||5,comment:text,images:(state.evidence.review||[]).map(x=>x.url)})}); clearEvidence('review'); toast('Review submitted'); await loadAll(); state.detailTab='Reviews'; render(); }
  catch(e){ if(msg) msg.textContent=e.message||'Could not submit review'; }
}
function setReviewStar(n){ state.reviewRating=n; const box=document.getElementById('revStars'); if(box) box.innerHTML=starButtonsHtml(n,'setReviewStar'); }
function openReviewModal(orderId){
  const o=(state.orders||[]).find(x=>x.id===orderId); if(!o) return toast('Order not found');
  const items=o.items||[]; if(!items.length) return toast('No items in this order');
  state.reviewOrderId=orderId; state.reviewProductId=items[0].productId||''; state.reviewRating=5; state.evidence.review=[];
  const overlay=document.getElementById('overlay');
  overlay.innerHTML='<div class="modalback" onclick="if(event.target===this)closeModal()"><div class="modal" style="max-width:560px" role="dialog" aria-modal="true" aria-label="Write a review"><div class="modalhead"><div><h2>Write a review</h2><p class="small muted" style="margin:4px 0 0">Order '+o.id+'</p></div><button class="close" onclick="closeModal()" aria-label="Close">×</button></div>'+
    '<form onsubmit="event.preventDefault();submitOrderReview()"><div class="field"><label for="revProduct">Product</label><select id="revProduct" class="native-select" onchange="state.reviewProductId=this.value">'+items.map(i=>'<option value="'+(i.productId||'')+'">'+(i.name||i.productId)+' (qty '+Number(i.qty||1)+')</option>').join('')+'</select></div>'+
    '<div class="field"><label>Your rating</label><div class="stars-input" id="revStars">'+starButtonsHtml(5,'setReviewStar')+'</div></div>'+
    '<div class="field"><label for="revText">Your review</label><textarea id="revText" rows="4" placeholder="What did you like or dislike?" required></textarea></div>'+evidenceInput('review','Review photos (optional)')+'<p class="error-note" id="revErr" role="alert"></p>'+
    '<div class="actions"><button type="button" class="btn ghost" onclick="closeModal()">Cancel</button><button type="submit" class="btn gold">Submit review</button></div></form></div></div>';
}
async function submitOrderReview(){
  const pid=(document.getElementById('revProduct')||{}).value||state.reviewProductId; const text=(document.getElementById('revText')||{}).value||''; const msg=document.getElementById('revErr'); if(msg) msg.textContent='';
  if(!pid){ if(msg) msg.textContent='Select a product.'; return; }
  if(!text.trim()){ if(msg) msg.textContent='Please write your review.'; return; }
  try{ await api('/api/products/'+encodeURIComponent(pid)+'/reviews',{method:'POST',body:JSON.stringify({rating:Number(state.reviewRating)||5,comment:text.trim(),images:(state.evidence.review||[]).map(x=>x.url)})}); clearEvidence('review'); closeModal(); toast('Review submitted'); await loadAll(); render(); }
  catch(e){ if(msg) msg.textContent=e.message||'Could not submit review'; }
}

/* ---------- Account actions ---------- */

const QV_CORE_PAGES=['home','products','deals','new','best','detail','cart','page','section'];
let qvPagesChunkPromise=null;
function ensurePageChunks(page){
  if(QV_CORE_PAGES.includes(page) || window.__qvPagesChunkLoaded) return Promise.resolve(true);
  if(qvPagesChunkPromise) return qvPagesChunkPromise;
  qvPagesChunkPromise=new Promise((resolve,reject)=>{
    const sc=document.createElement('script');
    sc.src='/storefront-pages.js';
    sc.onload=()=>{ window.__qvPagesChunkLoaded=true; resolve(true); };
    sc.onerror=()=>{ qvPagesChunkPromise=null; reject(new Error('Could not load page module')); };
    document.head.appendChild(sc);
  });
  return qvPagesChunkPromise;
}

async function render(){
  const main=document.getElementById('main');
  if(!main) return;
  if(!state.loaded){ main.innerHTML=skeleton(); }
  await loadAll();
  try{ await ensurePageChunks(state.page); }catch(e){ main.innerHTML='<div class="wrap"><div class="surface empty-state"><h2>Could not load this page</h2><p class="muted">Please check your connection and retry.</p><button class="btn" onclick="render()">Retry</button></div></div>'; return; }
  if(state.page==='vendorStore' && state.selectedVendorId && !state.selectedVendor){ state.selectedVendor=(state.vendors||[]).find(v=>v.id===state.selectedVendorId)||null; }
  if(state.page==='vendor') await loadInventory();
  renderHeader();
  const p=state.page;
  let html='';
  if(p==='home') html=homePage();
  else if(p==='products'||p==='deals'||p==='new'||p==='best') html=listingPage(p);
  else if(p==='detail') html=await detailPage();
  else if(p==='cart') html=cartPage();
  else if(p==='checkout'){ if(user && (state.cart||[]).length && (!state.checkout.quote || state.checkout._quoteSig!==checkoutQuoteSignature())){ try{ await fetchCheckoutQuote(); }catch(e){} } html=checkoutPage(); }
  else if(p==='confirmation') html=confirmationPage();
  else if(p==='account') html=await accountPage();
  else if(p==='tracking') html=await trackingPage();
  else if(p==='wallet') html=walletPage();
  else if(p==='wishlist') html=wishlistPage();
  else if(p==='vendors') html=vendorsPage();
  else if(p==='vendorStore') html=vendorStorePage();
  else if(p==='discover') html=discoverPage();
  else if(p==='collections') html=collectionsPage();
  else if(p==='compare') html=comparePage();
  else if(p==='page') html=staticPage();
  else if(p==='section') html=sectionPage();
  else if(p==='auctions') html=auctionsPage();
  else if(p==='rfq') html=rfqPage();
  else if(p==='support') html=await supportPage();
  else if(p==='vendor') html=vendorPage();
  else if(p==='admin') html=await adminPage();
  else if(p==='ops') html=await opsPage();
  else html='<div class="wrap">'+crumb('Not found')+'<div class="surface"><h2>Page not found</h2><button class="btn" onclick="go(\'home\')">Go home</button></div></div>';
  main.innerHTML=html;
  main.classList.remove('page-enter'); if(main.offsetWidth) main.classList.add('page-enter');
  if(p==='account'&&user){ setTimeout(loadLoyaltyBox,120); setTimeout(loadSecurityBox,120); }
}

async function doLogin(){
  const em=$('#lEmail'), pw=$('#lPass'); formError('lMsg','',null);
  if(!em.value.trim()||!pw.value){ formError('lMsg','Enter your email and password.',(!em.value.trim()?em:pw)); return; }
  try{const body={email:em.value,password:pw.value}; const gt=guestToken(); if(gt) body.guestToken=gt; const d=await api('/api/auth/login',{method:'POST',body:JSON.stringify(body)}); setAuth(d.token,d.user,d.refreshToken); setGuestToken(''); state.loaded=false; toast('Logged in'); go('home');}
  catch(e){ formError('lMsg',e.message||'Sign in failed',pw); }
}
function cleanMobile(v){ let d=String(v||'').replace(/\D/g,''); if(d.length===12&&d.startsWith('91')) d=d.slice(2); if(d.length===11&&d.startsWith('0')) d=d.slice(1); return d; }
function setLoginTab(t){ state.loginTab=t==='otp'?'otp':'password'; state.otpSentMsg=''; render(); }
async function sendLoginOtp(){
  const msg=$('#lOtpMsg'); if(msg) msg.textContent='';
  const mobile=cleanMobile(($('#lMobile')||{}).value||state.otpMobile||'');
  if(!/^[6-9]\d{9}$/.test(mobile)){ if(msg) msg.textContent='Enter a valid 10-digit Indian mobile number.'; return; }
  try{
    const r=await api('/api/auth/otp/send',{method:'POST',body:JSON.stringify({mobile})});
    state.otpMobile=mobile; state.otpSent=true; state.devOtp=r.devOtp||''; state.otpProvider=r.provider||''; state.otpMode=r.mode||'';
    state.otpSentMsg='';
    toast('OTP sent to '+mobile); render();
  }catch(e){ if(msg) msg.textContent=e.message||'Could not send OTP'; }
}
async function verifyLoginOtp(){
  const msg=$('#lOtpMsg'); if(msg) msg.textContent='';
  const otp=((($('#lOtp')||{}).value)||'').trim(), name=((($('#lOtpName')||{}).value)||'').trim();
  if(!state.otpMobile){ if(msg) msg.textContent='Request an OTP first.'; return; }
  if(!/^\d{6}$/.test(otp)){ if(msg) msg.textContent='Enter the 6-digit OTP.'; return; }
  try{
    const body={mobile:state.otpMobile,otp,name}; const gt=guestToken(); if(gt) body.guestToken=gt;
    const d=await api('/api/auth/otp/verify',{method:'POST',body:JSON.stringify(body)});
    setAuth(d.token,d.user,d.refreshToken); setGuestToken(''); state.loaded=false; toast(d.registered?'Account created & logged in':'Logged in via mobile OTP');
    state.otpSent=false; state.devOtp=''; state.otpSentMsg=''; state.loginTab='password';
    go('home');
  }catch(e){ if(msg) msg.textContent=e.message||'OTP verification failed'; }
}
async function doRegister(){
  const nameEl=$('#rName'), emEl=$('#rEmail'), phoneEl=$('#rPhone'), pwEl=$('#rPass');
  formError('rMsg','',null);
  if(!nameEl.value.trim()){ formError('rMsg','Enter your full name.',nameEl); return; }
  if(!/^\S+@\S+\.\S+$/.test(emEl.value.trim())){ formError('rMsg','Enter a valid email address.',emEl); return; }
  if(pwEl.value.length<8){ formError('rMsg','Password must be at least 8 characters.',pwEl); return; }
  const phone=cleanMobile((phoneEl||{}).value||'');
  if(phone && !/^[6-9]\d{9}$/.test(phone)){ formError('rMsg','Enter a valid 10-digit mobile number.',phoneEl); return; }
  try{const body={name:nameEl.value,email:emEl.value,password:pwEl.value}; if(phone) body.phone=phone; const gt=guestToken(); if(gt) body.guestToken=gt; const d=await api('/api/auth/register',{method:'POST',body:JSON.stringify(body)}); setAuth(d.token,d.user,d.refreshToken); setGuestToken(''); state.loaded=false; toast('Account created'); go('home');}
  catch(e){ formError('rMsg',e.message||'Could not create account',pwEl); }
}
async function addCart(productId, variantId){
  const body={productId,qty:1}; if(variantId) body.variantId=variantId;
  if(!user){
    try{ const d=await api('/api/cart/guest',{method:'POST',body:JSON.stringify({...body,guestToken:guestToken()})}); setGuestToken(d.guestToken||''); state.cart=d.items||[]; renderHeader(); toast('Added to cart'); render(); }
    catch(e){ toast(e.message||'Could not add to cart'); }
    return;
  }
  try{await api('/api/cart',{method:'POST',body:JSON.stringify(body)}); toast('Added to cart'); await loadAll(); render();}
  catch(e){toast(e.message)}
}
async function removeCart(cartKey){
  const key=cartKey||''; if(!key) return;
  if(!user){ const gt=guestToken(); if(!gt) return; try{ const d=await api('/api/cart/guest/'+encodeURIComponent(key),{method:'DELETE',headers:{'X-Guest-Token':gt}}); state.cart=d.items||[]; renderHeader(); render(); }catch(e){ toast(e.message); } return; }
  try{await api('/api/cart/'+encodeURIComponent(key),{method:'DELETE'}); await loadAll(); render();}catch(e){toast(e.message)}
}
async function updateQty(cartKey, qty){
  const key=cartKey||''; if(!key) return;
  if(qty<1) return removeCart(key);
  if(!user){ const gt=guestToken(); if(!gt) return; try{ const d=await api('/api/cart/guest/'+encodeURIComponent(key),{method:'PUT',headers:{'X-Guest-Token':gt},body:JSON.stringify({qty})}); state.cart=d.items||[]; renderHeader(); render(); }catch(e){ toast(e.message); } return; }
  try{await api('/api/cart/'+encodeURIComponent(key),{method:'PUT',body:JSON.stringify({qty})}); await loadAll(); render();}catch(e){toast(e.message)}
}
async function buyNow(productId, variantId){ await addCart(productId, variantId); go('cart'); }
async function addWish(productId){ return toggleWish(productId); }
function viewVendor(id){ state.selectedVendorId = id; state.selectedVendor = state.vendors.find(v=>v.id===id)||null; go('vendorStore'); }
let _mfaSecret='';
initRoute();

