import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '../../components/AppButton';
import { EmptyState } from '../../components/EmptyState';
import { deleteTeamNote, saveTeamNote } from '../favourites/favouritesSlice';
import { useAppDispatch, useAppSelector } from '../../state/hooks';
import { colors, radius, spacing, typography } from '../../theme';

export default function NotePhotoScreen({ teamId }: { teamId: string }) {
  const dispatch = useAppDispatch();
  const team = useAppSelector((state) => state.favourites.teams[teamId]);
  const savedNote = useAppSelector((state) => state.favourites.notes[teamId] ?? '');
  const [note, setNote] = useState(savedNote);

  useEffect(() => setNote(savedNote), [savedNote]);

  if (!team) {
    return <EmptyState title="Favourite this team first" message="Personal notes are attached to your saved teams." />;
  }

  const save = () => {
    dispatch(saveTeamNote({ teamId, note }));
    router.back();
  };

  const remove = () => {
    dispatch(deleteTeamNote(teamId));
    setNote('');
    router.back();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.kicker}>PERSONAL SPACE · {team.name.toUpperCase()}</Text>
          <Text style={styles.title}>{savedNote ? 'Edit your note' : 'Save a memory'}</Text>
          <Text style={styles.subtitle}>Keep a thought, matchday memory or reminder with this favourite.</Text>

          <TextInput
            accessibilityLabel={`Personal note for ${team.name}`}
            value={note}
            onChangeText={setNote}
            placeholder="Write a note about this team…"
            placeholderTextColor={colors.textSecondary}
            multiline
            maxLength={500}
            textAlignVertical="top"
            style={styles.input}
          />
          <Text style={styles.counter}>{note.length}/500</Text>

          <View style={styles.actions}>
            <AppButton label="Save Note" onPress={save} />
            {savedNote ? <AppButton label="Delete Note" onPress={remove} variant="secondary" /> : null}
            <AppButton label="Cancel" onPress={() => router.back()} variant="text" />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { flexGrow: 1, width: '100%', maxWidth: 640, alignSelf: 'center', padding: spacing.lg },
  kicker: { color: colors.primary, ...typography.caption, letterSpacing: 1.1 },
  title: { color: colors.text, ...typography.heading, marginTop: spacing.md },
  subtitle: { color: colors.textSecondary, ...typography.body, marginTop: spacing.xs },
  input: {
    minHeight: 200,
    color: colors.text,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    padding: spacing.md,
    marginTop: spacing.lg,
    ...typography.body,
  },
  counter: { alignSelf: 'flex-end', color: colors.textSecondary, ...typography.caption, marginTop: spacing.xs },
  actions: { gap: spacing.sm, marginTop: spacing.lg },
});
