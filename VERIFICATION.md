# Phase 1 Verification Checklist

Manual tests for Firebase Auth, Firestore sync, and offline behavior.

## Prerequisites
- Firebase project created
- Firebase Authentication Email/Password provider enabled
- Firestore Database created
- `db/firestore.rules` applied or adapted
- `.env` configured with Firebase web app values
- `npm install` completed
- `npm run dev` running

## Test 1: Auth Flow

### 1.1 User Registration
1. Open `http://localhost:5173`.
2. Register or sign in with email/password.
3. Confirm Firebase Auth contains the user.
4. Confirm a `profiles/{uid}` document is created after registration.

### 1.2 Session Persistence
1. Refresh after login.
2. Confirm the app remains authenticated.

### 1.3 Logout
1. Click `Logout`.
2. Confirm the login page appears.
3. Refresh and confirm the session stays cleared.

## Test 2: Device Registration

1. Log in without an existing `device_id`.
2. Enter a device name and submit.
3. Confirm Firestore has a `devices/{deviceId}` document.
4. Confirm localStorage has `device_id` and `device_registered_at`.
5. Refresh and confirm the app skips device registration.

## Test 3: Offline Detection

1. Open DevTools > Network.
2. Toggle Offline.
3. Confirm the sync badge changes to Offline.
4. Toggle Online.
5. Confirm the sync badge returns to Online.

## Test 4: Sync Queue

1. Add a queue item from app code or DevTools.
2. Confirm it appears in IndexedDB > `sari_sari_local_db` > `sync_queue`.
3. Confirm the pending count updates in the sync badge.

Example payload:

```js
await syncQueueService.addToQueue({
  organization_id: 'test-org-123',
  store_id: 'test-store-456',
  entity_type: 'customers',
  entity_id: 'cust-001',
  action: 'create',
  payload: { name: 'Test Customer', phone: '09123456789' }
})
```

## Test 5: Offline to Online Sync

1. Go offline.
2. Add a `sales` queue item.
3. Confirm it remains pending locally.
4. Go online.
5. Confirm the queue item is marked `synced`.
6. Confirm Firestore has `sales/{entity_id}` with the queued payload.

## Test 6: Retry Logic

1. Add an item with `entity_type: 'invalid_entity_type'`.
2. Trigger sync.
3. Confirm retries occur.
4. Confirm the item becomes `failed` with an `error_message`.

## Test 7: Multi-Device

1. Log in from a second browser profile or incognito window.
2. Register a second device.
3. Confirm Firestore has two `devices` documents.
4. Confirm each browser has its own IndexedDB queue.

## Test 8: Security Rules

1. Confirm unauthenticated users cannot read/write app collections.
2. Confirm users can create their own profile and device documents.
3. Tighten collection-specific organization/store rules before production.

## Test 9: PWA App Shell

1. Build and serve the app.
2. Confirm the service worker is registered.
3. Launch or refresh the app offline after the shell has been cached.
4. Confirm the app loads and shows Offline status.

## Summary

All tests pass means Phase 1 is ready for the next local-first product, inventory, and POS workflows.
