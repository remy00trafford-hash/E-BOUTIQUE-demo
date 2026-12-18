# E-BOUTIQUE DÉMO

Boutique e-commerce de démonstration, responsive et personnalisable pour présenter les possibilités d'une vitrine en ligne à des commerçants.

## Fonctionnalités

- Accueil avec présentation commerciale, catégories, produits populaires et nouveautés.
- Catalogue de **30 produits fictifs**, répartis en **5 catégories de 6 produits**.
- Recherche par nom, description ou référence.
- Filtres par catégorie et tri par popularité, nouveautés et prix.
- Fiches produits avec galerie d'images, référence, prix et disponibilité.
- Panier fonctionnel, modification de quantités, suppression et persistance locale.
- Formulaire de préparation de commande et message récapitulatif WhatsApp.
- Pages À propos, Contact, Livraison et Conditions de commande.
- Aucun paiement réel, aucune fausse confirmation de vente.
- Aucun numéro de téléphone, e-mail ou adresse réelle prérempli.

## Démarrage local

Prérequis : Python 3 (déjà disponible dans l'environnement utilisé pour ce projet).

```bash
cd E-BOUTIQUE-DEMO
python3 -m http.server 4173
```

Ouvrir ensuite `http://localhost:4173` dans un navigateur.

Les tests du catalogue utilisent le runner natif de Node.js :

```bash
npm test
```

Aucune installation de dépendance n'est nécessaire.

## Personnalisation d'un commerçant

### 1. Identité et coordonnées

Modifier `src/config.js` :

- `brandName` et `storeName` : nom affiché dans la boutique.
- `theme` : couleurs principales.
- `whatsappNumber` : numéro au format international, chiffres uniquement (sans `+`, espace ou tiret).
- `email`, `phone`, `address` : coordonnées réelles du commerçant.
- `delivery` : zones et conditions de livraison.

Le numéro WhatsApp est volontairement vide par défaut. Tant qu'il n'est pas configuré, la boutique permet de générer et copier le message de commande sans ouvrir de faux contact.

### 2. Catégories

Modifier les objets du tableau `categories` dans `src/products.js` :

- `isActive: false` masque la catégorie du site et de ses filtres sans supprimer ses produits.
- `isFeatured: true` met la catégorie en avant sur l'accueil.
- `order` règle l'ordre d'affichage.

Les produits d'une catégorie désactivée restent dans le fichier de données et réapparaissent si la catégorie est réactivée.

### 3. Produits

Modifier ou remplacer les objets du tableau `products` dans `src/products.js` :

- `id` et `reference` : identifiants uniques.
- `categoryId` : identifiant d'une catégorie.
- `price` : montant entier en FCFA.
- `image` et `imageAlt` : URL d'image et texte alternatif.
- `available` et `stockLabel` : disponibilité.
- `popularity` et `createdAt` : paramètres de tri.

Les images de démonstration sont chargées depuis Unsplash. Remplacez-les par les images autorisées du commerçant avant une mise en production.

## Architecture

```text
index.html
src/
  app.js       Navigation, pages, événements et parcours d'achat
  config.js    Identité, couleurs, coordonnées et livraison
  products.js  Catégories et catalogue
  store.js     Gestion du panier et stockage local
  styles.css   Styles et responsive design
assets/
  favicon.svg
tests/
  catalog.test.mjs
```

Cette version est volontairement statique : elle ne nécessite pas de compte, base de données, authentification ou prestataire de paiement. Le panier est conservé dans le navigateur avec `localStorage`. Le parcours de commande prépare un message ; l'envoi et la confirmation restent entre le client et le commerçant.

## Déploiement

Le projet peut être hébergé comme site statique. Importer le dossier dans un hébergeur de fichiers statiques (par exemple Vercel) et conserver `index.html` à la racine. Il n'y a aucune commande de build à exécuter.

## Mention de démonstration

Les noms de produits, références, descriptions, prix et statuts sont fictifs. Cette boutique est un modèle commercial pour un commerçant unique à la fois, et non une marketplace multi-vendeurs.
