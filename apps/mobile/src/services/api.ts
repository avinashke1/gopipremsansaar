// Catalogue API used by every screen. Today it serves the bundled DEMO seed;
// shortcut: in-memory mock, swap the fetchers for HTTP calls to the NestJS API in the backend milestone (hooks stay the same).
import { HI_CATALOG } from '@/content/hiCatalog';
import { useQuery } from '@tanstack/react-query';

import { CATEGORIES, groupOf, onePerModel, PRODUCTS, type Product, type World } from '@/data/catalog';

/** English and Hindi together, so either spelling finds it. */
const names = (name: string) => `${name} ${HI_CATALOG[name] ?? ''}`.toLowerCase();

export type Sort = 'popular' | 'priceAsc' | 'priceDesc' | 'trending';
export type ProductQuery = {
  categoryId?: string;
  q?: string;
  sort?: Sort;
  inStock?: boolean;
  price?: [number, number] | null; // paise
  ids?: string[];
  flag?: 'bestseller' | 'new';
  world?: World;
  size?: number; // idol size, Jhula only
};

const delay = <T,>(v: T) => new Promise<T>((r) => setTimeout(() => r(v), 180));

function listProducts(p: ProductQuery): Product[] {
  const q = p.q?.trim().toLowerCase();
  const cats = q ? CATEGORIES.filter((c) => names(c.name).includes(q)).map((c) => c.id) : [];
  let out = PRODUCTS.filter(
    (x) =>
      (!p.world || x.world === p.world) &&
      (p.size == null || x.specs?.size === p.size) &&
      (!p.categoryId || x.categoryId === p.categoryId) &&
      (!p.ids || p.ids.includes(x.id)) &&
      (!q || names(x.name).includes(q) || x.brand.toLowerCase().includes(q) || cats.includes(x.categoryId) || x.ingredients.some((i) => i.toLowerCase().includes(q))) &&
      (!p.inStock || x.stock > 0) &&
      (!p.price || (x.price >= p.price[0] && x.price <= p.price[1])) &&
      (p.flag !== 'new' || x.isNew),
  );
  if (p.ids) out.sort((a, b) => p.ids!.indexOf(a.id) - p.ids!.indexOf(b.id));
  if (p.sort === 'priceAsc') out = [...out].sort((a, b) => a.price - b.price);
  if (p.sort === 'priceDesc') out = [...out].sort((a, b) => b.price - a.price);
  if (p.sort === 'popular' || p.flag === 'bestseller') out = [...out].sort((a, b) => b.popularity - a.popularity);
  // Trending = most rated in the demo seed; the backend will rank by recent orders.
  if (p.sort === 'trending') out = [...out].sort((a, b) => b.ratingCount - a.ratingCount);
  if (!p.ids) out = onePerModel(out);
  return p.flag ? out.slice(0, 10) : out;
}

export const productCount = (categoryId: string) => onePerModel(PRODUCTS.filter((p) => p.categoryId === categoryId)).length;
export const sizesOf = (group: string) => PRODUCTS.filter((p) => groupOf(p) === group);

export const useCategories = (world: World) => useQuery({ queryKey: ['categories', world], queryFn: () => delay(CATEGORIES.filter((c) => c.world === world)) });
export const useCategory = (id: string) => useQuery({ queryKey: ['category', id], queryFn: () => delay(CATEGORIES.find((c) => c.id === id) ?? null) });
export const useProducts = (p: ProductQuery) => useQuery({ queryKey: ['products', p], queryFn: () => delay(listProducts(p)) });
export const useProduct = (id: string) => useQuery({ queryKey: ['product', id], queryFn: () => delay(PRODUCTS.find((x) => x.id === id) ?? null) });

// Synchronous lookups for persisted cart/wishlist ids (the backend will return expanded lines instead).
export const productById = (id: string) => PRODUCTS.find((x) => x.id === id);
export const categoryById = (id: string) => CATEGORIES.find((c) => c.id === id);

export function suggestions(q: string, world?: World) {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  return [
    ...CATEGORIES.filter((c) => (!world || c.world === world) && names(c.name).includes(s)).map((c) => ({ kind: 'category' as const, id: c.id, label: c.name })),
    ...onePerModel(PRODUCTS).filter((p) => (!world || p.world === world) && names(p.name).includes(s)).map((p) => ({ kind: 'product' as const, id: p.id, label: p.name })),
  ].slice(0, 8);
}
