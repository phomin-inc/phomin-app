// The 3D receipt. Every line of text is its own strip. We work out where each strip sits in 3D ourselves,
// because React Native, unlike a web page, does not let one 3D view live inside another.
import { useImperativeHandle, useState, type Ref } from 'react';
import { PanResponder, Platform, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue, useFrameCallback, useReducedMotion, useSharedValue, type SharedValue } from 'react-native-reanimated';
import type { Slice } from '@/state/pricing';
import { font } from '@/theme';

type Look = 'big' | 'bold';
export type PaperLine =
  | { type: 'blank' }
  | { type: 'rule' }
  | { type: 'center'; text: string; style?: Look }
  | { type: 'pair'; left: string; right: string; dot?: string; style?: Look }
  | { type: 'bar'; slices: Slice[] };
export type PaperHandle = { spin: () => void };

const SIMPLE = Platform.OS === 'android' || process.env.EXPO_PUBLIC_SIMPLE_PAPER === '1';
const W = 270; // paper width
const PITCH = 24; // distance from one line to the next
const H = SIMPLE ? 31 : 25; // strip height, a little more than PITCH so no gaps show
const EYE = 900; // how far away the viewer is
const HORIZON = 220; // the height the viewer looks at

type Pose = { y: number; z: number; a: number }[];

export function Paper({ lines, ref }: { lines: PaperLine[]; ref?: Ref<PaperHandle> }) {
  const n = lines.length;
  const calm = useReducedMotion();
  const [room, setRoom] = useState(0);
  const scale = room ? Math.min(1.25, (room - 16) / (n * PITCH)) : 0;

  const clock = useSharedValue(calm ? 99 : 0); // seconds since the paper started
  const turnX = useSharedValue(0);
  const turnY = useSharedValue(0);
  const speed = useSharedValue(0);
  const held = useSharedValue(false);

  useFrameCallback((frame) => {
    const dt = Math.min(0.05, (frame.timeSincePreviousFrame ?? 16) / 1000);
    if (!calm) clock.value += dt;
    if (held.value) return;
    const f = dt * 60; // 1 at 60 fps, 0.5 at 120 fps, so it feels the same on every phone
    turnY.value += speed.value * f;
    speed.value *= Math.pow(0.965, f);
    if (Math.abs(speed.value) < 1.2) turnY.value += (Math.round(turnY.value / 360) * 360 - turnY.value) * (1 - Math.pow(0.94, f));
    turnX.value *= Math.pow(0.94, f);
  });

  // Walk down the paper: each strip starts where the last one ended and adds its own bend.
  const pose = useDerivedValue<Pose>(() => {
    const t = clock.value;
    const opened = ((t - 0.35) * n) / 2.6;
    const out: Pose = [];
    let y = 0, z = 0, a = 0;
    for (let i = 0; i < n; i++) {
      const p = Math.min(1, Math.max(0, (opened - i) / 3));
      const open = 1 - Math.pow(1 - p, 3);
      const curl = i > n - 5 ? (i - n + 5) * 4 : 0;
      const wave = calm ? 0 : 1.7 * Math.sin(t * 1.7 - i * 0.42);
      a += ((1 - open) * (38 + i * 0.9) + open * (curl + wave)) * (Math.PI / 180);
      out.push({ y, z, a });
      y += PITCH * Math.cos(a);
      z += PITCH * Math.sin(a);
    }
    return out;
  });

  const [pan] = useState(() => {
    let x = 0, y = 0;
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => { x = 0; y = 0; held.value = true; speed.value = 0; },
      onPanResponderMove: (_, g) => {
        const dx = g.dx - x;
        turnY.value += dx * 0.6;
        speed.value = dx * 0.6;
        turnX.value = Math.max(-40, Math.min(40, turnX.value - (g.dy - y) * 0.3));
        x = g.dx; y = g.dy;
      },
      onPanResponderRelease: () => { held.value = false; },
      onPanResponderTerminate: () => { held.value = false; },
    });
  });

  useImperativeHandle(ref, () => ({ spin: () => { if (calm) turnY.value += 360; else speed.value = 13; } }), [calm, speed, turnY]);

  return (
    <View style={s.stage} onLayout={(e) => setRoom(e.nativeEvent.layout.height)} {...pan.panHandlers} accessible accessibilityLabel={spoken(lines)}>
      {scale > 0 && (
        <View style={s.pivot} pointerEvents="none">
          {lines.map((line, i) => <Strip key={i} line={line} i={i} scale={scale} pose={pose} clock={clock} turnX={turnX} turnY={turnY} calm={calm} />)}
        </View>
      )}
    </View>
  );
}

type StripProps = { line: PaperLine; i: number; scale: number; calm: boolean; pose: SharedValue<Pose>; clock: SharedValue<number>; turnX: SharedValue<number>; turnY: SharedValue<number> };

function Strip({ line, i, scale: k, calm, pose, clock, turnX, turnY }: StripProps) {
  const angles = useDerivedValue(() => {
    const sway = calm ? 0 : 9 * Math.sin(clock.value * 0.9);
    return { x: ((turnX.value - 4) * Math.PI) / 180, y: ((turnY.value + sway) * Math.PI) / 180 };
  });

  const place = useAnimatedStyle(() => {
    const p = pose.value[i];
    const { x: rx, y: ry } = angles.value;
    const tilt = p.a + rx; // bend of the paper plus tilt of the whole thing
    const midY = p.y + (H / 2) * Math.cos(p.a);
    const midZ = p.z + (H / 2) * Math.sin(p.a);
    const y0 = (midY * Math.cos(rx) - midZ * Math.sin(rx)) * k;
    const z1 = (midY * Math.sin(rx) + midZ * Math.cos(rx)) * k;
    const x0 = z1 * Math.sin(ry);
    const z0 = z1 * Math.cos(ry);
    // How the strip's own right and down directions point in space
    const right = { x: k * Math.cos(ry), z: -k * Math.sin(ry) };
    const down = { x: k * Math.sin(tilt) * Math.sin(ry), y: k * Math.cos(tilt), z: k * Math.sin(tilt) * Math.cos(ry) };
    // Perspective: things nearer the eye get divided by a smaller number, so they look bigger
    const w0 = 1 - z0 / EYE, wr = -right.z / EYE, wd = -down.z / EYE;
    const o = HORIZON - H / 2;
    const m = [right.x, o * wr, 0, wr, down.x, down.y + o * wd, 0, wd, 0, 0, 1, 0, x0, y0 - HORIZON + o * w0, 0, w0];
    const light = 1 - Math.cos(tilt);
    // Android can't take a full 3D matrix, so there each strip is placed, scaled and turned in simple steps
    const simple = [
      { translateX: x0 / w0 },
      { translateY: (y0 - HORIZON) / w0 + o },
      { perspective: EYE * w0 },
      { scale: k / w0 },
      { rotateY: `${angles.value.y}rad` },
      { rotateX: `${tilt}rad` },
    ];
    return {
      transform: (SIMPLE ? simple : Platform.OS === 'web' ? [{ matrix3d: m }] : [{ matrix: m }]) as never,
      backgroundColor: `rgb(${Math.round(251 - 26 * light)}, ${Math.round(250 - 34 * light)}, ${Math.round(244 - 66 * light)})`,
    };
  });

  // Hide the print when we see the back of the paper, or when the strip is still inside the roll
  const print = useAnimatedStyle(() => {
    const bend = pose.value[i].a;
    return { opacity: bend < Math.PI / 2 && Math.cos(bend + angles.value.x) * Math.cos(angles.value.y) > 0 ? 1 : 0 };
  });

  return <Animated.View style={[s.strip, place]}><Animated.View style={[s.print, print]}><Print line={line} /></Animated.View></Animated.View>;
}

function Print({ line }: { line: PaperLine }) {
  switch (line.type) {
    case 'rule':
      return <View style={s.rule}>{Array.from({ length: 24 }, (_, i) => <View key={i} style={s.dash} />)}</View>;
    case 'center':
      return <Text allowFontScaling={false} numberOfLines={1} style={[s.text, s.center, line.style && s[line.style]]}>{line.text}</Text>;
    case 'pair':
      return (
        <>
          {line.dot && <View style={[s.dot, { backgroundColor: line.dot }]} />}
          <Text allowFontScaling={false} numberOfLines={1} style={[s.text, { flex: 1 }, line.style && s[line.style]]}>{line.left}</Text>
          <Text allowFontScaling={false} style={[s.text, line.style && s[line.style]]}>{line.right}</Text>
        </>
      );
    case 'bar':
      return <View style={s.bar}>{line.slices.map((x) => <View key={x.label} style={{ flex: x.amount, backgroundColor: x.color, borderRadius: 3 }} />)}</View>;
    default:
      return null;
  }
}

const spoken = (lines: PaperLine[]) =>
  lines.map((l) => (l.type === 'center' ? l.text : l.type === 'pair' ? `${l.left} ${l.right}` : '')).filter(Boolean).join(', ');

const s = StyleSheet.create({
  stage: { flex: 1, alignItems: 'center' },
  pivot: { width: W, height: 1, marginTop: -4 },
  strip: { position: 'absolute', left: 0, top: 0, width: W, height: H },
  print: { height: 25, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 },
  text: { fontFamily: font.regular, fontSize: 15, color: '#10291f', fontVariant: ['tabular-nums'] },
  center: { flex: 1, textAlign: 'center' },
  big: { fontFamily: font.heavy, fontSize: 20 },
  bold: { fontFamily: font.bold, fontSize: 16 },
  rule: { flex: 1, flexDirection: 'row', justifyContent: 'space-between' },
  dash: { width: 6, height: 2, backgroundColor: '#9db3a4' },
  dot: { width: 10, height: 10, borderRadius: 3, marginRight: 7 },
  bar: { flex: 1, flexDirection: 'row', height: 14, gap: 2 },
});
