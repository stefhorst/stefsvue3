/* eslint-disable */

<template>
  <q-bar class="bg-green-1">
    <q-select
      append-to-body
      v-model="selectedtypen"
      :options="typen"
      dense
      attach
      chips
      deletable-chips
      label="Kategorien"
      multiple
    ></q-select>
    <q-space />
    <q-btn
      :disabled="!canNeu()"
      color="green-4"
      outline
      rounded
      class="mr-sm-1 float-right"
      @click="newItem()"
      >Neu</q-btn
    >
    <q-space />
    <q-btn
      v-if="canReport()"
      :disabled="!selectedtypen || selectedtypen.length > 1"
      dense
      rounded
      type="button"
      @click="report()"
      v-b-tooltip.hover
      title="Datenliste"
    >
      <q-icon name="folder_open"></q-icon> Liste
    </q-btn>
    <q-btn
      v-if="canExcel()"
      :disabled="!selectedtypen || selectedtypen.length > 1"
      size="sm"
      rounded
      type="button"
      variant="success"
      @click="excel()"
      v-b-tooltip.hover
      title="Als Excel ausgeben..."
    >
      <q-icon name="book"></q-icon>Excel
    </q-btn>
    <q-btn
      v-if="canPrint()"
      :disabled="!selectedtypen || selectedtypen.length > 1"
      variant="success"
      size="sm"
      rounded
      type="button"
      @click="print()"
      v-b-tooltip.hover
      title="Als PDF ausgeben..."
    >
      <q-icon name="print"></q-icon> Pdf
    </q-btn>
  </q-bar>
  <q-table
    title="Gefunden...."
    :rows="viewmodels"
    :columns="fields"
    row-key="id"
    auto-width
    v-model:pagination="pagination"
    wrap-cells
    @row-click="onRowSelected"
  ></q-table>

  <!--   <div class="src">
    <v-container fluid>
      <b-row class="my-1">
        <b-col cols="8">
          <b-form-group
            id="'labelsrach"
            label-cols-sm="2"
            label-cols-lg="2"
            label="Suchen"
            style="color: darkblue"
          >
            <b-input-group>
              <b-form-input
                block
                v-model="srchtext"
                size="sm"
                type="search"
                class="mr-sm-2"
                @keyup.enter="search(selectedtypen, 0)"
                placeholder="Such mal.."
              ></b-form-input>
              <b-input-group-append>
                <q-btn
                  variant="search"
                  size="sm"
                  type="button"
                  class="mr-sm-1"
                  @click="search(selectedtypen, 0)"
                  v-b-tooltip.hover
                  title="suchen"
                >
                  <v-icon color="blue" small>search</v-icon>
                </q-btn>
              </b-input-group-append>
              <b-input-group-append>
                <q-btn
                  @click="bettersearch()"
                  variant="search"
                  size="sm"
                  type="button"
                  class="mr-sm-1"
                  v-b-tooltip.hover
                  title="Besser suchen"
                >
                  <v-icon color="blue darken-2" small>call_split</v-icon>
                </q-btn>
              </b-input-group-append>
              <b-input-group-append
                v-if="this.viewmodel && this.viewmodel.length > 0"
              >
                <q-btn
                  @click="forward()"
                  variant="search"
                  size="sm"
                  type="button"
                  class="mr-sm-1"
                  v-b-tooltip.hover
                  title="Nächste..."
                >
                  <v-icon color="blue darken-2" small>forward</v-icon>
                </q-btn>
              </b-input-group-append>
            </b-input-group>
          </b-form-group>
        </b-col>

        <b-col cols="2">
          <b-dropdown
            dropdown-append-to-body
            variant="info"
            v-if="selectedtypen && selectedtypen.length == 1"
          >
            <b-dropdown-item>
              <q-btn
                v-if="canReport()"
                :disabled="!selectedtypen || selectedtypen.length > 1"
                variant="success"
                size="sm"
                rounded
                type="button"
                @click="report()"
                v-b-tooltip.hover
                title="Datenliste"
              >
                <v-icon small>folder_open</v-icon> Liste
              </q-btn>
            </b-dropdown-item>
            <b-dropdown-item>
              <q-btn
                v-if="canExcel()"
                :disabled="!selectedtypen || selectedtypen.length > 1"
                size="sm"
                rounded
                type="button"
                variant="success"
                @click="excel()"
                v-b-tooltip.hover
                title="Als Excel ausgeben..."
              >
                <v-icon small>book</v-icon>Excel
              </q-btn>
            </b-dropdown-item>
            <b-dropdown-item>
              <q-btn
                v-if="canPrint()"
                :disabled="!selectedtypen || selectedtypen.length > 1"
                variant="success"
                size="sm"
                rounded
                type="button"
                @click="print()"
                v-b-tooltip.hover
                title="Als PDF ausgeben..."
              >
                <v-icon small>print</v-icon> Pdf
              </q-btn>
            </b-dropdown-item>
          </b-dropdown>
        </b-col>
        <b-col cols="2">
          <q-btn
            :disabled="!canNeu()"
            color="green-4"
            outline
            rounded
            class="mr-sm-1 float-right"
            color="green"
            @click="newItem()"
            >Neu</q-btn
          >
        </b-col>
      </b-row>
      <b-row>
        <v-select
          append-to-body
          v-model="selectedtypen"
          :items="typen"
          dense
          attach
          chips
          deletable-chips
          label="Kategorien"
          multiple
          @input="search(selectedtypen, 0)"
        ></v-select>
      </b-row>
    </v-container>

    <v-container fluid>
      <v-row>
        <v-col
          :cols="field.cols"
          style="
            padding-left: 1.5rem;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          "
          v-for="field in fields"
          :key="field.text"
          dark
          >{{ field.text }}</v-col
        >
      </v-row>
      <hr />
      <v-virtual-scroll height="1000" item-height="50" :items="viewmodels">
        <template v-slot:default="{ item }">
          <v-row @click="onRowSelected(item)" class="green-bg">
            <v-col
              style="
                padding-left: 1.5rem;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
              "
              :cols="field.cols"
              v-for="field in fields"
              :key="field.value"
              bench="1"
            >
              {{ item[field.value] }}
            </v-col>
          </v-row>
        </template>
      </v-virtual-scroll>
    </v-container>
  </div> -->
</template>

<script lang="ts">
import Vue, { defineComponent, inject, ref } from 'vue';

import { dataService } from '../Services/DataServices';

import {
  globalWhatsUpService,
  globalUserService,
  globalInfoService,
  globalSrchService,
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
} from '../Services/Interfaces';
import LoginViewModel from 'src/Services/LoginViewModel';

export default defineComponent({
  name: 'SrcResultComponent',
  components: {},
  setup() {
    const typen = ref([]);

    const selectedtypen = ref([]);
    const typ = ref('');
    const user = ref(<IUser>{});

    const searchtype = ref(<SearchType>{});

    const viewmodel = ref(new Array<IStrValue>());
    const msg = '';

    const srchtext = '';
    const typename = '';

    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    if (loginViewModel == undefined)
      throw new Error('inject Error loginViewModel');

    const fields = ref([
      {
        name: 'base_identifier',
        field: 'base_identifier',
        label: 'Name',
        sortable: true,
        align: 'left',
      },
      {
        name: 'strvalue',
        field: 'strvalue',
        label: 'Text found',
        sortable: true,
      },
      {
        name: 'typname',
        field: 'typname',
        label: 'Typ',
        sortable: true,
      },
    ]);

    return {
      typen,
      loginViewModel,
      selectedtypen,
      typ,
      user,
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
    viewmodels(): IStrValue[] {
      return this.viewmodel;
    },
  },
  methods: {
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
    bettersearch(): void {
      if (this.srchtext.indexOf('*') > -1) {
        this.srchtext = this.srchtext.replace('*', '').replace('*', '');
        this.srchtext = '%' + this.srchtext + '%';
        this.srchtext = this.srchtext.replace('%%', '%');
      } else if (this.srchtext.indexOf('%') > -1) {
        this.srchtext = this.srchtext.replace('%', '').replace('%', '');
        this.srchtext = '*' + this.srchtext + '*';
        this.srchtext = this.srchtext.replace('**', '*');
      } else {
        this.srchtext = '*' + this.srchtext.trim() + '*';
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

      dataService.InitbyToken(this.user.token);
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

      dataService.InitbyToken(this.user.token);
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

      dataService.InitbyToken(this.user.token);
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
      router.push('/dyn/' + -1 + '/create/' + this.selectedtypen[0]);
    },

    canNeu(): boolean {
      return this.selectedtypen != undefined && this.selectedtypen.length == 1;
    },

    changeClick(e: any): void {
      if (e && e.length == 0) return;
      this.search(e, 0);
    },

    onRowSelected(evt: any, record: any, index: number) {
      router.push('/dyn/' + record.base_id + '/update/record');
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
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Typ für Suche unbekannt ',
          error: '',
        });
        return;
      }

      globalInfoService.sendMessage(<IInfo>{
        msg: '',
        error: null,
        type: InfoType.loading,
      });

      globalappcontrolService.sendMessage(<IAppControl>{
        searchmenuenabled: false,
      });

      var p = <ISrchValue>{
        smallerthanbaseid: smallerthanbaseid,
        searchtype: this.searchtype,
        strvalue: this.srchtext,
        typenames: selectedtypen,
        top:
          this.srchtext == undefined ||
          this.srchtext.length == 0 ||
          this.srchtext == '*' ||
          this.srchtext == '%'
            ? 100 * 10
            : 0,
      };
      dataService.InitbyToken(this.user.token);
      dataService
        .post<ISrchValue, IStrValue[]>('Service/GetValues', p)
        .then((d) => {
          if (
            this.searchtype == SearchType.FullText ||
            this.searchtype == SearchType.LastSearch
          ) {
            this.selectedtypen = new Array<string>();
            d.forEach((element) => {
              if (
                this.selectedtypen.filter((t) => t == element.typname).length ==
                0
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
          store.state.favoritetypen = this.selectedtypen;
          store.dispatch('srchtext', this.srchtext);

          if (this.srchtext.length > 1 && d.length > 0) {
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
        });
    },

    getSearchIcon(): any {
      return new URL('../assets/repeat.png', import.meta.url).href;
    },
    loadbyParam(): void {
      try {
        this.searchtype = Number(this.$route.params.searchtype)
          ? Number(this.$route.params.searchtype)
          : 0;
        this.srchtext =
          this.$route.params.srchtext == undefined
            ? store.getters.srchtxt
            : this.$route.params.srchtext.toString();

        if (
          this.$route.params.srchtext &&
          this.$route.params.srchtext.toString() == 'all'
        ) {
          this.srchtext = '%';
        } else if (
          this.$route.params.srchtext &&
          this.$route.params.srchtext.indexOf('*') == -1
        ) {
          this.srchtext = '*' + this.$route.params.srchtext + '*';
        }
        this.typ = this.$route.params.typ;
        this.msg = '';
        if (
          this.typen &&
          this.typen.length > 0 &&
          store.getters.favoritetypen &&
          store.getters.favoritetypen.length > 0
        ) {
          this.selectedtypen = store.getters.favoritetypen;
          this.search(this.selectedtypen, 0);
        } else {
          this.loginViewModel.GetUser().then((user) => {
            this.user = user;
            this.loginViewModel.getTypen(user.token).then((t) => {
              this.typen = t;
              this.selectedtypen =
                this.typ != undefined && this.typ.length > 2
                  ? this.typ.split(';')
                  : store.getters.favoritetypen &&
                    store.getters.favoritetypen.length > 0
                  ? store.getters.favoritetypen
                  : <string[]>['Adresse'];
              this.search(this.selectedtypen, 0);
            });
          });
        }
      } catch (e) {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Sorry, Fehler beim Starten der Suche ... ',
          error: e,
        });
      }
    },
  },

  created() {
    globalSrchService.getMessage().subscribe((f) => {
      this.srchtext = f.search || f.keyword;
      this.searchtype = f.searchtype;
      this.search(f.typnames, 0);
    });
  },

  beforeRouteUpdate(to, from, next) {
    this.loadbyParam();
    next();
  },

  mounted() {
    this.loadbyParam();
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
