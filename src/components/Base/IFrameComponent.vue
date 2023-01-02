<template>
  <div style="width: 100%" v-if="baseCompService.canShow(thismodel)">
    <div style=" width: 80%; margin;: auto" v-html="thismodel.memovalue"></div>
  </div>
</template>

<script lang="ts">
import { IStrDetailValue } from '../../Services/Interfaces';
import { globalUpdateDetailService } from '../../Services/GlobalService';
import { CrudType } from '../../Services/enums';
import { defineComponent, inject, reactive } from 'vue';
import BaseSubComponentService from './BaseSubComponentService';

export default defineComponent({
  name: 'IFrameComponent',
  emits: ["onModelChanged"],
  props: {
    model: { default: <IStrDetailValue>{} },
    showAction: { default: false },
    modus: { default: 'noedit' },
  },
  setup(props) {
    const baseCompService = inject(
      'BaseSubComponentService'
    ) as BaseSubComponentService;
    if (baseCompService == undefined) {
      new Error('Bassubcomponent not registered');
    }
    const thismodel = reactive({ ...props.model });
    return {
      thismodel,
      baseCompService,
    };
  },

  methods: {
    onUpdate(model: any) {
      this.$emit('onModelChanged', model);
      if (this.baseCompService.canUpdate(model)) {
        {
          model.crud = CrudType.updatestrvalue;
          globalUpdateDetailService.sendMessage(model);
        }
      }
    },
  },
});
</script>
