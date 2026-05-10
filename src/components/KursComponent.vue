<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable vue/no-unused-components -->
<template>
  <div class="q-ma-md">
    <Titel :title="kurse == undefined || kurse.length == 0 ? 'Keine Kursdaten momentan....' : 'Kurse / Aktien '">
    </Titel>
    <q-linear-progress v-if="isLoading" :value="progress" class="q-mt-sm" />
    <q-card class="bg-white full-width" v-if="kurse != undefined && kurse.length > 0">

      <q-card-section class="bg-blue-7">
        <div class="row items-center no-wrap">
          <div class="col">
            <div class="text-h6 text-white text-center">Aktien Charts</div>
          </div>
        </div>
      </q-card-section>

      <q-card-section v-if="guv">
        <div class="text-center flex flex-center full-width"   v-html="guv.HtmlText"></div>
      </q-card-section>
      </hr>
      <q-card-section v-for="kurs in chartKurse" v-bind:key="kurs.base_id">
        <Suspense>
          <KursDetailComponent :kursdata="kurs" :stefcharts="stefCharts"></KursDetailComponent>
        </Suspense>

      </q-card-section>
    </q-card>
  </div>
</template>

<script lang="ts">
import { defineAsyncComponent, defineComponent, inject, reactive, ref } from 'vue';

import { IChartData, IEntwicklung, IKurs, KursEntwicklungsType } from '../Services/Interfaces';
import Titel from 'src/components/Titel.vue';
import { Chart } from 'chart.js/auto'
import store from 'src/store/store';
import { QCard, QCardSection } from 'quasar';
import { EntwicklungsType, KursType, KursTypObject } from 'src/Services/enums';
import LoginViewModel from 'src/Services/LoginViewModel';
import router from 'src/router';

export default defineComponent({
  field: 'KursComponent',
  components: {
    Titel, Chart,
    KursDetailComponent: defineAsyncComponent(
      () => import('src/components/KursDetailComponent.vue'),
    ),
  },
  setup() {
    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    if (loginViewModel == undefined)
      throw new Error('inject Error loginViewModel');

    return {
      isLoading: ref(false),

      stefCharts: ref<{ [key: number]: Chart }>({}),
      progress: ref(0.5),
      guv: ref(<IKurs>{}),
      loginViewModel
    };
  },

  watch: {
    kurse: {
      handler(changedModel: IKurs[], oldValue) {

        this.load(changedModel.filter(f => this.canCreateChart(f)));

      },
      deep: true,
    },
  },



  computed: {
    kurse(): IKurs[] {
      return store.getters.kurse;
    },
    chartKurse(): IKurs[] {
      return this.kurse == undefined ? [] : this.kurse.filter(f => f.Liste && f.Liste.length > 0);
    },
  },

  methods: {
    gotoInnerLink(baseid: number): void {
      router.push('/dyn/' + baseid + '/update/Kurs');
    },
    load(kurse: IKurs[]) {

      if (kurse) {
        this.guv = kurse.filter(f => f.KursType == KursType.Guv)[0];

        kurse = kurse.filter(f => f.Liste && f.Liste.length > 0).sort((a, b) => a.Name > b.Name ? 1 : 0);
        this.isLoading = true;
        this.progress = 0;
        var i = 1;
        kurse.forEach(k => {
          this.createChart(k);
          this.progress += i / store.getters.kurse.length;
          i++;
        })

        this.isLoading = false;

      }
    },

    GetPositivDiffStatus(item: IKurs): any {
      if (item.Wert_zu_Einstieg <= 1 || item.Wert_zu_Einstieg == 0) {
        return null;
      }
      return Math.abs(1 - Math.abs(item.Wert_zu_Einstieg)) * 100;
    },

    GetNegativDiffStatus(item: IKurs): any {
      if (item.Wert_zu_Einstieg > 1 || item.Wert_zu_Einstieg == 0) {
        return null;
      }
      return Math.abs(1 - Math.abs(item.Wert_zu_Einstieg)) * 100;
    },

    showEntwicklung(kurstype: KursTypObject): boolean {
      return kurstype.KursType == KursType.Kurse;
    },


    canCreateChart(k: IKurs): boolean {
      return (k != undefined && k.Name != undefined  && k.Liste != undefined && k.Liste.length > 0);
    },
    createChart(k: IKurs) {

      if (k == undefined) return;
      if (this.stefCharts != undefined && this.stefCharts[k.base_id] != undefined) {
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

        var ki = k.Entwicklung.find(f=> f.EntwicklungsTyp == KursEntwicklungsType.Ki );
        var kurs =  k.Entwicklung.find(f=> f.EntwicklungsTyp == KursEntwicklungsType.Kurs );
        if (ki )
        {
          var first = k.Liste[0];
          var newliste = [kurs?.Kurs ?? first, ki?.Kurs];
          var predictliste = newliste;
          datasets.push(<IChartData>{
            type: 'line',
            label: k.Name + " -> " + KursEntwicklungsType[ki.EntwicklungsTyp],
            fill: false,
            borderColor: ki?.GradientColor,
            pointBackgroundColor: 'rgba(179,181,198,1)',
            data: predictliste,
            borderWidth: 2,
            tension: 0.2
        })
      }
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
          var newliste = liste.map(f => e?.Kurs ?? first);
          newliste[0] = first;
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


      this.isLoading = false;


      const fulldata = {
        labels: labels,
        datasets: datasets
      };




      this.stefCharts[k.base_id] = new Chart(ctx as any, {
        type: 'line',
        data: fulldata as any
      })

    }
  },

  mounted() {


    /*     store.dispatch('kurse', [<IKurs>{
          Name: 'test kurs',
          base_id: -1,
          Liste: [65, 59, 80, 81, 56, 55, 40],
          Entwicklung: [<IEntwicklung>{
            EntwicklungsTyp: KursEntwicklungsType.Ki, Kurs: 1
          },

          ]
        },

        <IKurs>{
          Name: 'test kurdddds',
          base_id: 0,
          Liste: [165, 59, 80, 81, 56, 55, 140],
          Entwicklung: [<IEntwicklung>{
            EntwicklungsTyp: KursEntwicklungsType.Ki, Kurs: 1
          },

          ]
        }

        ]) */


    this.load(store.getters.kurse);
  },
});
</script>
