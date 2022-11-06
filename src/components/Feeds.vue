<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable vue/no-unused-components -->
<template>
  <div>
    <v-container>
      <div v-for="item in Feeds" v-bind:key="item.title">
        <b-card bg-variant="light" no-body class="overflow-hidden">
          <b-row no-gutters>
            <b-col v-if="item.image" md="2">
              <a :href="item.links ? item.links[0] : ''">
                <b-card-img-lazy
                  class="rounded-1"
                  :src="item.image"
                  :alt="item.title"
                >
                </b-card-img-lazy>
              </a>
            </b-col>
            <b-col :md="item.image ? 10 : 12">
              <b-card-body :title="item.title">
                <b-card-text v-html="item.summary"> </b-card-text>
                <div
                  v-for="link in item.links.filter(
                    (t) => t.toLowerCase().indexOf('image') == -1
                  )"
                  v-bind:key="link"
                >
                  <b-link v-bind:href="link" class="card-link"
                    >Gehe zu ..</b-link
                  >
                </div>
              </b-card-body>
            </b-col>
          </b-row>
        </b-card>
      </div>
    </v-container>
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue } from 'vue-property-decorator';
import { IStrDetailValue, IFeed, IInfo } from '@/Services/Interfaces';
import store from '../store';

import { globalInfoService } from '../Services/GlobalService';
import { dataService } from '../Services/DataServices';

@Component
export default class Feeds extends Vue {
  Feeds: IFeed[];
  title: string;
  _model: IStrDetailValue;
  constructor() {
    super();
    this.name = 'Feeds';

    this.Feeds = new Array<IFeed>();
    this.title = '';
    this._model = <IStrDetailValue>{};
  }

  name: string;

  get model() {
    return this._model;
  }

  set model(value: IStrDetailValue) {
    this._model = value;
  }

  mounted() {
    if (this.$route.params && this.$route.params.base_id) {
      var baseid = Number(this.$route.params.base_id);
      dataService.InitbyToken(store.getters.user.token);

      var url =
        'Service/GetDetailValues/' + baseid + '/' + store.getters.user.token;
      dataService.InitbyToken(store.getters.user.token);
      dataService.get<IStrDetailValue[]>(url).then(
        (g) => {
          if (g.length > 0) {
            this.title = g[0].strvalue;
          }
          var res = g.filter((t) => t.valuetyp.toLowerCase() === 'feed');
          if (res.length > 0) {
            this.model = res[0];
            this.init();
          } else {
            throw 'Feed not found';
          }
        },
        (e) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Getting details for feeds',
            error: e,
          });
        }
      );
    } else {
      this.init();
    }
  }

  init(): void {
    var url = 'Service/getfeeds';

    dataService.InitbyToken(store.getters.user.token);
    var postparam = this.model as IStrDetailValue;
    dataService.post<IStrDetailValue, IFeed[]>(url, postparam).then(
      (g) => {
        this.Feeds = g;
      },
      (e) => {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Getting feeds',
          error: e,
        });
      }
    );
  }
}
</script>

