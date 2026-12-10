import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '../../theme';

export default function DiscoverRoute() {
  return (
    <View style={styles.container}>
      <Text style={styles.brand}>SCORELINE</Text>
      <Text style={styles.title}>Discover</Text>
      <Text style={styles.body}>The team directory will appear here.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg, backgroundColor: colors.background },
  brand: { color: colors.primary, ...typography.caption, letterSpacing: 2 },
  title: { color: colors.text, ...typography.heading, marginTop: spacing.md },
  body: { color: colors.textSecondary, ...typography.body, marginTop: spacing.sm },
});
