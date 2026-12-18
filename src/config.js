/**
 * Configuration commerciale centralisée.
 * Pour personnaliser la boutique d'un commerçant, commencez par ce fichier.
 * Le numéro WhatsApp doit être saisi au format international, chiffres uniquement
 * (ex. indicatif pays + numéro, sans +, espaces ni tirets). Aucun numéro fictif n'est fourni.
 */
export const storeConfig = {
  brandName: "E-BOUTIQUE DÉMO",
  storeName: "E-BOUTIQUE DÉMO",
  tagline: "Le commerce, avec une nouvelle allure.",
  announcement: "MODÈLE DE BOUTIQUE PERSONNALISABLE · DÉMONSTRATION INTERACTIVE",
  description:
    "Une vitrine digitale élégante pour présenter vos produits, faciliter les commandes et prolonger votre présence sur les réseaux sociaux.",
  currency: "FCFA",
  locale: "fr-FR",
  whatsappNumber: "",
  email: "",
  phone: "",
  address: "",
  socialLinks: {
    instagram: "",
    facebook: "",
    tiktok: "",
  },
  theme: {
    primary: "#1d2925",
    accent: "#b18a5a",
    background: "#f7f5f0",
    surface: "#ffffff",
    text: "#202421",
    muted: "#777a73",
  },
  delivery: {
    summary: "Les modalités de livraison sont à définir avec le commerçant.",
    zones: ["Cotonou et environs", "Autres villes sur demande"],
    note: "Les frais et délais sont confirmés avant toute validation de commande.",
  },
  demoNotice:
    "Cette boutique est une démonstration. Les produits, références et prix affichés sont fictifs.",
};
