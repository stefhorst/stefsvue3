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
          <q-btn
            class="bg-white text-green-7 float-right"
            outline
            rounded
            @click="newWhatsup()"
            >{{ !canNew ? 'Neu' : 'Zurück' }}</q-btn
          >
        </div>
      </div>
    </div>
    <div class="row">
      <div class="col-6 text-left">
        <span> {{ fromWhatsUp.FromName }}</span>
      </div>
      <div class="col-6">&ensp;</div>
    </div>

    <Message
      :simple="true"
      id="newmessage"
      :showMessage="canAnswer"
      v-bind:model="thisanswer"
      @onSent="onSent"
      :toemail="toemail"
      :label="'Message'"
    ></Message>

    <q-list>
      <q-card
        v-for="item in details"
        :key="item.Id"
        rounded
        clickable
        v-bind:class="chattClass(item)"
        @click="edit(item.Id)"
      >
        <q-card-section>
          <div class="row">
            <div class="col-10 rounded-borders" v-html="item.Titel"></div>
            <q-btn
              v-if="canExpand(item)"
              class="gt-xs float-right col"
              size="12px"
              flat
              round
              icon="expand"
              @click="setExpand(item)"
            />
          </div>

          <div class="row" v-if="expand && expand == item.Id && item.Text">
            <div class="col-10" v-html="item.Text"></div>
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

    if (this.$route.query.reply) {
      this.canNew = true;
      this.blankWhatsup = <IWhatsup>{
        From: this.$route.query.reply,
        To: this.$route.query.reply,
        Text: '',
        Titel: '',
      };
      this.toemail = this.$route.query.reply.toString();
    } else if (this.$route.query.email) {
      this.answer = <IWhatsup>{
        From: user.email,
        To: this.$route.query.email,
        Text: '',
        Titel: '',
      };
      this.canAnswer = true;
      this.toemail = this.$route.query.email.toString();
      this.load(this.$route.query.email.toString());
    }
  },

  setup() {
    const $q = useQuasar();

    const today = new Date();
    const blankWhatsup = reactive(<IWhatsup>{});
    const viewmodel = ref(new Array<IChatGroup>());
    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    if (loginViewModel == undefined)
      throw new Error('inject Error loginViewModel');

    return {
      today,
      blankWhatsup,
      loginViewModel,
      canNew: ref(false),
      canAnswer: ref(false),
      details: ref(new Array<IWhatsup>()),

      viewmodel,
      selectedTab: ref(null),
      splitter: ref(20),
      answer: reactive(<IWhatsup>{}),
      expand: ref(-1),
      toemail: ref(''),
      fromWhatsUp: ref(<IWhatsup>{}),
    };
  },

  computed: {
    thisanswer() {
      return this.answer;
    },
  },
  created() {
    globalWhatsUpService.getMessage().subscribe((ws) => {
      try {
        if (ws == undefined) return;
        let viewmodel = this.details;
        ws.forEach((w) => {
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
    setExpand(item: IWhatsup): void {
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
          ? 'bg-blue-2 left '
          : 'bg-green-2 right';

      return (
        cl + (item.crud == 'create' ? ' text-blue-10 ' : ' text-black-10 ')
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
          this.fromWhatsUp = d.filter((f) => f.From == this.toemail)[0];
        })
        .catch((ex) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Es gibt einen chatting list Fehler',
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
