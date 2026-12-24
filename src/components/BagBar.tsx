import { useEffect } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { useBag } from '@/state/bag';
import { color, font, money } from '@/theme';

export function BagBar({ onPress }: { onPress: () => void }) {
  const { order } = useBag();
  const bump = useSharedValue(1);
  useEffect(() => { bump.value = withSequence(withTiming(1.05, { duration: 110 }), withTiming(1, { duration: 130 })); }, [order.count, bump]);
  const grow = useAnimatedStyle(() => ({ transform: [{ scale: bump.value }] }));

  return (
    <Animated.View style={grow}>
      <Pressable style={s.bar} onPress={onPress} accessibilityRole="button">
        <Text style={s.text}>{order.count} {order.count === 1 ? 'item' : 'items'}, delivered</Text>
        <Text style={s.text}>{money(order.total)}</Text>
      </Pressable>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  bar: { height: 60, borderRadius: 20, backgroundColor: color.pink, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20 },
  text: { fontFamily: font.bold, fontSize: 18, color: color.ink },
});
