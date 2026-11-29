
require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("../src/models/Product");

const normaliserTexte = (texte = "") => {
  return texte
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
};

const normaliserProduits = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("Connexion MongoDB réussie.");

    const produits = await Product.find();

    for (const produit of produits) {
      produit.nomNormalise = normaliserTexte(produit.nom);

      produit.descriptionNormalisee = normaliserTexte(
        produit.description
      );

      produit.categorieNormalisee = normaliserTexte(
        produit.categorie
      );

      produit.localisationNormalisee = normaliserTexte(
        produit.localisation
      );

      await produit.save();
    }

    console.log(
      `${produits.length} produits normalisés avec succès.`
    );

    await mongoose.disconnect();
    process.exit(0);

  } catch (error) {
    console.error("Erreur migration :", error);

    await mongoose.disconnect();
    process.exit(1);
  }
};

normaliserProduits();
