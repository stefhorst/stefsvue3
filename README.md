# stefs-webapp (stefs-webapp)

Stefan Horst, Application

### Multi-select fields

Set a field's `inputtype` to `multiselect` and supply semicolon-separated
options in `listvalues` (for example, `Red;Green;Blue`). Selected values are
stored as a semicolon-separated string in `strvalue`; option values cannot
contain semicolons.

### Image caching

The Android app caches previously requested network images and refreshes them in
the background. Updated images appear on a subsequent load; offline use is
limited to images already requested. The cache is cleared at logout and before a
new manual login. Device storage limits apply. Server `no-store` responses are
not cached when their headers are visible. Cross-origin responses without CORS
are opaque, so their cache headers and HTTP status cannot be checked.
The PWA separately caches up to 100 images for 30 days using a cache-first policy,
including opaque cross-origin images. Its image cache is also cleared on logout
and before a new manual login.

### Android appointment notifications

Android devices can receive Firebase notifications for new or changed appointments
when the signed-in user is listed as a participant or made the change. Deletions
are not notified. Only create/update operations that publish the backend's
`BaseIdOperation` event trigger notifications; changes that bypass that event
(for example standalone memo updates) do not.
The Android application ID `org.capacitor.stefsquasar.app` must be registered
in the Firebase project used by the backend. Use the `google-services.json`
downloaded for that Firebase app in `src-capacitor/android/app/`.
Open the app and grant notification permission after signing in. On Android 8
and later, the app creates a "Benachrichtigungen" channel on launch. If
permission was denied, enable it in the Android app notification settings.
The message does not include appointment details.

For birthday notifications, the Firebase sender must set the Android notification
icon to `ic_birthday` (`message.android.notification.icon` in the HTTP v1
payload). Android uses this icon for system-displayed background notifications;
the app must be rebuilt and installed after adding or changing the resource.

The WebCore backend must be deployed with Firebase Admin Application Default
Credentials for the same Firebase project as the Android app. Set
`GOOGLE_APPLICATION_CREDENTIALS` on the server to a service-account JSON file
stored outside the repository. Do not copy credentials into the app.

WebCore stores each user's device registrations encrypted in the `devicetoken`
memo field of their Einstellungen record. The field must have memo enabled,
duplicates disabled, and administrator-only access. Set the server environment
variable `DEVICE_TOKEN_ENCRYPTION_KEY` to a securely generated, Base64-encoded
32-byte key. Keep it secret and persistent across deployments; if it is lost,
existing registrations cannot be decrypted. Registration requires HTTPS.
Existing file-based registrations are not migrated; devices register again when
the app is opened. Notifications are sent on a best-effort basis after a short
delay; they require the backend and Firebase to be available.

Firebase messages received or opened in the app mark matching birthday entries
as updated and appointments as `verhalten: fordernd`. Missing entries are added
directly from the notification payload. Appointment dates remain unknown until
the full appointment data is loaded. Invalid payloads produce a debug message
rather than an exception.

## Install the dependencies

```bash
yarn
# or
npm install
```

### Start the app in development mode (hot-code reloading, error reporting, etc.)

```bash
npm run dev
```

This starts the PWA development server, including its image cache. Restart an
already running development server after changing modes. To start the SPA
without a service worker, use `quasar dev -m spa`.

### Lint the files

```bash
yarn lint
# or
npm run lint
```

### Format the files

```bash
yarn format
# or
npm run format
```

### Build the app for production

```bash
quasar build
```

### Customize the configuration

See [Configuring quasar.config.js](https://v2.quasar.dev/quasar-cli-vite/quasar-config-js).
