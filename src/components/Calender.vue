
<template>
  <div class="days">
    <v-container fluid>
      <h3 style="text-align: center">{{ title }}</h3>

      <v-row no-gutters>
        <v-col>
          <v-btn-toggle
            class="float-left"
            v-model="vorzurück"
            color="deep-purple accent-3"
            group
            dense
          >
            <v-btn @click="go(-1)">
              <img height="40px" async src="../assets/zurück.png" />
            </v-btn>
            <v-btn @click="go(1)" class="lg">
              <img height="40px" async src="../assets/vor.png" />
            </v-btn>
          </v-btn-toggle>
        </v-col>

        <v-col>
          <b-button
            class="float-right sm"
            variant="outline-success"
            pill
            @click="newTermin()"
            >Neu</b-button
          >
        </v-col>
      </v-row>
      <v-row>
        <v-col>
          <v-btn-toggle
            v-model="ansichttoggle"
            class="float-left"
            color="deep-green accent-3"
            group
            dense
          >
            <v-btn value="0" @click="goto(day, 0, 0)">Tag</v-btn>
            <v-btn value="1" @click="goto(day, 1, 0)">Woche</v-btn>
            <v-btn value="2" @click="goto(day, 2, 0)">Monat</v-btn>
            <v-btn value="3" @click="goto(day, 3, 0)">Jahr</v-btn>
          </v-btn-toggle>
        </v-col>
      </v-row>

      <virtual-list
        style="height: 1060px; overflow-y: auto"
        :data-key="'id'"
        :keeps="GetCountItem()"
        :data-sources="Days"
        :data-component="daycomponent"
      >
        <!-- <b-card  v-bind:key="item.date"  v-for="item in Days "   >
        <b-card-header
          v-bind:class="getClass(item)"
        >{{item.strdate + (item.holiday ? ' ' + item.holiday : '' ) }}</b-card-header>

        <v-list-item
          @click="edit(birth.base_id)"
          v-for="birth in item.birthdays"
          v-bind:key="birth.id"
        >
          <v-list-item-avatar>
            <v-img aspect-ratio="1.7" max-width="15" contain left v-if="birth.gif" :src="birth.gif"></v-img>
          </v-list-item-avatar>

          <v-list-item-content>
            <v-list-item-title v-text="birth.titel"></v-list-item-title>
          </v-list-item-content>
        </v-list-item>

        <v-list-item @click="edit(wh.Id)" v-for="wh in item.whatsups" v-bind:key="wh.Id">
          <v-list-item-avatar>
            <v-img
              aspect-ratio="1.7"
              :max-width="getgifwidth(wh)"
              contain
              left
              v-if="wh.Gif"
              :src="wh.Gif"
            ></v-img>
          </v-list-item-avatar>

          <v-list-item-content >
            <v-list-item-title v-bind:class="getWhatsupClass(wh)"  v-text="wh.Titel"></v-list-item-title>
          </v-list-item-content>
        </v-list-item>

        <v-list-item
          @click="edit(apps.base_id)"
          v-for="apps in item.appointments"
          v-bind:key="apps.id"
        >
          <v-list-item-avatar>
            <v-img
              aspect-ratio="1.7"
              :max-width="getgifappswidth(apps)"
              contain
              left
              v-if="apps.gif"
              :src="apps.gif"
            ></v-img>
          </v-list-item-avatar>

          <v-list-item-content  >
            <v-list-item-title v-bind:class="getAppointmentClass(apps)" >{{apps.titel}} {{apps.zeit}} {{apps.ort}}</v-list-item-title>
          </v-list-item-content>
        </v-list-item>
      </b-card> -->
      </virtual-list>
    </v-container>
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue } from "vue-property-decorator";
import {
  IInfo,
  IDay,
  IWhatsup,
  Iappointment,
  IStrDetailValue,
} from "@/Services/Interfaces";
import store from "../store";
import {
  globalInfoService,
  globalReceiveDetailsService,
  globalWhatsUpService,
  globalAppointmentService,
} from "../Services/GlobalService";
import { dataService } from "../Services/DataServices";
import router from "../router";
import { InfoType } from "../Services/enums";
import * as VirtualList from "vue-virtual-scroll-list";
import Day from "./Day.vue";

@Component({ components: { "virtual-list": VirtualList, Day } })
export default class Calender extends Vue {
  title: string;
  day: string;
  dayinit: string;
  ansicht: string;
  vorzurück: any;
  ansichttoggle: any;
  direction: number;
  private _model: IStrDetailValue;
  

  constructor() {
    super();
    this.name = "days";
    this.model = <IStrDetailValue>{};
    
    this.Days = new Array<IDay>();

    this.title = "";
    this.dayinit = "";
    this.ansicht = "0";
    this.vorzurück = 2;
    this.ansichttoggle = 1;
    this.direction = 0;
    this.day = new Date().toString();
    this._model = <IStrDetailValue>{};
  }

  name: string;
  get model() {
    return this._model;
  }

  set model(value: IStrDetailValue) {
    this._model = value;
  }

  get Days(): IDay[] {
    return store.getters.days;
  }

  set Days(days: IDay[]) {
    store.commit("days", days);
  }

  getgifappswidth(wh: Iappointment): number {
    if (!wh.gif) return 0;
    return wh.gif.toLowerCase().endsWith("png") ||
      wh.gif.toLowerCase().endsWith("gif")
      ? 15
      : 75;
  }

  getgifwidth(wh: IWhatsup): number {
    if (!wh.Gif) return 0;
    return wh.Gif.toLowerCase().endsWith("png") ||
      wh.Gif.toLowerCase().endsWith("gif")
      ? 15
      : 75;
  }
  newTermin(): void {
    router.push("/dyn/0/create/Termine");
  }

  goto(day: string, ansicht: string, direction: number): void {
    router.push("/days/" + this.dayinit + "/" + ansicht + "/" + direction);
  }
  go(step: number): void {
    this.direction = this.direction + step;
    this.goto(this.day, this.ansichttoggle, this.direction);
  }

  edit(e: number): void {
    router.push("/dyn/" + e + "/update/termine");
  }

  getWhatsupClass(item: IWhatsup) {
    var thisclass = "   ";
    if (item.crud == "update") return "alert alert-info";
    return thisclass;
  }

  getAppointmentClass(item: Iappointment) {
    var thisclass = "   ";
    if (item.ergebnis == "abgesagt") return "alert alert-warning";
    if (item.ergebnis == "wunderbar") return "alert alert-primary";
    if (item.crud == "update") return "alert alert-info";
    return thisclass;
  }

  getClass(item: IDay): string {
    var thisclass = " rounded small  ";
    if (item.istoday) return thisclass + " alert alert-success";
    if (item.holiday) return thisclass + " holiday ";
    if (item.weekend) return thisclass + " weekend ";

    return thisclass;
  }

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
  }

  created(): void {
    globalWhatsUpService.getMessage().subscribe((ws) => {
      try {
        ws.forEach((w) => {
          this.Days.forEach((day) => {
            var index =
              day.whatsups == undefined
                ? -1
                : day.whatsups.findIndex((g) => g.Id === w.Id);

            if (index > -1) {
              w.crud = "update";
              day.whatsups[index] = w;

              // console.debug("update " + JSON.stringify(w) );
            } else {
              var daydate = new Date(day.date);
              daydate.setHours(0, 0, 0, 0);
              var verdate = new Date(w.Verdate);
              verdate.setHours(0, 0, 0, 0);

              if (verdate == daydate) {
                w.crud = "create";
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
          msg: "Aktualisierung geht nicht -> Whatsup..",
          error: e,
        });
      }
    });

    globalAppointmentService.getMessage().subscribe((termine) => {
      try {
        if (!this.Days) return;
        termine.forEach((w) => {
          var day = this.Days.filter((t) => t.date == w.date)[0] as IDay;
          if (!day) return;
          var index = day.appointments.findIndex(
            (g) => g.base_id === w.base_id
          );

          if (index > -1) {
            if (w.crud == "delete") {
              //day.appointments.splice(index, 1);
              Vue.delete(day.appointments, index);
            } else {
              //day.appointments[index] = w;
              Vue.set(day.appointments, index, w);
            }
            // console.debug("update " + JSON.stringify(w) );
          } else {
            if (!w.crud || w.crud == "create") {
              day.appointments.unshift(w);
            }
          }
        });
      } catch (e) {
        globalInfoService.sendMessage(<IInfo>{
          msg: "Termin updaten ging nicht",
          error: e,
        });
      }
    });
  }

  mounted() {
    this.dayinit = this.$route.params.day;
    this.ansicht = this.$route.params.ansicht;
    var direction = Number(this.$route.params.direction);

    this.load(this.dayinit, this.ansicht, direction);
  }

  data() {
    return {
      day: this.dayinit,      
      direction: 0,
      daycomponent: Day,
    };
  }

  load(day: string, ansicht: string, direction: number) {
    if (Number(ansicht) > 1) {
      globalInfoService.sendMessage(<IInfo>{
        type: InfoType.loading,
      });
    }

    dataService.InitbyToken(store.getters.user.token);
    var url = "Service/GetKalender/" + day + "/" + ansicht + "/" + direction;
    dataService.InitbyToken(store.getters.user.token);
    dataService.get<IDay[]>(url).then(
      (g) => {
        globalInfoService.sendMessage(<IInfo>{
          type: InfoType.finished,
        });

        this.Days = g;
        this.direction = direction;
        this.ansichttoggle = ansicht;
        this.$route.params.day = day;
        this.$route.params.ansicht = ansicht;
      },
      (e) => {
        globalInfoService.sendMessage(<IInfo>{
          msg: "Getting details for days",
          error: e,
        });
      }
    );
  }
}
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
