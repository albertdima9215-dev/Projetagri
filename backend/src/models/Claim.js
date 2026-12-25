
const mongoose = require("mongoose");

// Messages échangés dans une réclamation
const claimMessageSchema = new mongoose.Schema(
  {
    expediteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    role: {
      type: String,
      enum: ["acheteur", "vendeur", "admin"],
      required: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },

    date: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const decisionHistorySchema = new mongoose.Schema(
  {
    administrateur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    ancienStatut: {
      type: String,
      required: true,
    },
    nouveauStatut: {
      type: String,
      required: true,
    },
    decision: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

// Modèle principal des réclamations
const claimSchema = new mongoose.Schema(
  {
    commande: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },

    acheteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    vendeur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    motif: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },

    statut: {
      type: String,
      enum: [
        "En attente",
        "En cours",
        "Réponse du vendeur",
        "En examen par l'administration",
        "Résolue",
        "Rejetée",
      ],
      default: "En attente",
    },

    messages: {
      type: [claimMessageSchema],
      default: [],
    },

    decisionAdmin: {
      type: String,
      default: "",
      trim: true,
      maxlength: 3000,
    },

    dateResolution: {
      type: Date,
      default: null,
    },

    decisionHistory: {
      type: [decisionHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Index pour accélérer les recherches
claimSchema.index({ acheteur: 1, createdAt: -1 });
claimSchema.index({ vendeur: 1, createdAt: -1 });
claimSchema.index({ commande: 1 });
claimSchema.index({ statut: 1 });

module.exports = mongoose.model("Claim", claimSchema);
