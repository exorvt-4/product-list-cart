// ---------- Dəyişənlər (Həftə 1) ----------
let products = [];
let cart = [];
const PAGE_SIZE = 9;
let currentPage = 1;

// ---------- DOM (Həftə 6) ----------
const productList = document.querySelector("#product-list");
const pagination = document.querySelector("#pagination");
const cartCount = document.querySelector("#cart-count");
const cartEmpty = document.querySelector("#cart-empty");
const cartFilled = document.querySelector("#cart-filled");
const cartItems = document.querySelector("#cart-items");
const cartTotal = document.querySelector("#cart-total");
const confirmBtn = document.querySelector("#confirm-btn");
const modal = document.querySelector("#modal");
const modalItems = document.querySelector("#modal-items");
const modalTotal = document.querySelector("#modal-total");
const newOrderBtn = document.querySelector("#new-order-btn");

const paymentModal = document.querySelector("#payment-modal");
const paymentForm = document.querySelector("#payment-form");
const paymentTotal = document.querySelector("#payment-total");
const cardName = document.querySelector("#card-name");
const cardNumber = document.querySelector("#card-number");
const cardExpiry = document.querySelector("#card-expiry");
const cardCvv = document.querySelector("#card-cvv");
const cancelPayment = document.querySelector("#cancel-payment");

// ---------- Məhsulları yükləmək (Həftə 7) ----------
async function loadProducts() {
  try {
    const response = await fetch("./data.json");
    if (!response.ok) throw new Error("data.json tapılmadı");
    products = await response.json();
    updateUI();
  } catch (error) {
    productList.textContent = "Məhsullar yüklənmədi: " + error.message;
    console.error(error);
  }
}

// ---------- Köməkçi funksiyalar (Həftə 3, 4) ----------
function formatPrice(number) {
  return "$" + number.toFixed(2);
}
function findInCart(name) {
  return cart.find((item) => item.name === name);
}
function getTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}
function getCount() {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}
function getImageHTML(product, className) {
  if (product.image) {
    return `<img class="${className}" src="${product.image}" alt="${product.name}">`;
  }
  return `<div class="${className} placeholder">${product.emoji}</div>`;
}

// ---------- Səbət əməliyyatları (Həftə 3, 4, 5) ----------
function addToCart(index) {
  const product = products[index];
  const existing = findInCart(product.name);
  if (existing) {
    existing.quantity++;
  } else {
    cart.push({
      name: product.name,
      price: product.price,
      image: product.image,
      emoji: product.emoji,
      quantity: 1,
    });
  }
  updateUI();
}

function changeQuantity(name, change) {
  const item = findInCart(name);
  if (!item) return;
  item.quantity += change;
  if (item.quantity <= 0) {
    removeFromCart(name);
  } else {
    updateUI();
  }
}

function removeFromCart(name) {
  cart = cart.filter((item) => item.name !== name);
  updateUI();
}

function updateUI() {
  renderProducts();
  renderCart();
}

// ---------- Məhsulları göstərmək (Həftə 2, 6) ----------
function renderProducts() {
  productList.innerHTML = "";
  const start = (currentPage - 1) * PAGE_SIZE;
  const pageItems = products.slice(start, start + PAGE_SIZE);

  pageItems.forEach((product, i) => {
    const index = start + i;
    const inCart = findInCart(product.name);

    const card = document.createElement("article");
    card.className = "product";
    if (inCart) card.classList.add("selected");

    let controls;
    if (inCart) {
      controls = `
        <div class="qty">
          <button class="qty-btn" data-action="dec" data-index="${index}">
            <img src="./assets/images/icon-decrement-quantity.svg" alt="azalt">
          </button>
          <span>${inCart.quantity}</span>
          <button class="qty-btn" data-action="inc" data-index="${index}">
            <img src="./assets/images/icon-increment-quantity.svg" alt="artır">
          </button>
        </div>`;
    } else {
      controls = `
        <button class="add-btn" data-action="add" data-index="${index}">
          <img src="./assets/images/icon-add-to-cart.svg" alt="">
          Add to Cart
        </button>`;
    }

    card.innerHTML = `
      <div class="product-media">
        ${getImageHTML(product, "product-img")}
        ${controls}
      </div>
      <p class="product-category">${product.category}</p>
      <h3 class="product-name">${product.name}</h3>
      <p class="product-price">${formatPrice(product.price)}</p>
    `;
    productList.appendChild(card);
  });

  renderPagination();
}

// ---------- Səbəti göstərmək ----------
function renderCart() {
  cartCount.textContent = getCount();

  if (cart.length === 0) {
    cartEmpty.hidden = false;
    cartFilled.hidden = true;
    return;
  }

  cartEmpty.hidden = true;
  cartFilled.hidden = false;
  cartItems.innerHTML = "";

  for (const item of cart) {
    const li = document.createElement("li");
    li.className = "cart-item";
    li.innerHTML = `
      <div>
        <p class="cart-item-name">${item.name}</p>
        <span class="qty-x">${item.quantity}x</span>
        <span class="unit">@ ${formatPrice(item.price)}</span>
        <span class="line">${formatPrice(item.price * item.quantity)}</span>
      </div>
      <button class="remove-btn" data-name="${item.name}" aria-label="Sil">
        <img src="./assets/images/icon-remove-item.svg" alt="">
      </button>
    `;
    cartItems.appendChild(li);
  }

  cartTotal.textContent = formatPrice(getTotal());
}

// ---------- ‹ 1 2 3 › ----------
function renderPagination() {
  const totalPages = Math.ceil(products.length / PAGE_SIZE);
  pagination.innerHTML = "";

  function createButton(text, page, disabled = false, active = false) {
    const btn = document.createElement("button");
    btn.textContent = text;
    btn.className = "page-btn";
    btn.disabled = disabled;
    if (active) btn.classList.add("active");
    btn.addEventListener("click", () => {
      currentPage = page;
      renderProducts();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    return btn;
  }

  pagination.appendChild(createButton("‹", currentPage - 1, currentPage === 1));
  for (let page = 1; page <= totalPages; page++) {
    pagination.appendChild(createButton(page, page, false, page === currentPage));
  }
  pagination.appendChild(createButton("›", currentPage + 1, currentPage === totalPages));
}

// ---------- Order Confirmed pəncərəsi ----------
function openModal() {
  modalItems.innerHTML = "";
  for (const item of cart) {
    const li = document.createElement("li");
    li.className = "modal-item";
    li.innerHTML = `
      ${getImageHTML(item, "thumb")}
      <div class="info">
        <p class="name">${item.name}</p>
        <span class="qty-x">${item.quantity}x</span>
        <span class="unit">@ ${formatPrice(item.price)}</span>
      </div>
      <span class="line">${formatPrice(item.price * item.quantity)}</span>
    `;
    modalItems.appendChild(li);
  }
  modalTotal.textContent = formatPrice(getTotal());
  modal.hidden = false;
}

function startNewOrder() {
  cart = [];
  currentPage = 1;
  modal.hidden = true;
  updateUI();
}

// ---------- Kart pəncərəsi ----------
function openPayment() {
  paymentTotal.textContent = formatPrice(getTotal());
  paymentModal.hidden = false;
  cardName.focus();
}

function clearErrors() {
  for (const id of ["name", "number", "expiry", "cvv"]) {
    document.querySelector("#error-" + id).textContent = "";
  }
}

function closePayment() {
  paymentModal.hidden = true;
  paymentForm.reset();
  clearErrors();
}

cardNumber.addEventListener("input", () => {
  const digits = cardNumber.value.replace(/\D/g, "").slice(0, 16);
  cardNumber.value = digits.replace(/(.{4})/g, "$1 ").trim();
});

cardExpiry.addEventListener("input", () => {
  let digits = cardExpiry.value.replace(/\D/g, "").slice(0, 4);
  if (digits.length >= 3) digits = digits.slice(0, 2) + "/" + digits.slice(2);
  cardExpiry.value = digits;
});

cardCvv.addEventListener("input", () => {
  cardCvv.value = cardCvv.value.replace(/\D/g, "").slice(0, 3);
});

function check(id, condition, message) {
  document.querySelector("#error-" + id).textContent = condition ? "" : message;
  return condition;
}

function validateForm() {
  const [mm, yy] = cardExpiry.value.split("/").map(Number);
  const now = new Date();
  const curYear = now.getFullYear() % 100;
  const curMonth = now.getMonth() + 1;

  const expiryOk =
    cardExpiry.value.length === 5 &&
    mm >= 1 && mm <= 12 &&
    (yy > curYear || (yy === curYear && mm >= curMonth));

  const results = [
    check("name", cardName.value.trim().length >= 3, "Enter the name on the card"),
    check("number", cardNumber.value.replace(/\s/g, "").length === 16, "Card number must be 16 digits"),
    check("expiry", expiryOk, "Enter a valid date (MM/YY)"),
    check("cvv", cardCvv.value.length === 3, "CVV must be 3 digits"),
  ];
  return results.every(Boolean);
}

paymentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!validateForm()) return;
  closePayment();
  openModal();
});

cancelPayment.addEventListener("click", closePayment);
// ---------- Hadisələr (Həftə 6) ----------
productList.addEventListener("click", (event) => {
  const btn = event.target.closest("button");
  if (!btn) return;

  const index = Number(btn.dataset.index);
  const action = btn.dataset.action;
  const product = products[index];

  if (action === "add") addToCart(index);
  if (action === "inc") changeQuantity(product.name, 1);
  if (action === "dec") changeQuantity(product.name, -1);
});

cartItems.addEventListener("click", (event) => {
  const btn = event.target.closest(".remove-btn");
  if (btn) removeFromCart(btn.dataset.name);
});

confirmBtn.addEventListener("click", openPayment);
newOrderBtn.addEventListener("click", startNewOrder);

// ---------- Başlanğıc ----------
loadProducts();