import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BigButton } from '@/components/BigButton';
import { Paper, type PaperHandle, type PaperLine } from '@/components/Paper';
import { useBag } from '@/state/bag';
import { splitCost } from '@/state/pricing';
import { color, font, money } from '@/theme';

export default function Receipt() {
  const insets = useSafeAreaInsets();
  const { order, ride, clear } = useBag();
  const paper = useRef<PaperHandle>(null);

  // Built once, so the paper doesn't change when the bag is emptied on the way out.
  const [lines] = useState<PaperLine[]>(() => {
    const slices = splitCost(order, ride);
    return [
      { type: 'blank' },
      { type: 'center', text: 'phomin.', style: 'big' },
      { type: 'center', text: 'Good food. In minutes.' },
      { type: 'center', text: new Date().toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) },
      { type: 'rule' },
      ...order.lines.map((l): PaperLine => ({ type: 'pair', left: `${l.qty} × ${l.dish.name}`, right: money(l.qty * l.dish.price) })),
      { type: 'rule' },
      { type: 'pair', left: 'Food', right: money(order.food) },
      { type: 'pair', left: `Delivery, ${order.count} ${order.count === 1 ? 'item' : 'items'}`, right: money(order.fee) },
      { type: 'pair', left: 'Total', right: money(order.total), style: 'big' },
      { type: 'rule' },
      { type: 'center', text: 'Where your money goes', style: 'bold' },
      { type: 'bar', slices },
      ...slices.map((x): PaperLine => ({ type: 'pair', dot: x.color, left: x.label, right: `${money(x.amount)} · ${x.percent}%` })),
      { type: 'rule' },
      { type: 'center', text: 'SAMPLE RECEIPT, NOT PAID', style: 'bold' },
      { type: 'blank' },
    ];
  });

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, []);

  const done = () => {
    router.dismissTo('/');
    clear();
  };

  return (
    <View style={[s.screen, { paddingTop: insets.top + 12, paddingBottom: Math.max(12, insets.bottom) }]}>
      <View style={s.slot} />
      <Paper ref={paper} lines={lines} />
      <Text style={s.hint}>Drag the receipt to turn it. Sample only, nothing was charged.</Text>
      <View style={s.keys}>
        <BigButton label="Spin it" quiet grow onPress={() => paper.current?.spin()} />
        <BigButton label="Done" hot grow onPress={done} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.stage, paddingHorizontal: 12 },
  slot: { alignSelf: 'center', width: 310, height: 20, borderRadius: 10, backgroundColor: color.slot, zIndex: 2 },
  hint: { fontFamily: font.regular, fontSize: 14, color: '#d8f3d3', textAlign: 'center', marginVertical: 8 },
  keys: { flexDirection: 'row', gap: 8 },
});
