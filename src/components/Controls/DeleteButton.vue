<template>
  <div v-if="loeschen">
    <q-btn
      class="text-primary bg-white"
      rounded
      @click="cancel()"
      transition="fade"
      >Abbrechen</q-btn
    >
  </div>
  <q-btn
    v-bind="$attrs"
    class="text-warning bg-white"
    rounded
    @click="deleteitem()"
    color="amber-9"
    outline
    >{{ loeschen ? 'Jetzt aber...löschen' : 'Löschen' }}
  </q-btn>
</template>

<script lang="ts">
import { IStrDetailValue } from '../../Services/Interfaces';

import { globalUpdateDetailService } from '../../Services/GlobalService';
import { defineComponent, reactive, ref } from 'vue';

export default defineComponent({
  name: 'DeleteButton',
  props: {
    model: { default: <IStrDetailValue>{} },
    canDelete: { default: false },
    functionName: { default: '' },
  },

  setup(props) {
    const jetzloeschen = ref(false);
    const loeschen = ref(false);
    const thismodel = reactive({ ...props.model });
    const thiscanDelete = ref(true);

    return {
      loeschen,
      jetzloeschen,
      thismodel,
      thiscanDelete,
    };
  },
  methods: {
    cancel(): void {
      this.jetzloeschen = false;
      this.loeschen = false;
    },

    deleteitem(): void {
      if (this.loeschen && this.loeschen === true) {
        if (this.model != undefined) {
          var thismodel = this.model;
          thismodel.crud = this.functionName;
          globalUpdateDetailService.sendMessage(thismodel);
        }
      }
      this.loeschen = !this.loeschen;
      this.jetzloeschen = !this.jetzloeschen;
    },
  },
});
</script>
