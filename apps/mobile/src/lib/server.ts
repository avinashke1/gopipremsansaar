// The one way the app talks to the shop server.
import * as SecureStore from 'expo-secure-store';

// localhost reaches the laptop through `adb reverse`; set EXPO_PUBLIC_API_URL at build time for anything else.
export const API = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000';

const KEY = 'session';
export const setToken = (t: string | null) => (t ? SecureStore.setItemAsync(KEY, t) : SecureStore.deleteItemAsync(KEY));

export class ServerError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

export async function api<T = unknown>(path: string, opts: { method?: string; body?: unknown; text?: boolean } = {}): Promise<T> {
  const token = await SecureStore.getItemAsync(KEY);
  let res: Response;
  const gaveUp = new AbortController();
  const timer = setTimeout(() => gaveUp.abort(), API.startsWith('https') ? 90000 : 20000);
  try {
    res = await fetch(API + path, {
      method: opts.method ?? (opts.body === undefined ? 'GET' : 'POST'),
      headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(opts.body !== undefined && { 'Content-Type': 'application/json' }) },
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
      signal: gaveUp.signal,
    });
  } catch {
    throw new ServerError('Cannot reach the shop server. Please try again.', 0);
  } finally {
    clearTimeout(timer);
  }
  const body = await res.text();
  if (res.ok) return (opts.text ? body : body ? JSON.parse(body) : undefined) as T;
  let message = 'Something went wrong. Please try again.';
  try {
    message = JSON.parse(body).message ?? message;
  } catch {
    // not JSON
  }
  throw new ServerError(message, res.status);
}
