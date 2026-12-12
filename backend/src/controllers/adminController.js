const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");
const Promotion = require("../models/Promotion");
const Activity = require("../models/Activity");

const enregistrerActivite = async (type, message, userId = null) => {
  try {
    await Activity.create({
      type,
      message,
      user: userId,
    });
  } catch (error) {
    // Une erreur d'historique ne doit pas bloquer l'action principale.
    console.error("Erreur enregistrement activité :", error);
  }
};


const getDashboard = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();

    const totalProducts = await Product.countDocuments();

    const totalSellers = await User.countDocuments({
      role: "vendeur",
    });

    const totalOrders = await Order.countDocuments();

    const deliveredOrders = await Order.countDocuments({
      statut: "Livrée",
    });

    const pendingOrders = await Order.countDocuments({
      statut: "En attente",
    });

    const cancelledOrders = await Order.countDocuments({
      statut: "Annulée",
    });

    // Calcul du chiffre d'affaires des ventes livrées et payées
    const ventes = await Order.aggregate([
      {
        $match: {
          statut: "Livrée",
          statutPaiement: "Payé",
        },
      },
      {
        $group: {
          _id: null,
          total: {
            $sum: "$montant",
          },
        },
      },
    ]);

    // Chiffre d'affaires total
    const totalSales = ventes.length > 0
      ? ventes[0].total
      : 0;

    // Commission de 5 % pour AgriConnect
    const totalRevenue = Math.round(totalSales * 0.05);

    // Montant revenant aux vendeurs avant leurs autres frais
    const sellerRevenue = totalSales - totalRevenue;

    res.status(200).json({
      totalUsers,
      totalProducts,
      totalSellers,
      totalOrders,
      deliveredOrders,
      pendingOrders,
      cancelledOrders,

      totalSales,
      totalRevenue,
      sellerRevenue,

      commissionRate: 5,
    });

  } catch (error) {
    console.error("Erreur tableau de bord :", error);

    res.status(500).json({
      message: error.message,
    });
  }
};


// Tous les utilisateurs
const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-motDePasse");

    res.status(200).json(users);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Modifier le rôle
const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    // Vérifier que le rôle est autorisé
    const rolesAutorises = ["vendeur", "acheteur", "admin"];

    if (!rolesAutorises.includes(role)) {
      return res.status(400).json({
        message: "Rôle invalide. Les rôles autorisés sont : vendeur, acheteur et admin.",
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "Utilisateur introuvable.",
      });
    }

    // Empêcher un admin de modifier son propre rôle
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        message: "Vous ne pouvez pas modifier votre propre rôle.",
      });
    }

    // Empêcher de retirer le rôle du dernier administrateur
    if (user.role === "admin" && role !== "admin") {
      const adminCount = await User.countDocuments({
        role: "admin",
      });

      if (adminCount <= 1) {
        return res.status(400).json({
          message:
            "Il doit toujours rester au moins un administrateur.",
        });
      }
    }

    user.role = role;

    await user.save();

    res.status(200).json({
      message: "Rôle mis à jour avec succès.",
      user: user.toObject(),
    });

  } catch (error) {
    console.error("Erreur modification rôle :", error);

    res.status(500).json({
      message: error.message,
    });
  }
};

// Supprimer un utilisateur
const deleteUser = async (req, res) => {
  try {

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "Utilisateur introuvable.",
      });
    }

    // Empêcher un admin de supprimer son propre compte
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        message: "Vous ne pouvez pas supprimer votre propre compte.",
      });
    }

    // Empêcher la suppression du dernier administrateur
    if (user.role === "admin") {

      const adminCount = await User.countDocuments({
        role: "admin",
      });

      if (adminCount <= 1) {
        return res.status(400).json({
          message: "Impossible de supprimer le dernier administrateur.",
        });
      }
    }

    await user.deleteOne();

    await enregistrerActivite(
  "utilisateur_supprime",
  `L'administrateur a supprimé le compte de ${user.nom || user.email}.`,
  req.user?._id
);

    res.status(200).json({
      message: "Utilisateur supprimé avec succès.",
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};


// Tous les produits avec leurs promotions actives
const getProducts = async (req, res) => {
  try {
    const maintenant = new Date();

    const products = await Product.find()
      .populate("vendeur", "nom email")
      .sort({ createdAt: -1 });

    // Récupérer les promotions actuellement valides
    const promotions = await Promotion.find({
      produit: {
        $in: products.map((product) => product._id),
      },
      active: true,
      dateDebut: { $lte: maintenant },
      dateFin: { $gte: maintenant },
    }).sort({ prixPromotion: 1 });

    // Ajouter les informations de promotion aux produits
    const productsWithPromotions = products.map((product) => {
      const produitObjet = product.toObject();

      const promotion = promotions.find(
        (promo) =>
          promo.produit &&
          promo.produit.toString() ===
            product._id.toString()
      );

      if (
        promotion &&
        Number(promotion.prixPromotion) > 0 &&
        Number(promotion.prixPromotion) <
          Number(produitObjet.prix)
      ) {
        produitObjet.promotion = {
          titre: promotion.titre,
          prixAvant: Number(produitObjet.prix),
          prixPromotion: Number(promotion.prixPromotion),
          reduction: Number(promotion.reduction || 0),
          dateFin: promotion.dateFin,
        };

        produitObjet.prixActuel = Number(
          promotion.prixPromotion
        );
      } else {
        produitObjet.promotion = null;
        produitObjet.prixActuel = Number(
          produitObjet.prix
        );
      }

      return produitObjet;
    });

    res.status(200).json(productsWithPromotions);

  } catch (error) {
    console.error(
      "Erreur récupération produits administration :",
      error
    );

    res.status(500).json({
      message: error.message,
    });
  }
};


// Supprimer un produit
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Produit introuvable",
      });
    }
    await product.deleteOne();

    await enregistrerActivite(
  "produit_supprime",
  `Le produit "${product.nom}" a été supprimé.`,
  req.user?._id
);

    res.status(200).json({
      message: "Produit supprimé avec succès.",
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// voir toutes les commandes
const getOrders = async (req, res) => {
  try {

    const orders = await Order.find()
      .populate("acheteur", "nom email")
      .populate("vendeur", "nom email")
      .populate("produit", "nom image");

    res.status(200).json(orders);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { statut } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        message: "Commande introuvable",
      });
    }

    order.statut = statut;

    await order.save();

    await enregistrerActivite(
  "commande_statut_modifie",
  `Le statut d'une commande est passé à "${statut}".`,
  req.user?._id
);

    res.status(200).json({
      message: "Statut mis à jour avec succès.",
      order,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Tous les paiements
const getPayments = async (req, res) => {
  try {
    const payments = await Order.find()
      .populate("produit", "nom image")
      .populate("acheteur", "nom email")
      .populate("vendeur", "nom email")
      .sort({ createdAt: -1 });

    res.status(200).json(payments);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Modifier le statut du paiement
const updatePaymentStatus = async (req, res) => {
  try {
    const { statutPaiement } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        message: "Paiement introuvable",
      });
    }

    // Empêcher la modification d'un paiement déjà confirmé
    if (order.statutPaiement === "Payé") {
      return res.status(400).json({
        message: "Un paiement déjà confirmé ne peut plus être modifié.",
      });
    }

    // Vérifier les transitions autorisées
    const transitionsAutorisees = {
      "En attente": ["Payé", "Échoué"],
      "Échoué": ["En attente", "Payé"],
    };

    const transitions = transitionsAutorisees[order.statutPaiement] || [];

    if (!transitions.includes(statutPaiement)) {
      return res.status(400).json({
        message: `Transition non autorisée : ${order.statutPaiement} → ${statutPaiement}`
      });
    }

    order.statutPaiement = statutPaiement;

    // Synchroniser l'ancien champ paiement
    order.paiement = statutPaiement === "Payé"
      ? "Payé"
      : "En attente";

    await order.save();

    if (statutPaiement === "Payé") {
  await enregistrerActivite(
    "paiement_confirme",
    "Un paiement a été confirmé.",
    req.user?._id
  );
}

    res.status(200).json({
      message: "Statut du paiement mis à jour avec succès.",
      order,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const getRecentActivities = async (req, res) => {
  try {
    const activities = await Activity.find()
      .populate("user", "nom email")
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json(activities);
  } catch (error) {
    console.error("Erreur récupération activités :", error);

    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  getDashboard,
  getRecentActivities,
  getUsers,
  updateUserRole,
  deleteUser,
  getProducts,
  deleteProduct,
  getOrders,
  updateOrderStatus,
  getPayments,
  updatePaymentStatus,
};