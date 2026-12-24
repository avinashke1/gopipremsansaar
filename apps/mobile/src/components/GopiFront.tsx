// A smiling gopi facing the shopper: holding the aarti thali (lit diya and dhoop batti) in both hands or folding her hands in namaste.
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { GopiHead } from './Jhula';

const W = 140;
const H = 200;
const skin = '#F1C096';
const arm = { stroke: skin, strokeWidth: 8, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;

/** 0 at rest; rises to 1 and back once every `every` ms. */
function useBeat(moving: boolean, every: number, rise: number, hold: number) {
  const v = useSharedValue(0);
  useEffect(() => {
    if (!moving) return v.set(0);
    v.set(withRepeat(withDelay(every, withSequence(withTiming(1, { duration: rise }), withDelay(hold, withTiming(0, { duration: rise })))), -1));
  }, [every, hold, moving, rise, v]);
  return useAnimatedStyle(() => ({ opacity: v.value }));
}

// The same transform that places <GopiHead /> in the drawing below.
const HEAD = 'translate(62 62) scale(1.2) translate(-62 -62) translate(72 -79)';

function LivelyFace({ width, height, moving }: { width: number; height: number; moving: boolean }) {
  const blink = useBeat(moving, 2600, 90, 70);
  const smile = useBeat(moving, 1800, 500, 900);
  const layer = { position: 'absolute', top: 0, left: 0 } as const;
  return (
    <>
      <Animated.View style={[layer, smile]}>
        <Svg width={width} height={height} viewBox={`0 0 ${W} ${H}`}>
          <G transform={HEAD}>
            <Path d="M-13.5 130q5.5 8 11 0z" fill="#B03A30" stroke="#B03A30" strokeWidth={1.4} strokeLinejoin="round" />
            <Circle cx={-18} cy={129.5} r={3.6} fill="#F0776C" opacity={0.45} />
            <Circle cx={3} cy={129.5} r={3.6} fill="#F0776C" opacity={0.45} />
          </G>
        </Svg>
      </Animated.View>
      <Animated.View style={[layer, blink]}>
        <Svg width={width} height={height} viewBox={`0 0 ${W} ${H}`}>
          <G transform={HEAD}>
            {[-14, -2].map((x) => (
              <G key={x}>
                <Ellipse cx={x} cy={123} rx={3.2} ry={3.9} fill={skin} />
                <Path d={`M${x - 3} 123q3 2.6 6 0`} stroke="#2A1A12" strokeWidth={1.4} strokeLinecap="round" fill="none" />
              </G>
            ))}
          </G>
        </Svg>
      </Animated.View>
    </>
  );
}

/** One wisp of dhoop smoke rising and fading; a still, faint wisp when motion is off. */
function Smoke({ width, height, moving, delay, d }: { width: number; height: number; moving: boolean; delay: number; d: string }) {
  const v = useSharedValue(0.4);
  useEffect(() => {
    if (!moving) return v.set(0.4);
    v.set(0);
    v.set(withDelay(delay, withRepeat(withTiming(1, { duration: 2600, easing: Easing.out(Easing.sin) }), -1)));
  }, [delay, moving, v]);
  const style = useAnimatedStyle(() => ({ opacity: Math.sin(v.value * Math.PI) * 0.8, transform: [{ translateY: -v.value * height * 0.09 }] }));
  return (
    <Animated.View style={[{ position: 'absolute', top: 0, left: 0 }, style]}>
      <Svg width={width} height={height} viewBox={`0 0 ${W} ${H}`}>
        <Path d={d} stroke="#FFFFFF" strokeWidth={2.5} strokeLinecap="round" fill="none" />
      </Svg>
    </Animated.View>
  );
}

export function GopiFront({ width, pose }: { width: number; pose: 'aarti' | 'namaste' }) {
  const reduce = useReducedMotion();
  const height = (width * H) / W;
  const aarti = pose === 'aarti';
  return (
    <View style={{ width, height }} accessibilityRole="image" accessibilityLabel={aarti ? 'Illustration of a smiling gopi holding an aarti thali with a lit diya and dhoop batti' : 'Illustration of a smiling gopi with folded hands'}>
      <Svg width={width} height={height} viewBox={`0 0 ${W} ${H}`}>
        <Ellipse cx={62} cy={194} rx={40} ry={5} fill="#000" opacity={0.14} />
        {/* one pallu, over her head and falling to both sides; then feet, ghagra */}
        <Path d="M62 4C36 4 27 22 29 46C31 74 20 128 13 164Q62 182 111 164C104 128 93 74 95 46C97 22 88 4 62 4Z" fill="#F7C948" />
        <Path d="M13 164Q62 182 111 164" stroke="#C9871E" strokeWidth={3} fill="none" />
        <Ellipse cx={50} cy={191} rx={8} ry={3.5} fill={skin} />
        <Ellipse cx={74} cy={191} rx={8} ry={3.5} fill={skin} />
        <Path d="M50 102h24l28 86q-40 13-80 0z" fill="#C2356B" />
        <Path d="M25 178q37 12 74 0M56 110l-12 78M68 110l12 78" stroke="#F4D57A" strokeWidth={3} fill="none" />
        {/* choli, neck, head */}
        <Path d="M46 68q16-9 32 0l-4 36H50z" fill="#1F7A72" />
        <Path d="M57 56h10v11q-5 5-10 0z" fill={skin} />
        <G transform="translate(62 62) scale(1.2) translate(-62 -62)">
          <G transform="translate(72 -79)">
            <GopiHead />
          </G>
        </G>
        <Path d="M50 68q12 12 24 0" stroke="#F4D57A" strokeWidth={2.5} fill="none" />
        {aarti ? (
          <>
            {/* both hands hold the thali by its rim */}
            <Path d="M49 74l-20 28 4 13M75 74l20 28-4 13" {...arm} />
            <Ellipse cx={62} cy={116} rx={34} ry={8} fill="#D9A93A" stroke="#8F651A" strokeWidth={1.5} />
            <Ellipse cx={62} cy={114} rx={26} ry={4.5} fill="#F4D57A" />
            <Path d="M39 106q11 4 22 0q-1 9-11 9t-11-9z" fill="#B5651D" />
            <Path d="M50 87q-8 12 0 18q8-6 0-18z" fill="#F2842E" />
            <Path d="M50 96q-4 6 0 9q4-3 0-9z" fill="#FFF0B8" />
            <Circle cx={68} cy={113} r={3.5} fill="#D2321E" />
            <Circle cx={80} cy={114} r={3.5} fill="#F2842E" />
            <Circle cx={31} cy={117} r={5.5} fill={skin} />
            <Circle cx={93} cy={117} r={5.5} fill={skin} />
            {/* agarbatti standing in the thali, drawn last so it is in front of her */}
            <Path d="M82 113L97 62M85 113L108 68M87 114L116 79" stroke="#6B3E1E" strokeWidth={2.2} strokeLinecap="round" />
            {[[97, 62], [108, 68], [116, 79]].map(([x, y]) => (
              <Circle key={x} cx={x} cy={y} r={2.8} fill="#FF7A3D" />
            ))}
            <Path d="M77 108h14l-2 8h-10z" fill="#B5651D" />
          </>
        ) : (
          <>
            {/* both forearms rise to the joined palms */}
            <Path d="M49 74l-9 28 19-12M75 74l9 28-19-12" {...arm} />
            <Path d="M62 72q-7 8-6 20h12q1-12-6-20z" fill={skin} stroke="#D99A70" strokeWidth={1} />
            <Path d="M62 76v16" stroke="#D99A70" strokeWidth={1} />
            <Rect x={52} y={91} width={8} height={4} rx={2} fill="#F4D57A" />
            <Rect x={64} y={91} width={8} height={4} rx={2} fill="#F4D57A" />
          </>
        )}
      </Svg>
      {!aarti && <LivelyFace width={width} height={height} moving={!reduce} />}
      {aarti && (
        <>
          <Smoke width={width} height={height} moving={!reduce} delay={0} d="M98 57q-7-9 1-17t0-17" />
          <Smoke width={width} height={height} moving={!reduce} delay={900} d="M110 63q9-10 1-18t4-15" />
          <Smoke width={width} height={height} moving={!reduce} delay={1700} d="M118 74q10-8 3-16t4-15" />
        </>
      )}
    </View>
  );
}
