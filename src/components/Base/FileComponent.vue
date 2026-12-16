<template>
  <div>
    <div :name="item.name" v-for="item in getMedias()" :key="getFiles(item)">
      <div class="row">
        <div class="col-10">
          {{ item.name }}
        </div>
        <div class="col"><q-btn class="q-mr-xs" icon="download" @click="download(item)"></q-btn></div>
      </div>
    </div>
    <div class="text-blue-3" v-if="getMedias().length == 0">
      Keine Datei
    </div>
  </div>
</template>

<script lang="ts">
import {
  IStrDetailValue,
  IMedia,
  IRef,
} from '../../Services/Interfaces';
import {
  globalInfoService,
  globalUpdateDetailService,
} from '../../Services/GlobalService';
import { defineComponent, inject, ref } from 'vue';
import BaseSubComponentService from './BaseSubComponentService';
import store from 'src/store/store';
import MediaService from 'src/Services/MediaService';
import { dataService } from 'src/Services/DataServices';
import { IInfo } from '../../Services/Interfaces';
import { InfoType } from 'src/Services/enums';

export default defineComponent({
  name: 'FileComponent',
  emits: ['childRefs'],
  props: {
    model: { default: <IStrDetailValue>{} },
    showAction: { default: false },
    modus: { default: 'noedit' },
  },
  computed: {
    medias() {
      return store.getters.medias[this.model.base_id] == undefined ? [] : store.getters.medias[this.model.base_id];
    },
  },
  setup(props) {
    const mediaservice = inject('MediaService') as MediaService;
    const baseCompService = inject(
      'BaseSubComponentService',
    ) as BaseSubComponentService;
    if (baseCompService == undefined) {
      new Error('Bassubcomponent not registered');
    }

    const thismodel = ref({ ...props.model });

    const canAction = ref(false);

    return {
      thismodel,
      currentmovie: ref(null),
      canAction,
      baseCompService,
      mediaservice,
    };
  },

  mounted() {
    this.mediaservice.loadMedias(this.model.base_id);
    this.$emit('childRefs', <IRef>{
      ref: this.$refs['ref' + this.model.id.toString()],
      id: this.model.id,
    });
  },

  methods: {

    getFiles(item: IMedia): string {
      return item.link;
    },

    hasMedias(): boolean {
      return this.getMedias().length > 0;
    },

    getMedias(): IMedia[] {
      if (!this.medias) return [];
      return this.medias;
    },

    download(item: IMedia): void {

      var url =
        'Service/download';
      dataService.download(url, item.filename, item.name).then(e => {
        // window.location.url = ""
      }).catch(e => {
        globalInfoService.sendMessage(<IInfo>{ msg: 'Fehler download' + item.name, type: InfoType.error, error: e })
      })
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
