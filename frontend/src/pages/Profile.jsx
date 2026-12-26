
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

import {
  FaUserEdit,
  FaShoppingBag,
  FaCreditCard,
  FaBell,
  FaCog,
  FaHeart,
  FaStore,
} from "react-icons/fa";

import "../css/profile.css";

function Profile() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || {};
    } catch (error) {
      console.error("Erreur de lecture du profil :", error);
      return {};
    }
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await api.get("/users/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setUser(res.data);

        // Actualiser les informations locales
        localStorage.setItem("user", JSON.stringify(res.data));

      } catch (error) {
        console.error(
          "Erreur actualisation profil :",
          error.response?.data || error
        );
      }
    };

    fetchProfile();
  }, []);

  const nomComplet = [
    user.prenom,
    user.nom,
  ].filter(Boolean).join(" ") || user.nom || user.name || "Utilisateur";

  const initiale = nomComplet.charAt(0).toUpperCase();

  const menuItems = [
    {
      icon: <FaUserEdit />,
      title: "Modifier mon profil",
      description: "Modifier mes informations personnelles",
      link: "/edit-profile",
    },
    {
      icon: <FaShoppingBag />,
      title: "Mes commandes",
      description: "Consulter mes achats et commandes",
      link: "/my-orders",
    },
    {
      icon: <FaCreditCard />,
      title: "Mes paiements",
      description: "Consulter mes transactions",
      link: "/my-payments",
    },
    {
      icon: <FaBell />,
      title: "Notifications",
      description: "Consulter mes notifications",
      link: "/notifications",
    },
    {
      icon: <FaHeart />,
      title: "Mes favoris",
      description: "Retrouver mes produits favoris",
      link: "/favorites",
    },
    {
      icon: <FaStore />,
      title: "Espace vendeur",
      description: "Gérer mes activités de vente",
      link: "/dashboard",
    },
    {
      icon: <FaCog />,
      title: "Paramètres",
      description: "Confidentialité, sécurité et documents légaux",
      link: "/settings",
    },
  ];

  return (
    <div className="profile-page">
      <div className="profile-container">

        <div className="profile-heading">
          <h1>Mon profil</h1>
          <p>
            Bienvenue dans votre espace personnel AgriConnect.
          </p>
        </div>

        <div className="profile-user-card">

          <div className="profile-avatar">
            {user.photo ? (
              <img
                src={user.photo}
                alt="Photo de profil"
              />
            ) : (
              <span>{initiale}</span>
            )}
          </div>

          <div className="profile-user-info">
            <h2>{nomComplet}</h2>

            {user.email && <p>{user.email}</p>}

            {user.telephone && <p>{user.telephone}</p>}

            {user.role && (
              <span className="profile-role">
                {user.role}
              </span>
            )}
          </div>

        </div>

        <div className="profile-menu">
          <h3>Mon espace</h3>

          {menuItems.map((item, index) => (
            <Link
              to={item.link}
              className="profile-menu-item"
              key={index}
            >
              <div className="profile-menu-icon">
                {item.icon}
              </div>

              <div className="profile-menu-text">
                <strong>{item.title}</strong>
                <p>{item.description}</p>
              </div>

              <span className="profile-arrow">›</span>
            </Link>
          ))}
        </div>

      </div>
    </div>
  );
}

export default Profile;
