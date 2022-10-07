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
          @click="toggleLeftDrawer"
        />
        <q-toolbar-title> Stefs App </q-toolbar-title>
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
          style="width: 15%"
        >
          <template v-slot:no-option>
            <q-item>
              <q-item-section class="text-grey">
                Nix gefunden...
              </q-item-section>
            </q-item>
          </template>
        </q-select>
      </q-toolbar>
      <!-- <Intro></Intro> -->
    </q-header>

    <q-drawer v-model="leftDrawerOpen" bordered>
      <q-list>
        <q-item-label
          class="text-center text-black"
          header
          @click="toggleLeftDrawer"
        >
          Einiges
        </q-item-label>
        <q-item>
          <q-btn dense class="full-width" @click="link('/service')" rounded
            >Service
          </q-btn>
        </q-item>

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
          <q-btn dense class="full-width" @click="logout" rounded
            >LogOut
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
import Router from 'src/router';
import { loginViewModel } from 'src/Services/LoginViewModel';
import { defineComponent, ref } from 'vue';

const stringOptions = [
  'Google',
  'Facebook',
  'Twitter',
  'Apple',
  'Oracle',
  'fafororm',
];

export default defineComponent({
  name: 'MainLayout',
  data() {
    return {
      loginViewModel: loginViewModel,
      leftDrawerOpen: false,
    };
  },
  setup() {
    const options = ref(stringOptions);

    return {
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
  methods: {
    mounted() {
      this.leftDrawerOpen = false;
    },
    logout(event: any) {
      
      loginViewModel.logOut();
      this.toggleLeftDrawer();
    },
    toggleLeftDrawer() {
      this.leftDrawerOpen = !this.leftDrawerOpen;
    },
    link(link: string): void {
      Router.push(link);
      this.toggleLeftDrawer();
    },
  },
});
</script>
