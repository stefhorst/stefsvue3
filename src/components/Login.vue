<template>
  <intro></intro>
  <div class="q-pa-md q-gutter-md fixed-center" style="width: 90%">
    <div v-if="loading" class="text-center">
      <q-spinner variant="warning" type="grow" label="Loading..."></q-spinner>
    </div>
    <q-card :title="viewmodel.title" class="q-pa-sm shadow-4">
      <q-card-section>
        <div class="row">
          <q-input
            label="Email"
            v-model="viewmodel.email"
            style="width: 40%"
            class=""
            id="Email"
            type="email"
          />
        </div>

        <div class="row">
          <q-input
            label="Passwort"
            v-model="viewmodel.psw"
            v-on:keyup.enter="viewmodel.onLogin($event, to)"
            class=""
            id="PasswordBox"
            type="password"
          />
        </div>
        <br />
        <q-btn
          v-bind:disable="!viewmodel.email"
          v-on:click="viewmodel.onLogin($event, to)"
        >
          Anmelden
        </q-btn>
        <q-btn class="" v-on:click="viewmodel.onClose()"> Abmelden </q-btn>
      </q-card-section>
      <div class="row" v-if="viewmodel.AllowSaveEnccryptCode()">
        <q-card-section class="row">
          <div class="col-8">
            <q-input
              label="Verschlüsselungscode"
              v-model="viewmodel.encryptcode"
              id="PasswordencyprtBox"
            ></q-input>
          </div>
          <div class="col-4">
            <q-btn
              :disabled="!viewmodel.CanSaveEnccryptCode()"
              v-on:click="viewmodel.onSaveEnccryptCode()"
            >
              Festlegen
            </q-btn>
          </div>
        </q-card-section>
      </div>
      <q-card-section>
        <q-btn
          v-if="viewmodel.canDataSave()"
          class=""
          v-on:click="viewmodel.onDataSave()"
        >
          Daten sichern
        </q-btn>

        <q-btn
          v-if="viewmodel.canNeuStart()"
          class=""
          v-on:click="viewmodel.onNeuStart()"
        >
          Server neu starten
        </q-btn>
      </q-card-section>
    </q-card>
  </div>
</template>

<script lang="ts">
import { dataService } from 'src/Services/DataServices';
import { InfoType } from 'src/Services/enums';
import { globalInfoService } from 'src/Services/GlobalService';
import { IInfo } from 'src/Services/Interfaces';
import { defineComponent, inject, reactive, ref } from 'vue';
import LoginViewModel from '../Services/LoginViewModel';
import Intro from './Intro.vue';

export default defineComponent({
  name: 'Login',
  setup() {
    const viewmodel = ref(new LoginViewModel());
    return {
      viewmodel,
    };
  },
  data() {
    return {
      title: 'Login',
      loading: false,
      to: '',
      token: '',
      //   viewmodel: new LoginViewModel(),
    };
  },
  mounted(): void {
    this.loading = true;
    this.viewmodel.title = 'Login';
    if (this.$route.query && this.$route.query.to) {
      this.to = this.$route.query.to.toString();
    }
    if (this.$route.query && this.$route.query.token) {
      this.token = this.$route.query.token.toString();
    }
    if (!this.viewmodel.user) return;
    dataService
      .GetEncryptCode(this.viewmodel.user.base_id)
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
  components: { Intro },
});
</script>
