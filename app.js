const $ = selector => document.querySelector(selector);
const money = value => `${Number(value).toLocaleString("ar-SA", { maximumFractionDigits: 2 })} ر.س`;
const products = [
  { id: "grape-leaves", name: "ورق العنب", image: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1000&q=85", sizes: [{ name: "كبير", price: 70 }, { name: "وسط", price: 45 }, { name: "صغير", price: 25 }], pieces: true },
  { id: "cabbage", name: "الملفوف", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1000&q=85", sizes: [{ name: "كبير", price: 70 }, { name: "وسط", price: 45 }, { name: "صغير", price: 25 }], pieces: true },
  { id: "bechamel", name: "مكرونة بالبشاميل", image: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=1000&q=85", sizes: [{ name: "كبير", price: 50 }, { name: "وسط", price: 35 }, { name: "صغير", price: 15 }] },
  { id: "potato-balls", name: "كرات البطاطس", image: "https://images.unsplash.com/photo-1518013431117-eb1465fa5752?auto=format&fit=crop&w=1000&q=85", sizes: [{ name: "كبير", price: 50 }, { name: "وسط", price: 35 }, { name: "صغير", price: 15 }] }
];
const DELIVERY = 10;
const WHATSAPP = "966537107418";
let cart = JSON.parse(localStorage.getItem("lazza-demo-cart") || "[]");
let timer;
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const persist = () => {
  localStorage.setItem("lazza-demo-cart", JSON.stringify(cart));
  $("#cart-count").textContent = cart.reduce((sum, item) => sum + item.quantity, 0).toLocaleString("ar-SA");
};
const resolved = () => cart.map(item => {
  const product = products.find(p => p.id === item.id);
  const pieces = product?.pieces && /^\d+$/.test(String(item.size));
  const size = product?.sizes.find(option => option.name === item.size);
  const price = pieces ? Number(item.size) * 1.5 : Number(size?.price || 0);
  return product ? { ...item, product, price, total: price * item.quantity, label: pieces ? `${item.size} حبة` : item.size } : null;
}).filter(Boolean);
const subtotal = () => resolved().reduce((sum, item) => sum + item.total, 0);
const totals = () => `<div class="totals-line"><span>قيمة المنتجات</span><b>${money(subtotal())}</b></div><div class="totals-line"><span>رسوم التوصيل</span><b>${money(DELIVERY)}</b></div><div class="totals-line total"><span>الإجمالي</span><b>${money(subtotal() + DELIVERY)}</b></div>`;
function toast(text) {
  $("#toast").textContent = text;
  $("#toast").classList.add("visible");
  clearTimeout(timer);
  timer = setTimeout(() => $("#toast").classList.remove("visible"), 2500);
}
function renderProducts() {
  $("#products").innerHTML = products.map((product, index) => {
    const options = product.sizes.map(size => `<option value="${escapeHtml(size.name)}">${escapeHtml(size.name)} · ${money(size.price)}</option>`);
    if (product.pieces) for (let count = 20; count <= 100; count += 10) options.push(`<option value="${count}">${count} حبة · ${money(count * 1.5)}</option>`);
    return `<article class="product-card"><div class="product-image" style="background-image:url('${product.image}')"><span class="product-number">0${index + 1}</span></div><div class="product-details"><h3 class="product-name">${product.name}</h3><p class="product-subtitle">تحضير بيتي · طازج يومياً</p><div class="product-control"><select aria-label="اختيار الحجم لـ ${product.name}">${options.join("")}</select><button class="add-button" data-add="${product.id}" aria-label="أضف إلى السلة">+</button></div><div class="product-price">ابتداءً من ${money(Math.min(...product.sizes.map(size => size.price)))}</div></div></article>`;
  }).join("");
}
function renderCart() {
  const items = resolved();
  $("#cart-items").innerHTML = items.length ? items.map(item => `<article class="cart-row"><div class="cart-thumb" style="background-image:url('${item.product.image}')"></div><div><h3>${item.product.name}</h3><small>${item.label} · ${money(item.price)}</small><div class="quantity-control"><button data-change="-1" data-id="${item.id}" data-size="${item.size}">−</button><span>${item.quantity}</span><button data-change="1" data-id="${item.id}" data-size="${item.size}">+</button></div></div><div><b>${money(item.total)}</b><button class="remove-item" data-remove="${item.id}" data-size="${item.size}">حذف</button></div></article>`).join("") : `<div class="empty-cart">سلتكم بانتظار طبقكم المفضّل ✳</div>`;
  $("#cart-footer").innerHTML = items.length ? `${totals()}<button class="button button-dark full-button" id="go-checkout">إتمام الطلب <span>←</span></button>` : "";
}
$("#products").addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const card = button.closest(".product-card"), size = $("select", card).value;
  const item = cart.find(row => row.id === button.dataset.add && String(row.size) === size);
  if (item) item.quantity = Math.min(99, item.quantity + 1);
  else cart.push({ id: button.dataset.add, size, quantity: 1 });
  persist(); renderCart(); toast("أُضيف إلى السلة بكل حب");
});
$("#open-cart").addEventListener("click", () => { renderCart(); $("#cart-overlay").hidden = false; });
document.addEventListener("click", event => {
  if (event.target.matches("[data-close]")) document.querySelectorAll(".overlay").forEach(overlay => overlay.hidden = true);
  const change = event.target.closest("[data-change]");
  if (change) {
    const item = cart.find(row => row.id === change.dataset.id && String(row.size) === change.dataset.size);
    if (item) { item.quantity += Number(change.dataset.change); if (item.quantity < 1) cart = cart.filter(row => row !== item); persist(); renderCart(); }
  }
  const remove = event.target.closest("[data-remove]");
  if (remove) { cart = cart.filter(row => !(row.id === remove.dataset.remove && String(row.size) === remove.dataset.size)); persist(); renderCart(); }
  if (event.target.id === "go-checkout") {
    $("#cart-overlay").hidden = true;
    $("#checkout-summary").innerHTML = totals();
    $("#checkout-overlay").hidden = false;
  }
});
document.querySelectorAll('input[name="paymentMethod"]').forEach(input => input.addEventListener("change", () => {
  $("#transfer-info").hidden = document.querySelector('input[name="paymentMethod"]:checked').value !== "transfer";
}));
$("#checkout-form").addEventListener("submit", event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const orderId = `LZ-${Date.now().toString().slice(-8)}`;
  const customer = { name: String(form.get("name")).trim(), phone: String(form.get("phone")).trim(), address: String(form.get("address")).trim(), notes: String(form.get("notes") || "").trim() };
  const payment = form.get("paymentMethod") === "transfer" ? "تحويل بنكي" : "عند الاستلام";
  const message = [
    "طلب جديد من متجر لذّة (واجهة العرض)",
    `رقم الطلب المرجعي: ${orderId}`,
    `الاسم: ${customer.name}`,
    `الجوال: ${customer.phone}`,
    `العنوان: ${customer.address}`,
    `المنتجات: ${resolved().map(item => `${item.product.name} - ${item.label} × ${item.quantity} (${item.total} ريال)`).join("، ")}`,
    `قيمة المنتجات: ${subtotal()} ريال`,
    `رسوم التوصيل التقديرية: ${DELIVERY} ريال`,
    `الإجمالي التقديري: ${subtotal() + DELIVERY} ريال`,
    `طريقة الدفع: ${payment}`,
    `ملاحظات: ${customer.notes || "لا يوجد"}`
  ].join("\n");
  $("#success-number").textContent = orderId;
  $("#success-summary").innerHTML = `${resolved().map(item => `${escapeHtml(item.product.name)} · ${escapeHtml(item.label)} × ${item.quantity}`).join("<br>")}<br>${totals()}<br>الدفع: ${payment}`;
  $("#whatsapp-link").href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
  cart = []; persist(); renderCart();
  $("#checkout-overlay").hidden = true;
  $("#success-overlay").hidden = false;
});
renderProducts(); persist(); renderCart();
