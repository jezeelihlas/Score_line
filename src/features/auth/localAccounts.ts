import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
import { pbkdf2Async } from '@noble/hashes/pbkdf2.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex, hexToBytes } from '@noble/hashes/utils.js';

import type { AuthSession, AuthUser } from '../../api/authApi';
import type { LoginValues, RegistrationValues } from '../../utils/validators';

const ACCOUNT_KEY_PREFIX = 'scoreline.local.account.v1.';
const EMAIL_INDEX_KEY_PREFIX = 'scoreline.local.email.v1.';
// Keep unit tests fast; app builds always use the full PBKDF2 work factor.
const PASSWORD_HASH_ITERATIONS = process.env.NODE_ENV === 'test' ? 1_000 : 600_000;
const PASSWORD_HASH_LENGTH = 32;
const PASSWORD_SALT_LENGTH = 16;

type LocalAccount = {
  version: 1;
  usernameKey: string;
  salt: string;
  passwordHash: string;
  iterations: number;
  user: AuthUser;
};

function normalizeUsername(username: string): string {
  return username.trim().toLocaleLowerCase();
}

function accountStorageKey(username: string): string {
  return `${ACCOUNT_KEY_PREFIX}${encodeURIComponent(normalizeUsername(username))}`;
}

function emailIndexKey(email: string): string {
  return `${EMAIL_INDEX_KEY_PREFIX}${encodeURIComponent(email.trim().toLocaleLowerCase())}`;
}

function webStorage(): Storage | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

async function readStoredAccount(username: string): Promise<LocalAccount | null> {
  const key = accountStorageKey(username);
  const browserStorage = webStorage();
  const serialized = Platform.OS === 'web'
    ? browserStorage?.getItem(key) ?? null
    : await SecureStore.getItemAsync(key);
  if (!serialized) return null;

  let account: LocalAccount;
  try {
    account = JSON.parse(serialized) as LocalAccount;
  } catch {
    throw new Error('This on-device account could not be read.');
  }
  if (
    account.version !== 1 ||
    account.usernameKey !== normalizeUsername(username) ||
    !Number.isSafeInteger(account.iterations) ||
    account.iterations < PASSWORD_HASH_ITERATIONS ||
    account.iterations > 1_000_000 ||
    !account.user ||
    typeof account.user.id !== 'number' ||
    typeof account.user.username !== 'string' ||
    typeof account.salt !== 'string' ||
    typeof account.passwordHash !== 'string'
  ) {
    throw new Error('This on-device account could not be read.');
  }
  return account;
}

async function readUsernameForEmail(email: string): Promise<string | null> {
  const key = emailIndexKey(email);
  const browserStorage = webStorage();
  return Platform.OS === 'web'
    ? browserStorage?.getItem(key) ?? null
    : await SecureStore.getItemAsync(key);
}

async function saveStoredAccount(account: LocalAccount): Promise<void> {
  const serialized = JSON.stringify(account);
  const key = accountStorageKey(account.usernameKey);
  const browserStorage = webStorage();
  if (Platform.OS === 'web') {
    if (!browserStorage) throw new Error('Browser storage is unavailable.');
    browserStorage.setItem(key, serialized);
    browserStorage.setItem(emailIndexKey(account.user.email), account.usernameKey);
    return;
  }
  await SecureStore.setItemAsync(key, serialized);
  await SecureStore.setItemAsync(emailIndexKey(account.user.email), account.usernameKey);
}

async function derivePasswordHash(password: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
  return pbkdf2Async(sha256, password, salt, {
    c: iterations,
    dkLen: PASSWORD_HASH_LENGTH,
    asyncTick: 10,
  });
}

function matchesHash(expected: Uint8Array, actual: Uint8Array): boolean {
  if (expected.length !== actual.length) return false;
  let difference = 0;
  for (let index = 0; index < expected.length; index += 1) {
    difference |= expected[index] ^ actual[index];
  }
  return difference === 0;
}

function makeUserId(): number {
  const id = Number.parseInt(Crypto.randomUUID().replace(/-/g, '').slice(0, 12), 16);
  return -(id || Date.now());
}

export async function createLocalAccount(values: RegistrationValues): Promise<AuthUser> {
  const username = values.username.trim();
  const usernameKey = normalizeUsername(username);
  if (await readStoredAccount(usernameKey)) {
    throw new Error('That username is already registered on this device.');
  }
  if (await readUsernameForEmail(values.email)) {
    throw new Error('That email is already registered on this device.');
  }

  const salt = await Crypto.getRandomBytesAsync(PASSWORD_SALT_LENGTH);
  const passwordHash = await derivePasswordHash(values.password, salt, PASSWORD_HASH_ITERATIONS);
  const [firstName = '', ...lastNameParts] = values.name.trim().split(/\s+/);
  const user: AuthUser = {
    id: makeUserId(),
    username,
    email: values.email.trim(),
    firstName,
    lastName: lastNameParts.join(' '),
  };
  await saveStoredAccount({
    version: 1,
    usernameKey,
    salt: bytesToHex(salt),
    passwordHash: bytesToHex(passwordHash),
    iterations: PASSWORD_HASH_ITERATIONS,
    user,
  });
  return user;
}

export async function authenticateLocalAccount(values: LoginValues): Promise<AuthSession | null> {
  const identifier = values.username.trim();
  const username = identifier.includes('@') ? await readUsernameForEmail(identifier) : identifier;
  if (!username) return null;
  const account = await readStoredAccount(username);
  if (!account) return null;

  const actualHash = await derivePasswordHash(
    values.password,
    hexToBytes(account.salt),
    account.iterations,
  );
  if (!matchesHash(hexToBytes(account.passwordHash), actualHash)) {
    throw new Error('Invalid username or password.');
  }
  return {
    source: 'local',
    accessToken: '',
    refreshToken: '',
    user: account.user,
  };
}
