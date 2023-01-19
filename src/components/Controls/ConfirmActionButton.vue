<template>
  <div>
    <div v-if="doAction()">
      <transition name="fade">
        <q-btn class="sm" rounded @click="cancel()" variant="outline-secondary"
          >Abbrechen</q-btn
        >
      </transition>
    </div>
    <q-btn class="sm" rounded @click="actionitem()" variant="outline-primary">{{
      doAction() ? 'Jetzt aber... ' + actionLabel : actionLabel
    }}</q-btn>
  </div>
</template>

<script lang="ts">
import { IStrDetailValue } from '../../Services/Interfaces';

import { defineComponent, reactive, ref } from 'vue';

export default defineComponent({
  name: 'ConfirmActionButton',
  emits: ["onModelChanged","doAction"],
  setup(props) {
    const jetzdoAction = ref(false);
    const thismodel = reactive({ ...props.model });
    const funct = ref('');
    const thiscanaction = ref(true);

    return { jetzdoAction, thismodel, funct, thiscanaction };
  },

  props: {
    actionLabel: { default: '' },
    model: { default: <IStrDetailValue>{} },
    canaction: { default: false },
    functionName: { default: '' },
  },

  methods: {
    cancel(): void {
      this.jetzdoAction = false;
    },

    doAction(): boolean {
      return this.jetzdoAction;
    },

    actionitem(): void {
      if (this.doAction() && this.doAction() === true) {
        if (this.model != undefined) {
          this.thismodel = this.model;
          this.$emit('doAction', { ...this.thismodel });
        }
      }

      this.jetzdoAction = !this.jetzdoAction;
    },
  },
});
</script>
