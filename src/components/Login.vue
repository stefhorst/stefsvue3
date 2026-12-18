<template>
  <div class="q-pa-md q-gutter-md absolute-center" style="width: 96%">
    <Intro></Intro>
    <div v-if="loading" class="text-center">
      <q-spinner :thickness="2" size="3em" color="blue" type="grow" label="Loading..."></q-spinner>
    </div>
    <q-card :title="viewmodel.title" class="q-pa-sm shadow-4">
      <Titel title="Login"></Titel>
      <q-card-section>
        <form @submit.prevent="viewmodel.onLogin($event, to)">
          <div class="row">
            <q-input label="Email" v-model="viewmodel.email" style="width: 100%" id="Email" type="email"
              autocomplete="email" />
          </div>
          <div class="row">
            <q-input aria-label="Passwort" v-model="viewmodel.psw" style="width: 100%" :autocomplete="autocompletepsw"
              class="" id="PasswordBox" :type="showNewPassword ? 'text' : 'password'">
              <template v-slot:append>
                <q-btn type="button" flat round dense text-color="grey-8"
                  :icon="showNewPassword ? 'visibility_off' : 'visibility'"
                  :aria-label="showNewPassword ? 'Passwort verbergen' : 'Passwort anzeigen'"
                  @click.stop="showNewPassword = !showNewPassword" />
              </template>
            </q-input>
          </div>
          <div class="row" v-if="viewmodel.kennnummerEnabled">
            <q-input label="Kennnummer" v-model="viewmodel.kennnummer" style="width: 100%" autocomplete="off"
              id="KennnummerBox" type="password"
              hint="Mit der zugeschickten Kennnummer anmelden" />
          </div>
          <div class="row items-center justify-between q-mt-md">
            <div class="col-auto">
              <q-btn type="submit" rounded class="bg-green-4 q-ma-md"
                :disable="!viewmodel.email || loading">Anmelden</q-btn>
            </div>
            <div class="col-auto">
              <q-btn type="button" rounded class="bg-amber-2 q-ma-md" @click="viewmodel.onClose()">Abmelden</q-btn>
            </div>
            <div class="col-auto">
              <q-btn type="button" aria-label="passwort_vergessen" dense
              class="text-blue-9 q-ma-md q-pa-xs" rounded
                :disable="!viewmodel.email" @click="viewmodel.onForgotPassword($event)">
                Passwort vergessen ?
              </q-btn>
            </div>
          </div>
        </form>

        <!-- <q-btn icon="arrow_left" rounded class="bg-blue-2 q-ma-xs" v-on:click="viewmodel.goback()">Zurück</q-btn> -->
      </q-card-section>
      <div v-if="viewmodel.AllowSaveEnccryptCode()">
        <hr>
        <q-card-section class="row">
          <div class="col">
            <q-input label="Verschlüsselungscode" v-model="viewmodel.encryptcode" id="PasswordencyprtBox"></q-input>
          </div>
          <div class="col-4">
            <q-btn class=" q-ma-x2 bg-green-4 " rounded :disabled="!viewmodel.CanSaveEnccryptCode()"
              v-on:click="viewmodel.onSaveEnccryptCode()">
              Festlegen
            </q-btn>
          </div>
        </q-card-section>
      </div>

      <!--   <q-card-section class="q-ma-xs ">
        <q-btn rounded v-if="viewmodel.canDataSave()" class="bg-light-green-12" v-on:click="viewmodel.onDataSave()">
          Daten sichern
        </q-btn>
        <ConfirmActionButton
        v-if="viewmodel.canNeuStart()"
          @doAction="viewmodel.onNeuStart"
          :actionLabel="'Serverneustart'"
          :model="undefined"
        > </ConfirmActionButton>
      </q-card-section> -->
    </q-card>
  </div>
</template>

<script lang="ts">
import { dataService } from 'src/Services/DataServices';
import { InfoType } from 'src/Services/enums';
import { globalInfoService } from 'src/Services/GlobalService';
import { IInfo } from 'src/Services/Interfaces';
import { defineComponent, inject, ref, shallowReactive } from 'vue';
import LoginViewModel from '../Services/LoginViewModel';
import Intro from './Intro.vue';
import Titel from 'src/components/Titel.vue';
import store from 'src/store/store';
import router from 'src/router';




export default defineComponent({
  name: 'Login',
  components: { Intro, Titel },
  props: {},
  setup() {
    const loginViewModel = inject<LoginViewModel>('loginViewModel');
    if (!loginViewModel) throw new Error('inject Error loginViewModel');
    const viewmodel = shallowReactive(loginViewModel);

    return {
      viewmodel,
      autocompletepsw: ref('stefpasswort')
    };
  },
  data() {
    return {
      title: 'Login',
      loading: false,
      showNewPassword: false,
      to: '/',
      token: '',
    };
  },
  watch: {
    '$route.query.clearpsw': {
      handler(clearpsw: boolean): void {
        if (clearpsw === true) {
          this.viewmodel.psw = '';
          this.autocompletepsw = 'new-password';
        }
      },
      immediate: true,
    },
  },
  mounted(): void {
    this.viewmodel.title = 'Login';
    if (this.$route.query && this.$route.query.to) {
      this.to = this.$route.query.to.toString();
    }
    if (this.$route.query && this.$route.query.email) {
      this.viewmodel.email = this.$route.query.email.toString();
    }
    if (this.$route.query && this.$route.query.kennnummer) {
      this.viewmodel.kennnummerEnabled = true;
    }
    if (this.$route.query && this.$route.query.token) {
      this.token = this.$route.query.token.toString();
      if (this.token) {
        this.viewmodel.TryLoginwithToken(this.token).then(() => {
          router.push(this.to);
        });
      }
    }
    if (!store.getters.user.base_id) return;
    this.loading = true;
    dataService
      .GetEncryptCode(store.getters.user.base_id)
      .then((g) => {
        this.viewmodel.encryptcode = g.key;
        this.loading = false;
      })
      .catch((e) => {
        this.loading = false;
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Cryptinfo holen ging nicht',
          type: InfoType.debug,
          error: e,
        });
      });
  },

});
</script>
