
const { paydunya, setup, store } = require("../config/paydunya");
const Order = require("../models/Order");
const Activity = require("../models/Activity");
const crypto = require("crypto");

// ======================================================
// CRÉER UN PAIEMENT
// ======================================================

const createPayment = async (req, res) => {
  try {
    const { commandeId } = req.body;

    if (!commandeId) {
      return res.status(400).json({
        message: "L'identifiant de la commande est obligatoire.",
      });
    }

    const commande = await Order.findById(commandeId)
      .populate("produit")
      .populate("acheteur", "nom email telephone");

    if (!commande) {
      return res.status(404).json({
        message: "Commande introuvable.",
      });
    }

    if (
      !commande.acheteur ||
      commande.acheteur._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "Vous n'êtes pas autorisé à payer cette commande.",
      });
    }

    if (commande.statutPaiement === "Payé") {
      return res.status(400).json({
        message: "Cette commande est déjà payée.",
      });
    }

    if (!commande.produit) {
      return res.status(404).json({
        message: "Produit associé à la commande introuvable.",
      });
    }

    if (
      !Number.isFinite(Number(commande.montant)) ||
      Number(commande.montant) < 200
    ) {
      return res.status(400).json({
        message: "Le montant minimum du paiement est de 200 FCFA.",
      });
    }

    const reference =
      `AGRI-${Date.now()}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

    console.log("Référence paiement :", reference);

    const invoice = new paydunya.CheckoutInvoice(setup, store);

    invoice.totalAmount = Number(commande.montant);

    invoice.description =
      `Commande AgriConnect - ${commande.produit.nom}`;

    invoice.addItem(
      commande.produit.nom,
      commande.quantite,
      commande.prixUnitaire,
      commande.montant,
      `Commande ${commande._id}`
    );

    invoice.addCustomData("reference", reference);
    invoice.addCustomData("produit", commande.produit.nom);
    invoice.addCustomData("commandeId", commande._id.toString());
    invoice.addCustomData("acheteurId", commande.acheteur._id.toString());

    await invoice.create();

    if (!invoice.token || !invoice.url) {
      throw new Error("PayDunya n'a pas retourné de facture valide.");
    }

    commande.referencePaiement = reference;
    commande.tokenPaiement = invoice.token;
    commande.statutPaiement = "En attente";
    commande.methodePaiement = "PayDunya";

    await commande.save();

    try {
      await Activity.create({
        type: "paiement_initie",
        message: `Une demande de paiement PayDunya a été créée pour la commande ${commande._id}.`,
        user: req.user._id,
      });
    } catch (activityError) {
      console.error("Erreur activité paiement :", activityError);
    }

    return res.status(200).json({
      message: "Facture PayDunya créée avec succès.",
      commandeId: commande._id,
      reference,
      token: invoice.token,
      url: invoice.url,
      status: invoice.status,
    });

  } catch (error) {
    console.error("========== ERREUR PAYDUNYA ==========");
    console.error("Message :", error.message);
    console.error("Données PayDunya :", error.data);
    console.error("Réponse :", error.response);
    console.error("Stack :", error.stack);
    console.error("======================================");

    return res.status(500).json({
      message: "Erreur lors de la création du paiement.",
      error: error.message,
      details: error.data || error.response?.body || null,
    });
  }
};

// ======================================================
// RETOUR APRÈS PAIEMENT
// ======================================================

const paymentSuccess = async (req, res) => {
  try {
    const token = req.query.token;

    if (!token) {
      return res.status(400).json({
        message: "Token PayDunya manquant.",
      });
    }

    return res.redirect(
      `${process.env.FRONTEND_URL}/payment-success?token=${encodeURIComponent(token)}`
    );

  } catch (error) {
    console.error("Erreur retour paiement :", error);

    return res.status(500).json({
      message: "Erreur lors du retour de paiement.",
    });
  }
};

// ======================================================
// ANNULATION
// ======================================================

const paymentCancel = async (req, res) => {
  try {
    return res.redirect(
      `${process.env.FRONTEND_URL}/payment-cancel`
    );

  } catch (error) {
    console.error("Erreur annulation paiement :", error);

    return res.status(500).json({
      message: "Erreur lors de l'annulation du paiement.",
    });
  }
};

// ======================================================
// CALLBACK PAYDUNYA
// ======================================================

const paymentCallback = async (req, res) => {
  try {
    console.log("========== CALLBACK PAYDUNYA ==========");

    const token =
      req.body?.token ||
      req.body?.invoice?.token ||
      req.body?.data?.token;

    if (!token) {
      return res.status(400).json({
        message: "Token PayDunya absent.",
      });
    }

    const invoice = new paydunya.CheckoutInvoice(setup, store);

    await invoice.confirm(token);

    console.log("Statut :", invoice.status);
    console.log("Réponse :", invoice.responseText);

    // La confirmation effective est traitée par
    // verifyPaymentStatus pour le moment.

    return res.status(200).json({
      message: "Callback PayDunya reçu.",
      token: invoice.token,
      status: invoice.status,
      responseText: invoice.responseText,
    });

  } catch (error) {
    console.error("Erreur callback :", error);
    console.error("PayDunya data :", error.data);

    return res.status(500).json({
      message: "Erreur callback PayDunya.",
      error: error.message,
    });
  }
};

// ======================================================
// VÉRIFIER LE STATUT DU PAIEMENT
// ======================================================

const verifyPaymentStatus = async (req, res) => {
  try {
    const { token } = req.params;

    if (!token) {
      return res.status(400).json({
        message: "Token de paiement manquant.",
      });
    }

    const invoice = new paydunya.CheckoutInvoice(setup, store);

    await invoice.confirm(token);

    console.log("Statut PayDunya :", invoice.status);
    console.log("Réponse PayDunya :", invoice.responseText);

    const commande = await Order.findOne({
      tokenPaiement: token,
    }).populate("produit");

    if (!commande) {
      return res.status(404).json({
        message: "Commande associée à ce paiement introuvable.",
      });
    }

    if (invoice.status === "completed") {
      const paiementDejaConfirme =
        commande.statutPaiement === "Payé";

      commande.statutPaiement = "Payé";

      await commande.save();

      if (!paiementDejaConfirme) {
        try {
          await Activity.create({
            type: "paiement_confirme",
            message: `Le paiement de ${Number(commande.montant).toLocaleString("fr-FR")} FCFA a été confirmé pour la commande ${commande._id}.`,
            user: commande.acheteur,
          });
        } catch (activityError) {
          console.error(
            "Erreur activité confirmation paiement :",
            activityError
          );
        }
      }
    }

    return res.status(200).json({
      success: true,
      paymentStatus: invoice.status,
      message: invoice.responseText,
      order: commande,
    });

  } catch (error) {
    console.error("Erreur vérification paiement :", error);
    console.error("Données PayDunya :", error.data);

    return res.status(500).json({
      message: "Erreur lors de la vérification du paiement.",
      error: error.message,
    });
  }
};

// ======================================================
// EXPORTATIONS
// ======================================================

module.exports = {
  createPayment,
  paymentSuccess,
  paymentCancel,
  paymentCallback,
  verifyPaymentStatus,
};
