import { useEffect, useState } from "react";
import api from "../services/api";
import "../css/products.css";
import { Link, useSearchParams } from "react-router-dom";
import {
  FaHeart,
  FaRegHeart,
  FaWhatsapp,
} from "react-icons/fa";
import { useFavorite } from "../context/FavoriteContext";
import { optimizeImage } from "../utils/cloudinary";
import {
  getPrixLabel,
  getPrixActuelLabel,
  getPrixAvantPromotionLabel,
  getSaleTypeLabel,
  getStockLabel,
} from "../utils/productFormatters";

const normaliserTexte = (texte = "") =>
  String(texte)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");

function Products() {

  const [searchParams] = useSearchParams();

  const categorieURL = searchParams.get("categorie");

  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("recent");
  const [visibleCount, setVisibleCount] = useState(12);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const { fetchFavorites } = useFavorite();

  useEffect(() => {
    getProducts();
    getCategories();
    fetchFavorites();
  }, []);

  useEffect(() => {
    setCategory(categorieURL || "");
  }, [categorieURL]);

  useEffect(() => {
    setVisibleCount(12);
  }, [
    search,
    category,
    location,
    minPrice,
    maxPrice,
    sort,
  ]);

  // --------------------------------------------------
  // Récupération des produits
  // --------------------------------------------------
  async function getProducts() {
    try {
      const res = await api.get("/products");

      setProducts(res.data.produits || []);
    } catch (error) {
      console.log(
        "Erreur récupération produits :",
        error
      );
    } finally {
      setLoading(false);
    }
  }


  async function getCategories() {
  try {
    const res = await api.get("/products/categories");

    setCategories(res.data.categories || []);
  } catch (error) {
    console.log(
      "Erreur récupération catégories :",
      error
    );
  } finally {
    setCategoriesLoading(false);
  }
}

  // --------------------------------------------------
  // Favoris
  // --------------------------------------------------
  const toggleFavorite = async (productId) => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        alert("Veuillez vous connecter.");
        return;
      }

      if (favorites.includes(productId)) {
        await api.delete(
          `/favorites/${productId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setFavorites(
          favorites.filter(
            (id) => id !== productId
          )
        );
      } else {
        await api.post(
          `/favorites/${productId}`,
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setFavorites([
          ...favorites,
          productId,
        ]);
      }
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Erreur"
      );
    }
  };

  // --------------------------------------------------
  // Produits filtrés
  // --------------------------------------------------  

const filteredProducts = products
  .filter((product) => {
    // RECHERCHE PAR NOM, DESCRIPTION ET CATÉGORIE
    const rechercheNormalisee = normaliserTexte(search);

    const texteProduit = normaliserTexte(
      `${product.nom || ""} ${
        product.description || ""
      } ${product.categorie || ""}`
    );

    const motsRecherche = rechercheNormalisee
      .split(" ")
      .filter(Boolean);

    const correspondRecherche = motsRecherche.every(
      (mot) => texteProduit.includes(mot)
    );

    // FILTRE PAR CATÉGORIE
    const categorieProduit = normaliserTexte(
      product.categorie
    );

    const categorieSelectionnee = normaliserTexte(
      category
    );

    const correspondCategorie = categorieSelectionnee
      ? categorieProduit === categorieSelectionnee
      : true;

    // FILTRE PAR LOCALITÉ
    const localiteProduit = normaliserTexte(
      product.localisation
    );

    const localiteRecherchee = normaliserTexte(
      location
    );

    const correspondLocalite = localiteRecherchee
      ? localiteProduit.includes(localiteRecherchee)
      : true;

    // FILTRE PAR PRIX
    const prix = Number(
      product.prixActuel ?? product.prix ?? 0
    );

    const correspondPrixMin = minPrice
      ? prix >= Number(minPrice)
      : true;

    const correspondPrixMax = maxPrice
      ? prix <= Number(maxPrice)
      : true;

    return (
      correspondRecherche &&
      correspondCategorie &&
      correspondLocalite &&
      correspondPrixMin &&
      correspondPrixMax
    );
  })
  .sort((a, b) => {
    const prixA = Number(
      a.prixActuel ?? a.prix ?? 0
    );

    const prixB = Number(
      b.prixActuel ?? b.prix ?? 0
    );

    if (sort === "priceAsc") {
      return prixA - prixB;
    }

    if (sort === "priceDesc") {
      return prixB - prixA;
    }

    return (
      new Date(b.createdAt || 0) -
      new Date(a.createdAt || 0)
    );
  });

  const visibleProducts = filteredProducts.slice(
  0,
  visibleCount
  );


  // --------------------------------------------------
  // Partage WhatsApp
  // --------------------------------------------------
  const shareOnWhatsApp = (product) => {
    const url = `${window.location.origin}/products/${product._id}`;

    let typeVente = "";

    if (product.typeVente === "poids") {
      typeVente = `Vente : Au poids`;
    } else if (
      product.typeVente === "unite"
    ) {
      typeVente = `Vente : À l'unité`;
    } else if (
      product.typeVente === "lot"
    ) {
      typeVente = `Vente : Par lot`;
    }

    let unite = "";

    if (product.unite) {
      unite = `\n📏 Unité : ${product.unite}`;
    }

    let composition = "";

    if (
      product.typeVente === "lot" &&
      product.quantiteParLot
    ) {
      composition = `\n🔢 Composition : ${product.quantiteParLot} unités / lot`;
    }

    const text = `*${product.nom}*

Prix : ${Number(
      product.prix
    ).toLocaleString("fr-FR")} FCFA

${typeVente}${unite}${composition}

Localisation : ${
      product.localisation || "Non précisée"
    }

Voir le produit :
${url}`;

    window.open(
      `https://wa.me/?text=${encodeURIComponent(
        text
      )}`,
      "_blank"
    );
  };

  // --------------------------------------------------
  // Chargement
  // --------------------------------------------------
  if (loading) {
    return (
      <div className="products-container">
        <h1>Nos Produits</h1>

        <div className="products-grid">
          {[...Array(8)].map(
            (_, index) => (
              <div
                className="product-card skeleton-card"
                key={index}
              >
                <div className="skeleton skeleton-image"></div>

                <div className="skeleton skeleton-title"></div>

                <div className="skeleton skeleton-price"></div>

                <div className="skeleton skeleton-button"></div>
              </div>
            )
          )}
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // Interface
  // --------------------------------------------------
  return (
    <div className="products-container">
      <h1>Nos Produits</h1>

      {/* ========================= */}
      {/* FILTRES */}
      {/* ========================= */}

      <div className="filters">
        <input
          type="text"
          placeholder="Rechercher un produit..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
        />

        <select
  value={category}
  onChange={(e) => setCategory(e.target.value)}
>
  <option value="">
    Toutes les catégories
  </option>

  {categoriesLoading ? (
    <option disabled>
      Chargement des catégories...
    </option>
  ) : (
    categories.map((categorie) => (
      <option
        key={categorie}
        value={categorie}
      >
        {categorie}
      </option>
    ))
  )}
</select>

        <input
          type="text"
          placeholder="Localité"
          value={location}
          onChange={(e) =>
            setLocation(e.target.value)
          }
        />

        <input
          type="number"
          placeholder="Prix min"
          value={minPrice}
          onChange={(e) =>
            setMinPrice(e.target.value)
          }
        />

        <input
          type="number"
          placeholder="Prix max"
          value={maxPrice}
          onChange={(e) =>
            setMaxPrice(e.target.value)
          }
        />

        <select
          value={sort}
          onChange={(e) =>
            setSort(e.target.value)
          }
        >
          <option value="recent">
            Plus récent
          </option>

          <option value="priceAsc">
            Prix croissant
          </option>

          <option value="priceDesc">
            Prix décroissant
          </option>
        </select>
      </div>

      {/* ========================= */}
      {/* RÉSULTATS */}
      {/* ========================= */}

      <p className="results-count">
        {filteredProducts.length} produit(s)
        trouvé(s)
      </p>

      <button
        className="reset-filters"
        onClick={() => {
          setSearch("");
          setCategory("");
          setLocation("");
          setMinPrice("");
          setMaxPrice("");
          setSort("recent");
        }}
      >
        🔄 Réinitialiser
      </button>

      {/* ========================= */}
      {/* PRODUITS */}
      {/* ========================= */}

      <div className="products-grid">
        {filteredProducts.length === 0 ? (
          <p>
            Aucun produit disponible.
          </p>
        ) : (
          visibleProducts.map(
            (product) => (
              <div
                className="product-card"
                key={product._id}
              >
                {/* FAVORI */}
                <button
                  className="favorite-btn"
                  onClick={() =>
                    toggleFavorite(
                      product._id
                    )
                  }
                >
                  {favorites.includes(
                    product._id
                  ) ? (
                    <FaHeart />
                  ) : (
                    <FaRegHeart />
                  )}
                </button>

                {/* IMAGE */}
                <img
                  src={optimizeImage(
                    product.images?.[0] ||
                      product.image,
                    500
                  )}
                  alt={product.nom}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    e.currentTarget.src =
                      "/placeholder-product.png";
                  }}
                />

                {/* NOM */}
                <h3>{product.nom}</h3>

                {/* TYPE DE VENTE */}
                {getSaleTypeLabel(
                  product
                ) && (
                  <span className="sale-type">
                    {getSaleTypeLabel(
                      product
                    )}
                  </span>
                )}

                {/* PRIX ET PROMOTION */}
<div className="product-price-container">
  {product.promotion ? (
    <>
      <p className="product-price price-promotion">
        {getPrixActuelLabel(product)}
      </p>

      <p className="product-price-before">
        {getPrixAvantPromotionLabel(product)}
      </p>

      <span className="promotion-badge">
        -{product.promotion.reduction} %
      </span>
    </>
  ) : (
    <p className="product-price">
      {getPrixLabel(product)}
    </p>
  )}
</div>

                {/* STOCK */}
                {product.quantite !==
                  undefined &&
                  product.quantite !==
                    null && (
                    <p className="product-stock">
                      Disponible :{" "}
                      <strong>
                        {getStockLabel(
                          product
                        )}
                      </strong>
                    </p>
                  )}

                {/* COMPOSITION DU LOT */}
                {product.typeVente ===
                  "lot" &&
                  product.quantiteParLot && (
                    <p className="lot-info">
                      {" "}
                      {
                        product.quantiteParLot
                      }{" "}
                      unités / lot
                    </p>
                  )}

                {/* NOTE */}
                <div className="product-rating">
                  ⭐{" "}
                  {product.averageRating ||
                    0}

                  <span>
                    (
                    {product.totalReviews ||
                      0}{" "}
                    avis)
                  </span>
                </div>

                {/* RUPTURE */}
                {Number(
                  product.quantite
                ) === 0 && (
                  <span className="stock-badge out">
                    Rupture
                  </span>
                )}

                {/* VOIR LE PRODUIT */}
                <Link
                  to={`/products/${product._id}`}
                >
                  <button className="details-btn">
                    Voir les détails
                  </button>
                </Link>

                {/* WHATSAPP */}
                <button
                  className="whatsapp-share-btn"
                  onClick={() =>
                    shareOnWhatsApp(
                      product
                    )
                  }
                >
                  <FaWhatsapp /> Partager
                </button>
              </div>
            )
          )
        )}
      </div>

      {/* ========================= */}
      {/* CHARGER PLUS */}
      {/* ========================= */}

      {visibleCount <
        filteredProducts.length && (
        <div className="load-more-container">
          <button
            className="load-more-btn"
            onClick={() =>
              setVisibleCount(
                (prev) => prev + 12
              )
            }
          >
            ⬇ Charger plus
          </button>
        </div>
      )}
    </div>
  );
}

export default Products;