<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable quotes -->
<template>
  <div class="q-pa-md">
    <Titel :title="'Gesprächsrunden'"></Titel>

    <div class="row">
      <div class="col">
        <q-btn v-bind:class="canNew ? 'bg-white text-amber-10 float-right' : 'bg-white text-green-5 float-right'"
          outline rounded @click="newWhatsup()">{{ canNew == false ?
          'Neu' : 'Zurück' }}</q-btn>
      </div>
    </div>

    <div class="q-pa-md">
    <Message id="newmessage0" :showMessage="canNew" :oldmodel="thisoldmodel()" :newmodel="gettoWhatsup()"
      @onSent="onSent"
      :label="'Neue Message'">
    </Message>
    </div>


    <div class="row">
      <div class="col-6 text-left">
        <span> {{ fromWhatsUp.FromName }}</span>
      </div>
      <div class="col-6">&ensp;</div>
    </div>

    <Message :simple="true" id="newmessage1" :showMessage="canAnswer && !canNew" :newmodel="thisanswer()"
      :oldmodel="thisfromWhatsUp()" @onSent="onSent" :label="'Message'"></Message>

    <q-list>
      <q-card v-for="item in details" :key="item.Id" rounded clickable v-bind:class="chattClass(item)"
        @click="edit(item.Id)">
        <q-card-section>
          <div class="row">
            <div class="col-10 rounded-borders" v-html="item.Titel"></div>
            <div class="col-2"><q-checkbox class="gt-xs float-right" :model-value="isRead(item)" readonly></q-checkbox>
              <q-btn v-if="canExpand(item)" class="gt-xs float-right " size="12px" flat round icon="expand"
                @click="setExpand($event, item)" />
            </div>
          </div>
          <div class=" row" v-if="expand && expand == item.Id && item.Text">
            <span class="col" v-html="item.Text"></span>
          </div>

        </q-card-section>
      </q-card>
    </q-list>
  </div>
</template>

<script lang="ts">
import { IInfo, IChatGroup, IWhatsup } from '../Services/Interfaces';
import { dataService } from '../Services/DataServices';

import {
  globalUserService,
  globalInfoService,
  globalWhatsUpService,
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
    this.toemail = this.$route.query.email ? this.$route.query.email.toString() : '';

    this.answer = <IWhatsup>{
      From: user.email,
      To: this.toemail,
      Text: '',
      Titel: '',
    };

    this.toWhatsup = <IWhatsup>{
      From: user.email,
      To: this.toemail ?? user.email,
      Text: '',
      Titel: '',
    };




    this.canAnswer = true;
    this.load(this.toemail);

  },

  computed: {


  },
  setup() {
    const $q = useQuasar();

    const today = new Date();
    const toWhatsup = reactive(<IWhatsup>{});
    const viewmodel = reactive(new Array<IChatGroup>());
    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    if (loginViewModel == undefined)
      throw new Error('inject Error loginViewModel');

    const oldmodel = ref(<IWhatsup>{
      From: '',
      To: store.getters.user.email,
      Text: '',
      Titel: '',
    });



    return {
      today,
      toWhatsup,
      loginViewModel,
      canNew: ref(false),
      canAnswer: ref(false),
      details: ref(new Array<IWhatsup>()),
      oldmodel,
      viewmodel,
      selectedTab: ref(null),
      splitter: ref(20),
      answer: ref(<IWhatsup>{}),
      expand: ref(-1),
      toemail: ref(''),
      fromWhatsUp: ref(<IWhatsup>{}),

    };
  },


  created() {
    globalWhatsUpService.getMessage().subscribe((ws) => {
      try {
        if (ws == undefined) return;
        let viewmodel = this.details;
        ws.forEach((w) => {
          if (
            this.toemail &&
            (w.From &&  w.From.toLowerCase() == this.toemail.toLowerCase())
            || (w.To.toLowerCase() == this.toemail.toLowerCase())
          ) {
            var index = viewmodel.findIndex((g) => g.Id == w.Id);
            if (index > -1) {
              if (w.crud === 'delete') {
                viewmodel.splice(index, 1);
              } else if (w.crud === 'truncate') {
                viewmodel.splice(index, 1);
              } else {
                viewmodel[index] = w;
              }
            } else {
              w.crud = 'create';
              viewmodel.unshift(w);
            }
          }
        });
      } catch (e) {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Es gibt einen Aktualisierungsfehler whatsup Fehler',
          error: e,
        });
      }
    });
  },
  methods: {

    isRead(item: IWhatsup): boolean {
      return item.crud == 'delete';
    },

    thisoldmodel() {
      return { ...this.oldmodel };
    },
    thisfromWhatsUp() {
      return { ...this.fromWhatsUp };
    },
    thisanswer() {
      return { ...this.answer };
    },
    gettoWhatsup(): IWhatsup {
      return { ...this.toWhatsup };
    },
    onSent(d: IWhatsup): void {
      d.crud = 'create';
      this.details.unshift(d);
    },
    canExpand(item: IWhatsup): boolean {
      if (item.Text && item.Text != item.Titel) {
        return true;
      }
      return false;
    },
    setExpand(e: any, item: IWhatsup): void {
      e.preventDefault();
      e.stopPropagation();
      if (this.expand < 1) {
        this.expand = item.Id;
      } else {
        this.expand = -1;
      }
    },

    getImage(item: IWhatsup): string {
      return item.Bild && item.Bild.length > 0 ? item.Bild : item.Gif;
    },

    chattClass(item: any): string {
      var cl = 'right ';
      cl =
        store.getters.user.email == item.To
          ? 'bg-blue-1 left '
          : 'bg-green-1 right';

      return (
        cl + (item.crud == 'create' ? ' bg-green-1 text-bold ' : ' text-black-10 ')
      );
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
        this.thisanswer().Id == item.Id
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

      globalInfoService.sendMessage(<IInfo>{
        msg: '',
        error: null,
        type: InfoType.loading,
      });
      dataService.InitbyToken(store.getters.user.token);
      dataService
        .get<IWhatsup[]>('Service/GetChatObjects?email=' + email + '&read=1&top=100')
        .then((d) => {
          this.details = d;
          this.fromWhatsUp = d.filter((f) => f.From && f.From == this.toemail)[0];
        })
        .catch((ex) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Es gibt einen Nachrichten list Fehler',
            error: ex,
          });
        })
        .finally(() => {
          globalInfoService.sendMessage(<IInfo>{
            type: InfoType.finished,
          });
        });
    },
    edit(baseid: number): void {
      router.push('/dyn/' + baseid + '/update/record');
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
<style>
.left {
  float: left;
  width: 60%;
}

.right {
  float: right;
  width: 60%;
}
</style>
