<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable vue/no-unused-components -->
<template>
  <div>
    <Titel title="Gallery"></Titel>
    <q-carousel fullscreen
      v-if="thismedias != undefined && thismedias.length > 0"
      infinite
      v-model="currentPicture"

      transition-prev="scale"
      :thumbnails="thismedias.length > 4"
      center
      swipeable
      animated
      autoplay
      padding
      arrows
    >
      <q-carousel-slide
        center
        :name="item"
        v-for="item in thismedias"
        style="width: 100%; overflow: auto"
        :key="item"

        reverse-transition="fade"
        transition-show="jump-in"
      >
      <q-img
      fit="scale-down"
      :ratio="16/9"
      :src="item" ></q-img>
      </q-carousel-slide>
    </q-carousel>
    <div v-if="thismedias == undefined || thismedias.length == 0">
      Kein Bild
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
import { defineComponent, reactive, ref } from 'vue';
import Titel from 'src/components/Titel.vue';

export default defineComponent({
  components: { Titel },
  name: 'Gallery',
  setup: () => {
    var pictures = ref(new Array<IPicture>());

    return {
      pictures,
      thiscarousel: ref(null),
      currentPicture: ref(null),
    };
  },
  computed: {
    thismedias(): string[] {
      return this.pictures != undefined && this.pictures.length > 0
        ? this.pictures[0].bilder
        : [];
    },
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
