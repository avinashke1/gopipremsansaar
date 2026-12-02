// Client state, persisted on device. Server-owned data (orders, addresses, auth) moves to the API in the backend milestone.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { PRODUCTS } from '@/data/catalog';

export type User = { name: string; phone: string; email?: string };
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
  address: Address;
  demo: true;
};

// Mock courier: advances one stage every 2 minutes so demos show movement.
export const mockStage = (o: Order, now = Date.now()) =>
  Math.min(TRACKING_STAGES.length - 1, Math.floor((now - Date.parse(o.createdAt)) / 120000));

export const TRACKING_STAGES = ['Order confirmed', 'Preparing order', 'Packed', 'Picked up', 'In transit', 'Destination hub', 'Out for delivery', 'Delivered'];

type State = {
  onboarded: boolean;
  user: User | null;
  pin: string | null;
  cart: Record<string, number>;
  wishlist: string[];
  recent: string[];
  searches: string[];
  addresses: Address[];
  defaultAddressId: string | null;
  orders: Order[];
  whatsappOptIn: boolean;

  setOnboarded: () => void;
  signIn: (u: User) => void;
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
};

const MAX_QTY = 10;

export const useApp = create<State>()(
  persist(
    (set, get) => ({
      onboarded: false,
      user: null,
      pin: null,
      cart: {},
      wishlist: [],
      recent: [],
      searches: [],
      addresses: [],
      defaultAddressId: null,
      orders: [],
      whatsappOptIn: false,

      setOnboarded: () => set({ onboarded: true }),
      signIn: (user) => set({ user }),
      signOut: () => set({ user: null }),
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
          id: String(now.getTime()),
          number: `OJC-DEMO-${String(now.getTime()).slice(-6)}`,
          createdAt: now.toISOString(),
          demo: true,
        };
        set((s) => ({ orders: [order, ...s.orders], cart: {} }));
        return order;
      },
      setWhatsapp: (whatsappOptIn) => set({ whatsappOptIn }),
    }),
    { name: 'ojasvya-app', storage: createJSONStorage(() => AsyncStorage), version: 1 },
  ),
);

export const cartCount = (cart: Record<string, number>) => Object.values(cart).reduce((a, b) => a + b, 0);
