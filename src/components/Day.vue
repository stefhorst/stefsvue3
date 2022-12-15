<template>
  <div class="days">
    <q-card v-bind:key="source.id">
      <q-card-section v-bind:class="getClass(source)"
        >{{ source.strdate + (source.holiday ? ' ' + source.holiday : '') }}
      </q-card-section>

      <q-list>
        <q-item
          clickable
          @click="edit(birth.base_id)"
          v-for="birth in source.birthdays"
          v-bind:key="birth.base_id"
        >
          <q-item-section avatar>
            <q-avatar v-if="birth.gif">
              <q-img
                aspect-ratio="1.7"
                max-width="15"
                contain
                left
                :src="birth.gif"
              ></q-img>
            </q-avatar>
          </q-item-section>
          <q-item-label><span v-html="birth.titel"></span></q-item-label>
        </q-item>

        <q-item
          clickable
          @click="edit(whatsup.Id)"
          v-for="whatsup in source.whatsups"
          v-bind:key="whatsup.Id"
        >
          <q-item-section avatar>
            <q-avatar v-if="whatsup.Gif">
              <q-img
                aspect-ratio="1.7"
                max-width="15"
                contain
                left
                :src="whatsup.Gif"
              ></q-img>
            </q-avatar>
          </q-item-section>
          <q-item-label v-bind:class="getWhatsupClass(whatsup)"
            ><span v-html="whatsup.Titel"></span
          ></q-item-label>
        </q-item>

        <q-item
        v-bind:class="getAppointmentClass(apps)"
          clickable
          @click="edit(apps.base_id)"
          v-for="apps in source.appointments"
          v-bind:key="apps.base_id"
        >
          <q-item-section avatar>
            <q-avatar v-if="apps.gif">
              <q-img
                aspect-ratio="1.7"
                :max-width="getgifappswidth(apps)"
                contain
                left
                :src="apps.gif"
              ></q-img>
            </q-avatar>
          </q-item-section>
          <q-item-label
            >
            <span
              >{{ apps.titel }} {{ apps.zeit }} {{ apps.ort }}</span
            ></q-item-label
          >
        </q-item>
      </q-list>

      <!--
      <v-list-item
        @click="edit(wh.Id)"
        v-for="wh in source.whatsups"
        v-bind:key="wh.Id"
      >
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

        <v-list-item-content>
          <v-list-item-title
            v-bind:class="getWhatsupClass(wh)"
            v-text="wh.Titel"
          ></v-list-item-title>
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

        <v-list-item-content>
          <v-list-item-title v-bind:class="getAppointmentClass(apps)"
            >{{ apps.titel }} {{ apps.zeit }} {{ apps.ort }}
          </v-list-item-title>
        </v-list-item-content>
      </v-list-item> -->
    </q-card>
  </div>
</template>

<script lang="ts">
import { QCard } from 'quasar';
import router from 'src/router';
import { Iappointment, IWhatsup, IDay } from 'src/Services/Interfaces';
import { defineComponent, ref } from 'vue';

export default defineComponent({
  name: 'day',

  props: {
    day: { default: <IDay>{} },
    index: { default: -1 },
  },

  setup(props) {
    //const model = ref(<IStrDetailValue>{});

    const dayinit = ref('');
    const ansicht = ref(0);
    const vorzurück = ref(2);
    const ansichttoggle = ref(1);
    const direction = ref(0);
    const source = ref(props.day);
    return {
      source,
      dayinit,
      ansicht,
      vorzurück,
      ansichttoggle,
      direction,
    };
  },

  methods: {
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

    goto(day: string, ansicht: number, direction: number): void {
      router.push('/days/' + this.dayinit + '/' + ansicht + '/' + direction);
    },
    go(step: number): void {
      this.direction = this.direction + step;
      this.goto(this.day, this.ansichttoggle, this.direction);
    },

    edit(e: number): void {
      router.push('/dyn/' + e + '/update/termine');
    },

    getWhatsupClass(item: IWhatsup) {
      var thisclass = '   ';
      if (item.crud == 'update') return 'alert alert-info';
      return thisclass;
    },

    getAppointmentClass(item: Iappointment) {
      var thisclass = '   ';
      if (item.ergebnis == 'schlecht') return 'bg-red-3';
      if (item.ergebnis == 'abgesagt') return 'bg-warning';
      if (item.ergebnis == 'verschoben') return 'bg-amber-3';
      if (item.ergebnis == 'wunderbar') return 'bg-green-2';
      if (item.crud == 'update') return 'alert alert-info';
      return thisclass;
    },

    getClass(item: IDay): string {
      var thisclass = ' rounded small  ';
      if (item.istoday) return thisclass + 'bg-green-2';
      if (item.holiday) return thisclass + ' holiday ';
      if (item.weekend) return thisclass + ' weekend ';

      return thisclass;
    },
  },
});
</script>

<style scoped>
.holiday {
  background: rgb(211, 240, 187);
}

.weekend {
  background: rgb(216, 222, 230);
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
