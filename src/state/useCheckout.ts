// Pay, from the tap to a verified order. The phone never decides that an order exists; the server does.
import { useCallback, useRef, useState } from 'react';
import { randomUUID } from 'expo-crypto';
import { ApiError, type Checkout, type PlacedOrder } from '@/lib/api';
import { stripeSheet, type CardResult } from '@/lib/stripe';
import { load, remove, save } from '@/lib/storage';
import type { Order, Ride } from './pricing';
import { useSession } from './session';

// Saved before anything is sent, so a restart picks up the same attempt instead of starting a second one
type Attempt = { key: string; bag: string; checkoutId?: string };
const readAttempt = async (): Promise<Attempt | null> => JSON.parse((await load('attempt')) ?? 'null');
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

export type PayResult = { order: PlacedOrder; note?: string } | { message: string } | null;
type Input = { order: Order; ride: Ride; dropoffId: string };

export function useCheckout(testCard: () => Promise<'approve' | 'decline' | 'cancel'>) {
  const { request } = useSession();
  const [busy, setBusy] = useState(false);
  const lock = useRef(false); // set the instant Pay is tapped, before the screen can redraw

  const start = useCallback(async (input: Input) => {
    const items = input.order.lines.map((l) => ({ id: l.dish.id, qty: l.qty }));
    const bag = JSON.stringify([items, input.ride, input.dropoffId]);
    for (let round = 0; ; round++) {
      let attempt = await readAttempt();
      if (!attempt || attempt.bag !== bag) {
        attempt = { key: randomUUID(), bag };
        await save('attempt', JSON.stringify(attempt));
      }
      try {
        const checkout = await request<Checkout>('/checkouts', { body: { attemptKey: attempt.key, items, ride: input.ride, dropoffId: input.dropoffId } });
        await save('attempt', JSON.stringify({ ...attempt, checkoutId: checkout.id }));
        return checkout;
      } catch (err) {
        if (!(err instanceof ApiError) || !err.data.restart || round > 0) throw err;
        await remove('attempt'); // that attempt is closed for good, so begin a fresh one
      }
    }
  }, [request]);

  const pay = useCallback(async (input: Input): Promise<PayResult> => {
    if (lock.current) return null;
    lock.current = true;
    setBusy(true);
    const finish = async (order: PlacedOrder, note?: string) => { await remove('attempt'); return { order, note }; };
    try {
      const checkout = await start(input);
      if (checkout.order) return await finish(checkout.order);
      if (!checkout.payment) return { message: 'That payment is closed. Please try again.' };

      let card: CardResult;
      if (checkout.payment.provider === 'stripe') {
        card = await stripeSheet(checkout.payment.publishableKey!, checkout.payment.clientSecret!);
      } else {
        const choice = await testCard();
        card = choice === 'cancel' ? 'cancelled'
          : (await request<{ result: 'approved' | 'declined' }>(`/checkouts/${checkout.id}/test-card`, { body: { result: choice } })).result;
      }

      if (card === 'cancelled') {
        const after = await request<Checkout>(`/checkouts/${checkout.id}/cancel`, { method: 'POST' });
        if (after.order) return await finish(after.order); // it had already gone through
        await remove('attempt');
        return { message: 'Payment cancelled. Nothing was ordered.' };
      }
      if (card === 'declined') return { message: 'The card was declined. Nothing was ordered.' };

      for (let i = 0; i < 12; i++) {
        const after = await request<Checkout>(`/checkouts/${checkout.id}/sync`, { method: 'POST' }).catch(() => null);
        if (after?.order) return await finish(after.order);
        await wait(1000);
      }
      return { message: "We're still confirming your payment. Tap Pay again to check. You won't be charged twice." };
    } catch (err) {
      if (err instanceof ApiError && err.data.order) return await finish(err.data.order, err.message);
      return { message: err instanceof Error ? err.message : 'Something went wrong. Please try again.' };
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }, [request, start, testCard]);

  return { pay, busy };
}

// On launch: was the app closed in the middle of paying? If that payment went through, here is its order.
export async function recoverOrder(request: ReturnType<typeof useSession>['request']): Promise<PlacedOrder | null> {
  const attempt = await readAttempt();
  if (!attempt?.checkoutId) return null;
  const { order } = await request<Checkout>(`/checkouts/${attempt.checkoutId}/sync`, { method: 'POST' });
  if (order) await remove('attempt');
  return order;
}
