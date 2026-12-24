// The catalogue lives in the shop's database (managed from the admin website). The bundled seed is only the
// first-run fallback; the last copy received is kept for offline starts.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryClient } from '@tanstack/react-query';
import { create } from 'zustand';

import { CATEGORIES, type Category, PRODUCTS, type Product } from '@/data/catalog';
import { api } from '@/lib/server';
import { useApp } from '@/store/app';

export const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 60_000 } } });

type Catalog = { categories: Category[]; products: Product[] };
const KEY = 'catalog';
let last = '';

const useVersion = create(() => ({ version: 0 }));
/** For screens that read PRODUCTS directly: redraws them when the catalogue changes. Needs 'use no memo' beside it,
 *  or the React Compiler keeps the old lookup. */
export const useCatalogUpdates = () => useVersion((s) => s.version);

// Replaced in place, so every lookup that imports these lists sees the new contents.
function apply(json: string) {
  if (json === last) return;
  const { categories, products } = JSON.parse(json) as Catalog;
  last = json;
  CATEGORIES.splice(0, CATEGORIES.length, ...categories);
  PRODUCTS.splice(0, PRODUCTS.length, ...products);
  const sold = new Set(products.map((p) => p.id));
  // New objects, so screens built from the cart or wishlist redraw with the new prices.
  useApp.setState((s) => ({ cart: Object.fromEntries(Object.entries(s.cart).filter(([id]) => sold.has(id))), wishlist: [...s.wishlist], recent: [...s.recent] }));
  queryClient.invalidateQueries();
  useVersion.setState((s) => ({ version: s.version + 1 }));
}

export async function loadCachedCatalog() {
  try {
    const json = await AsyncStorage.getItem(KEY);
    if (json) apply(json);
  } catch {
    // a damaged copy: the next sync replaces it
  }
}

export async function syncCatalog() {
  try {
    const json = await api<string>('/catalog', { text: true });
    apply(json);
    await AsyncStorage.setItem(KEY, json);
  } catch {
    // offline: keep showing what we have
  }
}
