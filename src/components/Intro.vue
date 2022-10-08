<template>
  <div
    class="q-pa-md row items-start q-gutter-sm"
    v-if="viewmodel && viewmodel.msg"
  >
    <q-card
      class="bg-smoke text-dark full-width"
      transition-show="fade"
      transition-hide="jump-up"
    >
      <q-card-section>
        <div class="text-h5">
          {{ viewmodel.msg }}
          <q-btn
            class="float-right"
            v-if="viewmodel.link"
            to="viewmodel.link"
            label="Link"
            outline
            color="purple"
          >
          </q-btn>
        </div>
      </q-card-section>
      <q-card-section>
        <div v-if="viewmodel.error != undefined">
          <q-banner
            rounded
            v-if="viewmodel.error.length > 0"
            v-bind:class="warnclass"
            >{{ viewmodel.error }}</q-banner
          >
          <q-banner
            rounded
            v-if="viewmodel.error.statusText != undefined"
            v-bind:class="warnclass"
          >
            {{ viewmodel.error.statusText }}
          </q-banner>
          <q-banner
            rounded
            v-if="viewmodel.error.Message != undefined"
            class="text-white bg-red"
          >
            {{ viewmodel.error.Message }}</q-banner
          >
          <q-banner
            rounded
            v-if="viewmodel.error.message != undefined"
            class="text-white bg-red"
          >
            {{ viewmodel.error.message }}</q-banner
          >
          <q-banner
            rounded
            v-if="viewmodel.error.url != undefined"
            class="text-black bg-whitesmoke"
          >
            {{ viewmodel.error.url }}</q-banner
          >
        </div>
      </q-card-section>
    </q-card>
  </div>
  <div v-if="loading">
    <q-spinner class="absolute-center" color="white" size="2em" :thickness="4"
      >loading</q-spinner
    >
  </div>
</template>

<script lang="ts">
import { InfoType } from 'src/Services/enums';
import { globalInfoService } from 'src/Services/GlobalService';
import { defineComponent, ref } from 'vue';

import type { IInfo } from '../Services/Interfaces';
export default defineComponent({
  name: 'Intro',
  setup() {
    const loading = ref(false);
    const viewmodel = ref({} as IInfo);
    const warnclass = ref('text-white bg-red');
    return {
      loading,
      viewmodel,
      warnclass,
    };
  },
  created() {
    globalInfoService.getMessage().subscribe((i) => {
      if (i.type === InfoType.debug) {
        console.debug(JSON.stringify(i));
        return;
      }
      this.viewmodel = i;
      this.loading = i.type == InfoType.loading ? true : false;
      if (i.type === InfoType.warning) {
        this.warnclass = 'text-white bg-purple';
      } else if (i.type === InfoType.error) {
        this.warnclass = 'text-white bg-red';
      } else if (i.type == InfoType.info) {
        this.warnclass = 'text-black bg-primary';
      } else if (i.type == InfoType.success) {
        this.warnclass = 'text-black bg-success';
      }
    });
  },
});
</script>
