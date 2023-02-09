<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable quotes -->
<template>
  <div class="q-pa-xs">
    <q-list bordered separator>
      <q-slide-item
        @action="transitionEnd($event, item)"
        v-for="item in topnews"
        :key="item.Id"
        v-model="actionTopnews"
      >
        <template v-slot:right>
          <q-icon name="arrow_right_olt" />
        </template>
        <q-item clickable @click="goto(item)">
          <q-item-section avatar>
            <q-avatar>
              <img async :src="getImage(item)" draggable="false" />
            </q-avatar>
          </q-item-section>
          <q-item-section>
            <q-item-label><span v-html="item.Titel"></span></q-item-label>
          </q-item-section>
        </q-item>
      </q-slide-item>
      <q-slide-item
        v-for="item in termine"
        :key="item.Id"
        @action="transitionEnd($event, item)"
      >
        <template v-slot:left>
          <q-icon name="done" />
        </template>

        <q-item
          @click="edit(item.base_id)"
          clickable
          v-bind:class="termineClass(item)"
        >
          <q-item-section avatar>
            <q-avatar>
              <img :src="item.gif" async draggable="false" />
            </q-avatar>
          </q-item-section>
          <q-item-section>
            <q-item-label><span v-html="item.titel"></span></q-item-label>

            <q-item-label caption>
              {{ item.ort }}&ensp;{{ item.strdate }}&ensp;{{
                item.zeit
              }}</q-item-label
            >
          </q-item-section>
        </q-item>
      </q-slide-item>

      <q-slide-item
        v-for="item in viewmodel"
        :key="item.Id"
        @action="transitionEnd($event, item)"
      >
        <template v-slot:left>
          <q-icon name="done" />
        </template>
        <template v-slot:right>
          <q-icon
            :name="item.Typ.toLowerCase() == 'whatsup' ? 'reply' : 'upgrade'"
          />
        </template>

        <q-item
          clickable
          v-bind:class="whatsupClass(item)"
          @click="edit(item.Id)"
        >
          <q-item-section avatar>
            <q-avatar>
              <img async :src="getImage(item)" draggable="false" />
            </q-avatar>
          </q-item-section>
          <q-item-section>
            <q-item-label
              ><span class="" v-html="item.Titel"></span>
            </q-item-label>
            <q-item-label
              v-if="
                item.Text &&
                item.Typ.toLowerCase() != 'mail' &&
                item.Text.indexOf(item.Titel) == -1
              "
              ><span v-html="item.Text"></span
            ></q-item-label>
            <q-item-label caption>{{ item.FromName }}</q-item-label>
          </q-item-section>
        </q-item>
      </q-slide-item>
    </q-list>

    <q-expansion-item :label="typ.Typ" v-for="typ in kurstypen" :key="typ.Typ">
      <q-list bordered separator>
        <q-slide-item
          @action="transitionEnd($event, item)"
          v-for="item in getGuvs(typ)"
          :key="item.base_id"
          v-model="guv"        >
          <q-item clickable @click="goto(item)">
            <q-item-section>
              <q-item-label>
                <div v-html="item.HtmlText" ></div>
                <div >{{item.Wert}}</div>
                <div v-if="item.KursPrediction" >->{{item.KursPrediction}}</div>
                </q-item-label           >
            </q-item-section>
          </q-item>
        </q-slide-item>
      </q-list>
    </q-expansion-item>
  </div>
</template>

<script lang="ts">
import {
  IUser,
  IWhatsup,
  IInfo,
  IKurs,
  IBaseResult,
  Iappointment,
} from '../Services/Interfaces';
import { dataService } from '../Services/DataServices';

import {
  globalWhatsUpService,
  globalUserService,
  globalInfoService,
  globalTopNewsReceiveService,
  globalKurseUpService,
  globalAppointmentService,
  globalKursePredictionService,
} from '../Services/GlobalService';

import { defineComponent, inject, reactive, ref } from 'vue';
import { InfoType, KursType, KursTypObject } from '../Services/enums';

import store from 'src/store/store';
import router from 'src/router';
import { useQuasar } from 'quasar';
import LoginViewModel from 'src/Services/LoginViewModel';
import { HubConnection } from '@microsoft/signalr';

export default defineComponent({
  created() {
    globalTopNewsReceiveService.getMessage().subscribe((w) => {
      try {
        let topnews = store.getters.topnews;
        if (!topnews) {
          topnews = new Array<IWhatsup>();
        }
        var index = topnews.findIndex((g: { Id: number }) => g.Id == w.Id);
        if (index > -1) {
          w.crud = 'update';
          topnews[index] = w;
        } else {
          topnews.unshift(w);
        }
        store.dispatch('topnews', topnews);
      } catch (e) {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Es gibt einen Aktualisierungsfehler TopNews ',
          error: e,
        });
      }
    });

    globalUserService.getMessage().subscribe((user) => {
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
          .get<IWhatsup[]>('Service/GetWhatsupsObjects')
          .then((d) => {
            globalInfoService.sendMessage(<IInfo>{
              msg: '',
              error: null,
              type: InfoType.finished,
            });
            this.viewmodel = d;
            store.dispatch('whatsups', d);
          })
          .catch((ex) => {
            globalInfoService.sendMessage(<IInfo>{
              msg: 'Es gibt einen whatsup Fehler',
              error: ex,
            });
          });
      }
    });

    globalKursePredictionService.getMessage().subscribe((kursprediction) => {
      try {
        store.dispatch('kursprediction', kursprediction);
        // this.setKursprediction(kursprediction);
      } catch (e) {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Es gibt einen Aktualisierungsfehler ->  KI',
          error: e,
        });
      }
    });

    globalKurseUpService.getMessage().subscribe((kurse) => {
      try {
        if (kurse.length == 0) return;
        var kurstypen = new Array<KursTypObject>();
        kurse.forEach((r) => {
          if (kurstypen.filter((t) => t.KursType == r.KursType).length == 0) {
            kurstypen.push(<KursTypObject>{
              KursType: r.KursType,
              Typ: KursType[r.KursType],
              Name: KursType[r.KursType],
              Id: Number(r.KursType),
            });
          }
        });
        store.dispatch('kurstypen', kurstypen);
        this.kurstypen = kurstypen;
        var k = store.getters.kurse as IKurs[];

        kurse.forEach((r) => {
          var index = k.findIndex((g: IKurs) => g.base_id && r.base_id && g.base_id === r.base_id);
          if (index > -1) {
            k[index] = r;
          } else {
            k.unshift(r);
          }
        });
        store.dispatch('kurse', kurse);
        console.debug(kurse.length + " Kurse fetched");
      } catch (e) {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Es gibt einen Aktualisierungsfehler ->  Kurse',
          error: e,
        });
      }
    });

    globalAppointmentService.getMessage().subscribe((terms: Iappointment[]) => {
      try {
        var oldtermine = terms as Iappointment[];
        oldtermine.forEach((element) => {
          if (element.expires && new Date(element.expires) < new Date()) {
            var index = oldtermine.findIndex(
              (t) => t.base_id === element.base_id
            );
            if (index > -1) {
              element.crud = 'delete';
              oldtermine[index] = element;
            }
          }
        });

        terms.forEach((w) => {
          var index = terms.findIndex(
            (g: { base_id: any }) => g.base_id === w.base_id
          );
          if (index > -1) {
            if (w.crud == 'delete') {
              terms.splice(index, 1);
            } else {
              terms[index] = w;
            }
          } else {
            terms.unshift(w);
          }
        });
        store.dispatch('termine', terms);
      } catch (e) {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Termin updaten ging nicht',
          error: e,
        });
      }
    });

    globalWhatsUpService.getMessage().subscribe((ws) => {
      try {
        if (ws == undefined) return;
        let viewmodel = store.getters.whatsups;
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
            this.canNew = false;
          }
        });

        store.dispatch('whatsups', viewmodel);
      } catch (e) {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Es gibt einen Aktualisierungsfehler whatsup Fehler',
          error: e,
        });
      }
    });
  },

  setup() {
    const $q = useQuasar();

    const today = new Date();
    const blankWhatsup = ref(<IWhatsup>{});
    const connection = ref(<HubConnection>{});
    const actionTopnews = ref({});

    const iconWidth = 25;
    const imageWidth = 50;
    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    if (loginViewModel == undefined)
      throw new Error('inject Error loginViewModel');

    const user = reactive(store.getters.user);

    function reload(user: IUser) {
      if (user == undefined || user.token == undefined) return;
      dataService.InitbyToken(user.token);
      globalInfoService.sendMessage(<IInfo>{
        msg: '',
        error: null,
        type: InfoType.loading,
      });

      dataService
        .get<IWhatsup[]>('Service/GetWhatsupsObjects')
        .then((d) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: '',
            error: null,
            type: InfoType.finished,
          });

          store.dispatch('whatsups', d);
        })
        .catch((e) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Get whatsup error',
            error: e,
          });
        });

      dataService
        .get<Iappointment[]>('Service/GetTermine')
        .then((d) => {
          store.dispatch('termine', d);
          globalInfoService.sendMessage(<IInfo>{
            msg: '',
            error: null,
            type: InfoType.finished,
          });
        })
        .catch((e) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Get Termine error',
            error: e,
          });
        });
    }

    loginViewModel
      .GetUser()
      .then((user) => {
        if (loginViewModel.hasSignalConnection == true) {
          console.log('refresh');
          loginViewModel
            .refreshonServer(user)
            .then((g) => {
              if (g.error && g.error.length > 0) {
                var v = reload(user);
              }
            })
            .catch((e) => {
              // try again
              loginViewModel.initSignal(user.token).then((c) => {
                connection.value = c;
                loginViewModel.hasSignalConnection = true;
              });
            });
        } else {
          loginViewModel.initSignal(user.token).then((c) => {
            connection.value = c;
            loginViewModel.hasSignalConnection = true;
          });
          console.debug(loginViewModel.connection.state);
          reload(user);
        }
      })
      .catch((e) => {
        router.push('/login').then((l) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Login ist jetzt nötig',
            error: new Error('Fehler beim Starten'),
            type: InfoType.warning,
          });
        });
      });
    return {
      today,
      iconWidth,
      imageWidth,
      blankWhatsup,
      actionTopnews,
      user,
      loginViewModel,
      connection,
      guv: ref(null),
      kursprediction: store.getters.kursprediction,
      canNew: ref(false),
      kurstypen: ref(store.getters.kurstypen),
        kursetoggled: ref(new Array<KursTypObject>()),
        toggledwhatsup: ref(new Array<IWhatsup>())
    };
  },

  computed: {
    topnews: {
      get() {
        return store.getters.topnews;
      },

      set(arr: Array<IWhatsup>) {
        store.commit('topnews', arr);
      },
    },
    termine: {
      get() {
        return store.getters.termine;
      },

      set(arr: Array<Iappointment>) {
        store.commit('termine', arr);
      },
    },
    viewmodel: {
      get() {
        return store.getters.whatsups;
      },

      set(arr: Array<IWhatsup>) {
        store.commit('whatsups', arr);
      },
    },
  },

  methods: {
    setRead(item: IWhatsup) {
      dataService.InitbyToken(this.user.token);
      dataService
        .get<IBaseResult>('Service/UpdateFieldValue/' + item.Id + '/Read/-1')
        .then((d) => {
          if (d.error) {
            globalInfoService.sendMessage(<IInfo>{
              msg: item.Titel + ' konnte nicht deaktiviert werden',
              error: d.error,
              type: InfoType.warning,
            });
          }
          var index = this.viewmodel.findIndex(
            (t: { Id: any }) => t.Id == item.Id
          );
          if (index > -1) {
            this.viewmodel.splice(index, 1);
          }
        });
    },
    getImage(item: IWhatsup): string {
      return item.Bild && item.Bild.length > 0 ? item.Bild : item.Gif;
    },
    onLeft({ details }) {
      var t = details;
      var ts = t();
    },

    onRight({ details }) {
      this.transitionEnd(details, 1);
    },

    formatDateToTime(date: Date): string {
      try {
        date = new Date(date);
        var d =
          date.getHours().toString().padStart(2, '0') +
          ':' +
          date.getMinutes().toString().padStart(2, '0');
        return d;
      } catch (e) {
        return '';
      }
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

    transitionOK(item: any, side: number, val: any): void {
      if (item.hasOwnProperty('zeit') && item.hasOwnProperty('date')) {
        if (side != 0 /* weg */) {
          var nextday = new Date(item.date);
          nextday.setDate(nextday.getDate() + Number(val));
          globalInfoService.sendMessage(<IInfo>{
            msg:
              item.titel +
              ' wurde auf den ' +
              nextday.toLocaleDateString() +
              ' gelegt....',
            type: InfoType.warning,
          });
          dataService.InitbyToken(this.user.token);
          dataService
            .get<IBaseResult>(
              'Service/UpdateFieldValuebyBaseId/' +
                item.base_id +
                '/Datum/' +
                nextday.toLocaleDateString('de-DE')
            )
            .then((d) => {
              if (d.error) {
                globalInfoService.sendMessage(<IInfo>{
                  msg: item.Titel + ' konnte nicht aktualisiert werden',
                  error: d.error,
                  type: InfoType.warning,
                });
              }
              var index = this.termine.findIndex(
                (t: { base_id: any }) => t.base_id == item.base_id
              );

              var bis = this.termine[index].bis;
              if (bis != undefined) {
                var nextbis = new Date(item.bis);

                nextbis.setDate(nextbis.getDate() + Number(val));
                dataService
                  .get<IBaseResult>(
                    'Service/UpdateFieldValuebyBaseId/' +
                      item.base_id +
                      '/BisDatum/' +
                      nextbis.toLocaleDateString('de-DE')
                  )
                  .then((er) => {
                    //ok bis auch geändert
                    if (er.error) {
                      console.debug(er.error);
                    }
                  });
              }

              if (index > -1) {
                this.termine.splice(index, 1);
              }
            });
        }
      }
    },

    transitionEnd(event: any, item: any): void {
      var side = event.side == 'right' ? 2 : 0;
      try {
        if (
          (item &&
            item.Typ != undefined &&
            item.Typ.toLowerCase() == 'whatsup') ||
          item.Typ.toLowerCase() == 'mail'
        ) {
          if (side == 0) {
            // wurde ganz nach rechts
            this.setRead(item);
          } else if (side == 2) {
            // nach links
            if (item.Typ && item.Typ.toLowerCase() == 'whatsup') {
              router
                .push({
                  path: '/chatting/list/',
                  query: { email: item.To, reply: item.From },
                })
                .then((f) => {
                  this.setRead(item);
                });
            }
            var index = this.viewmodel.findIndex(
              (t: { Id: any }) => t.Id == item.Id
            );
            if (index > -1) {
              this.viewmodel.splice(index, 1);
            }
          }
        } else {
          if (
            item.Typ &&
            (item.Typ.toLowerCase() == 'topnews' ||
              item.Typ.toLowerCase() == 'kursinfo')
          ) {
            var index2 = this.topnews.findIndex(
              (t: { Id: any }) => t.Id == item.Id && item.crud != 'persist'
            );
            if (index2 > -1) {
              this.topnews.splice(index2), 1;
            }
          }
          if (item.Typ && item.Typ.toLowerCase() == 'adresse') {
            router.push('/dyn/' + item.Id + '/update/record');
            var index = this.viewmodel.findIndex(
              (t: { Id: number }) => t.Id == item.Id
            );
            if (index > -1) {
              this.viewmodel.splice(index, 1);
            }
          } else if (
            item.Typ &&
            item.Typ.toLowerCase() == 'kurse' &&
            store.getters.kurse
          ) {
            var k = store.getters.kurse as IKurs[];
            var index1 = k.findIndex((t: IKurs) => t.base_id == item.Id);
            if (index1 > -1) {
              k.splice(index1, 1);
            }
            store.dispatch('kurse', k);
          } else {
            var index = this.viewmodel.findIndex(
              (t: { Id: any }) => t.Id == item.Id
            );
            if (index > -1) {
              this.viewmodel.splice(index, 1);
            }
          }
          // weg damit
        }
      } catch (e) {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Transition fails',
          error: e,
          type: InfoType.debug,
        });
      }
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

    togglekurse(kurstype: KursTypObject): void {
      if (!this.kursetoggled) return;
      var id = this.kursetoggled.findIndex(
        (t: KursTypObject) => t.KursType == kurstype.KursType
      );
      if (id == -1) {
        this.kursetoggled.push(kurstype);
      } else {
        this.kursetoggled.splice(id, 1);
      }
    },

    toggle(item: any) {
      if (item == undefined) return;
      var index = this.toggledwhatsup.findIndex((t) => t.Id == item.Id);
      if (index > -1) {
        this.toggledwhatsup.splice(index, 1);
      } else {
        this.toggledwhatsup.push(item);
      }
    },

    goto(item: any): void {
      var url = item.Url;
      if (url) {
        window.open(url, '_v', 'noreferrer');
      }
    },

    toggledKurs(item: KursTypObject): boolean {
      if (item == undefined) return false;
      if (this.kursetoggled == undefined) return false;
      var val = this.kursetoggled.findIndex(
        (t) => t.KursType === item.KursType
      );
      return val > -1;
    },

    toggled(item: IWhatsup): boolean {
      if (item == undefined) return false;

      if (this.toggledwhatsup == undefined) return false;
      var val = this.toggledwhatsup.findIndex((t) => t.Id === item.Id);
      return val > -1;
    },

    canAntwort(item: IWhatsup): boolean {
      if (item == undefined) return false;

      if (item.Typ && item.Typ.toLowerCase() == 'kurse') return false;
      if (item.Typ && item.Typ.toLowerCase() == 'termine') return false;
      return item.crud != 'delete';
    },

    GetPositivDiffStatus(item: IKurs): any {
      if (item.Wert_zu_Einstieg <= 1 || item.Wert_zu_Einstieg == 0) {
        return null;
      }
      return Math.abs(1 - Math.abs(item.Wert_zu_Einstieg)) * 100;
    },

    GetNegativDiffStatus(item: IKurs): any {
      if (item.Wert_zu_Einstieg > 1 || item.Wert_zu_Einstieg == 0) {
        return null;
      }
      return Math.abs(1 - Math.abs(item.Wert_zu_Einstieg)) * 100;
    },

    showEntwicklung(kurstype: KursTypObject): boolean {
      return kurstype.KursType == KursType.Kurse;
    },

    getGuvs(kurstype: KursTypObject): IKurs[] {
      if (!store.getters.kurse) return new Array<IKurs>();
      var k = store.getters.kurse as IKurs[];
      var kurse = k.filter((z: IKurs) => z.KursType == kurstype.KursType);

      return kurse;
    },

    edit(baseid: number): void {
      router.push('/dyn/' + baseid + '/update/record');

      //var url = dataService.v_baseurl + 'dyn/' + baseid + '/update/record';

      //window.open(url, '_v', 'noreferrer');

      // router.push('/dyn/' + baseid + '/update/record');
    },

    getTimeClass(item: Iappointment): string {
      try {
        var today = new Date();
        today.setHours(0, 0, 0, 0);
        var todaytimevor15min = new Date();
        todaytimevor15min.setMinutes(todaytimevor15min.getMinutes() - 15);
        var todaytimenach15min = new Date();
        todaytimenach15min.setMinutes(todaytimenach15min.getMinutes() + 15);

        var datatoday = new Date(item.date.substring(0, 10));

        datatoday.setHours(0, 0, 0, 0);
        if (
          datatoday.getTime() == today.getTime() &&
          item.zeit &&
          item.zeit.indexOf(':') > -1
        ) {
          var datatime = new Date();
          datatime.setMinutes(Number(item.zeit.substr(3, 2)));
          datatime.setHours(Number(item.zeit.substr(0, 2)));
          if (
            datatime.getTime() > todaytimevor15min.getTime() &&
            todaytimenach15min.getTime() > datatime.getTime()
          ) {
            return 'bg-success ';
          }
        }
      } catch (e) {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Datetime Fehler ' + item.titel,
          error: e,
          type: InfoType.debug,
        });
      }
      return '';
    },

    termineClass(item: Iappointment): string {
      if (!item) return '';

      if (item.ergebnis == 'schlecht') return 'bg-red-3';
      if (item.ergebnis == 'abgesagt') return 'bg-warning-6';
      if (item.ergebnis == 'verschoben') return 'bg-amber-3';
      if (item.ergebnis == 'wunderbar') return 'bg-green-3';
      if (item.crud == 'update') return 'bg-info';
      if (item.crud == 'create') return 'bg-success';
      if (item.crud == 'delete') return 'bg-amber';
      return this.getTimeClass(item);
    },

    classTopnews(item: IWhatsup): string {
      if (!item) return '';
      if (item.crud == 'update') return 'bg-info';
      if (item.crud == 'create') return 'bg-grey-1';
      return '';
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
