<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable vue/no-unused-components -->
<template>
  <div v-if="basecomponent.canShow(thismodel)">
    <span
      v-if="modus == undefined || modus == 'noedit'"
      v-html="thismodel.memovalue"
    >
    </span>
    <q-input
      v-else
      @change="onUpdate(thismodel)"
      :label="basecomponent.getLabelText(thismodel)"
      class="inputfieldtextarea"
      type="textarea"
      autogrow
      style="width: 100%"
      size="50"
      v-model="thismodel.memovalue"
      :id="thismodel.id"
    />
  </div>
</template>

<script lang="ts">
import { IStrDetailValue } from '../../Services/Interfaces';
import { CrudType } from '../../Services/enums';
import { globalUpdateDetailService } from '../../Services/GlobalService';
import { defineComponent, inject, reactive } from 'vue';
import BaseSubComponent from './BaseSubComponent';

export default defineComponent({
  name: 'MemoComponent',

  props: {
    model: { default: <IStrDetailValue>{} },
    showAction: { default: false },
    modus: { default: 'noedit' },
  },
  setup(props) {
    const basecomponent = inject('BaseSubComponent') as BaseSubComponent;
    if (basecomponent == undefined) {
      new Error('Bassubcomponent not registered');
    }
    const thismodel = reactive({ ...props.model });
    return {
      thismodel,
      basecomponent,
      labelcols: 2,
      textarearows: 2,
    };
  },

  methods: {
    setlabelsize(rowcols: any): void {
      if (!rowcols) return;
      this.labelcols = rowcols.cols;
      if (rowcols.rows) {
        this.textarearows = this.textarearows * rowcols.rows;
      }
    },

    onUpdate(model: any) {
      if (this.basecomponent.canUpdate(model)) {
        {
          this.thismodel.crud = CrudType.updatememovalue;
          globalUpdateDetailService.sendMessage(this.thismodel);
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
