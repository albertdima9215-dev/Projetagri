import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import api from "../services/api";
import socket from "../services/socket";
import "../css/messages.css";
import { useSearchParams } from "react-router-dom";

function Messages() {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] =
    useState(null);

  const [messages, setMessages] = useState([]);
  const [contenu, setContenu] = useState("");

  const [loadingConversations, setLoadingConversations] =
    useState(true);

  const [loadingMessages, setLoadingMessages] =
    useState(false);

  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const [searchParams] = useSearchParams();

  const conversationIdFromUrl =
  searchParams.get("conversationId");

  // Empêche plusieurs requêtes messages simultanées
  const messagesRequestId = useRef(0);

  // Référence de la zone de messages
  const messagesListRef = useRef(null);

  // ==================================================
  // UTILISATEUR CONNECTÉ
  // ==================================================

  const currentUser = useMemo(() => {
    try {
      return JSON.parse(
        localStorage.getItem("user")
      ) || null;
    } catch {
      return null;
    }
  }, []);

  const currentUserId =
    currentUser?.id || currentUser?._id;

  // ==================================================
  // RÉCUPÉRER LES CONVERSATIONS
  // ==================================================

  const fetchConversations = useCallback(
    async (silent = false) => {
      try {
        const token = localStorage.getItem("token");

        if (!token) return;

        const res = await api.get(
          "/messages/conversations",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setConversations(res.data || []);
        setError("");
      } catch (error) {
        console.error(
          "Erreur récupération conversations :",
          error.response?.data || error.message
        );

        if (!silent) {
          setError(
            "Impossible de récupérer les conversations."
          );
        }
      } finally {
        if (!silent) {
          setLoadingConversations(false);
        }
      }
    },
    []
  );

  // ==================================================
  // RÉCUPÉRER LES MESSAGES
  // ==================================================
  const fetchMessages = useCallback(
  async (conversationId, silent = false) => {
    if (!conversationId) return;

    // Identifiant unique pour chaque requête
    const requestId = ++messagesRequestId.current;

    try {
      const token = localStorage.getItem("token");

      if (!token) return;

      if (!silent) {
        setLoadingMessages(true);
      }

      const res = await api.get(
        `/messages/${conversationId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Ignorer les anciennes requêtes terminées en retard
      if (requestId !== messagesRequestId.current) {
        return;
      }

      setMessages(
        Array.isArray(res.data) ? res.data : []
      );

      setError("");

    } catch (error) {
      if (requestId === messagesRequestId.current) {
        console.error(
          "Erreur récupération messages :",
          error.response?.data || error.message
        );
      }
    } finally {
      if (requestId === messagesRequestId.current) {
        setLoadingMessages(false);
      }
    }
  },
  []
);
  // ==================================================
// MESSAGES EN TEMPS RÉEL AVEC SOCKET.IO
// ==================================================

useEffect(() => {
  const handleNewMessage = (newMessage) => {
    console.log("💬 Nouveau message reçu :", newMessage);

    if (!newMessage) return;

    const conversationId =
      newMessage.conversation?._id ||
      newMessage.conversation;

    if (!conversationId) return;

    // Mettre à jour la liste des conversations
    fetchConversations(true);

    // Si la conversation reçue est actuellement ouverte
    if (
      conversationId.toString() ===
      selectedConversation?.toString()
    ) {
      setMessages((prev) => {
        const exists = prev.some(
          (msg) => msg._id === newMessage._id
        );

        if (exists) {
          return prev;
        }

        return [...prev, newMessage];
      });
    }
  };

  socket.on("newMessage", handleNewMessage);

  return () => {
    socket.off("newMessage", handleNewMessage);
  };
}, [
  selectedConversation,
  fetchConversations,
]);

  // ==================================================
  // CHARGEMENT INITIAL
  // ==================================================

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  
  useEffect(() => {
  if (!conversationIdFromUrl || conversations.length === 0) {
    return;
  }

  const conversationExiste = conversations.some(
    (conv) => conv._id === conversationIdFromUrl
  );

  if (
    conversationExiste &&
    selectedConversation !== conversationIdFromUrl
  ) {
    setSelectedConversation(conversationIdFromUrl);
    setMessages([]);
  }
}, [
  conversationIdFromUrl,
  conversations,
  selectedConversation,
]);

  // ==================================================
  // ACTUALISATION AUTOMATIQUE
  // ==================================================

  useEffect(() => {
    if (!selectedConversation) return;

    // Première récupération
    fetchMessages(selectedConversation);
  }, [
    selectedConversation,
    fetchMessages,
  ]);

  // ==================================================
  // SCROLL AUTOMATIQUE
  // ==================================================

  useEffect(() => {
    const container = messagesListRef.current;

    if (!container) return;

    /*
      On descend automatiquement uniquement si
      l'utilisateur est déjà proche du bas.
    */

    const distanceFromBottom =
      container.scrollHeight -
      container.scrollTop -
      container.clientHeight;

    if (distanceFromBottom < 150) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  // ==================================================
  // SÉLECTION CONVERSATION
  // ==================================================

  const handleSelectConversation = (conversationId) => {
  if (!conversationId) return;

  // Invalider les anciennes requêtes
  messagesRequestId.current++;

  setMessages([]);
  setSelectedConversation(conversationId);

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
};

  // ==================================================
  // RETOUR MOBILE
  // ==================================================

  const handleBackToConversations = () => {
  messagesRequestId.current++;

  setSelectedConversation(null);
  setMessages([]);
  setContenu("");
  setLoadingMessages(false);
};

  // ==================================================
  // DESTINATAIRE
  // ==================================================

  const getOtherUser = (conversation) => {
    if (!conversation?.participants) {
      return null;
    }

    return conversation.participants.find(
      (participant) =>
        participant._id?.toString() !==
        currentUserId?.toString()
    );
  };

  // ==================================================
  // CONVERSATION ACTUELLE
  // ==================================================

  const selectedConv = conversations.find(
    (conv) =>
      conv._id === selectedConversation
  );

  const selectedUser =
    getOtherUser(selectedConv);

  // ==================================================
  // ENVOYER MESSAGE
  // ==================================================

  const sendMessage = async (e) => {
    e.preventDefault();

    const messageText = contenu.trim();

    if (
      !messageText ||
      !selectedConversation ||
      sending
    ) {
      return;
    }

    const conversation =
      conversations.find(
        (c) =>
          c._id === selectedConversation
      );

    const destinataire =
      getOtherUser(conversation);

    if (!destinataire?._id) {
      alert("Destinataire introuvable.");
      return;
    }

    try {
      setSending(true);

      const token =
        localStorage.getItem("token");

      if (!token) {
        alert(
          "Votre session a expiré. Veuillez vous reconnecter."
        );
        return;
      }

      const res = await api.post(
        "/messages",
        {
          destinataireId:
            destinataire._id,

          contenu: messageText,

          // Message normal
          automatique: false,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setContenu("");

      // ==========================================
      // AJOUT IMMÉDIAT DU MESSAGE
      // ==========================================

      const newMessage =
        res.data?.data ||
        res.data?.message;

      if (
        newMessage &&
        typeof newMessage === "object" &&
        newMessage._id
      ) {
        setMessages((prev) => {
          const exists = prev.some(
            (msg) =>
              msg._id === newMessage._id
          );

          if (exists) {
            return prev;
          }

          return [...prev, newMessage];
        });
      }

      // Synchronisation backend

      await fetchConversations(true);

    } catch (error) {
      console.error(
        "Erreur envoi message :",
        error.response?.data ||
          error.message
      );

      alert(
        error.response?.data?.message ||
          "Impossible d'envoyer le message."
      );
    } finally {
      setSending(false);
    }
  };

  // ==================================================
  // ENTRÉE CLAVIER
  // ==================================================

  const handleKeyDown = (e) => {
    if (
      e.key === "Enter" &&
      !e.shiftKey
    ) {
      e.preventDefault();

      if (contenu.trim()) {
        e.currentTarget.form?.requestSubmit();
      }
    }
  };

  // ==================================================
  // AFFICHAGE
  // ==================================================

  return (
    <div className="messages-page">

      {/* =================================================
          SIDEBAR CONVERSATIONS
      ================================================= */}

      <aside
        className={`conversations ${
          selectedConversation
            ? "mobile-hidden"
            : ""
        }`}
      >

        {/* HEADER */}

        <div className="conversations-header">

          <div>
            <h2>Messages</h2>

            <p>
              {conversations.length}{" "}
              conversation
              {conversations.length > 1
                ? "s"
                : ""}
            </p>
          </div>

        </div>

        {/* LOADING */}

        {loadingConversations ? (

          <div className="messages-loading">

            <div className="conversation-skeleton"></div>
            <div className="conversation-skeleton"></div>
            <div className="conversation-skeleton"></div>

          </div>

        ) : conversations.length === 0 ? (

          /* =================================================
             AUCUNE CONVERSATION
          ================================================= */

          <div className="empty-conversations">

            <div className="empty-icon">
              💬
            </div>

            <h3>
              Aucune conversation
            </h3>

            <p>
              Vos conversations avec les
              vendeurs et acheteurs
              apparaîtront ici.
            </p>

          </div>

        ) : (

          /* =================================================
             LISTE
          ================================================= */

          <div className="conversation-list">

            {conversations.map((conv) => {

              const otherUser =
                getOtherUser(conv);

              const isActive =
                conv._id ===
                selectedConversation;

              return (

                <button
                  key={conv._id}
                  type="button"
                  className={`conversation ${
                    isActive
                      ? "active"
                      : ""
                  }`}
                  onClick={() =>
                    handleSelectConversation(
                      conv._id
                    )
                  }
                >

                  {/* AVATAR */}

                  <div className="conversation-avatar">

                    {otherUser?.photo ? (

                      <img
                        src={
                          otherUser.photo
                        }
                        alt={
                          otherUser.nom
                        }
                      />

                    ) : (

                      otherUser?.nom
                        ?.charAt(0)
                        ?.toUpperCase() ||
                      "U"

                    )}

                  </div>

                  {/* INFORMATIONS */}

                  <div className="conversation-info">

                    <div className="conversation-top">

                      <strong>
                        {otherUser?.nom ||
                          "Utilisateur"}
                      </strong>

                    </div>

                    <p>
                      {conv.lastMessage?.contenu ||
                        "Nouvelle conversation"}
                    </p>

                  </div>

                </button>

              );
            })}

          </div>

        )}

      </aside>


      {/* =================================================
          CHAT
      ================================================= */}

      <main
        className={`chat ${
          selectedConversation
            ? "mobile-visible"
            : ""
        }`}
      >

        {/* =================================================
            AUCUNE CONVERSATION
        ================================================= */}

        {!selectedConversation ? (

          <div className="empty-chat">

            <div className="empty-chat-icon">
              💬
            </div>

            <h2>
              Vos messages
            </h2>

            <p>
              Sélectionnez une conversation
              pour commencer à discuter.
            </p>

          </div>

        ) : (

          <>

            {/* =================================================
                HEADER CHAT
            ================================================= */}

            <header className="chat-header">

              {/* BOUTON RETOUR MOBILE */}

              <button
                type="button"
                className="mobile-back-btn"
                onClick={
                  handleBackToConversations
                }
                aria-label="Retour aux conversations"
              >
                ←
              </button>

              {/* AVATAR */}

              <div className="chat-user-avatar">

                {selectedUser?.photo ? (

                  <img
                    src={
                      selectedUser.photo
                    }
                    alt={
                      selectedUser.nom
                    }
                  />

                ) : (

                  selectedUser?.nom
                    ?.charAt(0)
                    ?.toUpperCase() ||
                  "U"

                )}

              </div>

              {/* INFOS */}

              <div className="chat-user-info">

                <h2>
                  {selectedUser?.nom ||
                    "Utilisateur"}
                </h2>

                <span className="online-status">
                  ● Conversation active
                </span>

              </div>

            </header>


            {/* =================================================
                MESSAGES
            ================================================= */}

            <div
              className="messages-list"
              ref={messagesListRef}
            >

              {loadingMessages ? (

                <div className="chat-loading">

                  <div className="message-skeleton left"></div>

                  <div className="message-skeleton right"></div>

                  <div className="message-skeleton left"></div>

                </div>

              ) : messages.length === 0 ? (

                <div className="empty-messages">

                  <div>👋</div>

                  <h3>
                    Aucun message
                  </h3>

                  <p>
                    Commencez la conversation.
                  </p>

                </div>

              ) : (

                messages.map((msg) => {

                  const isMine =
                    msg.expediteur?._id?.toString() ===
                    currentUserId?.toString();

                  return (

                    <div
                      key={msg._id}
                      className={`message-row ${
                        isMine
                          ? "mine"
                          : "received"
                      }`}
                    >

                      <div className="message">

                        {/* NOM DESTINATAIRE */}

                        {!isMine && (

                          <strong>
                            {msg.expediteur?.nom ||
                              "Utilisateur"}
                          </strong>

                        )}

                        {/* TEXTE */}

                        <p>
                          {msg.contenu}
                        </p>

                        {/* HEURE */}

                        <small>

                          {msg.createdAt
                            ? new Date(
                                msg.createdAt
                              ).toLocaleTimeString(
                                "fr-FR",
                                {
                                  hour: "2-digit",
                                  minute:
                                    "2-digit",
                                }
                              )
                            : ""}

                        </small>

                      </div>

                    </div>

                  );
                })

              )}

            </div>


            {/* =================================================
                FORMULAIRE
            ================================================= */}

            <form
              onSubmit={sendMessage}
              className="message-form"
            >

              <input
                type="text"
                placeholder="Écrivez votre message..."
                value={contenu}
                onChange={(e) =>
                  setContenu(e.target.value)
                }
                onKeyDown={handleKeyDown}
                disabled={sending}
                autoComplete="off"
              />

              <button
                type="submit"
                disabled={
                  sending ||
                  !contenu.trim()
                }
                aria-label="Envoyer le message"
              >
                {sending
                  ? "..."
                  : "➤"}
              </button>

            </form>

          </>

        )}

      </main>


      {/* =================================================
          ERREUR
      ================================================= */}

      {error && (

        <div className="messages-error">
          {error}
        </div>

      )}

    </div>
  );
}

export default Messages;