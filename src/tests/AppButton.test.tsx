import { render, screen, userEvent } from '@testing-library/react-native';

import { AppButton } from '../components/AppButton';

describe('AppButton', () => {
  it('shows its label and responds to a user press', async () => {
    const onPress = jest.fn();
    const user = userEvent.setup();

    await render(<AppButton label="Save favourite" onPress={onPress} />);
    await user.press(screen.getByRole('button', { name: 'Save favourite' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not run its action while disabled or loading', async () => {
    const onPress = jest.fn();
    const user = userEvent.setup();

    await render(<AppButton label="Saving" onPress={onPress} loading />);
    await user.press(screen.getByRole('button', { name: 'Saving' }));

    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Saving' }).props.accessibilityState).toEqual({
      disabled: true,
      busy: true,
    });
  });
});
