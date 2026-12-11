import { useEffect, useRef, useState } from 'react';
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
import {
  deleteTeamNote,
  deleteTeamPhoto,
  saveTeamNote,
  saveTeamPhoto,
} from '../favourites/favouritesSlice';
import { saveFavourites } from '../favourites/favouritesStorage';
import { PhotoPicker } from './components/PhotoPicker';
import { deleteStoredPhoto } from './photoStorage';
import { useAppDispatch, useAppSelector } from '../../state/hooks';
import { colors, radius, spacing, typography } from '../../theme';
import { validateTeamMemory } from '../../utils/validators';

export default function NotePhotoScreen({ teamId }: { teamId: string }) {
  const dispatch = useAppDispatch();
  const teams = useAppSelector((state) => state.favourites.teams);
  const notes = useAppSelector((state) => state.favourites.notes);
  const photos = useAppSelector((state) => state.favourites.photos);
  const team = teams[teamId];
  const savedNote = notes[teamId] ?? '';
  const savedPhoto = photos[teamId];
  const [note, setNote] = useState(savedNote);
  const [photoDraft, setPhotoDraft] = useState<string | undefined>(savedPhoto);
  const [saveError, setSaveError] = useState<string>();
  const [noteError, setNoteError] = useState<string>();
  const stagedPhoto = useRef<string | undefined>(undefined);
  const savedPhotoRef = useRef<string | undefined>(savedPhoto);

  useEffect(() => () => {
    const stagedUri = stagedPhoto.current;
    if (stagedUri && stagedUri !== savedPhotoRef.current) void deleteStoredPhoto(stagedUri);
  }, []);

  if (!team) {
    return <EmptyState title="Favourite this team first" message="Personal notes are attached to your saved teams." />;
  }

  const save = () => {
    const validation = validateTeamMemory({
      note,
      photoUri: photoDraft,
      hasExistingMemory: Boolean(savedNote || savedPhoto),
    });
    setNoteError(validation.note);
    if (validation.note) return;

    void (async () => {
      setSaveError(undefined);
      const nextNotes = { ...notes };
      if (note.trim()) nextNotes[teamId] = note.trim();
      else delete nextNotes[teamId];
      const nextPhotos = { ...photos };
      if (photoDraft) nextPhotos[teamId] = photoDraft;
      else delete nextPhotos[teamId];
      try {
        await saveFavourites(Object.values(teams), nextNotes, nextPhotos);
        dispatch(saveTeamNote({ teamId, note }));
        if (photoDraft !== savedPhoto) {
          if (photoDraft) dispatch(saveTeamPhoto({ teamId, photoUri: photoDraft }));
          else dispatch(deleteTeamPhoto(teamId));
        }
        savedPhotoRef.current = photoDraft;
        stagedPhoto.current = undefined;
        router.back();
      } catch {
        setSaveError('Your changes could not be saved. Check device storage and try again.');
      }
    })();
  };

  const remove = () => {
    dispatch(deleteTeamNote(teamId));
    setNote('');
  };

  const changePhoto = (uri: string | undefined) => {
    const previousStaged = stagedPhoto.current;
    if (previousStaged && previousStaged !== savedPhotoRef.current && previousStaged !== uri) {
      void deleteStoredPhoto(previousStaged);
    }
    stagedPhoto.current = uri && uri !== savedPhotoRef.current ? uri : undefined;
    setPhotoDraft(uri);
    setNoteError(validateTeamMemory({
      note,
      photoUri: uri,
      hasExistingMemory: Boolean(savedNote || savedPhoto),
    }).note);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.kicker}>PERSONAL SPACE · {team.name.toUpperCase()}</Text>
          <Text style={styles.title}>{savedNote ? 'Edit your note' : 'Save a memory'}</Text>
          <Text style={styles.subtitle}>Keep a thought, matchday memory or reminder with this favourite.</Text>

          <View style={styles.photoSection}>
            <Text style={styles.sectionTitle}>Team photo</Text>
            <PhotoPicker teamId={teamId} photoUri={photoDraft} onPhotoChange={changePhoto} />
          </View>

          <TextInput
            accessibilityLabel={`Personal note for ${team.name}`}
            value={note}
            onChangeText={(value) => {
              setNote(value);
              if (noteError) {
                setNoteError(validateTeamMemory({
                  note: value,
                  photoUri: photoDraft,
                  hasExistingMemory: Boolean(savedNote || savedPhoto),
                }).note);
              }
            }}
            placeholder="Write a note about this team…"
            placeholderTextColor={colors.textSecondary}
            multiline
            maxLength={500}
            textAlignVertical="top"
            style={[styles.input, noteError ? styles.invalidInput : undefined]}
          />
          <Text style={styles.counter}>{note.length}/500</Text>
          {noteError ? <Text accessibilityRole="alert" style={styles.error}>{noteError}</Text> : null}

          {saveError ? <Text accessibilityRole="alert" style={styles.error}>{saveError}</Text> : null}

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
  photoSection: { gap: spacing.sm, marginTop: spacing.lg },
  sectionTitle: { color: colors.text, ...typography.title },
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
  invalidInput: { borderColor: colors.error },
  counter: { alignSelf: 'flex-end', color: colors.textSecondary, ...typography.caption, marginTop: spacing.xs },
  error: { color: colors.error, ...typography.caption },
  actions: { gap: spacing.sm, marginTop: spacing.lg },
});
