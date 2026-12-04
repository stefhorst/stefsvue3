<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable vue/no-unused-components -->
<template>
  <div>
    <Titel title="Gallery"></Titel>
    <div class="q-pa-qs" style="overflow: hidden;">
      <q-carousel v-if="thismedias != undefined && thismedias.length > 0" v-model="currentPicture"
        :style="fullscreen ? '' : 'overflow: auto; height: 90vH; '" :navigation="!fullscreen"  swipeable animated
        @click="picClicked = true"
        v-model:fullscreen="fullscreen" :autoplay="thismedias &&  thismedias.length > 2 && !picClicked">
        <q-carousel-slide  :name="item" v-for="item in thismedias" :key="item" reverse-transition="jump-out"
          transition-show="fade">
          <q-img :src="getPicture(item)" loading="lazy" class="" :style="picStyle" :fit="fullscreen ? 'cover': 'fill'" ></q-img>
        </q-carousel-slide>
        <template v-slot:navigation-icon="{   onClick, index }">
          <q-btn @click="onClick">
            <q-avatar size="56px" square>
              <img :src="thismedias[index]" />
            </q-avatar>
          </q-btn>
        </template>

        <template v-slot:control>
          <q-carousel-control position="bottom-right" :offset="[18, 18]">
            <q-btn push round dense color="white" text-color="primary"
              :icon="fullscreen ? 'fullscreen_exit' : 'fullscreen'" @click="fullscreen = !fullscreen" />
          </q-carousel-control>
        </template>
      </q-carousel>
      <div v-if="thismedias == undefined || thismedias.length == 0">
        Kein Bild, schade...
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { IPicture, IInfo, IAppControl } from '../Services/Interfaces';
import {
  globalInfoService,
  globalappcontrolService,
} from '../Services/GlobalService';
import { dataService } from '../Services/DataServices';
import store from 'src/store/store';
import { defineComponent, inject,  reactive, ref } from 'vue';
import Titel from 'src/components/Titel.vue';
import LoginViewModel from 'src/Services/LoginViewModel';

export default defineComponent({
  components: { Titel },
  name: 'Gallery',
  setup: () => {
    const picClicked = ref(false);
    var pictures = ref(new Array<IPicture>());
    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    return {
      pictures,
      thiscarousel: ref(null),
      currentPicture: ref<undefined | string>(undefined),
      fullscreen: ref(false),
      loginViewModel,
      picClicked
    };
  },
  computed: {
    thismedias(): string[] {
      var arr = new Array<string>();
      this.pictures.forEach(p => {
        arr = [...arr, ...p.bilder];
      })
      return arr;
    },
    picStyle(): string {
      return this.loginViewModel.isDesktop == true ? 'height: 100%; width: auto; display: block; margin: auto; ' : '';
    }
  },
  methods: {
    getPicture(bild: string): any {
      try {
        var image = new URL(bild, import.meta.url).href;
        return image;
      } catch (e) {
        return bild;
      }
    },
  },
  mounted() {
    var route = this.$route.params;

    if (route && route.base_id) {
      var baseid = Number(route.base_id);

      var url = 'Service/GetGalleryData/' + baseid;
      dataService.InitbyToken(store.getters.user.token);
      dataService.get<IPicture[]>(url).then(
        (g) => {
          this.pictures = g;
          this.currentPicture =  this.pictures && this.pictures.length > 0 && this.pictures[0].bilder.length > 0  ? this.pictures[0].bilder[0] : undefined;
          globalappcontrolService.sendMessage(<IAppControl>{
            searchmenuenabled: false,
          });
        },
        (e) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Getting details for pictures',
            error: e,
          });
        }
      );
    }
  },
});
</script>
