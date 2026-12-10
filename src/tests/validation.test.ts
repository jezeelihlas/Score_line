import { validateLogin, validateRegistration } from '../utils/validators';

describe('authentication form validation', () => {
  it('requires both login fields', () => {
    expect(validateLogin({ username: '  ', password: '' })).toEqual({
      username: 'Enter your username.',
      password: 'Enter your password.',
    });
  });

  it('accepts a complete registration with matching credentials', () => {
    expect(validateRegistration({
      name: 'Alex Supporter',
      username: 'alexfan',
      email: 'alex@example.com',
      password: 'scoreline123',
      confirmPassword: 'scoreline123',
    })).toEqual({});
  });

  it('reports invalid email, short password and mismatch', () => {
    expect(validateRegistration({
      name: 'Alex',
      username: 'alexfan',
      email: 'not-an-email',
      password: 'short',
      confirmPassword: 'different',
    })).toEqual({
      email: 'Enter a valid email address.',
      password: 'Use at least 8 characters.',
      confirmPassword: 'Passwords do not match.',
    });
  });
});
