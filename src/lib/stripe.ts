// Stripe's own payment sheet. Card numbers go straight to Stripe and never touch our code.
import { initPaymentSheet, initStripe, PaymentSheetError, presentPaymentSheet } from '@stripe/stripe-react-native';

export type CardResult = 'approved' | 'cancelled' | 'declined';

export async function stripeSheet(publishableKey: string, clientSecret: string): Promise<CardResult> {
  await initStripe({ publishableKey, urlScheme: 'phomin' });
  const ready = await initPaymentSheet({ merchantDisplayName: 'Phomin', paymentIntentClientSecret: clientSecret, returnURL: 'phomin://stripe-redirect' });
  if (ready.error) throw new Error(ready.error.message);
  const { error } = await presentPaymentSheet();
  if (!error) return 'approved';
  return error.code === PaymentSheetError.Canceled ? 'cancelled' : 'declined';
}
