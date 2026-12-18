import test from "node:test";
import assert from "node:assert/strict";
import { categories, products, getActiveCategories, getProductsForActiveCategories } from "../src/products.js";

const expectedCategories = ["mode", "bijoux", "maison", "beaute", "electronique"];

test("le catalogue contient exactement 30 produits", () => {
  assert.equal(products.length, 30);
});

test("les cinq catégories obligatoires sont présentes", () => {
  assert.deepEqual(categories.map((category) => category.id), expectedCategories);
});

test("chaque catégorie contient exactement six produits", () => {
  for (const category of categories) {
    assert.equal(products.filter((product) => product.categoryId === category.id).length, 6, category.name);
  }
});

test("les références et identifiants produits sont uniques", () => {
  assert.equal(new Set(products.map((product) => product.id)).size, products.length);
  assert.equal(new Set(products.map((product) => product.reference)).size, products.length);
});

test("chaque produit possède un prix FCFA valide, une description et une image", () => {
  for (const product of products) {
    assert.ok(Number.isInteger(product.price) && product.price > 0, product.id);
    assert.ok(product.description.length > 15, product.id);
    assert.ok(product.image.startsWith("https://"), product.id);
    assert.ok(typeof product.available === "boolean", product.id);
    assert.ok(product.stockLabel, product.id);
  }
});

test("les catégories actives exposent les 30 produits par défaut", () => {
  assert.equal(getActiveCategories().length, 5);
  assert.equal(getProductsForActiveCategories().length, 30);
});
