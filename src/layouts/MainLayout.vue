<template>
  <q-layout view="lHh Lpr lFf">
    <q-header class="bg-green-1 text-black" elevated>
      <q-toolbar>
        <q-btn class="q-mr-xs" flat round icon="menu" aria-label="Menu" @click="toggleLeftDrawer">
        </q-btn>
        <q-space />
        <q-icon style="cursor: pointer" round color="teal-8" size="2rem" @click="gotoIch()">
          <img :src="stefsIcon" />
          <q-tooltip>{{ appInfo }}</q-tooltip>
        </q-icon>
        <q-space />
        <q-select style="max-height: 70vH" class="bg-blue-1" input-class="text-weight-semibold text-black" label="Sprungbrett" filled v-model="model" use-input
          clearable input-debounce="400" :options="options" @clear="clearSearch($event)"
          @keydown.enter="searchEnter($event)" emit-value option-disable="inaktiv ... " @filter="filterFn">

          <template v-slot:after-options>
            <q-item class="text-secondary" clickable v-close-popup>
              <q-item-section @click="clearSearch">Schließen</q-item-section>
            </q-item>
            <q-separator />
          </template>

          <template v-slot:option="scope">
            <q-item v-bind="scope.itemProps" @click="search(scope.opt)">
              <q-item-section avatar>
                <q-img :src="getImage(scope.opt.gif)" style="height: 40px; max-width: 30px" loading="lazy" />
              </q-item-section>
              <q-item-section>
                <q-item-label>{{ scope.opt.search }}</q-item-label>
                <q-item-label caption>{{ scope.opt.description }} &ensp;{{
                  scope.opt.typnames && scope.opt.typnames.length > 0 ? scope.opt.typnames.join(",")
                    : ''
                }}</q-item-label>
              </q-item-section>
            </q-item>
          </template>
          <template v-slot:no-option>
            <q-item v-if="isLoading == false">
              <q-item-section class="text-grey">
                Nix gefunden...
              </q-item-section>
            </q-item>
          </template>
          <template v-slot:selected>
            <span class="text-weight-bold">{{ model && model.search ? model?.search : model }}</span>
          </template>
        </q-select>

        <q-fab glossy external-label vertical-actions-align="left" :color="loggedin ? 'info' : 'warning'"
          :label="menuLabel" class="“q-btn–fab-mini”" icon="keyboard_arrow_down" label-position="left" direction="down">



          <q-fab-action external-label :color="loggedin ? 'info' : 'warning'" @click="link('/login')"
            :icon="loggedin ? 'check' : 'login'" label-position="left"
            :label="loggedin ? 'Loggedin' : 'Bitte anmelden...'" />

          <q-fab-action v-if="loggedin" external-label color="secondary" @click="link('/service')" icon="settings"
            label="Service" label-position="left" />


          <q-fab-action v-if="loggedin" external-label color="warning" @click="logout" icon="logout" label="Log out... "
            label-position="left" />


          <q-separator class="full-width" color="grey-4" size="0.1rem" spaced />

            <q-fab-action v-if="canShare" external-label class="bg-white text-black" @click="share" icon="share"
            label="Teilen.." label-position="left" />

            <q-fab-action external-label color="secondary" @click="fulltoggle()" icon="open_in_full"
            :label="fullisActive == true ? 'Normal' : 'Vollbild'" label-position="left" />


            <q-fab-action v-if="newandroidversion != null" :disable="downloadingVersion" external-label class="bg-amber-3 text-green-10" fade-in
            @click="newversion" icon="alarm" :label="newandroidversion.message" label-position="left" />

        </q-fab>
      </q-toolbar>
      <Intro></Intro>
      <q-tabs>
        <q-route-tab to="/" class="text-blue-10 bg-white" icon="home">
          <q-tooltip>Was ist los ?</q-tooltip>
        </q-route-tab>
        <q-route-tab :to="startcalendar" class="text-red-10 bg-white" icon="schedule">
          <q-tooltip>Kalender</q-tooltip>
        </q-route-tab>
        <q-route-tab to="/chatting" class="text-green-10 bg-white" icon="message">
          <q-tooltip>Nachrichten </q-tooltip>
        </q-route-tab>
        <q-route-tab v-if="allowKurse" to="/kurse" icon="money" class="text-amber-10 bg-white">
          <q-tooltip>Kurse</q-tooltip>
        </q-route-tab>
      </q-tabs>
    </q-header>

    <q-drawer class="bg-green-1 text-black" v-model="leftDrawerOpen" bordered>
      <q-list>
        <q-item-label class="text-center text-black" header @click="toggleLeftDrawer">
          <q-item-section style="align-content: center">
            <q-icon size="lg">
              <img :src="logo" />
            </q-icon>
          </q-item-section>
        </q-item-label>
        <q-item v-for="item in naventries" :key="item.base_id">
          <q-btn no-caps class="full-width" color="blue-8" outline @click="gotoLink(item)" rounded>
            {{ item.title }}
          </q-btn>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script lang="ts">
import { AppFullscreen } from 'quasar'
import { useQuasar } from 'quasar'
import router from 'src/router';
import { dataService } from 'src/Services/DataServices';
import { CrudType, InfoType, SearchType } from 'src/Services/enums';
import {
  globalappcontrolService,
  globalInfoActionService,
  globalInfoService,
  globalInnerLinkService,
  globalLastSrchService,
  globalUpdateDetailService,
} from 'src/Services/GlobalService';
import {
  IAppControl,
  IBaseResult,
  IBaseObjectResult,
  ICryptData,
  IFullText,
  IFullTextBase,
  IInfo,
  INav,
  IRelation,
  IStrDetailValue,
  IUpdateValueModel,
  IUser,
} from 'src/Services/Interfaces';
import LoginViewModel from 'src/Services/LoginViewModel';
import Intro from 'src/components/Intro.vue';
import Titel from 'src/components/Titel.vue';
import { defineComponent, inject, ref } from 'vue';
import store from 'src/store/store';
import { useRoute } from 'vue-router';
import { indedbService } from 'src/api/indexdbService';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';


export default defineComponent({
  components: { Intro, Titel },
  name: 'MainLayout',
  emits: ['onModelChanged'],
  setup() {
    const destroy$ = new Subject<boolean>();
    const user = ref(<IUser>{});
    const routerList = ref(new Array<IFullText>());
    const srchlist = ref(new Array<IFullText>());
    const options = ref(new Array<IFullText>());

    const toggleMenu = ref(true);
    const leftDrawerOpen = ref(false);
    const picture = ref('');
    const typen = ref(new Array<string>());
    const showSearchMenue = ref(false);
    const logo = new URL('../assets/logo.png', import.meta.url).href;
    const stefsIcon = ref(new URL('../assets/logo.png', import.meta.url).href);
    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    const cryptojs = inject('cryptojs') as any;
    const model = ref<IFullText | string>();
    const naventries = ref(new Array<INav>());
    var d = new Date();

    const startcalendar =
      '/days/' +
      d.getFullYear() +
      '-' +
      (d.getMonth() + 1) +
      '-' +
      d.getDate() +
      '/1/0/false';
    if (loginViewModel == undefined)
      throw new Error('inject Error loginViewModel');

    const route = useRoute();

    return {
      naventries,
      route,
      stefsIcon,
      srchlist,
      logo,
      user,
      destroy$,
      cryptojs,
      options,
      loginViewModel,
      showSearchMenue,
      toggleMenu,
      model,
      leftDrawerOpen,
      routerList,
      picture,
      typen,
      isLoading: false,
      newandroidversion: ref<IBaseObjectResult | null>(null),
      downloadingVersion: ref(false),
      startcalendar,

      searchInput: ref(''),
      timeoutId: undefined,
      moresearch: ref(false),
      fullisActive: ref(false),
      clickFn(e: any) {
        alert('from');
      },
    };
  },

  computed: {
    currentRoute() {
      return this.route.path;
    },
    loggedin() {
      return this.loginViewModel.loggedin();
    },
    canShare() {
      return typeof navigator.canShare === 'function';
    },
    bandwidth() {
      const connection = (<any>navigator)['connection'] as any;
      if (connection && connection.downlink) {
        return connection.effectiveType + ', ' + connection.downlink + ' mbit/sec';
      }
      return '';
    },
    menuLabel() {
      return this.bandwidth ? 'Netz ' + this.bandwidth : '';
    },
    allowKurse() {
      return this.loginViewModel.AllowKurse();
    },
    appInfo() {
      return store.getters.user?.name;
    },
  },

  created() {

    globalUpdateDetailService
      .getMessage()
      .pipe(takeUntil(this.destroy$))
      .subscribe((update) => {
        const crud = update.crud.toLowerCase();
        const staticTableOwnsUpdate =
          this.route.path.startsWith('/static/') &&
          [
            CrudType.deletebase,
            CrudType.deletevalue,
            CrudType.updatememovalue,
            CrudType.updatestrvalue,
          ].includes(crud as CrudType);
        if (staticTableOwnsUpdate) return;

        if (crud == CrudType.updatefieldvalue) {
          dataService.InitbyToken(store.getters.user.token);
          dataService
            .get<IBaseResult>(
              'Service/UpdateFieldValuebyBaseId/' +
                update.base_id +
                '/' +
                update.fieldname +
                '/' +
                update.strvalue,
            )
            .then((d) => {
              if (d.error) {
                globalInfoService.sendMessage(<IInfo>{
                  msg:
                    update.base_identifier +
                    ' konnte nicht aktualisiert werden',
                  error: d.error,
                  type: InfoType.warning,
                });
              } else {
                globalInfoService.sendMessage(<IInfo>{
                  msg: update.base_identifier + ' aktualisiert',
                  error: null,
                  type: InfoType.debug,
                });
              }
            });
        } else if (crud == CrudType.deletechildbaseid) {
          dataService.InitbyToken(store.getters.user.token);
          dataService
            .get<IBaseResult>(
              'Service/DeleteBaseValue/' + update.child_base_id,
            )
            .then((r) => {
              update.error = r.error;
              globalInfoService.sendMessage(<IInfo>{
                id: update.id,
                msg: 'Relation komplett gelöscht..',
                type: InfoType.warning,
                error: r.message,
                loading: false,
              });
            })
            .catch((e) => {
              globalInfoService.sendMessage(<IInfo>{
                msg: 'Datensatz konnte nicht gelöscht werden ... ',
                error: e,
              });
            });
        } else if (crud == CrudType.updatechildbaseid) {
          if (update.id < 1 || update.child_base_id == undefined) return;
          dataService.InitbyToken(store.getters.user.token);
          dataService
            .get<IBaseResult>(
              'Service/UpdateChildRelation/' +
                update.id +
                '/' +
                +update.child_base_id +
                '/' +
                update.strvalue,
            )
            .catch((e) => {
              globalInfoService.sendMessage(<IInfo>{
                msg: 'Verknüpfung konnte nicht gesetzt werden ... ',
                error: e,
              });
            });
        } else if (crud == CrudType.deletebase) {
          dataService.InitbyToken(store.getters.user.token);
          dataService
            .get<IBaseResult>('Service/DeleteBaseValue/' + update.base_id)
            .then((r) => {
              update.error = r.error;
              globalInfoService.sendMessage(<IInfo>{
                id: update.id,
                msg: 'Komplett gelöscht..',
                type: InfoType.warning,
                error: r.message,
                loading: false,
              });
            })
            .catch((e) => {
              globalInfoService.sendMessage(<IInfo>{
                msg: 'Datensatz konnte nicht gelöscht werden ... ',
                error: e,
              });
            });
        } else if (crud == CrudType.deletevalue) {
          if (update.id < 1) return;
          dataService.InitbyToken(store.getters.user.token);
          dataService
            .get<IBaseResult>('Service/DeleteValue/' + update.id)
            .then((r) => {
              update.error = r.error;
              globalInfoActionService.sendMessage(<IInfo>{
                id: update.id,
                msg: 'Löschen..',
                type: InfoType.warning,
                error: r.message,
                loading: false,
              });
            })
            .catch((e) => {
              globalInfoService.sendMessage(<IInfo>{
                msg: 'Nicht gelöscht ... ',
                error: e,
              });
            });
        } else if (crud == CrudType.updatememovalue) {
          if (update.id < 1) return;
          dataService.InitbyToken(store.getters.user.token);
          dataService
            .post<any, IUpdateValueModel>(
              'Service/UpdateMemoValue',
              <IUpdateValueModel>{
                value_id: update.id,
                txtvalue: update.memovalue,
              },
            )
            .catch((e) => {
              globalInfoService.sendMessage(<IInfo>{
                msg: 'Could not update memo,... ',
                error: e,
              });
            });
        } else if (
          update.valuetyp.toLowerCase() == 'secure' &&
          crud == CrudType.updatestrvalue
        ) {
          if (!update.strvalue) return;
          if (<any>update.strvalue instanceof Date) {
            globalInfoService.sendMessage(<IInfo>{
              msg: 'Update des Wertes geht leider nicht ...',
              error: new Error('Es kann kein Datum gespeichert werden'),
            });
          }
          const currentUser = store.getters.user;
          dataService
            .GetEncryptCode(currentUser.base_id)
            .then((code) => {
              dataService.InitbyToken(store.getters.user.token);
              const crypt = dataService.Encrypt(
                this.cryptojs,
                code.key,
                update.strvalue,
              );
              const encryptedData = <ICryptData>{
                id: update.id,
                encryptedtext: crypt,
              };
              dataService
                .post<ICryptData, any>(
                  'Service/UpdateSecureValue',
                  encryptedData,
                )
                .catch((e) => {
                  globalInfoService.sendMessage(<IInfo>{
                    msg: 'Update des Wertes geht leider nicht ...',
                    error: e,
                  });
                });
            })
            .catch((ex) => {
              globalInfoService.sendMessage(<IInfo>{
                msg: 'Unmöglich sichere Daten zu speichern',
                error: ex,
              });
            });
        } else if (crud == CrudType.updatestrvalue) {
          if (update.id < 1) return;
          dataService.InitbyToken(store.getters.user.token);
          dataService
            .get<any>(
              'Service/UpdateStrValue?valueid=' +
                update.id +
                '&strvalue=' +
                encodeURIComponent(update.strvalue),
            )
            .catch((e) => {
              globalInfoService.sendMessage(<IInfo>{
                msg: 'Update des Wertes geht leider nicht ...',
                error: e,
              });
            });
        } else {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Unbekannte Aktion ' + update.crud,
            type: InfoType.warning,
          });
        }
      });


    this.routerList = this.getRouterLinks();
    this.srchlist = this.srchlist.filter(
      (t) => t.searchtype != SearchType.Router,
    );
    this.routerList.forEach((r) => {
      this.srchlist.push(r);
    });
    this.srchlist = this.srchlist.filter(
      (t) => t.searchtype != SearchType.Defined,
    );

    globalInnerLinkService.getMessage().subscribe((d) => {
      this.fillinnerLinks(d);
    });

    globalappcontrolService.getMessage().subscribe((g) => {
      if (g.searchmenuenabled != undefined) {
        this.showSearchMenue = g.searchmenuenabled;
      }
      if (g.searchmenuenabled == true) {
        this.loadOuterlinks();
      }
    });

    globalLastSrchService.getMessage().subscribe((sr) => {
      if (
        this.srchlist.filter(
          (t) =>
            t.searchtype == SearchType.LastSearch &&
            t.search != undefined &&
            sr != undefined &&
            sr.search &&
            t.search == sr.search,
        ).length == 0
      ) {
        this.srchlist.unshift(sr);

        var lastsrch = this.srchlist.filter(
          (t) => t.searchtype == SearchType.LastSearch,
        );
        if (lastsrch.length > 5) {
          var last = lastsrch.slice(4);
          for (let index = 0; index < last.length; index++) {
            this.srchlist.splice(index, 1);
          }
        }
      }
      this.options = [...this.srchlist];
      this.model = { ...sr };
    });

    this.loginViewModel.GetUser().then((user) => {
      this.user = user;
      store.dispatch('user', user);
      if (this.naventries.length == 0) {
        this.loginViewModel.createNaventries(user).then((navs) => {
          this.naventries = navs;
        });

      }
      this.getDefinedLinks().forEach((l) => {
        this.srchlist.push(l);
      });
      globalappcontrolService.sendMessage(<IAppControl>{
        searchmenuenabled: true,
      });
      dataService.InitbyToken(user.token);
      dataService
        .get<IUser>('Service/GetUserInfos')
        .then((us) => {
          this.user = user;
          this.user.token = user.token
          store.dispatch('user', user);
          this.loadInnerlinks();
          this.loadOuterlinks();
        })
        .catch((e) => {
          indedbService.deleteDB();
          store.dispatch('user', <IUser>{});
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Getting Userdata fails',
            error: e,
            type: InfoType.LoginError
          });
          router.push('/login');
        });

      var url = 'Service/getTypen';

      var p = dataService
        .get<string[]>(url)
        .then((g) => {
          this.typen = g ?? [];
          this.srchlist = this.srchlist.filter(
            (t) => t.searchtype != SearchType.NachTypname,
          );
          this.typen.map((g) => {
            this.srchlist.push(<IFullText>{
              search: g,
              typnames: <string[]>[g],
              searchtype: SearchType.NachTypname,
              description: 'Hier suchen ..',
              gif: this.getPantherIcon(),
            });
          });
        })
        .catch((e) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Load Typen fails...',
            error: e,
            type: InfoType.error
          });
        });

      var url = 'Service/GetPicture';
      dataService.InitbyToken(user.token);
      var promise = dataService
        .get<IBaseObjectResult>(url)
        .then((p) => {
          if (p.result) {
            this.picture = p.result;
            this.stefsIcon = new URL(this.picture, import.meta.url).href;
          }
        })
        .catch((r) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Bild gesucht und nicht gefunden... ',
            error: r,
          });
        });
      var url = 'Service/HasNewAndroidVersion';
      dataService.InitbyToken(user.token);
      var promise = dataService
        .get<IBaseObjectResult>(url)
        .then((p) => {
          if (p.result) {
            this.newandroidversion = p;
          }
        })
        .catch((r) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Versionsupdate... ',
            error: r,
          });
        });
    });



  },

  mounted() {
    this.leftDrawerOpen = false;

  },

  unmounted() {
    this.destroy$.next(true);
    this.destroy$.complete();
  },

  methods: {
    async newversion() {
      if (this.downloadingVersion || !this.newandroidversion) return;
      try {
        if (!this.loginViewModel.isAndroid && !import.meta.env.QUASAR_DEV) {

          globalInfoService.sendMessage(<IInfo>{
            msg: 'Eine neue Version ist vorhanden, kann aber nur vom Android Gerät verwendet werden ..(',
            error: null,
            type: InfoType.info,
            styleColor: 'green'
          });


        }
        this.downloadingVersion = true;
        dataService.InitbyToken(store.getters.user.token);
        const filename = this.newandroidversion.result;
        const name = filename.split(/[\\/]/).pop() || '';
        await dataService.download('Service/download', filename, name).then(() => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Download abgeschlossen.',
            error: null,
            type: InfoType.finished
          });
          this.newandroidversion = null;
        globalUpdateDetailService.sendMessage(<IStrDetailValue>{
          crud: CrudType.updatefieldvalue,
          base_id: store.getters.user.base_id_einstellungen,
          fieldname: 'androidversion',
          strvalue: new Date().toLocaleDateString()
        })
        this.newandroidversion = null;

        }).catch((e) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Download fehlgeschlagen.',
            error: e,
            type: InfoType.error
          });
        });

      } catch (e) {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Download neue Version ...',
          error: e,
        });
      } finally {
        this.downloadingVersion = false;
      }
    },
    fulltoggle() {
      this.fullisActive = !this.fullisActive;
      AppFullscreen.toggle();
    },
    updateListItem(e: any): void {
      console.debug("FFFF");
    },
    canselectTypen(): boolean {
      return this.typen && this.typen.length > 0;
    },
    filterFn(val: any, update: any, abort: any) {
      if (val == '') {
        update(() => {
          this.options = [...this.srchlist];

          // here you have access to "ref" which
          // is the Vue reference of the QSelect
        });
        return;
      }
      this.options = [...this.srchlist];
      this.filter(val);
      update(() => {
        const needle = val.toLowerCase().trim();

        this.options = this.srchlist.filter(
          (v) => v.search.toLowerCase().indexOf(needle) > -1,
        );
      });
    },
    getImage(g: string) {
      return new URL(g, import.meta.url).href;
    },

    clearSearch(e: any) {
      this.searchInput = '';
      this.model = undefined;
      this.options = [...this.srchlist];
      store.dispatch('favoritetypen', []);
    },

    searchEnter(e: any): void {

      var model = null;
      if (e?.target?.value) {
      model = <IFullText>{
        search: e.target.value,
        keyword: e.target.value,
        searchtype: SearchType.FullText,

      };
    } else
    {
      model = this.model as IFullText;
    }
    if (model == undefined) return;


      this.search(model);
    },
    //  '/srch/:srchtext/:typ/:searchtype',
    search(searchItem: IFullText | undefined): void {

      let inSRchRout = false; // this.route.path.indexOf('/srch/') > -1;
      if (searchItem == undefined) return;
      if (searchItem && searchItem.search == undefined) return;
      let searchagainItem = null;
      this.searchInput = searchItem.search.trim();
      store.dispatch('srchtext', undefined);
      var routdas = '';
      try {
        this.isLoading = true;
        if (searchItem &&
          searchItem.searchtype &&
          searchItem.searchtype != SearchType.InnerLink
        ) {
          searchagainItem = this.srchlist.find(
            (t) =>
              t.search != undefined &&
              (searchItem ? t.searchtype == searchItem?.searchtype : 1 == 1) &&
              this.searchInput &&
              t.search.toLowerCase() ==
              this.searchInput.toString().toLowerCase(),
          );
          if (
            searchagainItem &&
            searchagainItem.searchtype &&
            searchagainItem.searchtype != SearchType.FullText
          ) {
            searchItem = searchagainItem;
          }
        }
        if (
          searchItem != undefined &&
          searchItem.searchtype == SearchType.Defined
        ) {
          routdas =
            '/srch/' +
            encodeURIComponent(searchItem.keyword) +
            '/' +
            (searchItem.typnames && searchItem.typnames.length > 0
              ? searchItem.typnames.join('_')
              : 'all') +
            '/' +
            searchItem.searchtype;
        } else if (
          searchItem != undefined &&
          searchItem.searchtype == SearchType.Router
        ) {
          routdas = searchItem.keyword;
        } else if (
          searchItem != undefined &&
          searchItem.searchtype == SearchType.OuterLink
        ) {
          window.open(searchItem.search, searchItem.description, 'noreferrer');
          return;
        } else if (
          searchItem != undefined &&
          searchItem.searchtype == SearchType.NachTypname
        ) {
          store.dispatch('favoritetypen', searchItem.typnames);
          routdas =
            '/srch/*/' +
            (searchItem.typnames && searchItem.typnames.length > 0
              ? searchItem.typnames.join('_')
              : 'all') +
            '/' +
            searchItem.searchtype;
        } else if (
          searchItem != undefined &&
          searchItem.keyword &&
          searchItem.searchtype == SearchType.LastSearch
        ) {
          store.dispatch('favoritetypen', []);
          routdas =
            '/srch/' +
            encodeURIComponent(searchItem.keyword) +
            '/' +
            (searchItem.typnames && searchItem.typnames.length > 0
              ? searchItem.typnames.join('_')
              : 'all') +
            '/' +
            searchItem.searchtype;
        } else if (
          searchItem != undefined &&
          searchItem.searchtype != SearchType.NachTypname &&
          searchItem.base_id &&
          searchItem.base_id > 0
        ) {
          routdas =
            '/dyn/' +
            searchItem.base_id +
            '/update/' +
            (searchItem.typnames ? searchItem.typnames[0] : '');
        }
        else if (
          searchItem != undefined &&
          searchItem.keyword &&
          searchItem.searchtype == SearchType.FullText
        ) {
          routdas =
            '/srch/' +
            encodeURIComponent(searchItem.keyword) +
            '/' +
            (inSRchRout &&
              store.getters.favoritetypen != undefined &&
              store.getters.favoritetypen.length > 0
              ? store.getters.favoritetypen.join('_')
              : 'all') +
            '/' +
            searchItem.searchtype;
        } else if (searchItem == undefined) {
          var srch = this.searchInput;
          var typ =
            store.getters.favoritetypen &&
              store.getters.favoritetypen.length > 0
              ? store.getters.favoritetypen.join('_')
              : 'all';
          routdas = '/srch/' + encodeURIComponent(srch) + '/' + typ + '/6';
        } else if (this.searchInput) {
          var srch = this.searchInput;
          var typ =
            store.getters.favoritetypen &&
              store.getters.favoritetypen.length > 0
              ? store.getters.favoritetypen.join('_')
              : 'all';
          routdas = '/srch/' + encodeURIComponent(srch) + '/' + typ + '/' + searchItem.searchtype;
        } else {
          this.isLoading = false;
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Die Suche ist irgendwie nicht möglich...',

            error: null,
          });
        }
        router.push(routdas).then(r => {

          store.dispatch('srchlist', this.srchlist);

        })

        this.isLoading = false;
      } catch (e) {
        this.isLoading = false;
        globalInfoService.sendMessage(<IInfo>{
          msg: ' Starten der Suche ging schief...',
          error: e,
        });
      }
    },
    share(): void {
      var p = <ShareData>{
        title: 'Teilen',
        url: window.location.href
      }
      this.loginViewModel.share(p);
    },
    logout(event: any) {
      this.loginViewModel.logOut();
    },
    toggleLeftDrawer() {
      this.leftDrawerOpen = !this.leftDrawerOpen;
    },
    gotoLink(item: any) {
      var url = '/dyn/' + item.base_id + '/' + item.modus + '/' + item.typ;

      router.push({ path: url, force: true });

      this.leftDrawerOpen = !this.leftDrawerOpen;
    },

    goto(urlrel: string): void {
      router.push(urlrel);
      this.leftDrawerOpen = !this.leftDrawerOpen;
    },

    link(link: string): void {
      router.push(link);
      this.leftDrawerOpen = false;
    },

    gotoIch(): void {
      router.push('/dyn/' + store.getters.user.base_id + '/update/Adresse');
    },

    loadInnerlinks(): void {
      if (this.user == undefined) return;

      if (
        this.srchlist.filter((t) => t.searchtype == SearchType.InnerLink)
          .length > 0
      )
        return;
      var url = 'Service/GetAutoCompleteValues';
      dataService.InitbyToken(store.getters.user.token);

      var p1 = <any>{
        filter: '%',
        typname: '',
        valuetyp: 'innerlink',
        fieldname: '',
      };

      dataService
        .post<IStrDetailValue, IFullTextBase[]>(url, p1)
        .then((d) => {
          for (let index = d.length - 1; index >= 0; index--) {
            let g = d[index];
            this.srchlist.unshift(<IFullText>{
              search: g.search,
              keyword: g.keyword,
              typnames: g.typnames,
              searchtype: SearchType.InnerLink,
              base_id: g.base_id,
              gif: this.getHistoryIcon(),
              description: 'Kürzlich aufgerufen',
            });
          }
        })
        .catch((err) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Fehler bei Ermittlung der kürzlich aufgerufenen ',
            error: err,
          });
        })
        .finally(() => (this.isLoading = false));
    },

    loadOuterlinks(): void {

      if (store.getters.user.token == undefined) return;

      var url = 'Service/GetAutoCompleteValues';
      dataService.InitbyToken(store.getters.user.token);
      var p1 = <any>{
        filter: '%',
        typname: '',
        valuetyp: 'outerlink',
        fieldname: '',
      };

      dataService
        .post<IStrDetailValue, IFullTextBase[]>(url, p1)
        .then((d) => {
          this.srchlist = this.srchlist.filter(
            (t) => t.searchtype != SearchType.OuterLink,
          );
          d.forEach((g) => {
            this.srchlist.unshift(<IFullText>{
              search: g.search,
              keyword: '',
              typnames: [],
              base_id: -1,
              gif: this.getHistoryIcon(),
              searchtype: SearchType.OuterLink,
              description: 'Kürzlich aufgerufen',
            });
          });
        })
        .catch((err) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Fehler bei Ermittlung der kürzlich aufgerufenen ',
            error: err,
          });
        })
        .finally(() => (this.isLoading = false));
    },

    getHistoryIcon(): any {
      return new URL('../assets/history.png', import.meta.url).href;
    },

    getStarIcon(): any {
      return new URL('../assets/star.png', import.meta.url).href;
    },
    getRouterIcon(): any {
      return new URL('../assets/router.png', import.meta.url).href;
    },
    getPantherIcon(): any {
      return new URL('../assets/panther.png', import.meta.url).href;
    },
    getSearchIcon(): any {
      return new URL('../assets/search.png', import.meta.url).href;
    },

    /**Filter ausführen bei search änderung */
    filter(srch: string) {
      try {
        srch = srch?.trim();
        var type = this.srchlist.filter(
          (t) =>
            t.typnames &&
            t.typnames.filter((t) => t == srch).length > 0 &&
            t.searchtype == SearchType.NachTypname,
        );

        var firstfd = this.srchlist.filter(
          (t) =>
            t.search != undefined &&
            t.search.indexOf(srch) > -1 &&
            t.searchtype == SearchType.FullText,
        );

        this.isLoading = true;

        if (store.getters.user == undefined) {
          this.isLoading = false;
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Eingeschränktes Suchen.. User noch unbekannt. ',
            type: InfoType.info,
          });
          this.isLoading = false;
          return;
        }

        dataService.InitbyToken(store.getters.user.token);

        var url = 'Service/GetAutoCompleteValues';
        dataService.InitbyToken(this.user.token);
        var p1 = <any>{
          filter: srch.toLowerCase(),
          typname: '',
          valuetyp: 'unbekannt',
          fieldname: '',
        };

        dataService
          .post<IStrDetailValue, IFullTextBase[]>(url, p1)
          .then((d) => {
            if (d.length > 0) {
              this.srchlist = this.srchlist.filter(
                (t) => t.searchtype != SearchType.FullText,
              );
            }
            var coming = new Array<IFullText>();
            d.forEach((g) => {
              coming.push(<IFullText>{
                search: g.search,
                base_id: g.base_id && g.base_id > 0 ? g.base_id : undefined, // eventuell lschon gefunden
                keyword: g.keyword,
                typnames: g.typnames,
                gif: this.getSearchIcon(),
                searchtype: SearchType.FullText,
                description: 'Volltext ',
              });
              this.isLoading = false;
            });
            this.srchlist = [...this.srchlist, ...coming];
            this.options = this.srchlist.filter(
              (t) =>
                srch && t.search.toLowerCase().indexOf(srch.toLowerCase()) > -1,
            );
          })
          .catch((err) => {
            globalInfoService.sendMessage(<IInfo>{
              msg: 'Fehler bei der Vorauswahl ',
              error: err,
            });
          })
          .finally(() => (this.isLoading = false));
      } catch (ee) {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Fehler bei der Vorauswahl ',
          error: ee,
        });
      }
    },

    getDefinedLinks(): Array<IFullText> {
      const list = new Array<IFullText>();

      if (store.getters.user &&
        store.getters.user.email &&
        store.getters.user.email.toLowerCase() == 'stefhorst@hotmail.com') {
        list.push(<IFullText>{
          typnames: ['Adresse'],
          keyword: '[merker=Freund%]',
          search: 'Suche gemerkte Freunde',
          base_id: -1,
          gif: this.getStarIcon(),
          description: 'Freunde',
          searchtype: SearchType.Defined,
        });

        list.push(<IFullText>{
          typnames: ['WhatsUp'],
          keyword: '[Datei=%pdf]',
          search: 'Suche Pdf',
          base_id: -1,
          gif: this.getStarIcon(),
          description: 'Pdfs',
          searchtype: SearchType.Defined,
        });
      }
      return list;
    },




    getRouterLinks(): Array<IFullText> {
      const list = router.getRoutes();
      var routerlist = new Array<IFullText>();

      list.forEach((route) => {
        if (route.redirect != undefined) {
          routerlist.push(<IFullText>{
            search: route.name,
            keyword: route.path,
            searchtype: SearchType.Router,
            description: 'Wechseln zu..',
            gif: this.getRouterIcon(),
          });
        }
      });

      return routerlist;
    },

    fillinnerLinks(d: IRelation[]): void {
      var wasemptyy =
        !this.srchlist ||
        this.srchlist.filter((f) => f.searchtype == SearchType.InnerLink)
          .length == 0;
      d.forEach((g) => {
        let fulltext = <IFullText>{
          search: g.name,
          keyword: g.name,
          typnames: [g.typname],
          base_id: g.baseid,
          gif: this.getHistoryIcon(),
          searchtype: SearchType.InnerLink,
          description: 'Kürzlich aufgerufen',
        };
        let idx = this.srchlist.findIndex(
          (t) => t.searchtype == SearchType.InnerLink && t.base_id == g.baseid,
        );
        if (idx > -1) {
          this.srchlist[idx] = fulltext;
        } else {
          if (wasemptyy) {
            this.srchlist.push(fulltext);
          } else {
            this.srchlist.unshift(fulltext);
          }
        }
      });
    },
  },
  watch: {
    model(model) {
      // store.dispatch('srchtext', model && model.search ?  model?.search : model);
    }
  }
});
</script>
