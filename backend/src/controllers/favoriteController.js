
const Favorite = require("../models/Favorite");
const Product = require("../models/Product");
const Promotion = require("../models/Promotion");

// ==========================================
// AJOUTER LES PROMOTIONS AUX PRODUITS FAVORIS
// ==========================================
const ajouterPromotionAuxFavoris = async (favoris) => {
  if (!favoris.length) {
    return [];
  }

  const maintenant = new Date();

  const produitsIds = favoris
    .filter((favori) => favori.produit)
    .map((favori) => favori.produit._id);

  if (!produitsIds.length) {
    return favoris.map((favori) => favori.toObject());
  }

  // Rechercher les promotions actives
  const promotions = await Promotion.find({
    produit: { $in: produitsIds },
    active: true,
    dateDebut: { $lte: maintenant },
    dateFin: { $gte: maintenant },
  }).sort({
    prixPromotion: 1,
  });

  // Construire la correspondance après la récupération
  const promotionsParProduit = new Map();

  for (const promotion of promotions) {
    const id = promotion.produit.toString();

    if (!promotionsParProduit.has(id)) {
      promotionsParProduit.set(id, promotion);
    }
  }

  return favoris.map((favori) => {
    const favoriObjet = favori.toObject();

    if (!favoriObjet.produit) {
      return favoriObjet;
    }

    const produit = favoriObjet.produit;

    const promotion = promotionsParProduit.get(
      produit._id.toString()
    );

    if (
      promotion &&
      Number(promotion.prixPromotion) > 0 &&
      Number(promotion.prixPromotion) < Number(produit.prix)
    ) {
      produit.promotion = {
        titre: promotion.titre,
        prixAvant: Number(produit.prix),
        prixPromotion: Number(promotion.prixPromotion),
        reduction: Number(promotion.reduction || 0),
        dateFin: promotion.dateFin,
      };

      produit.prixActuel = Number(
        promotion.prixPromotion
      );
    } else {
      produit.promotion = null;
      produit.prixActuel = Number(produit.prix);
    }

    return favoriObjet;
  });
};


// ==========================================
// AJOUTER UN PRODUIT AUX FAVORIS
// ==========================================

const addFavorite = async (req, res) => {
  try {
    const { productId } = req.params;

    const produit = await Product.findById(productId);

    if (!produit) {
      return res.status(404).json({
        message: "Produit introuvable",
      });
    }

    const existe = await Favorite.findOne({
      utilisateur: req.user.id,
      produit: productId,
    });

    if (existe) {
      return res.status(400).json({
        message: "Ce produit est déjà dans vos favoris.",
      });
    }

    const favori = await Favorite.create({
      utilisateur: req.user.id,
      produit: productId,
    });

    res.status(201).json({
      message: "Produit ajouté aux favoris.",
      favori,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// ==========================================
// SUPPRIMER UN FAVORI
// ==========================================

const removeFavorite = async (req, res) => {
  try {
    const { productId } = req.params;

    const favori = await Favorite.findOneAndDelete({
      utilisateur: req.user.id,
      produit: productId,
    });

    if (!favori) {
      return res.status(404).json({
        message: "Favori introuvable.",
      });
    }

    res.status(200).json({
      message: "Produit retiré des favoris.",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// ==========================================
// RÉCUPÉRER LES FAVORIS DE L'UTILISATEUR
// ==========================================

const getFavorites = async (req, res) => {
  try {
    const favoris = await Favorite.find({
      utilisateur: req.user.id,
    })
      .populate("produit")
      .sort({ createdAt: -1 });

    // Ajouter les promotions aux produits favoris
    const favorisAvecPromotions =
      await ajouterPromotionAuxFavoris(favoris);

    res.status(200).json(favorisAvecPromotions);
  } catch (error) {
    console.error("Erreur récupération favoris :", error);

    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  addFavorite,
  removeFavorite,
  getFavorites,
};
