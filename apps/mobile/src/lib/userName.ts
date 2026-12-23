/** Older demo sign-ins saved the placeholder "Guest shopper"; treat it as no name. */
export const realName = (name?: string | null) => (name && name.trim() !== 'Guest shopper' ? name.trim() : '');
export const firstName = (name?: string | null) => realName(name).split(/\s+/)[0] ?? '';
export const initials = (name?: string | null) =>
  realName(name)
    .split(/\s+/)
    .map((w) => w[0] ?? '')
    .slice(0, 2)
    .join('')
    .toUpperCase();
