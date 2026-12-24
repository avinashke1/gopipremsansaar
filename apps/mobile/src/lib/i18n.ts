// Screen-only translation: the English text is the key, and stored data and the invoice stay English.
// A key may hold {placeholders}; what they capture is translated too.
export type Dict = Record<string, string>;

const patterns = new WeakMap<Dict, [RegExp, string[], string][]>();

function compiled(dict: Dict) {
  let list = patterns.get(dict);
  if (!list) {
    list = Object.keys(dict)
      .filter((k) => /\{\w+\}/.test(k))
      // the most specific first, so a short pattern never swallows a longer sentence
      .sort((a, b) => b.replace(/\{\w+\}/g, '').length - a.replace(/\{\w+\}/g, '').length)
      .map((k) => {
        const names: string[] = [];
        const source = k
          .split(/\{(\w+)\}/)
          .map((part, i) => (i % 2 ? (names.push(part), '(.+?)') : part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
          .join('');
        return [new RegExp(`^${source}$`), names, dict[k]];
      });
    patterns.set(dict, list);
  }
  return list;
}

export function translate(text: string, dict: Dict): string {
  const core = text.trim();
  if (!core) return text;
  const wrap = (t: string) => text.replace(core, () => t);
  if (dict[core] !== undefined) return wrap(dict[core]);
  // "brand · range · pack" lines are translated part by part
  if (core.includes(' · ')) {
    const whole = match(core, dict);
    return wrap(whole ?? core.split(' · ').map((p) => translate(p, dict)).join(' · '));
  }
  return wrap(match(core, dict) ?? core);
}

function match(core: string, dict: Dict): string | undefined {
  for (const [re, names, out] of compiled(dict)) {
    const m = re.exec(core);
    if (m) return out.replace(/\{(\w+)\}/g, (_, n) => translate(m[names.indexOf(n) + 1], dict));
  }
}
