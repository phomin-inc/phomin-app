import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { interpolateColor, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { useBag } from '@/state/bag';
import { color, font } from '@/theme';

export const HEADER_BODY = 124; // height under the status bar

const GLASS = `<svg viewBox="0 0 20 20" fill="none" stroke="#10291f" stroke-width="2.2" stroke-linecap="round"><circle cx="8.5" cy="8.5" r="6"/><path d="M13 13l5 5"/></svg>`;

const PERSON = `<svg viewBox="0 0 20 20" fill="none" stroke="#10291f" stroke-width="2.2" stroke-linecap="round"><circle cx="10" cy="6.5" r="3.5"/><path d="M3.5 17c.8-3.4 3.3-5 6.5-5s5.7 1.6 6.5 5"/></svg>`;

type Props = { slide: SharedValue<number>; tint: SharedValue<number>; colors: string[]; query: string; onQuery: (q: string) => void };

export function Header({ slide, tint, colors, query, onQuery }: Props) {
  const insets = useSafeAreaInsets();
  const { order, dropoff } = useBag();

  const back = useAnimatedStyle(() => {
    if (colors.length === 0) return { backgroundColor: '#ffffff' };
    const from = Math.floor(slide.value);
    const mix = interpolateColor(slide.value - from, [0, 1], [colors[from % colors.length], colors[(from + 1) % colors.length]]);
    return { backgroundColor: interpolateColor(tint.value, [0, 1], ['#ffffff', mix]) };
  });
  const text = useAnimatedStyle(() => ({ color: interpolateColor(tint.value, [0, 1], [color.ink, '#ffffff']) }));

  return (
    <Animated.View style={[s.wrap, { paddingTop: insets.top + 14 }, back]}>
      <View style={s.row}>
        <View style={s.where}>
          <Animated.Text style={[s.small, text]}>Delivering to</Animated.Text>
          <Animated.Text style={[s.place, text]}>{dropoff?.name ?? 'Mission District'}</Animated.Text>
        </View>
        <Pressable style={s.person} onPress={() => router.push('/account')} accessibilityRole="button" accessibilityLabel="Your account">
          <SvgXml xml={PERSON} width={22} height={22} />
        </Pressable>
        <Pressable style={s.bag} onPress={() => router.push('/bag')} accessibilityRole="button" accessibilityLabel={`Open bag, ${order.count} items`}>
          <Text style={s.bagText}>{order.count}</Text>
        </Pressable>
      </View>
      <View style={s.find}>
        <SvgXml xml={GLASS} width={20} height={20} />
        <TextInput
          style={s.input}
          value={query}
          onChangeText={onQuery}
          placeholder="Find a dish"
          placeholderTextColor={color.soft}
          accessibilityLabel="Find a dish"
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
      </View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'absolute', top: 0, left: 0, right: 0, paddingHorizontal: 16, paddingBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', height: 44 },
  where: { flex: 1 },
  small: { fontFamily: font.regular, fontSize: 13, opacity: 0.8 },
  place: { fontFamily: font.bold, fontSize: 20 },
  bag: { width: 44, height: 44, borderRadius: 14, backgroundColor: color.leaf, alignItems: 'center', justifyContent: 'center' },
  person: { width: 44, height: 44, borderRadius: 14, backgroundColor: color.mist, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  bagText: { fontFamily: font.heavy, fontSize: 18, color: color.deep },
  find: { marginTop: 10, height: 46, borderRadius: 14, backgroundColor: color.mist, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14 },
  input: { flex: 1, height: 46, paddingHorizontal: 12, fontFamily: font.regular, fontSize: 16, color: color.ink },
});
