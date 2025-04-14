<template>
  <Intro v-if="canIntro()"></Intro>
  <q-card class="bg-green-2 text-dark q-ma-xl" transition-show="fade" transition-hide="jump-up">
    <Titel title="Service"></Titel>
    <q-card-section>
      <div class="row">
        <div class="col-2 q-mt-xs">Einstellungen</div>
        <div class="col-10 q-mt-xs">
          <q-btn rounded :disabled="!viewmodel.canEinstellungen()" class="bg-blue-2"
            v-on:click="viewmodel.onEinstellungen()">Bearbeiten</q-btn>
        </div>

      </div>

      <div class="row q-mt-md">
        <div class="col-2  q-mt-xs">Daten</div>
        <div class="col-5">
          <q-btn title="alte Whatsups auf gelesen setzen" rounded class="bg-blue-2"
            v-on:click="viewmodel.onDataClean()">Bereinigen</q-btn>
        </div>
        <div v-if="viewmodel.canDataSave()" class="col-5">
          <q-btn rounded class="bg-amber-2" v-on:click="viewmodel.onDataSave()">Sichern</q-btn>
        </div>
      </div>

      <div class="row q-mt-md" v-if="viewmodel.canNeuStart()">
        <div class="col-2 q-mt-xs ">Neustart</div>
        <div class="col">
          <ConfirmActionButton @doAction="viewmodel.onNeuStart" :actionLabel="'Serverneustart'" :model="undefined">
          </ConfirmActionButton>
        </div>
      </div>

      <div class="row q-mt-md" v-if="viewmodel.canShowLog()">
        <div class="col-2  q-mt-xs">Log</div>
        <div class="col">
          <q-btn rounded class="bg-blue-2" v-on:click="viewmodel.ongetLog()">Log</q-btn>
        </div>
      </div>
      <div class="row q-mt-md" v-if="viewmodel.canShowLog()">
        <div class="col-2  q-mt-xs">Debug</div>
        <div class="col">
          <q-btn rounded class="bg-blue-3" v-on:click="viewmodel.ongetConsole()">Console</q-btn>
        </div>
      </div>
    </q-card-section>
    <hr>
    <q-expansion-item append label="Rechte etc...." v-model="expanded">
      <q-card-section>

        <div class="row">
          <div class="col-2  col-md-2 q-mt-xs">Felder</div>
          <div class="col-10 col-md-4 q-mt-xs">
            <q-btn rounded
            :disabled="!viewmodel.hasPermission('Vue','Service', 'canShowFelder','Felder bearbeiten')"
            class="bg-blue-2"
              v-on:click="viewmodel.onFelder()">Bearbeiten</q-btn>
          </div>
        </div>
        <div class="row">
          <div class="col-2  col-md-2 q-mt-xs">Rechte</div>
          <div class="col-10 col-md-4 q-mt-xs">
            <q-btn rounded :disabled="!viewmodel.hasPermission('Vue','Service', 'canEditRechte','Rechte bearbeiten')" class="bg-grey-2"
              v-on:click="viewmodel.onRechte()">Bearbeiten</q-btn>
          </div>
        </div>

      </q-card-section>
    </q-expansion-item>
  </q-card>
</template>

<script lang="ts">
import LoginViewModel from 'src/Services/LoginViewModel';
import { defineComponent, inject, ref } from 'vue';
import Intro from 'src/components/Intro.vue';
import Titel from 'src/components/Titel.vue';
import ConfirmActionButton from 'src/components/Controls/ConfirmActionButton.vue';

export default defineComponent({
  components: { Intro, Titel, ConfirmActionButton },
  name: 'Service',
  unmounted()
  {
    this.viewmodel.trysetPermissions();
  },
  setup() {
    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    return {
      viewmodel: loginViewModel,
      tab: ref('user'),
      expanded: ref(true)
    };
  },
  methods: {
    canIntro(): boolean {
      return this.$router.currentRoute.value.fullPath.indexOf("login") > -1;
    }
  }
});
</script>
