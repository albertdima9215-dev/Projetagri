
import { useEffect, useState } from "react";
import api from "../services/api";
import "../css/claims.css";

function AdminClaims() {
  const [claims, setClaims] = useState([]);
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [message, setMessage] = useState("");
  const [decision, setDecision] = useState("");
  const [decisionText, setDecisionText] = useState("");
  const [filter, setFilter] = useState("Tous");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  const fetchClaims = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await api.get("/claims/admin-claims", {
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
    } catch (err) {
      console.error("Erreur réclamations administration :", err);
      setError(
        err.response?.data?.message ||
        "Impossible de charger les réclamations."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, []);

  const formatDate = (date) => {
    if (!date) return "Date inconnue";

    return new Date(date).toLocaleString("fr-FR");
  };

  const getAdminName = (item) => {
    return (
      item.administrateur?.nom ||
      item.administrateur?.email ||
      "Administrateur inconnu"
    );
  };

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

  // Vérifier si une réclamation est terminée
const isClaimClosed = (claim) => {
  return ["Résolue", "Rejetée"].includes(claim.statut);
};

// Déterminer la priorité d'une réclamation
const getClaimPriorities = (claim) => {
  if (["Résolue", "Rejetée"].includes(claim.statut)) {
    return [
      {
        label: "Traitée",
        className: "priority-closed",
      },
    ];
  }

  const priorities = [];

  // Vérifier l'ancienneté
  const dateCreation = new Date(claim.createdAt).getTime();

  const heuresEcoulees =
    (Date.now() - dateCreation) / (1000 * 60 * 60);

  if (
    Number.isFinite(heuresEcoulees) &&
    heuresEcoulees >= 48
  ) {
    priorities.push({
      label: "Prioritaire",
      className: "priority-urgent",
    });
  }

  // Vérifier si le vendeur a répondu
  const vendeurARepondu = claim.messages?.some(
    (item) => item.role === "vendeur"
  );

  if (!vendeurARepondu) {
    priorities.push({
      label: "Sans réponse vendeur",
      className: "priority-no-response",
    });
  }

  // Aucun problème particulier
  if (priorities.length === 0) {
    priorities.push({
      label: "Suivi normal",
      className: "priority-normal",
    });
  }

  return priorities;
};

 // Filtrer puis classer les réclamations par priorité
const filteredClaims = claims
  .filter((claim) => {
    return filter === "Tous" || claim.statut === filter;
  })
  .sort((a, b) => {
    const getRank = (claim) => {
      const priorities = getClaimPriorities(claim);

      if (
        priorities.some(
          (item) => item.className === "priority-urgent"
        )
      ) {
        return 0;
      }

      if (
        priorities.some(
          (item) => item.className === "priority-no-response"
        )
      ) {
        return 1;
      }

      if (
        priorities.some(
          (item) => item.className === "priority-normal"
        )
      ) {
        return 2;
      }

      return 3;
    };

    const difference = getRank(a) - getRank(b);

    if (difference !== 0) {
      return difference;
    }

    // À priorité égale, afficher les plus anciennes d'abord
    return (
      new Date(a.createdAt).getTime() -
      new Date(b.createdAt).getTime()
    );
  }); 

  const claimStats = [
  {
    label: "En attente",
    statut: "En attente",
    color: "pending",
  },
  {
    label: "En cours",
    statut: "En cours",
    color: "progress",
  },
  {
    label: "Réponse du vendeur",
    statut: "Réponse du vendeur",
    color: "seller-response",
  },
  {
    label: "En examen",
    statut: "En examen par l'administration",
    color: "admin-review",
  },
  {
    label: "Résolues",
    statut: "Résolue",
    color: "resolved",
  },
  {
    label: "Rejetées",
    statut: "Rejetée",
    color: "rejected",
  },
].map((item) => ({
  ...item,
  count: claims.filter(
    (claim) => claim.statut === item.statut
  ).length,
}));

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!selectedClaim || message.trim().length < 2) return;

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

      alert("Message envoyé avec succès.");
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Impossible d'envoyer le message."
      );
    } finally {
      setSending(false);
    }
  };

  const saveDecision = async (e) => {
    e.preventDefault();

    if (!selectedClaim || !decision) {
      alert("Veuillez choisir une décision.");
      return;
    }

    if (decisionText.trim().length < 5) {
      alert("La décision doit contenir au moins 5 caractères.");
      return;
    }

    const confirmation = window.confirm(
      `Confirmer la décision : ${decision} ?`
    );

    if (!confirmation) return;

    try {
      setSending(true);

      await api.put(
        `/claims/${selectedClaim._id}/decision`,
        {
          statut: decision,
          decisionAdmin: decisionText.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setDecision("");
      setDecisionText("");

      await fetchClaims();

      alert("Décision enregistrée avec succès.");
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Impossible d'enregistrer la décision."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="claims-container">
      <div className="claims-header">
        <div>
          <h1>Gestion des réclamations</h1>
          <p>
            Examinez les dossiers et arbitrez les différends
            entre acheteurs et vendeurs.
          </p>
        </div>

        <button
          type="button"
          className="claims-refresh"
          onClick={fetchClaims}
        >
          Actualiser
        </button>
      </div>

      <div className="claims-stats">
        <div className="claims-stat-card total">
          <span>Total des réclamations</span>
          <strong>{claims.length}</strong>
        </div>

        {claimStats.map((stat) => (
          <div
            key={stat.statut}
            className={`claims-stat-card ${stat.color}`}
          >
            <span>{stat.label}</span>
            <strong>{stat.count}</strong>
          </div>
        ))}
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
      ) : error ? (
        <div className="claims-error">{error}</div>
      ) : filteredClaims.length === 0 ? (
        <div className="claims-empty">
          <h3>Aucune réclamation</h3>
          <p>Aucun dossier ne correspond à ce filtre.</p>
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
                  selectedClaim?._id === claim._id ? "active" : ""
                }`}
                onClick={() => {
                  setSelectedClaim(claim);
                  setDecision("");
                  setDecisionText("");
                }}
              >
                <strong>{getProductName(claim)}</strong>

                <span className="claim-motif">
                  {claim.motif}
                </span>

                <div className="claim-priorities">
  {getClaimPriorities(claim).map((priority) => (
    <span
      key={priority.className}
      className={`claim-priority ${priority.className}`}
    >
      {priority.label}
    </span>
  ))}
</div>

                <span
                  className={`claim-status ${getStatusClass(
                    claim.statut
                  )}`}
                >
                  {claim.statut}
                </span>

                <small>
                  Acheteur : {claim.acheteur?.nom || "Inconnu"}
                </small>

                <small>
                  Vendeur : {claim.vendeur?.nom || "Inconnu"}
                </small>

                <small>{formatDate(claim.createdAt)}</small>
              </button>
            ))}
          </div>

          <div className="claim-details">
            {!selectedClaim ? (
              <div className="claim-select-message">
                <h3>Sélectionnez un dossier</h3>
                <p>
                  Choisissez une réclamation pour consulter
                  son historique et intervenir.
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
                    {selectedClaim.acheteur?.nom || "Inconnu"}
                  </p>

                  <p>
                    <strong>Téléphone acheteur :</strong>{" "}
                    {selectedClaim.acheteur?.telephone || "Non renseigné"}
                  </p>

                  <p>
                    <strong>Vendeur :</strong>{" "}
                    {selectedClaim.vendeur?.nom || "Inconnu"}
                  </p>

                  <p>
                    <strong>Téléphone vendeur :</strong>{" "}
                    {selectedClaim.vendeur?.telephone || "Non renseigné"}
                  </p>

                  <p>
                    <strong>Date d'ouverture :</strong>{" "}
                    {formatDate(selectedClaim.createdAt)}
                  </p>

                  <p>
                    <strong>Description :</strong>
                  </p>

                  <p>{selectedClaim.description}</p>
                </div>

                <div className="claim-conversation">
                  <h3>Historique des échanges</h3>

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
                            ? "Vendeur"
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
    <h3>Dernière décision administrative</h3>
    <p>{selectedClaim.decisionAdmin}</p>
  </div>
)}

<div className="claim-audit-history">
  <h3>Journal d'audit des décisions</h3>

  {!selectedClaim.decisionHistory ||
  selectedClaim.decisionHistory.length === 0 ? (
    <p className="claim-audit-empty">
      Aucune décision administrative enregistrée dans l'historique.
    </p>
  ) : (
    <div className="claim-audit-list">
      {[...selectedClaim.decisionHistory]
        .reverse()
        .map((item, index) => (
          <div
            key={item._id || index}
            className="claim-audit-item"
          >
            <div className="claim-audit-header">
              <strong>{getAdminName(item)}</strong>
              <small>{formatDate(item.date)}</small>
            </div>

            <div className="claim-audit-status">
              <span className={`claim-status ${getStatusClass(
                item.ancienStatut
              )}`}>
                {item.ancienStatut}
              </span>

              <span className="claim-audit-arrow">→</span>

              <span className={`claim-status ${getStatusClass(
                item.nouveauStatut
              )}`}>
                {item.nouveauStatut}
              </span>
            </div>

            <div className="claim-audit-decision">
              <strong>Motif de la décision :</strong>
              <p>{item.decision}</p>
            </div>
          </div>
        ))}
    </div>
  )}
</div>


                {!["Résolue", "Rejetée"].includes(
                  selectedClaim.statut
                ) && (
                  <>
                    <form
                      className="claim-message-form"
                      onSubmit={sendMessage}
                    >
                      <label>Message de l'administration</label>

                      <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Écrivez un message aux deux parties..."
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
                          {sending ? "Envoi..." : "Envoyer"}
                        </button>
                      </div>
                    </form>

                    <form
                      className="claim-message-form"
                      onSubmit={saveDecision}
                    >
                      <label>Décision administrative</label>

                      <select
                        value={decision}
                        onChange={(e) => setDecision(e.target.value)}
                        required
                      >
                        <option value="">Choisir une décision</option>
                        <option value="En examen par l'administration">
                          Mettre en examen
                        </option>
                        <option value="Résolue">Résolue</option>
                        <option value="Rejetée">Rejetée</option>
                      </select>

                      <textarea
                        value={decisionText}
                        onChange={(e) => setDecisionText(e.target.value)}
                        placeholder="Expliquez votre décision (minimum 5 caractères)..."
                        maxLength={3000}
                        required
                      />

                      <div className="claim-form-footer">
                        <small>{decisionText.length}/3000</small>

                        <button
                          type="submit"
                          disabled={sending || !decision}
                        >
                          {sending
                            ? "Enregistrement..."
                            : "Enregistrer la décision"}
                        </button>
                      </div>
                    </form>
                  </>
                )}

                {["Résolue", "Rejetée"].includes(
                  selectedClaim.statut
                ) && (
                  <div className="claim-closed">
                    Ce dossier est terminé. Aucune nouvelle intervention
                    n'est possible.
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminClaims;
