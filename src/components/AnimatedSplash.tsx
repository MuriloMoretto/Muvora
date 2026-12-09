import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '../constants/theme';
import { splashStore } from '../services/splashStore';
import { Gradient } from './ui';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// Comprimento do traço do M e do check (em unidades do desenho), para animar o "desenhar".
const M_LENGTH = 1940;
const CHECK_LENGTH = 175;

const LOGO = 190;

/**
 * Tela de abertura animada: o M é desenhado traço a traço, o selo de check surge e o nome
 * aparece. A tela nativa de abertura é só um fundo liso da mesma cor, então a troca é contínua.
 */
export function AnimatedSplash({ onFinish }: { onFinish: () => void }) {
  const draw = useRef(new Animated.Value(0)).current; // 0..1: traço do M
  const badge = useRef(new Animated.Value(0)).current; // 0..1: selo
  const check = useRef(new Animated.Value(0)).current; // 0..1: check
  const text = useRef(new Animated.Value(0)).current; // 0..1: nome
  const bg = useRef(new Animated.Value(0)).current; // 0..1: degradê
  const out = useRef(new Animated.Value(1)).current; // opacidade da tela toda

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
    Animated.sequence([
      Animated.parallel([
        Animated.timing(bg, { toValue: 1, duration: 700, useNativeDriver: false }),
        Animated.timing(draw, { toValue: 1, duration: 1100, easing: Easing.out(Easing.cubic), delay: 150, useNativeDriver: false }),
      ]),
      Animated.parallel([
        Animated.spring(badge, { toValue: 1, friction: 5, tension: 120, useNativeDriver: false }),
        Animated.timing(check, { toValue: 1, duration: 350, delay: 120, easing: Easing.out(Easing.quad), useNativeDriver: false }),
        Animated.timing(text, { toValue: 1, duration: 500, delay: 100, useNativeDriver: false }),
      ]),
      Animated.delay(550),
      Animated.timing(out, { toValue: 0, duration: 350, useNativeDriver: false }),
    ]).start(() => onFinish());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const mOffset = draw.interpolate({ inputRange: [0, 1], outputRange: [M_LENGTH, 0] });
  const checkOffset = check.interpolate({ inputRange: [0, 1], outputRange: [CHECK_LENGTH, 0] });
  const badgeRadius = badge.interpolate({ inputRange: [0, 1], outputRange: [0, 115] });
  const textShift = text.interpolate({ inputRange: [0, 1], outputRange: [14, 0] });

  return (
    <Animated.View style={[styles.root, { opacity: out }]} pointerEvents="auto">
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: bg }]}>
        <Gradient style={StyleSheet.absoluteFill} />
      </Animated.View>
      <View style={styles.center}>
        <Svg width={LOGO} height={LOGO} viewBox="112 85 800 800">
          <AnimatedPath
            d="M230 760V290L400 540 512 380 624 540 794 290V760"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={96}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={[M_LENGTH, M_LENGTH]}
            strokeDashoffset={mOffset}
            transform="translate(0,-40)"
          />
          <AnimatedCircle cx={765} cy={745} r={badgeRadius} fill="#FBBF24" />
          <AnimatedPath
            d="M708 745l42 42 72-84"
            fill="none"
            stroke={colors.primary}
            strokeWidth={36}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={[CHECK_LENGTH, CHECK_LENGTH]}
            strokeDashoffset={checkOffset}
          />
        </Svg>
        <Animated.View style={{ opacity: text, transform: [{ translateY: textShift }], alignItems: 'center' }}>
          <Text style={styles.name}>Muvora</Text>
          <Text style={styles.tagline}>Tudo no seu tempo, de forma simples.</Text>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

/** Marca o fim da animação para quem está esperando (por exemplo, o pedido do nome). */
export const finishSplash = () => splashStore.finish();

const styles = StyleSheet.create({
  root: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: colors.primary, zIndex: 100, elevation: 100 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18 },
  name: { color: '#FFFFFF', fontSize: 40, fontWeight: '800', letterSpacing: 1.5 },
  tagline: { color: '#E0E7FF', fontSize: 14, marginTop: 4 },
});
