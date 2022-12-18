<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable quotes -->
<template>
  <div class="q-pa-xs">
    <Titel :title="'Chat'"></Titel>
    <div class="row">
      <div class="col">
        <q-btn class="float-right" pill @click="newWhatsup()">{{
          !canNew ? 'Neu' : 'Zurück'
        }}</q-btn>
      </div>
    </div>
    <q-list bordered separator>
      <q-slide-item v-for="item in viewmodel" :key="item.id">
        <template v-slot:left>
          <q-icon name="done" />
        </template>
        <q-item
          clickable
          v-bind:class="whatsupClass(item)"
          @click="edit(item.id)"
        >
          <q-item-section avatar>
            <q-avatar>
              <img async :src="item.gif" draggable="false" />
            </q-avatar>
          </q-item-section>
          <q-item-section>
            <q-item-label><span v-html="item.strvalue"></span></q-item-label>
          </q-item-section>
        </q-item>
      </q-slide-item>
    </q-list>

    <div>
      <Message
        id="newmessage"
        :showMessage="canNew"
        :model="blankWhatsup"
        :label="'Message'"
      ></Message>
    </div>
  </div>
</template>

<script lang="ts">
import { IWhatsup, IInfo, IStrValue } from '../Services/Interfaces';
import { dataService } from '../Services/DataServices';

import {
  globalUserService,
  globalInfoService,
} from '../Services/GlobalService';

import { defineComponent, inject, ref } from 'vue';
import { InfoType } from '../Services/enums';

import store from 'src/store/store';
import router from 'src/router';
import { useQuasar } from 'quasar';
import LoginViewModel from 'src/Services/LoginViewModel';
import Titel from 'src/components/Titel.vue';
import Message from 'src/components/Message.vue';

export default defineComponent({
  name: 'Chatting',
  components: { Titel, Message },
  mounted() {
    var user = store.getters.user;
    //  console.debug("user" + JSON.stringify(user));
    this.blankWhatsup.To = user.email;
    globalInfoService.sendMessage(<IInfo>{
      msg: '',
      error: null,
      type: InfoType.loading,
    });
    if (user.token) {
      dataService.InitbyToken(user.token);
      dataService
        .get<IStrValue[]>(
          'Service/GetChatGroups?email=' + store.getters.user.email + '&read=0'
        )
        .then((d) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: '',
            error: null,
            type: InfoType.finished,
          });
          this.viewmodel = d;
        })
        .catch((ex) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Es gibt einen whatsup Fehler',
            error: ex,
          });
        });
    }
  },

  setup() {
    const $q = useQuasar();

    const today = new Date();
    const blankWhatsup = ref(<IWhatsup>{});
    const viewmodel = ref(new Array<IStrValue>());
    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    if (loginViewModel == undefined)
      throw new Error('inject Error loginViewModel');

    return {
      today,
      blankWhatsup,
      loginViewModel,
      canNew: ref(false),

      viewmodel,
    };
  },

  methods: {
    getImage(item: IWhatsup): string {
      return item.Bild && item.Bild.length > 0
        ? item.Bild
        : item.Gif || item.gif;
    },

    whatsupClass(item: any): string {
      if (!item) return '';
      if (item.crud == 'update') return 'bg-grey-1';
      if (item.crud == 'create') return 'bg-info';
      if (item.crud == 'delete') return 'bg-amber';
      return '';
    },

    canAction(item: any): boolean {
      return (
        (item.hasOwnProperty('Typ') &&
          item.Typ &&
          item.Typ.toLowerCase() == 'whatsup') ||
        item.Typ.toLowerCase() == 'mail'
      );
    },

    /**Kann eine Message geschrieben ider beantworet werden */
    canMessage(item: IWhatsup): boolean {
      return (
        item.crud != 'create' &&
        item.Typ != undefined &&
        (item.Typ.toLowerCase() == 'whatsup' ||
          item.Typ.toLowerCase() == 'mail')
      );
    },

    goto(item: any): void {
      var url = item.Url;
      if (url) {
        window.open(url, '_v', 'noreferrer');
      }
    },

    canAntwort(item: IWhatsup): boolean {
      if (item == undefined) return false;

      if (item.Typ && item.Typ.toLowerCase() == 'kurse') return false;
      if (item.Typ && item.Typ.toLowerCase() == 'termine') return false;
      return item.crud != 'delete';
    },

    edit(baseid: number): void {
      router.push('/dyn/' + baseid + '/update/record');

      //var url = dataService.v_baseurl + 'dyn/' + baseid + '/update/record';

      //window.open(url, '_v', 'noreferrer');

      // router.push('/dyn/' + baseid + '/update/record');
    },

    textwrapStyle(): string {
      return 'word-break: break-word;';
    },
    newWhatsup(): void {
      this.canNew = !this.canNew;
    },
  },
});
</script>
