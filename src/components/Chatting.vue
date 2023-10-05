<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable quotes -->
<template>
  <div class="q-pa-md">
  <div class="q-qa-md">
          <q-btn
            class="bg-white text-green-7 float-right"
            outline
            rounded
            @click="newWhatsup()"
            >{{ !canNew ? 'Neu' : 'Zurück' }}</q-btn
          >
        </div>

        <div class="q-qa-md">
      <Message
      id="newmessage"
      :showMessage="canNew"
      :newmodel="blankWhatsup"
      :simple="simpleEmail"
      @onSent="onSent"
      :oldmodel="oldmodel"
      :label="'Message'"
    ></Message>
        </div>

    <div class="row">
        <div class="col-4">
          <q-btn-group  class="float-left">
      <q-btn :outline="fetchmodus == 0"  class="q-qa-md" color="smokewhite" glossy text-color="black"  dense   icon="visibility_off" @click="loadData(0)" />
      <q-btn :outline="fetchmodus == 1"  class="q-qa-md"  color="yellow" glossy text-color="black"  dense   icon="visibility" @click="loadData(1)" />
      <q-btn  :outline="fetchmodus == 2" class="q-qa-md" color="green" glossy text-color="black"  dense  icon="article" @click="loadData(2)" />
     </q-btn-group>
     </div>
     <div class="col-8">
          <span class="float-center q-qa-lg"  style="font-weight: bold;" >Nachrichten</span>
        </div>
    </div>
    <q-list style="justify-content: initial">
      <q-item
        clickable
        :key="tab.base_id"
        v-for="tab in viewmodel"
        v-bind:class="whatsupClass(tab)"
        @click="load(tab)"
      >
        <q-item-section avatar>
          <q-avatar>
            <img async :src="tab.gif" draggable="false" />
          </q-avatar>
        </q-item-section>
        <q-item-section>
          <q-item-label>{{ tab.name }}</q-item-label>
          <q-item-label caption><span v-html="tab.text"></span></q-item-label>
        </q-item-section>
      </q-item>
    </q-list>
  </div>
</template>

<script lang="ts">
import { IInfo, IChatGroup, IWhatsup } from '../Services/Interfaces';
import { dataService } from '../Services/DataServices';

import { globalInfoService } from '../Services/GlobalService';

import { defineComponent, inject, ref } from 'vue';
import { InfoType } from '../Services/enums';

import store from 'src/store/store';
import router from 'src/router';
import { useQuasar } from 'quasar';
import LoginViewModel from 'src/Services/LoginViewModel';
import Titel from 'src/components/Titel.vue';
import Message from 'src/components/Message.vue';
import { route } from 'quasar/wrappers';

export default defineComponent({
  name: 'Chatting',
  components: { Titel, Message },
  mounted() {
    this.fetchmodus = this.$route.query.fetchmodus ? Number(this.$route.query.fetchmodus) : 1 ;
    this.canNew = this.fetchmodus == 0;
    this.oldmodelbaseid = this.$route.query.oldmodelbaseid ? Number(this.$route.query.oldmodelbaseid) : 0 ;
    var user = store.getters.user;
    this.blankWhatsup.To = this.$route.query.email ? this.$route.query.email :  user.email;
    this.simpleEmail =  this.blankWhatsup.To != undefined;
    this.loadData(this.fetchmodus);
  },

  setup() {
    const $q = useQuasar();

    const today = new Date();
    const blankWhatsup = ref(<IWhatsup>{
      Id: -1,
      Typ: 'Whatsup',
      To: '',
      From: store.getters.user.email,

    });
    const viewmodel = ref(new Array<IChatGroup>());
    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    if (loginViewModel == undefined)
      throw new Error('inject Error loginViewModel');

    const oldmodel = ref(<IWhatsup>{
      Id: -1,
      Typ: 'Whatsup',
      To: store.getters.user.email, // anm ich ging das
      From: '',
    });

    return {
      today,
      blankWhatsup,
      simpleEmail: ref(false),
      loginViewModel,

      canNew: ref(false),
      details: ref(new Array<IWhatsup>()),
      fetchmodus: ref(0),
      viewmodel,
      selectedTab: ref(null),
      splitter: ref(20),
      answer: ref<any>(<IWhatsup>{}),
      oldmodelbaseid:  ref(0),
      oldmodel: ref<any>(<IWhatsup>{}),
    };
  },

  methods: {
    thisanswer() {
      return this.answer;
    },
    onSent(e: IWhatsup): void {
      if (e.From == store.getters.user.email) {
        router.push('/');
      } else {
        this.loadData(this.fetchmodus);
      }
    },
    loadData(fetchmodus : number): void {
      this.fetchmodus = fetchmodus;
      this.oldmodel = store.getters.whatsups ?  store.getters.whatsups.find(g=> this.oldmodelbaseid &&  g.Id == this.oldmodelbaseid) : <IWhatsup>{
        Id: this.oldmodelbaseid , From: this.blankWhatsup.To
      };
      if (fetchmodus == 0)
      {
        this.viewmodel = [];
        return;
      }

      if (store.getters.user.token) {
        globalInfoService.sendMessage(<IInfo>{
              msg: (fetchmodus == 1 ? '' : 'Nachrichten laden ') ,
              error: null,
              type: InfoType.loading,
            });
        dataService.InitbyToken(store.getters.user.token);
        dataService
          .get<IChatGroup[]>(
            'Service/GetChatGroups?email=' +
              store.getters.user.email +
              '&read=' +
              (this.fetchmodus == 2 ? '1' : '0')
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
              msg: 'Es gibt einen Nachrichten Fehler',
              error: ex,
            });
          });
      }
    },


    getImage(item: IWhatsup): string {
      return item.Bild && item.Bild.length > 0 ? item.Bild : item.Gif;
    },

    whatsupClass(item: any): string {
      if (!item) return '';
      if (item.crud == 'update') return 'bg-grey-2';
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
        this.thisanswer() != undefined &&
        this.thisanswer()?.Id == item.Id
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
    load(item: IChatGroup) {
      router.push({ path: '/chatting/list/', query: { email: item.text } });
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
