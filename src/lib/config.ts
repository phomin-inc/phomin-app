// Where the orders service lives. "localhost" works in the iOS Simulator, because it shares the Mac's network.
// On a real phone, set EXPO_PUBLIC_API_URL to the Mac's address, like http://192.168.1.20:4003
export const API = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4003';
