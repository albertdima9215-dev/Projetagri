import { useEffect, useState } from "react";
import api from "../services/api";
import "../css/orders.css";
import { Link } from "react-router-dom";
import {
  formatUnite,
  getOrderLabel,
  getSelectedQuantityLabel,
  getPrixLabel,
} from "../utils/productFormatters";

// Icons
import {
  FaArrowDown,
  FaCar,
  FaRegCalendarAlt,
  FaCheckSquare,
} from "react-icons/fa";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [reviewData, setReviewData] = useState({
    note: 5,
    commentaire: "",
  });
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [claimMotif, setClaimMotif] = useState(
  "Produit non conforme à la description"
);
  const [claimDescription, setClaimDescription] = useState("");
  const [claimOrder, setClaimOrder] = useState(null);
  const [claimOrders, setClaimOrders] = useState([]);

  useEffect(() => {
    fetchOrders();
    fetchMyClaims();

    // Vérifier si un paiement vient d'être effectué
    const paymentUpdated = localStorage.getItem("paymentUpdated");

    if (paymentUpdated) {
      try {
        const data = JSON.parse(paymentUpdated);

        const isRecent =
          Date.now() - data.timestamp < 5 * 60 * 1000;

        if (isRecent) {
          console.log(
            "Paiement récemment confirmé pour :",
            data.orderId
          );

          fetchOrders();

          localStorage.removeItem("paymentUpdated");
        } else {
          localStorage.removeItem("paymentUpdated");
        }
      } catch (error) {
        console.log("Erreur lecture paymentUpdated :", error);

        localStorage.removeItem("paymentUpdated");
      }
    }

    // Actualisation automatique toutes les 10 secondes
    const interval = setInterval(() => {
      fetchOrders();
    }, 10000);

    // Actualiser lorsque l'utilisateur revient sur la page
    const handleFocus = () => {
      console.log(
        "Retour sur la page : actualisation des commandes"
      );

      fetchOrders();
    };

    window.addEventListener("focus", handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  // ==================================================
  // RÉCUPÉRER LES COMMANDES
  // ==================================================

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await api.get("/orders/my-orders", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("COMMANDES =", res.data);

      setOrders(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchMyClaims = async () => {
  try {
    const token = localStorage.getItem("token");

    const res = await api.get("/claims/my-claims", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    setClaimOrders(res.data);
  } catch (error) {
    console.log("Erreur récupération réclamations :", error);
  }
};

  // AVIS
  // ==================================================

  const openReviewModal = (order) => {
    setSelectedOrder(order);

    setReviewData({
      note: 5,
      commentaire: "",
    });

    setShowReviewModal(true);
  };

  const submitReview = async () => {
    try {
      const token = localStorage.getItem("token");

      await api.post(
        "/reviews",
        {
          produit: selectedOrder.produit._id,
          vendeurId: selectedOrder.vendeur._id,
          commande: selectedOrder._id,
          note: reviewData.note,
          commentaire: reviewData.commentaire,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Merci pour votre avis.");

      setShowReviewModal(false);

      fetchOrders();
    } catch (error) {
      alert(error.response?.data?.message || "Erreur");
    }
  };

  // ==================================================
  // FACTURE
  // ==================================================

  const downloadInvoice = async (orderId) => {
    try {
      const token = localStorage.getItem("token");

      const response = await api.get(
        `/orders/${orderId}/invoice`,
        {
          responseType: "blob",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const url = window.URL.createObjectURL(
        new Blob([response.data])
      );

      const link = document.createElement("a");

      link.href = url;

      link.setAttribute(
        "download",
        `facture-${orderId}.pdf`
      );

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      alert(
        "Erreur lors du téléchargement de la facture"
      );

      console.log(error);
    }
  };

  // ==================================================
  // ANNULER UNE COMMANDE
  // ==================================================

  const cancelOrder = async (id) => {
    try {
      const token = localStorage.getItem("token");

      await api.put(
        `/orders/${id}/cancel`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      fetchOrders();
    } catch (error) {
      alert(error.response?.data?.message || "Erreur");
    }
  };

  // ==================================================
  // ARCHIVER
  // ==================================================

  const archiveOrder = async (id) => {
    try {
      const token = localStorage.getItem("token");

      await api.put(
        `/orders/${id}/archive`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Retirer immédiatement la commande de la liste
      setOrders((prev) =>
        prev.filter((o) => o._id !== id)
      );

      alert("Commande archivée");
    } catch (error) {
      alert(error.response?.data?.message || "Erreur");
    }
  };

  // OUVRIR LE FORMULAIRE DE RÉCLAMATION
const openClaimModal = (order) => {
  setClaimOrder(order);
  setClaimMotif("Produit non conforme à la description");
  setClaimDescription("");
  setShowClaimModal(true);
};

// ENVOYER UNE RÉCLAMATION
const submitClaim = async () => {
  try {
    if (!claimDescription.trim()) {
      alert("Veuillez expliquer votre réclamation.");
      return;
    }

    const token = localStorage.getItem("token");

    await api.post(
      "/claims",
      {
        commandeId: claimOrder._id,
        motif: claimMotif,
        description: claimDescription,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    alert("Votre réclamation a été envoyée avec succès.");

    setShowClaimModal(false);
    setClaimDescription("");
    setClaimOrder(null);

    fetchMyClaims();

  } catch (error) {
    alert(
      error.response?.data?.message ||
      "Erreur lors de l'envoi de la réclamation."
    );
  }
};

  // ==================================================
  // AFFICHAGE
  // ==================================================

  return (
    <div className="orders-container">

      <h1>Mes commandes</h1>

      <Link
        to="/archives"
        className="archive-link"
      >
        Voir les archives
      </Link>

      
        <Link to="/claims" className="claims-navigation-btn">
          Mes réclamations ({claimOrders.length})
        </Link>
      

      {orders.length === 0 ? (
        <p>Aucune commande.</p>
      ) : (
        orders
          .filter(
            (order) =>
              order.produit && order.vendeur
          )
          .map((order) => (
            <div
              className="order-card"
              key={order._id}
            >

              {/* =========================
                  IMAGE
              ========================= */}

              <img
                src={
                  order.produit.images?.[0] ||
                  order.produit.image
                }
                alt={order.produit.nom}
              />

              <div className="order-card-infos">

                {/* PRODUIT */}

                <h3>
                  {order.produit?.nom}
                </h3>

                {/* TYPE DE VENTE */}

                {order.typeVente && (
  <p>
    <strong>Type de vente :</strong>{" "}
    {order.typeVente === "poids"
      ? "Au poids"
      : order.typeVente === "unite"
      ? order.unite === "piece"
        ? "À l'unité"
        : `Par ${formatUnite(order.unite)}`
      : "Par lot"}
  </p>
)}

                {/* QUANTITÉ */}

                <p>
  <strong>Quantité commandée :</strong>{" "}
  {getSelectedQuantityLabel(
    order ,
    order.quantite
  )}
</p>

                {/* UNITÉ */}

                {order.unite && (
  <p>
    <strong>Unité :</strong>{" "}
    {formatUnite(order.unite)}
  </p>
)}

                {/* COMPOSITION DU LOT */}

                {order.typeVente === "lot" &&
  order.quantiteParLot && (
    <p>
      <strong>Composition :</strong>{" "}
      {order.quantiteParLot}{" "}
      {order.unite === "piece"
        ? Number(order.quantiteParLot) > 1
          ? "pièces"
          : "pièce"
        : formatUnite(order.unite)}{" "}
      / lot
    </p>
)}

                {/* PRIX UNITAIRE */}

                {order.prixUnitaire !== undefined && (
  <p>
    <strong>Prix unitaire :</strong>{" "}
    {Number(order.prixUnitaire).toLocaleString(
      "fr-FR"
    )}{" "}
    FCFA
    {order.typeVente === "lot"
      ? " / lot"
      : order.unite
      ? ` / ${formatUnite(order.unite)}`
      : ""}
  </p>
)}

                {/* MONTANT TOTAL */}

                <p className="order-total">
                  <strong>
                    Montant total :
                  </strong>{" "}
                  {Number(
                    order.montant
                  ).toLocaleString("fr-FR")}{" "}
                  FCFA
                </p>

                {/* DATE */}

                <p>
                  <strong>
                    Commandée le :
                  </strong>{" "}
                  {new Date(
                    order.createdAt
                  ).toLocaleDateString("fr-FR")}
                </p>

                {/* STATUT */}

                <p
                  className={`status ${order.statut}`}
                >
                  {order.statut}
                </p>

                {/* PAIEMENT */}

                <p
                  className={`payment-status ${
                    order.statutPaiement === "Payé"
                      ? "payment-paid"
                      : "payment-pending"
                  }`}
                >
                  💳 Paiement :{" "}
                  <strong>
                    {order.statutPaiement === "Payé"
                      ? "Payé"
                      : "En attente"}
                  </strong>
                </p>

                {/* VENDEUR */}

                <p>
                  Vendeur :{" "}
                  {order.vendeur?.nom ||
                    "Vendeur indisponible"}
                </p>

                {/* NUMÉRO DE SUIVI */}

                {order.numeroSuivi && (
                  <p>
                    <FaCar /> Suivi :{" "}
                    
                      {order.numeroSuivi}
                    
                  </p>
                )}

                {/* DATE EXPÉDITION */}

                {order.dateExpedition && (
                  <p>
                    <FaRegCalendarAlt /> Expédiée le :{" "}
                    {new Date(
                      order.dateExpedition
                    ).toLocaleDateString("fr-FR")}
                  </p>
                )}

                {/* DATE LIVRAISON */}

                {order.dateLivraison && (
                  <p>
                    <FaCheckSquare /> Livrée le :{" "}
                    {new Date(
                      order.dateLivraison
                    ).toLocaleDateString("fr-FR")}
                  </p>
                )}

                {/* =========================
                    PROGRESSION
                ========================= */}

                <div className="order-progress">

                  <div
                    className={`step ${
                      [
                        "En attente",
                        "Confirmée",
                        "Expédiée",
                        "Livrée",
                      ].includes(order.statut)
                        ? "active"
                        : ""
                    }`}
                  >
                    <span>1</span>
                    <p>Commande</p>
                  </div>

                  <div
                    className={`step ${
                      [
                        "Confirmée",
                        "Expédiée",
                        "Livrée",
                      ].includes(order.statut)
                        ? "active"
                        : ""
                    }`}
                  >
                    <span>2</span>
                    <p>Confirmée</p>
                  </div>

                  <div
                    className={`step ${
                      [
                        "Expédiée",
                        "Livrée",
                      ].includes(order.statut)
                        ? "active"
                        : ""
                    }`}
                  >
                    <span>3</span>
                    <p>Expédiée</p>
                  </div>

                  <div
                    className={`step ${
                      order.statut ===
                      "Livrée"
                        ? "active"
                        : ""
                    }`}
                  >
                    <span>4</span>
                    <p>Livrée</p>
                  </div>

                </div>

              </div>

              {/* =========================
                  BOUTONS
              ========================= */}

              <div className="order-btns">

                {/* PRODUIT */}

                <Link
                  to={`/products/${order.produit._id}`}
                >
                  Voir le produit
                </Link>

                {/* PAIEMENT */}

                {order.methodePaiement ===
                  "PayDunya" &&
                  order.statutPaiement !== "Payé" &&
                  order.statut !== "Annulée" && (
                    <Link
                      to="/payment"
                      state={{ order }}
                      className="pay-order-btn"
                    >
                      Payer maintenant
                    </Link>
                  )}

                {/* WHATSAPP */}

                <a
  href={`https://wa.me/${String(
    order.vendeur?.telephoneComplet || ""
  ).replace(/\D/g, "")}`}
  target="_blank"
  rel="noreferrer"
>
  Contacter le vendeur
</a>

                {/* FACTURE */}

                <button
                  className="downloadBtn"
                  onClick={() =>
                    downloadInvoice(order._id)
                  }
                >
                  <FaArrowDown /> Facture
                </button>

                {/* AVIS */}

                {order.statut === "Livrée" &&
                  !order.avisLaisse && (
                    <button
                      className="review-btn"
                      onClick={() =>
                        openReviewModal(order)
                      }
                    >
                      ⭐ Laisser un avis
                    </button>
                  )}

                {/* ARCHIVER */}

                {[
                  "Livrée",
                  "Annulée",
                ].includes(order.statut) && (
                  <button
                    className="archive-btn"
                    onClick={() =>
                      archiveOrder(order._id)
                    }
                  >
                    Archiver
                  </button>
                )}

                {/* RÉCLAMATION */}

{order.statut === "Livrée" &&
  order.dateLivraison &&
  Date.now() - new Date(order.dateLivraison).getTime() <=
    7 * 24 * 60 * 60 * 1000 &&
  Date.now() >= new Date(order.dateLivraison).getTime() &&
  !claimOrders.some(
    (claim) =>
      claim.commande?._id === order._id &&
      !["Résolue", "Rejetée"].includes(claim.statut)
  ) && (
    <button
      className="claim-btn"
      onClick={() => openClaimModal(order)}
    >
      ⚠️ Faire une réclamation
    </button>
  )}

                {/* ANNULER */}

                {order.statut ===
                  "En attente" && (
                  <button
                    className="cancel-order-btn"
                    onClick={() =>
                      cancelOrder(order._id)
                    }
                  >
                    Annuler la commande
                  </button>
                )}

              </div>
            </div>
          ))
      )}

      {/* =========================
          MODAL AVIS
      ========================= */}

      {showReviewModal && (
        <div className="modal-overlay">

          <div className="review-modal">

            <h2>Laisser un avis</h2>

            <label>Note</label>

            <div className="rating-stars">

              {[1, 2, 3, 4, 5].map(
                (star) => (
                  <span
                    key={star}
                    className={
                      star <= reviewData.note
                        ? "star active"
                        : "star"
                    }
                    onClick={() =>
                      setReviewData({
                        ...reviewData,
                        note: star,
                      })
                    }
                  >
                    ★
                  </span>
                )
              )}

            </div>

            <textarea
              placeholder="Votre commentaire..."
              value={
                reviewData.commentaire
              }
              onChange={(e) =>
                setReviewData({
                  ...reviewData,
                  commentaire:
                    e.target.value,
                })
              }
            />

            <div className="modal-buttons">

              <button
                onClick={() =>
                  setShowReviewModal(false)
                }
              >
                Annuler
              </button>

              <button
                onClick={submitReview}
              >
                Envoyer
              </button>

            </div>

          </div>

        </div>
      )}

      {/* =========================
    MODAL RÉCLAMATION
========================= */}

{showClaimModal && (
  <div className="modal-overlay">
    <div className="review-modal claim-modal">

      <h2>Faire une réclamation</h2>

      <p>
        Produit : <strong>{claimOrder?.produit?.nom}</strong>
      </p>

      <label>Motif de la réclamation</label>

      <select
        value={claimMotif}
        onChange={(e) => setClaimMotif(e.target.value)}
      >
        <option value="Produit non conforme à la description">
          Produit non conforme à la description
        </option>

        <option value="Qualité inférieure aux normes annoncées">
          Qualité inférieure aux normes annoncées
        </option>

        <option value="Quantité livrée incorrecte">
          Quantité livrée incorrecte
        </option>

        <option value="Produit endommagé ou détérioré">
          Produit endommagé ou détérioré
        </option>

        <option value="Produit différent de celui commandé">
          Produit différent de celui commandé
        </option>

        <option value="Problème de livraison">
          Problème de livraison
        </option>

        <option value="Autre motif">
          Autre motif
        </option>
      </select>

      <label>Expliquez votre problème</label>

      <textarea
        placeholder="Décrivez précisément le problème rencontré..."
        value={claimDescription}
        maxLength={3000}
        onChange={(e) =>
          setClaimDescription(e.target.value)
        }
      />

      <p>
        {claimDescription.length}/3000 caractères
      </p>

      <div className="modal-buttons">

        <button
          onClick={() => setShowClaimModal(false)}
        >
          Annuler
        </button>

        <button
          onClick={submitClaim}
          disabled={claimDescription.trim().length < 10}
        >
          Envoyer la réclamation
        </button>

      </div>

    </div>
  </div>
)}
      
    </div>
  );
}

export default MyOrders;