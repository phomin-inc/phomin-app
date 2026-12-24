import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { BigButton } from '@/components/BigButton';
import { TestCard } from '@/components/TestCard';
import { RIDES } from '@/components/art';
import { call, type Dropoff } from '@/lib/api';
import { useBag } from '@/state/bag';
import { ridesFor } from '@/state/pricing';
import { useSession } from '@/state/session';
import { useCheckout } from '@/state/useCheckout';
import { usePresence } from '@/state/usePresence';
import { color, font, money } from '@/theme';

export default function BagScreen() {
  const insets = useSafeAreaInsets();
  const { order, ride, setRide, dropoff, setDropoff, add, remove, clear } = useBag();
  const { status } = useSession();
  const [step, setStep] = useState<'bag' | 'ride'>('bag');
  const [spots, setSpots] = useState<Dropoff[] | null>(null);
  const [spotsProblem, setSpotsProblem] = useState('');
  const [message, setMessage] = useState('');

  // The pretend card sheet, as a question that waits for an answer
  const answer = useRef<((c: 'approve' | 'decline' | 'cancel') => void) | null>(null);
  const [asking, setAsking] = useState(false);
  const testCard = useCallback(() => new Promise<'approve' | 'decline' | 'cancel'>((done) => {
    answer.current = (c) => { setAsking(false); done(c); };
    setAsking(true);
  }), []);
  const { pay, busy } = useCheckout(testCard);
  usePresence(step === 'ride' ? 'checkout' : null);

  const loadSpots = useCallback(() => {
    setSpotsProblem('');
    call<Dropoff[]>('/dropoffs').then(setSpots).catch((err) => setSpotsProblem(err.message));
  }, []);
  useEffect(() => { if (step === 'ride' && !spots) loadSpots(); }, [step, spots, loadSpots]);

  // A drop-off saved from last time only counts if the server still offers it
  const canPay = !!spots?.some((d) => d.id === dropoff?.id);

  const onPay = async () => {
    setMessage('');
    if (!dropoff || !canPay) return;
    if (status !== 'signedIn') return router.push('/sign-in');
    const result = await pay({ order, ride, dropoffId: dropoff.id });
    if (!result) return;
    if ('message' in result) return setMessage(result.message);
    if (!result.note) clear(); // with a note, that was an earlier order, so this bag is still waiting
    router.replace({ pathname: '/receipt', params: { id: result.order.id } });
  };
  const pad = { paddingBottom: insets.bottom + 16 };

  if (step === 'ride' && order.count > 0) {
    return (
      <View style={s.screen}>
      <ScrollView contentContainerStyle={[s.body, pad]}>
        <Text style={s.title}>Where to?</Text>
        {spots?.map((d) => (
          <Pressable key={d.id} onPress={() => setDropoff(d)} style={[s.spot, d.id === dropoff?.id && { backgroundColor: color.pink }]} accessibilityRole="button" accessibilityState={{ selected: d.id === dropoff?.id }}>
            <Text style={s.spotName}>{d.name}</Text>
          </Pressable>
        ))}
        {!spots && !spotsProblem && <Text style={s.note}>Loading drop-off spots.</Text>}
        {!spots && spotsProblem !== '' && (
          <>
            <Text style={s.message} accessibilityLiveRegion="polite">{spotsProblem}</Text>
            <BigButton label="Try again" quiet onPress={loadSpots} />
          </>
        )}
        <Text style={[s.title, { marginTop: 12 }]}>How should it ride?</Text>
        <View style={s.grid}>
          {ridesFor(order.count).map((r) => (
            <Pressable key={r.name} onPress={() => setRide(r.name)} style={[s.ride, r.name === ride && { backgroundColor: color.run }]} accessibilityRole="button" accessibilityState={{ selected: r.name === ride }}>
              <SvgXml xml={RIDES[r.name]} width={64} height={44} />
              <Text style={s.rideName}>{r.name}</Text>
              <Text style={[s.note, r.name === ride && { color: color.ink }]}>{r.note}</Text>
            </Pressable>
          ))}
        </View>
        {message !== '' && <Text style={s.message} accessibilityLiveRegion="polite">{message}</Text>}
        <BigButton label={busy ? 'Checking your payment' : spots && !canPay ? 'Pick a drop-off first' : status === 'signedIn' ? `Pay ${money(order.total)}` : 'Sign in to pay'} busy={busy} disabled={!canPay} onPress={onPay} />
        <BigButton label="Back to bag" quiet busy={busy} onPress={() => { setMessage(''); setStep('bag'); }} />
      </ScrollView>
      {asking && <TestCard total={money(order.total)} onPick={(c) => answer.current?.(c)} />}
      </View>
    );
  }

  return (
    <ScrollView style={s.screen} contentContainerStyle={[s.body, pad]}>
      <Text style={s.title}>Your bag</Text>
      {order.lines.map(({ dish, qty }) => (
        <View key={dish.id} style={s.line}>
          <Text style={s.name}>{dish.name}</Text>
          <Pressable style={s.step} onPress={() => remove(dish.id)} accessibilityRole="button" accessibilityLabel={`One less ${dish.name}`}><Text style={s.stepText}>−</Text></Pressable>
          <Text style={s.qty}>{qty}</Text>
          <Pressable style={s.step} onPress={() => add(dish.id)} accessibilityRole="button" accessibilityLabel={`One more ${dish.name}`}><Text style={s.stepText}>+</Text></Pressable>
        </View>
      ))}
      {order.count === 0 ? <Text style={s.note}>Nothing in here yet.</Text> : (
        <>
          <Row label="Food" value={money(order.food)} />
          <Row label={`Delivery, ${order.count} ${order.count === 1 ? 'item' : 'items'}`} value={money(order.fee)} />
          <Row label="Total" value={money(order.total)} big />
          <BigButton label={`Checkout ${money(order.total)}`} onPress={() => setStep('ride')} />
        </>
      )}
      <BigButton label="Keep browsing" quiet onPress={() => router.back()} />
    </ScrollView>
  );
}

function Row({ label, value, big }: { label: string; value: string; big?: boolean }) {
  const size = { fontSize: big ? 24 : 16 };
  return (
    <View style={s.line}>
      <Text style={[s.name, size]}>{label}</Text>
      <Text style={[big ? s.name : s.value, size, { flex: 0 }]}>{value}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.white },
  body: { padding: 16, paddingTop: 28, gap: 10 },
  title: { fontFamily: font.heavy, fontSize: 30, color: color.ink, marginBottom: 6 },
  line: { flexDirection: 'row', alignItems: 'center', minHeight: 44, gap: 8 },
  name: { flex: 1, fontFamily: font.bold, fontSize: 17, color: color.ink },
  value: { fontFamily: font.regular, color: color.ink },
  step: { width: 44, height: 44, borderRadius: 14, backgroundColor: color.mist, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontFamily: font.regular, fontSize: 22, color: color.ink },
  qty: { minWidth: 24, textAlign: 'center', fontFamily: font.semi, fontSize: 17, color: color.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  ride: { flexGrow: 1, flexBasis: '46%', borderRadius: 20, backgroundColor: color.mist, padding: 14 },
  rideName: { fontFamily: font.bold, fontSize: 18, color: color.ink, marginTop: 4 },
  spot: { minHeight: 48, borderRadius: 14, backgroundColor: color.mist, justifyContent: 'center', paddingHorizontal: 16 },
  spotName: { fontFamily: font.semi, fontSize: 17, color: color.ink },
  message: { fontFamily: font.semi, fontSize: 16, color: '#a3262a' },
  note: { fontFamily: font.regular, fontSize: 15, color: color.soft },
});
