import { Capacitor } from '@capacitor/core';

const WORKER_PATH = '/android-image-cache-sw.js';
const CACHE_NAME = 'android-images-v1';
const DISABLED_CACHE_NAME = 'android-images-disabled-v1';
const PWA_CACHE_NAME = 'images';
const PWA_DISABLED_CACHE_NAME = 'pwa-images-disabled-v1';

function sendCacheCommand(worker: ServiceWorker, command: string): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const channel = new MessageChannel();
    const timeout = window.setTimeout(() => {
      channel.port1.close();
      reject(new Error('Zeitüberschreitung beim Zugriff auf den Bildcache.'));
    }, 10000);
    channel.port1.onmessage = (event: MessageEvent<{ ok: boolean; error?: string }>) => {
      window.clearTimeout(timeout);
      channel.port1.close();
      if (event.data.ok) resolve();
      else reject(new Error(event.data.error || 'Der Bildcache konnte nicht geändert werden.'));
    };
    worker.postMessage(command, [channel.port2]);
  });
}

export async function startAndroidImageCache(): Promise<void> {
  if (Capacitor.getPlatform() !== 'android') return;
  if (!('serviceWorker' in navigator)) {
    throw new Error('Service Worker werden auf diesem Gerät nicht unterstützt.');
  }

  const registration = await navigator.serviceWorker.register(WORKER_PATH);
  if (!navigator.serviceWorker.controller) {
    await new Promise<void>((resolve, reject) => {
      const timeout = window.setTimeout(() => {
        navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
        reject(new Error('Der Android-Bildcache wurde nicht aktiviert.'));
      }, 10000);
      const onControllerChange = () => {
        if (!navigator.serviceWorker.controller) return;
        window.clearTimeout(timeout);
        navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
        resolve();
      };
      navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
      onControllerChange();
    });
  }
  const worker = registration.active;
  if (!worker) throw new Error('Der Android-Bildcache ist nicht aktiv.');
  await sendCacheCommand(worker, 'enable-image-cache');
}

export async function clearAndroidImageCache(): Promise<void> {
  if (Capacitor.getPlatform() !== 'android') return;
  if (!('serviceWorker' in navigator)) {
    throw new Error('Service Worker werden auf diesem Gerät nicht unterstützt.');
  }
  const registration = await navigator.serviceWorker.getRegistration(WORKER_PATH);
  if (!registration?.active) {
    await caches.open(DISABLED_CACHE_NAME);
    await caches.delete(CACHE_NAME);
    return;
  }
  await sendCacheCommand(registration.active, 'clear-image-cache');
}

export async function clearPwaImageCache(): Promise<void> {
  if (import.meta.env.QUASAR_MODE !== 'pwa' || !('serviceWorker' in navigator)) return;
  const registration = await navigator.serviceWorker.getRegistration();
  if (!registration?.active) {
    await caches.open(PWA_DISABLED_CACHE_NAME);
    await caches.delete(PWA_CACHE_NAME);
    return;
  }
  await sendCacheCommand(registration.active, 'clear-pwa-image-cache');
}

export async function enablePwaImageCache(): Promise<void> {
  if (import.meta.env.QUASAR_MODE !== 'pwa' || !('serviceWorker' in navigator)) return;
  const registration = await navigator.serviceWorker.getRegistration();
  if (!registration?.active) {
    await caches.delete(PWA_DISABLED_CACHE_NAME);
    return;
  }
  await sendCacheCommand(registration.active, 'enable-pwa-image-cache');
}
