import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { colors, spacing, typography } from '../../../theme';

export default function TeamDetailsRoute() {
  const { teamId } = useLocalSearchParams<{ teamId: string }>();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Team details</Text>
      <Text style={styles.body}>Selected team ID: {teamId}</Text>
      <Text style={styles.body}>Team data will load here.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg, backgroundColor: colors.background },
  title: { color: colors.text, ...typography.heading },
  body: { color: colors.textSecondary, ...typography.body, marginTop: spacing.sm },
});
