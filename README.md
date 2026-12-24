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

## Not real yet

- Dishes, restaurants, prices and times are samples in `src/data/home.ts`.
- `getHome()` waits 2.6 seconds on purpose, to show the skeleton.
- No payment, login, address or order is sent anywhere.

Before the first build, check `bundleIdentifier` in `app.json`. It can't change once the app is in App Store Connect.
