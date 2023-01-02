import { boot } from 'quasar/wrappers';
import BaseSubComponentService from 'src/components/Base/BaseSubComponentService';
import LoginViewModel from 'src/Services/LoginViewModel';
import VueCryptojs from 'vue-cryptojs';
/* eslint-disable */
import cryptojs from 'crypto-js'


// "async" is optional;
// more info on params: https://v2.quasar.dev/quasar-cli/boot-files
export default boot(async ({ app }) => {
  app.provide('loginViewModel', new LoginViewModel());
  app.provide('BaseSubComponentService', new BaseSubComponentService());
  app.provide('cryptojs', cryptojs);

  app.use(VueCryptojs);


});
