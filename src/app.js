import { storeConfig } from "./config.js";
import { categories, products, getActiveCategories, getCategory, getProduct, getProductsForActiveCategories } from "./products.js";
import { createCartStore } from "./store.js";

const app = document.querySelector("#app");
const cart = createCartStore();
const numberFormat = new Intl.NumberFormat(storeConfig.locale, { maximumFractionDigits: 0 });

const ui = {
  menuOpen: false,
  catalog: { query: "", category: "all", sort: "popular" },
  productQuantity: 1,
  selectedProductImage: "",
  lastOrderMessage: "",
  lastWhatsAppUrl: "",
  toastTimer: null,
};

function money(value) {
  return `${numberFormat.format(value)} ${storeConfig.currency}`;
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function imageBlock(src, alt, className = "") {
  return `<div class="image-frame ${className}">
    <img src="${escapeHTML(src)}" alt="${escapeHTML(alt)}" loading="lazy" decoding="async">
    <span class="image-fallback" aria-hidden="true">${escapeHTML(storeConfig.brandName)}</span>
  </div>`;
}

function icon(name, size = 20) {
  const paths = {
    bag: '<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="m16 16 4 4"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    truck: '<path d="M3 6h11v11H3zM14 10h4l3 3v4h-7"/><circle cx="7.5" cy="18" r="1.5"/><circle cx="17.5" cy="18" r="1.5"/>',
    shield: '<path d="M12 3 20 6v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3Z"/><path d="m9 12 2 2 4-4"/>',
    message: '<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9.2 9.2 0 0 1-4-.9L3 21l1.5-4.4a8.2 8.2 0 0 1-.9-4.1 8.4 8.4 0 0 1 8.5-8.3 8.4 8.4 0 0 1 8.9 7.3Z"/>',
    heart: '<path d="M20.8 8.8c0 5-8.8 10-8.8 10S3.2 13.8 3.2 8.8A4.6 4.6 0 0 1 12 6.5a4.6 4.6 0 0 1 8.8 2.3Z"/>',
    pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  };
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths[name] || ""}</svg>`;
}

function parseRoute() {
  const raw = (window.location.hash || "#/").replace(/^#\/?/, "");
  const [page = "", parameter = ""] = raw.split("/");
  return { page: page || "home", parameter: decodeURIComponent(parameter) };
}

function navigate(path) {
  window.location.hash = `/${path}`;
}

function renderHeader() {
  const count = cart.count();
  const active = parseRoute().page;
  return `
    <div class="announcement">${escapeHTML(storeConfig.announcement)}</div>
    <header class="site-header">
      <div class="header-inner shell">
        <button class="icon-button mobile-menu-button" type="button" data-action="toggle-menu" aria-label="Ouvrir le menu">
          ${icon(ui.menuOpen ? "close" : "menu", 22)}
        </button>
        <a class="wordmark" href="#/" aria-label="Accueil ${escapeHTML(storeConfig.brandName)}">
          <span class="wordmark-symbol">E.</span>
          <span class="wordmark-copy"><strong>${escapeHTML(storeConfig.brandName)}</strong><small>VOTRE VITRINE EN LIGNE</small></span>
        </a>
        <nav class="main-nav ${ui.menuOpen ? "is-open" : ""}" aria-label="Navigation principale">
          <a class="${active === "home" ? "is-active" : ""}" href="#/">Accueil</a>
          <a class="${["catalog", "category"].includes(active) ? "is-active" : ""}" href="#/catalog">Boutique</a>
          <a href="#/about">À propos</a>
          <a href="#/contact">Contact</a>
        </nav>
        <div class="header-actions">
          <a class="header-search" href="#/catalog" aria-label="Rechercher un produit">${icon("search", 21)}</a>
          <a class="cart-link" href="#/cart" aria-label="Voir le panier">
            ${icon("bag", 21)}<span>Panier</span><b class="cart-count">${count}</b>
          </a>
        </div>
      </div>
    </header>`;
}

function renderFooter() {
  const contact = storeConfig.email
    ? `<a href="mailto:${escapeHTML(storeConfig.email)}">${escapeHTML(storeConfig.email)}</a>`
    : `<span>Coordonnée à personnaliser</span>`;
  return `
    <footer class="site-footer">
      <div class="shell footer-main">
        <div class="footer-brand">
          <a class="wordmark wordmark-light" href="#/">
            <span class="wordmark-symbol">E.</span>
            <span class="wordmark-copy"><strong>${escapeHTML(storeConfig.brandName)}</strong><small>VOTRE VITRINE EN LIGNE</small></span>
          </a>
          <p>Une boutique claire, élégante et accessible pour mieux présenter vos produits et simplifier les commandes.</p>
          <span class="footer-demo-note">Démonstration commerciale · produits fictifs</span>
        </div>
        <div class="footer-column"><h3>Découvrir</h3><a href="#/catalog">Tous les produits</a><a href="#/about">À propos</a><a href="#/contact">Contact</a></div>
        <div class="footer-column"><h3>Informations</h3><a href="#/shipping">Livraison</a><a href="#/terms">Conditions de commande</a><a href="#/cart">Mon panier</a></div>
        <div class="footer-column"><h3>Nous contacter</h3>${contact}<span>${storeConfig.phone ? escapeHTML(storeConfig.phone) : "Téléphone à personnaliser"}</span>${storeConfig.address ? `<span>${escapeHTML(storeConfig.address)}</span>` : ""}</div>
      </div>
      <div class="footer-bottom"><div class="shell"><span>© ${new Date().getFullYear()} ${escapeHTML(storeConfig.brandName)}.</span><span>Modèle de boutique personnalisable.</span></div></div>
    </footer>`;
}

function renderLayout(content) {
  return `${renderHeader()}<main id="main-content">${content}</main>${renderFooter()}<div class="toast" id="toast" role="status" aria-live="polite"></div>`;
}

function sectionHeading(eyebrow, title, description = "", link = "") {
  return `<div class="section-heading">
    <div><span class="eyebrow">${escapeHTML(eyebrow)}</span><h2>${title}</h2>${description ? `<p>${escapeHTML(description)}</p>` : ""}</div>
    ${link ? `<a class="text-link" href="#/${link}">Voir toute la sélection ${icon("arrow", 16)}</a>` : ""}
  </div>`;
}

function categoryCard(category, index) {
  return `<a class="category-card" href="#/category/${category.id}" aria-label="Découvrir ${escapeHTML(category.name)}">
    ${imageBlock(category.image, category.imageAlt, "category-image")}
    <span class="category-number">0${index + 1}</span>
    <span class="category-card-copy"><strong>${escapeHTML(category.name)}</strong><small>${escapeHTML(category.description)}</small></span>
    <span class="category-arrow">${icon("arrow", 19)}</span>
  </a>`;
}

function productCard(product) {
  const category = getCategory(product.categoryId);
  return `<article class="product-card">
    <a class="product-card-image-link" href="#/product/${product.id}" aria-label="Voir ${escapeHTML(product.name)}">
      <div class="product-image-wrap">
        ${imageBlock(product.image, product.imageAlt, "product-image")}
        ${product.badge ? `<span class="product-badge">${escapeHTML(product.badge)}</span>` : ""}
        ${!product.available ? `<span class="product-unavailable">Indisponible</span>` : ""}
      </div>
    </a>
    <div class="product-card-info">
      <div class="product-category-label">${escapeHTML(category?.name || "Collection")}</div>
      <a class="product-name" href="#/product/${product.id}">${escapeHTML(product.name)}</a>
      <div class="product-card-bottom"><strong>${money(product.price)}</strong>
        <button class="add-small" type="button" data-action="add-to-cart" data-id="${product.id}" ${!product.available ? "disabled aria-label='Indisponible'" : "aria-label='Ajouter au panier'"}>${icon("plus", 18)}</button>
      </div>
    </div>
  </article>`;
}

function renderProductCards(list) {
  if (!list.length) return `<div class="empty-results"><span class="empty-icon">⌕</span><h3>Aucun produit trouvé</h3><p>Essayez un autre mot-clé ou modifiez les filtres de recherche.</p></div>`;
  return list.map(productCard).join("");
}

function sortProducts(list, sort) {
  const copy = [...list];
  if (sort === "price-asc") return copy.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") return copy.sort((a, b) => b.price - a.price);
  if (sort === "newest") return copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return copy.sort((a, b) => b.popularity - a.popularity);
}

function getFilteredProducts() {
  const activeCategories = new Set(getActiveCategories().map((category) => category.id));
  const query = ui.catalog.query.trim().toLocaleLowerCase("fr");
  const filtered = products.filter((product) => {
    if (!activeCategories.has(product.categoryId)) return false;
    if (ui.catalog.category !== "all" && product.categoryId !== ui.catalog.category) return false;
    if (!query) return true;
    const searchable = `${product.name} ${product.description} ${product.reference} ${getCategory(product.categoryId)?.name || ""}`.toLocaleLowerCase("fr");
    return searchable.includes(query);
  });
  return sortProducts(filtered, ui.catalog.sort);
}

function renderCatalog(categoryId = "all") {
  ui.catalog.category = categoryId;
  const activeCategories = getActiveCategories();
  const selected = activeCategories.find((category) => category.id === ui.catalog.category);
  if (!selected && ui.catalog.category !== "all") ui.catalog.category = "all";
  const pageTitle = selected ? selected.name : "Tous les produits";
  const pageDescription = selected ? selected.description : "Explorez notre sélection de produits de démonstration, classés par univers.";
  return `
    <section class="page-intro shell"><div class="breadcrumb"><a href="#/">Accueil</a><span>/</span><span>Boutique</span></div>
      <span class="eyebrow">LE CATALOGUE</span><h1>${escapeHTML(pageTitle)}</h1><p>${escapeHTML(pageDescription)}</p>
    </section>
    <section class="catalog-section shell">
      <div class="catalog-toolbar">
        <label class="search-field">${icon("search", 19)}<input id="catalog-search" type="search" placeholder="Rechercher un produit ou une référence" value="${escapeHTML(ui.catalog.query)}" autocomplete="off" aria-label="Rechercher dans le catalogue"></label>
        <label class="sort-field"><span>Trier par</span><select id="catalog-sort" aria-label="Trier les produits">
          <option value="popular" ${ui.catalog.sort === "popular" ? "selected" : ""}>Popularité</option>
          <option value="newest" ${ui.catalog.sort === "newest" ? "selected" : ""}>Nouveautés</option>
          <option value="price-asc" ${ui.catalog.sort === "price-asc" ? "selected" : ""}>Prix croissant</option>
          <option value="price-desc" ${ui.catalog.sort === "price-desc" ? "selected" : ""}>Prix décroissant</option>
        </select></label>
      </div>
      <div class="filter-row" aria-label="Filtrer par catégorie">
        <button type="button" class="filter-chip ${ui.catalog.category === "all" ? "is-selected" : ""}" data-action="filter-category" data-category="all">Tout voir</button>
        ${activeCategories.map((category) => `<button type="button" class="filter-chip ${ui.catalog.category === category.id ? "is-selected" : ""}" data-action="filter-category" data-category="${category.id}">${escapeHTML(category.shortName)}</button>`).join("")}
      </div>
      <div class="catalog-meta"><span id="catalog-result-count">${getFilteredProducts().length} produit(s)</span><span>Prix affichés en ${escapeHTML(storeConfig.currency)}</span></div>
      <div class="product-grid" id="product-grid">${renderProductCards(getFilteredProducts())}</div>
    </section>`;
}

function renderHome() {
  const activeCategories = getActiveCategories();
  const featuredCategories = activeCategories.filter((category) => category.isFeatured);
  const homeCategories = featuredCategories.length ? featuredCategories : activeCategories;
  const popular = sortProducts(getProductsForActiveCategories().filter((product) => product.available), "popular").slice(0, 4);
  const newest = sortProducts(getProductsForActiveCategories(), "newest").slice(0, 4);
  return `
    <section class="hero-section">
      <div class="shell hero-grid">
        <div class="hero-copy"><span class="eyebrow">UNE VITRINE QUI VOUS RESSEMBLE</span>
          <h1>Le commerce,<br><em>avec une nouvelle allure.</em></h1>
          <p>${escapeHTML(storeConfig.description)}</p>
          <div class="hero-actions"><a class="button button-dark" href="#/catalog">Explorer la boutique ${icon("arrow", 18)}</a><a class="button button-outline" href="#/about">Découvrir le concept</a></div>
          <div class="hero-trust"><span>${icon("check", 16)} Catalogue organisé</span><span>${icon("check", 16)} Commande simplifiée</span></div>
        </div>
        <div class="hero-visual">
          ${imageBlock("https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=90", "Présentation mode et accessoires dans une boutique", "hero-image")}
          <div class="hero-image-caption"><span>COLLECTION DÉMO</span><strong>Une expérience pensée pour vos clients.</strong></div>
          <div class="hero-stamp"><span>VOTRE</span><strong>BOUTIQUE</strong><span>EN LIGNE</span></div>
        </div>
      </div>
      <div class="hero-bottom-line"><div class="shell"><span>UNE SEULE BOUTIQUE · UN SEUL COMMERÇANT</span><span>UNE PRÉSENCE DIGITALE PLUS CLAIRE</span><span>UNE EXPÉRIENCE MOBILE</span></div></div>
    </section>

    <section class="categories-section section-pad shell">
      ${sectionHeading("LES UNIVERS", "Découvrez nos catégories", "Cinq univers pour illustrer une boutique multicatégorie, simple à adapter à votre activité.")}
      <div class="category-grid">${homeCategories.map(categoryCard).join("")}</div>
    </section>

    <section class="featured-section section-pad">
      <div class="shell">${sectionHeading("SÉLECTION DU MOMENT", "Les produits populaires", "Une sélection de démonstration pour découvrir le catalogue.", "catalog")}
        <div class="product-grid">${renderProductCards(popular)}</div>
      </div>
    </section>

    <section class="editorial-section shell">
      <div class="editorial-photo">${imageBlock("https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=85", "Intérieur de boutique contemporain", "editorial-image")}</div>
      <div class="editorial-copy"><span class="eyebrow">UNE BOUTIQUE À VOTRE IMAGE</span><h2>Vos produits méritent mieux qu'une simple liste de publications.</h2><p>Sur les réseaux sociaux, les articles se succèdent dans le fil. Une boutique en ligne leur donne une place claire : catégories, prix, descriptions et parcours de commande au même endroit.</p><a class="text-link" href="#/about">Comprendre le concept ${icon("arrow", 16)}</a></div>
    </section>

    <section class="new-arrivals-section section-pad">
      <div class="shell">${sectionHeading("À DÉCOUVRIR", "Les nouveautés", "Les derniers articles ajoutés à notre catalogue fictif.", "catalog")}
        <div class="product-grid">${renderProductCards(newest)}</div>
      </div>
    </section>

    <section class="benefits-section"><div class="shell benefits-grid">
      <div class="benefits-intro"><span class="eyebrow">PLUS SIMPLE POUR VOS CLIENTS</span><h2>Une meilleure façon de présenter et de recevoir les commandes.</h2><p>La boutique complète vos réseaux sociaux. Elle ne les remplace pas : elle donne un point de repère clair aux personnes qui souhaitent acheter.</p><a class="button button-light" href="#/catalog">Voir la démonstration ${icon("arrow", 17)}</a></div>
      <div class="benefit-item"><span class="benefit-icon">${icon("search", 24)}</span><strong>Tout retrouver facilement</strong><p>Les articles sont organisés par catégorie et consultables avec une recherche.</p></div>
      <div class="benefit-item"><span class="benefit-icon">${icon("bag", 24)}</span><strong>Un panier clair</strong><p>Les quantités et le récapitulatif sont visibles avant de contacter le commerçant.</p></div>
      <div class="benefit-item"><span class="benefit-icon">${icon("message", 24)}</span><strong>Une commande simplifiée</strong><p>Le récapitulatif peut être préparé pour WhatsApp, selon la configuration du commerce.</p></div>
    </div></section>

    <section class="last-cta shell"><div><span class="eyebrow">UNE DÉMONSTRATION, UN MODÈLE À PERSONNALISER</span><h2>Imaginez cette boutique avec vos produits et votre identité.</h2><p>Le nom, les couleurs, les catégories, le catalogue et les coordonnées peuvent être adaptés à un seul commerce.</p></div><a class="button button-dark" href="#/contact">Parler de votre boutique ${icon("arrow", 18)}</a></section>
    <p class="demo-disclaimer shell">${escapeHTML(storeConfig.demoNotice)}</p>`;
}

function renderProductDetail(productId) {
  const product = getProduct(productId);
  if (!product || !getActiveCategories().some((category) => category.id === product.categoryId)) return renderNotFound();
  if (ui.selectedProductImage === "" || ui.selectedProductImage.startsWith("https://") === false) ui.selectedProductImage = product.image;
  const category = getCategory(product.categoryId);
  const galleryItems = [
    { src: product.image, alt: product.imageAlt, label: "Produit" },
    { src: category.image, alt: category.imageAlt, label: "Univers" },
  ];
  const related = products.filter((entry) => entry.categoryId === product.categoryId && entry.id !== product.id).slice(0, 4);
  return `
    <section class="product-detail-section shell">
      <div class="breadcrumb"><a href="#/">Accueil</a><span>/</span><a href="#/category/${product.categoryId}">${escapeHTML(category.name)}</a><span>/</span><span>${escapeHTML(product.name)}</span></div>
      <div class="product-detail-grid">
        <div class="product-detail-visual"><div class="detail-gallery-main">${imageBlock(ui.selectedProductImage, product.imageAlt, "detail-main-image")}</div>
          <div class="detail-thumbnails" aria-label="Galerie du produit">${galleryItems.map((item, index) => `<button type="button" class="detail-thumbnail ${item.src === ui.selectedProductImage ? "is-selected" : ""}" data-action="select-detail-image" data-src="${escapeHTML(item.src)}" data-alt="${escapeHTML(item.alt)}" aria-label="Afficher l'image ${escapeHTML(item.label)}">${imageBlock(item.src, item.alt, "detail-thumb-image")}</button>`).join("")}</div>
          <div class="detail-image-caption"><span>RÉF. ${escapeHTML(product.reference)}</span><span>COLLECTION DÉMO</span></div>
        </div>
        <div class="product-detail-copy"><span class="eyebrow">${escapeHTML(category.name)}</span><h1>${escapeHTML(product.name)}</h1><div class="detail-price">${money(product.price)}</div>
          <p class="detail-description">${escapeHTML(product.description)}</p>
          <div class="detail-meta"><div><span>Référence</span><strong>${escapeHTML(product.reference)}</strong></div><div><span>Disponibilité</span><strong class="${product.available ? "available" : "unavailable"}">${escapeHTML(product.stockLabel)}</strong></div></div>
          <div class="detail-quantity"><span>Quantité</span><div class="quantity-control"><button type="button" data-action="detail-quantity" data-change="-1" aria-label="Diminuer">${icon("minus", 16)}</button><input id="detail-quantity" aria-label="Quantité" type="number" min="1" max="99" value="${ui.productQuantity}" inputmode="numeric"><button type="button" data-action="detail-quantity" data-change="1" aria-label="Augmenter">${icon("plus", 16)}</button></div></div>
          <div class="detail-actions"><button type="button" class="button button-dark button-wide" data-action="add-detail-to-cart" data-id="${product.id}" ${!product.available ? "disabled" : ""}>Ajouter au panier ${icon("bag", 18)}</button><a class="button button-outline button-wide" href="#/cart">Voir le panier</a></div>
          <div class="detail-reassurance"><span>${icon("message", 18)} Commande à confirmer avec le commerçant</span><span>${icon("shield", 18)} Aucun paiement en ligne activé</span></div>
        </div>
      </div>
    </section>
    <section class="related-section section-pad"><div class="shell">${sectionHeading("À DÉCOUVRIR AUSSI", "Dans le même univers", "D'autres produits de cette catégorie.", `category/${category.id}`)}<div class="product-grid">${renderProductCards(related)}</div></div></section>`;
}

function renderCart() {
  const items = cart.getItems();
  if (!items.length) {
    return `<section class="empty-page shell"><span class="eyebrow">VOTRE SÉLECTION</span><div class="empty-illustration">${icon("bag", 36)}</div><h1>Votre panier est vide.</h1><p>Parcourez le catalogue et ajoutez les articles qui vous intéressent.</p><a class="button button-dark" href="#/catalog">Découvrir les produits ${icon("arrow", 18)}</a></section>`;
  }
  return `
    <section class="page-intro shell"><div class="breadcrumb"><a href="#/">Accueil</a><span>/</span><span>Panier</span></div><span class="eyebrow">VOTRE SÉLECTION</span><h1>Votre panier</h1><p>Vérifiez vos articles et les quantités avant de préparer votre demande de commande.</p></section>
    <section class="cart-section shell"><div class="cart-layout"><div class="cart-items"><div class="cart-table-head"><span>Article</span><span>Prix</span><span>Quantité</span><span>Total</span></div>
      ${items.map(({ product, quantity }) => `<article class="cart-item">
        <a class="cart-item-visual" href="#/product/${product.id}">${imageBlock(product.image, product.imageAlt, "cart-product-image")}</a>
        <div class="cart-item-info"><span>${escapeHTML(getCategory(product.categoryId)?.name || "")}</span><a href="#/product/${product.id}"><strong>${escapeHTML(product.name)}</strong></a><small>Réf. ${escapeHTML(product.reference)}</small><button class="remove-link" type="button" data-action="remove-item" data-id="${product.id}">Supprimer</button></div>
        <strong class="cart-price">${money(product.price)}</strong>
        <div class="quantity-control cart-quantity"><button type="button" data-action="cart-quantity" data-id="${product.id}" data-change="-1" aria-label="Diminuer la quantité">${icon("minus", 15)}</button><span>${quantity}</span><button type="button" data-action="cart-quantity" data-id="${product.id}" data-change="1" aria-label="Augmenter la quantité">${icon("plus", 15)}</button></div>
        <strong class="cart-line-total">${money(product.price * quantity)}</strong>
      </article>`).join("")}
      <a class="continue-shopping" href="#/catalog">${icon("arrow", 16)} Continuer mes achats</a>
    </div>
    <aside class="cart-summary"><span class="eyebrow">RÉCAPITULATIF</span><h2>Votre commande</h2><div class="summary-line"><span>Articles (${cart.count()})</span><strong>${money(cart.subtotal())}</strong></div><div class="summary-line"><span>Livraison</span><span>À confirmer</span></div><div class="summary-total"><span>Total estimatif</span><strong>${money(cart.subtotal())}</strong></div><p>Le montant de livraison sera précisé par le commerçant avant confirmation.</p><a class="button button-dark button-wide" href="#/checkout">Préparer ma commande ${icon("arrow", 18)}</a><div class="summary-note">${icon("shield", 18)} Aucun paiement n'est demandé sur cette démonstration.</div></aside></div></section>`;
}

function buildOrderMessage(formValues) {
  const lines = cart.getItems().map(({ product, quantity }) => `• ${product.name} — Réf. ${product.reference} — Qté : ${quantity} — ${money(product.price * quantity)}`);
  return [
    `Bonjour, je souhaite préparer une commande auprès de ${storeConfig.storeName}.`,
    "",
    "ARTICLES :",
    ...lines,
    "",
    `TOTAL ESTIMATIF : ${money(cart.subtotal())}`,
    "Livraison : à confirmer avec le commerçant.",
    "",
    "COORDONNÉES CLIENT :",
    `Nom : ${formValues.name}`,
    `Téléphone : ${formValues.phone}`,
    `Ville / zone : ${formValues.city}`,
    `Précisions : ${formValues.notes || "Aucune"}`,
    "",
    "Merci de me confirmer la disponibilité et les modalités de livraison. Ce message constitue une demande, pas une confirmation de commande ou de paiement.",
  ].join("\n");
}

function renderCheckout() {
  if (cart.isEmpty()) return renderCart();
  const messagePreview = ui.lastOrderMessage ? `
    <div class="order-preview"><div class="order-preview-heading"><span class="eyebrow">RÉCAPITULATIF PRÊT</span><span class="status-mark">${icon("check", 15)} Préparé</span></div>
      <h2>Votre message de commande</h2><p>Relisez le récapitulatif. Il n'a pas encore été envoyé au commerçant.</p>
      <textarea id="order-message" readonly rows="12">${escapeHTML(ui.lastOrderMessage)}</textarea>
      <div class="order-preview-actions"><button class="button button-dark" type="button" data-action="copy-order-message">Copier le message</button>${ui.lastWhatsAppUrl ? `<a class="button button-outline" href="${escapeHTML(ui.lastWhatsAppUrl)}" target="_blank" rel="noopener noreferrer">Ouvrir WhatsApp ${icon("arrow", 17)}</a>` : `<span class="whatsapp-config-note">Configurez le numéro WhatsApp dans <code>src/config.js</code> pour activer l'ouverture directe.</span>`}</div>
    </div>` : "";
  return `
    <section class="page-intro shell"><div class="breadcrumb"><a href="#/">Accueil</a><span>/</span><a href="#/cart">Panier</a><span>/</span><span>Commande</span></div><span class="eyebrow">DERNIÈRE ÉTAPE</span><h1>Préparer votre commande</h1><p>Renseignez vos coordonnées pour générer un message récapitulatif à transmettre au commerçant.</p></section>
    <section class="checkout-section shell"><div class="checkout-layout"><form class="checkout-form" id="checkout-form"><span class="eyebrow">VOS COORDONNÉES</span><h2>Informations client</h2>
      <label>Nom complet <span>*</span><input name="name" type="text" required maxlength="90" placeholder="Votre nom et prénom"></label>
      <div class="form-two"><label>Téléphone <span>*</span><input name="phone" type="tel" required maxlength="30" placeholder="Votre numéro de contact"></label><label>Ville / zone <span>*</span><input name="city" type="text" required maxlength="90" placeholder="Ex. Cotonou"></label></div>
      <label>Précisions sur la livraison <small>(facultatif)</small><textarea name="notes" rows="3" maxlength="500" placeholder="Quartier, repère ou autre précision"></textarea></label>
      <div class="checkout-payment-note"><span>${icon("shield", 20)}</span><div><strong>Pas de paiement en ligne</strong><p>Cette démonstration prépare uniquement une demande de commande. Le commerçant confirme la disponibilité, la livraison et le montant final.</p></div></div>
      <button class="button button-dark button-wide" type="submit">Générer le message de commande ${icon("arrow", 18)}</button>
      <p class="form-footnote">Les champs marqués d'un astérisque sont obligatoires.</p>
    </form>
    <aside class="checkout-summary"><span class="eyebrow">VOTRE SÉLECTION</span><h2>Récapitulatif</h2>${cart.getItems().map(({ product, quantity }) => `<div class="checkout-product"><span>${escapeHTML(product.name)} <small>× ${quantity}</small></span><strong>${money(product.price * quantity)}</strong></div>`).join("")}<div class="summary-total"><span>Total estimatif</span><strong>${money(cart.subtotal())}</strong></div><p>${escapeHTML(storeConfig.delivery.note)}</p></aside></div>${messagePreview}</section>`;
}

function renderAbout() {
  return `<section class="page-intro shell"><div class="breadcrumb"><a href="#/">Accueil</a><span>/</span><span>À propos</span></div><span class="eyebrow">LE CONCEPT</span><h1>Une boutique en ligne pensée pour un commerce.</h1><p>Une vitrine personnalisable qui permet à un commerçant de présenter ses articles dans un espace clair, organisé et accessible sur téléphone.</p></section>
    <section class="about-section shell"><div class="about-visual">${imageBlock("https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=85", "Boutique contemporaine", "about-image")}</div><div class="about-copy"><span class="eyebrow">DU RÉSEAU SOCIAL À LA BOUTIQUE</span><h2>Vos réseaux attirent l'attention. Votre boutique organise l'expérience.</h2><p>Les commerçants qui présentent leurs produits sur TikTok, Instagram, Facebook ou WhatsApp peuvent proposer un point de consultation plus structuré : un catalogue, des fiches détaillées, un panier et un moyen de préparer une demande de commande.</p><p>Cette démonstration montre le fonctionnement d'une boutique pour un seul commerce. Elle n'est pas une marketplace et ne regroupe pas plusieurs vendeurs.</p></div></section>
    <section class="about-principles section-pad"><div class="shell"><div class="section-heading"><div><span class="eyebrow">LES PRINCIPES</span><h2>Clair pour le commerçant, simple pour le client.</h2></div></div><div class="principle-grid"><article><span>01</span><h3>Votre identité</h3><p>Nom, logo, couleurs et coordonnées adaptés à votre activité.</p></article><article><span>02</span><h3>Votre catalogue</h3><p>Catégories, produits, photos, descriptions, références et prix.</p></article><article><span>03</span><h3>Votre parcours</h3><p>Recherche, panier et préparation de commande vers votre canal de contact.</p></article></div></div></section>`;
}

function renderContact() {
  const hasWhatsApp = /^\d{8,15}$/.test(storeConfig.whatsappNumber || "");
  return `<section class="page-intro shell"><div class="breadcrumb"><a href="#/">Accueil</a><span>/</span><span>Contact</span></div><span class="eyebrow">PARLONS DE VOTRE PROJET</span><h1>Une boutique à votre image.</h1><p>Cette page présente les emplacements prévus pour les coordonnées du commerçant. Ils seront renseignés lors de la personnalisation.</p></section>
    <section class="contact-section shell"><div class="contact-panel"><span class="eyebrow">COORDONNÉES</span><h2>Restons en contact.</h2><p>Les informations de contact sont centralisées dans le fichier de configuration du projet.</p><div class="contact-detail"><span>${icon("message", 20)}</span><div><small>WhatsApp</small><strong>${hasWhatsApp ? escapeHTML(storeConfig.whatsappNumber) : "Numéro à configurer"}</strong></div></div><div class="contact-detail"><span>✉</span><div><small>E-mail</small><strong>${storeConfig.email ? escapeHTML(storeConfig.email) : "Adresse à configurer"}</strong></div></div><div class="contact-detail"><span>${icon("pin", 20)}</span><div><small>Adresse</small><strong>${storeConfig.address ? escapeHTML(storeConfig.address) : "Adresse à personnaliser"}</strong></div></div></div><div class="contact-note"><span class="eyebrow">POUR CE MODÈLE</span><h3>Les coordonnées ne sont pas fictives.</h3><p>Aucun numéro, e-mail ou adresse réelle n'a été inventé. Renseignez les informations du commerçant avant la mise en ligne.</p><a class="text-link" href="#/catalog">Retourner à la boutique ${icon("arrow", 16)}</a></div></section>`;
}

function renderShipping() {
  return `<section class="page-intro shell"><div class="breadcrumb"><a href="#/">Accueil</a><span>/</span><span>Livraison</span></div><span class="eyebrow">INFORMATIONS PRATIQUES</span><h1>Livraison et réception.</h1><p>Les conditions définitives sont renseignées par le commerçant lors de la personnalisation.</p></section>
    <section class="info-page shell"><article class="info-card"><span class="info-card-icon">${icon("truck", 26)}</span><h2>Zones desservies</h2><ul>${storeConfig.delivery.zones.map((zone) => `<li>${escapeHTML(zone)}</li>`).join("")}</ul></article><article class="info-card"><span class="info-card-icon">${icon("message", 26)}</span><h2>Confirmation</h2><p>${escapeHTML(storeConfig.delivery.summary)}</p></article><article class="info-card"><span class="info-card-icon">${icon("check", 26)}</span><h2>Frais et délais</h2><p>${escapeHTML(storeConfig.delivery.note)}</p></article><p class="info-disclaimer">Les informations ci-dessus sont indicatives et doivent être remplacées par les conditions réelles du commerçant avant publication.</p></section>`;
}

function renderTerms() {
  return `<section class="page-intro shell"><div class="breadcrumb"><a href="#/">Accueil</a><span>/</span><span>Conditions de commande</span></div><span class="eyebrow">TRANSPARENCE</span><h1>Conditions de commande.</h1><p>Informations propres à cette version de démonstration.</p></section>
    <section class="terms-content shell"><article><h2>1. Nature de la démonstration</h2><p>${escapeHTML(storeConfig.demoNotice)} Cette boutique est un modèle destiné à illustrer un parcours de vente en ligne.</p></article><article><h2>2. Demande de commande</h2><p>Le panier et le formulaire permettent de préparer un récapitulatif à transmettre au commerçant. Une demande n'est pas une commande confirmée.</p></article><article><h2>3. Prix et disponibilité</h2><p>Les tarifs affichés sont fictifs. La disponibilité et le prix définitifs devront être confirmés par le commerçant avant toute vente.</p></article><article><h2>4. Paiement</h2><p>Aucun paiement en ligne n'est activé dans cette démonstration. Aucun règlement ni débit n'est effectué par ce site.</p></article><article><h2>5. Livraison</h2><p>Les frais, zones et délais de livraison sont à renseigner et à confirmer directement avec le commerçant.</p></article></section>`;
}

function renderNotFound() {
  return `<section class="empty-page shell"><span class="eyebrow">PAGE INTROUVABLE</span><div class="empty-illustration">404</div><h1>Cette page n'est pas disponible.</h1><p>Le contenu demandé est introuvable ou n'est plus actif.</p><a class="button button-dark" href="#/catalog">Retourner au catalogue ${icon("arrow", 18)}</a></section>`;
}

function render() {
  const route = parseRoute();
  let content = "";
  ui.menuOpen = false;
  if (route.page === "home") content = renderHome();
  else if (route.page === "catalog") {
    ui.catalog.category = "all";
    content = renderCatalog("all");
  } else if (route.page === "category") content = renderCatalog(route.parameter);
  else if (route.page === "product") {
    ui.productQuantity = 1;
    ui.selectedProductImage = "";
    content = renderProductDetail(route.parameter);
  } else if (route.page === "cart") content = renderCart();
  else if (route.page === "checkout") content = renderCheckout();
  else if (route.page === "about") content = renderAbout();
  else if (route.page === "contact") content = renderContact();
  else if (route.page === "shipping") content = renderShipping();
  else if (route.page === "terms") content = renderTerms();
  else content = renderNotFound();

  app.innerHTML = renderLayout(content);
  document.title = `${route.page === "home" ? storeConfig.brandName : `${route.page === "product" ? getProduct(route.parameter)?.name || "Produit" : route.page === "category" ? getCategory(route.parameter)?.name || "Boutique" : route.page.charAt(0).toUpperCase() + route.page.slice(1)} — ${storeConfig.brandName}`}`;
  window.scrollTo({ top: 0, behavior: "instant" });
}

function updateCatalogView() {
  const grid = document.querySelector("#product-grid");
  if (!grid) return;
  const filtered = getFilteredProducts();
  grid.innerHTML = renderProductCards(filtered);
  const count = document.querySelector("#catalog-result-count");
  if (count) count.textContent = `${filtered.length} produit(s)`;
}

function invalidateOrderDraft() {
  ui.lastOrderMessage = "";
  ui.lastWhatsAppUrl = "";
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(ui.toastTimer);
  ui.toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2800);
}

async function copyOrderMessage() {
  if (!ui.lastOrderMessage) return;
  try {
    await navigator.clipboard.writeText(ui.lastOrderMessage);
    showToast("Le récapitulatif a été copié.");
  } catch {
    const textarea = document.querySelector("#order-message");
    if (textarea) {
      textarea.focus();
      textarea.select();
    }
    showToast("Sélectionnez le texte pour le copier manuellement.");
  }
}

app.addEventListener("click", (event) => {
  const actionElement = event.target.closest("[data-action]");
  if (!actionElement) return;
  const { action, id, change, category } = actionElement.dataset;

  if (action === "toggle-menu") {
    ui.menuOpen = !ui.menuOpen;
    const nav = document.querySelector(".main-nav");
    const button = document.querySelector(".mobile-menu-button");
    nav?.classList.toggle("is-open", ui.menuOpen);
    if (button) button.innerHTML = icon(ui.menuOpen ? "close" : "menu", 22);
  }
  if (action === "add-to-cart") {
    const product = getProduct(id);
    if (cart.add(id, 1)) {
      invalidateOrderDraft();
      render();
      showToast(`${product?.name || "Produit"} ajouté au panier.`);
    }
  }
  if (action === "add-detail-to-cart") {
    const product = getProduct(id);
    const quantity = Number(document.querySelector("#detail-quantity")?.value || ui.productQuantity);
    if (cart.add(id, quantity)) {
      invalidateOrderDraft();
      render();
      showToast(`${quantity} article(s) ajouté(s) au panier.`);
    }
  }
  if (action === "filter-category") {
    ui.catalog.category = category;
    document.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.toggle("is-selected", chip.dataset.category === category));
    updateCatalogView();
  }
  if (action === "select-detail-image") {
    const mainImage = document.querySelector(".detail-main-image img");
    if (mainImage) {
      mainImage.src = actionElement.dataset.src;
      mainImage.alt = actionElement.dataset.alt || "Image du produit";
      mainImage.closest(".image-frame")?.classList.remove("image-missing");
    }
    document.querySelectorAll(".detail-thumbnail").forEach((thumbnail) => thumbnail.classList.toggle("is-selected", thumbnail === actionElement));
    ui.selectedProductImage = actionElement.dataset.src || "";
  }
  if (action === "detail-quantity") {
    const input = document.querySelector("#detail-quantity");
    const next = Math.max(1, Math.min(99, Number(input?.value || 1) + Number(change)));
    ui.productQuantity = next;
    if (input) input.value = String(next);
  }
  if (action === "cart-quantity") {
    const current = cart.getItems().find((item) => item.product.id === id)?.quantity || 0;
    cart.update(id, current + Number(change));
    invalidateOrderDraft();
    render();
  }
  if (action === "remove-item") {
    cart.remove(id);
    invalidateOrderDraft();
    render();
    showToast("Article retiré du panier.");
  }
  if (action === "copy-order-message") copyOrderMessage();
});

app.addEventListener("input", (event) => {
  if (event.target.id === "catalog-search") {
    ui.catalog.query = event.target.value;
    updateCatalogView();
  }
  if (event.target.id === "detail-quantity") {
    ui.productQuantity = Math.max(1, Math.min(99, Number(event.target.value) || 1));
  }
});

app.addEventListener("change", (event) => {
  if (event.target.id === "catalog-sort") {
    ui.catalog.sort = event.target.value;
    updateCatalogView();
  }
});

app.addEventListener("submit", (event) => {
  if (event.target.id !== "checkout-form") return;
  event.preventDefault();
  if (!event.target.reportValidity()) return;
  const values = Object.fromEntries(new FormData(event.target).entries());
  ui.lastOrderMessage = buildOrderMessage(values);
  const phone = (storeConfig.whatsappNumber || "").replace(/\D/g, "");
  ui.lastWhatsAppUrl = /^\d{8,15}$/.test(phone)
    ? `https://wa.me/${phone}?text=${encodeURIComponent(ui.lastOrderMessage)}`
    : "";
  render();
  if (ui.lastWhatsAppUrl) {
    window.open(ui.lastWhatsAppUrl, "_blank", "noopener,noreferrer");
    showToast("Message prêt pour WhatsApp. Vérifiez-le avant de l'envoyer.");
  } else {
    showToast("Votre récapitulatif est prêt à être copié.");
  }
});

app.addEventListener("error", (event) => {
  if (event.target instanceof HTMLImageElement) event.target.closest(".image-frame")?.classList.add("image-missing");
}, true);

window.addEventListener("hashchange", render);

// Les catégories inactives sont exclues du catalogue et des résultats, sans supprimer leurs produits.
render();
