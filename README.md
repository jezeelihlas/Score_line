# Scoreline

Scoreline is a premium gold and charcoal sports discovery app for English Premier League teams. Sign in, explore real club information, save favourites, and attach a personal note and photo to a favourite team.

## Features

- Welcome, login, and registration screens with custom input validation.
- DummyJSON demo login, local registered-account login, session restoration, token refresh, and logout.
- Accounts created in Scoreline can sign in again on the same device. Passwords are stored as salted PBKDF2 verifiers, never as plain text.
- English Premier League teams from TheSportsDB, including logos, fan art, stadiums, descriptions, search, and refresh.
- Swipeable Home spotlight cards that open team details.
- Team details opened by team ID, with a synchronized favourite action.
- Persistent favourites, personal notes, and photo attachments.
- Camera/gallery permission handling, photo previews, removal, and app-owned file copies on Android and iOS.
- Home, Favourites, and Profile tabs with authentication guards.
- Responsive Premium Gold theme and reusable UI components.

## Screenshots

These captures show the app running on web at a 1280 x 900 viewport. Web does not support photo attachments; the twist capture shows the note editor, while camera/gallery behavior still needs a native-device capture and test.

### Login

![Scoreline login screen](screenshots/login.png)

### Home

![Scoreline Home screen with team spotlight artwork](screenshots/home.png)

### Team details

![Scoreline Arsenal team details](screenshots/details.png)

### Favourites

![Scoreline Favourites screen](screenshots/favourites.png)

### Personal notes and photos twist

![Scoreline note editor for a favourite team](screenshots/twist-note.png)

Capture an additional screenshot on Android showing a selected or camera-taken photo on Team Details before final submission.

## Technologies

- Expo SDK 58, React Native 0.88, TypeScript, and Expo Router.
- Redux Toolkit and RTK Query for app state and API queries.
- AsyncStorage for favourite teams, notes, and photo URI metadata.
- Expo SecureStore for native authentication session data.
- Expo Crypto and `@noble/hashes` for random salts and PBKDF2 password verifiers.
- Expo ImagePicker and Expo FileSystem for selecting and persisting photos.
- Jest, `jest-expo`, React Native Testing Library, ESLint, and TypeScript.

## Setup

From the project directory, install dependencies and start Expo:

```powershell
npm install
npx expo start
```

Open the app using an Android/iOS runtime or web. Camera and gallery access require an Android or iOS runtime. Web photo actions are intentionally unavailable.

## Quality checks

```powershell
npx tsc --noEmit
npm run lint
npm test -- --runInBand
```

The current automated suite contains 11 tests across 5 suites, including local account sign-in and a React Native Testing Library test for the shared button component. Automated checks do not replace manual device acceptance testing.

## Architecture

```text
src/
  app/             Expo Router routes, auth flow, tabs, and typed route params
  api/             DummyJSON auth and TheSportsDB RTK Query services
  components/      Shared inputs, buttons, and loading/error/empty states
  features/        Auth, teams, favourites, and note/photo UI and logic
  state/           Redux store, listener middleware, and typed hooks
  tests/           Validation, reducer, mapping, and component tests
  theme/           Shared colours, spacing, radii, and typography
  utils/           Form validation helpers
```

## API integration

Login first checks for a locally created account on this device; if none exists, it calls DummyJSON for a demo account. Demo accounts can be entered with their username or email; email is resolved to the username before authentication. For example, `emily.johnson@x.dummyjson.com` / `emilyspass` (or `emilys` / `emilyspass`) is a demo login. Session restore checks remote sessions with `/auth/me` and tries `/auth/refresh` after an unauthorized response. Registration stores an on-device account and makes a best-effort `POST /users/add` request. DummyJSON simulates creation and does not retain new users, so the local account store is what allows that username/password to work again on this device.

RTK Query requests the English Premier League list from TheSportsDB and loads a team's details by ID. A mapper converts provider responses into the app's `Team` type. Search filters the loaded team list locally. Images in the Home spotlight and details come from the API response. Results depend on the public API tier and service availability.

## State management

Redux Toolkit stores the auth state, favourites/notes/photos, and RTK Query cache. RTK Query handles remote request and cache state; Redux slices handle local app state. Listener middleware writes favourite changes to storage. The UI uses typed Redux hooks.

## Storage and platform behavior

- **Android/iOS auth:** Expo SecureStore keeps the session tokens and current user profile. Logout deletes the session.
- **Local account password verifier:** On Android/iOS, SecureStore keeps a per-account salted PBKDF2 verifier. The app never stores the plain password. A local account is available only on the device where it was created.
- **Web auth and local accounts:** `sessionStorage` keeps the active web session; `localStorage` keeps the local account's salted PBKDF2 verifier so it can be used again later. Browser storage does not offer the security guarantees of native SecureStore.
- **Favourites, notes, and photo metadata:** AsyncStorage persists the data across app launches. Favourites are keyed by team ID and duplicates are prevented.
- **Photo files:** Expo FileSystem copies picked photos into the app's documents directory rather than retaining temporary picker cache URIs. Replaced and removed app-owned files are cleaned up.
- **Web photos:** Camera/gallery photo attachment is unavailable on web.

## Key decisions

1. **Use Expo Router for navigation.** It supports the separate auth flow, bottom tabs, team-ID detail route, and app links while keeping routes under `src/app/`.
2. **Use RTK Query for the sports API.** It provides request/loading/error state and caching, while a mapper keeps TheSportsDB's response format out of screen components.
3. **Store each type of data in a suitable place.** Native session data uses SecureStore, favourite metadata uses AsyncStorage, and image files are copied into app-owned document storage.

Review these choices and be ready to explain them in your own words during the code walkthrough.

## Testing

The suite tests login/registration validation, local account creation and password verification, favourite reducer behavior and note association, TheSportsDB team mapping, and AppButton user interactions. Run `npm test -- --runInBand`.

## Manual acceptance still required

- Test camera and gallery permission prompts, including denial, on Android.
- Take/select, replace, remove, and restore a photo after restarting the native app.
- Verify the complete login, favourite, note, and logout flow on a physical device or emulator.
- Register a new account, sign out, restart the app, and sign back in with the same credentials.
- Capture a native screenshot showing a saved photo on Team Details.
- Record the narrated demo video described below.

## Narrated demo video plan (maximum 3 minutes)

### Part 1: App flow (about 1 minute)

- **0:00-0:08:** Introduce Scoreline on the Welcome screen.
- **0:08-0:18:** Sign in with a DummyJSON demo account.
- **0:18-0:28:** Show Home spotlight artwork and search for a club.
- **0:28-0:38:** Open the club details and favourite it.
- **0:38-0:48:** Add a personal note and take/select a photo.
- **0:48-1:00:** Restart the app and show that the favourite, note, and photo remain.

### Part 2: Code walkthrough and technical explanation (about 2 minutes)

- **1:00-1:20:** Explain Expo Router route files in `src/app/`, auth routes, tabs, and the `[teamId]` route.
- **1:20-1:40:** Show `src/api/authApi.ts` and `src/api/sportsApi.ts`; explain DummyJSON login and TheSportsDB team queries.
- **1:40-2:00:** Show `src/state/store.ts`, the auth/favourites slices, and how RTK Query state is combined with local Redux state.
- **2:00-2:20:** Explain SecureStore for native sessions and AsyncStorage for favourites, notes, and photo metadata.
- **2:20-2:40:** Walk through ImagePicker permissions and how `src/features/notes/photoStorage.ts` copies images into app-owned storage.
- **2:40-3:00:** Show the Jest tests and ESLint/TypeScript commands, then explain same-device local accounts and web-photo limitations.

The video is not recorded yet. Narrate the code in your own words and keep the total recording at or below 3 minutes.

## Known limitations

- DummyJSON registration is simulated. Scoreline saves a local account so it can sign in again on the same device; accounts do not sync between devices.
- TheSportsDB public results and artwork depend on the API tier and service availability.
- Web `localStorage` and `sessionStorage` do not offer the security guarantees of native SecureStore.
- Web does not implement camera/gallery photo attachments.
- Android/iOS runtime acceptance testing remains necessary for camera, gallery, permission-denial, and restart behavior.

