<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable vue/no-unused-components -->

<template>
  <div class="q-ma-md">

    <Titel title="Datenblatt"></Titel>
    <div class="row" v-if="canSearch">
      <div class="col-6">
        <q-input class="full-width" v-model="srchtext" placeholder="Filtern" dense clearable @keydown.enter="search()">
          <template v-slot:before>
            <q-icon name="search" @click="search()" />
          </template>
        </q-input>
      </div>
    </div>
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
import Intro from './Intro.vue';


export default defineComponent({
  field: 'GridComponent',
  components: { Titel, Intro },
  setup() {
    var viewmodel = ref(new Array<IStrDetailValue | any>());
    var msg = '';
    const fields = ref(new Array<any>());

    return {
      viewmodel,
      typ: ref(""),
      srchtext: ref<string | undefined>(undefined),
      msg,
      fields,
      pagination: ref({
        rowsPerPage: 15,
      }),
    };
  },

  methods: {
    search() {

      globalInfoService.sendMessage(<IInfo>{
        error: null,
        type: InfoType.loading
      });

      if (this.typ.toLowerCase() == 'console') {

        this.viewmodel = store.getters.errors;
        this.fields = [
       //   { field: 'msg', align: 'left', label: 'Type' },
          { field: 'error', align: 'left', label: 'Meldung' },
          { field: 'strdate',  align: 'right', label: 'Zeit' },
        ];

        globalInfoService.sendMessage(<IInfo>{
          error: null,
          type: InfoType.finished,
        })
      }
      else if (this.typ.toLowerCase() == 'serverinfos') {
        dataService.InitbyToken(store.getters.user.token);
        dataService
          .get<IStrDetailValue[]>(`Service/GetServerInfos`)
          .then((result) => {

            this.viewmodel = result;
            this.fields = [
              { field: 'base_identifier', align: 'left', label: 'Identifier' },
              {
                align: 'left',
                field: 'strvalue',
                label: 'Memory',
                style: 'word-braak: break-all;  width: 50%',
              }
            ];
          }).finally(() => {
            globalInfoService.sendMessage(<IInfo>{
              error: null,
              type: InfoType.finished,
            })
          });
      }
      else if (this.typ.toLowerCase() == 'log') {
        dataService.InitbyToken(store.getters.user.token);
        dataService
          .get<IStrDetailValue[]>(`Service/GetLog/${100}`)
          .then((result) => {
            this.viewmodel = result.filter(f=> f.strvalue &&  f.base_identifier != f.strvalue);
            this.fields = [
              { field: 'base_identifier', align: 'left', label: 'Identifier' },
              {
                align: 'left',
                field: 'strvalue',
                label: 'Log',
                style: 'word-braak: break-all;  width: 50%',
              }
             // { align: 'right', field: 'verdate', label: 'verändert' },
            ];
          }).finally(() => {
            globalInfoService.sendMessage(<IInfo>{
              error: null,
              type: InfoType.finished,
            })
          });
      } else if (this.typ.toLowerCase() == 'report') {
        const { array } = store.state;
        const cols = store.state.columns;
        if (array) {
          this.viewmodel = array;
          this.fields = cols;
          this.fields.push({ field: 'show_details', align: 'left' });
        } else
          globalInfoService.sendMessage(<IInfo>{
            msg: `Typ nicht gefunden: ${this.typ}`,
            error: null,
            type: InfoType.info,
          });

        globalInfoService.sendMessage(<IInfo>{
          error: null,
          type: InfoType.finished,
        })

      } else if (this.typ.toLowerCase() == 'fieldnames') {
        dataService.InitbyToken(store.getters.user.token);
        dataService
          .get<IStrDetailValue[]>(`ServiceTable/GetValues/${this.srchtext ?? '*'}/${this.typ}`)
          .then((result) => {
            if (result.length == 0 && this.srchtext && this.srchtext.indexOf("*") == -1) {
              this.srchtext += "*";
            }
            this.viewmodel = result;
            this.fields = [
              { field: 'base_identifier', align: 'left', label: 'Feld' },
              {
                align: 'left',
                field: 'strvalue',
                label: 'Typ des Feldes',
                style: 'word-braak: break-all;  width: 50%',
              },
              { field: 'typname', align: 'left', label: 'Typ', visible: false },


            ];
            globalInfoService.sendMessage(<IInfo>{
              type: InfoType.finished
            })
          }).catch(e => {

            globalInfoService.sendMessage(<IInfo>{
              error: e,
              msg: 'Laden --> Daten für ' + this.typ + " ",
              type: InfoType.error
            })
          });
      } else if (this.typ.toLowerCase() == 'typen') {
        dataService.InitbyToken(store.getters.user.token);
        dataService
          .get<IStrDetailValue[]>(`ServiceTable/GetValues/${this.srchtext ?? '*'}/${this.typ}`)
          .then((result) => {
            if (result.length == 0 && this.srchtext && this.srchtext.indexOf("*") == -1) {
              this.srchtext += "*";
            }
            this.viewmodel = result;
            this.fields = [
              { field: 'base_identifier', align: 'left', label: 'Kategorie' },
              {
                align: 'left',
                field: 'strvalue',
                label: 'Permission',
                style: 'word-braak: break-all;  width: 50%',
              },
              { field: 'typname', align: 'left', label: 'Typ', visible: false },

            ];
            globalInfoService.sendMessage(<IInfo>{
              type: InfoType.finished
            })
          }).catch(e => {

            globalInfoService.sendMessage(<IInfo>{
              error: e,
              msg: 'Laden --> Daten für ' + this.typ + " ",
              type: InfoType.error
            })
          });
      }


      else {
        globalInfoService.sendMessage(<IInfo>{

          msg: 'Unbekannt --> Daten für ' + this.typ + " ",
          type: InfoType.error
        })
      }



    },
    onRowSelected(evt: any, row: any, index: number) {
      if (row.base_id == undefined || row.base_id < 0) return;
       if (this.typ.toLowerCase() == 'typen') {
        router.push(`/static/${row.base_id}/update/` + this.typ);
      } else     if (row.typname.toLowerCase() == 'fieldnames') {
        router.push(`/static/${row.base_id}/update/` + row.typname);
      } else {
        router.push(`/dyn/${row.base_id}/update/` + row.typname);
      }
    },

    edit(baseid: number): void {
      if (this.typ.toLowerCase() == 'typen') {
        router.push(`/static/${baseid}/update/` + this.typ);
      } else    if (this.typ.toLowerCase() == 'fieldnames') {
          router.push(`/static/${baseid}/update/` + this.typ);
        } else {
          router.push('/dyn/' + baseid + '/update');
        }
    },
  },

  computed: {

    canSearch(): boolean {
      return this.typ != undefined && (this.typ.toLowerCase() == 'fieldnames'
        || this.typ.toLowerCase() == 'typen');
    }
  },
  mounted() {
    this.typ = this.$route.params.typ.toString();
    this.search();
  },
});
</script>
