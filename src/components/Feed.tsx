// Turns the server's list of sections into components. An unknown section is skipped.
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import type { SharedValue } from 'react-native-reanimated';
import { SvgXml } from 'react-native-svg';
import type { Kind, Section } from '@/data/home';
import { useBag } from '@/state/bag';
import { color, font, money } from '@/theme';
import { plate } from './art';
import { HeroRotator } from './HeroRotator';

type Props = {
  sections: Section[];
  slide: SharedValue<number>;
  kind: Kind | 'All';
  query: string;
  onKind: (k: Kind | 'All') => void;
  onJump: (k: Kind) => void;
  onDishesLayout: (y: number) => void;
};

export function Feed({ sections, slide, kind, query, onKind, onJump, onDishesLayout }: Props) {
  const { add } = useBag();

  return (
    <>
      {sections.map((section) => {
        switch (section.component) {
          case 'hero.rotate':
            return <HeroRotator key={section.id} slides={section.slides} seconds={section.seconds} slide={slide} onPick={onJump} />;

          case 'rail.filter':
            return (
              <Block key={section.id} title={section.title}>
                <Rail>
                  {(['All', ...section.kinds] as const).map((k) => (
                    <Pressable key={k} onPress={() => onKind(k)} style={[s.chip, k === kind && { backgroundColor: color.pink }]} accessibilityRole="button" accessibilityState={{ selected: k === kind }}>
                      <Text style={s.chipText}>{k}</Text>
                    </Pressable>
                  ))}
                </Rail>
              </Block>
            );

          case 'rail.shop':
            return (
              <Block key={section.id} title={section.title}>
                <Rail>
                  {section.shops.map((shop) => (
                    <Pressable key={shop.name} onPress={() => onJump(shop.kind)} style={[s.shop, { backgroundColor: shop.color }]} accessibilityRole="button">
                      <Text style={s.shopMin}>{shop.min} min</Text>
                      <Text style={s.shopName}>{shop.name}</Text>
                      <Text style={s.shopKind}>{shop.kind}</Text>
                    </Pressable>
                  ))}
                </Rail>
              </Block>
            );

          case 'list.dish': {
            const q = query.trim().toLowerCase();
            const hits = section.dishes.filter((d) => (kind === 'All' || d.kind === kind) && `${d.name} ${d.shop} ${d.kind}`.toLowerCase().includes(q));
            return (
              <Block key={section.id} title={section.title} onY={onDishesLayout}>
                {hits.map((dish) => (
                  <View key={dish.id} style={s.dish}>
                    <SvgXml xml={plate(dish)} width={92} height={72} />
                    <View style={s.dishText}>
                      <Text style={s.dishName}>{dish.name}</Text>
                      <Text style={s.dishNote}>{dish.shop}</Text>
                      <Text style={s.dishNote}>{money(dish.price)}</Text>
                    </View>
                    <Pressable
                      style={s.add}
                      accessibilityRole="button"
                      accessibilityLabel={`Add ${dish.name}`}
                      onPress={() => { add(dish.id); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); }}
                    >
                      <Text style={s.addText}>+</Text>
                    </Pressable>
                  </View>
                ))}
                {hits.length === 0 && <Text style={s.fine}>Nothing matches. Try All, or a shorter search.</Text>}
              </Block>
            );
          }

          case 'info.fee':
            return (
              <Block key={section.id} title={section.title}>
                <View style={s.tiers}>
                  <Tier fee="$3" when="1 item" by="Robot or scooter" />
                  <Tier fee="$6" when="2 items or more" by="Scooter, biker, car or optimal" />
                </View>
              </Block>
            );

          default:
            return null;
        }
      })}
      <Text style={s.fine}>Sample restaurants, prices and times.</Text>
    </>
  );
}

function Block({ title, children, onY }: { title: string; children: React.ReactNode; onY?: (y: number) => void }) {
  return (
    <View style={s.block} onLayout={onY && ((e) => onY(e.nativeEvent.layout.y))}>
      <Text style={s.title}>{title}</Text>
      {children}
    </View>
  );
}

function Rail({ children }: { children: React.ReactNode }) {
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.rail}>{children}</ScrollView>;
}

function Tier({ fee, when, by }: { fee: string; when: string; by: string }) {
  return (
    <View style={s.tier}>
      <Text style={s.tierFee}>{fee}</Text>
      <Text style={s.tierWhen}>{when}</Text>
      <Text style={s.dishNote}>{by}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  block: { paddingTop: 26 },
  title: { fontFamily: font.bold, fontSize: 22, color: color.ink, paddingHorizontal: 16, paddingBottom: 12 },
  rail: { gap: 10, paddingHorizontal: 16 },
  chip: { height: 44, paddingHorizontal: 18, borderRadius: 14, backgroundColor: color.mist, justifyContent: 'center' },
  chipText: { fontFamily: font.semi, fontSize: 16, color: color.ink },
  shop: { width: 232, borderRadius: 22, padding: 18 },
  shopName: { fontFamily: font.bold, fontSize: 22, color: color.ink },
  shopKind: { fontFamily: font.regular, fontSize: 16, color: color.ink },
  shopMin: { fontFamily: font.heavy, fontSize: 38, color: color.ink, marginBottom: 8 },
  dish: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 10 },
  dishText: { flex: 1 },
  dishName: { fontFamily: font.bold, fontSize: 18, color: color.ink },
  dishNote: { fontFamily: font.regular, fontSize: 14, color: color.soft },
  add: { width: 48, height: 48, borderRadius: 16, backgroundColor: color.deep, alignItems: 'center', justifyContent: 'center' },
  addText: { color: color.white, fontSize: 26, lineHeight: 30, fontFamily: font.regular },
  tiers: { flexDirection: 'row', gap: 8, paddingHorizontal: 16 },
  tier: { flex: 1, borderRadius: 18, backgroundColor: color.mist, padding: 14 },
  tierFee: { fontFamily: font.heavy, fontSize: 26, color: color.ink },
  tierWhen: { fontFamily: font.semi, fontSize: 16, color: color.ink },
  fine: { fontFamily: font.regular, fontSize: 14, color: color.soft, paddingHorizontal: 16, paddingTop: 20 },
});
