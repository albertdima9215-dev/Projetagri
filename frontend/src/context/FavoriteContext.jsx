
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";

const FavoriteContext = createContext(null);

export function FavoriteProvider({ children }) {
  const [favorites, setFavorites] = useState([]);
  const [favoriteItems, setFavoriteItems] = useState([]);
  const [loadingFavorites, setLoadingFavorites] = useState(false);

  const favoriteCount = favorites.length;

  const fetchFavorites = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setFavorites([]);
      setFavoriteItems([]);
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

      const favorisValides = liste.filter(
        (item) => item.produit?._id
      );

      const ids = favorisValides.map((item) =>
        item.produit._id.toString()
      );

      setFavoriteItems(favorisValides);
      setFavorites(ids);
    } catch (error) {
      console.error(
        "Erreur récupération favoris :",
        error.response?.data || error.message
      );
    } finally {
      setLoadingFavorites(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  return (
    <FavoriteContext.Provider
      value={{
        favorites,
        setFavorites,
        favoriteItems,
        setFavoriteItems,
        favoriteCount,
        fetchFavorites,
        loadingFavorites,
      }}
    >
      {children}
    </FavoriteContext.Provider>
  );
}

export const useFavorite = () => {
  const context = useContext(FavoriteContext);

  if (!context) {
    throw new Error(
      "useFavorite doit être utilisé dans FavoriteProvider."
    );
  }

  return context;
};
