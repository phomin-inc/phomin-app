// The way back to a receipt while an order is on its way
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import type { PlacedOrder } from '@/lib/api';
import { useSession } from '@/state/session';
import { color, font } from '@/theme';
import { STATUS_TEXT } from '@/state/pricing';

export function ActiveOrder() {
  const { status, request } = useSession();
  const [order, setOrder] = useState<PlacedOrder | null>(null);
  useFocusEffect(useCallback(() => {
    if (status !== 'signedIn') { setOrder(null); return; }
    const look = () => request<{ orders: PlacedOrder[] }>('/orders').then(({ orders }) => setOrder(orders.find((o) => o.status !== 'delivered') ?? null)).catch(() => {});
    look();
    const timer = setInterval(look, 10_000);
    return () => clearInterval(timer);
  }, [status, request]));

  if (!order) return null;
  return (
    <Pressable style={s.pill} accessibilityRole="button" onPress={() => router.push({ pathname: '/receipt', params: { id: order.id } })}>
      <Text style={s.text}>Order {order.number}: {STATUS_TEXT[order.status]}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  pill: { minHeight: 48, borderRadius: 18, backgroundColor: color.deep, justifyContent: 'center', paddingHorizontal: 18, marginBottom: 8 },
  text: { fontFamily: font.semi, fontSize: 16, color: color.white },
});
