<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated>
      <q-toolbar>
        <q-btn flat dense round icon="menu" aria-label="Menu" @click="toggleLeftDrawer" />
        <q-toolbar-title> Stefs </q-toolbar-title>
        <q-select class="bg-white" filled v-model="model" hide-selected use-input fill-input input-debounce="0"
          :options="options" @filter="filterFn" style="min-width: 50%">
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
                <q-btn dense class="full-width" color="secondary" @click="link('/login')" rounded>Login
                </q-btn>
              </q-item>
              <q-item>
                <q-btn dense class="full-width" color="secondary" @click="link('/service')" rounded>Service
                </q-btn>
              </q-item>
              <q-separator />
              <q-item>
                <q-btn dense class="full-width bg-amber-3" @click="logout" rounded>LogOut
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
        <q-item-label class="text-center text-black" header @click="toggleLeftDrawer">
          <q-item-section avatar style="align-content: center;">
            <q-avatar>
              <img src="../assets/logo.png" draggable="false" />
            </q-avatar>
          </q-item-section>
        </q-item-label>

        <q-item dense v-for="item in loginViewModel.naventries" :key="item.base_id">
          <q-btn no-caps dense class="full-width" color="green-5"
            @click="goto('dyn/' + item.base_id + '/' + item.modus + '/' + item.typ)" rounded>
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
import LoginViewModel from 'src/Services/LoginViewModel';
import Intro from 'src/components/Intro.vue';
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
  components: { Intro },
  name: 'MainLayout',
  data() {
    return {
      leftDrawerOpen: false,

    };
  },
  setup() {
    const options = ref(stringOptions);
    const toggleMenu = ref(true);

    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    if (loginViewModel == undefined) throw new Error('inject Error loginViewModel');

    return {
      toggleMenu,
      loginViewModel: loginViewModel,
      model: ref(null),
      options,
      filterFn(val, update, abort) {
        if (val.length < 2) {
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
  computed: {
    loggedin() { return this.loginViewModel.loggedin(); }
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
      var url = dataService.v_baseurl + urlrel;
      window.open(url, '_v', 'noreferrer');
      // goto(dataService.baseurl + '/dyn/' + baseid + '/update/record');
    },
    link(link: string): void {
      router.push(link);
      this.leftDrawerOpen = false;
    },
  },
});
</script>
