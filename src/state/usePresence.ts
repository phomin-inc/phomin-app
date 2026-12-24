// Tells dispatch "this customer is on this screen right now". It stops when they leave the screen or the app,
// and the server forgets it by itself within 20 seconds if the phone goes quiet.
import { useCallback } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSession } from './session';

const BEAT_MS = 8000;

export function usePresence(screen: 'checkout' | 'receipt' | null) {
  const { status, request } = useSession();

  useFocusEffect(
    useCallback(() => {
      if (!screen || status !== 'signedIn') return;
      let timer: ReturnType<typeof setInterval> | undefined;
      const quiet = () => {}; // never bother the customer about this
      const beat = () => void request('/presence', { method: 'PUT', body: { screen } }).catch(quiet);
      const start = () => { if (!timer) { beat(); timer = setInterval(beat, BEAT_MS); } };
      const stop = () => {
        if (!timer) return;
        clearInterval(timer);
        timer = undefined;
        void request(`/presence/${screen}`, { method: 'DELETE' }).catch(quiet);
      };
      if (AppState.currentState !== 'background') start();
      const sub = AppState.addEventListener('change', (s) => (s === 'active' ? start() : s === 'background' ? stop() : undefined));
      return () => { sub.remove(); stop(); };
    }, [screen, status, request]),
  );
}
