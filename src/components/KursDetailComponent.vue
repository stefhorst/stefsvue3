<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable vue/no-unused-components -->
<template>
  <div>

    <canvas :id="'line-chart' + kurs.base_id"></canvas>
    <q-card-section label v-if="kurs.HtmlText">
      <span class="full-width text-center flex flex-center">{{ kurs.Name }}</span>
      <q-btn class="full-width" rounded ripple @click="gotoInnerLink(kurs.base_id)">
        <div v-html="kurs.HtmlText"></div>
      </q-btn>
    </q-card-section>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue';

import { IChartData, IKurs, KursEntwicklungsType } from '../Services/Interfaces';
import { Chart } from 'chart.js/auto'
import { QCardSection } from 'quasar';
import { KursType } from 'src/Services/enums';
import router from 'src/router';

export default defineComponent({
  field: 'KursDetailComponent',
  components: { Chart },
  props: {
    kursdata: { default: <IKurs>{} },
    stefcharts: { type: Object }
  },
  setup(props) {
    const stefCharts = ref({ ...props.stefcharts });
    const kurs = ref({ ...props.kursdata });

    return {
      stefCharts, kurs

    }
  },



  methods: {
    gotoInnerLink(baseid: number): void {
      router.push('/dyn/' + baseid + '/update/Kurs');
    },



    canCreateChart(k: IKurs): boolean {
      return (k != undefined && k.Name != undefined && k.KursType == KursType.Kurse && k.Liste != undefined && k.Liste.length > 0);
    },
    createChart(k: IKurs) {

      if (k == undefined) return;
      const ctx = document.getElementById('line-chart' + k.base_id);
      const existingChart = ctx ? Chart.getChart(ctx as HTMLCanvasElement) : undefined;
      existingChart?.destroy();
      if (this.stefCharts != undefined && this.stefCharts[k.base_id] != undefined && this.stefCharts[k.base_id] !== existingChart) {
        this.stefCharts[k.base_id].destroy();
      }

      var datasets = new Array<IChartData>();
      if (k.Liste == undefined || k.Liste.length == 0) return;
      var labels = k.Liste.map(f => f.toString()); //TODO:

      var bordercolor = 'rgba(179,181,198,1)';
      var name = k.Name;
      var liste = k.Liste;



      datasets.push(<IChartData>{
        type: 'line',
        label: name,
        fill: false,
        // backgroundColor: 'rgba(179,181,198,0.2)',
        // borderColor: 'rgba(179,181,198,1)',
        borderColor: bordercolor,
        pointBackgroundColor: 'rgba(179,181,198,1)',
        data: liste,
        borderWidth: 2,
        tension: 0.2

      })


      if (k.Entwicklung && k.Entwicklung.length > 0) {


        k.Entwicklung.forEach(e => {
          var first = k.Liste[0];
          var newliste = k.Liste.map(f => first);
          newliste[newliste.length - 1] = e.Kurs;
          var predictliste = newliste;
          datasets.push(<IChartData>{
            type: 'line',
            label: k.Name + " -> " + KursEntwicklungsType[e.EntwicklungsTyp],
            fill: false,
            borderColor: e.GradientColor,
            pointBackgroundColor: 'rgba(179,181,198,1)',
            data: predictliste,
            borderWidth: 2,
            tension: 0.2
          })
        })

      }


      if (k.KursPrediction && Number(k.KursPrediction)) {

        var liste = k.Liste;
        var iskbvandkcv = false;
        if (k.KBV && k.KCV && (k.KBV.length == k.KCV.length) && k.KCV.length == k.Liste.length) {
          for (let index = 0; index < k.KBV.length; index++) {
            liste[index] = k.KBV[index] * k.KCV[index] / 2;
            iskbvandkcv = true;
          }
        }
        k.Entwicklung.forEach(e => {
          var first = liste[0];
          var newliste = liste.map(f => first);
          newliste[newliste.length - 1] = Number(k.KursPrediction);
          var predictliste = newliste;
          datasets.push(<IChartData>{
            type: 'line',
            label: k.Name + (iskbvandkcv ? ' KBV/KCV-Liste' : ' Kurse') + " -> Predict ",
            fill: false,
            borderColor: e.GradientColor,
            pointBackgroundColor: 'rgba(179,181,198,1)',
            data: predictliste,
            borderWidth: 2,
            tension: 0.2
          })
        })

      }




      const fulldata = {
        labels: labels,
        datasets: datasets
      };



      if (ctx != undefined) {
        this.stefCharts[k.base_id] = new Chart(ctx as any, {
          type: 'line',
          data: fulldata as any
        })
      }
    }
  },

  mounted() {

    this.createChart(this.kurs);


  },
  beforeUnmount() {
    Chart.getChart('line-chart' + this.kurs.base_id)?.destroy();
  },
});
</script>
