
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../css/categories.css";
import api from "../services/api";

import {
  FaBowlRice,
  FaSeedling,
  FaBox,
  FaTag,
} from "react-icons/fa6";

import {
  GiBananaBunch,
  GiTomato,
  GiCow,
  GiPlantSeed,
} from "react-icons/gi";

import { FaTractor } from "react-icons/fa";

const obtenirIcone = (categorie) => {
  const nom = categorie.toLowerCase();

  if (nom.includes("cereal") || nom.includes("riz")) {
    return <FaBowlRice />;
  }

  if (nom.includes("fruit")) {
    return <GiBananaBunch />;
  }

  if (nom.includes("legume")) {
    return <GiTomato />;
  }

  if (nom.includes("elevage") || nom.includes("animal")) {
    return <GiCow />;
  }

  if (nom.includes("semence") || nom.includes("graine")) {
    return <GiPlantSeed />;
  }

  if (nom.includes("materiel") || nom.includes("outil")) {
    return <FaTractor />;
  }

  if (nom.includes("plante")) {
    return <FaSeedling />;
  }

  if (nom.includes("equipement")) {
    return <FaBox />;
  }

  return <FaTag />;
};

function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const chargerCategories = async () => {
      try {
        const response = await api.get("/products/categories");

        setCategories(response.data.categories || []);
      } catch (error) {
        console.error(
          "Erreur chargement catégories :",
          error
        );
      } finally {
        setLoading(false);
      }
    };

    chargerCategories();
  }, []);

  if (loading) {
    return (
      <section className="categories">
        <h2>Catégories disponibles</h2>
        <p>Chargement des catégories...</p>
      </section>
    );
  }

  return (
    <section className="categories">
      <h2>Catégories disponibles</h2>

      {categories.length === 0 ? (
        <p className="categories-empty">
          Aucune catégorie disponible pour le moment.
        </p>
      ) : (
        <div className="categories-grid">
          {categories.map((categorie) => (
            <Link
              key={categorie}
              className="category-card"
              to={`/products?categorie=${encodeURIComponent(categorie)}`}
            >
              <div className="category-icon">
                {obtenirIcone(categorie)}
              </div>

              <h3>{categorie}</h3>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

export default Categories;
