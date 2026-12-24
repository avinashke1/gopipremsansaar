// DEMO seed catalogue. Synthetic products, not approved medicines or real manufacturer goods.
// Mirrors the backend seed; the UI reads it only through src/services/api.ts.
import type { Dye } from '@/theme';

export type World = 'care' | 'jhula' | 'collection';
export type JhulaForm = 'jhulaArch' | 'jhulaBeam' | 'jhulaRound';
export type DevotionalForm = 'mala' | 'counter' | 'incense' | 'idol' | 'poshak' | 'mukut' | 'diya';
export type Form = 'bottle' | 'dropper' | 'jar' | 'pouch' | 'box' | 'tube' | 'bar' | JhulaForm | DevotionalForm;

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
  photo?: string | null; // from the server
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
  freeShipping?: boolean;
  photos?: string[]; // from the server; [] means none, undefined means the bundled seed
  /** One size of a product sold in several; `group` ties them together. Swings use `specs` instead. */
  variant?: { group: string; label: string };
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

// DEMO Gopi Prem Collection. Prices, sizes, weights and tax rates are placeholders until the supplier confirms them.
// A product is sold either as one item (rupees) or in sizes ([label, rupees] pairs).
type Devotional = [slug: string, name: string, form: Form, price: number | [string, number][], pack: string, description: string];
type DevotionalCat = [id: string, name: string, description: string, dye: Dye, form: Form, gstRate: number, products: Devotional[]];

const sizes = (first: number, last: number, base: number, step: number) =>
  Array.from({ length: last - first + 1 }, (_, i): [string, number] => [`Size No. ${first + i}`, base + i * step]);

const DEVOTIONAL: DevotionalCat[] = [
  ['braj-raj', 'Braj Raj & Yamuna Jal', 'Sacred dust of Braj and Yamuna water, for puja and tilak.', 'bark', 'pouch', 5, [
    ['raj', 'Braj Raj', 'pouch', 99, '100 g', 'Braj raj in a cloth-lined pouch, for tilak and puja. Not for eating.'],
    ['yamuna-jal', 'Yamuna Jal', 'bottle', [['100 ml', 79], ['500 ml', 199]], '', 'Yamuna water in a sealed bottle, for puja and abhishek. Not for drinking.'],
  ]],
  ['kanthi-mala', 'Tulsi Kanthi Mala', 'Tulsi neck beads and japa malas.', 'leaf', 'mala', 5, [
    ['kanthi', 'Tulsi Kanthi Mala', 'mala', [['1 Round', 149], ['2 Rounds', 249]], '', 'Tulsi wood beads strung as a neck mala.'],
    ['japa', 'Tulsi Japa Mala', 'mala', 299, '108 beads', 'A 108-bead tulsi mala with a sumeru bead, for naam jap.'],
  ]],
  ['gopi-chandan', 'Gopi Chandan', 'Gopi chandan for daily tilak.', 'bark', 'jar', 5, [
    ['chandan', 'Gopi Chandan Tilak', 'jar', 89, '100 g', 'Gopi chandan for tilak. Mix a little with water before use.'],
  ]],
  ['jap', 'Naam Jap Counters', 'Finger and hand counters to keep your daily count.', 'indigo', 'counter', 18, [
    ['counter-ring', 'Digital Finger Counter', 'counter', 99, '1 piece', 'A small counter worn on the finger, with a count and reset button.'],
    ['counter-hand', 'Metal Hand Tally Counter', 'counter', 179, '1 piece', 'A hand-held click counter with a metal body.'],
  ]],
  ['agarbatti', 'Agarbatti', 'Incense sticks for the daily aarti.', 'gold', 'incense', 5, [
    ['agarbatti-chandan', 'Chandan Agarbatti', 'incense', 120, '100 g', 'Sandal-fragrance incense sticks.'],
    ['agarbatti-mogra', 'Mogra Agarbatti', 'incense', 110, '100 g', 'Jasmine-fragrance incense sticks.'],
  ]],
  ['dhoop', 'Dhoop Batti', 'Thick dhoop sticks and cones, for aarti and the home mandir.', 'bark', 'incense', 5, [
    ['dhoop-guggal', 'Guggal Dhoop Batti', 'incense', 80, '20 sticks', 'Guggal-fragrance dhoop batti.'],
    ['dhoop-chandan', 'Chandan Dhoop Batti', 'incense', 90, '20 sticks', 'Sandal-fragrance dhoop batti.'],
    ['dhoop-loban', 'Loban Dhoop Batti', 'box', 85, '20 sticks', 'Loban-fragrance dhoop batti.'],
    ['dhoop-cone', 'Guggal Dhoop Cones', 'box', 90, '40 cones', 'Guggal dhoop cones with a small stand.'],
  ]],
  ['itra', 'Ittar', 'Mild ittar for your Thakur ji’s seva.', 'madder', 'dropper', 18, [
    ['itra-chandan', 'Chandan Ittar', 'dropper', [['3 ml', 79], ['8 ml', 149], ['12 ml', 199]], '', 'Sandal-fragrance ittar.'],
    ['itra-gulab', 'Gulab Ittar', 'dropper', [['3 ml', 79], ['8 ml', 149], ['12 ml', 199]], '', 'Rose-fragrance ittar.'],
    ['itra-mogra', 'Mogra Ittar', 'dropper', [['3 ml', 79], ['8 ml', 149], ['12 ml', 199]], '', 'Jasmine-fragrance ittar.'],
    ['itra-kesar', 'Kesar Ittar', 'dropper', [['3 ml', 99], ['8 ml', 189], ['12 ml', 249]], '', 'Saffron-fragrance ittar.'],
  ]],
  ['laddu-gopal', 'Laddu Gopal', 'Brass Laddu Gopal idols. Choose the size number that suits your seva.', 'gold', 'idol', 5, [
    ['gopal', 'Brass Laddu Gopal', 'idol', sizes(0, 6, 299, 180), '', 'A brass Laddu Gopal idol. Poshak and jhulas are also chosen by size number.'],
  ]],
  ['poshak-summer', 'Summer Poshak', 'Light cotton and net dresses for the warm months.', 'madder', 'poshak', 5, [
    ['summer-cotton', 'Cotton Phool Poshak', 'poshak', sizes(0, 6, 99, 30), '', 'A light cotton dress with a flower print, for Laddu Gopal in summer.'],
    ['summer-net', 'Moti Net Poshak', 'poshak', sizes(0, 6, 149, 40), '', 'A net dress with bead work, with matching pagdi.'],
  ]],
  ['poshak-winter', 'Winter Poshak', 'Woollen and gota dresses for the cold months.', 'indigo', 'poshak', 5, [
    ['winter-wool', 'Woollen Sweater Poshak', 'poshak', sizes(0, 6, 129, 35), '', 'A knitted woollen dress with a cap, for Laddu Gopal in winter. The idol is not included.'],
    ['winter-gota', 'Gulabi Gota Winter Poshak', 'poshak', sizes(0, 6, 179, 45), '', 'A pink flared dress with gota border and a flower pagdi. The idol is not included.'],
  ]],
  ['shringar', 'Shringar & Accessories', 'Mukut, mala and the small things of daily shringar.', 'madder', 'mukut', 5, [
    ['mukut', 'Mor Pankh Mukut', 'mukut', [['Small', 129], ['Medium', 179], ['Large', 249]], '', 'A small crown with a peacock-feather motif. Small suits idol sizes 0 to 2, medium 3 to 4, large 5 to 6.'],
    ['bansuri-shringar', 'Mukut and Bansuri Set', 'mukut', 199, '2 pieces', 'A matching mukut and tiny bansuri for daily shringar.'],
    ['shringar-set', 'Laddu Gopal Shringar Set', 'mukut', 899, '1 set', 'Beaded poshak, pagdi and ornaments for a full shringar. The idol is not included.'],
    ['moti-mala', 'Moti Mala Set', 'mala', 99, '3 malas', 'Three small bead malas for your Laddu Gopal.'],
  ]],
  ['braj-seva', 'Braj Puja Essentials', 'Other things for the home mandir.', 'neem', 'jar', 5, [
    ['diya', 'Brass Diya', 'diya', 199, '1 piece', 'A small brass lamp for the daily aarti.'],
    ['puja-thali', 'Puja Seva Box', 'box', 349, '1 set', 'Roli, akshat, chandan and cotton wicks in one box.'],
  ]],
];

const DEVOTIONAL_CATEGORIES: Category[] = DEVOTIONAL.map(([id, name, description, dye, form]) => ({ id, name, description, dye, form, featured: true, world: 'collection' }));

const DEVOTIONAL_PRODUCTS: Product[] = DEVOTIONAL.flatMap(([categoryId, , , , , gstRate, items]) =>
  items.flatMap(([slug, name, form, price, pack, shortDescription]): Product[] => {
    const h = hash(name);
    const options: [string, number][] = typeof price === 'number' ? [[pack, price]] : price;
    return options.map(([label, rupeePrice], k): Product => ({
      id: typeof price === 'number' ? `gc-${slug}` : `gc-${slug}-v${k}`,
      sku: `GPB-${slug.toUpperCase()}${typeof price === 'number' ? '' : `-${k}`}`,
      categoryId,
      name,
      brand: 'Gopi Prem Collection',
      form,
      pack: label,
      mrp: rupeePrice * 100,
      price: rupeePrice * 100,
      stock: 5 + ((h + k) % 30),
      gstRate,
      hsn: 'To be supplied',
      ingredients: [],
      shortDescription,
      rating: 4.2 + ((h % 7) / 10),
      ratingCount: 15 + (h % 200),
      popularity: h % 1000,
      isNew: h % 4 === 0,
      prescriptionRequired: false,
      medicalSupervision: false,
      weightGrams: 80 + (h % 400) + k * 40,
      world: 'collection',
      ...(typeof price === 'number' ? {} : { variant: { group: slug, label } }),
    }));
  }),
);

export const CATEGORIES: Category[] = [...CARE_CATEGORIES, ...JHULA_CATEGORIES, ...DEVOTIONAL_CATEGORIES];
export const PRODUCTS: Product[] = [...CARE_PRODUCTS, ...JHULA_PRODUCTS, ...DEVOTIONAL_PRODUCTS];

/** What ties the sizes of one product together: the swing model, or the variant group. */
export const groupOf = (p: Product) => p.specs?.model ?? p.variant?.group;

/** Listings show a sized product once: the middle size (in catalogue order) among those in the list. */
export function onePerModel(list: Product[]): Product[] {
  const inList = new Set(list.map((p) => p.id));
  const groups = new Map<string, string[]>();
  for (const p of PRODUCTS) {
    const g = groupOf(p);
    if (g && inList.has(p.id)) groups.set(g, [...(groups.get(g) ?? []), p.id]);
  }
  const shown = new Set([...groups.values()].map((ids) => ids[Math.floor(ids.length / 2)]));
  return list.filter((p) => !groupOf(p) || shown.has(p.id));
}
