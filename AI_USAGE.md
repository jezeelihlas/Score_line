# AI Usage

Codex was used as a coding assistant for Scoreline. It helped inspect the existing Expo project, implement screens and integrations, configure automated checks, and prepare project documentation. During development, TypeScript, ESLint, Jest, and a web export were run. I am responsible for understanding and explaining the code I submit.

## What AI helped with

- Building the shared Premium Gold theme and reusable UI components.
- Implementing authentication, TheSportsDB integration, navigation, favourites, notes, and photo handling.
- Updating registration so a user-created local account can sign in again on the same device.
- Adding automated tests and configuring Jest and ESLint.
- Drafting the README and demo walkthrough plan.

## A change I requested after reviewing AI output

After seeing the Home screen, I asked for images to make it more attractive. Codex changed it to include swipeable Matchday Mood cards using TheSportsDB club artwork, while keeping the searchable team list.

## Review and remaining verification

I reviewed the app structure, API calls, Redux state, storage logic, and UI changes with Codex's help. Automated checks cover validation, reducer behavior, team mapping, and the shared button component. They do not prove native camera and gallery behavior. Those permissions, photo persistence after restart, and the full flow still need Android/iOS device or emulator testing.

## Important limitations

- DummyJSON registration is simulated. Scoreline stores local account password verifiers so a new user can sign in again on the same device; accounts do not sync between devices.
- Passwords are not saved as plain text; native verifiers are kept in SecureStore and web verifiers in browser local storage.
- Native sessions use Expo SecureStore. Web uses `sessionStorage`, which does not provide the same security guarantees.
- Photo attachments require Android or iOS; web photo attachment is not implemented.

