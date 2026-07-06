/* ═══════════════════════════════════════════════
   BWS SPORTS — WISHLIST PAGE LOGIC
═══════════════════════════════════════════════ */

document.addEventListener("DOMContentLoaded", function () {

  const grid = document.getElementById("wishlistGrid");
  const empty = document.getElementById("wishlistEmpty");
  const countLabel = document.getElementById("wishCountLabel");

  function starString(rating) {
    const full = Math.round(rating);
    let html = "";
    for (let i = 1; i <= 5; i++) html += i <= full ? '<i class="ti ti-star-filled"></i>' : '<i class="ti ti-star"></i>';
    return html;
  }

  function card(p) {
    const badgeClass = p.badge === "sale" ? "badge-sale" : p.badge === "new" ? "badge-new" : p.badge === "bestseller" ? "badge-bestseller" : "";
    return `
      <div class="product-card">
        <div class="product-img-wrap">
          ${p.badge ? `<span class="product-badge ${badgeClass}">${p.badge}</span>` : ""}
          <button class="product-wish liked" data-wishlist="${p.id}" aria-label="Remove from wishlist"><i class="ti ti-heart-filled"></i></button>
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

  function render() {
    const products = BWSCart.wishlistItems();
    countLabel.textContent = products.length ? `(${products.length})` : "";

    if (!products.length) {
      grid.style.display = "none";
      empty.style.display = "block";
      return;
    }
    grid.style.display = "grid";
    empty.style.display = "none";
    grid.innerHTML = products.map(card).join("");
  }

  render();
  // Re-render whenever a heart is toggled anywhere (e.g. removing from this very page)
  document.addEventListener("wishlist:change", render);

});
