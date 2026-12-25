<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable vue/no-unused-components -->
<template>

  <div v-if="!baseCompService.canEditMemo(thismodel, modus)" class="full-width">
    <span v-html="thismodel.memovalue"></span>
  </div>
  <q-input v-else @update:modelValue="change" :dense="dense"
    :label="showLabel ? baseCompService.getLabelText(thismodel) : ''" class="inputfieldtextarea" type="textarea"
    :placeholder="thismodel.fieldlabel" :ref="'ref' + thismodel.id.toString()" autogrow
    :style="'width: 100%; font-size: ' + fontsize + 'px;'" :rows="textarearows" :model-value="thismodel.memovalue"
    :key="thismodel.id">
    <template v-slot:append v-if="canGrow">
      <q-btn dense class="bg-blue-1 q-mr-xs" @click="setfontsize(1)">
        <q-icon name="expand_less"></q-icon>
      </q-btn>
      <q-btn dense class="bg-amber-1 q-mr-xs" @click="setfontsize(-1)">
        <q-icon name="expand_more"></q-icon>
      </q-btn>
    </template>
  </q-input>

</template>

<script lang="ts">
import { IRef, IStrDetailValue } from '../../Services/Interfaces';
import { CrudType } from '../../Services/enums';
import { globalUpdateDetailService } from '../../Services/GlobalService';
import { defineComponent, inject, ref, watch } from 'vue';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import BaseSubComponentService from './BaseSubComponentService';

export default defineComponent({
  name: 'MemoComponent',
  emits: ['onModelChanged', 'childRefs'],
  props: {
    model: { default: <IStrDetailValue>{} },
    showAction: { default: false },
    modus: { default: 'noedit' },
    showLabel: { default: true },
    readonly: { default: true },
    labelsize: {},
    dense: { default: false },
    canGrow: { default: true }
  },
  setup(props) {
    const baseCompService = inject(
      'BaseSubComponentService'
    ) as BaseSubComponentService;
    if (baseCompService == undefined) {
      new Error('Bassubcomponent not registered');
    }
    const thismodel = ref({ ...props.model });
    watch(() => props.model, (newVal) => {
      thismodel.value = newVal;
    });
    const updates$ = new Subject<IStrDetailValue>();
    updates$.pipe(debounceTime(600)).subscribe((update) => {
      globalUpdateDetailService.sendMessage(update);
    });
    return {
      thismodel,
      baseCompService,
      updates$,
      labelcols: 2,
      textarearows: ref(4),
      fontsize: ref(14),
    };
  },
  mounted() {
    this.$emit('childRefs', <IRef>{
      ref: this.$refs['ref' + this.model.id.toString()],
      id: this.model.id,
    });
  },
  unmounted() {
    this.updates$.complete();
  },
  methods: {
    change(e: string) {
      this.thismodel.memovalue = e;
      this.onUpdate(this.thismodel);
    },
    setfontsize(ratio: number) {
      this.fontsize += ratio;
    },
    setlabelsize(rowcols: any): void {
      if (!rowcols) return;
      this.labelcols = rowcols.cols;
      if (rowcols.rows) {
        this.textarearows = this.textarearows * rowcols.rows;
      }
    },

    onUpdate(model: any) {
      this.$emit('onModelChanged', model);
      if (this.baseCompService.canUpdate(model)) {
        {
          this.thismodel.crud = CrudType.updatememovalue;
          this.updates$.next({ ...this.thismodel });
        }
      }
    },
  },
});
</script>
<style>
.inputfieldtextarea {
  width: 50vh;
}
</style>
