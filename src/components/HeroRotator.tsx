// The banner at the top. `slide` counts up by one every few seconds, and everything else reads from it.
import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, withTiming, type SharedValue } from 'react-native-reanimated';
import type { HeroSlide, Kind } from '@/data/home';
import { font } from '@/theme';
import { HeroArt } from './HeroArt';

type Props = { slides: HeroSlide[]; seconds: number; slide: SharedValue<number>; onPick: (k: Kind) => void };

export function HeroRotator({ slides, seconds, slide, onPick }: Props) {
  const { width } = useWindowDimensions();
  const calm = useReducedMotion();
  const [count, setCount] = useState(0);
  const height = width * (246 / 352) + 92;

  // Only turns while the home screen is in front, so the colour behind the bag stays put
  useFocusEffect(useCallback(() => {
    const timer = setInterval(() => setCount((n) => n + 1), seconds * 1000);
    return () => clearInterval(timer);
  }, [seconds]));

  useEffect(() => {
    slide.value = withTiming(count, { duration: calm ? 0 : 700, easing: Easing.out(Easing.cubic) });
  }, [count, calm, slide]);

  const now = slides[count % slides.length];
  return (
    <Pressable style={[s.hero, { height }]} onPress={() => onPick(now.kind)} accessibilityRole="button" accessibilityLabel={`${now.title}. See ${now.kind}`}>
      {slides.map((item, i) => <Pane key={item.title} item={item} index={i} total={slides.length} slide={slide} width={width} height={height} />)}
    </Pressable>
  );
}

type PaneProps = { item: HeroSlide; index: number; total: number; slide: SharedValue<number>; width: number; height: number };

function Pane({ item, index, total, slide, width, height }: PaneProps) {
  const move = useAnimatedStyle(() => {
    const newest = Math.ceil(slide.value);
    const left = newest - slide.value; // 1 when the slide starts, 0 when it has landed
    const isNew = newest % total === index;
    const isOld = (newest + total - 1) % total === index;
    return {
      opacity: isNew || (isOld && left > 0) ? 1 : 0,
      zIndex: isNew ? 2 : 1,
      transform: [{ translateY: isNew ? left * height : 0 }],
    };
  });

  return (
    <Animated.View style={[s.pane, { backgroundColor: item.color }, move]}>
      <HeroArt art={item.art} width={width} />
      <Text style={s.title}>{item.title}</Text>
      <Text style={s.sub}>{item.subtitle}</Text>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  hero: { overflow: 'hidden', borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  pane: { ...StyleSheet.absoluteFill },
  title: { fontFamily: font.heavy, fontSize: 30, color: '#fff', paddingHorizontal: 16 },
  sub: { fontFamily: font.regular, fontSize: 16, color: '#d8f3d3', paddingHorizontal: 16, marginTop: 4 },
});
