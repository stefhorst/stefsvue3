<template>
  <div class="q-pa-xs">
    <Titel :title="title"></Titel>
    <div v-for="item in Feeds" v-bind:key="item.title">
      <q-card bg-variant="light" no-body class="overflow-hidden">
        <q-item>
          <q-item-section avatar>
            <q-avatar>
              <a :href="item.links ? item.links[0] : ''">
                <img class="rounded-2" :src="item.image" :alt="item.title" />
              </a>
            </q-avatar>
          </q-item-section>
          <q-item-section>
            <q-item-label>
              <div class="text-h5">{{ item.title }}</div>
            </q-item-label>
            <q-item-label>
              <div v-html="item.summary"></div>
            </q-item-label>
            <!--   <div
              v-for="link in item.links.filter(
                (t: any) => t.toLowerCase().indexOf('image') == -1
              )"
              v-bind:key="link"
            >
              <q-item v-bind:to="link" class="card-link">Gehe zu ..</q-item>
            </div> -->
          </q-item-section>
        </q-item>
      </q-card>
    </div>
  </div>
</template>

<script lang="ts">
import { globalInfoService } from '../Services/GlobalService';
import { dataService } from '../Services/DataServices';
import { defineComponent, ref } from 'vue';
import store from 'src/store/store';
import { IFeed, IInfo, IStrDetailValue } from 'src/Services/Interfaces';

export default defineComponent({
  name: 'Feeds',
  methods: {
    init() {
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
    },
  },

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
  },
  setup(props) {
    const model = ref(<IStrDetailValue>{});
    const Feeds = ref(new Array<IFeed>());
    const title = ref('');
    return {
      model,
      Feeds,
      title,
    };
  },
});
</script>
