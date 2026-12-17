
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "../css/claims.css";

function Claims() {
  const [claims, setClaims] = useState([]);
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  const fetchClaims = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await api.get("/claims/my-claims", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setClaims(res.data);

      // Actualiser la réclamation sélectionnée
      if (selectedClaim) {
        const updated = res.data.find(
          (claim) => claim._id === selectedClaim._id
        );

        setSelectedClaim(updated || null);
      }
    } catch (err) {
      console.error("Erreur chargement réclamations :", err);
      setError(
        err.response?.data?.message ||
        "Impossible de charger vos réclamations."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, []);

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!message.trim() || !selectedClaim) return;

    try {
      setSending(true);

      await api.post(
        `/claims/${selectedClaim._id}/messages`,
        { message: message.trim() },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage("");
      await fetchClaims();

    } catch (err) {
      console.error("Erreur envoi message :", err);

      alert(
        err.response?.data?.message ||
        "Impossible d'envoyer le message."
      );
    } finally {
      setSending(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date inconnue";

    return new Date(date).toLocaleString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusClass = (statut) => {
    switch (statut) {
      case "En attente":
        return "pending";
      case "En cours":
        return "progress";
      case "Réponse du vendeur":
        return "seller-response";
      case "En examen par l'administration":
        return "admin-review";
      case "Résolue":
        return "resolved";
      case "Rejetée":
        return "rejected";
      default:
        return "";
    }
  };

  const getProductName = (claim) => {
    return (
      claim.commande?.produit?.nom ||
      claim.commande?.produit?.titre ||
      "Produit concerné"
    );
  };

  return (
    <div className="claims-container">
      <div className="claims-header">
        <div>
          <h1>Mes réclamations</h1>
          <p>
            Consultez vos dossiers et échangez avec les vendeurs.
          </p>
        </div>

        <Link to="/my-orders" className="claims-back">
          Mes commandes
        </Link>
      </div>

      {loading ? (
        <p className="claims-loading">
          Chargement des réclamations...
        </p>
      ) : error ? (
        <div className="claims-error">{error}</div>
      ) : claims.length === 0 ? (
        <div className="claims-empty">
          <h3>Aucune réclamation</h3>
          <p>
            Vous n'avez pas encore ouvert de réclamation.
          </p>
          <Link to="/my-orders">
            Consulter mes commandes
          </Link>
        </div>
      ) : (
        <div className="claims-layout">

          <div className="claims-list">
            <h2>Mes dossiers ({claims.length})</h2>

            {claims.map((claim) => (
              <button
                type="button"
                key={claim._id}
                className={`claim-card ${
                  selectedClaim?._id === claim._id
                    ? "active"
                    : ""
                }`}
                onClick={() => setSelectedClaim(claim)}
              >
                <strong>{getProductName(claim)}</strong>

                <span className="claim-motif">
                  {claim.motif}
                </span>

                <span
                  className={`claim-status ${getStatusClass(
                    claim.statut
                  )}`}
                >
                  {claim.statut}
                </span>

                <small>
                  Ouverte le {formatDate(claim.createdAt)}
                </small>
              </button>
            ))}
          </div>

          <div className="claim-details">
            {!selectedClaim ? (
              <div className="claim-select-message">
                <h3>Choisissez une réclamation</h3>
                <p>
                  Sélectionnez un dossier pour consulter son contenu.
                </p>
              </div>
            ) : (
              <>
                <div className="claim-details-header">
                  <div>
                    <h2>{getProductName(selectedClaim)}</h2>
                    <p>{selectedClaim.motif}</p>
                  </div>

                  <span
                    className={`claim-status ${getStatusClass(
                      selectedClaim.statut
                    )}`}
                  >
                    {selectedClaim.statut}
                  </span>
                </div>

                <div className="claim-info">
                  <p>
                    <strong>Vendeur :</strong>{" "}
                    {selectedClaim.vendeur?.nom || "Non renseigné"}
                  </p>

                  <p>
                    <strong>Date d'ouverture :</strong>{" "}
                    {formatDate(selectedClaim.createdAt)}
                  </p>

                  {selectedClaim.dateResolution && (
                    <p>
                      <strong>Date de clôture :</strong>{" "}
                      {formatDate(selectedClaim.dateResolution)}
                    </p>
                  )}
                </div>

                <div className="claim-conversation">
                  <h3>Conversation</h3>

                  {selectedClaim.messages?.length > 0 ? (
                    selectedClaim.messages.map((item, index) => (
                      <div
                        key={item._id || index}
                        className={`claim-message ${item.role}`}
                      >
                        <div className="claim-message-heading">
                          <strong>
                            {item.role === "acheteur"
                              ? "Vous"
                              : item.role === "vendeur"
                              ? "Vendeur"
                              : "Administration"}
                          </strong>

                          <small>{formatDate(item.date)}</small>
                        </div>

                        <p>{item.message}</p>
                      </div>
                    ))
                  ) : (
                    <p>Aucun message pour le moment.</p>
                  )}
                </div>

                {selectedClaim.decisionAdmin && (
                  <div className="claim-admin-decision">
                    <h3>Décision de l'administration</h3>
                    <p>{selectedClaim.decisionAdmin}</p>
                  </div>
                )}

                {["Résolue", "Rejetée"].includes(
                  selectedClaim.statut
                ) ? (
                  <div className="claim-closed">
                    Cette réclamation est terminée.
                  </div>
                ) : (
                  <form
                    className="claim-message-form"
                    onSubmit={sendMessage}
                  >
                    <label htmlFor="claim-message">
                      Votre message
                    </label>

                    <textarea
                      id="claim-message"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Écrivez votre réponse..."
                      maxLength={3000}
                      required
                    />

                    <div className="claim-form-footer">
                      <small>{message.length}/3000</small>

                      <button
                        type="submit"
                        disabled={
                          sending || message.trim().length < 2
                        }
                      >
                        {sending
                          ? "Envoi..."
                          : "Envoyer le message"}
                      </button>
                    </div>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Claims;
