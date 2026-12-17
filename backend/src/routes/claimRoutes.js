
const express = require("express");
const protect = require("../middleware/authMiddleware");

const {
  createClaim,
  getMyClaims,
  getSellerClaims,
  addClaimMessage,
  getAdminClaims,
  adminUpdateClaim,
} = require("../controllers/claimController");

const router = express.Router();

// Acheteur : ouvrir une réclamation
router.post("/", protect, createClaim);

// Acheteur : consulter ses réclamations
router.get("/my-claims", protect, getMyClaims);

// Vendeur : consulter les réclamations reçues
router.get("/seller-claims", protect, getSellerClaims);

// Administration : consulter toutes les réclamations
router.get("/admin-claims", protect, getAdminClaims);

// Acheteur, vendeur ou admin : envoyer un message
router.post("/:id/messages", protect, addClaimMessage);

// Administration : examiner et prendre une décision
router.put("/:id/decision", protect, adminUpdateClaim);

module.exports = router;
