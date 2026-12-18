import test from "node:test";
import assert from "node:assert/strict";

const memory = new Map();
globalThis.localStorage = {
  getItem(key) { return memory.has(key) ? memory.get(key) : null; },
  setItem(key, value) { memory.set(key, String(value)); },
  removeItem(key) { memory.delete(key); },
};

const { createCartStore } = await import("../src/store.js");

test("le panier ajoute un produit disponible et calcule le total", () => {
  memory.clear();
  const cart = createCartStore();
  assert.equal(cart.add("MOD-001", 2), true);
  assert.equal(cart.count(), 2);
  assert.equal(cart.subtotal(), 37000);
});

test("les quantités peuvent être mises à jour et les lignes supprimées", () => {
  memory.clear();
  const cart = createCartStore();
  cart.add("MOD-001", 2);
  cart.update("MOD-001", 3);
  assert.equal(cart.count(), 3);
  assert.equal(cart.subtotal(), 55500);
  cart.remove("MOD-001");
  assert.equal(cart.isEmpty(), true);
});

test("un produit indisponible ne peut pas être ajouté", () => {
  memory.clear();
  const cart = createCartStore();
  assert.equal(cart.add("MOD-006", 1), false);
  assert.equal(cart.count(), 0);
});

test("le panier est conservé dans le stockage local", () => {
  memory.clear();
  const firstCart = createCartStore();
  firstCart.add("BIJ-001", 2);
  const restoredCart = createCartStore();
  assert.equal(restoredCart.count(), 2);
  assert.equal(restoredCart.subtotal(), 56000);
});
