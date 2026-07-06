/* ═══════════════════════════════════════════════
   BWS SPORTS — HOMEPAGE LOGIC
   Featured product grid + category tabs.
   header.js handles nav / cart / search / toast.
═══════════════════════════════════════════════ */

document.addEventListener("DOMContentLoaded", function () {

  const grid = document.getElementById("featuredGrid");
  const tabs = document.querySelectorAll(".ptab");
  if (!grid) return;

  function starString(rating) {
    const full = Math.round(rating);
    return "★".repeat(full) + "☆".repeat(5 - full);
  }

  function card(p) {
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

  function render(cat) {
    let products = [...BWS_PRODUCTS];
    if (cat && cat !== "all") products = products.filter(p => p.cat === cat);

    // Bestsellers first: badge priority, then rating
    products.sort((a, b) => (b.badge === "bestseller") - (a.badge === "bestseller") || b.rating - a.rating);

    grid.innerHTML = products.slice(0, 8).map(card).join("");
  }

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      render(tab.dataset.cat);
    });
  });

  render("all");

});
