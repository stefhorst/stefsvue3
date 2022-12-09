<template>
  <div>
    <div v-if="basecomponent.canShow(thismodel)">
      <!--    <b-form-group
        :id="'labeldate' + thismodel.id"
        label-cols-sm="2"
        label-cols-lg="2"
        style="color: darkblue"
        :label="getLabelText(thismodel)"
        :label-for="'date' + thismodel.id.toString()"
        :title="thismodel.tooltip"
      >
        <b-input-group>
          <b-input-group-prepend v-if="basecomponent.showAction(thismodel)">
            <q-btn
              size="sm"
              @click="canAction = !canAction"
              variant="transparent"
            >
              <b-img-lazy :src="basecomponent.loadActionImage()"></b-img-lazy>
            </q-btn>
          </b-input-group-prepend>

          <b-form-input
            :ref="'ref' + thismodel.id.toString()"
            :id="'date' + thismodel.id.toString()"
            type="text"
            :plaintext="!canEdit(thismodel)"
            v-model="thismodel.strvalue"
            @blur="onblurUpdate(thismodel)"
          >
          </b-form-input>

          <b-input-group-append>
            <q-btn
              class="float-left sm"
              rounded
              color="blue-4" outline
              v-b-toggle="'date-' + thismodel.id.toString()"
            >
              <v-icon medium>menu</v-icon>
            </q-btn>
          </b-input-group-append>
        </b-input-group>
        <b-collapse v-model="vis" :id="'date-' + thismodel.id.toString()">
          <v-date-picker
            v-bind:key="thismodel.id"
            color="green lighten-3"
            style="align: left"
            class="float-left ma-4"
            v-model="isodate"
            no-title
          ></v-date-picker>
        </b-collapse>
      </b-form-group>
      <ActionComponent :showAction="canAction" :model="thismodel" />
    </div> -->
    </div>
  </div>
</template>

<script lang="ts">

import { IStrDetailValue, IInfo } from '../../Services/Interfaces';
import {
  globalUpdateDetailService,
  globalInfoService,
} from '../../Services/GlobalService';
import { InfoType, CrudType } from '../../Services/enums';
import { defineComponent, inject, reactive, ref } from 'vue';
import BaseSubComponent from './BaseSubComponent';


export default defineComponent({
  name: 'DateComponent',
  props: {
    model: { default: <IStrDetailValue>{} },
    showAction: { default: false },
    modus: { default: 'noedit' },
  },
  setup(props) {
    const basecomponent = inject('BaseSubComponent') as BaseSubComponent;
    if (basecomponent == undefined) {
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
      .substr(0, 10);
    const isodate = parseDate(props.model.strvalue)
      .toISOString()
      .substr(0, 10);

    return {
      parseDate,
      thismodel,
      basecomponent,
      startdate,
      isodate,
      vis: ref(true),
    };
  },

  watch: {
    onPropertyChanged(value: any) {
      if (value != undefined) {
        this.thismodel.strvalue = this.formatDate(new Date(value));
        this.onUpdate(this.thismodel);
        this.vis = false;
      }
    }
  },
  /** */
  methods: {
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
          error: e,
        });
      }
    },

    onUpdate(model: IStrDetailValue) {
      model.crud = CrudType.updatestrvalue;
      globalUpdateDetailService.sendMessage(model);
    },

    computedDateFormatted() {
      return this.formatDate(new Date(this.isodate));
    },
  }


})
</script>
