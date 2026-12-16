import { Capacitor, registerPlugin } from '@capacitor/core';
import type { FirebaseMessagingPlugin } from '@capacitor-firebase/messaging';
import store from 'src/store/store';
import router from 'src/router';
import { dataService } from './DataServices';
import { InfoType } from './enums';
import { globalfirebaseNotificationService, globalInfoService, globalNotificationActionService } from './GlobalService';
import type { IInfo, INotificationAction } from './Interfaces';
import type LoginViewModel from './LoginViewModel';

let registration = Promise.resolve();
let unregisteringSession = '';
let pendingNotificationAction: INotificationAction | null = null;
let pendingFirebaseNotification: INotificationAction | null = null;
const FirebaseMessaging = registerPlugin<FirebaseMessagingPlugin>('FirebaseMessaging');

async function waitForSignalConnection(loginViewModel: LoginViewModel): Promise<void> {
  if (loginViewModel.isSignalConnected()) return;

  let timedOut = false;
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      (async () => {
        const token = store.getters.user.token || (await loginViewModel.GetUser()).token;
        if (!timedOut) await loginViewModel.initSignal(token);
      })(),
      new Promise<never>((_, reject) => {
        timeout = setTimeout(() => {
          timedOut = true;
          reject(new Error('Zeitüberschreitung beim Verbinden mit SignalR.'));
        }, 5000);
      }),
    ]);
  } catch (error) {
    globalInfoService.sendMessage(<IInfo>{
      type: InfoType.debug,
      msg: 'SignalR ist nicht verbunden. Der Termin wird trotzdem geöffnet.',
      error,
    });
  } finally {
    clearTimeout(timeout);
  }
}

function openAppointment(notification: INotificationAction, loginViewModel: LoginViewModel): void {
  if (notification.data?.typname !== 'termine') return;
  const rawId = notification.data.baseId;
  const baseId = typeof rawId === 'string' || typeof rawId === 'number' ? Number(rawId) : NaN;
  if (!Number.isSafeInteger(baseId) || baseId <= 0) {
    globalInfoService.sendMessage(<IInfo>{
      type: InfoType.warning,
      msg: 'Terminbenachrichtigung enthält keine gültige Termin-ID.',
    });
    return;
  }
  router.isReady()
    .then(() => waitForSignalConnection(loginViewModel))
    .then(() => router.push(`/dyn/${baseId}/update/termine`))
    .catch((error) => {
      globalInfoService.sendMessage(<IInfo>{
        type: InfoType.error,
        msg: 'Benachrichtigungsziel konnte nicht geöffnet werden.',
        error,
      });
    });
}

function reportError(error: unknown): void {
  console.error('Firebase-Benachrichtigungen:', error);
  globalInfoService.sendMessage(<IInfo>{
    type: InfoType.debug,
    msg: 'Firebase-Benachrichtigungen konnten nicht eingerichtet werden.',
    error,
  });
}

async function updateServer(operation: 'register' | 'remove', deviceToken: string, sessionToken: string): Promise<void> {
  const response = await fetch(`${dataService.baseurl}Service/DeviceToken/${operation}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', token: sessionToken },
    body: JSON.stringify({ token: deviceToken }),
  });
  if (!response.ok) throw new Error(`Device token ${operation} failed: HTTP ${response.status}`);
}

function queueRegistration(sessionToken: string, deviceToken?: string): void {
  registration = registration.then(async () => {
    if (store.getters.user.token !== sessionToken || unregisteringSession === sessionToken) return;
    const permission = await FirebaseMessaging.checkPermissions();
    const result = permission.receive === 'prompt' || permission.receive === 'prompt-with-rationale'
      ? await FirebaseMessaging.requestPermissions()
      : permission;
    if (result.receive !== 'granted') {
      globalInfoService.sendMessage(<IInfo>{
        type: InfoType.warning,
        msg: 'Benachrichtigungen sind nicht erlaubt.',
      });
      return;
    }
    const token = deviceToken ?? (await FirebaseMessaging.getToken()).token;
    if (store.getters.user.token === sessionToken && unregisteringSession !== sessionToken) {
      try {
        await FirebaseMessaging.subscribeToTopic({ topic: 'birthdays' });
      } catch (error) {
        globalInfoService.sendMessage(<IInfo>{
          type: InfoType.debug,
          msg: 'Geburtstagsbenachrichtigungen konnten nicht abonniert werden.',
          error,
        });
      }
      if (store.getters.user.token === sessionToken && unregisteringSession !== sessionToken) {
        await updateServer('register', token, sessionToken);
      }
    }
  }).catch(reportError);
}

export async function unregisterFirebaseDevice(sessionToken: string): Promise<void> {
  if (Capacitor.getPlatform() !== 'android') return;
  pendingFirebaseNotification = null;
  unregisteringSession = sessionToken;
  await registration;
  try {
    const { token } = await FirebaseMessaging.getToken();
    await updateServer('remove', token, sessionToken);
  } finally {
    try {
      await FirebaseMessaging.unsubscribeFromTopic({ topic: 'birthdays' });
    } finally {
      await FirebaseMessaging.deleteToken();
    }
  }
}

export function resumeFirebaseRegistration(sessionToken: string): void {
  if (Capacitor.getPlatform() !== 'android') return;
  unregisteringSession = '';
  queueRegistration(sessionToken);
}

/** Returns the notification tap that arrived before a consumer subscribed (cold start) and clears it. */
export function consumePendingNotificationAction(): INotificationAction | null {
  const action = pendingNotificationAction;
  pendingNotificationAction = null;
  return action;
}

export function consumePendingFirebaseNotification(): INotificationAction | null {
  const notification = pendingFirebaseNotification;
  pendingFirebaseNotification = null;
  return notification;
}

export async function startFirebaseNotifications(loginViewModel: LoginViewModel): Promise<void> {
    globalInfoService.sendMessage(<IInfo>{
      type: InfoType.debug,
      msg: 'startFirebaseNotifications called'
    });
  if (Capacitor.getPlatform() !== 'android') return;
    globalInfoService.sendMessage(<IInfo>{
      type: InfoType.debug,
      msg: 'startFirebaseNotifications called on android'
    });
  await FirebaseMessaging.addListener('tokenReceived', ({ token }) => {
    const sessionToken = store.getters.user.token;
    if (sessionToken) queueRegistration(sessionToken, token);
      globalInfoService.sendMessage(<IInfo>{
      type: InfoType.debug,
      msg: 'startFirebaseNotifications started with token: ' + token
    });
  });
  await FirebaseMessaging.addListener('notificationReceived', ({ notification }) => {
    const message: INotificationAction = {
      title: notification.title,
      body: notification.body,
      data: notification.data as Record<string, unknown> | undefined,
    };
    pendingFirebaseNotification = message;
    globalfirebaseNotificationService.sendMessage(message);
    openAppointment(message, loginViewModel);
    globalInfoService.sendMessage(<IInfo>{
      type: InfoType.debug,
      msg: notification.body ?? notification.title ?? 'Neue Benachrichtigung',
    });
  });
  await FirebaseMessaging.addListener('notificationActionPerformed', ({ notification }) => {
    const action = <INotificationAction>{
      title: notification.title,
      body: notification.body,
      data: notification.data as Record<string, unknown> | undefined,
    };
    if (action.data?.typname !== 'termine') pendingNotificationAction = action;
    globalNotificationActionService.sendMessage(action);
    openAppointment(action, loginViewModel);
  });
  store.watch(
    (state) => state.user.token,
    (token) => { if (token) queueRegistration(token); },
    { immediate: true },
  );
}
