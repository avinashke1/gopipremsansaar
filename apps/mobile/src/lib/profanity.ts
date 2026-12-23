// Blocks abusive and explicit words in reviews.
// shortcut: a word list on the phone catches the common cases only; the server needs real moderation before launch.
const ENGLISH = (
  'fuck motherfucker fucker shit bullshit bitch bastard asshole arsehole ass dick dickhead cock pussy cunt slut whore wank wanker ' +
  'prick twat porn porno pornography sex sexy nude nudes naked boob boobs tit tits penis vagina anal blowjob handjob cum orgasm ' +
  'rape rapist horny dildo nipple nipples piss crap retard nigger faggot'
).split(' ');
const HINDI = (
  'chutiya chutiye chutia chut bhosdi bhosdike bhosda madarchod maderchod behenchod bahenchod bhenchod bhadwa bhadwe randi gaand gand gandu ' +
  'lund lauda lawda loda lavde harami haramzada haramkhor kamina kamine kutta kutiya saala sala suar tatti jhant choot mc bc'
).split(' ');
const DEVANAGARI = 'चूतिया चुतिया चूत भोसड़ी भोसडी मादरचोद बहनचोद भड़वा रंडी गांड गांडू लंड लौड़ा हरामी हरामज़ादा कमीना कुत्ता कुतिया साला'.split(' ');

// Each letter may be repeated ("fuuuck"), and a vowel may be starred out ("f*ck").
const pattern = (w: string) => [...w].map((c) => ('aeiou'.includes(c) ? `[${c}*]+` : `${c}+`)).join('');
const BAD = new RegExp(`^(?:${[...ENGLISH.map((w) => pattern(w) + '(?:s|es|ed|er|ers|ing|in|y)?'), ...HINDI.map(pattern)].join('|')})$`);

const LOOKALIKE: Record<string, string> = { '@': 'a', '4': 'a', '3': 'e', '1': 'i', '!': 'i', '0': 'o', '$': 's', '5': 's', '7': 't' };

export function isClean(text: string) {
  const words = text
    .toLowerCase()
    // "study-cum-bedroom" is ordinary Indian English.
    .replace(/([a-z])-cum-([a-z])/g, '$1 $2')
    .split(/[\s.,;:?"'()[\]{}<>\-_/\\|+=~`^&#%।]+/)
    // Symbols standing in for letters, but not a trailing "!" or a plain number.
    .map((w) => w.replace(/!+$/, ''))
    // Digits after a word are not letters: "A55" is a model name, and "shit5" is still "shit".
    .map((w) => w.replace(/^([a-z]+)\d+$/, '$1'))
    .map((w) => (/[a-z]/.test(w) ? w.replace(/[@4310!$57]/g, (c) => LOOKALIKE[c]) : w))
    .filter(Boolean);
  // Join letters typed apart: "f u c k".
  const joined = words.reduce<string[]>((out, w, i) => {
    if (w.length === 1 && words[i - 1]?.length === 1) out[out.length - 1] += w;
    else out.push(w);
    return out;
  }, []);
  return !joined.some((w) => BAD.test(w) || DEVANAGARI.includes(w));
}
