// ===== Read More: Cart & Order Calculation =====
// Simple cart stored in localStorage so it stays in sync across pages.

const CART_KEY = "rm_cart";
const lang = document.documentElement.lang === "km" ? "km" : "en";

const cartText = {
  en: {
    empty: "Your cart is empty.",
    each: "each",
    remove: "Remove",
    emptyOrder: "Your cart is empty.",
    placed: (count, total) => `Order placed! ${count} item(s) — Total $${total}`,
    opening: (title) => `Opening "${title}"…`,
    added: (title, price) => `Added to cart: "${title}" — $${price}`
  },
  km: {
    empty: "កន្ត្រករបស់អ្នកគ្មានទំនិញ។",
    each: "ក្នុងមួយឯកតា",
    remove: "លុប",
    emptyOrder: "កន្ត្រករបស់អ្នកគ្មានទំនិញ។",
    placed: (count, total) => `បញ្ជាទិញបានជោគជ័យ! ចំនួន ${count} ធាតុ — សរុប $${total}`,
    opening: (title) => `កំពុងបើក "${title}"…`,
    added: (title, price) => `បានដាក់ក្នុងកន្ត្រក៖ "${title}" — $${price}`
  }
}[lang];

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  renderCart();
}

// The core "calculate on order" logic: qty * price for each line, summed.
function calculateTotal(cart) {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function calculateCount(cart) {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function addToCart(id, title, price, img) {
  const cart = getCart();
  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, title, price, img, qty: 1 });
  }
  saveCart(cart);
  showToast(cartText.added(title, price.toFixed(2)));
}

function changeQty(id, delta) {
  const cart = getCart();
  const item = cart.find((item) => item.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    saveCart(cart.filter((i) => i.id !== id));
  } else {
    saveCart(cart);
  }
}

function removeFromCart(id) {
  saveCart(getCart().filter((item) => item.id !== id));
}

function readBook(title) {
  showToast(cartText.opening(title));
}

function placeOrder() {
  const cart = getCart();
  if (cart.length === 0) {
    showToast(cartText.emptyOrder);
    return;
  }
  const total = calculateTotal(cart).toFixed(2);
  const count = calculateCount(cart);
  showToast(cartText.placed(count, total));
  saveCart([]);
  const panel = document.getElementById("cartPanel");
  const instance = bootstrap.Offcanvas.getInstance(panel);
  if (instance) instance.hide();
}

function renderCart() {
  const cart = getCart();
  const total = calculateTotal(cart);
  const count = calculateCount(cart);

  document.querySelectorAll(".cart-count").forEach((el) => {
    el.textContent = count;
  });

  const list = document.getElementById("cartItems");
  if (list) {
    if (cart.length === 0) {
      list.innerHTML = `<p class="text-muted text-center py-4">${cartText.empty}</p>`;
    } else {
      list.innerHTML = cart
        .map(
          (item) => `
        <div class="cart-row d-flex align-items-center gap-3 mb-3">
          <img src="${item.img}" alt="${item.title}" class="cart-img">
          <div class="flex-grow-1">
            <div class="fw-semibold">${item.title}</div>
            <div class="text-muted small">$${item.price.toFixed(2)} ${cartText.each}</div>
            <div class="d-flex align-items-center gap-2 mt-1">
              <button class="btn btn-sm btn-rm-outline qty-btn" onclick="changeQty('${item.id}', -1)">−</button>
              <span>${item.qty}</span>
              <button class="btn btn-sm btn-rm-outline qty-btn" onclick="changeQty('${item.id}', 1)">+</button>
            </div>
          </div>
          <div class="text-end">
            <div class="fw-semibold">$${(item.price * item.qty).toFixed(2)}</div>
            <button class="btn btn-sm btn-link text-danger p-0" onclick="removeFromCart('${item.id}')">${cartText.remove}</button>
          </div>
        </div>`
        )
        .join("");
    }
  }

  const totalEl = document.getElementById("cartTotal");
  if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
}

function showToast(message) {
  const toastEl = document.getElementById("rmToast");
  const bodyEl = document.getElementById("rmToastBody");
  if (!toastEl || !bodyEl) return;
  bodyEl.textContent = message;
  const toast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 2800 });
  toast.show();
}

document.addEventListener("DOMContentLoaded", renderCart);
