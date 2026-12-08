import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import socket from "../services/socket";
import "../css/notifications.css";

import { GiCardboardBox } from "react-icons/gi";
import {
  FaHeart,
  FaCar,
  FaCheck,
} from "react-icons/fa";
import { FaMessage } from "react-icons/fa6";
import { IoIosNotifications } from "react-icons/io";
import { MdDeleteForever } from "react-icons/md";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) return;

      const res = await api.get("/notifications", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setNotifications(
        Array.isArray(res.data) ? res.data : []
      );
    } catch (error) {
      console.error("Erreur récupération notifications :", error);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  useEffect(() => {
    const handleNewNotification = (notification) => {
      if (!notification?._id) return;

      setNotifications((prev) => {
        if (prev.some((n) => n._id === notification._id)) {
          return prev;
        }

        return [
          { ...notification, lu: false },
          ...prev,
        ];
      });
    };

    socket.on("newNotification", handleNewNotification);

    return () => {
      socket.off("newNotification", handleNewNotification);
    };
  }, []);

  const markAsRead = async (id) => {
    try {
      const token = localStorage.getItem("token");

      await api.put(
        `/notifications/${id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setNotifications((prev) =>
        prev.map((n) =>
          n._id === id ? { ...n, lu: true } : n
        )
      );
    } catch (error) {
      console.error("Erreur marquage notification :", error);
    }
  };

  // OUVRIR UNE NOTIFICATION
  const handleNotificationClick = async (notification) => {
    if (!notification?._id) return;

    if (!notification.lu) {
      await markAsRead(notification._id);
    }

    // Notification de message
    if (notification.type === "message") {
      const conversationId = notification.conversationId ||
        notification.lien?.match(/\/messages\/([a-f0-9]{24})/i)?.[1];

      if (conversationId) {
        navigate(`/messages?conversationId=${conversationId}`);
      } else {
        navigate("/messages");
      }

      return;
    }

    // Autres notifications avec lien
    if (notification.lien) {
      navigate(notification.lien);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case "commande":
        return <GiCardboardBox />;
      case "message":
        return <FaMessage />;
      case "favori":
        return <FaHeart />;
      case "avis":
        return "⭐";
      case "livraison":
        return <FaCar />;
      default:
        return <IoIosNotifications />;
    }
  };

  const formatTime = (date) => {
    if (!date) return "";

    const seconds = Math.floor(
      (Date.now() - new Date(date)) / 1000
    );

    if (seconds < 60) return "À l'instant";
    if (seconds < 3600) return `Il y a ${Math.floor(seconds / 60)} min`;
    if (seconds < 86400) return `Il y a ${Math.floor(seconds / 3600)} h`;
    if (seconds < 604800) return `Il y a ${Math.floor(seconds / 86400)} j`;

    return new Date(date).toLocaleDateString("fr-FR");
  };

  const unreadCount = notifications.filter(
    (n) => !n.lu
  ).length;

  const markAllAsRead = async () => {
    try {
      const token = localStorage.getItem("token");

      await api.put(
        "/notifications/read-all",
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setNotifications((prev) =>
        prev.map((n) => ({ ...n, lu: true }))
      );
    } catch (error) {
      console.error("Erreur marquage notifications :", error);
    }
  };

  const deleteNotification = async (id) => {
    try {
      const token = localStorage.getItem("token");

      await api.delete(`/notifications/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setNotifications((prev) =>
        prev.filter((n) => n._id !== id)
      );
    } catch (error) {
      console.error("Erreur suppression notification :", error);
    }
  };

  const clearAllNotifications = async () => {
    if (!window.confirm("Supprimer toutes les notifications ?")) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      await api.delete("/notifications/clear/all", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setNotifications([]);
    } catch (error) {
      console.error("Erreur suppression notifications :", error);
    }
  };

  return (
    <div className="notifications-container">
      <div className="notifications-header">
        <div>
          <h1>
            Notifications
            {unreadCount > 0 && (
              <span className="notifications-count">
                {unreadCount}
              </span>
            )}
          </h1>

          {unreadCount > 0 && (
            <p>
              {unreadCount} notification
              {unreadCount > 1 ? "s" : ""} non lue
              {unreadCount > 1 ? "s" : ""}
            </p>
          )}
        </div>
      </div>

      {notifications.length > 0 && (
        <div className="notifications-actions">
          {unreadCount > 0 && (
            <button
              className="read-all-btn"
              onClick={markAllAsRead}
            >
              <FaCheck />
              Tout marquer comme lu
            </button>
          )}

          <button
            className="clear-all-btn"
            onClick={clearAllNotifications}
          >
            <MdDeleteForever />
            Vider toutes les notifications
          </button>
        </div>
      )}

      {notifications.length === 0 ? (
        <div className="empty-notifications">
          <IoIosNotifications />
          <h2>Aucune notification</h2>
          <p>
            Vous serez informé ici de vos nouvelles commandes et messages.
          </p>
        </div>
      ) : (
        <div className="notifications-list">
          {notifications.map((notification) => (
            <div
              key={notification._id}
              className={`notification-card ${
                notification.lu ? "read" : "unread"
              }`}
              onClick={() => handleNotificationClick(notification)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleNotificationClick(notification);
                }
              }}
            >
              <div className="notification-icon">
                {getIcon(notification.type)}
              </div>

              <div className="notification-content">
                <h2>{notification.titre}</h2>
                <p>{notification.message}</p>
                <small>
                  {formatTime(notification.createdAt)}
                </small>
              </div>

              <button
                className="delete-notif-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteNotification(notification._id);
                }}
                aria-label="Supprimer la notification"
              >
                <MdDeleteForever />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Notifications;
