
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";

const FavoriteContext = createContext();

export function FavoriteProvider({ children }) {
  const [favorites, setFavorites] = useState([]);
  const [favoriteCount, setFavoriteCount] = useState(0);
  const [loadingFavorites, setLoadingFavorites] = useState(false);

  const fetchFavorites = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setFavorites([]);
      setFavoriteCount(0);
      return;
    }

    try {
      setLoadingFavorites(true);

      const res = await api.get("/favorites", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const liste = Array.isArray(res.data)
        ? res.data
        : [];

      const ids = liste
        .filter((item) => item.produit?._id)
        .map((item) => item.produit._id.toString());

      setFavorites(ids);
      setFavoriteCount(ids.length);

    } catch (error) {
      console.error(
        "Erreur récupération favoris :",
        error
      );
    } finally {
      setLoadingFavorites(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  // Synchroniser automatiquement le compteur
  useEffect(() => {
    setFavoriteCount(favorites.length);
  }, [favorites]);

  return (
    <FavoriteContext.Provider
      value={{
        favorites,
        setFavorites,
        favoriteCount,
        fetchFavorites,
        loadingFavorites,
      }}
    >
      {children}
    </FavoriteContext.Provider>
  );
}

export const useFavorite = () => useContext(FavoriteContext);
