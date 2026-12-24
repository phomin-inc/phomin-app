import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BigButton } from '@/components/BigButton';
import { ApiError, call } from '@/lib/api';
import { useSession } from '@/state/session';
import { color, font } from '@/theme';

type Step = 'signIn' | 'signUp' | 'code';
const TITLE: Record<Step, string> = { signIn: 'Sign in to order', signUp: 'Create your account', code: 'Check your email' };
const ACTION: Record<Step, string> = { signIn: 'Sign in', signUp: 'Create account', code: 'Confirm' };

export default function SignIn() {
  const insets = useSafeAreaInsets();
  const { signIn } = useSession();
  const [step, setStep] = useState<Step>('signIn');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [testMode, setTestMode] = useState(false);

  useEffect(() => { call<{ auth: string }>('/health').then((h) => setTestMode(h.auth === 'local')).catch(() => {}); }, []);

  const run = async (work: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try {
      await work();
    } catch (err) {
      if (err instanceof ApiError && err.data.step === 'confirm') setStep('code');
      setMessage(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  };
  const enter = async (e: string, p: string) => { await signIn(e.trim(), p); router.back(); };
  const submit = () => run(async () => {
    if (step === 'signIn') return enter(email, password);
    if (step === 'signUp') { await call('/auth/signup', { body: { name, email, password } }); setStep('code'); return; }
    await call('/auth/confirm', { body: { email, code } });
    await enter(email, password);
  });

  return (
    <ScrollView style={s.screen} contentContainerStyle={[s.body, { paddingBottom: insets.bottom + 16 }]} keyboardShouldPersistTaps="handled">
      <Text style={s.title}>{TITLE[step]}</Text>
      {step === 'code'
        ? <Field label="Code from your email" value={code} onChangeText={setCode} keyboardType="number-pad" textContentType="oneTimeCode" />
        : (
          <>
            {step === 'signUp' && <Field label="Your name" value={name} onChangeText={setName} textContentType="name" />}
            <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" textContentType="username" />
            <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry textContentType={step === 'signUp' ? 'newPassword' : 'password'} />
          </>
        )}
      {message !== '' && <Text style={s.message} accessibilityLiveRegion="polite">{message}</Text>}
      <BigButton label={busy ? 'One moment' : ACTION[step]} onPress={submit} />
      {step !== 'code' && <BigButton quiet label={step === 'signIn' ? 'Create an account' : 'I have an account'} onPress={() => { setMessage(''); setStep(step === 'signIn' ? 'signUp' : 'signIn'); }} />}
      {testMode && <BigButton hot label="Use the test account" onPress={() => run(() => enter('kobe@phomin.test', 'phomin-test'))} />}
    </ScrollView>
  );
}

function Field({ label, ...input }: { label: string } & React.ComponentProps<typeof TextInput>) {
  return (
    <>
      <Text style={s.label}>{label}</Text>
      <TextInput style={s.input} accessibilityLabel={label} {...input} />
    </>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.white },
  body: { padding: 16, paddingTop: 28, gap: 10 },
  title: { fontFamily: font.heavy, fontSize: 30, color: color.ink, marginBottom: 6 },
  label: { fontFamily: font.semi, fontSize: 15, color: color.ink },
  input: { height: 52, borderRadius: 14, backgroundColor: color.mist, paddingHorizontal: 14, fontFamily: font.regular, fontSize: 17, color: color.ink },
  message: { fontFamily: font.semi, fontSize: 16, color: '#a3262a' },
});
