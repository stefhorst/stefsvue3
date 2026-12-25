// import { boot } from 'quasar/wrappers';
import BaseSubComponentService from '../components/Base/BaseSubComponentService';
import LoginViewModel from '../Services/LoginViewModel';
/* eslint-disable */
import cryptojs from 'crypto-js';
import MediaService from '../Services/MediaService';
import { boot } from 'quasar/wrappers';
import { InfoType } from 'src/Services/enums';
import { globalInfoService } from 'src/Services/GlobalService';
import { IInfo } from 'src/Services/Interfaces';
import { startFirebaseNotifications } from 'src/Services/FirebaseNotifications';
import { startAndroidImageCache } from 'src/Services/ImageCache';

// "async" is optional;
// more info on params: https://v2.quasar.dev/quasar-cli/boot-files
export default boot(async ({ app }) => {
  const originalConsoleError = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    originalConsoleError(...args);
    globalInfoService.sendMessage(<IInfo>{
      msg: 'Console Error',
      type: InfoType.debug,
      error: args,
    });
  };

  try {
    await startAndroidImageCache();
  } catch (error) {
    console.error('Android-Bildcache konnte nicht gestartet werden:', error);
  }

  const loginViewModel = new LoginViewModel();
  app.provide('loginViewModel', loginViewModel);
  app.provide('BaseSubComponentService', new BaseSubComponentService());
  app.provide('MediaService', new MediaService());
  app.provide('cryptojs', cryptojs);
  startFirebaseNotifications(loginViewModel).catch((error) => {
    console.error('Firebase-Benachrichtigungen konnten nicht gestartet werden:', error);
  });
});
