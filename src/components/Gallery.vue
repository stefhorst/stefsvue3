<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable vue/no-unused-components -->
<template>
  <div>
    <Titel title="Gallery"></Titel>

    <q-carousel
      :infinite="true"
      v-for="item in pictures"
      :key="item.base_id"
      :model-value="thiscarousel"
      transition-prev="scale"
      thumbnails
      transition-next="scale"
      center
      swipeable
      animated
      autoplay
      control-color="green"
      padding
      arrows
    >
      <q-carousel-slide
        center
        :name="bild"
        v-for="bild in item.bilder"
        :key="bild"
        :img-src="getPicture(bild)"
        reverse-transition="fade"
        transition-show="jump-in"
      >
        <q-img center :src="(bild)" />
      </q-carousel-slide>
    </q-carousel>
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
    };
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
