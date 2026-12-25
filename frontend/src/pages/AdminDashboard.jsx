
import { useEffect, useState, useCallback } from "react";
import api from "../services/api";
import "../css/adminDashboard.css";
import { Link } from "react-router-dom";
import OrdersChart from "../components/admin/OrdersChart";

// Icônes
import {
  FaUsers,
  FaProductHunt,
  FaCheckSquare,
  FaCreditCard,
  FaGift,
  FaExclamationCircle,
} from "react-icons/fa";

import {
  GiReceiveMoney,
  GiCardboardBox,
  GiCancel,
  GiTakeMyMoney,
} from "react-icons/gi";

import { CiNoWaitingSign } from "react-icons/ci";
import { BsBuildingsFill } from "react-icons/bs";
import {
  MdWatchLater,
  MdDeleteForever,
} from "react-icons/md";


function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalSellers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalSales: 0,
    totalRevenue: 0,
    deliveredOrders: 0,
    pendingOrders: 0,
    cancelledOrders: 0,
  });

  const [activities, setActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(true);

  // Récupérer les statistiques
  const fetchDashboard = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await api.get("/admin/dashboard", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setStats(res.data);
    } catch (error) {
      console.log("Erreur statistiques :", error);
    }
  }, []);

  // Récupérer les activités récentes
  const fetchActivities = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await api.get("/admin/activities", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setActivities(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.log("Erreur activités :", error);
    } finally {
      setActivitiesLoading(false);
    }
  }, []);

  // Chargement initial et actualisation automatique
  useEffect(() => {
    fetchDashboard();
    fetchActivities();

    const interval = setInterval(() => {
      fetchDashboard();
      fetchActivities();
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchDashboard, fetchActivities]);

  // Calculer le temps écoulé
  const getTempsEcoule = (date) => {
    if (!date) return "";

    const maintenant = new Date();
    const dateActivite = new Date(date);

    if (Number.isNaN(dateActivite.getTime())) return "";

    const difference = Math.max(
      0,
      maintenant.getTime() - dateActivite.getTime()
    );

    const minutes = Math.floor(difference / 60000);
    const heures = Math.floor(minutes / 60);
    const jours = Math.floor(heures / 24);

    if (minutes < 1) return "À l'instant";
    if (minutes < 60) return `Il y a ${minutes} min`;
    if (heures < 24) return `Il y a ${heures} h`;
    if (jours === 1) return "Hier";

    return `Il y a ${jours} jours`;
  };

  // Choisir une icône selon le type d'activité
  const getActivityIcon = (type) => {
    switch (type) {
      case "utilisateur_supprime":
        return <MdDeleteForever />;

      case "produit_supprime":
        return <MdDeleteForever />;

      case "commande_statut_modifie":
        return <GiCardboardBox />;

      case "paiement_confirme":
        return <GiTakeMyMoney />;

      case "utilisateur_inscrit":
        return <FaUsers />;

      case "produit_cree":
        return <FaProductHunt />;

      case "commande_creee":
        return <GiCardboardBox />;

      default:
        return <MdWatchLater />;
    }
  };

  const copierToken = async () => {
  const token = localStorage.getItem("token");

  if (!token) {
    alert("Aucun token trouvé. Reconnecte-toi.");
    return;
  }

  try {
    await navigator.clipboard.writeText(token);
    alert("Token copié ! Tu peux le coller dans Termux.");
  } catch (error) {
    alert("Impossible de copier le token.");
  }
};

  return (
    <div className="admin-dashboard">

      <h1>Tableau de bord Administrateur</h1>

      <button onClick={copierToken}>
  Copier mon token
</button>

      {/* ACTIVITÉS RÉCENTES */}
      <div className="activity-card">

        <h2>
          <MdWatchLater /> Activité récente
        </h2>

        {activitiesLoading ? (
          <p>Chargement des activités...</p>
        ) : activities.length === 0 ? (
  <p>Aucune activité récente.</p>
) : (
  activities.map((activity) => (
    <div className="activity-item" key={activity._id}>
      <span>
        {activity.type === "produit_cree" && <FaProductHunt />}
        {activity.type === "utilisateur_inscrit" && <FaUsers />}
        {activity.type === "commande_statut_modifie" && <GiCardboardBox />}
        {activity.type === "produit_modifie" && <FaProductHunt />}
        {activity.type === "produit_supprime" && <MdDeleteForever />}
        {activity.type === "commande_creee" && <GiCardboardBox />}
        {activity.type === "commande_statut_modifie" && <MdWatchLater />}
        {activity.type === "commande_annulee" && <GiCancel />}
        {activity.type === "paiement_initie" && <FaCreditCard />}
        {activity.type === "paiement_confirme" && <GiReceiveMoney />}
        {" "}{activity.message}
      </span>

      <small>
        {new Date(activity.createdAt).toLocaleString("fr-FR")}
      </small>
    </div>
  ))
)}

      </div>

      {/* STATISTIQUES */}
      <div className="stats-grid">

        <div className="stat-card">
          <h2><FaUsers /> Utilisateurs</h2>
          <p>{stats.totalUsers}</p>
        </div>

        <div className="stat-card">
          <h2><BsBuildingsFill /> Vendeurs</h2>
          <p>{stats.totalSellers}</p>
        </div>

        <div className="stat-card">
          <h2><FaProductHunt /> Produits</h2>
          <p>{stats.totalProducts}</p>
        </div>

        <div className="stat-card">
          <h2><GiCardboardBox /> Commandes</h2>
          <p>{stats.totalOrders}</p>
        </div>
        
        {/* Chiffre d'affaires total */}
        <div className="stat-card">
          <h2>
            <GiReceiveMoney /> Chiffre d'affaires total
          </h2>
          <p>
            {(stats.totalSales || 0).toLocaleString("fr-FR")} FCFA
          </p>
          <small>Ventes livrées et payées</small>
        </div>

        {/* Commission AgriConnect */}
        <div className="stat-card">
          <h2>
            <GiTakeMyMoney /> Revenus AgriConnect
          </h2>
          <p>
            {(stats.totalRevenue || 0).toLocaleString("fr-FR")} FCFA
          </p>
          <small>Commission de 5 %</small>
        </div>

        {/* Part des vendeurs */}
        <div className="stat-card">
          <h2>
            <FaUsers /> Revenus des vendeurs
          </h2>
          <p>
            {(stats.sellerRevenue || 0).toLocaleString("fr-FR")} FCFA
          </p>
          <small>Après commission AgriConnect</small>
        </div>

        <div className="stat-card">
          <h2><FaCheckSquare /> Livrées</h2>
          <p>{stats.deliveredOrders}</p>
        </div>

        <div className="stat-card">
          <h2><CiNoWaitingSign /> En attente</h2>
          <p>{stats.pendingOrders}</p>
        </div>

        <div className="stat-card">
          <h2><GiCancel /> Annulées</h2>
          <p>{stats.cancelledOrders}</p>
        </div>

      </div>

      {/* GRAPHIQUE */}
      <div className="chart-card">
        <OrdersChart stats={stats} />
      </div>

      {/* MENU ADMINISTRATION */}
      <div className="admin-menu">

        <Link to="/admin/users">
          <FaUsers /> Gérer les utilisateurs
        </Link>

        <Link to="/admin/products">
          <FaProductHunt /> Gérer les produits
        </Link>

        <Link to="/admin/orders">
          <GiCardboardBox /> Gérer les commandes
        </Link>

        <Link to="/admin/payments">
          <FaCreditCard /> Paiements
        </Link>

        <Link to="/admin/promotions">
          <FaGift /> Promotions
        </Link>

        <Link to="/admin/claims">
          <FaExclamationCircle /> Réclamations
        </Link>

      </div>

    </div>
  );
}

export default AdminDashboard;
