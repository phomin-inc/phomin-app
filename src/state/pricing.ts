// The delivery rules. $3 for one item, $6 for two or more.
import { DISHES, type Dish } from '@/data/home';
import type { OrderStatus, PlacedOrder } from '@/lib/api';

export type Ride = 'Robot' | 'Scooter' | 'Biker' | 'Car' | 'Optimal';
export type Bag = Record<string, number>;
export type Line = { dish: Dish; qty: number };
export type Order = { lines: Line[]; count: number; food: number; fee: number; total: number };

const SMALL: { name: Ride; note: string }[] = [
  { name: 'Robot', note: 'Rolls to your door' },
  { name: 'Scooter', note: 'Zips over' },
];
const BIG: { name: Ride; note: string }[] = [
  { name: 'Scooter', note: 'Best for short hops' },
  { name: 'Biker', note: 'Skips the traffic' },
  { name: 'Car', note: 'Keeps big orders level' },
  { name: 'Optimal', note: 'We pick the best fit' },
];

export const feeFor = (count: number) => (count === 0 ? 0 : count === 1 ? 3 : 6);
export const ridesFor = (count: number) => (count > 1 ? BIG : SMALL);

export function priceBag(bag: Bag): Order {
  const lines = DISHES.filter((d) => (bag[d.id] ?? 0) > 0).map((dish) => ({ dish, qty: bag[dish.id] }));
  const count = lines.reduce((sum, l) => sum + l.qty, 0);
  const food = lines.reduce((sum, l) => sum + l.qty * l.dish.price, 0);
  const fee = feeFor(count);
  return { lines, count, food, fee, total: food + fee };
}

export type Slice = { label: string; amount: number; percent: number; color: string };

// Who gets what: one slice per restaurant, then delivery. Uses the amounts the server charged.
export function splitCost(order: PlacedOrder): Slice[] {
  const tones = ['#1c5a41', '#5aa877', '#a9e3a4', '#ffb52e', '#d9583a'];
  const byShop = new Map<string, number>();
  for (const i of order.items) byShop.set(i.restaurant, (byShop.get(i.restaurant) ?? 0) + i.priceCents * i.qty);
  const slices: Slice[] = [...byShop].map(([label, cents], i) => ({
    label, amount: cents / 100, percent: Math.round((cents / order.totalCents) * 100), color: tones[i % tones.length],
  }));
  const used = slices.reduce((sum, s) => sum + s.percent, 0);
  slices.push({ label: `${order.ride} delivery`, amount: order.feeCents / 100, percent: 100 - used, color: '#ff8fae' });
  return slices;
}

export const STATUS_TEXT: Record<OrderStatus, string> = {
  received: 'we have it',
  assigned: 'runner assigned',
  picked_up: 'on its way',
  delivered: 'delivered',
};
