/* ═══════════════════════════════════════════════
   BWS SPORTS — CART & WISHLIST ENGINE
   Shared across every page (index, shop, product, account)
═══════════════════════════════════════════════ */

const BWSCart = (function () {

  const CART_KEY = "bwsCart";
  const WISH_KEY = "bwsWishlist";

  function readCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
    catch (e) { return []; }
  }

  function writeCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    document.dispatchEvent(new CustomEvent("cart:change"));
  }

  function readWishlist() {
    try { return JSON.parse(localStorage.getItem(WISH_KEY)) || []; }
    catch (e) { return []; }
  }

  function writeWishlist(ids) {
    localStorage.setItem(WISH_KEY, JSON.stringify(ids));
    document.dispatchEvent(new CustomEvent("wishlist:change"));
  }

  function findProduct(id) {
    return (typeof BWS_PRODUCTS !== "undefined")
      ? BWS_PRODUCTS.find(p => p.id === Number(id))
      : null;
  }

  function add(id, qty) {
    qty = Number(qty) || 1;
    const items = readCart();
    const existing = items.find(i => i.id === Number(id));
    if (existing) existing.qty += qty;
    else items.push({ id: Number(id), qty: qty });
    writeCart(items);
  }

  function setQty(id, qty) {
    qty = Number(qty);
    let items = readCart();
    if (qty <= 0) {
      items = items.filter(i => i.id !== Number(id));
    } else {
      const existing = items.find(i => i.id === Number(id));
      if (existing) existing.qty = qty;
    }
    writeCart(items);
  }

  function remove(id) {
    const items = readCart().filter(i => i.id !== Number(id));
    writeCart(items);
  }

  function clear() {
    writeCart([]);
  }

  function items() {
    return readCart()
      .map(i => ({ ...i, product: findProduct(i.id) }))
      .filter(i => i.product);
  }

  function count() {
    return readCart().reduce((t, i) => t + i.qty, 0);
  }

  function subtotal() {
    return items().reduce((t, i) => t + i.product.price * i.qty, 0);
  }

  function toggleWishlist(id) {
    id = Number(id);
    let ids = readWishlist();
    let liked;
    if (ids.includes(id)) {
      ids = ids.filter(x => x !== id);
      liked = false;
    } else {
      ids.push(id);
      liked = true;
    }
    writeWishlist(ids);
    return liked;
  }

  function isWishlisted(id) {
    return readWishlist().includes(Number(id));
  }

  function wishlistCount() {
    return readWishlist().length;
  }

  function wishlistItems() {
    return readWishlist().map(findProduct).filter(Boolean);
  }

  return {
    add, setQty, remove, clear, items, count, subtotal,
    toggleWishlist, isWishlisted, wishlistCount, wishlistItems
  };

})();
