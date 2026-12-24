// The delivery address from where the phone is. Only asked for on the address form; every field stays editable.
import * as Location from 'expo-location';

export type Found = { line1: string; locality: string; city: string; state: string; pin: string };

/** null when permission is refused, location is off, or no address comes back. */
export async function findAddress(): Promise<Found | null> {
  try {
    const { granted } = await Location.requestForegroundPermissionsAsync();
    if (!granted) return null;
    const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High, mayShowUserSettingsDialog: false });
    const [a] = await Location.reverseGeocodeAsync(coords);
    if (!a) return null;
    const line1 = [a.name, a.street].filter((x, i, all) => x && all.indexOf(x) === i && !/^[A-Z0-9]{4}\+[A-Z0-9]{2,}/.test(x)).join(', ');
    return { line1, locality: a.district ?? a.subregion ?? '', city: a.city ?? a.subregion ?? '', state: a.region ?? '', pin: (a.postalCode ?? '').replace(/\D/g, '') };
  } catch {
    return null;
  }
}
