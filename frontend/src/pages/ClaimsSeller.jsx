
import { useEffect, useState } from "react";
import api from "../services/api";
import "../css/claims.css";

function ClaimsSeller() {
  const [claims, setClaims] = useState([]);
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [filter, setFilter] = useState("Tous");

  const token = localStorage.getItem("token");

  const fetchClaims = async () => {
    try {
      const res = await api.get("/claims/seller-claims", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setClaims(res.data);

      if (selectedClaim) {
        const updated = res.data.find(
          (claim) => claim._id === selectedClaim._id
        );

        setSelectedClaim(updated || null);
      }
    } catch (error) {
      console.error("Erreur réclamations vendeur :", error);
      alert(
        error.response?.data?.message ||
        "Impossible de récupérer les réclamations."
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

    if (message.trim().length < 2) return;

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

    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Erreur lors de l'envoi du message."
      );
    } finally {
      setSending(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date inconnue";

    return new Date(date).toLocaleString("fr-FR");
  };

  const filteredClaims = claims.filter((claim) => {
    return (
      filter === "Tous" ||
      claim.statut === filter
    );
  });

  const getProductName = (claim) => {
    return (
      claim.commande?.produit?.nom ||
      claim.commande?.produit?.titre ||
      "Produit concerné"
    );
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

  return (
    <div className="claims-container">

      <div className="claims-header">
        <div>
          <h1>Réclamations reçues</h1>
          <p>
            Consultez les réclamations de vos acheteurs
            et apportez vos réponses.
          </p>
        </div>

        <button
          className="claims-refresh"
          onClick={fetchClaims}
        >
          Actualiser
        </button>
      </div>

      <div className="claims-filters">
        <label>Filtrer par statut :</label>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option>Tous</option>
          <option>En attente</option>
          <option>En cours</option>
          <option>Réponse du vendeur</option>
          <option>En examen par l'administration</option>
          <option>Résolue</option>
          <option>Rejetée</option>
        </select>
      </div>

      {loading ? (
        <p>Chargement des réclamations...</p>
      ) : filteredClaims.length === 0 ? (
        <div className="claims-empty">
          <h3>Aucune réclamation reçue</h3>
          <p>
            Les réclamations de vos acheteurs apparaîtront ici.
          </p>
        </div>
      ) : (
        <div className="claims-layout">

          <div className="claims-list">
            <h2>Dossiers ({filteredClaims.length})</h2>

            {filteredClaims.map((claim) => (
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
                  Acheteur : {claim.acheteur?.nom || "Non renseigné"}
                </small>

                <small>
                  {formatDate(claim.createdAt)}
                </small>
              </button>
            ))}
          </div>

          <div className="claim-details">

            {!selectedClaim ? (
              <div className="claim-select-message">
                <h3>Sélectionnez un dossier</h3>
                <p>
                  Cliquez sur une réclamation pour consulter
                  les détails et répondre.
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
                    <strong>Acheteur :</strong>{" "}
                    {selectedClaim.acheteur?.nom || "Non renseigné"}
                  </p>

                  <p>
                    <strong>Téléphone :</strong>{" "}
                    {selectedClaim.acheteur?.telephone || "Non renseigné"}
                  </p>

                  <p>
                    <strong>Date :</strong>{" "}
                    {formatDate(selectedClaim.createdAt)}
                  </p>

                  <p>
                    <strong>Description :</strong>
                  </p>

                  <p>{selectedClaim.description}</p>
                </div>

                <div className="claim-conversation">
                  <h3>Conversation</h3>

                  {selectedClaim.messages?.map((item, index) => (
                    <div
                      key={item._id || index}
                      className={`claim-message ${item.role}`}
                    >
                      <div className="claim-message-heading">
                        <strong>
                          {item.role === "acheteur"
                            ? "Acheteur"
                            : item.role === "vendeur"
                            ? "Vous (vendeur)"
                            : "Administration"}
                        </strong>

                        <small>{formatDate(item.date)}</small>
                      </div>

                      <p>{item.message}</p>
                    </div>
                  ))}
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
                    <label>Votre réponse à l'acheteur</label>

                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Expliquez votre réponse à l'acheteur..."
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
                        {sending ? "Envoi..." : "Envoyer la réponse"}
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

export default ClaimsSeller;
