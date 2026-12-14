
import { Link } from "react-router-dom";
import api from "../services/api";
import "../css/favorites.css";
import { FaHeart } from "react-icons/fa";

import { useFavorite } from "../context/FavoriteContext";

import {
  getPrixLabel,
  getPrixActuelLabel,
  getPrixAvantPromotionLabel,
  getSaleTypeLabel,
  getStockLabel,
} from "../utils/productFormatters";

function Favorites() {
  const {
    favoriteItems,
    setFavoriteItems,
    setFavorites,
    loadingFavorites,
  } = useFavorite();

  const removeFavorite = async (productId) => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        alert("Veuillez vous connecter.");
        return;
      }

      const id = productId.toString();

      await api.delete(`/favorites/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setFavoriteItems((previous) =>
        previous.filter(
          (item) =>
            item.produit?._id?.toString() !== id
        )
      );

      setFavorites((previous) =>
        previous.filter(
          (favoriteId) => favoriteId !== id
        )
      );
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Erreur lors du retrait du favori"
      );
    }
  };

  if (loadingFavorites) {
    return (
      <div className="favorites">
        <h1>
          <FaHeart /> Mes favoris
        </h1>
        <p>Chargement de vos favoris...</p>
      </div>
    );
  }

  return (
    <div className="favorites">
      <h1>
        <FaHeart /> Mes favoris
      </h1>

      {favoriteItems.length === 0 ? (
        <div className="empty-favorites">
          <FaHeart />

          <h2>Aucun favori</h2>

          <p>
            Vous n'avez encore ajouté aucun produit
            à vos favoris.
          </p>

          <Link to="/products">
            Découvrir les produits
          </Link>
        </div>
      ) : (
        <div className="favorites-grid">
          {favoriteItems.map((item) => {
            const product = item.produit;

            if (!product) return null;

            const enPromotion =
              product.promotion &&
              Number(
                product.prixActuel ?? product.prix
              ) < Number(product.prix);

            return (
              <div
                className="favorite-card"
                key={item._id}
              >
                <div className="favorite-image">
                  <img
                    src={
                      product.images?.[0] ||
                      product.image ||
                      "/placeholder-product.png"
                    }
                    alt={product.nom}
                    loading="lazy"
                    decoding="async"
                  />

                  {enPromotion && (
                    <span className="favorite-promo-badge">
                      -{product.promotion.reduction}%
                    </span>
                  )}

                  <button
                    className="remove-favorite"
                    onClick={() =>
                      removeFavorite(product._id)
                    }
                    title="Retirer des favoris"
                  >
                    <FaHeart />
                  </button>
                </div>

                <div className="favorite-info">
                  <h3>{product.nom}</h3>

                  {getSaleTypeLabel(product) && (
                    <span className="sale-type">
                      {getSaleTypeLabel(product)}
                    </span>
                  )}

                  {enPromotion ? (
                    <div className="favorite-promo-prices">
                      <p className="favorite-old-price">
                        {getPrixAvantPromotionLabel(product)}
                      </p>

                      <p className="favorite-price favorite-current-price">
                        {getPrixActuelLabel(product)}
                      </p>
                    </div>
                  ) : (
                    <p className="favorite-price">
                      {getPrixLabel(product)}
                    </p>
                  )}

                  <p className="favorite-stock">
                    {getStockLabel(product)}
                  </p>

                  {product.localisation && (
                    <p className="favorite-location">
                      📍 {product.localisation}
                    </p>
                  )}

                  <div className="favorite-actions">
                    <Link
                      to={`/products/${product._id}`}
                      className="view-product-btn"
                    >
                      Voir le produit
                    </Link>

                    <button
                      className="remove-btn"
                      onClick={() =>
                        removeFavorite(product._id)
                      }
                    >
                      <FaHeart />
                      Retirer
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Favorites;
