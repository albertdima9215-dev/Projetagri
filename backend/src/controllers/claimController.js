
const Claim = require("../models/Claim");
const Order = require("../models/Order");
const Notification = require("../models/Notification");

// Motifs autorisés
const motifsAutorises = [
  "Produit non conforme à la description",
  "Qualité inférieure aux normes annoncées",
  "Quantité livrée incorrecte",
  "Produit endommagé ou détérioré",
  "Produit différent de celui commandé",
  "Problème de livraison",
  "Autre motif",
];

// Vérifier si une réclamation est terminée
const estTerminee = (statut) => {
  return ["Résolue", "Rejetée"].includes(statut);
};

// Envoyer une notification sans bloquer la réclamation
const notifier = async (req, utilisateur, titre, message, lien) => {
  try {
    const notification = await Notification.create({
      utilisateur,
      titre,
      message,
      lien,
      type: "reclamation",
    });

    const io = req.app.get("io");

    if (io) {
      io.to(`user:${utilisateur.toString()}`).emit(
        "newNotification",
        notification
      );
    }
  } catch (error) {
    console.error("Erreur notification réclamation :", error.message);
  }
};

// ==================================================
// 1. OUVRIR UNE RÉCLAMATION
// ==================================================

const createClaim = async (req, res) => {
  try {
    const { commandeId, motif, description } = req.body;

    if (!commandeId || !motif || !description) {
      return res.status(400).json({
        message: "Tous les champs sont obligatoires.",
      });
    }

    if (!motifsAutorises.includes(motif)) {
      return res.status(400).json({
        message: "Motif de réclamation invalide.",
      });
    }

    if (
      typeof description !== "string" ||
      description.trim().length < 10 ||
      description.trim().length > 3000
    ) {
      return res.status(400).json({
        message: "La description doit contenir entre 10 et 3000 caractères.",
      });
    }

    const commande = await Order.findById(commandeId);

    if (!commande) {
      return res.status(404).json({
        message: "Commande introuvable.",
      });
    }

    // Seul l'acheteur peut ouvrir la réclamation
    if (commande.acheteur.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Vous ne pouvez pas réclamer sur cette commande.",
      });
    }

    // La commande doit avoir été livrée
    // L'archivage n'empêche pas la réclamation
    if (commande.statut !== "Livrée") {
      return res.status(400).json({
        message: "Une réclamation pour non-conformité est possible après la livraison.",
      });
    }

    // Vérifier le délai de 7 jours
    if (!commande.dateLivraison) {
      return res.status(400).json({
        message: "La date de livraison est introuvable.",
      });
    }

    const maintenant = new Date();
    const dateLivraison = new Date(commande.dateLivraison);

    const delaiEcoule =
      maintenant.getTime() - dateLivraison.getTime();

    const septJours = 7 * 24 * 60 * 60 * 1000;

    if (delaiEcoule < 0 || delaiEcoule > septJours) {
      return res.status(400).json({
        message: "Le délai de réclamation de 7 jours après livraison est dépassé.",
      });
    }

    // Empêcher plusieurs réclamations actives
    const reclamationExistante = await Claim.findOne({
      commande: commande._id,
      statut: {
        $nin: ["Résolue", "Rejetée"],
      },
    });

    if (reclamationExistante) {
      return res.status(400).json({
        message: "Une réclamation est déjà ouverte pour cette commande.",
      });
    }

    const reclamation = await Claim.create({
      commande: commande._id,
      acheteur: commande.acheteur,
      vendeur: commande.vendeur,
      motif,
      description: description.trim(),
      statut: "En attente",
      messages: [
        {
          expediteur: req.user._id,
          role: "acheteur",
          message: description.trim(),
        },
      ],
    });

    // Notification vendeur
    await notifier(
      req,
      commande.vendeur,
      "Nouvelle réclamation",
      "Un acheteur a ouvert une réclamation concernant une commande.",
      `/claims/${reclamation._id}`
    );

    const resultat = await Claim.findById(reclamation._id)
      .populate("commande")
      .populate("acheteur", "nom")
      .populate("vendeur", "nom");

    return res.status(201).json({
      message: "Réclamation créée avec succès.",
      reclamation: resultat,
    });

  } catch (error) {
    console.error("Erreur création réclamation :", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

// ==================================================
// 2. RÉCLAMATIONS DE L'ACHETEUR
// ==================================================

const getMyClaims = async (req, res) => {
  try {
    const reclamations = await Claim.find({
      acheteur: req.user._id,
    })
      .populate("commande")
      .populate("vendeur", "nom telephone")
      .sort({ createdAt: -1 });

    return res.status(200).json(reclamations);

  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// ==================================================
// 3. RÉCLAMATIONS DU VENDEUR
// ==================================================


const getSellerClaims = async (req, res) => {
  try {
    const reclamations = await Claim.find({
      vendeur: req.user._id,
    })
      .populate({
        path: "commande",
        populate: {
          path: "produit",
        },
      })
      .populate("acheteur", "nom telephone")
      .sort({ createdAt: -1 });

    return res.status(200).json(reclamations);

  } catch (error) {
    console.error("Erreur réclamations vendeur :", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};


// ==================================================
// 4. AJOUTER UN MESSAGE À UNE RÉCLAMATION
// ==================================================

const addClaimMessage = async (req, res) => {
  try {
    const { message } = req.body;

    if (
      typeof message !== "string" ||
      message.trim().length < 2 ||
      message.trim().length > 3000
    ) {
      return res.status(400).json({
        message: "Le message doit contenir entre 2 et 3000 caractères.",
      });
    }

    const reclamation = await Claim.findById(req.params.id);

    if (!reclamation) {
      return res.status(404).json({
        message: "Réclamation introuvable.",
      });
    }

    const userId = req.user._id.toString();

    const estAcheteur =
      reclamation.acheteur.toString() === userId;

    const estVendeur =
      reclamation.vendeur.toString() === userId;

    const estAdmin = req.user.role === "admin";

    if (!estAcheteur && !estVendeur && !estAdmin) {
      return res.status(403).json({
        message: "Vous n'êtes pas autorisé à participer à cette réclamation.",
      });
    }

    if (estTerminee(reclamation.statut)) {
      return res.status(400).json({
        message: "Cette réclamation est déjà terminée.",
      });
    }

    // Déterminer le rôle réel dans cette réclamation
let roleMessage;

if (estAdmin) {
  roleMessage = "admin";
} else if (estAcheteur) {
  roleMessage = "acheteur";
} else if (estVendeur) {
  roleMessage = "vendeur";
}

reclamation.messages.push({
  expediteur: req.user._id,
  role: roleMessage,
  message: message.trim(),
});

    // Mise à jour du statut selon l'expéditeur
    if (estVendeur) {
      reclamation.statut = "Réponse du vendeur";
    } else if (estAcheteur) {
      reclamation.statut = "En cours";
    } else if (estAdmin) {
      reclamation.statut = "En examen par l'administration";
    }

    await reclamation.save();

    // Notifier l'autre partie
    if (estAcheteur) {
      await notifier(
        req,
        reclamation.vendeur,
        "Nouveau message",
        "L'acheteur a répondu à votre réclamation.",
        `/claims/${reclamation._id}`
      );
    } else if (estVendeur) {
      await notifier(
        req,
        reclamation.acheteur,
        "Réponse du vendeur",
        "Le vendeur a répondu à votre réclamation.",
        `/claims/${reclamation._id}`
      );
    } else {
      await notifier(
        req,
        reclamation.acheteur,
        "Message de l'administration",
        "L'administration a envoyé un message concernant votre réclamation.",
        `/claims/${reclamation._id}`
      );

      await notifier(
        req,
        reclamation.vendeur,
        "Message de l'administration",
        "L'administration a envoyé un message concernant une réclamation.",
        `/claims/${reclamation._id}`
      );
    }

    return res.status(200).json({
      message: "Message envoyé avec succès.",
      reclamation,
    });

  } catch (error) {
    console.error("Erreur message réclamation :", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

// ==================================================
// 5. TOUTES LES RÉCLAMATIONS POUR L'ADMINISTRATION
// ==================================================

const getAdminClaims = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Accès réservé à l'administration.",
      });
    }

    const reclamations = await Claim.find()
      .populate("commande")
      .populate("acheteur", "nom telephone email")
      .populate("vendeur", "nom telephone email")
      .populate("decisionHistory.administrateur", "nom email")
      .sort({ createdAt: -1 });

    return res.status(200).json(reclamations);

  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// ==================================================
// 6. DÉCISION DE L'ADMINISTRATION
// ==================================================

const adminUpdateClaim = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Action réservée à l'administration.",
      });
    }

    const { statut, decisionAdmin } = req.body;

    const statutsAutorises = [
      "En examen par l'administration",
      "Résolue",
      "Rejetée",
    ];

    if (!statutsAutorises.includes(statut)) {
      return res.status(400).json({
        message: "Décision invalide.",
      });
    }

    if (
      typeof decisionAdmin !== "string" ||
      decisionAdmin.trim().length < 5 ||
      decisionAdmin.trim().length > 3000
    ) {
      return res.status(400).json({
        message: "Veuillez préciser la décision de l'administration.",
      });
    }

    const reclamation = await Claim.findById(req.params.id);

    if (!reclamation) {
      return res.status(404).json({
        message: "Réclamation introuvable.",
      });
    }

    if (estTerminee(reclamation.statut)) {
      return res.status(400).json({
        message: "Cette réclamation est déjà terminée.",
      });
    }

    // Conserver l'ancien statut avant modification
    const ancienStatut = reclamation.statut;

    // Enregistrer la décision dans le journal d'audit
    reclamation.decisionHistory.push({
      administrateur: req.user._id,
      ancienStatut,
      nouveauStatut: statut,
      decision: decisionAdmin.trim(),
      date: new Date(),
    });

    // Mise à jour des informations actuelles
    reclamation.statut = statut;
    reclamation.decisionAdmin = decisionAdmin.trim();

    if (["Résolue", "Rejetée"].includes(statut)) {
      reclamation.dateResolution = new Date();
    }

    // Conserver le message administratif dans la conversation
    reclamation.messages.push({
      expediteur: req.user._id,
      role: "admin",
      message: decisionAdmin.trim(),
    });

    await reclamation.save();

    await notifier(
      req,
      reclamation.acheteur,
      "Décision sur votre réclamation",
      `Votre réclamation a été mise à jour : ${statut}.`,
      `/claims/${reclamation._id}`
    );

    await notifier(
      req,
      reclamation.vendeur,
      "Décision sur une réclamation",
      `Une réclamation vous concernant a été mise à jour : ${statut}.`,
      `/claims/${reclamation._id}`
    );

    return res.status(200).json({
      message: "Décision enregistrée avec succès.",
      reclamation,
    });

  } catch (error) {
    console.error("Erreur décision réclamation :", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};


module.exports = {
  createClaim,
  getMyClaims,
  getSellerClaims,
  addClaimMessage,
  getAdminClaims,
  adminUpdateClaim,
};
