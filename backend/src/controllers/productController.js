const Product = require("../models/Product.js");
const cloudinary = require("../config/cloudinary.js");
const streamifier = require("streamifier");
const User = require("../models/User");
const Review = require("../models/Review");
const Promotion = require("../models/Promotion");
const Activity = require("../models/Activity");

// --------------------------------------------------
// AJOUTER LA PROMOTION ACTIVE AU PRODUIT
// VERSION OPTIMISÉE
// --------------------------------------------------

const ajouterPromotionAuProduit = async (produits) => {
  const liste = Array.isArray(produits)
    ? produits
    : [produits];

  if (liste.length === 0) return [];

  const maintenant = new Date();

  const ids = liste
    .filter(Boolean)
    .map((produit) => produit._id);

  const promotions = await Promotion.find({
    produit: { $in: ids },
    active: true,
    dateDebut: { $lte: maintenant },
    dateFin: { $gte: maintenant },
  })
    .sort({ prixPromotion: 1 })
    .lean();

  // Indexer les promotions pour éviter les recherches répétées
  const promotionsParProduit = new Map();

  for (const promotion of promotions) {
    const id = promotion.produit.toString();

    // La première promotion est la moins chère grâce au tri
    if (!promotionsParProduit.has(id)) {
      promotionsParProduit.set(id, promotion);
    }
  }

  return liste.map((produit) => {
    const produitObjet = produit.toObject
      ? produit.toObject()
      : { ...produit };

    const promotion = promotionsParProduit.get(
      produitObjet._id.toString()
    );

    if (
      promotion &&
      Number(promotion.prixPromotion) > 0 &&
      Number(promotion.prixPromotion) < Number(produitObjet.prix)
    ) {
      produitObjet.promotion = {
        titre: promotion.titre,
        prixAvant: Number(produitObjet.prix),
        prixPromotion: Number(promotion.prixPromotion),
        reduction: Number(promotion.reduction || 0),
        dateFin: promotion.dateFin,
      };

      produitObjet.prixActuel = Number(promotion.prixPromotion);
    } else {
      produitObjet.promotion = null;
      produitObjet.prixActuel = Number(produitObjet.prix);
    }

    return produitObjet;
  });
};

/*
====================================================
UTILITAIRE : VALIDATION DES INFORMATIONS DE VENTE
====================================================
*/

const validerVente = ({
  typeVente,
  unite,
  quantiteParLot,
}) => {
  // Vérifier le type de vente
  if (!["poids", "unite", "lot"].includes(typeVente)) {
    return "Type de vente invalide.";
  }

  // Vérifier l'unité
  if (!unite || typeof unite !== "string") {
    return "L'unité de vente est obligatoire.";
  }

  // Pour une vente par lot
  if (typeVente === "lot") {
    if (
      quantiteParLot === undefined ||
      quantiteParLot === null ||
      quantiteParLot === "" ||
      Number(quantiteParLot) < 1
    ) {
      return "La quantité contenue dans le lot est obligatoire.";
    }
  }

  return null;
};


/*
====================================================
CRÉATION DE PRODUIT
====================================================
*/

const createProduct = async (req, res) => {
  try {

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "Utilisateur introuvable.",
      });
    }

    // Un acheteur devient automatiquement vendeur
    // lorsqu'il publie son premier produit.
    if (user.role === "acheteur") {
      user.role = "vendeur";
      await user.save();
    }

    const {
      nom,
      description,
      categorie,
      typeVente,
      prix,
      unite,
      quantiteParLot,
      quantite,
      localisation,
    } = req.body;


    /*
    =========================
    VALIDATION
    =========================
    */

    if (
      !nom ||
      !description ||
      !categorie ||
      !prix ||
      quantite === undefined ||
      quantite === "" ||
      !localisation
    ) {
      return res.status(400).json({
        message: "Veuillez remplir tous les champs obligatoires.",
      });
    }

    const erreurVente = validerVente({
      typeVente,
      unite,
      quantiteParLot,
    });

    if (erreurVente) {
      return res.status(400).json({
        message: erreurVente,
      });
    }


    /*
    =========================
    IMAGES CLOUDINARY
    =========================
    */

    let imageUrls = [];

    if (req.files && req.files.length > 0) {

      for (const file of req.files) {

        const result = await new Promise((resolve, reject) => {

          const stream = cloudinary.uploader.upload_stream(
            {
              folder: "agriconnect/products",
            },
            (error, result) => {

              if (error) {
                reject(error);
              } else {
                resolve(result);
              }

            }
          );

          streamifier
            .createReadStream(file.buffer)
            .pipe(stream);

        });

        imageUrls.push(result.secure_url);
      }
    }


    /*
    =========================
    CRÉATION DU PRODUIT
    =========================
    */

    if (!["poids", "unite", "lot"].includes(typeVente)) {
  return res.status(400).json({
    message: "Type de vente invalide.",
  });
}

if (!unite) {
  return res.status(400).json({
    message: "L'unité de vente est obligatoire.",
  });
}

if (Number(prix) < 0) {
  return res.status(400).json({
    message: "Le prix ne peut pas être négatif.",
  });
}

if (Number(quantite) < 0) {
  return res.status(400).json({
    message: "La quantité ne peut pas être négative.",
  });
}

if (
  typeVente === "lot" &&
  (!quantiteParLot || Number(quantiteParLot) < 1)
) {
  return res.status(400).json({
    message: "Le nombre d'éléments par lot est obligatoire.",
  });
}

    const produit = await Product.create({

      nom: nom.trim(),

      description: description.trim(),

      categorie: categorie.trim(),

      typeVente,

      prix: Number(prix),

      unite: unite.trim(),

      quantiteParLot:
        typeVente === "lot"
          ? Number(quantiteParLot)
          : null,

      quantite: Number(quantite),

      localisation: localisation.trim(),

      images: imageUrls,

      image:
        imageUrls.length > 0
          ? imageUrls[0]
          : "",

      vendeur: req.user.id,
    });

    // Enregistrer la publication dans l'historique
try {
  await Activity.create({
    type: "produit_cree",
    message: `${user.nom} a publié un nouveau produit : ${produit.nom}.`,
    user: user._id,
  });
} catch (activityError) {
  console.error(
    "Erreur enregistrement activité produit :",
    activityError
  );
}
  res.status(201).json({
    message: "Produit publié avec succès",
    produit,
  });
  } catch (error) {
    console.error(
      "Erreur création produit :",
      error
    );
    res.status(500).json({
      message: error.message,
    });
  }
};

/*===============
Récupération des produits
===============*/
const getProducts = async (req, res) => {
  try {
    const {
      search,
      localisation,
      categorie,
      page = 1,
      limit = 50,
    } = req.query;

    const normaliserTexte = (texte = "") => {
      return texte
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/\s+/g, " ");
    };

    const echapperRegex = (texte = "") => {
      return texte.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    };

    const numeroPage = Math.max(1, Number(page) || 1);
    const limite = Math.min(100, Math.max(1, Number(limit) || 50));

    const conditions = [];

    // RECHERCHE PAR NOM OU DESCRIPTION
    if (search && search.trim()) {
      const rechercheNormalisee = echapperRegex(
        normaliserTexte(search)
      );

      conditions.push({
        $or: [
          {
            nomNormalise: {
              $regex: rechercheNormalisee,
            },
          },
          {
            descriptionNormalisee: {
              $regex: rechercheNormalisee,
            },
          },
        ],
      });
    }

    // FILTRE PAR LOCALISATION
    if (localisation && localisation.trim()) {
      conditions.push({
        localisationNormalisee: {
          $regex: echapperRegex(
            normaliserTexte(localisation)
          ),
        },
      });
    }

    // FILTRE PAR CATÉGORIE
    if (categorie && categorie.trim()) {
      conditions.push({
        categorieNormalisee: normaliserTexte(categorie),
      });
    }

    const filtre = conditions.length > 0
      ? { $and: conditions }
      : {};

    // COMPTER ET RÉCUPÉRER EN PARALLÈLE
    const [total, produits] = await Promise.all([
      Product.countDocuments(filtre),

      Product.find(filtre)
        .populate("vendeur", "nom email telephone")
        .sort({ createdAt: -1 })
        .skip((numeroPage - 1) * limite)
        .limit(limite)
        .lean(),
    ]);

    // ÉVITER LES AGRÉGATIONS INUTILES
    let avisGroupes = [];

    if (produits.length > 0) {
      const idsProduits = produits.map(
        (produit) => produit._id
      );

      avisGroupes = await Review.aggregate([
        {
          $match: {
            produit: { $in: idsProduits },
          },
        },
        {
          $group: {
            _id: "$produit",
            totalReviews: { $sum: 1 },
            averageRating: { $avg: "$note" },
          },
        },
      ]);
    }

    // PRÉPARER LES STATISTIQUES DES AVIS
    const statistiquesAvis = new Map(
      avisGroupes.map((avis) => [
        avis._id.toString(),
        {
          totalReviews: avis.totalReviews,
          averageRating: Number(
            (avis.averageRating || 0).toFixed(1)
          ),
        },
      ])
    );

    const produitsAvecAvis = produits.map((produit) => {
      const avis = statistiquesAvis.get(
        produit._id.toString()
      );

      return {
        ...produit,
        averageRating: avis?.averageRating || 0,
        totalReviews: avis?.totalReviews || 0,
      };
    });

    // AJOUTER LES PROMOTIONS
    const produitsAvecPromotions =
      await ajouterPromotionAuProduit(produitsAvecAvis);

    return res.status(200).json({
      total,
      page: numeroPage,
      totalPages: Math.ceil(total / limite),
      produits: produitsAvecPromotions,
    });

  } catch (error) {
    console.error("Erreur récupération produits :", error);

    return res.status(500).json({
      message: "Erreur lors de la récupération des produits.",
    });
  }
};

/*
====================================================
OBTENIR UN PRODUIT PAR ID
====================================================
*/

const getProductById = async (req, res) => {

  try {

    const produit =
      await Product.findById(
        req.params.id
      ).populate(
        "vendeur",
        "nom email telephone telephoneComplet pays indicatif"
      );


    if (!produit) {

      return res.status(404).json({

        message:
          "Produit introuvable",

      });

    }


    const [produitAvecPromotion] =
  await ajouterPromotionAuProduit([produit]);

  res.status(200).json(produitAvecPromotion);

  } catch (error) {

    res.status(500).json({

      message: error.message,

    });

  }
};


/*
====================================================
MODIFICATION D'UN PRODUIT
====================================================
*/

const updateProduct = async (req, res) => {

  try {
    const produit =
      await Product.findById(
        req.params.id
      );

    if (!produit) {

      return res.status(404).json({

        message:
          "Produit introuvable",

      });

    }

    /*
    =========================
    VÉRIFICATION VENDEUR
    =========================
    */
    if (
      produit.vendeur.toString() !==
      req.user.id
    ) {
      return res.status(403).json({
        message:
          "Vous n'êtes pas autorisé à modifier ce produit.",
      });
    }

    /*
    =========================
    IMAGES
    =========================
    */
    let imageUrls =
      produit.images || [];

    if (
      req.files &&
      req.files.length > 0
    ) {
      imageUrls = [];

      for (const file of req.files) {
        const result =
          await new Promise(
            (resolve, reject) => {
              const stream =
                cloudinary.uploader.upload_stream(
                  {
                    folder:
                      "agriconnect/products",
                  },
                  (error, result) => {
                    if (error) {
                      reject(error);
                    } else {
                      resolve(result);
                    }
                  }
                );

              streamifier
                .createReadStream(
                  file.buffer
                )
                .pipe(stream);
            }
          );

        imageUrls.push(
          result.secure_url
        );
      }
    }

    /*
    =========================
    DONNÉES
    =========================
    */
    const {
      nom,
      description,
      categorie,
      typeVente,
      prix,
      unite,
      quantiteParLot,
      quantite,
      localisation,
    } = req.body;

    /*
    =========================
    VALIDATION VENTE
    =========================
    */
    const erreurVente =
      validerVente({
        typeVente:
          typeVente ||
          produit.typeVente,
        unite:
          unite ||
          produit.unite,

        quantiteParLot:
          quantiteParLot,
      });

    if (erreurVente) {
      return res.status(400).json({
        message: erreurVente,
      });
    }

    /*
    =========================
    MISE À JOUR
    =========================
    */
    produit.nom =
      nom?.trim() ||
      produit.nom;
    produit.description =
      description?.trim() ||
      produit.description;
    produit.categorie =
      categorie?.trim() ||
      produit.categorie;
    produit.typeVente =
      typeVente ||
      produit.typeVente;
    produit.prix =
      prix !== undefined
        ? Number(prix)
        : produit.prix;
    produit.unite =
      unite?.trim() ||
      produit.unite;
    produit.quantiteParLot =
      produit.typeVente === "lot"
        ? Number(
            quantiteParLot
          )
        : null;
    produit.quantite =
      quantite !== undefined
        ? Number(quantite)
        : produit.quantite;
    produit.localisation =
      localisation?.trim() ||
      produit.localisation;
    produit.images =
      imageUrls;
    produit.image =
      imageUrls.length > 0
        ? imageUrls[0]
        : "";

    await produit.save();

    // Enregistrer la modification dans l'historique
try {
  await Activity.create({
    type: "produit_modifie",
    message: `${req.user.nom || "Un vendeur"} a modifié le produit : ${produit.nom}.`,
    user: req.user._id || req.user.id,
  });
} catch (activityError) {
  console.error(
    "Erreur enregistrement activité modification :",
    activityError
  );
}

    res.status(200).json({
      message:
        "Produit modifié avec succès",
      produit,
    });
  } catch (error) {
    console.error(
      "Erreur modification produit :",
      error
    );
    res.status(500).json({
      message: error.message,
    });
  }
};


/*
====================================================
SUPPRESSION
====================================================
*/
const deleteProduct = async (req, res) => {
  try {
    const produit = await Product.findById(
      req.params.id
    );

    if (!produit) {
      return res.status(404).json({
        message: "Produit introuvable",
      });
    }

    if (
      produit.vendeur.toString() !==
      req.user.id
    ) {
      return res.status(403).json({
        message:
          "Vous n'êtes pas autorisé à supprimer ce produit.",
      });
    }

    // Conserver le nom avant la suppression
    const nomProduit = produit.nom;

    await produit.deleteOne();

    // Enregistrer l'activité
    try {
      await Activity.create({
        type: "produit_supprime",
        message: `Un vendeur a supprimé le produit : ${nomProduit}.`,
        user: req.user._id || req.user.id,
      });
    } catch (activityError) {
      console.error(
        "Erreur enregistrement activité suppression :",
        activityError
      );
    }

    res.status(200).json({
      message: "Produit supprimé avec succès",
    });

  } catch (error) {
    console.error("Erreur suppression produit :", error);

    res.status(500).json({
      message: error.message,
    });
  }
};

/*
====================================================
MES PRODUITS
====================================================
*/

const getMyProducts = async (req, res) => {

  try {

    const produits =
      await Product.find({

        vendeur: req.user.id,

      }).sort({

        createdAt: -1,

      });


    res.status(200).json(
      produits
    );

  } catch (error) {

    res.status(500).json({

      message: error.message,

    });

  }
};


/*
====================================================
PRODUITS POUR LA CARTE AVEC PROMOTIONS
====================================================
*/

const getProductsForMap = async (req, res) => {
  try {
    const products = await Product.find()
      .populate(
        "vendeur",
        "latitude longitude nom"
      )
      .sort({
        createdAt: -1,
      });

    // Ajouter les promotions actives aux produits
    const produitsAvecPromotions =
      await ajouterPromotionAuProduit(products);

    const result = produitsAvecPromotions
      .filter(
        (p) =>
          p.vendeur &&
          p.vendeur.latitude != null &&
          p.vendeur.longitude != null
      )
      .map((p) => {
        const images = Array.isArray(p.images)
          ? p.images.filter(
              (img) =>
                typeof img === "string" &&
                img.trim() !== ""
            )
          : [];

        return {
          _id: p._id,

          // Informations du produit
          nom: p.nom,
          prix: p.prix,
          prixActuel: p.prixActuel,

          // Informations de promotion
          promotion: p.promotion,

          // Type de vente
          typeVente: p.typeVente,
          unite: p.unite,
          quantite: p.quantite,
          quantiteParLot: p.quantiteParLot,

          // Images
          images,

          image:
            images.length > 0
              ? images[0]
              : p.image || null,

          // Localisation du vendeur
          latitude: p.vendeur.latitude,
          longitude: p.vendeur.longitude,
        };
      });

    res.status(200).json(result);

  } catch (error) {
    console.error(
      "Erreur produits carte :",
      error
    );

    res.status(500).json({
      message: error.message,
    });
  }
};

/*
====================================================
OBTENIR LES CATÉGORIES DISPONIBLES
====================================================
*/

const getCategories = async (req, res) => {
  try {
    const categories = await Product.distinct("categorie", {
      categorie: { $exists: true, $ne: "" },
    });

    const categoriesTriees = categories
      .filter((categorie) => typeof categorie === "string")
      .map((categorie) => categorie.trim())
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, "fr"));

    res.status(200).json({
      categories: categoriesTriees,
    });

  } catch (error) {
    console.error("Erreur récupération catégories :", error);

    res.status(500).json({
      message: error.message,
    });
  }
};


module.exports = {

  createProduct,

  getProducts,

  getProductById,

  updateProduct,

  deleteProduct,

  getMyProducts,

  getProductsForMap,
  getCategories,

};