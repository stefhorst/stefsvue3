<template>
  <div class="row" style="height: 10rem">
    <q-carousel
      v-if="getMedias().length > 1"
      :ref="'ref' + thismodel.id.toString()"
      style="height: 20rem"
      animated
      v-model="currentmovie"
    >
      <q-carousel-slide
        :name="item.name"
        v-for="item in getMedias()"
        :key="getMovie(item)"
      >
        <q-video class="absolute-full" :src="item.link" />
      </q-carousel-slide>
    </q-carousel>
    <q-video
      class="fit"
      style="height: 15rem"
      v-if="getMedias().length == 1"
      :src="getMovie(getMedias()[0])"
    />
  </div>
</template>

<script lang="ts">
import { IStrDetailValue, IMedia, IInfo, IRef } from '../../Services/Interfaces';
import {
  globalInfoService,
  globalUpdateDetailService,
} from '../../Services/GlobalService';
import { defineComponent, inject, ref } from 'vue';
import BaseSubComponentService from './BaseSubComponentService';
import { dataService } from 'src/Services/DataServices';
import store from 'src/store/store';

export default defineComponent({
  name: 'MovieComponent',
  emits:["childRefs"],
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

    const canAction = ref(false);
    const medias = ref(new Array<IMedia>());

    return {
      thismodel,
      currentmovie: ref(null),
      canAction,
      baseCompService,

      medias,
    };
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
            (t) => t.typ && t.typ.toLowerCase() == 'movie'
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
    getMovieHTML(item: IMedia): string {
      return (
        " <iframe style='margin-left: 70px;' height='200' src=" +
        this.getMovie(item) +
        " frameborder='0' allow='autoplay; encrypted-media' allowfullscreen></iframe> "
      );
    },
    getMovie(item: IMedia): string {
      return item.link;
    },

    hasMedias(): boolean {
      return this.getMedias().length > 0;
    },

    getMedias(): IMedia[] {
      if (!this.medias) return [];
      var medias = this.medias.filter(
        (t) => t.typ && t.typ.toLowerCase() == 'movie'
      );
      return medias;
    },

    IsMultiMovie(): boolean {
      return (
        this.thismodel && this.medias != undefined && this.medias.length > 1
      );
    },

    doMovis(): void {
      var url =
        '//stefhorst.de/Diashow.html?imageurl=' + this.thismodel.memovalue;
      window.open(url, 'diashow', 'noreferrer');
    },

    onUpdate(model: any) {
      if (this.baseCompService.canUpdate(model)) {
        {
          globalUpdateDetailService.sendMessage(model);
        }
      }
    },
  },
});
</script>
