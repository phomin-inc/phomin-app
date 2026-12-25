import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BigButton } from '@/components/BigButton';
import { useSession } from '@/state/session';
import { color, font } from '@/theme';

export default function Account() {
  const insets = useSafeAreaInsets();
  const { status, signOut } = useSession();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const onSignOut = async () => {
    setBusy(true);
    setMessage('');
    try {
      await signOut();
    } catch {
      setMessage("Couldn't sign you out. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={[s.body, { paddingBottom: insets.bottom + 16 }]}>
      <Text style={s.title}>Your account</Text>
      {status === 'signedIn' && <Text style={s.note}>You're signed in on this phone.</Text>}
      {status === 'signedOut' && <Text style={s.note}>Sign in to order and follow your deliveries.</Text>}
      {message !== '' && <Text style={s.message} accessibilityLiveRegion="polite">{message}</Text>}
      {status === 'signedIn' && <BigButton label={busy ? 'One moment' : 'Sign out'} busy={busy} onPress={onSignOut} />}
      {status === 'signedOut' && <BigButton label="Sign in" onPress={() => router.push('/sign-in')} />}
      <BigButton label="Keep browsing" quiet onPress={() => router.back()} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.white },
  body: { padding: 16, paddingTop: 28, gap: 10 },
  title: { fontFamily: font.heavy, fontSize: 30, color: color.ink, marginBottom: 6 },
  note: { fontFamily: font.regular, fontSize: 16, color: color.soft },
  message: { fontFamily: font.semi, fontSize: 16, color: '#a3262a' },
});
