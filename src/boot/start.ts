import { boot } from 'quasar/wrappers';
import BaseSubComponentService from 'src/components/Base/BaseSubComponentService';
import LoginViewModel from 'src/Services/LoginViewModel';
import VueCryptojs from 'vue-cryptojs';

// "async" is optional;
// more info on params: https://v2.quasar.dev/quasar-cli/boot-files
export default boot(async ({ app }) => {
  app.provide('loginViewModel', new LoginViewModel());
  app.provide('BaseSubComponentService', new BaseSubComponentService());

  app.use(VueCryptojs);


});
