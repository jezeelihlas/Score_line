import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '../components/AppButton';
import { AppInput } from '../components/AppInput';
import { colors, radius, spacing, typography } from '../theme';
import {
  validateRegistration,
  type RegistrationValues,
} from '../utils/validators';

type RegistrationScreenProps = {
  onSubmit: (values: RegistrationValues) => void;
  onLogin: () => void;
  onBack: () => void;
  loading?: boolean;
  apiError?: string;
};

const emptyValues: RegistrationValues = {
  name: '',
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
};

export default function RegistrationScreen({
  onSubmit,
  onLogin,
  onBack,
  loading = false,
  apiError,
}: RegistrationScreenProps) {
  const [values, setValues] = useState(emptyValues);
  const [errors, setErrors] = useState(validateRegistration(emptyValues));
  const [submitted, setSubmitted] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);

  const update = (key: keyof RegistrationValues, value: string) => {
    const nextValues = { ...values, [key]: value };
    setValues(nextValues);
    if (submitted) setErrors(validateRegistration(nextValues));
  };

  const submit = () => {
    const nextErrors = validateRegistration(values);
    setErrors(nextErrors);
    setSubmitted(true);
    if (Object.keys(nextErrors).length === 0) onSubmit(values);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
       <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.container}>
          <Pressable onPress={onBack} style={styles.back} accessibilityRole="button" accessibilityLabel="Back to login">
            <Feather name="arrow-left" size={20} color={colors.text} />
          </Pressable>

          <Text style={styles.title}>Join Scoreline</Text>
          <Text style={styles.subtitle}>Create your account and make matchday yours.</Text>

          <View style={styles.form}>
            <AppInput label="Name" value={values.name} onChangeText={(v) => update('name', v)} placeholder="Your full name" autoComplete="name" returnKeyType="next" error={submitted ? errors.name : undefined} />
            <AppInput label="Username" value={values.username} onChangeText={(v) => update('username', v)} placeholder="Choose a username" autoCapitalize="none" autoCorrect={false} returnKeyType="next" error={submitted ? errors.username : undefined} />
            <AppInput label="Email" value={values.email} onChangeText={(v) => update('email', v)} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" returnKeyType="next" error={submitted ? errors.email : undefined} />
            <AppInput label="Password" value={values.password} onChangeText={(v) => update('password', v)} placeholder="At least 8 characters" secureTextEntry={!passwordVisible} autoCapitalize="none" returnKeyType="next" error={submitted ? errors.password : undefined} />
            <AppInput label="Confirm password" value={values.confirmPassword} onChangeText={(v) => update('confirmPassword', v)} placeholder="Enter your password again" secureTextEntry={!passwordVisible} autoCapitalize="none" returnKeyType="done" onSubmitEditing={submit} error={submitted ? errors.confirmPassword : undefined} />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={passwordVisible ? 'Hide passwords' : 'Show passwords'}
              onPress={() => setPasswordVisible((visible) => !visible)}
              style={styles.visibility}
            >
              <Feather name={passwordVisible ? 'eye-off' : 'eye'} size={16} color={colors.primary} />
              <Text style={styles.visibilityText}>{passwordVisible ? 'Hide passwords' : 'Show passwords'}</Text>
            </Pressable>

            <Text style={styles.disclaimer}>
              Account creation is simulated for this assignment. The demo API may not save accounts for later sign in.
            </Text>
            {apiError ? <Text accessibilityRole="alert" style={styles.apiError}>{apiError}</Text> : null}
            <AppButton label="Create Account" onPress={submit} loading={loading} />
          </View>

          <View style={styles.loginRow}>
            <Text style={styles.loginHint}>Already have an account? </Text>
            <Pressable onPress={onLogin} accessibilityRole="link" style={styles.linkButton}>
              <Text style={styles.loginLink}>Sign in</Text>
            </Pressable>
          </View>
        </View>
       </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center' },
  container: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  back: { minWidth: 48, minHeight: 48, alignSelf: 'flex-start', justifyContent: 'center' },
  title: { color: colors.text, ...typography.heading, marginTop: spacing.md },
  subtitle: { color: colors.textSecondary, ...typography.body, marginTop: spacing.xs },
  form: { gap: spacing.md, marginTop: spacing.lg },
  visibility: {
    minHeight: 44,
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: -spacing.md,
  },
  visibilityText: { color: colors.primary, ...typography.caption, fontWeight: '600' },
  disclaimer: {
    color: colors.textSecondary,
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    padding: spacing.md,
    ...typography.caption,
  },
  apiError: { color: colors.error, ...typography.caption },
  loginRow: {
    marginTop: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    minHeight: 48,
  },
  loginHint: { color: colors.textSecondary, ...typography.body },
  linkButton: { minHeight: 44, justifyContent: 'center' },
  loginLink: { color: colors.primary, ...typography.body, fontWeight: '700' },
});
