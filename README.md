# KidScope

Safe video discovery for kids — with parent analytics, topic boosting, quizzes, and rewards.

**React Native (Expo SDK 54)** · **Firebase Auth + Firestore** · **Expo Go** for development · **EAS Build** for production.

---

## Demo mode (no setup)

```bash
cd kidscope
npm install
npx expo start
```

Scan the QR code with **Expo Go**. Without Firebase env vars, the app runs in **demo mode**:

- Any email/password works
- Data is in-memory (resets on restart)
- Use **Settings → Quick demo PIN (1234)** to switch parent/child mode

A yellow banner shows when demo mode is active.

---

## Production setup

### 1. Firebase project

1. Create a project at [Firebase Console](https://console.firebase.google.com)
2. Enable **Authentication → Email/Password**
3. Create a **Firestore** database
4. Copy `.env.example` → `.env` and fill in all six `EXPO_PUBLIC_FIREBASE_*` values from Project Settings → Your apps → Web app
5. Restart Expo: `npx expo start`

### 2. Deploy Firestore rules & indexes

```bash
npm install -g firebase-tools
firebase login
firebase use YOUR_PROJECT_ID
firebase deploy --only firestore
```

Rules live in `firebase/firestore.rules` (parent-owned children, scoped watch history & rewards, read-only video catalog).

### 3. Seed video catalog (optional)

The app falls back to bundled seed videos if Firestore `videos` / `quizzes` collections are empty.

To upload seed content:

```bash
npm install firebase-admin --save-dev
export FIREBASE_PROJECT_ID=your_project_id
export GOOGLE_APPLICATION_CREDENTIALS=path/to/serviceAccount.json
node scripts/seedFirestore.mjs
```

### 4. First-run checklist

1. Sign up with a real parent email
2. Create a child profile
3. **Settings → Save PIN** (required before mode switching in production)
4. Set daily screen time limit
5. Create a reward for your child

---

## Production builds (App Store / Play Store)

### Prerequisites

- [Expo account](https://expo.dev)
- [EAS CLI](https://docs.expo.dev/build/setup/): `npm install -g eas-cli`
- Apple Developer / Google Play Console accounts

### Configure

1. `eas login`
2. `eas init` — links project and sets `EAS_PROJECT_ID` in `app.config.js`
3. Update bundle IDs in `app.config.js` if needed:
   - iOS: `com.kidscope.app`
   - Android: `com.kidscope.app`
4. Set production env vars in [Expo dashboard](https://expo.dev) → Project → Environment variables (all `EXPO_PUBLIC_FIREBASE_*`)

### Build

```bash
# Internal test build
eas build --profile preview --platform all

# Store release
eas build --profile production --platform all
eas submit --profile production --platform ios
eas submit --profile production --platform android
```

---

## Firestore collections

| Collection     | Purpose                                      |
|----------------|----------------------------------------------|
| `parents`      | Parent profiles                              |
| `children`     | Child profiles, points, boosts, quiz history |
| `watchHistory` | Video watch tracking                         |
| `rewards`      | Parent-created rewards                       |
| `videos`       | Curated catalog (read-only for clients)      |
| `quizzes`      | Quiz content (read-only for clients)         |

---

## Architecture

| Layer | Details |
|-------|---------|
| **UI** | React Navigation, Figma-aligned purple theme |
| **State** | React Context + TanStack Query |
| **Lists** | `@legendapp/list` |
| **Auth** | Firebase Email/Password |
| **PIN** | SHA-256 hashed in `expo-secure-store` |
| **Screen time** | Enforced in video player when daily limit reached |
| **Rewards** | Firestore transaction on redeem |

---

## Project structure

```
kidscope/
  app.config.js       # Expo config + bundle IDs
  eas.json            # EAS Build profiles
  firebase/           # Rules, indexes, seed JSON
  scripts/            # Firestore seed script
  src/
    components/       # Shared UI
    config/           # Firebase init
    context/          # App state
    data/             # Local seed fallback
    hooks/            # TanStack Query
    navigation/       # Tab + stack navigators
    screens/          # All screens
    services/         # Auth, Firestore, PIN, content
    theme/            # Design tokens (Figma)
```

---

## Security notes (before public launch)

- Deploy `firebase/firestore.rules` — never use open `allow read, write` in production
- Enable [Firebase App Check](https://firebase.google.com/docs/app-check)
- Replace sample video URLs with your own CDN-hosted content
- PIN is device-local; reinstalling the app requires PIN setup again
