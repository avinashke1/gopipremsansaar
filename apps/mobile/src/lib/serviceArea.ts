// Where we deliver for now. The app and the server both use this, so they can't disagree.
// Delhi 110, Faridabad/Palwal 121, Gurugram 122, Ghaziabad/Noida/Greater Noida 201, Mathura district (with Vrindavan) 281.
export const AREA_MESSAGE = 'We deliver only in Mathura and Delhi NCR for now';
export const isServiceable = (pin: string) => /^(110|121|122|201|281)\d{3}$/.test(pin);
