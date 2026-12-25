<template>
  <q-input class="q-pa-xs" v-model="thismodel.strvalue" :placeholder="baseCompService.getLabelText(thismodel)"
    :readonly="!baseCompService.canEdit(thismodel, modus)" @blur="saveLabel">
    <template #append>
      <q-badge class="q-mr-xs" color="green-7 " text-color="white">{{ chipWordCount }}</q-badge>
      <q-btn dense flat round :icon="hideSelected ? 'expand_more' : 'expand_less'"
        :class="hideSelected ? 'bg-green-1 q-mr-xs' : 'bg-blue-1 q-mr-xs'" @click.stop="hideSelected = !hideSelected">
        <q-tooltip>{{ hideSelected ? 'Chips anzeigen' : 'Chips ausblenden' }}</q-tooltip>
      </q-btn>
    </template>
  </q-input>

  <q-select class="chip-select q-pt-xs" v-model="chips" :readonly="!baseCompService.canEditMemo(thismodel, modus)"
    :hide-selected="hideSelected" hide-dropdown-icon use-chips use-input multiple new-value-mode="add-unique"
    @paste="addPastedChips" @new-value="addChip" @update:model-value="onUpdate">
    <template #selected-item="scope">
      <q-chip :removable="baseCompService.canEditMemo(thismodel, modus)" @remove="scope.removeAtIndex(scope.index)">
        <span>{{ scope.opt }}</span>
      </q-chip>
    </template>
  </q-select>

</template>

<script lang="ts">
import { CrudType } from '../../Services/enums';
import { globalUpdateDetailService } from '../../Services/GlobalService';
import { IStrDetailValue } from '../../Services/Interfaces';
import { computed, defineComponent, inject, reactive, ref, watch } from 'vue';
import BaseSubComponentService from './BaseSubComponentService';

export default defineComponent({
  name: 'ChipComponent',
  emits: ['onModelChanged'],
  props: {
    model: { default: <IStrDetailValue>{} },
    modus: { default: 'noedit' },
  },
  setup(props) {
    const baseCompService = inject(
      'BaseSubComponentService'
    ) as BaseSubComponentService;
    const thismodel = reactive({ ...props.model });
    const chips = ref<string[]>(
      typeof props.model.memovalue === 'string' && props.model.memovalue.length > 0
        ? [...new Set(props.model.memovalue.split('\n').map((chip) => chip.trim()).filter(Boolean))]
        : []
    );
    watch(() => props.model, (newVal) => {
      Object.assign(thismodel, newVal);
      chips.value = typeof newVal.memovalue === 'string' && newVal.memovalue.length > 0
        ? [...new Set(newVal.memovalue.split('\n').map((chip) => chip.trim()).filter(Boolean))]
        : [];
    });
    const hideSelected = ref(false);

    const chipWordCount = computed(() =>
      chips.value
        .flatMap((chip) => chip.split(/[,;\r\n]+|\b(?:und|oder)\b/iu))
        .map((entry) => entry.trim())
        .filter((entry) => entry.length > 2)
        .length
    );

    return {
      baseCompService,
      thismodel,
      chips,
      hideSelected,
      chipWordCount,
    };
  },
  methods: {
    saveLabel() {
      this.thismodel.strvalue = this.thismodel.strvalue.trim();
      this.thismodel.crud = CrudType.updatestrvalue;
      this.$emit('onModelChanged', this.thismodel);

      if (this.baseCompService.canUpdate(this.thismodel)) {
        globalUpdateDetailService.sendMessage(this.thismodel);
      }
    },
    addPastedChips(event: ClipboardEvent) {
      const text = event.clipboardData?.getData('text/plain') || '';
      if (!/[\r\n]/.test(text)) return;

      event.preventDefault();
      this.onUpdate([...this.chips, ...this.splitChips(text)]);
    },
    splitChips(text: string): string[] {
      return text.split(/\r?\n/).map((chip) => chip.trim()).filter(Boolean);
    },
    addChip(
      value: string,
      done: (value?: any, mode?: 'add-unique' | 'add' | 'toggle') => void
    ) {
      const chip = value.trim();
      done(chip || undefined, 'add-unique');
    },
    onUpdate(value: string[]) {
      const uniqueChips = [...new Set(value.map((chip) => chip.trim()).filter(Boolean))];
      this.chips = uniqueChips;
      this.thismodel.memovalue = uniqueChips.join('\n');
      this.$emit('onModelChanged', this.thismodel);

      if (this.baseCompService.canUpdate(this.thismodel)) {
        this.thismodel.crud = CrudType.updatememovalue;
        globalUpdateDetailService.sendMessage(this.thismodel);
      }
    },
  },
});
</script>

<style scoped>
.chip-select :deep(.q-chip:nth-of-type(odd)) {
  background-color: #e2f5e7;
  color: #1d6a38;
}

.chip-select :deep(.q-chip:nth-of-type(even)) {
  background-color: #e3f0ff;
  color: #1b5d96;
}
</style>
