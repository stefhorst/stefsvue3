<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable vue/no-unused-components -->
<template>
  <div class="q-ma-md">
    <Titel :title="kurse == undefined || kurse.length == 0 ? 'Keine Kursdaten momentan....' : 'Kurse'"></Titel>
    <q-card class="bg-white full-width" v-if="kurse != undefined && kurse.length > 0">
      <q-card-section class="bg-blue-9">
        <div class="row items-center no-wrap">
          <div class="col">
            <div class="text-h7 text-white text-center">Chart</div>
          </div>
        </div>
      </q-card-section>
      <q-card-section v-for="kurs in kurse">
        <canvas :id="'line-chart' + kurs.base_id"></canvas>
      </q-card-section>
    </q-card>
  </div>
</template>

<script lang="ts">
import { defineComponent, reactive, ref } from 'vue';

import { IChartData, IChartDataSet, IEntwicklung, IKurs, KursEntwicklungsType } from '../Services/Interfaces';
import Titel from 'src/components/Titel.vue';
import { Chart } from 'chart.js/auto'
import store from 'src/store/store';
import { QCard, QCardSection } from 'quasar';

export default defineComponent({
  field: 'KursComponent',
  components: { Titel, Chart },
  setup() {
    return {
      isLoading: ref(false),
      stefCharts: reactive({})
    };
  },

  watch: {
    kurse: {
      handler(changedModel: IKurs[], oldValue) {
        if (changedModel) {
          changedModel.forEach(k => {
            this.createChart(k);
          })
        }
      },
      deep: true,
    },
  },



  computed: {
    kurse(): IKurs[] {
      return store.getters.kurse;
    }
  },

  methods: {
    createChart(k: IKurs) {

      if (kurs == undefined) return;
      if (this.stefCharts && this.stefCharts[kurse.base_id].destroy) {
        this.stefCharts[kurs.base_id].destroy();
      }
      const ctx = document.getElementById('line-chart'+ k.base_id);

      this.isLoading = true;

      var datasets = new Array<IChartData>();
      var labels = k.Liste.map(f => f.toString()); //TODO:



        var ki = k.Entwicklung.find(g => g.EntwicklungsTyp == KursEntwicklungsType.Ki);
        var kurs = k.Entwicklung.find(g => g.EntwicklungsTyp == KursEntwicklungsType.Ki);

        var bordercolor = (ki != undefined ? ki.GradientColor : (kurs && kurs.GradientColor != undefined ? kurs?.GradientColor : 'rgba(179,181,198,1)'))?.toString();
        datasets.push(<IChartData>{

          label: k.Name,
          fill: false,
          // backgroundColor: 'rgba(179,181,198,0.2)',
          // borderColor: 'rgba(179,181,198,1)',
          borderColor: bordercolor,
          pointBackgroundColor: 'rgba(179,181,198,1)',
          data: k.Liste,
          borderWidth: 2,
          tension: 0.2

        })


        this.isLoading = false;


      const fulldata = {
        labels: labels,
        datasets: datasets
      };



      if (ctx != undefined) {
        this.stefCharts[k.base_id] = new Chart(ctx, {
          type: 'line',
          data: fulldata
        })
      }
    }
  },

  mounted() {
    store.dispatch('kurse', [<IKurs>{
      Name: 'test kurs',
      Liste: [65, 59, 80, 81, 56, 55, 40],
      Entwicklung: [<IEntwicklung>{
        EntwicklungsTyp: KursEntwicklungsType.Ki, Kurs: 1
      },

      ]
    },

    <IKurs>{
      Name: 'test kurdddds',
      Liste: [165, 59, 80, 81, 56, 55, 140],
      Entwicklung: [<IEntwicklung>{
        EntwicklungsTyp: KursEntwicklungsType.Ki, Kurs: 1
      },

      ]
    }

    ])

    if (store && store.getters.kurse) {
      store.getters.kurse.forEach(k => {
            this.createChart(k);
          })
        }

  },
});
</script>
