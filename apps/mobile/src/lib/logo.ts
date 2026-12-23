// The logo's shapes, in one place. The app draws them with react-native-svg (components/Motif.tsx);
// the invoice writes them out as SVG text (lib/invoice.ts). Change the logo here (the launcher and splash PNGs are separate files).
export type Shape = [tag: 'g' | 'path' | 'rect' | 'circle' | 'ellipse', props: Record<string, string | number>, children?: Shape[]];

const WHITE = '#FFFFFF';
const GOLD = '#F4C95D';
const BLUE = '#2E4670';
const RED = '#C2371F';

const circle = (cx: number, cy: number, r: number, fill: string): Shape => ['circle', { cx, cy, r, fill }];

// One sole of Shree Radha's charan: ball, waist, heel, and five toes with the big toe inward.
const SOLE = 'M0 -8C4.6 -8 6 -4.5 5 -1C4 2.5 3.4 4 3.6 7C3.8 10.5 2 12 0 12C-2.4 12 -3.8 10 -3.4 7C-3 3.5 -3.2 2 -4.2 -1C-5.4 -5 -3.8 -8 0 -8Z';
const TOES = [[3.6, -11, 2.1], [0.2, -12, 1.5], [-2.6, -11.4, 1.3], [-4.8, -9.8, 1.15], [-6.2, -7.6, 1]];
const charan = (transforms: string[]): Shape[] =>
  transforms.map((transform): Shape => ['g', { transform, fill: RED }, [['path', { d: SOLE }], ...TOES.map(([cx, cy, r]): Shape => ['circle', { cx, cy, r }])]]);

const BARBS = 'M0 20q-9 -4 -15 -13M0 20q9 -4 15 -13M0 12q-10 -4 -15.5 -13M0 12q10 -4 15.5 -13M0 4q-11 -4 -16 -13M0 4q11 -4 16 -13M0 -4q-12 -4 -16.5 -13M0 -4q12 -4 16.5 -13';
/** Mor pankh. White on the blue ground; green with blue lines where white would vanish. */
const feather = (transform: string, onCard: boolean): Shape => ['g', { transform }, [
  ['path', { d: BARBS, stroke: onCard ? BLUE : WHITE, strokeWidth: onCard ? 3 : 2.6, fill: 'none', strokeLinecap: 'round' }],
  ['path', { d: 'M0 -34C17 -22 18 -2 0 12C-18 -2 -17 -22 0 -34Z', ...(onCard ? { fill: '#1F7A6A', stroke: BLUE, strokeWidth: 2.5 } : { fill: WHITE }) }],
  ['ellipse', { cx: 0, cy: -12, rx: 9.5, ry: 11, fill: GOLD }],
  ['ellipse', { cx: 0, cy: -9.5, rx: 6, ry: 7, fill: BLUE }],
  circle(0, -8, 3.2, WHITE),
  ['path', { d: 'M0 12V34', stroke: onCard ? BLUE : WHITE, strokeWidth: onCard ? 3.5 : 3, strokeLinecap: 'round' }],
]];

const bansuri = (transform: string, onCard: boolean): Shape => ['g', { transform }, [
  ['rect', { x: -48, y: -4.5, width: 96, height: 9, rx: 4.5, fill: GOLD, ...(onCard && { stroke: BLUE, strokeWidth: 2 }) }],
  ...[-40, -33, 29, 36].map((x) => circle(x, 0, onCard ? 1.9 : 1.7, BLUE)),
  ...[-46, 42].map((x): Shape => ['rect', { x, y: -5.5, width: 2.6, height: 11, rx: 1, fill: WHITE, ...(onCard && { stroke: BLUE, strokeWidth: 1.2 }) }]),
]];

const POT = 'M33 47h34v7q18 7 18 22q-2 19-35 20q-33-1-35-20q0-15 18-22z';
const RIM = { x: 27, y: 41, width: 46, height: 9, rx: 4.5, fill: GOLD };

/** The app mark, on a 100x100 grid. */
export const brandShapes = (ground = BLUE): Shape[] => [
  ['rect', { width: 100, height: 100, rx: 24, fill: ground }],
  ['g', { transform: 'translate(50 50) scale(0.86) translate(-50 -50)' }, [
    feather('translate(58 27) scale(0.62)', false),
    bansuri('translate(50 49) rotate(-17)', false),
    ['path', { d: POT, fill: WHITE }],
    ['rect', RIM],
    ...charan(['translate(42 75) rotate(-5)', 'translate(58 75) rotate(5) scale(-1 1)']),
  ]],
];

/** The matki heaped with makhan, outlined for a white card. viewBox "10 20 80 80". */
export const MATKI_SHAPES: Shape[] = [
  ['path', { d: POT, fill: WHITE, stroke: BLUE, strokeWidth: 3, strokeLinejoin: 'round' }],
  ['path', { d: 'M30 43C28 35 35 32 40 34C40 27 50 23 55 29C62 27 67 33 65 37C71 37 73 41 70 43Z', fill: '#FFF0B3', stroke: '#C99A2E', strokeWidth: 2, strokeLinejoin: 'round' }],
  ['path', { d: 'M44 36q5 -5 10 -1', fill: 'none', stroke: '#C99A2E', strokeWidth: 1.8, strokeLinecap: 'round' }],
  ['rect', { ...RIM, stroke: BLUE, strokeWidth: 2 }],
  ...charan(['translate(41 78) rotate(-5) scale(1.35)', 'translate(59 78) rotate(5) scale(-1.35 1.35)']),
];

// A lifelike mor pankh for the sky and the cart: loose strands off a curved quill, and the layered eye.
const strands = (from: number, to: number, count: number, side: 1 | -1, long: number): string =>
  Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
    const y = from + (to - from) * t;
    const reach = (long + ((i * 7) % 5) * 1.6) * side; // uneven ends, as on a real feather
    const u = Math.min(1, Math.max(0, (168 - y) / 112)); // where the curved quill is at this height
    return `M${50 - 10 * u * (1 - u)} ${y}q${reach * 0.55} ${-6 - 10 * t} ${reach * (1 - 0.45 * t)} ${-22 - 20 * t}`;
  }).join('');
const strand = (d: string, stroke: string, width = 1): Shape => ['path', { d, stroke, strokeWidth: width, fill: 'none', strokeLinecap: 'round' }];
const oval = (cy: number, rx: number, ry: number, fill: string): Shape => ['ellipse', { cx: 50, cy, rx, ry, fill }];

/** viewBox "0 0 100 170". */
export const PANKH_SHAPES: Shape[] = [
  strand('M50 168Q45 118 50 56', '#B9A267', 2.4),
  ...([-1, 1] as const).flatMap((side) => [
    strand(strands(150, 62, 17, side, 30), '#2F7D4F', 0.9),
    strand(strands(144, 58, 14, side, 36), '#8A8A36', 0.8),
    strand(strands(96, 40, 12, side, 34), '#1F7A6A', 1.1),
  ]),
  strand('M50 40q-3 -16 -16 -30M50 38q-2 -18 -7 -34M50 38q1 -18 3 -36M50 39q4 -16 13 -32M50 42q8 -14 22 -26M50 44q-10 -12 -26 -22', '#3C8A58', 0.9),
  oval(58, 25, 31, '#2F7D4F'),
  oval(59, 22, 27, '#B98A2E'),
  oval(61, 18.5, 22, '#D9A93A'),
  oval(63, 15.5, 18, '#12998F'),
  // the blue kidney-shaped heart, with its notch at the foot
  ['path', { d: 'M50 52C63 52 66 66 60 74C57 78 53 75 50 71C47 75 43 78 40 74C34 66 37 52 50 52Z', fill: '#1B3F9C' }],
  oval(63, 6, 7.5, '#0B1747'),
  strand('M50 168Q45 118 50 76', '#D8C58A', 1),
];

export const svgText = (shapes: Shape[]): string =>
  shapes
    .map(([tag, props, children]) => {
      const attrs = Object.entries(props).map(([k, v]) => ` ${k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}="${v}"`).join('');
      return `<${tag}${attrs}>${children ? svgText(children) : ''}</${tag}>`;
    })
    .join('');
