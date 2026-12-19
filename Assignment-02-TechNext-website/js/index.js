const PRODUCTS = [
  {
    id: 1,
    name: "techNext 140W GaN Charger",
    category: "chargers",
    spec: "140W PD 3.1",
    price: 79.99,
    desc: "Triple-port USB-C wall charger powered by GaN III for laptops, tablets, and phones.",
    image: "https://technext-assets-286527709363.s3.eu-north-1.amazonaws.com/Hero-Section.avif"
  },
  {
    id: 2,
    name: "Nova Pro ANC Headset",
    category: "audio",
    spec: "ANC // 40H",
    price: 129.99,
    desc: "Low-latency wireless over-ear headphones with active noise cancellation and crisp mic.",
    image: "https://technext-assets-286527709363.s3.eu-north-1.amazonaws.com/product+02.avif"
  },
  {
    id: 3,
    name: "MagCore 10K Power Bank",
    category: "chargers",
    spec: "10,000mAh",
    price: 54.99,
    desc: "Snap-on magnetic wireless battery pack with 20W USB-C pass-through fast charging.",
    image: "https://technext-assets-286527709363.s3.eu-north-1.amazonaws.com/product+03.avif"
  },
  {
    id: 4,
    name: "Carbon Armor Phone Case",
    category: "cases",
    spec: "MAGSAFE",
    price: 34.99,
    desc: "Shock-absorbing matte carbon-weave case with raised camera bezel and magnetic ring.",
    image: "https://technext-assets-286527709363.s3.eu-north-1.amazonaws.com/product+04.avif"
  },
  {
    id: 5,
    name: "USB4 Braided Pro Cable",
    category: "cables",
    spec: "40Gbps // 240W",
    price: 29.99,
    desc: "Ultra-durable 2m braided cable supporting 8K displays and 240W EPR power delivery.",
    image: "https://technext-assets-286527709363.s3.eu-north-1.amazonaws.com/product+05.avif"
  },
  {
    id: 6,
    name: "Thunderbolt 4 Desk Dock",
    category: "cables",
    spec: "12-IN-1 HUB",
    price: 159.99,
    desc: "Anodized aluminum hub with dual 4K HDMI, 2.5G Ethernet, SD UHS-II, and 96W host charging.",
    image: "https://technext-assets-286527709363.s3.eu-north-1.amazonaws.com/product+06.avif"
  }
];

let cart = [];
let activeCategory = "all";
let searchQuery = "";

const productGrid = document.getElementById("productGrid");
const cartCount = document.getElementById("cartCount");
const drawerCount = document.getElementById("drawerCount");
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");
const checkoutTotalEl = document.getElementById("checkoutTotal");
const openCheckoutBtn = document.getElementById("openCheckoutBtn");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const checkoutModal = document.getElementById("checkoutModal");
const checkoutFormView = document.getElementById("checkoutFormView");
const orderConfirmView = document.getElementById("orderConfirmView");
const toast = document.getElementById("toast");

function renderProducts() {
  const filtered = PRODUCTS.filter((p) => {
    const matchesCat = activeCategory === "all" || p.category === activeCategory;
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery) ||
      p.desc.toLowerCase().includes(searchQuery) ||
      p.spec.toLowerCase().includes(searchQuery);
    return matchesCat && matchesSearch;
  });

  if (filtered.length === 0) {
    productGrid.innerHTML = `<p style="color:#9ca3af;grid-column:1/-1;">No accessories found matching your filter.</p>`;
    return;
  }

  productGrid.innerHTML = filtered
    .map(
      (p) => `
      <article class="product-card">
        <div class="product-img-wrap">
          <img src="${p.image}" alt="${p.name}" loading="lazy" />
          <span class="product-spec mono">${p.spec}</span>
        </div>
        <div class="product-body">
          <h3>${p.name}</h3>
          <p class="product-desc">${p.desc}</p>
          <div class="product-footer">
            <span class="product-price mono">$${p.price.toFixed(2)}</span>
            <button class="add-btn mono" onclick="addToCart(${p.id})">ADD TO CART</button>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

function addToCart(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  const existing = cart.find((item) => item.id === productId);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  updateCartUI();
  showToast(`${product.name} added to cart`);
}

function updateQty(productId, delta) {
  const item = cart.find((i) => i.id === productId);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((i) => i.id !== productId);
  }
  updateCartUI();
}

function removeFromCart(productId) {
  cart = cart.filter((i) => i.id !== productId);
  updateCartUI();
}

function getCartTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function updateCartUI() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = getCartTotal();

  cartCount.textContent = totalItems;
  drawerCount.textContent = `(${totalItems})`;
  cartTotalEl.textContent = `$${totalPrice.toFixed(2)}`;
  checkoutTotalEl.textContent = `$${totalPrice.toFixed(2)}`;
  openCheckoutBtn.disabled = cart.length === 0;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `<div class="cart-empty">Your cart is empty. Add some techNext gear to get started.</div>`;
    return;
  }

  cartItemsEl.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" />
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <span class="cart-item-price mono">$${(item.price * item.qty).toFixed(2)}</span>
          <div class="qty-controls">
            <button class="qty-btn" onclick="updateQty(${item.id}, -1)">-</button>
            <span class="mono">${item.qty}</span>
            <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
            <button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
          </div>
        </div>
      </div>
    `
    )
    .join("");
}

function openCart() {
  cartDrawer.classList.add("open");
  overlay.classList.add("show");
}

function closeAll() {
  cartDrawer.classList.remove("open");
  checkoutModal.classList.remove("show");
  overlay.classList.remove("show");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => toast.classList.remove("show"), 2000);
}

document.getElementById("openCartBtn").addEventListener("click", openCart);
document.getElementById("closeCartBtn").addEventListener("click", closeAll);
overlay.addEventListener("click", closeAll);

openCheckoutBtn.addEventListener("click", () => {
  cartDrawer.classList.remove("open");
  checkoutFormView.classList.remove("hidden");
  orderConfirmView.classList.add("hidden");
  checkoutModal.classList.add("show");
  overlay.classList.add("show");
});

document.getElementById("closeCheckoutBtn").addEventListener("click", closeAll);
document.getElementById("doneOrderBtn").addEventListener("click", closeAll);

document.getElementById("checkoutForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("custName").value.trim();
  const email = document.getElementById("custEmail").value.trim();
  const city = document.getElementById("custCity").value.trim();
  const orderId = "TN-" + Math.floor(100000 + Math.random() * 900000);
  const total = getCartTotal().toFixed(2);

  document.getElementById("orderIdText").textContent = `#${orderId}`;
  document.getElementById("confirmDetails").innerHTML = `
    <div>Customer: ${name}</div>
    <div>Email: ${email}</div>
    <div>Destination: ${city}</div>
    <div>Items: ${cart.reduce((s, i) => s + i.qty, 0)}</div>
    <div>Total Paid (Simulated): $${total}</div>
  `;

  cart = [];
  updateCartUI();
  e.target.reset();
  checkoutFormView.classList.add("hidden");
  orderConfirmView.classList.remove("hidden");
});

function setCategory(cat) {
  activeCategory = cat;
  document.querySelectorAll(".pill").forEach((b) => {
    b.classList.toggle("active", b.dataset.category === cat);
  });
  document.querySelectorAll(".cat-card").forEach((c) => {
    c.classList.toggle("active-cat", c.dataset.category === cat);
  });
  renderProducts();
}

document.querySelectorAll(".pill, .cat-card").forEach((el) => {
  el.addEventListener("click", () => {
    setCategory(el.dataset.category);
    if (el.classList.contains("cat-card")) {
      document.getElementById("products").scrollIntoView({ behavior: "smooth" });
    }
  });
});

document.getElementById("searchInput").addEventListener("input", (e) => {
  searchQuery = e.target.value.toLowerCase().trim();
  renderProducts();
});

renderProducts();
updateCartUI();