// Each picture is a stack: things behind, a part that lifts, things in front. Only the lifting part and steam move.
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated';
import { SvgXml } from 'react-native-svg';
import { HERO, PUFF } from './art';

const loop = (ms: number) => withRepeat(withTiming(1, { duration: ms, easing: Easing.inOut(Easing.sin) }), -1, true);

export function HeroArt({ art, width }: { art: keyof typeof HERO; width: number }) {
  const k = width / 352; // the drawings are 352 units wide
  const height = 246 * k;
  const parts = HERO[art];
  const lift = useSharedValue(0);
  useEffect(() => { lift.value = withDelay(1000, loop(2100)); }, [lift]);

  const rise = useAnimatedStyle(() => ({ transform: [{ translateY: -parts.travel * k * lift.value }] }));
  const stretch = useAnimatedStyle(() => ({ transform: [{ scaleY: 0.37 + 0.63 * lift.value }] }));

  return (
    <View style={{ width, height }}>
      {parts.steam && [70, 176, 282].map((x, i) => <Puff key={x} x={x * k} y={48 * k} k={k} wait={i * 1200} tint={parts.steam!} />)}
      <Layer xml={parts.back} width={width} height={height} />
      {parts.stretch && (
        <Animated.View style={[s.layer, { transformOrigin: [width / 2, 146 * k, 0] }, stretch]}>
          <SvgXml xml={parts.stretch} width={width} height={height} />
        </Animated.View>
      )}
      <Animated.View style={[s.layer, rise]}><SvgXml xml={parts.lift} width={width} height={height} /></Animated.View>
      <Layer xml={parts.front} width={width} height={height} />
    </View>
  );
}

function Layer({ xml, width, height }: { xml: string; width: number; height: number }) {
  return xml ? <View style={s.layer}><SvgXml xml={xml} width={width} height={height} /></View> : null;
}

function Puff({ x, y, k, wait, tint }: { x: number; y: number; k: number; wait: number; tint: string }) {
  const t: SharedValue<number> = useSharedValue(0);
  useEffect(() => { t.value = withDelay(wait, withRepeat(withTiming(1, { duration: 3600, easing: Easing.linear }), -1)); }, [t, wait]);
  const drift = useAnimatedStyle(() => ({ opacity: 0.65 * Math.sin(t.value * Math.PI), transform: [{ translateY: -34 * k * t.value }] }));
  return <Animated.View style={[{ position: 'absolute', left: x - 12 * k, top: y }, drift]}><SvgXml xml={PUFF(tint)} width={24 * k} height={56 * k} /></Animated.View>;
}

const s = StyleSheet.create({ layer: { position: 'absolute', left: 0, top: 0 } });
