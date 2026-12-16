// Royal Community - App كامل
Pi.init({ version: "2.0", sandbox: false });

const products = [
  {id:1, name:"الاشتراك البرونزي", price:1, desc:"دخول المجتمع + محتوى أسبوعي"},
  {id:2, name:"الاشتراك الفضي", price:3, desc:"كل البرونزي + جروب خاص + دعم"},
  {id:3, name:"الاشتراك الذهبي", price:10, desc:"كل الفضي + مكالمة خاصة + أولوية"},
  {id:4, name:"باقة VIP الملكية", price:25, desc:"كل الذهبي + محتوى حصري VIP"},
  {id:5, name:"استشارة خاصة", price:5, desc:"استشارة 30 دقيقة خاصة"},
  {id:6, name:"كورس كامل", price:15, desc:"كورس شامل + شهادة"},
];

let cart = [];
let currentUser = null;

function renderProducts(){
  const grid = document.getElementById('productsGrid');
  if(!grid) return;
  grid.innerHTML = products.map(p => `
    <div class="product-card">
      <h3>${p.name}</h3>
      <p>${p.desc}</p>
      <div class="price">${p.price} Pi</div>
      <button onclick="addToCart(${p.id})">أضف للسلة</button>
    </div>
  `).join('');
}

function addToCart(id){
  const p = products.find(x => x.id === id);
  cart.push(p);
  updateCart();
  alert('تمت الإضافة للسلة: ' + p.name);
}

function updateCart(){
  const count = document.getElementById('cartCount');
  if(count) count.textContent = cart.length;
  const items = document.getElementById('cartItems');
  const totalEl = document.getElementById('cartTotal');
  if(items){
    items.innerHTML = cart.length === 0 ? '<p>السلة فارغة</p>' : cart.map((p,i)=>`
      <div>${p.name} - ${p.price} Pi <button onclick="removeFromCart(${i})">حذف</button></div>
    `).join('');
  }
  if(totalEl) totalEl.textContent = cart.reduce((s,p)=>s+p.price,0) + ' Pi';
}

function removeFromCart(i){
  cart.splice(i,1);
  updateCart();
}

function openCart(){
  const m = document.getElementById('cartModal');
  if(m) m.style.display = 'block';
}
function closeCart(){
  const m = document.getElementById('cartModal');
  if(m) m.style.display = 'none';
}

// ===== تسجيل الدخول - هاد يلي كان ناقص =====
async function loginWithPi(){
  try{
    const btn = document.getElementById('loginBtn');
    if(btn) btn.textContent = 'جاري تسجيل الدخول...';
    
    const auth = await Pi.authenticate(['username','payments'], onIncompletePaymentFound);
    currentUser = auth.user;
    
    const status = document.getElementById('loginStatus');
    if(status) status.textContent = 'أهلاً ' + currentUser.username + ' ✅';
    if(btn) btn.textContent = 'مسجل دخول: ' + currentUser.username;
    
    alert('أهلاً ' + currentUser.username);
  }catch(e){
    console.log(e);
    alert('لم يتم تسجيل الدخول، حاول مرة ثانية');
    const btn = document.getElementById('loginBtn');
    if(btn) btn.textContent = 'تسجيل دخول بـ Pi';
  }
}

function onIncompletePaymentFound(payment){
  console.log('دفع غير مكتمل', payment);
}

// ===== الدفع =====
async function checkout(){
  if(cart.length === 0){ alert('السلة فارغة'); return; }
  if(!currentUser){ alert('سجل دخول أولاً'); await loginWithPi(); if(!currentUser) return; }
  
  const total = cart.reduce((s,p)=>s+p.price,0);
  try{
    const payment = await Pi.createPayment({
      amount: total,
      memo: 'Royal Community - طلب جديد',
      metadata: { items: cart.map(p=>p.name) }
    }, {
      onReadyForServerApproval: (paymentId) => { console.log('بانتظار الموافقة', paymentId); },
      onReadyForServerCompletion: (paymentId, txid) => { console.log('تم الدفع', paymentId, txid); alert('تم الدفع بنجاح ✅'); cart=[]; updateCart(); closeCart(); },
      onCancel: (paymentId) => { alert('تم إلغاء الدفع'); },
      onError: (error, payment) => { alert('خطأ بالدفع'); }
    });
  }catch(e){ console.log(e); alert('خطأ بالدفع'); }
}

// ربط الأزرار لما تفتح الصفحة
document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  updateCart();
  const loginBtn = document.getElementById('loginBtn');
  if(loginBtn) loginBtn.addEventListener('click', loginWithPi);
  const checkoutBtn = document.getElementById('checkoutBtn');
  if(checkoutBtn) checkoutBtn.addEventListener('click', checkout);
});
