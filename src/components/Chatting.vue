<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable quotes -->
<template>
  <div class="q-pa-xs">
    <q-tabs v-bind:value="thistab" class="float-left; full-width">
      <q-tab
        label="Aktuelle"
        name="tab1"
        class="q-qa-md text-red-10"
        color="yellow"
        glossy
        icon="visibility"
        @click="loadData(1)"
      />
      <q-tab
        label="Aktive"
        name="tab2"
        class="q-qa-md text-green-10"
        color="green"
        glossy
        icon="article"
        @click="loadData(2)"
      />
      <q-tab
        label="Alle"
        name="tab0"
        class="q-qa-md text-blue-10"
        color="blue"
        glossy
        icon="visibility_off"
        @click="loadData(0)"
      />
    </q-tabs>
    <div class="row">
      <div class="col-4">
        <q-input class="full-width" v-model="srchtext" label="" placeholder="Filtern" dense clearable >
          <template v-slot:before>
            <q-icon name="search" />
          </template>
        </q-input>
      </div>
    </div>
    <q-list style="justify-content: initial">
      <q-item
        clickable
        :key="tab.base_id"
        v-for="tab in filteredviewmodel"
        v-bind:class="whatsupClass(tab)"
        @click="load(tab)"
      >
        <q-item-section avatar v-if="tab.gif">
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
import {
  IInfo,
  IChatGroup,
  IWhatsup,
  ISrchValue,
  IStrValue,
  Einstellungen,
} from '../Services/Interfaces';
import { dataService } from '../Services/DataServices';

import { globalInfoService } from '../Services/GlobalService';

import { defineComponent, inject, ref } from 'vue';
import { InfoType, SearchType } from '../Services/enums';

import store from 'src/store/store';
import router from 'src/router';
import { useQuasar } from 'quasar';
import LoginViewModel from 'src/Services/LoginViewModel';
import Titel from 'src/components/Titel.vue';
import Message, { MessageSendType } from 'src/components/Message.vue';
import { route } from 'quasar/wrappers';
import { m } from 'app/dist/pwa/assets/QSelect.28347347';

export default defineComponent({
  name: 'Chatting',
  components: { Titel, Message },
  mounted() {
    this.fetchmodus =
      this.$route.query.fetchmodus != undefined
        ? Number(this.$route.query.fetchmodus)
        : store.getters?.einstellungen?.fetchmodus ?? 1;

    this.loadData(this.fetchmodus);
  },
  props: {},

  setup(props) {
    const $q = useQuasar();

    const today = new Date();

    const viewmodel = ref(new Array<IChatGroup>());
    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    if (loginViewModel == undefined)
      throw new Error('inject Error loginViewModel');

    return {
      today,

      loginViewModel,

      details: ref(new Array<IWhatsup>()),
      fetchmodus: ref<number>(1),
      viewmodel,
      filteredviewmodel: ref<IChatGroup[]>([]),
      selectedTab: ref(null),
      splitter: ref(20),
      srchtext: ref(''),
    };
  },
  computed: {
    thistab(): string {
      return 'tab' + this.fetchmodus;
    },
  },

  methods: {
    loadData(fetchmodus: number): void {
      this.fetchmodus = fetchmodus;

      var obj = store.getters.chatgroups;
      if (obj[fetchmodus] != undefined) {
        this.viewmodel = obj[fetchmodus];
        this.filter(this.srchtext, this.viewmodel);
        return;
      }

      if (store.getters.user.token) {
        if (fetchmodus == 0) {
          this.loginViewModel
            .getEmails(store.getters.user.token, true)
            .then((d) => {
              this.viewmodel = d.map(
                (h) =>
                  <IChatGroup>{
                    gif: h.gif,
                    base_id: h.base_id,
                    text: h.email,
                    name: h.name,
                  },
              );
              this.filter(this.srchtext,this.viewmodel);
            });
          return;
        }

        globalInfoService.sendMessage(<IInfo>{
          error: null,
          type: InfoType.loading,
        });
        dataService.InitbyToken(store.getters.user.token);
        dataService
          .get<IChatGroup[]>(
            'Service/GetChatGroups?email=' +
              store.getters.user.email +
              '&read=' +
              (this.fetchmodus == 2 ? '1' : '0'),
          )
          .then((d) => {
            globalInfoService.sendMessage(<IInfo>{
              msg: '',
              error: null,
              type: InfoType.finished,
            });
            this.viewmodel = d;
            this.filter(this.srchtext, this.viewmodel);
            var obj = store.getters.chatgroups;
            obj[fetchmodus] = this.viewmodel;
            store.dispatch('chatgroups', obj);
          })
          .catch((ex) => {
            globalInfoService.sendMessage(<IInfo>{
              msg: 'Es gibt einen Nachrichten Fehler',
              error: ex,
              type: InfoType.error,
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
      if (item.crud == 'create') return 'bg-blue-2';
      if (item.crud == 'delete') return 'bg-amber';
      return '';
    },

    canAction(item: any): boolean {
      if (item == undefined) return false;
      return (
        (item && item.hasOwnProperty('Typ') &&
          item.Typ &&
          item.Typ.toLowerCase() == 'whatsup') ||
        item.Typ.toLowerCase() == 'mail'
      );
    },

    /**Kann eine Message geschrieben ider beantworet werden */
    canMessage(item: IWhatsup): boolean {
      if (item == undefined) return false;
      return ( item &&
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
    load(item: IChatGroup) {
      router.push({ path: '/chatting/list/', query: { email: item.text, messageType: MessageSendType.Answer} });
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
    filter(value: string, viewmodel: IChatGroup[])
    {
      if (value && value.length > 0) {
        this.filteredviewmodel = viewmodel.filter(
          (f) => f.name.toLowerCase().indexOf(value.toLowerCase()) > -1,
        );
      } else {
        this.filteredviewmodel = viewmodel;
      }
    }
  },
  unmounted() {
    var ein = store.getters.einstellungen ?? <Einstellungen>{};
    ein.fetchmodus = this.fetchmodus;
    store.dispatch('einstellungen', ein);
    store.dispatch('srchtext', null);
  },
  watch: {
    srchtext(value) {
      this.filter(value, this.viewmodel);
    },
  },
});
</script>
