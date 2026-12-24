// Real product photos (from design_images). Keyed by product id, or by variant group for every size.
// Anything without a photo keeps its drawn packshot. Kept out of catalog.ts, which node tests import.
import type { ImageSourcePropType } from 'react-native';

import { API } from '@/lib/server';

import type { Product } from './catalog';

const PHOTOS: Record<string, ImageSourcePropType[]> = {
  'gc-gopal': [require('../../assets/products/gopal-1.jpg'), require('../../assets/products/gopal-2.jpg'), require('../../assets/products/gopal-sizes.jpg')],
  'gc-kanthi-v0': [require('../../assets/products/kanthi-single.jpg')],
  'gc-kanthi-v1': [require('../../assets/products/kanthi-double-2.jpg'), require('../../assets/products/kanthi-double-1.jpg')],
  'gc-winter-wool': [require('../../assets/products/poshak-wool.jpg')],
  'gc-winter-gota': [require('../../assets/products/poshak-gota.jpg')],
  'gc-shringar-set': [require('../../assets/products/shringar-set.jpg')],
};

/** The server's photos when it sent a list (even an empty one); the bundled ones only before the first sync. */
export const photosOf = (p: Product) => {
  if (p.photos) return p.photos.length ? p.photos.map((path): ImageSourcePropType => ({ uri: API + path })) : undefined;
  return PHOTOS[p.id] ?? (p.variant ? PHOTOS[`gc-${p.variant.group}`] : undefined);
};
