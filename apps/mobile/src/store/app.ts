// Client state, persisted on device. Server-owned data (orders, addresses, auth) moves to the API in the backend milestone.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { useShallow } from 'zustand/react/shallow';
import { createJSONStorage, persist } from 'zustand/middleware';

import { PRODUCTS, type World } from '@/data/catalog';
import { emptyPersonal, mergePersonal, ownOrders, stampOrders, type Personal } from '@/lib/account';
import { isClean } from '@/lib/profanity';
import { hasBought, reviewKey, validStars, type Review } from '@/lib/reviews';

export type Payment = 'phonepe' | 'qr';
export type Gender = 'female' | 'male';
export type User = { name: string; phone: string; email?: string; photo?: string; payment?: Payment; gender?: Gender };
export type Address = {
  id: string;
  label: string;
  name: string;
  phone: string;
  line1: string;
  locality: string;
  city: string;
  state: string;
  pin: string;
  instructions?: string;
};
export type OrderLine = { productId: string; name: string; qty: number; price: number; mrp: number; gstRate: number };
export type Order = {
  id: string;
  number: string;
  createdAt: string;
  lines: OrderLine[];
  total: number;
  payment: 'phonepe' | 'qr';
  phone?: string; // the account that bought it
  address: Address;
  demo: true;
};

// Mock courier: advances one stage every 2 minutes so demos show movement.
export const mockStage = (o: Order, now = Date.now()) =>
  Math.min(TRACKING_STAGES.length - 1, Math.floor((now - Date.parse(o.createdAt)) / 120000));

export const TRACKING_STAGES = ['Order confirmed', 'Preparing order', 'Packed', 'Picked up', 'In transit', 'Destination hub', 'Out for delivery', 'Delivered'];

type State = {
  onboarded: boolean;
  lastWorld: World; // which shop the dock returns to
  idolSize: number | null; // the shopper's Laddu Gopal size
  user: User | null;
  profiles: Record<string, User>; // by phone, so a profile survives sign-out
  saved: Record<string, Personal<Address>>; // signed-out accounts' addresses and lists, by phone
  pin: string | null;
  cart: Record<string, number>;
  wishlist: string[];
  recent: string[];
  searches: string[];
  addresses: Address[];
  defaultAddressId: string | null;
  orders: Order[];
  whatsappOptIn: boolean;
  reviews: Review[];

  setOnboarded: () => void;
  setWorld: (w: World) => void;
  setIdolSize: (n: number | null) => void;
  signIn: (u: User) => void;
  updateUser: (patch: Partial<User>) => void;
  signOut: () => void;
  setPin: (pin: string) => void;
  setQty: (id: string, qty: number) => void;
  addToCart: (id: string, qty?: number) => void;
  reorder: (o: Order) => void;
  toggleWish: (id: string) => void;
  viewed: (id: string) => void;
  searched: (q: string) => void;
  clearSearches: () => void;
  saveAddress: (a: Address) => void;
  removeAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  placeOrder: (o: Omit<Order, 'id' | 'number' | 'createdAt' | 'demo'>) => Order;
  setWhatsapp: (v: boolean) => void;
  lang: 'en' | 'hi'; // screens only; stored data and the invoice stay English
  setLang: (lang: 'en' | 'hi') => void;
  addReview: (productId: string, stars: number, text: string) => boolean; // false when not allowed
};

const MAX_QTY = 10;
const personal = (s: State): Personal<Address> => ({ addresses: s.addresses, defaultAddressId: s.defaultAddressId, wishlist: s.wishlist, recent: s.recent });

export const useApp = create<State>()(
  persist(
    (set, get) => ({
      onboarded: false,
      lastWorld: 'care',
      idolSize: null,
      user: null,
      profiles: {},
      saved: {},
      pin: null,
      cart: {},
      wishlist: [],
      recent: [],
      searches: [],
      addresses: [],
      defaultAddressId: null,
      orders: [],
      whatsappOptIn: false,
      reviews: [],

      setOnboarded: () => set({ onboarded: true }),
      setWorld: (lastWorld) => set({ lastWorld }),
      setIdolSize: (idolSize) => set({ idolSize }),
      // Signing in again restores the saved profile; anything typed now (a new name) wins over it.
      signIn: (u) => set((s) => {
        const user = { ...s.profiles[u.phone], ...u, name: u.name || s.profiles[u.phone]?.name || '' };
        const saved = { ...s.saved };
        // Switching numbers without signing out: put the first account's things away, not into the second.
        const switching = s.user && s.user.phone !== u.phone;
        if (switching) saved[s.user!.phone] = personal(s);
        const mine = mergePersonal(switching ? emptyPersonal<Address>() : personal(s), saved[u.phone]);
        delete saved[u.phone];
        return { user, profiles: { ...s.profiles, [u.phone]: user }, saved, orders: stampOrders(s.orders, switching ? s.user!.phone : u.phone), ...mine };
      }),
      updateUser: (patch) => set((s) => {
        if (!s.user) return {};
        const user = { ...s.user, ...patch };
        return { user, profiles: { ...s.profiles, [user.phone]: user } };
      }),
      signOut: () => set((s) => (s.user
        ? { user: null, profiles: { ...s.profiles, [s.user.phone]: s.user }, saved: { ...s.saved, [s.user.phone]: personal(s) }, orders: stampOrders(s.orders, s.user.phone), ...emptyPersonal<Address>() }
        : {})),
      setPin: (pin) => set({ pin }),
      setQty: (id, qty) =>
        set((s) => {
          const cart = { ...s.cart };
          if (qty <= 0) delete cart[id];
          else cart[id] = Math.min(qty, MAX_QTY);
          return { cart };
        }),
      addToCart: (id, qty = 1) => get().setQty(id, (get().cart[id] ?? 0) + qty),
      // Puts a past order back in the cart; skips sold-out lines and never exceeds stock.
      reorder: (o) =>
        o.lines.forEach((l) => {
          const stock = PRODUCTS.find((p) => p.id === l.productId)?.stock ?? 0;
          const room = Math.min(stock, MAX_QTY) - (get().cart[l.productId] ?? 0);
          if (room > 0) get().addToCart(l.productId, Math.min(l.qty, room));
        }),
      toggleWish: (id) => set((s) => ({ wishlist: s.wishlist.includes(id) ? s.wishlist.filter((x) => x !== id) : [id, ...s.wishlist] })),
      viewed: (id) => set((s) => ({ recent: [id, ...s.recent.filter((x) => x !== id)].slice(0, 10) })),
      searched: (q) => set((s) => ({ searches: [q, ...s.searches.filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 6) })),
      clearSearches: () => set({ searches: [] }),
      saveAddress: (a) =>
        set((s) => ({
          addresses: [a, ...s.addresses.filter((x) => x.id !== a.id)],
          defaultAddressId: s.defaultAddressId ?? a.id,
          pin: s.pin ?? a.pin,
        })),
      removeAddress: (id) =>
        set((s) => {
          const addresses = s.addresses.filter((x) => x.id !== id);
          return { addresses, defaultAddressId: s.defaultAddressId === id ? (addresses[0]?.id ?? null) : s.defaultAddressId };
        }),
      setDefaultAddress: (id) => set((s) => ({ defaultAddressId: id, pin: s.addresses.find((a) => a.id === id)?.pin ?? s.pin })),
      placeOrder: (o) => {
        const now = new Date();
        const order: Order = {
          ...o,
          phone: get().user?.phone,
          id: String(now.getTime()),
          number: `GPS-DEMO-${String(now.getTime()).slice(-6)}`,
          createdAt: now.toISOString(),
          demo: true,
        };
        set((s) => ({ orders: [order, ...s.orders], cart: {} }));
        return order;
      },
      lang: 'en',
      setLang: (lang) => set({ lang }),
      setWhatsapp: (whatsappOptIn) => set({ whatsappOptIn }),
      addReview: (productId, stars, text) => {
        const { user, orders, reviews } = get();
        const key = reviewKey(productId);
        if (!user || !validStars(stars) || !isClean(text) || !hasBought(orders, user.phone, key, (o) => mockStage(o) === TRACKING_STAGES.length - 1)) return false;
        const review: Review = { key, phone: user.phone, name: isClean(user.name) ? user.name : '', stars, text: text.trim().slice(0, 500), createdAt: new Date().toISOString() };
        // One review per buyer and product; posting again replaces it.
        set({ reviews: [review, ...reviews.filter((r) => !(r.key === key && r.phone === user.phone))] });
        return true;
      },
    }),
    { name: 'ojasvya-app', storage: createJSONStorage(() => AsyncStorage), version: 1 },
  ),
);

export const cartCount = (cart: Record<string, number>) => Object.values(cart).reduce((a, b) => a + b, 0);

/** The signed-in account's orders; none when signed out. */
export const useMyOrders = () => useApp(useShallow((s) => ownOrders(s.orders, s.user?.phone)));
