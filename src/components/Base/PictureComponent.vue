<template>
  <div v-if="basecomponent && basecomponent.canShow(thismodel)">
    <div class="row">
      <div class="col-1">
        <q-btn
          dense
          @click="canAction = !canAction"
          class="cursor-pointer q-px-xs q-py-xs bg-green-3^"
        >
          <q-avatar size="20px">
            <q-img :src="basecomponent.loadActionImage()" />
          </q-avatar>
          <q-tooltip v-if="thismodel.tooltip">
            {{ thismodel.tooltip }}
          </q-tooltip>
        </q-btn>
      </div>
      <div class="col">
        <q-carousel
          :infinite="IsMultiPictures()"
          v-model="currentPicture"
          transition-prev="scale"
          transition-next="scale"
          :ref="'ref' + thismodel.id.toString()"
          height="200"
          swipeable
          animated
          control-color="white"
          navigation
          padding
          arrows
        >
          <q-carousel-slide
            name="style"
            v-on:click="doDiashow()"
            v-for="item in medias"
            :key="item.link"
            :img-src="item.link"
            reverse-transition="fade"
            transition="fade"
          >
            <!--  <q-img
              :alt="item.name"
              :src="getPicture(item)"
              contain
              center
              height="200"
            ></q-img> -->
          </q-carousel-slide>
        </q-carousel>
      </div>
    </div>

    <ActionComponent
      :medias="medias"
      v-bind:key="'ac  tion' + thismodel.id.toString()"
      :showAction="canAction"
      :model="thismodel"
    />
  </div>
</template>

<script lang="ts">
import {
  IStrDetailValue,
  IMedia,
  IMediaDynamic,
} from '../../Services/Interfaces';
import {
  globalUpdateMediaService,
  globalUpdateDetailService,
  globalInfoService,
} from '../../Services/GlobalService';

import ActionComponent from './ActionComponent.vue';
import router from 'src/router';
import { QBtn } from 'quasar';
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
  },
  setup(props) {
    const basecomponent = inject('BaseSubComponent') as BaseSubComponent;
    if (basecomponent == undefined) {
      new Error('Bassubcomponent not registered');
    }

    const thismodel = reactive({ ...props.model });
    const linkadd = ref(<IMediaDynamic>{});

    const canAction = ref(false);
    return {
      thismodel,
      linkadd,
      canAction,
      basecomponent,
      currentPicture: ref(null),
      medias: ref(new Array<IMedia>()),
    };
  },
  mounted() {
    dataService.InitbyToken(store.getters.user.token);
    var url = 'Service/GetMedias/' + this.thismodel.base_id;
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

  methods: {
    IsMultiPictures(): boolean {
      return this.medias.length > 1;
    },

    getPicture(item: IMedia): string {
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
      this.linkadd = add;
    });
  },
});
</script>
