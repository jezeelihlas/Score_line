import { useState } from 'react';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Image, Platform, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../../../components/AppButton';
import { colors, radius, spacing, typography } from '../../../theme';
import { persistSelectedPhoto } from '../photoStorage';

type PhotoPickerProps = {
  teamId: string;
  photoUri?: string;
  onPhotoChange: (uri: string | undefined) => void;
};

export function PhotoPicker({ teamId, photoUri, onPhotoChange }: PhotoPickerProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const selectPhoto = async (source: 'gallery' | 'camera') => {
    if (Platform.OS === 'web') return;
    setBusy(true);
    setError(undefined);
    try {
      const permission = source === 'gallery'
        ? await ImagePicker.requestMediaLibraryPermissionsAsync()
        : await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        setError(source === 'gallery'
          ? 'Photo access was denied. You can still save your note; allow Photos access in device settings to attach an image.'
          : 'Camera access was denied. You can still choose a photo from your gallery or save your note.');
        return;
      }

      const result = source === 'gallery'
        ? await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [4, 3], quality: 0.85 })
        : await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [4, 3], quality: 0.85 });
      if (result.canceled || !result.assets[0]) return;
      const asset = result.assets[0];
      if (!asset.uri || (asset.type && asset.type !== 'image')) {
        setError('Choose a valid image file.');
        return;
      }
      if (asset.mimeType && !asset.mimeType.startsWith('image/')) {
        setError('The selected file must be an image.');
        return;
      }
      if (asset.fileSize !== undefined && asset.fileSize > 10 * 1024 * 1024) {
        setError('Choose an image smaller than 10 MB.');
        return;
      }
      const durableUri = await persistSelectedPhoto(asset.uri, teamId, asset.fileName);
      onPhotoChange(durableUri);
    } catch {
      setError('The photo could not be saved on this device. Try another image or check available storage.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.container}>
      {photoUri ? (
        <Image
          source={{ uri: photoUri }}
          style={styles.preview}
          resizeMode="cover"
          accessibilityLabel="Selected personal team photo"
        />
      ) : (
        <View style={styles.placeholder}>
          <Feather name="image" size={30} color={colors.textSecondary} />
          <Text style={styles.placeholderText}>Add a photo to your team memory</Text>
        </View>
      )}

      {Platform.OS === 'web' ? (
        <Text style={styles.note}>Photo attachments are available in the Android and iOS app.</Text>
      ) : (
        <View style={styles.buttons}>
          <AppButton label="Choose from Gallery" onPress={() => void selectPhoto('gallery')} variant="secondary" loading={busy} />
          <AppButton label="Take a Photo" onPress={() => void selectPhoto('camera')} variant="secondary" loading={busy} />
        </View>
      )}
      {photoUri ? <AppButton label="Remove Photo" onPress={() => onPhotoChange(undefined)} variant="text" disabled={busy} /> : null}
      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  preview: { width: '100%', height: 220, borderRadius: radius.card, backgroundColor: colors.surface },
  placeholder: {
    width: '100%',
    height: 160,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  placeholderText: { color: colors.textSecondary, ...typography.caption },
  buttons: { gap: spacing.sm },
  note: { color: colors.textSecondary, ...typography.caption },
  error: { color: colors.error, ...typography.caption },
});
