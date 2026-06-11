# Sari-Sari Store - Phase 1: Auth + Sync

A lightweight, offline-first PWA for sari-sari store management built with React, Vite, Dexie (IndexedDB), Firebase Auth, and Cloud Firestore.

## Phase 1 Implementation

**Auth Module**
- Email/password login via Firebase Auth
- Device registration flow with `device_id` stored locally
- Session persistence with offline app-shell support

**Sync Engine**
- Local sync queue using Dexie/IndexedDB
- Online/offline detection
- Automatic sync retry with backoff
- Idempotent Firestore writes by deterministic document ID
- Per-collection routing for customers, sales, inventory, collections, and cash records

**PWA Setup**
- Vite + React + TypeScript
- Service worker skeleton
- Web app manifest for installability
- Tailwind CSS styling

**Database**
- Firestore collections for profiles, devices, and operational records
- Firestore Security Rules starter file in `db/firestore.rules`
- Local IndexedDB remains the first write target for important offline transactions

## Quick Start

### Prerequisites
- Node.js 18+
- Firebase project with Authentication and Firestore enabled

### Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment:
   ```bash
   cp .env.example .env
   ```

   Fill in the Firebase web app config values from Firebase Console > Project settings > Your apps.

3. Enable Firebase services:
   - Authentication: enable Email/Password sign-in.
   - Firestore Database: create a database.
   - Security Rules: deploy or paste `db/firestore.rules`.

4. Start dev server:
   ```bash
   npm run dev
   ```

   App will be available at `http://localhost:5173`.

## Usage

### First Login
1. Open the app.
2. Sign in with email/password.
3. Register the device.
4. Continue to the dashboard.

### Demo Account

Use the login screen's `Fill demo account` button, then create the account once in your Firebase project.

```text
Email: demo@store.test
Password: DemoStore123!
Full name: Demo Store Owner
```

After the account is created, use the same credentials to sign in.

### Offline Mode
- After the app shell is cached, the app can open offline.
- Important transactions should be written to IndexedDB first.
- Pending cloud writes stay in `sync_queue`.
- Firestore sync runs when the browser returns online.

### Local Storage Keys
- `device_id` - unique device identifier
- `device_registered_at` - registration timestamp
- `last_synced_at` - last successful sync time

## Project Structure

```text
src/
  lib/
    auth/authService.ts          Firebase Auth wrapper
    firebase/client.ts           Firebase app, auth, and Firestore client
    dexie/db.ts                  Dexie schema
    dexie/syncQueue.ts           Queue operations
    sync/syncService.ts          Firestore sync engine
  features/
    auth/AuthContext.tsx         Auth provider
    auth/LoginPage.tsx           Login form
    auth/DeviceRegisterPage.tsx  Device registration
    sync/SyncStatus.tsx          Sync UI indicator
  hooks/useSyncEngine.ts         Sync orchestration
```

## Cloud Collections

- `profiles`
- `devices`
- `products`
- `store_products`
- `customers`
- `sales`
- `sale_items`
- `inventory_movements`
- `customer_ledger`
- `collections`
- `cash_movements`
- `expenses`
- `sync_logs`
- `sync_conflicts`

## Offline Sync Flow

1. Save transaction to local IndexedDB.
2. Update local inventory/customer balance.
3. Add a `sync_queue` item with status `pending`.
4. When online, `syncService` writes the queued record to Firestore.
5. Successful queue items are marked `synced`.
6. Failed queue items retry and then remain available for review.

## Adding a New Entity to Sync

1. Add the local-first write path.
2. Add any needed Dexie table or queue payload fields.
3. Add the entity route in `syncService.getCollectionName()`.
4. Add Firestore Security Rules for the collection.
5. Add indexes in `db/firestore.indexes.json` if queries require them.

## Environment Variables

```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_FIREBASE_MEASUREMENT_ID=
```

## Build & Deploy

```bash
npm run build
npm run preview
```

Output is in `dist/`. Deploy to Vercel or another static host.

## Troubleshooting

**Can't log in?**
- Check `.env` Firebase values.
- Confirm Email/Password auth is enabled.
- Check browser console for Firebase errors.

**Offline not working?**
- Verify service worker registration in DevTools > Application.
- Check localStorage for `device_id`.

**Sync stuck?**
- Check browser console for errors.
- Check Firestore Security Rules permissions.
- Inspect IndexedDB > `sari_sari_local_db` > `sync_queue`.

## License

Private / Internal Use
