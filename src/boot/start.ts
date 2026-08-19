// import { boot } from 'quasar/wrappers';
import BaseSubComponentService from '../components/Base/BaseSubComponentService';
import LoginViewModel from '../Services/LoginViewModel';
/* eslint-disable */
import cryptojs from 'crypto-js';
import MediaService from '../Services/MediaService';
import { boot } from 'quasar/wrappers';

// "async" is optional;
// more info on params: https://v2.quasar.dev/quasar-cli/boot-files
export default boot(async ({ app }) => {
  app.provide('loginViewModel', new LoginViewModel());
  app.provide('BaseSubComponentService', new BaseSubComponentService());
  app.provide('MediaService', new MediaService());
  app.provide('cryptojs', cryptojs);
});
