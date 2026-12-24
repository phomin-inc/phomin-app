import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Animated, { FadeIn, SlideInDown, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BagBar } from '@/components/BagBar';
import { Feed } from '@/components/Feed';
import { Header, HEADER_BODY } from '@/components/Header';
import { LaunchSplash } from '@/components/LaunchSplash';
import { Skeleton } from '@/components/Skeleton';
import { getHome, type Kind, type Section } from '@/data/home';
import { ActiveOrder } from '@/components/ActiveOrder';
import { useBag } from '@/state/bag';
import { useSession } from '@/state/session';
import { recoverOrder } from '@/state/useCheckout';
import { color, font } from '@/theme';

const SPLASH_MS = 1700; // how long the logo stays up
const SHELL_MS = 120; // header alone, before the grey blocks

export default function Home() {
  const insets = useSafeAreaInsets();
  const { order, clear } = useBag();
  const { status, request } = useSession();
  const [phase, setPhase] = useState<'splash' | 'shell' | 'loading'>('splash');
  const [sections, setSections] = useState<Section[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [kind, setKind] = useState<Kind | 'All'>('All');
  const [query, setQuery] = useState('');
  const scroll = useRef<ScrollViewInstance>(null);
  const dishesY = useRef(0);

  const slide = useSharedValue(0); // which hero is showing: 0, 1, 2, 3... and the fractions in between
  const tint = useSharedValue(0); // header colour: 0 is white, 1 is the hero colour

  const load = useCallback(() => {
    setFailed(false);
    getHome().then(setSections).catch(() => setFailed(true));
  }, []);

  useEffect(() => {
    load();
    const a = setTimeout(() => setPhase('shell'), SPLASH_MS);
    const b = setTimeout(() => setPhase('loading'), SPLASH_MS + SHELL_MS);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [load]);

  // If the app closed in the middle of paying, find out what happened and show the order
  const checked = useRef(false);
  useEffect(() => {
    if (status !== 'signedIn' || checked.current) return;
    checked.current = true;
    recoverOrder(request)
      .then((o) => { if (o) { clear(); router.push({ pathname: '/receipt', params: { id: o.id } }); } })
      .catch(() => { checked.current = false; });
  }, [status, request, clear]);

  const landed = phase === 'loading' && sections !== null;
  useEffect(() => {
    if (landed) tint.value = withDelay(100, withTiming(1, { duration: 420 }));
  }, [landed, tint]);

  const slides = sections?.find((s) => s.component === 'hero.rotate')?.slides ?? [];
  const goToDishes = (k?: Kind) => {
    if (k) setKind(k);
    scroll.current?.scrollTo({ y: dishesY.current, animated: true });
  };

  return (
    <View style={s.screen}>
      {phase !== 'shell' && phase !== 'splash' && (
        landed ? (
          <Animated.View entering={FadeIn.duration(40)} style={{ flex: 1, paddingTop: insets.top + HEADER_BODY }}>
            <ScrollView ref={scroll} contentContainerStyle={{ paddingBottom: 110 + insets.bottom }} keyboardShouldPersistTaps="handled">
              <Feed
                sections={sections}
                slide={slide}
                kind={kind}
                query={query}
                onKind={setKind}
                onJump={goToDishes}
                onDishesLayout={(y) => { dishesY.current = y; }}
              />
            </ScrollView>
          </Animated.View>
        ) : failed ? (
          <View style={s.failed}>
            <Text style={s.failedText}>The menu didn't load.</Text>
            <Text style={s.retry} onPress={load} accessibilityRole="button">Try again</Text>
          </View>
        ) : (
          <Skeleton top={insets.top + HEADER_BODY + 10} />
        )
      )}

      {phase !== 'splash' && (
        <Header
          slide={slide}
          tint={tint}
          colors={slides.map((x) => x.color)}
          query={query}
          onQuery={(q) => { setQuery(q); if (q && !query) goToDishes(); }}
        />
      )}

      {phase === 'loading' && (
        <View style={[s.bar, { bottom: Math.max(12, insets.bottom) }]} pointerEvents="box-none">
          <ActiveOrder />
          {order.count > 0 && (
            <Animated.View entering={SlideInDown.duration(220)}><BagBar onPress={() => router.push('/bag')} /></Animated.View>
          )}
        </View>
      )}

      {phase === 'splash' && <LaunchSplash />}
      <StatusBar style={landed || phase === 'splash' ? 'light' : 'dark'} animated />
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.white },
  bar: { position: 'absolute', left: 12, right: 12 },
  failed: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  failedText: { fontFamily: font.semi, fontSize: 18, color: color.ink },
  retry: { fontFamily: font.bold, fontSize: 18, color: color.ink, backgroundColor: color.leaf, padding: 14, borderRadius: 14, overflow: 'hidden' },
});
