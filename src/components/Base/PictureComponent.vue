<template>
  <div v-if="basecomponent && basecomponent.canShow(thismodel)">
    <q-carousel
      :infinite="IsMultiPictures()"
      v-model="currentPicture"
      transition-prev="scale"
      thumbnails
      transition-next="scale"
      :ref="'ref' + thismodel.id.toString()"
      center
      swipeable
      animated
      autoplay
      control-color="white"
      padding
      arrows
    >
      <q-carousel-slide
        center
        :name="item.link"
        v-on:click="doDiashow()"
        v-for="item in medias"
        :key="item.link"
        width="15rem"
        reverse-transition="fade"
        transition-show="jump-in"
      >
        <q-img center :src="getPicture(item)" width="14rem" />
      </q-carousel-slide>
    </q-carousel>
  </div>
</template>

<script lang="ts">
import {
  IStrDetailValue,
  IMedia,
  IMediaDynamic,
  IInfo,
} from '../../Services/Interfaces';
import {
  globalUpdateMediaService,
  globalUpdateDetailService,
  globalInfoService,
} from '../../Services/GlobalService';

import ActionComponent from './ActionComponent.vue';
import router from 'src/router';

import { defineComponent, inject, reactive, ref } from 'vue';
import BaseSubComponent from './BaseSubComponent';
import { dataService } from 'src/Services/DataServices';
import store from 'src/store/store';

export default defineComponent({
  components: { ActionComponent },
  name: 'PictureComponent',
  props: {
    model: { default: <IStrDetailValue>{} },
    showAction: { default: false },
    modus: { default: 'noedit' },
  },
  setup(props) {
    const basecomponent = inject('BaseSubComponent') as BaseSubComponent;
    if (basecomponent == undefined) {
      new Error('Bassubcomponent not registered');
    }

    const thismodel = ref({ ...props.model });

    const linkadd = ref(<IMediaDynamic>{});

    const canAction = ref(false);
    const medias = ref(new Array<IMedia>());

    return {
      thismodel,

      linkadd,
      canAction,
      basecomponent,
      currentPicture: ref(null),
      medias,
    };
  },

  computed: {
    thismedias() {
      return this.medias;
    },
  },
  mounted() {
    this.load();
  },

  methods: {
    load() {
      dataService.InitbyToken(store.getters.user.token);
      var url = 'Service/GetMedias/' + this.model.base_id;
      dataService.get<IMedia[]>(url).then(
        (g) => {
          this.medias = g.filter(
            (t) => t.typ && t.typ.toLowerCase() == 'picture'
          );
        },
        (e) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Bilder und Videos laden ging nicht...',
            error: e,
          });
        }
      );
    },
    IsMultiPictures(): boolean {
      return this.medias.length > 1;
    },

    getPicture(item: IMedia): any {
      try {
        var image = new URL(
          item.link +
            (this.linkadd != undefined &&
            this.linkadd.id == item.id &&
            this.linkadd.query != undefined
              ? this.linkadd.query
              : ''),
          import.meta.url
        ).href;
        return image;
      } catch (e) {
        return item.link;
      }
    },

    doDiashow(): void {
      router.push('/gallery/' + this.thismodel.base_id);
      //var url =      "//stefhorst.de/Diashow.html?imageurl=../images/jpg/" +     this.thismodel.base_id;
      // window.open(url, "diashow");
    },

    onUpdate(model: any) {
      if (this.basecomponent.canUpdate(model)) {
        {
          globalUpdateDetailService.sendMessage(model);
        }
      }
    },
  },

  created() {
    globalUpdateMediaService.getMessage().subscribe((t) => {
      var add = t.media as IMediaDynamic;
      add.query = '?' + new Date().getMilliseconds().toString();
      this.lxinkadd = add;
    });
  },
});
</script>
