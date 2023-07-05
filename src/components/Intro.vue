<template>
  <div class="q-pa-md row q-gutter-sm" v-if="viewmodel && viewmodel.msg">
    <q-expansion-item class="full-width" v-model="expand">
      <q-intersection
        key="trans"
        transition="scale"
      >
      <q-card
        class="bg-amber-2 text-dark full-width"
        transition-show="fade-in"
        transition-hide="jump-up"
      >
        <q-card-section>
          <div class="text-h7">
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
        <q-card-section v-if="viewmodel.error != undefined">
          <q-banner
            rounded
            v-if="viewmodel.error.length > 0"
            v-bind:class="warnclass"
            >{{ viewmodel.error }}
          </q-banner>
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
            class="text-white bg-red-4"
          >
            {{ viewmodel.error.Message }}</q-banner
          >
          <q-banner
            rounded
            v-if="viewmodel.error.message != undefined"
            class="text-white bg-red-6"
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
        </q-card-section>
      </q-card>
      </q-intersection>
    </q-expansion-item>
  </div>
  <div v-if="loading">
    <q-spinner class=" absolute-center" color="amber-2" size="10rem" :thickness="5"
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
  created() {
    globalInfoService.getMessage().subscribe((i) => {
      if (i.type && i.type === InfoType.debug) {
        console.debug(JSON.stringify(i));
        return;
      }
      this.expand = true;
      if (i.error  && i.error.message &&  i.error.message.toLowerCase() == 'failed to fetch')
      {
        i.msg = "Netzwerkfehler, Server momentan nicht erreichbar...";
        i.error = undefined;
      }
      this.viewmodel = i;

      this.loading = i.type == InfoType.loading ? true : false;

      if (i.type && i.type === InfoType.finished) {
          this.loading = false;
          setTimeout(() => {
            this.viewmodel.msg = "";
        }, 2000);
      } else if (i.type && i.type === InfoType.warning) {
        this.warnclass = 'text-white bg-purple';
      } else if (i.type && i.error) {
        this.warnclass = 'text-white bg-red-5';
      } else if (i.type && i.type === InfoType.info) {
        this.warnclass = 'text-black bg-primary';
      } else if (i.type && i.type === InfoType.success) {
        this.warnclass = 'text-black bg-success';
      }
    });
  },
  setup() {
    const loading = ref(false);
    const viewmodel = ref({} as IInfo);
    const warnclass = ref('text-white bg-red-5');
    return {
      loading,
      viewmodel,
      warnclass,
      expand: ref(true),
    };
  },
});
</script>
