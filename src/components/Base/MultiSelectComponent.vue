<template>
  <q-select v-model="selectedValues" :options="entries" multiple use-chips deletable-chips
    :label="thismodel.fieldname" class="select-component bg-green-1 q-pa-md"
    :readonly="!baseCompService.canEdit(thismodel, modus)" @update:model-value="onPropertyChanged" />
</template>

<script lang="ts">
import { computed, defineComponent, inject, reactive, ref, watch } from 'vue';
import { IStrDetailValue } from '../../Services/Interfaces';
import { globalUpdateDetailService } from '../../Services/GlobalService';
import { CrudType } from '../../Services/enums';
import BaseSubComponentService from './BaseSubComponentService';

export default defineComponent({
  name: 'MultiSelectComponent',
  props: {
    model: { default: <IStrDetailValue>{} },
    showAction: { default: false },
    modus: { default: 'noedit' },
  },
  emits: ['onModelChanged'],
  setup(props) {
    const baseCompService = inject('BaseSubComponentService') as BaseSubComponentService;
    const thismodel = reactive({ ...props.model });
    const entries = computed(() => (thismodel.listvalues || '').split(';').filter(Boolean));
    const selectedValues = ref((thismodel.strvalue || '').split(';').filter(Boolean));
    watch(() => props.model, (newVal) => {
      Object.assign(thismodel, newVal);
      selectedValues.value = (newVal.strvalue || '').split(';').filter(Boolean);
    });

    return { baseCompService, thismodel, entries, selectedValues };
  },
  methods: {
    onPropertyChanged(values: string[]) {
      this.thismodel.strvalue = values.join(';');
      this.$emit('onModelChanged', this.thismodel);

      if (this.baseCompService.canUpdate(this.thismodel)) {
        this.thismodel.crud = CrudType.updatestrvalue;
        globalUpdateDetailService.sendMessage({ ...this.thismodel });
      }
    },
  },
});
</script>

<style scoped>
.select-component :deep(.q-field__native) {
  gap: 6px;
}
</style>
