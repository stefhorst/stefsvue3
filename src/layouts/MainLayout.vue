<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated>
      <q-toolbar>
        <q-btn
          flat
          dense
          round
          icon="menu"
          aria-label="Menu"
          to="/"
          @click="toggleLeftDrawer"
        />
        <q-toolbar-title> Stefs </q-toolbar-title>
        <q-select
          class="bg-white"
          filled
          v-model="model"
          hide-selected
          use-input
          fill-input
          input-debounce="0"
          :options="options"
          @filter="filterFn"
          style="min-width: 50%"
        >
          <template v-slot:no-option>
            <q-item>
              <q-item-section class="text-grey">
                Nix gefunden...
              </q-item-section>
            </q-item>
          </template>
        </q-select>
        <q-checkbox :modelValue="loggedin">
          <q-menu rounded class="bg-grey-2">
            <q-list>
              <q-item>
                <q-btn
                  dense
                  class="full-width"
                  color="secondary"
                  @click="link('/login')"
                  rounded
                  >Login
                </q-btn>
              </q-item>
              <q-item>
                <q-btn
                  dense
                  class="full-width"
                  color="secondary"
                  @click="link('/service')"
                  rounded
                  >Service
                </q-btn>
              </q-item>
              <q-separator />
              <q-item>
                <q-btn
                  dense
                  class="full-width bg-amber-3"
                  @click="logout"
                  rounded
                  >LogOut
                </q-btn>
              </q-item>
            </q-list>
          </q-menu>
        </q-checkbox>
      </q-toolbar>
      <Intro></Intro>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" bordered>
      <q-list>
        <q-item-label
          class="text-center text-black"
          header
          @click="toggleLeftDrawer"
        >
          <q-item-section style="align-content: center">
            <Titel :zurueckicon="stefsIcon"></Titel>
          </q-item-section>
        </q-item-label>
        <q-item
          dense
          v-for="item in loginViewModel.naventries"
          :key="item.base_id"
        >
          <q-btn
            no-caps
            dense
            class="full-width"
            color="green-5"
            @click="
              goto('dyn/' + item.base_id + '/' + item.modus + '/' + item.typ)
            "
            rounded
          >
            {{ item.title }}
          </q-btn>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view class="q-ma-ys" />
    </q-page-container>
  </q-layout>
</template>

<script lang="ts">
import router from 'src/router';
import { dataService } from 'src/Services/DataServices';
import { SearchType } from 'src/Services/enums';
import {
  globalappcontrolService,
  globalInfoService,
  globalInnerLinkService,
  globalLastSrchService,
  globalUserService,
} from 'src/Services/GlobalService';
import {
  IBaseObjectResult,
  IFullText,
  IFullTextBase,
  IInfo,
  IRelation,
  IStrDetailValue,
  IUser,
} from 'src/Services/Interfaces';
import LoginViewModel from 'src/Services/LoginViewModel';
import Intro from 'src/components/Intro.vue';
import Titel from 'src/components/Titel.vue';
import DynComponent from 'src/components/DynComponent.vue';
import { defineComponent, inject, ref } from 'vue';

const stringOptions = [
  'Google',
  'Facebook',
  'Twitter',
  'Apple',
  'Oracle',
  'fafororm',
];

export default defineComponent({
  components: { Intro, Titel },
  name: 'MainLayout',
  data() {
    return {
      leftDrawerOpen: false,
      routerList: new Array<IFullText>(),
      picture: '',
      typen: [],
      isLoading: false,

      searchInput: undefined,
      timeoutId: undefined,
    };
  },
  setup() {
    const options = ref(stringOptions);
    const user = ref(<IUser>{});
    const srchlist = ref(new Array<IFullText>());
    const toggleMenu = ref(true);
    const showSearchMenue = ref(false);
    const stefsIcon = new URL('../assets/logo.png', import.meta.url).href;
    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    if (loginViewModel == undefined)
      throw new Error('inject Error loginViewModel');

    return {
      stefsIcon,
      srchlist,
      user,
      loginViewModel,
      showSearchMenue,
      toggleMenu,
      model: ref(null),
      options,
      filterFn(val, update, abort) {
        if (val.length < 1) {
          abort();
          return;
        }
        update(() => {
          const needle = val.toLowerCase();
          options.value = stringOptions.filter(
            (v) => v.toLowerCase().indexOf(needle) > -1
          );
        });
      },
    };
  },
  created() {
    this.routerList = this.getRouterLinks();
    this.srchlist = this.srchlist.filter(
      (t) => t.searchtype != SearchType.Router
    );
    this.routerList.forEach((r) => {
      this.srchlist.push(r);
    });

    globalInnerLinkService.getMessage().subscribe((d) => {
      this.fillinnerLinks(d);
    });

    globalappcontrolService.getMessage().subscribe((g) => {
      if (g.searchmenuenabled != undefined) {
        this.showSearchMenue = g.searchmenuenabled;
      }
      if (this.showSearchMenue) {
        this.loadOuterlinks();
      }
    });

    globalLastSrchService.getMessage().subscribe((sr) => {
      if (
        this.srchlist.filter(
          (t) =>
            t.searchtype == SearchType.LastSearch &&
            t.search != undefined &&
            t.search == sr.search
        ).length == 0
      ) {
        this.srchlist.unshift(sr);
        var lastsrch = this.srchlist.filter(
          (t) =>
            t.searchtype == SearchType.LastSearch &&
            t.searchtype == SearchType.LastSearch
        );
        if (lastsrch.length > 5) {
          var last = lastsrch.slice(4);
          for (let index = 0; index < last.length; index++) {
            this.srchlist.splice(index, 1);
          }
        }
      }
    });

    globalUserService.getMessage().subscribe((user) => {
      dataService.InitbyToken(user.token);
      dataService
        .get<IUser>('Service/GetUserInfos')
        .then((us) => {
          this.loadInnerlinks();
          this.loadOuterlinks();
        })
        .catch((e) => {
          router.push('/login');
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Getting Userdata fails',
            error: e,
          });
        });

      this.user = user;
      var url = 'Service/getTypen';

      var p = dataService
        .get<string[]>(url)
        .then((g) => {
          this.typen = g;
          this.srchlist = this.srchlist.filter(
            (t) => t.searchtype != SearchType.NachTypname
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
          });
        });

      var url = 'Service/GetPicture';
      dataService.InitbyToken(user.token);
      var promise = dataService
        .get<IBaseObjectResult>(url)
        .then((p) => {
          if (p.result) {
            this.picture = p.result;
          }
        })
        .catch((r) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Bild gesucht und nicht gefunden... ',
            error: r,
          });
        });
    });
  },
  computed: {
    loggedin() {
      return this.loginViewModel.loggedin();
    },
  },
  methods: {
    mounted() {
      this.leftDrawerOpen = false;
    },
    logout(event: any) {
      this.loginViewModel.logOut();
    },
    toggleLeftDrawer() {
      this.leftDrawerOpen = !this.leftDrawerOpen;
    },
    goto(urlrel: string): void {
      router.push(urlrel);
      this.leftDrawerOpen = !this.leftDrawerOpen;
      //var url = dataService.v_baseurl + urlrel;
      //window.open(url, '_v', 'noreferrer');
      // goto(dataService.baseurl + '/dyn/' + baseid + '/update/record');
    },

    link(link: string): void {
      router.push(link);
      this.leftDrawerOpen = false;
    },
    gotoIch(): void {
      router.push('/dyn/' + this.user.base_id + '/update/Adresse');
    },

    loadInnerlinks(): void {
      if (this.user == undefined) return;

      if (
        this.srchlist.filter((t) => t.searchtype == SearchType.InnerLink)
          .length > 0
      )
        return;
      var url = 'Service/GetAutoCompleteValues';
      dataService.InitbyToken(this.user.token);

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
      if (this.user == undefined) return;
      if (this.user.token == undefined) return;

      var url = 'Service/GetAutoCompleteValues';
      dataService.InitbyToken(this.user.token);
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
            (t) => t.searchtype != SearchType.OuterLink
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
      return '../assets/history.png';
    },

    getRouterIcon(): any {
      return '../assets/router.png';
    },
    getPantherIcon(): any {
      return '../assets/panther.png';
    },
    getSearchIcon(): any {
      return '../assets/search.png';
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
          (t) => t.searchtype == SearchType.InnerLink && t.base_id == g.baseid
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
});
</script>
