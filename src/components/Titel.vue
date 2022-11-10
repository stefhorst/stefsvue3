<template>
  <q-bar class="bg-grey-2">
    <q-btn
      @click="viewmodel.goback()"
      class="cursor-pointer q-px-xs q-py-xs bg-green-3^    "
    >
      <q-avatar size="20px">
        <img :src="zurueckicon" />
      </q-avatar>
    </q-btn>
    <span v-if="title" class="text-weight-bold q-ml-lg">{{ title }} </span>
  </q-bar>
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
