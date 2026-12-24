import { Pressable, StyleSheet, Text } from 'react-native';
import { color, font } from '@/theme';

type Props = { label: string; onPress: () => void; quiet?: boolean; hot?: boolean; grow?: boolean; busy?: boolean; disabled?: boolean };

export function BigButton({ label, onPress, quiet, hot, grow, busy, disabled }: Props) {
  const back = quiet ? color.mist : hot ? color.run : color.deep;
  return (
    <Pressable onPress={onPress} disabled={busy || disabled} accessibilityRole="button" accessibilityState={{ busy, disabled: busy || disabled }} style={({ pressed }) => [s.button, { backgroundColor: back, opacity: disabled ? 0.4 : pressed || busy ? 0.8 : 1 }, grow && { flex: 1 }]}>
      <Text style={[s.label, { color: quiet || hot ? color.ink : color.white }]}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  button: { minHeight: 54, borderRadius: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  label: { fontFamily: font.bold, fontSize: 17 },
});
