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
import { validateLogin, type LoginValues } from '../utils/validators';

type LoginScreenProps = {
  onSubmit: (values: LoginValues) => void;
  onRegister: () => void;
  onBack: () => void;
  loading?: boolean;
  apiError?: string;
};

export default function LoginScreen({
  onSubmit,
  onRegister,
  onBack,
  loading = false,
  apiError,
}: LoginScreenProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [errors, setErrors] = useState(validateLogin({ username: '', password: '' }));
  const [submitted, setSubmitted] = useState(false);

  const submit = () => {
    const values = { username, password };
    const nextErrors = validateLogin(values);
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
          <Pressable onPress={onBack} style={styles.back} accessibilityRole="button" accessibilityLabel="Back to welcome">
            <Feather name="arrow-left" size={20} color={colors.text} />
          </Pressable>

          <View style={styles.brandRow}>
            <View style={styles.brandMark}><Text style={styles.brandMarkText}>S</Text></View>
            <Text style={styles.brand}>SCORELINE</Text>
          </View>

          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign in to pick up where your passion takes you.</Text>

          <View style={styles.form}>
            <AppInput
              label="Username or email"
              value={username}
              onChangeText={(value) => {
                setUsername(value);
                if (submitted) setErrors(validateLogin({ username: value, password }));
              }}
              placeholder="Your username or email"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
              error={submitted ? errors.username : undefined}
            />
            <AppInput
              label="Password"
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                if (submitted) setErrors(validateLogin({ username, password: value }));
              }}
              placeholder="Your password"
              secureTextEntry={!passwordVisible}
              autoCapitalize="none"
              returnKeyType="done"
              onSubmitEditing={submit}
              error={submitted ? errors.password : undefined}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={passwordVisible ? 'Hide password' : 'Show password'}
              onPress={() => setPasswordVisible((visible) => !visible)}
              style={styles.visibility}
            >
              <Feather name={passwordVisible ? 'eye-off' : 'eye'} size={16} color={colors.primary} />
              <Text style={styles.visibilityText}>{passwordVisible ? 'Hide password' : 'Show password'}</Text>
            </Pressable>

            {apiError ? (
              <Text accessibilityRole="alert" style={styles.apiError}>{apiError}</Text>
            ) : null}

            <AppButton label="Sign In" onPress={submit} loading={loading} />
          </View>

          <View style={styles.registerRow}>
            <Text style={styles.registerHint}>New to Scoreline? </Text>
            <Pressable onPress={onRegister} accessibilityRole="link" style={styles.linkButton}>
              <Text style={styles.registerLink}>Create an account</Text>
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
  back: {
    minWidth: 48,
    minHeight: 48,
    alignSelf: 'flex-start',
    justifyContent: 'center',
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md },
  brandMark: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandMarkText: { color: colors.background, fontSize: 22, fontWeight: '900' },
  brand: { color: colors.text, fontSize: 15, letterSpacing: 2, fontWeight: '800' },
  title: { color: colors.text, ...typography.heading, marginTop: spacing.xl },
  subtitle: { color: colors.textSecondary, ...typography.body, marginTop: spacing.xs },
  form: { gap: spacing.md, marginTop: spacing.xl },
  visibility: {
    minHeight: 44,
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: -spacing.md,
  },
  visibilityText: { color: colors.primary, ...typography.caption, fontWeight: '600' },
  apiError: {
    color: colors.error,
    backgroundColor: colors.errorSurface,
    borderRadius: radius.sm,
    padding: spacing.md,
    ...typography.caption,
  },
  registerRow: {
    marginTop: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    minHeight: 48,
  },
  registerHint: { color: colors.textSecondary, ...typography.body },
  linkButton: { minHeight: 44, justifyContent: 'center' },
  registerLink: { color: colors.primary, ...typography.body, fontWeight: '700' },
});
