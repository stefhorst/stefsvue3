<!-- eslint-disable quotes -->

<template>
  <div class="q-pa-md">
    <Titel :title="title" style="text-align: center"></Titel>
    <q-virtual-scroll :virtual-scroll-horizontal="false" :style="stylevirtuell" :key="'id'"
     :items="Album" separator  v-slot="{ item, index }">

     <q-carousel v-model="currentPictures[index]" :autoplay="true" :key="index"
        :style="fullscreens[index] ? '' : 'overflow: auto; height: 25vH;'" :navigation="!fullscreens[index]" swipeable>
        <q-carousel-slide   :name="alb" v-for="alb in pictures(item.medias)" :key="alb">
          <q-img
          loading="lazy" spinner-color="primary"
          :src="getPicture(alb)" :fit="fullscreens[index] ? 'cover' : 'fill'"></q-img>
        </q-carousel-slide>
        <template v-slot:control>
          <q-carousel-control position="bottom-right" :offset="[18, 18]" :key="index" >
            <q-btn push round dense color="white" text-color="primary"
              :icon="fullscreens[index] ? 'fullscreen_exit' : 'fullscreen'" @click="fullscreens[index] = !fullscreens[index]" />
          </q-carousel-control>
        </template>
      </q-carousel>

      <div v-if="pictures(item.medias).length == 0">
        Kein Bild, wirklich schade !
      </div>
      <q-btn class="text-color-blue bg-grey-1 full-width" @click="gotoLink(item)">{{ item?.titel }}</q-btn>

      <div class=" grid ">
         <div class="4">
          <q-item-label>{{ item?.strdate }}</q-item-label>
        </div>
        <div class="4">
          <q-item-label>{{ item?.text }}</q-item-label>
        </div>
        <div class="4">
          <q-item-label>{{ item?.ort }}</q-item-label>
        </div>
      </div>



    </q-virtual-scroll>
  </div>


</template>

<script lang="ts">
import {
  globalInfoService,
} from '../Services/GlobalService';
import { dataService } from '../Services/DataServices';
import router from '../router';

import { defineComponent, ref } from 'vue';
import store from 'src/store/store';
import { InfoType } from 'src/Services/enums';
import {
  IInfo,
  IAlbum,
  IMedia,
} from 'src/Services/Interfaces';
import Titel from 'src/components/Titel.vue';

export default defineComponent({
  name: 'Album',
  components: { Titel },

  setup: () => {

    var d = new Date();
    const startcalendar =
      d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();

    const title = ref('Album');
    const Album = ref(new Array<IAlbum>());
    const dayinit = ref(startcalendar);
    const ansicht = ref(0);
    const direction = ref(0);
    return {
      title,
      fullscreens: ref({}),
      currentPictures: ref<any>({}),
      dayinit,
      horizental: ref(false),
      ansicht, direction,
      Album,
    };
  },

   computed: {
  stylevirtuell:
    {
      get(): string {
        return this.horizontal == true ? '' : 'max-height: 95vh';
      },
      set(value: string) {
        //
      },
    },
  },

  methods: {

    gotoLink(item: any) {
      var url = '/dyn/' + item.base_id + '/update/' + item.typ;
      router.push({ path: url, force: true });
    },

    pictures(alb: IMedia[]): string[] {
      var result =  alb.filter(m => m.typ == 'picture' && m.id != 'notfound' ).map(f => f.link);

      for (let index = 0; index < result.length; index++) {
        this.currentPictures[index] = result[index];
        this.fullscreens[index] = false;
      }
      return result;
    },

    getPicture(bild: string): any {
      try {
        var image = new URL(bild, import.meta.url).href;
        return image;
      } catch (e) {
        return bild;
      }
    },

    load(day: string, ansicht: number, direction: number) {

      if (Number(ansicht) > 1) {
        globalInfoService.sendMessage(<IInfo>{
          type: InfoType.loading,
        });
      }

      dataService.InitbyToken(store.getters.user.token);
      var url = 'Service/GetAlbumAnsicht/' + day + '/' + ansicht + '/' + direction;
      dataService.InitbyToken(store.getters.user.token);


      dataService.get<IAlbum[]>(url).then(
        (g) => {
          globalInfoService.sendMessage(<IInfo>{
            type: InfoType.finished,
          });
          this.Album = g.filter(f => f.medias && f.medias.length > 0 &&
           f.medias.find(l=> l.link &&
           l.link.indexOf("notfound") == -1));
        },
        (e) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Getting details for Album',
            error: e,
          });
        }
      );
    }
  },



  created(): void {

  },


  mounted() {
    this.dayinit = this.$route.params.day.toString();
    this.ansicht = Number(this.$route.params.ansicht);
    var direction = Number(this.$route.params.direction);

    this.load(this.dayinit, this.ansicht, direction);
  }




})
</script>
