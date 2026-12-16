if (window.Pi) {
  Pi.init({ version: "2.0", sandbox: true });
}

const products = [
  { id: 1, name: "تاج ملكي ذهبي", desc: "تاج فاخر للمجتمع الملكي", price: 1.5, img: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400" },
  { id: 2, name: "ساعة ملكية", desc: "ساعة أنيقة وفخمة", price: 2.2, img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400" },
  { id: 3, name: "عطر ملكي", desc: "عطر شرقي فاخر", price: 0.8, img: "https://images.unsplash.com/photo-1541643600914-78b084683601?w=400" },
  { id: 4, name: "نظارة شمسية", desc: "نظارة ملكية سوداء", price: 0.5, img: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400" },
  { id: 5, name: "حقيبة جلد", desc: "حقيبة جلد طبيعي", price: 1.2, img: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400" },
  { id: 6, name: "خاتم ذهبي", desc: "خاتم ملكي فاخر", price: 0.9, img: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400" }
];

let cart = [];
let piUser = null;

function renderProducts() {
  const box = document.getElementById("products");
  if (!box) return;
  box.innerHTML = products.map(p => `
    <div class="product">
      <img src="${p.img}" alt="${p.name}">
      <h3>${p.name}</h3>
      <p>${p.desc}</p>
      <span class="price">${p.price} Pi</span>
      <button onclick="addToCart(${p.id})">أضف للسلة</button>
    </div>
  `).join("");
}

function addToCart(id) {
  const p = products.find(x => x.id === id);
  cart.push(p);
  renderCart();
}

function renderCart() {
  const box = document.getElementById("cartItems");
  const totalEl = document.getElementById("total");
  if (cart.length === 0) { box.innerHTML = "السلة فارغة"; totalEl.textContent = "0"; return; }
  box.innerHTML = cart.map(p => `<p>${p.name} - ${p.price} Pi</p>`).join("");
  const total = cart.reduce((s, p) => s + p.price, 0);
  totalEl.textContent = total.toFixed(2);
}

function onIncompletePaymentFound(payment) {
  console.log("Incomplete payment", payment);
}

async function loginWithPi() {
  alert("الزر اشتغل");
  try {
    if (!window.Pi) { alert("افتحي من متصفح Pi Browser"); return; }
    const scopes = ["username", "payments"];
    const auth = await window.Pi.authenticate(scopes, onIncompletePaymentFound);
    piUser = auth.user;
    document.getElementById("userInfo").textContent = "أهلا " + piUser.username;
    alert("تم الدخول: " + piUser.username);
  } catch (e) { alert("فشل الدخول: " + e.message); }
}

async function payWithPi() {
  if (cart.length === 0) { alert("السلة فارغة"); return; }
  if (!piUser) { alert("سجلي دخول بـ Pi أولا"); return; }
  const total = cart.reduce((s, p) => s + p.price, 0);
  try {
    await window.Pi.createPayment({
      amount: total,
      memo: "Royal Community Order",
      metadata: { order: Date.now() }
    }, {
      onReadyForServerApproval: (paymentId) => console.log(paymentId),
      onReadyForServerCompletion: (paymentId, txid) => console.log(paymentId, txid),
      onCancel: () => alert("تم إلغاء الدفع"),
      onError: (e) => alert("خطأ: " + e.message)
    });
  } catch (e) { alert("خطأ بالدفع: " + e.message); }
}

document.getElementById("loginBtn").addEventListener("click", loginWithPi);
document.getElementById("payBtn").addEventListener("click", payWithPi);
renderProducts();
renderCart();
window.login = loginWithPi;
