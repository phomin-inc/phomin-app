import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { BigButton } from '@/components/BigButton';
import { RIDES } from '@/components/art';
import { useBag } from '@/state/bag';
import { ridesFor } from '@/state/pricing';
import { color, font, money } from '@/theme';

export default function BagScreen() {
  const insets = useSafeAreaInsets();
  const { order, ride, setRide, add, remove } = useBag();
  const [step, setStep] = useState<'bag' | 'ride'>('bag');
  const pad = { paddingBottom: insets.bottom + 16 };

  if (step === 'ride' && order.count > 0) {
    return (
      <ScrollView style={s.screen} contentContainerStyle={[s.body, pad]}>
        <Text style={s.title}>How should it ride?</Text>
        <View style={s.grid}>
          {ridesFor(order.count).map((r) => (
            <Pressable key={r.name} onPress={() => setRide(r.name)} style={[s.ride, r.name === ride && { backgroundColor: color.run }]} accessibilityRole="button" accessibilityState={{ selected: r.name === ride }}>
              <SvgXml xml={RIDES[r.name]} width={64} height={44} />
              <Text style={s.rideName}>{r.name}</Text>
              <Text style={[s.note, r.name === ride && { color: color.ink }]}>{r.note}</Text>
            </Pressable>
          ))}
        </View>
        <BigButton label={`Order for ${money(order.total)}`} onPress={() => router.push('/receipt')} />
        <BigButton label="Back to bag" quiet onPress={() => setStep('bag')} />
        <Text style={s.note}>Prototype: no card is charged.</Text>
      </ScrollView>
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
          <Row label={`Delivery, ${order.count === 1 ? '1 item' : '2 items or more'}`} value={money(order.fee)} />
          <Row label="Total" value={money(order.total)} big />
          <BigButton label={`Pay ${money(order.total)}`} onPress={() => setStep('ride')} />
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
  note: { fontFamily: font.regular, fontSize: 15, color: color.soft },
});
