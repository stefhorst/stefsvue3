<template>

  <div class="q-pa-md q-gutter-md">
    <div v-if="loading" class="text-center">
      <q-spinner variant="warning" type="grow" label="Loading..."></q-spinner>
    </div>
    <q-card :title="viewmodel.title">
      <div class="row">
        <div class="col">
          <label>Email zum Anmelden</label>
        </div>
        <div class="col">
          <input v-model="viewmodel.email" class="form-control" id="Email" type="email" />
        </div>
      </div>

      <q-row>
        <div class="col">
          <label>Passwort</label>
        </div>

        <div class="col">
          <form>
            <q-input v-model="viewmodel.psw" v-on:keyup.enter="viewmodel.onLogin($event, to)" class="form-control"
              id="PasswordBox" type="password" />
          </form>
        </div>
      </q-row>
      <br />
      <q-row>
        <div sm="3"></div>
        <div sm="9">
          <button class="form-control" type="button" v-on:click="viewmodel.onLogin($event, to)">
            Anmelden
          </button>
        </div>
      </q-row>
      <q-row>
        <div sm="3"></div>
        <div sm="9">
          <button class="form-control" v-on:click="viewmodel.onClose()">
            Abmelden
          </button>
        </div>
      </q-row>

      <hr />

      <q-row v-if="viewmodel.AllowSaveEnccryptCode()">
        <div sm="3">
          <label>Verschlüsselungscode</label>
        </div>

        <div sm="6">
          <input v-model="viewmodel.encryptcode" class="form-control" id="PasswordencyprtBox" type="text" />
        </div>
        <div sm="3">
          <button :disabled="!viewmodel.CanSaveEnccryptCode()" class="form-control"
            v-on:click="viewmodel.onSaveEnccryptCode()">
            Festlegen
          </button>
        </div>
      </q-row>

      <hr />

      <q-row v-if="viewmodel.canDataSave()">
        <div sm="3">Daten sichern</div>
        <div sm="9">
          <button class="form-control" v-on:click="viewmodel.onDataSave()">
            Daten sichern
          </button>
        </div>
      </q-row>

      <q-row v-if="viewmodel.canNeuStart()">
        <div sm="3">Neustart</div>
        <div sm="9">
          <button class="form-control" v-on:click="viewmodel.onNeuStart()">
            Server neu starten
          </button>
        </div>
      </q-row>
    </q-card>

  </div>
</template>

<script lang="ts">


import { loginViewModel } from "../Services/LoginViewModel";
import { dataService } from "@/Services/DataServices";
import { globalInfoService } from "@/Services/GlobalService";
import { IInfo } from "@/Services/Interfaces";
import { InfoType } from "../Services/enums";
import router from "@/router";


export default defineComponent({


  to: any;
  loading: boolean;
  token: any;

  constructor() {
    super();
    this.name = "Login";
    this.loading = false;
  }

  viewmodel: any;

  mounted(): void {
    this.loading = true;
    this.to = this.$route.query.to;
    this.token = this.$route.query.token;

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
          msg: "Cryptinfo holen ging nicht",
          type: InfoType.debug,
          error: e,
        });
      });
  }

  data() {
    return {
      viewmodel: loginViewModel,
      to: "",
      token: ""
    };
  }

  name: {};
})
</script>
