export type LoginValues = { username: string; password: string };
export type RegistrationValues = {
  name: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type FieldErrors<T extends string> = Partial<Record<T, string>>;

export type TeamMemoryValues = { note: string; photoUri?: string; hasExistingMemory?: boolean };

export function validateTeamMemory(values: TeamMemoryValues): FieldErrors<'note'> {
  const errors: FieldErrors<'note'> = {};
  const note = values.note.trim();

  if (values.note.length > 500) errors.note = 'Keep your note within 500 characters.';
  else if (!note && !values.photoUri && !values.hasExistingMemory) {
    errors.note = 'Add a note or photo before saving.';
  }

  return errors;
}

export function validateLogin(values: LoginValues): FieldErrors<keyof LoginValues> {
  const errors: FieldErrors<keyof LoginValues> = {};
  if (!values.username.trim()) errors.username = 'Enter your username or email.';
  if (!values.password) errors.password = 'Enter your password.';
  return errors;
}

export function validateRegistration(
  values: RegistrationValues,
): FieldErrors<keyof RegistrationValues> {
  const errors: FieldErrors<keyof RegistrationValues> = {};
  if (!values.name.trim()) errors.name = 'Enter your name.';
  if (!values.username.trim()) errors.username = 'Choose a username.';
  else if (!/^[a-zA-Z0-9._-]{3,32}$/.test(values.username.trim())) {
    errors.username = 'Use 3-32 letters, numbers, dots, underscores, or hyphens.';
  }
  if (!values.email.trim()) errors.email = 'Enter your email address.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (values.password.length < 8) errors.password = 'Use at least 8 characters.';
  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  return errors;
}
