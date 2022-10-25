
<template>
  <div class="days">   
      <b-card  v-bind:key="source.id"   >
        <b-card-header
          v-bind:class="getClass(source)"
        >{{source.strdate + (source.holiday ? ' ' + source.holiday : '' ) }}</b-card-header>

        <v-list-item
          @click="edit(birth.base_id)"
          v-for="birth in source.birthdays"
          v-bind:key="birth.id"
        >
          <v-list-item-avatar>
            <v-img aspect-ratio="1.7" max-width="15" contain left v-if="birth.gif" :lazy-src="birth.gif"></v-img>
          </v-list-item-avatar>

          <v-list-item-content>
            <v-list-item-title v-text="birth.titel"></v-list-item-title>
          </v-list-item-content>
        </v-list-item>

        <v-list-item @click="edit(wh.Id)" v-for="wh in source.whatsups" v-bind:key="wh.Id">
          <v-list-item-avatar>
            <v-img
              aspect-ratio="1.7"
              :max-width="getgifwidth(wh)"
              contain
              left
              v-if="wh.Gif"
              :lazy-src="wh.Gif"
            ></v-img>
          </v-list-item-avatar>

          <v-list-item-content >
            <v-list-item-title v-bind:class="getWhatsupClass(wh)"  v-text="wh.Titel"></v-list-item-title>
          </v-list-item-content>
        </v-list-item>

        <v-list-item
          @click="edit(apps.base_id)"
          v-for="apps in source.appointments"
          v-bind:key="apps.id"
        >
          <v-list-item-avatar>
            <v-img
              aspect-ratio="1.7"
              :max-width="getgifappswidth(apps)"
              contain
              left
              v-if="apps.gif"
              :lazy-src="apps.gif"
            ></v-img>
          </v-list-item-avatar>

          <v-list-item-content  >
            <v-list-item-title v-bind:class="getAppointmentClass(apps)" >{{apps.titel}} {{apps.zeit}} {{apps.ort}}</v-list-item-title>
          </v-list-item-content>
        </v-list-item>
      </b-card>
        
      
  </div>
</template>

<script lang="ts">
import router from "@/router";
import { Iappointment, IDay, IWhatsup } from "@/Services/Interfaces";
import { Component, Prop, Vue } from "vue-property-decorator";



@Component

export default class Day extends Vue {
  
  day: string;
  dayinit: string;
  ansicht: string;
  vorzurück: any;
  ansichttoggle: any;
  direction: number;
  
  

  constructor() {
    super();
    this.name = "days";
  
    this.dayinit = "";
    this.ansicht = "0";
    this.vorzurück = 2;
    this.ansichttoggle = 1;
    this.direction = 0;
    this.day = new Date().toString();
    
  }

  name: string;
  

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

 getWhatsupClass(item : IWhatsup )
  {
    var thisclass = "   ";
    if (item.crud == "update") return "alert alert-info";
    return thisclass;
  }

  getAppointmentClass(item : Iappointment )
  {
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

  created(): void {
    
  }

  mounted() {
    
  }

 @Prop()
  source: IDay|undefined;

  data() {
    return {
      day: this.dayinit,    
      direction: 0,      
    };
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
