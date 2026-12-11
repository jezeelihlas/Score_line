import { authenticateLocalAccount, createLocalAccount } from '../features/auth/localAccounts';

const mockSecureStore = new Map<string, string>();

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn((key: string) => Promise.resolve(mockSecureStore.get(key) ?? null)),
  setItemAsync: jest.fn((key: string, value: string) => {
    mockSecureStore.set(key, value);
    return Promise.resolve();
  }),
  deleteItemAsync: jest.fn((key: string) => {
    mockSecureStore.delete(key);
    return Promise.resolve();
  }),
}));

jest.mock('expo-crypto', () => ({
  getRandomBytesAsync: jest.fn(async (length: number) => new Uint8Array(length).fill(37)),
  randomUUID: jest.fn(() => '8a6e9f31-9024-4c8e-8a5c-4414ddc91b72'),
}));

const registration = {
  name: 'Jamie Supporter',
  username: 'jamieFan',
  email: 'jamie@example.com',
  password: 'matchday-2026',
  confirmPassword: 'matchday-2026',
};

describe('local registered accounts', () => {
  beforeEach(() => mockSecureStore.clear());

  it('saves a password verifier and signs in again with the created credentials', async () => {
    const createdUser = await createLocalAccount(registration);
    const stored = mockSecureStore.get('scoreline.local.account.v1.jamiefan');

    expect(stored).toBeDefined();
    expect(stored).not.toContain(registration.password);
    const session = await authenticateLocalAccount({ username: 'JAMIEFAN', password: registration.password });
    expect(session?.source).toBe('local');
    expect(session?.user).toEqual(createdUser);
  }, 15000);

  it('rejects a wrong password for a username registered on this device', async () => {
    await createLocalAccount(registration);
    await expect(authenticateLocalAccount({ username: registration.username, password: 'wrong-password' }))
      .rejects.toThrow('Invalid username or password.');
  }, 15000);
});
