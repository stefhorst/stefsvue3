<template>
  <q-toolbar class="bg-blue-1 q-pa-md">
    <q-btn rounded dense @click="goBack" class="cursor-pointer q-px-xs q-py-xs bg-light-green-11">
      <q-tooltip>Zurück</q-tooltip>
      <q-avatar size="25px">
        <img :src="zurueckicon" />
      </q-avatar>
    </q-btn>
    <span v-if="title" class="text-blue text-h5 text-weight-middle q-ml-md">
      {{ title }}
    </span>
    <slot ></slot>

    <q-linear-progress v-if="!title" indeterminate color="light-blue-2 bg-grey-1" class="q-pl-md q-pr-md" />
    <q-btn-group v-if="hasStepmodel" rounded class="q-ml-auto float-right">
      <q-btn :disable="isFirstStep" dense icon="arrow_upward" aria-label="Nach oben"
        class="cursor-pointer q-px-xs q-py-xs bg-amber-5" @click="stepBackward" />
      <q-btn :disable="isLastStep" dense icon="arrow_downward" aria-label="Nach unten"
        class="cursor-pointer q-px-xs q-py-xs bg-amber-5" @click="stepForward" />
    </q-btn-group>
  </q-toolbar>
</template>

<script lang="ts">
import LoginViewModel from 'src/Services/LoginViewModel';
import { computed, defineComponent, inject } from 'vue';
import router from 'src/router';
import store from 'src/store/store';

export default defineComponent({
  name: 'Titel',
  computed: {
    hasStepmodel(): boolean {
      return !!this.stepmodel && this.stepmodel.data?.length > 0;
    },
    isFirstStep(): boolean {
      return !this.stepmodel || this.stepmodel.step <= 0;
    },
    isLastStep(): boolean {
      return !this.stepmodel || this.stepmodel.step >= this.stepmodel.data.length - 1;
    },
  },
  methods: {
    goBack(): void {
      this.viewmodel.goback();
    },
    stepBackward(): void {
      this.step(-1);
    },
    stepForward(): void {
      this.step(1);
    },
    step(direction: number): void {
      const model = this.stepmodel;
      if (!model || !model.data?.length) return;

      const nextStep = model.step + direction;
      if (nextStep < 0 || nextStep >= model.data.length) return;

      model.step = nextStep;
      store.dispatch('stepmodels', model);
      router.push('/dyn/' + model.data[nextStep].base_id + '/update/record');
    },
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
      stepmodel: computed(() => store.getters.stepmodels),
    };
  },
});
</script>
