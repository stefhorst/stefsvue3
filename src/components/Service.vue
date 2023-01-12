<template>
  <Intro></Intro>
  <q-card
    class="bg-green-2 text-dark q-ma-xl"
    transition-show="fade"
    transition-hide="jump-up"
  >
    <Titel title="Service"></Titel>
    <q-card-section>
      <div class="row">
        <div class="col-4">Einstellungen</div>
        <div class="col">
          <q-btn
          rounded
            :disabled="!viewmodel.canEinstellungen()"
            class="form-control bg-blue-2"
            v-on:click="viewmodel.onEinstellungen()"
            >Bearbeiten</q-btn
          >
        </div>
      </div>

      <div class="row" v-if="viewmodel.canDataSave()">
        <div class="col-4">Daten sichern</div>
        <div class="col">
          <q-btn
          rounded
            class="form-control bg-amber-2"
            v-on:click="viewmodel.onDataSave()"
            >Daten sichern</q-btn
          >
        </div>
      </div>

      <div class="row q-qa-md" v-if="viewmodel.canNeuStart()">
        <div class="col-4">Neustart</div>
        <div class="col">
          <q-btn
          rounded
            class="form-control bg-amber-2"
            v-on:click="viewmodel.onNeuStart()"
            >Server neu starten</q-btn
          >
        </div>
      </div>

      <div class="row" v-if="viewmodel.canShowLog()">
        <div class="col-4" sm="3">Log</div>
        <div class="col" sm="9">
          <q-btn
            rounded
            class="form-control bg-green-2"
            v-on:click="viewmodel.ongetLog()"
            >Log</q-btn
          >
        </div>
      </div>
    </q-card-section>
  </q-card>
</template>

<script lang="ts">
import LoginViewModel from 'src/Services/LoginViewModel';
import { defineComponent, inject } from 'vue';
import Intro from 'src/components/Intro.vue';
import Titel from 'src/components/Titel.vue';

export default defineComponent({
  components: { Intro, Titel },
  name: 'Service',
  setup() {
    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    return {
      viewmodel: loginViewModel,
    };
  },
});
</script>
