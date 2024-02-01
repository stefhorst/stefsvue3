<template>
    <div v-if="canAction()">
      <transition name="slide">
        <q-btn class="col bg-amber-4" rounded @click="cancel()"
          >Abbrechen</q-btn
        >
      </transition>
    </div>
    <q-btn class="col-2-lg col-md-4  col-sm-6 col-xs-auto bg-red-3" rounded @click="actionitem()" >{{
      canAction() ? 'Jetzt aber... ' + actionLabel : actionLabel
    }}</q-btn>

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
    model: { default: <any>{} },
  },

  methods: {
    cancel(): void {
      this.jetzdoAction = false;
    },

    canAction(): boolean {
      return this.jetzdoAction;
    },

    actionitem(): void {
      if (this.canAction() && this.canAction() === true) {
        if (this.model != undefined) {
          this.thismodel = this.model;
          this.$emit('doAction', { ...this.thismodel });
        } else
        {
          this.$emit('doAction');
        }
      }

      this.jetzdoAction = !this.jetzdoAction;
    },
  },
});
</script>
