/* ═══════════════════════════════════════════════
   BWS SPORTS — SITE-WIDE UI ENGINE
   Navbar, mobile menu, search, cart drawer, toasts.
   Loaded on every page, after app.js and cart.js.
═══════════════════════════════════════════════ */

document.addEventListener("DOMContentLoaded", function () {

  /* ───────────────────────── NAVBAR SCROLL ───────────────────────── */
  const navbar = document.getElementById("navbar");
  if (navbar) {
    const onScroll = () => navbar.classList.toggle("scrolled", window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    onScroll();
  }

  /* ───────────────────────── MOBILE HAMBURGER ───────────────────────── */
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.querySelector(".nav-links");
  if (hamburger && navLinks) {
    hamburger.addEventListener("click", () => {
      navLinks.classList.toggle("mobile-open");
      hamburger.classList.toggle("active");
    });
  }

  /* ───────────────────────── SEARCH BAR ───────────────────────── */
  const searchToggle = document.getElementById("searchToggle");
  const searchBar = document.getElementById("searchBar");
  const searchClose = document.getElementById("searchClose");
  const searchInput = document.getElementById("searchInput");
  const searchSuggestions = document.getElementById("searchSuggestions");

  if (searchToggle && searchBar) {
    searchToggle.addEventListener("click", () => {
      searchBar.classList.add("open");
      setTimeout(() => searchInput && searchInput.focus(), 150);
    });
  }
  if (searchClose && searchBar) {
    searchClose.addEventListener("click", () => {
      searchBar.classList.remove("open");
      searchSuggestions && searchSuggestions.classList.remove("active");
    });
  }
  if (searchInput && searchSuggestions && typeof BWS_PRODUCTS !== "undefined") {
    searchInput.addEventListener("input", () => {
      const q = searchInput.value.trim().toLowerCase();
      if (!q) { searchSuggestions.classList.remove("active"); searchSuggestions.innerHTML = ""; return; }
      const matches = BWS_PRODUCTS.filter(p =>
        p.name.toLowerCase().includes(q) || p.cat.toLowerCase().includes(q)
      ).slice(0, 6);
      if (!matches.length) {
        searchSuggestions.innerHTML = `<div class="suggestion-empty" style="padding:14px 18px;color:var(--gray-400);font-size:.85rem;">No products found for "${escapeHtml(searchInput.value)}"</div>`;
      } else {
        searchSuggestions.innerHTML = matches.map(p => `
          <a href="product.html?id=${p.id}" class="suggestion-item" style="display:flex;align-items:center;gap:12px;padding:10px 18px;">
            <img src="${p.img}" alt="" style="width:40px;height:40px;border-radius:8px;object-fit:cover;flex-shrink:0;">
            <span style="flex:1;min-width:0;">
              <span style="display:block;font-size:.85rem;font-weight:600;color:var(--gray-800);">${p.name}</span>
              <span style="display:block;font-size:.75rem;color:var(--gray-400);text-transform:capitalize;">${p.cat}</span>
            </span>
            <span style="font-size:.85rem;font-weight:700;color:var(--navy);">£${p.price.toFixed(2)}</span>
          </a>
        `).join("");
      }
      searchSuggestions.classList.add("active");
    });
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && searchInput.value.trim()) {
        window.location.href = "shop.html?q=" + encodeURIComponent(searchInput.value.trim());
      }
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && searchBar) {
      searchBar.classList.remove("open");
      searchSuggestions && searchSuggestions.classList.remove("active");
    }
  });

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  /* ───────────────────────── BACK TO TOP ───────────────────────── */
  const backToTop = document.getElementById("backToTop");
  if (backToTop) {
    window.addEventListener("scroll", () => {
      backToTop.classList.toggle("visible", window.scrollY > 500);
    });
    backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  /* ───────────────────────── CART DRAWER ───────────────────────── */
  const cartToggle = document.getElementById("cartToggle");
  const cartDrawer = document.getElementById("cartDrawer");
  const cartClose = document.getElementById("cartClose");
  const drawerOverlay = document.getElementById("drawerOverlay");

  window.openCart = function () {
    if (!cartDrawer) return;
    cartDrawer.classList.add("open");
    drawerOverlay && drawerOverlay.classList.add("active");
  };
  window.closeCart = function () {
    if (!cartDrawer) return;
    cartDrawer.classList.remove("open");
    drawerOverlay && drawerOverlay.classList.remove("active");
  };

  if (cartToggle) cartToggle.addEventListener("click", window.openCart);
  if (cartClose) cartClose.addEventListener("click", window.closeCart);
  if (drawerOverlay) drawerOverlay.addEventListener("click", window.closeCart);

  function renderCartDrawer() {
    const body = document.getElementById("cartBody");
    const footer = document.getElementById("cartFooter");
    const countEl = document.getElementById("drawerCount");
    if (!body) return;

    const items = BWSCart.items();

    if (countEl) countEl.textContent = `(${BWSCart.count()} ${BWSCart.count() === 1 ? "item" : "items"})`;

    if (!items.length) {
      body.innerHTML = `
        <div class="cart-empty">
          <div class="empty-icon">🛒</div>
          <h4>Your cart is empty</h4>
          <p>Add some products to get started</p>
          <a href="shop.html" class="btn-primary-orange" onclick="closeCart()">Start Shopping</a>
        </div>`;
      if (footer) footer.style.display = "none";
      return;
    }

    body.innerHTML = items.map(i => `
      <div class="cart-item-row" data-id="${i.id}">
        <div class="cart-item-img"><img src="${i.product.img}" alt="${i.product.name}"></div>
        <div class="cart-item-info">
          <div class="cart-item-name">${i.product.name}</div>
          <div class="cart-item-cat">${i.product.cat}</div>
          <div class="cart-item-controls">
            <div class="qty-stepper" style="display:flex;align-items:center;gap:8px;">
              <button class="qty-btn" data-action="dec">−</button>
              <span style="min-width:18px;text-align:center;font-size:.85rem;font-weight:600;">${i.qty}</span>
              <button class="qty-btn" data-action="inc">+</button>
            </div>
            <span class="cart-item-price">£${(i.product.price * i.qty).toFixed(2)}</span>
          </div>
        </div>
        <button class="cart-item-remove" data-action="remove" aria-label="Remove"><i class="ti ti-trash"></i></button>
      </div>
    `).join("");

    const subtotal = BWSCart.subtotal();
    const subtotalEl = document.getElementById("cartSubtotal");
    const totalEl = document.getElementById("cartTotal");
    const deliveryEl = document.getElementById("cartDelivery");
    const delivery = subtotal >= 50 || subtotal === 0 ? 0 : 4.99;

    if (subtotalEl) subtotalEl.textContent = `£${subtotal.toFixed(2)}`;
    if (deliveryEl) deliveryEl.textContent = delivery === 0 ? "Free" : `£${delivery.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `£${(subtotal + delivery).toFixed(2)}`;
    if (footer) footer.style.display = "block";
  }

  if (document.getElementById("cartBody")) {
    document.getElementById("cartBody").addEventListener("click", (e) => {
      const row = e.target.closest(".cart-item-row");
      if (!row) return;
      const id = Number(row.dataset.id);
      const btn = e.target.closest("button");
      if (!btn) return;
      const action = btn.dataset.action;
      if (action === "remove") {
        BWSCart.remove(id);
        showToast("Item removed", "error");
      } else if (action === "inc") {
        const item = BWSCart.items().find(i => i.id === id);
        BWSCart.setQty(id, item.qty + 1);
      } else if (action === "dec") {
        const item = BWSCart.items().find(i => i.id === id);
        BWSCart.setQty(id, item.qty - 1);
      }
    });
  }

  /* ───────────────────────── CHECKOUT ───────────────────────── */
  window.checkout = function () {
    const items = BWSCart.items();
    if (!items.length) return;

    const orderModal = document.getElementById("orderModal");
    const orderDetails = document.getElementById("orderDetails");
    if (orderDetails) {
      const subtotal = BWSCart.subtotal();
      const delivery = subtotal >= 50 ? 0 : 4.99;
      const orderNum = "BWS" + Math.floor(100000 + Math.random() * 900000);
      orderDetails.innerHTML = `
        <div class="order-detail-row"><span>Order Number</span><span>${orderNum}</span></div>
        <div class="order-detail-row"><span>Items</span><span>${BWSCart.count()}</span></div>
        <div class="order-detail-row"><span>Subtotal</span><span>£${subtotal.toFixed(2)}</span></div>
        <div class="order-detail-row"><span>Delivery</span><span>${delivery === 0 ? "Free" : "£" + delivery.toFixed(2)}</span></div>
        <div class="order-detail-row"><span>Total Paid</span><span>£${(subtotal + delivery).toFixed(2)}</span></div>
      `;
    }
    BWSCart.clear();
    window.closeCart();
    if (orderModal) orderModal.classList.add("active");
  };

  window.closeModal = function () {
    const orderModal = document.getElementById("orderModal");
    if (orderModal) orderModal.classList.remove("active");
  };

  const orderModalEl = document.getElementById("orderModal");
  if (orderModalEl) {
    orderModalEl.addEventListener("click", (e) => {
      if (e.target === orderModalEl) window.closeModal();
    });
  }

  /* ───────────────────────── BADGES ───────────────────────── */
  function updateBadges() {
    const cartBadge = document.getElementById("cartBadge");
    const wishBadge = document.getElementById("wishBadge");
    const cartCountEls = document.querySelectorAll(".cart-count");
    if (cartBadge) cartBadge.textContent = BWSCart.count();
    if (wishBadge) wishBadge.textContent = BWSCart.wishlistCount();
    cartCountEls.forEach(el => el.textContent = BWSCart.count());
    renderCartDrawer();
  }

  document.addEventListener("cart:change", updateBadges);
  document.addEventListener("wishlist:change", updateBadges);
  updateBadges();

  /* ───────────────────────── TOAST ───────────────────────── */
  window.showToast = function (message, type) {
    const container = document.getElementById("toastContainer") || document.getElementById("toast");
    if (!container) return;

    // Legacy single-element toast (shop.html style)
    if (container.id === "toast") {
      container.textContent = message;
      container.classList.add("show");
      clearTimeout(container._timer);
      container._timer = setTimeout(() => container.classList.remove("show"), 2200);
      return;
    }

    const icon = type === "error" ? "ti-x" : "ti-circle-check";
    const toast = document.createElement("div");
    toast.className = "toast " + (type === "error" ? "error" : "success");
    toast.innerHTML = `<i class="ti ${icon}"></i> ${message}`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      setTimeout(() => toast.remove(), 250);
    }, 2200);
  };

  /* ───────────────────────── NEWSLETTER ───────────────────────── */
  window.handleNewsletter = function (e) {
    e.preventDefault();
    e.target.reset();
    showToast("Thanks for subscribing! 🎉", "success");
  };

  /* ───────────────────────── GLOBAL ADD-TO-CART / WISHLIST BUTTONS ───────────────────────── */
  document.addEventListener("click", (e) => {
    const cartBtn = e.target.closest("[data-add-cart]");
    if (cartBtn) {
      const id = Number(cartBtn.dataset.addCart);
      BWSCart.add(id, 1);
      showToast("Added to cart", "success");
      cartBtn.classList.add("added");
      setTimeout(() => cartBtn.classList.remove("added"), 900);
    }

    const wishBtn = e.target.closest("[data-wishlist]");
    if (wishBtn) {
      const id = Number(wishBtn.dataset.wishlist);
      const liked = BWSCart.toggleWishlist(id);
      wishBtn.classList.toggle("liked", liked);
      const icon = wishBtn.querySelector("i");
      if (icon) icon.className = liked ? "ti ti-heart-filled" : "ti ti-heart";
      showToast(liked ? "Added to wishlist" : "Removed from wishlist", liked ? "success" : "error");
    }
  });

  // Paint correct wishlist icon state on load
  document.querySelectorAll("[data-wishlist]").forEach(btn => {
    const id = Number(btn.dataset.wishlist);
    if (BWSCart.isWishlisted(id)) {
      btn.classList.add("liked");
      const icon = btn.querySelector("i");
      if (icon) icon.className = "ti ti-heart-filled";
    }
  });

});
