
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


// Protection du journal d'audit
claimSchema.pre("save", async function () {
  // Un nouveau document n'a pas encore d'historique à protéger
  if (this.isNew) return;

  // Vérifier uniquement si le journal a été modifié
  if (!this.isModified("decisionHistory")) return;

  const documentOriginal = await this.constructor
    .findById(this._id)
    .select("decisionHistory")
    .lean();

  if (!documentOriginal) {
    throw new Error("Réclamation introuvable.");
  }

  const ancienHistorique = documentOriginal.decisionHistory || [];
  const nouvelHistorique = this.decisionHistory || [];

  // Impossible de supprimer une ancienne entrée
  if (nouvelHistorique.length < ancienHistorique.length) {
    throw new Error(
      "Le journal d'audit ne peut pas être supprimé ou réduit."
    );
  }

  // Vérifier que toutes les anciennes entrées restent identiques
  for (let i = 0; i < ancienHistorique.length; i++) {
    const ancienne = ancienHistorique[i].toObject
      ? ancienHistorique[i].toObject()
      : ancienHistorique[i];

    const nouvelle = nouvelHistorique[i].toObject
      ? nouvelHistorique[i].toObject()
      : nouvelHistorique[i];

    const champs = [
      "_id",
      "administrateur",
      "ancienStatut",
      "nouveauStatut",
      "decision",
      "date",
    ];

    for (const champ of champs) {
      const valeurAncienne = String(ancienne[champ] ?? "");
      const valeurNouvelle = String(nouvelle[champ] ?? "");

      if (valeurAncienne !== valeurNouvelle) {
        throw new Error(
          "Une décision administrative déjà enregistrée ne peut pas être modifiée."
        );
      }
    }
  }
});

// Bloquer les modifications et suppressions directes
const operationsInterdites = [
  "updateOne",
  "updateMany",
  "findOneAndUpdate",
  "replaceOne",
  "deleteOne",
  "deleteMany",
  "findOneAndDelete",
];

operationsInterdites.forEach((operation) => {
  claimSchema.pre(operation, function (next) {
    next(
      new Error(
        "Modification directe interdite. Utilisez les opérations contrôlées."
      )
    );
  });
});


// Index pour accélérer les recherches
claimSchema.index({ acheteur: 1, createdAt: -1 });
claimSchema.index({ vendeur: 1, createdAt: -1 });
claimSchema.index({ commande: 1 });
claimSchema.index({ statut: 1 });

module.exports = mongoose.model("Claim", claimSchema);
