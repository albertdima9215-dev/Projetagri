
import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import "../css/adminProducts.css";

import {
  getPrixLabel,
  getPrixActuelLabel,
  getPrixAvantPromotionLabel,
  getSaleTypeLabel,
  getStockLabel,
} from "../utils/productFormatters";

// ==================================================
// NORMALISER LES TEXTES
// Ignore les accents, majuscules et minuscules
// ==================================================

const normaliserTexte = (texte = "") =>
  String(texte)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // ==================================================
  // ÉTATS DES FILTRES
  // ==================================================

  const [recherche, setRecherche] = useState("");
  const [categorie, setCategorie] = useState("");
  const [typeVente, setTypeVente] = useState("");
  const [localisation, setLocalisation] = useState("");
  const [promotion, setPromotion] = useState("");
  const [stock, setStock] = useState("");

  // ==================================================
  // RÉCUPÉRER LES PRODUITS
  // ==================================================

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await api.get("/admin/products", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setProducts(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.log(error);

      alert(
        error.response?.data?.message ||
          "Impossible de récupérer les produits."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==================================================
  // SUPPRIMER UN PRODUIT
  // ==================================================

  const deleteProduct = async (id) => {
    if (
      !window.confirm(
        "Voulez-vous vraiment supprimer ce produit ?"
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      await api.delete(`/admin/products/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setProducts((prevProducts) =>
        prevProducts.filter((product) => product._id !== id)
      );

      alert("Produit supprimé avec succès.");
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Erreur lors de la suppression du produit."
      );
    }
  };

  // ==================================================
  // VALEURS UNIQUES POUR LES LISTES DE FILTRES
  // ==================================================

  
const categories = useMemo(
  () =>
    [...new Map(
      products
        .map((product) => product.categorie?.trim())
        .filter(Boolean)
        .map((item) => [normaliserTexte(item), item])
    ).values()].sort((a, b) =>
      a.localeCompare(b, "fr")
    ),
  [products]
);

const typesVente = useMemo(
  () =>
    [...new Map(
      products
        .map((product) => product.typeVente?.trim())
        .filter(Boolean)
        .map((item) => [normaliserTexte(item), item])
    ).values()].sort((a, b) =>
      a.localeCompare(b, "fr")
    ),
  [products]
);

const localisations = useMemo(
  () =>
    [...new Map(
      products
        .map((product) => product.localisation?.trim())
        .filter(Boolean)
        .map((item) => [normaliserTexte(item), item])
    ).values()].sort((a, b) =>
      a.localeCompare(b, "fr")
    ),
  [products]
);


  // ==================================================
  // DÉTECTER LES PROMOTIONS
  // ==================================================

  const estEnPromotion = (product) =>
    Boolean(
      product.promotion &&
      Number(product.prixActuel ?? product.prix) > 0 &&
      Number(product.prixActuel ?? product.prix) <
        Number(product.prix)
    );

  // ==================================================
  // FILTRER LES PRODUITS
  // ==================================================

  const produitsFiltres = useMemo(() => {
    const motRecherche = normaliserTexte(recherche);

    return products.filter((product) => {
      const texteProduit = normaliserTexte(
        [
          product.nom,
          product.description,
          product.categorie,
          product.localisation,
          product.vendeur?.nom,
          product.vendeur?.telephone,
          getSaleTypeLabel(product),
        ].filter(Boolean).join(" ")
      );

      const correspondRecherche =
        !motRecherche ||
        motRecherche
          .split(" ")
          .every((mot) => texteProduit.includes(mot));

      const correspondCategorie =
        !categorie ||
        normaliserTexte(product.categorie) ===
          normaliserTexte(categorie);

      const correspondType =
        !typeVente ||
        normaliserTexte(product.typeVente) ===
          normaliserTexte(typeVente);

      const correspondLocalisation =
        !localisation ||
        normaliserTexte(product.localisation) ===
          normaliserTexte(localisation);

      const correspondPromotion =
        !promotion ||
        (promotion === "oui" && estEnPromotion(product)) ||
        (promotion === "non" && !estEnPromotion(product));

      const quantite = Number(product.quantite || 0);

      const correspondStock =
        !stock ||
        (stock === "disponible" && quantite > 0) ||
        (stock === "epuise" && quantite <= 0);

      return (
        correspondRecherche &&
        correspondCategorie &&
        correspondType &&
        correspondLocalisation &&
        correspondPromotion &&
        correspondStock
      );
    });
  }, [
    products,
    recherche,
    categorie,
    typeVente,
    localisation,
    promotion,
    stock,
  ]);

  // ==================================================
  // RÉINITIALISER LES FILTRES
  // ==================================================

  const reinitialiserFiltres = () => {
    setRecherche("");
    setCategorie("");
    setTypeVente("");
    setLocalisation("");
    setPromotion("");
    setStock("");
  };

  const filtresActifs = Boolean(
    recherche ||
    categorie ||
    typeVente ||
    localisation ||
    promotion ||
    stock
  );

  // ==================================================
  // AFFICHAGE
  // ==================================================

  return (
    <div className="admin-products">

      <div className="admin-products-header">
        <div>
          <h1>Gestion des produits</h1>
          <p>
            Gérez et surveillez les produits publiés
            sur AgriConnect.
          </p>
        </div>

        <div className="products-count">
          {produitsFiltres.length} / {products.length} produit
          {products.length > 1 ? "s" : ""}
        </div>
      </div>

      {loading ? (
        <div className="admin-loading">
          Chargement des produits...
        </div>
      ) : products.length === 0 ? (
        <div className="admin-empty">
          <h3>Aucun produit</h3>
          <p>
            Aucun produit n'est actuellement publié
            sur la plateforme.
          </p>
        </div>
      ) : (
        <>
          {/* ==================================================
              BARRE DE FILTRES
          ================================================== */}

          <div className="admin-product-filters">

            <div className="admin-filter-search">
              <label htmlFor="product-search">
                Rechercher un produit
              </label>

              <input
                id="product-search"
                type="search"
                placeholder="Nom, vendeur, description, ville..."
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
              />
            </div>

            <div className="admin-filter-grid">

              <div className="admin-filter-group">
                <label htmlFor="filter-category">
                  Catégorie
                </label>

                <select
                  id="filter-category"
                  value={categorie}
                  onChange={(e) => setCategorie(e.target.value)}
                >
                  <option value="">Toutes les catégories</option>

                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-filter-group">
                <label htmlFor="filter-sale-type">
                  Type de vente
                </label>

                <select
                  id="filter-sale-type"
                  value={typeVente}
                  onChange={(e) => setTypeVente(e.target.value)}
                >
                  <option value="">Tous les types</option>

                  {typesVente.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-filter-group">
                <label htmlFor="filter-location">
                  Localisation
                </label>

                <select
                  id="filter-location"
                  value={localisation}
                  onChange={(e) => setLocalisation(e.target.value)}
                >
                  <option value="">Toutes les villes</option>

                  {localisations.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-filter-group">
                <label htmlFor="filter-promotion">
                  Promotion
                </label>

                <select
                  id="filter-promotion"
                  value={promotion}
                  onChange={(e) => setPromotion(e.target.value)}
                >
                  <option value="">Tous les produits</option>
                  <option value="oui">En promotion</option>
                  <option value="non">Sans promotion</option>
                </select>
              </div>

              <div className="admin-filter-group">
                <label htmlFor="filter-stock">
                  Stock
                </label>

                <select
                  id="filter-stock"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                >
                  <option value="">Tous les stocks</option>
                  <option value="disponible">Disponible</option>
                  <option value="epuise">Épuisé</option>
                </select>
              </div>

            </div>

            <div className="admin-filter-footer">
              <span>
                {produitsFiltres.length} résultat(s)
              </span>

              <button
                type="button"
                className="reset-filters-btn"
                onClick={reinitialiserFiltres}
                disabled={!filtresActifs}
              >
                Réinitialiser les filtres
              </button>
            </div>

          </div>

          {/* ==================================================
              TABLEAU DES PRODUITS
          ================================================== */}

          {produitsFiltres.length === 0 ? (
            <div className="admin-empty">
              <h3>Aucun résultat</h3>
              <p>
                Aucun produit ne correspond à tes critères
                de recherche.
              </p>
              <button
                type="button"
                className="reset-filters-btn"
                onClick={reinitialiserFiltres}
              >
                Effacer les filtres
              </button>
            </div>
          ) : (
            <div className="admin-table-wrapper">

              <table>
                <thead>
                  <tr>
                    <th>Produit</th>
                    <th>Catégorie</th>
                    <th>Type de vente</th>
                    <th>Prix</th>
                    <th>Stock</th>
                    <th>Vendeur</th>
                    <th>Localisation</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {produitsFiltres.map((product) => (

                    <tr key={product._id}>

                      <td>
                        <div className="admin-product-info">
                          <img
                            src={
                              product.images?.[0] ||
                              product.image ||
                              ""
                            }
                            alt={product.nom}
                            className="admin-product-image"
                          />

                          <div>
                            <strong>{product.nom}</strong>

                            {product.description && (
                              <small>
                                {product.description.length > 60
                                  ? `${product.description.substring(0, 60)}...`
                                  : product.description}
                              </small>
                            )}
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="category-badge">
                          {product.categorie}
                        </span>
                      </td>

                      <td>
                        <span className="sale-type-badge">
                          {getSaleTypeLabel(product) || "Non défini"}
                        </span>

                        {product.typeVente === "lot" &&
                          product.quantiteParLot && (
                            <small className="lot-info">
                              {product.quantiteParLot}{" "}
                              {product.unite || ""} / lot
                            </small>
                          )}
                      </td>

                      <td>
                        {estEnPromotion(product) ? (
                          <div className="admin-promo-prices">
                            <span className="admin-promo-badge">
                              EN PROMOTION
                            </span>

                            <p className="admin-old-price">
                              {getPrixAvantPromotionLabel(product)}
                            </p>

                            <strong className="product-price admin-current-price">
                              {getPrixActuelLabel(product)}
                            </strong>

                            {product.promotion.reduction > 0 && (
                              <span className="admin-reduction">
                                -{product.promotion.reduction} %
                              </span>
                            )}
                          </div>
                        ) : (
                          <strong className="product-price">
                            {getPrixLabel(product)}
                          </strong>
                        )}
                      </td>

                      <td>
                        <span
                          className={
                            Number(product.quantite || 0) === 0
                              ? "stock-badge stock-empty"
                              : "stock-badge"
                          }
                        >
                          {getStockLabel(product)}
                        </span>
                      </td>

                      <td>
                        <div className="seller-info">
                          <strong>
                            {product.vendeur?.nom || "Vendeur inconnu"}
                          </strong>

                          {product.vendeur?.telephone && (
                            <small>
                              {product.vendeur.telephone}
                            </small>
                          )}
                        </div>
                      </td>

                      <td>
                        <span className="location">
                          📍 {product.localisation}
                        </span>
                      </td>

                      <td>
                        <button
                          className="delete-btn"
                          onClick={() => deleteProduct(product._id)}
                        >
                          Supprimer
                        </button>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>

            </div>
          )}
        </>
      )}

    </div>
  );
}

export default AdminProducts;
