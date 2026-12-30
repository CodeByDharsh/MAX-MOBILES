import { useEffect, useState } from 'react';

const STORAGE_KEY = 'max-mobiles-saved-products';
const FAVORITES_EVENT = 'max-mobiles-favorites-changed';

function readFavorites() {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];

  try {
    const parsed = JSON.parse(stored);
    if (Array.isArray(parsed)) {
      return parsed.filter((product) => product && product.id != null);
    }
    console.error('Saved products in localStorage must be an array.');
  } catch (error) {
    console.error('Unable to read saved products from localStorage.', error);
  }

  return [];
}

export function toggleFavorite(product) {
  if (!product || product.id == null) {
    throw new Error('A product with an id is required to save a favorite.');
  }

  const favorites = readFavorites();
  const exists = favorites.some(
    (favorite) => String(favorite.id) === String(product.id),
  );
  const nextFavorites = exists
    ? favorites.filter((favorite) => String(favorite.id) !== String(product.id))
    : [...favorites, product];

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextFavorites));
  window.dispatchEvent(new Event(FAVORITES_EVENT));
}

export default function useFavorites() {
  const [favorites, setFavorites] = useState(() => readFavorites());

  useEffect(() => {
    const syncFavorites = () => setFavorites(readFavorites());
    window.addEventListener(FAVORITES_EVENT, syncFavorites);
    window.addEventListener('storage', syncFavorites);

    return () => {
      window.removeEventListener(FAVORITES_EVENT, syncFavorites);
      window.removeEventListener('storage', syncFavorites);
    };
  }, []);

  return favorites;
}
