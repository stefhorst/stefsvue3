<template>
  <MemoComponent v-if="baseCompService && baseCompService.canShow(model)" :showLabel="true" :modus="modus"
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

export default defineComponent({
  name: 'AudioComponent',
  components: { MemoComponent },
  emits: ["childRefs", "onModelChanged"],
  
  watch: {
    model(changedModel, old) {
      this.load();
    },
  },
  setup(props) {
    const baseCompService = inject(
      'BaseSubComponentService'
    ) as BaseSubComponentService;

    const linkadd = ref(<IMediaDynamic>{});
    const medias = ref(new Array<IMedia>());
    const thismodel = reactive({ ...props.model });

    return {
      thismodel,
      baseCompService,
      medias,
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
      dataService.InitbyToken(store.getters.user.token);
      var url = 'Service/GetMedias/' + this.model.base_id;
      dataService.get<IMedia[]>(url).then(
        (g: IMedia[]) => {
          this.medias = g.filter(
            (t) => t.typ && t.typ.toLowerCase() == 'audio'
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
