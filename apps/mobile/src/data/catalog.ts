// DEMO seed catalogue. Synthetic products, not approved medicines or real manufacturer goods.
// Mirrors the backend seed; the UI reads it only through src/services/api.ts.
import type { Dye } from '@/theme';

export type World = 'care' | 'jhula';
export type JhulaForm = 'jhulaArch' | 'jhulaBeam' | 'jhulaRound';
export type Form = 'bottle' | 'dropper' | 'jar' | 'pouch' | 'box' | 'tube' | 'bar' | JhulaForm;

/** DEMO swing details. Each idol size is its own product; `model` groups the sizes. */
export type JhulaSpecs = { model: string; size: number; idolUpTo: string; dimensions: string; seat: string; finish: string; inBox: string; care: string };

export type Category = {
  id: string;
  name: string;
  description: string;
  dye: Dye;
  form: Form;
  featured: boolean;
  world: World;
};

export type Product = {
  id: string;
  sku: string;
  categoryId: string;
  name: string;
  brand: string;
  form: Form;
  pack: string;
  mrp: number; // paise
  price: number; // paise
  stock: number;
  gstRate: number;
  hsn: string;
  ingredients: string[];
  shortDescription: string;
  rating: number; // sample data
  ratingCount: number; // sample data
  popularity: number;
  isNew: boolean;
  prescriptionRequired: boolean;
  medicalSupervision: boolean;
  weightGrams: number;
  world: World;
  specs?: JhulaSpecs;
};

type Seed = [name: string, form: Form, pack: string, mrp: number, off: number, ingredients: string];
type CatSeed = [id: string, name: string, description: string, dye: Dye, form: Form, featured: boolean, products: Seed[]];

const SEED: CatSeed[] = [
  ['immunity', 'Immunity & Wellness', 'General wellness and immunity-support catalogue.', 'leaf', 'jar', true, [
    ['Amla Tulsi Herbal Jam', 'jar', '500 g', 425, 10, 'Amla, Tulsi, Jaggery, Ghee'],
    ['Giloy Ghan Vati', 'jar', '60 tablets', 299, 0, 'Giloy extract'],
    ['Haldi Ashwagandha Blend', 'pouch', '100 g', 349, 15, 'Haldi, Ashwagandha'],
    ['Tulsi Drops', 'dropper', '30 ml', 199, 5, 'Panchang Tulsi'],
    ['Daily Rasayana Granules', 'jar', '250 g', 549, 20, 'Amla, Shatavari, Mulethi'],
  ]],
  ['digestive', 'Digestive Health', 'Traditional digestive wellness formulations.', 'gold', 'pouch', true, [
    ['Triphala Churna', 'pouch', '100 g', 149, 0, 'Amalaki, Bibhitaki, Haritaki'],
    ['Hingvashtak Churna', 'pouch', '60 g', 165, 10, 'Hing, Saunth, Pippali, Jeera'],
    ['Ajwain Arka', 'bottle', '200 ml', 225, 0, 'Ajwain'],
    ['Avipattikar Tablets', 'jar', '60 tablets', 260, 12, 'Trikatu, Triphala, Lavang'],
    ['Jeera Saunf Mukhwas', 'box', '150 g', 120, 0, 'Jeera, Saunf, Ajwain'],
  ]],
  ['joint', 'Joint & Bone Care', 'Products marketed for joint and bone wellness.', 'bark', 'bottle', false, [
    ['Mahanarayan Taila', 'bottle', '100 ml', 310, 10, 'Til taila, Bala, Ashwagandha'],
    ['Shallaki Tablets', 'jar', '60 tablets', 399, 15, 'Shallaki extract'],
    ['Nirgundi Massage Oil', 'bottle', '200 ml', 449, 0, 'Nirgundi, Til taila'],
    ['Joint Comfort Balm', 'tube', '50 g', 199, 10, 'Gandhapura taila, Karpoor'],
    ['Asthi Churna', 'pouch', '100 g', 275, 0, 'Hadjod, Arjuna, Shankh bhasma'],
  ]],
  ['hair', 'Hair Care', 'Herbal oils, shampoos and hair-care products.', 'neem', 'dropper', true, [
    ['Bhringraj Hair Oil', 'bottle', '200 ml', 395, 20, 'Bhringraj, Amla, Coconut oil'],
    ['Neem Reetha Shampoo', 'tube', '200 ml', 299, 10, 'Neem, Reetha, Shikakai'],
    ['Onion Kalonji Hair Serum', 'dropper', '50 ml', 449, 15, 'Onion, Kalonji, Argan oil'],
    ['Amla Shikakai Hair Pack', 'pouch', '100 g', 180, 0, 'Amla, Shikakai, Methi'],
    ['Hibiscus Conditioner', 'tube', '150 ml', 275, 5, 'Hibiscus, Aloe vera'],
  ]],
  ['skin', 'Skin Care', 'Herbal creams, cleansers and skin-care products.', 'madder', 'tube', true, [
    ['Kumkumadi Face Oil', 'dropper', '15 ml', 799, 15, 'Kesar, Manjistha, Til taila'],
    ['Ubtan Face Wash', 'tube', '100 ml', 249, 10, 'Haldi, Chandan, Besan'],
    ['Aloe Neem Gel', 'tube', '100 g', 199, 0, 'Aloe vera, Neem'],
    ['Chandan Day Cream', 'jar', '50 g', 499, 20, 'Chandan, Haldi, Shea butter'],
    ['Rose Water Toner', 'bottle', '100 ml', 220, 0, 'Rose distillate'],
  ]],
  ['stress', 'Stress & Relaxation', 'Relaxation and general wellness products.', 'indigo', 'dropper', false, [
    ['Ashwagandha Root Tablets', 'jar', '60 tablets', 349, 10, 'Ashwagandha root'],
    ['Brahmi Infusion', 'box', '20 bags', 240, 0, 'Brahmi, Tulsi, Lemongrass'],
    ['Lavender Shirodhara Oil', 'bottle', '100 ml', 425, 15, 'Lavender, Til taila'],
    ['Jatamansi Drops', 'dropper', '30 ml', 330, 0, 'Jatamansi'],
    ['Shankhpushpi Syrup', 'bottle', '200 ml', 210, 5, 'Shankhpushpi, Brahmi'],
  ]],
  ['sleep', 'Sleep & Wellness', 'Products marketed for sleep-related wellness.', 'indigo', 'box', false, [
    ['Night Calm Herbal Tea', 'box', '20 bags', 275, 10, 'Chamomile, Brahmi, Jatamansi'],
    ['Tagar Tablets', 'jar', '60 tablets', 310, 0, 'Tagar root'],
    ['Foot Massage Ghrita', 'jar', '50 g', 399, 15, 'Ghee, Kansa bowl infused'],
    ['Pillow Mist', 'bottle', '50 ml', 299, 0, 'Lavender, Vetiver'],
    ['Haldi Doodh Mix', 'pouch', '100 g', 199, 10, 'Haldi, Saunth, Elaichi'],
  ]],
  ['women', "Women's Wellness", "Women's general wellness products.", 'madder', 'bottle', true, [
    ['Shatavari Granules', 'jar', '200 g', 399, 10, 'Shatavari, Mishri'],
    ['Lodhra Tablets', 'jar', '60 tablets', 299, 0, 'Lodhra'],
    ['Ashokarishta', 'bottle', '450 ml', 245, 5, 'Ashoka bark, Dhataki'],
    ['Kesar Milk Masala', 'pouch', '100 g', 349, 15, 'Kesar, Badam, Elaichi'],
    ['Wellness Tea for Her', 'box', '20 bags', 265, 0, 'Shatavari, Rose, Tulsi'],
  ]],
  ['men', "Men's Wellness", "Men's general wellness products.", 'bark', 'jar', false, [
    ['Shilajit Resin', 'jar', '20 g', 899, 20, 'Purified Shilajit'],
    ['Gokshura Tablets', 'jar', '60 tablets', 325, 10, 'Gokshura'],
    ['Safed Musli Powder', 'pouch', '100 g', 449, 0, 'Safed Musli'],
    ['Kesari Kalp', 'jar', '500 g', 525, 15, 'Amla, Kesar, Ghee'],
    ['Charcoal Neem Face Wash', 'tube', '100 ml', 199, 0, 'Activated charcoal, Neem'],
  ]],
  ['respiratory', 'Respiratory Wellness', 'Traditional respiratory wellness catalogue.', 'leaf', 'bottle', false, [
    ['Vasaka Syrup', 'bottle', '200 ml', 185, 0, 'Vasaka, Mulethi, Tulsi'],
    ['Sitopaladi Churna', 'pouch', '50 g', 140, 10, 'Mishri, Vanshlochan, Pippali'],
    ['Steam Inhalation Drops', 'dropper', '10 ml', 160, 0, 'Pudina, Nilgiri, Ajwain'],
    ['Kadha Mix', 'pouch', '100 g', 199, 15, 'Tulsi, Dalchini, Saunth, Kali mirch'],
    ['Mulethi Lozenges', 'box', '30 lozenges', 99, 0, 'Mulethi, Shahad'],
  ]],
  ['liver', 'Liver & Metabolic Wellness', 'General metabolic wellness catalogue.', 'neem', 'jar', false, [
    ['Bhumi Amla Tablets', 'jar', '60 tablets', 280, 10, 'Bhumi Amla'],
    ['Punarnava Arka', 'bottle', '200 ml', 210, 0, 'Punarnava'],
    ['Kutki Churna', 'pouch', '50 g', 250, 0, 'Kutki'],
    ['Aloe Amla Juice', 'bottle', '1 L', 299, 20, 'Aloe vera, Amla'],
    ['Detox Herbal Tea', 'box', '20 bags', 230, 5, 'Kalmegh, Punarnava, Pudina'],
  ]],
  ['heart', 'Heart Wellness', 'General cardiovascular wellness catalogue.', 'madder', 'jar', false, [
    ['Arjuna Bark Tablets', 'jar', '60 tablets', 349, 10, 'Arjuna bark'],
    ['Arjuna Tea', 'box', '20 bags', 240, 0, 'Arjuna, Dalchini'],
    ['Lahsun Capsules', 'jar', '60 capsules', 299, 15, 'Lahsun extract'],
    ['Pushkarmool Churna', 'pouch', '50 g', 220, 0, 'Pushkarmool'],
    ['Flaxseed Mukhwas', 'box', '150 g', 150, 0, 'Alsi, Saunf, Til'],
  ]],
  ['diabetes', 'Diabetes Care', 'Sensitive category requiring regulatory review.', 'indigo', 'jar', false, [
    ['Karela Jamun Juice', 'bottle', '1 L', 299, 10, 'Karela, Jamun, Amla'],
    ['Gudmar Tablets', 'jar', '60 tablets', 325, 0, 'Gudmar'],
    ['Methi Dana Churna', 'pouch', '100 g', 160, 0, 'Methi'],
    ['Vijaysar Tumbler Chips', 'pouch', '100 g', 349, 15, 'Vijaysar wood'],
    ['Jamun Seed Powder', 'pouch', '100 g', 199, 5, 'Jamun guthli'],
  ]],
  ['weight', 'Weight Management', 'Herbal wellness and lifestyle products.', 'gold', 'box', false, [
    ['Garcinia Tablets', 'jar', '60 tablets', 499, 20, 'Vrikshamla'],
    ['Green Tea with Tulsi', 'box', '25 bags', 225, 10, 'Green tea, Tulsi'],
    ['Medohar Churna', 'pouch', '100 g', 260, 0, 'Triphala, Trikatu, Musta'],
    ['Apple Cider Vinegar', 'bottle', '500 ml', 349, 15, 'Apple cider vinegar, Mother'],
    ['Udvartana Powder', 'pouch', '200 g', 299, 0, 'Kulattha, Triphala, Vacha'],
  ]],
  ['oils', 'Ayurvedic Oils', 'Traditional massage and external-use oils.', 'gold', 'bottle', true, [
    ['Ksheerabala Taila', 'bottle', '200 ml', 360, 10, 'Bala, Milk, Til taila'],
    ['Anu Taila Nasal Oil', 'dropper', '10 ml', 120, 0, 'Til taila, Jeevanti'],
    ['Kansa Abhyanga Oil', 'bottle', '200 ml', 525, 15, 'Til taila, Haldi, Manjistha'],
    ['Eladi Coconut Oil', 'bottle', '200 ml', 299, 0, 'Coconut oil, Elaichi'],
    ['Pinda Taila', 'bottle', '100 ml', 275, 5, 'Manjistha, Sariva, Beeswax'],
  ]],
  ['powders', 'Herbal Powders', 'Churna and herbal powder products.', 'neem', 'pouch', true, [
    ['Ashwagandha Churna', 'pouch', '100 g', 199, 10, 'Ashwagandha root'],
    ['Moringa Leaf Powder', 'pouch', '100 g', 175, 0, 'Moringa leaf'],
    ['Amla Churna', 'pouch', '100 g', 120, 0, 'Amla'],
    ['Haldi Powder (Lakadong)', 'pouch', '200 g', 249, 15, 'Lakadong haldi'],
    ['Shatavari Churna', 'pouch', '100 g', 230, 5, 'Shatavari'],
  ]],
  ['tablets', 'Herbal Tablets', 'Ayurvedic tablet formulations.', 'leaf', 'jar', false, [
    ['Triphala Guggulu', 'jar', '60 tablets', 260, 10, 'Triphala, Guggulu'],
    ['Chandraprabha Vati', 'jar', '60 tablets', 280, 0, 'Shilajit, Guggulu, Vacha'],
    ['Kaishore Guggulu', 'jar', '60 tablets', 290, 0, 'Guduchi, Triphala, Guggulu'],
    ['Neem Ghan Vati', 'jar', '60 tablets', 199, 5, 'Neem extract'],
    ['Sanjivani Vati', 'jar', '40 tablets', 175, 0, 'Vidang, Saunth, Pippali'],
  ]],
  ['juices', 'Herbal Juices & Tonics', 'Liquid wellness formulations.', 'leaf', 'bottle', false, [
    ['Amla Juice', 'bottle', '1 L', 249, 15, 'Amla'],
    ['Giloy Juice', 'bottle', '1 L', 275, 10, 'Giloy'],
    ['Aloe Vera Juice', 'bottle', '1 L', 225, 0, 'Aloe vera'],
    ['Draksharishta', 'bottle', '450 ml', 210, 0, 'Draksha, Dhataki'],
    ['Wheatgrass Juice', 'bottle', '500 ml', 299, 20, 'Wheatgrass'],
  ]],
  ['teas', 'Herbal Teas', 'Herbal infusions and wellness beverages.', 'gold', 'box', true, [
    ['Tulsi Ginger Tea', 'box', '25 bags', 199, 10, 'Tulsi, Saunth'],
    ['Masala Kadha Tea', 'box', '25 bags', 225, 15, 'Dalchini, Lavang, Kali mirch'],
    ['Hibiscus Rose Tea', 'pouch', '50 g', 275, 0, 'Hibiscus, Rose'],
    ['Lemongrass Mint Tea', 'box', '25 bags', 199, 0, 'Lemongrass, Pudina'],
    ['Kashmiri Kahwa', 'pouch', '50 g', 349, 20, 'Green tea, Kesar, Badam, Elaichi'],
  ]],
  ['personal', 'Personal Care', 'Herbal soaps, toothpaste and hygiene products.', 'bark', 'bar', true, [
    ['Neem Tulsi Soap', 'bar', '125 g', 99, 0, 'Neem, Tulsi, Coconut oil'],
    ['Haldi Chandan Soap', 'bar', '125 g', 120, 10, 'Haldi, Chandan'],
    ['Dant Manjan', 'jar', '100 g', 110, 0, 'Babool, Lavang, Pudina'],
    ['Herbal Toothpaste', 'tube', '150 g', 145, 5, 'Neem, Babool, Lavang'],
    ['Kumkumadi Bathing Bar', 'bar', '100 g', 175, 15, 'Kesar, Manjistha'],
  ]],
];

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const PERSONAL_CARE_FORMS: Form[] = ['bar', 'tube'];

const CARE_CATEGORIES: Category[] = SEED.map(([id, name, description, dye, form, featured]) => ({ id, name, description, dye, form, featured, world: 'care' }));

const CARE_PRODUCTS: Product[] = SEED.flatMap(([catId, , , , , , items], ci) =>
  items.map(([name, form, pack, mrpR, off, ing], i): Product => {
    const h = hash(name);
    const mrp = mrpR * 100;
    const personal = catId === 'personal' || (catId === 'skin' && PERSONAL_CARE_FORMS.includes(form)) || catId === 'hair';
    const stockRoll = h % 23;
    return {
      id: `${catId}-${i + 1}`,
      sku: `GPC-${String(ci + 1).padStart(2, '0')}${String(i + 1).padStart(2, '0')}`,
      categoryId: catId,
      name,
      brand: 'Gopi Prem Ayurveda',
      form,
      pack,
      mrp,
      price: Math.round((mrp * (100 - off)) / 10000) * 100,
      stock: stockRoll === 0 ? 0 : stockRoll < 3 ? 3 : 20 + (h % 80),
      gstRate: personal ? 18 : 5,
      hsn: personal ? '3305' : '3004',
      ingredients: ing.split(', '),
      shortDescription: `A traditional-style ${pack} preparation from the ${SEED[ci][1]} range.`,
      rating: 3.8 + ((h % 11) / 10),
      ratingCount: 12 + (h % 340),
      popularity: h % 1000,
      isNew: i === 4 || h % 9 === 0,
      prescriptionRequired: catId === 'tablets' && i === 1,
      medicalSupervision: catId === 'diabetes' || catId === 'heart',
      weightGrams: 100 + (h % 900),
      world: 'care',
    };
  }),
);

// DEMO jhulas. Prices, sizes, dimensions and weights are placeholders until the maker supplies them.
type Swing = [model: string, name: string, shape: 'arch' | 'beam' | 'round', sizes: number[], basePrice: number];
const SWINGS: Swing[] = [
  ['vrindavan', 'Vrindavan Arch Jhula', 'arch', [2, 3, 4], 3899],
  ['nandgaon', 'Nandgaon Arch Jhula', 'arch', [1, 2, 3], 2499],
  ['kadamb', 'Kadamb Beam Jhula', 'beam', [1, 2, 3], 2499],
  ['yamuna', 'Yamuna Beam Jhula', 'beam', [3, 4, 5], 4199],
  ['gokul', 'Gokul Round Jhula', 'round', [2, 3, 4], 3099],
  ['barsana', 'Barsana Round Jhula', 'round', [0, 1, 2], 1899],
];
const SHAPES = { arch: ['jhulaArch', 'Arch jhulas', 'madder'], beam: ['jhulaBeam', 'Beam jhulas', 'gold'], round: ['jhulaRound', 'Round jhulas', 'indigo'] } as const;

const JHULA_CATEGORIES: Category[] = Object.entries(SHAPES).map(([id, [form, name, dye]]) => ({
  id: `jhula-${id}`,
  name,
  description: `Gold plated swings for Laddu Gopal with ${id === 'arch' ? 'an arched' : id === 'beam' ? 'a straight beam' : 'a rounded'} top.`,
  dye,
  form,
  featured: true,
  world: 'jhula',
}));

const JHULA_PRODUCTS: Product[] = SWINGS.flatMap(([model, name, shape, sizes, base], i) =>
  sizes.map((size, k): Product => {
    const h = hash(model);
    const price = (base + k * 400) * 100;
    return {
      id: `jh-${model}-${size}`,
      sku: `GPJ-${String(i + 1).padStart(2, '0')}${String(size).padStart(2, '0')}`,
      categoryId: `jhula-${shape}`,
      name,
      brand: 'Gopi Prem Jhula',
      form: SHAPES[shape][0],
      pack: `Size No. ${size}`,
      mrp: price + (i % 2 ? 0 : 50000),
      price,
      stock: 4 + ((h + size) % 12),
      gstRate: 18,
      hsn: 'To be supplied',
      ingredients: [],
      shortDescription: `A gold plated swing for a Laddu Gopal of size No. ${size}, with seat and cushion. The idol is not included.`,
      rating: 4.3 + ((h % 6) / 10),
      ratingCount: 18 + (h % 120),
      popularity: 400 + (h % 500) - k,
      isNew: i >= 4,
      prescriptionRequired: false,
      medicalSupervision: false,
      weightGrams: 900 + size * 300,
      world: 'jhula',
      specs: {
        model,
        size,
        idolUpTo: `${2 + size * 0.5} in`,
        dimensions: `${8 + size * 2} × ${6 + size} in`,
        seat: `${2.5 + size} × ${2 + size * 0.7} in`.replace(/(\d\.\d)\d+/g, '$1'),
        finish: 'Gold plated brass',
        inBox: 'Frame, seat, cushion, chains',
        care: 'Wipe with a dry, soft cloth',
      },
    };
  }),
);

export const CATEGORIES: Category[] = [...CARE_CATEGORIES, ...JHULA_CATEGORIES];
export const PRODUCTS: Product[] = [...CARE_PRODUCTS, ...JHULA_PRODUCTS];

/** Listings show a swing once, not once per idol size: keeps the middle size of each model, in list order. */
export function onePerModel(list: Product[]): Product[] {
  const middle = new Map<string, string>();
  for (const [model, , , sizes] of SWINGS) {
    const have = sizes.filter((n) => list.some((p) => p.id === `jh-${model}-${n}`));
    if (have.length) middle.set(model, `jh-${model}-${have[Math.floor(have.length / 2)]}`);
  }
  return list.filter((p) => !p.specs || middle.get(p.specs.model) === p.id);
}
