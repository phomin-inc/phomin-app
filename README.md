# Phomin

Customer app. Expo SDK 58, React Native, TypeScript, Expo Router.

## Run it

    npm install
    npm start

Opens in the Phomin development build on your phone. Make that build once with:

    npx eas-cli@latest build --profile development --platform ios

Quick look in a browser: `npm run web`

## Where things are

| Change this | In this file |
| --- | --- |
| Colours, fonts | `src/theme.ts` |
| Dishes, restaurants, hero slides, seconds per slide | `src/data/home.ts` |
| Delivery fee, ride choices, who gets what | `src/state/pricing.ts` |
| Drawings | `src/components/art.ts` |
| Home screen and launch timing | `src/app/index.tsx` |
| Bag and ride choice | `src/app/bag.tsx` |
| Receipt text | `src/app/receipt.tsx` |
| 3D paper | `src/components/Paper.tsx` |
| Pay, retries, duplicate protection | `src/state/useCheckout.ts` |
| Sign-in | `src/state/session.tsx`, `src/app/sign-in.tsx` |
| Server address | `src/lib/config.ts` |

## Not real yet

- Dishes and restaurants are samples. The app's list is in `src/data/home.ts` and the server's prices are in `services/orders/db/sample_data.sql`. The server's prices are what gets charged.
- `getHome()` waits 2.6 seconds on purpose, to show the skeleton.
- Drop-off spots are four sample places. There is no address entry yet.

The app now has new native parts (secure storage and Stripe), so the old development build can't run it. Make a new one with `npx expo run:ios`.

Before the first store build, check `bundleIdentifier` in `app.json`. It can't change once the app is in App Store Connect.
