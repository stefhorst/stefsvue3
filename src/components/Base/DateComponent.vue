<template>
  <div>
    <q-input :ref="'ref' + thismodel.id.toString()" :id="'date' + thismodel.id.toString()" type="text"
      style="width: 100%" :readonly="!baseCompService.canEdit(thismodel, modus)" v-model="thismodel.strvalue"
      @update:model-value="onTextDatePropertyChanged"
      :debounce="600"
      :label="baseCompService.getLabelText(thismodel)">
      <template v-slot:append>
        <q-btn dense class="bg-blue-1 float-right q-mr-xs" rounded @click="vis = !vis" v-model="vis">
          <q-icon :name="!vis ? 'menu' : 'close'"></q-icon>
        </q-btn>
      </template>
    </q-input>
  </div>
  <div class="bg-white q-gutter-md float-right">
    <q-date v-if="vis" today-btn v-bind:key="thismodel.id" :locale="myLocale" minimal append-to-body v-model="isodate"
      @update:model-value="onPropertyChanged" no-title>
      <div class="row items-center justify-end q-gutter-sm">
        <q-btn label="...Schließen" color="primary" flat @click="vis = false" />
      </div>
    </q-date>
  </div>
</template>

<script lang="ts">
import { IStrDetailValue, IInfo, IRef } from '../../Services/Interfaces';
import {
  globalUpdateDetailService,
  globalInfoService,
} from '../../Services/GlobalService';
import { CrudType, InfoType } from '../../Services/enums';
import { defineComponent, inject, reactive, ref } from 'vue';
import BaseSubComponentService from './BaseSubComponentService';
import { QInput, QIcon, QDate, QBtn } from 'quasar';

export default defineComponent({
  name: 'DateComponent',
  emits: ['onModelChanged', 'childRefs'],
  props: {
    model: { default: <IStrDetailValue>{} },
    showAction: { default: false },
    modus: { default: 'noedit' },
  },
  setup(props) {
    const baseCompService = inject(
      'BaseSubComponentService'
    ) as BaseSubComponentService;
    if (baseCompService == undefined) {
      new Error('Bassubcomponent not registered');
    }

    function parseDate(date: string) {
      try {
        if (!date) return new Date();
        const [day, month, year] = date.split('.');
        var d = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;

        return new Date(d);
      } catch (e) {
        return new Date();
      }
    }

    const thismodel = reactive({ ...props.model });

    const startdate = parseDate(props.model.strvalue)
      .toISOString()
      .replaceAll('-', '/')
      .substr(0, 10);
    const isodate = parseDate(props.model.strvalue)
      .toISOString()
      .replaceAll('-', '/')
      .substr(0, 10);

    return {
      parseDate,
      thismodel,
      baseCompService,
      startdate,
      isodate,
      vis: ref(false),
      myLocale: {
        /* starting with Sunday */
        days: 'Sonntag_Montag_Dienstag_Mittwoch_Donnerstag_Freitag_Sonnabend'.split(
          '_'
        ),
        daysShort: 'So_Mo_Di_Mi_Do_Fr_Sa'.split('_'),
        months:
          'Januar_Februar_März_April_May_Juni_Juli_August_September_Oktober_November_Dezember'.split(
            '_'
          ),
        monthsShort: 'Jan_Feb_Mä_Ap_Mai_Jun_Jul_Aug_Sept_Okt_Nov_Dez'.split(
          '_'
        ),
        firstDayOfWeek: 1, // 0-6, 0 - Sunday, 1 Monday, ...
        format24h: true,
        pluralDay: 'Tage',
      },
    };
  },

  /** */
  methods: {
    onTextDatePropertyChanged(value: string | number | null) {
      if (typeof value !== 'string') return;

      this.thismodel.strvalue = value;
      if (value === '') {
        this.isodate = '';
        this.onUpdate(this.thismodel);
        return;
      }

      const match = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(value);
      if (!match) return;

      const [, dayText, monthText, yearText] = match;
      const day = Number(dayText);
      const month = Number(monthText);
      const year = Number(yearText);
      const date = new Date(0);
      date.setUTCHours(0, 0, 0, 0);
      date.setUTCFullYear(year, month - 1, day);
      if (
        year === 0 ||
        date.getUTCFullYear() !== year ||
        date.getUTCMonth() !== month - 1 ||
        date.getUTCDate() !== day
      ) return;

      this.isodate = `${yearText}/${monthText.padStart(2, '0')}/${dayText.padStart(2, '0')}`;
      this.onUpdate(this.thismodel);
    },
    onPropertyChanged(value: any, reason: any, details: any) {
      if (value != undefined) {
        this.thismodel.strvalue = this.formatDate(new Date(value));
        this.onUpdate(this.thismodel);
        this.vis = false;
      }
    },
    formatDate(date: Date): string {
      try {
        var m = date.getMonth() + 1;
        var d =
          date.getDate().toString().padStart(2, '0') +
          '.' +
          m.toString().padStart(2, '0') +
          '.' +
          date.getFullYear();

        return d;
      } catch (e) {
        return '';
      }
    },

    onblurUpdate(model: IStrDetailValue) {
      try {
        var d = this.parseDate(model.strvalue);
        this.isodate = d.toISOString().substr(0, 10);

        this.onUpdate(model);
      } catch (e) {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Datum irgendwie falsch ' + model.strvalue,
          error: e, type: InfoType.debug
        });
      }
    },

    onUpdate(model: IStrDetailValue) {
      this.$emit('onModelChanged', model);
      model.crud = CrudType.updatestrvalue;
      globalUpdateDetailService.sendMessage(model);
    },

    computedDateFormatted() {
      return this.formatDate(new Date(this.isodate));
    },
  },
  mounted() {
    this.$emit('childRefs', <IRef>{
      ref: this.$refs['ref' + this.model.id.toString()],
      id: this.model.id,
    });
  },
});
</script>
