/* ═══════════════════════════════════════════════
   BWS SPORTS — PRODUCT DETAIL PAGE LOGIC
═══════════════════════════════════════════════ */

document.addEventListener("DOMContentLoaded", function () {

  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get("id"));
  const product = BWS_PRODUCTS.find(p => p.id === id);

  const layout = document.getElementById("pdpLayout");
  const root = document.getElementById("pdpRoot");

  if (!product) {
    layout.outerHTML = `
      <div class="pdp-not-found container">
        <h2>Product Not Found</h2>
        <p style="color:var(--gray-400);margin-bottom:24px;">We couldn't find the product you're looking for. It may have sold out or the link may be incorrect.</p>
        <a href="shop.html" class="btn-primary-orange">Browse the Shop</a>
      </div>`;
    document.getElementById("pdpTabs").style.display = "none";
    document.getElementById("pdpRelated").style.display = "none";
    return;
  }

  document.getElementById("pageTitle").textContent = `${product.name} | BWS Sports`;
  document.getElementById("breadcrumbCat").textContent = capitalize(product.cat);
  document.getElementById("breadcrumbCat").outerHTML = `<a href="shop.html?cat=${product.cat}" id="breadcrumbCat">${capitalize(product.cat)}</a>`;
  document.getElementById("breadcrumbName").textContent = product.name;

  function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function starString(rating) {
    const full = Math.round(rating);
    let html = "";
    for (let i = 1; i <= 5; i++) html += i <= full ? '<i class="ti ti-star-filled"></i>' : '<i class="ti ti-star"></i>';
    return html;
  }

  const gallery = [product.img, product.img, product.img]; // single source image, repeated as thumbnails for a gallery feel
  const discountPct = product.oldPrice ? Math.round(100 - (product.price / product.oldPrice) * 100) : null;
  const wishlisted = BWSCart.isWishlisted(product.id);

  layout.innerHTML = `
    <div class="pdp-gallery">
      <div class="pdp-gallery-main">
        <div class="pdp-badge-row">
          ${product.badge ? `<span class="product-badge badge-${product.badge}">${product.badge}</span>` : ""}
          ${discountPct ? `<span class="pdp-save-badge">-${discountPct}%</span>` : ""}
        </div>
        <img src="${product.img}" alt="${product.name}" id="pdpMainImg">
      </div>
      <div class="pdp-thumbs">
        ${gallery.map((src, i) => `<div class="pdp-thumb ${i === 0 ? "active" : ""}" data-src="${src}"><img src="${src}" alt="${product.name} thumbnail ${i + 1}"></div>`).join("")}
      </div>
    </div>

    <div class="pdp-info">
      <div class="pdp-cat">${product.cat}</div>
      <h1 class="pdp-title">${product.name}</h1>
      <div class="pdp-rating">
        <span class="rating-stars">${starString(product.rating)}</span>
        <span>${product.rating.toFixed(1)}</span>
        <a href="#" data-tab-jump="reviews">(${product.reviews} reviews)</a>
      </div>
      <div class="pdp-price-row">
        <span class="pdp-price-current">£${product.price.toFixed(2)}</span>
        ${product.oldPrice ? `<span class="pdp-price-old">£${product.oldPrice.toFixed(2)}</span><span class="pdp-save-badge">Save £${(product.oldPrice - product.price).toFixed(2)}</span>` : ""}
      </div>
      <p class="pdp-desc">${product.desc}. Engineered for performance and built to last, this is a trusted choice for athletes who demand reliable, professional-grade equipment season after season.</p>

      <div class="pdp-meta-row">
        ${product.tags.map(t => `<span class="pdp-meta-pill"><i class="ti ti-tag"></i> ${t}</span>`).join("")}
      </div>

      <div class="pdp-stock"><span class="dot"></span> In Stock — Ready to Ship</div>

      <div class="pdp-actions-row">
        <div class="quantity-box">
          <button id="pdpMinus" class="qty-btn">−</button>
          <input id="pdpQty" type="number" min="1" value="1">
          <button id="pdpPlus" class="qty-btn">+</button>
        </div>
        <button class="btn-primary-orange pdp-add-btn" id="pdpAddCart"><i class="ti ti-shopping-bag-plus"></i> Add To Cart</button>
        <button class="pdp-wish-btn ${wishlisted ? "liked" : ""}" id="pdpWishBtn" data-wishlist="${product.id}" aria-label="Add to wishlist">
          <i class="ti ${wishlisted ? "ti-heart-filled" : "ti-heart"}"></i>
        </button>
      </div>

      <div class="pdp-trust-grid">
        <div class="pdp-trust-item"><i class="ti ti-truck"></i> Free delivery £50+</div>
        <div class="pdp-trust-item"><i class="ti ti-shield-check"></i> 2-Year warranty</div>
        <div class="pdp-trust-item"><i class="ti ti-refresh"></i> 30-day returns</div>
      </div>
    </div>
  `;

  // Gallery thumbnail switching
  document.querySelectorAll(".pdp-thumb").forEach(thumb => {
    thumb.addEventListener("click", () => {
      document.querySelectorAll(".pdp-thumb").forEach(t => t.classList.remove("active"));
      thumb.classList.add("active");
      document.getElementById("pdpMainImg").src = thumb.dataset.src;
    });
  });

  // Quantity controls
  const qtyInput = document.getElementById("pdpQty");
  document.getElementById("pdpPlus").addEventListener("click", () => qtyInput.value = Number(qtyInput.value) + 1);
  document.getElementById("pdpMinus").addEventListener("click", () => { if (qtyInput.value > 1) qtyInput.value = Number(qtyInput.value) - 1; });

  // Add to cart
  document.getElementById("pdpAddCart").addEventListener("click", () => {
    BWSCart.add(product.id, Number(qtyInput.value));
    showToast(`${product.name} added to cart`, "success");
  });

  // Wishlist button feedback (header.js handles the toggle via data-wishlist, this just syncs the icon)
  document.addEventListener("wishlist:change", () => {
    const liked = BWSCart.isWishlisted(product.id);
    const btn = document.getElementById("pdpWishBtn");
    if (!btn) return;
    btn.classList.toggle("liked", liked);
    const icon = btn.querySelector("i");
    if (icon) icon.className = "ti " + (liked ? "ti-heart-filled" : "ti-heart");
  });

  /* ───────────────────────── TABS ───────────────────────── */
  document.getElementById("tabDescription").innerHTML = `
    <p>${product.desc}. Every BWS Sports product is selected and tested by our team of former professional athletes to make sure it holds up to real match-day and training conditions.</p>
    <p style="margin-top:14px;">Whether you're a club regular or just getting serious about your sport, this is gear designed to perform when it matters — backed by our 2-year quality guarantee and 30-day returns policy.</p>
  `;

  document.getElementById("tabSpecs").innerHTML = `
    <div class="pdp-spec-grid">
      <div class="pdp-spec-row"><span>Category</span><span>${capitalize(product.cat)}</span></div>
      <div class="pdp-spec-row"><span>Rating</span><span>${product.rating.toFixed(1)} / 5.0</span></div>
      <div class="pdp-spec-row"><span>Reviews</span><span>${product.reviews}</span></div>
      <div class="pdp-spec-row"><span>SKU</span><span>BWS-${String(product.id).padStart(5, "0")}</span></div>
      <div class="pdp-spec-row"><span>Warranty</span><span>2 Years</span></div>
      <div class="pdp-spec-row"><span>Returns</span><span>30-Day Free Returns</span></div>
      <div class="pdp-spec-row"><span>Delivery</span><span>Free over £50, 1–3 working days</span></div>
      <div class="pdp-spec-row"><span>Tags</span><span>${product.tags.join(", ")}</span></div>
    </div>
  `;

  const reviewNames = ["James T.", "Sarah M.", "Rahul K.", "Lucy B.", "Daniel O."];
  const reviewColors = ["#FF6B35", "#004E89", "#1A659E", "#22c55e", "#9333ea"];
  const reviewSnippets = [
    "Exactly as described and arrived faster than expected. Quality feels properly premium.",
    "Been using this for a few months now in club matches — holding up brilliantly.",
    "Great value for the price point. Would happily recommend to teammates.",
    "Solid build quality, comfortable, and looks the part too.",
    "My go-to now. BWS Sports has earned a returning customer with this one."
  ];
  const reviewCount = Math.min(4, product.reviews > 0 ? 4 : 0);
  let reviewsHtml = "";
  for (let i = 0; i < reviewCount; i++) {
    reviewsHtml += `
      <div class="pdp-review-item">
        <div class="pdp-review-head">
          <div class="pdp-review-avatar" style="background:${reviewColors[i]}">${reviewNames[i][0]}</div>
          <div>
            <strong style="display:block;font-size:.88rem;color:var(--gray-800);">${reviewNames[i]}</strong>
            <span class="rating-stars" style="font-size:.78rem;">${starString(product.rating)}</span>
          </div>
        </div>
        <p style="font-size:.88rem;color:var(--gray-600);">${reviewSnippets[i]}</p>
      </div>
    `;
  }
  document.getElementById("tabReviews").innerHTML = reviewsHtml || `<p>No reviews yet — be the first to try this product.</p>`;

  document.querySelectorAll(".pdp-tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".pdp-tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".pdp-tab-panel").forEach(p => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("tab" + capitalize(btn.dataset.tab)).classList.add("active");
    });
  });

  document.addEventListener("click", (e) => {
    const jump = e.target.closest("[data-tab-jump]");
    if (!jump) return;
    e.preventDefault();
    document.querySelector(`.pdp-tab-btn[data-tab="${jump.dataset.tabJump}"]`).click();
    document.getElementById("pdpTabs").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  /* ───────────────────────── RELATED PRODUCTS ───────────────────────── */
  const related = BWS_PRODUCTS.filter(p => p.cat === product.cat && p.id !== product.id).slice(0, 4);
  const relatedGrid = document.getElementById("relatedGrid");

  function relatedCard(p) {
    const badgeClass = p.badge === "sale" ? "badge-sale" : p.badge === "new" ? "badge-new" : p.badge === "bestseller" ? "badge-bestseller" : "";
    return `
      <div class="product-card">
        <div class="product-img-wrap">
          ${p.badge ? `<span class="product-badge ${badgeClass}">${p.badge}</span>` : ""}
          <button class="product-wish" data-wishlist="${p.id}" aria-label="Add to wishlist"><i class="ti ti-heart"></i></button>
          <a href="product.html?id=${p.id}"><img src="${p.img}" alt="${p.name}" loading="lazy"></a>
          <a href="product.html?id=${p.id}" class="product-quick"><i class="ti ti-eye"></i> View Product</a>
        </div>
        <div class="product-body">
          <div class="product-cat">${p.cat}</div>
          <h3 class="product-name">${p.name}</h3>
          <p class="product-desc">${p.desc}</p>
          <div class="product-rating">
            <span class="rating-stars">${starString(p.rating)}</span>
            <span class="rating-count">(${p.reviews})</span>
          </div>
          <div class="product-footer">
            <div class="product-price">
              <span class="price-current">£${p.price.toFixed(2)}</span>
              ${p.oldPrice ? `<span class="price-old">£${p.oldPrice.toFixed(2)}</span>` : ""}
            </div>
            <button class="btn-add-cart" data-add-cart="${p.id}"><i class="ti ti-shopping-bag-plus"></i> Add</button>
          </div>
        </div>
      </div>
    `;
  }

  if (related.length) {
    relatedGrid.innerHTML = related.map(relatedCard).join("");
  } else {
    document.getElementById("pdpRelated").style.display = "none";
  }

});
