// The one definition of a product and of a category. The server validates with it, the admin website builds its form from it,
// and the app receives what it produces. Add an attribute here and all three follow.
export type Field = { key: string; label: string; type: 'text' | 'long' | 'money' | 'int' | 'decimal' | 'bool' | 'list' | 'category' | 'form' | 'dye' | 'world'; required?: boolean; hint?: string };

export const FORMS = ['bottle', 'dropper', 'jar', 'pouch', 'box', 'tube', 'bar', 'jhulaArch', 'jhulaBeam', 'jhulaRound', 'mala', 'counter', 'incense', 'idol', 'poshak', 'mukut', 'diya'] as const;

export const DYE_NAMES = ['leaf', 'gold', 'madder', 'indigo', 'bark', 'neem'] as const;
export const WORLD_NAMES = ['care', 'jhula', 'collection'] as const;

export const CATEGORY_FIELDS: Field[] = [
  { key: 'name', label: 'Category name', type: 'text', required: true },
  { key: 'world', label: 'Shop (care = Ayurveda)', type: 'world', required: true },
  { key: 'description', label: 'Description', type: 'long', required: true },
  { key: 'dye', label: 'Colour', type: 'dye', required: true },
  { key: 'form', label: 'Drawing used when there is no photo', type: 'form', required: true },
  { key: 'featured', label: 'Feature it', type: 'bool' },
];

export function checkCategory(input: Record<string, unknown>): Record<string, unknown> | string {
  const text = (k: string, max: number) => String(input[k] ?? '').trim().slice(0, max);
  const out = { name: text('name', 60), world: text('world', 20), description: text('description', 300), dye: text('dye', 20), form: text('form', 20), featured: input.featured === true || input.featured === 'true' };
  if (!out.name || !out.description) return 'A category needs a name and a description';
  if (!(WORLD_NAMES as readonly string[]).includes(out.world)) return 'Choose a shop';
  if (!(DYE_NAMES as readonly string[]).includes(out.dye)) return 'Choose a colour';
  if (!(FORMS as readonly string[]).includes(out.form)) return 'Choose a drawing';
  return out;
}

export const FIELDS: Field[] = [
  { key: 'name', label: 'Name', type: 'text', required: true },
  { key: 'categoryId', label: 'Category', type: 'category', required: true },
  { key: 'brand', label: 'Brand', type: 'text', required: true },
  { key: 'shortDescription', label: 'Description', type: 'long', required: true },
  { key: 'price', label: 'Selling price (₹)', type: 'money', required: true },
  { key: 'mrp', label: 'MRP (₹)', type: 'money', required: true },
  { key: 'gstRate', label: 'GST %', type: 'int', required: true },
  { key: 'hsn', label: 'HSN code', type: 'text', required: true },
  { key: 'pack', label: 'Pack / size shown', type: 'text', required: true },
  { key: 'form', label: 'Drawing used when there is no photo', type: 'form', required: true },
  { key: 'sku', label: 'SKU', type: 'text', required: true },
  { key: 'ingredients', label: 'Ingredients (comma separated)', type: 'list' },
  { key: 'weightGrams', label: 'Weight (grams)', type: 'int' },
  { key: 'isNew', label: 'Show as new', type: 'bool' },
  { key: 'popularity', label: 'Best-seller rank score (higher shows first)', type: 'int' },
  { key: 'prescriptionRequired', label: 'Needs a prescription', type: 'bool' },
  { key: 'medicalSupervision', label: 'Use under medical supervision', type: 'bool' },
  { key: 'freeShipping', label: 'Free delivery', type: 'bool' },
  { key: 'variant.group', label: 'Size group (same text on every size of one product)', type: 'text' },
  { key: 'variant.label', label: 'Size name in that group', type: 'text' },
  { key: 'specs.model', label: 'Jhula model (same on every size)', type: 'text' },
  { key: 'specs.size', label: 'Jhula: idol size number', type: 'int' },
  { key: 'specs.idolUpTo', label: 'Jhula: idol up to', type: 'text' },
  { key: 'specs.dimensions', label: 'Jhula: dimensions', type: 'text' },
  { key: 'specs.seat', label: 'Jhula: seat', type: 'text' },
  { key: 'specs.finish', label: 'Jhula: finish', type: 'text' },
  { key: 'specs.inBox', label: 'Jhula: in the box', type: 'text' },
  { key: 'specs.care', label: 'Jhula: care', type: 'text' },
];

/** Turns form input (money in rupees) or a stored product (money in paise) into clean data. A string is the error. */
export function checkProduct(input: Record<string, unknown>, categories: { id: string; world: string }[]): Record<string, unknown> | string {
  const out: Record<string, unknown> = {};
  const groups: Record<string, Record<string, unknown>> = {};
  for (const f of FIELDS) {
    const raw = input[f.key];
    let v: unknown;
    if (f.type === 'bool') v = raw === true || raw === 'true';
    else if (f.type === 'list') v = (Array.isArray(raw) ? raw : String(raw ?? '').split(',')).map((x) => String(x).trim()).filter(Boolean).slice(0, 40);
    else if (f.type === 'money' || f.type === 'int' || f.type === 'decimal') {
      if (raw === undefined || raw === null || raw === '') v = undefined;
      else {
        const n = Number(raw);
        if (!Number.isFinite(n) || n < 0 || n > 1e7) return `${f.label}: enter a number`;
        if (f.type === 'int' && !Number.isInteger(n)) return `${f.label}: whole numbers only`;
        v = f.type === 'money' ? Math.round(n * 100) : n;
      }
    } else {
      v = String(raw ?? '').trim();
      if ((v as string).length > (f.type === 'long' ? 2000 : 200)) return `${f.label}: too long`;
      if (!v) v = undefined;
    }
    if (v === undefined) {
      if (f.required) return `${f.label} is needed`;
      continue;
    }
    const [group, key] = f.key.split('.');
    if (key) (groups[group] ??= {})[key] = v;
    else out[group] = v;
  }
  const category = categories.find((c) => c.id === out.categoryId);
  if (!category) return 'Choose a category';
  if (!(FORMS as readonly string[]).includes(out.form as string)) return 'Choose a drawing';
  if ((out.price as number) <= 0 || (out.price as number) > (out.mrp as number)) return 'The selling price must be above 0 and not more than the MRP';
  if ((out.gstRate as number) > 40) return 'GST % looks wrong';
  if (groups.variant?.group && groups.variant.label) out.variant = groups.variant;
  if (groups.specs?.model) out.specs = { size: 0, idolUpTo: '', dimensions: '', seat: '', finish: '', inBox: '', care: '', ...groups.specs };
  return { weightGrams: 0, popularity: 0, rating: 0, ratingCount: 0, isNew: false, ...out, world: category.world };
}
