import { login as loginWithDummyJson, register as registerWithDummyJson } from '../../api/authApi';
import type { AuthSession, AuthUser } from '../../api/authApi';
import type { LoginValues, RegistrationValues } from '../../utils/validators';
import { authenticateLocalAccount, createLocalAccount } from './localAccounts';

export async function signIn(values: LoginValues): Promise<AuthSession> {
  const localSession = await authenticateLocalAccount(values);
  if (localSession) return localSession;
  return loginWithDummyJson(values);
}

export async function registerAccount(values: RegistrationValues): Promise<AuthUser> {
  const user = await createLocalAccount(values);

  // DummyJSON's add-user endpoint is simulated; local storage makes this account reusable here.
  void registerWithDummyJson(values).catch(() => undefined);
  return user;
}
