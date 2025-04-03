<template>
  <Intro v-if="canIntro()"></Intro>
  <q-card class="bg-green-2 text-dark q-ma-xl" transition-show="fade" transition-hide="jump-up">
    <Titel title="Service"></Titel>
    <q-card-section>
      <div class="row">
        <div class="col-4 q-mt-sm">Einstellungen</div>
        <div class="col q-mt-xs">
          <q-btn rounded :disabled="!viewmodel.canEinstellungen()" class="form-control bg-blue-2"
            v-on:click="viewmodel.onEinstellungen()">Bearbeiten</q-btn>
        </div>

      </div>

      <div class="row q-mt-md" >
        <div class="col-2  q-mt-sm">Daten bereinigen</div>
        <div class="col-4">
          <q-btn rounded class="form-control bg-blue-2" v-on:click="viewmodel.onDataClean()">Daten bereinigen</q-btn>
        </div>
        <div v-if="viewmodel.canDataSave()"  class="col-2  q-mt-sm">Daten sichern</div>
        <div v-if="viewmodel.canDataSave()" class="col-4">
          <q-btn rounded class="form-control bg-amber-2" v-on:click="viewmodel.onDataSave()">Daten sichern</q-btn>
        </div>
      </div>

      <div class="row q-mt-md" v-if="viewmodel.canNeuStart()">
        <div class="col-2 q-mt-sm ">Neustart</div>
        <div class="col">
          <ConfirmActionButton @doAction="viewmodel.onNeuStart" :actionLabel="'Serverneustart'" :model="undefined">
          </ConfirmActionButton>
        </div>
      </div>

      <div class="row q-mt-md" v-if="viewmodel.canShowLog()">
        <div class="col-2  q-mt-sm">Log</div>
        <div class="col">
          <q-btn rounded class="bg-blue-2" v-on:click="viewmodel.ongetLog()">Log</q-btn>
        </div>
      </div>
      <div class="row q-mt-md" v-if="viewmodel.canShowLog()">
        <div class="col-2  q-mt-sm">Debug</div>
        <div class="col">
          <q-btn rounded class="bg-blue-3" v-on:click="viewmodel.ongetConsole()">Console</q-btn>
        </div>
      </div>
    </q-card-section>
    <hr>
    <q-expansion-item  append label="Rechte etc...." v-model="expanded" >
    <q-card-section>

      <div class="row">
        <div class="col-4  col-md-2 q-mt-sm">Felder</div>
        <div class="col-8 col-md-4 q-mt-xs">
          <q-btn rounded :disabled="!viewmodel.hasPermission('-')" class="form-control bg-blue-2"
            v-on:click="viewmodel.onFelder()">Bearbeiten</q-btn>
        </div>
      </div>
      <div class="row">
        <div class="col-4  col-md-2 q-mt-sm">Leute</div>
        <div class="col-8 col-md-4 q-mt-xs">
          <q-btn rounded :disabled="!viewmodel.hasPermission('-')" class="form-control bg-grey-2"
            v-on:click="viewmodel.onLeute()">Bearbeiten</q-btn>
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
