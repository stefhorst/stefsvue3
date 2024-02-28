<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable vue/no-unused-components -->
<template>
  <div class="q-ma-md">
    <Titel title="Datenblatt"></Titel>
    <q-table title="" :rows="viewmodel" :columns="fields" row-key="id" auto-width v-model:pagination="pagination"
      wrap-cells @row-click="onRowSelected">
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
      router.push(`/dyn/${row.base_id}/update/`+ row.typname);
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
    }  else  if (typ.toLowerCase() == 'fieldnames') {
      dataService.InitbyToken(store.getters.user.token);
      dataService
        .get<IStrDetailValue[]>(`ServiceTable/GetValues/*/${typ}`)
        .then((result) => {
          this.viewmodel = result;
          this.fields = [
            { field: 'base_identifier', align: 'left', label: 'Id' },
            {
              align: 'left',
              field: 'strvalue',
              label: 'Feld',
              style: 'word-braak: break-all;  width: 50%',
            },
            { field: 'typname', align: 'left', label: 'ITyp', visible: false },


          ];
        });
    }
  },
});
</script>
