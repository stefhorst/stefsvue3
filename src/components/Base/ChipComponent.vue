<template>
  <q-input class="q-pa-xs" v-model="thismodel.strvalue" :placeholder="baseCompService.getLabelText(thismodel)"
    :readonly="!baseCompService.canEdit(thismodel, modus)" @blur="saveLabel" />

  <q-select class="chip-select q-pt-xs" v-model="chips" :readonly="!baseCompService.canEditMemo(thismodel, modus)"
    :hide-selected="hideSelected" use-chips use-input multiple new-value-mode="add-unique" @paste="addPastedChips"
    @new-value="addChip" @update:model-value="onUpdate">
    <template #append>
      <q-badge color="grey-6" text-color="white">{{ chips.length }}</q-badge>
      <q-btn dense flat round :icon="hideSelected ? 'visibility' : 'visibility_off'"
        @click.stop="hideSelected = !hideSelected">
        <q-tooltip>{{ hideSelected ? 'Chips anzeigen' : 'Chips ausblenden' }}</q-tooltip>
      </q-btn>
    </template>
    <template #selected-item="scope">
      <q-chip :removable="baseCompService.canEditMemo(thismodel, modus)" @remove="scope.removeAtIndex(scope.index)">
        {{ scope.opt }}
        <q-btn v-if="baseCompService.canEditMemo(thismodel, modus)" dense flat round icon="edit" size="xs"
          @click.stop="editChip(scope.index)" />
      </q-chip>
    </template>
  </q-select>

  <q-dialog v-model="isEditingChip">
    <q-card style="min-width: 18rem">
      <q-card-section>
        <q-input v-model="editedChip" autofocus @keyup.enter="saveChip" />
      </q-card-section>
      <q-card-actions align="right">
        <q-btn flat label="Abbrechen" v-close-popup />
        <q-btn color="primary" flat label="Speichern" @click="saveChip" />
      </q-card-actions>
    </q-card>
  </q-dialog>

</template>

<script lang="ts">
import { CrudType } from '../../Services/enums';
import { globalUpdateDetailService } from '../../Services/GlobalService';
import { IStrDetailValue } from '../../Services/Interfaces';
import { defineComponent, inject, reactive, ref } from 'vue';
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
    const editedChip = ref('');
    const editingChipIndex = ref(-1);
    const isEditingChip = ref(false);
    const hideSelected = ref(false);

    return {
      baseCompService,
      thismodel,
      chips,
      editedChip,
      editingChipIndex,
      isEditingChip,
      hideSelected,
    };
  },
  methods: {
    saveLabel() {
      this.thismodel.strvalue = this.thismodel.strvalue.trim();
      this.$emit('onModelChanged', this.thismodel);

      if (this.baseCompService.canUpdate(this.thismodel)) {
        this.thismodel.crud = CrudType.updatestrvalue;
        globalUpdateDetailService.sendMessage(this.thismodel);
      }
    },
    editChip(index: number) {
      this.editingChipIndex = index;
      this.editedChip = this.chips[index];
      this.isEditingChip = true;
    },
    saveChip() {
      const chip = this.editedChip.trim();
      if (this.editingChipIndex < 0 || !chip) return;

      const updatedChips = [...this.chips];
      updatedChips[this.editingChipIndex] = chip;
      this.isEditingChip = false;
      this.onUpdate(updatedChips);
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
