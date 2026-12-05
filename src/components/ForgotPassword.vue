<template>
  <div class="q-pa-md q-gutter-md absolute-center" >
        <Intro></Intro>
    <div v-if="loading" class="text-center">
      <q-spinner :thickness="2" size="3em" variant="blue" type="grow" label="Loading..."></q-spinner>
    </div>
    <q-card class="q-pa-sm shadow-4">
      <Titel :title="kennnummerStep ? 'Neues Passwort' : changePassword ? 'Passwort ändern' : 'Passwort vergessen'"></Titel>
      <q-card-section>
        <form>
          <div class="row">
            <q-input label="Email" v-model="email" disable style="width: 100%" id="ForgotEmail" type="email"
              v-on:keyup.enter="kennnummerStep ? onSavePassword() : onSend()" />
          </div>
          <div class="row" v-if="kennnummerStep">
            <q-input label="Kennung" v-model="kennung" style="width: 100%" autocomplete="off"
              v-on:keyup.enter="onSavePassword()" id="ForgotKennung" />
          </div>
          <div class="row items-center q-gutter-sm" v-if="kennnummerStep">
            <q-input label="Neues Passwort" v-model="newpsw" style="width: 100%"
            autocomplete="new-password"
              v-on:keyup.enter="onSavePassword()" id="ForgotNewPassword"
              :type="showNewPassword ? 'text' : 'password'" >
          <template v-slot:append>
                <q-btn class="bg-white-1 q-mr-xs" dense rounded @click="showNewPassword = !showNewPassword" size="0.75rem"
                  v-model="showNewPassword">
                  <q-icon :name="showNewPassword ? 'visibility_off' : 'visibility'"></q-icon>
                </q-btn>
              </template>
            </q-input>
          </div>
        </form>
        <div v-if="!kennnummerStep" class="q-mt-md text-blue-8">Du bekommst eine Kennnummer an deine Mailadresse, mit der du dich neu anmelden musst.</div>
        <div v-else class="q-mt-md text-blue-8">Gib die zugeschickte Kennung und dein neues Passwort ein.</div>
        <br />
        <q-btn v-if="!kennnummerStep" rounded class="bg-green-4 q-ma-xs" v-bind:disable="!email || loading"
          v-on:click="onSend()">
          Senden
        </q-btn>
        <q-btn v-else rounded class="bg-green-4 q-ma-xs"
          v-bind:disable="!email || !kennung || !newpsw || loading" v-on:click="onSavePassword()">
          Passwort speichern
        </q-btn>
      </q-card-section>
    </q-card>
  </div>
</template>

<script lang="ts">
import { dataService } from 'src/Services/DataServices';
import { InfoType } from 'src/Services/enums';
import { globalInfoService } from 'src/Services/GlobalService';
import { IBaseResult, IInfo } from 'src/Services/Interfaces';
import { defineComponent } from 'vue';
import Titel from 'src/components/Titel.vue';
import Intro from 'src/components/Intro.vue';
import router from 'src/router';
import store from 'src/store/store';

export default defineComponent({
  name: 'ForgotPassword',
  components: { Titel, Intro },
  props: {
    changePassword: { type: Boolean, default: false },
  },
  data() {
    return {
      recoveryEmail: '',
      kennung: '',
      newpsw: '',
      showNewPassword: false,
      kennnummerStep: false,
      loading: false,
    };
  },
  computed: {
    email: {
      get(): string {
        return this.changePassword ? store.state.user.email || '' : this.recoveryEmail;
      },
      set(value: string) {
        if (!this.changePassword) this.recoveryEmail = value;
      },
    },
  },
  mounted(): void {
    if (!this.changePassword && this.$route.query && this.$route.query.email) {
      this.email = this.$route.query.email.toString();
    }
    if (this.$route.query && this.$route.query.kennnummer == '1') {
      this.kennnummerStep = true;
    }
  },
  methods: {
    onSend(): void {
      if (!this.email) return;
      this.loading = true;
      dataService.Init(this.email, '');
      dataService
        .get<IBaseResult>('Service/ForgotPassword')
        .then((result) => {
          this.loading = false;
          globalInfoService.sendMessage(<IInfo>{
            msg: result?.message || 'Kennnummer wurde zugeschickt',
            type: InfoType.info,
          });
          // auf dieser Seite bleiben und Kennung + neues Passwort abfragen
          this.kennnummerStep = true;
          router.replace({
            path: this.$route.path,
            query: { kennnummer: '1', email: this.email },
          });
        })
        .catch((e) => {
          this.loading = false;
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Kennnummer anfordern ging nicht',
            type: InfoType.error,
            error: e,
          });
        });
    },
    /** Neues Passwort mit der zugeschickten Kennung speichern */
    onSavePassword(): void {
      if (!this.email || !this.kennung || !this.newpsw) return;
      this.loading = true;
      // neues Passwort geht über die Auth-Header mit, Kennung als Parameter
      dataService.Init(this.email, this.newpsw);
      dataService
        .get<IBaseResult>(
          `Service/savePassword?kennung=${encodeURIComponent(this.kennung)}`,
        )
        .then((result) => {
          this.loading = false;
          globalInfoService.sendMessage(<IInfo>{
            msg: result?.message || 'Neues Passwort gespeichert',
            type: InfoType.info,
          });
          router.push({ path: '/login', query: { email: this.email, clearpsw: true } });
        })
        .catch((e) => {
          this.loading = false;
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Passwort speichern ging nicht',
            type: InfoType.error,
            error: e,
          });
        });
    }
  },
});
</script>
