<template>
  <div class="bg-grey-1" >
  <q-btn @click="viewmodel.goback()" class="q-px-xs q-py-xs bg-blue-3 q-mr-xs" icon="arrow_left"> </q-btn>
  <span style="color:blue, text-weight: bold; font-size: bigger;">{{ title }} </span>
</div>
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
