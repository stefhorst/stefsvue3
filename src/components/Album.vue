<!-- eslint-disable quotes -->

<template>
  <div class="q-pa-md">
    <Titel :title="title" style="text-align: center"></Titel>
    <div class="row q-pa-xs">
      <div class="col-4">
        <q-btn @click="go(-1)" class="cursor-pointer q-px-xs q-py-xs bg-green-1^"  >
           <q-tooltip >
              Zurück
            </q-tooltip>
          <q-avatar size="30px">
            <img :src="getZurueckImage()" />
          </q-avatar>
        </q-btn>

        <q-btn @click="go(1)" class="cursor-pointer q-pa-xs q-px-xs q-py-xs bg-green-1^">
            <q-tooltip >
              Witer
            </q-tooltip>
          <q-avatar size="30px">
            <img :src="getVorImage()" />
          </q-avatar>
        </q-btn>
      </div>
      <div class="col">

      </div>
      <div class="col-3">
      </div>
      <div class="col-2">
      </div>
    </div>

    <q-virtual-scroll :virtual-scroll-horizontal="false" :style="stylevirtuell" :key="'id'" :items="Album" separator
      v-slot="{ item, index }">

      <div class="row q-pa-qs wrap">
        <div class="col-6">
          <q-carousel v-model="currentPictures[index]" :autoplay="item.medias.length > 1" :key="index" infinite arrows
            :style="fullscreens[index] ? '' : 'overflow: auto; height: 25vH; width: 100%'"
            :navigation="!fullscreens[index]">


            <q-carousel-slide :name="alb" v-for="alb in item.medias.filter(f => f.typ == 'picture')"
              :key="item.id + index" reverse-transition="fade" :ratio="0" transition-show="jump-in">

              <q-img spinner-color="success" loading="lazy" :src="getPicture(alb.link)"
                :fit="fullscreens[index] ? 'cover' : 'fill'"></q-img>
            </q-carousel-slide>

            <q-carousel-slide :name="alb+'video'" v-for="alb in item.medias.filter(f => f.typ == 'video')"
              :key="item.id + index + 'video'">
              <q-video class="absolute-full" :src="alb.link" />
              </q-carousel-slide>

              <template v-slot:control>
                <q-carousel-control position="bottom-right" :offset="[18, 18]" :key="index">
                  <q-btn push round dense color="white" text-color="primary"
                    :icon="fullscreens[index] ? 'fullscreen_exit' : 'fullscreen'"
                    @click="fullscreens[index] = !fullscreens[index]" />
                </q-carousel-control>
              </template>
          </q-carousel>

          <div v-if="pictures(item.medias).length == 0">
            Kein Bild, wirklich schade !
          </div>
        </div>
        <div class="col-6">
          <q-item-label>{{ item?.strdate }}</q-item-label>
          <q-item-label>{{ item?.text }}</q-item-label>
          <q-item-label>{{ item?.ort }}</q-item-label>
          <q-btn text-color="blue-8" class=" bg-grey-1 full-width relative-position bottom" @click="gotoLink(item)">{{
            item?.titel }}</q-btn>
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
      horizontal: ref(false),
      ansicht, direction,
      Album,
    };
  },

  computed: {
    stylevirtuell:
    {
      get(): string {
        return this.horizontal && this.horizontal == true ? '' : 'max-height: 95vh';
      },
      set(value: string) {
        //
      },
    },
  },

  methods: {

    go(step: number): void {
      this.direction = this.direction + step;
      this.load(this.dayinit, this.ansichttoggle, this.direction);
    },
    getZurueckImage() {
      return new URL('../assets/zurueck.png', import.meta.url).href;
    },
    getVorImage(): any {
      return new URL('../assets/vor.png', import.meta.url).href;
    },
    gotoLink(item: any) {
      var url = '/dyn/' + item.base_id + '/update/' + item.typ;
      router.push({ path: url, force: true });
    },

    pictures(alb: IMedia[]): IMedia[] {
      var result = alb.filter(m => m.typ == 'picture');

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
            f.medias.find(l => l.link &&
              l.id != "notfound"));

          for (let index = 0; index < this.Album.length; index++) {
            this.currentPictures[index] = this.Album[index];
            this.fullscreens[index] = false;
          }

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
