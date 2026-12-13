
const mongoose = require("mongoose");

// Normalisation : suppression des accents,
// passage en minuscules et suppression des espaces inutiles.
const normaliserTexte = (texte = "") => {
  return texte
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
};

const productSchema = new mongoose.Schema(
  {
    // =========================
    // INFORMATIONS DU PRODUIT
    // =========================

    nom: {
      type: String,
      required: true,
      trim: true,
    },

    // Champ technique utilisé pour la recherche
    nomNormalise: {
      type: String,
      default: "",
      select: false,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    descriptionNormalisee: {
      type: String,
      default: "",
      select: false,
    },

    categorie: {
      type: String,
      required: true,
      trim: true,
    },

    categorieNormalisee: {
      type: String,
      default: "",
      select: false,
    },

    // =========================
    // VENTE
    // =========================

    typeVente: {
      type: String,
      enum: ["poids", "unite", "lot"],
      default: "poids",
    },

    unite: {
      type: String,
      default: "1kg",
      trim: true,
    },

    prix: {
      type: Number,
      required: true,
      min: 0,
    },

    quantiteParLot: {
      type: Number,
      default: null,
      min: 1,
    },

    quantite: {
      type: Number,
      required: true,
      min: 0,
    },

    // =========================
    // LOCALISATION
    // =========================

    localisation: {
      type: String,
      required: true,
      trim: true,
    },

    // Champ technique utilisé pour la recherche
    localisationNormalisee: {
      type: String,
      default: "",
      select: false,
    },

    // =========================
    // IMAGES
    // =========================

    image: {
      type: String,
      default: "",
    },

    images: {
      type: [String],
      default: [],
    },

    // =========================
    // VENDEUR
    // =========================

    vendeur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Génération automatique des champs normalisés
productSchema.pre("validate", function () {
  if (this.isModified("nom")) {
    this.nomNormalise = normaliserTexte(this.nom);
  }

  if (this.isModified("localisation")) {
    this.localisationNormalisee = normaliserTexte(
      this.localisation
    );
  }

  if (this.isModified("description")) {
    this.descriptionNormalisee = normaliserTexte(
    this.description
    );
  }

  if (this.isModified("categorie")) {
    this.categorieNormalisee = normaliserTexte(
    this.categorie
    );
  }
});

// =========================
// INDEX POUR ACCÉLÉRER LES RECHERCHES
// =========================

// Recherche par catégorie
productSchema.index({
  categorieNormalisee: 1,
});

// Recherche par localisation
productSchema.index({
  localisationNormalisee: 1,
});

// Tri des produits les plus récents
productSchema.index({
  createdAt: -1,
});

// Recherche par vendeur
productSchema.index({
  vendeur: 1,
});

// Filtrage combiné catégorie + date
productSchema.index({
  categorieNormalisee: 1,
  createdAt: -1,
});

module.exports = mongoose.model("Product", productSchema);
