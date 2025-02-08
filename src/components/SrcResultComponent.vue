<template>
  <div class="q-pa-md">
    <Titel :title="getTitle">
          <q-input  borderless dense class=" q-ml-md  bg-grey-1 float-right" style="width: 30%, float: right;"
           @keydown.enter="freetextsearch" v-model="srchtext" >
          </q-input>
            <q-btn rounded dense
            v-if="canBetterSearch"
            @click="bettersearch()"
            class="q-ml-xs bg-blue-1 "
            type="button"
            title="Besser suchen"
          >
            <q-tooltip>Besser suchen</q-tooltip>
            <q-icon style="height: 15px;" class="text-green-7 bg-grey-1"  name="star"></q-icon>
          </q-btn>

    </Titel>
    <q-bar class="bg-green-1">
      <q-select
        v-model="selectedtypen"
        style="min-width: 10%;"
        :options="typen"
        clearable
        deletable-chips
        @update:model-value="changeClick"
        @clear="closetypen"
        label="Typen"
        multiple
      >
        <template v-slot:no-option>
          <q-item>
            <q-item-section class="text-grey-3"> Nix </q-item-section>
          </q-item>
        </template>
        <template v-slot:after-options>
          <q-item
            class="text-secondary"
            clickable
            v-close-popup

          >
            <q-item-section>Schließen</q-item-section>
          </q-item>
          <q-separator />
        </template>
      </q-select>



      <q-btn
        :disabled="!canNeu()"
        class="bg-white text-green-7 float-right"
        outline
        rounded
        @click="newItem()"
        >Neu
        <q-tooltip>Neu {{ selectedtypen[0] }}</q-tooltip>
      </q-btn>

      <q-space />
      <q-btn
        v-if="canReport()"
        :disabled="!selectedtypen || selectedtypen.length > 1"
        rounded
        type="button"
        @click="report()"
        title="Datenliste"
      >
        <q-icon name="folder_open"></q-icon> Liste
      </q-btn>
      <q-btn
        v-if="canExcel()"
        :disabled="!selectedtypen || selectedtypen.length > 1"
        rounded
        type="button"
        variant="success"
        @click="excel()"
        title="Als Excel ausgeben..."
      >
        <q-icon name="book"></q-icon>Excel
      </q-btn>
      <q-btn
        v-if="canPrint()"
        :disabled="!selectedtypen || selectedtypen.length > 1"
        variant="success"
        rounded
        type="button"
        @click="print()"
        title="Als PDF ausgeben..."
      >
        <q-icon name="print"></q-icon> Pdf
      </q-btn>
    </q-bar>
    <q-table
      :rows="viewmodels"
      :columns="fields"
      :loading="loading"
      row-key="id"
      auto-width
      v-model:pagination="pagination"
      wrap-cells
      @row-click="onRowSelected"
    ></q-table>
  </div>
</template>

<script lang="ts">
import { defineComponent, inject, ref } from 'vue';
import Titel from 'src/components/Titel.vue';
import { dataService } from '../Services/DataServices';

import {
  globalInfoService,
  globalappcontrolService,
  globalLastSrchService,
} from '../Services/GlobalService';

import router from '../router';
import store from '../store/store';
import { InfoType, SearchType } from '../Services/enums';
import {
  IInfo,
  IStrValue,
  ISrchValue,
  IUser,
  IAppControl,
  IReportOutput,
  IOutput,
  IFullText,
IBaseResult,
} from '../Services/Interfaces';
import LoginViewModel from 'src/Services/LoginViewModel';
import { textSpanIntersectsWithTextSpan } from 'typescript';

export default defineComponent({
  name: 'SrcResultComponent',
  components: { Titel },
  setup() {
    const typen = ref(new Array<string>());

    const selectedtypen = ref(new Array<string>());
    const typ = ref('');


    const searchtype = ref(SearchType.unbekannt);

    const viewmodel = ref(new Array<IStrValue>());
    const msg = '';

    const srchtext = ref(store.getters.srchtext ?? '');
    const typename = ref('');

    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    if (loginViewModel == undefined)
      throw new Error('inject Error loginViewModel');

    const fields = ref(<any>[
      {
        field: 'base_identifier',
        label: 'Name',

        align: 'left',
      },
      {
        field: 'strvalue',
        label: 'Text found',

        align: 'left',
      },
      {
        field: 'typname',
        label: 'Typ',

        align: 'left',
      },
    ]);

    return {
      typen,
      loginViewModel,
      loading: ref(false),
      selectedtypen,
      typenasString: typ,
      memo: ref(false),
      searchtype,
      viewmodel,
      msg,
      srchtext,
      typename,
      fields,
      pagination: ref({
        rowsPerPage: 15,
      }),
    };
  },

  computed: {
    canBetterSearch(): boolean {
      return (
        this.srchtext != undefined &&
        this.srchtext.replaceAll('*', '').length > 0
      );
    },
    viewmodels(): IStrValue[] {
      return this.viewmodel;
    },
    getTitle(): string {
      return this.viewmodel == undefined || this.viewmodel.length == 0
        ? this.srchtext ?  ' ' : ' '
        : ' ' ;
    },
  },
  methods: {
    closetypen()
    {
      this.selectedtypen = [];
      this.search(this.selectedtypen, 0);
    },
    canPrint(): boolean {
      if (store.getters.user == undefined) return false;
      if (store.getters.user.email == undefined) return false;
      return (
        this.selectedtypen &&
        this.selectedtypen.length == 1 &&
        store.getters.user.email.toLowerCase() == 'stefhorst@hotmail.com'
      );
    },

    canExcel(): boolean {
      return this.canPrint();
    },

    canReport(): boolean {
      if (store.getters.user == undefined) return false;
      if (store.getters.user.email == undefined) return false;
      return (
        this.selectedtypen &&
        this.selectedtypen.length == 1 &&
        store.getters.user.email.toLowerCase() == 'stefhorst@hotmail.com'
      );
    },

    forward(): void {
      var max = Math.max(...this.viewmodel.map((d) => d.base_id));
      this.search(this.selectedtypen, max);
    },
    freetextsearch()
    {
      this.searchtype = SearchType.FreeText;

      this.search(this.selectedtypen, 0);
    },
    bettersearch(): void {
      if (this.srchtext.indexOf('[') > -1)
      {
        this.memo = true;
      } else if (this.srchtext.startsWith('*') &&  this.srchtext.endsWith('*')) {
        this.srchtext = this.srchtext.replace('*', '').replace('*', '');
        this.srchtext = this.srchtext + '%';
        this.srchtext = this.srchtext.replace('%%', '%');
         } else if (this.srchtext.indexOf('%') > -1 && this.srchtext.startsWith('%')  == false) {
        this.srchtext = this.srchtext.replace('%', '').replace('%', '');
        this.srchtext = '%' + this.srchtext + '%';
        this.srchtext = this.srchtext.replace('**', '*');
      } else if (this.srchtext.indexOf('%') > -1) {
        this.srchtext = this.srchtext.replace('%', '').replace('%', '');
        this.srchtext = '*' + this.srchtext + '*';
        this.srchtext = this.srchtext.replace('**', '*');
      } else  if (  this.srchtext.endsWith('*')) {
        this.srchtext = '*' + this.srchtext.trim() ;
      } else if (  !this.srchtext.endsWith('*')) {
        this.srchtext =  this.srchtext.trim() + '*';
      } else
      {
        this.memo = true;
        this.selectedtypen = [];
      }
      this.search(this.selectedtypen, 0);
    },

    print(): void {
      if (!this.selectedtypen || this.selectedtypen.length > 1) return;

      globalInfoService.sendMessage(<IInfo>{
        msg: 'Pdf wird erstellt.......',
        error: null,
        type: InfoType.loading,
      });

      dataService.InitbyToken(store.getters.user.token);
      dataService
        .post<ISrchValue, IOutput>('Service/LoadPDFData', <ISrchValue>{
          strvalue: this.srchtext,
          typenames: this.selectedtypen,
          searchtype: SearchType.unbekannt,
        })
        .then((d) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: d.label,
            error: d.error,
            type: InfoType.info,
            link: d.link,
          });
        })
        .catch((ex) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Sorry.... PDF wurde nicht gemacht... :(',
            error: ex,
            type: InfoType.error,
          });
        });
    },

    excel(): void {
      if (!this.selectedtypen || this.selectedtypen.length > 1) return;

      globalInfoService.sendMessage(<IInfo>{
        msg: 'Excel wird erstellt.......',
        error: null,
        type: InfoType.loading,
      });

      dataService.InitbyToken(store.getters.user.token);
      dataService
        .post<ISrchValue, IOutput>('Service/LoadExcelData', <ISrchValue>{
          strvalue: this.srchtext,
          typenames: this.selectedtypen,
          searchtype: SearchType.unbekannt,
        })
        .then((d) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: d.label,
            error: d.error,
            type: InfoType.info,
            link: d.link,
          });
        })
        .catch((ex) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Sorry.... Excel wurde nicht gemacht... :(',
            error: ex,
            type: InfoType.error,
          });
        });
    },

    report(): void {
      if (!this.selectedtypen || this.selectedtypen.length > 1) return;

      globalInfoService.sendMessage(<IInfo>{
        msg: 'Report wird erstellt.......',
        error: null,
        type: InfoType.loading,
      });

      dataService.InitbyToken(store.getters.user.token);
      dataService
        .post<ISrchValue, IReportOutput>('Service/LoadReportData', <ISrchValue>{
          strvalue: this.srchtext,
          typenames: this.selectedtypen,
          searchtype: SearchType.unbekannt,
        })
        .then((d) => {
          store.state.array = d.array;
          store.state.columns = d.columns;
          router.push('/grid/report');

          globalInfoService.sendMessage(<IInfo>{
            msg: d.label,
            error: d.error,
            type: d.error ? InfoType.warning : InfoType.info,
            link: d.link,
          });
        })
        .catch((ex) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Sorry.... Ausgabe wurde nicht gemacht... :(',
            error: ex,
            type: InfoType.error,
          });
        });
    },

    remove(item: any) {
      this.selectedtypen.splice(this.selectedtypen.indexOf(item), 1);
      this.selectedtypen = [...this.selectedtypen];
    },

    newItem(): void {
      if (!this.canNeu()) return;
      router.push('/dyn/0/create/' + this.selectedtypen[0]);
    },

    canNeu(): boolean {
      return this.selectedtypen != undefined && this.selectedtypen.length == 1;
    },

    changeClick(e: any): void {
      if (this.selectedtypen == undefined || this.selectedtypen.length == 0) return;
      if (e && e.length == 0) return;
      this.searchtype = SearchType.FullText;
      this.search(e, 0);
    },

    onRowSelected(evt: any, record: any, index: number) {
      let routdas = '/srch/' + this.srchtext + '/' + this.selectedtypen.join('_') + '/' + this.searchtype;
    //  history.pushState(null,"", routdas);

      router.push('/dyn/' + record.base_id + '/update/record')
    },

    edit(baseid: number): void {
      router.push('/dyn/' + baseid + '/update/record');
    },

    destroyed(): void {
      globalappcontrolService.sendMessage(<IAppControl>{
        searchmenuenabled: true,
      });
    },
    search(selectedtypen: string[] | string, smallerthanbaseid: number): void {
      if (
        !selectedtypen ||
        selectedtypen == undefined ||
        selectedtypen.length == undefined ||
        selectedtypen.length == 0
      ) {
        selectedtypen = []; // alle
      }

      globalInfoService.sendMessage(<IInfo>{
        msg: '',
        error: null,
        type: InfoType.loading,
      });
      this.loading = true;
      globalappcontrolService.sendMessage(<IAppControl>{
        searchmenuenabled: false,
      });

      var p = <ISrchValue>{
        smallerthanbaseid: smallerthanbaseid,
        searchtype:  this.searchtype,
        strvalue: this.srchtext,
        typenames: selectedtypen,
        memo: this.memo,
        top:
          this.srchtext == undefined ||
            this.srchtext.length == 0 ||
            this.srchtext == '*' ||
            this.srchtext == '%'
            ? 100 * 10
            : ( selectedtypen.length == 0 ? 100 : 1000),
      };
      dataService.InitbyToken(store.getters.user.token);
      dataService
        .post<ISrchValue, IStrValue[]>('Service/GetValues', p)
        .then((d) => {
          this.loading = false;
          if (d.length > 0
          ) {
            this.selectedtypen = new Array<string>();

            d.forEach((element) => {
              if (
                this.selectedtypen.filter((t) => t == element.typname).length == 0
              ) {
                this.selectedtypen.push(element.typname);
              }
            });
          }

          this.searchtype = 0;

          globalInfoService.sendMessage(<IInfo>{
            msg:
              d.length > 500
                ? 'Mal eben ' + d.length + ' Daten gefunden .. :)'
                : '',
            error: null,
            type: InfoType.finished,
          });

          this.viewmodel = d;
          if (d && d.length > 0) {
            store.dispatch('favoritetypen', this.selectedtypen);
          }
          store.dispatch('srchtext', this.srchtext);

          if (this.srchtext.length > 1 && d.length > 0 && this.selectedtypen.length > 0) {
            var cleeard = this.srchtext
              .replace('%', '')
              .replace('*', '')
              .replace('%', '')
              .replace('*', '')
              .replace('%', '')
              .replace('*', '');
            globalLastSrchService.sendMessage(<IFullText>{
              search: cleeard,
              keyword: cleeard,
              searchtype: SearchType.LastSearch,
              typnames: this.selectedtypen,
              description: 'Erneut suchen..',
              gif: this.getSearchIcon(),
            });
          }
        })
        .catch((e) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Sorry, Fehler beim Suchen ',
            error: e,
          });
          this.loading = false;
        })
    },

    getSearchIcon(): any {
      return new URL('../assets/repeat.png', import.meta.url).href;
    },
    loadbyParam(routparams: any): void {
      try {
        this.searchtype = Number(routparams.searchtype)
          ? Number(routparams.searchtype)
          : SearchType.FullText;

      if (this.searchtype == SearchType.LastSearch)
      {
        this.searchtype = SearchType.FullText;
      }


        this.srchtext =
        store.getters.srchtext
            ? store.getters.srchtext
            : routparams.srchtext.toString();

        if (routparams.srchtext && routparams.srchtext.toString() == 'all') {
          this.srchtext = '%';
        } else if (this.searchtype != SearchType.Defined && !this.srchtext)
         {
          this.srchtext =  routparams.srchtext;
        }
        this.typenasString = routparams.typ;
        this.msg = '';
        if (
          this.typenasString && this.typenasString.toLowerCase() != 'all'
        ) {
          this.selectedtypen = this.typenasString.split("_");
          this.search(this.selectedtypen, 0);
        }

          this.loginViewModel.getTypen(store.getters.user.token).then((t) => {
            this.typen = t;

            this.selectedtypen =
              this.typenasString != undefined && this.typenasString != 'all'
                ? this.typenasString.split('_')
                : store.getters.favoritetypen &&
                  store.getters.favoritetypen.length > 0
                  ? store.getters.favoritetypen
                  : <string[]>[];
            this.search(this.selectedtypen, 0);

          });

      } catch (e) {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Sorry, Fehler beim Starten der Suche ... ',
          error: e,
        });
      }
    },
  },

  beforeRouteUpdate(to, from, next) {
    this.loadbyParam(to.params);
    next();
  },
  watch: {

  },

  mounted() {
    this.loadbyParam(this.$route.params);


  },
});
</script>
<style scoped>
.green-bg {
  background: smoke;
}

.green-bg:hover {
  /* `!important` is necessary here because Vuetify overrides this */
  background: rgb(211, 230, 206) !important;
}
</style>
