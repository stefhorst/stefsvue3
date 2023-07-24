<template>
  <MemoComponent  :showLabel="true" :modus="modus"
    :model="thismodel"></MemoComponent>
  <q-carousel :infinite="false" :ref="'ref' + thismodel.id.toString()" v-model="currentAudio" transition-prev="scale"
    transition-next="scale" animated autoplay control-color="white" left height="5rem" arrows>
    <q-carousel-slide no-padding :ratio="0" :name="item.link" v-for="item in medias" :key="item.link" left
      :img-src="item.link" reverse-transition="fade" transition-show="jump-in">
      <audio controls autoplay>
        <source :src="getAudio(item)" type="audio/mpeg" />
        Your browser does not support the audio element.
      </audio>
    </q-carousel-slide>
  </q-carousel>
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
import { defineComponent, inject, reactive, ref } from 'vue';
import BaseSubComponentService from './BaseSubComponentService';
import { dataService } from 'src/Services/DataServices';
import store from 'src/store/store';
import MemoComponent from './MemoComponent.vue';
import MediaService from 'src/Services/MediaService';

export default defineComponent({
  name: 'AudioComponent',
  components: { MemoComponent },
  emits: ["childRefs", "onModelChanged"],

  computed: {
    medias() {
      return store.getters.medias[this.model.base_id] == undefined  ? [] :  store.getters.medias[this.model.base_id].filter(
            (t: IMedia) => t.typ && t.typ.toLowerCase() == 'audio'
          );
    },
  },
  setup(props) {
    const mediaservice = inject('MediaService') as MediaService;
    const baseCompService = inject(
      'BaseSubComponentService'
    ) as BaseSubComponentService;

    const linkadd = ref(<IMediaDynamic>{});

    const thismodel = reactive({ ...props.model });

    return {
      thismodel,
      mediaservice,
      baseCompService,

      linkadd,
      currentAudio: ref({}),
    };
  },
  props: {
    model: { default: <IStrDetailValue>{} },
    showAction: { default: false },
    modus: { default: 'noedit' },
  },
  methods: {
    load() {
    this.mediaservice.loadMedias(this.model.base_id );
    },

    IsMultiAudios(): boolean {
      return this.medias.length > 1;
    },

    getAudio(item: IMedia): string {
      try {
        return (
          item.link +
          (this.linkadd != undefined &&
            this.linkadd.id == item.id &&
            this.linkadd.query != undefined
            ? this.linkadd.query
            : '')
        );
      } catch (e) {
        return item.link;
      }
    },

    onUpdate(model: any) {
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
  mounted() {
    this.load();
    this.$emit('childRefs', <IRef>{ ref: this.$refs['ref' + this.model.id.toString()], id: this.model.id });
  },
});
</script>
