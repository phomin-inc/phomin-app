import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BigButton } from '@/components/BigButton';
import { Paper, type PaperHandle, type PaperLine } from '@/components/Paper';
import type { OrderStatus, PlacedOrder } from '@/lib/api';
import { splitCost } from '@/state/pricing';
import { useSession } from '@/state/session';
import { usePresence } from '@/state/usePresence';
import { color, font, money } from '@/theme';

const STEPS: { key: OrderStatus; label: string }[] = [
  { key: 'received', label: 'Received' },
  { key: 'assigned', label: 'Runner' },
  { key: 'picked_up', label: 'On its way' },
  { key: 'delivered', label: 'Delivered' },
];

function linesFor(o: PlacedOrder): PaperLine[] {
  const count = o.items.reduce((n, i) => n + i.qty, 0);
  const slices = splitCost(o);
  return [
    { type: 'blank' },
    { type: 'center', text: 'phomin.', style: 'big' },
    { type: 'center', text: `Order ${o.number}`, style: 'bold' },
    { type: 'center', text: new Date(o.paidAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) },
    { type: 'center', text: `To ${o.dropoff.name}` },
    { type: 'rule' },
    ...o.items.map((i): PaperLine => ({ type: 'pair', left: `${i.qty} × ${i.name}`, right: money((i.qty * i.priceCents) / 100) })),
    { type: 'rule' },
    { type: 'pair', left: 'Food', right: money(o.foodCents / 100) },
    { type: 'pair', left: `Delivery, ${count} ${count === 1 ? 'item' : 'items'}`, right: money(o.feeCents / 100) },
    { type: 'pair', left: 'Total', right: money(o.totalCents / 100), style: 'big' },
    { type: 'rule' },
    { type: 'center', text: 'Where your money goes', style: 'bold' },
    { type: 'bar', slices },
    ...slices.map((x): PaperLine => ({ type: 'pair', dot: x.color, left: x.label, right: `${money(x.amount)} · ${x.percent}%` })),
    { type: 'rule' },
    { type: 'center', text: o.testPayment ? 'TEST ORDER, NOT CHARGED' : 'PAID', style: 'bold' },
    { type: 'blank' },
  ];
}

export default function Receipt() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { request } = useSession();
  const [order, setOrder] = useState<PlacedOrder | null>(null);
  const [problem, setProblem] = useState(false);
  const paper = useRef<PaperHandle>(null);
  usePresence(order ? 'receipt' : null);

  // Always the server's copy of the order, checked again every 3 seconds for progress
  useFocusEffect(useCallback(() => {
    if (!id) { setProblem(true); return; }
    const look = () => request<PlacedOrder>(`/orders/${id}`).then((o) => { setOrder(o); setProblem(false); }).catch(() => setProblem(true));
    look();
    const timer = setInterval(look, 3000);
    return () => clearInterval(timer);
  }, [id, request]));

  const ready = order !== null;
  useEffect(() => {
    if (ready) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, [ready]);

  // The paper only depends on the order itself, so progress updates don't reprint it
  const lines = useMemo(() => (order ? linesFor(order) : null), [order?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const at = order ? STEPS.findIndex((x) => x.key === order.status) : -1;

  return (
    <View style={[s.screen, { paddingTop: insets.top + 12, paddingBottom: Math.max(12, insets.bottom) }]}>
      <View style={s.slot} />
      {lines ? <Paper ref={paper} lines={lines} /> : <View style={s.empty}><Text style={s.hint}>{problem ? "Couldn't load this receipt." : 'Printing your receipt.'}</Text></View>}
      {order && (
        <View style={s.track} accessible accessibilityLabel={`Order ${STEPS[at].label}`}>
          {STEPS.map((x, i) => (
            <View key={x.key} style={s.step}>
              <View style={[s.dot, i <= at && { backgroundColor: color.leaf }]} />
              <Text style={[s.stepText, i <= at && { color: color.white }]}>{x.label}</Text>
            </View>
          ))}
        </View>
      )}
      <Text style={s.hint}>{order?.runner ? `${order.runner.name} is your runner, by ${order.runner.vehicle.toLowerCase()}.` : 'Drag the receipt to turn it.'}</Text>
      <View style={s.keys}>
        <BigButton label="Spin it" quiet grow onPress={() => paper.current?.spin()} />
        <BigButton label="Done" hot grow onPress={() => router.dismissTo('/')} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.stage, paddingHorizontal: 12 },
  slot: { alignSelf: 'center', width: 310, height: 20, borderRadius: 10, backgroundColor: color.slot, zIndex: 2 },
  empty: { flex: 1, justifyContent: 'center' },
  track: { flexDirection: 'row', marginTop: 8 },
  step: { flex: 1, gap: 6 },
  dot: { height: 6, borderRadius: 3, marginHorizontal: 3, backgroundColor: '#2c6450' },
  stepText: { fontFamily: font.semi, fontSize: 13, color: '#a5c4b0', textAlign: 'center' },
  hint: { fontFamily: font.regular, fontSize: 14, color: '#d8f3d3', textAlign: 'center', marginVertical: 8 },
  keys: { flexDirection: 'row', gap: 8 },
});
