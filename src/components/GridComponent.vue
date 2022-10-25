// @ts-ignore
<template>
  <div class="src">
    <b-table
      hover
      :items="viewmodel"
      striped
      sortable
      caption-top
      selectable
      select-mode="single"
      responsive="sm"
      :fields="fields"
      @row-selected="onRowSelected"
    >
       <template v-slot:cell(Bild)="data">
        <v-img width="100"  aspect-ratio="1.7"  left  v-if="data.item.Bild" :lazy-src="data.item.Bild"></v-img>
      </template>

       <template v-slot:cell(Text)="data">
        <span v-html="data.item.Text">   </span>
      </template>

       <template   v-slot:cell(show_details)="row">
        <b-button v-if="row.item.child"  variant="success" size="sm" @click="row.toggleDetails" class="mr-2">
          {{ row.detailsShowing ? 'Hide' : 'Show'}} more
        </b-button>
      </template>

      <template v-slot:row-details="row">
        <b-table
          v-if="row.item.child"
          hover
          :items="row.item.child.array"
          :fields="row.item.child.columns"
          caption-top
          selectable
          select-mode="single"
          responsive="sm"
          @row-selected="onRowSelected"
        >
        <template v-slot:cell(Bild)="data">
        <v-img max-width="70" aspect-ratio="1.7" contain left v-if="data.item.Bild" :lazy-src="data.item.Bild"></v-img>
      </template>
       <template v-slot:cell(Text)="data">
        <span v-html="data.item.Text">
        </span>
      </template>

        </b-table>
      </template>

    </b-table>
  </div>
</template>


<script lang="ts" >
import Vue from 'vue';


import { Component, Prop } from 'vue-property-decorator';

import router from '@/router';
import { globalInfoService } from '../Services/GlobalService';
import { IInfo, IStrDetailValue } from '../Services/Interfaces';
import { InfoType } from '../Services/enums';
import { dataService } from '../Services/DataServices';
import store from '../store';

@Component
export default class GridComponent extends Vue {
  constructor() {
    super();
    this.viewmodel = [];
    this.msg = '';
  }

  onRowSelected(records: any[]) {
    if (records.length > 0) {
      router.push(`/dyn/${records[0].base_id}/update/typ`);
    }
  }

  viewmodel: IStrDetailValue[] = [];

  msg: string;

  fields: string[] = [];

  edit(baseid: number): void {
    //  router.push("/dyn/" + baseid + "/update");
  }

  created(): void {}

  mounted() {
    const typ = this.$route.params.typ.toString();

    if (typ.toLowerCase() == 'log') {
      dataService.InitbyToken(store.getters.user.token);
      dataService
        .get<IStrDetailValue[]>(`Service/GetLog/${100}`)
        .then((result) => {
          this.viewmodel = result;
          this.fields = ['base_identifier', 'strvalue', 'verdate'];
        });
    } else if (typ.toLowerCase() == 'report') {
      const { array } = store.state;
      const cols = store.state.columns;
      if (array) {
        this.viewmodel = array;
        this.fields = cols;
        this.fields.push('show_details');
      } else 
         globalInfoService.sendMessage(<IInfo>{
          msg: `Typ nicht gefunden: ${typ}`,
          error: null, type: InfoType.info,
        });{        
      }
    }
  }
}
</script>
os
