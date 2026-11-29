
const express = require("express");

const protect = require("../middleware/authMiddleware.js");

const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getMyProducts,
  getProductsForMap,
  getCategories,
} = require("../controllers/productController.js");

const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

// CRÉER UN PRODUIT
router.post(
  "/",
  protect,
  upload.array("images", 5),
  createProduct
);

// RÉCUPÉRER TOUS LES PRODUITS
router.get("/", getProducts);

// RÉCUPÉRER LES CATÉGORIES
router.get("/categories", getCategories);

// MES PRODUITS
router.get("/mes-produits", protect, getMyProducts);

// PRODUITS POUR LA CARTE
router.get("/map", getProductsForMap);

// RÉCUPÉRER UN PRODUIT PAR ID
router.get("/:id", getProductById);

// MODIFIER UN PRODUIT
router.put(
  "/:id",
  protect,
  upload.array("images", 5),
  updateProduct
);

// SUPPRIMER UN PRODUIT
router.delete("/:id", protect, deleteProduct);

module.exports = router;
