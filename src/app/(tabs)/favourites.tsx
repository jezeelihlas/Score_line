import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '../../theme';

export default function FavouritesRoute() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your favourites</Text>
      <Text style={styles.body}>Teams you save will be collected here.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg, backgroundColor: colors.background },
  title: { color: colors.text, ...typography.heading },
  body: { color: colors.textSecondary, ...typography.body, marginTop: spacing.sm },
});
