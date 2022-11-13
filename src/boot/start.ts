import { boot } from 'quasar/wrappers';
import BaseSubComponent from 'src/components/Base/BaseSubComponent';
import LoginViewModel from 'src/Services/LoginViewModel';

// "async" is optional;
// more info on params: https://v2.quasar.dev/quasar-cli/boot-files
export default boot(async ({ app }) => {
  app.provide('loginViewModel', new LoginViewModel());
  app.provide('BaseSubComponent', new BaseSubComponent());
});
