<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable vue/no-unused-components -->
<template>
  <div class="q-ma-md">
    <Titel title="Datenblatt"></Titel>
    <q-table
      title=""
      :rows="viewmodel"
      :columns="fields"
      row-key="id"
      auto-width
      v-model:pagination="pagination"
      wrap-cells
      @row-click="onRowSelected"
    >
      <!--   <template v-slot:cell(Bild)="data">
        <v-img width="100" aspect-ratio="1.7" left v-if="data.item.Bild" :lazy-src="data.item.Bild"></v-img>
      </template>

      <template v-slot:cell(Text)="data">
        <span v-html="data.item.Text"> </span>
      </template>

      <template v-slot:cell(show_details)="row">
        <q-btn v-if="row.item.child" variant="success" size="sm" @click="row.toggleDetails" class="mr-2">
          {{ row.detailsShowing ? 'Hide' : 'Show' }} more
        </q-btn>
      </template>

      <template v-slot:row-details="row">
        <b-table v-if="row.item.child" hover :items="row.item.child.array" :fields="row.item.child.columns" caption-top
          selectable select-mode="single" responsive="sm" @row-selected="onRowSelected">
          <template v-slot:cell(Bild)="data">
            <v-img max-width="70" aspect-ratio="1.7" contain left v-if="data.item.Bild" :lazy-src="data.item.Bild">
            </v-img>
          </template>
          <template v-slot:cell(Text)="data">
            <span v-html="data.item.Text">
            </span>
          </template>

        </b-table>
      </template> -->
    </q-table>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue';

import { globalInfoService } from '../Services/GlobalService';
import { IInfo, IStrDetailValue } from '../Services/Interfaces';
import { InfoType } from '../Services/enums';
import { dataService } from '../Services/DataServices';
import store from 'src/store/store';
import router from 'src/router';
import Titel from 'src/components/Titel.vue';

export default defineComponent({
  field: 'GridComponent',
  components: { Titel },
  setup() {
    var viewmodel = ref(new Array<IStrDetailValue>());
    var msg = '';
    const fields = ref(new Array<any>());

    return {
      viewmodel,
      msg,
      fields,
      pagination: ref({
        rowsPerPage: 15,
      }),
    };
  },

  methods: {
    onRowSelected(evt: any, row: any, index: number) {
      if (row.base_id == undefined || row.base_id < 0) return;
      router.push(`/dyn/${row.base_id}/update/typ`);
    },

    edit(baseid: number): void {
      router.push('/dyn/' + baseid + '/update');
    },
  },

  mounted() {
    const typ = this.$route.params.typ.toString();

    if (typ.toLowerCase() == 'log') {
      dataService.InitbyToken(store.getters.user.token);
      dataService
        .get<IStrDetailValue[]>(`Service/GetLog/${100}`)
        .then((result) => {
          this.viewmodel = result;
          this.fields = [
            { field: 'base_identifier', align: 'left', label: 'Identifier' },
            {
              align: 'left',
              field: 'strvalue',
              label: 'Text',
              style: 'word-braak: break-all;  width: 50%',
            },
            { align: 'right', field: 'verdate', label: 'verändert' },
          ];
        });
    } else if (typ.toLowerCase() == 'report') {
      const { array } = store.state;
      const cols = store.state.columns;
      if (array) {
        this.viewmodel = array;
        this.fields = cols;
        this.fields.push({ field: 'show_details', align: 'left' });
      } else
        globalInfoService.sendMessage(<IInfo>{
          msg: `Typ nicht gefunden: ${typ}`,
          error: null,
          type: InfoType.info,
        });
      {
      }
    }
  },
});
</script>
