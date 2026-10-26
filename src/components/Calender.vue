<!-- eslint-disable quotes -->

<template>
  <div class="q-pa-md">
    <!--  <Titel :title="title" style="text-align: center"></Titel> -->
    <div class="row q-pa-xs">
      <div class="col-6">
        <q-btn aria-label="Datum auswählen" color="green-1" text-color="green-10"
          class="cursor-pointer q-mr-md q-pa-xs q-px-xs q-py-xs">
          <q-avatar size="30px">
            <q-icon name="event" />
          </q-avatar>
          <q-popup-proxy v-model="showDatePicker" cover transition-show="scale" transition-hide="scale">
            <q-date v-model="dayinit"
              :default-view="ansichttoggle == 2 ? 'Months' : ansichttoggle == 3 ? 'Years' : 'Calendar'"
              :emit-immediately="ansichttoggle == 2 || ansichttoggle == 3" :locale="germanDateLocale" mask="YYYY-MM-DD"
              @update:model-value="onDateSelected" />
          </q-popup-proxy>
        </q-btn>

        <q-btn @click="go(-1)" class="cursor-pointer q-px-xs q-py-xs bg-green-1">
          <q-avatar size="30px">
            <img :src="getZurueckImage()" />
          </q-avatar>
        </q-btn>

        <q-btn @click="go(1)" class="cursor-pointer q-pa-xs q-px-xs q-py-xs bg-green-1">
          <q-avatar size="30px">
            <img :src="getVorImage()" />
          </q-avatar>
        </q-btn>

      </div>
      <div class="col">

      </div>
      <div class="col">
        <q-btn rounded class="float-right text-yellow-10" outline
          @click="album(dayinit, ansichttoggle, direction)">Album</q-btn>
      </div>
      <div class="col-2">
        <q-btn class=" bg-white text-green-7 float-right " outline rounded @click="newTermin()">Neu</q-btn>
      </div>
    </div>
    <div class="row q-qa-xs">
      <div class="col-12">
        <q-btn-group v-model="ansichttoggle" class="float-left" color="text-green-1" inline>
          <q-btn :color="ansichttoggle == 0 ? 'secondary' : 'primary'" value="0"
            @click="goto(dayinit, 0, 0)">Tag</q-btn>
          <q-btn :color="ansichttoggle == 1 ? 'secondary' : 'primary'" value="1"
            @click="goto(dayinit, 1, 0)">Woche</q-btn>
          <q-btn :color="ansichttoggle == 2 ? 'secondary' : 'primary'" value="2"
            @click="goto(dayinit, 2, 0)">Monat</q-btn>
          <q-btn :color="ansichttoggle == 3 ? 'secondary' : 'primary'" value="3"
            @click="goto(dayinit, 3, 0)">Jahr</q-btn>
        </q-btn-group>

        <q-checkbox :label="'Quer'" :id="'check'" class="float-left" v-model="horizontal"></q-checkbox>

      </div>

    </div>
    <div class="q-qa-xs">
      <div v-if="calendarLoading" class="row justify-center q-pa-lg" role="status" aria-label="Kalender wird geladen">
        <q-spinner color="blue-8" size="40px" />
      </div>
      <q-virtual-scroll v-else :virtual-scroll-horizontal="horizontal" :style="stylevirtuell" :key="'id'" :items="Days"
        separator v-slot="{ item, index }">
        <Day :key="item.id ?? item.date ?? index" :day="item" :index="index"></Day>
      </q-virtual-scroll>
    </div>
  </div>
</template>

<script lang="ts">
import {
  globalInfoService,
  globalWhatsUpService,
  globalAppointmentService,
} from '../Services/GlobalService';
import { dataService } from '../Services/DataServices';
import router from '../router';
import germanLanguage from 'quasar/lang/de';

import { defineComponent, ref, reactive } from 'vue';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import store from 'src/store/store';
import { InfoType } from 'src/Services/enums';
import {
  IStrDetailValue,
  IDay,
  Iappointment,
  IWhatsup,
  IInfo,
  Einstellungen,
  IAlbum,
} from 'src/Services/Interfaces';
import Titel from 'src/components/Titel.vue';
import Day from 'src/components//Day.vue';

export default defineComponent({
  name: 'Calender',
  components: { Titel, Day },

  setup() {
    //const model = ref(<IStrDetailValue>{});
    var d = new Date();

    const startcalendar =
      d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

    const title = ref('Kalender');
    const dayinit = ref(startcalendar);
    const ansicht = ref(0);
    const vorzurück = ref(2);
    const ansichttoggle = ref(1);
    const direction = ref(0);
    const modelintern = ref(<IStrDetailValue>{});
    const Days = ref(new Array<IDay>());
    const Album = ref(new Array<IAlbum>());
    return {
      destroy$: new Subject<boolean>(),
      title,
      dayinit,
      ansicht,
      vorzurück,
      ansichttoggle,
      direction,
      modelintern,
      Days,
      Album,
      germanDateLocale: germanLanguage.date,
      showDatePicker: ref(false),
      calendarLoading: ref(false),
      horizontal: ref(store.getters?.einstellungen?.horizontal)
    };
  },

  computed: {
    stylevirtuell:
    {
      get(): string {
        return this.horizontal == true ? '' : 'max-height: 70vh';
      },
      set(value: string) {
        //
      },
    },
    model: {
      get(): any {
        return this.modelintern;
      },
      set(value: IStrDetailValue) {
        this.modelintern = value;
      },
    },
  },

  methods: {
    getImage(item: Iappointment): string | null {
      if (item && item.gif == null) return null;
      return new URL(item.gif, import.meta.url).href;
    },
    getZurueckImage() {
      return new URL('../assets/zurueck.png', import.meta.url).href;
    },
    getVorImage(): any {
      return new URL('../assets/vor.png', import.meta.url).href;
    },
    getgifappswidth(wh: Iappointment): number {
      if (!wh.gif) return 0;
      return wh.gif.toLowerCase().endsWith('png') ||
        wh.gif.toLowerCase().endsWith('gif')
        ? 15
        : 75;
    },

    getgifwidth(wh: IWhatsup): number {
      if (!wh.Gif) return 0;
      return wh.Gif.toLowerCase().endsWith('png') ||
        wh.Gif.toLowerCase().endsWith('gif')
        ? 15
        : 75;
    },
    newTermin(): void {
      router.push('/dyn/0/create/Termine');
    },

    album(day, ansicht, direction) {
      router.push('/album/' + day + '/' + ansicht + '/' + direction + "/" + this.horizontal.toString());
    },
    goto(day: string, ansicht: number, direction: number): void {
      router.push('/days/' + day + '/' + ansicht + '/' + direction + "/" + this.horizontal.toString());
    },
    go(step: number): void {
      this.direction = this.direction + step;
      this.goto(this.dayinit, this.ansichttoggle, this.direction);
    },

    onDateSelected(date: string, reason: string): void {
      if (reason === 'year' && this.ansichttoggle === 2) return;

      if (reason === 'year' && this.ansichttoggle === 3) {
        this.dayinit = `${date.slice(0, 4)}-01-01`;
      } else if (reason === 'month' && this.ansichttoggle === 2) {
        this.dayinit = `${date.slice(0, 7)}-01`;
      } else if (reason === 'add-day') {
        this.dayinit = date;
      } else {
        return;
      }

      this.direction = 0;
      this.showDatePicker = false;
      this.go(0);
    },

    edit(e: number): void {
      router.push('/dyn/' + e + '/update/termine');
    },

    getWhatsupClass(item: IWhatsup) {
      var thisclass = '   ';
      if (item.crud == 'update') return 'bg-blue-2';
      return thisclass;
    },

    getAppointmentClass(item: Iappointment) {
      var thisclass = '   ';
      if (item.ergebnis == 'schlecht') return 'bg-red-2';
      if (item.ergebnis == 'abgesagt') return 'bg-red-1';
      if (item.ergebnis == 'erledigt') return 'bg-green-1';
      if (item.ergebnis == 'verpasst') return 'bg-grey-1';
      if (item.ergebnis == 'verschoben') return 'bg-amber-2';
      if (item.ergebnis == 'wunderbar') return 'bg-green-3';
      if (item.crud == 'update') return 'bg-blue-1';
      return thisclass;
    },

    getClass(item: IDay): string {
      var thisclass = ' rounded small  ';
      if (item.istoday) return thisclass + ' alert alert-success';
      if (item.holiday) return thisclass + ' holiday ';
      if (item.weekend) return thisclass + ' weekend ';

      return thisclass;
    },

    load(day: string, ansicht: number, direction: number) {

      globalInfoService.sendMessage(<IInfo>{
        type: InfoType.loading,

      });


      dataService.InitbyToken(store.getters.user.token);
      var url = 'Service/GetKalender/' + day + '/' + ansicht + '/' + direction;
      dataService.InitbyToken(store.getters.user.token);
      this.Days = [];

      dataService.get<IDay[]>(url).then(
        (g) => {
          globalInfoService.sendMessage(<IInfo>{
            type: InfoType.finished,
          });

          this.Days = g ?? [];
          this.direction = direction;
          this.ansichttoggle = ansicht;
          /*  this.$route.params.day = day;
          this.$route.params.ansicht = ansicht.toString(); */
        },
        (e) => {
          globalInfoService.sendMessage(<IInfo>{
            type: InfoType.error,
            msg: 'Kalender konnte nicht geladen werden',
            error: e,
          });
        }
      );
    },

    GetCountItem(): number {
      if (this.ansichttoggle) {
        switch (this.ansichttoggle) {
          case 0:
            return 1;
          case 1:
            return 7;
          case 2:
            return 31;
          case 3:
            return 366;
        }
      }

      return 30;
    },
  },

  created(): void {
    globalInfoService.getMessage().pipe(takeUntil(this.destroy$)).subscribe((info) => {
      if (info.type === InfoType.loading) {
        this.calendarLoading = true;
      } else if (info.type === InfoType.finished || info.type === InfoType.error) {
        this.calendarLoading = false;
      }
    });

    globalWhatsUpService.getMessage().pipe(takeUntil(this.destroy$)).subscribe((ws) => {
      try {
        if (!(this.Days instanceof Array)) return;
        if (ws == undefined) return;
        ws.forEach((w) => {
          this.Days.forEach((day) => {
            var index =
              day.whatsups == undefined
                ? -1
                : day.whatsups.findIndex((g) => g.Id === w.Id);

            if (index > -1) {
              w.crud = 'update';
              day.whatsups[index] = w;

            } else {
              var daydate = new Date(day.date);
              daydate.setHours(0, 0, 0, 0);
              var verdate = new Date(w.Verdate);
              verdate.setHours(0, 0, 0, 0);

              if (verdate == daydate) {
                w.crud = 'create';
                if (day.whatsups == undefined) {
                  day.whatsups = new Array<IWhatsup>();
                }
                day.whatsups.push(w);
              }
            }
          });
        });
      } catch (e) {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Aktualisierung geht nicht -> Whatsup..',
          error: e,
        });
      }
    });

    globalAppointmentService.getMessage().pipe(takeUntil(this.destroy$)).subscribe((termine) => {
      try {
        if (!this.Days || !(this.Days instanceof Array)) return;
        if (!(termine instanceof Array)) return;

        termine.forEach((w) => {
          var day = this.Days.filter((t) => t.date == w.date)[0] as IDay;
          if (!day) return;
          var index = day.appointments.findIndex(
            (g) => g.base_id === w.base_id
          );

          if (index > -1) {
            if (w.crud == 'delete') {
              day.appointments.splice(index, 1);
            } else {
              day.appointments[index] = w;
            }
          } else {
            if (!w.crud || w.crud == 'create') {
              day.appointments.unshift(w);
            }
          }
        });
      } catch (e) {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Termin updaten ging nicht',
          error: e,
        });
      }
    });
  },

  beforeRouteUpdate(to, from) {
    this.dayinit = to.params.day.toString();
    this.ansicht = Number(to.params.ansicht);
    var direction = Number(to.params.direction);

    this.load(this.dayinit, this.ansicht, direction);

    return true;

  },
  unmounted() {
    this.destroy$.next(true);
    this.destroy$.complete();
    var ein = store.getters.einstellungen ?? <Einstellungen>{};
    ein.horizontal = this.horizontal;
    store.dispatch("einstellungen", ein)
  },
  mounted() {
    this.dayinit = this.$route.params.day.toString();
    this.ansicht = Number(this.$route.params.ansicht);
    var direction = Number(this.$route.params.direction);
    if (store.getters?.einstellungen?.horizontal == undefined) {
      this.horizontal = (this.$route.params?.horizontal.toString().toLowerCase() == 'true');
    }
    this.load(this.dayinit, this.ansicht, direction);
  },
});
</script>

<style scoped>
.holiday {
  background: rgb(243, 216, 158);
}

.weekend {
  background: rgb(213, 220, 235);
}

.tile {
  margin: 5px;
  border-radius: 4px;
}

.tile:hover {
  background: rgb(233, 248, 242);
}

.tile:active {
  background: rgb(90, 90, 88);
}
</style>
