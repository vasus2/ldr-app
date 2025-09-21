# CoupleConnect

CoupleConnect is a minimalist relationship wellness app for two people who want to stay connected through daily check-ins, playful mini-games, and a shared bucket list. It is built with Expo + React Native so you can run it on web, iOS, or Android with a single codebase. Firebase powers authentication and real-time data sync between partners.

## Features

- **Email + password authentication** via Firebase Auth with profile documents stored in Firestore.
- **Private pairing flow** using one-time invite codes that create a shared couple space.
- **Daily check-in prompts** with optional mood selection, instant reveal once both partners respond, and recent history.
- **Two light mini-games**
  - *This or That* — compare quick preferences with instant results.
  - *Couple Quiz* — answer fun questions about yourselves and reveal the responses side-by-side.
- **Shared bucket list** with real-time additions, completion toggles, and removal.
- **Modern minimalist UI** inspired by light relationship apps (clean palettes, soft cards, generous white space).

## Project structure

```
.
├── App.tsx                      # Root component with providers + navigator
├── app.json                     # Expo config (update name/slug here)
├── firebase.rules               # Suggested Firestore security rules
├── src/
│   ├── components/              # Shared UI elements (buttons, cards, inputs, etc.)
│   ├── contexts/                # Auth + couple context providers
│   ├── data/                    # Static prompt/question lists
│   ├── hooks/                   # Convenience hooks for contexts
│   ├── navigation/              # NavigationContainer + tab / stack setups
│   ├── screens/                 # Feature screens (Auth, Home, Games, Bucket List, Profile)
│   ├── services/                # Firestore helpers for check-ins, games, bucket list
│   ├── theme/                   # Color palette
│   ├── types/                   # Shared TypeScript types + env typings
│   └── utils/                   # Date + invite code helpers
└── tsconfig.json
```

## Getting started

### 1. Prerequisites

- [Node.js 18+](https://nodejs.org/)
- [Expo CLI](https://docs.expo.dev/get-started/installation/) (installed automatically via `npx expo` commands)
- A Firebase project with **Authentication** and **Firestore** enabled

### 2. Install dependencies

```bash
npm install
```

### 3. Configure Firebase environment variables

Expo automatically exposes any environment variable prefixed with `EXPO_PUBLIC_` to the app. Create a `.env` file in the project root (not committed) and add your Firebase config values:

```
EXPO_PUBLIC_FIREBASE_API_KEY=your-api-key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
EXPO_PUBLIC_FIREBASE_APP_ID=your-app-id
```

> Tip: You can retrieve these values from your Firebase console under **Project settings → General → Your apps**.

### 4. Run the app

- **Web**: `npm run web`
- **iOS simulator**: `npm run ios`
- **Android emulator**: `npm run android`
- **Expo Go** on a device: `npm start` and follow the QR code instructions in the Expo CLI output.

### 5. Configure Firestore security rules

Copy the provided rules (in `firebase.rules`) into the Firebase console under **Firestore Database → Rules**:

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAuthenticated() {
      return request.auth != null;
    }

    function isUser(uid) {
      return request.auth != null && request.auth.uid == uid;
    }

    function isCoupleMember(coupleId) {
      return isAuthenticated() && exists(/databases/$(database)/documents/couples/$(coupleId)) &&
        request.auth.uid in get(/databases/$(database)/documents/couples/$(coupleId)).data.members;
    }

    match /users/{userId} {
      allow read: if isCoupleMember(resource.data.coupleId) || isUser(userId);
      allow write: if isUser(userId);
    }

    match /couples/{coupleId} {
      allow create: if willBeCoupleMember();
      allow update: if isCoupleMember(coupleId) || willBeCoupleMember();
      allow delete: if isCoupleMember(coupleId);
      allow read: if isCoupleMember(coupleId) || (isAuthenticated() && resource.data.inviteCode != null);

      match /checkIns/{document} {
        allow read, write: if isCoupleMember(coupleId);
      }

      match /bucketList/{document} {
        allow read, write: if isCoupleMember(coupleId);
      }

      match /games/{document} {
        allow read, write: if isCoupleMember(coupleId);
      }
    }

    match /{path=**} {
      allow read, write: if false;
    }
  }
}
```

These rules ensure that only authenticated partners inside the same couple document can access shared content.

## Data model overview

- `users/{uid}` — Basic profile info (`displayName`, `email`, `photoURL`, `coupleId`).
- `couples/{coupleId}` — Couple metadata (`members`, `inviteCode`, `memberProfiles`, `status`).
  - `checkIns/{dateKey}` — Daily prompt + responses keyed by user id.
  - `bucketList/{itemId}` — Shared list items with completion state.
  - `games/thisOrThat` — Current “This or That” round prompt + responses.
  - `games/quiz` — Current quiz question + answers.

## Key implementation notes

- Authentication and profile state lives in `AuthContext`, which subscribes to Firebase Auth and the user document.
- Pairing information (couple document + partner profile) comes from `CoupleContext`.
- Daily check-ins, games, and bucket list features subscribe to Firestore collections for real-time updates between partners.
- UI uses lightweight custom components (cards, buttons, inputs) and the `colors` theme in `src/theme/colors.ts` for a coherent look.
- Navigation is handled by React Navigation with a bottom tab layout for the main app sections and stack screens for mini-games.

## Next steps & ideas

1. Add push notifications / reminders for unfinished daily check-ins.
2. Support photo uploads or reactions in check-in history.
3. Extend games with more content and lightweight scoring or streaks.
4. Localise prompts and UI copy for different languages.

## Troubleshooting

- If you see `Firebase configuration is missing`, double-check that your `.env` file is present and you restarted Expo after adding it.
- When running on web, ensure cookies/storage are enabled so Firebase Auth can persist sessions.
- If Firestore writes fail with *Missing or insufficient permissions*, confirm that the security rules above have been deployed and that both partners share the same couple document.

Enjoy building and customising CoupleConnect! 💞
