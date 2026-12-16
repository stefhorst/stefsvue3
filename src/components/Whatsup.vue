<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable quotes -->

<template>
  <div class="q-pa-md">
    <q-btn-dropdown style="float: right;" class=" q-pl-md float-right bg-white text-green-7" label="Neu" outline dense
      rounded>
      <q-list>
        <q-item class="float-right; text-blue-6" :key="tab.typ" v-for="tab in typen" clickable v-close-popup
          @click="onNewClick(tab)">
          <q-item-section>
            <q-item-label>{{ tab.label }}</q-item-label>
          </q-item-section>
        </q-item>


      </q-list>
    </q-btn-dropdown>
  </div>
  <div class="q-pa-md">

    <q-list bordered separator>
      <q-slide-item @action="transitionEnd($event, item)" v-for="item in topnews" :key="item.Id"
        v-model="actionTopnews">
        <template v-slot:right>
          <q-icon name="arrow_right_olt" />
        </template>
        <q-item clickable @click="goto(item)">
          <q-item-section avatar>
            <q-avatar>
              <img async :src="getWhatsupImage(item)" draggable="false" />
            </q-avatar>
          </q-item-section>
          <q-item-section>
            <q-item-label><span v-html="item.Titel"></span></q-item-label>
            <q-item-label v-if="item.Text"><span v-html="item.Text"></span></q-item-label>
          </q-item-section>
        </q-item>
      </q-slide-item>
      <q-slide-item v-for="item in termine" :key="'termin' + item.base_id" @action="transitionnextDay($event, item)">

        <template v-slot:left>
          <q-icon name="arrow_right" />
        </template>

        <q-item @click="edit(item.base_id)" clickable v-bind:class="termineClass(item)">
          <q-item-section avatar>
            <q-avatar>
              <img :src="getTerminImage(item)" async draggable="false" />
            </q-avatar>
          </q-item-section>
          <q-item-section>
            <q-item-label><span v-html="item.titel"></span></q-item-label>

            <q-item-label caption>
              {{ item.ort }}&ensp;{{ item.strdate }}&ensp;{{
                item.zeit
              }}</q-item-label>
          </q-item-section>
        </q-item>
      </q-slide-item>


      <q-slide-item v-for="item in viewmodel" :key="item.Id" @action="transitionEnd($event, item)">

        <template v-slot:left>
          <q-icon name="done" />
        </template>

        <template v-slot:right>
          <q-icon
            :name="(item && item.Typ && item.Typ.toLowerCase() == 'whatsup' || item && item.Typ && item.Typ.toLowerCase() == 'mail') ? 'reply' : 'upgrade'" />
        </template>

        <q-item clickable v-bind:class="whatsupClass(item)" @click="edit(item.Id)">
          <q-item-section avatar>
            <q-avatar>
              <img async :src="getWhatsupImage(item)" draggable="false" />
            </q-avatar>
          </q-item-section>
          <q-item-section>
            <q-item-label><span class="" v-html="item.Titel"></span>
            </q-item-label>
            <q-item-label v-if="item && item.Text && item.Typ &&
              item.Typ.toLowerCase() != 'mail' &&
              item.Text.indexOf(item.Titel) == -1"><span v-html="item.Text"></span></q-item-label>
            <q-item-label caption>{{ item.FromName }}</q-item-label>
          </q-item-section>
        </q-item>
      </q-slide-item>
    </q-list>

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
  SignalConnectionState,
  WebhookSubscription,
  IBaseValue,
  INotificationAction,
} from '../Services/Interfaces';
import { dataService } from '../Services/DataServices';

import {
  globalWhatsUpService,
  globalUserService,
  globalInfoService,
  globalKurseUpService,
  globalAppointmentService,
  globalKursePredictionService,
  globalDeleteService,
  globalNotificationActionService,
  globalfirebaseNotificationService,
} from '../Services/GlobalService';
import { consumePendingFirebaseNotification, consumePendingNotificationAction } from '../Services/FirebaseNotifications';

import { defineComponent, inject, reactive, ref } from 'vue';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CrudType, IMenu, InfoType, KursType, KursTypObject } from '../Services/enums';

import store from 'src/store/store';
import router from 'src/router';


import LoginViewModel from 'src/Services/LoginViewModel';
import { HubConnection } from '@microsoft/signalr';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

export default defineComponent({
  name: 'Whatsup',
  setup() {

    const today = new Date();
    const blankWhatsup = ref(<IWhatsup>{});
    const connection = ref(<HubConnection>{});
    const actionTopnews = ref({});

    const iconWidth = 25;
    const imageWidth = 50;
    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    if (loginViewModel == undefined)
      throw new Error('inject Error loginViewModel');

    const user = ref(store.getters.user);
    const destroy$ = new Subject<boolean>();

    return {
      destroy$,
      today,
      iconWidth,
      imageWidth,
      blankWhatsup,
      actionTopnews,
      user,
      loginViewModel,
      connection,
      destroy$,
      guv: ref(null),
      kursprediction: store.getters.kursprediction,
      canNew: ref(false),
      typen: ref(new Array<IMenu>()),
      typ: ref('WhatsUp'),
      kurstypen: ref(store.getters.kurstypen),
      kursetoggled: ref(new Array<KursTypObject>()),
      toggledwhatsup: ref(new Array<IWhatsup>()),
      loading: ref(false),
      reloadPending: ref(false),
      notifiedBirthdayIds: ref<number[]>([]),
      notifiedAppointmentIds: ref<number[]>([]),
    };
  },
  unmounted() {
    this.destroy$.next(true);
    this.destroy$.complete();
    window.removeEventListener('offline', this.onOffline);
    window.removeEventListener('online', this.onOnline);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
  },
  created() {


    globalUserService.getMessage().pipe(takeUntil(this.destroy$)).subscribe((user) => {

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
            this.replaceWhatsups(d);
          })
          .catch((ex) => {
            globalInfoService.sendMessage(<IInfo>{
              msg: 'Es gibt einen whatsup Fehler',
              error: ex,
            });
          });
      }
    });

    globalKursePredictionService.getMessage().pipe(takeUntil(this.destroy$)).subscribe((kursprediction) => {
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

    globalKurseUpService.getMessage().pipe(takeUntil(this.destroy$)).subscribe((kurse) => {
      try {
        if (kurse.length == 0) return;
        var kurstypen = store.getters.kurstypen as KursTypObject[];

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

        var k = store.getters.kurse as IKurs[];
        kurse.forEach((r) => {
          var index = k.findIndex((g: IKurs) => g.base_id && r.base_id && g.base_id === r.base_id);
          if (index > -1) {
            k[index] = r;
          } else {
            k.unshift(r);
          }
        });
        store.dispatch('kurse', k);
      } catch (e) {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Es gibt einen Aktualisierungsfehler ->  Kurse',
          error: e,
        });
      }
    });

    globalDeleteService.getMessage().pipe(takeUntil(this.destroy$)).subscribe((baseop: IBaseValue) => {
      try {
        var termine = store.getters.termine;
        let idx = termine.findIndex((f: Iappointment) => f.base_id == baseop.base_id);
        if (idx > -1) {
          termine.splice(idx, 1);
          store.dispatch('termine', termine);
        }

        var ws = store.getters.whatsups;
        let id = ws.findIndex((f: IWhatsup & { base_id?: number }) =>
          f.Id == baseop.base_id || f.base_id == baseop.base_id
        );
        if (id > -1) {
          ws.splice(id, 1);
          store.dispatch('whatsups', ws);
        }

      } catch (e) {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Delete Item Error',
          error: e,
        });
      }

    });

      globalfirebaseNotificationService.getMessage().pipe(takeUntil(this.destroy$)).subscribe((notification) => {
      this.onFirebaseNotification(notification);
    });
    globalAppointmentService.getMessage().pipe(takeUntil(this.destroy$)).subscribe((newtermine: Iappointment[]) => {
      this.addTermine(newtermine);


    });

    globalWhatsUpService.getMessage().pipe(takeUntil(this.destroy$)).subscribe((ws) => {
      this.addWhatsup(ws);
           });

    globalNotificationActionService.getMessage().pipe(takeUntil(this.destroy$)).subscribe((action) => {
      this.onNotificationAction(action);
    });

    window.addEventListener('offline', this.onOffline);
    window.addEventListener('online', this.onOnline);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
  },


  mounted() {

    this.typen = [
      <IMenu>{ label: 'Nachricht', typ: 'WhatsUp', to: '/chatting/list/?email=' + store.getters.user.email },

      <IMenu>{ label: 'Adresse', typ: 'Adresse', to: '/dyn/0/create/Adresse' },
      <IMenu>{ label: 'Termin', typ: 'Termine', to: '/dyn/0/create/Termine' }
    ];
    this.load();

    const firebaseNotification = consumePendingFirebaseNotification();
    if (firebaseNotification) this.onFirebaseNotification(firebaseNotification);

    // App was started/resumed by tapping a notification before this component existed.
    const pending = consumePendingNotificationAction();
    if (pending) this.onNotificationAction(pending);

  },
  computed: {
    topnews: {
      get() {
        return store.getters.topnews;
      },

      set(arr: Array<IWhatsup>) {
        store.dispatch('topnews', arr);
      },
    },
    termine: {
      get() {
        return store.getters.termine;
      },

      set(arr: Array<Iappointment>) {
        store.dispatch('termine', arr);
      },
    },
    viewmodel: {
      get() {
        return store.getters.whatsups as IWhatsup[];
      },

      set(arr: Array<IWhatsup>) {
        store.commit('whatsups', arr);
      },
    },
  },

  methods: {
    async onFirebaseNotification(notification: INotificationAction): Promise<void> {
      try {
        switch (notification.data?.typname) {
          case 'birthday':
          case 'birthdays': {
            const items: unknown = typeof notification.data.items === 'string'
              ? JSON.parse(notification.data.items)
              : notification.data.items;
            if (!Array.isArray(items)) {
              globalInfoService.sendMessage(<IInfo>{
                type: InfoType.debug,
                msg: 'Invalid birthday notification items.',
              });
              return;
            }
            const birthdays: IWhatsup[] = [];
            for (const item of items) {
              if (!item || typeof item !== 'object' || !('baseId' in item)
                || typeof item.baseId !== 'number' || !Number.isSafeInteger(item.baseId) || item.baseId <= 0) {
                globalInfoService.sendMessage(<IInfo>{
                  type: InfoType.debug,
                  msg: 'Invalid birthday notification item.',
                });
                return;
              }
              const title = typeof item.title === 'string' ? item.title : '';
              const value = typeof item.value === 'string' ? item.value : '';
              const expires = new Date();
              expires.setDate(expires.getDate() + 2);
              birthdays.push({
                Id: item.baseId,
                Titel: title || value || notification.title || 'Geburtstag',
                Text: value,
                Gif: typeof item.gif === 'string' ? item.gif : '',
                Typ: 'Adresse',
                crud: 'create',
                Date: new Date(),
                Verdate: new Date(),
                Expired: expires,
                To: '',
                From: '',
                FromName: '',
                Bild: '',
                Url: '',
              });
            }
            this.notifiedBirthdayIds = [...new Set([...this.notifiedBirthdayIds, ...birthdays.map((item) => item.Id)])];
            const whatsups = [...store.getters.whatsups as IWhatsup[]];
            for (const birthday of birthdays) {
              if (!whatsups.some((item) => item.Id === birthday.Id)) whatsups.push(birthday);
            }
            store.dispatch('whatsups', this.markNotifiedBirthdays(whatsups));
            break;
          }
          case 'termine': {
            const baseId = Number(notification.data.baseId);
            if (!Number.isSafeInteger(baseId) || baseId <= 0) {
              globalInfoService.sendMessage(<IInfo>{
                type: InfoType.debug,
                msg: 'Invalid appointment notification baseId.',
              });
              return;
            }
            this.notifiedAppointmentIds = [...new Set([...this.notifiedAppointmentIds, baseId])];
            const appointments = [...store.getters.termine as Iappointment[]];
            if (!appointments.some((item) => item.base_id === baseId)) {
              appointments.push({
                base_id: baseId,
                titel: notification.title || 'Termin',
                strdate: '',
                crud: 'create',
                verhalten: 'fordernd',
                gif: '',
                picture: '',
                zeit: '',
                ort: '',
                to: [],
                ergebnis: '',
              });
            }
            store.dispatch('termine', this.markNotifiedAppointments(appointments));
            break;
          }
        }
      } catch (error) {
        globalInfoService.sendMessage(<IInfo>{
          type: InfoType.debug,
          msg: 'Firebase-Benachrichtigung konnte nicht verarbeitet werden.',
          error,
        });
      }
    },
    markNotifiedBirthdays(items: IWhatsup[]): IWhatsup[] {
      return items.map((item) => this.notifiedBirthdayIds.includes(item.Id)
        ? { ...item, crud: 'create' }
        : item);
    },
    markNotifiedAppointments(items: Iappointment[]): Iappointment[] {
      return items.map((item) => this.notifiedAppointmentIds.includes(item.base_id)
        ? { ...item, verhalten: 'fordernd' }
        : item);
    },

    async onNotificationAction(action: INotificationAction) {
      await this.onFirebaseNotification(action);
      globalInfoService.sendMessage(<IInfo>{
        msg: 'Benachrichtigung angetippt: ' + (action.title ?? ''),
        error: null,
        type: InfoType.debug,
      });
      const baseId = Number(action.data?.baseId);
      const typname = action.data?.typname;
      if (Number.isSafeInteger(baseId) && baseId > 0 && typeof typname === 'string' && typname.trim()) {
        router.push(`/dyn/${baseId}/update/${encodeURIComponent(typname.trim())}`).catch((error) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Benachrichtigungsziel konnte nicht geöffnet werden.',
            type: InfoType.debug,
            error,
          });
        });
        return;
      }
      globalInfoService.sendMessage(<IInfo>{
        type: InfoType.success,
        msg: action.body ?? action.title ?? 'Benachrichtigung',
      });
      // Fetch the latest messages the notification announced.
      this.load(true);
    },
    onOffline() {
      globalInfoService.sendMessage(<IInfo>{
        msg: 'offline ',
        error: null,
        type: InfoType.info,
      });
    },
    onOnline() {
      globalInfoService.sendMessage(<IInfo>{
        msg: 'online ',
        error: null,
        type: InfoType.finished,
      });
      // After offline the socket may still report Connected, so fetch via HTTP.
      this.load(true);
    },
    onVisibilityChange() {
      if (document.visibilityState !== 'visible') return;
      if (this.loginViewModel.isSignalConnected()) return;
      globalInfoService.sendMessage(<IInfo>{
        msg: 'Visiblity change -> load again from Server ' + new Date().toString(),
        error: null,
        type: InfoType.debug,
      });
      this.load();
    },
    addTermine(newtermine: Iappointment[]) {
      try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        var oldtermine = store.getters.termine != null
          ? (store.getters.termine as Iappointment[]).filter((element) => {
            const expires = element.expires
              ? new Date(element.expires).getTime()
              : Infinity;
            const date = element.date
              ? new Date(element.date).setHours(0, 0, 0, 0)
              : Infinity;
            return expires >= Date.now() && date >= today.getTime();
          })
          : [];

        newtermine.forEach((w) => {
          var index = oldtermine.findIndex(
            (g: { base_id: any }) => g.base_id === w.base_id
          );
          if (w.crud == 'delete') {
            if (index > -1) oldtermine.splice(index, 1);
            return;
          }
          if (index > -1) {
            if (w.verhalten == 'zurückhaltend') {
              oldtermine.splice(index, 1);
            } else
              if (w.crud == 'delete') {
                if (!w.expires || new Date(w.expires).getTime() > now) {
                  w.expires = w.expires ?? new Date(now + 5 * 60 * 1000);
                  oldtermine[index] = w;
                } else {
                  oldtermine.splice(index, 1);
                }
              } else {
                oldtermine[index] = w;
              }
          } else {

            oldtermine.unshift(w);
            if (this.getTimeClass(w)) {
              // Vibrieren , da steht ein Termin an
              this.loginViewModel.vibrate();
            }
          }
        });
        oldtermine = oldtermine.filter((element) => {
          const expires = element.expires
            ? new Date(element.expires).getTime()
            : Infinity;
          const date = element.date
            ? new Date(element.date).setHours(0, 0, 0, 0)
            : Infinity;
          return expires >= Date.now() && date >= today.getTime();
        });
        store.dispatch('termine', this.markNotifiedAppointments(oldtermine));
      } catch (e) {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Termin updaten ging nicht',
          error: e,
        });
      }
    },
    addWhatsup(ws: IWhatsup[]) {
      try {
        if (ws == undefined) return;
        let viewmodel = (store.getters.whatsups ?? []).filter((element: IWhatsup) =>
          !element.Expired || new Date(element.Expired).getTime() >= Date.now()
        );

        ws.forEach((w) => {
          var index = viewmodel.findIndex((g: any) => g.Id == w.Id);

          if (w.crud === 'delete' || w.crud === 'truncate') {
            if (index > -1) viewmodel.splice(index, 1);
            return;
          }

          if (index > -1) {
            viewmodel[index] = w;
          } else {
            if (ws.length == 1) {
              viewmodel.unshift(w);
              this.canNew = false;
            } else {
              viewmodel.push(w);
            }
          }
        });

        viewmodel = viewmodel.filter((element: IWhatsup) =>
          !element.Expired || new Date(element.Expired).getTime() >= Date.now()
        );
        store.dispatch('whatsups', this.markNotifiedBirthdays(viewmodel));

      } catch (e) {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Es gibt einen Aktualisierungsfehler whatsup Fehler',
          error: e,
        });
      }
    },
    reload(user: IUser): Promise<void> {
      if (user == undefined || user.token == undefined) return Promise.resolve();
      dataService.InitbyToken(user.token);
      globalInfoService.sendMessage(<IInfo>{
        msg: '',
        error: null,
        type: InfoType.loading,
      });

      const whatsupsRequest = dataService
        .get<IWhatsup[]>('Service/GetWhatsupsObjects')
        .then((d) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: '',
            error: null,
            type: InfoType.finished,
          });
          this.replaceWhatsups(d);
        })
        .catch((e) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Get whatsup error',
            error: e,
          });
        });

      const termineRequest = dataService
        .get<Iappointment[]>('Service/GetTermine')
        .then((d) => {
          this.replaceTermine(d);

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

      return Promise.all([whatsupsRequest, termineRequest]).then(() => undefined);
    },

    replaceWhatsups(items: IWhatsup[]): void {
      const active = (items ?? []).filter((item) =>
        !item.Expired || new Date(item.Expired).getTime() >= Date.now()
      );
      store.dispatch('whatsups', this.markNotifiedBirthdays(active));
    },

    replaceTermine(items: Iappointment[]): void {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const active = (items ?? []).filter((item) => {
        const expires = item.expires
          ? new Date(item.expires).getTime()
          : Infinity;
        const date = item.date
          ? new Date(item.date).setHours(0, 0, 0, 0)
          : Infinity;
        return expires >= Date.now() && date >= today.getTime();
      });
      store.dispatch('termine', this.markNotifiedAppointments(active));
    },

    load(forceReload = false) {
      if (this.loading) {
        if (forceReload) this.reloadPending = true;
        return;
      }
      this.loading = true;

      this.loginViewModel
        .GetUser()
        .then(async (user) => {
          if (this.loginViewModel.isSignalConnected()) {
            this.loginViewModel.hasSignalConnection = SignalConnectionState.Initialise;

            const result = await this.loginViewModel.refreshonServer(user);
            if (forceReload || (result.error && result.error.length > 0)) {
              await this.reload(user);
            }
            if (this.loginViewModel.connection?.state === 'Connected') {
              this.loginViewModel.hasSignalConnection = SignalConnectionState.Connected;
            }
          } else {
            this.loginViewModel.hasSignalConnection = SignalConnectionState.Initialise;
            this.loginViewModel.initSignal(user.token).then((c) => {
              this.connection = c;
              console.debug(this.loginViewModel.connection.state);
            }).catch(e => {
              globalInfoService.sendMessage(<IInfo>{
                msg: 'Connection signalhub fails',
                error: e,
                type: InfoType.warning,
              });
            })

            await this.reload(user);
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
        })
        .finally(() => {
          this.loading = false;
          if (this.reloadPending) {
            this.reloadPending = false;
            this.load(true);
          }
        });
    },
    onNewClick(menu: IMenu) {
      this.typ = menu.typ;
      router.push(menu.to);

    },

    setRead(item: IWhatsup) {
      dataService.InitbyToken(this.user.token);
      dataService
        .get<IBaseResult>('Service/UpdateFieldValuebyBaseId/' + item.Id + '/Read/-1')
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
            store.dispatch("whatsups", this.viewmodel);
          }
        }).catch(e => {
          globalInfoService.sendMessage(<IInfo>{
            msg: item.Titel + ' konnte nicht deaktiviert werden',
            error: e,
            type: InfoType.warning,
          });
        })
    },

    getTerminImage(item: Iappointment): string {
      if (item.picture != null && item.picture.length > 0) {
        console.debug(item.picture);
        return new URL(item.picture, import.meta.url).href;
      }
      if (item.gif == null) return '';
      return new URL(item.gif, import.meta.url).href;
    },


    getWhatsupImage(item: IWhatsup): string | undefined {
      var src = item.Bild && item.Bild.length > 0 ? item.Bild : item.Gif;
      if (src == null) return undefined;
      return new URL(src, import.meta.url).href;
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
      if (item.crud == 'create') return 'bg-blue-2';
      if (item.crud == 'delete') return 'bg-amber-2';
      return '';
    },

    canAction(item: any): boolean {
      return (
        (item && item.hasOwnProperty('Typ') &&
          item.Typ &&
          item.Typ.toLowerCase() == 'whatsup') ||
        item.Typ.toLowerCase() == 'mail'
      );
    },

    transitionnextDay(event: any, item: any): void {
      if (item.hasOwnProperty('zeit') && item.hasOwnProperty('date')) {
        let val = 1; // eins weiter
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

                    globalInfoService.sendMessage(<IInfo>{
                      msg: 'Token unbekannt hub starten geht nicht ',
                      type: InfoType.debug, error: er?.error
                    });

                  }
                });
            }

            if (index > -1) {
              this.termine.splice(index, 1);
            }
          });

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
            if (item && item.Typ && (item.Typ.toLowerCase() == 'whatsup' || item.Typ.toLowerCase() == 'mail' && item.From != store.getters.user.email)) {
              router
                .push({
                  path: '/chatting/list/',
                  query: { email: item.From },
                })
                .then((f) => {
                  this.setRead(item);
                });
              var index = this.viewmodel.findIndex(
                (t: { Id: any }) => t.Id == item.Id
              );
              if (index > -1) {
                this.viewmodel.splice(index, 1);

              }
            } else {
              globalInfoService.sendMessage(<IInfo>{
                msg: 'Kann nicht weitergeleitet werden....',
                type: InfoType.info,
              });
            }

          }
        } else {
          if (item &&
            item.Typ &&
            (item.Typ.toLowerCase() == 'topnews' ||
              item.Typ.toLowerCase() == 'kursinfo')
          ) {
            var index2 = this.topnews.findIndex(
              (t: { Id: any }) => t.Id == item.Id && item.crud != 'persist'
            );
            if (index2 > -1) {
              this.topnews.splice(index2, 1);
            }
          }
          if (item && item.Typ && item.Typ.toLowerCase() == 'adresse') {
            router.push('/dyn/' + item.Id + '/update/record');
            var index = this.viewmodel.findIndex(
              (t: { Id: number }) => t.Id == item.Id
            );
            if (index > -1) {
              this.viewmodel.splice(index, 1);

            }
          } else if (item &&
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
      return (item &&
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
      } else if (item.Id) {
        this.edit(item.Id)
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




    edit(baseid: number): void {
      router.push('/dyn/' + baseid + '/update/record').catch((e) => {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Navigation fehlgeschlagen',
          error: e,
          type: InfoType.warning,
        });
      });

      //var url = dataService.v_baseurl + 'dyn/' + baseid + '/update/record';

      //window.open(url, '_v', 'noreferrer');

      // router.push('/dyn/' + baseid + '/update/record');
    },

    getTimeClass(item: Iappointment): string {
      try {
        var today = new Date();
        if (item == undefined || item.date == undefined) return '';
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
            return 'bg-blue-2 ';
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
      if (item.to && item.to.find(f => this.user.email != f)) {
        //
      }
      if (item.ergebnis == 'schlecht') return 'bg-red-3';
      if (item.ergebnis == 'abgesagt') return 'bg-red-1';
      if (item.ergebnis == 'erledigt') return 'bg-green-1';
      if (item.ergebnis == 'verschoben') return 'bg-amber-2';
      if (item.ergebnis == 'verpasst') return 'bg-grey-1';
      if (item.ergebnis == 'wunderbar') return 'bg-green-2';
      if (item.verhalten == 'zurückhaltend') return 'bg-grey-1';
      if (item.verhalten == 'fordernd') return 'bg-amber-4';

      if (item.crud == 'update') return 'bg-blue-1';
      if (item.crud == 'create') return 'bg-success';
      if (item.crud == 'delete') return 'bg-amber-1';
      return this.getTimeClass(item);
    },

    classTopnews(item: IWhatsup): string {
      if (!item) return '';
      if (item.crud == 'update') return 'bg-blue-2';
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
