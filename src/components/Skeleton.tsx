import { useEffect } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { color } from '@/theme';

const BLOCKS = [210, 28, 96, 28, 96, 96, 96];

export function Skeleton({ top }: { top: number }) {
  const { width } = useWindowDimensions();
  const sweep = useSharedValue(0);
  useEffect(() => { sweep.value = withRepeat(withTiming(1, { duration: 1200, easing: Easing.linear }), -1); }, [sweep]);
  const shine = useAnimatedStyle(() => ({ transform: [{ translateX: (sweep.value * 2 - 0.7) * width }, { skewX: '-14deg' }] }));

  return (
    <View style={[s.wrap, { top }]} accessibilityLabel="Loading the menu">
      {BLOCKS.map((h, i) => <View key={i} style={[s.block, { height: h, width: h === 28 ? '55%' : '100%' }]} />)}
      <Animated.View style={[s.shine, { width: width * 0.35 }, shine]} />
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, gap: 14, overflow: 'hidden' },
  block: { backgroundColor: color.bone, borderRadius: 18 },
  shine: { position: 'absolute', top: 0, bottom: 0, left: 0, backgroundColor: '#ffffff80' },
});
