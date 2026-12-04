<template>
  <div style="width: 100%">
    <q-carousel v-if="IsMultiPictures()" infinite v-model="currentPicture"
      transition-prev="scale" transition-next="scale"
      :ref="'ref' + thismodel.id.toString()" center swipeable animated :autoplay="thismedias && thismedias.length > 1 && !picClicked"
      @click="picClicked = true"
      control-color="white" padding
      height="15rem" arrows>
      <q-carousel-slide class="img-responsive" :ratio="0" :name="item.link" v-on:click="doDiashow()"
        v-for="item in thismedias" :key="item.link" style="width: 15rem" :img-src="item.link" reverse-transition="fade"
        transition-show="jump-in">
      </q-carousel-slide>
    </q-carousel>
    <q-img loading="lazy"  style="width: 20rem" v-if="thismedias && thismedias.length == 1" :src="getPicture(thismedias[0])" />
    <div class="text-blue-3" v-if="!thismedias || thismedias.length == 0">
      Kein Bild ...
    </div>
  </div>
</template>

<script lang="ts">
import {
  IStrDetailValue,
  IMedia,
  IMediaDynamic,
  IInfo,
  IRef,
} from '../../Services/Interfaces';
import {
  globalUpdateMediaService,
  globalUpdateDetailService,
  globalInfoService,
} from '../../Services/GlobalService';

import ActionComponent from './ActionComponent.vue';
import router from 'src/router';

import { defineComponent, inject, reactive, ref } from 'vue';
import BaseSubComponentService from './BaseSubComponentService';

import store from 'src/store/store';
import MediaService from 'src/Services/MediaService';

export default defineComponent({
  components: { ActionComponent },
  name: 'PictureComponent',
  emits: ["onModelChanged", "childRefs"],
  props: {
    model: { default: <IStrDetailValue>{} },
    showAction: { default: false },
    modus: { default: 'noedit' },
  },

  setup(props) {
    const mediaservice = inject(
      'MediaService'
    ) as MediaService;
    const baseCompService = inject(
      'BaseSubComponentService'
    ) as BaseSubComponentService;
    if (baseCompService == undefined) {
      new Error('Bassubcomponent not registered');
    }

    const thismodel = ref({ ...props.model });

    const linkadd = ref(<IMediaDynamic>{});

    const canAction = ref(false);

    return {
      thismodel,
      mediaservice,
      linkadd,
      canAction,
      baseCompService,
      currentPicture: ref(null),
      picClicked: ref(false),
    };
  },

  computed: {
    thismedias() {
      return  store.getters.medias[this.model.base_id] == undefined  ? [] : store.getters.medias[this.model.base_id].filter(
            (t: IMedia) => t.typ && t.typ.toLowerCase() == 'picture');
    },
  },
  mounted() {
    this.loadMedias();
    this.$emit('childRefs', <IRef>{ ref: this.$refs['ref' + this.model.id.toString()], id: this.model.id });
  },

  methods: {
    loadMedias() {
      this.mediaservice.loadMedias(this.model.base_id);
    },
    IsMultiPictures(): boolean {
      return this.thismedias.length > 1;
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
    },

    onUpdate(model: any) {
      this.$emit('onModelChanged', model);
      if (this.baseCompService.canUpdate(model)) {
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
      this.linkadd = add;
    });
  },
});
</script>
