<template>
  <q-toolbar class="bg-blue-1 q-pa-md">
    <q-btn rounded
      @click="viewmodel.goback()"
      class="cursor-pointer q-px-xs q-py-xs bg-light-green-11"
    > <q-tooltip>Zurück</q-tooltip>
      <q-avatar size="25px">
        <img :src="zurueckicon" />
      </q-avatar>
    </q-btn>
    <span v-if="title" class=" text-blue text-h5 text-weight-middle q-ml-md">
      {{ title }} </span>
      <slot></slot>
      <q-linear-progress v-if="!title" indeterminate color="light-blue-2 bg-grey-1" class="q-pl-md q-pr-md " />
  </q-toolbar>
</template>

<script lang="ts">
import LoginViewModel from 'src/Services/LoginViewModel';
import { defineComponent, inject } from 'vue';

export default defineComponent({
  name: 'Titel',
  methods: {
    getIcon(str: string): any {
      return new URL(str, import.meta.url).href;
    },
  },
  props: {
    title: { type: String },
    zurueckicon: {
      default: new URL('../assets/zurueck.png', import.meta.url).href,
    },
  },
  setup() {
    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    return {
      viewmodel: loginViewModel,
    };
  },
});
</script>
