import { getProduct } from "./products.js";

const STORAGE_KEY = "e-boutique-demo-cart-v1";

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(saved)) return [];
    return saved.filter(
      (item) => item && typeof item.id === "string" && Number.isInteger(item.quantity) && item.quantity > 0 && getProduct(item.id),
    );
  } catch {
    return [];
  }
}

export function createCartStore() {
  let items = readCart();

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Le panier reste utilisable pendant la session si le stockage est indisponible.
    }
  }

  return {
    getItems() {
      return items.map((item) => ({ ...item, product: getProduct(item.id) }));
    },
    add(productId, quantity = 1) {
      const product = getProduct(productId);
      if (!product || !product.available) return false;
      const safeQuantity = Math.max(1, Math.min(99, Number(quantity) || 1));
      const existing = items.find((item) => item.id === productId);
      if (existing) existing.quantity = Math.min(99, existing.quantity + safeQuantity);
      else items.push({ id: productId, quantity: safeQuantity });
      persist();
      return true;
    },
    update(productId, quantity) {
      const safeQuantity = Math.max(0, Math.min(99, Number(quantity) || 0));
      if (safeQuantity === 0) items = items.filter((item) => item.id !== productId);
      else {
        const item = items.find((entry) => entry.id === productId);
        if (item) item.quantity = safeQuantity;
      }
      persist();
    },
    remove(productId) {
      items = items.filter((item) => item.id !== productId);
      persist();
    },
    clear() {
      items = [];
      persist();
    },
    count() {
      return items.reduce((total, item) => total + item.quantity, 0);
    },
    subtotal() {
      return items.reduce((total, item) => {
        const product = getProduct(item.id);
        return total + (product ? product.price * item.quantity : 0);
      }, 0);
    },
    isEmpty() {
      return items.length === 0;
    },
  };
}
