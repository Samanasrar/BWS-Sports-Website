/* =====================================================
   BWS SPORTS — SHOP PAGE LOGIC
   Filtering, sorting, search, quick view.
   Cart + wishlist + toast handled by header.js / cart.js.
===================================================== */

let filteredProducts = [...BWS_PRODUCTS];

const productGrid = document.getElementById("shopProducts");
const productCount = document.getElementById("productCount");
const noResults = document.getElementById("noResults");
const searchInput = document.getElementById("productSearch");
const sortSelect = document.getElementById("sortProducts");
const categoryContainer = document.getElementById("categoryFilters");
const priceSlider = document.getElementById("priceRange");
const priceValue = document.getElementById("priceValue");
const clearFiltersBtn = document.getElementById("clearFilters");
const breadcrumbCurrent = document.getElementById("breadcrumbCurrent");

const urlParams = new URLSearchParams(window.location.search);

/* ==========================
   LOAD CATEGORIES
========================== */

function loadCategories() {
  categoryContainer.innerHTML = "";
  BWS_CATEGORIES.forEach(category => {
    categoryContainer.innerHTML += `
      <label>
        <input type="checkbox" class="category-filter" value="${category.id}">
        ${category.name}
        <span>(${category.count})</span>
      </label>
    `;
  });
}
loadCategories();

/* ==========================
   APPLY URL PARAMS (cat, sale, q)
========================== */

function applyUrlParams() {
  const cat = urlParams.get("cat");
  const sale = urlParams.get("sale");
  const q = urlParams.get("q");

  if (cat) {
    const checkbox = categoryContainer.querySelector(`.category-filter[value="${cat}"]`);
    if (checkbox) checkbox.checked = true;
    const catMeta = BWS_CATEGORIES.find(c => c.id === cat);
    if (catMeta && breadcrumbCurrent) breadcrumbCurrent.textContent = catMeta.name;
  }
  if (q) {
    searchInput.value = q;
  }
  if (sale === "true" && breadcrumbCurrent) {
    breadcrumbCurrent.textContent = "Sale";
  }
}
applyUrlParams();

/* ==========================
   STAR GENERATOR
========================== */

function generateStars(rating) {
  let html = "";
  for (let i = 1; i <= 5; i++) {
    html += i <= Math.round(rating) ? '<i class="ti ti-star-filled"></i>' : '<i class="ti ti-star"></i>';
  }
  return html;
}

/* ==========================
   PRODUCT CARD
========================== */

function productCard(product) {
  return `
    <div class="product-card">
      <div class="product-image">
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
        <button class="wishlist-btn" data-wishlist="${product.id}">
          <i class="ti ti-heart"></i>
        </button>
        <img src="${product.img}" alt="${product.name}" loading="lazy">
        <a href="product.html?id=${product.id}" class="quick-view" data-quick="${product.id}">
          Quick View
        </a>
      </div>
      <div class="product-content">
        <span class="product-category">${product.cat}</span>
        <h3 class="product-title"><a href="product.html?id=${product.id}">${product.name}</a></h3>
        <p class="product-desc">${product.desc}</p>
        <div class="rating">
          ${generateStars(product.rating)}
          <span>(${product.reviews})</span>
        </div>
        <div class="price-row">
          <span class="current-price">£${product.price.toFixed(2)}</span>
          ${product.oldPrice ? `<span class="old-price">£${product.oldPrice.toFixed(2)}</span>` : ""}
        </div>
        <button class="add-cart" data-add-cart="${product.id}">Add To Cart</button>
      </div>
    </div>
  `;
}

/* ==========================
   RENDER PRODUCTS
========================== */

function renderProducts(products) {
  productGrid.innerHTML = "";
  productCount.textContent = products.length;

  if (!products.length) {
    productGrid.style.display = "none";
    if (noResults) noResults.style.display = "block";
    return;
  }
  productGrid.style.display = "grid";
  if (noResults) noResults.style.display = "none";

  products.forEach(product => {
    productGrid.innerHTML += productCard(product);
  });

  // Repaint wishlist heart states for the freshly rendered cards
  document.querySelectorAll("[data-wishlist]").forEach(btn => {
    const id = Number(btn.dataset.wishlist);
    if (BWSCart.isWishlisted(id)) {
      btn.classList.add("liked");
      const icon = btn.querySelector("i");
      if (icon) icon.className = "ti ti-heart-filled";
    }
  });
}

/* ==========================
   FILTERS
========================== */

function applyFilters() {
  let products = [...BWS_PRODUCTS];

  const keyword = searchInput.value.toLowerCase().trim();
  if (keyword) {
    products = products.filter(product =>
      product.name.toLowerCase().includes(keyword) ||
      product.desc.toLowerCase().includes(keyword) ||
      product.tags.join(" ").includes(keyword)
    );
  }

  const categories = [...document.querySelectorAll(".category-filter:checked")].map(item => item.value);
  if (categories.length) {
    products = products.filter(product => categories.includes(product.cat));
  }

  if (urlParams.get("sale") === "true") {
    products = products.filter(product => product.badge === "sale");
  }

  products = products.filter(product => product.price <= Number(priceSlider.value));

  const ratingInput = document.querySelector("input[name='rating']:checked");
  const rating = ratingInput ? ratingInput.value : "0";
  if (Number(rating) > 0) {
    products = products.filter(product => product.rating >= Number(rating));
  }

  switch (sortSelect.value) {
    case "priceLow": products.sort((a, b) => a.price - b.price); break;
    case "priceHigh": products.sort((a, b) => b.price - a.price); break;
    case "rating": products.sort((a, b) => b.rating - a.rating); break;
    case "name": products.sort((a, b) => a.name.localeCompare(b.name)); break;
  }

  filteredProducts = products;
  renderProducts(filteredProducts);
}

renderProducts(filteredProducts.length ? filteredProducts : BWS_PRODUCTS);
applyFilters();

/* ==========================
   EVENTS
========================== */

searchInput.addEventListener("input", applyFilters);
sortSelect.addEventListener("change", applyFilters);

priceSlider.addEventListener("input", () => {
  priceValue.textContent = priceSlider.value;
  applyFilters();
});

document.addEventListener("change", (e) => {
  if (e.target.classList.contains("category-filter") || e.target.name === "rating") {
    applyFilters();
  }
});

if (clearFiltersBtn) {
  clearFiltersBtn.addEventListener("click", () => {
    searchInput.value = "";
    document.querySelectorAll(".category-filter").forEach(cb => cb.checked = false);
    document.querySelector("input[name='rating'][value='0']").checked = true;
    priceSlider.value = 200;
    priceValue.textContent = 200;
    window.history.replaceState({}, "", "shop.html");
    if (breadcrumbCurrent) breadcrumbCurrent.textContent = "Shop";
    applyFilters();
  });
}

/* ==========================================
   QUICK VIEW MODAL
========================================== */

const quickModal = document.getElementById("quickModal");
const closeModalBtn = document.getElementById("closeModal");
const quickImage = document.getElementById("quickImage");
const quickCategory = document.getElementById("quickCategory");
const quickTitle = document.getElementById("quickTitle");
const quickRating = document.getElementById("quickRating");
const quickPrice = document.getElementById("quickPrice");
const quickDescription = document.getElementById("quickDescription");
const minusQty = document.getElementById("minusQty");
const plusQty = document.getElementById("plusQty");
const qtyInput = document.getElementById("productQty");
const modalCart = document.getElementById("modalCart");
const viewDetails = document.getElementById("viewDetails");

let currentProduct = null;

document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-quick]");
  if (!btn) return;
  e.preventDefault();

  const id = Number(btn.dataset.quick);
  currentProduct = BWS_PRODUCTS.find(p => p.id === id);
  if (!currentProduct) return;

  quickImage.src = currentProduct.img;
  quickImage.alt = currentProduct.name;
  quickCategory.textContent = currentProduct.cat;
  quickTitle.textContent = currentProduct.name;
  quickDescription.textContent = currentProduct.desc;

  quickPrice.innerHTML = currentProduct.oldPrice
    ? `£${currentProduct.price.toFixed(2)} <small style="text-decoration:line-through;color:#94a3b8;">£${currentProduct.oldPrice.toFixed(2)}</small>`
    : `£${currentProduct.price.toFixed(2)}`;

  quickRating.innerHTML = generateStars(currentProduct.rating) + `<span style="margin-left:8px;">(${currentProduct.reviews})</span>`;

  qtyInput.value = 1;
  viewDetails.href = `product.html?id=${currentProduct.id}`;
  quickModal.classList.add("active");
});

closeModalBtn.addEventListener("click", () => quickModal.classList.remove("active"));
quickModal.addEventListener("click", (e) => { if (e.target === quickModal) quickModal.classList.remove("active"); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") quickModal.classList.remove("active"); });

plusQty.addEventListener("click", () => { qtyInput.value = Number(qtyInput.value) + 1; });
minusQty.addEventListener("click", () => { if (qtyInput.value > 1) qtyInput.value = Number(qtyInput.value) - 1; });

modalCart.addEventListener("click", () => {
  if (!currentProduct) return;
  BWSCart.add(currentProduct.id, Number(qtyInput.value));
  showToast("Added to cart", "success");
  quickModal.classList.remove("active");
});
