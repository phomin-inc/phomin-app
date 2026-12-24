// Stands in for the card sheet until Stripe is switched on. It says clearly that it's pretend.
import { StyleSheet, Text, View } from 'react-native';
import { color, font } from '@/theme';
import { BigButton } from './BigButton';

export function TestCard({ total, onPick }: { total: string; onPick: (choice: 'approve' | 'decline' | 'cancel') => void }) {
  return (
    <View style={s.shade}>
      <View style={s.sheet} accessibilityViewIsModal>
        <Text style={s.title}>Test payment</Text>
        <Text style={s.note}>This is a pretend card. No money moves. Pick what the card should do with {total}.</Text>
        <BigButton label="Approve the card" hot onPress={() => onPick('approve')} />
        <BigButton label="Decline the card" quiet onPress={() => onPick('decline')} />
        <BigButton label="Cancel payment" quiet onPress={() => onPick('cancel')} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  shade: { ...StyleSheet.absoluteFill, backgroundColor: '#07211aaa', justifyContent: 'flex-end' },
  sheet: { backgroundColor: color.white, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingBottom: 40, gap: 10 },
  title: { fontFamily: font.heavy, fontSize: 26, color: color.ink },
  note: { fontFamily: font.regular, fontSize: 16, color: color.soft, marginBottom: 6 },
});
