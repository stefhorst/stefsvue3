<template>
  <Intro v-if="canIntro()" ></Intro>
  <q-card class="bg-green-2 text-dark q-ma-xl" transition-show="fade" transition-hide="jump-up">
    <Titel title="Service"></Titel>
    <q-card-section>
      <div class="row">
        <div class="col-4  q-mt-sm">Einstellungen</div>
        <div class="col q-mt-xs">
          <q-btn rounded :disabled="!viewmodel.canEinstellungen()" class="form-control bg-blue-2"
            v-on:click="viewmodel.onEinstellungen()">Bearbeiten</q-btn>
        </div>
      </div>

      <div class="row q-mt-md" v-if="viewmodel.canDataSave()">
        <div class="col-4  q-mt-sm">Daten sichern</div>
        <div class="col">
          <q-btn rounded class="form-control bg-amber-2" v-on:click="viewmodel.onDataSave()">Daten sichern</q-btn>
        </div>
      </div>

      <div class="row q-mt-md" v-if="viewmodel.canNeuStart()">
        <div class="col-4 q-mt-sm ">Neustart</div>
        <div class="col">
          <ConfirmActionButton @doAction="viewmodel.onNeuStart" :actionLabel="'Serverneustart'" :model="undefined">
          </ConfirmActionButton>
        </div>
      </div>

      <div class="row q-mt-md" v-if="viewmodel.canShowLog()">
        <div class="col-4  q-mt-sm">Log</div>
        <div class="col">
          <q-btn rounded class="bg-blue-2" v-on:click="viewmodel.ongetLog()">Log</q-btn>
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
import ConfirmActionButton from 'src/components/Controls/ConfirmActionButton.vue';

export default defineComponent({
  components: { Intro, Titel, ConfirmActionButton },
  name: 'Service',
  setup() {
    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    return {
      viewmodel: loginViewModel,
    };
  },
  methods: {
    canIntro() : boolean
    {
      return this.$router.currentRoute.value.fullPath.indexOf("login") > -1;
    }
  }
});
</script>
