# stefs-webapp (stefs-webapp)

Stefan Horst, Application

### Android appointment notifications

Android devices can receive Firebase notifications for new or changed appointments
when the signed-in user is listed as a participant or made the change. Deletions
are not notified. Only create/update operations that publish the backend's
`BaseIdOperation` event trigger notifications; changes that bypass that event
(for example standalone memo updates) do not.
Grant notification permission after signing in. The message does not include
appointment details.

The WebCore backend must be deployed with Firebase Admin Application Default
Credentials for the same Firebase project as the Android app. Set
`GOOGLE_APPLICATION_CREDENTIALS` on the server to a service-account JSON file
stored outside the repository. Do not copy credentials into the app.

WebCore stores device registrations in `Hubs/device-tokens.json` under its content
root. The server process needs write access to this directory; keep the file
private, persistent across deployments, and out of published artifacts and source
control. This file-based store supports one server process. Registration requires
HTTPS. Notifications are sent on a best-effort basis after a short delay; they
require the backend and Firebase to be available.

## Install the dependencies

```bash
yarn
# or
npm install
```

### Start the app in development mode (hot-code reloading, error reporting, etc.)

```bash
quasar dev
```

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
