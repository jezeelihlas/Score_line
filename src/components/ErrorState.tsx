import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from './AppButton';
import { colors, spacing, typography } from '../theme';

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Couldn’t load teams</Text>
      <Text accessibilityRole="alert" style={styles.message}>{message}</Text>
      <AppButton label="Try Again" onPress={onRetry} variant="secondary" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  title: { color: colors.text, ...typography.title },
  message: { color: colors.textSecondary, ...typography.body, textAlign: 'center' },
});
