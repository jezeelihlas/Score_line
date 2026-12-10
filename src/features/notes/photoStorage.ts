import { Platform } from 'react-native';
import { Directory, File, Paths } from 'expo-file-system';

const photoDirectory = new Directory(Paths.document, 'scoreline-user-photos');

export async function persistSelectedPhoto(sourceUri: string, teamId: string, fileName?: string | null): Promise<string> {
  if (Platform.OS === 'web') {
    throw new Error('Photo attachments are available in the Android and iOS app.');
  }
  photoDirectory.create({ idempotent: true, intermediates: true });
  const extension = fileName?.match(/\.([a-zA-Z0-9]{2,5})$/)?.[1]?.toLowerCase() ??
    sourceUri.match(/\.([a-zA-Z0-9]{2,5})(?:\?|$)/)?.[1]?.toLowerCase() ?? 'jpg';
  const safeTeamId = teamId.replace(/[^a-zA-Z0-9_-]/g, '_');
  const destination = new File(photoDirectory, `${safeTeamId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`);
  await new File(sourceUri).copy(destination);
  return destination.uri;
}

export async function deleteStoredPhoto(uri: string): Promise<void> {
  if (Platform.OS === 'web' || !uri.startsWith(photoDirectory.uri)) return;
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // Missing or already-removed files are safe to ignore during orphan cleanup.
  }
}
