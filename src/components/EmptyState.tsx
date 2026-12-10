import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '../theme';

export function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', padding: spacing.xl, gap: spacing.sm },
  title: { color: colors.text, ...typography.title, textAlign: 'center' },
  message: { color: colors.textSecondary, ...typography.body, textAlign: 'center' },
});
