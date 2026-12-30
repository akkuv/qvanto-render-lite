/* Lazy page chunk: account, checkout, wallet, vendor/admin/ops/storefront secondary pages — loaded on demand by storefront.js */
function checkoutError(msg){ const m=document.getElementById('ckMsg'); if(m){ m.textContent=msg; m.setAttribute('role','alert'); } toast(msg,'error'); }
const RAZORPAY_CHECKOUT_SCRIPT='https://checkout.razorpay.com/v1/checkout.js';
let _razorpayScriptPromise=null, _razorpayConfigCache=null;
function loadRazorpayScript(){
  if(window.Razorpay) return Promise.resolve(window.Razorpay);
  if(_razorpayScriptPromise) return _razorpayScriptPromise;
  _razorpayScriptPromise=new Promise((resolve,reject)=>{
    const existing=document.querySelector('script[data-razorpay-checkout]');
    const done=()=>{ if(window.Razorpay) resolve(window.Razorpay); else reject(new Error('Razorpay Checkout did not initialise. Please retry.')); };
    const fail=()=>{ _razorpayScriptPromise=null; if(existing) existing.remove(); reject(new Error('Could not load Razorpay Checkout. Check your connection and retry.')); };
    if(existing){ existing.addEventListener('load',done,{once:true}); existing.addEventListener('error',fail,{once:true}); return; }
    const s=document.createElement('script'); s.src=RAZORPAY_CHECKOUT_SCRIPT; s.async=true; s.dataset.razorpayCheckout='1';
    s.addEventListener('load',done,{once:true}); s.addEventListener('error',fail,{once:true});
    document.head.appendChild(s);
  });
  return _razorpayScriptPromise;
}
async function fetchRazorpayConfig(force=false){
  if(!force && _razorpayConfigCache && Date.now()-_razorpayConfigCache.at<60000) return _razorpayConfigCache.data;
  const data=await api('/api/payments/razorpay/config');
  _razorpayConfigCache={at:Date.now(),data}; return data;
}
async function openRazorpayCheckout(order){
  if(!order || !order.id) throw new Error('Could not find the order to pay');
  const amountPaise=Math.round(Number(order.total||0)*100);
  if(!(amountPaise>=100)) throw new Error('Order amount must be at least ₹1.00 for Razorpay');
  const cfg=await fetchRazorpayConfig(true);
  if(!cfg || !cfg.enabled || !cfg.keyId) throw new Error((cfg&&cfg.message)||'Razorpay Checkout is not configured on the server');
  await loadRazorpayScript();
  const create=await api('/api/create-order',{method:'POST',body:JSON.stringify({amount:amountPaise,currency:'INR',receipt:String(order.id)})});
  if(!create || !create.order_id) throw new Error('Could not create Razorpay order');
  return await new Promise((resolve,reject)=>{
    let settled=false;
    const fail=(err)=>{ if(settled) return; settled=true; reject(err); };
    const options={
      key:cfg.keyId, amount:create.amount, currency:create.currency||'INR', name:'Qvanto',
      description:'Order '+order.id, order_id:create.order_id,
      prefill:{ name:(user&&user.name)||'', email:(user&&user.email)||'', contact:(order.address&&order.address.phone)||(user&&user.phone)||'' },
      notes:{ orderId:order.id, qvantoOrderId:order.id },
      theme:{ color:'#b78c62' },
      handler: async function(response){
        try{
          if(!response || !response.razorpay_payment_id || !response.razorpay_order_id || !response.razorpay_signature){ fail(new Error('Payment response was incomplete. Please contact support with your order ID.')); return; }
          const verified=await api('/api/verify-payment',{method:'POST',body:JSON.stringify({razorpay_order_id:response.razorpay_order_id,razorpay_payment_id:response.razorpay_payment_id,razorpay_signature:response.razorpay_signature,orderId:order.id})});
          if(!verified || verified.success!==true){ fail(new Error((verified&&verified.message)||'Payment signature verification failed')); return; }
          if(settled) return; settled=true; resolve({verified:true,payment:verified,response});
        }catch(e){ fail(new Error(e.message||'Payment verification failed')); }
      },
      modal:{ ondismiss: function(){ fail(Object.assign(new Error('Payment cancelled. Your order is saved — use Pay now to complete payment.'),{code:'RZP_DISMISSED'})); } }
    };
    let inst;
    try{ inst=new window.Razorpay(options); }catch(e){ fail(new Error(e.message||'Could not open Razorpay Checkout')); return; }
    inst.on('payment.failed', function(resp){
      const desc=resp && resp.error && resp.error.description ? resp.error.description : 'Payment failed. Please try again.';
      try{ inst.close(); }catch(e){}
      fail(Object.assign(new Error(desc),{code:'RZP_FAILED',details:resp}));
    });
    try{ inst.open(); }catch(e){ fail(new Error(e.message||'Could not open Razorpay Checkout')); }
  });
}
function payCheckoutWithRazorpay(){ const sel=document.getElementById('ckPay'); if(sel) sel.value='RAZORPAY'; placeOrder(); }

async function fetchCheckoutQuote(){
  const c=state.checkout; c.quote=null; c.quoteError='';
  try{ c.quote=await api('/api/checkout/validate',{method:'POST',body:JSON.stringify({promoCode:c.promoCode||'',giftCardCode:c.giftCardCode||'',usePoints:!!c.usePoints})}); }
  catch(e){ c.quoteError=e.message||'Offer could not be applied'; c.quote=null; }
  c._quoteSig=checkoutQuoteSignature();
}
function checkoutDraft(k,v){ state.checkout.form=state.checkout.form||{}; state.checkout.form[k]=v; }
function captureCheckoutDraft(){
  const c=state.checkout; c.form=c.form||{};
  for(const k of ['ckName','ckPhone','ckLine1','ckCity','ckState','ckPin']){ const el=$('#'+k); if(el) c.form[k]=el.value; }
  const sv=$('#ckSave'); if(sv) c.saveAddress=sv.checked;
}
async function applyCheckoutOffers(){
  const c=state.checkout; captureCheckoutDraft();
  c.promoCode=(($('#ckPromo')||{}).value||'').trim().toUpperCase();
  c.giftCardCode=(($('#ckGift')||{}).value||'').trim().toUpperCase();
  c.usePoints=!!(($('#ckPoints')||{}).checked);
  await fetchCheckoutQuote(); render();
}
async function clearCheckoutOffers(){
  state.checkout={...state.checkout,promoCode:'',giftCardCode:'',usePoints:false,quote:null,quoteError:''};
  render();
}
function selectCheckoutAddress(id){ state.checkout.selectedAddressId=id; state.checkout.useNewAddress=false; render(); }
function useNewCheckoutAddress(){ state.checkout.useNewAddress=true; state.checkout.selectedAddressId=null; render(); }
function checkoutTotalsHtml(q,subtotal,items){
  if(!q){ const est=cartEstimate(items||state.cart||[]); return '<div class="quote-line"><span>Subtotal (incl. GST)</span><b>'+money(est.subtotal)+'</b></div><div class="quote-line"><span>Delivery</span><b>'+(est.shipping>0?money(est.shipping):'Free')+'</b></div><div class="quote-line"><span>GST</span><b>Included in prices</b></div><div class="quote-line quote-total"><span>Total</span><b>'+money(est.total)+'</b></div><p class="small muted">Product prices include GST. Coupons, vendor promotions, gift cards and reward points are applied when you click Apply offers or place the order.</p>'; }
  return '<div class="quote-line"><span>Subtotal (incl. GST)</span><b>'+money(q.subtotal)+'</b></div>'+
    (Number(q.offerDiscount)>0?'<div class="quote-line disc"><span>Offer '+esc(q.offerCode||'')+(q.offerName?' · '+esc(q.offerName):'')+'</span><b>− '+money(q.offerDiscount)+'</b></div>':'')+
    (Number(q.giftCardDiscount)>0?'<div class="quote-line disc"><span>Gift card '+esc(q.giftCardCode||'')+'</span><b>− '+money(q.giftCardDiscount)+'</b></div>':'')+
    (Number(q.pointsDiscount)>0?'<div class="quote-line disc"><span>Reward points ('+Number(q.pointsUsed||0)+' pts)</span><b>− '+money(q.pointsDiscount)+'</b></div>':'')+
    '<div class="quote-line"><span>Delivery</span><b>'+(Number(q.shipping)>0?money(q.shipping):'Free')+'</b></div>'+
    '<div class="quote-line"><span>GST (included)</span><b>'+money(q.tax)+'</b></div>'+
    '<div class="quote-line quote-total"><span>Total</span><b>'+money(q.total)+'</b></div>'+
    '<p class="small" style="color:#397047;margin:6px 0 0">You will earn '+Math.round(Number(q.total)||0)+' reward points on this order.</p>';
}
function checkoutPage(){
  if(!user) return '<div class="wrap">'+crumb('Checkout')+pageHead('Checkout','Delivery · offers · payment')+'<div class="surface empty-state"><div class="empty-icon-badge">'+icon('user')+'</div><h2>Login required</h2><p class="muted">Please login to complete your order.</p><div class="actions"><a class="btn gold" href="/login/?next=%2Fcheckout">Login</a><a class="btn ghost" href="/register/?next=%2Fcheckout">Create account</a></div></div></div>';
  const items=state.cart||[];
  if(!items.length) return '<div class="wrap">'+crumb('Checkout')+pageHead('Checkout','Delivery · offers · payment')+'<div class="surface empty-state"><div class="empty-icon-badge">'+icon('cart')+'</div><h2>Your cart is empty</h2><p class="muted">Add products to your cart before checking out.</p><div class="actions"><button class="btn gold" onclick="go(\'products\')">Explore products</button><button class="btn ghost" onclick="go(\'deals\')">View deals</button></div></div></div>';
  const c=state.checkout; const addrs=state.addresses||[]; const sub=state.loyalty||{pointsBalance:0};
  if(!addrs.length) c.useNewAddress=true;
  if(!c.useNewAddress && !c.selectedAddressId && addrs.length){ const def=addrs.find(a=>a.isDefault)||addrs[0]; c.selectedAddressId=def.id; }
  const subtotal=items.reduce((a,i)=>a+Number(i.price||0)*Number(i.qty||1),0);
  const addrList=addrs.length?'<div class="field"><label>Saved addresses</label>'+addrs.map(a=>'<label class="addr-card '+(c.selectedAddressId===a.id&&!c.useNewAddress?'selected':'')+'"><input type="radio" name="ckAddr" '+(c.selectedAddressId===a.id&&!c.useNewAddress?'checked':'')+' onchange="selectCheckoutAddress(\''+a.id+'\')"><div><div class="cell-main" style="font-weight:600">'+a.name+' '+(a.isDefault?'<span class="badge-pill green">Default</span>':'')+'</div><div class="small muted">'+a.line1+(a.line2?', '+a.line2:'')+', '+a.city+', '+a.state+' '+a.pincode+'</div><div class="small muted">'+(a.phone||'')+' · '+(a.label||'Home')+'</div></div></label>').join('')+'<button type="button" class="text-link" onclick="useNewCheckoutAddress()">+ Use a new address</button></div>':'';
  const f=c.form||{}; const fval=(k,d)=>(f[k]!==undefined?f[k]:d);
  const newAddrForm=(c.useNewAddress||!addrs.length)?'<div class="field"><label for="ckName">Full name</label><input id="ckName" value="'+esc(fval('ckName',user.name||''))+'" oninput="checkoutDraft(\'ckName\',this.value)" required></div>'+
    '<div class="field"><label for="ckPhone">Phone</label><input id="ckPhone" value="'+esc(fval('ckPhone',user.phone||''))+'" oninput="checkoutDraft(\'ckPhone\',this.value)" placeholder="10-digit mobile" inputmode="numeric"></div>'+
    '<div class="field"><label for="ckLine1">Address</label><input id="ckLine1" value="'+esc(fval('ckLine1',''))+'" oninput="checkoutDraft(\'ckLine1\',this.value)" placeholder="House, street, area" required></div>'+
    '<div class="field"><label for="ckCity">City</label><input id="ckCity" value="'+esc(fval('ckCity','Mumbai'))+'" oninput="checkoutDraft(\'ckCity\',this.value)" required></div>'+
    '<div class="field"><label for="ckState">State</label><input id="ckState" value="'+esc(fval('ckState','Maharashtra'))+'" oninput="checkoutDraft(\'ckState\',this.value)" required></div>'+
    '<div class="field"><label for="ckPin">PIN code</label><input id="ckPin" value="'+esc(fval('ckPin',''))+'" oninput="checkoutDraft(\'ckPin\',this.value)" placeholder="400001" inputmode="numeric" maxlength="6" required></div>'+
    '<label class="small" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="ckSave" '+(c.saveAddress!==false?'checked':'')+' onchange="state.checkout.saveAddress=this.checked"> Save this address to my account</label>':'';
  const q=c.quote;
  return '<div class="wrap">'+crumb('Checkout')+pageHead('Checkout','Delivery · offers · payment')+'<div class="checkout-grid"><form class="surface" onsubmit="event.preventDefault();placeOrder()"><h2>Delivery address</h2>'+addrList+newAddrForm+
  '<div class="offer-box"><h3>Offers, gift card &amp; rewards</h3><div class="offer-row"><div class="field" style="flex:1"><label for="ckPromo">Coupon or vendor promo code</label><input id="ckPromo" placeholder="e.g. SAVE10" value="'+esc(c.promoCode||'')+'" autocomplete="off"></div><div class="field" style="flex:1"><label for="ckGift">Gift card code</label><input id="ckGift" placeholder="e.g. QVANTO500" value="'+esc(c.giftCardCode||'')+'" autocomplete="off"></div></div>'+
  '<label class="small" style="display:flex;gap:6px;align-items:center;margin:6px 0 10px"><input type="checkbox" id="ckPoints" '+(c.usePoints?'checked':'')+' '+(Number(sub.pointsBalance||0)>0?'':'disabled')+'> Use reward points ('+Number(sub.pointsBalance||0).toLocaleString('en-IN')+' pts available · 10 pts = ₹1)</label>'+
  '<div class="offer-row"><button type="button" class="btn" onclick="applyCheckoutOffers()">Apply offers</button><button type="button" class="btn ghost" onclick="clearCheckoutOffers()">Clear</button></div>'+
  (c.quoteError?'<p class="error-note" role="alert">'+esc(c.quoteError)+'</p>':'')+(c.quote&&q&&Number(q.discount)>0?'<p class="small" style="color:#397047;margin:8px 0 0">Discounts applied: '+money(q.discount)+'</p>':'')+'</div>'+
  '<div class="divider"></div><h2>Payment method</h2><div class="field"><label for="ckPay">Payment method</label><select id="ckPay" class="native-select"><option value="COD">Cash on Delivery</option><option value="RAZORPAY">Razorpay — UPI / Cards / NetBanking</option><option value="UPI">UPI (demo gateway)</option><option value="CARD">Card (demo gateway)</option></select></div>'+
  '<p class="demo-note">Online payments use Razorpay Standard Checkout with server-side signature verification. COD is available on serviceable PIN codes. Demo gateway options are retained for local automated tests.</p>'+recoveryOptInHtml()+'<p id="ckMsg" class="error-note" role="alert"></p>'+
  '<div class="actions"><button class="btn ghost" type="button" onclick="go(\'cart\')">Back to cart</button><button class="btn gold" id="ckPlaceBtn" type="submit">Place order</button></div>'+
  '<button type="button" class="btn" id="rzpPayBtn" style="width:100%;margin-top:8px" onclick="payCheckoutWithRazorpay()">Pay securely with Razorpay</button></form>'+
  '<aside class="surface summary"><h2>Order Summary</h2><div style="font-size:12px;color:var(--muted);margin-bottom:8px">'+items.length+' item(s) · '+items.map(i=>Number(i.qty||1)+'× '+i.name).join(', ')+'</div>'+checkoutTotalsHtml(q,subtotal,items)+'<button type="button" class="btn gold" onclick="document.getElementById(\'ckPlaceBtn\').click()">Place order · '+money(q?q.total:cartEstimate(items).total)+'</button>'+'<button type="button" class="btn" style="margin-top:8px" onclick="payCheckoutWithRazorpay()">Pay securely with Razorpay</button><button type="button" class="btn ghost" style="margin-top:8px" onclick="go(\'cart\')">Edit cart</button></aside></div></div>';
}
function confirmationPage(){
  const o=state.lastOrder;
  const subs=(o&&o.subOrders)||[];
  return '<div class="wrap" style="max-width:720px;text-align:center;padding-top:40px"><div class="surface" style="padding:45px 22px"><div style="width:70px;height:70px;background:#dbe9dd;color:#397047;border-radius:50%;margin:0 auto 20px;display:grid;place-items:center;font-size:34px">✓</div><h1 style="font:500 35px Georgia,serif">Order Confirmed!</h1><p class="muted">Thank you for shopping with Qvanto. Your order has been placed.</p><div class="divider"></div>'+(o?'<p>Order ID <strong>'+o.id+'</strong></p><p class="muted">Status: '+o.status+' · Payment: '+(o.paymentStatus||'PENDING')+' ('+(o.paymentMethod||'COD')+')</p>'+
    '<div style="max-width:380px;margin:12px auto;text-align:left">'+
    '<div class="quote-line"><span>Subtotal (incl. GST)</span><b>'+money(o.subtotal||0)+'</b></div>'+
    (Number(o.offerDiscount)>0?'<div class="quote-line disc"><span>Offer '+esc(o.offerCode||'')+'</span><b>− '+money(o.offerDiscount)+'</b></div>':'')+
    (Number(o.giftCardDiscount)>0?'<div class="quote-line disc"><span>Gift card '+esc(o.giftCardCode||'')+'</span><b>− '+money(o.giftCardDiscount)+'</b></div>':'')+
    (Number(o.pointsDiscount)>0?'<div class="quote-line disc"><span>Reward points ('+Number(o.pointsUsed||0)+')</span><b>− '+money(o.pointsDiscount)+'</b></div>':'')+
    '<div class="quote-line"><span>Delivery</span><b>'+(Number(o.shipping)>0?money(o.shipping):'Free')+'</b></div>'+
    '<div class="quote-line"><span>'+(o.taxInclusive===true?'GST (included)':'GST')+esc(gstSplitText(o))+'</span><b>'+money(o.tax||0)+'</b></div>'+
    '<div class="quote-line quote-total"><span>Total</span><b>'+money(o.total)+'</b></div>'+
    (Number(o.pointsEarned)>0?'<p class="small" style="color:#397047">+'+Number(o.pointsEarned).toLocaleString('en-IN')+' reward points earned</p>':'')+'</div>'+
    (subs.length?'<div style="text-align:left;margin-top:12px"><h3>Vendor sub-orders</h3>'+subs.map(so=>'<div class="feature-row"><div><h3>'+so.id+'</h3><p class="small muted">Vendor '+so.vendorId+' · '+so.status+'</p></div><b>'+money(so.subtotal)+'</b></div>').join('')+'</div>':'')+
    (o.paymentStatus==='PENDING'&&o.paymentMethod&&o.paymentMethod!=='COD'?'<button class="btn" style="margin-top:10px" onclick="payOrderFromAccount(\''+o.id+'\')">Pay now · '+money(o.total)+'</button>':'')
    :'<p class="muted">No order details available.</p>')+'<div class="actions" style="justify-content:center"><button class="btn gold" onclick="trackOrder(\''+(o?o.id:'')+'\')">Track order</button>'+(o?'<button class="btn ghost" onclick="openInvoice(\''+o.id+'\')">Invoice</button>':'')+'<button class="btn ghost" onclick="go(\'account\')">View orders</button><button class="btn ghost" onclick="go(\'products\')">Continue shopping</button></div></div></div>';
}
function channelLabel(c){ const map={EMAIL:'Email',IN_APP:'In-app',SMS:'SMS',WHATSAPP:'WhatsApp',PUSH:'Push'}; return map[String(c||'IN_APP').toUpperCase()]||String(c||'In-app').replace(/_/g,' '); }
function badgePill(status){
  const s=String(status||''); const u=s.toUpperCase().replace(/_/g,' ').trim();
  let cls='blue';
  if(/\b(PARTIAL|PARTIALLY)\b/.test(u)) cls='gold';
  else if(/\b(CANCEL|CANCELLED|CANCELED|REJECT|REJECTED|FAIL|FAILED|EXCEPTION|RTO|REFUNDED|RETURNED|EXPIRED|SUSPENDED|DISPUTED|INACTIVE|UNPAID|INVALID|DECLINED|DISABLED|BLOCKED|OVERDUE)\b/.test(u)) cls='red';
  else if(/\b(PENDING|REQUEST|REQUESTED|OPEN|WAIT|WAITING|CREATED|INITIATED|IN PROGRESS|PROCESSING|REVIEW|DRAFT|ASSIGNED|QUOTED)\b/.test(u)) cls='gold';
  else if(/\b(DELIVERED|DELIVER|CAPTURED|CAPTURE|APPROVED|APPROV|PAID|ACTIVE|RESOLVED|CLOSED|CONFIRMED|VERIFIED|COMPLETED|COMPLETE|SETTLED|SHIPPED|DISPATCHED|REDEEMED|SUCCESS|VALID)\b/.test(u)) cls='green';
  return '<span class="badge-pill '+cls+'">'+s.replace(/_/g,' ')+'</span>';
}
function accountTab(t){ state.accountTab=t; if(t==='orders') state.focusOrderId=null; if(typeof go==='function') go('account'); else render(); }
function accountOrdersTab(){
  const orders=(state.orders||[]).slice().reverse();
  if(!orders.length) return '<div class="surface empty-state"><div class="empty-icon-badge">'+icon('bag')+'</div><h2>No orders yet</h2><p class="muted">Your Qvanto orders will appear here with tracking, reviews and returns.</p><div class="actions"><button class="btn gold" onclick="go(\'products\')">Start shopping</button><button class="btn ghost" onclick="go(\'deals\')">Browse deals</button></div></div>';
  const resumed=state.focusOrderId?orders.find(o=>o.id===state.focusOrderId):null;
  const resumeNotice=resumed?'<div class="notice small" style="margin-bottom:12px">Resumed from your recovery link: order <strong>'+esc(resumed.id)+'</strong>'+(resumed.paymentStatus==='PENDING'&&resumed.paymentMethod!=='COD'?' — complete payment on the same order below; no duplicate order is created.':'')+'</div>':'';
  return resumeNotice+'<div class="order-list">'+orders.map(o=>{
    const items=o.items||[]; const subs=o.subOrders||[];
    const canPay=o.paymentStatus==='PENDING'&&o.paymentMethod&&o.paymentMethod!=='COD';
    const canCancel=!['CANCELLED','DELIVERED','COMPLETED'].includes(String(o.status||'').toUpperCase())&&!(subs.length&&subs.every(so=>so.status==='CANCELLED'));
    const discount=Number(o.discount||0);
    return '<article class="order-card"><div class="order-head"><div><strong>'+o.id+'</strong> <span class="small muted" style="margin-left:6px">'+String(o.createdAt||o.date||'').slice(0,16)+'</span></div><div>'+badgePill(o.status)+' '+badgePill(o.paymentStatus||'PENDING')+'</div></div>'+
      '<div class="order-meta"><div><span>Total</span><b>'+money(o.total||0)+'</b></div><div><span>Payment</span><b>'+(o.paymentMethod||'COD')+'</b></div><div><span>Discount</span><b>'+(discount>0?'− '+money(discount):'—')+'</b></div><div><span>'+(o.taxInclusive===true?'GST (included)':'GST')+'</span><b>'+money(o.tax||0)+esc(gstSplitText(o))+'</b></div><div><span>Points earned</span><b>+'+(Number(o.pointsEarned||0)).toLocaleString('en-IN')+'</b></div></div>'+
      '<div class="order-items">'+items.map(i=>Number(i.qty||1)+' × '+i.name+' — '+money((Number(i.unitPrice||i.price||0))*Number(i.qty||1))).join(' · ')+'</div>'+
      (subs.length?'<div class="order-items">'+subs.map(so=>{ const st=String(so.status||'').toUpperCase(); const canSubCancel=!['CANCELLED','DELIVERED','COMPLETED','RETURNED','REJECTED'].includes(st); return '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;padding:3px 0;flex-wrap:wrap"><span>'+so.id+' · '+so.vendorId+' · '+money(so.subtotal||0)+'</span><span class="table-actions">'+badgePill(so.status)+(canSubCancel?'<button class="btn danger sm" onclick="cancelSubOrder(\''+o.id+'\',\''+so.id+'\')">Cancel sub-order</button>':'')+'</span></div>'; }).join('')+'</div>':'')+
      '<div class="order-total-line"><span>Order total'+(o.taxInclusive===true?' <small>(incl. GST)</small>':'')+'</span><b>'+money(o.total||0)+'</b></div>'+'<div class="actions" style="margin-top:6px"><button class="btn sm" onclick="trackOrder(\''+o.id+'\')">Track order</button>'+
      (canPay?'<button class="btn gold sm" onclick="payOrderFromAccount(\''+o.id+'\')">Pay now · '+money(o.total||0)+'</button>':'')+
      '<button class="btn ghost sm" onclick="openReviewModal(\''+o.id+'\')">Write review</button>'+
      '<button class="btn ghost sm" onclick="go(\'support\')">Return / help</button>'+
      '<button class="btn ghost sm" onclick="openInvoice(\''+o.id+'\')">Invoice</button>'+
      (canCancel?'<button class="btn danger sm" onclick="cancelOrderFromAccount(\''+o.id+'\')">Cancel order</button>':'')+
      '</div></article>';
  }).join('')+'</div>';
}
function accountProfileTab(){
  const verified=!!(user&&user.phoneVerified);
  return '<div class="two-col"><div class="surface"><h2>Profile details</h2><form onsubmit="event.preventDefault();saveProfile()"><div class="field"><label for="pfName">Full name</label><input id="pfName" value="'+esc(user.name||'')+'" required></div><div class="field"><label for="pfEmail">Email</label><div style="display:flex;gap:8px;align-items:center"><input id="pfEmail" value="'+esc(user.email||'')+'" disabled style="flex:1"><button class="btn ghost sm" type="button" onclick="openEmailChangeModal(1)">Change email</button></div><span class="hint">Changing email requires your password and a verification code sent to the new address.</span></div><div class="field"><label for="pfPhone">Phone</label><div style="display:flex;gap:8px;align-items:center"><input id="pfPhone" value="'+esc(user.phone||'')+'" placeholder="10-digit mobile" inputmode="numeric" maxlength="10" style="flex:1"><button class="btn ghost sm" type="button" onclick="openPhoneVerifyModal(1)">Verify phone</button></div><div class="small" style="margin-top:5px">'+(verified?'<span class="badge-pill green">Phone verified</span>':'<span class="badge-pill">Not verified</span> <span class="muted">· verify your mobile for account recovery and delivery updates</span>')+'</div></div><p class="error-note" id="pfMsg" role="alert"></p><button class="btn gold" type="submit">Save profile</button></form></div>'+
  '<div class="surface"><h2>Change password</h2><form onsubmit="event.preventDefault();changeAccountPassword()"><div class="field"><label for="pwCur">Current password</label><input id="pwCur" type="password" autocomplete="current-password" required></div><div class="field"><label for="pwNew">New password</label><input id="pwNew" type="password" autocomplete="new-password" minlength="8" required><span class="hint">At least 8 characters with a letter and a number.</span></div><div class="field"><label for="pwConfirm">Confirm new password</label><input id="pwConfirm" type="password" autocomplete="new-password" required></div><p class="error-note" id="pwMsg" role="alert"></p><button class="btn" type="submit">Update password</button></form><p class="small muted" style="margin-top:10px">Changing your password signs out other sessions. This session stays active.</p></div></div>'+
  '<div class="surface" id="privacyBox" style="margin-top:16px"><div class="support-summary"><div><h2 style="margin:0">Data &amp; privacy</h2><p class="small muted" style="margin:4px 0 0">Download a copy of your account data or close your customer account.</p></div><div class="table-actions"><button class="btn ghost sm" type="button" onclick="downloadMyData()">'+icon('download')+' Download my data</button><button class="btn danger sm" type="button" onclick="openDeleteAccountModal()">Delete account</button></div></div><p class="small muted" style="margin:10px 0 0">Exports include your profile, addresses, orders, wishlist, reviews, returns, support tickets, rewards and notification preferences. Order records are retained after deletion only where required for tax and accounting law.</p></div>'+
  '<div class="surface security-card" id="securityBox" style="margin-top:16px"><h2>Security &amp; active sessions</h2><p class="small muted">Loading security settings…</p></div>';
}
function accountAddressesTab(){
  const addrs=state.addresses||[];
  return '<div class="surface"><div class="support-summary" style="margin-bottom:10px"><div><h2 style="margin:0">Saved addresses</h2><p class="small muted" style="margin:4px 0 0">Default address is pre-selected at checkout.</p></div><button class="btn primary sm" onclick="openAddressModal()">+ Add address</button></div>'+
  (addrs.length?addrs.map(a=>'<div class="addr-card" style="cursor:default"><div style="flex:1"><div class="cell-main" style="font-weight:600">'+a.name+' '+(a.isDefault?'<span class="badge-pill green">Default</span>':'')+' <span class="badge-pill">'+(a.label||'Home')+'</span></div><div class="small muted" style="margin-top:3px">'+a.line1+(a.line2?', '+a.line2:'')+', '+a.city+', '+a.state+' '+a.pincode+'</div><div class="small muted">'+(a.phone||'No phone')+'</div></div><div class="table-actions"><button class="btn ghost sm" onclick="openAddressModal(\''+a.id+'\')">Edit</button>'+(!a.isDefault?'<button class="btn ghost sm" onclick="setDefaultAddress(\''+a.id+'\')">Set default</button>':'')+'<button class="btn danger sm" onclick="deleteAddress(\''+a.id+'\')">Delete</button></div></div>').join(''):'<p class="muted">No saved addresses yet. Add one for faster checkout.</p>')+'</div>';
}
function accountRewardsTab(){
  const a=state.loyalty||{pointsBalance:0,lifetimePoints:0,tier:'BRONZE'}; const hist=(state.loyaltyHistory||[]).slice().reverse(); const rewards=state.rewards||[];
  return '<div class="metric-strip" style="margin-bottom:16px"><div><small>Points balance</small><b>'+Number(a.pointsBalance||0).toLocaleString('en-IN')+'</b></div><div><small>Lifetime points</small><b>'+Number(a.lifetimePoints||0).toLocaleString('en-IN')+'</b></div><div><small>Tier</small><b>'+a.tier+'</b></div><div><small>Value (10 pts = ₹1)</small><b>'+money(Number(a.pointsBalance||0)/10)+'</b></div></div>'+
  '<div class="surface" style="margin-bottom:16px"><div class="support-summary"><div><h2 style="margin:0">Redeem rewards</h2><p class="small muted" style="margin:4px 0 0">Redeem points for vouchers. Points are also redeemable at checkout.</p></div><button class="btn ghost sm" onclick="go(\'wallet\')">Gift cards &amp; coupons</button></div><div class="wallet-grid" style="margin-top:12px">'+rewards.map(rw=>'<div class="reward-card"><h3>'+rw.name+'</h3><div class="small muted">'+Number(rw.pointsCost).toLocaleString('en-IN')+' points</div><button class="btn sm '+(Number(a.pointsBalance||0)>=Number(rw.pointsCost)?'gold':'ghost')+'" '+(Number(a.pointsBalance||0)>=Number(rw.pointsCost)?'':'disabled')+' onclick="redeemReward(\''+rw.id+'\','+Number(rw.pointsCost)+')">Redeem</button></div>').join('')+'</div></div>'+
  '<div class="surface"><h2>Points history</h2>'+(hist.length?'<div class="table-wrap"><table class="history-table"><tr><th>Type</th><th>Points</th><th>Source</th><th>When</th></tr>'+hist.map(e=>{const pts=Number(e.points)||0; return '<tr><td>'+badgePill(e.entryType)+'</td><td><b>'+(pts>0?'+':'')+pts.toLocaleString('en-IN')+'</b></td><td>'+esc(e.sourceType||'')+'</td><td class="small muted">'+String(e.createdAt||'').slice(0,16)+'</td></tr>';}).join('')+'</table></div>':'<p class="muted small">No points activity yet. Earn 1 point per ₹1 spent on orders.</p>')+'</div>';
}
function accountNotificationsTab(){
  const list=(state.notifications||[]).slice().reverse(); const unread=list.filter(n=>!n.read).length;
  const prefs=state.notifPrefs||{EMAIL:true,IN_APP:true,SMS:false,WHATSAPP:false,PUSH:false};
  return '<div class="two-col"><div class="surface"><div class="support-summary"><div><h2 style="margin:0">Notifications</h2><p class="small muted" style="margin:4px 0 0">'+unread+' unread of '+list.length+'</p></div>'+(unread?'<button class="btn ghost sm" onclick="markAllNotificationsRead()">Mark all read</button>':'')+'</div><div style="margin-top:12px">'+(list.length?list.map(n=>'<div class="notif-item '+(n.read?'':'unread')+'"><div><strong>'+n.title+'</strong><div class="small muted" style="margin-top:3px">'+n.message+'</div><div class="small muted" style="margin-top:4px">'+String(n.createdAt||'').slice(0,16)+' · '+channelLabel(n.channel)+'</div></div>'+(!n.read?'<button class="btn ghost sm" onclick="markNotificationRead(\''+n.id+'\')">Mark read</button>':'')+'</div>').join(''):'<p class="muted">No notifications yet. Order updates, shipment tracking and support replies appear here.</p>')+'</div></div>'+
  '<div class="surface"><h2>Channel preferences</h2><p class="small muted">Choose how Qvanto contacts you about orders, returns and account updates. Recovery reminders and offers are managed separately under Offers &amp; reminders.</p>'+[['EMAIL','Email'],['IN_APP','In-app'],['SMS','SMS'],['WHATSAPP','WhatsApp'],['PUSH','Push notifications']].map(([k,l])=>'<div class="pref-row"><span>'+l+'</span><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" '+(prefs[k]?'checked':'')+' onchange="toggleNotifPref(\''+k+'\',this.checked)"> '+(prefs[k]?'Enabled':'Off')+'</label></div>').join('')+'<p class="small muted" style="margin-top:10px">Preferences are saved to your account and respected by the notification outbox.</p><div class="actions" style="margin-top:10px"><button class="btn ghost sm" type="button" onclick="accountTab(\'offers\')">Offers &amp; reminders</button></div></div></div>';
}
function accountOffersTab(){
  const rec=(state.recovery&&state.recovery.recoveryPreferences)||(state.notifPrefs&&state.notifPrefs.recovery)||{EMAIL:false,IN_APP:false,SMS:false,WHATSAPP:false,PUSH:false};
  const offers=(state.recovery&&Array.isArray(state.recovery.offers))?state.recovery.offers:[];
  const notice=(state.recovery&&state.recovery.notice)||'Recovery messages are sent only on channels you opt in to, after consent and frequency checks. External delivery depends on configured providers.';
  const deliveryEnabled=!!(state.recovery&&state.recovery.deliveryEnabled);
  const channelStatus=(state.recovery&&state.recovery.channelStatus)||{};
  const channels=[['IN_APP','In-app offers','Saved offers and reminders inside your Qvanto account'],['EMAIL','Email','Cart reminders and offer emails'],['WHATSAPP','WhatsApp','Recovery messages on WhatsApp'],['SMS','SMS','Recovery SMS updates'],['PUSH','Push notifications','Mobile app push reminders (push delivery requires a configured provider)']];
  const offerRows=offers.length?offers.map(o=>{
    const linkLabel=o.linkTarget==='CART'?'Return to cart':(o.linkTarget==='ORDER_PAYMENT'?'Resume order':'Open offers');
    const linkBtn=o.linkUrl?'<div style="margin-top:8px"><a class="btn gold sm" href="'+esc(o.linkUrl)+'" target="_blank" rel="noopener">'+esc(linkLabel)+'</a>'+(o.linkClicked?' <span class="small muted">Opened '+Number(o.linkClicks||1)+' time'+(Number(o.linkClicks||1)===1?'':'s')+'</span>':'')+'</div>':'';
    const couponLine=o.couponCode?'<div class="small muted" style="margin-top:4px">Coupon: <strong>'+esc(o.couponCode)+'</strong>'+(o.couponStatus?' · '+esc(String(o.couponStatus).replace(/_/g,' ')):'')+'</div>':'';
    return '<div class="feature-row"><div><h3>'+esc(o.title||'Offer')+'</h3><p>'+esc(o.message||'')+'</p>'+couponLine+(o.sentAt?'<div class="small muted" style="margin-top:4px">Delivered '+esc(String(o.sentAt).slice(0,16).replace('T',' '))+'</div>':'')+linkBtn+'</div><span class="status gold">'+esc(o.status||'DELIVERED')+'</span></div>';
  }).join(''):'<div class="surface empty-state" style="box-shadow:none"><div class="empty-icon-badge">'+icon('gift')+'</div><h2>No active offers yet</h2><p class="muted">When you opt in and a cart reminder or offer is delivered in-app, it will appear here. External messages are only sent where a provider is configured.</p><div class="small muted">Recovery delivery: '+(deliveryEnabled?'Enabled':'Paused')+'</div></div>';
  const prefRows=channels.map(([k,l,d])=>{ const st=channelStatus[k]||{}; const ready=st.ready===true; const reason=(st.reasonCode||'').replace(/_/g,' ').toLowerCase(); const avail=ready?'':' · delivery not configured yet'; return '<div class="pref-row"><span><strong>'+l+'</strong><br><span class="small muted">'+d+avail+'</span>'+(!ready&&reason?'<br><span class="small muted">Provider status: '+esc(reason)+'</span>':'')+'</span><label style="display:flex;gap:6px;align-items:center;white-space:nowrap"><input type="checkbox" aria-label="'+l+' recovery messages" '+(rec[k]?'checked':'')+' onchange="toggleRecoveryPref(\''+k+'\',this.checked)"> '+(rec[k]?'Opted in':'Off')+'</label></div>'; }).join('');
  return '<div class="two-col"><div class="surface"><h2>Offers &amp; reminders</h2><p class="small muted">Recovery offers and reminders delivered to your account appear here as your offer history.</p><div class="notice small" style="margin:12px 0">'+esc(notice)+'</div>'+offerRows+'<p class="small muted" style="margin-top:10px">Attribution disclosure: if you open a recovery link and order within 7 days, or use a coupon assigned in a recovery message, the order is matched conservatively to that recovery touch. Discounts, GST and shipping are reported separately from realized revenue.</p></div>'+
  '<div class="surface"><h2>Recovery preferences</h2><p class="small muted">Choose whether Qvanto may contact you with cart reminders and recovery offers. Every channel is off by default and you can opt out anytime.</p>'+prefRows+'<p class="small muted" style="margin-top:10px">Opting in here does not change transactional order/shipment notifications, which are controlled in Notifications. Messages are checked against your consent, suppression list, quiet hours and frequency caps at send time. External channels require Qvanto to configure a real provider.</p></div></div>';
}
function accountSupportTab(){
  const openTickets=(state.supportTickets||[]).length;
  return '<div class="surface"><h2>Support, returns &amp; help</h2><p class="muted">Raise a support ticket, continue a conversation with our team, or request a return for an order.</p><div class="actions"><button class="btn gold" onclick="go(\'support\')">Open Support Centre</button><button class="btn ghost" onclick="go(\'wallet\')">Rewards &amp; wallet</button></div><div class="small muted" style="margin-top:12px">Signed in as '+esc(user.email)+' · Replies from support and order updates are delivered to your notifications.</div></div>';
}
async function accountPage(){
  if(!user){
    return '<div class="wrap login-wrap">'+crumb('Account')+pageHead('Account','Sign in or create a new Qvanto account')+'<div class="two-col" style="max-width:860px;margin:0 auto"><div class="surface"><h2>Login</h2><p class="muted">Sign in with your email &amp; password or mobile OTP to view orders, wishlist, rewards and addresses.</p><div class="actions" style="margin-top:14px"><a class="btn gold" href="/login/?next=%2Faccount">Go to Login</a></div></div><div class="surface"><h2>Create account</h2><p class="muted">New to Qvanto? Register with your name, email and mobile number to enable OTP sign-in.</p><div class="actions" style="margin-top:14px"><a class="btn" href="/register/?next=%2Faccount">Create account</a></div></div></div></div>';
  }
  const tab=state.accountTab||'orders'; const unread=(state.notifications||[]).filter(n=>!n.read).length;
  const tabs=[['orders','Orders'],['profile','Profile'],['addresses','Addresses'],['rewards','Rewards'],['offers','Offers & reminders'],['notifications','Notifications'+(unread?' ('+unread+')':'')],['support','Support']];
  let body='';
  if(tab==='profile') body=accountProfileTab();
  else if(tab==='addresses') body=accountAddressesTab();
  else if(tab==='rewards') body=accountRewardsTab();
  else if(tab==='offers') body=accountOffersTab();
  else if(tab==='notifications') body=accountNotificationsTab();
  else if(tab==='support') body=accountSupportTab();
  else body=accountOrdersTab();
  return '<div class="wrap">'+crumb('My Account')+pageHead('My Account',esc(user.name||'')+' · '+esc(user.email||'')+' · '+esc(user.role||'customer'),'<button class="btn ghost" onclick="logout()">Logout</button>')+
    '<div class="acct-tabs" role="tablist" aria-label="Account sections">'+tabs.map(([k,l])=>'<button class="acct-tab '+(tab===k?'active':'')+'" role="tab" aria-selected="'+(tab===k?'true':'false')+'" onclick="accountTab(\''+k+'\')">'+l+'</button>').join('')+'</div>'+body+'</div>';
}

function wishlistPage(){
  const w=state.wishlist||[];
  return '<div class="wrap">'+crumb('Wishlist')+pageHead('Wishlist',w.length+' saved item(s)')+'<div class="surface'+(w.length?'':' empty-state')+'">'+(w.length?renderGrid(w):'<div class="empty-icon-badge">'+icon('heart')+'</div><h2>No saved items yet</h2><p class="muted">Tap the heart on any product to save it for later.</p><div class="actions"><button class="btn gold" onclick="go(\'products\')">Explore products</button><button class="btn ghost" onclick="go(\'deals\')">View deals</button></div>')+'</div></div>';
}
function vendorsPage(){
  const vs=state.vendors||[];
  return '<div class="wrap">'+crumb('Vendors')+pageHead('Vendors',vs.length+' verified marketplace partners')+'<div class="vendor-grid">'+(vs.map((v,i)=>{ const img=bgUrl(v.bannerImage||categoryImage(v.category||'')); return '<article class="vendor-card"><div class="vc-top has-image" style="background-image:linear-gradient(180deg,rgba(9,14,20,.04) 20%,rgba(9,14,20,.55) 100%),url(\''+img+'\');background-size:cover;background-position:center"><span class="vc-badge">✓ Verified</span></div><div class="vc-body"><h3>'+v.name+'</h3><p>'+(v.category||'')+' · ★ '+(v.rating??'')+'</p><p>'+(v.description||v.tagline||'Verified Qvanto vendor')+'</p><div class="vc-actions"><button class="btn ghost sm" onclick="viewVendor(\''+jsq(v.id)+'\')">Visit store</button></div></div></article>'; }).join('')||'<div class="surface"><p class="muted">No vendors available.</p></div>')+'</div></div>';
}
function vendorStorePage(){
  if(state.selectedVendorId && !state.selectedVendor) state.selectedVendor=(state.vendors||[]).find(v=>v.id===state.selectedVendorId)||null;
  const v=state.selectedVendor;
  if(!v) return '<div class="wrap">'+crumb('Vendor')+'<div class="surface"><h2>Vendor not found</h2><button class="btn" onclick="go(\'vendors\')">Back to vendors</button></div></div>';
  const prods=catalogProducts().filter(p=>p.vendorId===v.id || p.seller===v.name);
  const initials=String(v.name||'Q').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
  const theme=['obsidian','champagne','emerald','ivory'].includes(String(v.bannerTheme||'').toLowerCase())?String(v.bannerTheme).toLowerCase():'obsidian';
  const bimg=bgUrl(v.bannerImage||categoryImage(v.category||''));
  const heroStyle='background-image:linear-gradient(180deg,rgba(9,14,20,.08) 0%,rgba(9,14,20,.82) 100%),url(\''+bimg+'\');background-size:cover;background-position:center';
  const tagline=v.tagline?v.tagline:((v.category||'Marketplace')+' · ★ '+(v.rating??'')+' · Verified Store');
  return '<div class="wrap">'+crumb(v.name)+'<div class="vendor-hero has-image vendor-theme-'+theme+'" style="'+heroStyle+'"><div class="vendor-avatar">'+esc(initials)+'</div><div><h1>'+v.name+' <span style="color:#80cafa">✓</span></h1><p style="margin:5px 0;color:#eee">'+tagline+'</p></div><button class="btn" onclick="toast(\'Store followed\')">Follow Store</button></div>'+
  '<div class="tabs"><button class="tab active" onclick="go(\'vendorStore\')">Products</button><button class="tab" onclick="go(\'support\')">Support</button></div>'+
  '<div class="surface"><h2>Our Story</h2><p class="muted">'+(v.description||v.name+' is a verified Qvanto marketplace partner.')+'</p></div>'+
  section('Featured Products','Handpicked from '+v.name,'products')+(prods.length?renderGrid(prods.slice(0,10)):'<div class="surface empty-state"><p class="muted">This vendor has no products listed yet.</p></div>')+'</div>';
}
function discoverPage(){
  const i=Math.abs(Number(state.discoverIndex)||0)%9; const activeIdx=i%3;
  const stories=[
    {tag:'Fashion · Featured story', title:'Curated style, everyday confidence.', desc:'Shop the latest trends through videos, creators and real moments.', cta:'Shop Fashion', cat:'Fashion', image:'/assets/img/discover/discover-fashion.webp'},
    {tag:'Home & Living · Home story', title:'Home stories that inspire.', desc:'Discover thoughtful picks for every room, from statement furniture to warm lighting.', cta:'Shop Furniture', cat:'Furniture', image:'/assets/img/discover/discover-home.webp'},
    {tag:'Electronics · Tech story', title:'Tech that keeps up with you.', desc:'Smart products for work, play and everything between.', cta:'Shop Electronics', cat:'Electronics', image:'/assets/img/discover/discover-tech.webp'}
  ];
  const story=stories[activeIdx];
  return '<div class="wrap">'+crumb('Discover')+pageHead('Discover','Shop the latest trends through stories, creators and curated edits')+
    '<div class="discover-layout"><section class="discover-stage" aria-label="Featured story">'+
      '<div class="discover-hero has-image" style="background-image:url(\''+bgUrl(story.image)+'\');background-size:cover;background-position:center">'+
        '<div class="discover-overlay"><span class="story-kicker">◉ Qvanto Curator · '+story.tag+'</span><h2>'+story.title+'</h2><p>'+story.desc+'</p><div class="actions"><button class="btn gold" onclick="setFilter(\'cat\',\''+story.cat+'\')">'+story.cta+'</button><button class="btn ghost-light" onclick="go(\'products\')">Browse all products</button></div></div>'+
      '</div>'+
      '<div class="discover-controls"><div class="discover-dots">'+stories.map((s,idx)=>'<button type="button" class="dot '+(idx===activeIdx?'active':'')+'" onclick="state.discoverIndex='+idx+';render()" aria-label="Show story '+(idx+1)+': '+esc(s.tag)+'" '+(idx===activeIdx?'aria-current="true"':'')+'></button>').join('')+'<span class="small muted">Story '+(activeIdx+1)+' of '+stories.length+'</span></div><div class="actions"><button class="btn ghost sm" onclick="state.discoverIndex=(state.discoverIndex+8)%9;render()">← Previous</button><button class="btn gold sm" onclick="state.discoverIndex=(state.discoverIndex+1)%9;render()">Next story →</button></div></div>'+
    '</section>'+
    '<aside class="discover-side" aria-label="More stories"><div class="story-card-group" style="display:contents">'+stories.map((s,idx)=>'<button type="button" class="story-card '+(idx===activeIdx?'active':'')+'" onclick="state.discoverIndex='+(idx+3*Math.floor(i/3))+';render()"><span class="story-thumb has-image" style="background-image:url(\''+bgUrl(s.image)+'\');background-size:cover;background-position:center"></span><span class="story-copy"><small>'+s.tag+'</small><strong>'+s.title+'</strong></span></button>').join('')+'</div>'+
      '<div class="discover-cta"><h3>Shop the edit</h3><p class="small muted">Explore trending categories from verified vendors.</p><div class="choices">'+['Electronics','Fashion','Beauty','Furniture','Home & Living','Jewellery','Toys & Baby'].map(c=>'<button type="button" class="choice" onclick="setFilter(\'cat\',\''+c+'\')">'+c+'</button>').join('')+'</div></div></aside></div>'+
    section('Trending right now','Shop the styles featured in this story','products')+renderGrid(catalogProducts().slice(0,5))+'</div>';
}

function collectionsPage(){
  const catalogCols=(state.catalog&&Array.isArray(state.catalog.collections))?state.catalog.collections:[];
  const cols=catalogCols.length?catalogCols.map(c=>({title:c.title||((c.category||'')+' Collection'),category:c.category||'Electronics',image:c.image||categoryImage(c.category||'')})):[...new Set(catalogProducts().map(p=>p.cat).filter(Boolean))].map(c=>({title:c+' Edit',category:c,image:categoryImage(c)}));
  const secs=((state.catalog&&Array.isArray(state.catalog.sections))?state.catalog.sections:[]).filter(s=>s.enabled!==false);
  const secStrip=secs.length?'<div class="surface" style="margin-top:16px"><div class="support-summary"><div><h2 style="margin:0">Shop by section</h2><p class="small muted" style="margin:4px 0 0">Curated merchandising edits from the Qvanto catalogue.</p></div></div><div class="choices" style="margin-top:12px">'+secs.map(s=>'<button class="choice" onclick="goSection(\''+esc(jsq(String(s.id||'')))+'\')">'+icon(s.icon||'grid')+' '+(s.title||'Section')+'</button>').join('')+'</div></div>':'';
  return '<div class="wrap">'+crumb('Collections')+pageHead('Curated Collections','Handpicked edits by category from verified sellers')+'<div class="collections">'+cols.map(c=>'<button class="collection has-image" style="'+collectionBg(c.image)+'" onclick="setFilter(\'cat\',\''+jsq(c.category)+'\')"><span class="collection-kicker">Curated edit</span><strong>'+c.title+'</strong><span class="collection-arrow">'+icon('chevron')+'</span></button>').join('')+'</div>'+secStrip+section('Trending in Collections','Explore every category','products')+renderGrid(catalogProducts().slice(0,5))+'</div>';
}
function comparePage(){
  const _cp=catalogProducts(); const ids=state.compare.length?state.compare:_cp.slice(0,3).map(p=>p.id);
  const items=ids.map(id=>_cp.find(p=>p.id===id)).filter(Boolean);
  return '<div class="wrap">'+crumb('Compare')+pageHead('Compare Products',items.length+' products selected')+(items.length?'<div class="compare-grid">'+items.map(p=>'<article class="compare-card">'+photo(p,'photo','role="img" aria-label="'+p.name+'"')+'<h3>'+p.name+'</h3><b>'+money(p.price)+'</b><p>'+p.cat+' · '+p.seller+' · ★ '+p.rating+'</p><div class="actions"><button class="btn sm" onclick="addCart(\''+p.id+'\')">Add to Cart</button><button class="btn ghost sm" onclick="openProduct(\''+p.id+'\')">View</button></div></article>').join('')+'</div>':'<div class="surface"><p class="muted">No products to compare yet.</p><button class="btn" onclick="go(\'products\')">Browse products</button></div>')+'</div>';
}
function auctionsPage(){
  if(!isVendorUser()) return vendorOnlyGate('Exchange / Auctions');
  const list=state.auctions||[];
  return '<div class="wrap">'+crumb('Exchange')+pageHead('Exchange / Auctions','Bid on premium products')+(list.length?'<div class="grid2">'+list.map(a=>'<div class="surface"><h2>'+a.title+'</h2><p class="muted small">Seller: '+(a.seller||'Qvanto')+' · '+(a.ends||'')+' · Bids: '+(a.bids??0)+'</p><p><b>Current bid: '+money(a.currentBid||a.basePrice||0)+'</b></p><div class="field"><label for="bid_'+a.id+'">Your bid</label><input id="bid_'+a.id+'" type="number" placeholder="Enter bid amount"></div><button class="btn gold" onclick="placeBid(\''+a.id+'\')">Place bid</button></div>').join('')+'</div>':'<div class="surface"><p class="muted">No auctions available.</p></div>')+'</div>';
}
function rfqPage(){
  if(!isVendorUser()) return vendorOnlyGate('Business / B2B RFQ');
  const list=state.rfqs||[];
  return '<div class="wrap">'+crumb('Business')+pageHead('B2B RFQ','Request quotes for bulk orders')+'<div class="two-col"><div class="surface"><h2>Create RFQ</h2><div class="field"><label for="rfqTitle">Product / requirement</label><input id="rfqTitle"></div><div class="field"><label for="rfqQty">Quantity</label><input id="rfqQty" type="number" value="100"></div><div class="field"><label for="rfqDesc">Details</label><textarea id="rfqDesc" rows="3"></textarea></div><button class="btn gold" onclick="createRfq()">Submit RFQ</button> <span id="rfqMsg" class="small muted"></span></div><div class="surface"><h2>Open RFQs</h2>'+(list.map(r=>'<div class="feature-row"><div><h3>'+r.title+'</h3><p>Qty '+(r.qty||0)+' · '+(r.status||'Open')+'</p></div></div>').join('')||'<p class="muted">No RFQs yet.</p>')+'</div></div></div>';
}
function supportThreadView(thread, err){
  if(err) return '<div class="surface"><h2>Could not open conversation</h2><p class="muted">'+err+'</p><button class="btn" onclick="closeTicketThread()">Back to Support</button></div>';
  const t=thread.ticket||{}; const msgs=thread.messages||[];
  return '<div class="surface"><div class="thread-head"><div><button class="text-link" onclick="closeTicketThread()">← Back to tickets</button><h2 style="margin:8px 0 4px">'+t.subject+'</h2><div class="small muted">'+t.id+' · '+(t.category||'General')+' · Priority '+(t.priority||'MEDIUM')+'</div>'+(t.attachments&&t.attachments.length?'<div class="small muted" style="margin-top:5px">Ticket attachments:</div>'+evidenceLinks(t.attachments):'')+'</div>'+badgePill(t.status||'OPEN')+'</div>'+
    '<div class="thread" aria-live="polite">'+(msgs.length?msgs.map(m=>'<div class="msg '+(m.senderType==='AGENT'?'agent':'customer')+'"><div>'+m.message+'</div>'+evidenceLinks(m.attachments)+'<small>'+(m.senderType==='AGENT'?'Qvanto Support':'You')+' · '+String(m.createdAt||'').slice(0,16)+'</small></div>').join(''):'<p class="muted small">No messages yet. Describe your issue below and our support team will respond.</p>')+'</div>'+
    '<form onsubmit="event.preventDefault();sendTicketReply(\''+t.id+'\')"><div class="field"><label for="tReply">Reply</label><textarea id="tReply" rows="3" placeholder="Type your message…" required></textarea></div>'+evidenceInput('reply','Attachments')+'<p class="error-note" id="tReplyMsg" role="alert"></p><div class="actions"><button class="btn gold" type="submit">Send reply</button><button class="btn ghost" type="button" onclick="closeTicketThread()">Back to tickets</button></div></form></div>';
}
async function supportPage(){
  if(!user) return '<div class="wrap">'+crumb('Support')+pageHead('Support','Tickets and help')+'<div class="surface empty-state"><div class="empty-icon-badge">'+icon('user')+'</div><h2>Login required</h2><p class="muted">Please login to create a support ticket or return request.</p><div class="actions"><a class="btn gold" href="/login/?next=%2Faccount">Login</a><a class="btn ghost" href="/register/?next=%2Faccount">Create account</a></div></div></div>';
  if(state.supportOpenId){
    try{ const thread=await api('/api/support/tickets/'+encodeURIComponent(state.supportOpenId)+'/messages'); state.supportThread=thread; return '<div class="wrap">'+crumb('Support')+pageHead('Support Conversation','Tickets, returns and help')+supportThreadView(thread,'')+'</div>'; }
    catch(e){ return '<div class="wrap">'+crumb('Support')+pageHead('Support Conversation','Tickets, returns and help')+supportThreadView(null,e.message||'Failed to load conversation')+'</div>'; }
  }
  let tickets=[]; let rets=[]; try{tickets=await api('/api/support/tickets')||[];}catch(e){} try{rets=await api('/api/returns')||[];}catch(e){}
  state.supportTickets=tickets;
  const orders=(state.orders||[]); const orderOpts=orders.map(o=>'<option value="'+o.id+'">'+o.id+' · '+money(o.total||0)+' · '+o.status+'</option>').join('');
  const sortedTickets=tickets.slice().sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
  const sortedRets=rets.slice().sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
  return '<div class="wrap">'+crumb('Support')+pageHead('Customer Support','Tickets, returns and help')+'<div class="two-col"><div><div class="surface"><h2>Create ticket</h2><div class="field"><label for="tSub">Subject</label><input id="tSub" placeholder="Brief summary of your issue" required></div><div class="field"><label for="tCat">Category</label><select id="tCat" class="native-select"><option>Order</option><option>Payment</option><option>Return</option><option>Delivery</option><option>Other</option></select></div><div class="field"><label for="tPri">Priority</label><select id="tPri" class="native-select"><option>LOW</option><option selected>MEDIUM</option><option>HIGH</option><option>URGENT</option></select></div><div class="field"><label for="tOrd">Order ID (optional)</label><input id="tOrd" list="tOrdList" placeholder="QV-..."><datalist id="tOrdList">'+orderOpts+'</datalist></div>'+evidenceInput('ticket','Attachments (optional)')+'<p id="tMsg" class="error-note" role="alert"></p><button class="btn" onclick="createTicket()">Submit ticket</button></div>'+
    '<div class="surface" style="margin-top:14px"><h2>Your tickets</h2>'+(sortedTickets.length?sortedTickets.map(t=>'<div class="feature-row"><div><h3>'+t.subject+'</h3><p class="small muted">'+t.id+' · '+(t.category||'General')+' · '+(t.priority||'MEDIUM')+(t.orderId?' · '+t.orderId:'')+'</p></div><div class="table-actions">'+badgePill(t.status||'OPEN')+'<button class="btn ghost sm" onclick="openTicketThread(\''+t.id+'\')">Open conversation</button></div></div>').join(''):'<p class="muted">No tickets yet.</p>')+'</div></div>'+
    '<div><div class="surface"><h2>Returns</h2><p class="muted small">Request a return or refund for an order. Track status updates here.</p><div class="notice small" style="margin:0 0 12px">Return policy: eligible within <strong>'+Number((state.returnPolicy&&state.returnPolicy.windowDays)||7)+' days</strong> of order placement. Orders that are cancelled or already returned are not eligible. Quality check is required before refund/replacement.</div><div class="field"><label for="rOrd">Order ID</label><input id="rOrd" list="rOrdList" placeholder="QV-..."><datalist id="rOrdList">'+orderOpts+'</datalist></div><div class="field"><label for="rReason">Reason</label><input id="rReason" placeholder="Damaged / wrong item / not as described"></div><div class="field"><label for="rAmt">Refund amount (optional)</label><input id="rAmt" type="number" min="0" step="1" placeholder="e.g. 4999"></div>'+evidenceInput('return','Return evidence (optional)')+'<p id="rMsg" class="error-note" role="alert"></p><button class="btn ghost" onclick="createReturn()">Request return</button><div id="retList" style="margin-top:12px">'+(sortedRets.length?sortedRets.map(r=>'<div class="review-item"><div class="support-summary"><strong>'+r.id+'</strong>'+badgePill(r.status||'REQUESTED')+'</div><div class="small muted" style="margin:4px 0 6px">Order '+r.orderId+' · '+r.reason+' · Refund '+money(r.amount||0)+(r.disposition?' · Disposition '+esc(r.disposition):'')+(r.qcStatus?' · QC '+esc(r.qcStatus):'')+'</div>'+(r.qcNotes?'<div class="small muted" style="margin:0 0 6px">QC notes: '+esc(r.qcNotes)+'</div>':'')+evidenceLinks(r.attachments)+'<ul class="timeline">'+((r.history||[]).map(h=>'<li class="tl-item"><b>'+String(h.status||'').replace(/_/g,' ')+'</b><small>'+String(h.at||'').slice(0,16)+(h.by?' · '+h.by:'')+'</small></li>').join(''))+'</ul></div>').join(''):'<p class="muted small">No returns.</p>')+'</div></div></div></div></div>';
}
function openTicketThread(id){ state.supportOpenId=id; state.evidence.reply=[]; go('support'); }
function closeTicketThread(){ state.supportOpenId=null; state.supportThread=null; go('support'); }
async function sendTicketReply(id){
  const el=document.getElementById('tReply'); const text=(el&&el.value||'').trim(); const msg=document.getElementById('tReplyMsg'); if(msg) msg.textContent='';
  if(!text){ if(msg) msg.textContent='Please type a message.'; return; }
  try{ await api('/api/support/tickets/'+encodeURIComponent(id)+'/messages',{method:'POST',body:JSON.stringify({message:text,attachments:evidencePayload('reply')})}); clearEvidence('reply'); toast('Reply sent'); await loadAll(); render(); }
  catch(e){ if(msg) msg.textContent=e.message; }
}

function vendorPage(){
  const guard=requireRoleUI(['vendor','admin','SUPER_ADMIN','VENDOR']);
  if(!guard.ok) return '<div class="wrap">'+crumb('Vendor')+pageHead('Vendor Dashboard','Manage products and inventory')+'<div class="surface"><h2>'+guard.msg+'</h2>'+(guard.login?'<a class="btn gold" href="/login/?next=%2Faccount">Login</a> <a class="btn ghost" href="/register/?next=%2Faccount">Create account</a>':'')+'</div></div>';
  const inv=state.inventory||[]; const whs=state.warehouses||[]; const moves=(state.movements||[]).slice(-10).reverse(); const alerts=(state.invAlerts||[]).slice(-10).reverse(); const resv=(state.reservations||[]).slice(-10).reverse();
  return '<div class="wrap">'+crumb('Vendor')+pageHead('Vendor Dashboard',user.name,'<div style="display:flex;gap:8px"><button class="btn ghost sm" onclick="createWarehouse()">+ Warehouse</button><button class="btn ghost sm" onclick="createInventoryItem()">+ Inventory item</button></div>')+
  '<div class="stats four"><div class="stat"><small>Products</small><b>'+(state.products||[]).length+'</b></div><div class="stat"><small>Warehouses</small><b>'+whs.length+'</b></div><div class="stat"><small>Inventory SKUs</small><b>'+inv.length+'</b></div><div class="stat"><small>Low-stock alerts</small><b>'+alerts.filter(a=>a.status==='OPEN').length+'</b></div></div>'+
  '<div class="surface" style="margin-top:16px"><h2>Warehouses</h2><div class="table-wrap"><table><tr><th>Name</th><th>Code</th><th>City</th><th>Status</th></tr>'+(whs.map(w=>'<tr><td>'+w.name+'</td><td>'+w.code+'</td><td>'+(w.city||'')+'</td><td><span class="status">'+(w.active?'Active':'Inactive')+'</span></td></tr>').join('')||'<tr><td colspan="4" class="muted">No warehouses</td></tr>')+'</table></div></div>'+
  '<div class="surface" style="margin-top:16px"><div class="support-summary"><h2>Inventory (stock by warehouse)</h2><div><button class="btn ghost sm" onclick="invRelease()">Release reservation</button> <a class="btn ghost sm" href="'+API+'/api/inventory/export" target="_blank">Export CSV</a></div></div><div class="table-wrap"><table><tr><th>SKU</th><th>Warehouse</th><th>On hand</th><th>Reserved</th><th>Available</th><th>Actions</th></tr>'+(inv.map(i=>'<tr><td>'+i.sku+'</td><td>'+i.warehouseId+'</td><td>'+i.onHandQty+'</td><td>'+i.reservedQty+'</td><td><b>'+i.availableQty+'</b></td><td><button class="btn ghost sm" onclick="invAdjust(\''+i.id+'\')">Adjust</button> <button class="btn ghost sm" onclick="invReserve(\''+i.id+'\')">Reserve</button> <button class="btn ghost sm" onclick="invTransfer(\''+i.id+'\')">Transfer</button></td></tr>').join('')||'<tr><td colspan="6" class="muted">No inventory</td></tr>')+'</table></div></div>'+
  '<div class="two-col" style="margin-top:16px"><div class="surface"><h2>Recent stock movements</h2><div class="table-wrap"><table><tr><th>SKU</th><th>Type</th><th>Delta</th><th>On hand</th><th>Reserved</th></tr>'+(moves.map(m=>'<tr><td>'+m.sku+'</td><td class="small">'+m.type+'</td><td>'+m.qtyDelta+'</td><td>'+m.beforeOnHand+'→'+m.afterOnHand+'</td><td>'+m.beforeReserved+'→'+m.afterReserved+'</td></tr>').join('')||'<tr><td colspan="5" class="muted">No movements</td></tr>')+'</table></div></div><div class="surface"><h2>Reservations / Alerts</h2><p class="small muted">Active reservations</p>'+(resv.map(r=>'<div class="feature-row"><div><h3>'+r.id+'</h3><p>'+r.inventoryItemId+' · qty '+r.qty+' · '+r.status+'</p></div></div>').join('')||'<p class="muted small">None</p>')+'<p class="small muted" style="margin-top:10px">Low stock alerts</p>'+(alerts.map(a=>'<div class="feature-row"><div><h3>'+a.sku+'</h3><p>Available '+a.availableQty+' / threshold '+a.threshold+'</p></div><span class="status gold">'+a.status+'</span></div>').join('')||'<p class="muted small">No alerts</p>')+'</div></div>'+
  '<div class="surface" style="margin-top:16px"><h2>Add product</h2><div class="two-col"><div><div class="field"><label for="vpName">Name</label><input id="vpName"></div><div class="field"><label for="vpCat">Category</label><input id="vpCat" value="Electronics"></div></div><div><div class="field"><label for="vpPrice">Price</label><input id="vpPrice" type="number"></div><div class="field"><label for="vpMrp">MRP</label><input id="vpMrp" type="number"></div></div></div><p id="vpMsg" class="error-note" role="alert"></p><button class="btn" onclick="vendorAddProduct()">Add product</button></div></div>';
}
async function adminPage(){
  const guard=requireRoleUI(['admin','SUPER_ADMIN']);
  if(!guard.ok) return '<div class="wrap">'+crumb('Admin')+pageHead('Admin Dashboard','Role-specific access')+'<div class="surface"><h2>'+guard.msg+'</h2>'+(guard.login?'<a class="btn gold" href="/login/?next=%2Faccount">Login</a> <a class="btn ghost" href="/register/?next=%2Faccount">Create account</a>':'')+'<p class="small muted" style="margin-top:8px">Administrator access required.</p></div></div>';
  state.adminTab=state.adminTab||'overview';
  const data=await loadDashboardData();
  const stats=data.stats||{}, orders=data.orders||[], users=data.users||[], vendors=data.vendors||[], products=data.products||[], payments=data.payments||[], recon=data.recon||{}, flags=data.flags||{}, audit=data.audit||[], kyc=data.kyc||[], cms=data.cms||{};
  const err=k=>data[k+'_error']?'<div class="notice">Failed to load '+k+': '+esc(data[k+'_error'])+'</div>':'';
  const tabs=['overview','customers','vendors','kyc','moderation','orders','payments','finance','cms','flags','audit'];
  const q=state.adminQ||''; const filteredOrders=tableFilterRows(orders,q,['id','customer','status']); const pged=paginate(filteredOrders,state.adminPage||1,8);
  let body='';
  if(state.adminTab==='overview'){
    body=err('stats')+err('ops')+'<div class="stats four"><div class="stat"><small>Users</small><b>'+(stats.users??'-')+'</b></div><div class="stat"><small>Vendors</small><b>'+(stats.vendors??'-')+'</b></div><div class="stat"><small>Products</small><b>'+(stats.products??'-')+'</b></div><div class="stat"><small>Orders</small><b>'+(stats.orders??'-')+'</b></div></div><div class="two-col" style="margin-top:16px">'+barChartHtml('Marketplace overview (real data)',[{label:'Users',value:stats.users||0},{label:'Vendors',value:stats.vendors||0},{label:'Products',value:stats.products||0},{label:'Orders',value:stats.orders||0},{label:'Payments',value:payments.length||0}])+'<div class="surface"><h2>Activity history</h2>'+(audit.slice(-6).reverse().map(a=>'<div class="feature-row"><div><h3>'+a.action+'</h3><p>'+(a.detail||'')+'</p></div><span class="small muted">'+((a.at||'').toString().slice(0,16))+'</span></div>').join('')||'<p class="muted small">No activity yet.</p>')+'</div></div>';
  } else if(state.adminTab==='customers'){
    const rows=tableFilterRows(users,q,['name','email','role']);
    body=err('users')+'<div class="toolbar"><input placeholder="Search customers..." aria-label="Search customers" value="'+esc(q)+'" oninput="state.adminQ=this.value"><button class="btn sm" onclick="render()">Search</button><button class="btn ghost sm" onclick="exportCsv(\'users.csv\','+JSON.stringify(users).replace(/</g,'\\u003c')+')">Export</button></div><div class="surface"><div class="table-wrap"><table><tr><th>Name</th><th>Email</th><th>Role</th></tr>'+(rows.map(u=>'<tr><td>'+u.name+'</td><td class="small">'+u.email+'</td><td>'+u.role+'</td></tr>').join('')||'<tr><td colspan="3" class="muted">No users found.</td></tr>')+'</table></div></div>';
  } else if(state.adminTab==='vendors'||state.adminTab==='kyc'){
    const rows=tableFilterRows(kyc.length?kyc:vendors,q,['name','email','kycStatus','id']);
    body=err('kyc')+'<div class="surface"><div class="support-summary"><h2>Vendors / KYC</h2><button class="btn ghost sm" onclick="exportCsv(\'vendors.csv\','+JSON.stringify(rows).replace(/</g,'\\u003c')+')">Export</button></div><div class="table-wrap"><table><tr><th>Vendor</th><th>ID</th><th>KYC</th><th>Action</th></tr>'+(rows.map(v=>'<tr><td>'+v.name+'</td><td class="small">'+v.id+'</td><td><span class="status '+(v.kycStatus==='APPROVED'?'':'gold')+'">'+(v.kycStatus||'PENDING')+'</span></td><td><button class="btn ghost sm" onclick="reviewKyc(\''+v.id+'\',\'APPROVED\')">Approve</button> <button class="btn ghost sm" onclick="reviewKyc(\''+v.id+'\',\'REJECTED\')">Reject</button></td></tr>').join('')||'<tr><td colspan="4" class="muted">No vendors.</td></tr>')+'</table></div></div>';
  } else if(state.adminTab==='moderation'){
    body=err('products')+'<div class="surface"><div class="support-summary"><h2>Product moderation</h2><button class="btn ghost sm" onclick="exportCsv(\'products.csv\','+JSON.stringify(products).replace(/</g,'\\u003c')+')">Export</button></div><div class="table-wrap"><table><tr><th>Product</th><th>Seller</th><th>Category</th><th>Status</th></tr>'+(products.map(p=>'<tr><td>'+p.name+'</td><td>'+(p.seller||'')+'</td><td>'+(p.cat||'')+'</td><td><span class="status">'+(p.status||'active')+'</span></td></tr>').join('')||'<tr><td colspan="4" class="muted">No products.</td></tr>')+'</table></div></div>';
  } else if(state.adminTab==='orders'){
    body=err('orders')+'<div class="toolbar"><input placeholder="Search orders..." aria-label="Search orders" value="'+esc(q)+'" oninput="state.adminQ=this.value"><button class="btn sm" onclick="render()">Search</button><button class="btn ghost sm" onclick="exportCsv(\'orders.csv\','+JSON.stringify(orders).replace(/</g,'\\u003c')+')">Export</button></div><div class="surface"><div class="table-wrap"><table><tr><th>ID</th><th>Customer</th><th>Total</th><th>Status</th><th>Action</th></tr>'+(pged.rows.map(o=>'<tr><td class="small">'+o.id+'</td><td class="small">'+(o.customer||'')+'</td><td>'+money(o.total||o.grandTotal||0)+'</td><td>'+o.status+'</td><td><button class="btn ghost sm" onclick="setOrderStatus(\''+o.id+'\',\'Confirmed\')">Confirm</button></td></tr>').join('')||'<tr><td colspan="5" class="muted">No orders.</td></tr>')+'</table></div>'+pagerHtml(pged.page,pged.pages,'(p)=>{state.adminPage=p;render()}')+'</div>';
  } else if(state.adminTab==='payments'){
    body=err('payments')+'<div class="surface"><div class="support-summary"><h2>Payments</h2><button class="btn ghost sm" onclick="exportCsv(\'payments.csv\','+JSON.stringify(payments).replace(/</g,'\\u003c')+')">Export</button></div><div class="table-wrap"><table><tr><th>ID</th><th>Order</th><th>Method</th><th>Amount</th><th>Status</th></tr>'+(payments.map(p=>'<tr><td class="small">'+p.id+'</td><td class="small">'+(p.orderId||'')+'</td><td>'+(p.method||'')+'</td><td>'+money(p.amount||0)+'</td><td>'+p.status+'</td></tr>').join('')||'<tr><td colspan="5" class="muted">No payments.</td></tr>')+'</table></div></div>';
  } else if(state.adminTab==='finance'){
    body=err('recon')+err('ledger')+'<div class="stats four"><div class="stat"><small>Captured</small><b>'+money(recon.capturedTotal||0)+'</b></div><div class="stat"><small>Refunded</small><b>'+money(recon.refundedTotal||0)+'</b></div><div class="stat"><small>Gateway fees</small><b>'+money(recon.gatewayFees||0)+'</b></div><div class="stat"><small>Ledger balanced</small><b>'+(recon.ledgerBalanced?'Yes':'No')+'</b></div></div><div class="surface" style="margin-top:16px"><h2>Reconciliation (real)</h2><div class="feature-row"><span>Ledger debit</span><b>'+money(recon.ledgerDebit||0)+'</b></div><div class="feature-row"><span>Ledger credit</span><b>'+money(recon.ledgerCredit||0)+'</b></div><div class="feature-row"><span>Journals</span><b>'+(recon.journals||0)+'</b></div></div>';
  } else if(state.adminTab==='cms'){
    body=err('cms')+'<div class="surface"><h2>CMS configuration</h2><pre style="white-space:pre-wrap;font-size:12px;background:#f7f6f2;padding:12px;border-radius:6px">'+JSON.stringify(cms,null,2).replace(/</g,'\\u003c')+'</pre></div>';
  } else if(state.adminTab==='flags'){
    const entries=Object.entries(flags||{});
    body=err('flags')+'<div class="surface"><h2>Feature flags</h2><div class="table-wrap"><table><tr><th>Flag</th><th>Value</th><th>Action</th></tr>'+(entries.map(([k,v])=>'<tr><td>'+k+'</td><td>'+String(v)+'</td><td><button class="btn ghost sm" onclick="toggleFlag(\''+k+'\','+(!v)+')">Toggle</button></td></tr>').join('')||'<tr><td colspan="3" class="muted">No flags.</td></tr>')+'</table></div></div>';
  } else if(state.adminTab==='audit'){
    body=err('audit')+'<div class="surface"><h2>Audit logs</h2><div class="table-wrap"><table><tr><th>Time</th><th>Actor</th><th>Action</th><th>Detail</th></tr>'+(audit.slice().reverse().map(a=>'<tr><td class="small">'+((a.at||'').toString().slice(0,16))+'</td><td>'+(a.actor||'')+'</td><td>'+(a.action||'')+'</td><td class="small">'+(a.detail||'')+'</td></tr>').join('')||'<tr><td colspan="4" class="muted">No audit events yet.</td></tr>')+'</table></div></div>';
  }
  return '<div class="wrap">'+crumb('Admin')+pageHead('Super Admin Dashboard','Role: '+user.role+' · Real backend data')+'<div class="tabs">'+tabs.map(t=>'<button class="tab '+(state.adminTab===t?'active':'')+'" onclick="state.adminTab=\''+t+'\';render()">'+t+'</button>').join('')+'</div>'+body+'</div>';
}
async function opsPage(){
  const guard=requireRoleUI(['admin','SUPER_ADMIN','SUPPORT','FINANCE','LOGISTICS','WAREHOUSE','KYC','MODERATION','RISK']);
  if(!guard.ok) return '<div class="wrap">'+crumb('Operations')+pageHead('Operations Dashboard','Role-specific workspace')+'<div class="surface"><h2>'+guard.msg+'</h2>'+(guard.login?'<a class="btn gold" href="/login/?next=%2Faccount">Login</a> <a class="btn ghost" href="/register/?next=%2Faccount">Create account</a>':'')+'</div></div>';
  state.opsTab=state.opsTab||'support';
  const tabs=['support','finance','logistics','warehouse','kyc','moderation','risk'];
  let data={}; try{data=await loadDashboardData();}catch(e){}
  const orders=data.orders||[], payments=data.payments||[], recon=data.recon||{}, kyc=data.kyc||[], products=data.products||[], audit=data.audit||[], inv=state.inventory||[];
  let body='';
  if(state.opsTab==='support') body='<div class="surface"><h2>Support queue</h2><div class="table-wrap"><table><tr><th>Order</th><th>Customer</th><th>Status</th><th>Total</th></tr>'+(orders.slice(0,10).map(o=>'<tr><td class="small">'+o.id+'</td><td class="small">'+(o.customer||'')+'</td><td>'+o.status+'</td><td>'+money(o.total||0)+'</td></tr>').join('')||'<tr><td colspan="4" class="muted">No orders.</td></tr>')+'</table></div></div>';
  else if(state.opsTab==='finance') body='<div class="stats four"><div class="stat"><small>Captured</small><b>'+money(recon.capturedTotal||0)+'</b></div><div class="stat"><small>Refunded</small><b>'+money(recon.refundedTotal||0)+'</b></div><div class="stat"><small>Ledger balanced</small><b>'+(recon.ledgerBalanced?'Yes':'No')+'</b></div><div class="stat"><small>Payments</small><b>'+payments.length+'</b></div></div><div class="surface" style="margin-top:16px"><h2>Payments</h2><div class="table-wrap"><table><tr><th>ID</th><th>Amount</th><th>Status</th></tr>'+(payments.slice(0,10).map(p=>'<tr><td class="small">'+p.id+'</td><td>'+money(p.amount||0)+'</td><td>'+p.status+'</td></tr>').join('')||'<tr><td colspan="3" class="muted">No payments.</td></tr>')+'</table></div></div>';
  else if(state.opsTab==='logistics') body='<div class="surface"><h2>Logistics / shipments</h2><div class="table-wrap"><table><tr><th>Sub-order</th><th>Status</th><th>Vendor</th></tr>'+(orders.flatMap(o=>(o.subOrders||[]).map(s=>({...s,parent:o.id}))).slice(0,10).map(s=>'<tr><td class="small">'+s.id+'</td><td>'+s.status+'</td><td>'+s.vendorId+'</td></tr>').join('')||'<tr><td colspan="3" class="muted">No shipments/sub-orders.</td></tr>')+'</table></div></div>';
  else if(state.opsTab==='warehouse') body='<div class="surface"><h2>Warehouse inventory</h2><div class="table-wrap"><table><tr><th>SKU</th><th>WH</th><th>On hand</th><th>Reserved</th><th>Available</th></tr>'+(inv.map(i=>'<tr><td>'+i.sku+'</td><td>'+i.warehouseId+'</td><td>'+i.onHandQty+'</td><td>'+i.reservedQty+'</td><td>'+i.availableQty+'</td></tr>').join('')||'<tr><td colspan="5" class="muted">No inventory.</td></tr>')+'</table></div></div>';
  else if(state.opsTab==='kyc') body='<div class="surface"><h2>KYC queue</h2><div class="table-wrap"><table><tr><th>Vendor</th><th>Status</th><th>Action</th></tr>'+(kyc.map(v=>'<tr><td>'+v.name+'</td><td>'+(v.kycStatus||'PENDING')+'</td><td><button class="btn ghost sm" onclick="reviewKyc(\''+v.id+'\',\'APPROVED\')">Approve</button></td></tr>').join('')||'<tr><td colspan="3" class="muted">No KYC items.</td></tr>')+'</table></div></div>';
  else if(state.opsTab==='moderation') body='<div class="surface"><h2>Moderation queue</h2><div class="table-wrap"><table><tr><th>Product</th><th>Seller</th><th>Status</th></tr>'+(products.map(p=>'<tr><td>'+p.name+'</td><td>'+(p.seller||'')+'</td><td>'+(p.status||'active')+'</td></tr>').join('')||'<tr><td colspan="3" class="muted">No products.</td></tr>')+'</table></div></div>';
  else if(state.opsTab==='risk') body='<div class="surface"><h2>Risk / audit</h2><div class="table-wrap"><table><tr><th>Time</th><th>Action</th><th>Detail</th></tr>'+(audit.slice().reverse().slice(0,15).map(a=>'<tr><td class="small">'+((a.at||'').toString().slice(0,16))+'</td><td>'+a.action+'</td><td class="small">'+(a.detail||'')+'</td></tr>').join('')||'<tr><td colspan="3" class="muted">No audit events.</td></tr>')+'</table></div></div>';
  return '<div class="wrap">'+crumb('Operations')+pageHead('Operations Workspace','Role: '+user.role+' · '+state.opsTab)+'<div class="tabs">'+tabs.map(t=>'<button class="tab '+(state.opsTab===t?'active':'')+'" onclick="state.opsTab=\''+t+'\';render()">'+t+'</button>').join('')+'</div>'+body+'</div>';
}

/* ---------- Reviews (PDP + order modal) ---------- */
async function saveProfile(){
  const name=($('#pfName')||{}).value||'', phone=(($('#pfPhone')||{}).value||'').trim(); const msg=$('#pfMsg'); if(msg) msg.textContent='';
  try{ const u=await api('/api/profile',{method:'PUT',body:JSON.stringify({name:name.trim(),phone})}); if(u&&u.name){ user={...user,...u}; setAuth(token,user); } toast('Profile updated'); await loadAll(); render(); }
  catch(e){ if(msg) msg.textContent=e.message||'Could not update profile'; }
}
async function changeAccountPassword(){
  const cur=($('#pwCur')||{}).value||'', nw=($('#pwNew')||{}).value||'', cf=($('#pwConfirm')||{}).value||''; const msg=$('#pwMsg'); if(msg) msg.textContent='';
  if(nw!==cf){ if(msg) msg.textContent='New passwords do not match.'; return; }
  try{ await api('/api/auth/change-password',{method:'POST',body:JSON.stringify({currentPassword:cur,newPassword:nw})}); if($('#pwCur')) $('#pwCur').value=''; if($('#pwNew')) $('#pwNew').value=''; if($('#pwConfirm')) $('#pwConfirm').value=''; toast('Password updated. Other sessions signed out.'); }
  catch(e){ if(msg) msg.textContent=e.message||'Could not update password'; }
}
function openEmailChangeModal(step){
  const ov=document.getElementById('overlay'); const s=Number(step)||1; const ec=state.emailChange||{};
  if(s===2){
    ov.innerHTML='<div class="modalback" onclick="if(event.target===this)closeModal()"><div class="modal" role="dialog" aria-modal="true" aria-label="Verify new email"><div class="modalhead"><div><h2>Verify new email</h2><p class="small muted" style="margin:4px 0 0">We sent a 6-digit code to '+esc(ec.newEmail||'')+'</p></div><button class="close" onclick="closeModal()" aria-label="Close">×</button></div><form onsubmit="event.preventDefault();submitEmailConfirm()"><div class="field"><label for="ecCode">Verification code</label><input id="ecCode" inputmode="numeric" maxlength="6" placeholder="123456" required autocomplete="one-time-code"></div>'+(ec.devCode?'<div class="notice small" style="margin:0 0 10px">Demo mode verification code: <strong>'+esc(ec.devCode)+'</strong></div>':'')+'<p class="error-note" id="ecErr" role="alert"></p><div class="actions"><button type="button" class="btn ghost" onclick="openEmailChangeModal(1)">Back</button><button type="submit" class="btn gold">Confirm email change</button></div></form></div></div>';
    return;
  }
  ov.innerHTML='<div class="modalback" onclick="if(event.target===this)closeModal()"><div class="modal" role="dialog" aria-modal="true" aria-label="Change email"><div class="modalhead"><div><h2>Change email</h2><p class="small muted" style="margin:4px 0 0">Current: '+esc(user.email||'')+'</p></div><button class="close" onclick="closeModal()" aria-label="Close">×</button></div><form onsubmit="event.preventDefault();submitEmailRequest()"><div class="field"><label for="ecNew">New email address</label><input id="ecNew" type="email" placeholder="you@example.com" required autocomplete="email"></div><div class="field"><label for="ecPwd">Current password</label><input id="ecPwd" type="password" required autocomplete="current-password"></div><p class="error-note" id="ecErr" role="alert"></p><div class="actions"><button type="button" class="btn ghost" onclick="closeModal()">Cancel</button><button type="submit" class="btn gold">Send verification code</button></div></form></div></div>';
}
async function submitEmailRequest(){
  const msg=document.getElementById('ecErr'); if(msg) msg.textContent='';
  const newEmail=(document.getElementById('ecNew')||{}).value||'', currentPassword=(document.getElementById('ecPwd')||{}).value||'';
  try{ const r=await api('/api/profile/email/request',{method:'POST',body:JSON.stringify({newEmail:newEmail.trim(),currentPassword})}); state.emailChange={newEmail:String(r.newEmail||newEmail.trim().toLowerCase()),devCode:r.devCode||''}; openEmailChangeModal(2); }
  catch(e){ if(msg) msg.textContent=e.message||'Could not start email change'; }
}
async function submitEmailConfirm(){
  const msg=document.getElementById('ecErr'); if(msg) msg.textContent='';
  const code=(document.getElementById('ecCode')||{}).value||''; const ec=state.emailChange||{};
  try{ const r=await api('/api/profile/email/confirm',{method:'POST',body:JSON.stringify({newEmail:ec.newEmail,code:code.trim()})}); state.emailChange=null; if(r.token&&r.user) setAuth(r.token,r.user,r.refreshToken); closeModal(); toast('Email changed to '+((r.user&&r.user.email)||ec.newEmail||'')); state.accountTab='profile'; await loadAll(); render(); }
  catch(e){ if(msg) msg.textContent=e.message||'Could not verify code'; }
}
function openPhoneVerifyModal(step){
  const ov=document.getElementById('overlay'); const s=Number(step)||1; const pc=state.phoneChange||{};
  if(s===2){
    ov.innerHTML='<div class="modalback" onclick="if(event.target===this)closeModal()"><div class="modal" role="dialog" aria-modal="true" aria-label="Verify mobile OTP"><div class="modalhead"><div><h2>Verify mobile number</h2><p class="small muted" style="margin:4px 0 0">Enter the 6-digit OTP sent to '+esc(pc.phone||'')+'</p></div><button class="close" onclick="closeModal()" aria-label="Close">×</button></div><form onsubmit="event.preventDefault();confirmPhoneOtp()"><div class="field"><label for="pvOtp">OTP</label><input id="pvOtp" inputmode="numeric" maxlength="6" placeholder="123456" required autocomplete="one-time-code"></div>'+(pc.devOtp?'<div class="notice small" style="margin:0 0 10px">Demo mode OTP: <strong>'+esc(pc.devOtp)+'</strong></div>':'')+'<p class="error-note" id="pvErr" role="alert"></p><div class="actions"><button type="button" class="btn ghost" onclick="openPhoneVerifyModal(1)">Back</button><button type="submit" class="btn gold">Verify phone</button></div></form></div></div>';
    return;
  }
  ov.innerHTML='<div class="modalback" onclick="if(event.target===this)closeModal()"><div class="modal" role="dialog" aria-modal="true" aria-label="Verify phone"><div class="modalhead"><div><h2>Verify phone number</h2><p class="small muted" style="margin:4px 0 0">We will send a one-time password by SMS.</p></div><button class="close" onclick="closeModal()" aria-label="Close">×</button></div><form onsubmit="event.preventDefault();requestPhoneOtp()"><div class="field"><label for="pvPhone">Mobile number</label><input id="pvPhone" value="'+esc((user&&user.phone)||'')+'" placeholder="10-digit Indian mobile" inputmode="numeric" maxlength="10" required></div><p class="error-note" id="pvErr" role="alert"></p><div class="actions"><button type="button" class="btn ghost" onclick="closeModal()">Cancel</button><button type="submit" class="btn gold">Send OTP</button></div></form></div></div>';
}
async function requestPhoneOtp(){
  const msg=document.getElementById('pvErr'); if(msg) msg.textContent='';
  const phone=(document.getElementById('pvPhone')||{}).value||'';
  try{ const r=await api('/api/profile/phone/request',{method:'POST',body:JSON.stringify({phone:phone.trim()})}); state.phoneChange={phone:String(r.phone||phone.trim()),devOtp:r.devOtp||''}; openPhoneVerifyModal(2); }
  catch(e){ if(msg) msg.textContent=e.message||'Could not send OTP'; }
}
async function confirmPhoneOtp(){
  const msg=document.getElementById('pvErr'); if(msg) msg.textContent='';
  const otp=(document.getElementById('pvOtp')||{}).value||''; const pc=state.phoneChange||{};
  try{ const u=await api('/api/profile/phone/confirm',{method:'POST',body:JSON.stringify({phone:pc.phone,otp:otp.trim()})}); state.phoneChange=null; user={...user,...u}; setAuth(token,user); closeModal(); toast('Phone number verified'); await loadAll(); render(); }
  catch(e){ if(msg) msg.textContent=e.message||'Could not verify OTP'; }
}
async function downloadMyData(){
  try{ const data=await api('/api/profile/export'); const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='qvanto-account-export-'+new Date().toISOString().slice(0,10)+'.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),2000); toast('Account data downloaded'); }
  catch(e){ toast(e.message||'Could not export data'); }
}
function openDeleteAccountModal(){
  const ov=document.getElementById('overlay');
  ov.innerHTML='<div class="modalback" onclick="if(event.target===this)closeModal()"><div class="modal" role="dialog" aria-modal="true" aria-label="Delete account"><div class="modalhead"><div><h2>Delete account</h2><p class="small muted" style="margin:4px 0 0">This permanently disables your login and removes personal data.</p></div><button class="close" onclick="closeModal()" aria-label="Close">×</button></div><form onsubmit="event.preventDefault();confirmDeleteAccount()"><div class="notice" style="margin:0 0 12px">This cannot be undone. Your addresses, wishlist, cart, reviews and preferences will be removed. Order records required for tax compliance are retained.</div><div class="field"><label for="delPwd">Current password</label><input id="delPwd" type="password" required autocomplete="current-password"></div><div class="field"><label for="delConfirm">Type DELETE to confirm</label><input id="delConfirm" placeholder="DELETE" autocomplete="off" required></div><p class="error-note" id="delErr" role="alert"></p><div class="actions"><button type="button" class="btn ghost" onclick="closeModal()">Keep account</button><button type="submit" class="btn danger">Delete my account</button></div></form></div></div>';
}
async function confirmDeleteAccount(){
  const msg=document.getElementById('delErr'); if(msg) msg.textContent='';
  const password=(document.getElementById('delPwd')||{}).value||'', confirm=(document.getElementById('delConfirm')||{}).value||'';
  try{ await api('/api/profile/delete',{method:'POST',body:JSON.stringify({password,confirm})}); closeModal(); token=''; user=null; state.orders=[]; state.wishlist=[]; state.addresses=[]; state.notifications=[]; state.cart=[]; state.accountTab='orders'; localStorage.removeItem('qv_token'); localStorage.removeItem('qv_refresh_token'); localStorage.removeItem('qv_user'); refreshToken=''; toast('Account deleted'); go('home'); }
  catch(e){ if(msg) msg.textContent=e.message||'Could not delete account'; }
}
async function cancelSubOrder(orderId, subOrderId){
  if(!confirm('Cancel sub-order '+subOrderId+' for vendor '+ 'in order '+orderId+'? Reserved stock will be released.')) return;
  try{ await api('/api/orders/'+encodeURIComponent(orderId)+'/cancel',{method:'POST',body:JSON.stringify({subOrderId})}); toast('Sub-order '+subOrderId+' cancelled'); await loadAll(); render(); }
  catch(e){ toast(e.message||'Could not cancel sub-order'); }
}
async function cancelOrderFromAccount(id){
  if(!confirm('Cancel order '+id+'? Reserved stock will be released.')) return;
  try{ await api('/api/orders/'+encodeURIComponent(id)+'/cancel',{method:'POST',body:JSON.stringify({})}); toast('Order '+id+' cancelled'); await loadAll(); render(); }
  catch(e){ toast(e.message||'Could not cancel order'); }
}
function openAddressModal(id){
  let a=null; if(id) a=(state.addresses||[]).find(x=>x.id===id); if(id&&!a) return toast('Address not found');
  const overlay=document.getElementById('overlay');
  overlay.innerHTML='<div class="modalback" onclick="if(event.target===this)closeModal()"><div class="modal" style="max-width:560px" role="dialog" aria-modal="true" aria-label="'+(a?'Edit address':'Add address')+'"><div class="modalhead"><h2>'+(a?'Edit address':'Add address')+'</h2><button class="close" onclick="closeModal()" aria-label="Close">×</button></div>'+
    '<form onsubmit="event.preventDefault();saveAddress(\''+(id||'')+'\')"><div class="field"><label for="aName">Full name</label><input id="aName" value="'+esc(a?a.name:(user.name||''))+'" required></div><div class="field"><label for="aPhone">Phone</label><input id="aPhone" value="'+esc(a?(a.phone||''):(user.phone||''))+'" placeholder="10-digit mobile" inputmode="numeric" maxlength="10"></div>'+
    '<div class="field"><label for="aLine1">Address line 1</label><input id="aLine1" value="'+esc(a?(a.line1||a.address||''):'')+'" placeholder="House, street, area" required></div><div class="field"><label for="aLine2">Address line 2 (optional)</label><input id="aLine2" value="'+esc(a?(a.line2||''):'')+'" placeholder="Landmark, apartment"></div>'+
    '<div class="two-col" style="gap:10px"><div class="field"><label for="aCity">City</label><input id="aCity" value="'+esc(a?(a.city||''):'Mumbai')+'" required></div><div class="field"><label for="aState">State</label><input id="aState" value="'+esc(a?(a.state||''):'Maharashtra')+'" required></div></div>'+
    '<div class="two-col" style="gap:10px"><div class="field"><label for="aPin">PIN code</label><input id="aPin" value="'+esc(a?(a.pincode||a.pin||''):'')+'" inputmode="numeric" maxlength="6" required></div><div class="field"><label for="aLabel">Label</label><select id="aLabel" class="native-select">'+['Home','Work','Other'].map(l=>'<option '+(a&&(a.label||'Home')===l?'selected':'')+'>'+l+'</option>').join('')+'</select></div></div>'+
    '<label class="small" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="aDefault" '+(a&&a.isDefault?'checked':'')+(!a?'':'')+'> Set as default address</label><p class="error-note" id="aErr" role="alert"></p>'+
    '<div class="actions"><button type="button" class="btn ghost" onclick="closeModal()">Cancel</button><button type="submit" class="btn gold">Save address</button></div></form></div></div>';
}
async function saveAddress(id){
  const body={name:(($('#aName')||{}).value||'').trim(),phone:(($('#aPhone')||{}).value||'').trim(),line1:(($('#aLine1')||{}).value||'').trim(),line2:(($('#aLine2')||{}).value||'').trim(),city:(($('#aCity')||{}).value||'').trim(),state:(($('#aState')||{}).value||'').trim(),pincode:(($('#aPin')||{}).value||'').trim(),label:(($('#aLabel')||{}).value||'Home'),isDefault:!!(($('#aDefault')||{}).checked)};
  const msg=document.getElementById('aErr'); if(msg) msg.textContent='';
  try{ await api(id?'/api/addresses/'+encodeURIComponent(id):'/api/addresses',{method:id?'PUT':'POST',body:JSON.stringify(body)}); closeModal(); toast(id?'Address updated':'Address added'); await loadAccountExtras(); render(); }
  catch(e){ if(msg) msg.textContent=e.message||'Could not save address'; }
}
async function setDefaultAddress(id){ try{ await api('/api/addresses/'+encodeURIComponent(id)+'/default',{method:'POST',body:'{}'}); toast('Default address updated'); await loadAccountExtras(); render(); }catch(e){ toast(e.message||'Could not update'); } }
async function deleteAddress(id){ if(!confirm('Delete this address?')) return; try{ await api('/api/addresses/'+encodeURIComponent(id),{method:'DELETE'}); toast('Address deleted'); await loadAccountExtras(); render(); }catch(e){ toast(e.message||'Could not delete'); } }
async function redeemReward(id,cost){
  if(!confirm('Redeem this reward for '+cost+' points?')) return;
  try{ await api('/api/loyalty/redeem',{method:'POST',body:JSON.stringify({points:Number(cost),rewardId:id})}); toast('Reward redeemed'); await loadAccountExtras(); render(); }
  catch(e){ toast(e.message||'Could not redeem reward'); }
}
async function markNotificationRead(id){ try{ await api('/api/notifications/'+encodeURIComponent(id)+'/read',{method:'POST',body:'{}'}); await loadAccountExtras(); render(); }catch(e){ toast(e.message); } }
async function markAllNotificationsRead(){ try{ await api('/api/notifications/read-all',{method:'POST',body:'{}'}); toast('All notifications marked read'); await loadAccountExtras(); render(); }catch(e){ toast(e.message); } }
async function toggleNotifPref(channel,on){
  state.notifPrefs={...(state.notifPrefs||{}),[channel]:!!on};
  try{ await api('/api/notifications/preferences',{method:'POST',body:JSON.stringify({channel,optedIn:!!on})}); toast(channel+' notifications '+(on?'enabled':'disabled')); render(); }
  catch(e){ toast(e.message||'Could not update preference'); }
}

/* ---------- Wallet: rewards, gift cards, coupons ---------- */
async function checkGiftCard(){
  const code=(($('#wgCode')||{}).value||'').trim().toUpperCase(); const box=$('#wgResult'); if(!box) return; if(!code){ box.textContent='Enter a gift card code.'; return; }
  box.textContent='Checking…';
  try{ const g=await api('/api/gift-cards/balance?code='+encodeURIComponent(code)); box.innerHTML='<b>'+esc(g.code)+'</b> · '+esc(g.name||'Gift card')+'<br>Balance: <b>'+money(g.balance||0)+'</b> · '+(g.active?'Active':'Inactive / used'); }
  catch(e){ box.textContent=e.message||'Gift card not found'; }
}
async function checkCoupon(){
  const code=(($('#wcCode')||{}).value||'').trim().toUpperCase(); const subtotal=Number((($('#wcSubtotal')||{}).value)||1000); const box=$('#wcResult'); if(!box) return; if(!code){ box.textContent='Enter a coupon code.'; return; }
  box.textContent='Checking…';
  try{ const r=await api('/api/marketing/coupons/validate',{method:'POST',body:JSON.stringify({code,subtotal})}); box.innerHTML='<b>'+esc(r.code)+'</b> gives '+money(r.discount||0)+' off a '+money(subtotal)+' order'+(r.stackable?' · stackable':''); }
  catch(e){ box.textContent=e.message||'Coupon not valid'; }
}
async function applyCoupon(){
  const code=(($('#cpCode')||{}).value||'').trim().toUpperCase(); const box=$('#cpMsg'); if(!box) return;
  try{ const r=await api('/api/marketing/coupons/validate',{method:'POST',body:JSON.stringify({code,subtotal:1000})}); box.innerHTML='<b>'+esc(r.code)+'</b> · '+money(r.discount||0)+' off on ₹1,000'; }
  catch(e){ box.textContent=e.message||'Invalid coupon'; }
}
function walletPage(){
  if(!user) return '<div class="wrap">'+crumb('Rewards & Wallet')+pageHead('Rewards &amp; Wallet','Points, gift cards and coupons')+'<div class="surface empty-state"><div class="empty-icon-badge">'+icon('gift')+'</div><h2>Login required</h2><p class="muted">Login to view your reward points, redeem rewards and check gift cards.</p><div class="actions"><a class="btn gold" href="/login/?next=%2Faccount">Login</a><a class="btn ghost" href="/register/?next=%2Faccount">Create account</a></div></div></div>';
  const a=state.loyalty||{pointsBalance:0,lifetimePoints:0,tier:'BRONZE'}; const rewards=state.rewards||[]; const hist=(state.loyaltyHistory||[]).slice().reverse();
  return '<div class="wrap">'+crumb('Rewards & Wallet')+pageHead('Rewards & Wallet','Earn 1 point per ₹1 · 10 points = ₹1 at checkout',"<button class=\"btn ghost\" onclick=\"go('account')\">My Account</button>")+
    '<div class="wallet-grid" style="margin-bottom:16px"><div class="surface"><div class="small muted">Points balance</div><div style="font:600 34px Georgia,serif;margin:6px 0">'+Number(a.pointsBalance||0).toLocaleString('en-IN')+'</div><span class="badge-pill gold">'+a.tier+' tier</span> <span class="small muted">Worth '+money(Number(a.pointsBalance||0)/10)+'</span><p class="small muted" style="margin:10px 0 0">Lifetime earned: '+Number(a.lifetimePoints||0).toLocaleString('en-IN')+' points</p></div>'+
    '<div class="surface"><h2>Check gift card balance</h2><div class="field"><label for="wgCode">Gift card code</label><input id="wgCode" placeholder="e.g. QVANTO500" autocomplete="off"></div><button class="btn" onclick="checkGiftCard()">Check balance</button><p id="wgResult" class="small" style="margin-top:10px;min-height:18px"></p><p class="small muted">Apply a gift card code at checkout to reduce your payable amount.</p></div>'+
    '<div class="surface"><h2>Check coupon</h2><div class="field"><label for="wcCode">Coupon code</label><input id="wcCode" placeholder="e.g. SAVE10" autocomplete="off"></div><div class="field"><label for="wcSubtotal">Order subtotal (₹)</label><input id="wcSubtotal" type="number" min="1" value="1000"></div><button class="btn" onclick="checkCoupon()">Check coupon</button><p id="wcResult" class="small" style="margin-top:10px;min-height:18px"></p></div></div>'+
    '<div class="surface" style="margin-bottom:16px"><div class="support-summary"><div><h2 style="margin:0">Redeem rewards</h2><p class="small muted" style="margin:4px 0 0">Turn points into Qvanto store vouchers.</p></div><span class="badge-pill">'+rewards.length+' reward(s)</span></div><div class="wallet-grid" style="margin-top:12px">'+(rewards.length?rewards.map(rw=>'<div class="reward-card"><h3>'+rw.name+'</h3><div class="small muted">'+Number(rw.pointsCost).toLocaleString('en-IN')+' points</div><button class="btn sm '+(Number(a.pointsBalance||0)>=Number(rw.pointsCost)?'gold':'ghost')+'" '+(Number(a.pointsBalance||0)>=Number(rw.pointsCost)?'':'disabled')+' onclick="redeemReward(\''+rw.id+'\','+Number(rw.pointsCost)+')">Redeem</button></div>').join(''):'<p class="muted small">No rewards available right now.</p>')+'</div></div>'+
    '<div class="surface"><h2>Points activity</h2>'+(hist.length?'<div class="table-wrap"><table class="history-table"><tr><th>Type</th><th>Points</th><th>Source</th><th>When</th></tr>'+hist.map(e=>'<tr><td>'+badgePill(e.entryType)+'</td><td><b>'+(Number(e.points)>0?'+':'')+(Number(e.points)||0).toLocaleString('en-IN')+'</b></td><td>'+esc(e.sourceType||'')+'</td><td class="small muted">'+String(e.createdAt||'').slice(0,16)+'</td></tr>').join('')+'</table></div>':'<p class="muted small">No points activity yet. Place an order to start earning.</p>')+'</div>'+membershipHtml()+referralHtml()+'</div>';
}
function membershipHtml(){
  const plans=state.subPlans||[]; const subs=state.mySubs||[]; const bills=(state.myBilling||[]).slice().reverse();
  const active=subs.find(s=>['ACTIVE','PAST_DUE'].includes(String(s.status)));
  const planCards=plans.length?plans.map(pl=>{ const isCur=active&&active.planId===pl.id; return '<div class="plan-card"><h3>'+esc(pl.name)+'</h3><div class="price">'+money(pl.monthlyPrice||0)+'<span class="small muted" style="font-weight:400"> / month</span></div><div class="small muted">'+esc(pl.code||pl.id)+'</div><div style="margin-top:6px">'+(isCur?'<span class="badge-pill green">Current plan · '+esc(active.status.replace(/_/g,' '))+'</span>':'<button class="btn sm gold" onclick="subscribePlan(\''+esc(pl.id)+'\')">Choose plan</button>')+'</div></div>'; }).join(''):'<p class="muted small">No membership plans are configured yet. Admin can create plans in Admin → Marketing → Subscriptions.</p>';
  const curHtml=active?'<div class="muted small" style="margin:10px 0">Current subscription <strong>'+esc(active.id)+'</strong> · '+esc(active.status)+' · next billing '+String(active.nextBillingAt||'').slice(0,16)+'</div><div class="muted small" style="margin:4px 0">Auto-renew: '+(active.autoRenew?'<span class="badge-pill green">Enabled (demo mandate)</span>':'<span class="badge-pill">Off</span>')+' <button class="btn ghost sm" type="button" onclick="toggleSubAutoRenew(\''+esc(active.id)+'\','+(!active.autoRenew)+')">'+(active.autoRenew?'Turn off':'Turn on')+'</button></div><p class="small muted" style="margin:4px 0">Scheduled maintenance renews due demo subscriptions automatically when enabled; live mandates require provider credentials.</p><div class="actions" style="margin-top:6px"><button class="btn sm" onclick="renewSub(\''+esc(active.id)+'\')">Renew now</button><button class="btn ghost sm" onclick="cancelSub(\''+esc(active.id)+'\')">Cancel membership</button></div>':'';
  const billsHtml=bills.length?'<div style="margin-top:14px"><h3 style="font:600 16px Georgia,serif;margin:0 0 6px">Billing history</h3>'+bills.map(b=>'<div class="sub-row"><span>'+esc(b.id)+' · '+String(b.createdAt||'').slice(0,16)+'</span><span>'+money(b.amount||0)+' '+badgePill(b.status||'PAID')+'</span></div>').join('')+'</div>':'';
  return '<div class="surface" style="margin-top:16px"><h2>Qvanto Membership</h2><p class="small muted">Subscribe to a membership plan billed monthly. Renew or cancel anytime.</p><div class="wallet-grid" style="margin-top:12px">'+planCards+'</div>'+curHtml+billsHtml+'</div>';
}
function referralHtml(){
  const af=state.affiliate||{}; const link=af.registered&&af.referralCode?(location.origin+'/register/?ref='+encodeURIComponent(af.referralCode)):'';
  const earn=(af.earnings||[]).slice().reverse();
  return '<div class="surface" style="margin-top:16px"><div class="support-summary"><div><h2 style="margin:0">Referral &amp; Reseller Program</h2><p class="small muted" style="margin:4px 0 0">Share your link. Earn 5% commission on referred orders.</p></div>'+(af.registered?'<span class="badge-pill green">'+esc(af.referralCode)+'</span>':'<button class="btn gold sm" onclick="registerAffiliate()">Join program</button>')+'</div>'+
    (af.registered?'<div class="referral-link"><input id="refLink" readonly value="'+esc(link)+'" aria-label="Referral link"><button class="btn sm" onclick="copyReferralLink()">Copy link</button></div><div class="mini-stats" style="margin-top:12px"><div class="mini-stat"><span>Total earned</span><b>'+money(af.totalEarnings||0)+'</b></div><div class="mini-stat"><span>Paid</span><b>'+money(af.paidEarnings||0)+'</b></div><div class="mini-stat"><span>Pending</span><b>'+money(af.pendingEarnings||0)+'</b></div><div class="mini-stat"><span>Signups</span><b>'+Number(af.signups||0)+'</b></div></div>'+(earn.length?'<div style="margin-top:12px">'+earn.map(e=>'<div class="sub-row"><span>Order '+esc(e.orderId||'—')+' · '+String(e.createdAt||'').slice(0,16)+'</span><span>'+money(e.commission||0)+' '+badgePill(e.status||'PENDING')+'</span></div>').join('')+'</div>':'<p class="small muted" style="margin-top:10px">No referral commissions yet. Share your link to start earning.</p>'):'<p class="small muted" style="margin-top:10px">Join to get your unique referral link and track commissions.</p>')+'</div>';
}
async function subscribePlan(planId){ try{ await api('/api/subscriptions',{method:'POST',body:JSON.stringify({planId})}); toast('Membership activated'); await loadAll(); render(); }catch(e){ toast(e.message||'Could not subscribe'); } }
async function toggleSubAutoRenew(id,on){ try{ await api('/api/subscriptions/'+encodeURIComponent(id)+'/auto-renew',{method:'PUT',body:JSON.stringify({autoRenew:!!on})}); toast('Auto-renew '+(on?'enabled in demo mode':'disabled')); await loadAll(); render(); }catch(e){ toast(e.message||'Could not update auto-renew'); } }
async function renewSub(id){ try{ await api('/api/subscriptions/'+encodeURIComponent(id)+'/renew',{method:'POST',body:JSON.stringify({paymentSuccess:true})}); toast('Membership renewed'); await loadAll(); render(); }catch(e){ toast(e.message||'Could not renew'); } }
async function cancelSub(id){ if(!confirm('Cancel this membership?')) return; try{ await api('/api/subscriptions/'+encodeURIComponent(id)+'/cancel',{method:'POST',body:'{}'}); toast('Membership cancelled'); await loadAll(); render(); }catch(e){ toast(e.message||'Could not cancel'); } }
async function registerAffiliate(){ try{ await api('/api/affiliates/register',{method:'POST',body:'{}'}); toast('Joined referral program'); await loadAll(); render(); }catch(e){ toast(e.message||'Could not join program'); } }
function copyReferralLink(){ const el=document.getElementById('refLink'); if(!el) return; el.select(); try{ navigator.clipboard.writeText(el.value); toast('Referral link copied'); }catch(e){ document.execCommand('copy'); toast('Referral link copied'); } }

/* ---------- Order tracking ---------- */
function timelineHtml(history){
  const list=(history||[]).slice().reverse();
  if(!list.length) return '';
  return '<ul class="timeline">'+list.map(h=>'<li class="tl-item"><b>'+String(h.status||'').replace(/_/g,' ')+'</b><small>'+String(h.at||'').slice(0,16)+(h.note?' · '+h.note:'')+(h.by?' · by '+h.by:'')+'</small></li>').join('')+'</ul>';
}
async function trackingPage(){
  if(!user) return '<div class="wrap">'+crumb('Track Order')+pageHead('Track Order','Shipment status and timeline')+'<div class="surface empty-state"><div class="empty-icon-badge">'+icon('truck')+'</div><h2>Login required</h2><p class="muted">Login to track your order.</p><div class="actions"><a class="btn gold" href="/login/?next=%2Faccount">Login</a><a class="btn ghost" href="/register/?next=%2Faccount">Create account</a></div></div></div>';
  const oid=state.trackingId; if(!oid) return '<div class="wrap">'+crumb('Track Order')+pageHead('Track Order','Shipment status and timeline')+'<div class="surface"><h2>No order selected</h2><button class="btn" onclick="go(\'account\')">Back to orders</button></div></div>';
  let o=null,err=null; try{ o=await api('/api/orders/'+encodeURIComponent(oid)+'/tracking'); state.tracking=o; }catch(e){ err=e.message||'Could not load order'; }
  if(!o) return '<div class="wrap">'+crumb('Track Order')+pageHead('Track Order',oid)+'<div class="surface"><h2>'+(err?'Order unavailable':'Order not found')+'</h2><p class="muted">'+esc(err||'')+'</p><button class="btn" onclick="go(\'account\')">Back to orders</button></div></div>';
  const subs=o.subOrders||[]; const ships=o.shipments||[]; const items=o.items||[];
  const canCancel=!['CANCELLED','DELIVERED','COMPLETED'].includes(String(o.status||'').toUpperCase())&&!(subs.length&&subs.every(so=>so.status==='CANCELLED'));
  return '<div class="wrap">'+crumb('Track Order')+pageHead('Track Order',o.id+' · '+(o.paymentMethod||'COD')+' · '+money(o.total||0),'<button class="btn ghost" onclick="go(\'account\')">Back to orders</button>')+
    '<div class="surface" style="margin-bottom:16px"><div class="support-summary"><div><h2 style="margin:0">Order status</h2><p class="small muted" style="margin:4px 0 0">Placed '+String(o.createdAt||o.date||'').slice(0,16)+'</p></div><div>'+badgePill(o.status)+' '+badgePill(o.paymentStatus||'PENDING')+'</div></div>'+
    '<div class="order-items" style="margin-top:10px">'+items.map(i=>Number(i.qty||1)+' × '+i.name+' — '+money((Number(i.unitPrice||i.price||0))*Number(i.qty||1))).join(' · ')+'</div>'+timelineHtml(o.statusHistory)+
    (canCancel?'<div class="actions"><button class="btn danger sm" onclick="cancelOrderFromAccount(\''+o.id+'\')">Cancel order</button></div>':'')+'</div>'+
    '<div class="two-col"><div><div class="surface" style="margin-bottom:16px"><h2>Vendor sub-orders</h2>'+(subs.length?subs.map(so=>{ const st=String(so.status||'').toUpperCase(); const canSubCancel=!['CANCELLED','DELIVERED','COMPLETED','RETURNED','REJECTED'].includes(st); return '<div class="review-item"><div class="support-summary"><strong>'+so.id+'</strong><span>'+badgePill(so.status)+'</span></div><div class="small muted" style="margin:4px 0">Vendor '+so.vendorId+' · '+money(so.subtotal||0)+'</div>'+(so.items||[]).map(i=>'<div class="small">'+Number(i.qty||1)+' × '+i.name+'</div>').join('')+timelineHtml(so.statusHistory)+(canSubCancel?'<div class="actions" style="margin-top:6px"><button class="btn danger sm" onclick="cancelSubOrder(\''+o.id+'\',\''+so.id+'\')">Cancel this sub-order</button></div>':'')+'</div>'; }).join(''):'<p class="muted small">No vendor sub-orders.</p>')+'</div>'+
    '<div class="surface"><h2>Shipments</h2>'+(ships.length?ships.map(s=>'<div class="review-item"><div class="support-summary"><strong>'+s.id+'</strong><span>'+badgePill(s.status)+'</span></div><div class="small muted" style="margin:4px 0">'+(s.provider||'Courier')+' · Tracking <b>'+s.trackingNumber+'</b></div>'+timelineHtml(s.events)+'</div>').join(''):'<p class="muted small">No shipment has been created yet. The seller will dispatch your items soon.</p>')+'</div></div>'+
    '<div class="surface"><h2>Payment &amp; offers</h2><div class="quote-line"><span>Subtotal (incl. GST)</span><b>'+money(o.subtotal||0)+'</b></div>'+(Number(o.offerDiscount)>0?'<div class="quote-line disc"><span>Offer '+esc(o.offerCode||'')+'</span><b>− '+money(o.offerDiscount)+'</b></div>':'')+(Number(o.giftCardDiscount)>0?'<div class="quote-line disc"><span>Gift card '+esc(o.giftCardCode||'')+'</span><b>− '+money(o.giftCardDiscount)+'</b></div>':'')+(Number(o.pointsDiscount)>0?'<div class="quote-line disc"><span>Reward points</span><b>− '+money(o.pointsDiscount)+'</b></div>':'')+'<div class="quote-line"><span>Delivery</span><b>'+(Number(o.shipping)>0?money(o.shipping):'Free')+'</b></div><div class="quote-line"><span>'+(o.taxInclusive===true?'GST (included)':'GST')+'</span><b>'+money(o.tax||0)+'</b></div><div class="quote-line quote-total"><span>Total</span><b>'+money(o.total||0)+'</b></div>'+(o.paymentStatus==='PENDING'&&o.paymentMethod!=='COD'?'<button class="btn gold" style="margin-top:10px" onclick="payOrderFromAccount(\''+o.id+'\')">Pay now · '+money(o.total||0)+'</button>':'')+'</div></div></div>';
}

async function payOrder(orderId, amount, method){
  const p=await api('/api/payments/initiate',{method:'POST',body:JSON.stringify({orderId, amount:Number(amount), method:method||'UPI', idempotencyKey:'pay_'+orderId+'_'+Date.now()})});
  const v=await api('/api/payments/'+encodeURIComponent(p.id)+'/verify',{method:'POST',body:JSON.stringify({success:true})});
  await loadAll();
  return v;
}
async function payOrderFromAccount(orderId){
  const o=(state.orders||[]).find(x=>x.id===orderId); if(!o) return toast('Order not found');
  if(String(o.paymentMethod||'').toUpperCase()==='RAZORPAY' || String(o.paymentGateway||'').toUpperCase()==='RAZORPAY'){
    try{ await openRazorpayCheckout(o); toast('Payment successful'); await loadAll(); state.lastOrder=(state.orders||[]).find(x=>x.id===orderId)||o; render(); }
    catch(e){ toast(e.message||'Payment failed','error'); }
    return;
  }
  try{ await payOrder(orderId, o.total, o.paymentMethod||'UPI'); toast('Payment captured for '+orderId); await loadAll(); state.lastOrder=(state.orders||[]).find(x=>x.id===orderId)||o; render(); }
  catch(e){ toast(e.message||'Payment failed'); }
}
function trackOrder(orderId){ state.trackingId=orderId; go('tracking'); }
async function placeOrder(){
  if(!user){ requireLogin('Please login to place your order'); return; }
  const c=state.checkout; const items=state.cart||[];
  if(!items.length){ toast('Your cart is empty'); return; }
  let address;
  if(c.useNewAddress || !c.selectedAddressId || !(state.addresses||[]).some(a=>a.id===c.selectedAddressId)){
    const name=($('#ckName')||{}).value||'', phone=(($('#ckPhone')||{}).value||'').trim(), line1=(($('#ckLine1')||{}).value||'').trim(), city=(($('#ckCity')||{}).value||'').trim(), stateV=(($('#ckState')||{}).value||'').trim(), pincode=(($('#ckPin')||{}).value||'').trim();
    if(!name.trim()||!line1||!city||!stateV||!pincode){ checkoutError('Please complete the delivery address.'); return; }
    if(phone && !/^\d{10}$/.test(phone)){ checkoutError('Enter a valid 10-digit phone number.'); return; }
    if(!/^\d{6}$/.test(pincode)){ checkoutError('Enter a valid 6-digit PIN code.'); return; }
    address={name:name.trim(),phone,line1,city,state:stateV,pincode};
    if(($('#ckSave')||{}).checked){ try{ const saved=await api('/api/addresses',{method:'POST',body:JSON.stringify({...address,label:'Home'})}); address.addressId=saved.id; }catch(e){} }
  } else {
    const a=(state.addresses||[]).find(x=>x.id===c.selectedAddressId);
    address={addressId:a.id,name:a.name,phone:a.phone,line1:a.line1||a.address,city:a.city,state:a.state,pincode:a.pincode||a.pin};
  }
  const idem='ck_'+Date.now()+'_'+Math.random().toString(16).slice(2);
  const method=($('#ckPay')||{}).value||'COD';
  const pin=address.pincode||address.pin||'';
  try{
    const estTotal=(c.quote&&Number(c.quote.total))||items.reduce((a,i)=>a+Number(i.price||0)*Number(i.qty||1),0);
    const sv=await api('/api/logistics/serviceability?pincode='+encodeURIComponent(pin)+(method==='COD'?'&method=COD&amount='+encodeURIComponent(estTotal):''));
    if(!sv.serviceable){ checkoutError(sv.message||'Delivery is not available at this PIN code'); return; }
    if(method==='COD' && !sv.cod){ checkoutError('Cash on Delivery is not available for this PIN code or order value. Choose UPI or Card.'); return; }
  }catch(e){}
  const body={idempotencyKey:idem,address,paymentMethod:method,promoCode:c.promoCode||'',giftCardCode:c.giftCardCode||'',usePoints:!!c.usePoints,deviceId:deviceId()};
  const btn=$('#ckPlaceBtn'); if(btn){ btn.disabled=true; btn.textContent='Placing order…'; }
  try{
    let o=await api('/api/orders',{method:'POST',headers:{'Idempotency-Key':idem},body:JSON.stringify(body)});
    let rzpErr=false;
    if(method==='RAZORPAY'){
      if(o.paymentStatus!=='CAPTURED'){
        try{ await openRazorpayCheckout(o); toast('Payment successful'); }
        catch(payErr){ rzpErr=true; toast(payErr.message||'Payment failed or cancelled','error'); }
      }
    } else if(method!=='COD' && o.paymentStatus==='PENDING'){
      try{ await payOrder(o.id, o.total, method); }catch(payErr){ toast('Order placed. Payment pending: '+(payErr.message||'gateway error')); }
    }
    state.checkout={promoCode:'',giftCardCode:'',usePoints:false,quote:null,quoteError:'',useNewAddress:false,selectedAddressId:null,form:null,saveAddress:true};
    await loadAll();
    state.lastOrder=(state.orders||[]).find(x=>x.id===o.id)||o;
    if(method==='RAZORPAY'){
      if(state.lastOrder.paymentStatus!=='CAPTURED' && !rzpErr) toast('Order placed. Payment is pending — use Pay now to complete payment.','info');
    } else { toast('Order placed successfully'); }
    go('confirmation');
  }catch(err){ checkoutError(err.message||'Could not place order'); const b=$('#ckPlaceBtn'); if(b){ b.disabled=false; b.textContent='Place order'; } }
}

async function placeBid(id){ const amount=Number($('#bid_'+id).value); if(!amount){toast('Enter bid');return;} try{await api('/api/auctions/'+id+'/bids',{method:'POST',body:JSON.stringify({amount, bidder:user?user.name:'Guest'})}); toast('Bid placed'); await loadAll(); render();}catch(e){toast(e.message)} }
async function createRfq(){ try{await api('/api/rfq',{method:'POST',body:JSON.stringify({title:$('#rfqTitle').value,qty:Number($('#rfqQty').value||0),details:$('#rfqDesc').value, buyer:user?user.name:'Guest'})}); $('#rfqMsg').textContent='RFQ submitted'; await loadAll(); render();}catch(e){$('#rfqMsg').textContent=e.message} }
async function vendorAddProduct(){
  try{await api('/api/products',{method:'POST',body:JSON.stringify({name:$('#vpName').value,cat:$('#vpCat').value,price:Number($('#vpPrice').value||0),mrp:Number($('#vpMrp').value||0),stock:50,rating:4.5,seller:user?user.name:'Vendor'})}); $('#vpMsg').textContent='Product added'; await loadAll(); render();}
  catch(e){$('#vpMsg').textContent=e.message;}
}
async function setOrderStatus(id,status){ try{await api('/api/admin/orders/'+id+'/status',{method:'PUT',body:JSON.stringify({status})}); toast('Order updated'); render();}catch(e){toast(e.message)} }

async function loadInventory(){
  try{ state.inventory = await api('/api/inventory'); state.warehouses = await api('/api/warehouses'); state.movements = await api('/api/inventory/movements'); state.invAlerts = await api('/api/inventory/alerts'); state.reservations = await api('/api/inventory/reservations'); }catch(e){ state.inventory=state.inventory||[]; }
}
function requireRoleUI(allowed){
  if(!user) return {ok:false,msg:'Login required.',login:true};
  const r=(user.role||'customer').toLowerCase();
  const ok = allowed.map(x=>x.toLowerCase()).includes(r);
  return {ok, msg:`No permission. Your role: ${user.role||'customer'}. Required: ${allowed.join(', ')}`};
}
function tableFilterRows(rows, q, fields){ if(!q) return rows; const s=q.toLowerCase(); return rows.filter(r=>fields.some(f=>String(r[f]||'').toLowerCase().includes(s))); }
function paginate(rows, page, size){ const total=rows.length; const pages=Math.max(1,Math.ceil(total/size)); const p=Math.min(Math.max(1,page),pages); return {rows:rows.slice((p-1)*size,p*size), page:p, pages, total}; }
function pagerHtml(page,pages,cb){ if(pages<=1) return ''; let out='<div style="display:flex;gap:6px;align-items:center;margin-top:10px">'; for(let i=1;i<=pages;i++){ out+=`<button class="btn ghost sm" style="${i===page?'background:#10171e;color:#fff':''}" onclick="${cb}(${i})">${i}</button>` } out+='</div>'; return out; }
function barChartHtml(title, items){ // simple CSS bar chart from real numbers
  const max=Math.max(1,...items.map(i=>Number(i.value)||0));
  return `<div class="surface"><h3 style="margin-top:0">${title}</h3>${items.length?items.map(i=>`<div style="margin:8px 0"><div class="small muted" style="display:flex;justify-content:space-between"><span>${i.label}</span><span>${i.value}</span></div><div style="height:8px;background:#eee;border-radius:4px"><div style="height:8px;width:${Math.round((Number(i.value)||0)/max*100)}%;background:#b78c62;border-radius:4px"></div></div></div>`).join(''):'<p class="muted small">No data yet.</p>'}</div>`;
}
function exportCsv(name, rows){
  if(!rows.length){ toast('No data to export'); return; }
  const keys=Object.keys(rows[0]); const esc=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
  const csv=[keys.join(',')].concat(rows.map(r=>keys.map(k=>esc(r[k])).join(','))).join('\n');
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'})); a.download=name; a.click();
}
async function loadDashboardData(){
  const out={}; const tasks=[];
  const safe=async(k,fn)=>{ try{ out[k]=await fn(); }catch(e){ out[k]=null; out[k+'_error']=e.message; } };
  await safe('stats',()=>api('/api/admin/stats'));
  await safe('orders',()=>api('/api/admin/orders'));
  await safe('users',()=>api('/api/admin/users'));
  await safe('vendors',()=>api('/api/vendors'));
  await safe('products',()=>api('/api/products').then(d=>d.products||[]));
  await safe('payments',()=>api('/api/payments'));
  await safe('ledger',()=>api('/api/admin/finance/ledger'));
  await safe('recon',()=>api('/api/admin/finance/reconciliation'));
  await safe('flags',()=>api('/api/admin/feature-flags'));
  await safe('audit',()=>api('/api/admin/audit-logs'));
  await safe('kyc',()=>api('/api/admin/kyc'));
  await safe('cms',()=>api('/api/admin/cms'));
  await safe('ops',()=>api('/api/ops/summary'));
  return out;
}
async function invAdjust(id){ const delta=Number(prompt('Adjustment delta (e.g. 5 or -2):','1')); if(!delta) return; const reason=prompt('Reason','Manual adjustment')||'Manual adjustment'; try{await api('/api/inventory/'+id+'/adjust',{method:'POST',body:JSON.stringify({delta,reason})}); toast('Stock adjusted'); render();}catch(e){toast(e.message)} }
async function invReserve(id){ const qty=Number(prompt('Qty to reserve','1')); if(!qty) return; try{const r=await api('/api/inventory/'+id+'/reserve',{method:'POST',body:JSON.stringify({qty,referenceId:'manual-'+Date.now()})}); toast('Reserved '+r.id); render();}catch(e){toast(e.message)} }
async function invRelease(){ const id=prompt('Reservation ID to release:'); if(!id) return; try{await api('/api/inventory/_/release',{method:'POST',body:JSON.stringify({reservationId:id})}); toast('Released'); render();}catch(e){toast(e.message)} }
async function invTransfer(id){ const qty=Number(prompt('Qty to transfer','1')); const toWh=prompt('To warehouse ID (e.g. wh1):','wh1'); if(!qty||!toWh) return; try{await api('/api/inventory/'+id+'/transfer',{method:'POST',body:JSON.stringify({qty,toWarehouseId:toWh})}); toast('Transferred'); render();}catch(e){toast(e.message)} }
async function createWarehouse(){ const name=prompt('Warehouse name'); if(!name) return; try{await api('/api/warehouses',{method:'POST',body:JSON.stringify({name,code:'WH-'+Date.now(),vendorId:'v1',city:'Mumbai',state:'MH',pincode:'400001'})}); toast('Warehouse created'); render();}catch(e){toast(e.message)} }
async function createInventoryItem(){ const sku=prompt('SKU','SKU-NEW'); const wh=prompt('Warehouse ID','wh1'); const onHand=Number(prompt('On hand qty','10')||'0'); try{await api('/api/inventory',{method:'POST',body:JSON.stringify({sku,warehouseId:wh,onHandQty:onHand,vendorId:'v1',offerRef:sku.toLowerCase()})}); toast('Inventory item created'); render();}catch(e){toast(e.message)} }
async function reviewKyc(vendorId,status){ try{await api('/api/admin/kyc/review',{method:'POST',body:JSON.stringify({vendorId,status})}); toast('KYC updated'); render(); }catch(e){toast(e.message)} }
async function applyCoupon(){ try{ const r=await api('/api/marketing/coupons/validate',{method:'POST',body:JSON.stringify({code:($('#cpCode').value||'').toUpperCase(),subtotal:1000})}); $('#cpMsg').textContent=`${r.code}: discount ₹${r.discount} (stackable: ${r.stackable})`; }catch(e){ $('#cpMsg').textContent=e.message||'Invalid coupon'; } }
async function loadLoyaltyBox(){ const box=document.getElementById('loyaltyBox'); if(!box) return; try{ const a=await api('/api/loyalty/account'); const h=await api('/api/loyalty/history'); box.innerHTML=`<b>${a.pointsBalance} points</b> · tier ${a.tier}<div style="margin-top:6px">${h.slice(-5).reverse().map(e=>`<div>${e.entryType} ${e.points} pts</div>`).join('')||'No activity yet.'}</div>`; }catch(e){ box.textContent='Unavailable'; } }
async function openInvoice(orderId){
  try{
    const r=await fetch(API+'/api/orders/'+encodeURIComponent(orderId)+'/invoice?format=html',{headers:token?{Authorization:'Bearer '+token}:{}});
    if(!r.ok) throw new Error('Invoice is not available for this order');
    const html=await r.text(); const w=window.open('','_blank');
    if(w){ w.document.open(); w.document.write(html); w.document.close(); }
    else { const blob=new Blob([html],{type:'text/html'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.target='_blank'; a.rel='noopener'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),10000); }
  }catch(e){ toast(e.message||'Could not open invoice'); }
}
async function loadSecurityBox(){
  const box=document.getElementById('securityBox'); if(!box||!user) return;
  try{
    const st=await api('/api/auth/mfa/status'); const sessions=await api('/api/auth/sessions')||[];
    const mfaHtml=st.enabled
      ? '<div class="mfa-box"><strong>Two-factor authentication is ON</strong><p class="small muted" style="margin:5px 0">'+Number(st.recoveryCodesRemaining||0)+' recovery code(s) remaining. Disable with an authenticator or recovery code.</p><div class="field"><label for="mfaDisableCode">Authenticator or recovery code</label><input id="mfaDisableCode" placeholder="123456 or ABCD-1234"></div><button class="btn danger sm" onclick="disableMfa()">Disable MFA</button></div>'
      : '<div class="mfa-box"><strong>Two-factor authentication is OFF</strong><p class="small muted" style="margin:5px 0">Protect admin/vendor accounts with a 6-digit authenticator code on every sign-in.</p><div id="mfaSetupArea"><button class="btn sm" onclick="setupMfa()">Set up authenticator</button></div></div>';
    const sessHtml=sessions.length?sessions.map(s=>'<div class="session-row"><div><div class="session-device">'+esc(s.device||'Unknown device')+' '+(s.current?'<span class="badge-pill green">This device</span>':'')+'</div><div class="small muted">'+esc(s.ip||'')+' · started '+String(s.createdAt||'').slice(0,16)+'</div></div>'+(s.current?'':'<button class="btn ghost sm" onclick="revokeSession(\''+esc(String(s.id||''))+'\')">Revoke</button>')+'</div>').join(''):'<p class="small muted">No active sessions found.</p>';
    box.innerHTML='<h2>Security &amp; active sessions</h2><div class="two-col" style="gap:16px"><div><h3 style="font:600 16px Georgia,serif;margin:0 0 4px">Two-factor authentication</h3>'+mfaHtml+'</div><div><h3 style="font:600 16px Georgia,serif;margin:0 0 4px">Active sessions</h3>'+sessHtml+'<button class="btn ghost sm" style="margin-top:8px" onclick="revokeOtherSessions()">Sign out other sessions</button></div></div>';
  }catch(e){ box.innerHTML='<h2>Security &amp; active sessions</h2><p class="small muted">Security settings are temporarily unavailable.</p>'; }
}
async function setupMfa(){
  const area=document.getElementById('mfaSetupArea'); if(!area) return;
  try{
    const d=await api('/api/auth/mfa/setup',{method:'POST',body:'{}'}); _mfaSecret=d.secret||'';
    area.innerHTML='<p class="small muted" style="margin:6px 0">Add this secret to Google Authenticator / Authy (account <strong>'+esc(user.email||'')+'</strong>), then enter the 6-digit code.</p><div class="mfa-secret">'+esc(d.secret)+'</div><div class="small muted">Setup key: '+esc(d.secret)+'</div><div class="field" style="margin-top:8px"><label for="mfaEnableCode">Authenticator code</label><input id="mfaEnableCode" inputmode="numeric" maxlength="6" placeholder="123456"></div><button class="btn gold sm" onclick="enableMfa()">Verify &amp; enable MFA</button>';
  }catch(e){ toast(e.message||'Could not start MFA setup'); }
}
async function enableMfa(){
  const code=(document.getElementById('mfaEnableCode')||{}).value||''; if(!/^\d{6}$/.test(code.trim())) return toast('Enter the 6-digit authenticator code');
  try{ const d=await api('/api/auth/mfa/enable',{method:'POST',body:JSON.stringify({code:code.trim()})}); toast('MFA enabled'); if(d.recoveryCodes&&d.recoveryCodes.length){ const ov=document.getElementById('overlay'); ov.innerHTML='<div class="modalback" onclick="if(event.target===this)closeModal()"><div class="modal" style="max-width:520px" role="dialog" aria-modal="true" aria-label="Recovery codes"><div class="modalhead"><h2>Save your recovery codes</h2><button class="close" onclick="closeModal()" aria-label="Close">×</button></div><p class="small muted">Store these single-use codes safely. They will not be shown again.</p><div class="mfa-secret" style="display:block;line-height:1.9">'+d.recoveryCodes.map(esc).join('<br>')+'</div><div class="actions"><button class="btn gold" onclick="closeModal();loadSecurityBox()">I have saved them</button></div></div></div>'; } else loadSecurityBox(); }
  catch(e){ toast(e.message||'Could not enable MFA'); }
}
async function disableMfa(){
  const code=(document.getElementById('mfaDisableCode')||{}).value||''; if(!code.trim()) return toast('Enter an authenticator or recovery code');
  try{ await api('/api/auth/mfa/disable',{method:'POST',body:JSON.stringify({code:code.trim()})}); toast('MFA disabled'); loadSecurityBox(); }
  catch(e){ toast(e.message||'Could not disable MFA'); }
}
async function revokeSession(id){ try{ await api('/api/auth/sessions/'+encodeURIComponent(id),{method:'DELETE'}); toast('Session revoked'); loadSecurityBox(); }catch(e){ toast(e.message||'Could not revoke session'); } }
async function revokeOtherSessions(){ try{ await api('/api/auth/sessions/others',{method:'DELETE'}); toast('Other sessions signed out'); loadSecurityBox(); }catch(e){ toast(e.message||'Could not revoke sessions'); } }

async function toggleFlag(key,value){ try{await api('/api/admin/feature-flags',{method:'POST',body:JSON.stringify({key,value})}); toast('Flag updated'); render(); }catch(e){toast(e.message)} }
async function createTicket(){ if(typeof $!=='function') return; const el=document.querySelector('#tSub'); if(!el) return; try{ await api('/api/support/tickets',{method:'POST',body:JSON.stringify({subject:document.querySelector('#tSub').value,category:document.querySelector('#tCat').value,priority:document.querySelector('#tPri').value,orderId:document.querySelector('#tOrd').value,attachments:evidencePayload('ticket')})}); clearEvidence('ticket'); const m=document.querySelector('#tMsg'); if(m) m.textContent='Ticket created'; toast('Ticket created'); render(); }catch(e){ const m=document.querySelector('#tMsg'); if(m) m.textContent=e.message; } }
async function createReturn(){ if(typeof $!=='function') return; const el=document.querySelector('#rOrd'); if(!el) return; try{ await api('/api/returns',{method:'POST',body:JSON.stringify({orderId:document.querySelector('#rOrd').value,reason:document.querySelector('#rReason').value,amount:Number(document.querySelector('#rAmt').value||0),attachments:evidencePayload('return')})}); clearEvidence('return'); const m=document.querySelector('#rMsg'); if(m) m.textContent='Return requested'; toast('Return requested'); render(); }catch(e){ const m=document.querySelector('#rMsg'); if(m) m.textContent=e.message; } }
