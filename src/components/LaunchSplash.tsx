// Picks up exactly where the native splash image leaves off, then draws the steam.
import { useEffect } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { SvgXml } from 'react-native-svg';
import { color } from '@/theme';

const STEAM = `<svg viewBox="0 0 80 56" fill="none"><path d="M17 52c-10-9 10-17 0-28s6-14 2-19M40 52c-10-9 10-17 0-28s6-14 2-19M63 52c-10-9 10-17 0-28s6-14 2-19" stroke="#ff8fae" stroke-width="6" stroke-linecap="round"/></svg>`;

export function LaunchSplash() {
  const rise = useSharedValue(0);
  useEffect(() => { rise.value = withDelay(900, withTiming(1, { duration: 320 })); }, [rise]);
  // The window grows upward while the drawing stays still, so the steam appears from the bowl.
  const window = useAnimatedStyle(() => ({ height: 56 * rise.value }));

  return (
    <View style={s.fill}>
      <View style={s.logo}>
        <Image source={require('../../assets/splash.png')} style={s.logo} />
        <Animated.View style={[s.steam, window]}>
          <View style={s.art}><SvgXml xml={STEAM} width={80} height={56} /></View>
        </Animated.View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFill, backgroundColor: color.deep, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 220, height: 220 },
  steam: { position: 'absolute', left: 70, bottom: 160, width: 80, overflow: 'hidden' },
  art: { position: 'absolute', bottom: 0 },
});
