import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { colors, spacing, typography } from '../../../theme';

export default function TeamNoteRoute() {
  const { teamId } = useLocalSearchParams<{ teamId: string }>();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Personal note & photo</Text>
      <Text style={styles.body}>For team {teamId}.</Text>
      <Text style={styles.body}>The editor will be added with the notes and photo features.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg, backgroundColor: colors.background },
  title: { color: colors.text, ...typography.heading },
  body: { color: colors.textSecondary, ...typography.body, marginTop: spacing.sm },
});
