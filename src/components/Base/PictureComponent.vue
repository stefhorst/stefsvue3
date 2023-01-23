<template>
  <div
    style="width: 100%"
    v-if="baseCompService && baseCompService.canShow(thismodel)"
  >
    <q-carousel
      v-if="IsMultiPictures()"
      infinite
      v-model="currentPicture"
      transition-prev="scale"
      transition-next="scale"
      :ref="'ref' + thismodel.id.toString()"
      center
      swipeable
      animated
      autoplay
      control-color="white"
      padding
      height="15rem"
      arrows
    >
      <q-carousel-slide
        class="img-responsive"
        :ratio="0"
        :name="item.link"
        v-on:click="doDiashow()"
        v-for="item in thismedias"
        :key="item.link"
        style="width: 15rem"
        :img-src="item.link"
        reverse-transition="fade"
        transition-show="jump-in"
      >
      </q-carousel-slide>
    </q-carousel>
    <q-img
      style="width: 20rem"
      v-if="thismedias && thismedias.length == 1"
      :src="getPicture(thismedias[0])"
    />
    <div class="text-blue-3" v-if="!thismedias || thismedias.length == 0">
      Kein Bild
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
import { dataService } from 'src/Services/DataServices';
import store from 'src/store/store';

export default defineComponent({
  components: { ActionComponent },
  name: 'PictureComponent',
  emits: ["onModelChanged","childRefs"],
  props: {
    model: { default: <IStrDetailValue>{} },
    showAction: { default: false },
    modus: { default: 'noedit' },
  },
  watch: {
    model(changedModel, old) {
      this.load();
    },
  },
  setup(props) {
    const baseCompService = inject(
      'BaseSubComponentService'
    ) as BaseSubComponentService;
    if (baseCompService == undefined) {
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
      baseCompService,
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
    this.$emit('childRefs', <IRef>{ ref: this.$refs['ref' + this.model.id.toString()], id: this.model.id });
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
            msg: 'Bilder oder Videos laden ging nicht...',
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
