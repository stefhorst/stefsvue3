<template>
  <q-bar dense class="bg-grey-1">
    <q-btn @click="viewmodel.goback()" class=" cursor-pointer q-px-xs q-py-xs bg-blue-3 q-mr-xs" icon="arrow_left">
    </q-btn>
    <span class="text-weight-bold">{{ title }} </span>
  </q-bar>
</template>

<script lang="ts" >
import LoginViewModel from 'src/Services/LoginViewModel';
import { defineComponent, inject } from 'vue';

export default defineComponent({
  name: 'Titel',
  props:
  {
    title: String
  },
  setup() {
    const loginViewModel = inject('loginViewModel') as LoginViewModel;
    return {
      viewmodel: loginViewModel,
    };
  }
});
</script>
