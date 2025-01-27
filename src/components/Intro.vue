<template>
  <div class="q-pa-md row q-gutter-sm" v-if="viewmodel && viewmodel.msg">
    <q-expansion-item class="full-width" v-model="expand">
      <q-intersection
        key="trans"
        transition="fade-in"
      >
      <q-card
        class="full-width"
        transition-show="fade-in"
        transition-hide="jump-up"
      >
        <q-card-section v-bind:class="textclass"  >
          <div >
            {{ viewmodel.msg }}
            <q-btn
              class="float-right"
              v-if="viewmodel.link"
              to="viewmodel.link"
              label="Link"
              outline
              color="purple-4"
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
    <q-spinner class=" absolute-center" color="amber-2" size="10rem" :thickness="4"
      >loading</q-spinner
    >
  </div>
</template>

<script lang="ts">
import { InfoType } from 'src/Services/enums';
import { globalInfoService } from 'src/Services/GlobalService';
import { defineComponent, ref } from 'vue';

import type { IInfo } from '../Services/Interfaces';
import store from 'src/store/store';
export default defineComponent({
  name: 'Intro',
  created() {

    globalInfoService.getMessage().subscribe((i) => {
      if (( ( i.type === InfoType.debug || i.type === InfoType.error || i.type === InfoType.LoginError  ) )) {
        var err = store.getters.errors ?? [];
        err.push(<IInfo>{ msg:  i.msg + " --- > " + JSON.stringify(i) });
        console.debug(JSON.stringify(i));
        store.dispatch('errors', err);
      }
      if (i.type === InfoType.debug)  return;
      this.expand = true;
      if (i.error && i.error.error instanceof Array && i.error.message && i.error.message instanceof Array )
      {
          i.msg = i.msg ?? i.error.message[0];
          if (i.type != InfoType.LoginError)
          {
            i.error = i.error.error[0];
          } else
          {
            i.error = null;
          }
      }
       else if (i.error  && i.error.message &&  i.error.message.toLowerCase().indexOf( 'failed to fetch') > -1)
      {
        i.msg = "Netzwerkfehler, Server momentan nicht erreichbar...";
        i.error = undefined;
      } else if (i.error  && i.error.message && i.error.error )
      {
        i.msg = i.msg ?? i.error.message;
        i.error = i.error.Exception ? i.error.Exception.Message : i.error.message;
      }  else if (i.error  &&  i.error && i.error.length > 0 )
      {
        i.error = (i.error && i.error == 'Fehler Serveraufruf') ? '' : i.error;
      }
      else if (i.error  && i.error.Message && i.error.Exception )
      {
        i.msg = i.msg ?? i.error.Message;
        i.error = i.error.Exception ? i.error.Exception?.Message : i.error?.Message;
      }
      this.viewmodel = {...i};

      this.loading =  i.type === InfoType.Login || i.type == InfoType.loading ? true : false;
      this.textclass = 'text-black-10 bg-success text-5';
      if (i.type && i.type === InfoType.finished) {
          this.loading = false;
          setTimeout(() => {
            this.viewmodel.msg = "";
        }, 5000);
      } else if (i.type && i.type === InfoType.warning) {
        this.warnclass = 'text-white bg-purple';
      } else if (i.type && i.error) {
        this.warnclass = 'text-white bg-red-4';
      } else if (i.type && i.type === InfoType.info) {
        this.warnclass = 'text-black bg-primary';
      } else if (i.type && i.type === InfoType.success) {
        this.warnclass = 'text-black bg-success';
      } else if (i.type && i.type === InfoType.Login) {
        this.textclass = 'text-green bg-success';

      }
    });
  },
  setup() {
    const loading = ref(false);
    const viewmodel = ref({} as IInfo);
    const warnclass = ref('text-white bg-red-5');
    const textclass = ref('text-black bg-blue-1');
    return {
      loading,
      viewmodel,
      warnclass,textclass,
      expand: ref(true)
    };
  },
});
</script>
