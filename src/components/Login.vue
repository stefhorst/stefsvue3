<template>
  <div class="q-pa-md q-gutter-md fixed-center" style="width: 60%">
    <div v-if="loading" class="text-center">
      <q-spinner variant="warning" type="grow" label="Loading..."></q-spinner>
    </div>
    <q-card :title="viewmodel.title" class="q-pa-sm">
      <div class="row">
        <q-input
          label="Email"
          v-model="viewmodel.email"
          style="width: 40%"
          class="form-control"
          id="Email"
          type="email"
        />
      </div>

      <div class="row">
        <form>
          <q-input
            label="Passwort"
            v-model="viewmodel.psw"
            v-on:keyup.enter="viewmodel.onLogin($event, to)"
            class="form-control"
            id="PasswordBox"
            type="password"
          />
        </form>
      </div>
      <br />
      <q-btn
        class="form-control"
        type="button"
        v-on:click="viewmodel.onLogin($event, to)"
      >
        Anmelden
      </q-btn>
      <q-btn class="form-control" v-on:click="viewmodel.onClose()">
        Abmelden
      </q-btn>

      <div v-if="viewmodel.AllowSaveEnccryptCode()">
        <hr />
        <q-input
          label="Verschlüsselungscode"
          v-model="viewmodel.encryptcode"
          class="form-control"
          id="PasswordencyprtBox"
          type="text"
        />
        <q-btn
          :disabled="!viewmodel.CanSaveEnccryptCode()"
          class="form-control"
          v-on:click="viewmodel.onSaveEnccryptCode()"
        >
          Festlegen
        </q-btn>
      </div>

      <div class="row" v-if="viewmodel.canDataSave()">
        <hr />
        <q-btn class="form-control" v-on:click="viewmodel.onDataSave()">
          Daten sichern
        </q-btn>
      </div>

      <div class="row" v-if="viewmodel.canNeuStart()">
        <hr />
        <div class="row">Neustart</div>
        <q-btn class="form-control" v-on:click="viewmodel.onNeuStart()">
          Server neu starten
        </q-btn>
      </div>
    </q-card>
  </div>
</template>

<script lang="ts">
import { dataService } from 'src/Services/DataServices';
import { InfoType } from 'src/Services/enums';
import { globalInfoService } from 'src/Services/GlobalService';
import { IInfo } from 'src/Services/Interfaces';
import { defineComponent, ref } from 'vue';
import { loginViewModel } from '../Services/LoginViewModel';

export default defineComponent({
  name: 'Login',
  setup() {
    const to = ref('');
    const token = ref('');
    return {
      to,
      token,
    };
  },
  data() {
    return {
      viewmodel: loginViewModel,
      loading: false,
    };
  },
  mounted(): void {
    this.loading = true;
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
});
</script>
