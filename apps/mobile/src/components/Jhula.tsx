// The gilded swing, drawn; empty unless `gopal` is set. Stands in for product photography; the gradient is the metal itself.
import { useEffect, useId } from 'react';
import { Image, View } from 'react-native';
import Animated, { Easing, type SharedValue, useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

export type JhulaShape = 'arch' | 'beam' | 'round';

const W = 240;
const H = 280;
const PIVOT = 62; // the bar the chains hang from
const BESIDE = 62; // room left of the frame for the gopi who swings it
const LEAN = 4; // how far she moves with each push
const DEPTH = 0.08; // how much the seat grows coming forward and shrinks going back
const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

function Gold({ id }: { id: string }) {
  return (
    <Defs>
      <LinearGradient id={id} x1="0" y1="0" x2="240" y2="280" gradientUnits="userSpaceOnUse">
        <Stop offset="0" stopColor="#FFF0B8" />
        <Stop offset="0.35" stopColor="#D9A93A" />
        <Stop offset="0.65" stopColor="#F4D57A" />
        <Stop offset="1" stopColor="#8F651A" />
      </LinearGradient>
    </Defs>
  );
}

function Finial({ x, y, fill }: { x: number; y: number; fill: string }) {
  return (
    <G fill={fill}>
      <Ellipse cx={x} cy={y} rx={9} ry={8} />
      <Rect x={x - 6} y={y + 7} width={12} height={4} rx={2} />
      <Path d={`M${x - 3} ${y - 7}Q${x} ${y - 20} ${x + 3} ${y - 7}z`} />
    </G>
  );
}

function Frame({ shape, gold }: { shape: JhulaShape; gold: string }) {
  const ink = { fill: 'none', stroke: gold, strokeLinecap: 'round' } as const;
  return (
    <G>
      <Ellipse cx={120} cy={266} rx={104} ry={7} fill="#000" opacity={0.12} />
      {[34, 206].map((x) => (
        <G key={x} fill={gold}>
          <Rect x={x - 6} y={52} width={12} height={200} rx={4} />
          {[60, 118, 182, 240].map((y) => (
            <Rect key={y} x={x - 9} y={y} width={18} height={6} rx={3} />
          ))}
        </G>
      ))}
      {shape === 'arch' && (
        <>
          <Path d="M34 66C34 34 70 40 84 34c10-4 24-8 36-24 12 16 26 20 36 24 14 6 50 0 50 32" {...ink} strokeWidth={11} />
          <Path d="M46 72q12-20 25-2q12-24 25-4q10-28 24-36q14 8 24 36q13-20 25 4q13-18 25 2" {...ink} strokeWidth={3} />
          <Finial x={120} y={16} fill={gold} />
        </>
      )}
      {shape === 'beam' && (
        <>
          <Rect x={22} y={48} width={196} height={14} rx={7} fill={gold} />
          {[52, 69, 86, 103, 120, 137, 154, 171, 188].map((x) => (
            <Circle key={x} cx={x} cy={68} r={4} fill={gold} />
          ))}
          <Finial x={120} y={38} fill={gold} />
        </>
      )}
      {shape === 'round' && (
        <>
          <Path d="M34 66C40 0 200 0 206 66" {...ink} strokeWidth={11} />
          <Path d="M52 62C62 22 178 22 188 62" {...ink} strokeWidth={3} />
          <Finial x={120} y={14} fill={gold} />
        </>
      )}
      <Rect x={14} y={248} width={52} height={14} rx={5} fill={gold} />
      <Rect x={174} y={248} width={52} height={14} rx={5} fill={gold} />
    </G>
  );
}

function Seat({ seat, gold }: { seat: string; gold: string }) {
  return (
    <G>
      {['M76 64L68 186', 'M164 64L172 186'].map((d) => (
        <Path key={d} d={d} stroke={gold} strokeWidth={4} strokeDasharray="7 3" strokeLinecap="round" fill="none" />
      ))}
      <Path d="M70 184v-22q0-14 14-14q6-18 36-20q30 2 36 20q14 0 14 14v22z" fill={gold} />
      <Path d="M80 184v-20q0-8 9-8q6-16 31-18q25 2 31 18q9 0 9 8v20z" fill={seat} />
      <Circle cx={120} cy={158} r={9} fill="none" stroke={gold} strokeWidth={2.5} />
      <Circle cx={120} cy={158} r={3} fill={gold} />
      <Rect x={78} y={176} width={84} height={16} rx={8} fill={seat} />
      <Rect x={78} y={176} width={84} height={6} rx={3} fill="#fff" opacity={0.18} />
      <Rect x={60} y={190} width={120} height={13} rx={6.5} fill={gold} />
      {[70, 84, 98, 112, 126, 140, 154, 168].map((x) => (
        <G key={x}>
          <Path d={`M${x} 203v8`} stroke={gold} strokeWidth={2} />
          <Circle cx={x} cy={214} r={3.5} fill={gold} />
        </G>
      ))}
    </G>
  );
}

/** A gopi's head, shared by both on the home cards. Drawn around a face centred on -10,121. */
export function GopiHead() {
  const skin = '#F1C096';
  return (
    <G>
      <Circle cx={-14} cy={118} r={20} fill="#2A1A12" />
      <Circle cx={-10} cy={121} r={16.5} fill={skin} />
      <Path d="M-27 119q2-19 19-19q14 1 15 17q-12-1-17-10q-4 9-17 12z" fill="#2A1A12" />
      <Ellipse cx={-14} cy={123} rx={2.6} ry={3.3} fill="#2A1A12" />
      <Ellipse cx={-2} cy={123} rx={2.6} ry={3.3} fill="#2A1A12" />
      <Circle cx={-13} cy={121.8} r={1} fill="#fff" />
      <Circle cx={-1} cy={121.8} r={1} fill="#fff" />
      <Path d="M-18 117q4-3 7-1M-5 116q4-2 7 1" stroke="#5A3A28" strokeWidth={1.2} strokeLinecap="round" fill="none" />
      <Circle cx={-18} cy={129.5} r={3.3} fill="#F0776C" opacity={0.5} />
      <Circle cx={3} cy={129.5} r={3.3} fill="#F0776C" opacity={0.5} />
      <Path d="M-11.5 130.5q3.5 4 7 0" stroke="#B03A30" strokeWidth={1.8} strokeLinecap="round" fill="none" />
      <Circle cx={-8} cy={114} r={1.8} fill="#D2321E" />
      <Circle cx={-24} cy={130} r={3} fill="#F4D57A" />
    </G>
  );
}

// Her hand to the seat's left end, both recomputed every frame so the cord never comes apart.
function Cord({ a }: { a: SharedValue<number> }) {
  // The seat scales about the middle of the hanging bar; this follows its point (64, 197).
  const knot = (v: number) => {
    'worklet';
    const k = 1 + v * DEPTH;
    return { x: W / 2 + (64 - W / 2) * k, y: PIVOT + (197 - PIVOT) * k };
  };
  const rope = useAnimatedProps(() => {
    const { x, y } = knot(a.value);
    const hand = 23 + a.value * LEAN;
    return { d: `M${hand} 180Q${(hand + x) / 2} ${Math.max(y, 180) + 14} ${x} ${y}` };
  });
  const tie = useAnimatedProps(() => {
    const { x, y } = knot(a.value);
    return { cx: x, cy: y };
  });
  return (
    <G>
      <AnimatedPath animatedProps={rope} stroke="#FFF0B8" strokeWidth={2.5} strokeLinecap="round" fill="none" />
      <AnimatedCircle animatedProps={tie} r={3.5} fill="#FFF0B8" />
    </G>
  );
}

// A smiling gopi in ghagra choli, facing the swing with its cord in hand. Coordinates are the swing's, x < 0 is beside it.
function Gopi() {
  const skin = '#F1C096';
  const arm = { stroke: skin, strokeWidth: 8, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;
  return (
    <G>
      <Ellipse cx={-14} cy={264} rx={40} ry={5} fill="#000" opacity={0.12} />
      {/* odhni behind, braid */}
      <Path d="M-16 100q-30 4-28 46l-6 80q18-10 24-44l14-56z" fill="#E8859B" />
      <Path d="M-27 122q-9 22-2 46" stroke="#2A1A12" strokeWidth={8} strokeLinecap="round" strokeDasharray="9 2" fill="none" />
      {/* ghagra and feet */}
      <Path d="M-24 174h24l24 84q-36 12-72 0z" fill="#F2A93B" />
      <Path d="M-46 250q34 11 68 0M-14 180l-10 78M-6 180l8 80" stroke="#A8231F" strokeWidth={3} fill="none" />
      <Ellipse cx={-22} cy={262} rx={8} ry={3.5} fill={skin} />
      <Ellipse cx={2} cy={262} rx={8} ry={3.5} fill={skin} />
      {/* choli, neck */}
      <Path d="M-27 144q15-8 30 0l-3 31h-24z" fill="#1F7A72" />
      <Path d="M-17 134h10v10q-5 4-10 0z" fill={skin} />
      <Path d="M-23 141q14 12 25 0" stroke="#F4D57A" strokeWidth={2.5} fill="none" />
      <G transform="translate(-12 138) scale(1.18) translate(12 -138)">
        <GopiHead />
      </G>
      {/* arms */}
      <Path d="M-23 150l8 26 34 5M0 150l12 18 12 11" {...arm} />
      <Path d="M17 174v12M9 172l-4 9" stroke="#F4D57A" strokeWidth={3} />
      <Circle cx={23} cy={180} r={5.5} fill={skin} />
    </G>
  );
}

/** `sway` moves the seat on its chains; it stays still under reduced motion. Use it on large art only. */
export function Jhula({ shape = 'arch', width, seat = '#8E1F3C', sway = false, gopal = false, gopi = false }: { shape?: JhulaShape; width: number; seat?: string; sway?: boolean; gopal?: boolean; gopi?: boolean }) {
  const id = 'gold' + useId().replace(/\W/g, '');
  const height = (width * H) / W;
  const reduce = useReducedMotion();
  const moving = sway && !reduce;
  const a = useSharedValue(0);
  useEffect(() => {
    if (!moving) return a.set(0);
    a.set(-1);
    a.set(withRepeat(withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [a, moving]);
  // Front and back, seen head on: the seat grows and drops as it comes forward. Scaled about the hanging bar.
  const lever = (PIVOT / H - 0.5) * height;
  const swing = useAnimatedStyle(() => ({ transform: [{ translateY: lever }, { scale: 1 + a.value * DEPTH }, { translateY: -lever }] }));
  // The gopi leans with each push, on the same clock as the seat.
  const lean = useAnimatedStyle(() => ({ transform: [{ translateX: (a.value * LEAN * width) / W }] }));
  const beside = gopi ? (BESIDE * width) / W : 0;
  const layer = { width, height, viewBox: `0 0 ${W} ${H}` };
  return (
    <View
      style={{ width, height, marginLeft: beside }}
      accessibilityRole="image"
      accessibilityLabel={`Illustration of ${gopal ? 'Laddu Gopal seated in a' : 'an empty'} gold plated jhula${gopi ? ', swung by a smiling gopi' : ''}`}>
      <Svg {...layer}>
        <Gold id={id} />
        <Frame shape={shape} gold={`url(#${id})`} />
      </Svg>
      <Animated.View style={[{ position: 'absolute', top: 0, left: 0 }, swing]}>
        <Svg {...layer}>
          <Gold id={id + 's'} />
          <Seat seat={seat} gold={`url(#${id}s)`} />
        </Svg>
        {gopal && (
          // The owner's photo, cut out (300 x 365): 92 units wide, resting on the seat between the chains.
          <Image source={require('../../assets/images/laddu-gopal.png')} style={{ position: 'absolute', left: (74 * width) / W, top: (88 * width) / W, width: (92 * width) / W, height: (112 * width) / W }} />
        )}
      </Animated.View>
      {gopi && (
        <Svg style={{ position: 'absolute', top: 0, left: -beside }} width={beside + width} height={height} viewBox={`${-BESIDE} 0 ${W + BESIDE} ${H}`}>
          <Cord a={a} />
        </Svg>
      )}
      {gopi && (
        <Animated.View style={[{ position: 'absolute', top: 0, left: -beside }, lean]}>
          <Svg width={beside + width} height={height} viewBox={`${-BESIDE} 0 ${W + BESIDE} ${H}`}>
            <Gopi />
          </Svg>
        </Animated.View>
      )}
    </View>
  );
}
