// Who may review what. A review needs a delivered order of that product, placed by the same account.
export type Review = { key: string; phone: string; name: string; stars: number; text: string; createdAt: string };
export type PurchaseOrder = { phone?: string; lines: { productId: string }[] };

/** Every size of one jhula or Collection product shares its reviews; other products stand alone. */
export const reviewKey = (productId: string) => productId.replace(/^(jh-.+)-\d+$|^(gc-.+)-v\d+$/, '$1$2');

/** shortcut: orders saved before reviews existed carry no phone and count for whoever is signed in; the server must own this check. */
export const hasBought = <O extends PurchaseOrder>(orders: O[], phone: string, key: string, delivered: (o: O) => boolean) =>
  orders.some((o) => (!o.phone || o.phone === phone) && delivered(o) && o.lines.some((l) => reviewKey(l.productId) === key));

export const validStars = (n: number) => Number.isInteger(n) && n >= 1 && n <= 5;

export const summary = (reviews: { stars: number }[]) => ({
  count: reviews.length,
  average: reviews.length ? reviews.reduce((a, r) => a + r.stars, 0) / reviews.length : 0,
});
