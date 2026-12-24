// Account and order calls: ask the server, then update what the screens show.
import { api, ServerError, setToken } from '@/lib/server';
import { useApp, type Order, type User } from '@/store/app';

type ServerUser = { name: string; phone: string; email?: string; gender?: User['gender']; photo?: string };

// Every field is written, so one removed on the server is removed here too.
const local = (u: ServerUser): User => ({ name: u.name, phone: u.phone, email: u.email, gender: u.gender, photo: u.photo });

function show(u: ServerUser) {
  useApp.getState().updateUser(local(u));
}

async function start(res: { token: string; user: ServerUser }) {
  await setToken(res.token);
  useApp.getState().signIn(local(res.user));
  await refreshOrders().catch(() => {});
}

export const login = async (phone: string, password: string) => start(await api('/auth/login', { body: { phone, password } }));
export const register = async (body: { name: string; phone: string; password: string; email?: string; gender?: string }) => start(await api('/auth/register', { body }));

async function forget() {
  await setToken(null);
  useApp.getState().signOut();
}

export async function logout() {
  await api('/auth/logout', { method: 'POST' }).catch(() => {});
  await forget();
}

export async function deleteAccount() {
  await api('/me', { method: 'DELETE' });
  const phone = useApp.getState().user?.phone;
  await forget();
  if (phone) useApp.getState().forgetAccount(phone);
}

/** A session the server no longer accepts signs this phone out too. */
export async function refreshOrders() {
  if (!useApp.getState().user) return;
  try {
    const orders = await api<Order[]>('/orders');
    const phone = useApp.getState().user?.phone;
    useApp.getState().setOrders(orders.map((o) => ({ ...o, phone })));
    show(await api<ServerUser>('/me'));
  } catch (e) {
    if (e instanceof ServerError && e.status === 401) await forget();
    else throw e;
  }
}

export const saveProfile = async (patch: { name?: string; email?: string; gender?: string }) => show(await api('/me', { method: 'PATCH', body: patch }));

/** The server checks the picture before storing it; a refused one throws with the reason. */
export const savePhoto = async (base64: string | null) => show(await api('/me/photo', { body: { data: base64 } }));
