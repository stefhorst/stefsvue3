

<template>
  <div class="q-pa-md">
    <Titel :title="title" style="text-align: center"></Titel>
    <div class="row q-pa-xs">
      <div class="col-4">
        <q-btn @click="go(-1)" class="cursor-pointer q-px-xs q-py-xs bg-green-1^">
          <q-tooltip>
            Zurück
          </q-tooltip>
          <q-avatar size="30px">
            <img :src="getZurueckImage()" />
          </q-avatar>
        </q-btn>

        <q-btn @click="go(1)" class="cursor-pointer q-pa-xs q-px-xs q-py-xs bg-green-1^">
          <q-tooltip>
            Weiter
          </q-tooltip>
          <q-avatar size="30px">
            <img :src="getVorImage()" />
          </q-avatar>
        </q-btn>
      </div>
      <div class="col-2">
        <q-checkbox :label="'Quer'" :id="'check'" class="float-right" v-model="quer"></q-checkbox>
      </div>

      <div class="col-2">
        <q-checkbox @click="load(dayinit, ansicht, direction)" :label="'Alle'" :id="'check'" class="float-right"
          v-model="alle"></q-checkbox>
      </div>

      <div class="col" v-if="startDate && startDate != endDate">
        <span class=" text-blue-8 float-right ">
          {{ startDate }} - {{ endDate }}
        </span>
      </div>

    </div>

    <q-virtual-scroll :virtual-scroll-horizontal="false" :style="stylevirtuell" :key="'id'" :items="albums" separator
      v-slot="{ item, index }">

      <div v-bind:class="quer == true ? 'row q-pa-qs wrap' : 'q-pa-qs'">
        <div v-bind:class="quer ? 'col-6' : ''">
          <q-carousel v-model="currentPictures[index]" :autoplay="item.medias.length > 0 && !picClicked" :key="index"
            @click="gotoLink(item)"
            :infinite="cntpictures(item) > 1"
            :arrows="cntpictures(item) > 1" :style="getStyle(index)"
            :navigation="!fullscreens[index]">

            <q-carousel-slide :name="alb" v-for="(alb, albindex) in item.medias.filter(f => f.typ == 'picture')"
              :key="item.id + albindex" :ratio="getRatio"  >
               <q-img spinner-color="blue"    loading="lazy" :src="alb.link" class="img-responsive" style="height: 100%"

                :fetchpriority=" Number(albindex) < 2 ? 'high': 'low'"
                :fit="getFit(index)"></q-img>
            </q-carousel-slide>

            <q-carousel-slide :name="alb + 'video'" v-for="alb in item.medias.filter( (f: IMedia) => f && f.typ == 'movie')"
              :key="item.id + index + 'video'">
              <q-video class="absolute-full" :src="alb.link" />
            </q-carousel-slide>

            <template v-slot:control>
              <q-carousel-control position="bottom-right" :offset="[18, 18]" :key="index">
                <q-btn v-if="cntpictures(item) > 0" text-color="green-8" color="white" class=" q-pr-md q-pl-md  " rounded dense
                  push @click="doDiashow(item.base_id)">Diashow</q-btn>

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
        <div v-bind:class="quer ? 'col-6 vertical-middle' : ''">

          <q-item-label class="text-bold h6">{{ item?.strdate }}</q-item-label>
          <q-item-label> <span v-html="item.text"></span> </q-item-label>
          <q-item-label>{{ item?.ort }}</q-item-label>
          <q-btn text-color="blue-8" class="text-bold bg-grey-1 full-width relative-position bottom"
            @click="gotoLink(item)">{{
              item?.titel }}</q-btn>
        </div>

      </div>


    </q-virtual-scroll>
  </div>


</template>

<script  lang="ts">
import {
  globalInfoService,
} from '../Services/GlobalService';
import { dataService } from '../Services/DataServices';
import router from '../router';
import { useQuasar } from 'quasar'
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
props: {},
  setup: (props) => {

    const $q = useQuasar();

    const ismobile = ref($q.platform.is.mobile);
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
      ismobile,
      quer: ref(true),
      fullscreens: ref<Record<number, boolean>>({}),
      currentPictures: ref<any>({}),
      dayinit,
      horizontal: ref(false),
      alle: ref(false),
      ansicht, direction,
      Album,
      picClicked: ref(false),
    };
  },

  computed: {

    getRatio()
    {
        if (this.ismobile) {
          return 1;
        } else {
          return 1.7777
        }

    },

    albums()
    {

        return this.Album.filter(f => f.medias && f.medias.length > 0 &&
          f.medias.find(l => l.link &&
            l.id != "notfound")) as IAlbum[];

    },
    startDate()
    {
        try {

          if (this.albums.length == 0) return null;
          var result = Math.min(...this.albums.map(f => new Date(f.date).getTime()));
          if (result == 0) return null;
          return new Date(result).toLocaleDateString();
        } catch (e) {
          return null;
        }

    },
    endDate()
    {
        try {
          if (this.albums.length == 0) return null;
          var result = Math.max(...this.albums.map(f => new Date(f.date).getTime()));
          if (result == 0) return null;
          return new Date(result).toLocaleDateString();
        } catch (e) {
          return null;
        }
    },
    stylevirtuell()
    {
        return this.horizontal && this.horizontal == true ? '' : 'max-height: 195vh';
    }
  },

  methods: {

    gotoLink(item: any) {
      this.picClicked = true;
    },
    cntpictures(item: IAlbum): number {
      var alb = this.albums.find(f => item && f.base_id == item.base_id);
      if (!alb ) return 0;
      return alb.medias.filter(m => m.typ == 'picture').length;

    },
    cntmovies(item: IAlbum): number {
      var alb = this.albums.find(f => item && f.base_id == item.base_id);
      if (!alb ) return 0;
      return alb.medias.filter(m => m.typ == 'movie').length;

    },
    getFit(index: number): any {
      if (this.ismobile) {
        return this.fullscreens[index] ? 'cover' : 'fill';
      } else {
        return this.fullscreens[index] ? 'cover' : 'scale-down';
      }
    },
    /*funktioniert*/
    getStyle(index: number) {
      if (this.ismobile) {

        //sehr gut
        return this.fullscreens[index] ? '' :
          (this.quer ? 'overflow: auto; height: 30vH; width: 100%' :
            'overflow: auto; width: 100%')

      } else {

        return this.fullscreens[index] ? '' :
          (this.quer ? 'overflow: auto; width: 100%;' :
            'overflow: auto; height: 60vH;  ')
      }
    },

    go(step: number): void {
      this.direction = (Number(this.direction) + step);
      router.push('/album/' + this.dayinit + '/' + this.ansicht + '/' + this.direction + "/" + this.horizontal.toString());
      this.load(this.dayinit, this.ansicht, this.direction);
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
    doDiashow(baseid: number): void {
      router.push('/gallery/' + baseid);
    },

    load(day: string, ansicht: number, direction: number) {

      if (Number(ansicht) > 0) {
        globalInfoService.sendMessage(<IInfo>{
          type: InfoType.loading,
        });
      }

      this.dayinit = day;
      this.ansicht = ansicht;
      this.direction = direction;
      dataService.InitbyToken(store.getters.user.token);
      var url = 'Service/GetAlbumAnsicht/' + day + '/' + ansicht + '/' + direction + "/" + this.alle+ '?id=' + new Date().getMilliseconds();
      dataService.InitbyToken(store.getters.user.token);

      dataService.get<IAlbum[]>(url).then(
        (g) => {
          globalInfoService.sendMessage(<IInfo>{
            type: InfoType.finished,
          });
          this.Album = g;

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



  mounted() {
    this.dayinit = this.$route.params.day.toString();
    this.ansicht = Number(this.$route.params.ansicht);
    var direction = Number(this.$route.params.direction);

    this.load(this.dayinit, this.ansicht, direction);
  }

})
</script>
