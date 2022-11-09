<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable vue/no-unused-components -->
<template>
  <div>
    <b-row>
      <b-col>
        <b-form-group>
          <b-button
            class="float-left sm"
            variant="outline-primary"
            pill
            v-on:click="$router.go(-1)"
            >Zurück</b-button
          >
        </b-form-group>
      </b-col>
      <b-col>
        <h3>Gallery</h3>
      </b-col>
    </b-row>

    <v-carousel
      height="auto"
      v-for="item in pictures"
      v-bind:key="item.base_id"
      cycle
      light
      :prev-icon="true"
      :next-icon="true"
      show-arrows
      hide-delimiter-background
      show-arrows-on-hover
    >
      <v-carousel-item
        v-for="(bild, i) in item.bilder"
        :key="i"
        reverse-transition="slide"
        transition="slide"
      >
        <v-card>
          <v-card-title>{{ item.titel }}</v-card-title>
          <v-card-subtitle>{{ item.ort + ' ' + item.datum }}</v-card-subtitle>
          <v-card-text>{{ item.beschreibung }}</v-card-text>
          <v-img
            aspect-ratio="1.7"
            height="75vH"
            contain
            center
            class="white--text align-end"
            :lazy-src="bild"
          ></v-img>
        </v-card>
      </v-carousel-item>
    </v-carousel>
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
import { defineComponent, ref, onMounted } from 'vue';

export default defineComponent({
  name: 'Gallery',
  setup: (props, context) => {
    const route = context.root.$route;
    var pictures = ref(new Array<IPicture>());

    onMounted(() => {
      if (route.params && route.params.base_id) {
        var baseid = Number(route.params.base_id);

        var url = 'Service/GetGalleryData/' + baseid;
        dataService.InitbyToken(store.getters.user.token);
        dataService.get<IPicture[]>(url).then(
          (g) => {
            pictures.value = g;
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
    });
    return {
      pictures,
    };
  },
});
/*


import { IPicture, IInfo, IAppControl } from "../Services/Interfaces";

import {
  globalInfoService,
  globalappcontrolService
} from "../Services/GlobalService";
import { dataService } from "../Services/DataServices";
import store from 'src/store/store';

@Component
export default class Gallery extends Vue {
  constructor() {


    this.pictures = new Array<IPicture>();
  }

  pictures: IPicture[];

  data() {
    return {
      pictures: []
    };
  }

  mounted() {
    if (this.$route.params && this.$route.params.base_id) {
      var baseid = Number(this.$route.params.base_id);

      var url = "Service/GetGalleryData/" + baseid;
      dataService.InitbyToken(store.getters.user.token);
      dataService.get<IPicture[]>(url).then(
        g => {
          this.pictures = g;
          globalappcontrolService.sendMessage(<IAppControl>{
            searchmenuenabled: false
          });
        },
        e => {
          globalInfoService.sendMessage(<IInfo>{
            msg: "Getting details for pictures",
            error: e
          });
        }
      );
    }
  }
}

*/
</script>
