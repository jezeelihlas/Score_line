import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '../components/AppButton';
import { colors, radius, spacing, typography } from '../theme';

type WelcomeScreenProps = {
  onGetStarted: () => void;
  onLogin: () => void;
};

export default function WelcomeScreen({ onGetStarted, onLogin }: WelcomeScreenProps) {
  const { width } = useWindowDimensions();
  const compact = width < 380;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
       <View style={styles.content}>
        <View style={styles.brandRow}>
          <View style={styles.brandMark}>
            <Text style={styles.brandMarkText}>S</Text>
          </View>
          <Text style={styles.brand}>SCORELINE</Text>
        </View>

        <View style={[styles.hero, compact && styles.heroCompact]}>
          <View style={styles.heroGlow} />
          <View style={styles.pitch}>
            <View style={styles.pitchLine} />
            <View style={styles.pitchCircle} />
            <View style={styles.pitchBall}>
              <Text style={styles.ballGlyph}>✦</Text>
            </View>
          </View>
          <View style={styles.liveTag}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>YOUR GAME, YOUR WAY</Text>
          </View>
        </View>

        <View style={styles.copy}>
          <Text style={styles.eyebrow}>DISCOVER · FOLLOW · FAVOURITE</Text>
          <Text style={[styles.title, compact && styles.titleCompact]}>
            Every team has{ '\n' }
            <Text style={styles.titleAccent}>a story.</Text>
          </Text>
          <Text style={styles.description}>
            Find the teams you love, keep them close, and make every matchday personal.
          </Text>
        </View>

        <View style={styles.actions}>
          <AppButton label="Get Started" onPress={onGetStarted} />
          <AppButton label="I already have an account  ·  Sign in" onPress={onLogin} variant="text" />
        </View>

        <Text style={styles.footer}>THE HOME OF YOUR SPORTS PASSION</Text>
       </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  scrollContent: { flexGrow: 1, backgroundColor: colors.background },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    justifyContent: 'space-between',
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  brandMark: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandMarkText: { color: colors.background, fontSize: 22, fontWeight: '900' },
  brand: { color: colors.text, fontSize: 16, letterSpacing: 2.4, fontWeight: '800' },
  hero: {
    height: 270,
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCompact: { height: 220 },
  heroGlow: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: colors.heroGlow,
    opacity: 0.65,
  },
  pitch: {
    width: 182,
    height: 182,
    borderWidth: 1,
    borderColor: colors.heroLine,
    borderRadius: 91,
    justifyContent: 'center',
    alignItems: 'center',
    transform: [{ rotate: '-18deg' }],
  },
  pitchLine: { position: 'absolute', width: 1, height: '100%', backgroundColor: colors.heroLine },
  pitchCircle: { width: 58, height: 58, borderWidth: 1, borderColor: colors.heroLine, borderRadius: 29 },
  pitchBall: {
    position: 'absolute',
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
  },
  ballGlyph: { fontSize: 34, color: colors.background, fontWeight: '900' },
  liveTag: {
    position: 'absolute',
    bottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.heroTag,
  },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.primary },
  liveText: { color: colors.textSecondary, fontSize: 10, fontWeight: '700', letterSpacing: 1.2 },
  copy: { alignItems: 'center', paddingHorizontal: spacing.sm },
  eyebrow: {
    color: colors.primary,
    fontSize: 11,
    lineHeight: 18,
    letterSpacing: 1.8,
    fontWeight: '700',
    textAlign: 'center',
  },
  title: {
    color: colors.text,
    ...typography.display,
    fontSize: 38,
    lineHeight: 46,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  titleCompact: { fontSize: 34, lineHeight: 41 },
  titleAccent: { color: colors.primary },
  description: {
    color: colors.textSecondary,
    ...typography.body,
    textAlign: 'center',
    marginTop: spacing.sm,
    maxWidth: 340,
  },
  actions: { gap: spacing.xs, marginTop: spacing.lg },
  footer: {
    color: colors.textMuted,
    fontSize: 10,
    letterSpacing: 1.8,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: spacing.sm,
  },
});
