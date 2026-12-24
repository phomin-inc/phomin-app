// Small private values, kept in the iPhone's Keychain. Long ones are saved in pieces, because the Keychain limits size.
import * as SecureStore from 'expo-secure-store';

const PIECE = 1800;

export async function save(key: string, value: string) {
  await remove(key);
  const n = Math.ceil(value.length / PIECE);
  for (let i = 0; i < n; i++) await SecureStore.setItemAsync(`${key}_${i}`, value.slice(i * PIECE, (i + 1) * PIECE));
  await SecureStore.setItemAsync(`${key}_n`, String(n));
}

export async function load(key: string) {
  const n = Number(await SecureStore.getItemAsync(`${key}_n`));
  let value = '';
  for (let i = 0; i < n; i++) {
    const piece = await SecureStore.getItemAsync(`${key}_${i}`);
    if (piece === null) return null;
    value += piece;
  }
  return n ? value : null;
}

export async function remove(key: string) {
  const n = Number(await SecureStore.getItemAsync(`${key}_n`));
  await SecureStore.deleteItemAsync(`${key}_n`);
  for (let i = 0; i < n; i++) await SecureStore.deleteItemAsync(`${key}_${i}`);
}
