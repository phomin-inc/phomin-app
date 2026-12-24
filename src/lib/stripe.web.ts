export type CardResult = 'approved' | 'cancelled' | 'declined';
export async function stripeSheet(_key: string, _secret: string): Promise<CardResult> {
  throw new Error('Card payments work in the phone app, not the browser preview.');
}
