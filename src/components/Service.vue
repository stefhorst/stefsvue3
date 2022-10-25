<template>
  <div>

      <b-card title="Service">

        <b-row >
          <b-col sm="3">Einstellungen</b-col>
          <b-col sm="9">
            <button :disabled="!viewmodel.canEinstellungen()" class="form-control" v-on:click="viewmodel.onEinstellungen()">Bearbeiten</button>
          </b-col>
        </b-row>

        <b-row v-if="viewmodel.canDataSave()">
          <b-col sm="3">Daten sichern</b-col>
          <b-col sm="9">
            <button class="form-control" v-on:click="viewmodel.onDataSave()">Daten sichern</button>
          </b-col>
        </b-row>

        <b-row v-if="viewmodel.canNeuStart()">
          <b-col sm="3">Neustart</b-col>
          <b-col sm="9">
            <button class="form-control" v-on:click="viewmodel.onNeuStart()">Server neu starten</button>
          </b-col>
        </b-row>

        <b-row v-if="viewmodel.canShowLog()">
          <b-col sm="3">Log</b-col>
          <b-col sm="9">
            <button class="form-control" v-on:click="viewmodel.ongetLog()">Log</button>
          </b-col>
        </b-row>

      </b-card>

  </div>
</template>

<script lang="ts" >
import Vue from 'vue';
// @ts-ignore
import { loginViewModel } from '../Services/LoginViewModel.ts';

export default {

  data() {
    return {
      viewmodel: loginViewModel,
    };
  },
  name: 'service',
  components: {},
};
</script>
