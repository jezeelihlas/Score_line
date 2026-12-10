import { useLocalSearchParams } from 'expo-router';

import NotePhotoScreen from '../../../features/notes/NotePhotoScreen';

export default function TeamNoteRoute() {
  const { teamId } = useLocalSearchParams<{ teamId: string }>();
  return <NotePhotoScreen teamId={teamId} />;
}
