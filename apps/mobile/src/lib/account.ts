// What belongs to one account. Signing out puts it away, so the next person on the phone starts clean.
export type Personal<A extends { id: string } = { id: string }> = { addresses: A[]; defaultAddressId: string | null; wishlist: string[]; recent: string[] };

export const emptyPersonal = <A extends { id: string }>(): Personal<A> => ({ addresses: [], defaultAddressId: null, wishlist: [], recent: [] });

/** Orders saved before accounts were recorded carry no phone: the first account to sign in or out after that takes them. */
export const stampOrders = <O extends { phone?: string }>(orders: O[], phone: string) => orders.map((o) => (o.phone ? o : { ...o, phone }));

/** shortcut: a check on the phone only; the server must own it. */
export const ownOrders = <O extends { phone?: string }>(orders: O[], phone: string | undefined) => (phone ? orders.filter((o) => o.phone === phone) : []);

/** What a guest did before signing in is kept, on top of what the account had saved. */
export function mergePersonal<A extends { id: string }>(guest: Personal<A>, saved: Personal<A> = emptyPersonal<A>()): Personal<A> {
  return {
    addresses: [...guest.addresses, ...saved.addresses.filter((a) => !guest.addresses.some((g) => g.id === a.id))],
    defaultAddressId: saved.defaultAddressId ?? guest.defaultAddressId,
    wishlist: [...new Set([...guest.wishlist, ...saved.wishlist])],
    recent: [...new Set([...guest.recent, ...saved.recent])].slice(0, 10),
  };
}
