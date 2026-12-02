<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable quotes -->
<template>
  <div class="q-pa-md">
    <Titel :title="'Gesprächsrunden '"></Titel>

    <div class="row">
      <div class="col">
        <q-btn v-bind:class="messageType == 1
          ? 'bg-white text-amber-10 float-right'
          : 'bg-white text-green-5 float-right'
          " outline rounded @click="newWhatsup()">{{ messageType == 2 ? 'Neu' : 'Antworten' }}</q-btn>
      </div>
    </div>

    <div>
      <div class="row">
        <div class="col-6 text-left q-pa-xs">
          <span class=""> {{ oldmodel?.FromName }}</span>
        </div>
        <div class="col">&ensp;</div>
      </div>

      <Message :simple="true" id="newmessage1" :showMessage="true" :newmodel="thisnewmodel" :oldmodel="oldmodel"
        :messageType="messageType" @onSent="onSent" :label="'Nachricht'"></Message>
    </div>

    <q-list>
      <q-card v-for="item in details" :key="item.Id" rounded clickable
v-bind:class="chattClass(item)"
      @click="clickChatGroupItem(item)">
        <q-card-section class="q-pa-xs">
          <div class="row">
            <div class="col rounded-borders" v-html="item.Titel"></div>
          </div>
          <div class="row">
            <div class="col-3">
              <q-btn v-if="canExpand(item)" class="q-ml-xs" size="12px" dense round icon="expand"
                @click="setExpand($event, item)" />
            </div>
            <div class="col"></div>
            <div class="col-3">
              <q-btn class="q-ml-xs" size="12px" round dense icon="edit" @click="edit(item)" />
            </div>
            <div class="col-3">
              <q-checkbox class="q-mt-xs float-right" dense :model-value="isRead(item)" @click.stop
                @update:model-value="onCheckboxChange(item, $event)"></q-checkbox>
            </div>
          </div>
        </q-card-section>
        <q-card-section class="q-pa-none" v-if="expand[item.Id] && item.Text">
          <div class="scrollable" v-html="item.Text">
          </div>
        </q-card-section>
      </q-card>
    </q-list>
  </div>
</template>

<script lang="ts">
import { IBaseResult, IInfo, IChatGroup, IWhatsup } from '../Services/Interfaces';
import { dataService } from '../Services/DataServices';

import {
  globalUserService,
  globalInfoService,
  globalWhatsUpService,
} from '../Services/GlobalService';

import { defineComponent, inject, reactive, ref } from 'vue';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { InfoType } from '../Services/enums';

import store from 'src/store/store';
import router from 'src/router';
import { useQuasar } from 'quasar';
import LoginViewModel from 'src/Services/LoginViewModel';
import Titel from 'src/components/Titel.vue';
import Message, { MessageSendType } from 'src/components/Message.vue';

export default defineComponent({
  name: 'ChattingList',
  components: { Titel, Message },
  props: {},
  mounted() {
    var user = store.getters.user;
    this.oldbaseid = this.$route.query.oldmodelbaseid ? Number(this.$route.query.oldmodelbaseid) : 0;
    this.toemail = this.$route.query.email
      ? this.$route.query.email.toString()
      : '';
    this.messageType = (this.oldbaseid > 0 ? MessageSendType.Answer : this.$route.query.messageType ? Number(this.$route.query.messageType) : MessageSendType.New);

    this.newmodel = <IWhatsup>{
      From: user.email,
      To: this.toemail,
      Text: '',
      Titel: '',

    };


    this.load(this.toemail);
  },

  computed: {

    thisnewmodel(): any {
      return this.newmodel;
    }

  },
  setup() {
    const $q = useQuasar();

    const today = new Date();

    const viewmodel = ref(new Array<IChatGroup>());
    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    if (loginViewModel == undefined)
      throw new Error('inject Error loginViewModel');

    const oldmodel = ref(<IWhatsup | undefined>{
      From: '',
      To: store.getters.user.email,
      Text: '',
      Titel: '',
    });

    return {
      destroy$: new Subject<boolean>(),
      today,
      loginViewModel,
      details: ref(new Array<IWhatsup>()),
      oldbaseid: ref(0),
      oldmodel,
      viewmodel,
      selectedTab: ref(null),
      splitter: ref(20),
      newmodel: ref(<IWhatsup>{}),
      expand: ref<Record<number, boolean>>({}),
      toemail: ref(''),
      messageType: ref(MessageSendType.New)
    };
  },

  unmounted() {
    this.destroy$.next(true);
    this.destroy$.complete();
  },
  created() {
    globalWhatsUpService.getMessage().pipe(takeUntil(this.destroy$)).subscribe((ws) => {
      try {
        if (ws == undefined) return;
        let viewmodel = this.details;
        ws.forEach((w) => {
          if (
            (this.toemail &&
              w.From &&
              w.From.toLowerCase() == this.toemail.toLowerCase()) ||
            w.To.toLowerCase() == this.toemail.toLowerCase()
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



    isRead(item: IWhatsup | undefined): boolean {
      return item?.crud == 'delete';
    },

    onCheckboxChange(item: IWhatsup, value: boolean): void {
      const isNowRead = Boolean(value);
      dataService.InitbyToken(store.getters.user.token);
      dataService
        .get<IBaseResult>(
          `Service/UpdateFieldValuebyBaseId/${item.Id}/Read/${isNowRead ? '-1' : '0'}`,
        )
        .then((result) => {
          if (result.error) throw new Error(result.error);
          item.crud = isNowRead ? 'delete' : item.crud == 'delete' ? '' : item.crud;
        })
        .catch((error) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: item.Titel + ' Lesestatus konnte nicht aktualisiert werden',
            error,
            type: InfoType.warning,
          });
        });
    },

    thisanswer() {
      return { ...this.newmodel };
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
      this.expand[item.Id] = !this.expand[item.Id];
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
        cl +
        (item.crud == 'create' ? ' bg-green-1 text-bold ' : ' text-black-10 ')
      );
    },

    canAction(item: any): boolean {
      return (
        (item.hasOwnProperty('Typ') &&
          item.Typ != undefined &&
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
      if (this.messageType == MessageSendType.New) return;
      globalInfoService.sendMessage(<IInfo>{
        msg: '',
        error: null,
        type: InfoType.loading,
      });
      dataService.InitbyToken(store.getters.user.token);
      dataService
        .get<IWhatsup[]>(
          'Service/GetChatObjects?email=' + email + '&read=1&top=100',
        )
        .then((d) => {
          this.details = d;
          if (this.messageType == MessageSendType.Answer) {
            this.oldmodel = this.oldbaseid ? this.details.filter((f) => (this.oldbaseid && f.Id == this.oldbaseid))[0] : this.details[0];
          }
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
    clickChatGroupItem(item: IWhatsup): void {
      if (store.getters.user.email == item.To) {
        this.oldmodel = this.details.filter((f) => (this.oldbaseid && f.Id == this.oldbaseid) || f.Id == item.Id)[0];
      } else {
        this.oldmodel = undefined;
      }
    },
    edit(item: IWhatsup) {
      router.push('/dyn/' + item.Id + '/update/record');
    },
    textwrapStyle(): string {
      return 'word-break: break-word;';
    },
    newWhatsup(): void {


      if (this.messageType == 2) {
        this.oldmodel = undefined;
        this.messageType = MessageSendType.New;
      } else {
        this.messageType = MessageSendType.Answer;
        this.oldmodel = this.details.filter(
          (f) => f.From && f.From == this.toemail,
        )[0];
      }

      this.load(this.toemail);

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

.scrollable {
  max-height: 20vH;
  overflow-x: auto;
  overflow-y: auto;
  overflow-wrap: anywhere;
}
</style>
