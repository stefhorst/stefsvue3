<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable quotes -->
<template>
  <div class="q-pa-xs">
    <Titel :title="'Chat - Liste'"></Titel>
    <div>
      <Message
        id="newmessage"
        :showMessage="canNew"
        :model="blankWhatsup"
        :label="'Message'"
      ></Message>
      <div class="row">
        <div class="col">
          <q-btn class="float-right" pill @click="newWhatsup()">{{
            !canNew ? 'Neu' : 'Zurück'
          }}</q-btn>
        </div>
      </div>
    </div>

    <q-list bordered separator>
      <q-slide-item v-for="item in details" :key="item.Id">
        <Message
          v-if="canMessage(item)"
          :id="'antwort' + item.Id.toString()"
          :showMessage="true"
          :model="thisanswer"
          :label="'Antwort'"
        ></Message>
        <template v-slot:left>
          <q-icon name="done" />
        </template>

        <q-item clickable v-bind:class="whatsupClass(item)">
          <q-item-section avatar>
            <q-avatar>
              <img async :src="item.Gif" draggable="false" />
            </q-avatar>
          </q-item-section>
          <q-item-section>
            <q-item-label><span v-html="item.Titel"></span></q-item-label>

            <q-item-label v-if="expand == item.Id"
              ><span v-html="item.Text"></span
            ></q-item-label>
          </q-item-section>
          <q-item-section top side>
            <div class="text-blue-8 q-gutter-xs">
              <q-btn
                class="gt-xs"
                size="12px"
                flat
                dense
                round
                icon="send"
                @click="setAnswer(item)"
              />

              <q-btn
                class="gt-xs"
                size="12px"
                flat
                dense
                round
                icon="expand"
                @click="setExpand(item)"
              />
            </div>
          </q-item-section>
        </q-item>
      </q-slide-item>
    </q-list>
  </div>
</template>

<script lang="ts">
import { IInfo, IChatGroup, IWhatsup } from '../Services/Interfaces';
import { dataService } from '../Services/DataServices';

import {
  globalUserService,
  globalInfoService,
} from '../Services/GlobalService';

import { defineComponent, inject, reactive, ref } from 'vue';
import { InfoType } from '../Services/enums';

import store from 'src/store/store';
import router from 'src/router';
import { useQuasar } from 'quasar';
import LoginViewModel from 'src/Services/LoginViewModel';
import Titel from 'src/components/Titel.vue';
import Message from 'src/components/Message.vue';

export default defineComponent({
  name: 'ChattingList',
  components: { Titel, Message },
  props: {},
  mounted() {
    var user = store.getters.user;
    this.load(this.$route.query.email);
  },

  setup() {
    const $q = useQuasar();

    const today = new Date();
    const blankWhatsup = ref(<IWhatsup>{});
    const viewmodel = ref(new Array<IChatGroup>());
    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    if (loginViewModel == undefined)
      throw new Error('inject Error loginViewModel');

    return {
      today,
      blankWhatsup,
      loginViewModel,
      canNew: ref(false),
      details: ref(new Array<IWhatsup>()),

      viewmodel,
      selectedTab: ref(null),
      splitter: ref(20),
      answer: ref(<any>{}),
      expand: ref(-1),
    };
  },

  computed: {
    thisanswer() {
      return this.answer;
    },
  },
  methods: {
    setExpand(item: IWhatsup): void {
      if (this.expand < 1) {
        this.expand = item.Id;
      } else {
        this.expand = -1;
      }
    },
    setAnswer(i) {
      if (this.answer) {
        this.answer = null;
      } else {
        var newmess = { ...i } as IWhatsup;
        newmess.Text = '';
        newmess.To = i.from;

        this.answer = newmess;
      }
    },
    getImage(item: IWhatsup): string {
      return item.Bild && item.Bild.length > 0 ? item.Bild : item.Gif;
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
          item.Typ.toLowerCase() == 'mail') &&
        this.thisanswer &&
        this.thisanswer.Id == item.Id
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
    load(email: string) {
      var user = store.getters.user;
      this.blankWhatsup.To = user.email;
      globalInfoService.sendMessage(<IInfo>{
        msg: '',
        error: null,
        type: InfoType.loading,
      });
      dataService.InitbyToken(user.token);
      dataService
        .get<IWhatsup[]>('Service/GetChatObjects?email=' + email + '&read=1')
        .then((d) => {
          this.details = d;
        })
        .catch((ex) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Es gibt einen whatsup Fehler',
            error: ex,
          });
        });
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
