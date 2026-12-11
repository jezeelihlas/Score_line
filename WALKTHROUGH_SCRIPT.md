# Scoreline Code Walkthrough

Target length: about 2 minutes. Keep the code editor and running app available while recording.

## Recording order

| Time | Show |
| --- | --- |
| 0:00–0:20 | `src/app/_layout.tsx`, then `src/app/(tabs)/_layout.tsx` |
| 0:20–0:40 | `src/state/store.ts`, then `src/features/favourites/favouritesSlice.ts` |
| 0:40–1:00 | `src/api/sportsApi.ts`, then `src/api/authApi.ts` |
| 1:00–1:20 | `src/features/favourites/favouritesStorage.ts`, then `src/features/auth/authStorage.ts` |
| 1:20–1:50 | In the app, open a team, favourite it, then open **Add a personal note & photo**. Show `src/features/notes/NotePhotoScreen.tsx` and `src/features/notes/components/PhotoPicker.tsx`. |
| 1:50–2:00 | Show `src/features/notes/photoStorage.ts`, a file under `src/tests/`, and **Key decisions** in `README.md`. |

## Voice narration

Scoreline is built with Expo, React Native, and TypeScript. Expo Router handles navigation. The route files are in `src/app`: the root layout sets up the app, the tabs layout creates the main tabs, and the team route uses a team ID to show its details.

For state management, I use Redux Toolkit. The store is in `src/state/store.ts`, and the favourites slice keeps saved teams, notes, and photos. RTK Query, configured in `src/api/sportsApi.ts`, loads team data from TheSportsDB. `src/api/authApi.ts` handles demo sign-in with DummyJSON.

AsyncStorage saves favourites and note and photo details between app launches. SecureStore keeps native sign-in data on the device.

My twist is personal notes and photos for favourite teams. From a team's details page, I open the note and photo screen. A user can write a note or attach a photo from the gallery or camera. `PhotoPicker.tsx` requests permission and checks the selected image. `photoStorage.ts` copies it into the app's own storage. Saving updates Redux and persists the favourite, note, and photo details.

I use Jest for tests, and ESLint and TypeScript for code checks. The README explains setup, architecture, and key decisions.

## Recording reminder

Use a native Android or iOS runtime to demonstrate taking or choosing a photo; web does not support camera and gallery attachments. Do not claim all TypeScript checks pass while the untracked `src/screen/loginscreen.ts` file still contains JSX in a `.ts` file and causes the project type-check to fail.
