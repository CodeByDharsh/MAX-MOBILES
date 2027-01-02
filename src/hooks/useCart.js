import { useEffect, useState } from 'react';
import { getProductPricing, parsePrice, getDisplayProductCode } from '../lib/catalog.js';

const STORAGE_KEY = 'max-mobiles-cart';
const CART_EVENT = 'max-mobiles-cart-changed';

function readCart() {
  if (typeof window === 'undefined') return [];
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];

  try {
    const parsed = JSON.parse(stored);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item) => item && item.id != null && Number(item.quantity) > 0,
      );
    }
  } catch (error) {
    console.error('Unable to read cart from localStorage.', error);
  }

  return [];
}

function writeCart(nextItems) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextItems));
  window.dispatchEvent(new Event(CART_EVENT));
}

export function addToCart(product, quantityToAdd = 1) {
  if (!product || product.id == null) return;

  const current = readCart();
  const existingIndex = current.findIndex(
    (item) => String(item.id) === String(product.id),
  );

  const image = product.image_url || product.image_urls?.[0] || null;

  if (existingIndex !== -1) {
    const next = current.map((item, idx) =>
      idx === existingIndex
        ? { ...item, quantity: Number(item.quantity || 1) + quantityToAdd }
        : item,
    );
    writeCart(next);
  } else {
    const { sellingPrice } = getProductPricing(product);
    const nextItem = {
      id: product.id,
      product_code: getDisplayProductCode(product),
      imei_number: product.imei_number || null,
      name: product.name,
      brand: product.brand || null,
      price: sellingPrice,
      image_url: image,
      storage: product.storage || null,
      colour: product.colour || null,
      quantity: quantityToAdd,
    };
    writeCart([...current, nextItem]);
  }
}

export function updateCartQuantity(productId, delta) {
  const current = readCart();
  const next = current
    .map((item) =>
      String(item.id) === String(productId)
        ? { ...item, quantity: Number(item.quantity || 1) + delta }
        : item,
    )
    .filter((item) => item.quantity > 0);
  writeCart(next);
}

export function removeFromCart(productId) {
  const current = readCart();
  const next = current.filter((item) => String(item.id) !== String(productId));
  writeCart(next);
}

export function clearCart() {
  writeCart([]);
}

export default function useCart() {
  const [items, setItems] = useState(() => readCart());

  useEffect(() => {
    const syncCart = () => setItems(readCart());
    window.addEventListener(CART_EVENT, syncCart);
    window.addEventListener('storage', syncCart);

    return () => {
      window.removeEventListener(CART_EVENT, syncCart);
      window.removeEventListener('storage', syncCart);
    };
  }, []);

  const totalCount = items.reduce(
    (sum, item) => sum + Number(item.quantity || 1),
    0,
  );
  const subtotal = items.reduce(
    (sum, item) => sum + parsePrice(item.price) * Number(item.quantity || 1),
    0,
  );

  return { items, totalCount, subtotal };
}
